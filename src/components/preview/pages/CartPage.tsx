"use client";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { CartLines, CartTotals, FreeShippingBar } from "../CartParts";
import { EmptyState, PageHead, StoreLink } from "../parts";

export function CartPage() {
  const { cart } = useTheme().settings;
  const { lines, clearCart, notify } = useStore();
  return (
    <>
      <PageHead title={cart.heading || "Cart"} />
      <div className="sf-wrap pb-20">
        {lines.length === 0 ? (
          <EmptyState title={cart.emptyText} action="Shop all products" to="/shop" />
        ) : (
          <div className="grid items-start gap-10 @4xl:grid-cols-[1fr_22rem] @4xl:gap-16">
            <div>
              <div className="border-t border-(--line) pt-5">
                <CartLines />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-(--line) pt-5">
                <StoreLink to="/shop" className="sf-link">
                  Keep shopping
                </StoreLink>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    notify("Your cart is now empty");
                  }}
                  className="min-h-11 text-(--muted) underline underline-offset-4 hover:text-(--ink)"
                >
                  Empty cart
                </button>
              </div>
            </div>
            <section aria-label="Order summary" className="space-y-5 rounded-(--radius-card) border border-(--line) bg-(--surface) p-5 @4xl:sticky @4xl:top-24 @4xl:p-6">
              <FreeShippingBar />
              <CartTotals />
              <StoreLink to="/checkout" className="sf-btn w-full">
                {cart.checkoutText || "Checkout"}
              </StoreLink>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
