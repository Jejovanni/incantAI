import type {
  AIDestination,
  AssumptionItem,
  ClarificationPlan,
  ExperienceMode,
  InstructionSection,
  IntentPreservation,
  Project,
  QualityAssessment,
  RecommendationItem,
  TermDefinition,
  TranslationDepth,
  TranslationVersion,
} from '../types/incant';

export interface TranslateRequestPayload {
  requestText: string;
  additionalContext?: string;
  mode: ExperienceMode;
  depth: TranslationDepth;
  destination: AIDestination;
  project?: Project;
  projectFields?: string[];
  clarifications?: { question: string; answer: string }[];
  reviewedObjective?: string;
}

export interface TranslateResponsePayload {
  title: string;
  primaryDiscipline: string;
  secondaryDisciplines: string[];
  interpretedObjective: string;
  sections: InstructionSection[];
  intentPreservation: IntentPreservation;
  terminology: TermDefinition[];
  assumptions: Omit<AssumptionItem, 'status'>[];
  recommendations: RecommendationItem[];
  quality: QualityAssessment;
}

export interface RefineResponsePayload {
  changeSummary: string;
  affectedSectionIds: string[];
  interpretedObjective: string;
  sections: InstructionSection[];
  intentPreservation: IntentPreservation;
  terminology: TermDefinition[];
  assumptions: Omit<AssumptionItem, 'status'>[];
  recommendations: RecommendationItem[];
  quality: QualityAssessment;
}

export interface AdaptResponsePayload {
  changeSummary: string;
  adaptationNotes: string[];
  affectedSectionIds: string[];
  sections: InstructionSection[];
  intentPreservation: IntentPreservation;
  quality: QualityAssessment;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response fallback
  }

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : null) || `Request failed (${response.status}). Please try again.`;
    throw new Error(message);
  }

  return data as T;
}

export async function requestClarificationPlan(payload: {
  requestText: string;
  additionalContext?: string;
  project?: Project;
  projectFields?: string[];
}): Promise<ClarificationPlan> {
  return postJson<ClarificationPlan>('/api/incant/clarify', payload);
}

export async function requestTranslation(
  payload: TranslateRequestPayload
): Promise<TranslateResponsePayload> {
  return postJson<TranslateResponsePayload>('/api/incant/translate', payload);
}

export async function requestRefinement(payload: {
  originalRequest: string;
  currentVersion: TranslationVersion;
  refinementRequest: string;
  primaryDiscipline: string;
  project?: Project;
  projectFields?: string[];
}): Promise<RefineResponsePayload> {
  return postJson<RefineResponsePayload>('/api/incant/refine', payload);
}

export async function requestDestinationAdaptation(payload: {
  originalRequest: string;
  currentVersion: TranslationVersion;
  targetDestination: AIDestination;
}): Promise<AdaptResponsePayload> {
  return postJson<AdaptResponsePayload>('/api/incant/adapt', payload);
}

export async function submitFeedback(payload: {
  rating: 'better' | 'same' | 'worse';
  note?: string;
  destination?: AIDestination;
  mode?: ExperienceMode;
  depth?: TranslationDepth;
}): Promise<{ ok: boolean }> {
  return postJson<{ ok: boolean }>('/api/incant/feedback', payload);
}

export async function submitContactMessage(payload: {
  email: string;
  message: string;
}): Promise<{ ok: boolean; delivered: 'email' | 'log' }> {
  return postJson<{ ok: boolean; delivered: 'email' | 'log' }>(
    '/api/incant/contact',
    payload
  );
}

export function serializeInstructionToMarkdown(
  title: string,
  version: TranslationVersion
): string {
  const header = `# ${title}\n\n`;
  const body = version.sections
    .map((section) => `## ${section.title}\n\n${section.content.trim()}`)
    .join('\n\n');
  return `${header}${body}`.trim();
}
