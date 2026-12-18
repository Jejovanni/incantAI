import { z } from 'zod';
import { InvalidAiResponseError } from '../core/errors';
import { InstructionSectionSchema } from '../core/schemas';
import type {
  ExperienceMode,
  InstructionSection,
  TranslationDepth,
} from '../core/types';
import type { IntentAnalysis } from '../intelligence/intent-analyzer';
import type { RiskAssessment } from '../intelligence/risk-analyzer';

export type CanonicalSectionId =
  | 'role_and_expertise'
  | 'background_and_context'
  | 'primary_objective'
  | 'requirements'
  | 'constraints'
  | 'methodology'
  | 'deliverables'
  | 'quality_standards'
  | 'proposed_features'
  | 'open_decisions_and_assumptions'
  | 'output_format'
  | 'acceptance_criteria_and_edge_cases';

export interface SectionBlueprint {
  id: CanonicalSectionId;
  title: string;
  guidance: string;
}

export const CANONICAL_SECTION_CATALOG: Record<
  CanonicalSectionId,
  SectionBlueprint
> = {
  role_and_expertise: {
    id: 'role_and_expertise',
    title: 'Role and expertise',
    guidance:
      'Define the exact specialist perspective and domain mindset required without unnecessary persona fluff.',
  },
  background_and_context: {
    id: 'background_and_context',
    title: 'Background and context',
    guidance:
      'Summarize relevant user background, project facts, and scope boundaries.',
  },
  primary_objective: {
    id: 'primary_objective',
    title: 'Primary objective',
    guidance:
      'State the core goal and desired end-state clearly and proportionally to the user’s actual request. Do not inflate an exploratory idea into a comprehensive specification or full development plan unless requested.',
  },
  requirements: {
    id: 'requirements',
    title: 'Requirements',
    guidance:
      'List ONLY explicitly stated functional or outcome requirements from the user (or confirmed clarifications). NEVER place proposed features, unconfirmed assumptions, or optional recommendations inside Requirements — even if labelled "(unconfirmed)".',
  },
  constraints: {
    id: 'constraints',
    title: 'Constraints',
    guidance:
      'List ONLY explicitly stated restrictions, timelines, budgets, or conditions from the user (and mandatory high-risk safeguards). NEVER place inferred constraints, security/privacy mandates, or unconfirmed assumptions inside Constraints.',
  },
  methodology: {
    id: 'methodology',
    title: 'Methodology',
    guidance:
      'Provide a clear, practical approach or sequence of reasoning for executing the task well.',
  },
  deliverables: {
    id: 'deliverables',
    title: 'Deliverables',
    guidance:
      'Specify concrete artifacts, sections, or outputs the AI should produce.',
  },
  quality_standards: {
    id: 'quality_standards',
    title: 'Quality standards',
    guidance:
      'Define clarity, accuracy, verification, and domain quality benchmarks.',
  },
  proposed_features: {
    id: 'proposed_features',
    title: 'Proposed features (unconfirmed)',
    guidance:
      'Optional section for suggested MVP or product features not explicitly requested by the user. Clearly state these are unconfirmed suggestions, not fixed requirements.',
  },
  open_decisions_and_assumptions: {
    id: 'open_decisions_and_assumptions',
    title: 'Unconfirmed assumptions and open decisions',
    guidance:
      'List any unconfirmed working assumptions or unresolved product choices as provisional only. Explicitly instruct the destination AI not to treat these as fixed requirements and to confirm or offer lightweight alternatives where relevant.',
  },
  output_format: {
    id: 'output_format',
    title: 'Output format',
    guidance:
      'Derive the output format strictly from the user’s actual objective. For standard-depth exploratory or MVP app requests, prefer concise deliverables such as suggested MVP scope, basic implementation approach, timeframe priorities, and important unresolved decisions. Do NOT automatically request database schemas, initial code structures/boilerplate, full technical architecture, or extensive implementation documentation unless the user requested them or the task clearly requires them.',
  },
  acceptance_criteria_and_edge_cases: {
    id: 'acceptance_criteria_and_edge_cases',
    title: 'Acceptance criteria and edge cases',
    guidance:
      'Define testable completion checks, dependencies, risks, and edge cases that must be handled.',
  },
};

export interface SelectRelevantSectionsParams {
  analysis: IntentAnalysis;
  mode?: ExperienceMode;
  depth: TranslationDepth;
  risk: RiskAssessment;
  hasProjectContext: boolean;
  hasAdditionalContext: boolean;
  hasUnconfirmedAssumptionsOrGaps?: boolean;
}

export function selectRelevantSections(
  params: SelectRelevantSectionsParams
): SectionBlueprint[] {
  const {
    analysis,
    mode,
    depth,
    risk,
    hasProjectContext,
    hasAdditionalContext,
    hasUnconfirmedAssumptionsOrGaps = false,
  } = params;

  const hasContext = hasProjectContext || hasAdditionalContext;
  const hasConstraintsOrSafeguards =
    analysis.constraints.length > 0 ||
    (risk.requiresCaution && risk.safeguards.length > 0);
  const isActionTask = ['build', 'plan', 'design', 'analyze', 'debug', 'optimize'].includes(
    analysis.taskType
  );

  const selectedIds: CanonicalSectionId[] = [];

  const add = (id: CanonicalSectionId) => {
    if (!selectedIds.includes(id)) {
      selectedIds.push(id);
    }
  };

  if (depth === 'standard') {
    const isConciseQuick =
      mode === 'quick' &&
      (analysis.complexity === 'simple' || analysis.complexity === 'moderate');

    if (isConciseQuick) {
      if (hasContext) {
        add('background_and_context');
      }
      add('primary_objective');
      if (analysis.explicitRequirements.length > 0 || isActionTask) {
        add('requirements');
      }
      if (hasConstraintsOrSafeguards) {
        add('constraints');
      }
      if (hasUnconfirmedAssumptionsOrGaps) {
        add('open_decisions_and_assumptions');
      }
      add('output_format');
    } else {
      if (analysis.complexity !== 'simple') {
        add('role_and_expertise');
      }
      if (hasContext || analysis.complexity !== 'simple') {
        add('background_and_context');
      }
      add('primary_objective');
      if (analysis.explicitRequirements.length > 0 || isActionTask) {
        add('requirements');
      }
      if (hasConstraintsOrSafeguards) {
        add('constraints');
      }
      if (isActionTask && analysis.complexity !== 'simple') {
        add('deliverables');
      }
      if (hasUnconfirmedAssumptionsOrGaps) {
        add('open_decisions_and_assumptions');
      }
      add('output_format');
    }
  } else if (depth === 'detailed') {
    add('role_and_expertise');
    if (hasContext || analysis.complexity !== 'simple') {
      add('background_and_context');
    }
    add('primary_objective');
    add('requirements');
    if (hasConstraintsOrSafeguards || analysis.complexity !== 'simple') {
      add('constraints');
    }
    add('methodology');
    add('deliverables');
    if (hasUnconfirmedAssumptionsOrGaps) {
      add('open_decisions_and_assumptions');
    }
    add('output_format');
  } else {
    // Expert depth: increase precision and domain rigor without forcing empty sections.
    add('role_and_expertise');
    if (hasContext || analysis.complexity !== 'simple') {
      add('background_and_context');
    }
    add('primary_objective');
    add('requirements');
    if (hasConstraintsOrSafeguards) {
      add('constraints');
    }
    add('methodology');
    if (isActionTask || analysis.complexity !== 'simple') {
      add('deliverables');
    }
    add('quality_standards');
    if (
      isActionTask ||
      risk.requiresCaution ||
      analysis.complexity === 'complex' ||
      analysis.complexity === 'expert'
    ) {
      add('acceptance_criteria_and_edge_cases');
    }
    if (hasUnconfirmedAssumptionsOrGaps) {
      add('open_decisions_and_assumptions');
    }
    add('output_format');
  }

  return selectedIds.map((id) => CANONICAL_SECTION_CATALOG[id]);
}

export const CanonicalPromptSchema = z.object({
  content: z.string().min(1),
  sections: z.array(InstructionSectionSchema).min(1),
});

export type CanonicalPrompt = z.infer<typeof CanonicalPromptSchema>;

export function buildCanonicalPrompt(
  title: string,
  rawSections: InstructionSection[]
): CanonicalPrompt {
  const normalizedTitle = title.trim() || 'INCANT Translated Instruction';
  const sections: InstructionSection[] = rawSections
    .map((sec, idx) => ({
      id: sec.id.trim() || `section-${idx + 1}`,
      title: sec.title.trim(),
      content: sec.content.trim(),
    }))
    .filter((sec) => sec.title.length > 0 && sec.content.length > 0);

  if (sections.length === 0) {
    throw new InvalidAiResponseError(
      'The translation engine produced no usable instruction sections.'
    );
  }

  const body = sections
    .map((sec) => `## ${sec.title}\n\n${sec.content}`)
    .join('\n\n');
  const content = `# ${normalizedTitle}\n\n${body}`.trim();

  return CanonicalPromptSchema.parse({ content, sections });
}

export function verifyPromptSync(prompt: CanonicalPrompt): boolean {
  if (!prompt.content.trim() || prompt.sections.length === 0) {
    return false;
  }

  let cursor = 0;
  for (const section of prompt.sections) {
    const expectedBlock = `## ${section.title.trim()}\n\n${section.content.trim()}`;
    const foundAt = prompt.content.indexOf(expectedBlock, cursor);
    if (foundAt === -1) {
      return false;
    }
    cursor = foundAt + expectedBlock.length;
  }

  return true;
}
