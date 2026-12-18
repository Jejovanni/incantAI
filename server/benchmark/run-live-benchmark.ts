import 'dotenv/config';
import { DEFAULT_GEMINI_MODEL } from '../core/constants';
import { formatBenchmarkReport, runBenchmarkSuite } from './runner';

type Subset = 'core' | 'adversarial' | 'matrix' | 'all';

function parseArg(prefix: string): string | undefined {
  const hit = process.argv.slice(2).find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
}

async function main() {
  const subsetRaw = (parseArg('--subset=') ?? 'all') as Subset;
  const subset: Subset = ['core', 'adversarial', 'matrix', 'all'].includes(
    subsetRaw
  )
    ? subsetRaw
    : 'all';
  const model =
    parseArg('--model=') || process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const delayMs = Number(parseArg('--delay-ms=') ?? 4500);
  const failOnCritical = !process.argv.includes('--no-fail');

  process.env.GEMINI_MODEL = model;

  console.log(
    `Running live INCANT benchmark (subset=${subset}, model=${model}, delayMs=${delayMs})...`
  );

  const { record, savedPath, comparison } = await runBenchmarkSuite({
    subset,
    useLiveApi: true,
    delayMs,
    model,
    saveHistory: true,
  });

  console.log(formatBenchmarkReport(record, comparison));
  if (savedPath) {
    console.log(`\nSaved run record: ${savedPath}`);
  }

  if (failOnCritical && record.summary.criticalFailures > 0) {
    console.error(
      `\nERROR: ${record.summary.criticalFailures} critical intent-preservation failure(s) detected.`
    );
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Fatal error running live benchmark:', err);
  process.exitCode = 1;
});
