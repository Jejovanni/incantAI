import { useEffect, useMemo, useRef, useState } from 'react';
import {
  IntentComposer,
  type ComposerSubmission,
} from '../components/composer/IntentComposer';
import { ClarificationFlow } from '../components/interpretation/ClarificationFlow';
import { ProcessingState } from '../components/interpretation/ProcessingState';
import { HistoryPage } from '../components/pages/HistoryPage';
import { ProjectsPage } from '../components/pages/ProjectsPage';
import { SettingsPage } from '../components/pages/SettingsPage';
import { TranslationResultView } from '../components/results/TranslationResultView';
import { MobileNav } from '../components/shell/MobileNav';
import { Sidebar } from '../components/shell/Sidebar';
import {
  calculateEditRatio,
  trackBetaEvent,
} from '../services/betaTelemetry';
import {
  requestClarificationPlan,
  requestDestinationAdaptation,
  requestRefinement,
  requestTranslation,
} from '../services/incantApi';
import { useIncantStore } from '../state/useIncantStore';
import type {
  AIDestination,
  AssumptionItem,
  ClarificationPlan,
  ExperienceMode,
  InstructionSection,
  NavRoute,
  TranslationDepth,
  TranslationRecord,
  TranslationVersion,
} from '../types/incant';

export interface IncantWorkspaceProps {
  initialPrompt?: string | null;
  initialMode?: ExperienceMode | null;
  onConsumeInitialPayload?: () => void;
  onExitToLanding: () => void;
  onThemeSync?: (resolved: 'light' | 'dark') => void;
}

export function IncantWorkspace({
  initialPrompt,
  initialMode,
  onConsumeInitialPayload,
  onExitToLanding,
  onThemeSync,
}: IncantWorkspaceProps) {
  const {
    translations,
    projects,
    settings,
    addTranslation,
    updateTranslation,
    deleteTranslation,
    clearHistory,
    upsertProject,
    deleteProject,
    updateSettings,
    resetAllData,
  } = useIncantStore();

  const [route, setRoute] = useState<NavRoute>('home');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Composer & active translation flow state
  const [draftText, setDraftText] = useState(() => initialPrompt || '');
  const [sessionModeOverride, setSessionModeOverride] = useState<ExperienceMode | null>(
    () => initialMode ?? null
  );
  const [preselectedProjectId, setPreselectedProjectId] = useState<string>('');
  const [pendingSubmission, setPendingSubmission] = useState<ComposerSubmission | null>(null);
  const [processingPhase, setProcessingPhase] = useState<'clarify' | 'translate'>('translate');
  const [clarificationPlan, setClarificationPlan] = useState<ClarificationPlan | null>(null);
  const [activeTranslationId, setActiveTranslationId] = useState<string | null>(
    translations[0]?.id || null
  );

  // Error & inline busy states
  const [composerError, setComposerError] = useState<string | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);
  const [resultBusy, setResultBusy] = useState(false);
  const [resultBusyLabel, setResultBusyLabel] = useState<string | null>(null);
  const activeFlowRef = useRef<{ flowId: string; startedAtMs: number } | null>(null);
  const translationStartRef = useRef<Record<string, number>>({});
  const acceptedFlowIdsRef = useRef<Set<string>>(new Set());

  // Apply launch payload from the landing page and consume it once
  useEffect(() => {
    if (initialPrompt == null && initialMode == null) return;
    if (initialPrompt != null) {
      setDraftText(initialPrompt);
      setPendingSubmission(null);
      setClarificationPlan(null);
      setComposerError(null);
      setRoute('home');
    }
    if (initialMode != null) {
      setSessionModeOverride(initialMode);
      setRoute('home');
    }
    onConsumeInitialPayload?.();
  }, [initialPrompt, initialMode, onConsumeInitialPayload]);

  // Keep landing page theme state synchronized with workspace theme changes
  useEffect(() => {
    if (!onThemeSync || typeof window === 'undefined') return;
    const sync = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const resolved: 'light' | 'dark' =
        settings.theme === 'dark' || (settings.theme === 'system' && prefersDark)
          ? 'dark'
          : 'light';
      onThemeSync(resolved);
    };
    sync();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [settings.theme, onThemeSync]);

  const activeTranslation = useMemo(
    () => translations.find((t) => t.id === activeTranslationId) || null,
    [translations, activeTranslationId]
  );

  const isEmptyHome =
    route === 'home' && draftText.trim().length === 0 && !preselectedProjectId;

  const handleNewTranslation = () => {
    setDraftText('');
    setSessionModeOverride(null);
    setPreselectedProjectId('');
    setPendingSubmission(null);
    setClarificationPlan(null);
    setComposerError(null);
    setRoute('home');
  };

  const handleOpenTranslation = (id: string) => {
    setActiveTranslationId(id);
    setResultError(null);
    setRoute('result');
  };

  const executeTranslation = async (
    submission: ComposerSubmission,
    options?: {
      clarifications?: { question: string; answer: string }[];
      reviewedObjective?: string;
      depthOverride?: TranslationDepth;
    }
  ) => {
    const project = submission.projectId
      ? projects.find((p) => p.id === submission.projectId)
      : undefined;
    const effectiveDepth = options?.depthOverride || submission.depth;

    setProcessingPhase('translate');
    setRoute('processing');
    setComposerError(null);

    try {
      const response = await requestTranslation({
        requestText: submission.requestText,
        additionalContext: submission.additionalContext,
        mode: submission.mode,
        depth: effectiveDepth,
        destination: submission.destination,
        project,
        projectFields: submission.projectFields,
        clarifications: options?.clarifications,
        reviewedObjective: options?.reviewedObjective,
      });

      const now = new Date().toISOString();
      const firstVersion: TranslationVersion = {
        versionNumber: 1,
        createdAt: now,
        changeSummary: 'Initial translation',
        destination: submission.destination,
        depth: effectiveDepth,
        interpretedObjective: response.interpretedObjective,
        sections: response.sections,
        intentPreservation: response.intentPreservation,
        terminology: response.terminology,
        assumptions: response.assumptions.map((a) => ({
          ...a,
          status: 'unreviewed',
        })),
        recommendations: response.recommendations,
        quality: response.quality,
      };

      const record: TranslationRecord = {
        id: `tr-${Date.now()}`,
        title: response.title,
        status: 'Ready',
        originalRequest: submission.requestText,
        additionalContext: submission.additionalContext || undefined,
        mode: submission.mode,
        primaryDiscipline: response.primaryDiscipline,
        secondaryDisciplines: response.secondaryDisciplines,
        projectId: project?.id,
        projectName: project?.name,
        projectFieldsUsed: project ? submission.projectFields : undefined,
        confirmedClarifications: options?.clarifications,
        createdAt: now,
        updatedAt: now,
        currentVersionNumber: 1,
        versions: [firstVersion],
      };

      addTranslation(record);
      const flow = activeFlowRef.current;
      if (flow) {
        translationStartRef.current[record.id] = flow.startedAtMs;
      }
      trackBetaEvent({
        type: 'translation_completed',
        flowId: flow?.flowId,
        translationId: record.id,
        mode: submission.mode,
        depth: effectiveDepth,
        destination: submission.destination,
      });
      setActiveTranslationId(record.id);
      setPendingSubmission(null);
      setClarificationPlan(null);
      setRoute('result');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to translate your request.';
      setComposerError(msg);
      setRoute('home');
    }
  };

  const handleComposerSubmit = async (submission: ComposerSubmission) => {
    const flowId = `flow-${Date.now()}`;
    activeFlowRef.current = { flowId, startedAtMs: Date.now() };
    trackBetaEvent({
      type: 'translation_submitted',
      flowId,
      mode: submission.mode,
      depth: submission.depth,
      destination: submission.destination,
    });

    setPendingSubmission(submission);
    setComposerError(null);

    if (submission.mode === 'quick') {
      await executeTranslation(submission);
      return;
    }

    // Deep Mode: request contextual clarification questions first
    const project = submission.projectId
      ? projects.find((p) => p.id === submission.projectId)
      : undefined;

    setProcessingPhase('clarify');
    setRoute('processing');

    try {
      const plan = await requestClarificationPlan({
        requestText: submission.requestText,
        additionalContext: submission.additionalContext,
        project,
        projectFields: submission.projectFields,
      });

      if (plan.questions.length === 0) {
        await executeTranslation(submission, {
          reviewedObjective: plan.interpretedObjective,
          depthOverride: submission.depth,
        });
        return;
      }

      trackBetaEvent({
        type: 'clarification_started',
        flowId,
        mode: 'deep',
        destination: submission.destination,
        questionCount: plan.questions.length,
      });
      setClarificationPlan(plan);
      setRoute('clarify');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to analyse intent for Deep mode.';
      setComposerError(msg);
      setRoute('home');
    }
  };

  const handleSaveManualEdits = (updatedSections: InstructionSection[]) => {
    if (!activeTranslation) return;
    const currentVer =
      activeTranslation.versions.find(
        (v) => v.versionNumber === activeTranslation.currentVersionNumber
      ) || activeTranslation.versions[activeTranslation.versions.length - 1];

    const affected = updatedSections
      .filter((sec) => {
        const old = currentVer.sections.find((o) => o.id === sec.id);
        return !old || old.content !== sec.content || old.title !== sec.title;
      })
      .map((s) => s.id);

    const prevText = currentVer.sections.map((s) => `${s.title}\n${s.content}`).join('\n');
    const nextText = updatedSections.map((s) => `${s.title}\n${s.content}`).join('\n');
    const editRatio = calculateEditRatio(prevText, nextText);
    const totalSections = Math.max(1, currentVer.sections.length);
    const isMajorEdit = editRatio >= 0.25 || affected.length / totalSections >= 0.5;
    trackBetaEvent({
      type: 'manual_edit_saved',
      translationId: activeTranslation.id,
      editRatio,
      isMajorEdit,
    });

    const nextNum = Math.max(...activeTranslation.versions.map((v) => v.versionNumber)) + 1;
    const now = new Date().toISOString();

    const newVersion: TranslationVersion = {
      ...currentVer,
      versionNumber: nextNum,
      createdAt: now,
      changeSummary: 'Edited instruction directly',
      sections: updatedSections,
      affectedSectionIds: affected,
      adaptationNotes: undefined,
    };

    updateTranslation(activeTranslation.id, (rec) => ({
      ...rec,
      status: 'Refined',
      updatedAt: now,
      currentVersionNumber: nextNum,
      versions: [...rec.versions, newVersion],
    }));
  };

  const handleRefine = async (refinementPrompt: string) => {
    if (!activeTranslation) return;
    const currentVer =
      activeTranslation.versions.find(
        (v) => v.versionNumber === activeTranslation.currentVersionNumber
      ) || activeTranslation.versions[activeTranslation.versions.length - 1];

    const project = activeTranslation.projectId
      ? projects.find((p) => p.id === activeTranslation.projectId)
      : undefined;

    setResultBusy(true);
    setResultBusyLabel('Refining instruction while preserving unaffected sections...');
    setResultError(null);

    try {
      const res = await requestRefinement({
        originalRequest: activeTranslation.originalRequest,
        currentVersion: currentVer,
        refinementRequest: refinementPrompt,
        primaryDiscipline: activeTranslation.primaryDiscipline,
        project,
        projectFields: activeTranslation.projectFieldsUsed,
      });

      const nextNum = Math.max(...activeTranslation.versions.map((v) => v.versionNumber)) + 1;
      const now = new Date().toISOString();

      const newVersion: TranslationVersion = {
        versionNumber: nextNum,
        createdAt: now,
        changeSummary: res.changeSummary,
        destination: currentVer.destination,
        depth: currentVer.depth,
        interpretedObjective: res.interpretedObjective,
        sections: res.sections,
        intentPreservation: res.intentPreservation,
        terminology: res.terminology,
        assumptions: res.assumptions.map((a) => ({ ...a, status: 'unreviewed' })),
        recommendations: res.recommendations,
        quality: res.quality,
        affectedSectionIds: res.affectedSectionIds,
      };

      updateTranslation(activeTranslation.id, (rec) => ({
        ...rec,
        status: 'Refined',
        updatedAt: now,
        currentVersionNumber: nextNum,
        versions: [...rec.versions, newVersion],
      }));
      trackBetaEvent({
        type: 'refinement_applied',
        translationId: activeTranslation.id,
        destination: currentVer.destination,
        depth: currentVer.depth,
      });
    } catch (err) {
      setResultError(err instanceof Error ? err.message : 'Unable to refine instruction.');
    } finally {
      setResultBusy(false);
      setResultBusyLabel(null);
    }
  };

  const handleAdaptDestination = async (target: AIDestination) => {
    if (!activeTranslation) return;
    const currentVer =
      activeTranslation.versions.find(
        (v) => v.versionNumber === activeTranslation.currentVersionNumber
      ) || activeTranslation.versions[activeTranslation.versions.length - 1];

    setResultBusy(true);
    setResultBusyLabel(`Adapting structure for ${target}...`);
    setResultError(null);

    try {
      const res = await requestDestinationAdaptation({
        originalRequest: activeTranslation.originalRequest,
        currentVersion: currentVer,
        targetDestination: target,
      });

      const nextNum = Math.max(...activeTranslation.versions.map((v) => v.versionNumber)) + 1;
      const now = new Date().toISOString();

      const newVersion: TranslationVersion = {
        ...currentVer,
        versionNumber: nextNum,
        createdAt: now,
        changeSummary: res.changeSummary || `Adapted for ${target}`,
        destination: target,
        sections: res.sections,
        intentPreservation: res.intentPreservation,
        quality: res.quality,
        affectedSectionIds: res.affectedSectionIds,
        adaptationNotes: res.adaptationNotes,
      };

      updateTranslation(activeTranslation.id, (rec) => ({
        ...rec,
        status: 'Adapted',
        updatedAt: now,
        currentVersionNumber: nextNum,
        versions: [...rec.versions, newVersion],
      }));
      const startedAtMs = translationStartRef.current[activeTranslation.id];
      const isFirstAccept = !acceptedFlowIdsRef.current.has(activeTranslation.id);
      if (isFirstAccept) acceptedFlowIdsRef.current.add(activeTranslation.id);
      trackBetaEvent({
        type: 'translation_accepted',
        translationId: activeTranslation.id,
        destination: target,
        action: 'adapt',
        timeToUsableMs:
          isFirstAccept && startedAtMs ? Date.now() - startedAtMs : undefined,
      });
    } catch (err) {
      setResultError(err instanceof Error ? err.message : 'Unable to adapt instruction.');
    } finally {
      setResultBusy(false);
      setResultBusyLabel(null);
    }
  };

  const handleRegenerate = async () => {
    if (!activeTranslation) return;
    const currentVer =
      activeTranslation.versions.find(
        (v) => v.versionNumber === activeTranslation.currentVersionNumber
      ) || activeTranslation.versions[activeTranslation.versions.length - 1];

    const project = activeTranslation.projectId
      ? projects.find((p) => p.id === activeTranslation.projectId)
      : undefined;

    setResultBusy(true);
    setResultBusyLabel('Generating a fresh translation version...');
    setResultError(null);

    try {
      const res = await requestTranslation({
        requestText: activeTranslation.originalRequest,
        additionalContext: activeTranslation.additionalContext,
        mode: activeTranslation.mode,
        depth: currentVer.depth,
        destination: currentVer.destination,
        project,
        projectFields: activeTranslation.projectFieldsUsed,
        clarifications: activeTranslation.confirmedClarifications,
      });

      const nextNum = Math.max(...activeTranslation.versions.map((v) => v.versionNumber)) + 1;
      const now = new Date().toISOString();

      const newVersion: TranslationVersion = {
        versionNumber: nextNum,
        createdAt: now,
        changeSummary: 'Regenerated fresh draft',
        destination: currentVer.destination,
        depth: currentVer.depth,
        interpretedObjective: res.interpretedObjective,
        sections: res.sections,
        intentPreservation: res.intentPreservation,
        terminology: res.terminology,
        assumptions: res.assumptions.map((a) => ({ ...a, status: 'unreviewed' })),
        recommendations: res.recommendations,
        quality: res.quality,
      };

      updateTranslation(activeTranslation.id, (rec) => ({
        ...rec,
        updatedAt: now,
        currentVersionNumber: nextNum,
        versions: [...rec.versions, newVersion],
      }));
    } catch (err) {
      setResultError(err instanceof Error ? err.message : 'Unable to regenerate translation.');
    } finally {
      setResultBusy(false);
      setResultBusyLabel(null);
    }
  };

  const handleSelectVersion = (versionNumber: number) => {
    if (!activeTranslation) return;
    updateTranslation(activeTranslation.id, (rec) => ({
      ...rec,
      currentVersionNumber: versionNumber,
    }));
  };

  const handleRestoreVersion = (versionToRestore: TranslationVersion) => {
    if (!activeTranslation) return;
    const nextNum = Math.max(...activeTranslation.versions.map((v) => v.versionNumber)) + 1;
    const now = new Date().toISOString();

    const restoredVersion: TranslationVersion = {
      ...versionToRestore,
      versionNumber: nextNum,
      createdAt: now,
      changeSummary: `Restored from Version ${versionToRestore.versionNumber}`,
    };

    updateTranslation(activeTranslation.id, (rec) => ({
      ...rec,
      updatedAt: now,
      currentVersionNumber: nextNum,
      versions: [...rec.versions, restoredVersion],
    }));
  };

  const handleUpdateAssumption = (
    assumptionId: string,
    patch: Partial<AssumptionItem>
  ) => {
    if (!activeTranslation) return;
    updateTranslation(activeTranslation.id, (rec) => ({
      ...rec,
      versions: rec.versions.map((ver) => {
        if (ver.versionNumber !== rec.currentVersionNumber) return ver;
        return {
          ...ver,
          assumptions: ver.assumptions.map((a) =>
            a.id === assumptionId ? { ...a, ...patch } : a
          ),
        };
      }),
    }));
  };

  const handleStartWithProject = (projectId: string) => {
    setPreselectedProjectId(projectId);
    setDraftText('');
    setRoute('home');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <Sidebar
        currentRoute={route}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onNavigate={(next) => setRoute(next)}
        onNewTranslation={handleNewTranslation}
        recentTranslations={translations}
        activeTranslationId={activeTranslationId}
        onOpenTranslation={handleOpenTranslation}
        settings={settings}
        onChangeTheme={(theme) => updateSettings({ theme })}
        isEmptyHome={isEmptyHome}
        onExitToLanding={onExitToLanding}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <MobileNav
          isOpen={mobileMenuOpen}
          onOpen={() => setMobileMenuOpen(true)}
          onClose={() => setMobileMenuOpen(false)}
          currentRoute={route}
          onNavigate={(next) => setRoute(next)}
          onNewTranslation={handleNewTranslation}
          recentTranslations={translations}
          activeTranslationId={activeTranslationId}
          onOpenTranslation={handleOpenTranslation}
          settings={settings}
          onChangeTheme={(theme) => updateSettings({ theme })}
          isEmptyHome={isEmptyHome}
          onExitToLanding={onExitToLanding}
        />

        <main className="flex-1 min-w-0">
          {route === 'home' && (
            <IntentComposer
              initialMode={sessionModeOverride ?? settings.defaultMode}
              initialDepth={settings.defaultDepth}
              initialDestination={settings.preferredDestination}
              initialProjectId={preselectedProjectId}
              projects={projects}
              allowProjectContext={settings.allowProjectContext}
              draftText={draftText}
              onDraftTextChange={setDraftText}
              errorMessage={composerError}
              onDismissError={() => setComposerError(null)}
              onSubmit={handleComposerSubmit}
            />
          )}

          {route === 'processing' && pendingSubmission && (
            <ProcessingState
              phase={processingPhase}
              requestPreview={pendingSubmission.requestText}
              mode={pendingSubmission.mode}
              depth={pendingSubmission.depth}
              destination={pendingSubmission.destination}
              onCancel={() => setRoute('home')}
            />
          )}

          {route === 'clarify' && pendingSubmission && clarificationPlan && (
            <ClarificationFlow
              originalRequest={pendingSubmission.requestText}
              plan={clarificationPlan}
              depth={pendingSubmission.depth}
              destination={pendingSubmission.destination}
              onChangeDepth={(depth) =>
                setPendingSubmission((prev) => (prev ? { ...prev, depth } : prev))
              }
              onBackToComposer={() => {
                trackBetaEvent({
                  type: 'clarification_abandoned',
                  flowId: activeFlowRef.current?.flowId,
                  mode: 'deep',
                  destination: pendingSubmission.destination,
                  questionCount: clarificationPlan.questions.length,
                });
                setRoute('home');
              }}
              onComplete={({ answers, reviewedObjective, depth }) => {
                trackBetaEvent({
                  type: 'clarification_completed',
                  flowId: activeFlowRef.current?.flowId,
                  mode: 'deep',
                  depth,
                  destination: pendingSubmission.destination,
                  questionCount: clarificationPlan.questions.length,
                  answeredCount: answers.length,
                });
                executeTranslation(
                  { ...pendingSubmission, depth },
                  {
                    clarifications: answers,
                    reviewedObjective,
                    depthOverride: depth,
                  }
                );
              }}
            />
          )}

          {route === 'result' && activeTranslation && (
            <TranslationResultView
              record={activeTranslation}
              isBusy={resultBusy}
              busyLabel={resultBusyLabel}
              errorMessage={resultError}
              onDismissError={() => setResultError(null)}
              onBackToHome={() => setRoute('home')}
              onSaveManualEdits={handleSaveManualEdits}
              onRefine={handleRefine}
              onAdaptDestination={handleAdaptDestination}
              onRegenerate={handleRegenerate}
              onSelectVersion={handleSelectVersion}
              onRestoreVersion={handleRestoreVersion}
              onUpdateAssumption={handleUpdateAssumption}
              onInstructionAccepted={(action) => {
                const startedAtMs = translationStartRef.current[activeTranslation.id];
                const isFirstAccept = !acceptedFlowIdsRef.current.has(activeTranslation.id);
                if (isFirstAccept) acceptedFlowIdsRef.current.add(activeTranslation.id);
                trackBetaEvent({
                  type: 'translation_accepted',
                  translationId: activeTranslation.id,
                  action,
                  timeToUsableMs:
                    isFirstAccept && startedAtMs ? Date.now() - startedAtMs : undefined,
                });
              }}
            />
          )}

          {route === 'result' && !activeTranslation && (
            <div className="max-w-[640px] mx-auto px-6 py-20 text-center">
              <h1 className="font-editorial text-[32px] text-[var(--text-primary)]">
                No translation selected
              </h1>
              <p className="mt-2 text-[14.5px] text-[var(--text-secondary)]">
                Start a new translation or choose one from your history.
              </p>
              <button
                type="button"
                onClick={handleNewTranslation}
                className="mt-6 h-10 px-5 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium cursor-pointer"
              >
                New translation
              </button>
            </div>
          )}

          {route === 'history' && (
            <HistoryPage
              translations={translations}
              onOpenTranslation={handleOpenTranslation}
              onDeleteTranslation={(id) => {
                deleteTranslation(id);
                if (activeTranslationId === id) {
                  setActiveTranslationId(null);
                }
              }}
              onNewTranslation={handleNewTranslation}
            />
          )}

          {route === 'projects' && (
            <ProjectsPage
              projects={projects}
              translations={translations}
              onSaveProject={upsertProject}
              onDeleteProject={deleteProject}
              onStartTranslationWithProject={handleStartWithProject}
              onOpenTranslation={handleOpenTranslation}
            />
          )}

          {route === 'settings' && (
            <SettingsPage
              settings={settings}
              translationCount={translations.length}
              projectCount={projects.length}
              onUpdateSettings={updateSettings}
              onClearHistory={() => {
                clearHistory();
                setActiveTranslationId(null);
              }}
              onResetWorkspace={resetAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
