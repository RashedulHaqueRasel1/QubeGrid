"use client";
import { useTheme } from "@/context/ThemeContext";
import type { Product } from "@/types/theme.types";
import { StoreLink } from "./parts";
import { ProductGrid } from "./ProductCard";

export function StoreFeatured() {
  const { featured, products: catalog } = useTheme().settings;
  const products = featured.selectedIds
    .map((id) => catalog.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, featured.count);

  return (
    <section className="sf-wrap sf-section">
      <div className="mb-8 flex items-end justify-between gap-6 @4xl:mb-10">
        <h2 className="sf-h2">{featured.heading}</h2>
        {featured.linkText.trim() && (
          <StoreLink to={featured.linkUrl} className="sf-link shrink-0">
            {featured.linkText}
          </StoreLink>
        )}
      </div>
      {products.length === 0 ? (
        <div className="rounded-(--radius-card) border border-dashed border-(--line-strong) bg-(--surface) px-6 py-14 text-center">
          <p className="font-semibold">No products selected</p>
          <p className="mt-1 text-sm text-(--muted)">Choose products in the Featured Products tab to show them here.</p>
        </div>
      ) : (
        <ProductGrid products={products} columns={featured.columns} />
      )}
    </section>
  );
}
