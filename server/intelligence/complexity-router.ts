import { z } from 'zod';
import { EXPERIENCE_MODES, TRANSLATION_DEPTHS } from '../core/constants';
import type { IntentAnalysis } from './intent-analyzer';
import type { RiskAssessment } from './risk-analyzer';

export const ComplexityRouteSchema = z.object({
  recommendedMode: z.enum(EXPERIENCE_MODES),
  recommendedDepth: z.enum(TRANSLATION_DEPTHS),
  needsClarification: z.boolean(),
  maxClarificationQuestions: z.number().int().min(0).max(4),
  isMultidisciplinary: z.boolean(),
  rationale: z.string(),
});

export type ComplexityRoute = z.infer<typeof ComplexityRouteSchema>;

export function routeIntentComplexity(
  analysis: IntentAnalysis,
  risk: RiskAssessment
): ComplexityRoute {
  const isMultidisciplinary = analysis.secondaryDomains.length > 0;
  const highPriorityMissing = analysis.missingInformation.filter(
    (item) => item.priority === 'high'
  ).length;
  const totalMissing = analysis.missingInformation.length;

  // Never overcomplicate simple, low-ambiguity, low-risk requests.
  if (
    analysis.complexity === 'simple' &&
    analysis.ambiguity === 'low' &&
    !risk.requiresCaution &&
    highPriorityMissing === 0
  ) {
    return {
      recommendedMode: 'quick',
      recommendedDepth: 'standard',
      needsClarification: false,
      maxClarificationQuestions: 0,
      isMultidisciplinary,
      rationale:
        'Straightforward low-risk request; direct Quick translation at Standard depth avoids unnecessary friction.',
    };
  }

  // Expert or critical-risk requests, or complex multidisciplinary/high-risk work.
  if (
    analysis.complexity === 'expert' ||
    risk.effectiveRiskLevel === 'critical' ||
    (analysis.complexity === 'complex' &&
      (risk.requiresCaution || isMultidisciplinary))
  ) {
    const maxQuestions =
      analysis.ambiguity === 'high' || highPriorityMissing >= 3 ? 4 : 3;
    return {
      recommendedMode: 'deep',
      recommendedDepth: 'expert',
      needsClarification: true,
      maxClarificationQuestions: maxQuestions,
      isMultidisciplinary,
      rationale:
        'High complexity, elevated risk, or multidisciplinary scope benefits from Deep clarification and an Expert specification.',
    };
  }

  // Complex, highly ambiguous, high-risk, or heavily underspecified requests.
  if (
    analysis.complexity === 'complex' ||
    analysis.ambiguity === 'high' ||
    risk.requiresCaution ||
    highPriorityMissing >= 2
  ) {
    const maxQuestions = Math.min(4, Math.max(2, highPriorityMissing || 2));
    return {
      recommendedMode: 'deep',
      recommendedDepth: 'detailed',
      needsClarification: true,
      maxClarificationQuestions: maxQuestions,
      isMultidisciplinary,
      rationale:
        'Material missing context, ambiguity, or elevated risk warrants targeted clarification before generating a Detailed instruction.',
    };
  }

  // Moderate requests.
  if (analysis.complexity === 'moderate') {
    const needsClarification =
      analysis.ambiguity !== 'low' || highPriorityMissing > 0 || totalMissing >= 2;
    return {
      recommendedMode: needsClarification ? 'deep' : 'quick',
      recommendedDepth: 'detailed',
      needsClarification,
      maxClarificationQuestions: needsClarification
        ? Math.min(3, Math.max(2, highPriorityMissing || totalMissing))
        : 0,
      isMultidisciplinary,
      rationale: needsClarification
        ? 'Moderate request with open context questions; brief clarification will sharpen the Detailed instruction.'
        : 'Well-specified moderate request; direct translation at Detailed depth captures all requirements cleanly.',
    };
  }

  // Simple request with medium ambiguity or minor missing details.
  const simpleNeedsClarification = highPriorityMissing > 0;
  return {
    recommendedMode: simpleNeedsClarification ? 'deep' : 'quick',
    recommendedDepth: 'standard',
    needsClarification: simpleNeedsClarification,
    maxClarificationQuestions: simpleNeedsClarification
      ? Math.min(2, highPriorityMissing)
      : 0,
    isMultidisciplinary,
    rationale: simpleNeedsClarification
      ? 'Simple goal with one or two material missing details worth confirming first.'
      : 'Simple request with minor ambiguity that can be resolved cleanly in Quick mode at Standard depth.',
  };
}
