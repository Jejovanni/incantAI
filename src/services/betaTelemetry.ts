import type { AIDestination, ExperienceMode, TranslationDepth } from '../types/incant';

const STORAGE_KEY = 'incant_beta_events_v1';
const MAX_EVENTS = 500;

export type BetaEventType =
  | 'translation_submitted'
  | 'clarification_started'
  | 'clarification_completed'
  | 'clarification_abandoned'
  | 'translation_completed'
  | 'translation_accepted'
  | 'manual_edit_saved'
  | 'refinement_applied';

export interface BetaEvent {
  type: BetaEventType;
  timestamp: string;
  flowId?: string;
  translationId?: string;
  mode?: ExperienceMode;
  depth?: TranslationDepth;
  destination?: AIDestination;
  action?: 'copy' | 'export' | 'adapt';
  timeToUsableMs?: number;
  editRatio?: number;
  isMajorEdit?: boolean;
  questionCount?: number;
  answeredCount?: number;
}

export interface BetaMetricsSummary {
  totalEvents: number;
  totalSubmitted: number;
  totalCompleted: number;
  acceptedCount: number;
  translationAcceptanceRate: number | null;
  manualEditCount: number;
  majorEditCount: number;
  majorEditRate: number | null;
  clarificationsStarted: number;
  clarificationsCompleted: number;
  clarificationsAbandoned: number;
  clarificationAbandonmentRate: number | null;
  medianTimeToUsableMs: number | null;
  refinementCount: number;
  activeDays: number;
  isRepeatUser: boolean;
}

function readEvents(): BetaEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeEvents(events: BetaEvent[]): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = events.slice(-MAX_EVENTS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function trackBetaEvent(
  event: Omit<BetaEvent, 'timestamp'>
): void {
  const events = readEvents();
  events.push({
    ...event,
    timestamp: new Date().toISOString(),
  });
  writeEvents(events);
}

export function clearBetaEvents(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
    : sorted[mid];
}

function ratio(numerator: number, denominator: number): number | null {
  if (denominator <= 0) return null;
  return Number(((numerator / denominator) * 100).toFixed(1));
}

export function computeBetaMetrics(): BetaMetricsSummary {
  const events = readEvents();

  const totalSubmitted = events.filter(
    (e) => e.type === 'translation_submitted'
  ).length;
  const totalCompleted = events.filter(
    (e) => e.type === 'translation_completed'
  ).length;

  const acceptedTranslations = new Set(
    events
      .filter((e) => e.type === 'translation_accepted' && e.translationId)
      .map((e) => e.translationId!)
  );
  const acceptedCount = acceptedTranslations.size;

  const majorEditedTranslations = new Set(
    events
      .filter(
        (e) =>
          e.type === 'manual_edit_saved' && e.isMajorEdit && e.translationId
      )
      .map((e) => e.translationId!)
  );
  const manualEditCount = events.filter(
    (e) => e.type === 'manual_edit_saved'
  ).length;
  const majorEditCount = majorEditedTranslations.size;

  const clarificationsStarted = events.filter(
    (e) => e.type === 'clarification_started'
  ).length;
  const clarificationsCompleted = events.filter(
    (e) => e.type === 'clarification_completed'
  ).length;
  const clarificationsAbandoned = events.filter(
    (e) => e.type === 'clarification_abandoned'
  ).length;

  const timeToUsableSamples = events
    .filter(
      (e) =>
        e.type === 'translation_accepted' &&
        typeof e.timeToUsableMs === 'number' &&
        e.timeToUsableMs >= 0
    )
    .map((e) => e.timeToUsableMs!);

  const refinementCount = events.filter(
    (e) => e.type === 'refinement_applied'
  ).length;

  const uniqueDays = new Set(
    events
      .filter((e) => e.type === 'translation_submitted' || e.type === 'translation_completed')
      .map((e) => e.timestamp.slice(0, 10))
  );

  return {
    totalEvents: events.length,
    totalSubmitted,
    totalCompleted,
    acceptedCount,
    translationAcceptanceRate: ratio(acceptedCount, totalCompleted),
    manualEditCount,
    majorEditCount,
    majorEditRate: ratio(majorEditCount, totalCompleted),
    clarificationsStarted,
    clarificationsCompleted,
    clarificationsAbandoned,
    clarificationAbandonmentRate: ratio(
      clarificationsAbandoned,
      clarificationsStarted
    ),
    medianTimeToUsableMs: median(timeToUsableSamples),
    refinementCount,
    activeDays: uniqueDays.size,
    isRepeatUser: uniqueDays.size >= 2 || totalCompleted >= 3,
  };
}

export function exportBetaMetricsSnapshot(): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    summary: computeBetaMetrics(),
    events: readEvents(),
  };
  return JSON.stringify(payload, null, 2);
}

export function calculateEditRatio(
  previousText: string,
  nextText: string
): number {
  const prev = previousText.trim();
  const next = nextText.trim();
  if (prev === next) return 0;
  const maxLen = Math.max(prev.length, next.length, 1);
  const lengthDelta = Math.abs(next.length - prev.length);
  const minLen = Math.min(prev.length, next.length);
  let mismatch = lengthDelta;
  for (let i = 0; i < minLen; i++) {
    if (prev[i] !== next[i]) mismatch++;
  }
  return Number((mismatch / maxLen).toFixed(3));
}
