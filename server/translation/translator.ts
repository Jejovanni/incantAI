import {
  getDestinationAdapter,
  resolveDestinationId,
} from '../adapters/registry';
import type { ClarificationDecision } from '../clarification/decision-engine';
import {
  deduplicateRequirementStrings,
  deduplicateUnresolvedQuestions,
} from '../core/assumptions';
import { InvalidAiResponseError } from '../core/errors';
import type {
  ClarificationAnswer,
  ExperienceMode,
  ProjectContext,
  TranslationDepth,
} from '../core/types';
import { evaluateAndGuardTranslation } from '../evaluation/evaluator';
import { generateStructuredJson } from '../gemini/generate';
import { formatProjectContext } from '../intelligence/context';
import type { IntentAnalysis } from '../intelligence/intent-analyzer';
import type { RiskAssessment } from '../intelligence/risk-analyzer';
import {
  TRANSLATION_SYSTEM_INSTRUCTION,
  buildTranslationPrompt,
} from '../prompts/translation';
import {
  buildCanonicalPrompt,
  selectRelevantSections,
} from './instruction-builder';
import {
  TRANSLATION_VERSION_JSON_SCHEMA,
  TranslateModelResponseSchema,
  TranslateResponseSchema,
  type TranslateResponse,
} from './schemas';

export interface TranslateInstructionInput {
  requestText: string;
  additionalContext?: string;
  reviewedObjective?: string;
  clarifications?: ClarificationAnswer[];
  project?: ProjectContext;
  projectFields?: string[];
  mode: ExperienceMode;
  depth: TranslationDepth;
  destination: string;
  analysis: IntentAnalysis;
  risk: RiskAssessment;
  decision: ClarificationDecision;
}

export interface TranslateInstructionOptions {
  generate?: typeof generateStructuredJson;
}

export async function translateInstruction(
  input: TranslateInstructionInput,
  options?: TranslateInstructionOptions
): Promise<TranslateResponse> {
  const projectContextText = formatProjectContext(
    input.project,
    input.projectFields
  );
  const hasProjectContext = projectContextText !== 'None selected.';
  const hasAdditionalContext = Boolean(input.additionalContext?.trim());

  const sectionBlueprints = selectRelevantSections({
    analysis: input.analysis,
    mode: input.mode,
    depth: input.depth,
    risk: input.risk,
    hasProjectContext,
    hasAdditionalContext,
    hasUnconfirmedAssumptionsOrGaps:
      input.decision.disclosedAssumptions.length > 0 ||
      input.decision.materialGaps.length > 0,
  });

  const isSoftwareTask =
    ['software_development', 'cybersecurity', 'data_analytics'].includes(
      input.analysis.primaryDomain
    ) || ['build', 'debug'].includes(input.analysis.taskType);
  const resolvedDestination = resolveDestinationId(input.destination);
  const destinationGuidance = resolvedDestination
    ? getDestinationAdapter(resolvedDestination).buildAdaptationPromptSection({
        isSoftwareTask,
        primaryDomain: input.analysis.primaryDomain,
        taskType: input.analysis.taskType,
      })
    : undefined;

  const promptText = buildTranslationPrompt({
    requestText: input.requestText,
    additionalContext: input.additionalContext,
    reviewedObjective: input.reviewedObjective,
    projectContextText,
    clarifications: input.clarifications,
    mode: input.mode,
    depth: input.depth,
    destination: resolvedDestination ?? input.destination,
    destinationGuidance,
    analysis: input.analysis,
    risk: input.risk,
    decision: input.decision,
    sectionBlueprints,
  });

  const generateFn = options?.generate ?? generateStructuredJson;
  const rawModelOutput = await generateFn({
    systemInstruction: TRANSLATION_SYSTEM_INSTRUCTION,
    prompt: promptText,
    jsonSchema: TRANSLATION_VERSION_JSON_SCHEMA,
    responseSchema: TranslateModelResponseSchema,
    thinkingLevel:
      input.depth === 'expert' || input.mode === 'deep' ? 'medium' : 'low',
  });

  const validatedModel = TranslateModelResponseSchema.safeParse(rawModelOutput);
  if (!validatedModel.success) {
    throw new InvalidAiResponseError(
      'Translation engine returned an unexpected response structure.',
      validatedModel.error.issues
    );
  }

  const parsed = validatedModel.data;
  const groundingAdditions = [
    input.additionalContext,
    ...(input.clarifications?.map((c) => `${c.question} ${c.answer}`) ?? []),
  ]
    .filter((s): s is string => Boolean(s && s.trim()))
    .join('\n');

  const guarded = evaluateAndGuardTranslation({
    originalRequest: input.requestText,
    additionalContext: groundingAdditions || undefined,
    interpretedObjective: parsed.interpretedObjective,
    destination: input.destination,
    primaryDiscipline: parsed.primaryDiscipline,
    primaryDomain: input.analysis.primaryDomain,
    taskType: input.analysis.taskType,
    depth: input.depth,
    sections: parsed.sections,
    intentPreservation: parsed.intentPreservation,
    assumptions: parsed.assumptions,
    recommendations: parsed.recommendations,
    modelQuality: parsed.quality,
    expectedRequirements: input.analysis.explicitRequirements,
    expectedConstraints: input.analysis.constraints,
    disclosedAssumptions: input.decision.disclosedAssumptions,
    riskSafeguards: input.risk.safeguards,
    openDecisions: input.decision.materialGaps.map((g) => g.topic),
    unresolvedQuestions: parsed.unresolvedQuestions,
  });

  const canonicalPrompt = buildCanonicalPrompt(parsed.title, guarded.sections);

  const preservedRequirements = deduplicateRequirementStrings(
    guarded.intentPreservation.preservedRequirements.length > 0
      ? guarded.intentPreservation.preservedRequirements
      : input.analysis.explicitRequirements
  );

  const remainingHighPriorityQuestions = input.decision.materialGaps
    .filter((gap) => gap.priority === 'high')
    .map((gap) => `${gap.topic}: ${gap.reason}`);

  const unresolvedQuestions = deduplicateUnresolvedQuestions([
    ...parsed.unresolvedQuestions,
    ...remainingHighPriorityQuestions,
  ]);

  const assembled: TranslateResponse = {
    ...parsed,
    sections: canonicalPrompt.sections,
    intentPreservation: guarded.intentPreservation,
    assumptions: guarded.assumptions,
    quality: guarded.quality,
    prompt: canonicalPrompt,
    domainAnalysis: {
      primaryDomain: input.analysis.primaryDomain,
      secondaryDomains: input.analysis.secondaryDomains,
      relevantDisciplines: input.analysis.relevantDisciplines,
      taskType: input.analysis.taskType,
      complexity: input.analysis.complexity,
    },
    preservedRequirements,
    unresolvedQuestions,
    evaluation: guarded.evaluation,
  };

  return TranslateResponseSchema.parse(assembled);
}
