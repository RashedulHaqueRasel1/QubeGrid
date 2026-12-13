"use client";
import { useEffect, useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import type { PreviewMode, TabId } from "@/types/theme.types";
import { FeaturedTab, FooterTab, GeneralTab, HeaderTab, HeroTab } from "@/components/features/CustomizationTabs";
import StorefrontPreview from "@/components/features/StorefrontPreview";

const TABS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: "general", label: "General", icon: "⚙" },
  { id: "header", label: "Header", icon: "▤" },
  { id: "hero", label: "Hero Section", icon: "▦" },
  { id: "featured", label: "Featured Products", icon: "▩" },
  { id: "footer", label: "Footer", icon: "▥" },
];
const TAB_PANELS: Record<TabId, () => React.JSX.Element> = {
  general: GeneralTab, header: HeaderTab, hero: HeroTab, featured: FeaturedTab, footer: FooterTab,
};

export default function Dashboard() {
  const [tab, setTab] = useState<TabId>("general");
  const [mode, setMode] = useState<PreviewMode>("desktop");
  const [confirmReset, setConfirmReset] = useState(false);
  const { settings, update, undo, redo, canUndo, canRedo, reset, isDirty } = useTheme();
  const Panel = TAB_PANELS[tab];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const swapSections = () =>
    update((s) => ({ ...s, sectionOrder: [...s.sectionOrder].reverse() as typeof s.sectionOrder }));

  const btn = "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 font-bold text-white">Q</span>
          <div>
            <h1 className="text-[15px] font-bold leading-tight text-slate-900">QubeGrid Theme Customizer</h1>
            <p className="text-xs text-slate-400">{settings.general.storeName} · {isDirty ? "Unsaved changes saved locally" : "Default theme"}</p>
          </div>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button className={btn} onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">↩ Undo</button>
          <button className={btn} onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">↪ Redo</button>
          <button className={btn} onClick={swapSections} title="Swap hero and featured section order">⇅ Reorder sections</button>
          <button className={`${btn} text-red-600`} onClick={() => setConfirmReset(true)} disabled={!isDirty}>Reset theme</button>
          <div className="flex overflow-hidden rounded-lg border border-slate-300" role="group" aria-label="Preview mode">
            {(["desktop", "mobile"] as PreviewMode[]).map((m) => (
              <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m}
                className={`px-3 py-1.5 text-sm font-medium capitalize transition ${mode === m ? "bg-teal-700 text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`}>
                {m === "desktop" ? "🖥 Desktop" : "📱 Mobile"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="w-full shrink-0 border-b border-slate-200 bg-white lg:w-[380px] lg:border-b-0 lg:border-r">
          <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col" aria-label="Customization sections">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${tab === t.id ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200" : "text-slate-600 hover:bg-slate-50"}`}>
                <span aria-hidden>{t.icon}</span>{t.label}
              </button>
            ))}
          </nav>
          <div className="border-t border-slate-100 p-5">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-400">{TABS.find((t) => t.id === tab)?.label}</h2>
            <Panel />
          </div>
        </aside>

        <main className="flex-1 overflow-auto bg-[radial-gradient(circle,#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] p-4 sm:p-8">
          <div className={`mx-auto transition-all duration-500 ease-in-out ${mode === "mobile" ? "max-w-[390px]" : "max-w-6xl"}`}>
            <div className={`overflow-hidden bg-white shadow-xl ring-1 ring-slate-200 ${mode === "mobile" ? "rounded-[2rem] ring-8 ring-slate-900" : "rounded-xl"}`}>
              <StorefrontPreview mode={mode} />
            </div>
            <p className="mt-4 text-center text-xs text-slate-400">Live preview — every change updates instantly. Settings persist in your browser.</p>
          </div>
        </main>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="reset-title">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h2 id="reset-title" className="text-lg font-bold text-slate-900">Discard all changes?</h2>
            <p className="mt-2 text-sm text-slate-500">Your customization will return to the default theme. You can still undo this afterwards.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button className={btn} onClick={() => setConfirmReset(false)}>Keep editing</button>
              <button className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-700"
                onClick={() => { reset(); setConfirmReset(false); }}>Discard changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
