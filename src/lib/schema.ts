import type { ComponentType } from "react";
import { Image as ImageIcon, Info, LayoutGrid, LayoutList, Mail, Package, PanelBottom, PanelTop, ScanSearch, ShoppingBag, ShoppingCart, SlidersHorizontal, Store } from "lucide-react";
import type { FontChoice, TabId, ThemeSettings } from "@/types/theme.types";
import { BLANK } from "./defaults";
import { FONT_OPTIONS } from "./fonts";

/**
 * The customization panel is described as data. <FormRenderer> turns these
 * definitions into real controls, so adding an option means adding an entry here,
 * not writing another form component.
 */
interface BaseField {
  /** Dot path into ThemeSettings, e.g. "hero.heading". Inside a repeater it is relative to the item. */
  path: string;
  label: string;
  hint?: string;
  /** Hide the field unless this returns true. */
  visibleWhen?: (settings: ThemeSettings) => boolean;
}

export interface Option {
  value: string;
  label: string;
}

export type FieldSchema =
  | (BaseField & { type: "text"; placeholder?: string })
  | (BaseField & { type: "link"; placeholder?: string })
  | (BaseField & { type: "textarea"; rows?: number })
  | (BaseField & { type: "number"; min?: number; max?: number; step?: number })
  | (BaseField & { type: "color" })
  | (BaseField & { type: "font"; options: FontChoice[] })
  | (BaseField & { type: "choice"; options: Option[] })
  | (BaseField & { type: "select"; options: Option[] })
  | (BaseField & { type: "collection" })
  | (BaseField & { type: "toggle" })
  | (BaseField & { type: "range"; min: number; max: number })
  | (BaseField & { type: "image"; maxDimension: number; keepAlpha?: boolean })
  | (BaseField & { type: "list"; kind: "nav" | "social"; max: number; addLabel: string })
  | (BaseField & {
      type: "repeater";
      max: number;
      addLabel: string;
      /** Which item field names the card, and which one holds its picture. */
      titleKey: string;
      imageKey?: string;
      itemFields: FieldSchema[];
      blank: (settings: ThemeSettings) => object;
      /** Store page to show while an item is open. */
      preview?: (id: string) => string;
    })
  | (BaseField & { type: "products" })
  | (BaseField & { type: "presets" })
  | (BaseField & { type: "section-order" });

export interface FieldGroup {
  title?: string;
  description?: string;
  fields: FieldSchema[];
}

export interface TabSchema {
  id: TabId;
  label: string;
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  /** Starts a new block in the tab rail. */
  startsBlock?: boolean;
  /** Store page (or "/#section") the preview opens with this tab. */
  preview?: (settings: ThemeSettings) => string;
  groups: FieldGroup[];
}

const choice = (...labels: string[]): Option[] => labels.map((label) => ({ value: label.toLowerCase(), label }));
const COLUMNS = { min: 2, max: 4 };

export const TABS: TabSchema[] = [
  {
    id: "general",
    label: "General",
    title: "General",
    description: "Brand, colors and type for the whole store.",
    icon: SlidersHorizontal,
    groups: [
      {
        title: "Ready-made looks",
        description: "Sets colors, fonts and corners at once. You can change anything afterwards.",
        fields: [{ type: "presets", path: "general", label: "Looks" }],
      },
      {
        title: "Store",
        fields: [
          { type: "text", path: "general.storeName", label: "Store name", placeholder: "My store" },
          { type: "text", path: "general.currency", label: "Currency symbol", placeholder: "$", hint: "For example $, €, ৳ or BDT." },
        ],
      },
      {
        title: "Colors",
        description: "Colors update the storefront instantly through CSS variables.",
        fields: [
          { type: "color", path: "general.primaryColor", label: "Primary color", hint: "Buttons, announcement bar, active links" },
          { type: "color", path: "general.secondaryColor", label: "Secondary color", hint: "Sale badges and rating stars" },
          { type: "color", path: "general.backgroundColor", label: "Background" },
          { type: "color", path: "general.textColor", label: "Text" },
        ],
      },
      {
        title: "Typography",
        fields: [
          { type: "font", path: "general.headingFont", label: "Heading font", options: FONT_OPTIONS },
          { type: "font", path: "general.font", label: "Text font", options: FONT_OPTIONS },
        ],
      },
      { title: "Shape", fields: [{ type: "choice", path: "general.corners", label: "Corners", options: choice("Sharp", "Soft", "Round") }] },
      {
        title: "Home page layout",
        description: "Drag to reorder the sections. Press Visible to hide one.",
        fields: [{ type: "section-order", path: "sectionOrder", label: "Section order" }],
      },
    ],
  },
  {
    id: "header",
    label: "Header",
    title: "Header",
    description: "Logo, search, announcement bar and the main menu.",
    icon: PanelTop,
    groups: [
      {
        title: "Logo and layout",
        fields: [
          { type: "image", path: "header.logoUrl", label: "Logo", hint: "Replaces the store name in the header.", maxDimension: 480, keepAlpha: true },
          { type: "choice", path: "header.layout", label: "Logo position", options: choice("Left", "Center") },
          { type: "choice", path: "header.searchStyle", label: "Search", options: [{ value: "bar", label: "Search bar" }, { value: "icon", label: "Icon only" }] },
          { type: "toggle", path: "header.showWishlist", label: "Show wishlist" },
          { type: "toggle", path: "header.sticky", label: "Keep header on screen", hint: "The header stays at the top while scrolling." },
        ],
      },
      {
        title: "Announcement bar",
        fields: [
          { type: "toggle", path: "header.showAnnouncement", label: "Show announcement bar" },
          { type: "text", path: "header.announcementText", label: "Announcement text", visibleWhen: (s) => s.header.showAnnouncement },
          { type: "link", path: "header.announcementUrl", label: "Announcement link", hint: "Leave empty for plain text.", visibleWhen: (s) => s.header.showAnnouncement },
        ],
      },
      {
        title: "Navigation",
        description: "Link to a store page like /shop, a section like #featured, or any web address.",
        fields: [{ type: "list", kind: "nav", path: "header.navItems", label: "Menu items", max: 8, addLabel: "Add menu item" }],
      },
    ],
  },
  {
    id: "hero",
    label: "Hero Section",
    title: "Hero Section",
    description: "The first thing visitors see on the home page.",
    icon: ImageIcon,
    preview: () => "/#hero",
    groups: [
      { fields: [{ type: "toggle", path: "hero.enabled", label: "Show hero section", hint: "Hidden sections disappear from the preview." }] },
      {
        title: "Content",
        fields: [
          { type: "text", path: "hero.heading", label: "Heading" },
          { type: "textarea", path: "hero.subheading", label: "Subheading", rows: 3 },
        ],
      },
      {
        title: "Picture and layout",
        fields: [
          { type: "image", path: "hero.backgroundImage", label: "Background image", maxDimension: 1800 },
          { type: "choice", path: "hero.layout", label: "Layout", options: [{ value: "overlay", label: "Text on image" }, { value: "split", label: "Side by side" }] },
          { type: "choice", path: "hero.align", label: "Text alignment", options: choice("Left", "Center") },
          { type: "choice", path: "hero.height", label: "Height", options: choice("Compact", "Regular", "Tall") },
          { type: "range", path: "hero.overlay", label: "Image darkness", min: 0, max: 90, hint: "Darker images make white text easier to read.", visibleWhen: (s) => s.hero.layout === "overlay" },
        ],
      },
      {
        title: "Main button",
        fields: [
          { type: "text", path: "hero.buttonText", label: "Button text" },
          { type: "link", path: "hero.buttonUrl", label: "Button URL" },
        ],
      },
      {
        title: "Second button",
        description: "Leave the text empty to hide it.",
        fields: [
          { type: "text", path: "hero.secondButtonText", label: "Second button text" },
          { type: "link", path: "hero.secondButtonUrl", label: "Second button URL" },
        ],
      },
    ],
  },
  {
    id: "featured",
    label: "Featured Products",
    title: "Featured Products",
    description: "Highlight products from your catalog on the home page.",
    icon: ShoppingBag,
    preview: () => "/#featured",
    groups: [
      { fields: [{ type: "toggle", path: "featured.enabled", label: "Show featured products", hint: "Hidden sections disappear from the preview." }] },
      {
        title: "Layout",
        fields: [
          { type: "text", path: "featured.heading", label: "Section heading" },
          { type: "range", path: "featured.count", label: "Products to display", min: 1, max: 12 },
          { type: "range", path: "featured.columns", label: "Products per row", ...COLUMNS, hint: "Phones always show two." },
          { type: "text", path: "featured.linkText", label: "Link text" },
          { type: "link", path: "featured.linkUrl", label: "Link URL" },
        ],
      },
      { title: "Products", fields: [{ type: "products", path: "featured.selectedIds", label: "Select products" }] },
    ],
  },
  {
    id: "sections",
    label: "More Sections",
    title: "More home sections",
    description: "Collections, story, benefits and newsletter on the home page.",
    icon: LayoutList,
    preview: () => "/#showcase",
    groups: [
      {
        title: "Collections",
        description: "Pictures and names come from the Collections tab.",
        fields: [
          { type: "toggle", path: "showcase.enabled", label: "Show collections" },
          { type: "text", path: "showcase.heading", label: "Heading", visibleWhen: (s) => s.showcase.enabled },
          { type: "text", path: "showcase.subheading", label: "Subheading", visibleWhen: (s) => s.showcase.enabled },
        ],
      },
      {
        title: "Story",
        fields: [
          { type: "toggle", path: "story.enabled", label: "Show story" },
          { type: "text", path: "story.heading", label: "Heading", visibleWhen: (s) => s.story.enabled },
          { type: "textarea", path: "story.text", label: "Text", rows: 4, visibleWhen: (s) => s.story.enabled },
          { type: "image", path: "story.image", label: "Picture", maxDimension: 1200, visibleWhen: (s) => s.story.enabled },
          { type: "choice", path: "story.imageSide", label: "Picture side", options: choice("Left", "Right"), visibleWhen: (s) => s.story.enabled },
          { type: "text", path: "story.buttonText", label: "Button text", visibleWhen: (s) => s.story.enabled },
          { type: "link", path: "story.buttonUrl", label: "Button URL", visibleWhen: (s) => s.story.enabled },
        ],
      },
      {
        title: "Benefits",
        fields: [
          { type: "toggle", path: "benefits.enabled", label: "Show benefits" },
          {
            type: "repeater",
            path: "benefits.items",
            label: "Benefits",
            max: 4,
            addLabel: "Add benefit",
            titleKey: "title",
            blank: () => BLANK.benefit,
            visibleWhen: (s) => s.benefits.enabled,
            itemFields: [
              {
                type: "select",
                path: "icon",
                label: "Icon",
                options: [
                  { value: "truck", label: "Delivery truck" },
                  { value: "returns", label: "Returns arrow" },
                  { value: "shield", label: "Shield" },
                  { value: "gift", label: "Gift" },
                  { value: "support", label: "Headset" },
                  { value: "leaf", label: "Leaf" },
                ],
              },
              { type: "text", path: "title", label: "Title" },
              { type: "text", path: "text", label: "Text" },
            ],
          },
        ],
      },
      {
        title: "Newsletter",
        fields: [
          { type: "toggle", path: "newsletter.enabled", label: "Show newsletter" },
          { type: "text", path: "newsletter.heading", label: "Heading", visibleWhen: (s) => s.newsletter.enabled },
          { type: "textarea", path: "newsletter.text", label: "Text", rows: 2, visibleWhen: (s) => s.newsletter.enabled },
          { type: "text", path: "newsletter.buttonText", label: "Button text", visibleWhen: (s) => s.newsletter.enabled },
          { type: "text", path: "newsletter.successText", label: "Message after signing up", visibleWhen: (s) => s.newsletter.enabled },
        ],
      },
    ],
  },
  {
    id: "footer",
    label: "Footer",
    title: "Footer",
    description: "Closing text, links, social profiles and legal line.",
    icon: PanelBottom,
    groups: [
      {
        title: "About",
        fields: [
          { type: "choice", path: "footer.style", label: "Background", options: choice("Dark", "Light", "Brand") },
          { type: "textarea", path: "footer.description", label: "Footer description", rows: 3 },
        ],
      },
      {
        title: "Links",
        description: "The first column repeats the main menu. This is the second one.",
        fields: [
          { type: "text", path: "footer.linksHeading", label: "Column heading" },
          { type: "list", kind: "nav", path: "footer.links", label: "Footer links", max: 8, addLabel: "Add link" },
        ],
      },
      {
        title: "Social media",
        fields: [{ type: "list", kind: "social", path: "footer.socials", label: "Social links", max: 6, addLabel: "Add social link" }],
      },
      { title: "Legal", fields: [{ type: "text", path: "footer.copyright", label: "Copyright text" }] },
    ],
  },
  {
    id: "products",
    label: "Products",
    title: "Products",
    description: "Your catalog. Open a product to edit it and see its page.",
    icon: Package,
    startsBlock: true,
    preview: () => "/shop",
    groups: [
      {
        fields: [
          {
            type: "repeater",
            path: "products",
            label: "Products",
            max: 60,
            addLabel: "Add product",
            titleKey: "name",
            imageKey: "image",
            blank: (s) => ({ ...BLANK.product, collectionId: s.collections[0]?.id ?? "" }),
            preview: (id) => `/product/${encodeURIComponent(id)}`,
            itemFields: [
              { type: "text", path: "name", label: "Name" },
              { type: "number", path: "price", label: "Price", step: 0.01 },
              { type: "number", path: "compareAt", label: "Price before discount", step: 0.01, hint: "Use 0 when the product is not on sale." },
              { type: "number", path: "stock", label: "In stock", hint: "0 shows the product as sold out." },
              { type: "collection", path: "collectionId", label: "Collection" },
              { type: "image", path: "image", label: "Main picture", maxDimension: 900 },
              { type: "image", path: "image2", label: "Second picture", maxDimension: 900 },
              { type: "textarea", path: "description", label: "Description", rows: 4 },
              { type: "textarea", path: "details", label: "Details", rows: 4, hint: "One fact per line." },
              { type: "text", path: "optionName", label: "Option name", placeholder: "Size" },
              { type: "text", path: "optionValues", label: "Option choices", placeholder: "S, M, L", hint: "Separate with commas. Leave empty for none." },
              { type: "number", path: "rating", label: "Rating out of 5", min: 0, max: 5, step: 0.1 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "collections",
    label: "Collections",
    title: "Collections",
    description: "Groups of products, and the Collections page.",
    icon: LayoutGrid,
    preview: () => "/collections",
    groups: [
      {
        title: "Page text",
        fields: [
          { type: "text", path: "collectionsPage.heading", label: "Heading" },
          { type: "textarea", path: "collectionsPage.description", label: "Description", rows: 2 },
        ],
      },
      {
        title: "Collections",
        fields: [
          {
            type: "repeater",
            path: "collections",
            label: "Collections",
            max: 12,
            addLabel: "Add collection",
            titleKey: "name",
            imageKey: "image",
            blank: () => BLANK.collection,
            itemFields: [
              { type: "text", path: "name", label: "Name" },
              { type: "textarea", path: "description", label: "Description", rows: 2 },
              { type: "image", path: "image", label: "Picture", maxDimension: 1000 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "shop",
    label: "Shop Page",
    title: "Shop page",
    description: "The product list, and how product cards look everywhere.",
    icon: Store,
    startsBlock: true,
    preview: () => "/shop",
    groups: [
      {
        title: "Page",
        fields: [
          { type: "text", path: "shopPage.heading", label: "Heading" },
          { type: "textarea", path: "shopPage.description", label: "Description", rows: 2 },
          { type: "toggle", path: "shopPage.showFilters", label: "Show filters", hint: "Collection, price and availability." },
          { type: "range", path: "shopPage.columns", label: "Products per row", ...COLUMNS, hint: "Phones always show two." },
          { type: "range", path: "shopPage.pageSize", label: "Products before “Show more”", min: 4, max: 24 },
        ],
      },
      {
        title: "Product cards",
        fields: [
          { type: "choice", path: "shopPage.imageShape", label: "Picture shape", options: choice("Portrait", "Square", "Landscape") },
          { type: "toggle", path: "shopPage.showQuickAdd", label: "Show add to cart on cards" },
          { type: "toggle", path: "shopPage.showCollection", label: "Show collection name" },
          { type: "toggle", path: "shopPage.showRating", label: "Show rating" },
        ],
      },
    ],
  },
  {
    id: "product",
    label: "Product Page",
    title: "Product page",
    description: "Text and buttons shared by every product page.",
    icon: ScanSearch,
    preview: (s) => (s.products[0] ? `/product/${encodeURIComponent(s.products[0].id)}` : "/shop"),
    groups: [
      {
        title: "Buttons",
        fields: [
          { type: "text", path: "productPage.addToCartText", label: "Add to cart text" },
          { type: "toggle", path: "productPage.showBuyNow", label: "Show buy now button", hint: "Goes straight to checkout." },
          { type: "text", path: "productPage.buyNowText", label: "Buy now text", visibleWhen: (s) => s.productPage.showBuyNow },
        ],
      },
      {
        title: "Delivery and returns",
        description: "Leave a field empty to hide it.",
        fields: [
          { type: "textarea", path: "productPage.shippingText", label: "Delivery", rows: 3 },
          { type: "textarea", path: "productPage.returnsText", label: "Returns", rows: 3 },
        ],
      },
      {
        title: "Related products",
        fields: [
          { type: "toggle", path: "productPage.showRelated", label: "Show related products" },
          { type: "text", path: "productPage.relatedHeading", label: "Heading", visibleWhen: (s) => s.productPage.showRelated },
        ],
      },
    ],
  },
  {
    id: "cart",
    label: "Cart & Checkout",
    title: "Cart and checkout",
    description: "Cart text, shipping costs and the order message.",
    icon: ShoppingCart,
    preview: () => "/cart",
    groups: [
      {
        title: "Cart",
        fields: [
          { type: "text", path: "cart.heading", label: "Heading" },
          { type: "text", path: "cart.emptyText", label: "Empty cart text" },
          { type: "text", path: "cart.checkoutText", label: "Checkout button text" },
          { type: "toggle", path: "cart.openOnAdd", label: "Open cart after adding", hint: "When off, a short message appears instead." },
        ],
      },
      {
        title: "Shipping",
        fields: [
          { type: "number", path: "cart.shippingFee", label: "Shipping fee", step: 0.01 },
          { type: "number", path: "cart.freeShippingOver", label: "Free shipping from", step: 0.01, hint: "Use 0 to turn free shipping off." },
        ],
      },
      {
        title: "Checkout",
        fields: [
          { type: "textarea", path: "cart.checkoutNote", label: "Payment note", rows: 2 },
          { type: "textarea", path: "cart.orderText", label: "Message after ordering", rows: 2 },
        ],
      },
    ],
  },
  {
    id: "about",
    label: "About Page",
    title: "About page",
    description: "Who you are and how you work.",
    icon: Info,
    preview: () => "/about",
    groups: [
      {
        title: "Opening",
        fields: [
          { type: "text", path: "about.heading", label: "Heading" },
          { type: "textarea", path: "about.intro", label: "Introduction", rows: 3 },
          { type: "image", path: "about.image", label: "Wide picture", maxDimension: 1800 },
        ],
      },
      {
        title: "Story",
        fields: [
          { type: "text", path: "about.storyHeading", label: "Heading" },
          { type: "textarea", path: "about.storyText", label: "Text", rows: 6, hint: "Leave an empty line to start a new paragraph." },
          { type: "image", path: "about.storyImage", label: "Picture", maxDimension: 1200 },
        ],
      },
      {
        title: "Promises",
        fields: [
          { type: "text", path: "about.valuesHeading", label: "Heading" },
          {
            type: "repeater",
            path: "about.values",
            label: "Promises",
            max: 6,
            addLabel: "Add promise",
            titleKey: "title",
            blank: () => BLANK.text,
            itemFields: [
              { type: "text", path: "title", label: "Title" },
              { type: "textarea", path: "text", label: "Text", rows: 2 },
            ],
          },
        ],
      },
      {
        title: "Closing band",
        fields: [
          { type: "text", path: "about.ctaHeading", label: "Heading" },
          { type: "text", path: "about.buttonText", label: "Button text" },
          { type: "link", path: "about.buttonUrl", label: "Button URL" },
        ],
      },
    ],
  },
  {
    id: "contact",
    label: "Contact Page",
    title: "Contact page",
    description: "Contact details, the message form and common questions.",
    icon: Mail,
    preview: () => "/contact",
    groups: [
      {
        title: "Page",
        fields: [
          { type: "text", path: "contact.heading", label: "Heading" },
          { type: "textarea", path: "contact.description", label: "Description", rows: 2 },
        ],
      },
      {
        title: "Details",
        description: "Leave a field empty to hide it.",
        fields: [
          { type: "text", path: "contact.email", label: "Email" },
          { type: "text", path: "contact.phone", label: "Phone" },
          { type: "text", path: "contact.address", label: "Address" },
          { type: "text", path: "contact.hours", label: "Opening hours" },
        ],
      },
      {
        title: "Form",
        fields: [
          { type: "text", path: "contact.formHeading", label: "Form heading" },
          { type: "text", path: "contact.buttonText", label: "Button text" },
          { type: "textarea", path: "contact.successText", label: "Message after sending", rows: 2 },
        ],
      },
      {
        title: "Questions",
        fields: [
          { type: "text", path: "contact.faqHeading", label: "Heading" },
          {
            type: "repeater",
            path: "contact.faqs",
            label: "Questions",
            max: 12,
            addLabel: "Add question",
            titleKey: "title",
            blank: () => BLANK.text,
            itemFields: [
              { type: "text", path: "title", label: "Question" },
              { type: "textarea", path: "text", label: "Answer", rows: 3 },
            ],
          },
        ],
      },
    ],
  },
];
