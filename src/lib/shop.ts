import type { CartSettings, Collection, Product } from "@/types/theme.types";

/** Pure shop logic: prices, options, search, filters and totals. */

export function formatMoney(amount: number, currency: string): string {
  const text = amount.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 });
  // Symbols sit against the number ("$20"); codes and words get a space ("BDT 20").
  return /[a-z]$/i.test(currency.trim()) ? `${currency.trim()} ${text}` : `${currency.trim()}${text}`;
}

export const productOptions = (product: Product): string[] => [...new Set(product.optionValues.split(",").map((v) => v.trim()).filter(Boolean))];

export const productDetails = (product: Product): string[] => product.details.split("\n").map((v) => v.trim()).filter(Boolean);

export const discountPercent = (product: Product): number =>
  product.compareAt > product.price ? Math.round((1 - product.price / product.compareAt) * 100) : 0;

export const splitParagraphs = (text: string): string[] => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

/** Every word must appear somewhere in the name, collection or description. Name matches come first. */
export function searchProducts(products: Product[], collections: Collection[], query: string): Product[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return products;
  const collectionName = new Map(collections.map((c) => [c.id, c.name.toLowerCase()]));
  return products
    .map((product) => {
      const name = product.name.toLowerCase();
      const rest = `${collectionName.get(product.collectionId) ?? ""} ${product.description.toLowerCase()}`;
      const hit = words.every((w) => name.includes(w) || rest.includes(w));
      return { product, score: hit ? words.filter((w) => name.includes(w)).length + 1 : 0 };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.product);
}

export const SORTS = [
  { value: "", label: "Featured" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "rating", label: "Highest rated" },
  { value: "name", label: "Name, A to Z" },
] as const;

export function sortProducts(products: Product[], sort: string): Product[] {
  const list = [...products];
  if (sort === "price-asc") return list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") return list.sort((a, b) => b.price - a.price);
  if (sort === "rating") return list.sort((a, b) => b.rating - a.rating);
  if (sort === "name") return list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

export interface CartItem {
  productId: string;
  option: string;
  qty: number;
}

export interface CartLine extends CartItem {
  key: string;
  product: Product;
  total: number;
}

export const lineKey = (productId: string, option: string): string => `${productId}|${option}`;

/** Joins saved cart items with the current catalog. Products deleted in the editor drop out, and quantities never exceed stock. */
export function cartLines(items: CartItem[], products: Product[]): CartLine[] {
  const left = new Map(products.map((p) => [p.id, p.stock]));
  return items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    const qty = Math.min(item.qty, left.get(item.productId) ?? 0);
    if (!product || qty < 1) return [];
    left.set(item.productId, (left.get(item.productId) ?? 0) - qty);
    return [{ ...item, qty, key: lineKey(item.productId, item.option), product, total: product.price * qty }];
  });
}

export interface Totals {
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  /** Amount still missing for free shipping; 0 once reached or when the offer is off. */
  untilFree: number;
}

export function cartTotals(lines: CartLine[], cart: CartSettings): Totals {
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const free = cart.freeShippingOver > 0 && subtotal >= cart.freeShippingOver;
  const shipping = lines.length === 0 || free ? 0 : cart.shippingFee;
  return {
    count: lines.reduce((sum, l) => sum + l.qty, 0),
    subtotal,
    shipping,
    total: subtotal + shipping,
    untilFree: cart.freeShippingOver > 0 && !free ? cart.freeShippingOver - subtotal : 0,
  };
}
