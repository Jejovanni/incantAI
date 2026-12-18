import { z } from 'zod';
import { ClarifyQuestionSchema } from '../clarification/schemas';
import {
  AI_DESTINATIONS,
  COMPLEXITY_LEVELS,
  EXPERIENCE_MODES,
  INTENT_DOMAINS,
  TASK_TYPES,
  TRANSLATION_DEPTHS,
} from '../core/constants';
import {
  ASSUMPTIONS_JSON_SCHEMA,
  AssumptionResponseSchema,
  ClarificationAnswerSchema,
  INSTRUCTION_SECTIONS_JSON_SCHEMA,
  INTENT_PRESERVATION_JSON_SCHEMA,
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
import { CanonicalPromptSchema } from './instruction-builder';

export const TranslateRequestSchema = z.object({
  requestText: z
    .string({ error: 'Please describe what you are trying to accomplish.' })
    .trim()
    .min(1, 'Please describe what you are trying to accomplish.'),
  additionalContext: z.string().optional(),
  mode: z.enum(EXPERIENCE_MODES).default('quick'),
  depth: z.enum(TRANSLATION_DEPTHS).default('standard'),
  destination: z.enum(AI_DESTINATIONS).default('General AI'),
  project: ProjectContextSchema.optional(),
  projectFields: z.array(z.string()).optional(),
  clarifications: z.array(ClarificationAnswerSchema).optional(),
  askedQuestions: z.array(ClarifyQuestionSchema).optional(),
  reviewedObjective: z.string().optional(),
});

export const DomainAnalysisSchema = z.object({
  primaryDomain: z.enum(INTENT_DOMAINS),
  secondaryDomains: z.array(z.enum(INTENT_DOMAINS)),
  relevantDisciplines: z.array(z.string()),
  taskType: z.enum(TASK_TYPES),
  complexity: z.enum(COMPLEXITY_LEVELS),
});

export const TranslateModelResponseSchema = z.object({
  title: z.string().min(1),
  primaryDiscipline: z.string().min(1),
  secondaryDisciplines: z.array(z.string()),
  interpretedObjective: z.string().min(1),
  sections: z.array(InstructionSectionSchema).min(1),
  intentPreservation: IntentPreservationSchema,
  terminology: z.array(TermDefinitionSchema),
  assumptions: z.array(AssumptionResponseSchema),
  recommendations: z.array(RecommendationSchema),
  unresolvedQuestions: z.array(z.string()).default([]),
  quality: QualityAssessmentSchema,
});

export const TranslateResponseSchema = TranslateModelResponseSchema.extend({
  prompt: CanonicalPromptSchema,
  domainAnalysis: DomainAnalysisSchema,
  preservedRequirements: z.array(z.string()),
  unresolvedQuestions: z.array(z.string()),
  evaluation: ExpandedQualityEvaluationSchema.optional(),
});

export type TranslateRequest = z.infer<typeof TranslateRequestSchema>;
export type DomainAnalysis = z.infer<typeof DomainAnalysisSchema>;
export type TranslateModelResponse = z.infer<typeof TranslateModelResponseSchema>;
export type TranslateResponse = z.infer<typeof TranslateResponseSchema>;

export const TRANSLATION_VERSION_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Clear, editorial 3-7 word title for the translation.',
    },
    primaryDiscipline: { type: 'string' },
    secondaryDisciplines: {
      type: 'array',
      items: { type: 'string' },
    },
    interpretedObjective: {
      type: 'string',
      description:
        'Concise statement of what INCANT believes the user is trying to accomplish.',
    },
    sections: INSTRUCTION_SECTIONS_JSON_SCHEMA,
    intentPreservation: INTENT_PRESERVATION_JSON_SCHEMA,
    terminology: TERMINOLOGY_JSON_SCHEMA,
    assumptions: ASSUMPTIONS_JSON_SCHEMA,
    recommendations: RECOMMENDATIONS_JSON_SCHEMA,
    unresolvedQuestions: {
      type: 'array',
      items: { type: 'string' },
      description:
        '0 to 4 genuinely open follow-up questions that remain unresolved after translation.',
    },
    quality: QUALITY_ASSESSMENT_JSON_SCHEMA,
  },
  required: [
    'title',
    'primaryDiscipline',
    'secondaryDisciplines',
    'interpretedObjective',
    'sections',
    'intentPreservation',
    'terminology',
    'assumptions',
    'recommendations',
    'unresolvedQuestions',
    'quality',
  ],
};
