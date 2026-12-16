/* ------------------------------------------------------------------ catalog */

export interface Product {
  id: string;
  name: string;
  price: number;
  /** Price before the discount. 0 means the product is not on sale. */
  compareAt: number;
  image: string;
  /** Second gallery picture. Empty when there is only one. */
  image2: string;
  collectionId: string;
  rating: number;
  stock: number;
  description: string;
  /** One fact per line, shown as a list on the product page. */
  details: string;
  /** For example "Size". */
  optionName: string;
  /** Comma separated, for example "S, M, L". Empty means no choice is needed. */
  optionValues: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  image: string;
}

/* ------------------------------------------------------------------ list items */

export type FontChoice = "Manrope" | "Inter" | "Poppins" | "DM Sans" | "Space Grotesk" | "Playfair Display" | "Lora" | "Fraunces";
export type SocialPlatform = "facebook" | "instagram" | "x" | "youtube";
export type BenefitIcon = "truck" | "returns" | "shield" | "gift" | "support" | "leaf";
/** Home page sections. Each key is also the key of that section's settings. */
export type SectionKey = "hero" | "featured" | "showcase" | "story" | "benefits" | "newsletter";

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

export interface Benefit {
  id: string;
  icon: BenefitIcon;
  title: string;
  text: string;
}

export interface TextBlock {
  id: string;
  title: string;
  text: string;
}

/* ------------------------------------------------------------------ settings */

export interface GeneralSettings {
  storeName: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  headingFont: FontChoice;
  font: FontChoice;
  corners: "sharp" | "soft" | "round";
  currency: string;
}

export interface HeaderSettings {
  logoUrl: string;
  layout: "left" | "center";
  sticky: boolean;
  searchStyle: "bar" | "icon";
  showWishlist: boolean;
  navItems: NavItem[];
  showAnnouncement: boolean;
  announcementText: string;
  announcementUrl: string;
}

export interface HeroSettings {
  enabled: boolean;
  layout: "overlay" | "split";
  align: "left" | "center";
  height: "compact" | "regular" | "tall";
  overlay: number;
  heading: string;
  subheading: string;
  backgroundImage: string;
  buttonText: string;
  buttonUrl: string;
  secondButtonText: string;
  secondButtonUrl: string;
}

export interface FeaturedSettings {
  enabled: boolean;
  heading: string;
  count: number;
  columns: number;
  linkText: string;
  linkUrl: string;
  selectedIds: string[];
}

export interface ShowcaseSettings {
  enabled: boolean;
  heading: string;
  subheading: string;
}

export interface StorySettings {
  enabled: boolean;
  heading: string;
  text: string;
  image: string;
  imageSide: "left" | "right";
  buttonText: string;
  buttonUrl: string;
}

export interface BenefitsSettings {
  enabled: boolean;
  items: Benefit[];
}

export interface NewsletterSettings {
  enabled: boolean;
  heading: string;
  text: string;
  buttonText: string;
  successText: string;
}

export interface ShopPageSettings {
  heading: string;
  description: string;
  columns: number;
  pageSize: number;
  showFilters: boolean;
  imageShape: "portrait" | "square" | "landscape";
  showRating: boolean;
  showCollection: boolean;
  showQuickAdd: boolean;
}

export interface ProductPageSettings {
  addToCartText: string;
  showBuyNow: boolean;
  buyNowText: string;
  shippingText: string;
  returnsText: string;
  showRelated: boolean;
  relatedHeading: string;
}

export interface CartSettings {
  heading: string;
  emptyText: string;
  openOnAdd: boolean;
  checkoutText: string;
  freeShippingOver: number;
  shippingFee: number;
  checkoutNote: string;
  orderText: string;
}

export interface CollectionsPageSettings {
  heading: string;
  description: string;
}

export interface AboutSettings {
  heading: string;
  intro: string;
  image: string;
  storyHeading: string;
  storyText: string;
  storyImage: string;
  valuesHeading: string;
  values: TextBlock[];
  ctaHeading: string;
  buttonText: string;
  buttonUrl: string;
}

export interface ContactSettings {
  heading: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  hours: string;
  formHeading: string;
  buttonText: string;
  successText: string;
  faqHeading: string;
  faqs: TextBlock[];
}

export interface FooterSettings {
  style: "dark" | "light" | "brand";
  description: string;
  linksHeading: string;
  links: NavItem[];
  socials: SocialLink[];
  copyright: string;
}

export interface ThemeSettings {
  general: GeneralSettings;
  header: HeaderSettings;
  hero: HeroSettings;
  featured: FeaturedSettings;
  showcase: ShowcaseSettings;
  story: StorySettings;
  benefits: BenefitsSettings;
  newsletter: NewsletterSettings;
  sectionOrder: SectionKey[];
  products: Product[];
  collections: Collection[];
  shopPage: ShopPageSettings;
  collectionsPage: CollectionsPageSettings;
  productPage: ProductPageSettings;
  cart: CartSettings;
  about: AboutSettings;
  contact: ContactSettings;
  footer: FooterSettings;
}

/* ------------------------------------------------------------------ editor */

export type TabId =
  | "general"
  | "header"
  | "hero"
  | "featured"
  | "sections"
  | "footer"
  | "products"
  | "collections"
  | "shop"
  | "product"
  | "cart"
  | "about"
  | "contact";
export type PreviewMode = "desktop" | "mobile";
