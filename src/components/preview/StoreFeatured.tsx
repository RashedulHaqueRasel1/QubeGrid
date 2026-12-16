import { Heart, Star } from "lucide-react";
import { PRODUCTS } from "@/lib/products";
import type { FeaturedSettings, Product } from "@/types/theme.types";

function ProductCard({ product }: { product: Product }) {
  const off = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  return (
    <article className="group">
      <div className="relative overflow-hidden rounded-xl bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.image} alt={product.name} loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]" />
        {off > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[var(--secondary)] px-2.5 py-1 text-[11px] font-bold text-[var(--on-secondary)]">-{off}%</span>
        )}
        <span className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm">
          <Heart className="size-4" />
        </span>
        <span className="absolute inset-x-2.5 bottom-2.5 translate-y-2 rounded-lg bg-white py-2.5 text-center text-[13px] font-semibold text-slate-900 opacity-0 shadow-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Quick add
        </span>
      </div>
      <div className="mt-3">
        <p className="text-[12px] text-slate-500">{product.category}</p>
        <h3 className="mt-0.5 text-[14px] leading-snug font-semibold text-slate-900">{product.name}</h3>
        <div className="mt-1 flex items-center gap-1 text-[12px] text-slate-500">
          <Star className="size-3.5 fill-[var(--secondary)] text-[var(--secondary)]" aria-hidden />
          <span className="font-medium tabular-nums text-slate-700">{product.rating.toFixed(1)}</span>
        </div>
        <p className="mt-1.5 text-[14px] tabular-nums">
          <span className="font-bold text-slate-900">${product.price}</span>
          {product.compareAt && <span className="ml-2 text-slate-400 line-through">${product.compareAt}</span>}
        </p>
      </div>
    </article>
  );
}

export function StoreFeatured({ featured }: { featured: FeaturedSettings }) {
  const products = featured.selectedIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, featured.count);

  return (
    <section id="featured" className="bg-white px-5 py-12 @4xl:px-12 @4xl:py-20">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 className="text-balance text-2xl font-bold tracking-tight text-slate-900 @4xl:text-[2rem]">{featured.heading}</h2>
        <span className="shrink-0 border-b-2 border-[var(--primary)] pb-0.5 text-[13px] font-semibold text-slate-900">View all</span>
      </div>
      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-700">No products selected</p>
          <p className="mt-1 text-[13px] text-slate-500">Choose products in the Featured Products tab to show them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 @2xl:grid-cols-3 @4xl:grid-cols-4 @4xl:gap-x-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
