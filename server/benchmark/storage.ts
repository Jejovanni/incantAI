import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  BENCHMARK_DIMENSION_IDS,
  BenchmarkRunRecordSchema,
  type BenchmarkDimensionId,
  type BenchmarkRunRecord,
} from './types';

const BENCHMARK_DIR = import.meta.dirname;
const SERVER_DIR = path.resolve(BENCHMARK_DIR, '..');
export const BENCHMARK_HISTORY_DIR = path.join(BENCHMARK_DIR, 'history');

function hashFiles(relativePaths: string[]): string {
  const hash = crypto.createHash('sha256');
  for (const rel of [...relativePaths].sort()) {
    const absPath = path.join(SERVER_DIR, rel);
    hash.update(rel);
    if (fs.existsSync(absPath)) {
      hash.update(fs.readFileSync(absPath, 'utf8'));
    } else {
      hash.update('<missing>');
    }
  }
  return hash.digest('hex').slice(0, 12);
}

export function computePromptVersion(): string {
  return `prompts-${hashFiles([
    'prompts/system.ts',
    'prompts/analysis.ts',
    'prompts/clarification.ts',
    'prompts/translation.ts',
    'adapters/registry.ts',
    'translation/instruction-builder.ts',
  ])}`;
}

export function computeEvaluatorVersion(): string {
  return `eval-${hashFiles([
    'evaluation/deterministic-checks.ts',
    'evaluation/evaluator.ts',
    'benchmark/scorer.ts',
    'core/assumptions.ts',
  ])}`;
}

export function ensureHistoryDir(): string {
  fs.mkdirSync(BENCHMARK_HISTORY_DIR, { recursive: true });
  return BENCHMARK_HISTORY_DIR;
}

export function saveBenchmarkRun(
  record: BenchmarkRunRecord,
  options?: { filename?: string }
): string {
  ensureHistoryDir();
  const validated = BenchmarkRunRecordSchema.parse(record);
  const safeTimestamp = validated.timestamp.replace(/[:.]/g, '-');
  const fileName =
    options?.filename ??
    `${validated.runType}-${validated.subset}-${safeTimestamp}.json`;
  const targetPath = path.join(BENCHMARK_HISTORY_DIR, fileName);
  fs.writeFileSync(targetPath, `${JSON.stringify(validated, null, 2)}\n`, 'utf8');
  return targetPath;
}

export function loadBenchmarkRun(filePath: string): BenchmarkRunRecord | null {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return BenchmarkRunRecordSchema.parse(raw);
}

export function listBenchmarkRuns(
  runType?: 'deterministic' | 'live'
): string[] {
  if (!fs.existsSync(BENCHMARK_HISTORY_DIR)) {
    return [];
  }
  return fs
    .readdirSync(BENCHMARK_HISTORY_DIR)
    .filter((name) => name.endsWith('.json'))
    .filter((name) => (runType ? name.startsWith(runType) : true))
    .sort()
    .map((name) => path.join(BENCHMARK_HISTORY_DIR, name));
}

export function loadLatestRun(
  runType: 'deterministic' | 'live',
  excludeFile?: string
): BenchmarkRunRecord | null {
  const candidates = listBenchmarkRuns(runType).filter(
    (fullPath) => !excludeFile || path.resolve(fullPath) !== path.resolve(excludeFile)
  );
  if (candidates.length === 0) {
    return null;
  }
  const latestPath = candidates[candidates.length - 1];
  return loadBenchmarkRun(latestPath);
}

export interface BenchmarkRunComparison {
  previousRunId: string;
  previousTimestamp: string;
  previousModel: string;
  currentRunId: string;
  currentModel: string;
  promptChanged: boolean;
  evaluatorChanged: boolean;
  passedDelta: number;
  criticalDelta: number;
  majorDelta: number;
  dimensionDeltas: Record<BenchmarkDimensionId, number>;
  newFailures: string[];
  resolvedFailures: string[];
}

export function compareBenchmarkRuns(
  previous: BenchmarkRunRecord,
  current: BenchmarkRunRecord
): BenchmarkRunComparison {
  const prevById = new Map(previous.cases.map((c) => [c.fixtureId, c]));
  const currById = new Map(current.cases.map((c) => [c.fixtureId, c]));

  const newFailures: string[] = [];
  const resolvedFailures: string[] = [];

  for (const [id, curr] of currById.entries()) {
    const prev = prevById.get(id);
    if (!prev) continue;
    if (prev.passed && !curr.passed) {
      newFailures.push(id);
    } else if (!prev.passed && curr.passed) {
      resolvedFailures.push(id);
    }
  }

  const dimensionDeltas = Object.fromEntries(
    BENCHMARK_DIMENSION_IDS.map((dim) => [
      dim,
      Number(
        (
          current.summary.dimensions[dim].averageScore -
          previous.summary.dimensions[dim].averageScore
        ).toFixed(2)
      ),
    ])
  ) as Record<BenchmarkDimensionId, number>;

  return {
    previousRunId: previous.runId,
    previousTimestamp: previous.timestamp,
    previousModel: previous.model,
    currentRunId: current.runId,
    currentModel: current.model,
    promptChanged: previous.promptVersion !== current.promptVersion,
    evaluatorChanged: previous.evaluatorVersion !== current.evaluatorVersion,
    passedDelta: current.summary.passedCases - previous.summary.passedCases,
    criticalDelta:
      current.summary.criticalFailures - previous.summary.criticalFailures,
    majorDelta: current.summary.majorFailures - previous.summary.majorFailures,
    dimensionDeltas,
    newFailures,
    resolvedFailures,
  };
}
