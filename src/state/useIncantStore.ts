import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_USER_SETTINGS,
  SEED_PROJECTS,
  SEED_TRANSLATIONS,
} from '../data/seedData';
import type {
  Project,
  ThemePreference,
  TranslationRecord,
  UserSettings,
} from '../types/incant';

const STORAGE_KEYS = {
  translations: 'incant-translations-v1',
  projects: 'incant-projects-v1',
  settings: 'incant-settings-v1',
  theme: 'incant-theme',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function applyThemeToDocument(theme: ThemePreference) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldBeDark = theme === 'dark' || (theme === 'system' && prefersDark);
  if (shouldBeDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // Ignore storage quota issues
  }
}

export function useIncantStore() {
  const [translations, setTranslations] = useState<TranslationRecord[]>(() =>
    loadJson<TranslationRecord[]>(STORAGE_KEYS.translations, SEED_TRANSLATIONS)
  );

  const [projects, setProjects] = useState<Project[]>(() =>
    loadJson<Project[]>(STORAGE_KEYS.projects, SEED_PROJECTS)
  );

  const [settings, setSettings] = useState<UserSettings>(() =>
    loadJson<UserSettings>(STORAGE_KEYS.settings, DEFAULT_USER_SETTINGS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.translations, JSON.stringify(translations));
    } catch {
      // Ignore storage quota issues
    }
  }, [translations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // Ignore storage quota issues
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  useEffect(() => {
    applyThemeToDocument(settings.theme);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (settings.theme === 'system') {
        applyThemeToDocument('system');
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [settings.theme]);

  const addTranslation = useCallback(
    (record: TranslationRecord) => {
      setTranslations((prev) => {
        if (!settings.saveHistory) {
          return [record, ...prev.filter((t) => t.id !== record.id)];
        }
        return [record, ...prev.filter((t) => t.id !== record.id)];
      });
    },
    [settings.saveHistory]
  );

  const updateTranslation = useCallback(
    (id: string, updater: (record: TranslationRecord) => TranslationRecord) => {
      setTranslations((prev) =>
        prev.map((item) => (item.id === id ? updater(item) : item))
      );
    },
    []
  );

  const deleteTranslation = useCallback((id: string) => {
    setTranslations((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setTranslations([]);
  }, []);

  const upsertProject = useCallback((project: Project) => {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === project.id);
      if (exists) {
        return prev.map((p) => (p.id === project.id ? project : p));
      }
      return [project, ...prev];
    });
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetAllData = useCallback(() => {
    setTranslations(SEED_TRANSLATIONS);
    setProjects(SEED_PROJECTS);
    setSettings(DEFAULT_USER_SETTINGS);
  }, []);

  return {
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
  };
}
