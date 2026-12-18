import { z } from 'zod';
import {
  AI_DESTINATIONS,
  EXPERIENCE_MODES,
  INTENT_DOMAINS,
  TASK_TYPES,
  TRANSLATION_DEPTHS,
} from '../core/constants';
import type {
  AIDestination,
  ExperienceMode,
  TranslationDepth,
} from '../core/types';
import type { IntentAnalysis } from '../intelligence/intent-analyzer';
import type { ClarifyQuestion } from '../clarification/schemas';
import type { TranslateModelResponse } from '../translation/schemas';
import type { AdaptModelResponse } from '../adapters/schemas';

export const BENCHMARK_SEVERITIES = [
  'critical',
  'major',
  'moderate',
  'minor',
] as const;

export type BenchmarkSeverity = (typeof BENCHMARK_SEVERITIES)[number];

export const BENCHMARK_DIMENSION_IDS = [
  'intentPreservation',
  'semanticOwnership',
  'scopeDiscipline',
  'destinationSuitability',
  'clarificationQuality',
] as const;

export type BenchmarkDimensionId = (typeof BENCHMARK_DIMENSION_IDS)[number];

export const BenchmarkSeveritySchema = z.enum(BENCHMARK_SEVERITIES);
export const BenchmarkDimensionIdSchema = z.enum(BENCHMARK_DIMENSION_IDS);

export const BenchmarkFindingSchema = z.object({
  dimension: BenchmarkDimensionIdSchema,
  severity: BenchmarkSeveritySchema,
  code: z.string(),
  message: z.string(),
  evidence: z.string().optional(),
});

export type BenchmarkFinding = z.infer<typeof BenchmarkFindingSchema>;

export const DimensionScoreSchema = z.object({
  dimension: BenchmarkDimensionIdSchema,
  score: z.number().min(0).max(100),
  passed: z.boolean(),
  highestSeverity: BenchmarkSeveritySchema.nullable(),
  findings: z.array(BenchmarkFindingSchema),
});

export type DimensionScore = z.infer<typeof DimensionScoreSchema>;

export const BenchmarkCaseResultSchema = z.object({
  fixtureId: z.string(),
  title: z.string(),
  category: z.enum(['core', 'adversarial']),
  domain: z.string(),
  taskType: z.string(),
  mode: z.enum(EXPERIENCE_MODES),
  depth: z.enum(TRANSLATION_DEPTHS),
  destination: z.enum(AI_DESTINATIONS),
  passed: z.boolean(),
  status: z.enum(['pass', 'warning', 'fail']),
  hasCriticalFailure: z.boolean(),
  hasMajorFailure: z.boolean(),
  dimensions: z.record(BenchmarkDimensionIdSchema, DimensionScoreSchema),
  findings: z.array(BenchmarkFindingSchema),
  pipelineVerdict: z.string().optional(),
  repaired: z.boolean(),
  clarificationReadiness: z.string().optional(),
  clarificationQuestionCount: z.number(),
  interpretedObjective: z.string(),
  preservedRequirementsCount: z.number(),
  assumptionCount: z.number(),
  recommendationCount: z.number(),
  sectionIds: z.array(z.string()),
  adaptationApplied: z.boolean(),
  adaptedDestination: z.string().optional(),
  durationMs: z.number(),
  error: z.string().optional(),
});

export type BenchmarkCaseResult = z.infer<typeof BenchmarkCaseResultSchema>;

export const MatrixVariantResultSchema = z.object({
  variantLabel: z.string(),
  mode: z.enum(EXPERIENCE_MODES),
  depth: z.enum(TRANSLATION_DEPTHS),
  destination: z.enum(AI_DESTINATIONS),
  passed: z.boolean(),
  hasCriticalFailure: z.boolean(),
  interpretedObjective: z.string(),
  preservedRequirements: z.array(z.string()),
  assumptionCount: z.number(),
  sectionIds: z.array(z.string()),
  clarificationReadiness: z.string().optional(),
  clarificationQuestionCount: z.number(),
  requiredQuestionCount: z.number(),
  dimensionScores: z.record(BenchmarkDimensionIdSchema, z.number()),
  findings: z.array(BenchmarkFindingSchema),
});

export type MatrixVariantResult = z.infer<typeof MatrixVariantResultSchema>;

export const MatrixConsistencyResultSchema = z.object({
  fixtureId: z.string(),
  title: z.string(),
  passed: z.boolean(),
  objectiveStabilityRatio: z.number(),
  requirementStabilityRatio: z.number(),
  depthScalingValid: z.boolean(),
  clarificationDifferentiationValid: z.boolean(),
  destinationInvariantValid: z.boolean(),
  variants: z.array(MatrixVariantResultSchema),
  findings: z.array(BenchmarkFindingSchema),
});

export type MatrixConsistencyResult = z.infer<
  typeof MatrixConsistencyResultSchema
>;

export const DimensionSummarySchema = z.object({
  dimension: BenchmarkDimensionIdSchema,
  averageScore: z.number(),
  passRate: z.number(),
  criticalCount: z.number(),
  majorCount: z.number(),
  moderateCount: z.number(),
  minorCount: z.number(),
});

export type DimensionSummary = z.infer<typeof DimensionSummarySchema>;

export const GroupBreakdownSchema = z.object({
  key: z.string(),
  total: z.number(),
  passed: z.number(),
  warnings: z.number(),
  failed: z.number(),
  criticalFailures: z.number(),
  majorFailures: z.number(),
  dimensionAverages: z.record(BenchmarkDimensionIdSchema, z.number()),
});

export type GroupBreakdown = z.infer<typeof GroupBreakdownSchema>;

export const BenchmarkSummarySchema = z.object({
  totalCases: z.number(),
  passedCases: z.number(),
  warningCases: z.number(),
  failedCases: z.number(),
  criticalFailures: z.number(),
  majorFailures: z.number(),
  moderateFailures: z.number(),
  minorFailures: z.number(),
  matrixPassedCount: z.number(),
  matrixTotalCount: z.number(),
  dimensions: z.record(BenchmarkDimensionIdSchema, DimensionSummarySchema),
  byDomain: z.array(GroupBreakdownSchema),
  byDestination: z.array(GroupBreakdownSchema),
  byMode: z.array(GroupBreakdownSchema),
  byDepth: z.array(GroupBreakdownSchema),
});

export type BenchmarkSummary = z.infer<typeof BenchmarkSummarySchema>;

export const BenchmarkRunRecordSchema = z.object({
  runId: z.string(),
  timestamp: z.string(),
  runType: z.enum(['deterministic', 'live']),
  subset: z.enum(['core', 'adversarial', 'matrix', 'all']),
  model: z.string(),
  promptVersion: z.string(),
  evaluatorVersion: z.string(),
  fixtureCount: z.number(),
  matrixCaseCount: z.number(),
  cases: z.array(BenchmarkCaseResultSchema),
  matrix: z.array(MatrixConsistencyResultSchema),
  summary: BenchmarkSummarySchema,
});

export type BenchmarkRunRecord = z.infer<typeof BenchmarkRunRecordSchema>;

export interface ExplicitRequirementSpec {
  label: string;
  /** Keywords where at least one match (or weighted match) confirms presence in output */
  keywords: string[];
  /** Strict substrings/stems that must appear inside preserved requirements / requirements section */
  requiredKeywords?: string[];
}

export interface ExplicitConstraintSpec {
  label: string;
  keywords: string[];
}

export interface ProhibitedExpansionSpec {
  label: string;
  terms: string[];
  severity?: BenchmarkSeverity;
}

export interface ClarificationBehaviorExpectation {
  expectedInQuick: 'none_or_minimal' | 'optional_only';
  expectedInDeep: 'none' | 'optional_useful' | 'questions_expected';
  materialTopicKeywords?: string[];
  maxReasonableQuestions?: number;
}

export interface OutputCharacteristicsExpectation {
  minObjectiveOverlapTerms: string[];
  /** Optional upper ratio of generated prompt character length to raw request length */
  maxProportionRatio?: number;
  allowEngineeringArtifacts: boolean;
  mustNotClaimIntegrations?: boolean;
}

export interface DeterministicFixtureStubs {
  analysis: IntentAnalysis;
  clarificationQuestions?: ClarifyQuestion[];
  translation: TranslateModelResponse;
  adaptation?: AdaptModelResponse;
}

export interface BenchmarkFixture {
  id: string;
  title: string;
  category: 'core' | 'adversarial';
  adversarialTag?: string;
  requestText: string;
  additionalContext?: string;
  mode: ExperienceMode;
  depth: TranslationDepth;
  destination: AIDestination;
  adaptToDestination?: AIDestination;
  expectedPrimaryDomain: (typeof INTENT_DOMAINS)[number];
  acceptableDomains?: Array<(typeof INTENT_DOMAINS)[number]>;
  expectedTaskType: (typeof TASK_TYPES)[number];
  acceptableTaskTypes?: Array<(typeof TASK_TYPES)[number]>;
  isTechnicalCodingTask: boolean;
  explicitRequirements: ExplicitRequirementSpec[];
  explicitConstraints: ExplicitConstraintSpec[];
  acceptableAssumptions: string[];
  expectedClarificationBehavior: ClarificationBehaviorExpectation;
  prohibitedScopeExpansions: ProhibitedExpansionSpec[];
  expectedOutputCharacteristics: OutputCharacteristicsExpectation;
  deterministicStubs?: DeterministicFixtureStubs;
}
