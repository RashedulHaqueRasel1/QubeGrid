import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import type { GeneralSettings, HeaderSettings } from "@/types/theme.types";

export function StoreHeader({ general, header }: { general: GeneralSettings; header: HeaderSettings }) {
  const items = header.navItems.filter((n) => n.label.trim());
  return (
    <>
      {header.showAnnouncement && header.announcementText.trim() && (
        <div className="bg-[var(--primary)] px-4 py-2 text-center text-[12px] font-medium text-[var(--on-primary)] @4xl:text-[13px]">{header.announcementText}</div>
      )}
      <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-black/[0.07] bg-white/95 px-5 py-3.5 backdrop-blur @4xl:grid @4xl:grid-cols-[1fr_auto_1fr] @4xl:px-12 @4xl:py-4">
        <button type="button" className="-ml-1 p-1 text-slate-800 @4xl:hidden" aria-label="Open menu" tabIndex={-1}>
          <Menu className="size-5" />
        </button>

        <div className="flex flex-1 items-center gap-2.5 @4xl:flex-none @4xl:justify-self-start">
          {header.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={header.logoUrl} alt={general.storeName} className="h-8 max-w-[10rem] object-contain @4xl:h-9" />
          ) : (
            <span className="text-[17px] font-bold tracking-tight text-slate-900 @4xl:text-xl">{general.storeName || "Your store"}</span>
          )}
        </div>

        <nav aria-label="Store" className="hidden items-center gap-8 @4xl:flex">
          {items.map((n, i) => (
            <span key={n.id} className={`relative py-1 text-[14px] font-medium ${i === 0 ? "text-slate-900" : "text-slate-600"}`}>
              {n.label}
              {i === 0 && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[var(--primary)]" />}
            </span>
          ))}
        </nav>

        <div className="flex items-center gap-1 text-slate-800 @4xl:justify-self-end">
          <span className="rounded-full p-2"><Search className="size-[18px]" /></span>
          <span className="hidden rounded-full p-2 @4xl:block"><Heart className="size-[18px]" /></span>
          <span className="relative rounded-full p-2">
            <ShoppingBag className="size-[18px]" />
            <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--secondary)] text-[10px] font-bold text-[var(--on-secondary)]">2</span>
          </span>
        </div>
      </header>
    </>
  );
}
