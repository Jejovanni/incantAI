import React from 'react';
import { IncantLogo } from './BrandMark';

export type InfoSheetTopic = 'about' | 'privacy' | 'terms' | 'contact';

interface FooterProps {
  onOpenSheet: (topic: InfoSheetTopic) => void;
  onNavigateBrand: () => void;
  onNavigateHomeAndHash: (hash?: string) => void;
  onLaunchWorkspace?: () => void;
}

export function Footer({
  onOpenSheet,
  onNavigateBrand,
  onNavigateHomeAndHash,
  onLaunchWorkspace,
}: FooterProps) {
  const handleHomeAnchor = (
    event: React.MouseEvent<HTMLAnchorElement>,
    hash: string
  ) => {
    event.preventDefault();
    onNavigateHomeAndHash(hash);
  };

  return (
    <footer className="py-16 sm:py-20 bg-parchment dark:bg-obsidian text-obsidian dark:text-parchment">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-obsidian/12 dark:border-parchment/12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => handleHomeAnchor(e, '#top')}
              aria-label="INCANT Home"
              className="inline-block"
            >
              <IncantLogo size="md" />
            </a>
            <p className="text-sm leading-relaxed text-ash-muted dark:text-ash-soft max-w-xs">
              The universal intent-translation layer between human thought and
              artificial intelligence.
            </p>
            <p className="font-mono text-xs text-sage-deep dark:text-sage">
              The language behind the magic.
            </p>
          </div>

          {/* Product Column */}
          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-xs text-ash-muted dark:text-ash-soft">
              Product
            </p>
            <ul className="space-y-2.5 text-sm">
              {onLaunchWorkspace && (
                <li>
                  <a
                    href="/app"
                    onClick={(e) => {
                      e.preventDefault();
                      onLaunchWorkspace();
                    }}
                    className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                  >
                    Launch workspace
                  </a>
                </li>
              )}
              <li>
                <a
                  href="/#studio"
                  onClick={(e) => handleHomeAnchor(e, '#studio')}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                >
                  Product
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  onClick={(e) => handleHomeAnchor(e, '#how-it-works')}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                >
                  How it works
                </a>
              </li>
              <li>
                <a
                  href="/#use-cases"
                  onClick={(e) => handleHomeAnchor(e, '#use-cases')}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                >
                  Use cases
                </a>
              </li>
              <li>
                <a
                  href="/#pricing"
                  onClick={(e) => handleHomeAnchor(e, '#pricing')}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                >
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          {/* Company & Legal Column */}
          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-xs text-ash-muted dark:text-ash-soft">
              Company
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenSheet('about')}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <a
                  href="/brand"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateBrand();
                  }}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                >
                  Brand identity
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenSheet('privacy')}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors cursor-pointer"
                >
                  Privacy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenSheet('terms')}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors cursor-pointer"
                >
                  Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenSheet('contact')}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Social Column */}
          <div className="md:col-span-2 space-y-3">
            <p className="font-mono text-xs text-ash-muted dark:text-ash-soft">
              Social
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenSheet('contact');
                  }}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                >
                  X / Twitter
                </a>
              </li>
              <li>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenSheet('contact');
                  }}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenSheet('contact');
                  }}
                  className="hover:text-sage-deep dark:hover:text-sage transition-colors"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-ash-muted dark:text-ash-soft">
          <span>© 2026 INCANT. All rights reserved.</span>
          <span>Obsidian · Parchment · Quiet Alchemy</span>
        </div>
      </div>
    </footer>
  );
}
