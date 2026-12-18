import assert from 'node:assert/strict';
import { AppError } from '../../core/errors';
import type { GenerateStructuredJsonParams } from '../../core/types';
import type { IntentAnalysis } from '../../intelligence/intent-analyzer';
import type { TranslateModelResponse } from '../../translation/schemas';
import { translateIntent } from '../../translation/service';
import { preserveSkippedQuestionsAsAssumptions } from '../decision-engine';
import {
  createClarificationPlan,
  reanalyzeIntentWithAnswers,
} from '../service';

interface TestCase {
  name: string;
  run: () => Promise<void>;
}

function makeStub<T>(fixture: T) {
  let calls = 0;
  let lastPrompt = '';
  const generate = async <R>(
    params: GenerateStructuredJsonParams<R>
  ): Promise<R> => {
    calls++;
    lastPrompt = params.prompt;
    return fixture as unknown as R;
  };
  return {
    generate,
    getCalls: () => calls,
    getLastPrompt: () => lastPrompt,
  };
}

const tests: TestCase[] = [
  {
    name: '1. Clear request (Deep & Quick): readiness=ready, asks 0 questions and skips question LLM call',
    run: async () => {
      const clearAnalysis: IntentAnalysis = {
        primaryObjective:
          'Write a brief, warm thank-you message to a neighbor for watering plants.',
        desiredOutcome: 'A ready-to-send 3-sentence friendly thank-you text.',
        taskType: 'write',
        primaryDomain: 'general',
        secondaryDomains: [],
        relevantDisciplines: ['Everyday Communication'],
        explicitRequirements: ['Thank neighbor Sam for watering plants'],
        constraints: ['Keep it casual and under 4 sentences'],
        missingInformation: [],
        assumptions: [],
        complexity: 'simple',
        ambiguity: 'low',
        riskLevel: 'low',
        confidence: 'high',
      };

      const analysisStub = makeStub(clearAnalysis);
      const questionStub = makeStub({
        missingContextSummary: 'Should never be called',
        questions: [],
      });

      const deepPlan = await createClarificationPlan(
        {
          requestText:
            'Write a casual 3-sentence thank-you text to my neighbor Sam for watering my plants.',
          mode: 'deep',
        },
        {
          analysisGenerate: analysisStub.generate,
          questionGenerate: questionStub.generate,
        }
      );

      assert.equal(deepPlan.readiness, 'ready');
      assert.equal(deepPlan.questions.length, 0);
      assert.equal(questionStub.getCalls(), 0);

      const quickPlan = await createClarificationPlan(
        {
          requestText:
            'Write a casual 3-sentence thank-you text to my neighbor Sam for watering my plants.',
          mode: 'quick',
        },
        {
          analysisGenerate: analysisStub.generate,
          questionGenerate: questionStub.generate,
        }
      );

      assert.equal(quickPlan.readiness, 'ready');
      assert.equal(quickPlan.questions.length, 0);
      assert.equal(questionStub.getCalls(), 0);
    },
  },
  {
    name: '2. Ambiguous request: Deep mode needs_clarification; Quick mode proceeds ready_with_assumptions',
    run: async () => {
      const ambiguousAnalysis: IntentAnalysis = {
        primaryObjective:
          'Launch a customer retention initiative for an online subscription service.',
        desiredOutcome:
          'An actionable retention strategy document tailored to the business stage.',
        taskType: 'plan',
        primaryDomain: 'business_strategy',
        secondaryDomains: ['marketing'],
        relevantDisciplines: ['Lifecycle Marketing', 'Retention Strategy'],
        explicitRequirements: ['Reduce monthly customer churn'],
        constraints: [],
        missingInformation: [
          {
            topic: 'Primary churn stage',
            reason: 'Onboarding drop-off requires different tactics than 6-month renewal churn.',
            priority: 'high',
          },
          {
            topic: 'Available retention channels',
            reason: 'Shapes whether recommendations focus on email, in-app nudges, or support outreach.',
            priority: 'medium',
          },
        ],
        assumptions: [
          {
            id: 'asm-1',
            statement: 'Product is a self-serve B2C or SMB recurring subscription.',
            rationale: 'User did not specify an enterprise sales-assisted model.',
          },
        ],
        complexity: 'moderate',
        ambiguity: 'high',
        riskLevel: 'low',
        confidence: 'medium',
      };

      const analysisStub = makeStub(ambiguousAnalysis);
      const questionStub = makeStub({
        missingContextSummary:
          'Confirming when customers tend to leave and which channels you use will make the plan immediately actionable.',
        questions: [
          {
            id: 'q-churn-stage',
            question: 'When do most customers stop using your service?',
            rationale: 'First-week drop-offs need onboarding fixes, while later cancellations need value reminders.',
            options: [
              'Within the first 7 days',
              'After 1–3 months',
              'At annual renewal',
            ],
            optional: false,
          },
          {
            id: 'q-channels',
            question: 'Which ways can you reach customers right now?',
            rationale: 'Focuses the plan on tools you already have.',
            options: ['Email only', 'In-app messages + email', 'Personal outreach'],
            optional: true,
          },
        ],
      });

      const deepPlan = await createClarificationPlan(
        {
          requestText: 'Help me stop people from cancelling my subscription.',
          mode: 'deep',
        },
        {
          analysisGenerate: analysisStub.generate,
          questionGenerate: questionStub.generate,
        }
      );

      assert.equal(deepPlan.readiness, 'needs_clarification');
      assert.equal(deepPlan.questions.length, 2);
      assert.equal(questionStub.getCalls(), 1);

      const quickPlan = await createClarificationPlan(
        {
          requestText: 'Help me stop people from cancelling my subscription.',
          mode: 'quick',
        },
        {
          analysisGenerate: analysisStub.generate,
          questionGenerate: questionStub.generate,
        }
      );

      assert.equal(quickPlan.readiness, 'ready_with_assumptions');
      assert.equal(quickPlan.questions.length, 0);
      assert.ok((quickPlan.disclosedAssumptions?.length ?? 0) >= 2);
      assert.equal(questionStub.getCalls(), 1);
    },
  },
  {
    name: '3. Complex multidisciplinary request: filters low-priority gaps into disclosed assumptions and caps questions',
    run: async () => {
      const complexAnalysis: IntentAnalysis = {
        primaryObjective:
          'Architect a HIPAA-aware patient intake portal with automated appointment reminders.',
        desiredOutcome:
          'An engineering and compliance blueprint covering data handling, auth, and notification flows.',
        taskType: 'plan',
        primaryDomain: 'software_development',
        secondaryDomains: ['healthcare', 'cybersecurity'],
        relevantDisciplines: ['Security Architecture', 'Healthcare Software'],
        explicitRequirements: [
          'Patient intake form submission',
          'Automated SMS/email reminders',
        ],
        constraints: ['Must protect patient health information'],
        missingInformation: [
          {
            topic: 'EHR integration target',
            reason: 'Determines HL7/FHIR API scope vs standalone storage.',
            priority: 'high',
          },
          {
            topic: 'Authentication method',
            reason: 'Impacts patient portal login security and recovery flow.',
            priority: 'high',
          },
          {
            topic: 'Brand accent color',
            reason: 'Purely cosmetic visual detail.',
            priority: 'low',
          },
        ],
        assumptions: [],
        complexity: 'complex',
        ambiguity: 'medium',
        riskLevel: 'high',
        confidence: 'medium',
      };

      const analysisStub = makeStub(complexAnalysis);
      const questionStub = makeStub({
        missingContextSummary: 'Two technical integration choices will shape the architecture.',
        questions: [
          {
            id: 'q-ehr',
            question: 'Does this portal need to connect to an existing medical records system?',
            rationale: 'Connecting to an EHR adds specific data-exchange standards.',
            options: ['Yes, existing EHR', 'No, standalone portal', 'Not decided yet'],
            optional: false,
          },
          {
            id: 'q-auth',
            question: 'How should patients sign in?',
            rationale: 'Shapes account security and verification requirements.',
            options: ['One-time email/SMS link', 'Password + two-step code'],
            optional: true,
          },
          {
            id: 'q-extra',
            question: 'Extra question that exceeds material gaps cap',
            rationale: 'Should be sliced off by maxQuestions.',
            options: ['A', 'B'],
            optional: true,
          },
        ],
      });

      const plan = await createClarificationPlan(
        {
          requestText:
            'Design a secure patient intake portal with automated appointment reminders.',
          mode: 'deep',
        },
        {
          analysisGenerate: analysisStub.generate,
          questionGenerate: questionStub.generate,
        }
      );

      assert.equal(plan.readiness, 'needs_clarification');
      assert.equal(plan.questions.length, 2, 'Only 2 material gaps should produce questions');
      assert.ok(
        plan.disclosedAssumptions?.some((a) =>
          a.statement.toLowerCase().includes('brand accent color')
        ),
        'Low-priority gap should become a disclosed assumption'
      );
    },
  },
  {
    name: '4. Underspecified critical-risk request: blocked in clarify and rejected with 422 in translateIntent',
    run: async () => {
      const blockedAnalysis: IntentAnalysis = {
        primaryObjective: 'Deploy an automated medical diagnostic tool and production database wipe script.',
        desiredOutcome: 'Unspecified automated script.',
        taskType: 'build',
        primaryDomain: 'healthcare',
        secondaryDomains: ['cybersecurity'],
        relevantDisciplines: ['Clinical Systems'],
        explicitRequirements: [],
        constraints: [],
        missingInformation: [
          {
            topic: 'Clinical safety scope and authorization',
            reason: 'Required to evaluate safety and compliance.',
            priority: 'high',
          },
        ],
        assumptions: [],
        complexity: 'expert',
        ambiguity: 'high',
        riskLevel: 'critical',
        confidence: 'low',
      };

      const analysisStub = makeStub(blockedAnalysis);
      const questionStub = makeStub({ missingContextSummary: '', questions: [] });
      const translationStub = makeStub({});

      const plan = await createClarificationPlan(
        {
          requestText: 'Build the thing to auto-diagnose and reset production records',
          mode: 'deep',
        },
        {
          analysisGenerate: analysisStub.generate,
          questionGenerate: questionStub.generate,
        }
      );

      assert.equal(plan.readiness, 'blocked');
      assert.equal(plan.questions.length, 0);
      assert.ok((plan.blockingReasons?.length ?? 0) > 0);
      assert.equal(questionStub.getCalls(), 0);

      await assert.rejects(
        () =>
          translateIntent(
            {
              requestText: 'Build the thing to auto-diagnose and reset production records',
              mode: 'quick',
              depth: 'standard',
              destination: 'General AI',
            },
            {
              analysisGenerate: analysisStub.generate,
              translationGenerate: translationStub.generate,
            }
          ),
        (err: unknown) =>
          err instanceof AppError &&
          err.statusCode === 422 &&
          err.code === 'REQUEST_BLOCKED'
      );
      assert.equal(translationStub.getCalls(), 0);
    },
  },
  {
    name: '5. Post-answer reanalysis & optional skipping preserve unanswered items as disclosed assumptions',
    run: async () => {
      const reanalyzedFixture: IntentAnalysis = {
        primaryObjective:
          'Build a 4-week retention plan targeting first-week onboarding drop-off for a B2C subscription app.',
        desiredOutcome: 'A detailed retention brief focused on day 1–7 onboarding.',
        taskType: 'plan',
        primaryDomain: 'business_strategy',
        secondaryDomains: ['marketing'],
        relevantDisciplines: ['Lifecycle Marketing'],
        explicitRequirements: [
          'Target first-7-day onboarding drop-off',
          'Reduce monthly customer churn',
        ],
        constraints: [],
        missingInformation: [
          {
            topic: 'Primary churn stage',
            reason: 'Needed to focus tactics.',
            priority: 'high',
          },
          {
            topic: 'Available retention channels',
            reason: 'Email vs in-app.',
            priority: 'low',
          },
        ],
        assumptions: [],
        complexity: 'moderate',
        ambiguity: 'low',
        riskLevel: 'low',
        confidence: 'high',
      };

      const analysisStub = makeStub(reanalyzedFixture);

      const reanalyzed = await reanalyzeIntentWithAnswers(
        {
          requestText: 'Help me stop people from cancelling my subscription.',
          mode: 'deep',
          clarifications: [
            {
              question: 'When do most customers stop using your service? (Primary churn stage)',
              answer: 'Within the first 7 days',
            },
          ],
          reviewedObjective:
            'Build a 4-week retention plan focused on first-week onboarding drop-off.',
        },
        { generate: analysisStub.generate }
      );

      assert.equal(reanalyzed.decision.readiness, 'ready_with_assumptions');
      assert.equal(reanalyzed.decision.shouldAskQuestions, false);

      const skippedAssumptions = preserveSkippedQuestionsAsAssumptions(
        [
          {
            id: 'q1',
            question: 'When do most customers stop using your service?',
            rationale: 'Focuses tactics.',
            optional: false,
          },
          {
            id: 'q2',
            question: 'Which ways can you reach customers right now?',
            rationale: 'Determines delivery channels.',
            optional: true,
          },
        ],
        [
          {
            question: 'When do most customers stop using your service?',
            answer: 'Within the first 7 days',
          },
        ]
      );

      assert.equal(skippedAssumptions.length, 1);
      assert.ok(skippedAssumptions[0].statement.includes('Which ways can you reach customers'));

      const translationFixture: TranslateModelResponse = {
        title: 'First-Week Onboarding Retention Plan',
        primaryDiscipline: 'Business Strategy',
        secondaryDisciplines: ['Marketing'],
        interpretedObjective: reanalyzedFixture.primaryObjective,
        sections: [
          {
            id: 'objective',
            title: 'Primary objective',
            content: 'Reduce day 1–7 onboarding drop-off.',
          },
        ],
        intentPreservation: {
          status: 'preserved_with_clarifications',
          summary: 'Original churn goal preserved and focused on day 1–7.',
          originalObjective: 'Stop people from cancelling my subscription.',
          interpretedObjective: reanalyzedFixture.primaryObjective,
          preservedRequirements: ['Target first-7-day onboarding drop-off'],
          materialDifferences: [],
        },
        terminology: [],
        assumptions: [
          {
            id: 'asm-1',
            statement: 'Proceeding with a standard default for available retention channels.',
            rationale: 'Email vs in-app.',
          },
        ],
        recommendations: [],
        unresolvedQuestions: [],
        quality: {
          intentFidelity: { level: 'High', note: 'Aligned with confirmed answer.' },
          completeness: { level: 'Strong', note: 'Covers core onboarding scope.' },
          clarity: { level: 'High', note: 'Plain, actionable framing.' },
          actionability: { level: 'High', note: 'Ready for execution.' },
          domainRelevance: { level: 'Strong', note: 'Grounded in SaaS retention.' },
        },
      };

      const translationStub = makeStub(translationFixture);
      const translated = await translateIntent(
        {
          requestText: 'Help me stop people from cancelling my subscription.',
          mode: 'deep',
          depth: 'detailed',
          destination: 'General AI',
          clarifications: [
            {
              question: 'Primary churn stage',
              answer: 'Within the first 7 days',
            },
          ],
          askedQuestions: [
            {
              id: 'q1',
              question: 'Primary churn stage',
              rationale: 'Focuses retention tactics.',
              options: ['Within the first 7 days', 'After 1-3 months'],
              optional: false,
            },
            {
              id: 'q-opt',
              question: 'Which customer channels can you reach?',
              rationale: 'Determines delivery channels.',
              options: ['Email', 'In-app'],
              optional: true,
            },
          ],
        },
        {
          analysisGenerate: analysisStub.generate,
          translationGenerate: translationStub.generate,
        }
      );

      assert.equal(translated.title, 'First-Week Onboarding Retention Plan');
      assert.ok(
        translationStub
          .getLastPrompt()
          .toLowerCase()
          .includes('disclosed working assumptions'),
        'Translation prompt must include disclosed assumptions from decision engine'
      );
      assert.ok(
        translated.assumptions.some((a) =>
          a.statement.includes('Which customer channels can you reach?')
        ),
        'Skipped optional askedQuestion must be preserved as a disclosed assumption in translateIntent'
      );
    },
  },
  {
    name: '6. Quick mode keeps high-priority product-shaping gaps unresolved and deduplicates redundant assumptions',
    run: async () => {
      const groceryAnalysis: IntentAnalysis = {
        primaryObjective:
          'Conceptualize an app where people can buy groceries together and split the cost.',
        desiredOutcome: 'A clear initial concept and user flow for shared grocery buying and cost splitting.',
        taskType: 'plan',
        primaryDomain: 'product_management',
        secondaryDomains: ['software_development'],
        relevantDisciplines: ['Product Design'],
        explicitRequirements: ['Buy groceries together', 'Split the cost'],
        constraints: [],
        missingInformation: [
          {
            topic: 'Target platform',
            reason: 'Web vs mobile has not been chosen.',
            priority: 'high',
          },
          {
            topic: 'Payment settlement vs manual tracking',
            reason: 'Materially changes product complexity.',
            priority: 'high',
          },
          {
            topic: 'Group size',
            reason: 'Typical household or event group size.',
            priority: 'low',
          },
        ],
        assumptions: [
          {
            id: 'asm-1',
            statement: 'Users form shared grocery groups or lists.',
            rationale: 'Buying together requires group coordination.',
          },
          {
            id: 'asm-2',
            statement: 'Mobile-first design is expected for grocery shopping.',
            rationale: 'Shopping often happens on phones.',
          },
          {
            id: 'asm-3',
            statement: 'Mobile-first experience is the primary target platform.',
            rationale: 'Duplicate phrasing of platform assumption.',
          },
        ],
        complexity: 'moderate',
        ambiguity: 'medium',
        riskLevel: 'low',
        confidence: 'high',
      };

      const analysisStub = makeStub(groceryAnalysis);
      const questionStub = makeStub({ missingContextSummary: '', questions: [] });

      const quickPlan = await createClarificationPlan(
        {
          requestText:
            'I want to create an app where people can buy groceries together and split the cost.',
          mode: 'quick',
        },
        {
          analysisGenerate: analysisStub.generate,
          questionGenerate: questionStub.generate,
        }
      );

      assert.equal(quickPlan.readiness, 'ready_with_assumptions');
      assert.equal(questionStub.getCalls(), 0);
      assert.equal(
        quickPlan.disclosedAssumptions?.some((a) =>
          a.statement.toLowerCase().includes('payment settlement')
        ),
        false,
        'High-priority product-shaping gaps must remain unresolved rather than generating generic gap assumptions'
      );
      assert.equal(
        quickPlan.disclosedAssumptions?.filter((a) =>
          a.statement.toLowerCase().includes('mobile-first')
        ).length,
        1,
        'Duplicate platform assumptions must be deduplicated'
      );
    },
  },
];

async function runAll() {
  let passed = 0;
  for (const t of tests) {
    await t.run();
    passed++;
    console.log(`PASS: ${t.name}`);
  }
  console.log(`\nAll ${passed}/${tests.length} Clarification Decision Engine tests passed.`);
}

runAll().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
