import { z } from 'zod';
import {
  ASSUMPTIONS_JSON_SCHEMA,
  AssumptionResponseSchema,
  CurrentVersionInputSchema,
  INSTRUCTION_SECTIONS_JSON_SCHEMA,
  INTENT_PRESERVATION_JSON_SCHEMA,
  ImmutableTranslationVersionSchema,
  InstructionSectionSchema,
  IntentPreservationSchema,
  ProjectContextSchema,
  QUALITY_ASSESSMENT_JSON_SCHEMA,
  QualityAssessmentSchema,
  RECOMMENDATIONS_JSON_SCHEMA,
  RecommendationSchema,
  TERMINOLOGY_JSON_SCHEMA,
  TermDefinitionSchema,
} from '../core/schemas';
import { ExpandedQualityEvaluationSchema } from '../evaluation/evaluator';
import { CanonicalPromptSchema } from '../translation/instruction-builder';

export const RefineRequestSchema = z.object({
  originalRequest: z.string().default(''),
  currentVersion: CurrentVersionInputSchema,
  refinementRequest: z
    .string({
      error: 'Please describe what you would like to change or improve.',
    })
    .trim()
    .min(1, 'Please describe what you would like to change or improve.'),
  primaryDiscipline: z.string().optional(),
  project: ProjectContextSchema.optional(),
  projectFields: z.array(z.string()).optional(),
});

export const RefineModelResponseSchema = z.object({
  changeSummary: z.string(),
  affectedSectionIds: z.array(z.string()),
  interpretedObjective: z.string(),
  sections: z.array(InstructionSectionSchema),
  intentPreservation: IntentPreservationSchema,
  terminology: z.array(TermDefinitionSchema),
  assumptions: z.array(AssumptionResponseSchema),
  recommendations: z.array(RecommendationSchema),
  quality: QualityAssessmentSchema,
});

export const RefineResponseSchema = RefineModelResponseSchema.extend({
  prompt: CanonicalPromptSchema.optional(),
  version: ImmutableTranslationVersionSchema.optional(),
  evaluation: ExpandedQualityEvaluationSchema.optional(),
});

export type RefineRequest = z.infer<typeof RefineRequestSchema>;
export type RefineModelResponse = z.infer<typeof RefineModelResponseSchema>;
export type RefineResponse = z.infer<typeof RefineResponseSchema>;

export const REFINE_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    changeSummary: {
      type: 'string',
      description:
        'Short 3-8 word version label describing the refinement (e.g., "Added admin dashboard requirements").',
    },
    affectedSectionIds: {
      type: 'array',
      items: { type: 'string' },
      description: 'IDs of instruction sections that were added or modified.',
    },
    interpretedObjective: { type: 'string' },
    sections: INSTRUCTION_SECTIONS_JSON_SCHEMA,
    intentPreservation: INTENT_PRESERVATION_JSON_SCHEMA,
    terminology: TERMINOLOGY_JSON_SCHEMA,
    assumptions: ASSUMPTIONS_JSON_SCHEMA,
    recommendations: RECOMMENDATIONS_JSON_SCHEMA,
    quality: QUALITY_ASSESSMENT_JSON_SCHEMA,
  },
  required: [
    'changeSummary',
    'affectedSectionIds',
    'interpretedObjective',
    'sections',
    'intentPreservation',
    'terminology',
    'assumptions',
    'recommendations',
    'quality',
  ],
};
