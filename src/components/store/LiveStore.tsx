"use client";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Storefront from "@/components/preview/Storefront";
import { StoreProvider } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { matchRoute } from "@/lib/store-router";
import type { ThemeSettings } from "@/types/theme.types";

const BASE = "/store";

function pageTitle(path: string, s: ThemeSettings): string {
  const store = s.general.storeName || "Store";
  const route = matchRoute(path);
  const titles: Record<typeof route.name, string | undefined> = {
    home: undefined,
    shop: route.name === "shop" ? (s.collections.find((c) => c.id === route.params.get("collection"))?.name ?? s.shopPage.heading) : undefined,
    product: route.name === "product" ? s.products.find((p) => p.id === route.id)?.name : undefined,
    collections: s.collectionsPage.heading,
    about: "About",
    contact: s.contact.heading,
    wishlist: "Wishlist",
    cart: s.cart.heading,
    checkout: "Checkout",
    order: "Order placed",
    notFound: "Page not found",
  };
  const title = titles[route.name];
  return title ? `${title} | ${store}` : store;
}

/** Connects the storefront to the browser's address bar, so links, reload, Back and Forward all work. */
export default function LiveStore() {
  const { settings, hydrated } = useTheme();
  // React hydrates this part after the provider above (it sits in a Suspense boundary), so the theme
  // can already be loaded by then. Waiting for our own mount keeps the first render equal to the server's.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ready = hydrated && mounted;
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const path = (pathname.slice(BASE.length) || "/") + (query ? `?${query}` : "");

  // The store is one client-side page, so the native history API is enough: Next.js keeps
  // usePathname and useSearchParams in step with it, and no request goes to the server.
  const onNavigate = useCallback((to: string, replace: boolean) => {
    const url = BASE + (to === "/" ? "" : to.startsWith("/?") ? to.slice(1) : to);
    if (url === window.location.pathname + window.location.search) return;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }, []);

  useEffect(() => {
    if (ready) document.title = pageTitle(path, settings);
  }, [ready, path, settings]);

  if (!ready) return <div className="h-dvh bg-white" aria-busy="true" />;
  return (
    <div className="h-dvh">
      <StoreProvider path={path} onNavigate={onNavigate}>
        <Storefront />
      </StoreProvider>
    </div>
  );
}
