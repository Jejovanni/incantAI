import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ExperienceMode } from '../data/incantData';

interface ExperiencesSectionProps {
  onSelectModeInStudio: (mode: ExperienceMode) => void;
}

export function ExperiencesSection({
  onSelectModeInStudio,
}: ExperiencesSectionProps) {
  return (
    <section
      id="features"
      className="py-18 sm:py-26 lg:py-30 border-b border-obsidian/10 dark:border-parchment/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-16">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.06em] text-ash-muted dark:text-ash-soft mb-4">
              Two speeds of precision
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.9vw,3.4rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              Simple when you need it.{' '}
              <span className="italic">Thorough when it matters.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-[1.65] text-ash-muted dark:text-ash-soft max-w-md">
              Not every request warrants a ten-page specification. INCANT scales
              from a single crisp sentence to a structured architectural brief.
            </p>
          </div>
        </div>

        {/* Asymmetric Two-Column Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-obsidian/14 dark:border-parchment/14">
          {/* QUICK — 5 columns */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-obsidian/14 dark:border-parchment/14 flex flex-col justify-between bg-parchment dark:bg-obsidian">
            <div>
              <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-obsidian/10 dark:border-parchment/10">
                <h3 className="font-display text-3xl text-obsidian dark:text-parchment">
                  Quick
                </h3>
                <span className="font-mono text-xs text-ash-muted dark:text-ash-soft">
                  Single-pass clarity
                </span>
              </div>

              <p className="mt-6 text-base leading-[1.65] text-obsidian/85 dark:text-parchment/85">
                Immediate translation of straightforward ideas. Turn a rough
                thought into clean, specific language in one step without
                friction.
              </p>

              <div className="mt-8 pt-6 border-t border-obsidian/10 dark:border-parchment/10 space-y-5">
                <div>
                  <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mb-1.5">
                    Input
                  </p>
                  <p className="text-sm italic text-ash-muted dark:text-ash-soft">
                    “Draft a polite follow-up asking a client for overdue
                    feedback without sounding pushy.”
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[11px] text-sage-deep dark:text-sage mb-1.5">
                    Quick output
                  </p>
                  <p className="text-sm leading-[1.65] text-obsidian dark:text-parchment">
                    Compose a concise, warm client follow-up requesting
                    stakeholder review on the pending deliverable, proposing a
                    clear decision date while preserving collaborative goodwill
                    and avoiding passive-aggressive phrasing.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-5 border-t border-obsidian/10 dark:border-parchment/10">
              <button
                type="button"
                onClick={() => onSelectModeInStudio('quick')}
                className="inline-flex items-center gap-2 text-sm font-medium text-obsidian dark:text-parchment hover:text-sage-deep dark:hover:text-sage transition-colors cursor-pointer"
              >
                Try Quick mode in studio
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* DEEP — 7 columns */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-parchment-elevated dark:bg-obsidian-elevated">
            <div>
              <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-obsidian/10 dark:border-parchment/10">
                <h3 className="font-display text-3xl text-obsidian dark:text-parchment">
                  Deep
                </h3>
                <span className="font-mono text-xs text-sage-deep dark:text-sage">
                  Clarification · Terminology · Full Spec
                </span>
              </div>

              <p className="mt-6 text-base leading-[1.65] text-obsidian/85 dark:text-parchment/85 max-w-xl">
                Contextual clarification, professional terminology and
                comprehensive specifications for complex requests — surfacing
                the decisions that determine whether AI succeeds.
              </p>

              {/* Static Deep Specification Specimen */}
              <div className="mt-8 pt-6 border-t border-obsidian/10 dark:border-parchment/10 space-y-4">
                <div>
                  <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mb-1.5">
                    01 · Input
                  </p>
                  <p className="text-sm italic text-ash-muted dark:text-ash-soft">
                    “Check if we have enough cash to hire three engineers before
                    our next funding round.”
                  </p>
                </div>

                {/* Visible follow-up clarification step */}
                <div className="p-4 border border-sage-deep/25 dark:border-sage/30 bg-sage/[0.06] dark:bg-sage/[0.05] space-y-2.5">
                  <p className="font-mono text-[11px] text-sage-deep dark:text-sage">
                    02 · Follow-up questions INCANT asks
                  </p>
                  <div className="space-y-2 text-xs sm:text-[13px] leading-snug text-obsidian/88 dark:text-parchment/88">
                    <p>
                      <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mr-1.5">
                        Q1:
                      </span>
                      Are these 3 hires net-new headcount or replacing
                      contractors?{' '}
                      <span className="font-mono text-[11px] text-sage-deep dark:text-sage">
                        → Net-new full-time hires
                      </span>
                    </p>
                    <p>
                      <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mr-1.5">
                        Q2:
                      </span>
                      Should the forecast include a conservative downside
                      revenue case?{' '}
                      <span className="font-mono text-[11px] text-sage-deep dark:text-sage">
                        → Base + downside scenarios
                      </span>
                    </p>
                  </div>
                </div>

                <div className="p-5 border border-obsidian/12 dark:border-parchment/12 bg-parchment dark:bg-obsidian font-mono text-xs sm:text-[13px] leading-[1.75] text-obsidian dark:text-parchment space-y-2.5">
                  <p className="text-ash-muted dark:text-ash-soft">
                    03 · Deep specification excerpt · Runway Sensitivity Model
                  </p>
                  <p>
                    Construct an 18-month cash-runway forecast incorporating
                    fully burdened engineering payroll, 90-day onboarding ramp
                    lag, base vs. downside revenue variance and a 4-month
                    minimum liquidity buffer prior to Series A close.
                  </p>
                  <p className="text-xs text-iris-deep dark:text-iris pt-2 border-t border-obsidian/8 dark:border-parchment/8">
                    Terminology applied: Fully burdened payroll · Ramp-lag
                    amortization · Minimum liquidity buffer
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-5 border-t border-obsidian/10 dark:border-parchment/10 flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono text-xs text-ash-muted dark:text-ash-soft">
                Requirements · Constraints · Assumptions · Domain Lexicon
              </span>
              <button
                type="button"
                onClick={() => onSelectModeInStudio('deep')}
                className="inline-flex items-center gap-2 text-sm font-medium text-obsidian dark:text-parchment hover:text-sage-deep dark:hover:text-sage transition-colors cursor-pointer"
              >
                Explore Deep mode in studio
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
