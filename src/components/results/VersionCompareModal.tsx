import { X } from 'lucide-react';
import type { TranslationVersion } from '../../types/incant';

interface VersionCompareModalProps {
  baseVersion: TranslationVersion;
  compareVersion: TranslationVersion;
  onClose: () => void;
  onRestoreVersion: (version: TranslationVersion) => void;
}

export function VersionCompareModal({
  baseVersion,
  compareVersion,
  onClose,
  onRestoreVersion,
}: VersionCompareModalProps) {
  const allSectionKeys = Array.from(
    new Set([
      ...baseVersion.sections.map((s) => s.id),
      ...compareVersion.sections.map((s) => s.id),
    ])
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="fixed inset-0 bg-[#171817]/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-[980px] max-h-[88vh] flex flex-col rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4 bg-[var(--surface-primary)]">
          <div>
            <h2
              id="compare-modal-title"
              className="font-editorial text-[26px] leading-tight text-[var(--text-primary)]"
            >
              Compare versions
            </h2>
            <p className="text-[12.5px] text-[var(--text-muted)] mt-0.5 tabular-nums">
              Version {baseVersion.versionNumber} ({baseVersion.changeSummary}) vs Version{' '}
              {compareVersion.versionNumber} ({compareVersion.changeSummary})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Column headers */}
          <div className="hidden md:grid grid-cols-2 gap-6 pb-3 border-b border-[var(--border-hairline)] text-[12.5px]">
            <div>
              <span className="font-medium text-[var(--text-primary)]">
                Version {baseVersion.versionNumber}
              </span>
              <span className="text-[var(--text-muted)]">
                {' '}
                · {baseVersion.destination} · {baseVersion.changeSummary}
              </span>
            </div>
            <div>
              <span className="font-medium text-[var(--text-primary)]">
                Version {compareVersion.versionNumber}
              </span>
              <span className="text-[var(--text-muted)]">
                {' '}
                · {compareVersion.destination} · {compareVersion.changeSummary}
              </span>
            </div>
          </div>

          {allSectionKeys.map((key) => {
            const left = baseVersion.sections.find((s) => s.id === key);
            const right = compareVersion.sections.find((s) => s.id === key);
            const changed =
              !left || !right || left.content.trim() !== right.content.trim() || left.title !== right.title;

            return (
              <div
                key={key}
                className={`pb-6 border-b border-[var(--border-hairline)] last:border-b-0 ${
                  changed ? '' : 'opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                    {right?.title || left?.title}
                  </h3>
                  <span
                    className={`text-[11.5px] font-mono ${
                      changed ? 'text-[var(--accent-sage-ink)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {!left ? 'Added' : !right ? 'Removed' : changed ? 'Modified' : 'Preserved unchanged'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] font-mono text-[12.5px] leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
                    <div className="md:hidden text-[11px] font-sans text-[var(--text-muted)] mb-1.5">
                      Version {baseVersion.versionNumber}
                    </div>
                    {left ? left.content : 'Not present in this version.'}
                  </div>
                  <div
                    className={`p-4 rounded-lg border font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap ${
                      changed
                        ? 'bg-[#A9B49A]/8 border-[#A9B49A]/50 text-[var(--text-primary)]'
                        : 'bg-[var(--surface-primary)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <div className="md:hidden text-[11px] font-sans text-[var(--text-muted)] mb-1.5">
                      Version {compareVersion.versionNumber}
                    </div>
                    {right ? right.content : 'Removed in this version.'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-4 border-t border-[var(--border-hairline)] bg-[var(--surface-primary)] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              onRestoreVersion(baseVersion);
              onClose();
            }}
            className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline cursor-pointer"
          >
            Restore Version {baseVersion.versionNumber} as latest
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13px] font-medium cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
