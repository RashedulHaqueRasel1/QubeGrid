import type { ThemeSettings } from "@/types/theme.types";
import { PRODUCTS } from "./products";
export const DEFAULT_SETTINGS: ThemeSettings = {
  general: { storeName: "Aurora Living", primaryColor: "#0f766e", secondaryColor: "#f59e0b", font: "Poppins" },
  header: { logoUrl: "", menuItems: ["Home", "Shop", "Collections", "About", "Contact"], showAnnouncement: true, announcementText: "Free shipping on orders over $75 — Winter Sale is live" },
  hero: { enabled: true, heading: "Live beautifully, every day", subheading: "Thoughtfully crafted essentials for your home and wardrobe — designed to last, made to love.", backgroundImage: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=80&auto=format&fit=crop", buttonText: "Shop the collection", buttonUrl: "#featured" },
  featured: { enabled: true, heading: "Featured Products", count: 4, selectedIds: PRODUCTS.slice(0, 6).map((p) => p.id) },
  footer: { description: "Aurora Living creates timeless essentials with honest materials and fair prices.", facebook: "https://facebook.com", instagram: "https://instagram.com", twitter: "https://x.com", youtube: "https://youtube.com", copyright: "© 2026 Aurora Living. All rights reserved." },
  sectionOrder: ["hero", "featured"],
};
