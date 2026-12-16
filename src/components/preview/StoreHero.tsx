import { ArrowRight } from "lucide-react";
import type { HeroSettings } from "@/types/theme.types";

export function StoreHero({ hero }: { hero: HeroSettings }) {
  return (
    <section className="relative isolate flex min-h-[26rem] items-end overflow-hidden bg-slate-800 @4xl:min-h-[34rem] @4xl:items-center">
      {hero.backgroundImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={hero.backgroundImage} alt="" className="absolute inset-0 -z-20 size-full object-cover" />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/55 to-black/20 @4xl:bg-gradient-to-r @4xl:from-black/80 @4xl:via-black/50 @4xl:to-black/5" />
      <div className="w-full px-5 pb-10 pt-24 @4xl:max-w-[44rem] @4xl:px-12 @4xl:py-24">
        <h1 className="text-balance text-[2rem] leading-[1.1] font-bold tracking-tight text-white @2xl:text-5xl @4xl:text-[3.5rem]">{hero.heading}</h1>
        {hero.subheading && <p className="mt-4 max-w-[34rem] text-[15px] leading-relaxed text-white/85 @4xl:text-lg">{hero.subheading}</p>}
        {hero.buttonText.trim() && (
          <a
            href={hero.buttonUrl || "#"}
            onClick={(e) => e.preventDefault()}
            className="group mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-3.5 text-[14px] font-semibold text-[var(--on-primary)] shadow-[0_8px_24px_-6px_rgb(0_0_0/0.45)] transition-[filter,transform] duration-200 hover:brightness-110"
          >
            {hero.buttonText}
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </a>
        )}
      </div>
    </section>
  );
}
