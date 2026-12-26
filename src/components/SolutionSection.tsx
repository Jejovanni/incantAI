import React from 'react';
import { PROCESS_STAGES } from '../data/incantData';

export function SolutionSection() {
  return (
    <section
      id="how-it-works"
      className="py-18 sm:py-26 lg:py-30 border-b border-obsidian/10 dark:border-parchment/10 bg-parchment-elevated dark:bg-obsidian-elevated"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.06em] text-sage-deep dark:text-sage mb-4">
              How INCANT works
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.9vw,3.4rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              Meet the missing layer between you and AI.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-[1.65] text-ash-muted dark:text-ash-soft max-w-md">
              Follow one real request —{' '}
              <span className="text-obsidian dark:text-parchment">
                SMB-safe pricing restructuring
              </span>{' '}
              — as it moves cleanly from everyday phrasing to an AI-ready brief.
            </p>
          </div>
        </div>

        {/* Clean Static 3-Stage Editorial Progression: Express -> Interpret -> Translate */}
        <ol className="grid grid-cols-1 lg:grid-cols-3 border-t border-l border-obsidian/14 dark:border-parchment/14">
          {PROCESS_STAGES.map((stage, idx) => (
            <li
              key={stage.number}
              className="p-6 sm:p-8 border-r border-b border-obsidian/14 dark:border-parchment/14 bg-parchment dark:bg-obsidian flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-obsidian/10 dark:border-parchment/10">
                  <span className="font-mono text-xs tabular-nums text-sage-deep dark:text-sage">
                    {stage.number}
                  </span>
                  <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft">
                    {idx < PROCESS_STAGES.length - 1
                      ? `Next: ${PROCESS_STAGES[idx + 1].name} →`
                      : 'AI-ready output'}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-[1.65rem] sm:text-3xl leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
                  {stage.name}
                </h3>

                <p className="mt-2.5 text-sm sm:text-[0.95rem] font-medium text-obsidian/88 dark:text-parchment/88">
                  {stage.summary}
                </p>

                <p className="mt-3 text-sm leading-[1.65] text-ash-muted dark:text-ash-soft">
                  {stage.detail}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-obsidian/10 dark:border-parchment/10">
                <p className="font-mono text-[11px] text-sage-deep dark:text-sage mb-2.5">
                  {stage.traceLabel}
                </p>
                <div className="space-y-2">
                  {stage.traceContent.map((line, lineIndex) => (
                    <p
                      key={line}
                      className={
                        idx === 0 && lineIndex === 0
                          ? 'font-display text-xl leading-[1.2] tracking-[0.01em] text-obsidian dark:text-parchment'
                          : idx === 2
                            ? 'text-sm leading-[1.65] text-obsidian dark:text-parchment'
                            : 'font-mono text-xs leading-[1.65] text-obsidian/84 dark:text-parchment/84'
                      }
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>

        {/* Why Not Just Ask ChatGPT Comparison */}
        <div className="mt-14 sm:mt-16 pt-12 sm:pt-14 border-t border-obsidian/12 dark:border-parchment/12">
          <div className="max-w-2xl mb-8 sm:mb-10">
            <p className="font-mono text-xs tracking-[0.06em] text-sage-deep dark:text-sage mb-3">
              Why INCANT
            </p>
            <h3 className="font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              Why not just ask ChatGPT to improve your prompt?
            </h3>
          </div>

          <div className="border-t border-l border-obsidian/14 dark:border-parchment/14 bg-parchment dark:bg-obsidian">
            {/* Desktop column headers */}
            <div className="hidden md:grid md:grid-cols-12 border-b border-obsidian/14 dark:border-parchment/14 bg-parchment-elevated dark:bg-obsidian-elevated font-mono text-[11px]">
              <div className="md:col-span-3 p-4 border-r border-obsidian/14 dark:border-parchment/14 text-ash-muted dark:text-ash-soft">
                Dimension
              </div>
              <div className="md:col-span-4 p-4 border-r border-obsidian/14 dark:border-parchment/14 text-ash-muted dark:text-ash-soft">
                Asking AI directly
              </div>
              <div className="md:col-span-5 p-4 border-r border-obsidian/14 dark:border-parchment/14 text-sage-deep dark:text-sage">
                Using INCANT
              </div>
            </div>

            {[
              {
                dimension: 'Missing details',
                direct: 'Guesses silently and fills gaps behind the scenes.',
                incant:
                  'Asks targeted follow-up questions (Deep) or flags every unconfirmed assumption separately (Quick).',
              },
              {
                dimension: 'Scope discipline',
                direct:
                  'Pads simple ideas with filler, extra deliverables and invented requirements.',
                incant:
                  'Keeps scope proportional and guards against losing your explicit requirements.',
              },
              {
                dimension: 'Domain expertise',
                direct: 'Drops specialist jargon without context or definitions.',
                incant:
                  'Applies accurate industry framing and explains every domain term in a built-in Glossary.',
              },
              {
                dimension: 'Cross-tool portability',
                direct: 'Outputs one generic chat-style rewrite.',
                incant:
                  'Adapts cleanly for ChatGPT, Claude, Gemini or Cursor without distorting your goal.',
              },
            ].map((row) => (
              <div
                key={row.dimension}
                className="grid grid-cols-1 md:grid-cols-12 border-b border-obsidian/14 dark:border-parchment/14"
              >
                <div className="md:col-span-3 p-4 sm:p-5 md:border-r border-obsidian/12 dark:border-parchment/12 font-medium text-sm text-obsidian dark:text-parchment">
                  {row.dimension}
                </div>
                <div className="md:col-span-4 px-4 pb-3 md:p-5 md:border-r border-obsidian/12 dark:border-parchment/12 text-sm leading-relaxed text-ash-muted dark:text-ash-soft">
                  <span className="md:hidden block font-mono text-[10.5px] mb-1 opacity-80">
                    Asking AI directly
                  </span>
                  {row.direct}
                </div>
                <div className="md:col-span-5 px-4 pb-5 md:p-5 md:border-r border-obsidian/14 dark:border-parchment/14 text-sm leading-relaxed text-obsidian dark:text-parchment bg-sage/[0.06] dark:bg-sage/[0.05]">
                  <span className="md:hidden block font-mono text-[10.5px] text-sage-deep dark:text-sage mb-1">
                    Using INCANT
                  </span>
                  {row.incant}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
