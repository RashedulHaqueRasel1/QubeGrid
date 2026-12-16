"use client";
import { useTheme } from "@/context/ThemeContext";
import { shopPath, STORE_PAGES } from "@/lib/store-router";

export const LINK_SUGGESTIONS_ID = "store-link-suggestions";

/** Suggestions for every link field: the store's pages, collections and products. Any other address can still be typed. */
export function LinkSuggestions() {
  const { collections, products } = useTheme().settings;
  return (
    <datalist id={LINK_SUGGESTIONS_ID}>
      {STORE_PAGES.map((p) => (
        <option key={p.path} value={p.path} label={p.label} />
      ))}
      {collections.map((c) => (
        <option key={c.id} value={shopPath({ collection: c.id })} label={`Collection: ${c.name}`} />
      ))}
      {products.map((p) => (
        <option key={p.id} value={`/product/${encodeURIComponent(p.id)}`} label={`Product: ${p.name}`} />
      ))}
    </datalist>
  );
}
