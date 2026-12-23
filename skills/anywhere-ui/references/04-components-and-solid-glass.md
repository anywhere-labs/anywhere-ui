# Layer 4 · Components & Floating / Solid Glass Materials

**Purpose**: Pair each surface with the right material, overlay primitive, control type, and corner geometry so floating chrome feels light while dense reading surfaces stay crisp and fast.

---

## 1. Floating & Solid Glass: Four-Tier Web Material System

Native iOS/macOS apps render optical refraction through OS compositors. On the Web, fake SVG refraction drops frames and muddies text; Anywhere UI instead uses a calibrated **Four-Tier Floating & Solid Glass** system exclusively for chrome that genuinely floats over scrolling content — while **flat document cards, tables, and routine dialogs/menus stay opaque**.

| Tier | Export / Component | Surface Recipe | Intended Use |
| --- | --- | --- | --- |
| **Tier 1 · Solid Glass Pill** | `GLASS_PILL_SURFACE`, `GlassPillGroup`, `StatusCapsule` | `bg-popover/78` (dark `72`) + `border-border/90` (dark `65`) + top `1px` specular `inset_0_1px_0` + `backdrop-blur-xl backdrop-saturate-180` + dual soft shadow (`StatusCapsule` pill raises tint to `88` / `84`) | Floating toolbar clusters (`38px` concentric capsule), `SidebarReopen`, `CollapsedNavBar overlay` trigger, top-centered `StatusCapsule` |
| **Tier 2 · Floating Work Surface** | `FLOATING_SURFACE` (`components/ui/floating-surface.ts`) | `bg-card/75` (dark `70`) + `border-input` + `backdrop-blur-xl backdrop-saturate-150` + lift shadow | Floating composer or locked workbar hovering over a scrolling thread |
| **Tier 3 · Attached Trays & Decision Cards** | `FLOATING_TRAY_SURFACE` (`bg-muted/85` / dark `surface-raised/80`)<br>`FLOATING_PICKER_SURFACE` (`bg-card/90`)<br>`FLOATING_ELEVATED_SURFACE` (`bg-card/95` + `border-border-strong/65`) | Higher opacity (`85% → 90% → 95%`, plus `StatusCapsule` expanded card at `bg-popover/96`) so legibility always defeats translucency | Queue trays above composers; anchored completion pickers; high-priority approval cards & `StatusCapsule` detail popover |
| **Tier 4 · Three-Scale Progressive Soft Edge** | `ProgressiveBlur` + `lib/soft-edge-scroll.ts` | Three sibling constant-radius blur layers (`fine 0.65px` + `core 2px` + `halo 30px`) + S-curve `var(--background)` sRGB scrim (`compact` / `regular` / `spacious`) | Top edge behind floating overlay headers (`scrollTop = 0` clear → reveals over `0..16px` via `scroll-timeline`). **Bottom edge keeps zero blur** (sRGB scrim only) to avoid GPU readbacks over streaming text. |

### Desktop Native Translucent Sidebar (OS Vibrancy / Mica / Acrylic)

For desktop hosts with OS window translucency (`lib/sidebar-translucency.ts` + `app/globals.css`), scope translucency **strictly to workbench shells** (`html[data-desktop-sidebar-translucent="true"]:has([data-workbench-shell])`):

| Translucency Level | macOS `under-window` & Windows Acrylic | Windows 11 Mica (strong native DWM mask) |
| --- | --- | --- |
| `10` (Soft) | `55%` tint (`rgb(250 250 250 / 55%)` / `rgb(0 0 0 / 55%)`) | `40%` tint |
| `20` (Balanced, default) | `32%` tint | `18%` tint |
| `30` (Airy) | `12%` tint | `transparent` (100% pure Mica) |

- **Seam discipline**: Strip outer `border-r` on `[data-slot="sidebar-container"]` and draw a single `box-shadow: inset -1px 0 0 var(--sidebar-seam)` on `[data-slot="sidebar-inner"]` to avoid 1px transparent gaps or doubled lines.
- **Cold-start & mobile fallback**: Inject `buildSidebarTranslucencyInitScript()` before hydration to prevent launch flash; force opaque `var(--background)` inside `[data-mobile="true"]` mobile drawers.

### Three Non-Negotiable Glass Redlines

1. **Flat cards and routine overlays stay opaque**: Never add `backdrop-blur` to `Card`, `Table`, `DialogContent`, `PopoverContent`, or `DropdownMenuContent` (`bg-card` / `bg-popover`). Only floating workbench surfaces (Tiers 1–4, including `StatusCapsule`'s expanded card) use glass.
2. **Never create a Backdrop Root above `ProgressiveBlur`**: Putting `opacity < 1`, `transform`, `filter`, or `mask-image` on any ancestor of `ProgressiveBlur` isolates its `backdrop-filter` and kills the blur. Animate opacity strictly on each sibling `[data-soft-edge-layer]` child.
3. **Graceful degradation preserves geometry**: When `backdrop-filter` is unsupported, reduced transparency is active, or a desktop window loses focus (`resolveEffectiveHeaderBlur`), fall back to the opaque S-curve scrim (`88%` light / `92%` dark) with **identical height and padding**.

---

## 2. Eight-Category Overlay & Container Decision Table

| Overlay / Container | Reach For It When | Never Use It For |
| --- | --- | --- |
| **`Tooltip`** | Brief 1–5 word hint or shortcut on icon-only buttons (`hideOnWindowsDesktop` on top-bar controls) | Interactive links, paragraphs, or touch-essential labels |
| **`Popover` / `HoverCard`** | Lightweight anchored form, filter, or non-blocking rich preview | Multi-step workflows or destructive confirmations |
| **`DropdownMenu` & `WebContextMenuHost`** | Button action menu (`DropdownMenu`) or right-click object menu (`WebContextMenuHost`, top-layer `popover="manual"`) | Single-choice form selection (use `DropdownSelect`) |
| **`StatusCapsule` vs `Toast` (`Sonner`)** | `StatusCapsule`: persistent live state (offline, reconnecting, pending approval, multi-notice `+N` + copyable technical details); `Toast`: transient 3s confirmation ("Saved", "Copied") | Stacking full-width top banners that push page content down |
| **`Dialog` & `ConfirmDialog`** | Focused blocking task, create/edit modal, or 3-part destructive confirmation (`DialogDepthContext` softens nested overlays) | Multi-group settings with 4+ sections |
| **`SplitDialog`** | Large multi-section settings (left rail on desktop; grouped list → detail on phones) | Simple 1-field prompts |
| **`Dock`** | Persistent secondary workspace pane alongside reading content (`push ↔ overlay` sharing 1 React tree → mobile `Drawer`) | Blocking confirmations |
| **`Drawer`** | Touch-first mobile sheets, mobile navigation sidebar (`data-base-ui-swipe-ignore="y"`), or snap-point trays | Desktop-only narrow menus |

*(For sidebar & 5-category page-flip architecture, see [`02-layout.md`](./02-layout.md#3-five-category-page-flip--multi-depth-navigation-spectrum).)*

---

## 3. Interactive Control Hierarchy

- **`Button` — 4 semantic ranks**:
  1. `default` (`bg-foreground text-background`): Single primary CTA per screen/dialog.
  2. `outline` (`border-border-strong bg-transparent`): Calm wireframe secondary action or filter pill.
  3. `ghost`: Borderless icon-only actions, table row controls, back links, cancel/dismiss.
  4. `destructive`: Soft red pill strictly for irreversible removals.
  - **Two critical `Button` props**:
    - Put `data-icon="inline-start"` or `data-icon="inline-end"` on leading/trailing icons inside `<Button>` so built-in optical padding adjusts automatically (`sm`/`default`/`lg`).
    - When rendering a non-`<button>` element via `render={<Link ... />}`, always pass **`nativeButton={false}`** (required by `@base-ui/react/button` for valid button/anchor semantics).
- **Selection control matrix**:
  - **Takes effect immediately** → `Switch` (`w-11 h-5` track + `w-6 h-4` capsule thumb).
  - **Form opt-in or multi-row batch selection** → `Checkbox`.
  - **2–4 mutually exclusive options needing comparison** → `RadioGroup` or borderless choice tiles.
  - **5+ options or compact toolbar selector** → `DropdownSelect` (never raw browser `<select>`).
  - **≤ 4 sibling views in place** → `Tabs`.
- **Inputs & Forms**:
  - Wrap controls in `<Field>` so `<Input>` and `<Textarea>` bind `htmlFor` ↔ `id` automatically via `useFieldId()`.
  - `<Textarea>` enables `field-sizing-content` (progressive enhancement) with `min-h-16`.
  - Use `<CodeInput>` + `useCooldown` for OTP flows. Validate on submit (or after first blur) and pass **`aria-invalid={Boolean(error)}`** on `<Input>`/`<Textarea>` — never paint untouched fields red on initial render (for pure HTML forms without React error state, `:user-invalid` gives the same delayed cue).

---

## 4. Two-Tier `corner-shape` & Concentric Circle Math

- **Radius ladder**: `--radius: 0.75rem` (12px) → `rounded-xl` (~16.8px) → `rounded-2xl` (~21.6px) → `rounded-3xl` (~26.4px) → `rounded-card` = `min(var(--radius-4xl), 32px)` (~31.2px).
- **Two-tier curvature** (`@supports (corner-shape: superellipse(1.35))`):
  1. Multi-line rounded rectangles (`[class*="rounded-"]`) receive subtle G2 `superellipse(1.35)` — never boxy `squircle` (`superellipse(2)`).
  2. Circles and single-line capsules (`[class*="rounded-full"]`, single-line `button`, `input`, `input-group`, `badge`, `switch`, single-line `sidebar-menu-button`, pill `tabs-*`, `avatar`, `radio-group-*`) stay strictly **`corner-shape: round`**. Multi-line sidebar buttons (`size="lg"` or `data-multiline=""`) step back to `rounded-[16px]` + `superellipse(1.35)`.
  3. **Selector bug trap**: Always write `[class*="rounded-full"]`, NEVER `[class*="-full"]` (which also matches `w-full` / `h-full`).
- **Concentric formula**: `R_outer = R_inner + padding + border`
  - **`GlassPillGroup`**: `32px` inner buttons (`r = 16px`) + `2px` padding + `1px` border = `38px` capsule (`r = 19px`).
  - **`DropdownMenu` / `WebContextMenuHost`**: `rounded-3xl` (~26.4px) container with `p-1.5` (6px) houses concentric `rounded-[18px]` items (`18 + 6 = 24px`).
