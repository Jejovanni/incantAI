import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  HERO_TRANSFORMATIONS,
  HeroTransformation,
  PhraseMapping,
} from '../data/incantData';

interface HeroSectionProps {
  onTryIncant: () => void;
  onOpenInWorkspace: (prompt: string) => void;
}

export function HeroSection({
  onTryIncant,
  onOpenInWorkspace,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [openClauseIndex, setOpenClauseIndex] = useState<number | null>(null);
  const popoverGroupRef = useRef<HTMLDivElement | null>(null);

  const current: HeroTransformation = HERO_TRANSFORMATIONS[activeIndex];

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        popoverGroupRef.current &&
        !popoverGroupRef.current.contains(event.target as Node)
      ) {
        setOpenClauseIndex(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenClauseIndex(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectExample = (nextIndex: number) => {
    setActiveIndex(nextIndex);
    setOpenClauseIndex(null);
  };

  const categoryAccent = (category: PhraseMapping['category']): string => {
    switch (category) {
      case 'domain':
        return 'text-sage-deep dark:text-sage';
      case 'requirement':
        return 'text-gold-deep dark:text-gold';
      case 'constraint':
        return 'text-iris-deep dark:text-iris';
    }
  };

  return (
    <section
      id="top"
      className="pt-12 pb-16 sm:pt-18 sm:pb-24 lg:pt-20 lg:pb-28 border-b border-obsidian/10 dark:border-parchment/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Editorial Hero Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.06em] text-ash-muted dark:text-ash-soft mb-4">
              Intent translation · The language behind the magic
            </p>
            <h1 className="font-display text-[clamp(2.25rem,5vw,4.6rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              You know what you mean.{' '}
              <span className="italic text-obsidian/88 dark:text-parchment/92">
                We’ll find the words.
              </span>
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-1.5 flex flex-col items-start gap-5">
            <p className="text-base leading-[1.6] text-ash-muted dark:text-ash-soft max-w-md">
              Turn ordinary thoughts into precise, professional instructions that
              help AI understand exactly what you want.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onTryIncant()}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian hover:opacity-88 transition-opacity rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try INCANT
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center px-4 py-3 text-sm text-obsidian dark:text-parchment border border-obsidian/20 dark:border-parchment/20 hover:border-obsidian/50 dark:hover:border-parchment/50 transition-colors rounded-sm whitespace-nowrap shrink-0"
              >
                See how it works
              </a>
            </div>
          </div>
        </div>

        {/* Interactive Product Transformation Centrepiece */}
        <div className="mt-11 sm:mt-14 lg:mt-16">
          {/* Example Switcher & Discipline Context */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-obsidian/14 dark:border-parchment/14">
            <div
              role="tablist"
              aria-label="Choose an intent transformation example"
              className="flex items-center gap-1.5 overflow-x-auto"
            >
              {HERO_TRANSFORMATIONS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectExample(idx)}
                    className={`px-3.5 py-2 text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 rounded-sm cursor-pointer ${
                      isActive
                        ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                        : 'text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment hover:bg-obsidian/[0.04] dark:hover:bg-parchment/[0.05]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-xs text-ash-muted dark:text-ash-soft hidden sm:inline">
              {current.discipline}
            </span>
          </div>

          {/* Architectural Two-Stage Folio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-x border-b border-obsidian/14 dark:border-parchment/14 bg-parchment-elevated dark:bg-obsidian-elevated">
            {/* Left: Original Human Thought */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-obsidian/12 dark:border-parchment/12">
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span className="font-mono text-xs text-ash-muted dark:text-ash-soft">
                    01 · Original thought
                  </span>
                  <span className="font-mono text-xs text-ash-muted dark:text-ash-soft">
                    Natural language
                  </span>
                </div>

                <blockquote className="font-display text-[clamp(1.5rem,2.4vw,2.25rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
                  “{current.originalThought}”
                </blockquote>
              </div>

              <p className="mt-7 pt-4 border-t border-obsidian/10 dark:border-parchment/10 text-xs text-ash-muted dark:text-ash-soft leading-relaxed">
                Unfiltered everyday phrasing — clear to the person thinking it,
                underspecified for an AI system.
              </p>
            </div>

            {/* Right: INCANT Translation + Compact Hover/Tap Clause Popovers */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-parchment dark:bg-obsidian">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <span className="font-mono text-xs text-sage-deep dark:text-sage">
                    02 · INCANT translation
                  </span>
                  <span className="font-mono text-xs text-ash-muted dark:text-ash-soft">
                    Formatted for {current.destination}
                  </span>
                </div>

                <p className="text-lg sm:text-xl lg:text-[1.45rem] leading-[1.48] font-normal text-obsidian dark:text-parchment">
                  {current.translation}
                </p>

                {/* Compact Clause-Inspection Popover Triggers */}
                <div
                  ref={popoverGroupRef}
                  className="relative mt-7 pt-5 border-t border-obsidian/10 dark:border-parchment/10"
                  onMouseLeave={() => setOpenClauseIndex(null)}
                >
                  {openClauseIndex !== null && current.mappings[openClauseIndex] && (
                    <div
                      id={`hero-clause-popover-${openClauseIndex}`}
                      role="tooltip"
                      className="absolute left-0 right-0 sm:right-auto sm:w-80 bottom-full mb-2 z-30 p-3.5 border border-obsidian/18 dark:border-parchment/18 bg-parchment-elevated dark:bg-obsidian-elevated text-left shadow-sm"
                    >
                      <p
                        className={`font-mono text-[10px] capitalize mb-1.5 ${categoryAccent(
                          current.mappings[openClauseIndex].category
                        )}`}
                      >
                        {current.mappings[openClauseIndex].category} shift
                      </p>
                      <p className="font-mono text-xs text-ash-muted dark:text-ash-soft">
                        “{current.mappings[openClauseIndex].raw}”
                      </p>
                      <p className="mt-1.5 text-xs sm:text-[13px] leading-snug text-obsidian dark:text-parchment">
                        → {current.mappings[openClauseIndex].translated}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
                    <span className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mr-1">
                      Inspect shifts:
                    </span>

                    {current.mappings.map((mapping, idx) => {
                      const isOpen = openClauseIndex === idx;
                      return (
                        <button
                          key={mapping.raw}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={
                            isOpen ? `hero-clause-popover-${idx}` : undefined
                          }
                          onMouseEnter={() => setOpenClauseIndex(idx)}
                          onFocus={() => setOpenClauseIndex(idx)}
                          onClick={() =>
                            setOpenClauseIndex((prev) =>
                              prev === idx ? null : idx
                            )
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono border rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                            isOpen
                              ? 'bg-obsidian text-parchment border-obsidian dark:bg-parchment dark:text-obsidian dark:border-parchment font-medium'
                              : 'border-obsidian/16 dark:border-parchment/18 text-obsidian dark:text-parchment hover:border-obsidian/45 dark:hover:border-parchment/45'
                          }`}
                        >
                          <span
                            className={
                              isOpen
                                ? 'text-sage dark:text-sage-deep'
                                : categoryAccent(mapping.category)
                            }
                          >
                            ·
                          </span>
                          <span className="capitalize">{mapping.category}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-4 border-t border-obsidian/10 dark:border-parchment/10 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-ash-muted dark:text-ash-soft">
                  Original intent preserved · Domain precision added
                </span>
                <button
                  type="button"
                  onClick={() => onOpenInWorkspace(current.originalThought)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-obsidian dark:text-parchment hover:text-sage-deep dark:hover:text-sage transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open in full studio
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
