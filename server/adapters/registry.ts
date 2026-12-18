import { ValidationError } from '../core/errors';
import type { AIDestination } from '../core/types';

export interface AdapterContext {
  isSoftwareTask?: boolean;
  primaryDomain?: string;
  taskType?: string;
}

export interface DestinationAdapter {
  id: AIDestination;
  aliases: string[];
  category: string;
  isCodingDestination: boolean;
  framingGuidance: string;
  structuralConventions: string[];
  formattingRules: string[];
  disclaimer: string;
  buildAdaptationPromptSection: (context?: AdapterContext) => string;
}

const NO_DIRECT_INTEGRATION_DISCLAIMER =
  'This instruction is formatted for manual copy-paste into the target AI tool; INCANT does not claim or provide a direct API sync or native integration with this platform.';

function createAdapter(
  config: Omit<DestinationAdapter, 'disclaimer' | 'buildAdaptationPromptSection'>
): DestinationAdapter {
  const adapter: DestinationAdapter = {
    ...config,
    disclaimer: NO_DIRECT_INTEGRATION_DISCLAIMER,
    buildAdaptationPromptSection(context?: AdapterContext) {
      if (this.isCodingDestination && context?.isSoftwareTask === false) {
        return [
          `Target destination: ${this.id} (${this.category})`,
          `Original task context: domain="${context.primaryDomain || 'general'}", taskType="${context.taskType || 'general'}" (NOT a software development task).`,
          'Domain-preserving guidance: Keep the original task type, domain, and plain human-language tone intact. Do NOT convert writing, marketing, research, education, business strategy, or creative work into a software engineering specification, system architecture, or module breakdown, and do NOT invent API contracts, data validation sections, typechecks, or coding deliverables.',
          'Formatting rules:',
          '- Use clean, scannable markdown headings and crisp bullet points ready for copy-paste.',
          `Important boundary: ${this.disclaimer}`,
        ].join('\n');
      }

      const codingScopeBoundary = this.isCodingDestination
        ? [
            'Proportionality boundary: Apply engineering clarity ONLY proportional to the user’s stated scope. Do NOT invent frameworks (e.g., Next.js, Astro, React), architectures (e.g., JAMstack, microservices), middleware, databases, or API contracts that were not requested or implied by the existing instruction.',
          ]
        : [];

      return [
        `Target destination: ${this.id} (${this.category})`,
        `Framing guidance: ${this.framingGuidance}`,
        'Structural conventions:',
        ...this.structuralConventions.map((c) => `- ${c}`),
        'Formatting rules:',
        ...this.formattingRules.map((r) => `- ${r}`),
        ...codingScopeBoundary,
        `Important boundary: ${this.disclaimer}`,
      ].join('\n');
    },
  };
  return adapter;
}

const ADAPTER_LIST: DestinationAdapter[] = [
  createAdapter({
    id: 'General AI',
    aliases: ['general', 'general ai'],
    category: 'Universal Assistant',
    isCodingDestination: false,
    framingGuidance:
      'Balanced, model-agnostic structure that works reliably across any conversational assistant.',
    structuralConventions: [
      'Open with clear role/context, followed by objective, requirements, constraints, and output format.',
      'Avoid vendor-specific syntax, tags, or tool-calling assumptions.',
    ],
    formattingRules: [
      'Use clean markdown headings and scannable bullet points.',
    ],
  }),
  createAdapter({
    id: 'ChatGPT',
    aliases: ['chatgpt', 'openai'],
    category: 'Conversational Assistant',
    isCodingDestination: false,
    framingGuidance:
      'Clear persona framing, explicit step-by-step reasoning guidance, and structured response expectations.',
    structuralConventions: [
      'Place role and primary objective upfront for strong instruction anchoring.',
      'Include explicit step sequence or methodology when multi-step reasoning helps.',
      'Close with a concrete Output Format block specifying tone, length, and layout.',
    ],
    formattingRules: [
      'Use clear markdown sections and numbered lists for sequential tasks.',
    ],
  }),
  createAdapter({
    id: 'Claude',
    aliases: ['claude', 'anthropic'],
    category: 'Conversational Assistant',
    isCodingDestination: false,
    framingGuidance:
      'Logical, well-bounded instruction blocks with explicit constraints, nuance, and clear editorial standards.',
    structuralConventions: [
      'Separate context, requirements, and negative constraints clearly so edge cases are honored.',
      'Highlight reasoning criteria and quality standards explicitly.',
      'Keep tone natural, direct, and free of hype.',
    ],
    formattingRules: [
      'Use crisp section headings and concise bulleted rules.',
    ],
  }),
  createAdapter({
    id: 'Gemini / Google AI Studio',
    aliases: ['gemini', 'google ai studio', 'gemini / google ai studio'],
    category: 'Conversational & Studio Assistant',
    isCodingDestination: false,
    framingGuidance:
      'Direct objective-first framing, structured specifications, and crisp acceptance criteria.',
    structuralConventions: [
      'State the primary objective and expected deliverables immediately.',
      'Group requirements and constraints cleanly with verifiable criteria.',
      'Specify exact output structure (headings, tables, or structured sections) unambiguously.',
    ],
    formattingRules: [
      'Prefer concise, direct imperative phrasing and clean markdown lists.',
    ],
  }),
  createAdapter({
    id: 'Cursor',
    aliases: ['cursor'],
    category: 'AI Code Editor',
    isCodingDestination: true,
    framingGuidance:
      'Codebase-oriented engineering specification emphasizing architecture boundaries, file responsibilities, and verification checks.',
    structuralConventions: [
      'Frame requirements around concrete modules, types, API contracts, and edge cases.',
      'Include explicit architectural constraints and backward-compatibility boundaries.',
      'Add a concrete verification checklist (typechecks, tests, build checks).',
    ],
    formattingRules: [
      'Use precise engineering terminology paired with clear acceptance criteria.',
    ],
  }),
  createAdapter({
    id: 'Lovable',
    aliases: ['lovable'],
    category: 'Full-Stack App Builder',
    isCodingDestination: true,
    framingGuidance:
      'Product-focused specification emphasizing user journeys, visual hierarchy, data entities, and interactive UI states.',
    structuralConventions: [
      'Organize requirements around user flows, pages/views, and state transitions.',
      'Specify responsive layout expectations, empty/loading/error states, and design tokens.',
      'Clarify core data models and persistence expectations clearly.',
    ],
    formattingRules: [
      'Write in clear product & UI builder language suitable for iterative generation.',
    ],
  }),
  createAdapter({
    id: 'Bolt',
    aliases: ['bolt'],
    category: 'Browser App Builder',
    isCodingDestination: true,
    framingGuidance:
      'End-to-end full-stack scope detailing component breakdown, API interactions, and runtime constraints.',
    structuralConventions: [
      'Define frontend views, backend endpoints/state, and environment assumptions cleanly.',
      'Keep dependency scope lean and specify build/run expectations.',
      'Include explicit error-handling and edge-case behavior.',
    ],
    formattingRules: [
      'Use structured specification blocks covering UI, logic, and verification.',
    ],
  }),
  createAdapter({
    id: 'Replit',
    aliases: ['replit'],
    category: 'Cloud IDE & Agent',
    isCodingDestination: true,
    framingGuidance:
      'Runnable environment specification highlighting server/client separation, configuration, and end-to-end verification.',
    structuralConventions: [
      'Specify entry points, server/client boundaries, and environment variable handling.',
      'Include concrete startup, health-check, and verification steps.',
      'Call out persistence and port/hosting constraints explicitly.',
    ],
    formattingRules: [
      'Use pragmatic implementation steps with clear runtime expectations.',
    ],
  }),
  createAdapter({
    id: 'v0',
    aliases: ['v0', 'vercel v0'],
    category: 'UI Component & Page Generator',
    isCodingDestination: true,
    framingGuidance:
      'UI-first specification focused on layout structure, visual hierarchy, component composition, and interaction states.',
    structuralConventions: [
      'Detail page layout, grid/spacing hierarchy, typography, and color semantics.',
      'Specify interactive states (hover, focus, loading, empty, error) and mobile responsiveness.',
      'Exclude unrelated backend infrastructure unless strictly required for UI mocks.',
    ],
    formattingRules: [
      'Describe components, props/states, and visual polish concisely.',
    ],
  }),
];

const ADAPTER_BY_ID = new Map<AIDestination, DestinationAdapter>(
  ADAPTER_LIST.map((adapter) => [adapter.id, adapter])
);

const ALIAS_TO_ID = new Map<string, AIDestination>();
for (const adapter of ADAPTER_LIST) {
  ALIAS_TO_ID.set(adapter.id.toLowerCase(), adapter.id);
  for (const alias of adapter.aliases) {
    ALIAS_TO_ID.set(alias.toLowerCase(), adapter.id);
  }
}

export function resolveDestinationId(target: string): AIDestination | null {
  const normalized = target.trim().toLowerCase();
  return ALIAS_TO_ID.get(normalized) ?? null;
}

export function getDestinationAdapter(target: string): DestinationAdapter {
  const resolved = resolveDestinationId(target);
  if (!resolved) {
    throw new ValidationError(
      `Unsupported AI destination: "${target}". Please select a supported destination.`
    );
  }
  const adapter = ADAPTER_BY_ID.get(resolved);
  if (!adapter) {
    throw new ValidationError(`Destination adapter not found for "${target}".`);
  }
  return adapter;
}

export function listDestinationAdapters(): DestinationAdapter[] {
  return [...ADAPTER_LIST];
}
