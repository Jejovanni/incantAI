import React, { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { IncantLogo } from './BrandMark';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenAuth: (mode: 'signin' | 'getstarted') => void;
  onLaunchWorkspace: () => void;
  onNavigateHomeAndHash: (hash?: string) => void;
}

const NAV_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Use cases', href: '#use-cases' },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
];

export function Navbar({
  theme,
  onToggleTheme,
  onOpenAuth,
  onLaunchWorkspace,
  onNavigateHomeAndHash,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    event.preventDefault();
    setMobileOpen(false);
    onNavigateHomeAndHash(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-parchment/92 dark:bg-obsidian/92 backdrop-blur-md border-b border-obsidian/10 dark:border-parchment/10'
          : 'bg-parchment dark:bg-obsidian border-b border-transparent'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-6 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Custom INCANT Horizontal Logo */}
        <a
          href="/"
          onClick={(e) => handleAnchorClick(e, '#top')}
          aria-label="INCANT Home"
          className="inline-flex items-center shrink-0 whitespace-nowrap py-2 text-obsidian dark:text-parchment hover:opacity-80 transition-opacity"
        >
          <IncantLogo size="sm" />
        </a>

        {/* Zone 2: Clean Single-Line Editorial Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-9"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              onClick={(e) => handleAnchorClick(e, link.href)}
              className="text-sm text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 hover:after:w-full after:bg-obsidian dark:after:bg-parchment after:transition-[width] after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme + Sign in + Get started */}
        <div className="hidden md:flex items-center gap-4 lg:gap-5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'light'
                ? 'Switch to Obsidian dark theme'
                : 'Switch to Parchment light theme'
            }
            title={theme === 'light' ? 'Dark theme' : 'Light theme'}
            className="w-9 h-9 inline-flex items-center justify-center text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment border border-obsidian/14 dark:border-parchment/16 rounded-sm transition-colors cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="text-sm text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-1"
          >
            Sign in
          </button>

          <button
            type="button"
            onClick={onLaunchWorkspace}
            className="px-4 py-2 text-sm font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian hover:opacity-88 transition-opacity rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get started
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'light'
                ? 'Switch to Obsidian dark theme'
                : 'Switch to Parchment light theme'
            }
            className="w-10 h-10 inline-flex items-center justify-center text-obsidian dark:text-parchment"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="w-10 h-10 inline-flex items-center justify-center text-obsidian dark:text-parchment"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-obsidian/10 dark:border-parchment/10 bg-parchment dark:bg-obsidian px-6 py-6">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col divide-y divide-obsidian/8 dark:divide-parchment/8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className="py-3.5 text-base text-obsidian dark:text-parchment"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-6 pt-5 border-t border-obsidian/10 dark:border-parchment/10 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('signin');
              }}
              className="w-full py-3 text-sm text-obsidian dark:text-parchment border border-obsidian/20 dark:border-parchment/20 rounded-sm"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLaunchWorkspace();
              }}
              className="w-full py-3 text-sm font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian rounded-sm"
            >
              Get started
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
