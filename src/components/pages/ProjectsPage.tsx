import { useState } from 'react';
import { ArrowRight, Plus, Save, Trash2, X } from 'lucide-react';
import type { Project, TranslationRecord } from '../../types/incant';

interface ProjectsPageProps {
  projects: Project[];
  translations: TranslationRecord[];
  onSaveProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
  onStartTranslationWithProject: (projectId: string) => void;
  onOpenTranslation: (id: string) => void;
}

const EMPTY_PROJECT: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  description: '',
  industry: '',
  targetAudience: '',
  productDetails: '',
  technologyStack: '',
  businessModel: '',
  existingArchitecture: '',
  importantDecisions: '',
  constraints: '',
};

export function ProjectsPage({
  projects,
  translations,
  onSaveProject,
  onDeleteProject,
  onStartTranslationWithProject,
  onOpenTranslation,
}: ProjectsPageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(projects[0]?.id || null);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formState, setFormState] = useState(EMPTY_PROJECT);

  const selectedProject = projects.find((p) => p.id === selectedId) || null;
  const linkedTranslations = selectedProject
    ? translations.filter((t) => t.projectId === selectedProject.id)
    : [];

  const beginCreate = () => {
    setFormState(EMPTY_PROJECT);
    setIsCreating(true);
    setIsEditing(true);
    setConfirmDelete(false);
  };

  const beginEdit = (project: Project) => {
    setFormState({
      name: project.name,
      description: project.description,
      industry: project.industry,
      targetAudience: project.targetAudience,
      productDetails: project.productDetails,
      technologyStack: project.technologyStack,
      businessModel: project.businessModel,
      existingArchitecture: project.existingArchitecture,
      importantDecisions: project.importantDecisions,
      constraints: project.constraints,
    });
    setIsCreating(false);
    setIsEditing(true);
    setConfirmDelete(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    const now = new Date().toISOString();
    const project: Project =
      !isCreating && selectedProject
        ? {
            ...selectedProject,
            ...formState,
            name: formState.name.trim(),
            updatedAt: now,
          }
        : {
            id: `proj-${Date.now()}`,
            ...formState,
            name: formState.name.trim(),
            createdAt: now,
            updatedAt: now,
          };

    onSaveProject(project);
    setSelectedId(project.id);
    setIsCreating(false);
    setIsEditing(false);
  };

  const fields: {
    key: keyof typeof EMPTY_PROJECT;
    label: string;
    placeholder: string;
    multiline?: boolean;
  }[] = [
    {
      key: 'description',
      label: 'Description',
      placeholder: 'What is this initiative and what problem does it solve?',
      multiline: true,
    },
    {
      key: 'industry',
      label: 'Industry',
      placeholder: 'e.g. Consumer Commerce, Healthcare, Independent Publishing',
    },
    {
      key: 'targetAudience',
      label: 'Target audience',
      placeholder: 'Who is this built for?',
      multiline: true,
    },
    {
      key: 'productDetails',
      label: 'Product details',
      placeholder: 'Key features, offering structure, or scope',
      multiline: true,
    },
    {
      key: 'technologyStack',
      label: 'Technology stack',
      placeholder: 'Languages, frameworks, databases, or tools (if relevant)',
    },
    {
      key: 'businessModel',
      label: 'Business model',
      placeholder: 'How the initiative creates or captures value',
    },
    {
      key: 'existingArchitecture',
      label: 'Existing architecture',
      placeholder: 'Current systems, workflows, or technical setup',
      multiline: true,
    },
    {
      key: 'importantDecisions',
      label: 'Important decisions',
      placeholder: 'Settled choices INCANT should respect',
      multiline: true,
    },
    {
      key: 'constraints',
      label: 'Project constraints',
      placeholder: 'Regulatory, budget, tone, or scope boundaries',
      multiline: true,
    },
  ];

  return (
    <div className="max-w-[1140px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-20">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div>
          <h1 className="font-editorial text-[36px] sm:text-[42px] leading-[1.1] text-[var(--text-primary)]">
            Projects &amp; context
          </h1>
          <p className="mt-2 text-[14.5px] text-[var(--text-secondary)] max-w-[60ch]">
            Store reusable background for ongoing work. Project context is only included in a translation when you explicitly select it.
          </p>
        </div>

        <button
          type="button"
          onClick={beginCreate}
          className="h-10 px-4 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New project</span>
        </button>
      </header>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-8 items-start">
        {/* Project list column */}
        <aside className="space-y-1.5">
          <div className="text-[12px] font-mono text-[var(--text-muted)] mb-2 tabular-nums">
            {projects.length} project{projects.length === 1 ? '' : 's'}
          </div>
          {projects.length === 0 ? (
            <p className="text-[13.5px] text-[var(--text-muted)] py-4">
              No projects yet. Create one to keep shared context close at hand.
            </p>
          ) : (
            projects.map((proj) => {
              const active = !isCreating && selectedId === proj.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(proj.id);
                    setIsCreating(false);
                    setIsEditing(false);
                    setConfirmDelete(false);
                  }}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#A9B49A] bg-[#A9B49A]/15'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-primary)]/50 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="text-[14.5px] font-medium text-[var(--text-primary)]">
                    {proj.name}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--text-muted)] truncate">
                    {proj.industry || 'General project'}
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Project detail / editor column */}
        <div className="min-w-0">
          {isEditing ? (
            <form
              onSubmit={handleSave}
              className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
                <h2 className="font-editorial text-[28px] text-[var(--text-primary)]">
                  {isCreating ? 'Create project context' : `Edit ${selectedProject?.name}`}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setIsCreating(false);
                  }}
                  aria-label="Cancel editing"
                  className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label
                  htmlFor="proj-name"
                  className="block text-[12.5px] font-medium text-[var(--text-primary)] mb-1.5"
                >
                  Project name
                </label>
                <input
                  id="proj-name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                  placeholder="e.g. Qollab"
                  className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fields.map((field) => (
                  <div
                    key={field.key}
                    className={field.multiline ? 'sm:col-span-2' : ''}
                  >
                    <label
                      htmlFor={`proj-${field.key}`}
                      className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1.5"
                    >
                      {field.label}
                    </label>
                    {field.multiline ? (
                      <textarea
                        id={`proj-${field.key}`}
                        rows={2}
                        value={formState[field.key]}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, [field.key]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className="w-full rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                      />
                    ) : (
                      <input
                        id={`proj-${field.key}`}
                        type="text"
                        value={formState[field.key]}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, [field.key]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setIsCreating(false);
                  }}
                  className="h-10 px-4 text-[13.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save project</span>
                </button>
              </div>
            </form>
          ) : selectedProject ? (
            <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
                <div>
                  <div className="text-[12px] text-[var(--text-muted)]">
                    {selectedProject.industry || 'Project context'}
                  </div>
                  <h2 className="mt-1 font-editorial text-[32px] leading-tight text-[var(--text-primary)]">
                    {selectedProject.name}
                  </h2>
                  {selectedProject.description && (
                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-[var(--text-secondary)] max-w-[62ch]">
                      {selectedProject.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => beginEdit(selectedProject)}
                    className="h-9 px-3.5 rounded-lg border border-[var(--border-hairline)] text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    Edit context
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartTranslationWithProject(selectedProject.id)}
                    className="h-9 px-4 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13px] font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Translate with project</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                {fields
                  .filter((f) => f.key !== 'description' && Boolean(selectedProject[f.key]?.trim()))
                  .map((field) => (
                    <div key={field.key}>
                      <dt className="text-[11.5px] font-mono text-[var(--text-muted)] mb-1">
                        {field.label}
                      </dt>
                      <dd className="text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                        {selectedProject[field.key]}
                      </dd>
                    </div>
                  ))}
              </dl>

              {/* Linked translations */}
              <div className="mt-8 pt-6 border-t border-[var(--border-hairline)]">
                <div className="text-[12.5px] font-medium text-[var(--text-primary)] mb-3">
                  Translations using {selectedProject.name} ({linkedTranslations.length})
                </div>
                {linkedTranslations.length === 0 ? (
                  <p className="text-[13px] text-[var(--text-muted)]">
                    No translations linked to this project yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {linkedTranslations.map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => onOpenTranslation(tr.id)}
                        className="w-full py-2.5 text-left flex items-center justify-between gap-3 hover:text-[var(--accent-sage-ink)] transition-colors cursor-pointer"
                      >
                        <span className="text-[13.5px] text-[var(--text-primary)]">
                          {tr.title}
                        </span>
                        <span className="text-[12px] text-[var(--text-muted)] shrink-0">
                          {tr.primaryDiscipline}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Delete project with inline confirmation */}
              <div className="mt-8 pt-5 border-t border-[var(--border-hairline)] flex items-center justify-between">
                {confirmDelete ? (
                  <div className="flex items-center gap-3 text-[13px]">
                    <span className="text-[var(--text-secondary)]">
                      Remove {selectedProject.name}? Existing translations will remain in history.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProject(selectedProject.id);
                        setSelectedId(projects.find((p) => p.id !== selectedProject.id)?.id || null);
                        setConfirmDelete(false);
                      }}
                      className="px-3 py-1.5 rounded bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[12.5px] cursor-pointer"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-[12.5px] text-[var(--text-muted)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete project</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="py-14 text-center border border-dashed border-[var(--border-hairline)] rounded-xl">
              <p className="text-[14.5px] text-[var(--text-secondary)]">
                Select a project or create a new one to organise reusable context.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
