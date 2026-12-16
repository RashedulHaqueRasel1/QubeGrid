"use client";
import { useTheme } from "@/context/ThemeContext";
import { Photo, StoreLink } from "./parts";

const HEIGHTS = {
  compact: "min-h-[22rem] @4xl:min-h-[26rem]",
  regular: "min-h-[30rem] @4xl:min-h-[36rem]",
  tall: "min-h-[38rem] @4xl:min-h-[44rem]",
};

export function StoreHero() {
  const { hero } = useTheme().settings;
  const centered = hero.align === "center";
  const split = hero.layout === "split";

  const copy = (
    <div className={`sf-enter flex max-w-[40rem] flex-col ${centered ? "mx-auto items-center text-center" : "items-start"}`}>
      <h1 className="text-[2.375rem] leading-[1.06] font-bold tracking-[-0.03em] @2xl:text-5xl @4xl:text-[3.75rem]">{hero.heading}</h1>
      {hero.subheading && <p className={`mt-4 max-w-[34rem] text-base @4xl:mt-5 @4xl:text-lg ${split ? "text-(--muted)" : "text-white/90"}`}>{hero.subheading}</p>}
      {(hero.buttonText.trim() || hero.secondButtonText.trim()) && (
        <div className={`mt-7 flex flex-wrap gap-3 ${centered ? "justify-center" : ""}`}>
          {hero.buttonText.trim() && (
            <StoreLink to={hero.buttonUrl} className="sf-btn">
              {hero.buttonText}
            </StoreLink>
          )}
          {hero.secondButtonText.trim() && (
            <StoreLink to={hero.secondButtonUrl} className={`sf-btn ${split ? "sf-btn-line" : "sf-btn-ghost-light"}`}>
              {hero.secondButtonText}
            </StoreLink>
          )}
        </div>
      )}
    </div>
  );

  if (split) {
    return (
      <section className={`grid bg-(--surface) @4xl:grid-cols-2 ${HEIGHTS[hero.height]}`}>
        <div className="flex items-center px-5 py-12 @4xl:px-12 @4xl:py-16">{copy}</div>
        <div className="relative min-h-72">
          <Photo src={hero.backgroundImage} alt="" eager className="absolute inset-0 size-full" />
        </div>
      </section>
    );
  }

  return (
    <section className={`relative isolate flex items-end overflow-hidden bg-neutral-800 text-white @4xl:items-center ${HEIGHTS[hero.height]}`}>
      {hero.backgroundImage && <Photo src={hero.backgroundImage} alt="" eager className="absolute inset-0 -z-20 size-full" />}
      <div className="absolute inset-0 -z-10 bg-black" style={{ opacity: hero.overlay / 100 }} />
      <div className="sf-wrap py-12 @4xl:py-20">{copy}</div>
    </section>
  );
}
