"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { Gift, Headset, Leaf, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { splitParagraphs } from "@/lib/shop";
import type { BenefitIcon, Collection } from "@/types/theme.types";
import { focusFirstError, FormField, isEmail, Photo, StoreLink } from "./parts";

export function CollectionCard({ collection, wide = false }: { collection: Collection; wide?: boolean }) {
  const { products } = useTheme().settings;
  const count = products.filter((p) => p.collectionId === collection.id).length;
  return (
    <StoreLink to={`/shop?collection=${encodeURIComponent(collection.id)}`} className="block min-w-0">
      <span className="sf-photo sf-zoom block">
        <Photo src={collection.image} alt="" className={`w-full ${wide ? "aspect-[4/3]" : "aspect-[4/5]"}`} />
      </span>
      <span className="mt-3 block @2xl:flex @2xl:items-baseline @2xl:justify-between @2xl:gap-3">
        <span className="block text-base leading-snug font-semibold @4xl:text-lg" style={{ fontFamily: "var(--font-heading)" }}>
          {collection.name}
        </span>
        <span className="block shrink-0 text-sm text-(--muted) tabular-nums">
          {count} {count === 1 ? "product" : "products"}
        </span>
      </span>
      {wide && collection.description && <span className="mt-0.5 block text-(--muted)">{collection.description}</span>}
    </StoreLink>
  );
}

export function StoreShowcase() {
  const { showcase, collections } = useTheme().settings;
  if (collections.length === 0) return null;
  const columns = collections.length === 3 || collections.length > 4 ? "@4xl:grid-cols-3" : collections.length === 4 ? "@4xl:grid-cols-4" : "";
  return (
    <section className="bg-(--surface)">
      <div className="sf-wrap sf-section">
        <h2 className="sf-h2">{showcase.heading}</h2>
        {showcase.subheading && <p className="mt-2 max-w-xl text-(--muted)">{showcase.subheading}</p>}
        <div className={`mt-8 grid grid-cols-2 gap-x-4 gap-y-8 @4xl:mt-10 @4xl:gap-x-6 ${columns}`}>
          {collections.map((c) => (
            <CollectionCard key={c.id} collection={c} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** A photo beside text. Used on the home page and the About page. */
export function PhotoText({ heading, text, image, side, children }: { heading: string; text: string; image: string; side: "left" | "right"; children?: ReactNode }) {
  return (
    <section className="sf-wrap sf-section">
      <div className="grid items-center gap-8 @4xl:grid-cols-2 @4xl:gap-16">
        <div className={`sf-photo ${side === "right" ? "@4xl:order-2" : ""}`}>
          <Photo src={image} alt="" className="aspect-[5/4] w-full" />
        </div>
        <div>
          <h2 className="sf-h2">{heading}</h2>
          <div className="mt-4 max-w-[34rem] space-y-4 text-base text-(--muted) @4xl:text-[17px]">
            {splitParagraphs(text).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {children && <div className="mt-7">{children}</div>}
        </div>
      </div>
    </section>
  );
}

export function StoreStory() {
  const { story } = useTheme().settings;
  return (
    <PhotoText heading={story.heading} text={story.text} image={story.image} side={story.imageSide}>
      {story.buttonText.trim() && (
        <StoreLink to={story.buttonUrl} className="sf-btn sf-btn-line">
          {story.buttonText}
        </StoreLink>
      )}
    </PhotoText>
  );
}

const ICONS: Record<BenefitIcon, typeof Truck> = { truck: Truck, returns: RotateCcw, shield: ShieldCheck, gift: Gift, support: Headset, leaf: Leaf };

export function StoreBenefits() {
  const { items } = useTheme().settings.benefits;
  if (items.length === 0) return null;
  const columns = items.length === 2 ? "@2xl:grid-cols-2" : items.length === 4 ? "@2xl:grid-cols-2 @4xl:grid-cols-4" : items.length > 2 ? "@2xl:grid-cols-3" : "";
  return (
    <section className="border-t border-(--line)">
      <h2 className="sr-only">Why shop with us</h2>
      <ul className={`sf-wrap grid gap-8 py-12 @4xl:py-14 ${columns}`}>
        {items.map((b) => {
          const Icon = ICONS[b.icon];
          return (
            <li key={b.id} className="flex gap-4">
              <Icon className="mt-0.5 size-6 shrink-0 text-(--primary)" strokeWidth={1.75} aria-hidden />
              <div>
                <p className="font-semibold">{b.title}</p>
                {b.text && <p className="mt-0.5 text-(--muted)">{b.text}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function StoreNewsletter() {
  const { newsletter } = useTheme().settings;
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setError("Enter an email address like name@example.com.");
      focusFirstError(e.currentTarget);
      return;
    }
    setDone(true);
  };
  return (
    <section className="bg-(--surface)">
      <div className="sf-wrap grid items-start gap-8 py-14 @4xl:grid-cols-2 @4xl:gap-16 @4xl:py-16">
        <div>
          <h2 className="sf-h2">{newsletter.heading}</h2>
          {newsletter.text && <p className="mt-3 max-w-lg text-(--muted)">{newsletter.text}</p>}
        </div>
        {done ? (
          <p role="status" className="self-center text-lg font-semibold">
            {newsletter.successText}
          </p>
        ) : (
          <form onSubmit={submit} noValidate className="flex flex-col gap-3 @2xl:flex-row @2xl:items-start">
            <div className="flex-1">
              <FormField
                label="Email address"
                type="email"
                autoComplete="email"
                value={email}
                error={error}
                onChange={(v) => {
                  setEmail(v);
                  setError("");
                }}
              />
            </div>
            <button type="submit" className="sf-btn @2xl:mt-7">
              {newsletter.buttonText || "Sign up"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
