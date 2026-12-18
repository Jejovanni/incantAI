export const DEFAULT_PORT = 3000;
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const GEMINI_MODEL = DEFAULT_GEMINI_MODEL;
export const DEFAULT_GEMINI_TIMEOUT_MS = 45_000;
export const GEMINI_USER_AGENT = 'aistudio-build';
export const PLACEHOLDER_API_KEY = 'MY_GEMINI_API_KEY';
export const JSON_BODY_LIMIT = '1mb';

export const GEMINI_MAX_ATTEMPTS = 2;
export const GEMINI_RETRY_BASE_DELAY_MS = 900;

export const EXPERIENCE_MODES = ['quick', 'deep'] as const;

export const TRANSLATION_DEPTHS = ['standard', 'detailed', 'expert'] as const;

export const AI_DESTINATIONS = [
  'General AI',
  'ChatGPT',
  'Claude',
  'Gemini / Google AI Studio',
  'Cursor',
  'Lovable',
  'Bolt',
  'Replit',
  'v0',
] as const;

export const INTENT_PRESERVATION_STATUSES = [
  'preserved',
  'preserved_with_clarifications',
  'adjusted',
] as const;

export const INTENT_DOMAINS = [
  'software_development',
  'product_management',
  'business_strategy',
  'marketing',
  'branding_and_design',
  'finance',
  'research',
  'education',
  'data_analytics',
  'engineering',
  'operations',
  'legal',
  'healthcare',
  'cybersecurity',
  'creative_work',
  'general',
] as const;

export const TASK_TYPES = [
  'build',
  'analyze',
  'plan',
  'design',
  'write',
  'research',
  'debug',
  'optimize',
  'decide',
  'explain',
  'other',
] as const;

export const COMPLEXITY_LEVELS = [
  'simple',
  'moderate',
  'complex',
  'expert',
] as const;

export const AMBIGUITY_LEVELS = ['low', 'medium', 'high'] as const;

export const RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;

export const CONFIDENCE_LEVELS = ['low', 'medium', 'high'] as const;

export const READINESS_STATES = [
  'ready',
  'ready_with_assumptions',
  'needs_clarification',
  'blocked',
] as const;

export const PROJECT_FIELD_LABELS: Record<string, string> = {
  name: 'Project Name',
  description: 'Description',
  industry: 'Industry',
  targetAudience: 'Target Audience',
  productDetails: 'Product Details',
  technologyStack: 'Technology Stack',
  businessModel: 'Business Model',
  existingArchitecture: 'Existing Architecture',
  importantDecisions: 'Important Decisions',
  constraints: 'Project Constraints',
};
