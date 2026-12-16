"use client";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { parsePath, resolveLink } from "@/lib/store-router";
import { StoreLink } from "./parts";

/** True when a menu link points at the page being shown. Product pages count as part of the shop. */
export function useIsCurrent() {
  const { path } = useStore();
  const here = parsePath(path).pathname;
  return (url: string) => {
    const link = resolveLink(url);
    if (link.external || link.to.includes("#")) return false;
    const target = parsePath(link.to);
    if (target.params.size > 0) return false;
    return target.pathname === here || (target.pathname === "/shop" && here.startsWith("/product/"));
  };
}

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return <span className="absolute top-0.5 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--primary) px-1 text-[11px] leading-none font-bold text-(--on-primary) tabular-nums">{count}</span>;
}

export function StoreHeader() {
  const { settings } = useTheme();
  const { general, header } = settings;
  const { totals, wishlist, setOverlay } = useStore();
  const isCurrent = useIsCurrent();
  const items = header.navItems.filter((n) => n.label.trim());
  const centered = header.layout === "center";
  const bar = header.searchStyle === "bar";
  const openSearch = () => setOverlay("search");

  const logo = (
    <StoreLink to="/" aria-label={`${general.storeName || "Store"}, home`} className="flex min-w-0 items-center">
      {header.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={header.logoUrl} alt="" className="h-8 max-w-[10rem] object-contain @4xl:h-9" />
      ) : (
        <span className="truncate text-lg font-bold tracking-tight @4xl:text-[22px]" style={{ fontFamily: "var(--font-heading)" }}>
          {general.storeName || "Your store"}
        </span>
      )}
    </StoreLink>
  );

  const nav = (
    <nav aria-label="Main" className="hidden min-w-0 items-center gap-x-7 @4xl:flex">
      {items.map((n) => {
        const current = isCurrent(n.url);
        return (
          <StoreLink key={n.id} to={n.url} aria-current={current ? "page" : undefined} className="group/nav relative py-2 text-[15px] font-medium whitespace-nowrap">
            {n.label}
            <span className={`absolute inset-x-0 bottom-1 h-0.5 origin-left bg-(--primary) transition-transform duration-200 ${current ? "" : "scale-x-0 group-hover/nav:scale-x-100"}`} />
          </StoreLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {header.showAnnouncement && header.announcementText.trim() && (
        <div className="bg-(--primary) px-4 py-2 text-center text-[13px] font-medium text-(--on-primary)">
          {header.announcementUrl.trim() ? (
            <StoreLink to={header.announcementUrl} className="hover:underline">
              {header.announcementText}
            </StoreLink>
          ) : (
            header.announcementText
          )}
        </div>
      )}
      <header className={`z-20 border-b border-(--line) bg-(--bg) ${header.sticky ? "sticky top-0" : "relative"}`}>
        <div className="sf-wrap">
          <div className={`flex h-16 items-center gap-2 @4xl:h-[76px] @4xl:gap-10 ${centered ? "@4xl:grid @4xl:grid-cols-[1fr_auto_1fr]" : ""}`}>
            <button type="button" aria-label="Open menu" onClick={() => setOverlay("menu")} className="sf-icon-btn -ml-2.5 @4xl:hidden!">
              <Menu className="size-5" aria-hidden />
            </button>
            {centered && nav}
            <div className="flex min-w-0 flex-1 @4xl:flex-none">{logo}</div>
            {!centered && <div className="hidden min-w-0 flex-1 @4xl:block">{nav}</div>}

            <div className="flex items-center justify-end">
              {bar && (
                <button type="button" onClick={openSearch} className="mr-2 hidden h-11 w-52 items-center gap-2.5 rounded-(--radius-control) border border-(--line) bg-(--surface) px-3.5 text-left text-sm text-(--muted) transition-colors hover:border-(--line-strong) hover:text-(--ink) @4xl:flex">
                  <Search className="size-4 shrink-0" aria-hidden />
                  Search products
                </button>
              )}
              <button type="button" aria-label="Search products" onClick={openSearch} className={`sf-icon-btn ${bar ? "@4xl:hidden!" : ""}`}>
                <Search className="size-5" aria-hidden />
              </button>
              {header.showWishlist && (
                <StoreLink to="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved`} className="sf-icon-btn">
                  <Heart className="size-5" aria-hidden />
                  <CountBadge count={wishlist.length} />
                </StoreLink>
              )}
              <button type="button" aria-label={`Cart, ${totals.count} ${totals.count === 1 ? "item" : "items"}`} onClick={() => setOverlay("cart")} className="sf-icon-btn -mr-2.5">
                <ShoppingBag className="size-5" aria-hidden />
                <CountBadge count={totals.count} />
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
