import type {
  AssumptionResponse,
  InstructionSection,
  Recommendation,
} from '../../core/types';
import type {
  AMBIGUITY_LEVELS,
  COMPLEXITY_LEVELS,
  INTENT_DOMAINS,
  RISK_LEVELS,
  TASK_TYPES,
} from '../../core/constants';
import type { ClarifyQuestion } from '../../clarification/schemas';
import type {
  IntentAnalysis,
  MissingInfoItem,
} from '../../intelligence/intent-analyzer';
import type { TranslateModelResponse } from '../../translation/schemas';
import type { AdaptModelResponse } from '../../adapters/schemas';
import type { DeterministicFixtureStubs } from '../types';

export interface BuildStubsInput {
  requestText: string;
  title: string;
  primaryObjective: string;
  desiredOutcome: string;
  primaryDomain: (typeof INTENT_DOMAINS)[number];
  secondaryDomains?: Array<(typeof INTENT_DOMAINS)[number]>;
  taskType: (typeof TASK_TYPES)[number];
  primaryDiscipline: string;
  secondaryDisciplines?: string[];
  complexity?: (typeof COMPLEXITY_LEVELS)[number];
  ambiguity?: (typeof AMBIGUITY_LEVELS)[number];
  riskLevel?: (typeof RISK_LEVELS)[number];
  explicitRequirements: string[];
  constraints?: string[];
  missingInformation?: MissingInfoItem[];
  assumptions?: AssumptionResponse[];
  recommendations?: Recommendation[];
  proposedFeatures?: string[];
  openDecisions?: string[];
  unresolvedQuestions?: string[];
  clarificationQuestions?: ClarifyQuestion[];
  outputFormat: string;
  methodology?: string;
  adaptation?: {
    destinationLabel: string;
    notes: string[];
    sections?: InstructionSection[];
  };
}

export function buildDeterministicStubs(
  input: BuildStubsInput
): DeterministicFixtureStubs {
  const assumptions = input.assumptions ?? [];
  const recommendations = input.recommendations ?? [];
  const constraints = input.constraints ?? [];
  const explicitRequirements = input.explicitRequirements;

  const analysis: IntentAnalysis = {
    primaryObjective: input.primaryObjective,
    desiredOutcome: input.desiredOutcome,
    taskType: input.taskType,
    primaryDomain: input.primaryDomain,
    secondaryDomains: input.secondaryDomains ?? [],
    relevantDisciplines: [
      input.primaryDiscipline,
      ...(input.secondaryDisciplines ?? []),
    ],
    explicitRequirements,
    constraints,
    missingInformation: input.missingInformation ?? [],
    assumptions,
    complexity: input.complexity ?? 'simple',
    ambiguity: input.ambiguity ?? 'low',
    riskLevel: input.riskLevel ?? 'low',
    confidence: input.ambiguity === 'high' ? 'medium' : 'high',
  };

  const sections: InstructionSection[] = [
    {
      id: 'primary_objective',
      title: 'Primary objective',
      content: input.primaryObjective,
    },
    {
      id: 'requirements',
      title: 'Requirements',
      content:
        explicitRequirements.length > 0
          ? explicitRequirements.map((r) => `- ${r}`).join('\n')
          : '- Preserve the user request directly without inventing extra requirements.',
    },
  ];

  if (constraints.length > 0) {
    sections.push({
      id: 'constraints',
      title: 'Constraints',
      content: constraints.map((c) => `- ${c}`).join('\n'),
    });
  }

  if (input.methodology) {
    sections.push({
      id: 'methodology',
      title: 'Methodology',
      content: input.methodology,
    });
  }

  if (input.proposedFeatures && input.proposedFeatures.length > 0) {
    sections.push({
      id: 'proposed_features',
      title: 'Proposed features (unconfirmed suggestions)',
      content: input.proposedFeatures.map((f) => `- ${f}`).join('\n'),
    });
  }

  const decisionLines = [
    ...(input.openDecisions ?? []).map((d) => `- Open decision (unresolved): ${d}`),
    ...assumptions.map((a) => `- Assumption (unconfirmed): ${a.statement}`),
  ];

  if (decisionLines.length > 0) {
    sections.push({
      id: 'open_decisions_and_assumptions',
      title: 'Open decisions and assumptions',
      content: decisionLines.join('\n'),
    });
  }

  sections.push({
    id: 'output_format',
    title: 'Output format',
    content: input.outputFormat,
  });

  const qualityNote = { level: 'strong', note: 'Faithful to explicit user scope.' };

  const translation: TranslateModelResponse = {
    title: input.title,
    primaryDiscipline: input.primaryDiscipline,
    secondaryDisciplines: input.secondaryDisciplines ?? [],
    interpretedObjective: input.primaryObjective,
    sections,
    intentPreservation: {
      status:
        (input.clarificationQuestions?.length ?? 0) > 0
          ? 'preserved_with_clarifications'
          : 'preserved',
      summary: 'Preserves explicit user objective, requirements, and boundaries.',
      originalObjective: input.requestText,
      interpretedObjective: input.primaryObjective,
      preservedRequirements: explicitRequirements,
      materialDifferences: [],
    },
    terminology: [],
    assumptions,
    recommendations,
    unresolvedQuestions: input.unresolvedQuestions ?? [],
    quality: {
      intentFidelity: qualityNote,
      completeness: qualityNote,
      clarity: qualityNote,
      actionability: qualityNote,
      domainRelevance: qualityNote,
    },
  };

  let adaptation: AdaptModelResponse | undefined;
  if (input.adaptation) {
    const adaptedSections =
      input.adaptation.sections ??
      sections.map((section) =>
        section.id === 'output_format'
          ? {
              ...section,
              content: `${section.content}\nFormat clearly for ${input.adaptation!.destinationLabel} without altering scope or task type.`,
            }
          : section
      );

    adaptation = {
      changeSummary: `Adapted for ${input.adaptation.destinationLabel}`,
      adaptationNotes: input.adaptation.notes,
      affectedSectionIds: ['output_format'],
      sections: adaptedSections,
      intentPreservation: translation.intentPreservation,
      quality: translation.quality,
    };
  }

  return {
    analysis,
    clarificationQuestions: input.clarificationQuestions ?? [],
    translation,
    adaptation,
  };
}
