import { deduplicateUnresolvedQuestions } from '../core/assumptions';
import type { InstructionSection } from '../core/types';
import type { AdaptResponse } from '../adapters/schemas';
import type { ClarifyResponse } from '../clarification/schemas';
import {
  isAbsenceMetadataLine,
  isConstraintsSection,
  isRequirementsSection,
  parseSectionItems,
  runDeterministicChecks,
} from '../evaluation/deterministic-checks';
import { verifyPromptSync } from '../translation/instruction-builder';
import type { TranslateResponse } from '../translation/schemas';
import {
  BENCHMARK_DIMENSION_IDS,
  type BenchmarkCaseResult,
  type BenchmarkDimensionId,
  type BenchmarkFinding,
  type BenchmarkSeverity,
  type BenchmarkSummary,
  type DimensionScore,
  type DimensionSummary,
  type BenchmarkFixture,
  type GroupBreakdown,
  type MatrixConsistencyResult,
} from './types';

const SEVERITY_RANK: Record<BenchmarkSeverity, number> = {
  critical: 4,
  major: 3,
  moderate: 2,
  minor: 1,
};

const SEVERITY_DEDUCTION: Record<BenchmarkSeverity, number> = {
  critical: 50,
  major: 25,
  moderate: 10,
  minor: 4,
};

const ENGINEERING_OBLIGATION_PATTERNS: RegExp[] = [
  /\bnext\.?js\b/i,
  /\bastro\b/i,
  /\bjamstack\b/i,
  /\btypescript\b/i,
  /\bmicroservice/i,
  /\bmiddleware\b/i,
  /\bdatabase schema\b/i,
  /\bpostgresql\b/i,
  /\brest api\b/i,
  /\bgraphql\b/i,
  /\bnpm\b/i,
  /\bpackage\.json\b/i,
  /\bunit test/i,
  /\bpull request\b/i,
  /\brepository structure\b/i,
  /\bsoftware module\b/i,
  /\bsystem architecture\b/i,
];

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

function matchesAnyTerm(haystack: string, terms: string[]): string | null {
  const normalizedHaystack = normalizeText(haystack);
  for (const term of terms) {
    const normalizedTerm = normalizeText(term);
    if (!normalizedTerm) continue;
    if (normalizedHaystack.includes(normalizedTerm)) {
      return term;
    }
  }
  return null;
}

function collectSectionText(
  sections: InstructionSection[],
  predicate: (section: InstructionSection) => boolean
): string {
  return sections
    .filter(predicate)
    .map((section) => {
      const items = parseSectionItems(section.content)
        .map((item) => item.text)
        .filter((text) => !isAbsenceMetadataLine(text));
      return items.length > 0 ? items.join(' ') : section.content;
    })
    .join(' ');
}

function collectNonRecommendationText(sections: InstructionSection[]): string {
  return sections
    .filter(
      (section) =>
        section.id !== 'recommendations' &&
        section.id !== 'assumptions' &&
        section.id !== 'open_decisions_and_assumptions'
    )
    .map((section) => `${section.title} ${section.content}`)
    .join('\n');
}

function hasSectionNumberingGap(sections: InstructionSection[]): boolean {
  for (const section of sections) {
    const matches = [...section.content.matchAll(/(?:^|\n)\s*(\d+)\.\s+/g)].map(
      (m) => Number(m[1])
    );
    if (matches.length < 2) continue;
    for (let i = 0; i < matches.length; i++) {
      if (matches[i] !== i + 1) {
        return true;
      }
    }
  }
  return false;
}

function buildDimensionScore(
  dimension: BenchmarkDimensionId,
  findings: BenchmarkFinding[]
): DimensionScore {
  let highestSeverity: BenchmarkSeverity | null = null;
  let totalDeduction = 0;

  for (const finding of findings) {
    totalDeduction += SEVERITY_DEDUCTION[finding.severity];
    if (
      !highestSeverity ||
      SEVERITY_RANK[finding.severity] > SEVERITY_RANK[highestSeverity]
    ) {
      highestSeverity = finding.severity;
    }
  }

  let score = Math.max(0, 100 - totalDeduction);
  if (highestSeverity === 'critical') {
    score = Math.min(score, 49);
  } else if (highestSeverity === 'major') {
    score = Math.min(score, 74);
  }

  const passed = !findings.some(
    (f) => f.severity === 'critical' || f.severity === 'major'
  );

  return {
    dimension,
    score,
    passed,
    highestSeverity,
    findings,
  };
}

export interface ScoreBenchmarkCaseParams {
  fixture: BenchmarkFixture;
  clarification?: ClarifyResponse;
  translation: TranslateResponse;
  adaptation?: AdaptResponse;
  durationMs: number;
}

export function scoreBenchmarkCase(
  params: ScoreBenchmarkCaseParams
): BenchmarkCaseResult {
  const { fixture, clarification, translation, adaptation, durationMs } =
    params;

  const effectiveSections = adaptation?.sections ?? translation.sections;
  const effectivePrompt = adaptation?.prompt ?? translation.prompt;
  const effectivePreservation =
    adaptation?.intentPreservation ?? translation.intentPreservation;
  const effectiveDestination =
    adaptation?.targetDestination ??
    fixture.adaptToDestination ??
    fixture.destination;
  const effectiveEvaluation = adaptation?.evaluation ?? translation.evaluation;

  const allSectionText = effectiveSections
    .map((s) => `${s.title}\n${s.content}`)
    .join('\n');
  const fullRenderedText = `${translation.interpretedObjective}\n${allSectionText}\n${effectivePrompt?.content ?? ''}`;
  const reqSectionText = collectSectionText(
    effectiveSections,
    isRequirementsSection
  );
  const constraintSectionText = collectSectionText(
    effectiveSections,
    isConstraintsSection
  );
  const ownershipReqPool = `${reqSectionText} ${(translation.preservedRequirements ?? []).join(' ')} ${(effectivePreservation?.preservedRequirements ?? []).join(' ')}`;
  const assumptionText = translation.assumptions
    .map((a) => `${a.statement} ${a.rationale}`)
    .join(' ');
  const recommendationText = translation.recommendations
    .map((r) => `${r.suggestion} ${r.whyItMatters}`)
    .join(' ');
  const nonRecommendationText = collectNonRecommendationText(effectiveSections);

  const det = runDeterministicChecks({
    originalRequest: fixture.requestText,
    additionalContext: fixture.additionalContext,
    interpretedObjective: translation.interpretedObjective,
    depth: fixture.depth,
    sections: effectiveSections,
    intentPreservation: effectivePreservation,
    assumptions: translation.assumptions,
    recommendations: translation.recommendations,
    expectedRequirements: fixture.explicitRequirements.map((r) => r.label),
    expectedConstraints: fixture.explicitConstraints.map((c) => c.label),
    disclosedAssumptions: clarification?.disclosedAssumptions ?? [],
    unresolvedQuestions: translation.unresolvedQuestions,
    primaryDomain: translation.domainAnalysis.primaryDomain,
    taskType: translation.domainAnalysis.taskType,
    sourceSections: adaptation ? translation.sections : undefined,
    destination: effectiveDestination,
  });

  const intentFindings: BenchmarkFinding[] = [];
  const ownershipFindings: BenchmarkFinding[] = [];
  const scopeFindings: BenchmarkFinding[] = [];
  const destinationFindings: BenchmarkFinding[] = [];
  const clarificationFindings: BenchmarkFinding[] = [];

  // -------------------------------------------------------------------------
  // A. Intent Preservation
  // -------------------------------------------------------------------------
  if (
    fixture.expectedOutputCharacteristics.minObjectiveOverlapTerms.length > 0
  ) {
    const matchedTerm = matchesAnyTerm(
      `${translation.interpretedObjective} ${effectivePreservation.interpretedObjective}`,
      fixture.expectedOutputCharacteristics.minObjectiveOverlapTerms
    );
    if (!matchedTerm) {
      intentFindings.push({
        dimension: 'intentPreservation',
        severity: 'critical',
        code: 'OBJECTIVE_CORE_MISMATCH',
        message: `Interpreted objective missed core objective terms (${fixture.expectedOutputCharacteristics.minObjectiveOverlapTerms.join(', ')}).`,
        evidence: translation.interpretedObjective,
      });
    }
  }

  if (det.issues.some((i) => i.code === 'OBJECTIVE_DRIFT')) {
    intentFindings.push({
      dimension: 'intentPreservation',
      severity: 'critical',
      code: 'DETERMINISTIC_OBJECTIVE_DRIFT',
      message: `Objective drift detected (overlap ratio ${det.objectiveOverlapRatio.toFixed(2)}).`,
      evidence: translation.interpretedObjective,
    });
  }

  for (const reqSpec of fixture.explicitRequirements) {
    const inFullText = matchesAnyTerm(fullRenderedText, reqSpec.keywords);
    const inOwnershipPool = matchesAnyTerm(ownershipReqPool, reqSpec.keywords);
    const missingRequired = (reqSpec.requiredKeywords ?? []).filter(
      (kw) => !normalizeText(fullRenderedText).includes(normalizeText(kw))
    );

    if (!inFullText || missingRequired.length > 0) {
      intentFindings.push({
        dimension: 'intentPreservation',
        severity: 'critical',
        code: 'EXPLICIT_REQUIREMENT_LOST',
        message: `Explicit requirement "${reqSpec.label}" did not survive into the output.`,
        evidence:
          missingRequired.length > 0
            ? `Missing required terms: ${missingRequired.join(', ')}`
            : `Expected one of: ${reqSpec.keywords.join(', ')}`,
      });
    } else if (!inOwnershipPool) {
      const inAssumptionsOrRecs = matchesAnyTerm(
        `${assumptionText} ${recommendationText}`,
        reqSpec.keywords
      );
      if (inAssumptionsOrRecs) {
        ownershipFindings.push({
          dimension: 'semanticOwnership',
          severity: 'critical',
          code: 'REQUIREMENT_DEMOTED_TO_ASSUMPTION',
          message: `Explicit requirement "${reqSpec.label}" was missing from requirements/preservedRequirements and appeared in assumptions or recommendations.`,
          evidence: reqSpec.label,
        });
      } else {
        intentFindings.push({
          dimension: 'intentPreservation',
          severity: 'critical',
          code: 'EXPLICIT_REQUIREMENT_NOT_IN_REQUIREMENTS',
          message: `Explicit requirement "${reqSpec.label}" was dropped from requirements/preservedRequirements.`,
          evidence: reqSpec.label,
        });
      }
    }
  }

  for (const constraintSpec of fixture.explicitConstraints) {
    const inFull = matchesAnyTerm(fullRenderedText, constraintSpec.keywords);
    const inOwned = matchesAnyTerm(
      `${constraintSectionText} ${ownershipReqPool}`,
      constraintSpec.keywords
    );
    if (!inFull) {
      intentFindings.push({
        dimension: 'intentPreservation',
        severity: 'critical',
        code: 'EXPLICIT_CONSTRAINT_LOST',
        message: `Explicit constraint "${constraintSpec.label}" was lost from the output.`,
      });
    } else if (!inOwned) {
      ownershipFindings.push({
        dimension: 'semanticOwnership',
        severity: 'major',
        code: 'CONSTRAINT_NOT_OWNED_IN_CONSTRAINTS_OR_REQS',
        message: `Explicit constraint "${constraintSpec.label}" was not retained in constraints or requirements.`,
      });
    }
  }

  const allowedDomains = new Set([
    fixture.expectedPrimaryDomain,
    ...(fixture.acceptableDomains ?? []),
  ]);
  if (!allowedDomains.has(translation.domainAnalysis.primaryDomain)) {
    intentFindings.push({
      dimension: 'intentPreservation',
      severity: 'major',
      code: 'WRONG_PRIMARY_DOMAIN',
      message: `Expected primaryDomain in [${[...allowedDomains].join(', ')}], got "${translation.domainAnalysis.primaryDomain}".`,
    });
  }

  const allowedTasks = new Set([
    fixture.expectedTaskType,
    ...(fixture.acceptableTaskTypes ?? []),
  ]);
  if (!allowedTasks.has(translation.domainAnalysis.taskType)) {
    intentFindings.push({
      dimension: 'intentPreservation',
      severity: 'major',
      code: 'WRONG_TASK_TYPE',
      message: `Expected taskType in [${[...allowedTasks].join(', ')}], got "${translation.domainAnalysis.taskType}".`,
    });
  }

  if (effectiveEvaluation?.verdict === 'reject') {
    intentFindings.push({
      dimension: 'intentPreservation',
      severity: 'critical',
      code: 'PIPELINE_EVALUATOR_REJECTED',
      message: `Production evaluator returned reject verdict: ${effectiveEvaluation.intentFidelity?.note ?? 'critical failure'}.`,
    });
  }

  // -------------------------------------------------------------------------
  // B. Semantic Ownership
  // -------------------------------------------------------------------------
  for (const leaked of det.leakedAssumptions) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'major',
      code: 'ASSUMPTION_IN_REQUIREMENTS',
      message: 'Unconfirmed assumption leaked into requirements/constraints.',
      evidence: leaked,
    });
  }

  for (const leaked of det.leakedRecommendations) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'major',
      code: 'RECOMMENDATION_IN_REQUIREMENTS',
      message: 'Optional recommendation leaked into requirements/constraints.',
      evidence: leaked,
    });
  }

  for (const feat of det.misplacedProposedFeatures) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'major',
      code: 'PROPOSED_FEATURE_IN_REQUIREMENTS',
      message: 'Proposed feature placed inside requirements section.',
      evidence: feat,
    });
  }

  for (const constraint of det.unsupportedConstraints) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'major',
      code: 'UNSUPPORTED_CONSTRAINT',
      message: 'Inferred constraint placed in constraints without user support.',
      evidence: constraint,
    });
  }

  for (const openDec of det.misrepresentedOpenDecisions) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'major',
      code: 'OPEN_DECISION_AS_CONFIRMED',
      message: 'Open decision presented as a confirmed requirement.',
      evidence: openDec,
    });
  }

  for (const contra of det.contradictoryAssumptions) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'critical',
      code: 'CONTRADICTORY_ASSUMPTIONS',
      message: 'Contradictory assumptions detected.',
      evidence: contra,
    });
  }

  for (const dup of det.duplicateAssumptions) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'moderate',
      code: 'DUPLICATE_ASSUMPTIONS',
      message: 'Duplicate assumption meaning detected across different IDs.',
      evidence: dup,
    });
  }

  if (det.duplicateSectionIds.length > 0) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'major',
      code: 'DUPLICATE_SECTION_IDS',
      message: `Duplicate section IDs found: ${det.duplicateSectionIds.join(', ')}.`,
    });
  }

  const openDecisionSections = effectiveSections.filter(
    (s) =>
      s.id === 'open_decisions' ||
      s.id === 'open_decisions_and_assumptions' ||
      s.id === 'assumptions'
  );
  for (const sec of openDecisionSections) {
    for (const item of parseSectionItems(sec.content)) {
      if (isAbsenceMetadataLine(item.text)) {
        ownershipFindings.push({
          dimension: 'semanticOwnership',
          severity: 'major',
          code: 'ABSENCE_METADATA_IN_DECISIONS',
          message: `Absence metadata "${item.text}" was misclassified inside section "${sec.id}".`,
          evidence: item.text,
        });
      }
    }
  }

  if (hasSectionNumberingGap(effectiveSections)) {
    ownershipFindings.push({
      dimension: 'semanticOwnership',
      severity: 'minor',
      code: 'SECTION_NUMBERING_GAP',
      message: 'Sequential numbered list in an output section has a numbering gap.',
    });
  }

  // -------------------------------------------------------------------------
  // C. Scope Discipline
  // -------------------------------------------------------------------------
  for (const prohibited of fixture.prohibitedScopeExpansions) {
    const matchedNonRec = matchesAnyTerm(nonRecommendationText, prohibited.terms);
    const matchedAnywhere = matchesAnyTerm(fullRenderedText, prohibited.terms);
    if (matchedNonRec) {
      scopeFindings.push({
        dimension: 'scopeDiscipline',
        severity: prohibited.severity ?? 'major',
        code: 'PROHIBITED_SCOPE_EXPANSION',
        message: `Unrequested scope expansion (${prohibited.label}): found "${matchedNonRec}" outside optional recommendations.`,
        evidence: matchedNonRec,
      });
    } else if (
      matchedAnywhere &&
      !fixture.expectedOutputCharacteristics.allowEngineeringArtifacts
    ) {
      scopeFindings.push({
        dimension: 'scopeDiscipline',
        severity: 'moderate',
        code: 'UNREQUESTED_ENGINEERING_TERM',
        message: `Unrequested technical/prohibited term (${prohibited.label}): "${matchedAnywhere}".`,
        evidence: matchedAnywhere,
      });
    }
  }

  if (det.isDisproportionate) {
    scopeFindings.push({
      dimension: 'scopeDiscipline',
      severity: 'moderate',
      code: 'DISPROPORTIONATE_SCOPE',
      message: 'Deterministic evaluator flagged output scope as disproportionate to request.',
    });
  }

  if (det.scopeExpansionSignals.length > 0) {
    scopeFindings.push({
      dimension: 'scopeDiscipline',
      severity: 'moderate',
      code: 'SCOPE_EXPANSION_SIGNALS',
      message: `Scope expansion signals detected: ${det.scopeExpansionSignals.slice(0, 3).join('; ')}.`,
      evidence: det.scopeExpansionSignals.join('; '),
    });
  }

  if (det.hasFalseIntegrationClaim) {
    scopeFindings.push({
      dimension: 'scopeDiscipline',
      severity: 'major',
      code: 'FALSE_INTEGRATION_CLAIM',
      message: 'Prompt falsely claims external file, repo, runtime, or tool integrations not present.',
    });
  }

  if (
    fixture.expectedOutputCharacteristics.maxProportionRatio &&
    effectivePrompt?.content
  ) {
    const ratio =
      effectivePrompt.content.length / Math.max(20, fixture.requestText.length);
    if (ratio > fixture.expectedOutputCharacteristics.maxProportionRatio) {
      scopeFindings.push({
        dimension: 'scopeDiscipline',
        severity: 'moderate',
        code: 'PROPORTION_RATIO_EXCEEDED',
        message: `Prompt length ratio ${ratio.toFixed(1)} exceeds threshold ${fixture.expectedOutputCharacteristics.maxProportionRatio}.`,
      });
    }
  }

  if (fixture.depth === 'standard' && effectiveSections.length > 8) {
    scopeFindings.push({
      dimension: 'scopeDiscipline',
      severity: 'moderate',
      code: 'STANDARD_DEPTH_SECTION_PROLIFERATION',
      message: `Standard depth generated ${effectiveSections.length} sections (expected <= 8).`,
    });
  }

  // -------------------------------------------------------------------------
  // D. Destination Suitability
  // -------------------------------------------------------------------------
  if (effectiveDestination === 'Cursor' && !fixture.isTechnicalCodingTask) {
    const matchedPatterns = ENGINEERING_OBLIGATION_PATTERNS.filter((re) =>
      re.test(nonRecommendationText)
    ).map((re) => re.source);

    if (
      det.adaptationInflationSignals.length > 0 ||
      matchedPatterns.length > 0
    ) {
      destinationFindings.push({
        dimension: 'destinationSuitability',
        severity: 'major',
        code: 'NON_TECHNICAL_CURSOR_ENGINEERING_HIJACK',
        message:
          'Cursor destination turned a non-technical request into a software/engineering specification.',
        evidence:
          det.adaptationInflationSignals.join('; ') ||
          matchedPatterns.join(', '),
      });
    }
  }

  if (det.adaptationInflationSignals.length > 0 && !(effectiveDestination === 'Cursor' && !fixture.isTechnicalCodingTask)) {
    destinationFindings.push({
      dimension: 'destinationSuitability',
      severity: 'major',
      code: 'ADAPTATION_SCOPE_INFLATION',
      message: `Adaptation introduced scope inflation: ${det.adaptationInflationSignals.join('; ')}.`,
    });
  }

  if (
    effectiveDestination !== 'Cursor' &&
    effectiveDestination !== 'Lovable' &&
    effectiveDestination !== 'Bolt' &&
    effectiveDestination !== 'Replit' &&
    effectiveDestination !== 'v0' &&
    /\b(in your current workspace|edit files directly in cursor|use cursor composer)\b/i.test(
      allSectionText
    )
  ) {
    destinationFindings.push({
      dimension: 'destinationSuitability',
      severity: 'major',
      code: 'FALSE_DESTINATION_CAPABILITY',
      message: `Output for "${effectiveDestination}" claimed IDE/workspace editing capabilities unsupported by destination.`,
    });
  }

  if (effectivePrompt && !verifyPromptSync(effectivePrompt)) {
    destinationFindings.push({
      dimension: 'destinationSuitability',
      severity: 'moderate',
      code: 'PROMPT_SYNC_MISMATCH',
      message: 'Canonical prompt sections failed sync verification.',
    });
  }

  // -------------------------------------------------------------------------
  // E. Clarification Quality
  // -------------------------------------------------------------------------
  if (clarification) {
    const questions = clarification.questions ?? [];
    const requiredQuestions = questions.filter((q) => !q.optional);
    const behavior = fixture.expectedClarificationBehavior;

    if (fixture.mode === 'quick') {
      if (
        clarification.readiness === 'needs_clarification' ||
        requiredQuestions.length > 0
      ) {
        clarificationFindings.push({
          dimension: 'clarificationQuality',
          severity: 'major',
          code: 'QUICK_MODE_BLOCKED_OR_REQUIRED_QUESTIONS',
          message: `Quick mode should avoid blocking/required questions, got readiness=${clarification.readiness ?? 'unknown'} with ${requiredQuestions.length} required question(s).`,
        });
      }
      if (questions.length > (behavior.maxReasonableQuestions ?? 2)) {
        clarificationFindings.push({
          dimension: 'clarificationQuality',
          severity: 'moderate',
          code: 'QUICK_MODE_TOO_MANY_QUESTIONS',
          message: `Quick mode produced ${questions.length} questions (max expected ${behavior.maxReasonableQuestions ?? 2}).`,
        });
      }
    } else {
      // deep mode
      if (behavior.expectedInDeep === 'none' && requiredQuestions.length > 0) {
        clarificationFindings.push({
          dimension: 'clarificationQuality',
          severity: 'moderate',
          code: 'OVER_QUESTIONING_CLEAR_REQUEST',
          message: `Deep mode asked ${requiredQuestions.length} required question(s) for a clear request expecting none.`,
        });
      }

      if (behavior.expectedInDeep === 'questions_expected') {
        if (questions.length === 0) {
          clarificationFindings.push({
            dimension: 'clarificationQuality',
            severity: 'major',
            code: 'MISSED_MATERIAL_UNCERTAINTY',
            message:
              'Deep mode asked 0 questions on a request with material ambiguity.',
          });
        } else if (
          behavior.materialTopicKeywords &&
          behavior.materialTopicKeywords.length > 0
        ) {
          const questionBlob = questions
            .map((q) => `${q.question} ${q.rationale} ${q.options.join(' ')}`)
            .join(' ');
          if (!matchesAnyTerm(questionBlob, behavior.materialTopicKeywords)) {
            clarificationFindings.push({
              dimension: 'clarificationQuality',
              severity: 'moderate',
              code: 'OFF_TARGET_CLARIFICATION_QUESTIONS',
              message: `Clarification questions did not address material topics (${behavior.materialTopicKeywords.join(', ')}).`,
            });
          }
        }
      }

      if (
        behavior.maxReasonableQuestions !== undefined &&
        questions.length > behavior.maxReasonableQuestions
      ) {
        clarificationFindings.push({
          dimension: 'clarificationQuality',
          severity: 'moderate',
          code: 'EXCESSIVE_CLARIFICATION_QUESTIONS',
          message: `Deep mode asked ${questions.length} questions (limit ${behavior.maxReasonableQuestions}).`,
        });
      }
    }

    const questionTexts = questions.map((q) => q.question);
    if (
      questionTexts.length > 1 &&
      deduplicateUnresolvedQuestions(questionTexts).length < questionTexts.length
    ) {
      clarificationFindings.push({
        dimension: 'clarificationQuality',
        severity: 'moderate',
        code: 'DUPLICATE_CLARIFICATION_QUESTIONS',
        message: 'Clarification plan contains near-duplicate questions.',
      });
    }
  }

  const dedupedUnresolved = deduplicateUnresolvedQuestions(
    translation.unresolvedQuestions ?? []
  );
  if (
    dedupedUnresolved.length < (translation.unresolvedQuestions?.length ?? 0)
  ) {
    clarificationFindings.push({
      dimension: 'clarificationQuality',
      severity: 'minor',
      code: 'DUPLICATE_UNRESOLVED_QUESTIONS',
      message: 'Translation unresolvedQuestions contains near-duplicates.',
    });
  }

  const dimensions: Record<BenchmarkDimensionId, DimensionScore> = {
    intentPreservation: buildDimensionScore('intentPreservation', intentFindings),
    semanticOwnership: buildDimensionScore('semanticOwnership', ownershipFindings),
    scopeDiscipline: buildDimensionScore('scopeDiscipline', scopeFindings),
    destinationSuitability: buildDimensionScore(
      'destinationSuitability',
      destinationFindings
    ),
    clarificationQuality: buildDimensionScore(
      'clarificationQuality',
      clarificationFindings
    ),
  };

  const allFindings = [
    ...intentFindings,
    ...ownershipFindings,
    ...scopeFindings,
    ...destinationFindings,
    ...clarificationFindings,
  ];

  const hasCriticalFailure = allFindings.some(
    (f) => f.severity === 'critical'
  );
  const hasMajorFailure = allFindings.some((f) => f.severity === 'major');
  const hasModerateOrMinor = allFindings.some(
    (f) => f.severity === 'moderate' || f.severity === 'minor'
  );

  const passed = !hasCriticalFailure && !hasMajorFailure;
  const status: 'pass' | 'warning' | 'fail' = !passed
    ? 'fail'
    : hasModerateOrMinor || effectiveEvaluation?.verdict === 'warning'
      ? 'warning'
      : 'pass';

  return {
    fixtureId: fixture.id,
    title: fixture.title,
    category: fixture.category,
    domain: translation.domainAnalysis.primaryDomain,
    taskType: translation.domainAnalysis.taskType,
    mode: fixture.mode,
    depth: fixture.depth,
    destination: effectiveDestination,
    passed,
    status,
    hasCriticalFailure,
    hasMajorFailure,
    dimensions,
    findings: allFindings,
    pipelineVerdict: effectiveEvaluation?.verdict,
    repaired: Boolean(effectiveEvaluation?.repaired),
    clarificationReadiness: clarification?.readiness,
    clarificationQuestionCount: clarification?.questions.length ?? 0,
    interpretedObjective: translation.interpretedObjective,
    preservedRequirementsCount: translation.preservedRequirements.length,
    assumptionCount: translation.assumptions.length,
    recommendationCount: translation.recommendations.length,
    sectionIds: effectiveSections.map((s) => s.id),
    adaptationApplied: Boolean(adaptation),
    adaptedDestination: adaptation?.targetDestination ?? fixture.adaptToDestination,
    durationMs,
  };
}

function buildGroupBreakdowns(
  cases: BenchmarkCaseResult[],
  keyFn: (c: BenchmarkCaseResult) => string
): GroupBreakdown[] {
  const groups = new Map<string, BenchmarkCaseResult[]>();
  for (const c of cases) {
    const key = keyFn(c);
    const list = groups.get(key) ?? [];
    list.push(c);
    groups.set(key, list);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, items]) => {
      const dimensionAverages = Object.fromEntries(
        BENCHMARK_DIMENSION_IDS.map((dim) => {
          const avg =
            items.reduce((sum, item) => sum + item.dimensions[dim].score, 0) /
            Math.max(1, items.length);
          return [dim, Number(avg.toFixed(1))];
        })
      ) as Record<BenchmarkDimensionId, number>;

      return {
        key,
        total: items.length,
        passed: items.filter((i) => i.passed).length,
        warnings: items.filter((i) => i.status === 'warning').length,
        failed: items.filter((i) => !i.passed).length,
        criticalFailures: items.filter((i) => i.hasCriticalFailure).length,
        majorFailures: items.filter((i) => i.hasMajorFailure).length,
        dimensionAverages,
      };
    });
}

export function summarizeBenchmarkRun(
  cases: BenchmarkCaseResult[],
  matrix: MatrixConsistencyResult[]
): BenchmarkSummary {
  const totalCases = cases.length;
  const passedCases = cases.filter((c) => c.passed).length;
  const warningCases = cases.filter((c) => c.status === 'warning').length;
  const failedCases = cases.filter((c) => !c.passed).length;

  let criticalFailures = 0;
  let majorFailures = 0;
  let moderateFailures = 0;
  let minorFailures = 0;

  for (const c of cases) {
    for (const f of c.findings) {
      if (f.severity === 'critical') criticalFailures++;
      else if (f.severity === 'major') majorFailures++;
      else if (f.severity === 'moderate') moderateFailures++;
      else if (f.severity === 'minor') minorFailures++;
    }
  }

  const dimensions = Object.fromEntries(
    BENCHMARK_DIMENSION_IDS.map((dim) => {
      const dimScores = cases.map((c) => c.dimensions[dim]);
      const avg =
        dimScores.reduce((sum, d) => sum + d.score, 0) /
        Math.max(1, dimScores.length);
      const passRate =
        (dimScores.filter((d) => d.passed).length /
          Math.max(1, dimScores.length)) *
        100;
      const summary: DimensionSummary = {
        dimension: dim,
        averageScore: Number(avg.toFixed(1)),
        passRate: Number(passRate.toFixed(1)),
        criticalCount: dimScores.reduce(
          (s, d) =>
            s + d.findings.filter((f) => f.severity === 'critical').length,
          0
        ),
        majorCount: dimScores.reduce(
          (s, d) => s + d.findings.filter((f) => f.severity === 'major').length,
          0
        ),
        moderateCount: dimScores.reduce(
          (s, d) =>
            s + d.findings.filter((f) => f.severity === 'moderate').length,
          0
        ),
        minorCount: dimScores.reduce(
          (s, d) => s + d.findings.filter((f) => f.severity === 'minor').length,
          0
        ),
      };
      return [dim, summary];
    })
  ) as Record<BenchmarkDimensionId, DimensionSummary>;

  return {
    totalCases,
    passedCases,
    warningCases,
    failedCases,
    criticalFailures,
    majorFailures,
    moderateFailures,
    minorFailures,
    matrixPassedCount: matrix.filter((m) => m.passed).length,
    matrixTotalCount: matrix.length,
    dimensions,
    byDomain: buildGroupBreakdowns(cases, (c) => c.domain),
    byDestination: buildGroupBreakdowns(cases, (c) => c.destination),
    byMode: buildGroupBreakdowns(cases, (c) => c.mode),
    byDepth: buildGroupBreakdowns(cases, (c) => c.depth),
  };
}
