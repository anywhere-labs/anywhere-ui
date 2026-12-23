# Layer 2 · Layout Architecture, Sidebar System & 5-Category Page Flips

Layout establishes spatial stability so users build muscle memory. Never improvise page skeletons ad hoc — pick one of the three macro archetypes and respect spatial sovereignty across every breakpoint.

---

## 1. Three Macro Page Archetypes (Never Mix)

| Archetype | Structure | Scroll Owner | Typical Routes |
| --- | --- | --- | --- |
| **Workbench** | Persistent fixed-height shell (`data-workbench-shell=""`, `h-dvh overflow-hidden`), 1–3 resizable panes | Each pane owns its own vertical scroller (`overflow-y-auto overscroll-contain`) | Live workspaces, editors, threads, file/terminal tools |
| **Console** | Collapsible left `Sidebar` + `SidebarInset` with constrained reading column (`max-w-3xl`–`max-w-5xl`) | Natural document scroll | Account home, profile, appearance, admin tables & settings |
| **Focused Flow** | Sidebar-free centered single column (`SignInShell`, consent, invite, public docs); public pages share `--header-width: 1140px` + dynamic `--header-gutter` | Natural document scroll | Sign-in, multi-step verification, OAuth consent, landing pages |

- **Focused Flow footer rule**: Attach `footer` tightly beneath the primary action block (`mt-6`) with a bottom balance spacer (`h-16`) — never pin it to the bottom edge of a 1440p monitor separated by an ocean of empty black space.

---

## 2. Three-Column Workbench Spatial Sovereignty

When three columns coexist (Left `Sidebar` + Center Main Stage + Right `Dock`), the **center reading stage holds spatial sovereignty**:

- Reserve a guaranteed minimum reading width (e.g. **`520px`** beside a docked side panel).
- When remaining width drops below the floor, the right panel yields automatically from `push` → `overlay` (never squishing main prose into an unreadable narrow strip).

### 2.1 Complete Sidebar System (Head Fixed · Middle Scrolls · Footer Fixed · Zero-Width Fold)

- **Two bad extremes to avoid**:
  - *Permanent 48px icon rail*: wastes horizontal space on small laptops while forcing users to decipher cryptic icon-only glyphs.
  - *Infinite tree indentation with always-visible row buttons*: truncates real item titles to 4 characters and fills narrow columns with visual noise.
- **Desktop offcanvas lifecycle**:
  - Default `collapsible="offcanvas"` folds completely to **`0px`** (`300ms cubic-bezier(0.32, 0.72, 0, 1)`), freeing 100% of viewport width.
  - While collapsed on desktop, **`SidebarReopen`** floats at the top-left inside a single Solid Glass `GlassPillGroup` (expand trigger `⌘B`/`Ctrl+B` + optional quick-start action).
  - Right edge hosts **`ResizeHandle`** (`240px` to `min(420px, 32vw)`, double-click resets to `256px`). Set `data-resizing="true"` on the wrapper during drag so `group-data-[resizing=true]/sidebar-wrapper:transition-none` guarantees **0ms 1:1 pointer tracking**.
- **Mobile swipeable Drawer & tap protection**:
  - Below `md` (`768px`), `Sidebar` automatically renders inside a left/right swipeable Base UI **`Drawer`** (`18rem` wide, `rounded-r-2xl`, `safe-area-inset-top/bottom` padding).
  - **Mandatory iOS WebKit guard**: Wrap sidebar drawer internals in **`data-base-ui-swipe-ignore="y"`** so minor finger jitter during a tap on short lists never triggers `touchmove` `preventDefault()` (which cancels clicks on iOS WebKit), while intentional horizontal swipes still dismiss the drawer cleanly.
  - Automatically dismiss `openMobile` on any route change (`usePathname()`) AND whenever leaving mobile width (`!isMobile`).
- **Mobile top bar (`CollapsedNavBar`)**:
  - Console mode: clean hairline header with a standalone ghost expand trigger beside the hover-free `<BrandMark>`.
  - Workbench `overlay` mode: floats over scrolling content with 3-scale `ProgressiveBlur`, a Solid Glass `GlassPillGroup` expand button, hover-free `<BrandMark>`, and a right-side `actions` capsule slot.
- **Vertical gravity & scroll-driven edge fade**:
  - **Head fixed**: Hover-free `<BrandMark>` + highest-frequency quick action (never paints `hover:bg-sidebar-accent`).
  - **Middle scrolls (`.sidebar-scroll-fade`)**: Uses `@property --sidebar-fade-top/bottom` + `animation-timeline: scroll(self y)` to fade smoothly over the first/last `24px` — zero clipping when resting at top or bottom. Hide empty groups completely; cap long lists while always pinning the active item visible.
  - **Footer fixed**: `AccountSwitcher` (or workspace settings trigger) anchored at the bottom; never duplicate a language selector in the sidebar footer when an Appearance/Settings page owns language.
- **Row-level craft**:
  - Single-line rows: `rounded-full` (`corner-shape: round`). Multi-line rows (`size="lg"` or `data-multiline`): `rounded-[16px]` (`superellipse(1.35)`).
  - Group headers: quiet `text-xs font-medium text-sidebar-foreground/70` with right-aligned `200ms` rotating chevron.
  - Hover actions (`SidebarMenuAction showOnHover`): reveal on hover, focus-within, or `aria-expanded`; reserve `pr-8` dynamically via `group-has-data-[sidebar=menu-action]` so titles keep full width when no action exists.
  - Drag reorder: dimmed source row (`opacity-45`) + `<DropInsertionLine surface="sidebar" />`. Right-click delegates to `<WebContextMenuHost />`.

### 2.2 Right Adaptive `Dock` (Three States, Zero Remount)

| Viewport Room | Mode | Behavior |
| --- | --- | --- |
| Wide (main lane ≥ `520px`) | `push` (`overlay={false}`) | Animates outer width (`DOCK_EASE`) while inner pane keeps constant `w-(--dock-w)` so content never reflows mid-slide |
| Medium (main lane < `520px`) | `overlay` (`overlay={true}`) | Slides over content from right edge with shadow; **shares the exact same React element tree** so crossing the breakpoint never unmounts form inputs, terminals, or scroll position |
| Phone (`< 768px`) | Bottom `Drawer` (`mobileDrawer`) | Swipe-down sheet with `showSwipeHandle` and live swipe-linked backdrop fade |

- Left edge carries `<ResizeHandle edge="left" inside />` with double-click reset and `localStorage` persistence (`usePanelWidth`).

### 2.3 Multi-Section Settings (`SplitDialog`)

- **Wide screens**: Left `w-56 bg-card` navigation rail with optional scope group headings (`groupLabel` + `groupBadge`) and optional `navFooter` cross-scope signpost + right independently scrolling stage (`max-w-2xl`) and optional sticky bottom save bar.
- **Phones (`< 768px`)**: Automatically degrades to full-screen two-step navigation (**grouped section list → detail view with back button**), resetting `scrollTop = 0` on every section transition.

---

## 3. Five-Category Page Flip & Multi-Depth Navigation Spectrum

> **Correction over v1**: Never wrap every route in `<ViewTransition>`. Choose the exact flip mechanism based on **interaction frequency** and **navigation scope**.

| # | Category | Component / Mechanism | Where Used | Motion & Key Engineering Rules |
| --- | --- | --- | --- | --- |
| **1** | **Sidebar 2-Pane Horizontal Flip** | `SidebarFlipTrack` + `SidebarFlipBackHeader` | Drilling from main sidebar into a sub-domain (workspace, device, admin, assistant) | Head & footer stay fixed; middle `w-[200%] transform-gpu` track slides at **`240ms cubic-bezier(0.32, 0.72, 0, 1)`**. Must preserve: ① `retained` exit content (no blank flash), ② `inert` + `aria-hidden` off-screen isolation, ③ independent `.sidebar-scroll-fade` scroll memory, ④ unified `← Back` header, ⑤ `instant` deep-link landing. |
| **2** | **Main Content Route Switch** | Workbench: **0ms instant** (`PageTransition disabled`)<br>Console: `<ViewTransition>` | Primary route changes | High-frequency Workbenches omit page-level `<ViewTransition>` entirely. Low-frequency Consoles use `console-enter` (420ms), `page-rise` (360ms), `nav-forward/back` (320ms ±48px), and mandatory **`NAV_STILL`** on links inside mobile drawers. |
| **3** | **Local Two-Level Drill-Down** | `SplitDialog` (phone) & Picker drill CSS (`.picker-view-forward/back`, `[data-morph-anchor="top"]`) | Multi-section settings on phones; nested model/config pickers | `SplitDialog` flips list ↔ detail with `scrollTop = 0`. Pickers use `220ms cubic-bezier(0.22, 1, 0.36, 1)` with `±10px` crossfade and bottom-anchor locking (`[data-morph-anchor="top"]`) so height changes never jump the top/bottom edge. |
| **4** | **One-Time Narrative Onboarding** | `SlideFrame` + `RevealText` + `onboarding.css` | First-run welcome & guided setup **only** | Directional full-screen step slide (`560ms`, welcome `900ms`, `--entry-x: ±22px`) + punctuation-grouped `RevealText` (`blur(3px) translateY(3px) → 0`). **Never** use in everyday forms or settings. |
| **5** | **In-Content Card Flip & Pagination** | `Carousel` + `Pagination` | Multi-card comparisons, walkthroughs, data tables | `Carousel`: `1 / N` `tabular-nums`, one-click **Expand all / Carousel** toggle, borderless circular arrows, clickable dot track (`w-4` active pill), `ArrowLeft/Right` keys, and `42px` horizontal-priority touch swipe. `Pagination`: quiet ghost arrow buttons + `tabular-nums` page status. |

- **Cross-platform boundary**: Native mobile apps own 1:1 edge-swipe push transitions via OS `NavigationStack`. On the Web, never layer fake rubber-band full-screen drag transitions on top of browser back/forward edge gestures.

---

## 4. Five-Layer Z-Axis Order

| Layer | Role | Examples & Constraints |
| --- | --- | --- |
| **Layer 0** | Full-bleed scrolling content | Reading thread, document body, data tables |
| **Layer 1** | Soft edge transition layer | Top `ProgressiveBlur` (3-layer blur + scrim); bottom `ProgressiveBlur` (**zero blur**, sRGB scrim only) |
| **Layer 2** | Floating Solid Glass chrome | `GlassPillGroup`, `SidebarReopen`, `FLOATING_SURFACE` composer, `CollapsedNavBar overlay` |
| **Layer 3** | Top-centered `StatusCapsule` | Floats with **0 CLS** beneath top bar; collapses N concurrent notices into 1 pill + `+N`. Never stack multiple full-width banners that push body content down. |
| **Layer 4** | Portals & depth-aware modals | `DropdownMenu`, `Popover`, `WebContextMenuHost`, `Drawer`, `Dialog` (`DialogDepthContext` softens nested overlays), `SplitDialog` |

---

## 5. Deep-Water Layout Laws

1. **2× Proximity Ratio (4px Grid)**: Section spacing must be at least **2×** inner item spacing (e.g. `gap-2` inside a field, `gap-6` between fields, `space-y-12` between major sections). Left edges of page headers and body content align strictly on the same vertical axis.
2. **Optical Centering (38%–45% Golden Zone)**: Centered focused flows and empty start states sit slightly above mathematical vertical center (`h-16` bottom balance spacer). Chat/composer start screens center on wide viewports, anchor to bottom on phones, and lock to bottom once active.
3. **Dual Top-Bar Paradigm**: Consoles use flat `PageHeader` in document flow; Workbench reading streams use a borderless floating overlay header (never a solid opaque 56px slab cutting the viewport in half) with at most 2–3 high-frequency actions grouped inside `GlassPillGroup`.
4. **Container Queries (`@container`) Over Viewport Breakpoints**: In resizable multi-pane workbenches, inner cards and capsules (`@container/capsule`, `@container/card-header`) must respond to their **container width**, not `window.innerWidth`. Side-by-side comparison cards use equal width/height and CSS Subgrid where aligned rows matter.
5. **Zero-CLS & Scroll Anchoring**: Lock media with explicit `aspect-ratio`; preserve scroll anchor when prepending older history; auto-follow streaming output **only** when pinned to the bottom — never yank a user who scrolled up to read earlier content.
6. **Action Gravity**: Centered single-column flows use full-width centered buttons; desktop dialogs right-align actions (**Cancel left, Primary right**); instant-apply preference toggles need no Save button.
7. **OS Window & Mobile Safe Areas**: Respect macOS traffic lights (`desktop-mac-*`), Windows `titleBarOverlay` `56px` clearance + top-bar Tooltip suppression (`hideOnWindowsDesktop`), mobile `100dvh` + `env(safe-area-inset-*)`, and single-scroll-root hygiene.
