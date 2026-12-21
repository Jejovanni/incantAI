import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { AIDestination, ExperienceMode, TranslationDepth } from '../../types/incant';

interface ProcessingStateProps {
  phase: 'clarify' | 'translate';
  requestPreview: string;
  mode: ExperienceMode;
  depth: TranslationDepth;
  destination: AIDestination;
  onCancel?: () => void;
}

const TRANSLATE_STAGES = [
  { num: '01', label: 'Understanding your request.' },
  { num: '02', label: 'Identifying your objective.' },
  { num: '03', label: 'Analysing relevant disciplines.' },
  { num: '04', label: 'Structuring your requirements.' },
  { num: '05', label: 'Preparing your instruction.' },
];

const CLARIFY_STAGES = [
  { num: '01', label: 'Understanding your request.' },
  { num: '02', label: 'Identifying your objective.' },
  { num: '03', label: 'Analysing relevant disciplines.' },
  { num: '04', label: 'Checking for missing details that matter.' },
];

export function ProcessingState({
  phase,
  requestPreview,
  mode,
  depth,
  destination,
  onCancel,
}: ProcessingStateProps) {
  const stages = phase === 'clarify' ? CLARIFY_STAGES : TRANSLATE_STAGES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSlowNotice, setShowSlowNotice] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setShowSlowNotice(false);
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
    }, 1100);
    const slowTimer = window.setTimeout(() => {
      setShowSlowNotice(true);
    }, 7000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(slowTimer);
    };
  }, [stages.length, phase]);

  return (
    <div className="max-w-[680px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-20">
      <div className="text-[12px] font-mono text-[var(--text-muted)] mb-3">
        {mode === 'deep' ? 'Deep mode' : 'Quick mode'} · {depth[0].toUpperCase() + depth.slice(1)} · {destination}
      </div>

      <h1 className="font-editorial text-[34px] sm:text-[42px] leading-[1.1] text-[var(--text-primary)]">
        {phase === 'clarify'
          ? 'Reading your intent carefully.'
          : 'Translating your intent into words AI can act on.'}
      </h1>

      <p className="mt-4 text-[14.5px] leading-relaxed text-[var(--text-secondary)] border-b border-[var(--border-hairline)] pb-6 line-clamp-3">
        “{requestPreview}”
      </p>

      <ol className="mt-8 space-y-4" aria-live="polite">
        {stages.map((stage, idx) => {
          const isComplete = idx < activeIndex;
          const isCurrent = idx === activeIndex;
          return (
            <li
              key={stage.num}
              className={`flex items-center gap-4 transition-opacity duration-300 ${
                idx > activeIndex ? 'opacity-35' : 'opacity-100'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono shrink-0 transition-colors ${
                  isComplete
                    ? 'bg-[#A9B49A]/25 text-[var(--accent-sage-ink)]'
                    : isCurrent
                    ? 'border border-[#A9B49A] text-[var(--text-primary)]'
                    : 'border border-[var(--border-hairline)] text-[var(--text-muted)]'
                }`}
              >
                {isComplete ? <Check className="w-3.5 h-3.5" /> : stage.num}
              </span>
              <span
                className={`text-[15px] ${
                  isCurrent
                    ? 'text-[var(--text-primary)] font-medium'
                    : isComplete
                    ? 'text-[var(--text-secondary)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <span className="font-mono text-[12.5px] text-[var(--text-muted)] mr-2.5">
                  {stage.num} —
                </span>
                {stage.label}
              </span>
            </li>
          );
        })}
      </ol>

      {showSlowNotice && (
        <p className="mt-6 text-[13px] text-[var(--text-muted)] transition-opacity">
          Taking a few extra seconds to verify requirements and formatting for {destination}…
        </p>
      )}

      {onCancel && (
        <div className="mt-10">
          <button
            type="button"
            onClick={onCancel}
            className="text-[13px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Return to composer
          </button>
        </div>
      )}
    </div>
  );
}
