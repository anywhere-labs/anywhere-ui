---
name: anywhere-ui
description: Six-layer design system rules, Floating & Solid Glass materials, complete sidebar & 5-category page-flip architecture, typography, motion, craft guardrails, and shadcn registry usage for Anywhere Labs web consoles and workbenches.
---

# Anywhere UI v2 Design System

Use this skill whenever designing, building, or reviewing web interfaces styled with **Anywhere UI** (Next.js + Tailwind CSS v4 + Base UI + shadcn). Full bilingual specification: `docs/design-system.md` (中文) / `docs/design-system.en.md` (English).

## 1. Six-Layer Decision Router (Load On Demand)

Machine-checkable invariants live in `tests/design-discipline.test.ts`. Load only the reference module(s) relevant to your current task:

| Layer | Reference Module | Load When Deciding On |
| --- | --- | --- |
| **1 · Principles** | [`references/01-principles.md`](./references/01-principles.md) | Screen kickoff, borderless hierarchy, 95/5 color quota, bespoke Wordmark boundaries, Workbench vs Console density, feature friction audit |
| **2 · Layout** | [`references/02-layout.md`](./references/02-layout.md) | Page archetypes, 3-column workbench, resizable offcanvas sidebar, adaptive `Dock`, `SplitDialog`, 5-category page-flip structure, Z-axis layers |
| **3 · Content** | [`references/03-content.md`](./references/03-content.md) | 6-step app type scale, CJK/Latin mix, `DetailCard`/`DetailList`, 3-question sentence audit, tri-state copy (loading/empty/error), bilingual wrapping |
| **4 · Components & Glass** | [`references/04-components-and-solid-glass.md`](./references/04-components-and-solid-glass.md) | 4-tier Floating & Solid Glass, Desktop translucent sidebar, 8 overlay types, control selection, two-tier `corner-shape` & concentric math |
| **5 · Motion** | [`references/05-motion.md`](./references/05-motion.md) | 2×2 motion matrix, 4 physical axioms, exact timing/curves & reduced-motion rules for all 5 page-flip categories |
| **6 · Craft & Polish** | [`references/06-craft-and-polish.md`](./references/06-craft-and-polish.md) | Optical alignment, 6-state loop, IME Enter guard, Browser/OS defense library (iOS 16px, Chrome 144, Backdrop Root, Next 16 title), pre-ship audit |

## 2. Always-Active Redlines

1. **Monochrome load-bearing, semantic tokens only**: ~95% pure monochrome (`#000000`/`#141414`/`#191919`/`#252525` dark default; `#ffffff`/`#f3f3f3`/`#ececec`/`#e4e4e4` first-class light). Zero hard-coded hex colors or raw Tailwind palette classes (`bg-blue-500`) in `.tsx`.
2. **Borderless baseline**: Cards (`rounded-card bg-card`), avatars, theme tiles, and standalone icons are borderless (never wrap lone icons in gray circles); icon-only buttons use `variant="ghost"`. Reserve borders for `outline` controls/inputs, same-tone seams, and floating glass rims.
3. **Bespoke Wordmark slot**: Every product must craft its own Wordmark in `components/brand-wordmark.tsx` (`BrandMark`). Shell contract only: sharp `currentColor` legibility on pure black/white, zero hover/selected pill background, placed beside (never inside) the mobile drawer trigger, and never clipped by `truncate`/`overflow-hidden`.
4. **Strict type scale & mixed CJK/Latin**: App UI uses only 6 sizes — `12px` (`text-xs`, meta only), `14px` (`text-sm`), `15px` (`text-reading`, auto `16px` on iOS), `16px` (`text-base`), `18px` (`text-lg`), `24px` (`text-2xl`) — plus `text-display` / `text-heading` exclusively for public/onboarding hero headlines. Zero arbitrary sizes (`text-[11px]`, `text-[13px]`). CJK uses CJK-only `HarmonyOS Sans SC`; Latin/digits stay on native `SF Pro` / `Segoe UI` with `tabular-nums`.
5. **Two-tier corners & `cn()` merging**: Multi-line containers use `corner-shape: superellipse(1.35)` (`rounded-card` ≈ 31.2px); circles & single-line pills (`[class*="rounded-full"]`, never `[class*="-full"]`) stay `corner-shape: round`. Keep `card`, `reading`, `display`, and `heading` registered in `extendTailwindMerge` (`lib/utils.ts`).
6. **Floating & Solid Glass boundaries**: Flat document cards, tables, and routine dialogs/popovers/menus stay opaque (`bg-card` / `bg-popover`). Reserve 4-tier glass strictly for floating chrome (`GlassPillGroup`, `FLOATING_SURFACE` tiers, `StatusCapsule`, 3-scale top `ProgressiveBlur` with zero-blur bottom scrim). Never put `opacity < 1` or `transform` on a `ProgressiveBlur` ancestor.
7. **Sidebar & 5-category page-flip discipline**:
   - Desktop sidebars fold to `0px` (`collapsible="offcanvas"`) with floating `SidebarReopen` (no 48px icon rail), resize via `ResizeHandle`, switch to swipeable `Drawer` (`data-base-ui-swipe-ignore="y"`) on mobile, and flip sub-domains via `SidebarFlipTrack`.
   - Never apply `<ViewTransition>` blindly to every route: high-frequency Workbenches switch in **0ms**; low-frequency Consoles use directional `<ViewTransition>` (`NAV_STILL` in mobile drawers).
8. **Human-first data, cache & IME safety**: Never expose raw field keys or internal slugs to end users (use `DetailCard`/`DetailList`). Export one canonical TanStack Query hook per shared `queryKey`. Guard every custom Enter submit with `isImeComposing` (`lib/ime.ts`).

## 3. Installing via shadcn GitHub Registry

```bash
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-base        # Theme tokens, CJK font, core UI primitives
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-console     # ConsoleShell, AccountSwitcher, DataTable, FormLayout, DetailList, SignInShell
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-glass       # GlassPillGroup, FLOATING_SURFACE tiers, ProgressiveBlur, StatusCapsule
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-workbench   # Drawer, Dock, ResizeHandle, SplitDialog, SidebarFlipTrack, SidebarReopen, Carousel & extras
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-onboarding  # One-time narrative SlideFrame & RevealText
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-ai-kit      # AGENTS.md, SKILL.md, 6 reference modules & design-discipline.test.ts
```

## 4. Pre-Ship Verification Gate

1. **Automated checks**: `corepack yarn typecheck && corepack yarn lint && corepack yarn test && corepack yarn build`.
2. **Finished-screenshot defect hunt**: Render the real app across **Dark + Light × Desktop + Mobile** and inspect screenshots to actively hunt for visual defects — wrong visual center of gravity, overstuffed or barren areas, visual clutter, broken alignment/rhythm, clipping/wrapping bugs, colliding chrome/occlusion, and dark/light contrast fade-out (full 7-point checklist in [`references/06-craft-and-polish.md`](./references/06-craft-and-polish.md#7-pre-ship-verification-loop)). Fix every flaw you find and re-capture.
3. **User-seat review (mandatory)**: Step out of builder mode and interrogate every change:
   - **Every feature built**: Is it immediately intuitive? Can it be simpler? What friction or obstacles remain?
   - **Every sentence written**: Does it matter to the user's current task context? Is it truly necessary? Could any phrasing create doubt or hesitation?
