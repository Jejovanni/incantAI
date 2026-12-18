import type { z } from 'zod';
import type {
  AI_DESTINATIONS,
  EXPERIENCE_MODES,
  TRANSLATION_DEPTHS,
} from './constants';
import type {
  AssumptionResponseSchema,
  ClarificationAnswerSchema,
  CurrentVersionInputSchema,
  InstructionSectionSchema,
  IntentPreservationSchema,
  ProjectContextSchema,
  QualityAssessmentSchema,
  RecommendationSchema,
  TermDefinitionSchema,
} from './schemas';

export type ThinkingLevel = 'low' | 'medium' | 'high';

export type ExperienceMode = (typeof EXPERIENCE_MODES)[number];
export type TranslationDepth = (typeof TRANSLATION_DEPTHS)[number];
export type AIDestination = (typeof AI_DESTINATIONS)[number];

export type ProjectContext = z.infer<typeof ProjectContextSchema>;
export type InstructionSection = z.infer<typeof InstructionSectionSchema>;
export type TermDefinition = z.infer<typeof TermDefinitionSchema>;
export type AssumptionResponse = z.infer<typeof AssumptionResponseSchema>;
export type Recommendation = z.infer<typeof RecommendationSchema>;
export type IntentPreservation = z.infer<typeof IntentPreservationSchema>;
export type QualityAssessment = z.infer<typeof QualityAssessmentSchema>;
export type ClarificationAnswer = z.infer<typeof ClarificationAnswerSchema>;
export type CurrentVersionInput = z.infer<typeof CurrentVersionInputSchema>;

export interface GenerateStructuredJsonParams<T> {
  systemInstruction: string;
  prompt: string;
  jsonSchema: Record<string, unknown>;
  responseSchema: z.ZodType<T>;
  thinkingLevel?: ThinkingLevel;
}
