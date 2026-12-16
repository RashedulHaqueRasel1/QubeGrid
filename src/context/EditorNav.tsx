"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { parsePath } from "@/lib/store-router";

/**
 * Which store page the preview shows. Kept outside the preview so the settings panel can
 * open the page being edited, and so Back and Forward work without touching the browser's history.
 */
interface EditorNav {
  path: string;
  /** Bumped when the editor (not a shopper's click) asks for a page or section. */
  jump: { id: number; hash: string };
  canGoBack: boolean;
  canGoForward: boolean;
  /** Used by links inside the preview. */
  onNavigate: (path: string, replace: boolean) => void;
  /** Used by the editor: opens a page and, with "/#hero", scrolls to a section. */
  show: (path: string) => void;
  back: () => void;
  forward: () => void;
}

const EditorNavContext = createContext<EditorNav | null>(null);

export function EditorNavProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState({ entries: ["/"], index: 0 });
  const [jump, setJump] = useState({ id: 0, hash: "" });

  const onNavigate = useCallback((path: string, replace: boolean) => {
    setHistory((h) => {
      if (h.entries[h.index] === path) return h;
      const entries = [...h.entries.slice(0, replace ? h.index : h.index + 1), path].slice(-50);
      return { entries, index: entries.length - 1 };
    });
  }, []);
  const show = useCallback(
    (to: string) => {
      const { pathname, params, hash } = parsePath(to);
      const query = params.toString();
      onNavigate(query ? `${pathname}?${query}` : pathname, false);
      setJump((j) => ({ id: j.id + 1, hash }));
    },
    [onNavigate],
  );
  const step = useCallback((by: number) => setHistory((h) => ({ ...h, index: Math.min(h.entries.length - 1, Math.max(0, h.index + by)) })), []);
  const back = useCallback(() => step(-1), [step]);
  const forward = useCallback(() => step(1), [step]);

  const value = useMemo<EditorNav>(
    () => ({
      path: history.entries[history.index],
      jump,
      canGoBack: history.index > 0,
      canGoForward: history.index < history.entries.length - 1,
      onNavigate,
      show,
      back,
      forward,
    }),
    [history, jump, onNavigate, show, back, forward],
  );
  return <EditorNavContext.Provider value={value}>{children}</EditorNavContext.Provider>;
}

export function useEditorNav(): EditorNav {
  const ctx = useContext(EditorNavContext);
  if (!ctx) throw new Error("useEditorNav must be used inside <EditorNavProvider>");
  return ctx;
}
