import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  GitCompare,
  History,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  serializeInstructionToMarkdown,
  submitFeedback,
} from '../../services/incantApi';
import type {
  AIDestination,
  AssumptionItem,
  InstructionSection,
  TranslationRecord,
  TranslationVersion,
} from '../../types/incant';
import { DestinationAdaptModal } from './DestinationAdaptModal';
import { InstructionEditor } from './InstructionEditor';
import { VersionCompareModal } from './VersionCompareModal';

interface TranslationResultViewProps {
  record: TranslationRecord;
  isBusy: boolean;
  busyLabel: string | null;
  errorMessage: string | null;
  onDismissError: () => void;
  onBackToHome: () => void;
  onSaveManualEdits: (sections: InstructionSection[]) => void;
  onRefine: (refinementPrompt: string) => Promise<void>;
  onAdaptDestination: (target: AIDestination) => Promise<void>;
  onRegenerate: () => Promise<void>;
  onSelectVersion: (versionNumber: number) => void;
  onRestoreVersion: (version: TranslationVersion) => void;
  onUpdateAssumption: (
    assumptionId: string,
    patch: Partial<AssumptionItem>
  ) => void;
  onInstructionAccepted?: (action: 'copy' | 'export') => void;
}

const REFINEMENT_SUGGESTIONS = [
  'Simplify the language for a non-technical reader',
  'Make the technical requirements more detailed',
  'Add measurable acceptance criteria',
  'Shorten to a tighter executive brief',
];

function formatShortDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function TranslationResultView({
  record,
  isBusy,
  busyLabel,
  errorMessage,
  onDismissError,
  onBackToHome,
  onSaveManualEdits,
  onRefine,
  onAdaptDestination,
  onRegenerate,
  onSelectVersion,
  onRestoreVersion,
  onUpdateAssumption,
  onInstructionAccepted,
}: TranslationResultViewProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [refinementText, setRefinementText] = useState('');
  const [activeTab, setActiveTab] = useState<'review' | 'glossary' | 'versions'>('review');
  const [showAdaptModal, setShowAdaptModal] = useState(false);
  const [compareVersionNumber, setCompareVersionNumber] = useState<number | null>(null);
  const [editingAssumptionId, setEditingAssumptionId] = useState<string | null>(null);
  const [assumptionDraft, setAssumptionDraft] = useState('');
  const [feedbackRating, setFeedbackRating] = useState<'better' | 'same' | 'worse' | null>(null);
  const [feedbackSending, setFeedbackSending] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showMoreMenu) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(event.target as Node)
      ) {
        setShowMoreMenu(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowMoreMenu(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showMoreMenu]);

  const activeVersion = useMemo(
    () =>
      record.versions.find((v) => v.versionNumber === record.currentVersionNumber) ||
      record.versions[record.versions.length - 1],
    [record]
  );

  const previousVersion = useMemo(() => {
    const idx = record.versions.findIndex(
      (v) => v.versionNumber === activeVersion.versionNumber
    );
    return idx > 0 ? record.versions[idx - 1] : null;
  }, [record.versions, activeVersion.versionNumber]);

  const compareBaseVersion = useMemo(() => {
    if (compareVersionNumber === null) return null;
    return (
      record.versions.find((v) => v.versionNumber === compareVersionNumber) || null
    );
  }, [record.versions, compareVersionNumber]);

  const handleCopyFull = async () => {
    const text = serializeInstructionToMarkdown(record.title, activeVersion);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFull(true);
      onInstructionAccepted?.('copy');
      window.setTimeout(() => setCopiedFull(false), 2000);
    } catch {
      // Fallback textarea copy
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedFull(true);
      onInstructionAccepted?.('copy');
      window.setTimeout(() => setCopiedFull(false), 2000);
    }
  };

  const handleCopySection = async (section: InstructionSection) => {
    const text = `## ${section.title}\n\n${section.content}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportMarkdown = () => {
    const text = serializeInstructionToMarkdown(record.title, activeVersion);
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = record.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${slug || 'incant-instruction'}-v${activeVersion.versionNumber}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onInstructionAccepted?.('export');
  };

  const handleRefinementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refinementText.trim() || isBusy) return;
    const text = refinementText.trim();
    setRefinementText('');
    await onRefine(text);
  };

  const handleApplyReviewedAssumptions = async () => {
    const reviewed = activeVersion.assumptions.filter((a) => a.status !== 'unreviewed');
    if (reviewed.length === 0 || isBusy) return;
    const lines = reviewed.map((a) => {
      if (a.status === 'confirmed') return `Confirm assumption as a requirement: "${a.statement}"`;
      if (a.status === 'rejected') return `Remove this assumption and do not assume it: "${a.statement}"`;
      return `Update assumption from "${a.statement}" to: "${a.editedStatement || a.statement}"`;
    });
    await onRefine(`Update the instruction based on my reviewed assumptions:\n${lines.join('\n')}`);
  };

  const reviewedAssumptionsCount = activeVersion.assumptions.filter(
    (a) => a.status !== 'unreviewed'
  ).length;
  const unreviewedAssumptionsCount = activeVersion.assumptions.filter(
    (a) => a.status === 'unreviewed'
  ).length;
  const materialDifferencesCount =
    activeVersion.intentPreservation.materialDifferences.length;
  const pendingAttentionCount =
    unreviewedAssumptionsCount + materialDifferencesCount;

  const preservationLabel =
    activeVersion.intentPreservation.status === 'preserved'
      ? 'Original intent preserved'
      : activeVersion.intentPreservation.status === 'preserved_with_clarifications'
      ? 'Intent preserved with confirmed clarifications'
      : 'Intent refined with material adjustments';

  return (
    <div className="max-w-[1220px] mx-auto px-5 sm:px-8 pt-7 sm:pt-10 pb-20">
      {/* Top navigation & primary document actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={onBackToHome}
          className="flex items-center gap-1.5 text-[13px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Workspace</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdaptModal(true)}
            disabled={isBusy}
            className="h-9 px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[12.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Adapt destination</span>
          </button>

          <div ref={moreMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setShowMoreMenu((v) => !v)}
              aria-expanded={showMoreMenu}
              aria-label="More actions"
              className="h-9 w-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors flex items-center justify-center cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] shadow-md py-1 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    handleExportMarkdown();
                  }}
                  className="w-full px-3.5 py-2 text-left text-[12.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/60 flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Markdown</span>
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setShowMoreMenu(false);
                    onRegenerate();
                  }}
                  className="w-full px-3.5 py-2 text-left text-[12.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/60 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                  <span>Regenerate</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyFull}
            className="h-9 px-4 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13px] font-medium flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            {copiedFull ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied instruction</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy instruction</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results Header */}
      <header className="pt-7 pb-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[var(--text-muted)]">
          <span className="text-[var(--accent-sage-ink)] font-medium">
            {record.primaryDiscipline}
          </span>
          <span aria-hidden="true">·</span>
          <span>{activeVersion.destination}</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{activeVersion.depth} depth</span>
          {activeVersion.versionNumber > 1 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Version {activeVersion.versionNumber}
              </span>
            </>
          )}
          {record.projectName && (
            <>
              <span aria-hidden="true">·</span>
              <span>Project: {record.projectName}</span>
            </>
          )}
        </div>

        <h1 className="mt-2.5 font-editorial text-[34px] sm:text-[42px] leading-[1.1] tracking-[-0.015em] text-[var(--text-primary)]">
          {record.title}
        </h1>

        {/* Interpreted Objective */}
        <div className="mt-4 max-w-[78ch]">
          <div className="text-[11.5px] font-mono text-[var(--text-muted)] mb-1">
            What INCANT understood
          </div>
          <p className="text-[15.5px] leading-[1.6] text-[var(--text-secondary)]">
            {activeVersion.interpretedObjective}
          </p>

          {/* Compact at-a-glance status bar: interpreted, assumed, attention */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[var(--accent-sage-ink)] font-medium">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{preservationLabel}</span>
            </span>

            {activeVersion.assumptions.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('review')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                <span className="tabular-nums font-mono text-[11.5px]">
                  {activeVersion.assumptions.length}
                </span>
                <span>
                  assumption{activeVersion.assumptions.length === 1 ? '' : 's'}
                  {unreviewedAssumptionsCount > 0
                    ? ` · ${unreviewedAssumptionsCount} to review`
                    : ' reviewed'}
                </span>
              </button>
            )}

            {materialDifferencesCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('review')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#C5A66A]/12 border border-[#C5A66A]/40 text-[var(--accent-gold-ink)] hover:border-[#C5A66A]/70 transition-colors cursor-pointer"
              >
                <span className="tabular-nums font-mono text-[11.5px]">
                  {materialDifferencesCount}
                </span>
                <span>
                  shift{materialDifferencesCount === 1 ? '' : 's'} to note
                </span>
              </button>
            )}

            {activeVersion.terminology.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('glossary')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                <span className="tabular-nums font-mono text-[11.5px]">
                  {activeVersion.terminology.length}
                </span>
                <span>
                  domain term{activeVersion.terminology.length === 1 ? '' : 's'} explained
                </span>
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px]">
            <button
              type="button"
              onClick={() => setShowOriginal((v) => !v)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>{showOriginal ? 'Hide original request' : 'Compare with original request'}</span>
              {showOriginal ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
            {previousVersion && (
              <button
                type="button"
                onClick={() => setCompareVersionNumber(previousVersion.versionNumber)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span>Compare with Version {previousVersion.versionNumber}</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Original Request */}
        {showOriginal && (
          <div className="mt-4 p-4 sm:p-5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] max-w-[780px] text-[13.5px] space-y-3">
            <div>
              <div className="text-[11.5px] font-mono text-[var(--text-muted)] mb-1">
                Original request
              </div>
              <p className="text-[var(--text-primary)] leading-relaxed">
                “{record.originalRequest}”
              </p>
            </div>
            {record.additionalContext && (
              <div className="pt-2.5 border-t border-[var(--border-hairline)]">
                <div className="text-[11.5px] font-mono text-[var(--text-muted)] mb-1">
                  Additional context supplied
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {record.additionalContext}
                </p>
              </div>
            )}
            {record.confirmedClarifications && record.confirmedClarifications.length > 0 && (
              <div className="pt-2.5 border-t border-[var(--border-hairline)]">
                <div className="text-[11.5px] font-mono text-[var(--text-muted)] mb-1.5">
                  Confirmed during Deep mode
                </div>
                <ul className="space-y-1.5 text-[13px] text-[var(--text-secondary)]">
                  {record.confirmedClarifications.map((c, idx) => (
                    <li key={idx}>
                      <span className="text-[var(--text-muted)]">{c.question}</span> —{' '}
                      <span className="text-[var(--text-primary)]">{c.answer}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Adaptation notes banner if this version was adapted */}
        {activeVersion.adaptationNotes && activeVersion.adaptationNotes.length > 0 && (
          <div className="mt-4 p-4 rounded-lg bg-[#A9B49A]/10 border border-[#A9B49A]/40 max-w-[780px]">
            <div className="text-[12.5px] font-medium text-[var(--text-primary)] mb-1.5">
              Adapted for {activeVersion.destination} — objective preserved
            </div>
            <ul className="space-y-1 text-[13px] text-[var(--text-secondary)]">
              {activeVersion.adaptationNotes.map((note, idx) => (
                <li key={idx}>— {note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Busy or error banners */}
        {isBusy && busyLabel && (
          <div
            role="status"
            className="mt-4 px-4 py-3 rounded-lg bg-[var(--surface-primary)] border border-[#A9B49A]/60 text-[13.5px] text-[var(--text-primary)] flex items-center gap-2.5"
          >
            <RefreshCw className="w-4 h-4 animate-spin text-[var(--accent-sage-ink)] shrink-0" />
            <span>{busyLabel}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 px-4 py-3 rounded-lg border border-[#C5A66A]/60 bg-[#C5A66A]/10 flex items-start justify-between gap-3 text-[13.5px]"
          >
            <div>
              <span className="font-medium text-[var(--text-primary)]">Action could not complete. </span>
              <span className="text-[var(--text-secondary)]">{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={onDismissError}
              aria-label="Dismiss error"
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* Main two-column document + companion workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-8 items-start">
        {/* Left column: Generated instruction + Refinement composer */}
        <div className="space-y-6 min-w-0">
          <InstructionEditor
            sections={activeVersion.sections}
            affectedSectionIds={activeVersion.affectedSectionIds}
            isEditing={isEditing}
            onToggleEdit={() => setIsEditing((v) => !v)}
            onSaveEdits={(updated) => {
              onSaveManualEdits(updated);
              setIsEditing(false);
            }}
            onCopySection={handleCopySection}
          />

          {/* Refinement Experience */}
          <section
            aria-labelledby="refinement-heading"
            className="rounded-xl bg-[var(--surface-primary)] border border-[var(--border-hairline)] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h2
                id="refinement-heading"
                className="text-[14.5px] font-medium text-[var(--text-primary)]"
              >
                Refine this instruction
              </h2>
              <span className="text-[12px] text-[var(--text-muted)]">
                Unaffected requirements are preserved in a new version
              </span>
            </div>

            <form onSubmit={handleRefinementSubmit}>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={refinementText}
                  onChange={(e) => setRefinementText(e.target.value)}
                  disabled={isBusy}
                  placeholder="What would you like to change or improve?"
                  className="flex-1 h-11 px-4 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[14.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                />
                <button
                  type="submit"
                  disabled={!refinementText.trim() || isBusy}
                  className="h-11 px-4 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium flex items-center justify-center gap-1.5 hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Apply refinement</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5">
              {REFINEMENT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={isBusy}
                  onClick={() => setRefinementText(suggestion)}
                  className="text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer text-left"
                >
                  + {suggestion}
                </button>
              ))}
            </div>
          </section>

          {/* Quiet 1-click beta feedback */}
          <div className="px-4 py-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-primary)]/45 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
            <span className="text-[var(--text-secondary)]">
              {feedbackRating
                ? 'Thanks — your feedback helps improve INCANT.'
                : 'Better than writing this instruction yourself?'}
            </span>
            {!feedbackRating ? (
              <div className="flex items-center gap-2">
                {(
                  [
                    { rating: 'better', label: 'Yes' },
                    { rating: 'same', label: 'About the same' },
                    { rating: 'worse', label: 'Not quite' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.rating}
                    type="button"
                    disabled={feedbackSending}
                    onClick={async () => {
                      setFeedbackSending(true);
                      setFeedbackRating(item.rating);
                      try {
                        await submitFeedback({
                          rating: item.rating,
                          destination: activeVersion.destination,
                          mode: record.mode,
                          depth: activeVersion.depth,
                        });
                      } catch {
                        // Fail quietly so feedback never disrupts the workspace
                      } finally {
                        setFeedbackSending(false);
                      }
                    }}
                    className="px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="font-mono text-[11.5px] text-[var(--accent-sage-ink)] flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Recorded</span>
              </span>
            )}
          </div>
        </div>

        {/* Right column: Companion Review Rail */}
        <aside aria-label="Review, glossary, and version history" className="space-y-6 lg:sticky lg:top-6">
          {/* Segmented companion switcher */}
          <div
            role="tablist"
            aria-label="Companion sections"
            className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]"
          >
            {(
              [
                {
                  id: 'review',
                  label:
                    pendingAttentionCount > 0
                      ? `Review (${pendingAttentionCount})`
                      : 'Review',
                },
                {
                  id: 'glossary',
                  label:
                    activeVersion.terminology.length > 0
                      ? `Glossary (${activeVersion.terminology.length})`
                      : 'Glossary',
                },
                { id: 'versions', label: `Versions (${record.versions.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-2 rounded-md text-[12px] transition-colors cursor-pointer whitespace-nowrap truncate ${
                  activeTab === tab.id
                    ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] font-medium shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'review' && (
            <div className="space-y-7 divide-y divide-[var(--border-hairline)]">
              {/* 1. Assumptions — surfaced immediately so users see what needs attention */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[13.5px] font-medium text-[var(--text-primary)]">
                    What INCANT assumed
                  </h2>
                  <span className="text-[11.5px] font-mono text-[var(--text-muted)] tabular-nums">
                    {activeVersion.assumptions.length}
                  </span>
                </div>
                <p className="mt-1.5 text-[12.5px] text-[var(--text-muted)] leading-relaxed">
                  Unconfirmed details filled in to keep moving. Confirm, reject, or edit any item before copying.
                </p>

                {activeVersion.assumptions.length === 0 ? (
                  <p className="mt-3 text-[13px] text-[var(--text-muted)]">
                    No unconfirmed assumptions were needed for this instruction.
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {activeVersion.assumptions.map((item) => {
                      const isEditingThis = editingAssumptionId === item.id;
                      const displayStatement = item.editedStatement || item.statement;
                      return (
                        <div
                          key={item.id}
                          className="pb-4 border-b border-[var(--border-hairline)] last:border-b-0 last:pb-0"
                        >
                          {isEditingThis ? (
                            <div className="space-y-2">
                              <textarea
                                value={assumptionDraft}
                                onChange={(e) => setAssumptionDraft(e.target.value)}
                                rows={3}
                                className="w-full rounded-md bg-[var(--surface-elevated)] border border-[var(--border-strong)] p-2.5 text-[12.5px] text-[var(--text-primary)] focus:outline-none"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onUpdateAssumption(item.id, {
                                      status: 'edited',
                                      editedStatement: assumptionDraft.trim() || item.statement,
                                    });
                                    setEditingAssumptionId(null);
                                  }}
                                  className="px-2.5 py-1 rounded bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[11.5px] cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingAssumptionId(null)}
                                  className="px-2 py-1 text-[11.5px] text-[var(--text-muted)] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p
                                className={`text-[13px] leading-snug ${
                                  item.status === 'rejected'
                                    ? 'line-through text-[var(--text-muted)]'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {displayStatement}
                              </p>
                              <p className="mt-1 text-[12px] text-[var(--text-muted)] leading-relaxed">
                                {item.rationale}
                              </p>
                              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11.5px]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateAssumption(item.id, {
                                      status: item.status === 'confirmed' ? 'unreviewed' : 'confirmed',
                                    })
                                  }
                                  className={`cursor-pointer ${
                                    item.status === 'confirmed'
                                      ? 'text-[var(--accent-sage-ink)] font-medium'
                                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                  }`}
                                >
                                  {item.status === 'confirmed' ? 'Confirmed' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateAssumption(item.id, {
                                      status: item.status === 'rejected' ? 'unreviewed' : 'rejected',
                                    })
                                  }
                                  className={`cursor-pointer ${
                                    item.status === 'rejected'
                                      ? 'text-[var(--accent-gold-ink)] font-medium'
                                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                  }`}
                                >
                                  {item.status === 'rejected' ? 'Rejected' : 'Reject'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingAssumptionId(item.id);
                                    setAssumptionDraft(displayStatement);
                                  }}
                                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                                >
                                  {item.status === 'edited' ? 'Edited — change' : 'Edit'}
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {reviewedAssumptionsCount > 0 && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleApplyReviewedAssumptions}
                    className="mt-4 w-full h-9 rounded-lg border border-[#A9B49A] bg-[#A9B49A]/15 text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[#A9B49A]/25 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Apply {reviewedAssumptionsCount} reviewed assumption
                    {reviewedAssumptionsCount === 1 ? '' : 's'} to instruction
                  </button>
                )}
              </div>

              {/* 2. Material shifts only when present (avoid duplicating instruction requirements) */}
              {activeVersion.intentPreservation.materialDifferences.length > 0 && (
                <div className="pt-6">
                  <div className="p-3 rounded-lg bg-[#C5A66A]/10 border border-[#C5A66A]/35">
                    <div className="text-[11.5px] font-mono text-[var(--accent-gold-ink)] mb-1.5">
                      Needs your attention
                    </div>
                    <ul className="space-y-1 text-[12.5px] text-[var(--text-secondary)]">
                      {activeVersion.intentPreservation.materialDifferences.map((diff, idx) => (
                        <li key={idx}>— {diff}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* 3. Optional suggestions (kept separate from requirements) */}
              {activeVersion.recommendations.length > 0 && (
                <div className="pt-6">
                  <h2 className="text-[13.5px] font-medium text-[var(--text-primary)]">
                    Optional improvements
                  </h2>
                  <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                    Suggestions you can add without restarting.
                  </p>
                  <div className="mt-3.5 space-y-4">
                    {activeVersion.recommendations.map((rec) => (
                      <div key={rec.id} className="text-[13px]">
                        <p className="font-medium text-[var(--text-primary)] leading-snug">
                          {rec.suggestion}
                        </p>
                        <p className="mt-1 text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                          {rec.whyItMatters}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px]">
                          <span
                            className={
                              rec.included
                                ? 'text-[var(--accent-sage-ink)] font-mono'
                                : 'text-[var(--text-muted)] font-mono'
                            }
                          >
                            {rec.included ? 'Included' : 'Optional'}
                          </span>
                          {!rec.included && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                onRefine(`Incorporate this improvement: ${rec.suggestion}`)
                              }
                              className="text-[var(--text-primary)] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              Add to instruction
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'glossary' && (
            <div>
              <h2 className="text-[13.5px] font-medium text-[var(--text-primary)]">
                Terms worth knowing
              </h2>
              <p className="mt-1.5 text-[12.5px] text-[var(--text-muted)] leading-relaxed">
                Plain-language explanations for specialized terms used in the instruction.
              </p>

              {activeVersion.terminology.length === 0 ? (
                <p className="mt-4 text-[13px] text-[var(--text-muted)]">
                  No specialized terminology was needed for this instruction.
                </p>
              ) : (
                <dl className="mt-4 space-y-4">
                  {activeVersion.terminology.map((term) => (
                    <div key={term.id}>
                      <dt className="text-[13.5px] font-medium text-[var(--text-primary)]">
                        {term.term}
                      </dt>
                      <dd className="mt-1 text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                        {term.definition}
                      </dd>
                      <dd className="mt-1 text-[12px] text-[var(--text-muted)] leading-relaxed">
                        Why it matters: {term.whyItMatters}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}

          {activeTab === 'versions' && (
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-[13.5px] font-medium text-[var(--text-primary)] flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Version history</span>
                </h2>
                <span className="text-[11.5px] text-[var(--text-muted)]">
                  Previous versions are never overwritten
                </span>
              </div>

              <div className="space-y-2">
                {[...record.versions].reverse().map((ver) => {
                  const isCurrent = ver.versionNumber === activeVersion.versionNumber;
                  return (
                    <div
                      key={ver.versionNumber}
                      className={`p-3.5 rounded-lg border transition-colors ${
                        isCurrent
                          ? 'border-[#A9B49A] bg-[#A9B49A]/12'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-primary)]/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectVersion(ver.versionNumber)}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[13px] font-medium text-[var(--text-primary)] tabular-nums">
                            Version {ver.versionNumber}
                          </span>
                          <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                            {formatShortDate(ver.createdAt)}
                          </span>
                        </div>
                        <div className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
                          {ver.changeSummary}
                        </div>
                        <div className="mt-1 text-[11.5px] text-[var(--text-muted)]">
                          {ver.destination} · {ver.depth}
                        </div>
                      </button>

                      {!isCurrent && (
                        <div className="mt-2.5 pt-2.5 border-t border-[var(--border-hairline)] flex items-center gap-4 text-[12px]">
                          <button
                            type="button"
                            onClick={() => setCompareVersionNumber(ver.versionNumber)}
                            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer"
                          >
                            <GitCompare className="w-3 h-3" />
                            <span>Compare</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRestoreVersion(ver)}
                            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Destination adaptation modal */}
      {showAdaptModal && (
        <DestinationAdaptModal
          currentDestination={activeVersion.destination}
          isAdapting={isBusy}
          onClose={() => setShowAdaptModal(false)}
          onConfirmAdapt={async (target) => {
            await onAdaptDestination(target);
            setShowAdaptModal(false);
          }}
        />
      )}

      {/* Version comparison modal */}
      {compareBaseVersion && (
        <VersionCompareModal
          baseVersion={compareBaseVersion}
          compareVersion={activeVersion}
          onClose={() => setCompareVersionNumber(null)}
          onRestoreVersion={onRestoreVersion}
        />
      )}
    </div>
  );
}
