import { z } from 'zod';
import { AI_DESTINATIONS } from '../core/constants';
import {
  CurrentVersionInputSchema,
  INSTRUCTION_SECTIONS_JSON_SCHEMA,
  INTENT_PRESERVATION_JSON_SCHEMA,
  ImmutableTranslationVersionSchema,
  InstructionSectionSchema,
  IntentPreservationSchema,
  QUALITY_ASSESSMENT_JSON_SCHEMA,
  QualityAssessmentSchema,
} from '../core/schemas';
import { ExpandedQualityEvaluationSchema } from '../evaluation/evaluator';
import { CanonicalPromptSchema } from '../translation/instruction-builder';
import { resolveDestinationId } from './registry';

export const AdaptRequestSchema = z.object({
  originalRequest: z.string().default(''),
  currentVersion: CurrentVersionInputSchema,
  targetDestination: z
    .string({ error: 'Please select a target AI destination.' })
    .trim()
    .min(1, 'Please select a target AI destination.')
    .transform((value, ctx) => {
      const resolved = resolveDestinationId(value);
      if (!resolved) {
        ctx.addIssue({
          code: 'custom',
          message: 'Please select a target AI destination.',
        });
        return z.NEVER;
      }
      return resolved;
    })
    .pipe(z.enum(AI_DESTINATIONS)),
});

export const AdaptModelResponseSchema = z.object({
  changeSummary: z.string(),
  adaptationNotes: z.array(z.string()),
  affectedSectionIds: z.array(z.string()),
  sections: z.array(InstructionSectionSchema),
  intentPreservation: IntentPreservationSchema,
  quality: QualityAssessmentSchema,
});

export const AdaptResponseSchema = AdaptModelResponseSchema.extend({
  targetDestination: z.enum(AI_DESTINATIONS).optional(),
  prompt: CanonicalPromptSchema.optional(),
  version: ImmutableTranslationVersionSchema.optional(),
  evaluation: ExpandedQualityEvaluationSchema.optional(),
});

export type AdaptRequest = z.infer<typeof AdaptRequestSchema>;
export type AdaptModelResponse = z.infer<typeof AdaptModelResponseSchema>;
export type AdaptResponse = z.infer<typeof AdaptResponseSchema>;

export const ADAPT_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    changeSummary: {
      type: 'string',
      description: 'Concise version label such as "Adapted for Cursor".',
    },
    adaptationNotes: {
      type: 'array',
      items: { type: 'string' },
      description:
        '2 to 4 plain-language bullet points explaining how the structure was tailored for the new destination without changing the user objective.',
    },
    affectedSectionIds: {
      type: 'array',
      items: { type: 'string' },
    },
    sections: INSTRUCTION_SECTIONS_JSON_SCHEMA,
    intentPreservation: INTENT_PRESERVATION_JSON_SCHEMA,
    quality: QUALITY_ASSESSMENT_JSON_SCHEMA,
  },
  required: [
    'changeSummary',
    'adaptationNotes',
    'affectedSectionIds',
    'sections',
    'intentPreservation',
    'quality',
  ],
};
