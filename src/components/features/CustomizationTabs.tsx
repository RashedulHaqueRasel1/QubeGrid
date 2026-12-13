"use client";
import { useTheme } from "@/context/ThemeContext";
import { PRODUCTS } from "@/lib/products";
import type { FontChoice } from "@/types/theme.types";
import { ColorInput, Field, ImageField, SelectInput, TextArea, TextInput, ToggleRow } from "@/components/ui/controls";

const FONTS: FontChoice[] = ["Inter", "Poppins", "Playfair Display", "Lora", "Space Grotesk"];
const wrap = "space-y-4";

export function GeneralTab() {
  const { settings, update } = useTheme();
  const g = settings.general;
  const set = (patch: Partial<typeof g>) => update((s) => ({ ...s, general: { ...s.general, ...patch } }));
  return (
    <div className={wrap}>
      <Field label="Store name"><TextInput value={g.storeName} onChange={(e) => set({ storeName: e.target.value })} /></Field>
      <Field label="Primary color"><ColorInput label="Primary color" value={g.primaryColor} onChange={(v) => set({ primaryColor: v })} /></Field>
      <Field label="Secondary color"><ColorInput label="Secondary color" value={g.secondaryColor} onChange={(v) => set({ secondaryColor: v })} /></Field>
      <Field label="Font">
        <SelectInput value={g.font} onChange={(e) => set({ font: e.target.value as FontChoice })}>
          {FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
        </SelectInput>
      </Field>
    </div>
  );
}

export function HeaderTab() {
  const { settings, update } = useTheme();
  const h = settings.header;
  const set = (patch: Partial<typeof h>) => update((s) => ({ ...s, header: { ...s.header, ...patch } }));
  return (
    <div className={wrap}>
      <ImageField label="Logo" value={h.logoUrl} onChange={(v) => set({ logoUrl: v })} />
      <ToggleRow label="Announcement bar" checked={h.showAnnouncement} onChange={(v) => set({ showAnnouncement: v })} />
      {h.showAnnouncement && (
        <Field label="Announcement text"><TextInput value={h.announcementText} onChange={(e) => set({ announcementText: e.target.value })} /></Field>
      )}
      <Field label="Navigation menu items" hint="One item per line.">
        <TextArea rows={5} value={h.menuItems.join("\n")}
          onChange={(e) => set({ menuItems: e.target.value.split("\n") })} />
      </Field>
    </div>
  );
}

export function HeroTab() {
  const { settings, update } = useTheme();
  const hero = settings.hero;
  const set = (patch: Partial<typeof hero>) => update((s) => ({ ...s, hero: { ...s.hero, ...patch } }));
  return (
    <div className={wrap}>
      <ToggleRow label="Show hero section" checked={hero.enabled} onChange={(v) => set({ enabled: v })} />
      <Field label="Heading"><TextInput value={hero.heading} onChange={(e) => set({ heading: e.target.value })} /></Field>
      <Field label="Subheading"><TextArea rows={3} value={hero.subheading} onChange={(e) => set({ subheading: e.target.value })} /></Field>
      <ImageField label="Background image" value={hero.backgroundImage} onChange={(v) => set({ backgroundImage: v })} />
      <Field label="Button text"><TextInput value={hero.buttonText} onChange={(e) => set({ buttonText: e.target.value })} /></Field>
      <Field label="Button URL"><TextInput value={hero.buttonUrl} onChange={(e) => set({ buttonUrl: e.target.value })} /></Field>
    </div>
  );
}

export function FeaturedTab() {
  const { settings, update } = useTheme();
  const f = settings.featured;
  const set = (patch: Partial<typeof f>) => update((s) => ({ ...s, featured: { ...s.featured, ...patch } }));
  const toggleProduct = (id: string) =>
    set({ selectedIds: f.selectedIds.includes(id) ? f.selectedIds.filter((x) => x !== id) : [...f.selectedIds, id] });
  return (
    <div className={wrap}>
      <ToggleRow label="Show featured products" checked={f.enabled} onChange={(v) => set({ enabled: v })} />
      <Field label="Section heading"><TextInput value={f.heading} onChange={(e) => set({ heading: e.target.value })} /></Field>
      <Field label={`Products to display: ${f.count}`}>
        <input type="range" min={1} max={8} value={f.count} aria-label="Number of products to display"
          className="w-full accent-teal-600" onChange={(e) => set({ count: Number(e.target.value) })} />
      </Field>
      <div>
        <p className="mb-2 text-[13px] font-medium text-slate-700">Select products ({f.selectedIds.length} selected)</p>
        <ul className="space-y-2">
          {PRODUCTS.map((p) => (
            <li key={p.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 transition hover:border-teal-300">
                <input type="checkbox" checked={f.selectedIds.includes(p.id)} onChange={() => toggleProduct(p.id)} className="h-4 w-4 accent-teal-600" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt="" className="h-10 w-10 rounded-md object-cover" />
                <span className="flex-1 text-sm text-slate-800">{p.name}</span>
                <span className="text-sm font-medium text-slate-500">${p.price}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function FooterTab() {
  const { settings, update } = useTheme();
  const f = settings.footer;
  const set = (patch: Partial<typeof f>) => update((s) => ({ ...s, footer: { ...s.footer, ...patch } }));
  return (
    <div className={wrap}>
      <Field label="Footer description"><TextArea rows={3} value={f.description} onChange={(e) => set({ description: e.target.value })} /></Field>
      <Field label="Facebook URL"><TextInput value={f.facebook} onChange={(e) => set({ facebook: e.target.value })} /></Field>
      <Field label="Instagram URL"><TextInput value={f.instagram} onChange={(e) => set({ instagram: e.target.value })} /></Field>
      <Field label="X / Twitter URL"><TextInput value={f.twitter} onChange={(e) => set({ twitter: e.target.value })} /></Field>
      <Field label="YouTube URL"><TextInput value={f.youtube} onChange={(e) => set({ youtube: e.target.value })} /></Field>
      <Field label="Copyright text"><TextInput value={f.copyright} onChange={(e) => set({ copyright: e.target.value })} /></Field>
    </div>
  );
}
