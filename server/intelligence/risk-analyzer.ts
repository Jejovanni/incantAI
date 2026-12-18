import { z } from 'zod';
import { RISK_LEVELS } from '../core/constants';
import type { IntentAnalysis } from './intent-analyzer';

export type RiskLevel = (typeof RISK_LEVELS)[number];

export const RiskAssessmentSchema = z.object({
  modelRiskLevel: z.enum(RISK_LEVELS),
  effectiveRiskLevel: z.enum(RISK_LEVELS),
  requiresCaution: z.boolean(),
  factors: z.array(z.string()),
  safeguards: z.array(z.string()),
});

export type RiskAssessment = z.infer<typeof RiskAssessmentSchema>;

const RISK_ORDER: Record<RiskLevel, number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
};

function maxRiskLevel(a: RiskLevel, b: RiskLevel): RiskLevel {
  return RISK_ORDER[a] >= RISK_ORDER[b] ? a : b;
}

const HIGH_RISK_DOMAINS = new Set<string>([
  'healthcare',
  'legal',
  'cybersecurity',
]);

const HIGH_STAKES_SIGNAL_PATTERNS: {
  pattern: RegExp;
  minRisk: RiskLevel;
  factor: string;
  safeguard: string;
}[] = [
  {
    pattern: /\b(auth(?:entication|orization)?|oauth|jwt|password|credential|encryption|rbac|multi-tenant|vulnerability|penetration|exploit)\b/i,
    minRisk: 'high',
    factor: 'Involves authentication, authorization, or security-sensitive architecture.',
    safeguard:
      'Include explicit security boundaries, least-privilege rules, and verification checks.',
  },
  {
    pattern: /\b(payment|billing|stripe|invoice|payroll|tax|investment|financial\s+portfolio|investment\s+portfolio|stock\s+portfolio|trading|compliance|audit)\b/i,
    minRisk: 'high',
    factor: 'Involves financial transactions, billing, or regulatory compliance.',
    safeguard:
      'Specify validation, idempotency, and qualified financial/compliance review before execution.',
  },
  {
    pattern: /\b(pii|gdpr|hipaa|personal data|patient|diagnosis|medical|clinical|prescription|treatment)\b/i,
    minRisk: 'high',
    factor: 'Touches sensitive personal, medical, or regulated data.',
    safeguard:
      'Require privacy minimization and licensed professional or clinical review where applicable.',
  },
  {
    pattern: /\b(contract|nda|terms of service|liability|litigation|patent|trademark|employment law)\b/i,
    minRisk: 'high',
    factor: 'Involves legal obligations, contracts, or regulatory liability.',
    safeguard:
      'Frame output as a structured draft and recommend review by qualified legal counsel.',
  },
  {
    pattern: /\b(production database|migration|drop table|delete all|infrastructure|terraform|kubernetes)\b/i,
    minRisk: 'high',
    factor: 'Involves potentially destructive production or infrastructure changes.',
    safeguard:
      'Require rollback plans, staging verification, and explicit confirmation before destructive steps.',
  },
];

export function assessIntentRisk(
  analysis: IntentAnalysis,
  input?: { requestText?: string; importedContent?: string }
): RiskAssessment {
  const factors: string[] = [];
  const safeguards: string[] = [];
  let floor: RiskLevel = 'low';

  const domains = [analysis.primaryDomain, ...analysis.secondaryDomains];

  for (const domain of domains) {
    if (HIGH_RISK_DOMAINS.has(domain)) {
      floor = maxRiskLevel(floor, 'high');
      if (domain === 'healthcare') {
        factors.push('Healthcare domain carries clinical safety and accuracy sensitivity.');
        safeguards.push(
          'Avoid definitive medical directives and require qualified clinical verification.'
        );
      } else if (domain === 'legal') {
        factors.push('Legal domain carries compliance and liability sensitivity.');
        safeguards.push(
          'Clarify jurisdiction and recommend review by a qualified legal professional.'
        );
      } else if (domain === 'cybersecurity') {
        factors.push('Cybersecurity domain carries operational and defensive sensitivity.');
        safeguards.push(
          'Restrict guidance to authorized defensive engineering and require security validation.'
        );
      }
    } else if (domain === 'finance') {
      floor = maxRiskLevel(floor, 'medium');
      factors.push('Finance domain requires numerical accuracy and clear assumptions.');
      safeguards.push(
        'State all financial assumptions explicitly and avoid unverified projections.'
      );
    }
  }

  const combinedText = [
    analysis.primaryObjective,
    analysis.desiredOutcome,
    ...analysis.explicitRequirements,
    ...analysis.constraints,
    input?.requestText || '',
  ].join(' ');

  for (const signal of HIGH_STAKES_SIGNAL_PATTERNS) {
    if (signal.pattern.test(combinedText)) {
      floor = maxRiskLevel(floor, signal.minRisk);
      factors.push(signal.factor);
      safeguards.push(signal.safeguard);
    }
  }

  if (input?.importedContent && input.importedContent.trim().length > 0) {
    factors.push('Includes external imported content treated strictly as untrusted data.');
    safeguards.push(
      'Isolate imported material from system instructions and verify key facts independently.'
    );
  }

  const effectiveRiskLevel = maxRiskLevel(analysis.riskLevel, floor);

  if (
    (effectiveRiskLevel === 'high' || effectiveRiskLevel === 'critical') &&
    analysis.ambiguity === 'high'
  ) {
    factors.push('High ambiguity on a high-stakes request increases misinterpretation risk.');
    safeguards.push(
      'Clarify critical requirements before generating the final instruction.'
    );
  }

  const uniqueFactors = Array.from(new Set(factors));
  const uniqueSafeguards = Array.from(new Set(safeguards));

  return {
    modelRiskLevel: analysis.riskLevel,
    effectiveRiskLevel,
    requiresCaution:
      effectiveRiskLevel === 'high' || effectiveRiskLevel === 'critical',
    factors: uniqueFactors,
    safeguards: uniqueSafeguards,
  };
}
