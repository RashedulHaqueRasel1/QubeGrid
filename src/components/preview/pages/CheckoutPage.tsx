"use client";
import { useState, type FormEvent } from "react";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { CartTotals } from "../CartParts";
import { EmptyState, focusFirstError, FormField, isEmail, PageHead, Photo, StoreLink } from "../parts";

const BLANK_FORM = { name: "", email: "", phone: "", street: "", city: "" };
type Key = keyof typeof BLANK_FORM;
type Errors = Partial<Record<Key, string>>;

export function CheckoutPage() {
  const { cart } = useTheme().settings;
  const { lines, money, placeOrder } = useStore();
  const [form, setForm] = useState(BLANK_FORM);
  const [errors, setErrors] = useState<Errors>({});

  if (lines.length === 0) {
    return (
      <div className="sf-wrap py-16">
        <EmptyState title={cart.emptyText} text="Add something before you check out." action="Shop all products" to="/shop" />
      </div>
    );
  }

  const set = (key: Key) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!isEmail(form.email)) next.email = "Enter an email address like name@example.com.";
    if (!form.street.trim()) next.street = "Enter the street we should deliver to.";
    if (!form.city.trim()) next.city = "Enter your town or city.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(e.currentTarget);
      return;
    }
    placeOrder({ name: form.name.trim(), email: form.email.trim(), address: `${form.street.trim()}, ${form.city.trim()}` });
  };

  return (
    <>
      <PageHead title="Checkout" />
      <form noValidate onSubmit={submit} className="sf-wrap grid items-start gap-10 pb-20 @4xl:grid-cols-[1fr_24rem] @4xl:gap-16">
        <div className="space-y-10">
          <section className="space-y-5">
            <h2 className="text-xl font-bold">Contact</h2>
            <FormField label="Full name" autoComplete="name" value={form.name} error={errors.name} onChange={set("name")} />
            <div className="grid gap-5 @2xl:grid-cols-2">
              <FormField label="Email address" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={set("email")} />
              <FormField label="Phone" type="tel" autoComplete="tel" optional value={form.phone} onChange={set("phone")} />
            </div>
          </section>
          <section className="space-y-5">
            <h2 className="text-xl font-bold">Delivery address</h2>
            <FormField label="Street" autoComplete="street-address" value={form.street} error={errors.street} onChange={set("street")} />
            <FormField label="Town or city" autoComplete="address-level2" value={form.city} error={errors.city} onChange={set("city")} />
          </section>
        </div>
        <section aria-label="Order summary" className="space-y-5 rounded-(--radius-card) border border-(--line) bg-(--surface) p-5 @4xl:sticky @4xl:top-24 @4xl:p-6">
          <ul className="space-y-4">
            {lines.map((l) => (
              <li key={l.key} className="flex items-center gap-3">
                <span className="sf-photo block h-16 w-13 shrink-0">
                  <Photo src={l.product.image} alt="" className="size-full" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{l.product.name}</span>
                  <span className="block text-sm text-(--muted)">
                    {l.option && `${l.option}, `}quantity {l.qty}
                  </span>
                </span>
                <span className="tabular-nums">{money(l.total)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-(--line) pt-4">
            <CartTotals />
          </div>
          <button type="submit" className="sf-btn w-full">
            Place order
          </button>
          {cart.checkoutNote && <p className="text-sm text-(--muted)">{cart.checkoutNote}</p>}
        </section>
      </form>
    </>
  );
}

export function OrderPage() {
  const { cart } = useTheme().settings;
  const { order, money } = useStore();
  if (!order) {
    return (
      <div className="sf-wrap py-16">
        <EmptyState title="No order yet" text="Orders you place appear here." action="Shop all products" to="/shop" />
      </div>
    );
  }
  return (
    <div className="sf-wrap max-w-[46rem]! py-14 @4xl:py-20">
      <p className="font-semibold text-(--muted)">Order {order.number}</p>
      <h1 className="sf-h1 mt-1">Order placed</h1>
      <p className="mt-4 text-lg text-(--muted)">{cart.orderText}</p>
      <div className="mt-8 rounded-(--radius-card) border border-(--line) p-5 @4xl:p-6">
        <ul className="space-y-3">
          {order.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-4">
              <span>
                {l.name}
                <span className="text-(--muted)">
                  {l.option && `, ${l.option}`} × {l.qty}
                </span>
              </span>
              <span className="tabular-nums">{money(l.total)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-4 text-(--muted)">
            <span>Shipping</span>
            <span className="tabular-nums">{order.shipping === 0 ? "Free" : money(order.shipping)}</span>
          </li>
          <li className="flex justify-between gap-4 border-t border-(--line) pt-3 text-lg font-bold">
            <span>Total</span>
            <span className="tabular-nums">{money(order.total)}</span>
          </li>
        </ul>
        <dl className="mt-6 grid gap-4 border-t border-(--line) pt-5 @2xl:grid-cols-2">
          <div>
            <dt className="text-sm text-(--muted)">Deliver to</dt>
            <dd className="font-medium">
              {order.name}
              <br />
              {order.address}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-(--muted)">Email</dt>
            <dd className="font-medium break-words">{order.email}</dd>
          </div>
        </dl>
      </div>
      <StoreLink to="/shop" className="sf-btn mt-8">
        Keep shopping
      </StoreLink>
    </div>
  );
}
