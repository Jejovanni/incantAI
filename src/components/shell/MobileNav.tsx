import {
  ArrowLeft,
  Clock,
  FolderKanban,
  Home,
  Menu,
  Monitor,
  Moon,
  Plus,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import type {
  NavRoute,
  ThemePreference,
  TranslationRecord,
  UserSettings,
} from '../../types/incant';
import { IncantLogo } from '../BrandMark';

interface MobileNavProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  currentRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  onNewTranslation: () => void;
  recentTranslations: TranslationRecord[];
  activeTranslationId: string | null;
  onOpenTranslation: (id: string) => void;
  settings: UserSettings;
  onChangeTheme: (theme: ThemePreference) => void;
  isEmptyHome?: boolean;
  onExitToLanding?: () => void;
}

export function MobileNav({
  isOpen,
  onOpen,
  onClose,
  currentRoute,
  onNavigate,
  onNewTranslation,
  recentTranslations,
  activeTranslationId,
  onOpenTranslation,
  settings,
  onChangeTheme,
  isEmptyHome = false,
  onExitToLanding,
}: MobileNavProps) {
  const navItems: { id: NavRoute; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'history', label: 'History', icon: Clock },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNav = (route: NavRoute) => {
    onNavigate(route);
    onClose();
  };

  return (
    <>
      {/* Slim mobile header (< 10% viewport height) with balanced 3-slot geometry */}
      <header className="md:hidden sticky top-0 z-30 h-14 px-5 grid grid-cols-[minmax(44px,1fr)_auto_minmax(44px,1fr)] items-center bg-[var(--surface-canvas)]/95 backdrop-blur-xs border-b border-[var(--border-hairline)]">
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={onOpen}
            aria-label="Open navigation menu"
            className="w-10 h-10 -ml-2 flex items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="INCANT Home"
          className="py-1 justify-self-center cursor-pointer"
        >
          <IncantLogo size="sm" />
        </button>

        <div className="flex items-center justify-end">
          {isEmptyHome ? (
            <button
              type="button"
              onClick={onNewTranslation}
              aria-label="New translation"
              title="New translation"
              className="w-10 h-10 -mr-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" strokeWidth={1.6} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onNewTranslation}
              aria-label="New translation"
              className="h-9 px-3 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[12.5px] font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>New</span>
            </button>
          )}
        </div>
      </header>

      {/* Slide-over drawer */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#171817]/45 transition-opacity"
            onClick={onClose}
          />
          <div className="relative w-[290px] max-w-[85vw] h-full bg-[var(--surface-primary)] border-r border-[var(--border-hairline)] flex flex-col z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border-hairline)]">
              <IncantLogo size="sm" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="w-10 h-10 -mr-2 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 pb-2">
              <button
                type="button"
                onClick={() => {
                  onNewTranslation();
                  onClose();
                }}
                className={`w-full h-11 rounded-lg text-[13.5px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isEmptyHome
                    ? 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] border border-[var(--border-hairline)]'
                    : 'bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817]'
                }`}
              >
                <Plus className="w-4 h-4" strokeWidth={1.6} />
                <span>New translation</span>
              </button>
            </div>

            <nav className="px-3 py-2 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = currentRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full h-11 px-3 rounded-lg flex items-center gap-3 text-[14px] transition-colors ${
                      active
                        ? 'bg-[#A9B49A]/20 text-[var(--text-primary)] font-medium'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {recentTranslations.length > 0 && (
              <div className="mt-4 px-4 flex-1 overflow-y-auto">
                <div className="text-[11.5px] font-medium text-[var(--text-muted)] mb-2">
                  Recent translations
                </div>
                <div className="space-y-1">
                  {recentTranslations.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onOpenTranslation(item.id);
                        onClose();
                      }}
                      className={`w-full text-left px-2.5 py-2.5 rounded-lg ${
                        currentRoute === 'result' && activeTranslationId === item.id
                          ? 'bg-[#A9B49A]/18 text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className="text-[13.5px] truncate">{item.title}</div>
                      <div className="text-[11.5px] text-[var(--text-muted)] truncate mt-0.5">
                        {item.primaryDiscipline}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-[var(--border-hairline)] p-4 space-y-3">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--surface-subtle)]/70">
                {(
                  [
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'system', label: 'Auto', icon: Monitor },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = settings.theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeTheme(opt.id)}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-[12px] ${
                        active
                          ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] font-medium'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="text-[12.5px] text-[var(--text-secondary)]">
                {settings.name} · <span className="text-[var(--text-muted)]">{settings.role}</span>
              </div>
              {onExitToLanding && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onExitToLanding();
                  }}
                  className="w-full h-9 px-2.5 rounded-lg flex items-center gap-2 text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to overview</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
