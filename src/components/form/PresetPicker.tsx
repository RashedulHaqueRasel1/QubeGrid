"use client";
import { useTheme } from "@/context/ThemeContext";
import { fontStack } from "@/lib/fonts";
import { PRESETS, type ThemePreset } from "@/lib/presets";
import type { GeneralSettings } from "@/types/theme.types";

export function PresetPicker() {
  const { settings, update } = useTheme();
  const matches = (p: ThemePreset) => Object.entries(p.values).every(([key, value]) => settings.general[key as keyof GeneralSettings] === value);
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {PRESETS.map((p) => {
        const on = matches(p);
        const { primaryColor, secondaryColor, backgroundColor, textColor, headingFont } = p.values;
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            onClick={() => update((s) => ({ ...s, general: { ...s.general, ...p.values } }))}
            className={`overflow-hidden rounded-lg border text-left transition-[border-color,box-shadow] duration-150 ${on ? "border-accent ring-2 ring-accent/20" : "border-line hover:border-line-strong"}`}
          >
            <span className="flex h-14 items-end justify-between px-2.5 pb-2" style={{ background: backgroundColor, color: textColor }}>
              <span className="text-xl leading-none font-bold" style={{ fontFamily: fontStack(headingFont) }}>
                Aa
              </span>
              <span className="flex gap-1">
                <span className="size-3.5 rounded-full" style={{ background: primaryColor }} />
                <span className="size-3.5 rounded-full" style={{ background: secondaryColor }} />
              </span>
            </span>
            <span className="block truncate border-t border-line bg-panel px-2.5 py-1.5 text-xs font-medium text-ink">{p.name}</span>
          </button>
        );
      })}
    </div>
  );
}
