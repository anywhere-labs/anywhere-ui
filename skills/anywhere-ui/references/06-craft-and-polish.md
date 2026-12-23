# Layer 6 · Craft, Polish & Browser Defense Library

**Purpose**: Catch the subtle optical, input, cross-browser, and user-experience defects that pass typechecks and unit tests yet make an interface feel unfinished.

---

## 1. Optical Alignment Beats Mathematical Centering

- **Icon-in-pill optical balance**: Capsules need extra horizontal breathing room beyond circular end-caps. Always tag leading/trailing icons inside `<Button>` with `data-icon="inline-start"` or `data-icon="inline-end"` so `button.tsx` automatically trims padding on the icon side (`sm`: `4px`, `default`: `2px`, `lg`: `4px`).
- **Vertical optical center**: Centered focused flows (`SignInShell`, Account Home) sit in the **38%–45% vertical zone** via a bottom balance spacer (`h-16`) rather than sinking visually into the bottom half of tall monitors.
- **Concentric visual check**: Visually confirm nested pills and menu items feel evenly framed with no pinched corners (geometry rules live in [`04-components-and-solid-glass.md`](./04-components-and-solid-glass.md#4-two-tier-corner-shape--concentric-circle-math)).

---

## 2. Six-State Interaction Loop

Verify every interactive control resolves all six states cleanly:
1. **Default** — calm, readable affordance without decorative clutter.
2. **Hover** — guarded against sticky touch hover (`@media (hover: none)` suppresses stale hover backgrounds while preserving `:active` press feedback).
3. **Focus-visible** — keyboard-only focus ring (`focus-visible:ring-2` / `ring-[3px] ring-ring/50`), never clipped by `overflow-hidden` or `mask-image`.
4. **Active / Pressed** — subtle feedback (`Button` uses `active:not-aria-[haspopup]:translate-y-px` so menu/popover triggers never visibly sink on pointerdown while opening a menu).
5. **Disabled / Pending** — `disabled:opacity-50` with a clear loading indicator during async work, preventing duplicate submissions.
6. **Selected / Expanded** — persistent `aria-current="page"`, `aria-pressed`, `aria-expanded`, or `data-active` surface shift.

---

## 3. IME Composition Safety, Focus Loops & Cross-Platform Shortcuts

- **IME-safe Enter submit (mandatory for CJK/Japanese/Korean input)**:
  - Every custom `onKeyDown` handling `Enter` in `<input>` / `<textarea>` (composers, search, inline rename, forms) MUST call `isImeComposing(event)` from `lib/ime.ts` (`event.isComposing || event.keyCode === 229`).
  - Why `keyCode === 229`? Safari (WebKit bug 165004) fires `compositionend` before the confirming `Enter` `keydown`, resetting `isComposing` to `false` early — `keyCode === 229` prevents accidental submission across Safari, Chrome, Firefox, and Electron.
- **Focus return & off-screen isolation**: Closing `Dialog`, `SplitDialog`, `Popover`, or `WebContextMenuHost` returns focus to its trigger. Off-screen panes (`SidebarFlipTrack` inactive pane, closed `Dock`) MUST keep `inert` + `aria-hidden="true"` so Tab never disappears into invisible controls.
- **Cross-platform shortcuts**: Show `⌘` on Apple platforms and `Ctrl+` on Windows/Linux (`⌘B`/`Ctrl+B`, `⌘J`/`Ctrl+J`); never hardcode `⌘` unconditionally.

---

## 4. Extreme Data Stress Testing

Test every screen against worst-case real data before shipping:
- **Long unbroken strings & URLs**: Every flex child containing truncating text needs `min-w-0`; apply `break-words` / `overflow-wrap: anywhere` inside URL/error cells.
- **Orphan CJK lines**: Apply `text-balance` on centered headings, dialog descriptions, and empty states.
- **Zero / 1 / 1000 items**: Verify empty states, single-item views (no dangling dividers or useless carousel arrows), and large lists (`useFixedWindowRange` in `components/ui/virtual-list.tsx` keeps DOM `O(viewport)`).

---

## 5. Dual Light & Dark Screen-by-Screen Pixel Audit

Never assume a screen designed in Dark mode holds up in Light mode (or vice versa):
- Verify muted ink contrast (`--muted-foreground` ≥ 4.5:1 on `--background`, `--card`, and `--secondary`).
- Verify floating glass separation: Light `GLASS_PILL_SURFACE` relies on its top `inset_0_1px_0_rgb(255_255_255/0.85)` specular highlight and shadow; Dark popovers/menus rely on `dark:border-border/65` + `dark:ring-foreground/10` so elevated panels never vanish into `#000000`.
- Verify Desktop translucent sidebar seams: the single `inset -1px 0 0 var(--sidebar-seam)` hairline must show no bright 1px gap or doubled border against both light and dark wallpapers.

---

## 6. Browser & OS Quirks Defense Library

| Platform / Engine Quirk | Symptom If Unhandled | Anywhere UI Defense |
| --- | --- | --- |
| **iOS WebKit `< 16px` input zoom** | Safari zooms the entire viewport when focusing a 14px/15px field | `@supports (-webkit-touch-callout: none)` bumps `--reading-size` to `1rem` (16px) + `pointer-coarse:text-base` on `Input`/`Textarea` |
| **iOS WebKit tap jitter in swipeable drawers** | Slight vertical finger drift during a tap triggers `touchmove` `preventDefault()` and swallows the click | Wrap mobile sidebar/drawer internals in `data-base-ui-swipe-ignore="y"` (built into `Sidebar`) |
| **Chrome 144+ `overscroll-behavior` on `overflow: hidden`** | `* { overscroll-behavior: contain }` traps touch scrolling on `.truncate` rows in Android WebView 144+ | Apply `overscroll-behavior-y: contain` **only** to genuine scroll containers, never `*` |
| **Chromium root `overscroll-behavior: none`** | Setting `overscroll-behavior: none` on `html`/`body` kills macOS vertical `scrollBounce` inside inner panes | Use `overscroll-behavior: contain; overscroll-behavior-x: none;` on `html:has([data-workbench-shell])` |
| **Next.js 16 streaming metadata `<title>` reset** | Client navigation reverts localized `document.title` to static server fallback | Mount `<DocumentTitle>` inside `<Suspense>` in `Providers` with a `MutationObserver` on `document.head` |
| **CSS Backdrop Root isolation** | `opacity < 1` or `transform` on an ancestor disables `ProgressiveBlur`'s `backdrop-filter` | Animate `opacity` on each sibling `[data-soft-edge-layer]` child, never on `[data-slot="progressive-blur"]` or its ancestors |
| **OS scrollbars vs dark canvas** | Bright 15px default scrollbars clash with pure black `#000000` surfaces | Global `scrollbar-width: thin` tinted via `color-mix(in oklab, var(--muted-foreground) 32%, transparent)` + `.no-scrollbar` where edge fade replaces bars |
| **Windows `titleBarOverlay` (56px top-right)** | Centered dialogs & top-bar tooltips collide with `— □ ×` caption buttons | Shift dialogs down under `html[data-desktop-platform="win32"]` and pass `hideOnWindowsDesktop` on top-bar `Tooltip` triggers |

---

## 7. Pre-Ship Verification Loop

1. **Automated guardrails (`tests/design-discipline.test.ts` + `tests/i18n.test.ts`)**: Verify zero hex/palette colors, two-tier `corner-shape` + `extendTailwindMerge` (`rounded-card`, `text-reading`, `text-display`, `text-heading`), CJK-only font, hover-free unclipped `<BrandMark>`, zero arbitrary font sizes, Chrome 144 & workbench overscroll safety, TanStack Query key-shape consistency, i18n parity, and **non-vacuous scanner assertions (`files.length > 0`)**.
2. **Finished-screenshot defect hunt (never just "confirm it renders")**: Launch the built app, capture screenshots across **Desktop Wide + Mobile Narrow × Dark + Light** (including interactive states: scrolled `ProgressiveBlur`, expanded `StatusCapsule`, `SidebarFlipTrack`, `Dock` `push`/`overlay`/`mobileDrawer`, `SplitDialog`, `Drawer`, `Carousel`, `WebContextMenuHost`), and actively hunt for these **7 visual failure modes** — fix what you spot and re-shoot:

| # | Defect to Hunt For | What It Looks Like in the Screenshot | How to Fix |
| --- | --- | --- | --- |
| **1** | **Wrong visual center of gravity** | Focal block sinks into the lower half of the screen; heavy chrome or oversized widgets steal the first glance from primary content; 2+ filled primary buttons compete for attention | Lift focused flows into the 38%–45% optical zone (`h-16` bottom spacer); demote secondary actions to `outline`/`ghost` so 1 clear focal point leads |
| **2** | **Overstuffed or barren density** | **Too much**: rows stuffed with >2 anchors/badges/buttons, cramped walls of prose, sections pressed together. **Too little**: huge empty card around one lonely line, or dead empty states with no next step | Trim rows to ≤2 anchors, fold process details, widen section spacing (`≥2×` inner gaps); tighten oversized containers or pair empty states with 1 clear CTA |
| **3** | **Visual clutter & noise** | Box-inside-box borders, extra dividers, gray-circled standalone icons, scattered colored badges, mismatched corner radii or visual weights competing on one screen | Strip redundant borders/dividers and icon circles; restore 95% monochrome hierarchy (`spacing → tone → type`); unify corner tiers |
| **4** | **Broken alignment & rhythm** | Page title, section headings, and card edges miss the same left axis; inner vs section gaps look identical; sibling cards have ragged heights; numbers jitter vertically | Snap header/body to one vertical axis; enforce 2× proximity on the 4px grid; equalize sibling cards with grid/subgrid; add `tabular-nums` |
| **5** | **Clipping, truncation & bad wrapping** | Clipped `<BrandMark>`, critical titles or pill buttons cut into `...` or awkwardly two-lined, lonely single-character CJK orphans, accidental horizontal scroll on mobile | Remove `truncate`/`overflow-hidden` around brand marks; allow 30%–60% bilingual width headroom; add `min-w-0` and `text-balance`; eliminate mobile overflow |
| **6** | **Element collisions & occlusion** | `StatusCapsule` collides with top-bar pills or initial content; floating bottom composer hides the last readable item; popovers/tooltips overlap OS window buttons or clip at viewport edges | Reserve generous scroll padding (`pt-*` / `pb-*`) under floating chrome; pass `hideOnWindowsDesktop` on top-bar tooltips; verify collision-free placement |
| **7** | **Dark/Light contrast fade-out & merging** | Dark popovers/modals/glass melt invisibly into `#000000`; light surfaces look muddy with heavy gray shadows or faint muted text; scrolling prose turns illegible behind top chrome | Restore `dark:border-border/65` + `dark:ring-foreground/10` and light `inset_0_1px_0` specular highlights; verify ≥4.5:1 muted ink and `ProgressiveBlur` scrim legibility |

3. **User-seat feature & copy walkthrough**: Walk through the rendered UI as a first-time user:
   - **Every feature built**: Is it immediately intuitive? Can any step, control, or option be removed? What friction or obstacles still exist?
   - **Every sentence on screen**: Does it matter to the user's current task context? Is it truly necessary? Could any phrasing create confusion or doubt? Cut or rewrite anything that fails.
