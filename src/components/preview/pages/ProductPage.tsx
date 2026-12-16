"use client";
import { useState, type ReactNode } from "react";
import { ChevronDown, Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useTheme } from "@/context/ThemeContext";
import { discountPercent, productDetails, productOptions } from "@/lib/shop";
import { shopPath } from "@/lib/store-router";
import { EmptyState, Photo, QtyStepper, Rating, StoreLink } from "../parts";
import { Price, ProductGrid } from "../ProductCard";

function Fold({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-(--line)">
      <summary className="flex min-h-13 list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden />
      </summary>
      <div className="pb-5 text-(--muted)">{children}</div>
    </details>
  );
}

export function ProductPage({ id }: { id: string }) {
  const { products, collections, productPage } = useTheme().settings;
  const { addToCart, available, navigate, isWished, toggleWish } = useStore();
  const product = products.find((p) => p.id === id);
  const [picture, setPicture] = useState(0);
  const [chosen, setChosen] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  if (!product) {
    return (
      <div className="sf-wrap py-16">
        <EmptyState title="This product is no longer available" text="It may have been removed from the shop." action="Shop all products" to="/shop" />
      </div>
    );
  }

  const options = productOptions(product);
  const collection = collections.find((c) => c.id === product.collectionId);
  const pictures = [product.image, product.image2].filter((src, i) => i === 0 || src);
  const shown = Math.min(picture, pictures.length - 1);
  const option = options.length === 1 ? options[0] : options.includes(chosen) ? chosen : "";
  const optionName = product.optionName || "Option";
  const details = productDetails(product);
  const soldOut = product.stock < 1;
  const left = available(product);
  const off = discountPercent(product);
  const wished = isWished(product.id);
  const amount = Math.max(1, Math.min(qty, left));
  const others = products.filter((p) => p.id !== product.id);
  const related = [...others.filter((p) => p.collectionId === product.collectionId), ...others.filter((p) => p.collectionId !== product.collectionId)].slice(0, 4);

  const add = (buyNow: boolean) => {
    if (options.length > 0 && !option) {
      setError(`Choose a ${optionName.toLowerCase().replace(/\s*\(.*\)/, "")} first.`);
      return;
    }
    // "Buy now" still goes to checkout when every last one is already in the cart.
    if (!(buyNow && left < 1) && !addToCart(product, option, amount, buyNow)) return;
    setQty(1);
    if (buyNow) navigate("/checkout");
  };

  return (
    <>
      <div className="sf-wrap pt-6 pb-16 @4xl:pt-8 @4xl:pb-20">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-(--muted)">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <StoreLink to="/shop" className="hover:text-(--ink) hover:underline">
                Shop
              </StoreLink>
            </li>
            {collection && (
              <li className="flex gap-x-2">
                <span aria-hidden>/</span>
                <StoreLink to={shopPath({ collection: collection.id })} className="hover:text-(--ink) hover:underline">
                  {collection.name}
                </StoreLink>
              </li>
            )}
            <li className="flex gap-x-2 text-(--ink)" aria-current="page">
              <span aria-hidden>/</span>
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid items-start gap-8 @4xl:grid-cols-[1.15fr_1fr] @4xl:gap-16">
          <div className="flex flex-col gap-3 @4xl:flex-row-reverse">
            <div className="sf-photo relative flex-1">
              <Photo key={shown} src={pictures[shown]} alt={product.name} eager className="sf-scrim aspect-[4/5] w-full" />
              {off > 0 && <span className="absolute top-3 left-3 rounded-(--radius-control) bg-(--secondary) px-2.5 py-1 text-sm font-bold text-(--on-secondary)">{off}% off</span>}
            </div>
            {pictures.length > 1 && (
              <div className="flex gap-3 @4xl:w-20 @4xl:flex-col">
                {pictures.map((src, i) => (
                  <button key={i} type="button" aria-label={`Show picture ${i + 1}`} aria-pressed={i === shown} onClick={() => setPicture(i)} className={`sf-photo block h-24 w-20 border-2 transition-colors ${i === shown ? "border-(--ink)" : "border-transparent hover:border-(--line-strong)"}`}>
                    <Photo src={src} alt="" className="size-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="@4xl:pt-2">
            <h1 className="text-[1.875rem] leading-tight font-bold tracking-tight @4xl:text-[2.5rem]">{product.name}</h1>
            <div className="mt-3 flex items-center gap-4">
              <Price product={product} large />
              <Rating value={product.rating} />
            </div>
            {product.description && <p className="mt-5 max-w-prose text-base text-(--muted)">{product.description}</p>}

            {options.length > 1 && (
              <fieldset className="mt-7">
                <legend className="font-semibold">
                  {optionName}
                  {option && <span className="font-normal text-(--muted)">: {option}</span>}
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {options.map((o) => (
                    <label key={o} className={`relative flex h-11 min-w-12 cursor-pointer items-center justify-center rounded-(--radius-control) border px-3.5 font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${o === option ? "border-(--ink) bg-(--ink) text-(--bg)" : "border-(--line-strong) hover:border-(--ink)"}`}>
                      <input
                        type="radio"
                        name={`option-${product.id}`}
                        value={o}
                        checked={o === option}
                        onChange={() => {
                          setChosen(o);
                          setError("");
                        }}
                        className="sr-only"
                      />
                      {o}
                    </label>
                  ))}
                </div>
                {error && (
                  <p role="alert" className="sf-error">
                    {error}
                  </p>
                )}
              </fieldset>
            )}

            <p className={`mt-7 text-sm ${soldOut ? "font-semibold" : "text-(--muted)"}`} role="status">
              {soldOut ? "Sold out. Save it to your wishlist and check back later." : left < 1 ? `All ${product.stock} are already in your cart.` : left <= 5 ? `Only ${left} left` : "In stock"}
            </p>

            <div className="mt-3 flex flex-wrap gap-3">
              {!soldOut && <QtyStepper label="Quantity" value={amount} max={Math.max(1, left)} onChange={setQty} />}
              <button type="button" disabled={soldOut || left < 1} onClick={() => add(false)} className="sf-btn flex-1">
                {soldOut ? "Sold out" : productPage.addToCartText || "Add to cart"}
              </button>
              <button type="button" aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Save to wishlist"} onClick={() => toggleWish(product)} className="sf-btn sf-btn-line w-12 px-0!">
                <Heart className={`size-5 ${wished ? "fill-[#c8372d] text-[#c8372d]" : ""}`} aria-hidden />
              </button>
            </div>
            {productPage.showBuyNow && !soldOut && (
              <button type="button" onClick={() => add(true)} className="sf-btn sf-btn-line mt-3 w-full">
                {productPage.buyNowText || "Buy now"}
              </button>
            )}

            <div className="mt-8 border-t border-(--line)">
              {details.length > 0 && (
                <Fold title="Details" open>
                  <ul className="list-disc space-y-1 pl-5">
                    {details.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </Fold>
              )}
              {productPage.shippingText && <Fold title="Delivery">{productPage.shippingText}</Fold>}
              {productPage.returnsText && <Fold title="Returns">{productPage.returnsText}</Fold>}
            </div>
          </div>
        </div>
      </div>

      {productPage.showRelated && related.length > 0 && (
        <section className="border-t border-(--line)">
          <div className="sf-wrap sf-section">
            <h2 className="sf-h2 mb-8">{productPage.relatedHeading}</h2>
            <ProductGrid products={related} columns={4} />
          </div>
        </section>
      )}
    </>
  );
}
