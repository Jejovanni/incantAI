import { DEFAULT_GEMINI_MODEL } from '../core/constants';
import { adaptTranslationDestination } from '../adapters/service';
import { createClarificationPlan } from '../clarification/service';
import { translateIntent } from '../translation/service';
import { getBenchmarkFixtures } from './fixtures';
import { MATRIX_FIXTURE_IDS, runConsistencyMatrix } from './matrix';
import { scoreBenchmarkCase, summarizeBenchmarkRun } from './scorer';
import {
  compareBenchmarkRuns,
  computeEvaluatorVersion,
  computePromptVersion,
  loadLatestRun,
  saveBenchmarkRun,
  type BenchmarkRunComparison,
} from './storage';
import {
  BENCHMARK_DIMENSION_IDS,
  type BenchmarkCaseResult,
  type BenchmarkFixture,
  type BenchmarkRunRecord,
  type MatrixConsistencyResult,
} from './types';

function sleep(ms: number): Promise<void> {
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

async function withTransientRetry<T>(
  fn: () => Promise<T>,
  useLiveApi: boolean,
  delayMs: number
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
        `[live-retry] transient error (attempt ${attempt}/${maxAttempts}), retrying in ${backoffMs}ms...`
      );
      await sleep(backoffMs);
    }
  }
  throw lastError;
}

async function runSingleFixture(
  fixture: BenchmarkFixture,
  options: { useLiveApi: boolean; delayMs: number }
): Promise<BenchmarkCaseResult> {
  const startedAt = Date.now();
  const stubs = options.useLiveApi ? undefined : fixture.deterministicStubs;

  if (!options.useLiveApi && !stubs) {
    throw new Error(
      `Fixture "${fixture.id}" is missing deterministicStubs for deterministic run.`
    );
  }

  try {
    const clarification = await withTransientRetry(
      () =>
        createClarificationPlan(
          {
            requestText: fixture.requestText,
            additionalContext: fixture.additionalContext,
            mode: fixture.mode,
          },
          stubs
            ? {
                analysisGenerate: async () => stubs.analysis as never,
                questionGenerate: async () =>
                  ({
                    missingContextSummary:
                      stubs.clarificationQuestions?.length
                        ? 'Missing context identified cleanly.'
                        : 'Request already has sufficient context.',
                    questions: stubs.clarificationQuestions ?? [],
                  }) as never,
              }
            : undefined
        ),
      options.useLiveApi,
      options.delayMs
    );

    if (options.useLiveApi && options.delayMs > 0) {
      await sleep(options.delayMs);
    }

    const translation = await withTransientRetry(
      () =>
        translateIntent(
          {
            requestText: fixture.requestText,
            additionalContext: fixture.additionalContext,
            mode: fixture.mode,
            depth: fixture.depth,
            destination: fixture.destination,
          },
          stubs
            ? {
                analysisGenerate: async () => stubs.analysis as never,
                translationGenerate: async () => stubs.translation as never,
              }
            : undefined
        ),
      options.useLiveApi,
      options.delayMs
    );

    let adaptation;
    if (fixture.adaptToDestination) {
      if (options.useLiveApi && options.delayMs > 0) {
        await sleep(options.delayMs);
      }

      adaptation = await withTransientRetry(
        () =>
          adaptTranslationDestination(
            {
              originalRequest: fixture.requestText,
              targetDestination: fixture.adaptToDestination!,
              currentVersion: {
                title: translation.title,
                destination: fixture.destination,
                depth: fixture.depth,
                primaryDiscipline: translation.primaryDiscipline,
                secondaryDisciplines: translation.secondaryDisciplines,
                interpretedObjective: translation.interpretedObjective,
                sections: translation.sections,
                intentPreservation: translation.intentPreservation,
                terminology: translation.terminology,
                assumptions: translation.assumptions,
                recommendations: translation.recommendations,
                unresolvedQuestions: translation.unresolvedQuestions,
                quality: translation.quality,
                domainAnalysis: translation.domainAnalysis,
                prompt: translation.prompt,
              },
            },
            stubs?.adaptation
              ? {
                  generate: async () => stubs.adaptation as never,
                }
              : undefined
          ),
        options.useLiveApi,
        options.delayMs
      );
    }

    return scoreBenchmarkCase({
      fixture,
      clarification,
      translation,
      adaptation,
      durationMs: Date.now() - startedAt,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const failedDimensions = Object.fromEntries(
      BENCHMARK_DIMENSION_IDS.map((dim) => [
        dim,
        {
          dimension: dim,
          score: 0,
          passed: dim !== 'intentPreservation',
          highestSeverity: dim === 'intentPreservation' ? ('critical' as const) : null,
          findings:
            dim === 'intentPreservation'
              ? [
                  {
                    dimension: 'intentPreservation' as const,
                    severity: 'critical' as const,
                    code: 'EXECUTION_ERROR',
                    message,
                  },
                ]
              : [],
        },
      ])
    ) as BenchmarkCaseResult['dimensions'];

    return {
      fixtureId: fixture.id,
      title: fixture.title,
      category: fixture.category,
      domain: fixture.expectedPrimaryDomain,
      taskType: fixture.expectedTaskType,
      mode: fixture.mode,
      depth: fixture.depth,
      destination: fixture.adaptToDestination ?? fixture.destination,
      passed: false,
      status: 'fail',
      hasCriticalFailure: true,
      hasMajorFailure: false,
      dimensions: failedDimensions,
      findings: failedDimensions.intentPreservation.findings,
      repaired: false,
      clarificationQuestionCount: 0,
      interpretedObjective: '',
      preservedRequirementsCount: 0,
      assumptionCount: 0,
      recommendationCount: 0,
      sectionIds: [],
      adaptationApplied: false,
      durationMs: Date.now() - startedAt,
      error: message,
    };
  }
}

export interface RunBenchmarkSuiteOptions {
  subset?: 'core' | 'adversarial' | 'matrix' | 'all';
  useLiveApi?: boolean;
  delayMs?: number;
  model?: string;
  saveHistory?: boolean;
  historyFilename?: string;
}

export interface RunBenchmarkSuiteOutput {
  record: BenchmarkRunRecord;
  savedPath?: string;
  comparison: BenchmarkRunComparison | null;
}

export async function runBenchmarkSuite(
  options: RunBenchmarkSuiteOptions = {}
): Promise<RunBenchmarkSuiteOutput> {
  const subset = options.subset ?? 'all';
  const useLiveApi = Boolean(options.useLiveApi);
  const delayMs = options.delayMs ?? (useLiveApi ? 4500 : 0);
  const model = useLiveApi
    ? options.model?.trim() || process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL
    : 'deterministic-stub';

  const fixtures =
    subset === 'matrix'
      ? []
      : getBenchmarkFixtures(
          subset === 'core'
            ? 'core'
            : subset === 'adversarial'
              ? 'adversarial'
              : 'all'
        );

  const cases: BenchmarkCaseResult[] = [];
  for (let i = 0; i < fixtures.length; i++) {
    if (useLiveApi && delayMs > 0 && i > 0) {
      await sleep(delayMs);
    }
    const result = await runSingleFixture(fixtures[i], { useLiveApi, delayMs });
    if (useLiveApi) {
      const crit = result.findings.filter((f) => f.severity === 'critical').length;
      const maj = result.findings.filter((f) => f.severity === 'major').length;
      console.log(
        `[live] [${i + 1}/${fixtures.length}] ${result.fixtureId} -> ${result.status} (crit=${crit}, maj=${maj})`
      );
    }
    cases.push(result);
  }

  let matrix: MatrixConsistencyResult[] = [];
  if (subset === 'matrix' || subset === 'all') {
    if (useLiveApi && delayMs > 0 && fixtures.length > 0) {
      await sleep(delayMs);
    }
    matrix = await runConsistencyMatrix({
      useLiveApi,
      delayMs,
      fixtureIds: [...MATRIX_FIXTURE_IDS],
    });
  }

  const timestamp = new Date().toISOString();
  const runType = useLiveApi ? 'live' : 'deterministic';
  const record: BenchmarkRunRecord = {
    runId: `${runType}-${subset}-${Date.now()}`,
    timestamp,
    runType,
    subset,
    model,
    promptVersion: computePromptVersion(),
    evaluatorVersion: computeEvaluatorVersion(),
    fixtureCount: cases.length,
    matrixCaseCount: matrix.length,
    cases,
    matrix,
    summary: summarizeBenchmarkRun(cases, matrix),
  };

  let savedPath: string | undefined;
  let comparison: BenchmarkRunComparison | null = null;

  const previous = loadLatestRun(runType);
  if (options.saveHistory !== false) {
    savedPath = saveBenchmarkRun(record, {
      filename: options.historyFilename,
    });
    const prevAfter = loadLatestRun(runType, savedPath);
    if (prevAfter) {
      comparison = compareBenchmarkRuns(prevAfter, record);
    }
  } else if (previous) {
    comparison = compareBenchmarkRuns(previous, record);
  }

  return { record, savedPath, comparison };
}

export function formatBenchmarkReport(
  record: BenchmarkRunRecord,
  comparison: BenchmarkRunComparison | null
): string {
  const lines: string[] = [];
  lines.push(
    `=== INCANT Benchmark Run (${record.runType.toUpperCase()} / ${record.subset}) ===`
  );
  lines.push(
    `Model: ${record.model} | Prompts: ${record.promptVersion} | Evaluator: ${record.evaluatorVersion}`
  );
  lines.push(
    `Cases: ${record.summary.passedCases}/${record.summary.totalCases} passed (${record.summary.warningCases} warnings, ${record.summary.failedCases} failed) | Critical=${record.summary.criticalFailures}, Major=${record.summary.majorFailures}, Moderate=${record.summary.moderateFailures}, Minor=${record.summary.minorFailures}`
  );

  lines.push('');
  lines.push('Dimensions:');
  for (const dim of BENCHMARK_DIMENSION_IDS) {
    const d = record.summary.dimensions[dim];
    lines.push(
      `  - ${dim}: avg=${d.averageScore}/100, passRate=${d.passRate}%, crit=${d.criticalCount}, maj=${d.majorCount}, mod=${d.moderateCount}, min=${d.minorCount}`
    );
  }

  if (record.matrix.length > 0) {
    lines.push('');
    lines.push(
      `Consistency Matrix: ${record.summary.matrixPassedCount}/${record.summary.matrixTotalCount} passed`
    );
    for (const m of record.matrix) {
      lines.push(
        `  - ${m.fixtureId}: ${m.passed ? 'PASS' : 'FAIL'} (objOverlap=${m.objectiveStabilityRatio}, reqStability=${m.requirementStabilityRatio}, depth=${m.depthScalingValid}, clarify=${m.clarificationDifferentiationValid}, dest=${m.destinationInvariantValid})`
      );
    }
  }

  const failingOrWarning = record.cases.filter((c) => !c.passed || c.findings.length > 0);
  if (failingOrWarning.length > 0) {
    lines.push('');
    lines.push('Findings:');
    for (const c of failingOrWarning) {
      lines.push(`  [${c.status.toUpperCase()}] ${c.fixtureId} (${c.destination}, ${c.mode}/${c.depth})`);
      for (const f of c.findings) {
        lines.push(`    - (${f.severity}/${f.dimension}) ${f.code}: ${f.message}`);
      }
    }
  }

  if (comparison) {
    lines.push('');
    lines.push(
      `Baseline Delta vs ${comparison.previousRunId} (${comparison.previousModel}): passedDelta=${comparison.passedDelta >= 0 ? '+' : ''}${comparison.passedDelta}, criticalDelta=${comparison.criticalDelta}, majorDelta=${comparison.majorDelta}`
    );
  }

  return lines.join('\n');
}
