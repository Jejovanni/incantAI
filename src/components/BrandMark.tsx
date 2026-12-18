import React from 'react';

export type BrandSurface = 'auto' | 'light' | 'dark';

interface SymbolProps {
  className?: string;
  monochrome?: boolean;
  surface?: BrandSurface;
  size?: number;
}

/**
 * The INCANT Threshold Symbol
 * An open calligraphic arc (natural human thought) crossing a vertical architectural
 * threshold rule and resolving into three metered structural bars (AI-ready precision).
 */
export function IncantSymbol({
  className = '',
  monochrome = false,
  surface = 'auto',
  size = 28,
}: SymbolProps) {
  const strokeColor =
    surface === 'light'
      ? '#171817'
      : surface === 'dark'
        ? '#F3F0E8'
        : 'currentColor';

  const accentColor = monochrome
    ? strokeColor
    : surface === 'light'
      ? '#4E5E43'
      : surface === 'dark'
        ? '#A9B49A'
        : 'var(--incant-mark-accent, #A9B49A)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Natural expression arc */}
      <path
        d="M13 5.5C7.6 6.8 4.2 10.9 4.2 16C4.2 21.1 7.6 25.2 13 26.5"
        stroke={strokeColor}
        strokeWidth="2.1"
        strokeLinecap="square"
      />
      {/* Architectural threshold rule */}
      <rect x="15.6" y="4.5" width="2.1" height="23" fill={strokeColor} />
      {/* Resolved structured clauses */}
      <rect x="20.4" y="7.8" width="7.4" height="2.1" fill={strokeColor} />
      <rect x="20.4" y="14.95" width="5.2" height="2.1" fill={accentColor} />
      <rect x="20.4" y="22.1" width="7.4" height="2.1" fill={strokeColor} />
    </svg>
  );
}

interface WordmarkProps {
  className?: string;
  surface?: BrandSurface;
  height?: number;
}

/**
 * Custom Original INCANT Wordmark
 * Bespoke vector letterforms with optical kerning, sheared C aperture echoing the symbol arc,
 * detached precision crossbar inside A, and architectural flared terminals on I and T.
 */
export function IncantWordmark({
  className = '',
  surface = 'auto',
  height = 18,
}: WordmarkProps) {
  const color =
    surface === 'light'
      ? '#171817'
      : surface === 'dark'
        ? '#F3F0E8'
        : 'currentColor';

  const width = Math.round((172 / 24) * height);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 172 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="INCANT"
    >
      {/* I — architectural pillar with delicate bracketed serifs */}
      <path
        d="M2.5 2H11.5V3.5H8.05V20.5H11.5V22H2.5V20.5H5.95V3.5H2.5V2Z"
        fill={color}
      />
      {/* N — crisp mitered diagonal */}
      <path
        d="M23 22V2H25.3L41.9 19.3V2H44V22H41.7L25.1 4.7V22H23Z"
        fill={color}
      />
      {/* C — classical open arc with sheared flat terminals */}
      <path
        d="M72.9 6A9 9 0 1 0 72.9 18"
        stroke={color}
        strokeWidth="2.15"
        strokeLinecap="butt"
      />
      {/* A — precision apex with detached horizontal bar */}
      <path
        d="M84.2 22L94.3 2H96.7L106.8 22H104.4L95.5 4.4L86.6 22H84.2Z"
        fill={color}
      />
      <rect x="91.4" y="15.2" width="8.2" height="1.9" fill={color} />
      {/* N — matching optical proportion */}
      <path
        d="M117 22V2H119.3L135.9 19.3V2H138V22H135.7L119.1 4.7V22H117Z"
        fill={color}
      />
      {/* T — poised crossbar with fine editorial spurs and base serif */}
      <path
        d="M148 5.2V2H169V5.2H167.4V3.8H159.55V20.5H162.4V22H154.6V20.5H157.45V3.8H149.6V5.2H148Z"
        fill={color}
      />
    </svg>
  );
}

interface HorizontalLogoProps {
  className?: string;
  monochrome?: boolean;
  surface?: BrandSurface;
  size?: 'sm' | 'md' | 'lg';
}

export function IncantLogo({
  className = '',
  monochrome = false,
  surface = 'auto',
  size = 'md',
}: HorizontalLogoProps) {
  const symbolSize = size === 'sm' ? 20 : size === 'lg' ? 30 : 24;
  const wordmarkHeight = size === 'sm' ? 13 : size === 'lg' ? 20 : 15;
  const gap = size === 'sm' ? 'gap-2.5' : size === 'lg' ? 'gap-3.5' : 'gap-3';

  return (
    <span
      className={`inline-flex items-center ${gap} [--incant-mark-accent:#4E5E43] dark:[--incant-mark-accent:#A9B49A] ${className}`}
    >
      <IncantSymbol size={symbolSize} monochrome={monochrome} surface={surface} />
      <IncantWordmark height={wordmarkHeight} surface={surface} />
    </span>
  );
}

interface AppIconProps {
  size?: number;
  variant?: 'obsidian' | 'parchment' | 'monochrome';
  className?: string;
}

/**
 * Favicon & App Icon deliverable — legibility-calibrated square mark
 */
export function IncantAppIcon({
  size = 48,
  variant = 'obsidian',
  className = '',
}: AppIconProps) {
  const bg =
    variant === 'parchment'
      ? '#F3F0E8'
      : variant === 'monochrome'
        ? '#171817'
        : '#171817';
  const stroke = variant === 'parchment' ? '#171817' : '#F3F0E8';
  const accent =
    variant === 'monochrome'
      ? '#F3F0E8'
      : variant === 'parchment'
        ? '#4E5E43'
        : '#A9B49A';
  const border =
    variant === 'parchment' ? 'rgba(23,24,23,0.14)' : 'rgba(243,240,232,0.12)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`INCANT app icon (${variant})`}
    >
      <rect width="48" height="48" rx="10" fill={bg} />
      <rect
        x="0.5"
        y="0.5"
        width="47"
        height="47"
        rx="9.5"
        stroke={border}
      />
      <path
        d="M20.2 11.2C13.1 12.9 8.8 18 8.8 24C8.8 30 13.1 35.1 20.2 36.8"
        stroke={stroke}
        strokeWidth="2.9"
        strokeLinecap="square"
      />
      <rect x="23.6" y="10" width="2.9" height="28" fill={stroke} />
      <rect x="29.8" y="13.8" width="9.4" height="2.9" fill={stroke} />
      <rect x="29.8" y="22.55" width="6.8" height="2.9" fill={accent} />
      <rect x="29.8" y="31.3" width="9.4" height="2.9" fill={stroke} />
    </svg>
  );
}
