export interface Product { id: string; name: string; price: number; compareAt?: number; image: string; category: string; rating: number; }
export type FontChoice = "Inter" | "Playfair Display" | "Poppins" | "Lora" | "Space Grotesk";
export interface ThemeSettings {
  general: { storeName: string; primaryColor: string; secondaryColor: string; font: FontChoice };
  header: { logoUrl: string; menuItems: string[]; showAnnouncement: boolean; announcementText: string };
  hero: { enabled: boolean; heading: string; subheading: string; backgroundImage: string; buttonText: string; buttonUrl: string };
  featured: { enabled: boolean; heading: string; count: number; selectedIds: string[] };
  footer: { description: string; facebook: string; instagram: string; twitter: string; youtube: string; copyright: string };
  sectionOrder: Array<"hero" | "featured">;
}
export type TabId = "general" | "header" | "hero" | "featured" | "footer";
export type PreviewMode = "desktop" | "mobile";
