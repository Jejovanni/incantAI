import {
  evaluateClarificationReadiness,
  preserveSkippedQuestionsAsAssumptions,
} from '../clarification/decision-engine';
import { reanalyzeIntentWithAnswers } from '../clarification/service';
import { deduplicateAndNormalizeAssumptions } from '../core/assumptions';
import { AppError } from '../core/errors';
import type { generateStructuredJson } from '../gemini/generate';
import { analyzeIntent } from '../intelligence/intent-analyzer';
import type { TranslateRequest, TranslateResponse } from './schemas';
import { translateInstruction } from './translator';

export interface TranslateIntentOptions {
  analysisGenerate?: typeof generateStructuredJson;
  translationGenerate?: typeof generateStructuredJson;
}

export async function translateIntent(
  input: TranslateRequest,
  options?: TranslateIntentOptions
): Promise<TranslateResponse> {
  const hasClarificationContext =
    (input.clarifications && input.clarifications.length > 0) ||
    Boolean(input.reviewedObjective?.trim());

  const { intelligence, decision } = hasClarificationContext
    ? await reanalyzeIntentWithAnswers(
        {
          requestText: input.requestText,
          additionalContext: input.additionalContext,
          project: input.project,
          projectFields: input.projectFields,
          mode: input.mode,
          clarifications: input.clarifications,
          reviewedObjective: input.reviewedObjective,
        },
        options?.analysisGenerate ? { generate: options.analysisGenerate } : undefined
      )
    : await (async () => {
        const intel = await analyzeIntent(
          {
            requestText: input.requestText,
            additionalContext: input.additionalContext,
            project: input.project,
            projectFields: input.projectFields,
          },
          options?.analysisGenerate
            ? { generate: options.analysisGenerate }
            : undefined
        );
        const dec = evaluateClarificationReadiness({
          analysis: intel.analysis,
          risk: intel.risk,
          routing: intel.routing,
          mode: input.mode,
        });
        return { intelligence: intel, decision: dec };
      })();

  if (decision.readiness === 'blocked') {
    throw new AppError(
      decision.blockingReasons.join(' ') ||
        'This request cannot safely or meaningfully proceed without critical clarification.',
      422,
      'REQUEST_BLOCKED',
      { blockingReasons: decision.blockingReasons }
    );
  }

  let effectiveDecision = decision;
  if (input.askedQuestions && input.askedQuestions.length > 0) {
    const skippedAssumptions = preserveSkippedQuestionsAsAssumptions(
      input.askedQuestions,
      input.clarifications ?? []
    );
    if (skippedAssumptions.length > 0) {
      const mergedDisclosed = deduplicateAndNormalizeAssumptions([
        ...decision.disclosedAssumptions,
        ...skippedAssumptions,
      ]);
      effectiveDecision = {
        ...decision,
        readiness:
          decision.readiness === 'ready'
            ? 'ready_with_assumptions'
            : decision.readiness,
        disclosedAssumptions: mergedDisclosed,
      };
    }
  }

  return translateInstruction(
    {
      requestText: input.requestText,
      additionalContext: input.additionalContext,
      reviewedObjective: input.reviewedObjective,
      clarifications: input.clarifications,
      project: input.project,
      projectFields: input.projectFields,
      mode: input.mode,
      depth: input.depth,
      destination: input.destination,
      analysis: intelligence.analysis,
      risk: intelligence.risk,
      decision: effectiveDecision,
    },
    options?.translationGenerate
      ? { generate: options.translationGenerate }
      : undefined
  );
}
