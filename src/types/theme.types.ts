export interface Product {
  id: string;
  name: string;
  price: number;
  compareAt?: number;
  image: string;
  category: string;
  rating: number;
}

export type FontChoice = "Inter" | "Playfair Display" | "Poppins" | "Lora" | "Space Grotesk";
export type SocialPlatform = "facebook" | "instagram" | "x" | "youtube";
export type SectionKey = "hero" | "featured";

export interface NavItem {
  id: string;
  label: string;
  url: string;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string;
}

export interface GeneralSettings {
  storeName: string;
  primaryColor: string;
  secondaryColor: string;
  font: FontChoice;
}

export interface HeaderSettings {
  logoUrl: string;
  navItems: NavItem[];
  showAnnouncement: boolean;
  announcementText: string;
}

export interface HeroSettings {
  enabled: boolean;
  heading: string;
  subheading: string;
  backgroundImage: string;
  buttonText: string;
  buttonUrl: string;
}

export interface FeaturedSettings {
  enabled: boolean;
  heading: string;
  count: number;
  selectedIds: string[];
}

export interface FooterSettings {
  description: string;
  socials: SocialLink[];
  copyright: string;
}

export interface ThemeSettings {
  general: GeneralSettings;
  header: HeaderSettings;
  hero: HeroSettings;
  featured: FeaturedSettings;
  footer: FooterSettings;
  sectionOrder: SectionKey[];
}

export type TabId = "general" | "header" | "hero" | "featured" | "footer";
export type PreviewMode = "desktop" | "mobile";
