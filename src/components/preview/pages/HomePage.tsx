"use client";
import type { ReactNode } from "react";
import { useTheme } from "@/context/ThemeContext";
import type { SectionKey } from "@/types/theme.types";
import { StoreBenefits, StoreNewsletter, StoreShowcase, StoreStory } from "../HomeSections";
import { StoreFeatured } from "../StoreFeatured";
import { StoreHero } from "../StoreHero";

const SECTIONS: Record<SectionKey, ReactNode> = {
  hero: <StoreHero />,
  featured: <StoreFeatured />,
  showcase: <StoreShowcase />,
  story: <StoreStory />,
  benefits: <StoreBenefits />,
  newsletter: <StoreNewsletter />,
};

export function HomePage() {
  const { settings } = useTheme();
  return settings.sectionOrder
    .filter((key) => settings[key].enabled)
    .map((key) => (
      <div key={key} data-section={key}>
        {SECTIONS[key]}
      </div>
    ));
}
