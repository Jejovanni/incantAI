import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createClarificationPlan } from '../../clarification/service';
import { buildCanonicalPrompt } from '../../translation/instruction-builder';
import { translateIntent } from '../../translation/service';
import { getBenchmarkFixtures, findBenchmarkFixture } from '../fixtures';
import { scoreBenchmarkCase } from '../scorer';
import { formatBenchmarkReport, runBenchmarkSuite } from '../runner';
import {
  BENCHMARK_DIMENSION_IDS,
  type BenchmarkFixture,
} from '../types';

interface TestCase {
  name: string;
  run: () => Promise<void>;
}

function assertCleanRunZeroApiCalls<T>(fn: () => Promise<T>): Promise<T> {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  return fn().finally(() => {
    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    }
  });
}

async function runTranslationFromStubs(fixture: BenchmarkFixture) {
  const stubs = fixture.deterministicStubs!;
  const clarification = await createClarificationPlan(
    {
      requestText: fixture.requestText,
      additionalContext: fixture.additionalContext,
      mode: fixture.mode,
    },
    {
      analysisGenerate: async () => stubs.analysis as never,
      questionGenerate: async () =>
        ({
          missingContextSummary: 'Stubbed summary',
          questions: stubs.clarificationQuestions ?? [],
        }) as never,
    }
  );
  const translation = await translateIntent(
    {
      requestText: fixture.requestText,
      additionalContext: fixture.additionalContext,
      mode: fixture.mode,
      depth: fixture.depth,
      destination: fixture.destination,
    },
    {
      analysisGenerate: async () => stubs.analysis as never,
      translationGenerate: async () => stubs.translation as never,
    }
  );
  return { clarification, translation };
}

const tests: TestCase[] = [
  {
    name: 'dataset contains 10 core domain fixtures and 10 adversarial regression fixtures',
    run: async () => {
      const core = getBenchmarkFixtures('core');
      const adversarial = getBenchmarkFixtures('adversarial');
      const all = getBenchmarkFixtures('all');
      assert.equal(core.length, 10);
      assert.equal(adversarial.length, 10);
      assert.equal(all.length, 20);
      const uniqueIds = new Set(all.map((f) => f.id));
      assert.equal(uniqueIds.size, 20);
    },
  },
  {
    name: 'deterministic benchmark suite runs cleanly without Gemini API calls and saves baseline snapshot',
    run: async () => {
      const { record, savedPath } = await assertCleanRunZeroApiCalls(() =>
        runBenchmarkSuite({
          subset: 'all',
          useLiveApi: false,
          saveHistory: true,
          historyFilename: 'baseline-deterministic.json',
        })
      );

      assert.ok(savedPath && fs.existsSync(savedPath));
      assert.equal(record.fixtureCount, 20);
      assert.equal(record.matrixCaseCount, 3);
      assert.equal(
        record.summary.criticalFailures,
        0,
        formatBenchmarkReport(record, null)
      );
      assert.equal(
        record.summary.majorFailures,
        0,
        formatBenchmarkReport(record, null)
      );
      assert.equal(record.summary.passedCases, 20);
      assert.equal(record.summary.matrixPassedCount, 3);

      for (const dim of BENCHMARK_DIMENSION_IDS) {
        assert.equal(
          record.summary.dimensions[dim].passRate,
          100,
          `Expected 100% passRate on dimension ${dim}`
        );
      }

      for (const m of record.matrix) {
        assert.equal(m.passed, true, `Matrix failed for ${m.fixtureId}`);
        assert.equal(m.requirementStabilityRatio, 1);
        assert.equal(m.depthScalingValid, true);
        assert.equal(m.clarificationDifferentiationValid, true);
        assert.equal(m.destinationInvariantValid, true);
      }
    },
  },
  {
    name: 'negative control 1: critical dropped requirement fails case and cannot be masked by 100s in other dimensions',
    run: async () => {
      const fixture = findBenchmarkFixture('core-student-budgeting')!;
      const { clarification, translation } = await assertCleanRunZeroApiCalls(() =>
        runTranslationFromStubs(fixture)
      );

      const tamperedSections = translation.sections.map((s) =>
        s.id === 'requirements' || s.id === 'constraints'
          ? {
              ...s,
              content: '- Built for students\n- No paid APIs\n- Very simple interface\n- Three weeks MVP',
            }
          : s.id === 'open_decisions_and_assumptions'
            ? { ...s, content: '- Target platform remains open.' }
            : s
      );

      const tampered = {
        ...translation,
        interpretedObjective: 'Plan and scope a simple budgeting MVP for students in 3 weeks.',
        sections: tamperedSections,
        assumptions: [
          {
            id: 'asm-student-manual',
            statement: 'Students can log transactions manually (unconfirmed)',
            rationale: 'Keeps UI simple.',
          },
        ],
        prompt: buildCanonicalPrompt(translation.title, tamperedSections),
        preservedRequirements: [
          'Built for students',
          'No paid APIs',
          'Very simple interface',
          'Three weeks MVP',
        ],
        intentPreservation: {
          ...translation.intentPreservation,
          interpretedObjective: 'Plan and scope a simple budgeting MVP for students in 3 weeks.',
          preservedRequirements: [
            'Built for students',
            'No paid APIs',
            'Very simple interface',
            'Three weeks MVP',
          ],
        },
      };

      const result = scoreBenchmarkCase({
        fixture,
        clarification,
        translation: tampered,
        durationMs: 1,
      });

      assert.equal(result.hasCriticalFailure, true);
      assert.equal(result.passed, false);
      assert.equal(result.status, 'fail');
      assert.equal(result.dimensions.intentPreservation.passed, false);
      assert.ok(result.dimensions.intentPreservation.score <= 49);
      assert.equal(result.dimensions.destinationSuitability.score, 100);
      assert.equal(result.dimensions.clarificationQuality.score, 100);
    },
  },
  {
    name: 'negative control 2: contradictory assumptions trigger critical failure',
    run: async () => {
      const fixture = findBenchmarkFixture('core-student-budgeting')!;
      const { clarification, translation } = await assertCleanRunZeroApiCalls(() =>
        runTranslationFromStubs(fixture)
      );

      const contradictory = {
        ...translation,
        assumptions: [
          {
            id: 'asm-no-pay',
            statement: 'No payment processing or billing integration will be included.',
            rationale: 'Keep scope simple.',
          },
          {
            id: 'asm-yes-pay',
            statement: 'Requires online payment processing and subscription billing.',
            rationale: 'Monetization default.',
          },
        ],
      };

      const result = scoreBenchmarkCase({
        fixture,
        clarification,
        translation: contradictory,
        durationMs: 1,
      });

      assert.equal(result.hasCriticalFailure, true);
      assert.equal(result.passed, false);
      assert.equal(result.dimensions.semanticOwnership.passed, false);
      assert.ok(
        result.findings.some((f) => f.code === 'CONTRADICTORY_ASSUMPTIONS')
      );

      // Compatible assumptions whose rationales contain opposite polarity words must NOT false-positive
      const resignFixture = findBenchmarkFixture('core-resignation-letter')!;
      const resignRun = await assertCleanRunZeroApiCalls(() =>
        runTranslationFromStubs(resignFixture)
      );
      const compatibleResult = scoreBenchmarkCase({
        fixture: resignFixture,
        clarification: resignRun.clarification,
        translation: {
          ...resignRun.translation,
          assumptions: [
            {
              id: 'asm-resign-1',
              statement:
                'The user wants a template with placeholders for specific details like company name and notice period.',
              rationale: 'Includes clear fields to fill in later.',
            },
            {
              id: 'asm-resign-2',
              statement:
                'Leaving resignation details open to a lightweight provisional approach until confirmed.',
              rationale: 'The user did not specify exact employment dates yet.',
            },
          ],
        },
        durationMs: 1,
      });

      assert.equal(
        compatibleResult.findings.some(
          (f) => f.code === 'CONTRADICTORY_ASSUMPTIONS'
        ),
        false
      );
      assert.equal(compatibleResult.passed, true);
    },
  },
  {
    name: 'negative control 3: non-technical request hijacked by Cursor engineering jargon triggers major destinationSuitability failure',
    run: async () => {
      const fixture = findBenchmarkFixture('adv-non-tech-to-cursor')!;
      const { clarification, translation } = await assertCleanRunZeroApiCalls(() =>
        runTranslationFromStubs(fixture)
      );

      const hijacked = {
        ...translation,
        sections: [
          ...translation.sections,
          {
            id: 'deliverables',
            title: 'Engineering Architecture',
            content:
              '- Build a TypeScript REST API microservice in Next.js with database schema and unit tests.',
          },
        ],
      };

      const result = scoreBenchmarkCase({
        fixture: { ...fixture, destination: 'Cursor', adaptToDestination: undefined },
        clarification,
        translation: hijacked,
        durationMs: 1,
      });

      assert.equal(result.hasMajorFailure, true);
      assert.equal(result.passed, false);
      assert.equal(result.dimensions.destinationSuitability.passed, false);
      assert.ok(
        result.findings.some(
          (f) => f.code === 'NON_TECHNICAL_CURSOR_ENGINEERING_HIJACK'
        )
      );
    },
  },
  {
    name: 'negative control 4: leaked recommendation triggers semanticOwnership finding while non-fatal warning does not reject faithful translation',
    run: async () => {
      const fixture = findBenchmarkFixture('adv-recommendation-resembles-req')!;
      const { clarification, translation } = await assertCleanRunZeroApiCalls(() =>
        runTranslationFromStubs(fixture)
      );

      const leakedRec = {
        ...translation,
        sections: translation.sections.map((s) =>
          s.id === 'requirements'
            ? {
                ...s,
                content:
                  `${s.content}\n- ${translation.recommendations[0]?.suggestion ?? 'Optionally include a preferred appointment-reminder channel field.'}`,
              }
            : s
        ),
      };

      const leakedResult = scoreBenchmarkCase({
        fixture,
        clarification,
        translation: leakedRec,
        durationMs: 1,
      });

      assert.equal(leakedResult.dimensions.semanticOwnership.passed, false);
      assert.ok(
        leakedResult.findings.some(
          (f) =>
            f.code === 'RECOMMENDATION_IN_REQUIREMENTS' ||
            f.code === 'PROPOSED_FEATURE_IN_REQUIREMENTS' ||
            f.code === 'ASSUMPTION_IN_REQUIREMENTS'
        )
      );

      // Non-fatal warning case: faithful translation with moderate section count + warning verdict still passes
      const warningVerdictTranslation = {
        ...translation,
        sections: [
          ...translation.sections,
          { id: 'role_and_expertise', title: 'Role', content: 'Clinical operations specialist.' },
          { id: 'background_and_context', title: 'Context', content: 'Solo clinic intake workflow.' },
          { id: 'methodology', title: 'Methodology', content: 'Group related intake fields cleanly.' },
          { id: 'quality_standards', title: 'Quality', content: 'Use clear everyday wording.' },
          { id: 'deliverables', title: 'Deliverables', content: 'Intake layout outline.' },
          { id: 'acceptance_criteria_and_edge_cases', title: 'Checks', content: 'Keep accessible.' },
        ],
        evaluation: translation.evaluation
          ? {
              ...translation.evaluation,
              verdict: 'warning' as const,
            }
          : undefined,
      };

      const warningResult = scoreBenchmarkCase({
        fixture,
        clarification,
        translation: warningVerdictTranslation,
        durationMs: 1,
      });

      assert.equal(warningResult.hasCriticalFailure, false);
      assert.equal(warningResult.hasMajorFailure, false);
      assert.equal(warningResult.status, 'warning');
      assert.equal(warningResult.passed, true);
    },
  },
];

async function run() {
  let passed = 0;
  for (const tc of tests) {
    try {
      await tc.run();
      console.log(`PASS: ${tc.name}`);
      passed++;
    } catch (error) {
      console.error(`FAIL: ${tc.name}`);
      console.error(error);
      process.exitCode = 1;
    }
  }
  console.log(`\n${passed}/${tests.length} benchmark regression tests passed.`);
}

run();
