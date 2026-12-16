"use client";
import { useId, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { discountPercent, searchProducts, SORTS, sortProducts } from "@/lib/shop";
import { shopPath } from "@/lib/store-router";
import { PageHead, useDraft } from "../parts";
import { ProductGrid } from "../ProductCard";

/** Filters live in the address ("/shop?collection=bags&sort=price-asc"), so a filtered view survives a reload and can be linked to. */
export function ShopPage({ params }: { params: URLSearchParams }) {
  const { shopPage, products, collections } = useTheme().settings;
  const { navigate, money } = useStore();
  const id = useId();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = params.get("q") ?? "";
  const collectionId = params.get("collection") ?? "";
  const sort = params.get("sort") ?? "";
  const onSale = params.get("sale") === "1";
  const inStock = params.get("stock") === "1";
  const highest = Math.max(1, ...products.map((p) => Math.ceil(p.price)));
  const max = Math.min(highest, Number(params.get("max")) || highest);

  const set = (changes: Record<string, string | undefined>) =>
    navigate(
      shopPath({
        q: query,
        collection: collectionId,
        sort,
        sale: onSale ? "1" : "",
        stock: inStock ? "1" : "",
        max: max < highest ? String(max) : "",
        ...changes,
      }),
      { replace: true, keepScroll: true },
    );

  const [text, setText] = useDraft(query, (q) => set({ q: q.trim() }));
  const [price, setPrice] = useDraft(max, (v) => set({ max: v < highest ? String(v) : "" }));

  // "Show more" starts over whenever the filters change.
  const filterKey = params.toString();
  const [more, setMore] = useState({ key: filterKey, pages: 1 });
  const pages = more.key === filterKey ? more.pages : 1;

  const collection = collections.find((c) => c.id === collectionId);
  const searched = searchProducts(products, collections, query);
  const filtered = searched.filter((p) => (!collectionId || p.collectionId === collectionId) && p.price <= max && (!onSale || discountPercent(p) > 0) && (!inStock || p.stock > 0));
  const sorted = sortProducts(filtered, sort);
  const shown = sorted.slice(0, pages * shopPage.pageSize);

  const chips = [
    query && { label: `“${query}”`, clear: () => setText("") },
    collection && { label: collection.name, clear: () => set({ collection: "" }) },
    max < highest && { label: `Up to ${money(max)}`, clear: () => set({ max: "" }) },
    onSale && { label: "On sale", clear: () => set({ sale: "" }) },
    inStock && { label: "In stock", clear: () => set({ stock: "" }) },
  ].filter((c): c is { label: string; clear: () => void } => Boolean(c));

  const clearAll = () => navigate(shopPath({ sort }), { replace: true, keepScroll: true });

  const collectionButton = (value: string, label: string, count: number) => {
    const on = value === collectionId;
    return (
      <li key={value || "all"}>
        <button type="button" aria-pressed={on} onClick={() => set({ collection: value })} className={`flex min-h-10 w-full items-center justify-between gap-3 text-left transition-colors hover:text-(--ink) ${on ? "font-semibold text-(--ink)" : "text-(--muted)"}`}>
          <span className={on ? "underline decoration-(--primary) decoration-2 underline-offset-[6px]" : ""}>{label}</span>
          <span className="text-sm tabular-nums">{count}</span>
        </button>
      </li>
    );
  };

  // Rendered in the desktop sidebar and in the mobile fold-out, so ids carry a prefix.
  const filters = (place: string) => (
    <div className="space-y-7">
      <div>
        <h2 className="font-semibold">Collection</h2>
        <ul className="mt-1.5">
          {collectionButton("", "All products", searched.length)}
          {collections.map((c) => collectionButton(c.id, c.name, searched.filter((p) => p.collectionId === c.id).length))}
        </ul>
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor={`${id}-${place}`} className="font-semibold">
            Highest price
          </label>
          <span className="text-sm tabular-nums">{money(price)}</span>
        </div>
        <input id={`${id}-${place}`} type="range" min={1} max={highest} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="sf-range mt-2" />
      </div>
      <div>
        <h2 className="font-semibold">Availability</h2>
        <label className="mt-1.5 flex min-h-10 cursor-pointer items-center gap-3">
          <input type="checkbox" className="sf-check" checked={inStock} onChange={(e) => set({ stock: e.target.checked ? "1" : "" })} />
          In stock
        </label>
        <label className="flex min-h-10 cursor-pointer items-center gap-3">
          <input type="checkbox" className="sf-check" checked={onSale} onChange={(e) => set({ sale: e.target.checked ? "1" : "" })} />
          On sale
        </label>
      </div>
    </div>
  );

  return (
    <>
      <PageHead title={collection?.name ?? shopPage.heading} text={collection ? collection.description : shopPage.description} />
      <div className={`sf-wrap pb-20 ${shopPage.showFilters ? "@4xl:grid @4xl:grid-cols-[14rem_1fr] @4xl:gap-12" : ""}`}>
        {shopPage.showFilters && (
          <aside aria-label="Filters" className="hidden @4xl:block">
            {filters("side")}
          </aside>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-[1_1_14rem]">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-(--muted)" aria-hidden />
              <input type="text" inputMode="search" aria-label="Search in this page" placeholder="Search products" value={text} onChange={(e) => setText(e.target.value)} className="sf-input pl-10!" />
            </div>
            {shopPage.showFilters && (
              <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)} className="sf-btn sf-btn-line flex-1 px-4! @4xl:hidden!">
                <SlidersHorizontal className="size-4" aria-hidden />
                Filters
              </button>
            )}
            <select aria-label="Sort products" value={sort} onChange={(e) => set({ sort: e.target.value })} className="sf-input w-auto! flex-1 @2xl:flex-none">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {shopPage.showFilters && filtersOpen && <div className="sf-enter mt-4 rounded-(--radius-card) border border-(--line) bg-(--surface) p-5 @4xl:hidden">{filters("fold")}</div>}

          <div className="mt-5 mb-6 flex flex-wrap items-center gap-2">
            <p className="mr-2 text-(--muted) tabular-nums" role="status">
              {sorted.length} {sorted.length === 1 ? "product" : "products"}
            </p>
            {chips.map((chip) => (
              <button key={chip.label} type="button" aria-label={`Remove filter ${chip.label}`} onClick={chip.clear} className="inline-flex min-h-9 items-center gap-1.5 rounded-(--radius-button) bg-(--shade) px-3 text-sm font-medium transition-colors hover:bg-(--line)">
                {chip.label}
                <X className="size-3.5" aria-hidden />
              </button>
            ))}
            {chips.length > 1 && (
              <button type="button" onClick={clearAll} className="min-h-9 px-1 text-sm font-semibold underline underline-offset-4">
                Clear all
              </button>
            )}
          </div>

          {sorted.length === 0 ? (
            <div className="rounded-(--radius-card) border border-(--line) bg-(--surface) px-6 py-16 text-center">
              <p className="text-lg font-semibold">No products match these filters</p>
              <p className="mt-1 text-(--muted)">Remove a filter or clear them all to see more.</p>
              <button type="button" onClick={clearAll} className="sf-btn mt-5">
                Clear all filters
              </button>
            </div>
          ) : (
            <ProductGrid products={shown} columns={shopPage.columns} />
          )}

          {shown.length < sorted.length && (
            <div className="mt-12 text-center">
              <p className="mb-3 text-sm text-(--muted) tabular-nums">
                Showing {shown.length} of {sorted.length}
              </p>
              <button type="button" onClick={() => setMore({ key: filterKey, pages: pages + 1 })} className="sf-btn sf-btn-line">
                Show more products
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
