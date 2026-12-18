import { z } from 'zod';
import { INTENT_PRESERVATION_STATUSES } from '../core/constants';

export const QualityCriterionSchema = z.object({
  level: z.string(),
  note: z.string(),
});

export const QualityAssessmentSchema = z.object({
  intentFidelity: QualityCriterionSchema,
  completeness: QualityCriterionSchema,
  clarity: QualityCriterionSchema,
  actionability: QualityCriterionSchema,
  domainRelevance: QualityCriterionSchema,
});

export const IntentPreservationSchema = z.object({
  status: z.enum(INTENT_PRESERVATION_STATUSES),
  summary: z.string(),
  originalObjective: z.string(),
  interpretedObjective: z.string(),
  preservedRequirements: z.array(z.string()),
  materialDifferences: z.array(z.string()),
});

export const INTENT_PRESERVATION_JSON_SCHEMA = {
  type: 'object',
  properties: {
    status: {
      type: 'string',
      enum: [...INTENT_PRESERVATION_STATUSES],
    },
    summary: { type: 'string' },
    originalObjective: { type: 'string' },
    interpretedObjective: { type: 'string' },
    preservedRequirements: {
      type: 'array',
      items: { type: 'string' },
    },
    materialDifferences: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'status',
    'summary',
    'originalObjective',
    'interpretedObjective',
    'preservedRequirements',
    'materialDifferences',
  ],
} as const;

const QUALITY_CRITERION_JSON_SCHEMA = {
  type: 'object',
  properties: {
    level: { type: 'string' },
    note: { type: 'string' },
  },
  required: ['level', 'note'],
} as const;

export const QUALITY_ASSESSMENT_JSON_SCHEMA = {
  type: 'object',
  properties: {
    intentFidelity: QUALITY_CRITERION_JSON_SCHEMA,
    completeness: QUALITY_CRITERION_JSON_SCHEMA,
    clarity: QUALITY_CRITERION_JSON_SCHEMA,
    actionability: QUALITY_CRITERION_JSON_SCHEMA,
    domainRelevance: QUALITY_CRITERION_JSON_SCHEMA,
  },
  required: [
    'intentFidelity',
    'completeness',
    'clarity',
    'actionability',
    'domainRelevance',
  ],
} as const;
