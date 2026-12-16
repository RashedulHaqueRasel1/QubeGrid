import type { ComponentType } from "react";
import { Image as ImageIcon, PanelBottom, PanelTop, ShoppingBag, SlidersHorizontal } from "lucide-react";
import type { FontChoice, TabId, ThemeSettings } from "@/types/theme.types";
import { PRODUCTS } from "./products";

/**
 * The customization panel is described as data. <FormRenderer> turns these
 * definitions into real controls, so adding an option means adding an entry here,
 * not writing another form component.
 */
interface BaseField {
  /** Dot path into ThemeSettings, e.g. "hero.heading". */
  path: string;
  label: string;
  hint?: string;
  /** Hide the field unless this returns true. */
  visibleWhen?: (settings: ThemeSettings) => boolean;
}

export type FieldSchema =
  | (BaseField & { type: "text"; placeholder?: string })
  | (BaseField & { type: "url"; placeholder?: string })
  | (BaseField & { type: "textarea"; rows?: number })
  | (BaseField & { type: "color" })
  | (BaseField & { type: "font"; options: FontChoice[] })
  | (BaseField & { type: "toggle" })
  | (BaseField & { type: "range"; min: number; max: number })
  | (BaseField & { type: "image"; maxDimension: number; keepAlpha?: boolean })
  | (BaseField & { type: "list"; kind: "nav" | "social"; max: number; addLabel: string })
  | (BaseField & { type: "products" })
  | (BaseField & { type: "section-order" });

export interface FieldGroup {
  title?: string;
  description?: string;
  fields: FieldSchema[];
}

export interface TabSchema {
  id: TabId;
  label: string;
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  groups: FieldGroup[];
}

export const FONT_OPTIONS: FontChoice[] = ["Poppins", "Inter", "Playfair Display", "Lora", "Space Grotesk"];

export const TABS: TabSchema[] = [
  {
    id: "general",
    label: "General",
    title: "General",
    description: "Brand identity that applies across the whole storefront.",
    icon: SlidersHorizontal,
    groups: [
      { title: "Store", fields: [{ type: "text", path: "general.storeName", label: "Store name", placeholder: "My store" }] },
      {
        title: "Colors",
        description: "Colors update the storefront instantly through CSS variables.",
        fields: [
          { type: "color", path: "general.primaryColor", label: "Primary color", hint: "Buttons, links, announcement bar" },
          { type: "color", path: "general.secondaryColor", label: "Secondary color", hint: "Badges, ratings, highlights" },
        ],
      },
      { title: "Typography", fields: [{ type: "font", path: "general.font", label: "Store font", options: FONT_OPTIONS }] },
      {
        title: "Page layout",
        description: "Drag to change the order sections appear on the page.",
        fields: [{ type: "section-order", path: "sectionOrder", label: "Section order" }],
      },
    ],
  },
  {
    id: "header",
    label: "Header",
    title: "Header",
    description: "Logo, announcement bar and the main navigation.",
    icon: PanelTop,
    groups: [
      {
        fields: [{ type: "image", path: "header.logoUrl", label: "Logo", hint: "Replaces the store name text in the header.", maxDimension: 480, keepAlpha: true }],
      },
      {
        title: "Announcement bar",
        fields: [
          { type: "toggle", path: "header.showAnnouncement", label: "Show announcement bar" },
          {
            type: "text",
            path: "header.announcementText",
            label: "Announcement text",
            visibleWhen: (s) => s.header.showAnnouncement,
          },
        ],
      },
      {
        title: "Navigation",
        fields: [{ type: "list", kind: "nav", path: "header.navItems", label: "Menu items", max: 8, addLabel: "Add menu item" }],
      },
    ],
  },
  {
    id: "hero",
    label: "Hero Section",
    title: "Hero Section",
    description: "The first thing visitors see on the home page.",
    icon: ImageIcon,
    groups: [
      { fields: [{ type: "toggle", path: "hero.enabled", label: "Show hero section", hint: "Hidden sections disappear from the preview." }] },
      {
        title: "Content",
        fields: [
          { type: "text", path: "hero.heading", label: "Heading" },
          { type: "textarea", path: "hero.subheading", label: "Subheading", rows: 3 },
        ],
      },
      {
        fields: [{ type: "image", path: "hero.backgroundImage", label: "Background image", maxDimension: 1800 }],
      },
      {
        title: "Button",
        fields: [
          { type: "text", path: "hero.buttonText", label: "Button text" },
          { type: "url", path: "hero.buttonUrl", label: "Button URL", placeholder: "/collections/all" },
        ],
      },
    ],
  },
  {
    id: "featured",
    label: "Featured Products",
    title: "Featured Products",
    description: "Highlight products from your catalog on the home page.",
    icon: ShoppingBag,
    groups: [
      { fields: [{ type: "toggle", path: "featured.enabled", label: "Show featured products", hint: "Hidden sections disappear from the preview." }] },
      {
        title: "Layout",
        fields: [
          { type: "text", path: "featured.heading", label: "Section heading" },
          { type: "range", path: "featured.count", label: "Products to display", min: 1, max: PRODUCTS.length },
        ],
      },
      { title: "Products", fields: [{ type: "products", path: "featured.selectedIds", label: "Select products" }] },
    ],
  },
  {
    id: "footer",
    label: "Footer",
    title: "Footer",
    description: "Closing text, social profiles and legal line.",
    icon: PanelBottom,
    groups: [
      { title: "About", fields: [{ type: "textarea", path: "footer.description", label: "Footer description", rows: 3 }] },
      {
        title: "Social media",
        fields: [{ type: "list", kind: "social", path: "footer.socials", label: "Social links", max: 6, addLabel: "Add social link" }],
      },
      { title: "Legal", fields: [{ type: "text", path: "footer.copyright", label: "Copyright text" }] },
    ],
  },
];
