/** Settings module: user preferences persisted to localStorage and exposed via React context. */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readJson, writeJson } from './storage';

export type BoardTheme = 'walnut' | 'emerald' | 'slate' | 'rose';
export type AppTheme = 'dark' | 'light';

export interface Settings {
  showLegalMoves: boolean;
  highlightLastMove: boolean;
  showCoordinates: boolean;
  autoQueen: boolean;
  sound: boolean;
  animations: boolean;
  theme: AppTheme;
  boardTheme: BoardTheme;
  timeControlMinutes: number;
}

export const DEFAULT_SETTINGS: Settings = {
  showLegalMoves: true,
  highlightLastMove: true,
  showCoordinates: true,
  autoQueen: false,
  sound: true,
  animations: true,
  theme: 'dark',
  boardTheme: 'walnut',
  timeControlMinutes: 0,
};

const KEY = 'royal-gambit:settings';

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => readJson(KEY, DEFAULT_SETTINGS));

  useEffect(() => {
    writeJson(KEY, settings);
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.board = settings.boardTheme;
    document.documentElement.dataset.motion = settings.animations ? 'on' : 'off';
  }, [settings]);

  const value = useMemo<Ctx>(
    () => ({
      settings,
      update: (patch) => setSettings((s) => ({ ...s, ...patch })),
      reset: () => setSettings(DEFAULT_SETTINGS),
    }),
    [settings],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
