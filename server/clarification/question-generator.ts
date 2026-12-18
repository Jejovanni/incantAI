import { z } from 'zod';
import { InvalidAiResponseError } from '../core/errors';
import { generateStructuredJson } from '../gemini/generate';
import type { IntentAnalysis } from '../intelligence/intent-analyzer';
import {
  CLARIFICATION_SYSTEM_INSTRUCTION,
  buildClarificationQuestionPrompt,
} from '../prompts/clarification';
import type { ClarificationDecision } from './decision-engine';
import { ClarifyQuestionSchema } from './schemas';

export const GeneratedQuestionsResponseSchema = z.object({
  missingContextSummary: z.string(),
  questions: z.array(ClarifyQuestionSchema),
});

export type GeneratedQuestionsResponse = z.infer<
  typeof GeneratedQuestionsResponseSchema
>;

export const GENERATED_QUESTIONS_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    missingContextSummary: {
      type: 'string',
      description:
        'Short plain-language summary of how answering these questions improves the instruction.',
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          question: {
            type: 'string',
            description:
              'Clear, plain-language question understandable by a non-specialist.',
          },
          rationale: {
            type: 'string',
            description:
              'Brief reason why this answer changes the resulting instruction.',
          },
          options: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 4 concise, realistic predefined options.',
          },
          optional: { type: 'boolean' },
        },
        required: ['id', 'question', 'rationale', 'options', 'optional'],
      },
    },
  },
  required: ['missingContextSummary', 'questions'],
};

export interface GenerateClarificationQuestionsParams {
  requestText: string;
  additionalContext?: string;
  projectContextText: string;
  analysis: IntentAnalysis;
  decision: ClarificationDecision;
}

export interface GenerateClarificationQuestionsOptions {
  generate?: typeof generateStructuredJson;
}

function buildSkippedSummary(decision: ClarificationDecision): string {
  if (decision.readiness === 'blocked') {
    return (
      decision.blockingReasons[0] ||
      'This request needs critical clarification before it can safely proceed.'
    );
  }
  if (decision.readiness === 'ready_with_assumptions') {
    return 'Sufficient intent captured — proceeding with clearly disclosed assumptions.';
  }
  return 'All essential context is already present.';
}

export async function generateClarificationQuestions(
  params: GenerateClarificationQuestionsParams,
  options?: GenerateClarificationQuestionsOptions
): Promise<GeneratedQuestionsResponse> {
  const { decision } = params;

  if (!decision.shouldAskQuestions || decision.maxQuestions === 0) {
    return {
      missingContextSummary: buildSkippedSummary(decision),
      questions: [],
    };
  }

  const prompt = buildClarificationQuestionPrompt({
    requestText: params.requestText,
    additionalContext: params.additionalContext,
    projectContextText: params.projectContextText,
    analysis: params.analysis,
    decision,
  });

  const generateFn = options?.generate ?? generateStructuredJson;
  const rawResult = await generateFn<GeneratedQuestionsResponse>({
    systemInstruction: CLARIFICATION_SYSTEM_INSTRUCTION,
    prompt,
    jsonSchema: GENERATED_QUESTIONS_JSON_SCHEMA,
    responseSchema: GeneratedQuestionsResponseSchema,
    thinkingLevel: 'low',
  });

  const validated = GeneratedQuestionsResponseSchema.safeParse(rawResult);
  if (!validated.success) {
    throw new InvalidAiResponseError(
      'Clarification question generator returned an unexpected response structure.',
      validated.error.issues
    );
  }

  return {
    missingContextSummary: validated.data.missingContextSummary,
    questions: validated.data.questions.slice(0, decision.maxQuestions),
  };
}
