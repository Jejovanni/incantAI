import React from 'react';
import { ArrowRight } from 'lucide-react';
import { IncantSymbol } from './BrandMark';

interface FinalCtaSectionProps {
  onStartWithIncant: () => void;
}

export function FinalCtaSection({ onStartWithIncant }: FinalCtaSectionProps) {
  return (
    <section className="py-24 sm:py-32 lg:py-36 border-b border-obsidian/10 dark:border-parchment/10 bg-obsidian text-parchment dark:bg-parchment-elevated dark:text-obsidian">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <div className="mb-8">
            <IncantSymbol
              size={34}
              surface="auto"
              className="text-parchment dark:text-obsidian [--incant-mark-accent:#A9B49A] dark:[--incant-mark-accent:#4E5E43]"
            />
          </div>

          <h2 className="font-display text-[clamp(2.1rem,4.6vw,4.15rem)] leading-[1.14] tracking-[0.01em]">
            You bring the idea.{' '}
            <span className="italic">We’ll find the words.</span>
          </h2>

          <p className="mt-6 text-base sm:text-lg leading-[1.6] text-ash-soft dark:text-ash-muted max-w-xl">
            Start with a thought. Leave with instructions AI can understand.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onStartWithIncant}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium bg-parchment text-obsidian dark:bg-obsidian dark:text-parchment hover:opacity-88 transition-opacity rounded-sm cursor-pointer whitespace-nowrap"
            >
              Start with INCANT
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs text-ash-soft dark:text-ash-muted">
              The language behind the magic
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
