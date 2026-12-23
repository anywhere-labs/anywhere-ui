# Anywhere UI v2 Design System Specification

[简体中文](./design-system.md) · **English**

**Anywhere UI v2** is Anywhere Labs' unified visual and interaction design system for web workbenches, consoles, account centers, and admin dashboards. Distilled from production iteration into a **Six-Layer Design System** — spanning Principles, Layout & Complete Sidebar Architecture, Content & Typography, Components & Floating/Solid Glass, 5-Category Page Flips & Motion, and Pixel-Level Craft & Automated Guardrails — this repository is the single source of truth distributed via a public shadcn GitHub Source Registry and zero-dependency scaffold CLI.

> AI coding agents should read the concise router [`skills/anywhere-ui/SKILL.md`](../skills/anywhere-ui/SKILL.md) first and load specific modules under [`skills/anywhere-ui/references/01..06-*.md`](../skills/anywhere-ui/references/) on demand.

---

## Layer 1 · Design Principles

Every principle holds the knife-edge between two equally damaging extremes:

### 1.1 Hierarchy Rises from Spacing → Tone → Type; Borders Are the Last Resort

- **Avoid both extremes**: box-inside-box border clutter on one side, and flat unlayered gray fog on the other.
- **Four-step descending ladder**:
  1. **Spacing (Proximity)**: Keep intra-group spacing tight (`4–8px`) and section gaps ≥ `2×` inner gaps.
  2. **Pure monochrome tonal ladder**:
     - **Dark (default `.dark`)**: `#000000` canvas → `#141414` borderless card → `#191919` raised/popover → `#252525` hover/accent → `#262626` secondary.
     - **Light (first-class sibling `:root`)**: `#ffffff` canvas → `#f3f3f3` card → `#ececec` raised/muted → `#e4e4e4` hover/secondary (`oklch(0.92 0 0)` sidebar active pill).
  3. **Weight & luminance**: Express hierarchy via `600 / 500 / 400` weights and `foreground / foreground-secondary / muted-foreground` — never by shrinking body copy down a size step.
  4. **Three strict border allowances**: ① non-emphasized interactive controls (`outline` pills, inputs); ② structural seams between same-tone regions & `10%` hairline row dividers; ③ optical specular edges of Floating & Solid Glass.
- **Borderless baselines**: Cards (`rounded-card bg-card`), theme tiles, and avatars (`UserAvatar`) are borderless. **Standalone icons never sit inside gray circle/square boxes** — render crisp bare icons (`size-6`–`size-8 stroke-[1.5]`). Icon-only buttons use borderless `Button variant="ghost"`.

### 1.2 Neutral Surfaces Carry the Weight; Color Follows a Quota

- **95% pure monochrome**: Pure black `#000000` (zero blue/purple cast) by default; independently calibrated `#ffffff` light mode maintaining ≥ 4.5:1 muted ink contrast across all surfaces. Zero hard-coded hex colors or raw Tailwind palette classes (`bg-blue-500`) in `.tsx`.
- **Single primary emphasis**: High-contrast inverted pill (`bg-foreground text-background`, `variant="default"`). Allow **at most 1 filled primary CTA** per screen or dialog.
- **Three minimal-area chromatic passes**: ① real semantic status (`--success`, `--warning`, `--destructive`); ② 8-series categorical charts (`--series-1..8` + `--series-other`, never cycled) and 16-color entity indicator dots (`--series-1..16`); ③ subtle public Hero metallic gradients (`--silver`, `--gold`, `--gradient-connect`).
- **No promo after Step 1**: Marketing copy and hero accents belong exclusively on entry surfaces and Step 1; they exit immediately once the user enters operational steps.

### 1.3 Brand Wordmark Philosophy (Soul Anchor Inside Monochrome Chrome)

In a restrained monochrome interface, the **Wordmark** is the signature vessel carrying a product's unique character.

- **Design a bespoke Wordmark for every product**: Never ship the starter fallback text as final branding. Replace `components/brand-wordmark.tsx` (`BrandMark`) with your product's own bespoke Wordmark — custom SVG logotype, symbol + wordmark lockup, or distinctive letterforms and proportions.
- **Six shell boundaries governed by Anywhere UI**:
  1. Single-ink `currentColor` legibility on both pure `#000000` and pure `#ffffff`.
  2. Crisp optical balance from small top bars (`size="sm"`) to large welcome headers (`size="lg"`).
  3. Zero hover or selected pill background in sidebars/top bars (`hover:bg-sidebar-accent` forbidden; focus-visible preserved).
  4. Standalone placement beside — never inside — the mobile drawer trigger in `CollapsedNavBar`.
  5. Never wrapped in `truncate` or `overflow-hidden` containers (`shrink-0 whitespace-nowrap`).
  6. Paired with adaptive `public/favicon.svg` (`prefers-color-scheme`) and dark/light PNGs.

### 1.4 Choose Density Mode First (Workbench vs Console), Honesty & Cross-Platform Soul

- **Workbench (High-Frequency)**: Fixed-height shell (`h-dvh overflow-hidden`), independent pane scrollers, draggable widths, keyboard-first, **0ms instant route switches**.
- **Console / Decision (Low-Frequency)**: Natural document scroll or centered single column, generous whitespace, one decision per step, gated disclosure, restrained `<ViewTransition>`.
- **Intuition, user-seat self-audit & honesty**: Building a feature or drafting a sentence is never finished on the first pass — always step into the user's seat and interrogate both: **Every feature** (is it genuinely intuitive, simple enough, and free of hidden friction or obstacles?) and **every sentence** (does it affect the user's current task context, is it truly necessary, and could it cause confusion or doubt?). Pair this with direct cross-scope signposts over prose tutorials, strict separation of Loading / Failed / Genuinely Empty states, calm convenience-vs-cost trade-offs, precise verb buttons, and 3-part destructive confirmations (what happens + what stays untouched + reversibility).
- **Shared soul, physical honesty**: Native apps leverage OS refractive glass; Web ships fast, crystal-clear **Floating & Solid Glass**; performance, 0 CLS, and reduced-motion fidelity are core craft.

---

## Layer 2 · Layout, Complete Sidebar Architecture & 5-Category Page Flips

### 2.1 Three Macro Page Archetypes (Never Mix)

| Archetype | Structure | Scroll Owner | Typical Routes |
| --- | --- | --- | --- |
| **Workbench** | Fixed viewport shell (`data-workbench-shell=""`, `h-dvh overflow-hidden`), 1–3 panes | Independent inner pane scrollers | Live threads, editors, terminals, inspectors |
| **Console** | Collapsible left `Sidebar` + constrained `SidebarInset` (`max-w-3xl`–`max-w-5xl`) | Natural document scroll | Account home, profile, gallery, admin CRUD & settings |
| **Focused Flow** | Sidebar-free centered column (`SignInShell`, consent, invites); public pages share `--header-width: 1140px` + `--header-gutter` | Natural document scroll | Sign-in, verification, consent, landing pages |

### 2.2 Workbench Spatial Sovereignty & Complete Sidebar System

The main reading lane always commands spatial sovereignty (minimum **`520px`** beside a docked side panel).

- **Complete Sidebar System (Head Fixed · Middle Scrolls · Footer Fixed · Zero-Width Fold)**:
  - Avoids both wasteful 48px icon rails and cramped infinite-indent trees cluttered with always-visible buttons.
  - **Desktop offcanvas fold**: `collapsible="offcanvas"` collapses cleanly to **`0px`** (`300ms cubic-bezier(0.32, 0.72, 0, 1)`), floating Solid Glass **`SidebarReopen`** at top-left (`⌘B`/`Ctrl+B` + quick-start actions).
  - **Edge drag resize**: `ResizeHandle` (`240px`–`min(420px, 32vw)`, double-click resets `256px`), setting `data-resizing="true"` during drag for **0ms 1:1 tracking**.
  - **Mobile swipeable Drawer**: Auto-switches to Base UI **`Drawer`** (`18rem`, `rounded-r-2xl`, safe-area padding) with mandatory **`data-base-ui-swipe-ignore="y"`** (prevents iOS WebKit tap jitter from canceling clicks while preserving swipe-to-dismiss), auto-dismissing on route change or desktop resize.
  - **Mobile `CollapsedNavBar`**: Hairline bar in Consoles; **`overlay` mode** in Workbenches (3-scale `ProgressiveBlur` + Solid Glass `GlassPillGroup` trigger + hover-free `<BrandMark>` + right `actions` slot).
  - **Scroll-driven edge fade (`.sidebar-scroll-fade`)**: `@property --sidebar-fade-top/bottom` + `animation-timeline: scroll(self y)` smoothly fades the top/bottom `24px` without clipping resting first/last items; hide empty groups and always keep the active item visible.
  - **Row craft**: Single-line `rounded-full` (`round`) vs multi-line `size="lg"` / `data-multiline` `rounded-[16px]` (`superellipse(1.35)`); hover actions reserve `pr-8` dynamically; drag reorder uses `opacity-45` + `DropInsertionLine`; right-click uses `WebContextMenuHost`.
- **Right Adaptive `Dock` (Three States, Zero Remount)**: `push` on wide screens → `overlay` when main lane < `520px` (**sharing the exact same React subtree so state never unmounts**) → bottom swipeable `Drawer` (`mobileDrawer`) on phones; left-edge `ResizeHandle` + double-click reset.
- **Grouped `SplitDialog`**: Desktop left `w-56 bg-card` scope-grouped rail + `navFooter` + right scroll stage & sticky footer; phones automatically degrade to full-screen grouped list → detail view with `scrollTop = 0`.

### 2.3 Five-Category Page Flip & Multi-Depth Navigation Spectrum

> **v2 Correction**: Never apply `<ViewTransition>` blindly across every route. Match flip mechanics to interaction frequency and hierarchy depth:

| Category | Component / Mechanism | Scope | Rules & Motion |
| --- | --- | --- | --- |
| **1 · Sidebar 2-Pane Horizontal Flip** | `SidebarFlipTrack` + `SidebarFlipBackHeader` | Drilling into sidebar sub-domains | Fixed header & footer; middle `w-[200%] transform-gpu` track slides at `240ms cubic-bezier(0.32, 0.72, 0, 1)`. Built-in `retained` exit preservation, `inert` + `aria-hidden` isolation, independent `.sidebar-scroll-fade` scroll memory, unified back header, and `instant` deep-link support. |
| **2 · Main Route Switches** | Workbench: **0ms** (`PageTransition disabled`)<br>Console: `<ViewTransition>` | Primary page navigation | Zero transition delay in high-frequency Workbenches; `console-enter` (420ms), `page-rise` (360ms), `nav-forward/back` (320ms ±48px) in low-frequency Consoles; mandatory `NAV_STILL` inside mobile drawers. |
| **3 · Local Two-Level Drill-Down** | `SplitDialog` (phone) & Picker CSS (`.picker-view-forward/back`, `[data-morph-anchor="top"]`) | Mobile settings; nested popovers/pickers | `SplitDialog` swaps list ↔ detail with `scrollTop = 0`; Pickers crossfade `220ms ±10px` with bottom-anchor locking to prevent vertical jitter. |
| **4 · One-Time Narrative Onboarding** | `SlideFrame` + `RevealText` + `onboarding.css` | First-run welcome ceremonies **only** | Directional full-screen step slide (`560ms` / welcome `900ms`, `--entry-x: ±22px`) + punctuation-phrase `RevealText` (`blur(3px) translateY(3px) → 0`). Never reuse in daily forms or settings. |
| **5 · Content Card Flip & Pagination** | `Carousel` + `Pagination` | Card comparisons & data tables | `Carousel`: `1 / N` `tabular-nums`, **Expand all / Carousel** toggle, borderless circular arrows, clickable dots (`w-4` active), `ArrowLeft/Right`, `42px` horizontal-priority touch swipe. |

### 2.4 Five-Layer Z-Axis, Container Queries & Safe Areas

- **Z-Axis**: Layer 0 full-bleed scroller → Layer 1 top 3-scale blur / bottom zero-blur scrim → Layer 2 Floating Solid Glass chrome → Layer 3 top-centered `StatusCapsule` (0 CLS, N notices collapsed into 1 pill + `+N`) → Layer 4 portals & depth-aware modals (`DialogDepthContext`).
- Prefer `@container` over viewport breakpoints inside resizable panes; enforce `2×` proximity ratio on the 4px grid; lock media `aspect-ratio`; preserve scroll anchor; honor macOS traffic lights, Windows `56px` `titleBarOverlay` (`Tooltip hideOnWindowsDesktop`), and mobile `100dvh` / `safe-area-inset-*`.

---

## Layer 3 · Content, Typography & Copywriting

- **Strict 6-step type scale**: `12px` (`text-xs`, meta only — never actionable decision prose), `14px` (`text-sm`, UI baseline), `15px` (`text-reading`, `line-height: 1.7`, auto `16px` on iOS WebKit to prevent Safari focus zoom), `16px` (`text-base`, section/dialog headings), `18px` (`text-lg`, empty-state & focal card titles), `24px` (`text-2xl`, `PageHeader`). **Zero arbitrary sizes** (`text-[11px]`/`text-[13px]`); 3 weights (`400/500/600`); `.prose-reading` caps Markdown headings (`h1 1.25em`, `h2 1.125em`, `h3–h6 1em`).
- **Mixed CJK + Latin**: Self-hosted CJK-only `"HarmonyOS Sans SC"` precedes native `"SF Pro"` / `"Segoe UI"` (0 bytes CJK downloaded on pure English pages). Half-width space between CJK and Latin/digits. `font-mono` strictly for machine strings; `tabular-nums` sans-serif for human numbers. Relative times in feeds; exact absolute timestamps with timezone in audits/emails.
- **Density & copy**: Max 2 anchors per list row; render end-user entitlements via `DetailCard`/`DetailList` (never raw technical field keys or internal slugs); fold AI reasoning/tool details quietly at `14px text-muted-foreground`. Put every visible sentence through the **Three-Question Gate** inside the user's current task context — ① *Contextual impact* (does it guide or protect what the user is doing right now?), ② *Necessity* (if deleted, does anything become harder or riskier? If not, delete it), ③ *Zero doubt* (could it leave the user wondering what it means or what happens next?). Keep headings/subtitles concise without trailing periods, use precise action verbs, symmetric trade-off choices, strict Loading / Empty / Error tri-state formulas, `text-balance`, 30%–60% English expansion tolerance, and Next.js 16 `<DocumentTitle>`.

---

## Layer 4 · Components & Floating / Solid Glass Materials

### 4.1 Four-Tier Floating & Solid Glass System

Flat document cards and routine dialogs/menus stay opaque. Calibrated glass applies strictly to floating chrome:

1. **Tier 1 · Solid Glass Pill** (`GLASS_PILL_SURFACE`, `GlassPillGroup`, `StatusCapsule`): `38px` concentric capsule (`32px` icon button + `2px` padding + `1px` border), `bg-popover/78` (dark `72`), top `1px` specular rim, `backdrop-blur-xl backdrop-saturate-180`, dual soft shadow.
2. **Tier 2 · Floating Work Surface** (`FLOATING_SURFACE`): `bg-card/75` (dark `70`), `border-input`, `backdrop-blur-xl backdrop-saturate-150`, soft elevation (floating composer, locked bar).
3. **Tier 3 · Attached Trays & Elevated Decision Cards**: `FLOATING_TRAY_SURFACE` (`bg-muted/85` / dark `surface-raised/80`), `FLOATING_PICKER_SURFACE` (`bg-card/90`), `FLOATING_ELEVATED_SURFACE` (`bg-card/95` + `border-border-strong/65`) — legibility wins over translucency.
4. **Tier 4 · Three-Scale Progressive Soft Edge** (`ProgressiveBlur` + `lib/soft-edge-scroll.ts`): `fine (0.65px)` + `core (2px)` + `halo (30px)` + S-curve sRGB scrim (`compact` / `regular` / `spacious`), crisp at `scrollTop = 0` and revealing over `0..16px` via `scroll-timeline`; **zero blur on bottom edges**.
- **Desktop Native Translucent Sidebar** (`lib/sidebar-translucency.ts`): Scoped to `:has([data-workbench-shell])`, single `inset -1px 0 0 var(--sidebar-seam)` hairline, calibrated 10/20/30 levels (`55%/32%/12%` macOS & Acrylic; `40%/18%/transparent` Windows 11 Mica), opaque mobile fallback.
- **Three Redlines**: ① Routine dialogs/menus stay opaque `bg-popover`; ② Never put `opacity < 1` or `transform` on any ancestor of `ProgressiveBlur` (Backdrop Root isolation); ③ Unfocused / reduced-transparency fallbacks keep identical geometry.

### 4.2 Two-Tier Corners, Concentricity & Control Selection

- Multi-line rectangles (`rounded-xl`..`rounded-card` ≈ `31.2px`) use `corner-shape: superellipse(1.35)`; circles & single-line pills (`[class*="rounded-full"]`, never `[class*="-full"]`) stay strictly `corner-shape: round`.
- Concentricity (`R_outer = R_inner + padding + border`): `GlassPillGroup` 38px; `DropdownMenu` & `WebContextMenuHost` `rounded-[18px]` rows inside `rounded-3xl p-1.5`.
- Choose precisely across the 8 overlay types (`Tooltip`, `Popover`/`HoverCard`, `DropdownMenu`/`WebContextMenuHost`, `StatusCapsule` vs `Toast`, `Dialog`/`ConfirmDialog`, `SplitDialog`, `Dock`, `Drawer`) and controls (`Button` 4 ranks, `Switch` for instant toggles, `Checkbox` for forms/batch, `RadioGroup` for 2–4 choices, `DropdownSelect` for 5+ options, `Tabs` for ≤ 4 views, `<Field>` auto-ID + `field-sizing: content`).

---

## Layer 5 · Motion Design

- **2×2 Frequency × Spatial Matrix**: High-frequency in-place → **0ms**; High-frequency spatial → **≤ 150ms** / `duration-0` during drag; Low-frequency in-place → **200–360ms** directional; Low-frequency spatial → **150–350ms** physical slide / `@starting-style`.
- **Four Physical Axioms**: ① Critically damped `DOCK_EASE = cubic-bezier(0.32, 0.72, 0, 1)` with zero overshoot; ② Input-driven (`scroll-timeline`, `--drawer-swipe-progress`) before timer-driven; ③ Rigid-body slides with zero inner reflow, compositor-only properties, and `NAV_STILL` in drawers; ④ Always interruptible, 0ms cross-entity snap (anti-ghosting), default to 0ms when uncertain, full `prefers-reduced-motion` fidelity.

---

## Layer 6 · Craft, Browser Defenses & Automated Guardrails

- **Seven craft dimensions & user-seat audit**: Optical > mathematical alignment; complete 6-state loop (`focus-visible`, `@media (hover: none)`, `active:not-aria-[haspopup]`, `data-base-ui-swipe-ignore="y"`); IME-safe Enter (`isImeComposing`: `isComposing || keyCode === 229`); extreme data stress (`min-w-0`, `text-balance`, `extendTailwindMerge`); dual Light/Dark pixel review; Browser/OS defense library (iOS 16px, Chrome 144 `overscroll-behavior`, Chromium root `contain` preserving macOS `scrollBounce`, Backdrop Root, Next 16 `<DocumentTitle>`, thin scrollbars); automated guardrails + **7-point finished-screenshot defect hunt** + **post-build user-seat review of every feature (intuition, simplicity, obstacles) and every visible sentence (context impact, necessity, zero doubt)**.
- **Seven-point finished-screenshot defect hunt (Desktop + Mobile × Dark + Light — never settle for "it rendered")**: actively look for ① **wrong visual center of gravity** (sunk focal blocks, heavy chrome stealing attention, competing filled CTAs), ② **overstuffed or barren density** (crowded >2-anchor rows vs hollow cards with dead space), ③ **visual clutter** (box-inside-box borders, extra dividers, gray-circled icons, scattered colored badges), ④ **broken alignment & spacing rhythm** (misaligned left axis, weak section-vs-inner contrast, ragged card heights, unaligned numbers), ⑤ **clipping, truncation & bad wrapping** (clipped `<BrandMark>`, truncated buttons/titles, CJK single-char orphans, mobile horizontal overflow), ⑥ **element collisions & occlusion** (`StatusCapsule` or floating composers covering content, tooltips colliding with OS window controls), and ⑦ **dark/light contrast fade-out & surface merging** (dark overlays vanishing into `#000000`, muddy light shadows, illegible scrolled text under top blur).
- **Automated guardrails (`tests/design-discipline.test.ts` + `tests/i18n.test.ts`)**: Statically verifies zero hex/palette colors, two-tier `corner-shape` + `cn()` merging (`rounded-card`, `text-reading`), CJK-only HarmonyOS Sans SC, hover-free unclipped `<BrandMark>`, zero arbitrary font sizes, Chrome 144 & workbench overscroll safety, TanStack Query key-shape consistency, bilingual i18n parity, and **non-vacuous scanner assertions (`files.length > 0`)**.
