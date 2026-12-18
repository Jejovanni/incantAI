import { useMemo, useState } from 'react';
import { ArrowUpRight, Plus, Search, Trash2 } from 'lucide-react';
import { AI_DESTINATIONS, type TranslationRecord } from '../../types/incant';

interface HistoryPageProps {
  translations: TranslationRecord[];
  onOpenTranslation: (id: string) => void;
  onDeleteTranslation: (id: string) => void;
  onNewTranslation: () => void;
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function HistoryPage({
  translations,
  onOpenTranslation,
  onDeleteTranslation,
  onNewTranslation,
}: HistoryPageProps) {
  const [query, setQuery] = useState('');
  const [disciplineFilter, setDisciplineFilter] = useState('all');
  const [destinationFilter, setDestinationFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all');
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'title'>('updated');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const disciplines = useMemo(() => {
    const set = new Set<string>();
    translations.forEach((t) => set.add(t.primaryDiscipline));
    return Array.from(set).sort();
  }, [translations]);

  const filtered = useMemo(() => {
    const now = Date.now();
    return translations
      .filter((item) => {
        if (query.trim()) {
          const q = query.toLowerCase();
          const match =
            item.title.toLowerCase().includes(q) ||
            item.originalRequest.toLowerCase().includes(q) ||
            item.primaryDiscipline.toLowerCase().includes(q) ||
            (item.projectName || '').toLowerCase().includes(q);
          if (!match) return false;
        }
        if (disciplineFilter !== 'all' && item.primaryDiscipline !== disciplineFilter) {
          return false;
        }
        const currentVer =
          item.versions.find((v) => v.versionNumber === item.currentVersionNumber) ||
          item.versions[item.versions.length - 1];
        if (destinationFilter !== 'all' && currentVer.destination !== destinationFilter) {
          return false;
        }
        if (dateFilter !== 'all') {
          const days = dateFilter === '7d' ? 7 : 30;
          const cutoff = now - days * 24 * 60 * 60 * 1000;
          if (new Date(item.updatedAt).getTime() < cutoff) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'created') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [translations, query, disciplineFilter, destinationFilter, dateFilter, sortBy]);

  return (
    <div className="max-w-[1060px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-20">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div>
          <h1 className="font-editorial text-[36px] sm:text-[42px] leading-[1.1] text-[var(--text-primary)]">
            Translation history
          </h1>
          <p className="mt-2 text-[14.5px] text-[var(--text-secondary)]">
            Reopen, refine, or adapt your previous translations.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewTranslation}
          className="h-10 px-4 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New translation</span>
        </button>
      </header>

      {/* Search and filter controls */}
      <div className="mt-6 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, original request, discipline, or project..."
            aria-label="Search translation history"
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by discipline"
            value={disciplineFilter}
            onChange={(e) => setDisciplineFilter(e.target.value)}
            className="h-10 px-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)] focus:outline-none focus:border-[var(--border-strong)] cursor-pointer"
          >
            <option value="all">All disciplines</option>
            {disciplines.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by destination"
            value={destinationFilter}
            onChange={(e) => setDestinationFilter(e.target.value)}
            className="h-10 px-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)] focus:outline-none focus:border-[var(--border-strong)] cursor-pointer"
          >
            <option value="all">All destinations</option>
            {AI_DESTINATIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.id}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as 'all' | '7d' | '30d')}
            className="h-10 px-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)] focus:outline-none focus:border-[var(--border-strong)] cursor-pointer"
          >
            <option value="all">Any time</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>

          <select
            aria-label="Sort translations"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'updated' | 'created' | 'title')}
            className="h-10 px-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)] focus:outline-none focus:border-[var(--border-strong)] cursor-pointer"
          >
            <option value="updated">Recent activity</option>
            <option value="created">Date created</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Editorial list / table */}
      {translations.length === 0 ? (
        <div className="mt-14 py-14 text-center border border-dashed border-[var(--border-hairline)] rounded-xl">
          <h2 className="font-editorial text-[26px] text-[var(--text-primary)]">
            Your translation library is empty
          </h2>
          <p className="mt-2 text-[14px] text-[var(--text-secondary)] max-w-[44ch] mx-auto">
            Once you translate a request, every version and refinement will appear here for easy reuse.
          </p>
          <button
            type="button"
            onClick={onNewTranslation}
            className="mt-6 h-10 px-5 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium cursor-pointer"
          >
            Start your first translation
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-12 py-12 text-center border-t border-[var(--border-hairline)]">
          <p className="text-[14.5px] text-[var(--text-secondary)]">
            No translations match your current search or filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDisciplineFilter('all');
              setDestinationFilter('all');
              setDateFilter('all');
            }}
            className="mt-3 text-[13px] text-[var(--accent-sage-ink)] hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="mt-6 border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
          {filtered.map((item) => {
            const currentVer =
              item.versions.find((v) => v.versionNumber === item.currentVersionNumber) ||
              item.versions[item.versions.length - 1];
            const isConfirming = confirmDeleteId === item.id;

            return (
              <div
                key={item.id}
                className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--surface-primary)]/45 -mx-3 px-3 rounded-lg transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenTranslation(item.id)}
                  className="text-left flex-1 min-w-0 cursor-pointer group"
                >
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <h2 className="text-[16px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] transition-colors">
                      {item.title}
                    </h2>
                    {item.projectName && (
                      <span className="text-[12px] text-[var(--text-muted)]">
                        · {item.projectName}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13.5px] text-[var(--text-secondary)] line-clamp-1">
                    “{item.originalRequest}”
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--text-muted)] tabular-nums">
                    <span>{item.primaryDiscipline}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentVer.destination}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.versions.length} version{item.versions.length === 1 ? '' : 's'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Created {formatDate(item.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Updated {formatDate(item.updatedAt)}</span>
                  </div>
                </button>

                <div className="flex items-center gap-3 shrink-0">
                  {isConfirming ? (
                    <div className="flex items-center gap-2 text-[12.5px]">
                      <span className="text-[var(--text-muted)]">Delete?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteTranslation(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1 rounded bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenTranslation(item.id)}
                        className="h-9 px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[12.5px] text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="h-9 w-9 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
