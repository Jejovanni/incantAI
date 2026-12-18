import type { BenchmarkFixture } from '../types';
import { ADVERSARIAL_FIXTURES } from './adversarial';
import { CORE_DOMAIN_FIXTURES } from './core-domains';

export { ADVERSARIAL_FIXTURES } from './adversarial';
export { CORE_DOMAIN_FIXTURES } from './core-domains';

export const ALL_BENCHMARK_FIXTURES: BenchmarkFixture[] = [
  ...CORE_DOMAIN_FIXTURES,
  ...ADVERSARIAL_FIXTURES,
];

export function getBenchmarkFixtures(
  subset: 'core' | 'adversarial' | 'all' = 'all'
): BenchmarkFixture[] {
  if (subset === 'core') return CORE_DOMAIN_FIXTURES;
  if (subset === 'adversarial') return ADVERSARIAL_FIXTURES;
  return ALL_BENCHMARK_FIXTURES;
}

export function findBenchmarkFixture(id: string): BenchmarkFixture | undefined {
  return ALL_BENCHMARK_FIXTURES.find((f) => f.id === id);
}
