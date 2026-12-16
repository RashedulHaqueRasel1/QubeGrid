import { SOCIAL_LABELS, SocialIcon } from "@/components/ui/SocialIcon";
import type { FooterSettings, GeneralSettings, HeaderSettings } from "@/types/theme.types";

export function StoreFooter({ general, header, footer }: { general: GeneralSettings; header: HeaderSettings; footer: FooterSettings }) {
  const links = header.navItems.filter((n) => n.label.trim());
  const socials = footer.socials.filter((s) => s.url.trim());
  return (
    <footer className="bg-slate-950 px-5 pt-12 pb-8 text-slate-300 @4xl:px-12 @4xl:pt-16">
      <div className="grid gap-10 @4xl:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="text-xl font-bold tracking-tight text-white">{general.storeName || "Your store"}</p>
          {footer.description && <p className="mt-3 max-w-md text-[14px] leading-relaxed text-slate-400">{footer.description}</p>}
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  onClick={(e) => e.preventDefault()}
                  aria-label={SOCIAL_LABELS[s.platform]}
                  className="flex size-10 items-center justify-center rounded-full bg-white/[0.08] text-white transition-colors hover:bg-[var(--primary)] hover:text-[var(--on-primary)]"
                >
                  <SocialIcon platform={s.platform} className="size-[18px]" />
                </a>
              ))}
            </div>
          )}
        </div>
        {links.length > 0 && (
          <nav aria-label="Footer">
            <p className="text-[13px] font-semibold text-white">Explore</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[14px] text-slate-400 @4xl:grid-cols-1">
              {links.map((l) => (
                <li key={l.id}>{l.label}</li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <p className="mt-12 border-t border-white/10 pt-6 text-[13px] text-slate-400">{footer.copyright}</p>
    </footer>
  );
}
