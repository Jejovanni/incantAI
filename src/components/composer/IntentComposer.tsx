import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  FolderKanban,
  Info,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { SUGGESTED_TASKS } from '../../data/seedData';
import {
  AI_DESTINATIONS,
  type AIDestination,
  type ExperienceMode,
  type Project,
  type TranslationDepth,
} from '../../types/incant';

export interface ComposerSubmission {
  requestText: string;
  additionalContext: string;
  mode: ExperienceMode;
  depth: TranslationDepth;
  destination: AIDestination;
  projectId?: string;
  projectFields: string[];
}

interface IntentComposerProps {
  initialMode: ExperienceMode;
  initialDepth: TranslationDepth;
  initialDestination: AIDestination;
  initialProjectId?: string;
  projects: Project[];
  allowProjectContext: boolean;
  draftText: string;
  onDraftTextChange: (value: string) => void;
  errorMessage: string | null;
  onDismissError: () => void;
  onSubmit: (submission: ComposerSubmission) => void;
}

const DEPTH_OPTIONS: {
  id: TranslationDepth;
  label: string;
  summary: string;
}[] = [
  {
    id: 'standard',
    label: 'Standard',
    summary: 'A clear, useful instruction with the essential objective, context, and requirements.',
  },
  {
    id: 'detailed',
    label: 'Detailed',
    summary: 'A comprehensive instruction with methodology, constraints, deliverables, and quality criteria.',
  },
  {
    id: 'expert',
    label: 'Expert',
    summary: 'A thorough specification covering dependencies, edge cases, assumptions, risks, and acceptance criteria.',
  },
];

const MODE_HELPER_COPY: Record<ExperienceMode, string> = {
  quick:
    'Get a polished instruction directly without extra steps — best for straightforward tasks.',
  deep:
    'Explore your intent with targeted questions first — best for complex or multi-disciplinary work.',
};

const PROJECT_FIELD_LABELS: { key: keyof Project; label: string }[] = [
  { key: 'description', label: 'Description' },
  { key: 'industry', label: 'Industry' },
  { key: 'targetAudience', label: 'Target audience' },
  { key: 'productDetails', label: 'Product details' },
  { key: 'technologyStack', label: 'Technology stack' },
  { key: 'businessModel', label: 'Business model' },
  { key: 'existingArchitecture', label: 'Architecture' },
  { key: 'importantDecisions', label: 'Key decisions' },
  { key: 'constraints', label: 'Constraints' },
];

function inferRecommendedDepth(text: string): TranslationDepth {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const lower = text.toLowerCase();
  if (
    words > 45 ||
    /architecture|migration|compliance|proposal|platform|research|payment|security|multi-/.test(lower)
  ) {
    return 'expert';
  }
  if (
    words > 18 ||
    /app|strategy|campaign|dataset|analyse|analyze|brand|brief|workflow|product/.test(lower)
  ) {
    return 'detailed';
  }
  return 'standard';
}

export function IntentComposer({
  initialMode,
  initialDepth,
  initialDestination,
  initialProjectId = '',
  projects,
  allowProjectContext,
  draftText,
  onDraftTextChange,
  errorMessage,
  onDismissError,
  onSubmit,
}: IntentComposerProps) {
  const [mode, setMode] = useState<ExperienceMode>(initialMode);
  const [depth, setDepth] = useState<TranslationDepth>(initialDepth);
  const [destination, setDestination] = useState<AIDestination>(initialDestination);
  const [additionalContext, setAdditionalContext] = useState<string>('');
  const [showContextBox, setShowContextBox] = useState<boolean>(false);
  const [showDepthMenu, setShowDepthMenu] = useState<boolean>(false);
  const [showDestinationMenu, setShowDestinationMenu] = useState<boolean>(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(initialProjectId);
  const [selectedProjectFields, setSelectedProjectFields] = useState<string[]>([
    'description',
    'targetAudience',
    'technologyStack',
    'importantDecisions',
    'constraints',
  ]);
  const [showProjectPicker, setShowProjectPicker] = useState<boolean>(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setDepth(initialDepth);
  }, [initialDepth]);

  useEffect(() => {
    setDestination(initialDestination);
  }, [initialDestination]);

  useEffect(() => {
    setSelectedProjectId(initialProjectId);
    if (initialProjectId) {
      const proj = projects.find((p) => p.id === initialProjectId);
      if (proj) {
        const available = PROJECT_FIELD_LABELS.filter((f) => Boolean(proj[f.key]?.trim())).map(
          (f) => f.key as string
        );
        setSelectedProjectFields(available.slice(0, 5));
      }
    }
  }, [initialProjectId, projects]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(112, Math.min(el.scrollHeight, 360))}px`;
  }, [draftText]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId),
    [projects, selectedProjectId]
  );

  const recommendedDepth = useMemo(() => {
    if (draftText.trim().length < 20) return null;
    return inferRecommendedDepth(draftText);
  }, [draftText]);

  const activeDestinationMeta = AI_DESTINATIONS.find((d) => d.id === destination);
  const activeDepthMeta = DEPTH_OPTIONS.find((d) => d.id === depth);
  const hasInput = draftText.trim().length > 0;

  const handleToggleProjectField = (fieldKey: string) => {
    setSelectedProjectFields((prev) =>
      prev.includes(fieldKey)
        ? prev.filter((k) => k !== fieldKey)
        : [...prev, fieldKey]
    );
  };

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    if (projectId) {
      const proj = projects.find((p) => p.id === projectId);
      if (proj) {
        const available = PROJECT_FIELD_LABELS.filter((f) => Boolean(proj[f.key]?.trim())).map(
          (f) => f.key as string
        );
        setSelectedProjectFields(available.slice(0, 5));
      }
    }
  };

  const handleFormSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draftText.trim()) return;
    onSubmit({
      requestText: draftText.trim(),
      additionalContext: additionalContext.trim(),
      mode,
      depth,
      destination,
      projectId: selectedProject?.id,
      projectFields: selectedProject ? selectedProjectFields : [],
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleFormSubmit();
    }
  };

  const handleModeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setMode((prev) => (prev === 'quick' ? 'deep' : 'quick'));
    }
  };

  return (
    <div className="max-w-[780px] mx-auto px-5 sm:px-8 pt-6 sm:pt-11 pb-16">
      {/* Calm editorial header */}
      <header className="mb-5 sm:mb-7">
        <h1 className="font-editorial max-w-[18ch] text-3xl sm:text-4xl leading-[1.14] tracking-[0.01em] text-[var(--text-primary)]">
          What are we trying to make happen?
        </h1>
        <p className="mt-2 text-[15px] text-[var(--text-secondary)] max-w-[52ch] leading-relaxed">
          Start with an idea. INCANT will help you find the right words.
        </p>
      </header>

      {/* Error feedback if a live API error occurred */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-4 px-4 py-3 rounded-lg border border-[#C5A66A]/60 bg-[#C5A66A]/10 flex items-start justify-between gap-3 text-[13.5px] text-[var(--text-primary)]"
        >
          <div>
            <span className="font-medium">Unable to complete translation. </span>
            <span className="text-[var(--text-secondary)]">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss message"
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Main Composer Surface — single outer border */}
      <form
        onSubmit={handleFormSubmit}
        className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] focus-within:border-[var(--border-strong)] transition-colors"
      >
        <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-2.5">
          <label htmlFor="incant-intent-input" className="sr-only">
            Describe what you want to accomplish
          </label>
          <textarea
            id="incant-intent-input"
            ref={textareaRef}
            value={draftText}
            onChange={(e) => onDraftTextChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell INCANT what you're trying to accomplish. It doesn't have to be technical or perfectly explained."
            rows={4}
            className="w-full min-h-[112px] resize-none bg-transparent text-[15.5px] sm:text-[16px] leading-[1.6] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/85 focus:outline-none"
          />

          {/* Attached Project Context summary */}
          {selectedProject && (
            <div className="mt-2.5 pt-2.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <span
                  aria-hidden="true"
                  className="w-[5px] h-[5px] rounded-full bg-[#C5A66A] shrink-0"
                />
                <span>
                  Using context from{' '}
                  <span className="font-medium text-[var(--text-primary)]">
                    {selectedProject.name}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    {' '}
                    · {selectedProjectFields.length} field
                    {selectedProjectFields.length === 1 ? '' : 's'}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowProjectPicker((v) => !v)}
                  className="text-[var(--accent-sage-ink)] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {showProjectPicker ? 'Hide fields' : 'Review fields'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProjectId('');
                    setShowProjectPicker(false);
                  }}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {/* Expandable additional context */}
          {showContextBox && (
            <div className="mt-2.5 pt-2.5 border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="incant-additional-context"
                  className="text-[12.5px] font-medium text-[var(--text-secondary)]"
                >
                  Additional context (optional)
                </label>
                <button
                  type="button"
                  onClick={() => setShowContextBox(false)}
                  className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Hide
                </button>
              </div>
              <textarea
                id="incant-additional-context"
                value={additionalContext}
                onChange={(e) => setAdditionalContext(e.target.value)}
                rows={3}
                placeholder="Paste background notes, audience details, constraints, or rough ideas you want INCANT to keep in mind."
                className="w-full resize-none rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
              />
            </div>
          )}

          {/* Project selector panel */}
          {showProjectPicker && allowProjectContext && (
            <div className="mt-2.5 pt-2.5 border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                  Attach project context
                </span>
                <button
                  type="button"
                  onClick={() => setShowProjectPicker(false)}
                  className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Done
                </button>
              </div>
              {projects.length === 0 ? (
                <p className="text-[13px] text-[var(--text-muted)]">
                  No projects saved yet. Create one in Projects to reuse background context.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectProject('')}
                      className={`px-3 py-1.5 rounded-md text-[12.5px] border transition-colors cursor-pointer whitespace-nowrap ${
                        !selectedProjectId
                          ? 'border-[#A9B49A] bg-[#A9B49A]/15 text-[var(--text-primary)] font-medium'
                          : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      No project
                    </button>
                    {projects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => handleSelectProject(proj.id)}
                        className={`px-3 py-1.5 rounded-md text-[12.5px] border transition-colors cursor-pointer whitespace-nowrap ${
                          selectedProjectId === proj.id
                            ? 'border-[#A9B49A] bg-[#A9B49A]/15 text-[var(--text-primary)] font-medium'
                            : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {proj.name}
                      </button>
                    ))}
                  </div>

                  {selectedProject && (
                    <div className="p-3 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]">
                      <p className="text-[12px] text-[var(--text-muted)] mb-2">
                        Choose which details from {selectedProject.name} INCANT may include:
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {PROJECT_FIELD_LABELS.filter((f) =>
                          Boolean(selectedProject[f.key]?.trim())
                        ).map((field) => {
                          const checked = selectedProjectFields.includes(field.key as string);
                          return (
                            <label
                              key={field.key}
                              className="flex items-center gap-1.5 text-[12.5px] text-[var(--text-secondary)] cursor-pointer select-none"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleToggleProjectField(field.key as string)}
                                className="accent-[#4E5C42] rounded cursor-pointer"
                              />
                              <span>{field.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Composer footer: borderless ghost controls + right-aligned / mobile full-width CTA */}
        <div className="px-3.5 sm:px-4 py-2.5 border-t border-[var(--border-hairline)] flex flex-col min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between gap-2.5 bg-[var(--surface-primary)]/40 rounded-b-xl">
          <div className="flex flex-wrap items-center gap-x-0.5 gap-y-1 min-w-0">
            {/* 1. Add context */}
            <button
              type="button"
              onClick={() => setShowContextBox((v) => !v)}
              aria-expanded={showContextBox}
              className={`min-h-9 px-2.5 rounded-md text-[12.5px] transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                showContextBox || additionalContext.trim()
                  ? 'bg-[#A9B49A]/18 text-[var(--text-primary)] font-medium'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/75'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0 opacity-80" strokeWidth={1.5} />
              <span>{additionalContext.trim() ? 'Context added' : 'Add context'}</span>
            </button>

            {/* 2. Project */}
            {allowProjectContext && (
              <>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-3.5 w-px bg-[var(--border-hairline)] mx-0.5 shrink-0"
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowProjectPicker((v) => !v);
                    setShowDepthMenu(false);
                    setShowDestinationMenu(false);
                  }}
                  aria-expanded={showProjectPicker}
                  className={`min-h-9 px-2.5 rounded-md text-[12.5px] transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    selectedProject || showProjectPicker
                      ? 'bg-[var(--surface-subtle)]/80 text-[var(--text-primary)] font-medium'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/75'
                  }`}
                >
                  <FolderKanban className="w-3.5 h-3.5 shrink-0 opacity-80" strokeWidth={1.5} />
                  <span className="truncate max-w-[120px]">
                    {selectedProject ? selectedProject.name : 'Project'}
                  </span>
                  {selectedProject && (
                    <span
                      aria-hidden="true"
                      className="w-[5px] h-[5px] rounded-full bg-[#C5A66A] shrink-0"
                    />
                  )}
                </button>
              </>
            )}

            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-3.5 w-px bg-[var(--border-hairline)] mx-0.5 shrink-0"
            />

            {/* 3. Depth */}
            <button
              type="button"
              onClick={() => {
                setShowDepthMenu((v) => !v);
                setShowDestinationMenu(false);
                setShowProjectPicker(false);
              }}
              aria-expanded={showDepthMenu}
              className={`min-h-9 px-2.5 rounded-md text-[12.5px] transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                showDepthMenu
                  ? 'bg-[var(--surface-subtle)]/80 text-[var(--text-primary)] font-medium'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/75'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 opacity-80" strokeWidth={1.5} />
              <span>Depth: {activeDepthMeta?.label}</span>
              {showDepthMenu ? (
                <ChevronUp className="w-3 h-3 opacity-65 shrink-0" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="w-3 h-3 opacity-65 shrink-0" strokeWidth={1.5} />
              )}
            </button>

            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-3.5 w-px bg-[var(--border-hairline)] mx-0.5 shrink-0"
            />

            {/* 4. AI Destination */}
            <button
              type="button"
              onClick={() => {
                setShowDestinationMenu((v) => !v);
                setShowDepthMenu(false);
                setShowProjectPicker(false);
              }}
              aria-expanded={showDestinationMenu}
              className={`min-h-9 px-2.5 rounded-md text-[12.5px] transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                showDestinationMenu
                  ? 'bg-[var(--surface-subtle)]/80 text-[var(--text-primary)] font-medium'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/75'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0 opacity-80" strokeWidth={1.5} />
              <span className="truncate max-w-[150px]">For: {destination}</span>
              {showDestinationMenu ? (
                <ChevronUp className="w-3 h-3 opacity-65 shrink-0" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="w-3 h-3 opacity-65 shrink-0" strokeWidth={1.5} />
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={!hasInput}
            className={`w-full min-[480px]:w-auto min-[480px]:ml-auto h-9 px-4 rounded-lg text-[13px] font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              hasInput
                ? 'bg-[#171817] text-[#F3F0E8] hover:bg-[#2B2D2B] dark:bg-[#F3F0E8] dark:text-[#171817] dark:hover:bg-[#E4E0D5] cursor-pointer'
                : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
            }`}
          >
            <span>{mode === 'deep' ? 'Explore intent' : 'Translate intent'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
          </button>
        </div>

        {/* Depth selector expansion */}
        {showDepthMenu && (
          <div className="px-4 sm:px-5 py-4 border-t border-[var(--border-hairline)] bg-[var(--surface-primary)]/70 rounded-b-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-[12.5px] font-medium text-[var(--text-primary)]">
                Translation depth
              </span>
              {recommendedDepth && recommendedDepth !== depth && (
                <button
                  type="button"
                  onClick={() => setDepth(recommendedDepth)}
                  className="text-[12px] text-[var(--accent-sage-ink)] hover:underline cursor-pointer"
                >
                  Recommended for this request: {recommendedDepth[0].toUpperCase() + recommendedDepth.slice(1)} — Apply
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {DEPTH_OPTIONS.map((opt) => {
                const selected = depth === opt.id;
                const isRec = recommendedDepth === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setDepth(opt.id);
                      setShowDepthMenu(false);
                    }}
                    className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#A9B49A] bg-[#A9B49A]/15'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-medium text-[var(--text-primary)]">
                        {opt.label}
                      </span>
                      {isRec && (
                        <span className="text-[11px] text-[var(--accent-sage-ink)] font-mono">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                      {opt.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* AI Destination selector expansion */}
        {showDestinationMenu && (
          <div className="px-4 sm:px-5 py-4 border-t border-[var(--border-hairline)] bg-[var(--surface-primary)]/70 rounded-b-xl">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="text-[12.5px] font-medium text-[var(--text-primary)]">
                  Target AI destination
                </div>
                <p className="text-[12px] text-[var(--text-muted)] mt-0.5 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span>
                    Destination optimisation changes how your instruction is structured, not what you intend. Copy and paste into your chosen tool.
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {AI_DESTINATIONS.map((dest) => {
                const selected = destination === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => {
                      setDestination(dest.id);
                      setShowDestinationMenu(false);
                    }}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#A9B49A] bg-[#A9B49A]/15'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                        {dest.id}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                        {dest.category}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] text-[var(--text-secondary)] leading-snug line-clamp-2">
                      {dest.guidance}
                    </p>
                  </button>
                );
              })}
            </div>

            {activeDestinationMeta && (
              <div className="mt-3 text-[12px] text-[var(--text-muted)]">
                Selected:{' '}
                <span className="text-[var(--text-primary)] font-medium">
                  {activeDestinationMeta.id}
                </span>{' '}
                — {activeDestinationMeta.guidance}
              </div>
            )}
          </div>
        )}
      </form>

      {/* Compact accessible Quick | Deep segmented toggle + adaptive helper line */}
      <section aria-label="Translation mode" className="mt-4">
        <div className="flex flex-col items-start gap-2">
          <div
            role="radiogroup"
            aria-label="Choose translation mode"
            onKeyDown={handleModeKeyDown}
            className="inline-flex items-center p-1 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]"
          >
            {(
              [
                { id: 'quick', label: 'Quick' },
                { id: 'deep', label: 'Deep' },
              ] as const
            ).map((option) => {
              const isSelected = mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setMode(option.id)}
                  className={`min-h-9 px-3.5 rounded-md text-[13px] transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[#A9B49A]/24 dark:bg-[#A9B49A]/22 text-[var(--text-primary)] font-medium shadow-2xs'
                      : 'text-[var(--text-secondary)] font-normal hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isSelected && (
                    <Check
                      className="w-3.5 h-3.5 text-[var(--accent-sage-ink)] shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  )}
                  <span>{option.label}</span>
                  {option.id === 'deep' && isSelected && (
                    <span
                      aria-hidden="true"
                      className="w-[5px] h-[5px] rounded-full bg-[#B9A5D4] shrink-0"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
            {MODE_HELPER_COPY[mode]}
          </p>
        </div>
      </section>

      {/* Suggested starting points — hairline editorial rows pulled above the fold */}
      <section
        aria-labelledby="starting-points-heading"
        className="mt-7 sm:mt-9 pt-5 border-t border-[var(--border-hairline)]"
      >
        <div className="flex items-baseline justify-between gap-4 mb-2">
          <h2
            id="starting-points-heading"
            className="text-[12.5px] font-medium text-[var(--text-secondary)]"
          >
            Or begin from a starting point
          </h2>
          <span className="text-[12px] text-[var(--text-muted)]">
            Click to populate
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10">
          {SUGGESTED_TASKS.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => {
                onDraftTextChange(task.samplePrompt);
                setMode(task.recommendedMode);
                setDepth(task.recommendedDepth);
                textareaRef.current?.focus();
              }}
              className="group w-full min-h-[48px] text-left py-2.5 sm:py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4 transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[14px] text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] transition-colors truncate">
                  {task.label}
                </div>
                <div className="text-[12px] text-[var(--text-muted)] mt-0.5 truncate">
                  {task.discipline} · {task.recommendedMode === 'deep' ? 'Deep' : 'Quick'}
                </div>
              </div>
              <ArrowRight
                className="w-3.5 h-3.5 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100 group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-all shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
