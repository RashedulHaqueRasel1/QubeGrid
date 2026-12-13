# QubeGrid — Theme Customization Interface

A theme customization dashboard for an ecommerce storefront, built for the QubeGrid Frontend Developer technical assessment. Customize every section of the store on the left and watch the live preview update instantly on the right — no backend, all mock data and local state.

## Live demo

_(deployment link)_

## Features

- **Customization panel with 5 tabs** — General, Header, Hero Section, Featured Products, Footer.
- **General** — store name, primary & secondary colors (color picker + hex), font selection (5 Google Fonts).
- **Header** — logo by URL or local file upload, editable navigation menu items, show/hide announcement bar with custom text.
- **Hero** — heading, subheading, background image (URL or upload), button text/URL, enable/disable section.
- **Featured Products** — section heading, number of products to display (slider), select products from a predefined catalog, enable/disable section.
- **Footer** — description, social media links (Facebook, Instagram, X, YouTube), copyright text.
- **Live preview** — instant updates on every keystroke, **Desktop / Mobile preview modes** with a smooth width transition, disabled sections disappear, theme colors applied dynamically through **CSS variables**.
- **Undo / Redo** with full history (buttons + `Ctrl+Z` / `Ctrl+Shift+Z`).
- **Section reorder** — swap hero and featured sections.
- **Image upload preview** — local files are read with `FileReader` and previewed instantly (no server upload).
- **Discard-changes confirmation** dialog before resetting the theme.
- **Persistence** — settings are saved to `localStorage` and restored on reload.

## Tech stack

- Next.js (App Router) + React
- TypeScript (strict mode, typed theme settings & products)
- Tailwind CSS
- React Hooks + Context for state management
- CSS custom properties for dynamic theming

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm run start
```

## Component architecture

```
src/
  app/                 # App Router entry (layout, page, global styles)
  components/
    features/
      Dashboard.tsx          # Shell: toolbar, tab navigation, preview frame, reset dialog
      CustomizationTabs.tsx  # One component per customization tab
      StorefrontPreview.tsx  # Announcement bar, header, hero, products, footer
    ui/controls.tsx    # Reusable form controls (Field, TextInput, ColorInput, Toggle, ImageField…)
  context/
    ThemeContext.tsx   # ThemeProvider + useTheme hook (state, history, persistence)
  lib/
    defaults.ts        # Default theme settings
    products.ts        # Mock product catalog
  types/theme.types.ts # TypeScript interfaces (ThemeSettings, Product, TabId, PreviewMode)
```

The dashboard is split into three concerns: the **panel** (inputs), the **preview** (pure rendering of the current settings), and the **store** (state). Panel tabs and preview sections are separate components that only communicate through the shared theme state, so each section can be changed or extended independently. Form controls are reusable primitives shared by every tab.

## State management

State lives in a single typed `ThemeSettings` object provided through React Context (`ThemeProvider`) and consumed with the `useTheme()` hook. Updates are immutable — each tab calls `update(prev => ({ ...prev, hero: { ...prev.hero, heading } }))`, which keeps the data flow predictable and makes history trivial: every update pushes the previous settings object onto a `past` stack, enabling undo/redo. Settings are persisted to `localStorage` on every change and rehydrated on load. The preview reads the same settings object and maps colors/font to CSS variables (`--primary`, `--secondary`) on its root element, so theme changes repaint the whole storefront without re-rendering unrelated dashboard chrome.

## Author

Md Rashedul Haque Rasel — Frontend Developer
