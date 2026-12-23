# Layer 4 · Components & Floating / Solid Glass Materials

Choosing the right component and material keeps floating chrome optically light while keeping dense reading surfaces rock-solid and fast.

---

## 1. Floating & Solid Glass: Four-Tier Web Material System

Native iOS/macOS shells render real refractive glass through OS compositors. On the Web, chasing fake SVG refraction drops frame rates and muddies text; instead, Anywhere UI defines a calibrated **Four-Tier Floating & Solid Glass** system for surfaces that genuinely float over scrolling content — while **every flat document card, table, and routine modal stays opaque**.

| Tier | Export / Component | Light / Dark Surface Recipe | Intended Use |
| --- | --- | --- | --- |
| **Tier 1 · Solid Glass Pill** | `GLASS_PILL_SURFACE` / `GlassPillGroup` / `StatusCapsule` | `bg-popover/78` (dark `72`) + `border-border/90` (dark `65`) + top `1px` specular `inset_0_1px_0` + `backdrop-blur-xl backdrop-saturate-180` + dual soft shadow | Floating toolbar pill clusters (`38px` concentric capsule), `SidebarReopen`, `CollapsedNavBar overlay` trigger, top-centered `StatusCapsule` (`bg-popover/88` / `84`) |
| **Tier 2 · Floating Work Surface** | `FLOATING_SURFACE` (`components/ui/floating-surface.ts`) | `bg-card/75` (dark `70`) + `border-input` + `backdrop-blur-xl backdrop-saturate-150` + lift shadow | Floating input composer, locked/banner workbar hovering over a scrolling thread |
| **Tier 3 · Attached Trays & Elevated Decision Cards** | `FLOATING_TRAY_SURFACE` (`bg-muted/85` / dark `surface-raised/80`)<br>`FLOATING_PICKER_SURFACE` (`bg-card/90`)<br>`FLOATING_ELEVATED_SURFACE` (`bg-card/95` + `border-border-strong/65`) | Progressively higher opacity (`85% → 90% → 95%`) so legibility always defeats translucency | Queue/context trays docked above composers; anchored completion pickers; high-priority approval / confirmation takeover cards |
| **Tier 4 · Three-Scale Progressive Soft Edge** | `ProgressiveBlur` + `lib/soft-edge-scroll.ts` | Three sibling constant-radius blur passes (`fine 0.65px` + `core 2px` + `halo 30px`) + S-curve `var(--background)` sRGB scrim (`compact` / `regular` / `spacious`) | Top edge behind floating overlay headers (`scrollTop = 0` crisp → `0..16px` smooth reveal via `scroll-timeline`). **Bottom edge keeps zero blur** (S-curve sRGB scrim only) to avoid GPU readbacks over streaming text. |

### Desktop Native Translucent Sidebar (OS Vibrancy / Mica / Acrylic)

For desktop shells with OS window translucency (`lib/sidebar-translucency.ts` + `app/globals.css`), activate translucency **strictly inside `[data-workbench-shell]`** (`html[data-desktop-sidebar-translucent="true"]:has([data-workbench-shell])`):

| Translucency Tier | macOS `under-window` & Windows Acrylic | Windows 11 Mica (strong native DWM mask) |
| --- | --- | --- |
| `10` (Soft) | `55%` tint (`rgb(250 250 250 / 55%)` / `rgb(0 0 0 / 55%)`) | `40%` tint |
| `20` (Balanced, default) | `32%` tint | `18%` tint |
| `30` (Airy) | `12%` tint | `transparent` (100% pure Mica) |

- **Seam discipline**: Remove the outer `border-r` on `[data-slot="sidebar-container"]` and paint a single `box-shadow: inset -1px 0 0 var(--sidebar-seam)` inside `[data-slot="sidebar-inner"]` so translucent sidebars never suffer 1px transparent gaps or doubled dividers.
- **Cold-start & mobile safety**: Restore cached attributes via `buildSidebarTranslucencyInitScript()` before hydration to prevent launch flicker; force opaque `var(--background)` on `[data-mobile="true"]` mobile drawers.

### Three Non-Negotiable Glass Redlines

1. **Routine modals, popovers, menus, and document cards stay opaque**: Never add `backdrop-blur` to `Card`, `Table`, `DialogContent`, `PopoverContent`, or `DropdownMenuContent` (`bg-card` / `bg-popover`).
2. **Never create an unintended Backdrop Root above `ProgressiveBlur`**: Putting `opacity < 1`, `transform`, `filter`, or `mask-image` on any ancestor of `ProgressiveBlur` isolates its `backdrop-filter` and kills the blur. That is why `soft-edge-reveal` animates opacity directly on each sibling `[data-soft-edge-layer]` child.
3. **Graceful degradation preserves geometry**: When `backdrop-filter` is unsupported, reduced transparency is enabled, or a desktop window loses focus (`resolveEffectiveHeaderBlur`), fall back to the opaque S-curve scrim (`88%` light / `92%` dark) with **identical height and padding**.

---

## 2. Eight-Category Overlay & Container Decision Table

| Overlay / Container | Reach For It When | Never Use It For |
| --- | --- | --- |
| **`Tooltip`** | Brief 1–5 word hint or keyboard shortcut on icon-only buttons (`hideOnWindowsDesktop` on top-bar controls) | Interactive links, long paragraphs, or touch-essential labels |
| **`Popover` / `HoverCard`** | Lightweight anchored form, filter, or non-blocking rich preview | Full multi-step workflows or destructive confirmations |
| **`DropdownMenu` & `WebContextMenuHost`** | Action list from a button (`DropdownMenu`) or right-click object menu (`WebContextMenuHost`, top-layer `popover="manual"`) | Primary form inputs (use `DropdownSelect` for single-choice selection) |
| **`StatusCapsule` vs `Toast` (`Sonner`)** | `StatusCapsule`: persistent live state (offline, reconnecting, approval pending, multi-notice `+N` with technical details); `Toast`: transient 3s confirmation ("Saved", "Copied") | Never stack full-width top banners that shift page layout |
| **`Dialog` & `ConfirmDialog`** | Focused blocking task, create/edit modal, or 3-part destructive confirmation (`DialogDepthContext` softens nested backdrops automatically) | Multi-group settings with 4+ sections |
| **`SplitDialog`** | Large multi-section settings (grouped left rail on desktop, full-screen list → detail on phones) | Simple 1-field prompts |
| **`Dock`** | Persistent secondary workspace tool alongside main reading content (push → overlay sharing 1 React tree → mobile bottom `Drawer`) | Blocking confirmations |
| **`Drawer`** | Touch-first mobile sheets, mobile navigation sidebar (`data-base-ui-swipe-ignore="y"`), or snap-point trays | Desktop-only narrow menus |

---

## 3. Interactive Control Hierarchy

- **Buttons (`Button`) — 4 distinct ranks**:
  1. `default` (`bg-foreground text-background`): Single primary CTA per screen/dialog.
  2. `outline` (`border-border-strong bg-transparent`): Calm wireframe secondary action or quick-filter pill.
  3. `ghost`: Borderless icon-only actions, table row buttons, back links, cancel/dismiss.
  4. `destructive`: Soft red pill reserved strictly for irreversible removals.
  - Optical pill padding: `sm` `h-8 px-4`, `default` `h-9 px-4`, `lg` `h-10 px-5`. Always pass `nativeButton={false}` when using `render={<Link ... />}`.
- **Selection control matrix**:
  - **Instant toggle (takes effect immediately)** → `Switch` (`base-luma` `44×20` track + `24×16` pill thumb).
  - **Form opt-in or multi-row batch selection** → `Checkbox`.
  - **2–4 mutually exclusive options needing comparison** → `RadioGroup` or borderless choice tiles.
  - **5+ options or compact toolbar selector** → `DropdownSelect` (never raw browser `<select>`).
  - **≤ 4 sibling views in place** → `Tabs`.
- **Inputs & Forms**:
  - Wrap controls in `<Field>` so `<Input>` and `<Textarea>` automatically bind `htmlFor` ↔ `id` via `useFieldId()`.
  - `<Textarea>` enables `field-sizing: content` (graceful progressive enhancement) with explicit `min-h-16` and full width.
  - Use `<CodeInput>` + `useCooldown` for OTP flows; apply delayed validation (`:user-invalid` synced with `aria-invalid`) rather than painting untouched fields red on initial load.

---

## 4. Two-Tier `corner-shape` & Concentric Circle Math

- **Global radius ladder**: `--radius: 0.75rem` (12px) → `rounded-xl` (~16.8px) → `rounded-2xl` (~21.6px) → `rounded-3xl` (~26.4px) → `rounded-card` = `min(var(--radius-4xl), 32px)` (~31.2px).
- **Two-tier curvature** (`@supports (corner-shape: superellipse(1.35))`):
  1. Multi-line rounded rectangles (`[class*="rounded-"]`) receive subtle G2 `superellipse(1.35)` — never boxy `squircle` (`superellipse(2)`).
  2. Circles and single-line capsules (`[class*="rounded-full"]`, single-line `button`, `input`, single-line `input-group`, `badge`, `switch`, single-line `sidebar-menu-button`, pill `tabs-*`, `avatar`, `radio-group-*`) stay strictly **`corner-shape: round`**. Multi-line sidebar buttons (`size="lg"` / `data-multiline`) drop back to `rounded-[16px]` + `superellipse(1.35)`.
  3. **Selector bug trap**: Always write `[class*="rounded-full"]`, NEVER `[class*="-full"]` (which matches `w-full` / `h-full`).
- **Concentric radius formula**: `R_outer = R_inner + padding + border`
  - **`GlassPillGroup`**: `32px` inner buttons (`r = 16px`) + `2px` padding + `1px` border = `38px` capsule (`r = 19px`).
  - **`DropdownMenu` / `WebContextMenuHost`**: `rounded-3xl` (~26.4px) container with `p-1.5` (6px) houses concentric `rounded-[18px]` menu items (`18 + 6 = 24px`).

---

## 5. Sidebar & Five-Category Page Flip Component Map

| Pattern | Canonical Component(s) | Registry Bundle |
| --- | --- | --- |
| Resizable offcanvas sidebar + mobile swipeable drawer | `Sidebar`, `ResizeHandle`, `usePanelWidth`, `Drawer` | `anywhere-workbench` |
| Collapsed desktop reopen & mobile overlay bar | `SidebarReopen`, `CollapsedNavBar` (`overlay`) | `anywhere-workbench` / `anywhere-console` |
| Desktop translucent sidebar sync | `lib/sidebar-translucency.ts` + `app/globals.css` | `anywhere-workbench` / `theme` |
| Category 1 · Sidebar 2-pane horizontal flip | `SidebarFlipTrack`, `SidebarFlipBackHeader` | `anywhere-workbench` |
| Category 2 · Route switches (0ms vs `<ViewTransition>`) | `PageTransition` (`disabled` on Workbench) | `anywhere-console` |
| Category 3 · Local 2-level drill-down | `SplitDialog`, `.picker-view-forward/back` | `anywhere-workbench` / `theme` |
| Category 4 · One-time narrative onboarding | `SlideFrame`, `RevealText`, `onboarding.css` | `anywhere-onboarding` |
| Category 5 · Content cards & table pagination | `Carousel`, `Pagination` | `anywhere-workbench` / `anywhere-console` |
