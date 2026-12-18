import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProblemSection } from './components/ProblemSection';
import { SolutionSection } from './components/SolutionSection';
import { ExperiencesSection } from './components/ExperiencesSection';
import { DisciplinesSection } from './components/DisciplinesSection';
import { DestinationsSection } from './components/DestinationsSection';
import { ProductPreviewSection } from './components/ProductPreviewSection';
import { PricingSection } from './components/PricingSection';
import { IdentitySpecimenSection } from './components/IdentitySpecimenSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer } from './components/Footer';
import { EditorialSheet, SheetState } from './components/EditorialSheet';
import { IncantWorkspace } from './workspace/IncantWorkspace';
import {
  DisciplineItem,
  ExperienceMode,
  STUDIO_PRESETS,
} from './data/incantData';

type AppRoute = 'home' | 'brand' | 'app';

function getRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const pathname = window.location.pathname.replace(/\/+$/, '');
  if (pathname === '/brand') return 'brand';
  if (pathname === '/app' || pathname.startsWith('/app/')) return 'app';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromLocation());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light';
    }
    return 'light';
  });

  const [sheet, setSheet] = useState<SheetState>(null);
  const [studioPresetId, setStudioPresetId] = useState<string | null>(null);
  const [studioCustomThought, setStudioCustomThought] = useState<string | null>(
    null
  );
  const [studioMode, setStudioMode] = useState<ExperienceMode | null>(null);
  const [workspaceLaunchPayload, setWorkspaceLaunchPayload] = useState<{
    prompt?: string;
    mode?: ExperienceMode;
  } | null>(null);

  const studioRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('incant-theme', theme);
    } catch {
      // Ignore storage access restrictions
    }
  }, [theme]);

  const navigateToBrand = useCallback(() => {
    if (window.location.pathname !== '/brand') {
      window.history.pushState({}, '', '/brand');
    }
    setRoute('brand');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateHomeAndHash = useCallback((hash?: string) => {
    const targetHash = hash && hash !== '#top' ? hash : '';
    const nextUrl = targetHash ? `/${targetHash}` : '/';
    if (
      window.location.pathname !== '/' ||
      window.location.hash !== targetHash
    ) {
      window.history.pushState({}, '', nextUrl);
    }

    const scrollNow = () => {
      if (!targetHash) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.querySelector(targetHash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    setRoute((currentRoute) => {
      if (currentRoute !== 'home') {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(scrollNow);
        });
      } else {
        scrollNow();
      }
      return 'home';
    });
  }, []);

  const scrollToStudio = useCallback(() => {
    if (route !== 'home') {
      navigateHomeAndHash('#studio');
      return;
    }
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [route, navigateHomeAndHash]);

  const launchWorkspace = useCallback(
    (payload?: { prompt?: string; mode?: ExperienceMode }) => {
      setWorkspaceLaunchPayload(payload ?? null);
      if (!window.location.pathname.startsWith('/app')) {
        window.history.pushState({}, '', '/app');
      }
      setRoute('app');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        const raw = localStorage.getItem('incant-settings-v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          localStorage.setItem(
            'incant-settings-v1',
            JSON.stringify({ ...parsed, theme: next })
          );
        }
      } catch {
        // Ignore storage access restrictions
      }
      return next;
    });
  }, []);

  const handleConsumeWorkspacePayload = useCallback(() => {
    setWorkspaceLaunchPayload(null);
  }, []);

  const handleExitWorkspace = useCallback(() => {
    navigateHomeAndHash();
  }, [navigateHomeAndHash]);

  const handleSelectModeInStudio = (mode: ExperienceMode) => {
    setStudioMode(mode);
    scrollToStudio();
  };

  const handleLoadDisciplineInStudio = (discipline: DisciplineItem) => {
    const hasPreset = STUDIO_PRESETS.some(
      (p) => p.id === discipline.studioPresetId
    );
    if (hasPreset) {
      setStudioCustomThought(null);
      setStudioPresetId(discipline.studioPresetId);
    } else {
      setStudioPresetId(null);
      setStudioCustomThought(discipline.ordinaryThought);
    }
    scrollToStudio();
  };

  if (route === 'app') {
    return (
      <IncantWorkspace
        initialPrompt={workspaceLaunchPayload?.prompt}
        initialMode={workspaceLaunchPayload?.mode}
        onConsumeInitialPayload={handleConsumeWorkspacePayload}
        onExitToLanding={handleExitWorkspace}
        onThemeSync={setTheme}
      />
    );
  }

  return (
    <div className="min-h-screen bg-parchment text-obsidian dark:bg-obsidian dark:text-parchment transition-colors duration-200 overflow-x-clip">
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenAuth={(mode) => setSheet({ type: 'auth', mode })}
        onLaunchWorkspace={() => launchWorkspace()}
        onNavigateHomeAndHash={navigateHomeAndHash}
      />

      {route === 'brand' ? (
        <main>
          <IdentitySpecimenSection
            onBackToHome={() => navigateHomeAndHash()}
          />
        </main>
      ) : (
        <main>
          <HeroSection
            onTryIncant={() => launchWorkspace()}
            onOpenInWorkspace={(prompt) => launchWorkspace({ prompt })}
          />
          <ProblemSection />
          <SolutionSection />
          <ExperiencesSection onSelectModeInStudio={handleSelectModeInStudio} />
          <DisciplinesSection
            onLoadDisciplineInStudio={handleLoadDisciplineInStudio}
          />
          <DestinationsSection />
          <ProductPreviewSection
            externalPresetId={studioPresetId}
            externalCustomThought={studioCustomThought}
            externalMode={studioMode}
            studioRef={studioRef}
            onOpenFullWorkspace={(payload) => launchWorkspace(payload)}
          />
          <PricingSection
            onSelectPlan={(planName) =>
              setSheet({ type: 'auth', mode: 'getstarted', planName })
            }
          />
          <FinalCtaSection onStartWithIncant={() => launchWorkspace()} />
        </main>
      )}

      <Footer
        onOpenSheet={(topic) => setSheet({ type: 'info', topic })}
        onNavigateBrand={navigateToBrand}
        onNavigateHomeAndHash={navigateHomeAndHash}
        onLaunchWorkspace={() => launchWorkspace()}
      />

      <EditorialSheet
        sheet={sheet}
        onClose={() => setSheet(null)}
        onLaunchWorkspace={() => launchWorkspace()}
      />
    </div>
  );
}
