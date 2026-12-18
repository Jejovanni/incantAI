import { useState } from 'react';
import { Check, ChevronDown, ChevronRight, Copy, Pencil, Save, X } from 'lucide-react';
import type { InstructionSection } from '../../types/incant';

interface InstructionEditorProps {
  sections: InstructionSection[];
  affectedSectionIds?: string[];
  isEditing: boolean;
  onToggleEdit: () => void;
  onSaveEdits: (updatedSections: InstructionSection[]) => void;
  onCopySection: (section: InstructionSection) => void;
}

function renderFormattedLines(text: string) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={i} className="h-2.5" />;
    }

    const renderInlineBold = (str: string) => {
      const parts = str.split(/(\*\*[^*]+\*\*)/g);
      return parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-medium text-[var(--text-primary)]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={idx}>{part}</span>;
      });
    };

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <div key={i} className="flex items-start gap-2.5 pl-1 my-1">
          <span className="text-[var(--text-muted)] select-none mt-0.5">—</span>
          <span>{renderInlineBold(trimmed.slice(2))}</span>
        </div>
      );
    }

    const numberedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
    if (numberedMatch) {
      return (
        <div key={i} className="flex items-start gap-2.5 pl-1 my-1">
          <span className="font-mono text-[12.5px] text-[var(--text-muted)] tabular-nums mt-0.5 shrink-0">
            {numberedMatch[1]}
          </span>
          <span>{renderInlineBold(numberedMatch[2])}</span>
        </div>
      );
    }

    return (
      <p key={i} className="my-1.5">
        {renderInlineBold(trimmed)}
      </p>
    );
  });
}

export function InstructionEditor({
  sections,
  affectedSectionIds = [],
  isEditing,
  onToggleEdit,
  onSaveEdits,
  onCopySection,
}: InstructionEditorProps) {
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);
  const [draftSections, setDraftSections] = useState<InstructionSection[]>(sections);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const startEditing = () => {
    setDraftSections(sections.map((s) => ({ ...s })));
    onToggleEdit();
  };

  const allCollapsed = sections.length > 0 && collapsedIds.length === sections.length;

  const toggleAll = () => {
    if (allCollapsed) {
      setCollapsedIds([]);
    } else {
      setCollapsedIds(sections.map((s) => s.id));
    }
  };

  const toggleSection = (id: string) => {
    setCollapsedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyOne = (section: InstructionSection) => {
    onCopySection(section);
    setCopiedId(section.id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleSave = () => {
    const cleaned = draftSections
      .map((s) => ({ ...s, title: s.title.trim(), content: s.content.trim() }))
      .filter((s) => s.title || s.content);
    onSaveEdits(cleaned);
  };

  const displaySections = isEditing ? draftSections : sections;

  return (
    <section
      aria-label="Generated instruction"
      className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] overflow-hidden"
    >
      {/* Document top bar */}
      <div className="px-5 sm:px-7 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--surface-primary)]/50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-[12.5px] font-medium text-[var(--text-primary)]">
            Generated instruction
          </span>
          <span className="text-[12px] font-mono text-[var(--text-muted)] tabular-nums">
            {sections.length} section{sections.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={toggleAll}
                className="text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {allCollapsed ? 'Expand all' : 'Collapse all'}
              </button>
              <button
                type="button"
                onClick={startEditing}
                className="text-[12.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit document</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onToggleEdit}
                className="h-8 px-3 rounded-md text-[12.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="h-8 px-3.5 rounded-md bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save as new version</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Document sections */}
      <div className="divide-y divide-[var(--border-hairline)]">
        {displaySections.map((section, idx) => {
          const isCollapsed = !isEditing && collapsedIds.includes(section.id);
          const wasUpdated = affectedSectionIds.includes(section.id);
          const indexLabel = String(idx + 1).padStart(2, '0');

          return (
            <div key={section.id} className="px-5 sm:px-7 py-5 sm:py-6">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => !isEditing && toggleSection(section.id)}
                  className={`flex items-center gap-2.5 text-left min-w-0 ${
                    isEditing ? 'cursor-default' : 'cursor-pointer group'
                  }`}
                >
                  {!isEditing &&
                    (isCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    ))}
                  <span className="font-mono text-[11.5px] text-[var(--text-muted)] tabular-nums shrink-0">
                    {indexLabel}
                  </span>
                  {isEditing ? (
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) =>
                        setDraftSections((prev) =>
                          prev.map((s) =>
                            s.id === section.id ? { ...s, title: e.target.value } : s
                          )
                        )
                      }
                      aria-label={`Section ${idx + 1} title`}
                      className="text-[14.5px] font-medium text-[var(--text-primary)] bg-[var(--surface-primary)] border border-[var(--border-hairline)] rounded px-2.5 py-1 focus:outline-none focus:border-[var(--border-strong)]"
                    />
                  ) : (
                    <h3 className="text-[14.5px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-sage-ink)] transition-colors">
                      {section.title}
                    </h3>
                  )}
                  {wasUpdated && !isEditing && (
                    <span className="text-[11px] font-mono text-[var(--accent-sage-ink)] shrink-0">
                      · Updated
                    </span>
                  )}
                </button>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => handleCopyOne(section)}
                    aria-label={`Copy ${section.title}`}
                    className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer shrink-0"
                    title="Copy section"
                  >
                    {copiedId === section.id ? (
                      <Check className="w-3.5 h-3.5 text-[var(--accent-sage-ink)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>

              {!isCollapsed && (
                <div className="mt-3.5 pl-0 sm:pl-6">
                  {isEditing ? (
                    <textarea
                      value={section.content}
                      onChange={(e) =>
                        setDraftSections((prev) =>
                          prev.map((s) =>
                            s.id === section.id ? { ...s, content: e.target.value } : s
                          )
                        )
                      }
                      rows={Math.max(4, Math.min(12, section.content.split('\n').length + 2))}
                      aria-label={`Section ${idx + 1} content`}
                      className="w-full rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] p-3.5 font-mono text-[13.5px] leading-relaxed text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                    />
                  ) : (
                    <div className="font-mono text-[13.5px] sm:text-[14px] leading-[1.72] text-[var(--text-secondary)] select-text">
                      {renderFormattedLines(section.content)}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
