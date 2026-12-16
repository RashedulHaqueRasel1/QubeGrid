"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, Search, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { searchProducts } from "@/lib/shop";
import { shopPath } from "@/lib/store-router";
import { CartLines, CartTotals, FreeShippingBar } from "./CartParts";
import { Photo, StoreLink } from "./parts";
import { Price } from "./ProductCard";
import { useIsCurrent } from "./StoreHeader";

/** Panels cover the store frame only, never the editor around it. The page behind is made inert by Storefront. */
function Panel({ label, from, children }: { label: string; from: "right" | "left" | "top"; children: ReactNode }) {
  const { setOverlay } = useStore();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>("[data-autofocus]") ?? ref.current;
    first?.focus({ preventScroll: true });
    return () => {
      // The page is still inert during this cleanup, so give focus back one frame later.
      requestAnimationFrame(() => before?.isConnected && document.activeElement === document.body && before.focus({ preventScroll: true }));
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      setOverlay(null);
    }
  };
  const place = {
    right: "inset-y-0 right-0 w-full max-w-[27rem] sf-from-right",
    left: "inset-y-0 left-0 w-[86%] max-w-[22rem] sf-from-left",
    top: "inset-x-0 top-0 max-h-full sf-from-top",
  }[from];
  return (
    <div className="absolute inset-0 z-40" onKeyDown={onKeyDown}>
      <div className="sf-scrim absolute inset-0 bg-black/50" onClick={() => setOverlay(null)} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={`absolute flex flex-col bg-(--bg) shadow-2xl outline-none! ${place}`}>
        {children}
      </div>
    </div>
  );
}

function PanelHead({ title }: { title: ReactNode }) {
  const { setOverlay } = useStore();
  return (
    <div className="flex h-16 shrink-0 items-center justify-between border-b border-(--line) pr-3 pl-5">
      <h2 className="text-lg font-bold">{title}</h2>
      <button type="button" aria-label="Close" data-autofocus onClick={() => setOverlay(null)} className="sf-icon-btn">
        <X className="size-5" aria-hidden />
      </button>
    </div>
  );
}

function CartDrawer() {
  const { cart } = useTheme().settings;
  const { lines, totals } = useStore();
  return (
    <Panel label={cart.heading || "Cart"} from="right">
      <PanelHead title={<>{cart.heading || "Cart"}{totals.count > 0 && <span className="font-normal text-(--muted)"> ({totals.count})</span>}</>} />
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="text-lg font-semibold">{cart.emptyText}</p>
          <StoreLink to="/shop" className="sf-btn mt-5">
            Shop all products
          </StoreLink>
        </div>
      ) : (
        <>
          <div className="border-b border-(--line) px-5 py-4">
            <FreeShippingBar />
          </div>
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-5">
            <CartLines />
          </div>
          <div className="shrink-0 space-y-4 border-t border-(--line) p-5">
            <CartTotals />
            <div className="grid grid-cols-2 gap-3">
              <StoreLink to="/cart" className="sf-btn sf-btn-line px-3!">
                View cart
              </StoreLink>
              <StoreLink to="/checkout" className="sf-btn px-3!">
                {cart.checkoutText || "Checkout"}
              </StoreLink>
            </div>
          </div>
        </>
      )}
    </Panel>
  );
}

function SearchPanel() {
  const { products, collections } = useTheme().settings;
  const { navigate, setOverlay } = useStore();
  const [query, setQuery] = useState("");
  const term = query.trim();
  const results = term ? searchProducts(products, collections, term) : [];
  return (
    <Panel label="Search" from="top">
      <div className="sf-wrap flex min-h-0 flex-col py-5">
        <form
          role="search"
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(shopPath({ q: term }));
          }}
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-(--muted)" aria-hidden />
            <input
              type="text"
              inputMode="search"
              enterKeyHint="search"
              data-autofocus
              aria-label="Search products"
              placeholder="Search products"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="sf-input h-13 pl-12! text-lg!"
            />
          </div>
          <button type="submit" className="sf-btn hidden h-13 @2xl:inline-flex">
            Search
          </button>
          <button type="button" aria-label="Close search" onClick={() => setOverlay(null)} className="sf-icon-btn">
            <X className="size-5" aria-hidden />
          </button>
        </form>

        <div className="scroll-thin -mx-2 mt-5 px-2 min-h-0 overflow-y-auto pb-1">
          <p className="sr-only" role="status">
            {term ? `${results.length} products found` : ""}
          </p>
          {!term && (
            <div>
              <p className="text-sm font-semibold">Browse a collection</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {collections.map((c) => (
                  <StoreLink key={c.id} to={shopPath({ collection: c.id })} className="sf-btn sf-btn-line min-h-11! px-4! text-sm!">
                    {c.name}
                  </StoreLink>
                ))}
              </div>
            </div>
          )}
          {term && results.length === 0 && (
            <div className="py-4">
              <p className="font-semibold">No products match “{term}”</p>
              <p className="mt-1 text-(--muted)">Check the spelling, or try a shorter word like “coat” or “lamp”.</p>
              <StoreLink to="/shop" className="sf-link mt-4 inline-block">
                See all products
              </StoreLink>
            </div>
          )}
          {results.length > 0 && (
            <>
              <ul className="grid gap-1 @2xl:grid-cols-2 @4xl:grid-cols-3">
                {results.slice(0, 6).map((p) => (
                  <li key={p.id}>
                    <StoreLink to={`/product/${encodeURIComponent(p.id)}`} className="-mx-2 flex items-center gap-4 rounded-(--radius-card) p-2 transition-colors hover:bg-(--shade)">
                      <span className="sf-photo block h-20 w-16 shrink-0">
                        <Photo src={p.image} alt="" className="size-full" />
                      </span>
                      <span className="min-w-0">
                        <span className="block leading-snug font-semibold">{p.name}</span>
                        <Price product={p} />
                      </span>
                    </StoreLink>
                  </li>
                ))}
              </ul>
              <StoreLink to={shopPath({ q: term })} className="sf-link mt-5 mb-1 inline-block">
                {results.length === 1 ? "See the result" : `See all ${results.length} results`}
              </StoreLink>
            </>
          )}
        </div>
      </div>
    </Panel>
  );
}

function MobileMenu() {
  const { header, collections } = useTheme().settings;
  const { wishlist } = useStore();
  const isCurrent = useIsCurrent();
  return (
    <Panel label="Menu" from="left">
      <PanelHead title="Menu" />
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <nav aria-label="Menu">
          {header.navItems
            .filter((n) => n.label.trim())
            .map((n) => (
              <StoreLink key={n.id} to={n.url} aria-current={isCurrent(n.url) ? "page" : undefined} className="block py-2.5 text-xl font-semibold aria-[current=page]:text-(--primary)">
                {n.label}
              </StoreLink>
            ))}
        </nav>
        <p className="mt-6 border-t border-(--line) pt-5 text-sm font-semibold">Collections</p>
        {collections.map((c) => (
          <StoreLink key={c.id} to={shopPath({ collection: c.id })} className="block py-2.5 text-(--muted) hover:text-(--ink)">
            {c.name}
          </StoreLink>
        ))}
        {header.showWishlist && (
          <StoreLink to="/wishlist" className="mt-5 block border-t border-(--line) py-5 font-semibold">
            Wishlist ({wishlist.length})
          </StoreLink>
        )}
      </div>
    </Panel>
  );
}

function Toast() {
  const { toast, overlay } = useStore();
  return (
    <div role="status" aria-live="polite" className={`pointer-events-none absolute inset-x-4 z-50 flex justify-center ${overlay === "cart" ? "top-20" : "bottom-5"}`}>
      {toast && (
        <div key={toast.id} className="sf-enter flex max-w-md items-center gap-2.5 rounded-(--radius-control) bg-(--ink) px-4 py-3 text-sm font-medium text-(--bg) shadow-lg">
          <Check className="size-4 shrink-0" aria-hidden />
          {toast.text}
        </div>
      )}
    </div>
  );
}

export function Overlays() {
  const { overlay } = useStore();
  return (
    <>
      {overlay === "cart" && <CartDrawer />}
      {overlay === "search" && <SearchPanel />}
      {overlay === "menu" && <MobileMenu />}
      <Toast />
    </>
  );
}
