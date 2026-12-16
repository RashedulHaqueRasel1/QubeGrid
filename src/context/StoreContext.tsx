"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTheme } from "@/context/ThemeContext";
import { cartLines, cartTotals, formatMoney, lineKey, type CartItem, type CartLine, type Totals } from "@/lib/shop";
import { matchRoute, parsePath, type Route } from "@/lib/store-router";
import type { Product } from "@/types/theme.types";

const STORAGE_KEY = "qubegrid-shopper-v1";

export interface Order {
  number: string;
  name: string;
  email: string;
  address: string;
  lines: Array<{ name: string; option: string; qty: number; total: number }>;
  shipping: number;
  total: number;
}

interface ShopperState {
  cart: CartItem[];
  wishlist: string[];
  order: Order | null;
}

const EMPTY: ShopperState = { cart: [], wishlist: [], order: null };

function readShopper(): ShopperState {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return EMPTY;
    const cart = Array.isArray(raw.cart)
      ? raw.cart.filter((i: CartItem | null) => i && typeof i.productId === "string" && typeof i.option === "string" && Number.isInteger(i.qty) && i.qty > 0)
      : [];
    const wishlist = Array.isArray(raw.wishlist) ? raw.wishlist.filter((i: unknown) => typeof i === "string") : [];
    const order = raw.order && typeof raw.order.number === "string" && Array.isArray(raw.order.lines) ? raw.order : null;
    return { cart, wishlist, order };
  } catch {
    return EMPTY;
  }
}

export type Overlay = "cart" | "search" | "menu" | null;
export interface NavigateOptions {
  replace?: boolean;
  /** Keep the scroll position, for example while filtering. */
  keepScroll?: boolean;
}

interface StoreContextValue {
  path: string;
  route: Route;
  /** Real URL of a store path, so links can be opened in a new tab. */
  hrefFor: (to: string) => string;
  navigate: (to: string, options?: NavigateOptions) => void;
  /** Changes on every navigation that should move the page; `hash` is the section to land on. */
  scrollRequest: { id: number; hash: string };

  money: (amount: number) => string;
  lines: CartLine[];
  totals: Totals;
  /** How many more of this product fit in the cart. */
  available: (product: Product) => number;
  addToCart: (product: Product, option: string, qty?: number, quiet?: boolean) => boolean;
  setQty: (key: string, qty: number) => void;
  clearCart: () => void;

  wishlist: Product[];
  isWished: (id: string) => boolean;
  toggleWish: (product: Product) => void;

  order: Order | null;
  placeOrder: (customer: Pick<Order, "name" | "email" | "address">) => void;

  overlay: Overlay;
  setOverlay: (overlay: Overlay) => void;
  toast: { id: number; text: string } | null;
  notify: (text: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

interface Props {
  path: string;
  onNavigate: (path: string, replace: boolean) => void;
  /** A request from outside the store (the editor) to show a page or section. */
  jump?: { id: number; hash: string };
  children: ReactNode;
}

export function StoreProvider({ path, onNavigate, jump, children }: Props) {
  const { settings } = useTheme();
  const { products, general, cart: cartSettings } = settings;
  const [shopper, setShopper] = useState<ShopperState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [scrollRequest, setScrollRequest] = useState({ id: 0, hash: "" });
  const counter = useRef(0);

  /* ---- persistence: the preview and the standalone store share one cart */
  useEffect(() => {
    setShopper(readShopper());
    setLoaded(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setShopper(readShopper());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shopper));
    } catch {
      /* storage full or blocked: the cart still works until the tab closes */
    }
  }, [shopper, loaded]);

  /* ---- navigation */
  const navigate = useCallback(
    (to: string, options: NavigateOptions = {}) => {
      const { pathname, params, hash } = parsePath(to);
      const query = params.toString();
      setOverlay(null);
      if (!options.keepScroll) setScrollRequest((r) => ({ id: r.id + 1, hash }));
      onNavigate(query ? `${pathname}?${query}` : pathname, Boolean(options.replace));
    },
    [onNavigate],
  );

  useEffect(() => {
    if (!jump?.id) return;
    setOverlay(null);
    setScrollRequest((r) => ({ id: r.id + 1, hash: jump.hash }));
  }, [jump]);

  /* ---- feedback */
  const notify = useCallback((text: string) => setToast({ id: ++counter.current, text }), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  /* ---- cart */
  const lines = useMemo(() => cartLines(shopper.cart, products), [shopper.cart, products]);
  const totals = useMemo(() => cartTotals(lines, cartSettings), [lines, cartSettings]);

  const available = useCallback(
    (product: Product) => Math.max(0, product.stock - lines.filter((l) => l.productId === product.id).reduce((n, l) => n + l.qty, 0)),
    [lines],
  );

  const addToCart = useCallback(
    (product: Product, option: string, qty = 1, quiet = false) => {
      const add = Math.min(qty, available(product));
      if (add < 1) {
        notify(product.stock < 1 ? `${product.name} is sold out` : `You already have all ${product.stock} in your cart`);
        return false;
      }
      setShopper((s) => {
        const key = lineKey(product.id, option);
        const exists = s.cart.some((i) => lineKey(i.productId, i.option) === key);
        const cart = exists
          ? s.cart.map((i) => (lineKey(i.productId, i.option) === key ? { ...i, qty: i.qty + add } : i))
          : [...s.cart, { productId: product.id, option, qty: add }];
        return { ...s, cart };
      });
      if (!quiet) {
        if (cartSettings.openOnAdd) setOverlay("cart");
        else notify(`${product.name} added to your cart`);
      }
      return true;
    },
    [available, cartSettings.openOnAdd, notify],
  );

  const setQty = useCallback(
    (key: string, qty: number) =>
      setShopper((s) => ({
        ...s,
        cart: qty < 1 ? s.cart.filter((i) => lineKey(i.productId, i.option) !== key) : s.cart.map((i) => (lineKey(i.productId, i.option) === key ? { ...i, qty } : i)),
      })),
    [],
  );
  const clearCart = useCallback(() => setShopper((s) => ({ ...s, cart: [] })), []);

  /* ---- wishlist */
  const isWished = useCallback((id: string) => shopper.wishlist.includes(id), [shopper.wishlist]);
  const wishlist = useMemo(() => shopper.wishlist.flatMap((id) => products.find((p) => p.id === id) ?? []), [shopper.wishlist, products]);
  const toggleWish = useCallback(
    (product: Product) => {
      const on = shopper.wishlist.includes(product.id);
      setShopper((s) => ({ ...s, wishlist: on ? s.wishlist.filter((i) => i !== product.id) : [...s.wishlist.filter((i) => i !== product.id), product.id] }));
      notify(on ? `${product.name} removed from your wishlist` : `${product.name} saved to your wishlist`);
    },
    [shopper.wishlist, notify],
  );

  /* ---- order */
  const placeOrder = useCallback(
    (customer: Pick<Order, "name" | "email" | "address">) => {
      const order: Order = {
        ...customer,
        number: String(Math.floor(100000 + Math.random() * 900000)),
        lines: lines.map((l) => ({ name: l.product.name, option: l.option, qty: l.qty, total: l.total })),
        shipping: totals.shipping,
        total: totals.total,
      };
      setShopper((s) => ({ ...s, cart: [], order }));
      navigate("/order", { replace: true });
    },
    [lines, totals, navigate],
  );

  const money = useCallback((amount: number) => formatMoney(amount, general.currency), [general.currency]);
  const hrefFor = useCallback((to: string) => `/store${to === "/" ? "" : to}`, []);
  const route = useMemo(() => matchRoute(path), [path]);

  const value = useMemo<StoreContextValue>(
    () => ({
      path, route, hrefFor, navigate, scrollRequest, money, lines, totals, available, addToCart, setQty, clearCart,
      wishlist, isWished, toggleWish, order: shopper.order, placeOrder, overlay, setOverlay, toast, notify,
    }),
    [path, route, hrefFor, navigate, scrollRequest, money, lines, totals, available, addToCart, setQty, clearCart, wishlist, isWished, toggleWish, shopper.order, placeOrder, overlay, toast, notify],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
