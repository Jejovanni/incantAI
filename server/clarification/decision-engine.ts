import { z } from 'zod';
import {
  areAssumptionsSemanticallyEquivalent,
  deduplicateAndNormalizeAssumptions,
} from '../core/assumptions';
import { READINESS_STATES } from '../core/constants';
import { AssumptionResponseSchema } from '../core/schemas';
import type {
  AssumptionResponse,
  ClarificationAnswer,
  ExperienceMode,
} from '../core/types';
import type { ComplexityRoute } from '../intelligence/complexity-router';
import {
  MissingInfoItemSchema,
  type IntentAnalysis,
  type MissingInfoItem,
} from '../intelligence/intent-analyzer';
import type { RiskAssessment } from '../intelligence/risk-analyzer';

export type ReadinessState = (typeof READINESS_STATES)[number];

export const ClarificationDecisionSchema = z.object({
  readiness: z.enum(READINESS_STATES),
  shouldAskQuestions: z.boolean(),
  maxQuestions: z.number().int().min(0).max(4),
  materialGaps: z.array(MissingInfoItemSchema),
  disclosedAssumptions: z.array(AssumptionResponseSchema),
  blockingReasons: z.array(z.string()),
  rationale: z.string(),
});

export type ClarificationDecision = z.infer<typeof ClarificationDecisionSchema>;

export interface EvaluateClarificationReadinessParams {
  analysis: IntentAnalysis;
  risk: RiskAssessment;
  routing: ComplexityRoute;
  mode: ExperienceMode;
  answeredClarifications?: ClarificationAnswer[];
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function isGapAddressed(
  gap: MissingInfoItem,
  answeredClarifications: ClarificationAnswer[]
): boolean {
  if (answeredClarifications.length === 0) return false;

  const topicWords = normalizeWords(gap.topic);
  if (topicWords.length === 0) return false;

  return answeredClarifications.some((item) => {
    const answerText = item.answer.trim();
    if (!answerText) return false;
    const qaWords = new Set(normalizeWords(`${item.question} ${answerText}`));
    const matched = topicWords.filter((word) => qaWords.has(word)).length;
    return matched >= Math.max(1, Math.ceil(topicWords.length * 0.6));
  });
}

function gapToDisclosedAssumption(
  gap: MissingInfoItem,
  index: number
): AssumptionResponse {
  return {
    id: `gap-asm-${index + 1}`,
    statement: `Leaving ${gap.topic.toLowerCase()} open to a lightweight provisional approach until confirmed.`,
    rationale: gap.reason,
  };
}

function buildBlockingReasons(
  analysis: IntentAnalysis,
  risk: RiskAssessment
): string[] {
  const reasons: string[] = [];

  if (risk.effectiveRiskLevel === 'critical') {
    reasons.push(
      'This request carries critical operational, safety, or compliance risk and cannot safely proceed under high ambiguity or low confidence.'
    );
  }

  if (
    analysis.confidence === 'low' &&
    analysis.explicitRequirements.length === 0
  ) {
    reasons.push(
      'The request does not contain enough concrete objective or requirement detail to produce a meaningful instruction.'
    );
  }

  for (const factor of risk.factors.slice(0, 2)) {
    reasons.push(factor);
  }

  return Array.from(new Set(reasons));
}

export function evaluateClarificationReadiness(
  params: EvaluateClarificationReadinessParams
): ClarificationDecision {
  const {
    analysis,
    risk,
    routing,
    mode,
    answeredClarifications = [],
  } = params;

  const isCriticalBlocked =
    risk.effectiveRiskLevel === 'critical' &&
    (analysis.ambiguity === 'high' || analysis.confidence === 'low');
  const isSeverelyUnderspecified =
    analysis.confidence === 'low' &&
    analysis.explicitRequirements.length === 0 &&
    analysis.primaryObjective.trim().length < 12;

  if (isCriticalBlocked || isSeverelyUnderspecified) {
    return {
      readiness: 'blocked',
      shouldAskQuestions: false,
      maxQuestions: 0,
      materialGaps: analysis.missingInformation,
      disclosedAssumptions: analysis.assumptions,
      blockingReasons: buildBlockingReasons(analysis, risk),
      rationale:
        'Request is too high-risk or severely underspecified to proceed safely without explicit user clarification.',
    };
  }

  const remainingGaps = analysis.missingInformation.filter(
    (gap) => !isGapAddressed(gap, answeredClarifications)
  );

  const materialGaps: MissingInfoItem[] = [];
  const nonMaterialGaps: MissingInfoItem[] = [];

  for (const gap of remainingGaps) {
    const isMaterialMedium =
      gap.priority === 'medium' &&
      analysis.complexity !== 'simple' &&
      (analysis.ambiguity !== 'low' ||
        risk.requiresCaution ||
        routing.isMultidisciplinary);

    if (gap.priority === 'high' || isMaterialMedium) {
      materialGaps.push(gap);
    } else {
      nonMaterialGaps.push(gap);
    }
  }

  // Quick Mode: avoid unnecessary clarification; keep product-defining high-priority gaps
  // unresolved instead of inventing generic defaults, and disclose only non-high provisional defaults.
  if (mode === 'quick') {
    const highPriorityGaps = remainingGaps.filter((g) => g.priority === 'high');
    const nonHighGaps = remainingGaps.filter((g) => g.priority !== 'high');

    const normalizedAnalysisAssumptions = deduplicateAndNormalizeAssumptions(
      analysis.assumptions
    );
    const gapAssumptions = nonHighGaps
      .map((gap, idx) => gapToDisclosedAssumption(gap, idx))
      .filter(
        (gapAsm) =>
          !normalizedAnalysisAssumptions.some((existing) =>
            areAssumptionsSemanticallyEquivalent(existing, gapAsm)
          )
      );

    const quickAssumptions = deduplicateAndNormalizeAssumptions([
      ...normalizedAnalysisAssumptions,
      ...gapAssumptions,
    ]);

    const isCleanReady =
      quickAssumptions.length === 0 &&
      remainingGaps.length === 0 &&
      analysis.ambiguity === 'low';

    return {
      readiness: isCleanReady ? 'ready' : 'ready_with_assumptions',
      shouldAskQuestions: false,
      maxQuestions: 0,
      materialGaps: highPriorityGaps,
      disclosedAssumptions: quickAssumptions,
      blockingReasons: [],
      rationale: isCleanReady
        ? 'Quick mode: sufficient clear detail to translate directly.'
        : 'Quick mode: proceeding directly without extra questions while keeping unconfirmed assumptions and open decisions clearly separated.',
    };
  }

  // Deep Mode: ask questions ONLY when missing information materially changes the instruction.
  const highPriorityGaps = materialGaps.filter((g) => g.priority === 'high');
  const shouldAsk =
    materialGaps.length > 0 &&
    (routing.needsClarification ||
      highPriorityGaps.length > 0 ||
      risk.requiresCaution ||
      analysis.ambiguity === 'high');

  if (shouldAsk) {
    const routedCap = routing.maxClarificationQuestions || 3;
    const maxQuestions = Math.min(
      4,
      Math.max(1, Math.min(materialGaps.length, routedCap))
    );

    const normalizedAnalysisAssumptions = deduplicateAndNormalizeAssumptions(
      analysis.assumptions
    );
    const gapAssumptions = nonMaterialGaps
      .map((gap, idx) => gapToDisclosedAssumption(gap, idx))
      .filter(
        (gapAsm) =>
          !normalizedAnalysisAssumptions.some((existing) =>
            areAssumptionsSemanticallyEquivalent(existing, gapAsm)
          )
      );

    const disclosedAssumptions = deduplicateAndNormalizeAssumptions([
      ...normalizedAnalysisAssumptions,
      ...gapAssumptions,
    ]);

    return {
      readiness: 'needs_clarification',
      shouldAskQuestions: true,
      maxQuestions,
      materialGaps,
      disclosedAssumptions,
      blockingReasons: [],
      rationale:
        'Material missing details would significantly change the resulting AI instruction; targeted plain-language questions are needed.',
    };
  }

  const normalizedAnalysisAssumptions = deduplicateAndNormalizeAssumptions(
    analysis.assumptions
  );
  const gapAssumptions = remainingGaps
    .filter((gap) => gap.priority !== 'high')
    .map((gap, idx) => gapToDisclosedAssumption(gap, idx))
    .filter(
      (gapAsm) =>
        !normalizedAnalysisAssumptions.some((existing) =>
          areAssumptionsSemanticallyEquivalent(existing, gapAsm)
        )
    );

  const disclosedAssumptions = deduplicateAndNormalizeAssumptions([
    ...normalizedAnalysisAssumptions,
    ...gapAssumptions,
  ]);

  if (disclosedAssumptions.length > 0) {
    return {
      readiness: 'ready_with_assumptions',
      shouldAskQuestions: false,
      maxQuestions: 0,
      materialGaps: [],
      disclosedAssumptions,
      blockingReasons: [],
      rationale:
        'No material clarification questions are needed; safe working assumptions can be clearly disclosed.',
    };
  }

  return {
    readiness: 'ready',
    shouldAskQuestions: false,
    maxQuestions: 0,
    materialGaps: [],
    disclosedAssumptions: [],
    blockingReasons: [],
    rationale:
      'Sufficient, clear information is already present; ready to translate without extra questions.',
  };
}

export function preserveSkippedQuestionsAsAssumptions(
  questions: {
    id: string;
    question: string;
    rationale: string;
    optional: boolean;
  }[],
  answered: ClarificationAnswer[]
): AssumptionResponse[] {
  const answeredKeys = new Set(
    answered
      .filter((a) => a.answer.trim().length > 0)
      .map((a) => a.question.trim().toLowerCase())
  );

  return questions
    .filter((q) => q.optional && !answeredKeys.has(q.question.trim().toLowerCase()))
    .map((q, idx) => ({
      id: `skipped-asm-${q.id || idx + 1}`,
      statement: `User skipped optional clarification ("${q.question}"); applying a standard default.`,
      rationale: q.rationale,
    }));
}
