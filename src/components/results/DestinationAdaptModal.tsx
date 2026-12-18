import { useState } from 'react';
import { ArrowRight, Info, X } from 'lucide-react';
import { AI_DESTINATIONS, type AIDestination } from '../../types/incant';

interface DestinationAdaptModalProps {
  currentDestination: AIDestination;
  isAdapting: boolean;
  onClose: () => void;
  onConfirmAdapt: (target: AIDestination) => void;
}

export function DestinationAdaptModal({
  currentDestination,
  isAdapting,
  onClose,
  onConfirmAdapt,
}: DestinationAdaptModalProps) {
  const defaultNext =
    AI_DESTINATIONS.find((d) => d.id !== currentDestination)?.id || 'Cursor';
  const [selected, setSelected] = useState<AIDestination>(defaultNext);

  const targetMeta = AI_DESTINATIONS.find((d) => d.id === selected);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adapt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#171817]/50"
        onClick={() => !isAdapting && onClose()}
      />
      <div className="relative z-10 w-full max-w-[640px] max-h-[90vh] overflow-y-auto rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2
              id="adapt-modal-title"
              className="font-editorial text-[28px] leading-tight text-[var(--text-primary)]"
            >
              Adapt for another AI destination
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
              Your objective stays unchanged. INCANT restructures formatting and technical guidance for the destination you choose.
            </p>
          </div>
          <button
            type="button"
            disabled={isAdapting}
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 -mr-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current -> New summary */}
        <div className="mt-5 flex items-center gap-3 text-[13px] font-mono text-[var(--text-secondary)]">
          <span>{currentDestination}</span>
          <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          <span className="text-[var(--text-primary)] font-medium">{selected}</span>
        </div>

        {/* Destination options */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {AI_DESTINATIONS.map((dest) => {
            const isCurrent = dest.id === currentDestination;
            const isSelected = dest.id === selected;
            return (
              <button
                key={dest.id}
                type="button"
                disabled={isCurrent || isAdapting}
                onClick={() => setSelected(dest.id)}
                className={`text-left p-3.5 rounded-lg border transition-colors ${
                  isCurrent
                    ? 'border-[var(--border-hairline)] opacity-45 cursor-not-allowed'
                    : isSelected
                    ? 'border-[#A9B49A] bg-[#A9B49A]/15 cursor-pointer'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-primary)]/40 hover:border-[var(--border-strong)] cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-medium text-[var(--text-primary)]">
                    {dest.id}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {isCurrent ? 'Current' : dest.category}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-[var(--text-secondary)] leading-snug">
                  {dest.guidance}
                </p>
              </button>
            );
          })}
        </div>

        {/* What will be adapted */}
        {targetMeta && (
          <div className="mt-5 p-4 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[13px]">
            <div className="font-medium text-[var(--text-primary)] mb-1">
              What will be adapted for {targetMeta.id}
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              {targetMeta.guidance} Your original requirements remain preserved, and a new version will be added to version history so you can compare or restore the previous one.
            </p>
            <p className="mt-2.5 text-[12px] text-[var(--text-muted)] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>
                INCANT prepares an optimised instruction for you to copy into {targetMeta.id}; it does not send data directly to third-party platforms.
              </span>
            </p>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isAdapting}
            onClick={onClose}
            className="h-10 px-4 rounded-lg text-[13.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isAdapting || selected === currentDestination}
            onClick={() => onConfirmAdapt(selected)}
            className="h-10 px-5 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer whitespace-nowrap"
          >
            {isAdapting ? `Adapting for ${selected}...` : `Adapt for ${selected}`}
          </button>
        </div>
      </div>
    </div>
  );
}
