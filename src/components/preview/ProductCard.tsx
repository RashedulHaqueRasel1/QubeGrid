"use client";
import { Heart, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { discountPercent, productOptions } from "@/lib/shop";
import type { Product } from "@/types/theme.types";
import { Photo, Rating, StoreLink } from "./parts";

const SHAPES = { portrait: "aspect-[4/5]", square: "aspect-square", landscape: "aspect-[4/3]" };

export function Price({ product, large = false }: { product: Product; large?: boolean }) {
  const { money } = useStore();
  const sale = product.compareAt > product.price;
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 tabular-nums ${large ? "text-2xl" : "text-[15px]"}`}>
      <span className="font-bold">{money(product.price)}</span>
      {sale && (
        <span className={`text-(--muted) line-through ${large ? "text-lg" : "text-sm"}`}>
          <span className="sr-only">Was </span>
          {money(product.compareAt)}
        </span>
      )}
    </p>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { settings } = useTheme();
  const { navigate, addToCart, isWished, toggleWish } = useStore();
  const { imageShape, showRating, showCollection, showQuickAdd } = settings.shopPage;
  const collection = settings.collections.find((c) => c.id === product.collectionId);
  const to = `/product/${encodeURIComponent(product.id)}`;
  const off = discountPercent(product);
  const soldOut = product.stock < 1;
  const hasOptions = productOptions(product).length > 0;
  const wished = isWished(product.id);

  return (
    <article className="min-w-0">
      <div className="group relative">
        <StoreLink to={to} aria-label={product.name} className="block">
          <span className="sf-photo sf-zoom block">
            <Photo src={product.image} alt="" className={`w-full ${SHAPES[imageShape]} ${soldOut ? "opacity-60" : ""}`} />
          </span>
        </StoreLink>
        {(soldOut || off > 0) && (
          <span className={`pointer-events-none absolute top-2.5 left-2.5 rounded-(--radius-control) px-2 py-0.5 text-xs font-bold ${soldOut ? "bg-(--ink) text-(--bg)" : "bg-(--secondary) text-(--on-secondary)"}`}>
            {soldOut ? "Sold out" : `${off}% off`}
          </span>
        )}
        <button
          type="button"
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={() => toggleWish(product)}
          className="absolute top-1.5 right-1.5 flex size-10 items-center justify-center rounded-(--radius-button) bg-white/90 text-neutral-900 shadow-sm transition-[background-color,transform] duration-150 hover:bg-white active:scale-90"
        >
          <Heart className={`size-[18px] transition-colors ${wished ? "fill-[#c8372d] text-[#c8372d]" : ""}`} aria-hidden />
        </button>
        {showQuickAdd && !soldOut && (
          <button
            type="button"
            aria-label={hasOptions ? `Choose options for ${product.name}` : `Add ${product.name} to cart`}
            onClick={() => (hasOptions ? navigate(to) : addToCart(product, ""))}
            className="absolute right-1.5 bottom-1.5 flex h-10 w-10 items-center justify-center gap-2 rounded-(--radius-button) bg-white text-sm font-semibold text-neutral-900 shadow-sm transition-[opacity,transform,background-color,color] duration-200 hover:bg-(--primary) hover:text-(--on-primary) active:scale-[0.98] @4xl:left-1.5 @4xl:w-auto @4xl:opacity-0 @4xl:group-focus-within:opacity-100 @4xl:group-hover:opacity-100 pointer-coarse:opacity-100!"
          >
            <ShoppingBag className="size-4" aria-hidden />
            <span className="hidden @4xl:inline">{hasOptions ? "Choose options" : "Add to cart"}</span>
          </button>
        )}
      </div>
      <div className="mt-3">
        {(showCollection || showRating) && (
          <div className="mb-0.5 flex items-center justify-between gap-2">
            {showCollection && collection ? (
              <StoreLink to={`/shop?collection=${encodeURIComponent(collection.id)}`} className="truncate text-[13px] text-(--muted) hover:text-(--ink) hover:underline">
                {collection.name}
              </StoreLink>
            ) : (
              <span />
            )}
            {showRating && <Rating value={product.rating} />}
          </div>
        )}
        <h3 className="text-[15px] leading-snug font-semibold">
          <StoreLink to={to} className="hover:underline">
            {product.name}
          </StoreLink>
        </h3>
        <div className="mt-1">
          <Price product={product} />
        </div>
      </div>
    </article>
  );
}

const COLUMNS: Record<number, string> = {
  2: "@2xl:grid-cols-2",
  3: "@2xl:grid-cols-3",
  4: "@2xl:grid-cols-3 @4xl:grid-cols-4",
  5: "@2xl:grid-cols-3 @4xl:grid-cols-5",
};

export function ProductGrid({ products, columns }: { products: Product[]; columns: number }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-9 @4xl:gap-x-6 @4xl:gap-y-12 ${COLUMNS[columns] ?? COLUMNS[4]}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
