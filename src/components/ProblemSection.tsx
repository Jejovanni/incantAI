import React, { useState } from 'react';
import { COMMUNICATION_GAPS, CommunicationGap } from '../data/incantData';

interface ProblemCardProps {
  gap: CommunicationGap;
  index: number;
  className?: string;
}

function ProblemCard({ gap, index, className = '' }: ProblemCardProps) {
  return (
    <article
      className={`p-6 sm:p-8 lg:p-9 flex flex-col justify-between bg-parchment dark:bg-obsidian ${className}`}
    >
      <div>
        <div className="flex items-baseline justify-between gap-4 mb-5">
          <h3 className="text-sm font-medium text-obsidian dark:text-parchment">
            {gap.domain}
          </h3>
          <span className="font-mono text-xs tabular-nums text-ash-muted dark:text-ash-soft">
            0{index + 1}
          </span>
        </div>

        <p className="font-display text-[1.45rem] sm:text-[1.65rem] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment mb-6">
          {gap.whatPeopleType}
        </p>

        <div className="mb-6">
          <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mb-2.5">
            What gets left unsaid
          </p>
          <ul className="space-y-1.5 text-sm text-obsidian/84 dark:text-parchment/84">
            {gap.whatGetsLost.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="font-mono text-xs text-ash-muted dark:text-ash-soft mt-0.5"
                >
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Subtly tinted Typical result block with 2px Sage/Ash left border */}
        <div className="px-4 py-3.5 bg-obsidian/[0.035] dark:bg-parchment/[0.045] border-l-2 border-sage-deep/65 dark:border-sage/70">
          <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mb-1">
            Typical result
          </p>
          <p className="text-sm text-obsidian/85 dark:text-parchment/85 leading-relaxed">
            {gap.resultingOutput}
          </p>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-obsidian/10 dark:border-parchment/10">
        <p className="font-mono text-[11px] text-sage-deep dark:text-sage mb-1">
          With INCANT
        </p>
        <p className="text-xs sm:text-[13px] leading-relaxed text-ash-muted dark:text-ash-soft">
          {gap.incantReframe}
        </p>
      </div>
    </article>
  );
}

export function ProblemSection() {
  const [mobileIndex, setMobileIndex] = useState<number>(0);
  const activeGap = COMMUNICATION_GAPS[mobileIndex];

  return (
    <section className="py-18 sm:py-26 lg:py-30 border-b border-obsidian/10 dark:border-parchment/10">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 mb-12 sm:mb-16">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.06em] text-ash-muted dark:text-ash-soft mb-4">
              The communication gap
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.9vw,3.35rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              AI is powerful. But knowing what to ask is another skill entirely.
            </h2>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <p className="text-base leading-[1.65] text-ash-muted dark:text-ash-soft max-w-md">
              Most disappointing AI results aren’t model failures — they are
              translation failures. Humans think in goals and intuition; AI
              executes on constraints, structure and domain specificity.
            </p>
          </div>
        </div>

        {/* Mobile (< md): Compact horizontal 01-04 tab switcher rendering one card */}
        <div className="md:hidden">
          <div
            role="tablist"
            aria-label="Communication gap examples"
            className="grid grid-cols-4 border border-obsidian/16 dark:border-parchment/16 bg-parchment-elevated dark:bg-obsidian-elevated"
          >
            {COMMUNICATION_GAPS.map((gap, idx) => {
              const isSelected = idx === mobileIndex;
              return (
                <button
                  key={gap.id}
                  id={`problem-tab-${gap.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`problem-panel-${gap.id}`}
                  onClick={() => setMobileIndex(idx)}
                  className={`py-3 px-2 font-mono text-xs tabular-nums transition-colors cursor-pointer border-r last:border-r-0 border-obsidian/12 dark:border-parchment/12 ${
                    isSelected
                      ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                      : 'text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment'
                  }`}
                >
                  0{idx + 1}
                </button>
              );
            })}
          </div>

          <div
            id={`problem-panel-${activeGap.id}`}
            role="tabpanel"
            aria-labelledby={`problem-tab-${activeGap.id}`}
            className="border-x border-b border-obsidian/16 dark:border-parchment/16"
          >
            <ProblemCard gap={activeGap} index={mobileIndex} />
          </div>
        </div>

        {/* Desktop (md+): Architectural 2x2 Hairline Grid */}
        <div className="hidden md:grid md:grid-cols-2 border-t border-l border-obsidian/14 dark:border-parchment/14">
          {COMMUNICATION_GAPS.map((gap, index) => (
            <ProblemCard
              key={gap.id}
              gap={gap}
              index={index}
              className="border-r border-b border-obsidian/14 dark:border-parchment/14"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
