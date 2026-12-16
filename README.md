# QubeGrid — Theme Customization Interface

A theme editor for an ecommerce storefront, built for the QubeGrid Frontend Developer technical assessment. Customize every section of the store on the left and watch the live preview update instantly on the right. There is no backend: all data is mock data held in local state and persisted to `localStorage`.

## Live demo

_(add the deployment link here)_

## Features

**Customization panel (5 tabs)**

- **General** — store name, primary & secondary colors (picker + validated hex input), font selection (live font previews), and the order of page sections.
- **Header** — logo (URL or local file), navigation menu (add / remove / drag to reorder), show/hide announcement bar with custom text.
- **Hero Section** — heading, subheading, background image (URL or local file), button text & URL, enable/disable.
- **Featured Products** — section heading, number of products (slider), pick products from a predefined catalog, enable/disable.
- **Footer** — description, social links (add / remove / change platform / drag to reorder), copyright text.

**Live preview**

- Updates on every keystroke; no refresh.
- **Desktop / Mobile** modes. The storefront is laid out at a real 1280px or 390px viewport and scaled to fit, with container queries driving the responsive layout, so the mobile preview is a genuine mobile layout, not a shrunken desktop. Switching modes animates smoothly.
- Disabled sections disappear from the preview.
- Primary and secondary colors flow through **CSS variables** (`--primary`, `--secondary`) and a computed readable text color (`--on-primary`, `--on-secondary`), so buttons stay legible on any color the user picks.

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

Production build:

```bash
npm run build
npm run start
```

## Component architecture

```
src/
  app/                      App Router entry (layout, page, global styles/tokens)
  components/
    editor/                 The editor shell
      Dashboard.tsx           Layout, keyboard shortcuts, reset dialog, mobile pane switch
      TopBar.tsx              Device toggle, undo/redo, save status, discard
      SettingsPanel.tsx       Tab rail (ARIA tablist) + active tab's form
      PreviewStage.tsx        Device frame: virtual viewport, scaling, mode transition
    form/                   Schema-driven form
      FormRenderer.tsx        Turns a tab schema into controls bound to the store
      ListEditor.tsx          Add / remove / reorder (nav items and social links)
      SortableList.tsx        Generic dnd-kit vertical sortable list
      SectionOrderEditor, ProductPicker, FontPicker
    preview/                The storefront (pure rendering of settings)
      StorefrontPreview.tsx   CSS variables + section ordering
      StoreHeader, StoreHero, StoreFeatured, StoreFooter
    ui/                     Reusable primitives (TextInput, ColorInput, Switch, ImageInput, ConfirmDialog…)
  context/ThemeContext.tsx  Reducer-based store with undo/redo + persistence
  lib/
    schema.ts               Declarative definition of every tab and field
    defaults.ts, products.ts  Mock data
    color.ts, path.ts, image.ts  Small pure helpers
  types/theme.types.ts      TypeScript interfaces
```

Three concerns stay separate: the **panel** (inputs), the **store** (state) and the **preview** (rendering). The panel never talks to the preview; both only talk to the store. That is why the preview updates instantly and why either side can change without touching the other.

### Dynamic form renderer

Each tab is data in `lib/schema.ts`, for example `{ type: "text", path: "hero.heading", label: "Heading" }`. `FormRenderer` maps a field `type` (text, textarea, color, font, toggle, range, image, list, products, section-order) to a reusable control and binds it to the store by `path`. Adding a new option is one schema entry, not a new form component. Fields can also declare `visibleWhen` (for example, the announcement text only shows while the bar is enabled).

## State management

All state is one typed `ThemeSettings` object managed by `useReducer` inside `ThemeProvider` and read with `useTheme()`.

- The reducer holds `{ past, present, future }`. Every update pushes the previous `present` onto `past`, so undo/redo are plain state transitions, with no side effects inside updaters.
- Components write with `setValue("hero.heading", value)` or `update(prev => next)`. Updates are immutable, so unchanged sections keep their identity.
- Edits to the same field within ~1s are coalesced into one history entry, so undo reverts a whole word instead of one character.
- Persistence: after hydration, settings are written to `localStorage` (debounced) and merged over the defaults on load, so an old or corrupt payload cannot crash the app. A failed write (for example, storage full) is surfaced in the top bar.
- The preview reads the same object and maps colors and font to CSS variables on its root element, so a theme change repaints the storefront without touching the editor chrome.

## Author

Md Rashedul Haque Rasel — Frontend Developer
