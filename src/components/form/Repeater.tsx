"use client";
import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { useEditorNav } from "@/context/EditorNav";
import { useTheme } from "@/context/ThemeContext";
import { getIn, setIn, uid } from "@/lib/path";
import type { FieldSchema } from "@/lib/schema";
import { Button, IconButton, TextInput } from "@/components/ui/controls";
import { FieldRenderer } from "@/components/form/FormRenderer";
import { SortableList } from "@/components/form/SortableList";

type Item = { id: string } & Record<string, unknown>;

/** An editable list of cards (products, collections, questions…). Each card opens into the fields described by the schema. */
export function Repeater({ field }: { field: Extract<FieldSchema, { type: "repeater" }> }) {
  const { path, max, addLabel, titleKey, imageKey, itemFields, blank, preview } = field;
  const { settings, update } = useTheme();
  const { show } = useEditorNav();
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const items = (getIn(settings, path) as Item[] | undefined) ?? [];
  const write = (next: Item[]) => update((s) => setIn(s, path, next));

  const title = (item: Item) => String(item[titleKey] || "Untitled");
  const term = filter.trim().toLowerCase();
  const visible = term ? items.filter((i) => title(i).toLowerCase().includes(term)) : items;

  const open = (id: string) => {
    setOpenId(id);
    if (preview) show(preview(id));
  };
  const add = () => {
    const id = uid();
    write([{ ...blank(settings), id } as Item, ...items]);
    setFilter("");
    open(id);
  };

  const row = (item: Item) => {
    const expanded = item.id === openId;
    const index = items.indexOf(item);
    const image = imageKey ? String(item[imageKey] ?? "") : "";
    return (
      <div>
        <div className="flex min-h-9 items-center gap-1">
          <button type="button" aria-expanded={expanded} onClick={() => (expanded ? setOpenId(null) : open(item.id))} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md text-left">
            {imageKey && (
              // eslint-disable-next-line @next/next/no-img-element
              <span className="size-9 shrink-0 overflow-hidden rounded-md bg-panel-alt ring-1 ring-line">{image && <img src={image} alt="" loading="lazy" className="size-full object-cover" />}</span>
            )}
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{title(item)}</span>
            <ChevronDown className={`size-4 shrink-0 text-faint transition-transform duration-150 ${expanded ? "rotate-180" : ""}`} aria-hidden />
          </button>
          <IconButton label={`Delete ${title(item)}`} onClick={() => write(items.filter((i) => i.id !== item.id))}>
            <Trash2 className="size-4" aria-hidden />
          </IconButton>
        </div>
        {expanded && (
          <div className="mt-3 space-y-4 border-t border-line pt-3.5 pb-1">
            {itemFields.map((f) => (
              <FieldRenderer key={f.path} field={{ ...f, path: `${path}.${index}.${f.path}` }} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-2.5">
      <Button className="w-full" onClick={add} disabled={items.length >= max}>
        <Plus className="size-4" aria-hidden />
        {items.length >= max ? `Limit of ${max} reached` : addLabel}
      </Button>
      {items.length > 8 && <TextInput aria-label={`Find in ${field.label.toLowerCase()}`} placeholder="Find by name" value={filter} onChange={(e) => setFilter(e.target.value)} />}
      {visible.length === 0 && <p className="rounded-lg border border-dashed border-line-strong px-3 py-5 text-center text-xs text-muted">{term ? "Nothing matches that name." : "Nothing here yet."}</p>}
      {/* Dragging only makes sense on the full list, so a filtered list keeps its saved order. */}
      <SortableList items={visible} onReorder={(next) => !term && write(next)} handleLabel={title} renderItem={row} />
    </div>
  );
}
