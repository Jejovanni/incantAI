import React, { useState, useEffect, useRef } from 'react';
import {
  Copy,
  Check,
  ArrowRight,
  RotateCcw,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { IncantSymbol } from './BrandMark';
import {
  requestClarificationPlan,
  requestTranslation,
  type TranslateResponsePayload,
} from '../services/incantApi';
import type { AIDestination, ClarificationQuestion } from '../types/incant';
import {
  DESTINATIONS,
  DestinationId,
  ExperienceMode,
  STUDIO_PRESETS,
  StudioTranslation,
  formatInstructionForDestination,
  interpretCustomThought,
} from '../data/incantData';

function toApiDestination(dest: DestinationId): AIDestination {
  return dest === 'Gemini' ? 'Gemini / Google AI Studio' : dest;
}

function parseBulletLines(content: string): string[] {
  return content
    .split('\n')
    .map((line) => line.trim().replace(/^[-*•]\s+/, '').trim())
    .filter(
      (line) =>
        line.length > 0 && !/^none\s+explicitly\s+stated\.?$/i.test(line)
    );
}

function mapLiveResponseToStudioTranslation(
  originalRequest: string,
  res: TranslateResponsePayload,
  recommendedDestination: DestinationId
): StudioTranslation {
  const formattedSections = res.sections
    .map((section) => `## ${section.title}\n${section.content.trim()}`)
    .join('\n\n');

  const constraintsSection = res.sections.find(
    (s) => s.id === 'constraints' || /constraint/i.test(s.title)
  );
  const constraints = constraintsSection
    ? parseBulletLines(constraintsSection.content)
    : [];

  return {
    id: 'live-custom',
    title: res.title,
    originalRequest,
    detectedDiscipline: res.primaryDiscipline,
    secondaryContext:
      res.secondaryDisciplines.length > 0
        ? res.secondaryDisciplines.join(' · ')
        : 'Live Translation',
    interpretedObjective: res.interpretedObjective,
    quickInstruction: formattedSections,
    deepInstruction: formattedSections,
    requirements: res.intentPreservation.preservedRequirements,
    constraints,
    assumptions: res.assumptions.map((a) => a.statement),
    terminology: res.terminology.map((t) => ({
      term: t.term,
      fromPhrase: t.whyItMatters,
      definition: t.definition,
    })),
    recommendedDestination,
  };
}

interface ProductPreviewSectionProps {
  externalPresetId: string | null;
  externalCustomThought: string | null;
  externalMode: ExperienceMode | null;
  studioRef: React.RefObject<HTMLElement | null>;
  onOpenFullWorkspace?: (payload: {
    prompt: string;
    mode: ExperienceMode;
  }) => void;
}

type MobileAccordionKey = 'requirements' | 'constraints' | 'assumptions';

const DEFAULT_STUDIO_PRESET: StudioTranslation =
  STUDIO_PRESETS.find((p) => p.id === 'retention-analysis') ??
  STUDIO_PRESETS[0];

export function ProductPreviewSection({
  externalPresetId,
  externalCustomThought,
  externalMode,
  studioRef,
  onOpenFullWorkspace,
}: ProductPreviewSectionProps) {
  const [translation, setTranslation] = useState<StudioTranslation>(
    DEFAULT_STUDIO_PRESET
  );
  const [draftRequest, setDraftRequest] = useState<string>(
    DEFAULT_STUDIO_PRESET.originalRequest
  );
  const [mode, setMode] = useState<ExperienceMode>('deep');
  const [destination, setDestination] = useState<DestinationId>(
    DEFAULT_STUDIO_PRESET.recommendedDestination
  );
  const [includeAssumptions, setIncludeAssumptions] = useState<boolean>(true);
  const [selectedTermIndex, setSelectedTermIndex] = useState<number>(0);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [isLiveLoading, setIsLiveLoading] = useState<boolean>(false);
  const [isLiveOutput, setIsLiveOutput] = useState<boolean>(false);
  const [liveNotice, setLiveNotice] = useState<string | null>(null);
  const [liveQuestions, setLiveQuestions] = useState<ClarificationQuestion[]>([]);
  const [liveAnswers, setLiveAnswers] = useState<Record<string, string>>({});
  const [pendingLiveRequest, setPendingLiveRequest] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [mobileAccordions, setMobileAccordions] = useState<
    Record<MobileAccordionKey, boolean>
  >({
    requirements: false,
    constraints: false,
    assumptions: false,
  });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const triggerResolutionPulse = () => {
    setIsTranslating(true);
    window.setTimeout(() => setIsTranslating(false), 180);
  };

  useEffect(() => {
    if (!externalPresetId) return;
    const found = STUDIO_PRESETS.find((p) => p.id === externalPresetId);
    if (found) {
      setTranslation(found);
      setDraftRequest(found.originalRequest);
      setDestination(found.recommendedDestination);
      setSelectedTermIndex(0);
      setIsLiveOutput(false);
      setLiveNotice(null);
      setLiveQuestions([]);
      setLiveAnswers({});
      triggerResolutionPulse();
    }
  }, [externalPresetId]);

  useEffect(() => {
    if (!externalCustomThought) return;
    const interpreted = interpretCustomThought(externalCustomThought);
    setTranslation(interpreted);
    setDraftRequest(externalCustomThought);
    setDestination(interpreted.recommendedDestination);
    setSelectedTermIndex(0);
    setIsLiveOutput(false);
    setLiveNotice(null);
    setLiveQuestions([]);
    setLiveAnswers({});
    triggerResolutionPulse();
  }, [externalCustomThought]);

  useEffect(() => {
    if (externalMode) {
      setMode(externalMode);
    }
  }, [externalMode]);

  const toggleMobileAccordion = (key: MobileAccordionKey) => {
    setMobileAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectPreset = (preset: StudioTranslation) => {
    setTranslation(preset);
    setDraftRequest(preset.originalRequest);
    setDestination(preset.recommendedDestination);
    setSelectedTermIndex(0);
    setIsLiveOutput(false);
    setLiveNotice(null);
    setLiveQuestions([]);
    setLiveAnswers({});
    setPendingLiveRequest('');
    setCopied(false);
    triggerResolutionPulse();
  };

  const runLiveTranslation = async (
    requestText: string,
    clarifications?: { question: string; answer: string }[]
  ) => {
    setIsLiveLoading(true);
    setLiveNotice(null);
    setCopied(false);

    try {
      const res = await requestTranslation({
        requestText,
        mode,
        depth: mode === 'deep' ? 'detailed' : 'standard',
        destination: toApiDestination(destination),
        clarifications,
      });
      const mapped = mapLiveResponseToStudioTranslation(
        requestText,
        res,
        destination
      );
      setTranslation(mapped);
      setSelectedTermIndex(0);
      setIsLiveOutput(true);
      setLiveQuestions([]);
      setLiveAnswers({});
      setPendingLiveRequest('');
      triggerResolutionPulse();
    } catch {
      const interpreted = interpretCustomThought(requestText);
      setTranslation(interpreted);
      setDestination(interpreted.recommendedDestination);
      setSelectedTermIndex(0);
      setIsLiveOutput(false);
      setLiveQuestions([]);
      setLiveNotice(
        'Showing offline preview — live engine is temporarily busy.'
      );
      triggerResolutionPulse();
    } finally {
      setIsLiveLoading(false);
    }
  };

  const handleTranslateCustom = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    const trimmed = draftRequest.trim();
    if (!trimmed || isLiveLoading) return;

    const matchingPreset = STUDIO_PRESETS.find(
      (p) => p.originalRequest.toLowerCase() === trimmed.toLowerCase()
    );
    if (matchingPreset) {
      handleSelectPreset(matchingPreset);
      return;
    }

    setLiveNotice(null);
    setCopied(false);

    if (mode === 'deep') {
      setIsLiveLoading(true);
      try {
        const plan = await requestClarificationPlan({ requestText: trimmed });
        if (plan.questions.length > 0) {
          setLiveQuestions(plan.questions);
          setLiveAnswers({});
          setPendingLiveRequest(trimmed);
          setIsLiveLoading(false);
          return;
        }
      } catch {
        // Fall through to translation attempt (which falls back offline if needed)
      }
      await runLiveTranslation(trimmed);
      return;
    }

    await runLiveTranslation(trimmed);
  };

  const handleSubmitLiveAnswers = async () => {
    const requestText = pendingLiveRequest || draftRequest.trim();
    if (!requestText || isLiveLoading) return;
    const clarifications = liveQuestions
      .map((q) => ({ question: q.question, answer: liveAnswers[q.id] || '' }))
      .filter((item) => item.answer.trim().length > 0);
    await runLiveTranslation(requestText, clarifications);
  };

  const generatedInstruction = formatInstructionForDestination(
    translation,
    destination,
    mode,
    includeAssumptions
  );

  const wordCount = generatedInstruction
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedInstruction);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const activeTerm =
    translation.terminology[selectedTermIndex] ?? translation.terminology[0];

  const isDirty =
    draftRequest.trim() !== translation.originalRequest.trim() &&
    draftRequest.trim().length > 0;

  return (
    <section
      id="studio"
      ref={studioRef}
      className="py-18 sm:py-26 lg:py-30 border-b border-obsidian/10 dark:border-parchment/10 bg-parchment-elevated dark:bg-obsidian-elevated"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-end mb-11 sm:mb-14">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.06em] text-sage-deep dark:text-sage mb-4">
              Live demo · Try your own idea
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.9vw,3.4rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              Inside the INCANT workspace.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-[1.65] text-ash-muted dark:text-ash-soft max-w-md">
              Browse curated examples instantaneously, or type your own idea
              below to run INCANT’s live translation engine across Quick and
              Deep modes.
            </p>
          </div>
        </div>

        {/* Software Application Window Frame */}
        <div className="border border-obsidian/18 dark:border-parchment/18 bg-parchment dark:bg-obsidian">
          {/* Application Top Toolbar */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-obsidian/14 dark:border-parchment/14 bg-parchment-elevated dark:bg-obsidian-elevated flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <IncantSymbol
                size={20}
                className="shrink-0 text-obsidian dark:text-parchment [--incant-mark-accent:#4E5E43] dark:[--incant-mark-accent:#A9B49A]"
              />
              <div className="flex items-center gap-2 text-xs font-mono text-ash-muted dark:text-ash-soft truncate">
                <span className="text-obsidian dark:text-parchment font-medium">
                  Intent Studio
                </span>
                <span aria-hidden="true">/</span>
                <span className="truncate">{translation.title}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Quick / Deep Segmented Control */}
              <div
                role="group"
                aria-label="Translation depth"
                className="inline-flex border border-obsidian/16 dark:border-parchment/16 rounded-sm p-0.5 bg-parchment dark:bg-obsidian"
              >
                {(['quick', 'deep'] as ExperienceMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setCopied(false);
                    }}
                    className={`px-3 py-1 text-xs font-mono capitalize transition-colors cursor-pointer rounded-sm whitespace-nowrap ${
                      mode === m
                        ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                        : 'text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleSelectPreset(DEFAULT_STUDIO_PRESET)}
                aria-label="Reset studio to default example"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment border border-obsidian/14 dark:border-parchment/14 rounded-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              {onOpenFullWorkspace && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenFullWorkspace({
                      prompt: draftRequest.trim() || translation.originalRequest,
                      mode,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian hover:opacity-88 transition-opacity rounded-sm cursor-pointer whitespace-nowrap"
                >
                  <span>Open in full workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Preset Brief Bar */}
          <div className="px-4 sm:px-6 py-2.5 border-b border-obsidian/12 dark:border-parchment/12 flex items-center gap-1.5 overflow-x-auto bg-parchment dark:bg-obsidian">
            <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft shrink-0 mr-1.5">
              Scenarios:
            </span>
            {STUDIO_PRESETS.map((preset) => {
              const isSelected = preset.id === translation.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 rounded-sm cursor-pointer ${
                    isSelected
                      ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                      : 'text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment hover:bg-obsidian/[0.04] dark:hover:bg-parchment/[0.05]'
                  }`}
                >
                  {preset.title}
                </button>
              );
            })}
          </div>

          {/* Main Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT PANE: Original Request + Interpretation + Terminology */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-obsidian/14 dark:border-parchment/14 flex flex-col divide-y divide-obsidian/12 dark:divide-parchment/12">
              {/* 1. Original Request */}
              <form onSubmit={handleTranslateCustom} className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <label
                    htmlFor="incant-original-request"
                    className="font-mono text-[11px] text-ash-muted dark:text-ash-soft"
                  >
                    Original request
                  </label>
                  <span className="font-mono text-[11px] text-sage-deep dark:text-sage">
                    {isLiveOutput
                      ? 'Live output'
                      : 'Live engine · Try your own idea'}
                  </span>
                </div>
                <textarea
                  ref={textareaRef}
                  id="incant-original-request"
                  rows={3}
                  value={draftRequest}
                  disabled={isLiveLoading}
                  onChange={(e) => setDraftRequest(e.target.value)}
                  placeholder="Describe what you want in plain language..."
                  className="w-full p-3.5 text-sm sm:text-[0.95rem] leading-relaxed bg-parchment-elevated dark:bg-obsidian-elevated text-obsidian dark:text-parchment border border-obsidian/16 dark:border-parchment/16 focus:border-obsidian dark:focus:border-parchment rounded-sm resize-none disabled:opacity-60"
                />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft">
                    {isLiveLoading
                      ? mode === 'deep'
                        ? 'Checking if details are missing…'
                        : 'Translating live with INCANT…'
                      : liveNotice
                        ? liveNotice
                        : isDirty
                          ? 'Unsaved edits — translate live to update'
                          : isLiveOutput
                            ? 'Translated by live engine'
                            : 'Curated example · instant switch'}
                  </span>
                  <button
                    type="submit"
                    disabled={!draftRequest.trim() || isLiveLoading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian disabled:opacity-40 hover:opacity-88 transition-opacity rounded-sm cursor-pointer whitespace-nowrap"
                  >
                    {isLiveLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Working…</span>
                      </>
                    ) : (
                      <>
                        <span>Translate live</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {/* Inline Deep-mode follow-up questions */}
                {liveQuestions.length > 0 && (
                  <div className="mt-4 p-4 border border-sage-deep/30 dark:border-sage/35 bg-sage/[0.06] dark:bg-sage/[0.05] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[11px] text-sage-deep dark:text-sage">
                        Follow-up questions ({liveQuestions.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setLiveQuestions([]);
                          setLiveAnswers({});
                        }}
                        className="font-mono text-[11px] text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {liveQuestions.map((q) => (
                        <div key={q.id} className="space-y-1.5">
                          <p className="text-xs sm:text-[13px] font-medium text-obsidian dark:text-parchment">
                            {q.question}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {q.options.map((opt) => {
                              const active = liveAnswers[q.id] === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setLiveAnswers((prev) => ({
                                      ...prev,
                                      [q.id]: opt,
                                    }))
                                  }
                                  className={`px-2.5 py-1 text-[11.5px] rounded-sm border transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-obsidian text-parchment border-obsidian dark:bg-parchment dark:text-obsidian dark:border-parchment font-medium'
                                      : 'border-obsidian/16 dark:border-parchment/18 bg-parchment-elevated dark:bg-obsidian-elevated text-obsidian/85 dark:text-parchment/85 hover:border-obsidian/45 dark:hover:border-parchment/45'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-obsidian/10 dark:border-parchment/10 flex flex-wrap items-center justify-between gap-2.5">
                      <button
                        type="button"
                        disabled={isLiveLoading}
                        onClick={handleSubmitLiveAnswers}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian rounded-sm cursor-pointer disabled:opacity-50"
                      >
                        <span>Generate with answers</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {onOpenFullWorkspace && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenFullWorkspace({
                              prompt: pendingLiveRequest || draftRequest.trim(),
                              mode: 'deep',
                            })
                          }
                          className="font-mono text-[11px] text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment underline underline-offset-4 cursor-pointer"
                        >
                          Continue in full workspace
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </form>

              {/* 2. Detected Discipline & 3. Interpreted Objective */}
              <div className="p-5 sm:p-6 space-y-4 bg-parchment-elevated/55 dark:bg-obsidian-elevated/55">
                <div>
                  <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mb-1.5">
                    Detected discipline
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="text-base font-medium text-obsidian dark:text-parchment">
                      {translation.detectedDiscipline}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-ash-muted dark:text-ash-soft"
                    >
                      ·
                    </span>
                    <span className="font-mono text-xs text-sage-deep dark:text-sage">
                      {translation.secondaryContext}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-obsidian/10 dark:border-parchment/10">
                  <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mb-1.5">
                    Interpreted objective
                  </p>
                  <p className="text-sm leading-[1.65] text-obsidian/90 dark:text-parchment/90">
                    {translation.interpretedObjective}
                  </p>
                </div>
              </div>

              {/* 7. Professional Terminology */}
              <div className="p-5 sm:p-6 flex-1">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft">
                    Professional terminology
                  </p>
                  <span className="font-mono text-[11px] text-iris-deep dark:text-iris tabular-nums">
                    {translation.terminology.length} terms mapped
                  </span>
                </div>

                <div className="space-y-1.5 mb-4">
                  {translation.terminology.map((entry, idx) => {
                    const isSelected = idx === selectedTermIndex;
                    return (
                      <button
                        key={entry.term}
                        type="button"
                        onClick={() => setSelectedTermIndex(idx)}
                        className={`w-full text-left px-3 py-2 text-xs sm:text-[13px] transition-colors rounded-sm flex items-baseline justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                            : 'bg-parchment-elevated dark:bg-obsidian-elevated text-obsidian dark:text-parchment hover:bg-parchment-subtle dark:hover:bg-obsidian-subtle'
                        }`}
                      >
                        <span>{entry.term}</span>
                        <span
                          className={`font-mono text-[11px] truncate max-w-[46%] ${
                            isSelected
                              ? 'text-sage dark:text-sage-deep'
                              : 'text-ash-muted dark:text-ash-soft'
                          }`}
                        >
                          ← “{entry.fromPhrase}”
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeTerm && (
                  <div className="p-3.5 border border-obsidian/12 dark:border-parchment/12 bg-parchment-elevated dark:bg-obsidian-elevated">
                    <p className="font-mono text-[11px] text-iris-deep dark:text-iris mb-1">
                      Why this term matters
                    </p>
                    <p className="text-xs leading-relaxed text-obsidian/85 dark:text-parchment/85">
                      {activeTerm.definition}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT PANE: Destination + Generated Instruction + Accordions (< lg) / Expanded (lg+) */}
            <div className="lg:col-span-7 flex flex-col divide-y divide-obsidian/12 dark:divide-parchment/12">
              {/* 8. Selected AI Destination */}
              <div className="px-5 sm:px-6 py-4 bg-parchment-elevated/45 dark:bg-obsidian-elevated/45">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                  <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft">
                    Selected AI destination
                  </span>
                  <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft">
                    Recommended: {translation.recommendedDestination}
                  </span>
                </div>
                <div
                  role="tablist"
                  aria-label="Select AI destination for generated instruction"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {DESTINATIONS.map((dest) => {
                    const active = dest.id === destination;
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setDestination(dest.id);
                          setCopied(false);
                        }}
                        className={`px-3 py-1.5 text-xs font-mono transition-colors rounded-sm cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                            : 'border border-obsidian/14 dark:border-parchment/14 text-obsidian/80 dark:text-parchment/80 hover:border-obsidian/45 dark:hover:border-parchment/45'
                        }`}
                      >
                        {dest.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Generated Instruction */}
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
                  <div className="flex items-center gap-2.5 font-mono text-[11px]">
                    <span className="text-sage-deep dark:text-sage">
                      Generated instruction
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-ash-muted dark:text-ash-soft"
                    >
                      ·
                    </span>
                    <span className="text-ash-muted dark:text-ash-soft tabular-nums">
                      {wordCount} words · {mode === 'deep' ? 'Deep' : 'Quick'} ·{' '}
                      {destination}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-obsidian/18 dark:border-parchment/18 text-obsidian dark:text-parchment hover:border-obsidian/50 dark:hover:border-parchment/50 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-sage-deep dark:text-sage" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy instruction
                      </>
                    )}
                  </button>
                </div>

                <div
                  className={`transition-opacity duration-200 ${
                    isTranslating ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <pre className="p-4 sm:p-5 border border-obsidian/14 dark:border-parchment/14 bg-parchment-elevated dark:bg-obsidian-elevated font-mono text-xs sm:text-[13px] leading-[1.75] text-obsidian dark:text-parchment whitespace-pre-wrap max-h-[340px] overflow-y-auto">
                    {generatedInstruction}
                  </pre>
                </div>
              </div>

              {/* 5. Requirements & Constraints (Collapsed accordions on < lg, always expanded on lg+) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-obsidian/12 dark:divide-parchment/12">
                {/* Requirements */}
                <div className="p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => toggleMobileAccordion('requirements')}
                    aria-expanded={mobileAccordions.requirements}
                    aria-controls="studio-requirements-panel"
                    className="lg:hidden w-full flex items-center justify-between gap-3 text-left py-1 cursor-pointer"
                  >
                    <span className="font-mono text-xs text-sage-deep dark:text-sage tabular-nums">
                      Requirements ({translation.requirements.length})
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-ash-muted dark:text-ash-soft transition-transform duration-200 ${
                        mobileAccordions.requirements ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <p className="hidden lg:block font-mono text-[11px] text-sage-deep dark:text-sage mb-3 tabular-nums">
                    Requirements ({translation.requirements.length})
                  </p>

                  <div
                    id="studio-requirements-panel"
                    role="region"
                    aria-label="Requirements"
                    className={`${
                      mobileAccordions.requirements
                        ? 'block mt-3.5'
                        : 'hidden'
                    } lg:block lg:mt-0`}
                  >
                    <ul className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-obsidian/88 dark:text-parchment/88">
                      {translation.requirements.map((req) => (
                        <li key={req} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-mono text-sage-deep dark:text-sage"
                          >
                            +
                          </span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Constraints */}
                <div className="p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => toggleMobileAccordion('constraints')}
                    aria-expanded={mobileAccordions.constraints}
                    aria-controls="studio-constraints-panel"
                    className="lg:hidden w-full flex items-center justify-between gap-3 text-left py-1 cursor-pointer"
                  >
                    <span className="font-mono text-xs text-gold-deep dark:text-gold tabular-nums">
                      Constraints ({translation.constraints.length})
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-ash-muted dark:text-ash-soft transition-transform duration-200 ${
                        mobileAccordions.constraints ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <p className="hidden lg:block font-mono text-[11px] text-gold-deep dark:text-gold mb-3 tabular-nums">
                    Constraints ({translation.constraints.length})
                  </p>

                  <div
                    id="studio-constraints-panel"
                    role="region"
                    aria-label="Constraints"
                    className={`${
                      mobileAccordions.constraints ? 'block mt-3.5' : 'hidden'
                    } lg:block lg:mt-0`}
                  >
                    {translation.constraints.length === 0 ? (
                      <p className="text-xs sm:text-[13px] text-ash-muted dark:text-ash-soft">
                        None explicitly stated.
                      </p>
                    ) : (
                      <ul className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-obsidian/88 dark:text-parchment/88">
                        {translation.constraints.map((con) => (
                          <li key={con} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="font-mono text-gold-deep dark:text-gold"
                            >
                              /
                            </span>
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              {/* 6. Working Assumptions (Collapsed accordion on < lg, always expanded on lg+) */}
              <div className="p-5 sm:p-6 bg-parchment-elevated/45 dark:bg-obsidian-elevated/45">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleMobileAccordion('assumptions')}
                    aria-expanded={mobileAccordions.assumptions}
                    aria-controls="studio-assumptions-panel"
                    className="lg:hidden inline-flex items-center gap-2 text-left py-1 cursor-pointer"
                  >
                    <span className="font-mono text-xs text-ash-muted dark:text-ash-soft tabular-nums">
                      Working assumptions ({translation.assumptions.length})
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-ash-muted dark:text-ash-soft transition-transform duration-200 ${
                        mobileAccordions.assumptions ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <p className="hidden lg:block font-mono text-[11px] text-ash-muted dark:text-ash-soft tabular-nums">
                    Working assumptions ({translation.assumptions.length})
                  </p>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeAssumptions}
                    onClick={() => setIncludeAssumptions((prev) => !prev)}
                    className="inline-flex items-center gap-2 font-mono text-[11px] text-obsidian dark:text-parchment cursor-pointer"
                  >
                    <span>
                      {includeAssumptions
                        ? 'Included in output'
                        : 'Excluded from output'}
                    </span>
                    <span
                      className={`w-8 h-4 rounded-sm border transition-colors relative inline-flex items-center px-0.5 ${
                        includeAssumptions
                          ? 'bg-obsidian dark:bg-parchment border-obsidian dark:border-parchment justify-end'
                          : 'bg-transparent border-obsidian/30 dark:border-parchment/30 justify-start'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-[1px] ${
                          includeAssumptions
                            ? 'bg-parchment dark:bg-obsidian'
                            : 'bg-ash-muted dark:bg-ash-soft'
                        }`}
                      />
                    </span>
                  </button>
                </div>

                <div
                  id="studio-assumptions-panel"
                  role="region"
                  aria-label="Working assumptions"
                  className={`${
                    mobileAccordions.assumptions ? 'block mt-3.5' : 'hidden'
                  } lg:block lg:mt-3`}
                >
                  <ul
                    className={`space-y-1.5 text-xs sm:text-[13px] leading-relaxed transition-opacity ${
                      includeAssumptions
                        ? 'text-obsidian/85 dark:text-parchment/85 opacity-100'
                        : 'text-ash-muted dark:text-ash-soft opacity-55 line-through'
                    }`}
                  >
                    {translation.assumptions.map((asm) => (
                      <li key={asm} className="flex items-start gap-2.5">
                        <span aria-hidden="true" className="font-mono">
                          ·
                        </span>
                        <span>{asm}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
