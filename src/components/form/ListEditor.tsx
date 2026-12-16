"use client";
import { Plus, Trash2 } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { getIn, setIn, uid } from "@/lib/path";
import type { NavItem, SocialLink, SocialPlatform } from "@/types/theme.types";
import { LINK_SUGGESTIONS_ID } from "@/components/form/LinkSuggestions";
import { Button, IconButton, SelectInput, TextInput } from "@/components/ui/controls";
import { SOCIAL_LABELS, SOCIAL_PLATFORMS, SocialIcon } from "@/components/ui/SocialIcon";
import { SortableList } from "@/components/form/SortableList";

interface Props {
  path: string;
  kind: "nav" | "social";
  max: number;
  addLabel: string;
}

/** One editor for both repeatable lists (navigation and social links): add, remove, drag to reorder. */
export function ListEditor({ path, kind, max, addLabel }: Props) {
  const { settings, update } = useTheme();
  const items = (getIn(settings, path) as Array<NavItem | SocialLink>) ?? [];
  const write = (next: Array<NavItem | SocialLink>, key?: string) => update((s) => setIn(s, path, next), key);

  const patch = (id: string, change: Partial<NavItem & SocialLink>) =>
    write(items.map((i) => (i.id === id ? { ...i, ...change } : i)), `${path}.${id}.${Object.keys(change).join()}`);

  const add = () =>
    write([...items, kind === "nav" ? { id: uid(), label: "New link", url: "/shop" } : { id: uid(), platform: nextPlatform(items as SocialLink[]), url: "https://" }]);

  return (
    <div className="space-y-2.5">
      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-line-strong px-3 py-5 text-center text-xs text-muted">
          {kind === "nav" ? "No links yet." : "No social links yet. Icons appear in the footer once you add one."}
        </p>
      )}
      <SortableList
        items={items}
        onReorder={(next) => write(next)}
        handleLabel={(i) => ("label" in i ? i.label : SOCIAL_LABELS[i.platform])}
        renderItem={(item) =>
          "label" in item ? (
            <div className="flex items-start gap-1.5">
              <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5">
                <TextInput aria-label="Menu label" placeholder="Label" value={item.label} onChange={(e) => patch(item.id, { label: e.target.value })} />
                <TextInput aria-label="Menu link" placeholder="/shop" list={LINK_SUGGESTIONS_ID} value={item.url} onChange={(e) => patch(item.id, { url: e.target.value })} />
              </div>
              <IconButton label={`Remove ${item.label || "menu item"}`} onClick={() => write(items.filter((i) => i.id !== item.id))}>
                <Trash2 className="size-4" aria-hidden />
              </IconButton>
            </div>
          ) : (
            <div className="flex items-start gap-1.5">
              <div className="grid min-w-0 flex-1 grid-cols-[auto_1fr] gap-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-panel-alt text-ink ring-1 ring-line">
                    <SocialIcon platform={item.platform} className="size-4" />
                  </span>
                  <div className="w-[7.5rem]">
                    <SelectInput aria-label="Platform" value={item.platform} onChange={(e) => patch(item.id, { platform: e.target.value as SocialPlatform })}>
                      {SOCIAL_PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {SOCIAL_LABELS[p]}
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                </div>
                <TextInput aria-label={`${SOCIAL_LABELS[item.platform]} URL`} placeholder="https://" value={item.url} onChange={(e) => patch(item.id, { url: e.target.value })} />
              </div>
              <IconButton label={`Remove ${SOCIAL_LABELS[item.platform]}`} onClick={() => write(items.filter((i) => i.id !== item.id))}>
                <Trash2 className="size-4" aria-hidden />
              </IconButton>
            </div>
          )
        }
      />
      <Button className="w-full" onClick={add} disabled={items.length >= max}>
        <Plus className="size-4" aria-hidden />
        {items.length >= max ? `Limit of ${max} reached` : addLabel}
      </Button>
    </div>
  );
}

function nextPlatform(items: SocialLink[]): SocialPlatform {
  return SOCIAL_PLATFORMS.find((p) => !items.some((i) => i.platform === p)) ?? "facebook";
}
