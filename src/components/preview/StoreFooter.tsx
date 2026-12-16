"use client";
import { SOCIAL_LABELS, SocialIcon } from "@/components/ui/SocialIcon";
import { useTheme } from "@/context/ThemeContext";
import type { NavItem } from "@/types/theme.types";
import { StoreLink } from "./parts";

const STYLES = {
  dark: "bg-[#12191a] text-white",
  light: "border-t border-(--line) bg-(--surface) text-(--ink)",
  brand: "bg-(--primary) text-(--on-primary)",
};

function Column({ title, links }: { title: string; links: NavItem[] }) {
  const visible = links.filter((l) => l.label.trim());
  if (visible.length === 0) return null;
  return (
    <nav aria-label={title || "Footer links"}>
      <p className="font-semibold">{title}</p>
      <ul className="mt-3">
        {visible.map((l) => (
          <li key={l.id}>
            <StoreLink to={l.url} className="inline-block py-1.5 opacity-80 transition-opacity hover:underline hover:opacity-100">
              {l.label}
            </StoreLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function StoreFooter() {
  const { general, header, footer } = useTheme().settings;
  const socials = footer.socials.filter((s) => s.url.trim() && s.url.trim() !== "https://");
  return (
    <footer className={STYLES[footer.style]}>
      <div className="sf-wrap pt-14 pb-8">
        <div className="grid gap-10 @2xl:grid-cols-[1.8fr_1fr_1fr]">
          <div>
            <p className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-heading)" }}>
              {general.storeName || "Your store"}
            </p>
            {footer.description && <p className="mt-3 max-w-sm opacity-80">{footer.description}</p>}
            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <StoreLink key={s.id} to={s.url} aria-label={`${SOCIAL_LABELS[s.platform]}, opens in a new tab`} className="flex size-11 items-center justify-center rounded-(--radius-button) border border-current/25 transition-colors hover:border-current hover:bg-current/10">
                    <SocialIcon platform={s.platform} className="size-[18px]" />
                  </StoreLink>
                ))}
              </div>
            )}
          </div>
          <Column title="Shop" links={header.navItems} />
          <Column title={footer.linksHeading} links={footer.links} />
        </div>
        {footer.copyright && <p className="mt-12 border-t border-current/15 pt-6 text-sm opacity-80">{footer.copyright}</p>}
      </div>
    </footer>
  );
}
