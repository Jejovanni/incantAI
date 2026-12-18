import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  IncantAppIcon,
  IncantLogo,
  IncantSymbol,
  IncantWordmark,
} from './BrandMark';

type SpecimenMode = 'light' | 'dark' | 'monochrome';

interface PaletteToken {
  name: string;
  hex: string;
  role: string;
  share: string;
}

interface IdentitySpecimenSectionProps {
  onBackToHome: () => void;
}

const PALETTE_TOKENS: PaletteToken[] = [
  { name: 'Obsidian', hex: '#171817', role: 'Primary dark', share: '35%' },
  { name: 'Parchment', hex: '#F3F0E8', role: 'Primary light', share: '35%' },
  { name: 'Ash', hex: '#858783', role: 'Supporting neutral', share: '20%' },
  { name: 'Sage', hex: '#A9B49A', role: 'Secondary accent', share: '6%' },
  { name: 'Muted Iris', hex: '#B9A5D4', role: 'Minor accent', share: '2%' },
  { name: 'Antique Gold', hex: '#C5A66A', role: 'Minor accent', share: '2%' },
];

export function IdentitySpecimenSection({
  onBackToHome,
}: IdentitySpecimenSectionProps) {
  const [mode, setMode] = useState<SpecimenMode>('light');

  const isDarkCanvas = mode === 'dark';
  const isMono = mode === 'monochrome';
  const canvasClasses = isDarkCanvas
    ? 'bg-obsidian text-parchment border-parchment/14'
    : 'bg-parchment text-obsidian border-obsidian/14';
  const mutedText = isDarkCanvas ? 'text-ash-soft' : 'text-ash-muted';
  const cellBorder = isDarkCanvas ? 'border-parchment/12' : 'border-obsidian/12';

  return (
    <section
      id="identity"
      className="py-14 sm:py-20 lg:py-24 border-b border-obsidian/10 dark:border-parchment/10 bg-parchment-elevated dark:bg-obsidian-elevated"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="mb-10">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackToHome();
            }}
            className="inline-flex items-center gap-2 font-mono text-xs text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to INCANT
          </a>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.06em] text-sage-deep dark:text-sage mb-4">
              Identity system · Quiet alchemy
            </p>
            <h1 className="font-display text-[clamp(2rem,3.8vw,3.35rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              The mark of precision language.
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-[1.65] text-ash-muted dark:text-ash-soft max-w-xl">
              An open calligraphic arc representing natural thought crosses an
              architectural threshold and resolves into three metered strokes —
              paired with custom-drawn INCANT letterforms engineered for
              small-scale clarity.
            </p>
          </div>

          <div
            role="group"
            aria-label="Inspect logo surface variants"
            className="inline-flex self-start lg:self-auto border border-obsidian/16 dark:border-parchment/16 rounded-sm p-0.5 bg-parchment dark:bg-obsidian"
          >
            {(['light', 'dark', 'monochrome'] as SpecimenMode[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                className={`px-3.5 py-2 text-xs font-mono capitalize transition-colors rounded-sm cursor-pointer whitespace-nowrap ${
                  mode === item
                    ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                    : 'text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* 6 Logo Identity Deliverables Grid */}
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 border ${canvasClasses} transition-colors duration-200`}
        >
          {/* 01 Primary Wordmark */}
          <div
            className={`lg:col-span-6 p-7 sm:p-9 border-b lg:border-r ${cellBorder} flex flex-col justify-between min-h-[190px]`}
          >
            <span className={`font-mono text-[11px] ${mutedText}`}>
              01 · Primary custom wordmark
            </span>
            <div className="py-6">
              <IncantWordmark
                height={32}
                surface={isDarkCanvas ? 'dark' : 'light'}
              />
            </div>
            <span className={`font-mono text-[11px] ${mutedText}`}>
              Bespoke optical kerning · Sheared C aperture · Detached A crossbar
            </span>
          </div>

          {/* 02 Horizontal Combination */}
          <div
            className={`lg:col-span-6 p-7 sm:p-9 border-b ${cellBorder} flex flex-col justify-between min-h-[190px]`}
          >
            <span className={`font-mono text-[11px] ${mutedText}`}>
              02 · Horizontal logo lockup
            </span>
            <div className="py-6">
              <IncantLogo
                size="lg"
                surface={isDarkCanvas ? 'dark' : 'light'}
                monochrome={isMono}
              />
            </div>
            <span className={`font-mono text-[11px] ${mutedText}`}>
              Primary navigation & editorial signature lockup
            </span>
          </div>

          {/* 03 Independent Secondary Symbol */}
          <div
            className={`lg:col-span-4 p-7 sm:p-9 border-b lg:border-b-0 md:border-r ${cellBorder} flex flex-col justify-between min-h-[180px]`}
          >
            <span className={`font-mono text-[11px] ${mutedText}`}>
              03 · Independent symbol
            </span>
            <div className="py-5 flex items-end gap-7">
              <IncantSymbol
                size={52}
                surface={isDarkCanvas ? 'dark' : 'light'}
                monochrome={isMono}
              />
              <IncantSymbol
                size={28}
                surface={isDarkCanvas ? 'dark' : 'light'}
                monochrome={isMono}
              />
              <IncantSymbol
                size={16}
                surface={isDarkCanvas ? 'dark' : 'light'}
                monochrome={isMono}
              />
            </div>
            <span className={`font-mono text-[11px] ${mutedText}`}>
              Verified at 52px, 28px & 16px micro-scale
            </span>
          </div>

          {/* 04 Light, Dark & Monochrome Comparison */}
          <div
            className={`lg:col-span-4 p-7 sm:p-9 border-b lg:border-b-0 lg:border-r ${cellBorder} flex flex-col justify-between min-h-[180px]`}
          >
            <span className={`font-mono text-[11px] ${mutedText}`}>
              04 · Surface & monochrome polarity
            </span>
            <div className="py-4 grid grid-cols-2 gap-3">
              <div className="p-4 bg-parchment border border-obsidian/15 flex items-center justify-center">
                <IncantLogo size="sm" surface="light" />
              </div>
              <div className="p-4 bg-obsidian border border-parchment/15 flex items-center justify-center">
                <IncantLogo size="sm" surface="dark" />
              </div>
              <div className="col-span-2 p-3.5 bg-parchment-subtle border border-obsidian/15 flex items-center justify-center">
                <IncantLogo size="sm" surface="light" monochrome />
              </div>
            </div>
            <span className={`font-mono text-[11px] ${mutedText}`}>
              Parchment · Obsidian · 1-ink monochrome
            </span>
          </div>

          {/* 05 Favicon & App Icon */}
          <div className="lg:col-span-4 p-7 sm:p-9 flex flex-col justify-between min-h-[180px]">
            <span className={`font-mono text-[11px] ${mutedText}`}>
              05 · Favicon & app icons
            </span>
            <div className="py-5 flex items-end gap-4">
              <IncantAppIcon size={52} variant="obsidian" />
              <IncantAppIcon size={40} variant="parchment" />
              <IncantAppIcon size={28} variant="monochrome" />
              <IncantAppIcon size={18} variant="obsidian" />
            </div>
            <span className={`font-mono text-[11px] ${mutedText}`}>
              Active browser favicon & touch icon suite
            </span>
          </div>
        </div>

        {/* Palette & Typography Colophon Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-t border-l border-obsidian/12 dark:border-parchment/12">
          {PALETTE_TOKENS.map((token) => (
            <div
              key={token.name}
              className="p-4 border-r border-b border-obsidian/12 dark:border-parchment/12 bg-parchment dark:bg-obsidian flex flex-col gap-3"
            >
              <div
                className="h-7 w-full border border-obsidian/12 dark:border-parchment/15"
                style={{ backgroundColor: token.hex }}
              />
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-obsidian dark:text-parchment">
                    {token.name}
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-ash-muted dark:text-ash-soft">
                    {token.share}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-ash-muted dark:text-ash-soft mt-0.5">
                  {token.hex}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
