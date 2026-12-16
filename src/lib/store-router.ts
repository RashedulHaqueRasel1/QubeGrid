/**
 * The storefront has its own small router, so the same pages run inside the editor
 * preview (history kept in memory) and as the standalone store under /store (real URLs).
 * A store path looks like a normal one: "/shop?collection=bags", "/product/p1".
 */
export type Route =
  | { name: "home" }
  | { name: "shop"; params: URLSearchParams }
  | { name: "collections" }
  | { name: "product"; id: string }
  | { name: "about" }
  | { name: "contact" }
  | { name: "wishlist" }
  | { name: "cart" }
  | { name: "checkout" }
  | { name: "order" }
  | { name: "notFound" };

export interface ParsedPath {
  pathname: string;
  params: URLSearchParams;
  hash: string;
}

export function parsePath(path: string): ParsedPath {
  const url = new URL("http://store" + (path.startsWith("/") ? path : `/${path}`));
  return { pathname: url.pathname.replace(/\/+$/, "") || "/", params: url.searchParams, hash: url.hash.slice(1) };
}

const PLAIN = new Set(["collections", "about", "contact", "wishlist", "cart", "checkout", "order"]);

export function matchRoute(path: string): Route {
  const { pathname, params } = parsePath(path);
  const [first, second, ...rest] = pathname.split("/").filter(Boolean);
  if (!first) return { name: "home" };
  if (rest.length) return { name: "notFound" };
  if (first === "shop" && !second) return { name: "shop", params };
  if (first === "product" && second) return { name: "product", id: safeDecode(second) };
  if (first === "collections" && second) return { name: "shop", params: new URLSearchParams({ collection: safeDecode(second) }) };
  if (PLAIN.has(first) && !second) return { name: first } as Route;
  return { name: "notFound" };
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export interface ResolvedLink {
  external: boolean;
  to: string;
}

/** Makes sense of whatever is typed in a link field: "/shop", "shop", "#featured", "https://…", "mailto:…". */
export function resolveLink(raw: string): ResolvedLink {
  const value = raw.trim();
  if (!value || value === "#") return { external: false, to: "/" };
  if (value.startsWith("#")) return { external: false, to: `/${value}` };
  if (/^(https?:|mailto:|tel:)/i.test(value)) return { external: true, to: value };
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return { external: false, to: "/" }; // javascript: and other unsupported schemes
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(value)) return { external: true, to: `https://${value}` };
  return { external: false, to: `/${value.replace(/^[/\\]+/, "")}` };
}

export const shopPath = (params: Record<string, string | undefined>): string => {
  const query = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])));
  const text = query.toString();
  return text ? `/shop?${text}` : "/shop";
};

/** Pages offered in the editor: the preview's page menu and the suggestions of link fields. */
export const STORE_PAGES = [
  { path: "/", label: "Home" },
  { path: "/shop", label: "Shop" },
  { path: "/collections", label: "Collections" },
  { path: "/about", label: "About" },
  { path: "/contact", label: "Contact" },
  { path: "/wishlist", label: "Wishlist" },
  { path: "/cart", label: "Cart" },
  { path: "/checkout", label: "Checkout" },
];
