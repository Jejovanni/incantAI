import assert from 'node:assert/strict';
import { evaluateClarificationReadiness } from '../../clarification/decision-engine';
import { InvalidAiResponseError } from '../../core/errors';
import type { GenerateStructuredJsonParams } from '../../core/types';
import { routeIntentComplexity } from '../../intelligence/complexity-router';
import type { IntentAnalysis } from '../../intelligence/intent-analyzer';
import { assessIntentRisk } from '../../intelligence/risk-analyzer';
import {
  buildCanonicalPrompt,
  selectRelevantSections,
  verifyPromptSync,
} from '../instruction-builder';
import type { TranslateModelResponse } from '../schemas';
import { translateIntent } from '../service';
import { translateInstruction } from '../translator';

interface TestCase {
  name: string;
  run: () => Promise<void>;
}

function makeStub<T>(fixture: T) {
  let lastParams: GenerateStructuredJsonParams<unknown> | null = null;
  const generate = async <R>(
    params: GenerateStructuredJsonParams<R>
  ): Promise<R> => {
    lastParams = params as GenerateStructuredJsonParams<unknown>;
    return fixture as unknown as R;
  };
  return {
    generate,
    getLastParams: () => lastParams,
  };
}

const tests: TestCase[] = [
  {
    name: '1. Standard + Quick (simple everyday request): concise blueprint and synced canonical prompt',
    run: async () => {
      const analysis: IntentAnalysis = {
        primaryObjective:
          'Write a polite follow-up email after a job interview thanking the hiring manager.',
        desiredOutcome: 'A concise, warm follow-up email ready to send.',
        taskType: 'write',
        primaryDomain: 'general',
        secondaryDomains: [],
        relevantDisciplines: ['Professional Communication'],
        explicitRequirements: ['Thank hiring manager for their time'],
        constraints: ['Keep under 150 words'],
        missingInformation: [],
        assumptions: [],
        complexity: 'simple',
        ambiguity: 'low',
        riskLevel: 'low',
        confidence: 'high',
      };
      const risk = assessIntentRisk(analysis);
      const routing = routeIntentComplexity(analysis, risk);
      const decision = evaluateClarificationReadiness({
        analysis,
        risk,
        routing,
        mode: 'quick',
      });

      const blueprints = selectRelevantSections({
        analysis,
        depth: 'standard',
        risk,
        hasProjectContext: false,
        hasAdditionalContext: false,
      });

      assert.ok(
        !blueprints.some((b) => b.id === 'methodology'),
        'Standard simple request should not include methodology bloat'
      );
      assert.ok(
        !blueprints.some((b) => b.id === 'acceptance_criteria_and_edge_cases'),
        'Standard simple request should not include acceptance criteria bloat'
      );

      const modelFixture: TranslateModelResponse = {
        title: 'Post-Interview Follow-Up Email',
        primaryDiscipline: 'Professional Communication',
        secondaryDisciplines: [],
        interpretedObjective: analysis.primaryObjective,
        sections: [
          {
            id: 'primary_objective',
            title: 'Primary objective',
            content: 'Write a concise, polite thank-you email following a job interview.',
          },
          {
            id: 'requirements',
            title: 'Requirements',
            content: '- Express appreciation for the interviewer’s time.\n- Reiterate enthusiasm for the role.',
          },
          {
            id: 'constraints',
            title: 'Constraints',
            content: '- Keep the total length under 150 words.',
          },
          {
            id: 'output_format',
            title: 'Output format',
            content: 'Provide a subject line and a ready-to-send email body.',
          },
        ],
        intentPreservation: {
          status: 'preserved',
          summary: 'Follow-up email intent preserved concisely.',
          originalObjective: analysis.primaryObjective,
          interpretedObjective: analysis.primaryObjective,
          preservedRequirements: ['Thank hiring manager for their time', 'Keep under 150 words'],
          materialDifferences: [],
        },
        terminology: [],
        assumptions: [],
        recommendations: [
          {
            id: 'rec-1',
            suggestion: 'Reference one specific topic discussed during the interview.',
            whyItMatters: 'Makes the note feel personal and memorable.',
            included: false,
          },
        ],
        unresolvedQuestions: [],
        quality: {
          intentFidelity: { level: 'High', note: 'Matches original request exactly.' },
          completeness: { level: 'Strong', note: 'Covers all stated constraints.' },
          clarity: { level: 'High', note: 'Concise and plain language.' },
          actionability: { level: 'High', note: 'Ready to copy and send.' },
          domainRelevance: { level: 'Strong', note: 'Appropriate tone for follow-up.' },
        },
      };

      const stub = makeStub(modelFixture);
      const result = await translateInstruction(
        {
          requestText:
            'Write a polite follow-up email thanking my interviewer for their time, under 150 words.',
          mode: 'quick',
          depth: 'standard',
          destination: 'ChatGPT',
          analysis,
          risk,
          decision,
        },
        { generate: stub.generate }
      );

      assert.equal(stub.getLastParams()?.thinkingLevel, 'low');
      assert.equal(verifyPromptSync(result.prompt), true);
      assert.deepEqual(result.sections, result.prompt.sections);
      assert.equal(result.domainAnalysis.primaryDomain, 'general');
      assert.equal(result.recommendations[0].included, false);
    },
  },
  {
    name: '2. Detailed + Deep (business/marketing): preserves clarifications, merges disclosed assumptions, keeps recommendations optional',
    run: async () => {
      const analysis: IntentAnalysis = {
        primaryObjective:
          'Create a B2B product launch messaging and webinar campaign plan for finance teams.',
        desiredOutcome: 'A structured launch campaign brief with positioning and deliverables.',
        taskType: 'plan',
        primaryDomain: 'marketing',
        secondaryDomains: ['business_strategy'],
        relevantDisciplines: ['Product Marketing', 'Demand Generation'],
        explicitRequirements: ['Focus on mid-market finance controllers', 'Include a launch webinar'],
        constraints: ['Exclude paid search ads'],
        missingInformation: [
          {
            topic: 'Launch date',
            reason: 'Determines pre-launch sequence pacing.',
            priority: 'low',
          },
        ],
        assumptions: [
          {
            id: 'asm-user-flow',
            statement: 'Campaign assets will be delivered in English for North American buyers.',
            rationale: 'No regional localization requirements were supplied.',
          },
        ],
        complexity: 'moderate',
        ambiguity: 'low',
        riskLevel: 'low',
        confidence: 'high',
      };

      const risk = assessIntentRisk(analysis);
      const routing = routeIntentComplexity(analysis, risk);
      const decision = evaluateClarificationReadiness({
        analysis,
        risk,
        routing,
        mode: 'deep',
      });

      const modelFixture: TranslateModelResponse = {
        title: 'Mid-Market Finance Launch Campaign',
        primaryDiscipline: 'Product Marketing',
        secondaryDisciplines: ['Business Strategy'],
        interpretedObjective: analysis.primaryObjective,
        sections: [
          {
            id: 'role_and_expertise',
            title: 'Role and expertise',
            content: 'Act as a B2B Product Marketing Lead specializing in mid-market financial software.',
          },
          {
            id: 'primary_objective',
            title: 'Primary objective',
            content: 'Build a launch messaging and webinar campaign plan targeting mid-market finance controllers.',
          },
          {
            id: 'requirements',
            title: 'Requirements',
            content: '- Center messaging on mid-market finance controllers.\n- Include a launch webinar funnel.',
          },
          {
            id: 'constraints',
            title: 'Constraints',
            content: '- Do not include paid search advertising.',
          },
          {
            id: 'methodology',
            title: 'Methodology',
            content: 'Define positioning pillars first, then sequence pre-webinar outreach and post-webinar follow-up.',
          },
          {
            id: 'deliverables',
            title: 'Deliverables',
            content: '- Core messaging matrix\n- Webinar landing outline and 3-email invite sequence',
          },
          {
            id: 'output_format',
            title: 'Output format',
            content: 'Present with clear markdown headings and scannable bullet lists.',
          },
        ],
        intentPreservation: {
          status: 'preserved_with_clarifications',
          summary: 'Launch campaign intent preserved with mid-market controller focus.',
          originalObjective: 'Plan a launch campaign for finance teams with a webinar.',
          interpretedObjective: analysis.primaryObjective,
          preservedRequirements: [
            'Focus on mid-market finance controllers',
            'Include a launch webinar',
            'Exclude paid search ads',
          ],
          materialDifferences: [],
        },
        terminology: [
          {
            id: 'term-1',
            term: 'Positioning pillars',
            definition: 'The 3 to 4 core value themes used across all launch copy.',
            whyItMatters: 'Keeps webinar invites and landing pages consistent.',
          },
        ],
        assumptions: [],
        recommendations: [
          {
            id: 'rec-case-study',
            suggestion: 'Add a customer quote or mini case study to the webinar invite.',
            whyItMatters: 'Builds peer credibility with risk-averse finance buyers.',
            included: false,
          },
        ],
        unresolvedQuestions: ['Exact target launch date for scheduling countdown emails.'],
        quality: {
          intentFidelity: { level: 'High', note: 'Preserves all confirmed constraints.' },
          completeness: { level: 'Strong', note: 'Includes methodology and deliverables.' },
          clarity: { level: 'High', note: 'Plain language and clean structure.' },
          actionability: { level: 'High', note: 'Ready for Claude or ChatGPT execution.' },
          domainRelevance: { level: 'High', note: 'Tailored for B2B finance marketing.' },
        },
      };

      const stub = makeStub(modelFixture);
      const result = await translateInstruction(
        {
          requestText: 'Plan a launch campaign for finance teams with a webinar and no paid search.',
          mode: 'deep',
          depth: 'detailed',
          destination: 'Claude',
          clarifications: [
            { question: 'Who is the primary buyer?', answer: 'Mid-market finance controllers' },
          ],
          analysis,
          risk,
          decision,
        },
        { generate: stub.generate }
      );

      assert.equal(stub.getLastParams()?.thinkingLevel, 'medium');
      assert.equal(verifyPromptSync(result.prompt), true);
      assert.ok(
        result.assumptions.some((a) => a.statement.includes('North American buyers')),
        'Disclosed assumptions from decision engine must be merged into output'
      );
      assert.equal(result.recommendations[0].included, false);
      assert.equal(result.preservedRequirements.length, 3);
      assert.equal(result.unresolvedQuestions.length, 1);
    },
  },
  {
    name: '3. Expert + Deep (software + cybersecurity): selects quality standards & acceptance criteria',
    run: async () => {
      const analysis: IntentAnalysis = {
        primaryObjective:
          'Design a zero-trust API gateway and JWT token rotation specification.',
        desiredOutcome:
          'An engineering specification with security controls, edge cases, and acceptance criteria.',
        taskType: 'build',
        primaryDomain: 'software_development',
        secondaryDomains: ['cybersecurity'],
        relevantDisciplines: ['Distributed Systems', 'Application Security'],
        explicitRequirements: ['Short-lived JWT access tokens with refresh token rotation'],
        constraints: ['Must reject replayed refresh tokens immediately'],
        missingInformation: [
          {
            topic: 'Token revocation store',
            reason: 'Redis vs database backing affects latency and invalidation consistency.',
            priority: 'high',
          },
        ],
        assumptions: [],
        complexity: 'expert',
        ambiguity: 'medium',
        riskLevel: 'high',
        confidence: 'high',
      };

      const risk = assessIntentRisk(analysis);
      const routing = routeIntentComplexity(analysis, risk);
      const decision = evaluateClarificationReadiness({
        analysis,
        risk,
        routing,
        mode: 'deep',
      });

      const blueprints = selectRelevantSections({
        analysis,
        depth: 'expert',
        risk,
        hasProjectContext: true,
        hasAdditionalContext: false,
      });

      assert.ok(blueprints.some((b) => b.id === 'quality_standards'));
      assert.ok(blueprints.some((b) => b.id === 'acceptance_criteria_and_edge_cases'));

      const modelFixture: TranslateModelResponse = {
        title: 'Zero-Trust API Gateway Token Rotation',
        primaryDiscipline: 'Software Development',
        secondaryDisciplines: ['Cybersecurity'],
        interpretedObjective: analysis.primaryObjective,
        sections: blueprints.map((bp) => ({
          id: bp.id,
          title: bp.title,
          content: `Detailed guidance for ${bp.title.toLowerCase()}.`,
        })),
        intentPreservation: {
          status: 'preserved',
          summary: 'Security specification intent preserved.',
          originalObjective: analysis.primaryObjective,
          interpretedObjective: analysis.primaryObjective,
          preservedRequirements: [
            'Short-lived JWT access tokens with refresh token rotation',
            'Reject replayed refresh tokens immediately',
          ],
          materialDifferences: [],
        },
        terminology: [
          {
            id: 'term-rtr',
            term: 'Refresh token rotation',
            definition: 'Issuing a brand-new refresh token on every use and invalidating the previous one.',
            whyItMatters: 'Allows immediate detection if a stolen token is reused.',
          },
        ],
        assumptions: [
          {
            id: 'asm-1',
            statement: 'Gateway sits in front of stateless backend microservices.',
            rationale: 'Standard API gateway topology.',
          },
        ],
        recommendations: [],
        unresolvedQuestions: [],
        quality: {
          intentFidelity: { level: 'High', note: 'Preserves token replay constraint.' },
          completeness: { level: 'High', note: 'Covers quality and acceptance edge cases.' },
          clarity: { level: 'Strong', note: 'Clear engineering terms explained simply.' },
          actionability: { level: 'High', note: 'Structured for Cursor.' },
          domainRelevance: { level: 'High', note: 'Aligned with security architecture.' },
        },
      };

      const stub = makeStub(modelFixture);
      const result = await translateInstruction(
        {
          requestText: 'Design a zero-trust API gateway with refresh token rotation.',
          mode: 'deep',
          depth: 'expert',
          destination: 'Cursor',
          project: { name: 'EdgeAuth', technologyStack: 'TypeScript, Node.js, Redis' },
          projectFields: ['name', 'technologyStack'],
          analysis,
          risk,
          decision,
        },
        { generate: stub.generate }
      );

      assert.equal(stub.getLastParams()?.thinkingLevel, 'medium');
      assert.equal(verifyPromptSync(result.prompt), true);
      assert.equal(result.domainAnalysis.primaryDomain, 'software_development');
      assert.deepEqual(result.domainAnalysis.secondaryDomains, ['cybersecurity']);
      assert.ok(
        result.unresolvedQuestions.some((q) => q.includes('Token revocation store')),
        'Unresolved high-priority material gap should surface in unresolvedQuestions'
      );
    },
  },
  {
    name: '4. Empty-section pruning & canonical prompt sync guarantees content/sections parity',
    run: async () => {
      const canonical = buildCanonicalPrompt('  Trimmed Title  ', [
        { id: 's1', title: 'Primary objective', content: '  Do the work clearly.  ' },
        { id: 's2', title: 'Empty section', content: '   ' },
        { id: 's3', title: 'Output format', content: 'Return a markdown checklist.' },
      ]);

      assert.equal(canonical.sections.length, 2);
      assert.equal(verifyPromptSync(canonical), true);
      assert.ok(canonical.content.startsWith('# Trimmed Title\n\n## Primary objective'));
      assert.ok(!canonical.content.includes('Empty section'));
    },
  },
  {
    name: '5. Strict Zod validation rejects incomplete model output',
    run: async () => {
      const analysis: IntentAnalysis = {
        primaryObjective: 'Summarize an article.',
        desiredOutcome: 'Short bullet summary.',
        taskType: 'analyze',
        primaryDomain: 'general',
        secondaryDomains: [],
        relevantDisciplines: ['Reading'],
        explicitRequirements: [],
        constraints: [],
        missingInformation: [],
        assumptions: [],
        complexity: 'simple',
        ambiguity: 'low',
        riskLevel: 'low',
        confidence: 'high',
      };
      const risk = assessIntentRisk(analysis);
      const routing = routeIntentComplexity(analysis, risk);
      const decision = evaluateClarificationReadiness({
        analysis,
        risk,
        routing,
        mode: 'quick',
      });

      const invalidStub = makeStub({
        title: 'Broken output',
        sections: [],
      });

      await assert.rejects(
        () =>
          translateInstruction(
            {
              requestText: 'Summarize this article in 3 bullets.',
              mode: 'quick',
              depth: 'standard',
              destination: 'General AI',
              analysis,
              risk,
              decision,
            },
            { generate: invalidStub.generate }
          ),
        (err: unknown) => err instanceof InvalidAiResponseError
      );
    },
  },
  {
    name: '6. End-to-end translateIntent() preserves frontend TranslateResponsePayload alongside new canonical fields',
    run: async () => {
      const analysisFixture: IntentAnalysis = {
        primaryObjective: 'Create an onboarding checklist for new remote engineers.',
        desiredOutcome: 'A clear first-week onboarding checklist.',
        taskType: 'plan',
        primaryDomain: 'operations',
        secondaryDomains: ['software_development'],
        relevantDisciplines: ['Engineering Operations'],
        explicitRequirements: ['Cover first 5 business days'],
        constraints: [],
        missingInformation: [],
        assumptions: [
          {
            id: 'asm-1',
            statement: 'Team uses GitHub and Slack for daily workflows.',
            rationale: 'Common remote engineering stack.',
          },
        ],
        complexity: 'simple',
        ambiguity: 'low',
        riskLevel: 'low',
        confidence: 'high',
      };

      const modelFixture: TranslateModelResponse = {
        title: 'Remote Engineer First-Week Checklist',
        primaryDiscipline: 'Engineering Operations',
        secondaryDisciplines: ['Software Development'],
        interpretedObjective: analysisFixture.primaryObjective,
        sections: [
          {
            id: 'primary_objective',
            title: 'Primary objective',
            content: 'Create a practical 5-day onboarding checklist for new remote engineers.',
          },
          {
            id: 'output_format',
            title: 'Output format',
            content: 'Organize by Day 1 through Day 5 using checkboxes.',
          },
        ],
        intentPreservation: {
          status: 'preserved',
          summary: 'Onboarding checklist intent preserved cleanly.',
          originalObjective: 'Create a first-week onboarding checklist for remote engineers.',
          interpretedObjective: analysisFixture.primaryObjective,
          preservedRequirements: ['Cover first 5 business days'],
          materialDifferences: [],
        },
        terminology: [],
        assumptions: [],
        recommendations: [],
        unresolvedQuestions: [],
        quality: {
          intentFidelity: { level: 'High', note: 'Aligned with 5-day scope.' },
          completeness: { level: 'Strong', note: 'Clear day-by-day structure.' },
          clarity: { level: 'High', note: 'Easy to follow.' },
          actionability: { level: 'High', note: 'Ready to paste into Notion or Docs.' },
          domainRelevance: { level: 'Strong', note: 'Practical for remote teams.' },
        },
      };

      const analysisStub = makeStub(analysisFixture);
      const translationStub = makeStub(modelFixture);

      const res = await translateIntent(
        {
          requestText: 'Make a first-week onboarding checklist for new remote engineers.',
          mode: 'quick',
          depth: 'standard',
          destination: 'General AI',
        },
        {
          analysisGenerate: analysisStub.generate,
          translationGenerate: translationStub.generate,
        }
      );

      assert.equal(res.title, 'Remote Engineer First-Week Checklist');
      assert.equal(verifyPromptSync(res.prompt), true);
      assert.equal(res.domainAnalysis.primaryDomain, 'operations');
      assert.deepEqual(res.preservedRequirements, ['Cover first 5 business days']);
      assert.ok(
        res.assumptions.some((a) => a.statement.includes('GitHub and Slack')),
        'Disclosed assumptions should persist through translateIntent()'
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
  console.log(`\nAll ${passed}/${tests.length} Translation Engine tests passed.`);
}

runAll().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
