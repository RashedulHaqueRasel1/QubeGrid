"use client";
import { Check } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { formatMoney } from "@/lib/shop";
import { Button } from "@/components/ui/controls";

export function ProductPicker() {
  const { settings, setValue } = useTheme();
  const { products, general } = settings;
  const { count } = settings.featured;
  // Products deleted from the catalog stay out of the count.
  const selectedIds = settings.featured.selectedIds.filter((id) => products.some((p) => p.id === id));
  const toggle = (id: string) => setValue("featured.selectedIds", selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  const shown = Math.min(count, selectedIds.length);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted" aria-live="polite">
          {selectedIds.length} selected · <span className="font-medium text-ink">{shown}</span> shown in preview
        </p>
        <div className="flex gap-1">
          <Button variant="ghost" className="h-7 px-2 text-xs" onClick={() => setValue("featured.selectedIds", products.map((p) => p.id))} disabled={selectedIds.length === products.length}>
            Select all
          </Button>
          <Button variant="ghost" className="h-7 px-2 text-xs" onClick={() => setValue("featured.selectedIds", [])} disabled={selectedIds.length === 0}>
            Clear
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted">Products appear in the order you select them.</p>
      <ul className="grid grid-cols-2 gap-2.5">
        {products.map((p) => {
          const on = selectedIds.includes(p.id);
          return (
            <li key={p.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggle(p.id)}
                className={`group relative block w-full overflow-hidden rounded-lg border text-left transition-[border-color,box-shadow] duration-150 ${on ? "border-accent ring-2 ring-accent/20" : "border-line hover:border-line-strong"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt="" loading="lazy" className={`aspect-[4/3] w-full object-cover transition duration-200 ${on ? "" : "opacity-90 group-hover:opacity-100"}`} />
                <span className={`absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full border transition-colors duration-150 ${on ? "border-accent bg-accent text-white" : "border-white/90 bg-black/25 text-transparent"}`}>
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
                <span className="block px-2.5 py-2">
                  <span className="block truncate text-[13px] font-medium text-ink">{p.name}</span>
                  <span className="block text-xs tabular-nums text-muted">{formatMoney(p.price, general.currency)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
