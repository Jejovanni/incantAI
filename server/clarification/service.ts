import type {
  ClarificationAnswer,
  ExperienceMode,
  ProjectContext,
} from '../core/types';
import type { generateStructuredJson } from '../gemini/generate';
import { formatProjectContext } from '../intelligence/context';
import {
  analyzeIntent,
  type IntentIntelligenceResult,
} from '../intelligence/intent-analyzer';
import {
  evaluateClarificationReadiness,
  type ClarificationDecision,
} from './decision-engine';
import { generateClarificationQuestions } from './question-generator';
import {
  ClarifyResponseSchema,
  type ClarifyRequest,
  type ClarifyResponse,
} from './schemas';

function formatDomainLabel(domain: string): string {
  return domain
    .split('_')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

export interface ClarificationServiceOptions {
  analysisGenerate?: typeof generateStructuredJson;
  questionGenerate?: typeof generateStructuredJson;
}

export interface ReanalyzeIntentParams {
  requestText: string;
  additionalContext?: string;
  importedContent?: string;
  project?: ProjectContext;
  projectFields?: string[];
  mode: ExperienceMode;
  clarifications?: ClarificationAnswer[];
  reviewedObjective?: string;
}

export interface ReanalyzedIntentResult {
  intelligence: IntentIntelligenceResult;
  decision: ClarificationDecision;
}

export async function reanalyzeIntentWithAnswers(
  params: ReanalyzeIntentParams,
  options?: { generate?: typeof generateStructuredJson }
): Promise<ReanalyzedIntentResult> {
  const answerLines =
    params.clarifications && params.clarifications.length > 0
      ? params.clarifications
          .filter((item) => item.answer.trim().length > 0)
          .map(
            (item, idx) =>
              `${idx + 1}. ${item.question} -> Confirmed answer: ${item.answer.trim()}`
          )
          .join('\n')
      : '';

  const contextParts = [
    params.additionalContext?.trim(),
    params.reviewedObjective?.trim()
      ? `User-reviewed objective:\n${params.reviewedObjective.trim()}`
      : '',
    answerLines ? `Confirmed clarification answers:\n${answerLines}` : '',
  ].filter((part): part is string => Boolean(part));

  const intelligence = await analyzeIntent(
    {
      requestText: params.requestText,
      additionalContext:
        contextParts.length > 0 ? contextParts.join('\n\n') : undefined,
      importedContent: params.importedContent,
      project: params.project,
      projectFields: params.projectFields,
    },
    options?.generate ? { generate: options.generate } : undefined
  );

  const decision = evaluateClarificationReadiness({
    analysis: intelligence.analysis,
    risk: intelligence.risk,
    routing: intelligence.routing,
    mode: params.mode,
    answeredClarifications: params.clarifications,
  });

  return { intelligence, decision };
}

export async function createClarificationPlan(
  input: ClarifyRequest,
  options?: ClarificationServiceOptions
): Promise<ClarifyResponse> {
  const intelligence = await analyzeIntent(
    {
      requestText: input.requestText,
      additionalContext: input.additionalContext,
      importedContent: input.importedContent,
      project: input.project,
      projectFields: input.projectFields,
    },
    options?.analysisGenerate ? { generate: options.analysisGenerate } : undefined
  );

  const { analysis, risk, routing } = intelligence;

  const decision = evaluateClarificationReadiness({
    analysis,
    risk,
    routing,
    mode: input.mode,
    answeredClarifications: input.answeredClarifications,
  });

  const projectContextText = formatProjectContext(
    input.project,
    input.projectFields
  );

  const generatedQuestions = await generateClarificationQuestions(
    {
      requestText: input.requestText,
      additionalContext: input.additionalContext,
      projectContextText,
      analysis,
      decision,
    },
    options?.questionGenerate ? { generate: options.questionGenerate } : undefined
  );

  const primaryDiscipline =
    analysis.relevantDisciplines[0] || formatDomainLabel(analysis.primaryDomain);

  const secondaryDisciplines =
    analysis.relevantDisciplines.length > 1
      ? analysis.relevantDisciplines.slice(1, 3)
      : analysis.secondaryDomains.slice(0, 2).map(formatDomainLabel);

  return ClarifyResponseSchema.parse({
    interpretedObjective: analysis.primaryObjective,
    primaryDiscipline,
    secondaryDisciplines,
    recommendedDepth: routing.recommendedDepth,
    depthRationale: routing.rationale,
    extractedRequirements: analysis.explicitRequirements,
    missingContextSummary: generatedQuestions.missingContextSummary,
    questions: generatedQuestions.questions,
    readiness: decision.readiness,
    disclosedAssumptions: decision.disclosedAssumptions,
    blockingReasons: decision.blockingReasons,
    decisionRationale: decision.rationale,
  });
}
