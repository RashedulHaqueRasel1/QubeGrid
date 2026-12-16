"use client";
import { useRef } from "react";
import { FormRenderer } from "@/components/form/FormRenderer";
import { TABS } from "@/lib/schema";
import type { TabId } from "@/types/theme.types";

export function SettingsPanel({ tab, onTabChange }: { tab: TabId; onTabChange: (t: TabId) => void }) {
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Arrow-key navigation between tabs, as expected from a tablist.
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length];
    onTabChange(next.id);
    tabRefs.current[next.id]?.focus(); // also scrolls the rail when the tab is out of view
  };

  return (
    <div className="flex h-full min-h-0 bg-panel">
      <div role="tablist" aria-label="Customization sections" aria-orientation="vertical" className="no-scrollbar flex w-[88px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-line bg-panel-alt p-2">
        {TABS.map((t, i) => {
          const on = t.id === tab;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={on}
              aria-controls={`panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => onTabChange(t.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`flex flex-col items-center shrink-0 gap-1 rounded-lg px-0.5 py-2 text-center text-[11px] leading-tight font-medium transition-[background-color,color,box-shadow] duration-150 ${on ? "bg-panel text-accent shadow-[0_1px_2px_rgb(16_24_40/0.12),0_0_0_1px_rgb(16_24_40/0.04)]" : "text-muted hover:bg-black/5 hover:text-ink"} ${t.startsBlock ? "mt-3" : ""}`}
            >
              <Icon className="size-[18px]" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`} key={active.id} className="scroll-thin min-w-0 flex-1 overflow-y-auto">
        <div className="sticky top-0 z-10 border-b border-line bg-panel/95 px-5 py-4 backdrop-blur">
          <h2 className="text-[15px] font-semibold tracking-tight">{active.title}</h2>
          <p className="mt-0.5 text-xs text-muted">{active.description}</p>
        </div>
        <FormRenderer groups={active.groups} />
      </div>
    </div>
  );
}
