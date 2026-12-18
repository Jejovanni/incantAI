import { z } from 'zod';
import {
  deduplicateAndNormalizeAssumptions,
  deduplicateRequirementStrings,
} from '../core/assumptions';
import { InvalidAiResponseError } from '../core/errors';
import type {
  AssumptionResponse,
  InstructionSection,
  IntentPreservation,
  QualityAssessment,
  Recommendation,
  TranslationDepth,
} from '../core/types';
import {
  cleanSectionLine,
  DeterministicCheckResultSchema,
  FALSE_INTEGRATION_PATTERN,
  findOutputFormatScopeExpansions,
  findOwnershipViolations,
  isAbsenceMetadataLine,
  isRequirementsSection,
  OPEN_DECISIONS_SECTION_ID,
  parseSectionItems,
  PROPOSED_FEATURES_SECTION_ID,
  runDeterministicChecks,
  type DeterministicCheckResult,
  type OutputFormatExpansionMatch,
  type OwnershipViolation,
} from './deterministic-checks';
import { QualityCriterionSchema } from './schemas';

export const ExpandedQualityEvaluationSchema = z.object({
  intentFidelity: QualityCriterionSchema,
  domainAccuracy: QualityCriterionSchema,
  completeness: QualityCriterionSchema,
  clarity: QualityCriterionSchema,
  actionability: QualityCriterionSchema,
  constraintPreservation: QualityCriterionSchema,
  assumptionTransparency: QualityCriterionSchema,
  destinationSuitability: QualityCriterionSchema,
  deterministic: DeterministicCheckResultSchema,
  repaired: z.boolean(),
  repairNotes: z.array(z.string()),
  verdict: z.enum(['pass', 'repaired', 'warning', 'reject']),
});

export type ExpandedQualityEvaluation = z.infer<
  typeof ExpandedQualityEvaluationSchema
>;

export interface EvaluateAndGuardParams {
  originalRequest: string;
  additionalContext?: string;
  interpretedObjective: string;
  destination: string;
  primaryDiscipline: string;
  depth?: TranslationDepth;
  sections: InstructionSection[];
  intentPreservation: IntentPreservation;
  assumptions: AssumptionResponse[];
  recommendations?: Recommendation[];
  modelQuality: QualityAssessment;
  expectedRequirements?: string[];
  expectedConstraints?: string[];
  disclosedAssumptions?: AssumptionResponse[];
  riskSafeguards?: string[];
  openDecisions?: string[];
  unresolvedQuestions?: string[];
  primaryDomain?: string;
  taskType?: string;
  sourceSections?: InstructionSection[];
}

export interface EvaluatedTranslationOutput {
  sections: InstructionSection[];
  assumptions: AssumptionResponse[];
  intentPreservation: IntentPreservation;
  quality: QualityAssessment;
  evaluation: ExpandedQualityEvaluation;
}

function repairDuplicateSectionIds(
  sections: InstructionSection[]
): { sections: InstructionSection[]; changed: boolean } {
  const seen = new Map<string, number>();
  let changed = false;

  const normalized = sections
    .map((sec, idx) => {
      const baseId = sec.id.trim() || `section-${idx + 1}`;
      const title = sec.title.trim() || `Section ${idx + 1}`;
      const content = sec.content.trim();
      const count = (seen.get(baseId) ?? 0) + 1;
      seen.set(baseId, count);
      const id = count === 1 ? baseId : `${baseId}-${count}`;
      if (id !== sec.id || title !== sec.title || content !== sec.content) {
        changed = true;
      }
      return { id, title, content };
    })
    .filter((sec) => sec.content.length > 0);

  if (normalized.length !== sections.length) {
    changed = true;
  }

  return { sections: normalized, changed };
}

function appendMissingBulletsToSection(
  sections: InstructionSection[],
  targetIds: string[],
  fallbackId: string,
  fallbackTitle: string,
  items: string[]
): InstructionSection[] {
  if (items.length === 0) return sections;

  const bullets = items.map((item) => `- ${item}`).join('\n');
  const next = sections.map((s) => ({ ...s }));
  const matchIdx = next.findIndex(
    (s) =>
      targetIds.includes(s.id.toLowerCase()) ||
      targetIds.some((t) => s.title.toLowerCase().includes(t))
  );

  if (matchIdx >= 0) {
    next[matchIdx].content = `${next[matchIdx].content}\n${bullets}`.trim();
    return next;
  }

  const outputFormatIdx = next.findIndex(
    (s) =>
      s.id.toLowerCase() === 'output_format' ||
      s.title.toLowerCase().includes('output format')
  );
  const newSection: InstructionSection = {
    id: fallbackId,
    title: fallbackTitle,
    content: bullets,
  };

  if (outputFormatIdx >= 0) {
    next.splice(outputFormatIdx, 0, newSection);
  } else {
    next.push(newSection);
  }

  return next;
}

function formatKeptSectionItems(
  items: ReturnType<typeof parseSectionItems>
): string {
  let num = 1;
  return items
    .map((item) => {
      if (item.isLeadIn) return item.raw;
      if (item.isNumbered) {
        return `${num++}. ${item.text}`;
      }
      if (/^[-*•]\s+/.test(item.raw)) {
        return `- ${item.text}`;
      }
      return item.raw;
    })
    .join('\n')
    .trim();
}

function stripAbsenceMetadataLines(
  sections: InstructionSection[]
): { sections: InstructionSection[]; strippedCount: number } {
  let strippedCount = 0;
  const nextSections: InstructionSection[] = [];

  for (const sec of sections) {
    const items = parseSectionItems(sec.content);
    const hasAbsence = items.some((item) => isAbsenceMetadataLine(item.text));
    if (!hasAbsence) {
      nextSections.push({ ...sec });
      continue;
    }

    const kept = items.filter((item) => !isAbsenceMetadataLine(item.text));
    strippedCount += items.length - kept.length;

    const substantive = kept.filter((item) => !item.isLeadIn);
    if (substantive.length === 0) {
      continue;
    }

    nextSections.push({
      ...sec,
      content: formatKeptSectionItems(kept),
    });
  }

  return { sections: nextSections, strippedCount };
}

function repairSectionOwnership(
  sections: InstructionSection[],
  violations: OwnershipViolation[],
  expectedRequirements?: string[]
): { sections: InstructionSection[]; movedCount: number } {
  const safeViolations = violations.filter((v) => v.safeToRelocate);
  if (safeViolations.length === 0) {
    return { sections, movedCount: 0 };
  }

  const removeBySection = new Map<string, Set<string>>();
  for (const v of safeViolations) {
    const set = removeBySection.get(v.sectionId) ?? new Set<string>();
    set.add(v.line);
    removeBySection.set(v.sectionId, set);
  }

  const movedViolations: OwnershipViolation[] = [];
  const nextSections: InstructionSection[] = [];
  for (const sec of sections) {
    const toRemove = removeBySection.get(sec.id);
    if (!toRemove) {
      nextSections.push({ ...sec });
      continue;
    }

    const parsedItems = parseSectionItems(sec.content);
    const keptItems = parsedItems.filter((item) => !toRemove.has(item.text));
    const remainingSubstantive = keptItems.filter((item) => !item.isLeadIn);

    // Non-negotiable guard: never empty/delete a Requirements section when expected requirements exist.
    if (
      isRequirementsSection(sec) &&
      (expectedRequirements?.length ?? 0) > 0 &&
      remainingSubstantive.length === 0
    ) {
      nextSections.push({ ...sec });
      continue;
    }

    for (const v of safeViolations) {
      if (v.sectionId === sec.id && parsedItems.some((i) => i.text === v.line)) {
        movedViolations.push(v);
      }
    }

    if (remainingSubstantive.length === 0) {
      continue;
    }
    nextSections.push({
      ...sec,
      content: formatKeptSectionItems(keptItems),
    });
  }

  if (movedViolations.length === 0) {
    return { sections: nextSections, movedCount: 0 };
  }

  const byTarget = new Map<
    OwnershipViolation['targetSectionId'],
    string[]
  >();
  for (const v of movedViolations) {
    const list = byTarget.get(v.targetSectionId) ?? [];
    if (!list.some((item) => item.toLowerCase() === v.line.toLowerCase())) {
      list.push(v.line);
    }
    byTarget.set(v.targetSectionId, list);
  }

  let movedCount = 0;
  for (const [targetId, linesToAdd] of byTarget.entries()) {
    const existingIdx = nextSections.findIndex(
      (s) => s.id.trim().toLowerCase() === targetId
    );
    const title =
      targetId === PROPOSED_FEATURES_SECTION_ID
        ? 'Proposed features (unconfirmed)'
        : 'Unconfirmed assumptions and open decisions';
    const leadIn =
      targetId === PROPOSED_FEATURES_SECTION_ID
        ? 'The following suggested features were not explicitly requested by the user and are provisional only (do not treat as fixed requirements):'
        : 'Please treat the following as provisional working assumptions or open decisions, not fixed requirements:';

    if (existingIdx >= 0) {
      const existingContent = nextSections[existingIdx].content;
      const existingLinesLower = new Set(
        parseSectionItems(existingContent)
          .map((l) => l.text.toLowerCase())
          .filter(Boolean)
      );
      const uniqueNewBullets = linesToAdd
        .filter((l) => !existingLinesLower.has(l.toLowerCase()))
        .map((l) => `- ${l}`);
      if (uniqueNewBullets.length > 0) {
        nextSections[existingIdx] = {
          ...nextSections[existingIdx],
          content: `${existingContent}\n${uniqueNewBullets.join('\n')}`.trim(),
        };
        movedCount += uniqueNewBullets.length;
      }
    } else {
      const bullets = linesToAdd.map((l) => `- ${l}`);
      const newSec: InstructionSection = {
        id: targetId,
        title,
        content: `${leadIn}\n${bullets.join('\n')}`,
      };
      const outputFormatIdx = nextSections.findIndex(
        (s) =>
          s.id.toLowerCase() === 'output_format' ||
          s.title.toLowerCase().includes('output format')
      );
      if (outputFormatIdx >= 0) {
        nextSections.splice(outputFormatIdx, 0, newSec);
      } else {
        nextSections.push(newSec);
      }
      movedCount += bullets.length;
    }
  }

  return { sections: nextSections, movedCount };
}

function repairOutputFormatScopeExpansion(
  sections: InstructionSection[],
  expansions: OutputFormatExpansionMatch[]
): { sections: InstructionSection[]; removedCount: number } {
  if (expansions.length === 0) {
    return { sections, removedCount: 0 };
  }

  const linesBySection = new Map<string, Set<string>>();
  for (const exp of expansions) {
    const set = linesBySection.get(exp.sectionId) ?? new Set<string>();
    set.add(exp.line);
    linesBySection.set(exp.sectionId, set);
  }

  let removedCount = 0;
  const nextSections = sections.map((sec) => {
    const toRemove = linesBySection.get(sec.id);
    if (!toRemove) return { ...sec };

    const rawLines = sec.content.split(/\r?\n/);
    const kept = rawLines.filter((raw) => !toRemove.has(cleanSectionLine(raw)));
    const substantiveKept = kept
      .map((l) => cleanSectionLine(l))
      .filter((l) => l.length > 0 && !/:\s*$/.test(l));

    // Never strip Output format down to empty or an orphaned lead-in line.
    if (substantiveKept.length === 0) {
      return { ...sec };
    }

    const delta = rawLines.length - kept.length;
    if (delta === 0) return { ...sec };
    removedCount += delta;

    // Renumber remaining sequential numbered items cleanly.
    let num = 1;
    const renumbered = kept.map((line) =>
      /^\s*\d+\.\s+/.test(line)
        ? line.replace(/^\s*\d+(\.\s+)/, `${num++}$1`)
        : line
    );

    return {
      ...sec,
      content: renumbered.join('\n').trim(),
    };
  });

  return { sections: nextSections, removedCount };
}

function sanitizeFalseIntegrationClaims(
  sections: InstructionSection[]
): { sections: InstructionSection[]; changed: boolean } {
  let changed = false;
  const globalPattern = new RegExp(FALSE_INTEGRATION_PATTERN.source, 'gi');
  const cleaned = sections.map((sec) => {
    if (!FALSE_INTEGRATION_PATTERN.test(sec.content)) {
      return sec;
    }
    changed = true;
    return {
      ...sec,
      content: sec.content.replace(
        globalPattern,
        'formatted for manual paste into the target AI workspace'
      ),
    };
  });
  return { sections: cleaned, changed };
}

function buildCalibratedEvaluation(params: {
  modelQuality: QualityAssessment;
  initialChecks: DeterministicCheckResult;
  finalChecks: DeterministicCheckResult;
  destination: string;
  primaryDiscipline: string;
  repaired: boolean;
  repairNotes: string[];
  assumptions: AssumptionResponse[];
  unrationaleAssumptions: number;
}): { quality: QualityAssessment; evaluation: ExpandedQualityEvaluation } {
  const {
    modelQuality,
    initialChecks,
    finalChecks,
    destination,
    primaryDiscipline,
    repaired,
    repairNotes,
    assumptions,
    unrationaleAssumptions,
  } = params;

  const hadMissingItems =
    initialChecks.missingRequirements.length > 0 ||
    initialChecks.missingConstraints.length > 0;

  const fidelityProblems: string[] = [];
  if (finalChecks.scopeExpansionSignals.length > 0) {
    fidelityProblems.push(
      `unrequested scope expansion (${finalChecks.scopeExpansionSignals.length})`
    );
  }
  if (finalChecks.leakedAssumptions.length > 0) {
    fidelityProblems.push(
      `assumptions promoted into requirements/constraints (${finalChecks.leakedAssumptions.length})`
    );
  }
  if (finalChecks.leakedRecommendations.length > 0) {
    fidelityProblems.push(
      `unconfirmed recommendations promoted into requirements (${finalChecks.leakedRecommendations.length})`
    );
  }
  if (finalChecks.unsupportedConstraints.length > 0) {
    fidelityProblems.push(
      `unsupported constraints (${finalChecks.unsupportedConstraints.length})`
    );
  }
  if (finalChecks.misplacedProposedFeatures.length > 0) {
    fidelityProblems.push(
      `proposed features placed in requirements (${finalChecks.misplacedProposedFeatures.length})`
    );
  }
  if (finalChecks.misrepresentedOpenDecisions.length > 0) {
    fidelityProblems.push(
      `open decisions presented as confirmed (${finalChecks.misrepresentedOpenDecisions.length})`
    );
  }
  if (finalChecks.adaptationInflationSignals.length > 0) {
    fidelityProblems.push(
      `destination adaptation scope inflation (${finalChecks.adaptationInflationSignals.length})`
    );
  }
  if (finalChecks.isDisproportionate) {
    fidelityProblems.push('disproportionately expanded scope for a brief request');
  }

  const intentFidelity =
    fidelityProblems.length > 0
      ? {
          level: 'Moderate',
          note: `Deterministic check flagged ${fidelityProblems.join('; ')}.`,
        }
      : initialChecks.scopeExpansionSignals.length > 0 &&
          finalChecks.scopeExpansionSignals.length === 0
        ? {
            level: 'Strong',
            note: 'Removed unrequested output-format scope expansion to preserve proportional intent.',
          }
        : finalChecks.objectiveOverlapRatio < 0.25
          ? {
              level: 'Moderate',
              note: 'Objective overlap with original wording is low; verify phrasing matches intent.',
            }
          : modelQuality.intentFidelity;

  const completeness = hadMissingItems
    ? {
        level: 'Strong',
        note: `Deterministic check restored ${
          initialChecks.missingRequirements.length +
          initialChecks.missingConstraints.length
        } omitted requirement/constraint item(s).`,
      }
    : modelQuality.completeness;

  const clarity = modelQuality.clarity;
  const actionability = modelQuality.actionability;
  const domainRelevance = modelQuality.domainRelevance;

  const quality: QualityAssessment = {
    intentFidelity,
    completeness,
    clarity,
    actionability,
    domainRelevance,
  };

  const hadOwnershipLeakage =
    initialChecks.leakedAssumptions.length > 0 ||
    initialChecks.leakedRecommendations.length > 0 ||
    initialChecks.misplacedProposedFeatures.length > 0 ||
    initialChecks.misrepresentedOpenDecisions.length > 0;

  const constraintPreservation =
    finalChecks.unsupportedConstraints.length > 0
      ? {
          level: 'Moderate',
          note: `Detected ${finalChecks.unsupportedConstraints.length} unsupported constraint(s) not grounded in the user request.`,
        }
      : initialChecks.unsupportedConstraints.length > 0
        ? {
            level: 'Strong',
            note: `Reclassified ${initialChecks.unsupportedConstraints.length} ungrounded constraint(s) out of Constraints during verification.`,
          }
        : initialChecks.missingConstraints.length > 0
          ? {
              level: 'Strong',
              note: `Restored ${initialChecks.missingConstraints.length} explicit constraint(s) during verification.`,
            }
          : {
              level: 'High',
              note: 'All explicit constraints and boundaries are preserved.',
            };

  const assumptionTransparency =
    finalChecks.contradictoryAssumptions.length > 0 ||
    finalChecks.leakedAssumptions.length > 0 ||
    finalChecks.misrepresentedOpenDecisions.length > 0
      ? {
          level: 'Moderate',
          note:
            finalChecks.contradictoryAssumptions.length > 0
              ? `Detected ${finalChecks.contradictoryAssumptions.length} contradictory assumption pair(s).`
              : `Detected ${finalChecks.leakedAssumptions.length + finalChecks.misrepresentedOpenDecisions.length} unconfirmed item(s) promoted into requirements or constraints.`,
        }
      : unrationaleAssumptions > 0
        ? {
            level: 'Moderate',
            note: `${unrationaleAssumptions} assumption(s) lacked a supporting rationale and received default disclosure text.`,
          }
        : initialChecks.omittedDisclosedAssumptions.length > 0 ||
            initialChecks.duplicateAssumptions.length > 0 ||
            hadOwnershipLeakage
          ? {
              level: 'Strong',
              note: [
                hadOwnershipLeakage
                  ? 'Reclassified unconfirmed items out of Requirements/Constraints'
                  : null,
                initialChecks.omittedDisclosedAssumptions.length > 0
                  ? `Restored ${initialChecks.omittedDisclosedAssumptions.length} disclosed assumption(s)`
                  : null,
                initialChecks.duplicateAssumptions.length > 0
                  ? `deduplicated ${initialChecks.duplicateAssumptions.length} redundant assumption(s)`
                  : null,
              ]
                .filter(Boolean)
                .join('; ') + ' for transparency.',
            }
          : {
              level: 'High',
              note:
                assumptions.length > 0
                  ? 'All working assumptions are unique, clearly separated, and disclosed.'
                  : 'No unstated assumptions required.',
            };

  const destinationSuitability =
    finalChecks.adaptationInflationSignals.length > 0
      ? {
          level: 'Moderate',
          note: `Destination adaptation for ${destination} introduced unrequested framing or technologies (${finalChecks.adaptationInflationSignals.length}).`,
        }
      : initialChecks.hasFalseIntegrationClaim
        ? {
            level: 'Strong',
            note: `Tailored for ${destination}; stripped unsupported direct-integration claim.`,
          }
        : {
            level: 'High',
            note: `Structured and framed appropriately for ${destination} without claiming native API sync.`,
          };

  const unresolvedOwnershipIssue = finalChecks.issues.some(
    (issue) =>
      (issue.code === 'ASSUMPTION_IN_REQUIREMENTS' ||
        issue.code === 'RECOMMENDATION_IN_REQUIREMENTS' ||
        issue.code === 'PROPOSED_FEATURE_IN_REQUIREMENTS' ||
        issue.code === 'OPEN_DECISION_AS_CONFIRMED' ||
        issue.code === 'UNSUPPORTED_CONSTRAINT') &&
      issue.repairable
  );

  const hasRejectCondition =
    finalChecks.hasFatalError ||
    finalChecks.missingRequirements.length > 0 ||
    finalChecks.missingConstraints.length > 0 ||
    finalChecks.contradictoryAssumptions.length > 0 ||
    finalChecks.objectiveOverlapRatio < 0.25 ||
    (finalChecks.isDisproportionate && finalChecks.scopeExpansionSignals.length >= 2) ||
    finalChecks.adaptationInflationSignals.length >= 3 ||
    unresolvedOwnershipIssue;

  const verdict: ExpandedQualityEvaluation['verdict'] = hasRejectCondition
    ? 'reject'
    : !finalChecks.passed
      ? 'warning'
      : repaired
        ? 'repaired'
        : 'pass';

  const evaluation: ExpandedQualityEvaluation = {
    intentFidelity,
    domainAccuracy: {
      level: domainRelevance.level,
      note: `${primaryDiscipline}: ${domainRelevance.note}`,
    },
    completeness,
    clarity,
    actionability,
    constraintPreservation,
    assumptionTransparency,
    destinationSuitability,
    deterministic: finalChecks,
    repaired,
    repairNotes,
    verdict,
  };

  return { quality, evaluation };
}

export function evaluateAndGuardTranslation(
  params: EvaluateAndGuardParams
): EvaluatedTranslationOutput {
  const checkContext = {
    originalRequest: params.originalRequest,
    additionalContext: params.additionalContext,
    interpretedObjective: params.interpretedObjective,
    depth: params.depth,
    intentPreservation: params.intentPreservation,
    recommendations: params.recommendations,
    expectedRequirements: params.expectedRequirements,
    expectedConstraints: params.expectedConstraints,
    disclosedAssumptions: params.disclosedAssumptions,
    riskSafeguards: params.riskSafeguards,
    openDecisions: params.openDecisions,
    unresolvedQuestions: params.unresolvedQuestions,
    primaryDomain: params.primaryDomain,
    taskType: params.taskType,
    sourceSections: params.sourceSections,
    destination: params.destination,
  };

  const initialChecks = runDeterministicChecks({
    ...checkContext,
    sections: params.sections,
    assumptions: params.assumptions,
  });

  if (initialChecks.hasFatalError) {
    const fatalMessages = initialChecks.issues
      .filter((i) => i.severity === 'error' && !i.repairable)
      .map((i) => i.message)
      .join(' ');
    throw new InvalidAiResponseError(
      fatalMessages || 'Translation output failed deterministic quality checks.',
      initialChecks.issues
    );
  }

  let sections = params.sections.map((s) => ({ ...s }));
  const repairNotes: string[] = [];

  const deduped = repairDuplicateSectionIds(sections);
  sections = deduped.sections;
  if (deduped.changed && initialChecks.duplicateSectionIds.length > 0) {
    repairNotes.push(
      `Deduplicated section IDs (${initialChecks.duplicateSectionIds.join(', ')}).`
    );
  }

  const sanitized = sanitizeFalseIntegrationClaims(sections);
  sections = sanitized.sections;
  if (sanitized.changed) {
    repairNotes.push(
      'Removed unsupported claim of direct external platform integration.'
    );
  }

  const absenceCleanup = stripAbsenceMetadataLines(sections);
  sections = absenceCleanup.sections;
  if (absenceCleanup.strippedCount > 0) {
    repairNotes.push(
      `Removed ${absenceCleanup.strippedCount} empty metadata placeholder line(s).`
    );
  }

  if (params.sourceSections) {
    const sourceReq = params.sourceSections.find(
      (s) => isRequirementsSection(s) && s.content.trim().length > 0
    );
    const hasAdaptedReq = sections.some(
      (s) => isRequirementsSection(s) && s.content.trim().length > 0
    );
    if (sourceReq && !hasAdaptedReq) {
      const insertIdx = sections.findIndex((s) =>
        ['open_decisions_and_assumptions', 'output_format'].includes(
          s.id.trim().toLowerCase()
        )
      );
      if (insertIdx >= 0) {
        sections.splice(insertIdx, 0, { ...sourceReq });
      } else {
        sections.push({ ...sourceReq });
      }
      repairNotes.push(
        'Restored confirmed Requirements section omitted during destination adaptation.'
      );
    }
  }

  const initialViolations = findOwnershipViolations({
    ...checkContext,
    sections,
    assumptions: params.assumptions,
  });
  if (initialViolations.length > 0) {
    const ownershipRepair = repairSectionOwnership(
      sections,
      initialViolations,
      params.expectedRequirements
    );
    sections = ownershipRepair.sections;
    if (ownershipRepair.movedCount > 0) {
      repairNotes.push(
        `Reclassified ${ownershipRepair.movedCount} misplaced item(s) out of Requirements/Constraints into dedicated unconfirmed sections.`
      );
    }
  }

  const outputFormatExpansions = findOutputFormatScopeExpansions({
    ...checkContext,
    sections,
    assumptions: params.assumptions,
  });
  if (outputFormatExpansions.length > 0) {
    const formatRepair = repairOutputFormatScopeExpansion(
      sections,
      outputFormatExpansions
    );
    sections = formatRepair.sections;
    if (formatRepair.removedCount > 0) {
      repairNotes.push(
        `Removed ${formatRepair.removedCount} unrequested deliverable(s) from Output format to keep scope proportional.`
      );
    }
  }

  if (initialChecks.missingRequirements.length > 0) {
    sections = appendMissingBulletsToSection(
      sections,
      ['requirements', 'requirement'],
      'requirements',
      'Requirements',
      initialChecks.missingRequirements
    );
    repairNotes.push(
      `Restored ${initialChecks.missingRequirements.length} omitted requirement(s) to Requirements.`
    );
  }

  if (initialChecks.missingConstraints.length > 0) {
    sections = appendMissingBulletsToSection(
      sections,
      ['constraints', 'constraint'],
      'constraints',
      'Constraints',
      initialChecks.missingConstraints
    );
    repairNotes.push(
      `Restored ${initialChecks.missingConstraints.length} omitted constraint(s) to Constraints.`
    );
  }

  // Normalize, deduplicate, and merge disclosed assumptions without duplicating ideas or promoting them
  const unrationaleAssumptions = params.assumptions.filter(
    (a) => a.statement.trim().length > 0 && !a.rationale.trim()
  ).length;
  const combinedAssumptions = [
    ...params.assumptions,
    ...initialChecks.omittedDisclosedAssumptions,
  ]
    .filter((asm) => asm.statement.trim().length > 0)
    .map((asm) => ({
      id: asm.id.trim(),
      statement: asm.statement.trim(),
      rationale:
        asm.rationale.trim() ||
        'Default working assumption disclosed for transparency.',
    }));
  const assumptions: AssumptionResponse[] =
    deduplicateAndNormalizeAssumptions(combinedAssumptions);

  if (unrationaleAssumptions > 0) {
    repairNotes.push(
      `Added disclosure rationale to ${unrationaleAssumptions} assumption(s).`
    );
  }

  if (initialChecks.duplicateAssumptions.length > 0) {
    repairNotes.push(
      `Deduplicated ${initialChecks.duplicateAssumptions.length} redundant assumption(s).`
    );
  }

  if (initialChecks.omittedDisclosedAssumptions.length > 0) {
    repairNotes.push(
      `Restored ${initialChecks.omittedDisclosedAssumptions.length} disclosed assumption(s).`
    );
  }

  // Re-run deterministic validation against the actual repaired output
  const finalChecks =
    repairNotes.length > 0
      ? runDeterministicChecks({
          ...checkContext,
          sections,
          assumptions,
        })
      : initialChecks;

  if (finalChecks.hasFatalError) {
    const fatalMessages = finalChecks.issues
      .filter((i) => i.severity === 'error' && !i.repairable)
      .map((i) => i.message)
      .join(' ');
    throw new InvalidAiResponseError(
      fatalMessages ||
        'Repaired translation output still failed deterministic quality checks.',
      finalChecks.issues
    );
  }

  const repaired = repairNotes.length > 0;
  const { quality, evaluation } = buildCalibratedEvaluation({
    modelQuality: params.modelQuality,
    initialChecks,
    finalChecks,
    destination: params.destination,
    primaryDiscipline: params.primaryDiscipline,
    repaired,
    repairNotes,
    assumptions,
    unrationaleAssumptions,
  });

  const preservedRequirements = deduplicateRequirementStrings([
    ...params.intentPreservation.preservedRequirements,
    ...(params.expectedRequirements ?? []),
  ]);

  return {
    sections,
    assumptions,
    intentPreservation: {
      ...params.intentPreservation,
      preservedRequirements,
    },
    quality,
    evaluation,
  };
}

export function extractSectionBullets(
  sections: InstructionSection[],
  keywords: string[]
): string[] {
  const loweredKeywords = keywords.map((k) => k.toLowerCase());
  const matched = sections.filter(
    (s) =>
      loweredKeywords.includes(s.id.trim().toLowerCase()) ||
      loweredKeywords.some((k) => s.title.toLowerCase().includes(k))
  );

  const items: string[] = [];
  for (const section of matched) {
    for (const rawLine of section.content.split(/\r?\n/)) {
      const cleaned = rawLine
        .trim()
        .replace(/^(?:[-*•]|\d+[.)])\s+/, '')
        .trim();
      if (cleaned.length > 0) {
        items.push(cleaned);
      }
    }
  }
  return Array.from(new Set(items));
}
