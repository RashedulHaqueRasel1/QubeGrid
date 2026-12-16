import type { SectionKey, ThemeSettings } from "@/types/theme.types";
import { BLANK, DEFAULT_SETTINGS, SECTION_KEYS } from "./defaults";
import { FONT_OPTIONS } from "./fonts";
import { uid } from "./path";

type Dict = Record<string, unknown>;
const isObject = (v: unknown): v is Dict => typeof v === "object" && v !== null && !Array.isArray(v);

/** The shape each saved list entry must have. */
const TEMPLATES: Record<string, Dict> = {
  "header.navItems": { ...BLANK.nav },
  "footer.links": { ...BLANK.nav },
  "footer.socials": { ...BLANK.social },
  "benefits.items": { ...BLANK.benefit },
  "about.values": { ...BLANK.text },
  "contact.faqs": { ...BLANK.text },
  products: { ...BLANK.product },
  collections: { ...BLANK.collection },
};

/** Fields that only accept a fixed set of values. */
const CHOICES: Record<string, readonly string[]> = {
  "general.headingFont": FONT_OPTIONS,
  "general.font": FONT_OPTIONS,
  "general.corners": ["sharp", "soft", "round"],
  "header.layout": ["left", "center"],
  "header.searchStyle": ["bar", "icon"],
  "hero.layout": ["overlay", "split"],
  "hero.align": ["left", "center"],
  "hero.height": ["compact", "regular", "tall"],
  "story.imageSide": ["left", "right"],
  "shopPage.imageShape": ["portrait", "square", "landscape"],
  "footer.style": ["dark", "light", "brand"],
  "footer.socials.platform": ["facebook", "instagram", "x", "youtube"],
  "benefits.items.icon": ["truck", "returns", "shield", "gift", "support", "leaf"],
};

/** Walks the defaults and keeps a saved value only when its type (and allowed values) match. */
function conform(base: unknown, raw: unknown, path: string): unknown {
  if (Array.isArray(base)) {
    if (!Array.isArray(raw)) return base;
    const template = TEMPLATES[path];
    if (!template) return raw.filter((v) => typeof v === "string");
    const seen = new Set<string>();
    return raw.filter(isObject).map((entry) => {
      const item = conform(template, entry, path) as Dict;
      if (!item.id || seen.has(String(item.id))) item.id = uid();
      seen.add(String(item.id));
      return item;
    });
  }
  if (isObject(base)) {
    const source = isObject(raw) ? raw : {};
    return Object.fromEntries(Object.entries(base).map(([key, value]) => [key, conform(value, source[key], path ? `${path}.${key}` : key)]));
  }
  if (typeof raw !== typeof base) return base;
  if (typeof raw === "number" && !Number.isFinite(raw)) return base;
  if (CHOICES[path] && !CHOICES[path].includes(raw as string)) return base;
  return raw;
}

/** Turns whatever is in storage into valid settings, so an old or corrupted payload can never crash the app. */
export function sanitize(raw: unknown): ThemeSettings | null {
  if (!isObject(raw)) return null;
  const settings = conform(DEFAULT_SETTINGS, raw, "") as ThemeSettings;
  const known = [...new Set(settings.sectionOrder)].filter((k): k is SectionKey => SECTION_KEYS.includes(k));
  return { ...settings, sectionOrder: [...known, ...SECTION_KEYS.filter((k) => !known.includes(k))] };
}
