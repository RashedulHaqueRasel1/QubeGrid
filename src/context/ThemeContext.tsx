"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ThemeSettings } from "@/types/theme.types";
import { DEFAULT_SETTINGS } from "@/lib/defaults";

const STORAGE_KEY = "qubegrid-theme-settings-v1";
type Updater = (prev: ThemeSettings) => ThemeSettings;

interface ThemeContextValue {
  settings: ThemeSettings;
  update: (updater: Updater) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
  isDirty: boolean;
}
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(DEFAULT_SETTINGS);
  const [past, setPast] = useState<ThemeSettings[]>([]);
  const [future, setFuture] = useState<ThemeSettings[]>([]);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSettings({ ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as ThemeSettings) });
    } catch { /* ignore corrupt storage */ }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (loaded.current) localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const update = useCallback((updater: Updater) => {
    setSettings((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setPast((p) => [...p.slice(-49), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const undo = useCallback(() => {
    setPast((p) => {
      if (!p.length) return p;
      const previous = p[p.length - 1];
      setSettings((cur) => { setFuture((f) => [cur, ...f]); return previous; });
      return p.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f;
      const [next, ...rest] = f;
      setSettings((cur) => { setPast((p) => [...p, cur]); return next; });
      return rest;
    });
  }, []);

  const reset = useCallback(() => update(() => DEFAULT_SETTINGS), [update]);
  const isDirty = useMemo(() => JSON.stringify(settings) !== JSON.stringify(DEFAULT_SETTINGS), [settings]);

  const value = useMemo(() => ({
    settings, update, undo, redo, reset, isDirty,
    canUndo: past.length > 0, canRedo: future.length > 0,
  }), [settings, update, undo, redo, reset, isDirty, past.length, future.length]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
