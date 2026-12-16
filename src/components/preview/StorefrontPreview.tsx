"use client";
import type { CSSProperties } from "react";
import { useTheme } from "@/context/ThemeContext";
import { normalizeHex, readableOn } from "@/lib/color";
import { StoreFeatured } from "@/components/preview/StoreFeatured";
import { StoreFooter } from "@/components/preview/StoreFooter";
import { StoreHeader } from "@/components/preview/StoreHeader";
import { StoreHero } from "@/components/preview/StoreHero";

/**
 * The storefront. It only reads settings and never writes them, so any change in the
 * store immediately re-renders here. Colors flow in through CSS variables; layout
 * adapts with container queries (@4xl etc.), so the same markup serves desktop and mobile frames.
 */
export default function StorefrontPreview() {
  const { settings } = useTheme();
  const { general, header, hero, featured, footer, sectionOrder } = settings;
  const primary = normalizeHex(general.primaryColor) ?? "#0f766e";
  const secondary = normalizeHex(general.secondaryColor) ?? "#f59e0b";

  const style = {
    "--primary": primary,
    "--on-primary": readableOn(primary),
    "--secondary": secondary,
    "--on-secondary": readableOn(secondary),
    fontFamily: `'${general.font}', ui-sans-serif, system-ui, sans-serif`,
  } as CSSProperties;

  const sections = {
    hero: hero.enabled ? <StoreHero key="hero" hero={hero} /> : null,
    featured: featured.enabled ? <StoreFeatured key="featured" featured={featured} /> : null,
  };

  return (
    <div style={style} className="@container min-h-full bg-white text-slate-900 transition-[font-family] duration-200">
      <StoreHeader general={general} header={header} />
      <main>{sectionOrder.map((key) => sections[key])}</main>
      <StoreFooter general={general} header={header} footer={footer} />
    </div>
  );
}
