import { useState } from 'react';
import { Check, Download, Monitor, Moon, Sun } from 'lucide-react';
import {
  clearBetaEvents,
  computeBetaMetrics,
  exportBetaMetricsSnapshot,
} from '../../services/betaTelemetry';
import {
  AI_DESTINATIONS,
  type AIDestination,
  type ExperienceMode,
  type ThemePreference,
  type TranslationDepth,
  type UserSettings,
} from '../../types/incant';

interface SettingsPageProps {
  settings: UserSettings;
  translationCount: number;
  projectCount: number;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onClearHistory: () => void;
  onResetWorkspace: () => void;
}

type SettingsTab = 'account' | 'preferences' | 'appearance' | 'privacy' | 'billing';

export function SettingsPage({
  settings,
  translationCount,
  projectCount,
  onUpdateSettings,
  onClearHistory,
  onResetWorkspace,
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [betaMetricsVersion, setBetaMetricsVersion] = useState(0);
  const betaMetrics = betaMetricsVersion >= 0 ? computeBetaMetrics() : computeBetaMetrics();

  const handleExportBetaMetrics = () => {
    const json = exportBetaMetricsSnapshot();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `incant-beta-metrics-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const triggerSaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleFieldChange = (patch: Partial<UserSettings>) => {
    onUpdateSettings(patch);
    triggerSaved();
  };

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: 'account', label: 'Account' },
    { id: 'preferences', label: 'Preferences' },
    { id: 'appearance', label: 'Appearance' },
    { id: 'privacy', label: 'Privacy' },
    { id: 'billing', label: 'Billing' },
  ];

  return (
    <div className="max-w-[960px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-20">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div>
          <h1 className="font-editorial text-[36px] sm:text-[42px] leading-[1.1] text-[var(--text-primary)]">
            Settings
          </h1>
          <p className="mt-2 text-[14.5px] text-[var(--text-secondary)]">
            Configure your default translation behaviour, appearance, and workspace privacy.
          </p>
        </div>

        {savedNotice && (
          <div className="text-[12.5px] text-[var(--accent-sage-ink)] flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>Saved locally</span>
          </div>
        )}
      </header>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)] gap-8 items-start">
        {/* Settings section nav */}
        <nav aria-label="Settings sections" className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-left text-[13.5px] transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#A9B49A]/20 text-[var(--text-primary)] font-medium'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Settings panel */}
        <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] p-6 sm:p-7">
          {activeTab === 'account' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                  Account profile
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                  Profile details displayed in your local INCANT workspace.
                </p>
              </div>

              <div className="space-y-4 pt-2 max-w-[460px]">
                <div>
                  <label
                    htmlFor="settings-name"
                    className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Full name
                  </label>
                  <input
                    id="settings-name"
                    type="text"
                    value={settings.name}
                    onChange={(e) => handleFieldChange({ name: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="settings-email"
                    className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="settings-email"
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleFieldChange({ email: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="settings-role"
                    className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Primary role
                  </label>
                  <input
                    id="settings-role"
                    type="text"
                    value={settings.role}
                    onChange={(e) => handleFieldChange({ role: e.target.value })}
                    placeholder="e.g. Founder, Designer, Researcher"
                    className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                  Translation preferences
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                  Defaults applied whenever you begin a new translation.
                </p>
              </div>

              <div className="space-y-5 pt-2 max-w-[520px]">
                <div>
                  <div className="text-[12.5px] font-medium text-[var(--text-secondary)] mb-2">
                    Default experience mode
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: 'quick', label: 'Quick', desc: 'Direct translation' },
                        { id: 'deep', label: 'Deep', desc: 'Guided clarification' },
                      ] as { id: ExperienceMode; label: string; desc: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleFieldChange({ defaultMode: m.id })}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          settings.defaultMode === m.id
                            ? 'border-[#A9B49A] bg-[#A9B49A]/15'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-primary)]/40'
                        }`}
                      >
                        <div className="text-[13.5px] font-medium text-[var(--text-primary)]">
                          {m.label}
                        </div>
                        <div className="text-[12px] text-[var(--text-muted)]">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[12.5px] font-medium text-[var(--text-secondary)] mb-2">
                    Default translation depth
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['standard', 'detailed', 'expert'] as TranslationDepth[]).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => handleFieldChange({ defaultDepth: d })}
                        className={`py-2.5 px-3 rounded-lg border text-[13px] capitalize transition-colors cursor-pointer ${
                          settings.defaultDepth === d
                            ? 'border-[#A9B49A] bg-[#A9B49A]/15 text-[var(--text-primary)] font-medium'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-primary)]/40 text-[var(--text-secondary)]'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="settings-destination"
                    className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Preferred AI destination
                  </label>
                  <select
                    id="settings-destination"
                    value={settings.preferredDestination}
                    onChange={(e) =>
                      handleFieldChange({
                        preferredDestination: e.target.value as AIDestination,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)] cursor-pointer"
                  >
                    {AI_DESTINATIONS.map((dest) => (
                      <option key={dest.id} value={dest.id}>
                        {dest.id} — {dest.category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="settings-language"
                    className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Language
                  </label>
                  <select
                    id="settings-language"
                    value={settings.language}
                    onChange={(e) => handleFieldChange({ language: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)] cursor-pointer"
                  >
                    <option value="English (UK)">English (UK)</option>
                    <option value="English (US)">English (US)</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Spanish">Spanish</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                  Appearance
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                  Choose between warm parchment light mode, obsidian dark mode, or your system setting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {(
                  [
                    {
                      id: 'light',
                      label: 'Light',
                      desc: 'Parchment & warm paper',
                      icon: Sun,
                    },
                    {
                      id: 'dark',
                      label: 'Dark',
                      desc: 'Obsidian & charcoal',
                      icon: Moon,
                    },
                    {
                      id: 'system',
                      label: 'System',
                      desc: 'Match device theme',
                      icon: Monitor,
                    },
                  ] as {
                    id: ThemePreference;
                    label: string;
                    desc: string;
                    icon: typeof Sun;
                  }[]
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = settings.theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleFieldChange({ theme: opt.id })}
                      className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#A9B49A] bg-[#A9B49A]/15'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-primary)]/50 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[var(--text-primary)] mb-3" />
                      <div className="text-[14px] font-medium text-[var(--text-primary)]">
                        {opt.label}
                      </div>
                      <div className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                  Privacy &amp; data controls
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                  Your translations and projects are stored locally in this browser. Translation requests sent to the AI engine are stateless and not retained for training by INCANT.
                </p>
              </div>

              <div className="space-y-4 pt-2 divide-y divide-[var(--border-hairline)]">
                <label className="flex items-start justify-between gap-4 pt-1 cursor-pointer">
                  <div>
                    <div className="text-[14px] font-medium text-[var(--text-primary)]">
                      Save translation history
                    </div>
                    <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                      Keep completed translations and version history in your library.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.saveHistory}
                    onChange={(e) => handleFieldChange({ saveHistory: e.target.checked })}
                    className="mt-1 w-4 h-4 accent-[#4E5C42] cursor-pointer"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 pt-4 cursor-pointer">
                  <div>
                    <div className="text-[14px] font-medium text-[var(--text-primary)]">
                      Allow project context attachment
                    </div>
                    <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                      Enable selecting saved project context fields inside the composer.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.allowProjectContext}
                    onChange={(e) =>
                      handleFieldChange({ allowProjectContext: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#4E5C42] cursor-pointer"
                  />
                </label>

                <div className="pt-5 space-y-3">
                  <div className="text-[13.5px] font-medium text-[var(--text-primary)]">
                    Data management
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {confirmClear ? (
                      <div className="flex items-center gap-2 text-[13px]">
                        <span className="text-[var(--text-secondary)]">
                          Clear all {translationCount} saved translations?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClearHistory();
                            setConfirmClear(false);
                          }}
                          className="px-3 py-1.5 rounded bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[12px] cursor-pointer"
                        >
                          Confirm clear
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="text-[12px] text-[var(--text-muted)] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="h-9 px-3.5 rounded-lg border border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        Clear translation history
                      </button>
                    )}

                    {confirmReset ? (
                      <div className="flex items-center gap-2 text-[13px]">
                        <span className="text-[var(--text-secondary)]">
                          Restore default example translations &amp; projects?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onResetWorkspace();
                            setConfirmReset(false);
                          }}
                          className="px-3 py-1.5 rounded bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[12px] cursor-pointer"
                        >
                          Confirm reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="text-[12px] text-[var(--text-muted)] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="h-9 px-3.5 rounded-lg border border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        Restore sample workspace
                      </button>
                    )}
                  </div>
                </div>

                <div className="pt-5 space-y-3">
                  <div>
                    <div className="text-[13.5px] font-medium text-[var(--text-primary)]">
                      Closed beta metrics (local &amp; anonymous)
                    </div>
                    <p className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                      Tracks usage outcomes locally without recording prompt text or personal data.
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12.5px]">
                    <div className="p-3 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]">
                      <dt className="text-[var(--text-muted)]">Acceptance</dt>
                      <dd className="mt-1 font-mono text-[var(--text-primary)] tabular-nums">
                        {betaMetrics.translationAcceptanceRate === null
                          ? '—'
                          : `${betaMetrics.translationAcceptanceRate}%`}
                      </dd>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]">
                      <dt className="text-[var(--text-muted)]">Major edit rate</dt>
                      <dd className="mt-1 font-mono text-[var(--text-primary)] tabular-nums">
                        {betaMetrics.majorEditRate === null
                          ? '—'
                          : `${betaMetrics.majorEditRate}%`}
                      </dd>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]">
                      <dt className="text-[var(--text-muted)]">Clarification drop-off</dt>
                      <dd className="mt-1 font-mono text-[var(--text-primary)] tabular-nums">
                        {betaMetrics.clarificationAbandonmentRate === null
                          ? '—'
                          : `${betaMetrics.clarificationAbandonmentRate}%`}
                      </dd>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]">
                      <dt className="text-[var(--text-muted)]">Median time to usable</dt>
                      <dd className="mt-1 font-mono text-[var(--text-primary)] tabular-nums">
                        {betaMetrics.medianTimeToUsableMs === null
                          ? '—'
                          : `${Math.round(betaMetrics.medianTimeToUsableMs / 1000)}s`}
                      </dd>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]">
                      <dt className="text-[var(--text-muted)]">Active days</dt>
                      <dd className="mt-1 font-mono text-[var(--text-primary)] tabular-nums">
                        {betaMetrics.activeDays}
                      </dd>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]">
                      <dt className="text-[var(--text-muted)]">Completed runs</dt>
                      <dd className="mt-1 font-mono text-[var(--text-primary)] tabular-nums">
                        {betaMetrics.totalCompleted}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleExportBetaMetrics}
                      className="h-9 px-3.5 rounded-lg border border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export metrics JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearBetaEvents();
                        setBetaMetricsVersion((v) => v + 1);
                      }}
                      className="h-9 px-3.5 rounded-lg text-[13px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Clear metrics
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                  Plan &amp; usage
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                  Billing and subscription management are preview placeholders and not connected to a live payment provider.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[12px] font-mono text-[var(--text-muted)]">
                    Current workspace tier
                  </div>
                  <div className="mt-1 text-[18px] font-medium text-[var(--text-primary)]">
                    INCANT Personal Preview
                  </div>
                  <div className="mt-1 text-[13px] text-[var(--text-secondary)] tabular-nums">
                    {translationCount} saved translation{translationCount === 1 ? '' : 's'} ·{' '}
                    {projectCount} active project{projectCount === 1 ? '' : 's'}
                  </div>
                </div>
                <span className="text-[12.5px] font-mono text-[var(--accent-sage-ink)]">
                  Preview access
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="p-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-primary)]/40">
                  <div className="text-[12px] text-[var(--text-muted)]">For individuals</div>
                  <div className="mt-1 text-[16px] font-medium text-[var(--text-primary)]">
                    INCANT Pro — £18 / month
                  </div>
                  <ul className="mt-3 space-y-1.5 text-[13px] text-[var(--text-secondary)]">
                    <li>— Unlimited Quick &amp; Deep translations</li>
                    <li>— Unlimited project context libraries</li>
                    <li>— Full version history &amp; destination adaptation</li>
                  </ul>
                  <div className="mt-4 text-[12px] text-[var(--text-muted)]">
                    Upgrades will open when billing launches.
                  </div>
                </div>

                <div className="p-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-primary)]/40">
                  <div className="text-[12px] text-[var(--text-muted)]">For studios &amp; teams</div>
                  <div className="mt-1 text-[16px] font-medium text-[var(--text-primary)]">
                    INCANT Team — £42 / seat / month
                  </div>
                  <ul className="mt-3 space-y-1.5 text-[13px] text-[var(--text-secondary)]">
                    <li>— Shared organisational project context</li>
                    <li>— Reusable discipline templates &amp; review history</li>
                    <li>— Workspace privacy &amp; retention governance</li>
                  </ul>
                  <div className="mt-4 text-[12px] text-[var(--text-muted)]">
                    Team plans are previewed here for reference.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
