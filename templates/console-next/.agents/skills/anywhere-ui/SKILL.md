---
name: anywhere-ui
description: Six-layer design system rules, Floating & Solid Glass materials, complete sidebar & 5-category page-flip architecture, typography, motion, craft guardrails, and shadcn registry usage for Anywhere Labs web consoles and workbenches.
---

# Anywhere UI v2 Design System

Use this skill whenever designing, building, or reviewing web interfaces styled with **Anywhere UI** (Next.js + Tailwind CSS v4 + Base UI + shadcn). Full bilingual specification: `docs/design-system.md` (中文) / `docs/design-system.en.md` (English).

## 1. Six-Layer Decision Router (Load On Demand)

Hard machine-checkable invariants are enforced automatically by `tests/design-discipline.test.ts`. Load the specific reference module below whenever your task requires aesthetic judgment, layout trade-offs, material choices, or interaction craft:

| Layer | Reference Module | Load When Working On |
| --- | --- | --- |
| **1 · Principles** | [`references/01-principles.md`](./references/01-principles.md) | New screen kickoff, color quota, borderless discipline, density mode (Workbench vs Console), brand Wordmark boundaries |
| **2 · Layout** | [`references/02-layout.md`](./references/02-layout.md) | Page archetypes, 3-column workbench, resizable offcanvas sidebar, `SidebarFlipTrack`, adaptive `Dock`, `SplitDialog`, Z-axis layers, OS safe areas |
| **3 · Content** | [`references/03-content.md`](./references/03-content.md) | 6-step type scale, CJK/Latin mix, `DetailCard`/`DetailList`, copywriting tone, tri-state copy (loading/empty/error), bilingual wrapping |
| **4 · Components & Glass** | [`references/04-components-and-solid-glass.md`](./references/04-components-and-solid-glass.md) | 4-tier Floating & Solid Glass, Desktop translucent sidebar, 8 overlay types, control hierarchy, two-tier `corner-shape` & concentric math |
| **5 · Motion** | [`references/05-motion.md`](./references/05-motion.md) | 2×2 motion matrix, 5-category page-flip timing (0ms Workbench vs Console `<ViewTransition>`), `DOCK_EASE`, scroll-driven animations, reduced motion |
| **6 · Craft & Polish** | [`references/06-craft-and-polish.md`](./references/06-craft-and-polish.md) | Final review, optical alignment, IME Enter guard, Chrome 144 / iOS WebKit / Backdrop Root defenses, dark & light visual verification |

## 2. Non-Negotiable Redlines (Always Active)

1. **Monochrome load-bearing, semantic tokens only**: 95% pure monochrome (`#000000`/`#141414`/`#191919`/`#252525` dark default; `#ffffff`/`#f3f3f3`/`#ececec`/`#e4e4e4` first-class light). Zero hard-coded hex colors or raw Tailwind palette colors (`bg-blue-500`) in `.tsx`.
2. **Borderless baseline**: Cards (`rounded-card bg-card`), avatars, theme tiles, and standalone icons are borderless (never box lone icons inside gray circles); icon-only buttons use `variant="ghost"`. Borders appear only on wireframe `outline` controls/inputs, same-tone seams, and floating glass rims.
3. **Bespoke Wordmark slot**: Every product must design its own distinctive Wordmark in `components/brand-wordmark.tsx` (`BrandMark`). The shell requires only crisp `currentColor` legibility on pure black and white, zero hover/selected background, standalone separation from the mobile drawer trigger, and zero `truncate`/`overflow-hidden` clipping.
4. **Strict 6-step type scale & mixed typography**: Only `12px` (`text-xs`, meta only), `14px` (`text-sm`), `15px` (`text-reading`, auto `16px` on iOS), `16px` (`text-base`), `18px` (`text-lg`), and `24px` (`text-2xl`) — no arbitrary `text-[11px]`/`text-[13px]`. CJK uses self-hosted CJK-only `HarmonyOS Sans SC`; Latin/digits stay on native `SF Pro` / `Segoe UI` with `tabular-nums`.
5. **Two-tier corners & concentricity**: Multi-line containers use `corner-shape: superellipse(1.35)` (`rounded-card` ≈ 31.2px); circles & single-line pills (`[class*="rounded-full"]`, never `[class*="-full"]`) stay strictly `corner-shape: round`. Register `card` and `reading` in `extendTailwindMerge` (`lib/utils.ts`).
6. **Floating & Solid Glass boundaries**: Never put `backdrop-blur` on flat document cards, tables, or routine modals/menus (`bg-popover`). Reserve 4-tier glass strictly for floating toolbar pills (`GlassPillGroup`), docked work surfaces (`FLOATING_SURFACE`), attached trays/decision cards, and 3-scale top `ProgressiveBlur` (bottom edges keep zero blur). Never put `opacity < 1` or `transform` on a `ProgressiveBlur` ancestor.
7. **Complete sidebar & 5-category page flips**:
   - Sidebars fold to `0px` (`collapsible="offcanvas"`) with floating `SidebarReopen` (no permanent 48px icon rail), resize via `ResizeHandle`, use swipeable `Drawer` with `data-base-ui-swipe-ignore="y"` on mobile, and flip sub-domains via `SidebarFlipTrack` (240ms + `retained` + `inert` + preserved scroll).
   - Never apply `<ViewTransition>` blindly to every route: high-frequency Workbenches switch in **0ms**; low-frequency Consoles use directional `<ViewTransition>` (`NAV_STILL` inside mobile drawers).
8. **Human-first copy & cache safety**: Never expose raw field keys or technical slugs to end users (use `DetailCard`/`DetailList`). Export one canonical TanStack Query hook per shared `queryKey`. Guard custom Enter submit with `isImeComposing` (`isComposing || keyCode === 229`).

## 3. Installing via shadcn GitHub Registry

```bash
# Core theme tokens, CJK HarmonyOS Sans SC, and pill/G2 UI primitives
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-base

# Full Console kit (ConsoleShell, AccountSwitcher, DataTable, FormLayout, DetailList, SignInShell)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-console

# Floating & Solid Glass kit (GlassPillGroup, FLOATING_SURFACE tiers, ProgressiveBlur, StatusCapsule)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-glass

# Workbench layout kit (Drawer, Dock, ResizeHandle, SplitDialog, SidebarFlipTrack, SidebarReopen, Carousel, WebContextMenuHost, Card/Collapsible/Empty/HoverCard/Item/Progress/VirtualList)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-workbench

# One-time narrative onboarding slide kit (SlideFrame, RevealText, onboarding.css)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-onboarding

# AI guardrails (AGENTS.md + SKILL.md + 6 reference modules + design-discipline.test.ts)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-ai-kit
```

## 4. Verification Gate Before Declaring Done

1. Run `corepack yarn typecheck && corepack yarn lint && corepack yarn test && corepack yarn build`.
2. Inspect live rendered screens across **Dark + Light × Desktop + Mobile** (never declare visual completion from code or tests alone).
