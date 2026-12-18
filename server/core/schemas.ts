import { z } from 'zod';
import { TRANSLATION_DEPTHS } from './constants';
import {
  IntentPreservationSchema,
  QualityAssessmentSchema,
} from '../evaluation/schemas';

export {
  INTENT_PRESERVATION_JSON_SCHEMA,
  IntentPreservationSchema,
  QUALITY_ASSESSMENT_JSON_SCHEMA,
  QualityAssessmentSchema,
  QualityCriterionSchema,
} from '../evaluation/schemas';

export const ProjectContextSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().optional(),
    description: z.string().optional(),
    industry: z.string().optional(),
    targetAudience: z.string().optional(),
    productDetails: z.string().optional(),
    technologyStack: z.string().optional(),
    businessModel: z.string().optional(),
    existingArchitecture: z.string().optional(),
    importantDecisions: z.string().optional(),
    constraints: z.string().optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .passthrough();

export const InstructionSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
});

export const TermDefinitionSchema = z.object({
  id: z.string(),
  term: z.string(),
  definition: z.string(),
  whyItMatters: z.string(),
});

export const AssumptionResponseSchema = z.object({
  id: z.string(),
  statement: z.string(),
  rationale: z.string(),
});

export const ClientAssumptionSchema = AssumptionResponseSchema.extend({
  status: z.enum(['unreviewed', 'confirmed', 'rejected', 'edited']).optional(),
  editedStatement: z.string().optional(),
}).passthrough();

export const RecommendationSchema = z.object({
  id: z.string(),
  suggestion: z.string(),
  whyItMatters: z.string(),
  included: z.boolean(),
});

export const ClarificationAnswerSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export const CurrentVersionInputSchema = z
  .object({
    versionNumber: z.number().int().positive().optional(),
    title: z.string().optional(),
    destination: z.string().min(1),
    depth: z.enum(TRANSLATION_DEPTHS),
    interpretedObjective: z.string().optional(),
    sections: z.array(InstructionSectionSchema),
    intentPreservation: IntentPreservationSchema.optional(),
    terminology: z.array(TermDefinitionSchema).optional(),
    assumptions: z.array(ClientAssumptionSchema).optional(),
    recommendations: z.array(RecommendationSchema).optional(),
  })
  .passthrough();

export const INSTRUCTION_SECTIONS_JSON_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      title: { type: 'string' },
      content: {
        type: 'string',
        description:
          'Well-formatted, clean markdown prose or bullet points ready to paste directly into the target AI.',
      },
    },
    required: ['id', 'title', 'content'],
  },
  description:
    'Dynamically chosen, professionally structured instruction sections (4 to 8 sections depending on depth).',
} as const;

export const TERMINOLOGY_JSON_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      term: { type: 'string' },
      definition: { type: 'string' },
      whyItMatters: { type: 'string' },
    },
    required: ['id', 'term', 'definition', 'whyItMatters'],
  },
  description:
    '2 to 5 professional terms introduced in the instruction, explained for non-specialists.',
} as const;

export const ASSUMPTIONS_JSON_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      statement: { type: 'string' },
      rationale: { type: 'string' },
    },
    required: ['id', 'statement', 'rationale'],
  },
  description:
    '0 to 5 unique, non-redundant unconfirmed working assumptions. Preserve any concrete disclosed working assumptions provided in the prompt (keeping their IDs) rather than omitting or duplicating them.',
} as const;

export const RECOMMENDATIONS_JSON_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      suggestion: { type: 'string' },
      whyItMatters: { type: 'string' },
      included: { type: 'boolean' },
    },
    required: ['id', 'suggestion', 'whyItMatters', 'included'],
  },
  description: '2 to 4 optional recommendations that could strengthen the request.',
} as const;

export const ImmutableVersionSnapshotSchema = z.object({
  destination: z.string(),
  depth: z.enum(TRANSLATION_DEPTHS),
  interpretedObjective: z.string(),
  sections: z.array(InstructionSectionSchema),
  intentPreservation: IntentPreservationSchema,
  terminology: z.array(TermDefinitionSchema),
  assumptions: z.array(AssumptionResponseSchema),
  recommendations: z.array(RecommendationSchema),
  quality: QualityAssessmentSchema,
});

export const ImmutableTranslationVersionSchema = z.object({
  versionNumber: z.number().int().positive(),
  parentVersionNumber: z.number().int().positive(),
  createdAt: z.string(),
  changeSummary: z.string(),
  affectedSectionIds: z.array(z.string()),
  snapshot: ImmutableVersionSnapshotSchema,
});

export type ImmutableVersionSnapshot = z.infer<
  typeof ImmutableVersionSnapshotSchema
>;
export type ImmutableTranslationVersion = z.infer<
  typeof ImmutableTranslationVersionSchema
>;
