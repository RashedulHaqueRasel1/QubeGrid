"use client";
import { useEffect, useState } from "react";
import { Eye, PencilLine } from "lucide-react";
import { useEditorNav } from "@/context/EditorNav";
import { useTheme } from "@/context/ThemeContext";
import { TABS } from "@/lib/schema";
import type { PreviewMode, TabId } from "@/types/theme.types";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Segmented } from "@/components/ui/controls";
import { PreviewStage } from "@/components/editor/PreviewStage";
import { SettingsPanel } from "@/components/editor/SettingsPanel";
import { TopBar } from "@/components/editor/TopBar";

export default function Dashboard() {
  const [tab, setTab] = useState<TabId>("general");
  const [mode, setMode] = useState<PreviewMode>("desktop");
  /** Below the lg breakpoint the two panes become a switchable pair. */
  const [pane, setPane] = useState<"edit" | "preview">("edit");
  const [confirmingReset, setConfirmingReset] = useState(false);
  const { settings, undo, redo, reset } = useTheme();
  const { show } = useEditorNav();

  // Opening a tab also opens the page (or scrolls to the section) it edits.
  const changeTab = (next: TabId) => {
    setTab(next);
    const preview = TABS.find((t) => t.id === next)?.preview;
    if (preview) show(preview(settings));
  };

  // A 1280px desktop frame is unreadable on a phone, so start in mobile preview there.
  useEffect(() => {
    if (window.matchMedia("(max-width: 639px)").matches) setMode("mobile");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && (target as HTMLInputElement).type !== "range") return;
      const key = e.key.toLowerCase();
      if (key === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-shell">
      <TopBar mode={mode} onModeChange={setMode} onRequestReset={() => setConfirmingReset(true)} />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className={`min-h-0 flex-1 border-line lg:block lg:w-[420px] lg:flex-none lg:border-r xl:w-[460px] ${pane === "edit" ? "block" : "hidden"}`}>
          <SettingsPanel tab={tab} onTabChange={changeTab} />
        </aside>

        <section aria-label="Live preview" className={`min-h-0 min-w-0 flex-1 flex-col bg-shell lg:flex ${pane === "preview" ? "flex" : "hidden"}`}>
          <div className="flex items-center justify-center pt-3 sm:hidden">
            <Segmented
              label="Preview device"
              value={mode}
              onChange={setMode}
              options={[
                { value: "desktop", label: "Desktop" },
                { value: "mobile", label: "Mobile" },
              ]}
            />
          </div>
          <PreviewStage mode={mode} />
        </section>
      </div>

      <nav className="flex shrink-0 items-center justify-center border-t border-line bg-panel p-2 lg:hidden" aria-label="Editor view">
        <Segmented
          label="Editor view"
          value={pane}
          onChange={setPane}
          options={[
            { value: "edit", label: "Customize", icon: <PencilLine className="size-4" aria-hidden /> },
            { value: "preview", label: "Preview", icon: <Eye className="size-4" aria-hidden /> },
          ]}
        />
      </nav>

      <ConfirmDialog
        open={confirmingReset}
        title="Discard all changes?"
        description="Every setting, product and page returns to the default theme, and your saved copy in this browser is replaced. You can still bring your changes back with Undo."
        confirmLabel="Discard changes"
        onCancel={() => setConfirmingReset(false)}
        onConfirm={() => {
          reset();
          setConfirmingReset(false);
        }}
      />
    </div>
  );
}
