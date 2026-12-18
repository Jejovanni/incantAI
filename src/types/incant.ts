export type ExperienceMode = 'quick' | 'deep';

export type TranslationDepth = 'standard' | 'detailed' | 'expert';

export type AIDestination =
  | 'General AI'
  | 'ChatGPT'
  | 'Claude'
  | 'Gemini / Google AI Studio'
  | 'Cursor'
  | 'Lovable'
  | 'Bolt'
  | 'Replit'
  | 'v0';

export const AI_DESTINATIONS: {
  id: AIDestination;
  category: string;
  guidance: string;
}[] = [
  {
    id: 'General AI',
    category: 'Universal',
    guidance: 'Balanced structure suitable for any conversational AI assistant.',
  },
  {
    id: 'ChatGPT',
    category: 'Assistant',
    guidance: 'Clear role framing, step-by-step reasoning, and explicit output formatting.',
  },
  {
    id: 'Claude',
    category: 'Assistant',
    guidance: 'Structured logical blocks, explicit constraints, and nuanced editorial clarity.',
  },
  {
    id: 'Gemini / Google AI Studio',
    category: 'Assistant',
    guidance: 'Direct objective-first framing, structured specifications, and crisp criteria.',
  },
  {
    id: 'Cursor',
    category: 'Engineering',
    guidance: 'Codebase-oriented specification with architecture, file boundaries, and acceptance checks.',
  },
  {
    id: 'Lovable',
    category: 'App Builder',
    guidance: 'User flows, UI hierarchy, data models, and interactive state behaviour.',
  },
  {
    id: 'Bolt',
    category: 'App Builder',
    guidance: 'End-to-end full-stack scope, component breakdown, and explicit runtime constraints.',
  },
  {
    id: 'Replit',
    category: 'Engineering',
    guidance: 'Runnable environment requirements, server/client separation, and verification steps.',
  },
  {
    id: 'v0',
    category: 'UI Generation',
    guidance: 'Component layout, visual hierarchy, responsive behaviour, and interaction states.',
  },
];

export type ThemePreference = 'light' | 'dark' | 'system';

export type NavRoute =
  | 'home'
  | 'clarify'
  | 'processing'
  | 'result'
  | 'history'
  | 'projects'
  | 'settings';

export interface Project {
  id: string;
  name: string;
  description: string;
  industry: string;
  targetAudience: string;
  productDetails: string;
  technologyStack: string;
  businessModel: string;
  existingArchitecture: string;
  importantDecisions: string;
  constraints: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  rationale: string;
  options: string[];
  optional: boolean;
  selectedOption?: string;
  customAnswer?: string;
  skipped?: boolean;
}

export interface ClarificationPlan {
  interpretedObjective: string;
  primaryDiscipline: string;
  secondaryDisciplines: string[];
  recommendedDepth: TranslationDepth;
  depthRationale: string;
  extractedRequirements: string[];
  missingContextSummary: string;
  questions: ClarificationQuestion[];
}

export interface InstructionSection {
  id: string;
  title: string;
  content: string;
}

export interface IntentPreservation {
  status: 'preserved' | 'preserved_with_clarifications' | 'adjusted';
  summary: string;
  originalObjective: string;
  interpretedObjective: string;
  preservedRequirements: string[];
  materialDifferences: string[];
}

export interface TermDefinition {
  id: string;
  term: string;
  definition: string;
  whyItMatters: string;
}

export interface AssumptionItem {
  id: string;
  statement: string;
  rationale: string;
  status: 'unreviewed' | 'confirmed' | 'rejected' | 'edited';
  editedStatement?: string;
}

export interface RecommendationItem {
  id: string;
  suggestion: string;
  whyItMatters: string;
  included: boolean;
}

export interface QualityCriterion {
  level: string;
  note: string;
}

export interface QualityAssessment {
  intentFidelity: QualityCriterion;
  completeness: QualityCriterion;
  clarity: QualityCriterion;
  actionability: QualityCriterion;
  domainRelevance: QualityCriterion;
}

export interface TranslationVersion {
  versionNumber: number;
  createdAt: string;
  changeSummary: string;
  destination: AIDestination;
  depth: TranslationDepth;
  interpretedObjective: string;
  sections: InstructionSection[];
  intentPreservation: IntentPreservation;
  terminology: TermDefinition[];
  assumptions: AssumptionItem[];
  recommendations: RecommendationItem[];
  quality: QualityAssessment;
  affectedSectionIds?: string[];
  adaptationNotes?: string[];
}

export interface TranslationRecord {
  id: string;
  title: string;
  status: 'Ready' | 'Refined' | 'Adapted';
  originalRequest: string;
  additionalContext?: string;
  mode: ExperienceMode;
  primaryDiscipline: string;
  secondaryDisciplines: string[];
  projectId?: string;
  projectName?: string;
  projectFieldsUsed?: string[];
  confirmedClarifications?: { question: string; answer: string }[];
  createdAt: string;
  updatedAt: string;
  currentVersionNumber: number;
  versions: TranslationVersion[];
}

export interface UserSettings {
  name: string;
  email: string;
  role: string;
  defaultMode: ExperienceMode;
  defaultDepth: TranslationDepth;
  preferredDestination: AIDestination;
  language: string;
  theme: ThemePreference;
  saveHistory: boolean;
  allowProjectContext: boolean;
}

export interface SuggestedTask {
  id: string;
  label: string;
  discipline: string;
  samplePrompt: string;
  recommendedMode: ExperienceMode;
  recommendedDepth: TranslationDepth;
}
