# QubeGrid — Theme Customization Interface

A theme editor for an ecommerce storefront, built for the QubeGrid Frontend Developer technical assessment. Customize every page of the store on the left and use the working store on the right. The same store also opens full size at `/store`. There is no backend: all data is mock data held in local state and persisted to `localStorage`.

## Live demo

_(add the deployment link here)_

## Features

**Customization panel (13 tabs)**

- **General**: six ready-made looks, store name, currency, colors, heading and body fonts, corners, and the order and visibility of the home page sections.
- **Header, Hero Section, Featured Products, More Sections, Footer**: every text, link, picture and switch on the home page.
- **Products, Collections**: the catalog itself. Add, edit, delete and reorder products (price, discount, stock, pictures, options, details) and collections.
- **Shop Page, Product Page, Cart & Checkout, About Page, Contact Page**: the content and behavior of each page, including shipping fee and free-shipping threshold.

Opening a tab shows the page it edits in the preview.

**Working store**

- Pages: Home, Shop, Collections, product detail, About, Contact, Wishlist, Cart, Checkout, order confirmation and a not-found page.
- Search with live results; filters for collection, price, stock and sale; sorting; "show more". Filters live in the URL, so they survive a reload and can be shared.
- Product options, quantity limited by stock, sold-out state, Add to cart and Buy now.
- Cart drawer and cart page with shipping and totals; wishlist. Both are kept in `localStorage`.
- Contact, newsletter and checkout forms are validated. **They have no backend:** they show a confirmation, but nothing is sent, charged or stored on a server.

**Live preview**

- Updates on every keystroke; no refresh.
- **Desktop / Mobile** modes. The storefront is laid out at a real 1280px or 390px viewport and scaled to fit, with container queries driving the responsive layout, so the mobile preview is a genuine mobile layout, not a shrunken desktop. Switching modes animates smoothly.
- Disabled sections disappear from the preview.
- Colors, fonts and corners flow through **CSS variables**, with a computed readable text color (`--on-primary`, `--on-secondary`), so buttons stay legible on any color the user picks.
- Back, Forward and a page menu move around the store inside the preview. `/store` follows the editor live when both are open.

**Bonus challenges (all implemented)**

- Undo / redo with history (buttons, `Ctrl+Z`, `Ctrl+Shift+Z` / `Ctrl+Y`). Typing in a field collapses into a single undo step.
- Drag-and-drop reordering of storefront sections (plus keyboard-accessible move up/down buttons).
- Image upload preview from local files (resized client-side so it fits in `localStorage`, nothing is uploaded).
- Reusable, schema-driven form renderer (see below).
- Smooth transition when switching preview modes.
- Confirmation dialog before discarding changes.

## Tech stack

- Next.js (App Router), React, TypeScript (strict)
- Tailwind CSS v4 (design tokens in `@theme`)
- React hooks: `useReducer` + Context for state
- `@dnd-kit` for drag and drop, `lucide-react` for icons

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build (stop `npm run dev` first, both use the `.next` folder):

```bash
npm run build
npm run start
```

Type check: `npm run typecheck`.

## Component architecture

```
src/
  app/
    page.tsx                The editor
    store/[[...slug]]/      The store at full size
  components/
    editor/                 The editor shell
      Dashboard.tsx           Layout, keyboard shortcuts, reset dialog, mobile pane switch
      TopBar.tsx              Device toggle, undo/redo, save status, discard, view store
      SettingsPanel.tsx       Tab rail (ARIA tablist) + active tab's form
      PreviewStage.tsx        Device frame, scaling, page menu, Back/Forward
    form/                   Schema-driven form
      FormRenderer.tsx        Turns a tab schema into controls bound to the store
      Repeater.tsx            Add / edit / delete / reorder for products, collections and other lists
      ListEditor, SortableList, SectionOrderEditor, ProductPicker, PresetPicker, FontPicker, LinkSuggestions
    preview/                The storefront
      Storefront.tsx          CSS variables + page for the current path
      StoreHeader, StoreHero, StoreFeatured, HomeSections, StoreFooter
      Overlays.tsx            Cart drawer, search panel, mobile menu, toast
      ProductCard, CartParts, parts
      pages/                  One file per page
    store/LiveStore.tsx     Storefront connected to the browser URL
    ui/                     Reusable primitives (TextInput, ColorInput, Switch, ImageInput, ConfirmDialog…)
  context/
    ThemeContext.tsx        Reducer-based settings with undo/redo + persistence
    StoreContext.tsx        Cart, wishlist, overlays, navigation
    EditorNav.tsx           Page history inside the preview
  lib/
    schema.ts               Declarative definition of every tab and field
    defaults.ts, products.ts, presets.ts, fonts.ts  Default data
    shop.ts, store-router.ts  Search, sorting, totals, paths and links
    sanitize.ts             Checks saved settings before they are used
    color.ts, path.ts, image.ts  Small pure helpers
  types/theme.types.ts      TypeScript interfaces
```

Three concerns stay separate: the **panel** (inputs), the **store** (state) and the **preview** (rendering). The panel never talks to the preview; both only talk to the store. That is why the preview updates instantly and why either side can change without touching the other.

### Dynamic form renderer

Each tab is data in `lib/schema.ts`, for example `{ type: "text", path: "hero.heading", label: "Heading" }`. `FormRenderer` maps a field `type` (text, textarea, number, color, font, toggle, range, select, image, list, repeater, products, section-order and others) to a reusable control and binds it to the store by `path`. Adding a new option is one schema entry, not a new form component. Fields can also declare `visibleWhen` (for example, the announcement text only shows while the bar is enabled).

## State management

All state is one typed `ThemeSettings` object managed by `useReducer` inside `ThemeProvider` and read with `useTheme()`.

- The reducer holds `{ past, present, future }`. Every update pushes the previous `present` onto `past`, so undo/redo are plain state transitions, with no side effects inside updaters.
- Components write with `setValue("hero.heading", value)` or `update(prev => next)`. Updates are immutable, so unchanged sections keep their identity.
- Typing in the same field within ~1s is coalesced into one history entry, so undo reverts a whole word. Clicks are never merged: each one is its own undo step.
- Persistence: after hydration, settings are written to `localStorage` (debounced, key `qubegrid-theme-settings-v3`) and checked field by field against the defaults on load, so a corrupt payload cannot crash the app. Cart and wishlist use `qubegrid-shopper-v1`. A failed write (for example, storage full) is surfaced in the top bar.
- The preview reads the same object and maps colors and font to CSS variables on its root element, so a theme change repaints the storefront without touching the editor chrome.

## Author

Md Rashedul Haque Rasel — Frontend Developer
