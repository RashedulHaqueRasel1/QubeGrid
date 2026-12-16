"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import type { ThemeSettings } from "@/types/theme.types";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { setIn } from "@/lib/path";
import { sanitize } from "@/lib/sanitize";

const STORAGE_KEY = "qubegrid-theme-settings-v3";
const HISTORY_LIMIT = 100;
/** Continuous edits to the same field within this window collapse into one undo step (typing, dragging a color). */
const COALESCE_MS = 900;

type Updater = (prev: ThemeSettings) => ThemeSettings;

interface HistoryState {
  past: ThemeSettings[];
  present: ThemeSettings;
  future: ThemeSettings[];
  lastKey: string | null;
  lastAt: number;
  hydrated: boolean;
}

type Action =
  | { type: "hydrate"; settings: ThemeSettings | null }
  | { type: "update"; updater: Updater; key: string | null; at: number }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset" };

const initialState: HistoryState = {
  past: [],
  present: DEFAULT_SETTINGS,
  future: [],
  lastKey: null,
  lastAt: 0,
  hydrated: false,
};

function reducer(state: HistoryState, action: Action): HistoryState {
  switch (action.type) {
    case "hydrate":
      return { ...state, present: action.settings ?? state.present, hydrated: true };
    case "update": {
      const next = action.updater(state.present);
      if (next === state.present) return state;
      const coalesce = action.key !== null && action.key === state.lastKey && action.at - state.lastAt < COALESCE_MS;
      return {
        ...state,
        past: coalesce ? state.past : [...state.past.slice(-(HISTORY_LIMIT - 1)), state.present],
        present: next,
        future: [],
        lastKey: action.key,
        lastAt: action.at,
      };
    }
    case "undo": {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return { ...state, past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future], lastKey: null };
    }
    case "redo": {
      if (state.future.length === 0) return state;
      const [next, ...rest] = state.future;
      return { ...state, past: [...state.past, state.present], present: next, future: rest, lastKey: null };
    }
    case "reset":
      if (state.present === DEFAULT_SETTINGS) return state;
      return { ...state, past: [...state.past.slice(-(HISTORY_LIMIT - 1)), state.present], present: DEFAULT_SETTINGS, future: [], lastKey: null };
  }
}

function readStored(): ThemeSettings | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : null;
  } catch {
    return null; // corrupt or blocked storage: fall back to defaults
  }
}

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface ThemeContextValue {
  settings: ThemeSettings;
  hydrated: boolean;
  saveStatus: SaveStatus;
  isDirty: boolean;
  canUndo: boolean;
  canRedo: boolean;
  /**
   * Replace the value at a dot path, e.g. setValue("hero.heading", "Hi").
   * Pass `merge` for continuous input (typing, sliders) so a burst of edits becomes one undo step.
   */
  setValue: (path: string, value: unknown, merge?: boolean) => void;
  /** Free-form update for changes that touch several fields at once. */
  update: (updater: Updater, key?: string) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * `readOnly` is for the standalone store: it never writes settings, and follows
 * the editor live when both are open in different tabs.
 */
export function ThemeProvider({ children, readOnly = false }: { children: ReactNode; readOnly?: boolean }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const lastSaved = useRef<ThemeSettings | null>(null);

  useEffect(() => {
    const stored = readStored();
    lastSaved.current = stored ?? DEFAULT_SETTINGS;
    dispatch({ type: "hydrate", settings: stored });
  }, []);

  useEffect(() => {
    if (!readOnly) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) dispatch({ type: "hydrate", settings: readStored() ?? DEFAULT_SETTINGS });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [readOnly]);

  useEffect(() => {
    if (readOnly || !state.hydrated || state.present === lastSaved.current) return;
    setSaveStatus("saving");
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.present));
        lastSaved.current = state.present;
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    }, 350);
    return () => clearTimeout(t);
  }, [readOnly, state.present, state.hydrated]);

  const update = useCallback((updater: Updater, key?: string) => {
    dispatch({ type: "update", updater, key: key ?? null, at: Date.now() });
  }, []);
  const setValue = useCallback((path: string, value: unknown, merge = false) => update((s) => setIn(s, path, value), merge ? path : undefined), [update]);
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  const isDirty = useMemo(() => state.present !== DEFAULT_SETTINGS && JSON.stringify(state.present) !== JSON.stringify(DEFAULT_SETTINGS), [state.present]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      settings: state.present,
      hydrated: state.hydrated,
      saveStatus,
      isDirty,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      setValue,
      update,
      undo,
      redo,
      reset,
    }),
    [state.present, state.hydrated, state.past.length, state.future.length, saveStatus, isDirty, setValue, update, undo, redo, reset],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
