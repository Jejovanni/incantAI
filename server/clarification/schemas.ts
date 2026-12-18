import { z } from 'zod';
import {
  EXPERIENCE_MODES,
  READINESS_STATES,
  TRANSLATION_DEPTHS,
} from '../core/constants';
import {
  AssumptionResponseSchema,
  ClarificationAnswerSchema,
  ProjectContextSchema,
} from '../core/schemas';

export const ClarifyRequestSchema = z.object({
  requestText: z
    .string({ error: 'Please describe what you are trying to accomplish.' })
    .trim()
    .min(1, 'Please describe what you are trying to accomplish.'),
  additionalContext: z.string().optional(),
  importedContent: z.string().optional(),
  mode: z.enum(EXPERIENCE_MODES).default('deep'),
  project: ProjectContextSchema.optional(),
  projectFields: z.array(z.string()).optional(),
  answeredClarifications: z.array(ClarificationAnswerSchema).optional(),
});

export const ClarifyQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  rationale: z.string(),
  options: z.array(z.string()),
  optional: z.boolean(),
});

export const ClarifyResponseSchema = z.object({
  interpretedObjective: z.string(),
  primaryDiscipline: z.string(),
  secondaryDisciplines: z.array(z.string()),
  recommendedDepth: z.enum(TRANSLATION_DEPTHS),
  depthRationale: z.string(),
  extractedRequirements: z.array(z.string()),
  missingContextSummary: z.string(),
  questions: z.array(ClarifyQuestionSchema),
  readiness: z.enum(READINESS_STATES).optional(),
  disclosedAssumptions: z.array(AssumptionResponseSchema).optional(),
  blockingReasons: z.array(z.string()).optional(),
  decisionRationale: z.string().optional(),
});

export type ClarifyRequest = z.infer<typeof ClarifyRequestSchema>;
export type ClarifyQuestion = z.infer<typeof ClarifyQuestionSchema>;
export type ClarifyResponse = z.infer<typeof ClarifyResponseSchema>;
