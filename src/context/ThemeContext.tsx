"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import type { SectionKey, ThemeSettings } from "@/types/theme.types";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { setIn } from "@/lib/path";

const STORAGE_KEY = "qubegrid-theme-settings-v2";
const HISTORY_LIMIT = 100;
/** Edits to the same field within this window collapse into one undo step (typing, dragging a color). */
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

/** Merges whatever is in storage over the defaults so an older or corrupted payload can never crash the app. */
function sanitize(raw: unknown): ThemeSettings | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<ThemeSettings>;
  const d = DEFAULT_SETTINGS;
  const order = Array.isArray(r.sectionOrder) ? r.sectionOrder : [];
  const sectionOrder = (["hero", "featured"] as SectionKey[]).every((k) => order.includes(k)) ? order : d.sectionOrder;
  return {
    general: { ...d.general, ...r.general },
    header: { ...d.header, ...r.header, navItems: Array.isArray(r.header?.navItems) ? r.header.navItems : d.header.navItems },
    hero: { ...d.hero, ...r.hero },
    featured: { ...d.featured, ...r.featured, selectedIds: Array.isArray(r.featured?.selectedIds) ? r.featured.selectedIds : d.featured.selectedIds },
    footer: { ...d.footer, ...r.footer, socials: Array.isArray(r.footer?.socials) ? r.footer.socials : d.footer.socials },
    sectionOrder,
  };
}

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface ThemeContextValue {
  settings: ThemeSettings;
  hydrated: boolean;
  saveStatus: SaveStatus;
  isDirty: boolean;
  canUndo: boolean;
  canRedo: boolean;
  /** Replace the value at a dot path, e.g. setValue("hero.heading", "Hi"). */
  setValue: (path: string, value: unknown) => void;
  /** Free-form update for changes that touch several fields at once. */
  update: (updater: Updater, key?: string) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  useEffect(() => {
    let stored: ThemeSettings | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) stored = sanitize(JSON.parse(raw));
    } catch {
      /* corrupt storage: fall back to defaults */
    }
    dispatch({ type: "hydrate", settings: stored });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    setSaveStatus("saving");
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.present));
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    }, 350);
    return () => clearTimeout(t);
  }, [state.present, state.hydrated]);

  const update = useCallback((updater: Updater, key?: string) => {
    dispatch({ type: "update", updater, key: key ?? null, at: Date.now() });
  }, []);
  const setValue = useCallback((path: string, value: unknown) => update((s) => setIn(s, path, value), path), [update]);
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      settings: state.present,
      hydrated: state.hydrated,
      saveStatus,
      isDirty: state.present !== DEFAULT_SETTINGS && JSON.stringify(state.present) !== JSON.stringify(DEFAULT_SETTINGS),
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      setValue,
      update,
      undo,
      redo,
      reset,
    }),
    [state.present, state.hydrated, state.past.length, state.future.length, saveStatus, setValue, update, undo, redo, reset],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
