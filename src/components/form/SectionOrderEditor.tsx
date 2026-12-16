"use client";
import { ArrowDown, ArrowUp, BookOpen, Eye, EyeOff, Image as ImageIcon, LayoutGrid, Mail, ShoppingBag, Truck } from "lucide-react";
import { arrayMove } from "@dnd-kit/sortable";
import { useTheme } from "@/context/ThemeContext";
import type { SectionKey } from "@/types/theme.types";
import { IconButton } from "@/components/ui/controls";
import { SortableList } from "@/components/form/SortableList";

const META: Record<SectionKey, { label: string; icon: typeof ImageIcon }> = {
  hero: { label: "Hero Section", icon: ImageIcon },
  featured: { label: "Featured Products", icon: ShoppingBag },
  showcase: { label: "Collections", icon: LayoutGrid },
  story: { label: "Story", icon: BookOpen },
  benefits: { label: "Benefits", icon: Truck },
  newsletter: { label: "Newsletter", icon: Mail },
};

export function SectionOrderEditor() {
  const { settings, setValue, update } = useTheme();
  const items = settings.sectionOrder.map((key) => ({ id: key }));
  const write = (keys: SectionKey[]) => update((s) => ({ ...s, sectionOrder: keys }));
  const move = (from: number, to: number) => write(arrayMove(settings.sectionOrder, from, to));

  return (
    <SortableList
      items={items}
      onReorder={(next) => write(next.map((i) => i.id as SectionKey))}
      handleLabel={(i) => META[i.id as SectionKey].label}
      renderItem={(item, index) => {
        const key = item.id as SectionKey;
        const { label, icon: Icon } = META[key];
        const enabled = settings[key].enabled;
        return (
          <div className="flex min-h-9 items-center gap-2">
            <Icon className="size-4 shrink-0 text-muted" aria-hidden />
            <span className="flex-1 truncate text-[13px] font-medium">{label}</span>
            <button
              type="button"
              aria-pressed={enabled}
              title={enabled ? "Hide this section" : "Show this section"}
              onClick={() => setValue(`${key}.enabled`, !enabled)}
              className={`inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-xs transition-colors hover:bg-black/5 ${enabled ? "text-success" : "text-faint"}`}
            >
              {enabled ? <Eye className="size-3.5" aria-hidden /> : <EyeOff className="size-3.5" aria-hidden />}
              {enabled ? "Visible" : "Hidden"}
            </button>
            <div className="flex">
              <IconButton label={`Move ${label} up`} className="size-7" disabled={index === 0} onClick={() => move(index, index - 1)}>
                <ArrowUp className="size-3.5" aria-hidden />
              </IconButton>
              <IconButton label={`Move ${label} down`} className="size-7" disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>
                <ArrowDown className="size-3.5" aria-hidden />
              </IconButton>
            </div>
          </div>
        );
      }}
    />
  );
}
