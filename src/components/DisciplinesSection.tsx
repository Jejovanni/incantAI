import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DISCIPLINES, DisciplineItem } from '../data/incantData';

interface DisciplinesSectionProps {
  onLoadDisciplineInStudio: (discipline: DisciplineItem) => void;
}

export function DisciplinesSection({
  onLoadDisciplineInStudio,
}: DisciplinesSectionProps) {
  const [selectedId, setSelectedId] = useState(DISCIPLINES[0].id);
  const activeDiscipline =
    DISCIPLINES.find((d) => d.id === selectedId) ?? DISCIPLINES[0];

  return (
    <section
      id="use-cases"
      className="py-20 sm:py-28 lg:py-32 border-b border-obsidian/10 dark:border-parchment/10 bg-parchment-elevated dark:bg-obsidian-elevated"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-16">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.06em] text-ash-muted dark:text-ash-soft mb-4">
              Universal across disciplines
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.9vw,3.4rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              Whatever you’re trying to do, start with what you know.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-[1.65] text-ash-muted dark:text-ash-soft max-w-md">
              Built for founders, analysts, educators, designers, engineers and
              everyday thinkers — not only software developers. Select any
              discipline to inspect how INCANT translates everyday intent.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Refined Typographic 10-Discipline Index */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border-t border-l border-obsidian/14 dark:border-parchment/14">
            {DISCIPLINES.map((discipline) => {
              const isSelected = discipline.id === activeDiscipline.id;
              return (
                <button
                  key={discipline.id}
                  type="button"
                  onClick={() => setSelectedId(discipline.id)}
                  aria-pressed={isSelected}
                  className={`text-left p-5 sm:p-6 border-r border-b border-obsidian/14 dark:border-parchment/14 transition-colors cursor-pointer flex items-baseline justify-between gap-4 ${
                    isSelected
                      ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian'
                      : 'bg-parchment dark:bg-obsidian text-obsidian dark:text-parchment hover:bg-parchment-subtle/60 dark:hover:bg-obsidian-subtle/70'
                  }`}
                >
                  <span className="font-display text-xl sm:text-[1.4rem] leading-tight">
                    {discipline.name}
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isSelected
                        ? 'text-sage dark:text-sage-deep'
                        : 'text-ash-muted dark:text-ash-soft'
                    }`}
                  >
                    {discipline.index}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Discipline Translation Specimen */}
          <div className="lg:col-span-5 border border-obsidian/14 dark:border-parchment/14 bg-parchment dark:bg-obsidian p-6 sm:p-8 flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-obsidian/12 dark:border-parchment/12">
                <span className="font-mono text-xs text-sage-deep dark:text-sage">
                  {activeDiscipline.index} · {activeDiscipline.name}
                </span>
                <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft">
                  Specimen
                </span>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mb-2">
                    Ordinary thought
                  </p>
                  <p className="font-display text-2xl leading-[1.25] text-obsidian dark:text-parchment">
                    “{activeDiscipline.ordinaryThought}”
                  </p>
                </div>

                <div className="pt-5 border-t border-obsidian/10 dark:border-parchment/10">
                  <p className="font-mono text-[11px] text-sage-deep dark:text-sage mb-2">
                    INCANT translation
                  </p>
                  <p className="text-sm sm:text-[0.95rem] leading-[1.65] text-obsidian dark:text-parchment">
                    {activeDiscipline.incantTranslation}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-obsidian/10 dark:border-parchment/10 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft">
                {activeDiscipline.detectedContext}
              </span>
              <button
                type="button"
                onClick={() => onLoadDisciplineInStudio(activeDiscipline)}
                className="inline-flex items-center gap-1 text-xs font-medium text-obsidian dark:text-parchment hover:text-sage-deep dark:hover:text-sage transition-colors cursor-pointer"
              >
                Open in preview
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
