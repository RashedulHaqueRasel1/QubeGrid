"use client";
import type { FontChoice } from "@/types/theme.types";

export function FontPicker({ label, value, options, onChange }: { label: string; value: FontChoice; options: FontChoice[]; onChange: (v: FontChoice) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2">
      {options.map((font) => {
        const on = font === value;
        return (
          <button
            key={font}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(font)}
            className={`rounded-lg border px-3 py-2.5 text-left transition-[border-color,box-shadow,background-color] duration-150 ${on ? "border-accent bg-accent-soft ring-2 ring-accent/20" : "border-line bg-panel hover:border-line-strong"}`}
          >
            <span className="block text-2xl leading-none text-ink" style={{ fontFamily: `'${font}', sans-serif` }}>
              Aa
            </span>
            <span className="mt-1.5 block truncate text-xs font-medium text-muted">{font}</span>
          </button>
        );
      })}
    </div>
  );
}
