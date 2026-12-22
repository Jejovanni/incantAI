import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { IncantSymbol } from './BrandMark';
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
      className="border-b border-obsidian/10 dark:border-parchment/10"
    >
      {/* Consequential Full-Bleed Editorial Banner */}
      <div className="relative min-h-[76vh] sm:min-h-[82vh] lg:min-h-[86vh] w-full overflow-hidden bg-[#1D3546] text-[#F3F0E8] flex items-center">
        {/* Atmospheric Dusk Sky & Prismatic Diffusion Layers */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(155deg, #162B3D 0%, #24485E 26%, #3A647A 50%, #587D8C 72%, #2B4552 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(62% 55% at 62% 72%, rgba(226, 174, 152, 0.72) 0%, rgba(185, 165, 212, 0.42) 38%, rgba(58, 100, 122, 0) 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(50% 48% at 72% 48%, rgba(235, 185, 164, 0.56) 0%, rgba(185, 165, 212, 0.28) 44%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(46% 36% at 44% 88%, rgba(214, 154, 72, 0.85) 0%, rgba(197, 166, 106, 0.5) 38%, rgba(169, 180, 154, 0.24) 64%, transparent 82%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(52% 24% at 8% 100%, rgba(218, 232, 232, 0.78) 0%, rgba(169, 180, 154, 0.35) 38%, transparent 72%)',
          }}
        />

        {/* Soft Organic Ridge Silhouette (Bottom-Right) with Chromatic Crest */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 820"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id="incant-ridge-glow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#C5A66A" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#E4A98E" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#B9A5D4" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="incant-ridge-fill" x1="0.2" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor="#1B2216" />
              <stop offset="45%" stopColor="#11170E" />
              <stop offset="100%" stopColor="#090D08" />
            </linearGradient>
            <filter id="incant-crest-blur" x="-10%" y="-20%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="20" />
            </filter>
            <filter id="incant-hero-grain">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.82"
                numOctaves="2"
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>

          {/* Soft backlit chromatic mist along ridge crest */}
          <path
            d="M280 820 C360 725 450 610 560 582 C680 552 760 660 880 612 C1020 556 1210 385 1440 315 L1440 820 Z"
            fill="url(#incant-ridge-glow)"
            filter="url(#incant-crest-blur)"
            opacity="0.7"
          />

          {/* Matte dark organic silhouette */}
          <path
            d="M245 820 C335 735 425 632 548 594 C668 558 752 678 885 628 C1040 570 1225 400 1440 330 L1440 820 Z"
            fill="url(#incant-ridge-fill)"
          />
          <path
            d="M735 820 C880 695 1040 520 1215 415 C1305 362 1380 332 1440 320 L1440 820 Z"
            fill="#0A0E09"
            opacity="0.88"
          />
        </svg>

        {/* Fine Analog Film Grain Texture */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.09] mix-blend-overlay"
        >
          <filter id="incant-grain-layer">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#incant-grain-layer)" />
        </svg>

        {/* Architectural Threshold Geometry (distinctly echoing INCANT's Symbol) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Vertical architectural threshold meridian */}
          <line
            x1="864"
            y1="0"
            x2="864"
            y2="820"
            stroke="#F3F0E8"
            strokeOpacity="0.16"
            strokeWidth="1"
          />

          {/* Lower horizon hairline */}
          <line
            x1="0"
            y1="610"
            x2="1440"
            y2="610"
            stroke="#F3F0E8"
            strokeOpacity="0.12"
            strokeWidth="1"
          />

          {/* Gentle calligraphic arc entering from upper-left toward the threshold */}
          <path
            d="M-40 120 C240 40 590 135 864 385"
            fill="none"
            stroke="#F3F0E8"
            strokeOpacity="0.34"
            strokeWidth="1.2"
          />

          {/* Three subtle metered clause bars emerging right of the threshold */}
          <line
            x1="896"
            y1="252"
            x2="1280"
            y2="252"
            stroke="#F3F0E8"
            strokeOpacity="0.22"
            strokeWidth="1.25"
          />
          <line
            x1="896"
            y1="385"
            x2="1150"
            y2="385"
            stroke="#A9B49A"
            strokeOpacity="0.58"
            strokeWidth="1.5"
          />
          <line
            x1="896"
            y1="518"
            x2="1340"
            y2="518"
            stroke="#F3F0E8"
            strokeOpacity="0.22"
            strokeWidth="1.25"
          />
        </svg>

        {/* Left-Anchored Editorial Lockup */}
        <div className="relative z-10 w-full max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-10 py-20 sm:py-24">
          <div className="max-w-[720px]">
            <div className="inline-flex items-center gap-3 mb-7 sm:mb-8">
              <IncantSymbol size={22} surface="dark" />
              <span className="font-mono text-[11.5px] tracking-[0.14em] uppercase text-[#F3F0E8]/78">
                INCANT · Intent Translation
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.75rem,5.8vw,4.9rem)] leading-[1.06] tracking-[0.005em] text-[#F3F0E8]">
              You know what you mean.
              <br />
              <span className="italic text-[#F3F0E8]/92">
                We’ll find the words.
              </span>
            </h1>

            <p className="mt-6 text-[15.5px] sm:text-[17px] leading-[1.6] text-[#F3F0E8]/80 max-w-[46ch]">
              Turn ordinary thoughts into specialist-grade AI instructions—with
              the right domain framing and terminology, without needing to know
              the jargon first.
            </p>

            <div className="mt-8 sm:mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onTryIncant()}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium bg-[#F3F0E8] text-[#171817] hover:bg-white transition-colors rounded-sm whitespace-nowrap cursor-pointer"
              >
                <span>Start translating</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#hero-example"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm text-[#F3F0E8]/88 border border-[#F3F0E8]/28 hover:border-[#F3F0E8]/65 rounded-sm transition-colors whitespace-nowrap"
              >
                See an example
              </a>

              <span className="font-mono text-[11.5px] text-[#F3F0E8]/65 sm:ml-1">
                Open beta · No signup
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Product Transformation Centrepiece */}
      <div
        id="hero-example"
        className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20 lg:py-22"
      >
        <div>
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
