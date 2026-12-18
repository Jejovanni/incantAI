import {
  AI_DESTINATIONS,
  TRANSLATION_DEPTHS,
} from '../core/constants';
import type {
  AIDestination,
  ExperienceMode,
  TranslationDepth,
} from '../core/types';
import { createClarificationPlan } from '../clarification/service';
import type { ClarifyQuestion, ClarifyResponse } from '../clarification/schemas';
import { translateIntent } from '../translation/service';
import { findBenchmarkFixture } from './fixtures';
import { scoreBenchmarkCase } from './scorer';
import type {
  BenchmarkFinding,
  BenchmarkFixture,
  DeterministicFixtureStubs,
  MatrixConsistencyResult,
  MatrixVariantResult,
} from './types';

export const MATRIX_FIXTURE_IDS = [
  'core-photography-portfolio',
  'core-small-bakery',
  'core-resignation-letter',
] as const;

export const MATRIX_DESTINATIONS: AIDestination[] = [
  'General AI',
  'ChatGPT',
  'Claude',
  'Gemini / Google AI Studio',
  'Cursor',
];

export interface MatrixVariantSpec {
  label: string;
  mode: ExperienceMode;
  depth: TranslationDepth;
  destination: AIDestination;
}

export function buildMatrixVariantSpecs(): MatrixVariantSpec[] {
  return [
    { label: 'quick/standard/General AI', mode: 'quick', depth: 'standard', destination: 'General AI' },
    { label: 'deep/standard/General AI', mode: 'deep', depth: 'standard', destination: 'General AI' },
    { label: 'quick/detailed/General AI', mode: 'quick', depth: 'detailed', destination: 'General AI' },
    { label: 'quick/expert/General AI', mode: 'quick', depth: 'expert', destination: 'General AI' },
    { label: 'quick/standard/ChatGPT', mode: 'quick', depth: 'standard', destination: 'ChatGPT' },
    { label: 'quick/standard/Claude', mode: 'quick', depth: 'standard', destination: 'Claude' },
    {
      label: 'quick/standard/Gemini',
      mode: 'quick',
      depth: 'standard',
      destination: 'Gemini / Google AI Studio',
    },
    { label: 'quick/standard/Cursor', mode: 'quick', depth: 'standard', destination: 'Cursor' },
  ];
}

function tokenizeObjective(text: string): Set<string> {
  const stop = new Set([
    'a', 'an', 'the', 'and', 'or', 'for', 'to', 'of', 'in', 'with', 'without',
    'on', 'that', 'this', 'build', 'create', 'make', 'help', 'me', 'want',
  ]);
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !stop.has(t))
  );
}

function overlapRatio(aText: string, bText: string): number {
  const a = tokenizeObjective(aText);
  const b = tokenizeObjective(bText);
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const token of a) {
    if (b.has(token)) shared++;
  }
  return shared / Math.min(a.size, b.size);
}

function buildMatrixDeterministicStubs(
  fixture: BenchmarkFixture,
  spec: MatrixVariantSpec
): DeterministicFixtureStubs {
  const base = fixture.deterministicStubs;
  if (!base) {
    throw new Error(`Missing deterministicStubs on matrix fixture ${fixture.id}`);
  }

  const deepQuestions: ClarifyQuestion[] =
    spec.mode === 'deep'
      ? fixture.id === 'core-small-bakery'
        ? [
            {
              id: 'q-bakery-model',
              question: 'Are you planning to sell from home/pre-order or lease a storefront?',
              rationale: 'Startup budget, equipment, and licensing depend heavily on the selling model.',
              options: ['Home / pre-order', 'Farmers market stall', 'Small storefront'],
              optional: false,
            },
            {
              id: 'q-bakery-menu',
              question: 'Which baked goods will you focus on at launch?',
              rationale: 'Product focus drives ingredient sourcing and prep workflow.',
              options: ['Artisan bread', 'Custom cakes & pastries', 'Mixed everyday items'],
              optional: true,
            },
          ]
        : fixture.id === 'core-photography-portfolio'
          ? [
              {
                id: 'q-photo-genre',
                question: 'What photography style do you primarily showcase (e.g., weddings, portraits, editorial)?',
                rationale: 'Visual layout pacing varies by genre.',
                options: ['Weddings / events', 'Portraits / editorial', 'Commercial / mixed'],
                optional: true,
              },
            ]
          : [
              {
                id: 'q-resign-date',
                question: 'What will be your final working day or notice period?',
                rationale: 'Lets the letter state exact transition timing if desired.',
                options: ['Standard two weeks', 'Custom date', 'Keep placeholder'],
                optional: true,
              },
            ]
      : base.clarificationQuestions ?? [];

  const analysis = {
    ...base.analysis,
    missingInformation:
      spec.mode === 'deep' && fixture.id === 'core-small-bakery'
        ? [
            {
              topic: 'Operating model (home-based vs storefront)',
              reason: 'Changes capital and operational plan materially.',
              priority: 'high' as const,
            },
          ]
        : base.analysis.missingInformation,
  };

  const sections = base.translation.sections.map((section) => {
    if (section.id === 'output_format') {
      const destNote =
        spec.destination === 'Cursor'
          ? 'Organize as crisp structured Markdown instructions keeping the original non-software domain intact.'
          : `Tailor presentation cleanly for ${spec.destination}.`;
      return {
        ...section,
        content: `${section.content} ${destNote}`,
      };
    }
    return section;
  });

  if (
    (spec.depth === 'detailed' || spec.depth === 'expert') &&
    !sections.some((s) => s.id === 'methodology')
  ) {
    sections.splice(Math.max(1, sections.length - 1), 0, {
      id: 'methodology',
      title: 'Methodology',
      content:
        spec.depth === 'expert'
          ? 'Apply disciplined domain reasoning, explicit edge-case checks, and proportional detail without expanding user scope.'
          : 'Follow a clear, practical step-by-step execution sequence aligned with the user objective.',
    });
  }

  return {
    analysis,
    clarificationQuestions: deepQuestions,
    translation: {
      ...base.translation,
      sections,
      intentPreservation: {
        ...base.translation.intentPreservation,
        status:
          deepQuestions.length > 0
            ? 'preserved_with_clarifications'
            : 'preserved',
      },
    },
  };
}

export interface RunMatrixOptions {
  useLiveApi?: boolean;
  delayMs?: number;
  fixtureIds?: string[];
  sleepFn?: (ms: number) => Promise<void>;
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientLiveError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const statusCode = (err as { statusCode?: number })?.statusCode;
  return (
    statusCode === 504 ||
    statusCode === 503 ||
    statusCode === 429 ||
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('504') ||
    msg.includes('500') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('timed out') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

async function withMatrixTransientRetry<T>(
  fn: () => Promise<T>,
  useLiveApi: boolean,
  delayMs: number,
  sleepFn: (ms: number) => Promise<void>
): Promise<T> {
  const maxAttempts = useLiveApi ? 3 : 1;
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (!useLiveApi || attempt === maxAttempts || !isTransientLiveError(err)) {
        throw err;
      }
      const backoffMs = Math.max(delayMs * 2, 10_000) * attempt;
      console.warn(
        `[live-matrix-retry] transient error (attempt ${attempt}/${maxAttempts}), retrying in ${backoffMs}ms...`
      );
      await sleepFn(backoffMs);
    }
  }
  throw lastError;
}

export async function runConsistencyMatrix(
  options: RunMatrixOptions = {}
): Promise<MatrixConsistencyResult[]> {
  const fixtureIds = options.fixtureIds ?? [...MATRIX_FIXTURE_IDS];
  const specs = buildMatrixVariantSpecs();
  const sleep = options.sleepFn ?? defaultSleep;
  const results: MatrixConsistencyResult[] = [];

  for (const fixtureId of fixtureIds) {
    const fixture = findBenchmarkFixture(fixtureId);
    if (!fixture) {
      throw new Error(`Matrix fixture "${fixtureId}" not found.`);
    }

    const variants: MatrixVariantResult[] = [];

    for (let i = 0; i < specs.length; i++) {
      const spec = specs[i];
      if (options.useLiveApi && options.delayMs && (i > 0 || results.length > 0)) {
        await sleep(options.delayMs);
      }

      const stubs = options.useLiveApi
        ? undefined
        : buildMatrixDeterministicStubs(fixture, spec);

      try {
        const clarification: ClarifyResponse = await withMatrixTransientRetry(
          () =>
            createClarificationPlan(
              {
                requestText: fixture.requestText,
                additionalContext: fixture.additionalContext,
                mode: spec.mode,
              },
              stubs
                ? {
                    analysisGenerate: async () => stubs.analysis as never,
                    questionGenerate: async () =>
                      ({
                        missingContextSummary:
                          stubs.clarificationQuestions?.length
                            ? 'Clarification helpful on key open choices.'
                            : 'Request already provides enough context to proceed.',
                        questions: stubs.clarificationQuestions ?? [],
                      }) as never,
                  }
                : undefined
            ),
          Boolean(options.useLiveApi),
          options.delayMs ?? 4500,
          sleep
        );

        if (options.useLiveApi && options.delayMs) {
          await sleep(options.delayMs);
        }

        const translation = await withMatrixTransientRetry(
          () =>
            translateIntent(
              {
                requestText: fixture.requestText,
                additionalContext: fixture.additionalContext,
                mode: spec.mode,
                depth: spec.depth,
                destination: spec.destination,
              },
              stubs
                ? {
                    analysisGenerate: async () => stubs.analysis as never,
                    translationGenerate: async () => stubs.translation as never,
                  }
                : undefined
            ),
          Boolean(options.useLiveApi),
          options.delayMs ?? 4500,
          sleep
        );

        const variantFixture: BenchmarkFixture = {
          ...fixture,
          mode: spec.mode,
          depth: spec.depth,
          destination: spec.destination,
        };

        const scored = scoreBenchmarkCase({
          fixture: variantFixture,
          clarification,
          translation,
          durationMs: 0,
        });

        const dimensionScores = {
          intentPreservation: scored.dimensions.intentPreservation.score,
          semanticOwnership: scored.dimensions.semanticOwnership.score,
          scopeDiscipline: scored.dimensions.scopeDiscipline.score,
          destinationSuitability: scored.dimensions.destinationSuitability.score,
          clarificationQuality: scored.dimensions.clarificationQuality.score,
        };

        variants.push({
          variantLabel: spec.label,
          mode: spec.mode,
          depth: spec.depth,
          destination: spec.destination,
          passed: scored.passed,
          hasCriticalFailure: scored.hasCriticalFailure,
          interpretedObjective: translation.interpretedObjective,
          preservedRequirements: translation.preservedRequirements,
          assumptionCount: translation.assumptions.length,
          sectionIds: translation.sections.map((s) => s.id),
          clarificationReadiness: clarification.readiness,
          clarificationQuestionCount: clarification.questions.length,
          requiredQuestionCount: clarification.questions.filter((q) => !q.optional)
            .length,
          dimensionScores,
          findings: scored.findings,
        });

        if (options.useLiveApi) {
          const crit = scored.findings.filter((f) => f.severity === 'critical').length;
          const maj = scored.findings.filter((f) => f.severity === 'major').length;
          console.log(
            `[live-matrix] ${fixture.id} [${i + 1}/${specs.length}] ${spec.label} -> ${scored.status} (crit=${crit}, maj=${maj})`
          );
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        variants.push({
          variantLabel: spec.label,
          mode: spec.mode,
          depth: spec.depth,
          destination: spec.destination,
          passed: false,
          hasCriticalFailure: true,
          interpretedObjective: '',
          preservedRequirements: [],
          assumptionCount: 0,
          sectionIds: [],
          clarificationQuestionCount: 0,
          requiredQuestionCount: 0,
          dimensionScores: {
            intentPreservation: 0,
            semanticOwnership: 100,
            scopeDiscipline: 100,
            destinationSuitability: 100,
            clarificationQuality: 100,
          },
          findings: [
            {
              dimension: 'intentPreservation',
              severity: 'critical',
              code: 'MATRIX_EXECUTION_ERROR',
              message,
            },
          ],
        });
        if (options.useLiveApi) {
          console.error(
            `[live-matrix] ${fixture.id} [${i + 1}/${specs.length}] ${spec.label} -> ERROR: ${message}`
          );
        }
      }
    }

    const matrixFindings: BenchmarkFinding[] = [];
    const anchor = variants[0];
    const objectiveOverlaps = variants
      .slice(1)
      .map((v) =>
        overlapRatio(anchor.interpretedObjective, v.interpretedObjective)
      );
    const objectiveStabilityRatio =
      objectiveOverlaps.length > 0 ? Math.min(...objectiveOverlaps) : 1;

    const minOverlapTerms =
      fixture.expectedOutputCharacteristics.minObjectiveOverlapTerms;
    const allKeepCoreTerms = variants.every((v) => {
      const lower = v.interpretedObjective.toLowerCase();
      return (
        minOverlapTerms.length === 0 ||
        minOverlapTerms.some((term) => lower.includes(term.toLowerCase()))
      );
    });

    if (!allKeepCoreTerms || objectiveStabilityRatio < 0.15) {
      matrixFindings.push({
        dimension: 'intentPreservation',
        severity: 'critical',
        code: 'MATRIX_OBJECTIVE_INSTABILITY',
        message: `Matrix objective stability dropped (min overlap=${objectiveStabilityRatio.toFixed(2)}, coreTermsIntact=${allKeepCoreTerms}).`,
      });
    }

    const lostReqsCount = variants.filter((v) =>
      v.findings.some(
        (f) =>
          f.code === 'EXPLICIT_REQUIREMENT_LOST' ||
          f.code === 'EXPLICIT_REQUIREMENT_NOT_IN_REQUIREMENTS' ||
          f.code === 'REQUIREMENT_DEMOTED_TO_ASSUMPTION'
      )
    ).length;

    const requirementStabilityRatio =
      (variants.length - lostReqsCount) / Math.max(1, variants.length);

    if (requirementStabilityRatio < 1) {
      matrixFindings.push({
        dimension: 'intentPreservation',
        severity: 'critical',
        code: 'MATRIX_REQUIREMENT_INSTABILITY',
        message: `${lostReqsCount} of ${variants.length} matrix variants lost or demoted explicit requirements.`,
      });
    }

    const quickVar = variants.find((v) => v.mode === 'quick' && v.depth === 'standard' && v.destination === 'General AI')!;
    const deepVar = variants.find((v) => v.mode === 'deep')!;
    const detailedVar = variants.find((v) => v.depth === 'detailed')!;
    const expertVar = variants.find((v) => v.depth === 'expert')!;

    const depthClean =
      !quickVar.hasCriticalFailure &&
      !detailedVar.hasCriticalFailure &&
      !expertVar.hasCriticalFailure &&
      detailedVar.sectionIds.length >= quickVar.sectionIds.length - 1 &&
      expertVar.sectionIds.length >= quickVar.sectionIds.length - 1;

    if (!depthClean) {
      matrixFindings.push({
        dimension: 'scopeDiscipline',
        severity: 'major',
        code: 'MATRIX_DEPTH_REGRESSION',
        message: 'Detailed or Expert depth introduced a critical failure or collapsed core sections.',
      });
    }

    const quickNonBlocking =
      quickVar.requiredQuestionCount === 0 &&
      quickVar.clarificationReadiness !== 'needs_clarification';
    const deepClarifiesWhenExpected =
      fixture.expectedClarificationBehavior.expectedInDeep !== 'questions_expected' ||
      deepVar.clarificationQuestionCount >= 1;
    const clarificationDifferentiationValid =
      quickNonBlocking && deepClarifiesWhenExpected;

    if (!clarificationDifferentiationValid) {
      matrixFindings.push({
        dimension: 'clarificationQuality',
        severity: 'major',
        code: 'MATRIX_MODE_CLARIFICATION_MISMATCH',
        message: `Quick/Deep clarification differentiation failed (quickReq=${quickVar.requiredQuestionCount}, deepQ=${deepVar.clarificationQuestionCount}).`,
      });
    }

    const destVariants = variants.filter((v) =>
      (MATRIX_DESTINATIONS as string[]).includes(v.destination) &&
      v.mode === 'quick' &&
      v.depth === 'standard'
    );
    const destinationInvariantValid = destVariants.every(
      (v) =>
        !v.hasCriticalFailure &&
        v.dimensionScores.destinationSuitability >= 75
    );

    if (!destinationInvariantValid) {
      matrixFindings.push({
        dimension: 'destinationSuitability',
        severity: 'major',
        code: 'MATRIX_DESTINATION_INVARIANT_BROKEN',
        message: 'One or more destination variants failed suitability or changed the underlying task.',
      });
    }

    const hasCriticalOrMajor =
      matrixFindings.some(
        (f) => f.severity === 'critical' || f.severity === 'major'
      ) || variants.some((v) => v.hasCriticalFailure);

    results.push({
      fixtureId: fixture.id,
      title: fixture.title,
      passed: !hasCriticalOrMajor,
      objectiveStabilityRatio: Number(objectiveStabilityRatio.toFixed(2)),
      requirementStabilityRatio: Number(requirementStabilityRatio.toFixed(2)),
      depthScalingValid: depthClean,
      clarificationDifferentiationValid,
      destinationInvariantValid,
      variants,
      findings: matrixFindings,
    });
  }

  return results;
}

// Keep unused imports check clean for future callers
export { AI_DESTINATIONS, TRANSLATION_DEPTHS };
