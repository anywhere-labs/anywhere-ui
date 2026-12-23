# Layer 2 · Layout Architecture, Sidebar System & 5-Category Page Flips

**Purpose**: Establish stable spatial architecture so users build muscle memory across viewports — never improvise page skeletons, crush main reading areas, or slap `<ViewTransition>` indiscriminately onto every route.

---

## 1. Three Macro Page Archetypes (Never Mix)

| Archetype | Structure | Scroll Owner | Typical Routes |
| --- | --- | --- | --- |
| **Workbench** | Fixed viewport shell (`data-workbench-shell=""`, `h-dvh overflow-hidden`), 1–3 resizable panes | Independent pane scrollers (`overflow-y-auto overscroll-contain`) | Live workspaces, editors, threads, file/terminal tools |
| **Console** | Collapsible left `Sidebar` + `SidebarInset` with constrained reading column (`max-w-3xl`–`max-w-5xl`) | Natural document scroll | Account home, profile, appearance, gallery, admin tables & settings |
| **Focused Flow** | Sidebar-free centered single column (`SignInShell`, consent, invites); public pages share `--header-width: 1140px` + `--header-gutter` | Natural document scroll | Sign-in, verification, OAuth consent, public landing/docs |

- **Focused Flow footer placement**: Attach `footer` directly beneath the primary action (`mt-6`) with a bottom balance spacer (`h-16`) so the focal block rests in the upper-middle 38%–45% optical zone — never pin footers to the bottom edge of tall monitors.

---

## 2. Three-Column Workbench Spatial Sovereignty

When Left `Sidebar` + Center Reading Stage + Right `Dock` coexist, the **center reading stage owns minimum width sovereignty** (target floor: **`520px`** beside a docked side panel). Never squish primary content into a narrow strip to keep a side panel pushed open.

### 2.1 Complete Sidebar System (Head Fixed · Middle Scrolls · Footer Fixed · Zero-Width Fold)

- **Avoid both extremes**: Permanent 48px icon rails waste horizontal width and force icon guessing; deeply indented trees with always-visible action buttons chop titles down to a few letters.
- **Desktop offcanvas fold & resize**:
  - `Sidebar` defaults to `collapsible="offcanvas"`, folding cleanly to **`0px`** (`300ms DOCK_EASE`) to reclaim 100% width.
  - While collapsed on desktop, float **`SidebarReopen`** at top-left in a single Solid Glass `GlassPillGroup` (expand trigger `⌘B`/`Ctrl+B` + optional quick-start action).
  - Mount **`ResizeHandle`** on the right edge (`240px`–`min(420px, 32vw)`, double-click resets `256px`). Pass **`data-resizing={resizing ? "true" : undefined}`** on `<SidebarProvider>` while dragging so `group-data-[resizing=true]/sidebar-wrapper:transition-none` locks 0ms 1:1 tracking.
- **Mobile swipeable Drawer & tap protection**:
  - Below `768px`, `Sidebar` switches to a swipeable Base UI **`Drawer`** (`18rem`, `rounded-r-2xl`, safe-area padding) and auto-closes on pathname change or desktop resize.
  - `Sidebar` automatically wraps drawer internals in **`data-base-ui-swipe-ignore="y"`** (if you build custom horizontal-swipe mobile drawers, preserve this wrapper so iOS WebKit tap jitter never cancels clicks).
- **Mobile top bar (`CollapsedNavBar`)**:
  - Console mode: hairline header with standalone ghost trigger beside hover-free `<BrandMark>`.
  - Workbench `overlay` mode: floats over scrolling content with 3-scale `ProgressiveBlur`, Solid Glass `GlassPillGroup` expand trigger, hover-free `<BrandMark>`, and a right `actions` capsule slot.
- **Vertical gravity & scroll-driven edge fade**:
  - **Head fixed**: Hover-free `<BrandMark>` + top quick action (`hover:bg-sidebar-accent` forbidden).
  - **Middle scrolls (`.sidebar-scroll-fade`)**: Uses `@property --sidebar-fade-top/bottom` + `animation-timeline: scroll(self y)` to fade over the top/bottom `24px` with zero mask at rest. Hide empty groups; cap long lists while keeping the active item visible.
  - **Footer fixed**: `AccountSwitcher` (or workspace settings trigger); avoid duplicating a language switcher here when Appearance/Settings owns language.
- **Row-level craft**:
  - Single-line `SidebarMenuButton`: `rounded-full` (`round`). Multi-line rows (`size="lg"` or `data-multiline=""`): `rounded-[16px]` (`superellipse(1.35)`).
  - `SidebarMenuAction showOnHover` reveals on hover, focus-within, or `aria-expanded`, dynamically reserving `pr-8` via `group-has-data-[sidebar=menu-action]/menu-item`.
  - Drag reorder uses `opacity-45` on the dragged row + `<DropInsertionLine surface="sidebar" />`. Right-click opens `<WebContextMenuHost />`.

### 2.2 Right Adaptive `Dock` (Three States, Zero Remount)

> **Important integration contract**: `Dock` does **not** measure the parent viewport on its own. Measure the main container (e.g. via `ResizeObserver`) and pass `overlay={containerWidth < 520 + dockWidth}` and `cap={Math.max(spec.min, containerWidth - 520)}`.

| Viewport Room | Props Passed to `Dock` | Result |
| --- | --- | --- |
| Wide (main lane ≥ `520px`) | `overlay={false}` | Outer clip wrapper animates width (`DOCK_EASE`) while inner pane stays fixed at `w-(--dock-w)` so content never reflows mid-slide |
| Medium (main lane < `520px`) | `overlay={true}` | Slides over content from right edge using the **exact same React subtree** — crossing the threshold never unmounts inputs, terminals, or scroll state |
| Phone (`< 768px`) | `mobileDrawer` | Degrades to a swipe-down bottom `Drawer` with `showSwipeHandle` and swipe-linked backdrop fade |

### 2.3 Multi-Section Settings (`SplitDialog`)

- **Desktop**: Left `w-56 bg-card` scope-grouped rail (`groupLabel` + `groupBadge`) + optional `navFooter` cross-scope signpost + right scrolling stage (`max-w-2xl`) and optional sticky save bar.
- **Phones (`< 768px`)**: Automatically switches to full-screen **grouped list → detail view with back button** (initialize `section={null}` on mobile so users land on the overview list first; resets `scrollTop = 0` on every switch).

---

## 3. Five-Category Page Flip & Multi-Depth Navigation Spectrum

Never wrap every route in `<ViewTransition>`. Pick the exact navigation pattern by **frequency** and **depth** (see [`05-motion.md`](./05-motion.md#3-five-category-page-flip-motion-calibration) for exact timings and reduced-motion rules):

| # | Category | Canonical Component(s) | Use When | Structural Rules |
| --- | --- | --- | --- | --- |
| **1** | **Sidebar 2-Pane Horizontal Flip** | `SidebarFlipTrack`, `SidebarFlipBackHeader` | Drilling from main sidebar into a sub-domain (workspace, device, admin) | Head & footer stay fixed; middle `w-[200%]` track slides horizontally. Built-in `retained` exit persistence (no blank flash), `inert` + `aria-hidden` on inactive pane, independent `.sidebar-scroll-fade` scroll memory, `← Back` header, and `instant` deep-link snap. |
| **2** | **Main Route Switch** | `PageTransition` (`disabled` on Workbench) | Switching top-level routes | **Workbench**: **0ms instant cut** (disable `<ViewTransition>`). **Console**: directional `<ViewTransition>` (`console-enter`, `page-rise`, `nav-forward/back`), with mandatory **`NAV_STILL`** on links inside mobile drawers. |
| **3** | **Local Two-Level Drill-Down** | `SplitDialog` (phone) & `.picker-view-forward/back` | Phone multi-section settings; nested popovers/pickers | `SplitDialog` flips list ↔ detail and resets `scrollTop = 0`. Pickers crossfade inside the popover with `[data-morph-anchor="top"]` locking the anchor edge against height jumps. |
| **4** | **One-Time Narrative Onboarding** | `SlideFrame`, `RevealText`, `onboarding.css` | First-run welcome / setup ceremonies **only** | Directional full-screen step slide + punctuation-grouped `RevealText`. **Never** reuse in everyday forms or settings. |
| **5** | **In-Content Card Flip & Pagination** | `Carousel`, `Pagination` | Multi-card comparisons, walkthroughs, data tables | `Carousel`: `1 / N` `tabular-nums`, **Expand all / Carousel** toggle, borderless circular arrows, clickable progress dots, `ArrowLeft/Right`, and `42px` horizontal-priority swipe. `Pagination`: ghost arrows + `tabular-nums`. |

- **Cross-platform boundary**: Native mobile shells own 1:1 edge-swipe push transitions via OS `NavigationStack`. On the Web, never layer fake rubber-band full-screen drag transitions over native browser back/forward edge gestures.

---

## 4. Five-Layer Z-Axis Order

| Layer | Role | Components & Constraints |
| --- | --- | --- |
| **Layer 0** | Full-bleed scrolling content | Reading threads, documents, data tables |
| **Layer 1** | Soft edge transition | Top `ProgressiveBlur` (3-layer blur + scrim); bottom `ProgressiveBlur` (**zero blur**, sRGB scrim only) |
| **Layer 2** | Floating Solid Glass chrome | `GlassPillGroup`, `SidebarReopen`, `FLOATING_SURFACE` composer, `CollapsedNavBar overlay` |
| **Layer 3** | Top-centered `StatusCapsule` | Floats with **0 CLS** beneath top bar; collapses concurrent notices into 1 pill + `+N`. Never stack full-width top banners that shift page layout. |
| **Layer 4** | Portals & depth-aware modals | `DropdownMenu`, `Popover`, `WebContextMenuHost`, `Drawer`, `Dialog` (`DialogDepthContext` softens nested overlays), `SplitDialog` |

---

## 5. Deep-Water Layout Laws

1. **2× Proximity Ratio (4px Grid)**: Section gaps must be ≥ `2×` inner item gaps (e.g. `gap-2` inside a field, `gap-6` between fields, `space-y-12` between sections). Align page-header and body left edges on the same vertical axis.
2. **Dual Top-Bar Paradigm**: Consoles use flat in-flow `PageHeader`; Workbench reading streams use a borderless floating overlay header (never an opaque 56px bar cutting the viewport) with ≤ 3 actions in `GlassPillGroup`.
3. **Container Queries (`@container`) Over Viewport Breakpoints**: Inside resizable panes, adapt cards and capsules (`@container/capsule`, `@container/card-header`) to **container width**, not `window.innerWidth`. Match height/width on comparison cards using grid/subgrid.
4. **Zero-CLS & Scroll Anchoring**: Lock media `aspect-ratio`; preserve scroll anchor when prepending history; auto-follow streaming output **only** when pinned to the bottom — never yank users who scrolled up.
5. **Action Gravity**: Centered single-column flows use full-width centered buttons; desktop dialogs right-align actions (**Cancel left, Primary right**); instant-apply switches omit Save buttons.
6. **OS Window & Mobile Safe Areas**: Honor macOS traffic lights (`.desktop-mac-*`), Windows `56px` `titleBarOverlay` + `Tooltip hideOnWindowsDesktop`, mobile `100dvh` + `env(safe-area-inset-*)`, and single-scroll-root hygiene.
