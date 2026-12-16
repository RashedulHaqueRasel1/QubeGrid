"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { normalizeHex, readableOn } from "@/lib/color";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { fontStack } from "@/lib/fonts";
import { parsePath, type Route } from "@/lib/store-router";
import { Overlays } from "./Overlays";
import { StoreFooter } from "./StoreFooter";
import { StoreHeader } from "./StoreHeader";
import { AboutPage } from "./pages/AboutPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage, OrderPage } from "./pages/CheckoutPage";
import { CollectionsPage } from "./pages/CollectionsPage";
import { ContactPage } from "./pages/ContactPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage, WishlistPage } from "./pages/OtherPages";
import { ProductPage } from "./pages/ProductPage";
import { ShopPage } from "./pages/ShopPage";

const CORNERS = {
  sharp: { card: "0px", control: "0px", button: "0px" },
  soft: { card: "8px", control: "6px", button: "6px" },
  round: { card: "18px", control: "12px", button: "999px" },
};

function page(route: Route): ReactNode {
  switch (route.name) {
    case "home":
      return <HomePage />;
    case "shop":
      return <ShopPage params={route.params} />;
    case "product":
      return <ProductPage key={route.id} id={route.id} />;
    case "collections":
      return <CollectionsPage />;
    case "about":
      return <AboutPage />;
    case "contact":
      return <ContactPage />;
    case "wishlist":
      return <WishlistPage />;
    case "cart":
      return <CartPage />;
    case "checkout":
      return <CheckoutPage />;
    case "order":
      return <OrderPage />;
    case "notFound":
      return <NotFoundPage />;
  }
}

/**
 * The whole shop. It only reads theme settings and never writes them, so any change in the editor
 * re-renders here at once. It fills its parent and scrolls inside itself, which lets the same
 * component run in the editor's device frame and as the full page at /store. Layout adapts with
 * container queries (@4xl etc.), so a 390px frame gets the real mobile layout.
 */
export default function Storefront() {
  const { general } = useTheme().settings;
  const { path, route, overlay, scrollRequest } = useStore();
  const scroller = useRef<HTMLDivElement>(null);
  const target = useRef("");
  const { pathname } = parsePath(path);

  useEffect(() => {
    target.current = scrollRequest.hash;
  }, [scrollRequest]);

  // Every page opens at the top, or at the section named in the link ("/#featured").
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const section = target.current ? el.querySelector<HTMLElement>(`[data-section="${CSS.escape(target.current)}"]`) : null;
    if (section) {
      target.current = "";
      el.scrollTo({ top: section.offsetTop - 76, behavior: "smooth" });
    } else {
      el.scrollTo({ top: 0 });
    }
  }, [pathname, scrollRequest.id]);

  const base = DEFAULT_SETTINGS.general;
  const primary = normalizeHex(general.primaryColor) ?? base.primaryColor;
  const secondary = normalizeHex(general.secondaryColor) ?? base.secondaryColor;
  const corners = CORNERS[general.corners];
  const style = {
    "--primary": primary,
    "--on-primary": readableOn(primary),
    "--secondary": secondary,
    "--on-secondary": readableOn(secondary),
    "--bg": normalizeHex(general.backgroundColor) ?? base.backgroundColor,
    "--ink": normalizeHex(general.textColor) ?? base.textColor,
    "--font-heading": fontStack(general.headingFont),
    "--font-body": fontStack(general.font),
    "--radius-card": corners.card,
    "--radius-control": corners.control,
    "--radius-button": corners.button,
  } as CSSProperties;

  return (
    <div style={style} className="storefront @container relative h-full overflow-hidden">
      <div ref={scroller} inert={overlay !== null} tabIndex={-1} className="scroll-thin relative flex h-full flex-col overflow-x-hidden overflow-y-auto outline-none!">
        <StoreHeader />
        <main className="flex-1">{page(route)}</main>
        <StoreFooter />
      </div>
      <Overlays />
    </div>
  );
}
