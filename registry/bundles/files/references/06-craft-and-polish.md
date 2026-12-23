# Layer 6 · Craft, Polish & Browser Defense Library

The difference between a competent mockup and a product that feels carved from solid stone lives in these seven audit dimensions. Run through this checklist before shipping any screen.

---

## 1. Optical Alignment Beats Mathematical Centering

- **Pill optical padding**: Capsules need extra horizontal breathing room beyond the circular end-caps (`Button` `sm` `px-4`, `default` `px-4`, `lg` `px-5`, `Input` `px-4`, `Badge` `px-2.5`). When a button carries a leading or trailing icon (`data-icon="inline-start|end"`), shave `2px` (`pl-3.5` / `pr-3.5`) on the icon side so text and icon feel balanced.
- **Vertical optical center**: Centered focused flows (`SignInShell`, Account Home) sit in the **38%–45% vertical zone** via a bottom balance spacer (`h-16`) rather than dropping into the heavy lower half of tall monitors.
- **Concentric shells**: Every nested pill or menu item obeys `R_outer = R_inner + padding + border` (`GlassPillGroup` 38px around 32px icons; `DropdownMenu` `rounded-3xl` + `p-1.5` around `rounded-[18px]` items).

---

## 2. Six-State Interaction Loop

Every interactive element must cleanly resolve all six states:
1. **Default** — calm, clear affordance without visual noise.
2. **Hover** — guarded against sticky touch hover (`@media (hover: none)` suppresses stale hover artifacts while keeping crisp `:active` press feedback).
3. **Focus-visible** — keyboard-only focus ring (`focus-visible:ring-2` / `ring-[3px] ring-ring/50`), never hidden by `overflow-hidden` or `mask-image` clipping.
4. **Active / Pressed** — subtle tactile feedback (`active:not-aria-[haspopup]:translate-y-px` or `scale-[0.95]`). Notice the **`:not-aria-[haspopup]` guard**: menu/popover triggers must NOT visibly sink on pointerdown while opening a menu.
5. **Disabled / Pending** — `disabled:opacity-50` with clear loading indicator when async, never allowing duplicate submission.
6. **Selected / Expanded** — persistent `aria-current="page"`, `aria-pressed`, `aria-expanded`, or `data-active` surface shift.

- **Touch tap arbitration in swipeable drawers**: Wrap mobile sidebar content in `data-base-ui-swipe-ignore="y"` so slight finger drift during a tap never gets eaten by horizontal swipe detection on iOS WebKit.

---

## 3. IME Composition Safety, Focus Loops & Cross-Platform Shortcuts

- **IME-safe Enter submit (mandatory for CJK/Japanese/Korean users)**:
  - Any custom `onKeyDown` listening for `Enter` in an `<input>` or `<textarea>` (composers, search bars, inline rename, forms) MUST guard with `isImeComposing(event)` from `lib/ime.ts` (`event.isComposing || event.keyCode === 229`).
  - Why `keyCode === 229`? Safari (WebKit bug 165004) dispatches `compositionend` before the confirming `Enter` `keydown`, resetting `event.isComposing` to `false` prematurely — checking `keyCode === 229` catches it cleanly across Chrome, Firefox, Electron, and Safari.
- **Focus return & off-screen isolation**:
  - Closing a `Dialog`, `SplitDialog`, `Popover`, or `WebContextMenuHost` returns focus cleanly to its trigger.
  - Off-screen panes (`SidebarFlipTrack` inactive pane, closed `Dock`) MUST carry `inert` + `aria-hidden="true"` so Tab never disappears into invisible controls.
- **Cross-platform shortcuts**: Display `⌘` on Apple platforms and `Ctrl+` on Windows/Linux (`⌘B`/`Ctrl+B`, `⌘J`/`Ctrl+J`); never hardcode `⌘` unconditionally.

---

## 4. Extreme Data Stress Testing

Test every layout against worst-case real data before declaring it done:
- **Long unbroken strings & URLs**: Every flex child containing truncating text needs `min-w-0`; use `break-words` / `overflow-wrap: anywhere` inside error/URL cells.
- **Orphan CJK lines**: Apply `text-balance` on centered headings, dialog descriptions, and empty-state copy.
- **Tailwind class merging (`extendTailwindMerge`)**: Register custom theme tokens (`radius: ["card"]`, `font-size: [{ text: ["reading", "display", "heading"] }]`) in `lib/utils.ts` so `cn("rounded-full", "rounded-card")` resolves to `"rounded-card"` and `cn("text-sm", "text-reading")` resolves to `"text-reading"` without leaking conflicting utilities.
- **Zero/1/1000 items**: Verify empty state, single item (no broken separators or unnecessary carousel arrows), and huge lists (`useFixedWindowRange` in `components/ui/virtual-list.tsx` keeps DOM O(viewport)).

---

## 5. Dual Light & Dark Screen-by-Screen Pixel Audit

Never assume a screen designed in Dark mode works in Light mode (or vice versa):
- Check muted text contrast (`--muted-foreground` ≥ 4.5:1 on `--background`, `--card`, and `--secondary`).
- Check floating glass legibility: Light `GLASS_PILL_SURFACE` needs its `inset_0_1px_0_rgb(255_255_255/0.85)` top highlight and `shadow`; Dark needs `dark:border-border/65` + `dark:ring-foreground/10` on popovers/menus so elevated surfaces never vanish into `#000000`.
- Check Desktop translucent sidebar seams: verify the single `inset -1px 0 0 var(--sidebar-seam)` hairline reads cleanly without a bright 1px gap or doubled border against both light and dark desktop wallpapers.

---

## 6. Browser & OS Quirks Defense Library

| Platform / Engine Quirk | Symptom If Unhandled | Anywhere UI Defense |
| --- | --- | --- |
| **iOS WebKit `< 16px` input zoom** | Safari zooms the entire viewport when focusing a 14px/15px input | `@supports (-webkit-touch-callout: none)` bumps `--reading-size` to `1rem` (16px) and `pointer-coarse:text-base` on `Input`/`Textarea` |
| **Chrome 144+ `overscroll-behavior` on `overflow: hidden`** | Universal `* { overscroll-behavior: contain }` traps touch scrolling on `.truncate` labels in Android WebView 144+ | Scope `overscroll-behavior-y: contain` **only** to genuine scroll containers (`.overflow-y-auto`, `.overflow-auto`), never `*` |
| **Chromium root `overscroll-behavior: none`** | Setting `overscroll-behavior: none` on `html`/`body` disables macOS vertical `scrollBounce` in every inner pane | Use `overscroll-behavior: contain; overscroll-behavior-x: none;` on `html:has([data-workbench-shell])` |
| **Next.js 16 streaming metadata `<title>` reset** | Client navigation resets localized `document.title` back to static server fallback | Mount `<DocumentTitle>` inside `<Suspense>` in `Providers` with `MutationObserver` on `document.head` |
| **CSS Backdrop Root isolation** | `opacity < 1` or `transform` on an ancestor kills `ProgressiveBlur`'s `backdrop-filter` | Animate `opacity` on each sibling `[data-soft-edge-layer]` child, never on `[data-slot="progressive-blur"]` or its ancestors |
| **Scrollbars & track contrast** | Default 15px bright OS scrollbars clash with dark obsidian surfaces | Global `scrollbar-width: thin` with `color-mix(in oklab, var(--muted-foreground) 32%, transparent)` + `.no-scrollbar` where edge fade replaces bars |
| **Windows `titleBarOverlay` (56px top-right)** | Centered dialogs & top-bar tooltips collide with `— □ ×` window buttons | Shift dialogs down under `html[data-desktop-platform="win32"]` and suppress top-bar tooltips via `Tooltip hideOnWindowsDesktop` |

---

## 7. Automated Guardrails + Live Visual Verification Loop

1. **Automated static & unit guardrails (`tests/design-discipline.test.ts` + `tests/i18n.test.ts`)**:
   - Zero hard-coded hex colors & zero raw Tailwind palette classes (`bg-blue-500`).
   - Two-tier `corner-shape` + `cn()` merge tests (`rounded-card`, `text-reading`).
   - CJK-only `HarmonyOS Sans SC` verification.
   - Hover-free Wordmark, standalone mobile trigger, and zero `<BrandMark>`/`<BrandWordmark>` clipping.
   - Zero arbitrary font sizes (`text-[11px]` etc., avatar initials exempt).
   - Workbench root overscroll & Chrome 144 universal-selector trap checks.
   - TanStack Query shared-key shape consistency.
   - **No vacuous guard tests**: every file-scanning guardrail asserts `files.length > 0` so a misconfigured glob never passes silently.
2. **Real-screen acceptance**: Build and launch the app, then visually inspect screenshots across **Desktop Wide + Mobile Narrow × Dark + Light**, actively testing scroll-triggered `ProgressiveBlur`, `StatusCapsule` expansion, `SidebarFlipTrack`, `Dock` push/overlay/drawer, `SplitDialog`, `Drawer`, `Carousel`, and `WebContextMenuHost`.
