"use client";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { Photo, QtyStepper, StoreLink } from "./parts";

/** Cart contents, shared by the drawer and the cart page. */
export function CartLines() {
  const { lines, setQty, money, available, notify } = useStore();
  return (
    <ul className="divide-y divide-(--line)">
      {lines.map((line) => {
        const to = `/product/${encodeURIComponent(line.productId)}`;
        return (
          <li key={line.key} className="flex gap-4 py-5 first:pt-0">
            <StoreLink to={to} aria-label={line.product.name} className="sf-photo block h-28 w-22 shrink-0">
              <Photo src={line.product.image} alt="" className="size-full" />
            </StoreLink>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <StoreLink to={to} className="leading-snug font-semibold hover:underline">
                    {line.product.name}
                  </StoreLink>
                  {line.option && (
                    <p className="text-sm text-(--muted)">
                      {line.product.optionName || "Option"}: {line.option}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${line.product.name}`}
                  onClick={() => {
                    setQty(line.key, 0);
                    notify(`${line.product.name} removed from your cart`);
                  }}
                  className="sf-icon-btn -mt-2 -mr-2.5 text-(--muted) hover:text-(--ink)"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
              <div className="flex items-center justify-between gap-3">
                <QtyStepper small label={`Quantity of ${line.product.name}`} value={line.qty} max={line.qty + available(line.product)} onChange={(qty) => setQty(line.key, qty)} />
                <span className="font-semibold tabular-nums">{money(line.total)}</span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function FreeShippingBar() {
  const { totals, money } = useStore();
  const { freeShippingOver } = useTheme().settings.cart;
  if (freeShippingOver <= 0) return null;
  const progress = Math.min(100, (totals.subtotal / freeShippingOver) * 100);
  return (
    <div>
      <p className="text-sm" aria-live="polite">
        {totals.untilFree > 0 ? (
          <>
            Add <strong>{money(totals.untilFree)}</strong> more for free shipping
          </>
        ) : (
          <strong>Your order ships free</strong>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-(--shade)" aria-hidden>
        <div className="h-full origin-left rounded-full bg-(--primary) transition-transform duration-500" style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
    </div>
  );
}

export function CartTotals() {
  const { totals, money } = useStore();
  return (
    <dl className="space-y-2">
      <div className="flex justify-between">
        <dt className="text-(--muted)">Subtotal</dt>
        <dd className="tabular-nums">{money(totals.subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-(--muted)">Shipping</dt>
        <dd className="tabular-nums">{totals.shipping === 0 ? "Free" : money(totals.shipping)}</dd>
      </div>
      <div className="flex justify-between border-t border-(--line) pt-3 text-lg font-bold">
        <dt>Total</dt>
        <dd className="tabular-nums">{money(totals.total)}</dd>
      </div>
    </dl>
  );
}
