import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { DESTINATIONS, DestinationId } from '../data/incantData';

export function DestinationsSection() {
  const [selected, setSelected] = useState<DestinationId>('Claude');
  const [copied, setCopied] = useState<boolean>(false);

  const profile =
    DESTINATIONS.find((d) => d.id === selected) ?? DESTINATIONS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.sampleOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="py-18 sm:py-26 lg:py-30 border-b border-obsidian/10 dark:border-parchment/10">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-end mb-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.06em] text-ash-muted dark:text-ash-soft mb-4">
              Destination adaptation
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.9vw,3.4rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              One intention. Different AI destinations.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-[1.65] text-ash-muted dark:text-ash-soft max-w-md">
              INCANT adapts the same human intention into copy-ready instructions
              formatted for each AI tool’s strengths — no direct platform
              integrations implied.
            </p>
          </div>
        </div>

        {/* Clean Lightweight Destination Tabs */}
        <div
          role="tablist"
          aria-label="AI destination formatting profiles"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 border-t border-l border-obsidian/14 dark:border-parchment/14"
        >
          {DESTINATIONS.map((dest) => {
            const isActive = dest.id === selected;
            return (
              <button
                key={dest.id}
                id={`dest-tab-${dest.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="dest-preview-panel"
                onClick={() => {
                  setSelected(dest.id);
                  setCopied(false);
                }}
                className={`py-4 px-3 border-r border-b border-obsidian/14 dark:border-parchment/14 text-center transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                    : 'bg-parchment dark:bg-obsidian text-obsidian/80 dark:text-parchment/80 hover:bg-parchment-subtle/60 dark:hover:bg-obsidian-subtle/60 hover:text-obsidian dark:hover:text-parchment'
                }`}
              >
                <span className="font-sans text-sm tracking-[-0.01em] whitespace-nowrap">
                  {dest.id}
                </span>
              </button>
            );
          })}
        </div>

        {/* Short Copy-Ready Preview Snippet Only */}
        <div
          id="dest-preview-panel"
          role="tabpanel"
          aria-labelledby={`dest-tab-${profile.id}`}
          className="border-x border-b border-obsidian/14 dark:border-parchment/14 bg-parchment-elevated dark:bg-obsidian-elevated p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <p className="font-mono text-xs text-ash-muted dark:text-ash-soft">
              Quiet editorial coffee packaging · Formatted for{' '}
              <span className="text-obsidian dark:text-parchment">
                {profile.id}
              </span>
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs border border-obsidian/18 dark:border-parchment/18 text-obsidian dark:text-parchment hover:border-obsidian/50 dark:hover:border-parchment/50 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-sage-deep dark:text-sage" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy snippet
                </>
              )}
            </button>
          </div>

          <pre className="font-mono text-xs sm:text-[13px] leading-[1.75] text-obsidian dark:text-parchment whitespace-pre-wrap p-4 sm:p-5 border border-obsidian/12 dark:border-parchment/12 bg-parchment dark:bg-obsidian overflow-x-auto">
            {profile.sampleOutput}
          </pre>
        </div>
      </div>
    </section>
  );
}
