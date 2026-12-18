import {
  ArrowLeft,
  Clock,
  FolderKanban,
  Home,
  Monitor,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import type {
  NavRoute,
  ThemePreference,
  TranslationRecord,
  UserSettings,
} from '../../types/incant';
import { IncantLogo } from '../BrandMark';

interface SidebarProps {
  currentRoute: NavRoute;
  collapsed: boolean;
  onToggleCollapse: () => void;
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

export function Sidebar({
  currentRoute,
  collapsed,
  onToggleCollapse,
  onNavigate,
  onNewTranslation,
  recentTranslations,
  activeTranslationId,
  onOpenTranslation,
  settings,
  onChangeTheme,
  isEmptyHome = false,
  onExitToLanding,
}: SidebarProps) {
  const navItems: { id: NavRoute; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'history', label: 'History', icon: Clock },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const initials = settings.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const cycleTheme = () => {
    const order: ThemePreference[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(settings.theme) + 1) % order.length];
    onChangeTheme(next);
  };

  return (
    <aside
      aria-label="Primary navigation"
      className={`hidden md:flex flex-col shrink-0 h-screen sticky top-0 bg-[var(--surface-primary)] border-r border-[var(--border-hairline)] transition-[width] duration-200 ease-out ${
        collapsed ? 'w-[68px]' : 'w-[252px]'
      }`}
    >
      {/* Top brand row */}
      <div
        className={`h-14 flex items-center border-b border-[var(--border-hairline)] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        {!collapsed && (
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-left focus-visible:outline-none rounded-md py-1 cursor-pointer"
            aria-label="INCANT Home"
          >
            <IncantLogo size="sm" />
          </button>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-2 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors"
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* Primary New Translation button (demoted to subtle ghost on empty Home) */}
      <div className={collapsed ? 'p-2.5 pt-4' : 'px-3.5 pt-4 pb-2'}>
        <button
          type="button"
          onClick={onNewTranslation}
          title="New translation"
          className={`w-full flex items-center justify-center gap-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            collapsed ? 'h-10 px-0' : 'h-10 px-3.5'
          } ${
            isEmptyHome
              ? 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/80 border border-[var(--border-hairline)]'
              : 'bg-[#171817] text-[#F3F0E8] hover:bg-[#2B2D2B] dark:bg-[#F3F0E8] dark:text-[#171817] dark:hover:bg-[#E4E0D5]'
          }`}
        >
          <Plus className="w-4 h-4 shrink-0" strokeWidth={1.6} />
          {!collapsed && <span>New translation</span>}
        </button>
      </div>

      {/* Main navigation */}
      <nav className="px-2.5 py-2 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentRoute === item.id ||
            (item.id === 'home' &&
              (currentRoute === 'clarify' || currentRoute === 'processing'));

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-2.5 rounded-lg text-[13.5px] transition-colors cursor-pointer whitespace-nowrap ${
                collapsed ? 'justify-center h-10 px-0' : 'h-9 px-3'
              } ${
                isActive
                  ? 'bg-[#A9B49A]/20 text-[var(--text-primary)] font-medium'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/70'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0 opacity-85" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Recent translations */}
      {!collapsed && recentTranslations.length > 0 && (
        <div className="mt-5 px-3.5 flex-1 overflow-y-auto min-h-0">
          <div className="px-2 mb-2 text-[11.5px] font-medium text-[var(--text-muted)]">
            Recent translations
          </div>
          <div className="space-y-0.5">
            {recentTranslations.slice(0, 5).map((item) => {
              const isSelected =
                currentRoute === 'result' && activeTranslationId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenTranslation(item.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors cursor-pointer group ${
                    isSelected
                      ? 'bg-[#A9B49A]/18 text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]/70 hover:text-[var(--text-primary)]'
                  }`}
                >
                  <div className="text-[13px] truncate leading-snug">{item.title}</div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {item.primaryDiscipline}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {collapsed && <div className="flex-1" />}

      {/* Bottom utilities: Theme + Account */}
      <div className="border-t border-[var(--border-hairline)] p-2.5 space-y-1.5">
        {collapsed ? (
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Theme: ${settings.theme}. Click to switch.`}
            title={`Theme: ${settings.theme}`}
            className="w-full h-9 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
          >
            {settings.theme === 'light' && <Sun className="w-4 h-4" />}
            {settings.theme === 'dark' && <Moon className="w-4 h-4" />}
            {settings.theme === 'system' && <Monitor className="w-4 h-4" />}
          </button>
        ) : (
          <div
            role="group"
            aria-label="Theme preference"
            className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--surface-subtle)]/70"
          >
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
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11.5px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] font-medium shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          title={collapsed ? `${settings.name} — Account settings` : undefined}
          className={`w-full flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-[var(--surface-subtle)]/70 transition-colors cursor-pointer ${
            collapsed ? 'justify-center' : 'px-2'
          }`}
        >
          <span className="w-7 h-7 rounded-full bg-[#A9B49A]/25 border border-[#A9B49A]/40 text-[11.5px] font-medium text-[var(--text-primary)] flex items-center justify-center shrink-0">
            {initials || 'U'}
          </span>
          {!collapsed && (
            <div className="min-w-0 text-left">
              <div className="text-[12.5px] font-medium text-[var(--text-primary)] truncate">
                {settings.name}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] truncate">
                Account settings
              </div>
            </div>
          )}
        </button>

        {onExitToLanding && (
          <button
            type="button"
            onClick={onExitToLanding}
            title={collapsed ? 'Back to overview' : undefined}
            className={`w-full flex items-center gap-2 rounded-lg h-8 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/70 transition-colors cursor-pointer ${
              collapsed ? 'justify-center px-0' : 'px-2'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Back to overview</span>}
          </button>
        )}
      </div>
    </aside>
  );
}
