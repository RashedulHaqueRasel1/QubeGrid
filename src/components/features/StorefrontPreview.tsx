"use client";
import type { CSSProperties } from "react";
import { useTheme } from "@/context/ThemeContext";
import { PRODUCTS } from "@/lib/products";
import type { PreviewMode } from "@/types/theme.types";

function Stars({ rating }: { rating: number }) {
  return <span className="text-xs" style={{ color: "var(--secondary)" }} aria-label={`Rated ${rating} of 5`}>{"★".repeat(Math.round(rating))}<span className="text-slate-300">{"★".repeat(5 - Math.round(rating))}</span></span>;
}

export default function StorefrontPreview({ mode }: { mode: PreviewMode }) {
  const { settings } = useTheme();
  const { general, header, hero, featured, footer, sectionOrder } = settings;
  const mobile = mode === "mobile";
  const products = PRODUCTS.filter((p) => featured.selectedIds.includes(p.id)).slice(0, featured.count);
  const style = {
    "--primary": general.primaryColor,
    "--secondary": general.secondaryColor,
    fontFamily: `'${general.font}', sans-serif`,
  } as CSSProperties;

  const heroSection = hero.enabled && (
    <section key="hero" className="relative overflow-hidden">
      {hero.backgroundImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={hero.backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-transparent" />
      <div className={`relative ${mobile ? "px-5 py-14" : "px-10 py-20"} max-w-xl text-white`}>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--secondary)" }}>New Season</p>
        <h1 className={`${mobile ? "text-3xl" : "text-5xl"} font-bold leading-tight`}>{hero.heading}</h1>
        <p className="mt-3 text-sm leading-relaxed text-white/85">{hero.subheading}</p>
        {hero.buttonText && (
          <a href={hero.buttonUrl || "#"} onClick={(e) => e.preventDefault()}
            className="mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
            style={{ backgroundColor: "var(--primary)" }}>{hero.buttonText}</a>
        )}
      </div>
    </section>
  );

  const featuredSection = featured.enabled && (
    <section key="featured" id="featured" className={`${mobile ? "px-5 py-10" : "px-10 py-14"} bg-white`}>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--primary)" }}>Curated for you</p>
          <h2 className={`${mobile ? "text-2xl" : "text-3xl"} mt-1 font-bold text-slate-900`}>{featured.heading}</h2>
        </div>
        <span className="text-sm font-medium" style={{ color: "var(--primary)" }}>View all →</span>
      </div>
      {products.length === 0 ? (
        <p className="rounded-lg bg-slate-50 px-4 py-10 text-center text-sm text-slate-400">No products selected — pick some in the Featured Products tab.</p>
      ) : (
        <div className={`grid gap-5 ${mobile ? "grid-cols-2" : "grid-cols-4"}`}>
          {products.map((p) => (
            <article key={p.id} className="group">
              <div className="relative overflow-hidden rounded-xl bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.name} className="aspect-[4/5] w-full object-cover transition duration-300 group-hover:scale-105" />
                {p.compareAt && (
                  <span className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ backgroundColor: "var(--secondary)" }}>
                    -{Math.round((1 - p.price / p.compareAt) * 100)}%
                  </span>
                )}
              </div>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{p.category}</p>
              <h3 className="text-sm font-semibold text-slate-900">{p.name}</h3>
              <Stars rating={p.rating} />
              <p className="mt-1 text-sm">
                <span className="font-bold" style={{ color: "var(--primary)" }}>${p.price}</span>
                {p.compareAt && <span className="ml-2 text-slate-400 line-through">${p.compareAt}</span>}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  const sections = { hero: heroSection, featured: featuredSection };
  const socials = [
    { label: "Facebook", href: footer.facebook, path: "M13 22v-8h3l.5-4H13V7.5c0-1 .3-1.5 1.6-1.5H17V2.2C16.4 2.1 15.3 2 14.1 2 11.1 2 9 3.7 9 6.9V10H6v4h3v8h4z" },
    { label: "Instagram", href: footer.instagram, path: "M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 4 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z" },
    { label: "X", href: footer.twitter, path: "M18.9 2H22l-6.8 7.8L23.3 22h-6.3l-4.9-6.4L6.5 22H3.4l7.3-8.3L1 2h6.5l4.4 5.9L18.9 2zm-1.1 18h1.7L7.6 3.9H5.7L17.8 20z" },
    { label: "YouTube", href: footer.youtube, path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4L15.8 12l-6.2 3.6z" },
  ].filter((s) => s.href.trim());

  return (
    <div style={style} className="overflow-hidden bg-white text-slate-900 shadow-sm">
      {header.showAnnouncement && header.announcementText && (
        <div className="px-4 py-2 text-center text-xs font-medium text-white" style={{ backgroundColor: "var(--primary)" }}>
          {header.announcementText}
        </div>
      )}
      <header className={`flex items-center justify-between border-b border-slate-100 ${mobile ? "px-5 py-3" : "px-10 py-4"}`}>
        <div className="flex items-center gap-2">
          {header.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={header.logoUrl} alt={general.storeName} className="h-9 w-auto object-contain" />
          ) : (
            <>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg text-base font-bold text-white" style={{ backgroundColor: "var(--primary)" }}>
                {(general.storeName || "S").charAt(0).toUpperCase()}
              </span>
              <span className="text-lg font-bold tracking-tight">{general.storeName}</span>
            </>
          )}
        </div>
        {mobile ? (
          <span className="text-xl" aria-hidden>☰</span>
        ) : (
          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            {header.menuItems.filter((m) => m.trim()).map((m, i) => (
              <span key={i} className={i === 0 ? "font-semibold" : ""} style={i === 0 ? { color: "var(--primary)" } : undefined}>{m}</span>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-3 text-slate-600" aria-hidden>
          <span>⌕</span><span className="relative">🛒<span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ backgroundColor: "var(--secondary)" }}>2</span></span>
        </div>
      </header>

      {sectionOrder.map((key) => sections[key])}

      <footer className={`${mobile ? "px-5 py-10" : "px-10 py-12"} bg-slate-950 text-slate-300`}>
        <div className={`grid gap-8 ${mobile ? "grid-cols-1" : "grid-cols-3"}`}>
          <div>
            <p className="text-lg font-bold text-white">{general.storeName}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{footer.description}</p>
            <div className="mt-4 flex gap-2">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white"><path d={s.path} /></svg>
                </a>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-white">Shop</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              {header.menuItems.filter((m) => m.trim()).slice(0, 5).map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-white">Stay in the loop</p>
            <p className="mt-3 text-sm text-slate-400">Get 10% off your first order when you join our newsletter.</p>
            <div className="mt-3 flex overflow-hidden rounded-full bg-white/10">
              <input placeholder="Email address" aria-label="Email address" className="w-full bg-transparent px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500" />
              <button className="shrink-0 px-4 text-sm font-semibold text-white" style={{ backgroundColor: "var(--primary)" }}>Join</button>
            </div>
          </div>
        </div>
        <p className="mt-10 border-t border-white/10 pt-5 text-center text-xs text-slate-500">{footer.copyright}</p>
      </footer>
    </div>
  );
}
