# Anywhere UI Console & Workbench — Agent Guidelines

This project was scaffolded with **Anywhere UI v2** (Next.js 16 + Tailwind CSS v4 + Base UI + shadcn + TanStack Query).

Read [`.agents/skills/anywhere-ui/SKILL.md`](./.agents/skills/anywhere-ui/SKILL.md) (and load the matching deep module under `.agents/skills/anywhere-ui/references/01..06-*.md`) before adding or modifying UI components.

## Customization & Business Integration Points

1. `lib/config.ts`: Set `brandName`, `description`, `defaultLocale`, and `enableAdminConsole`.
2. `components/brand-wordmark.tsx`: Replace the starter fallback in `BrandMark` with your product's own bespoke monochrome Wordmark (custom SVG logotype, symbol + wordmark lockup, or distinctive lettering calibrated for pure `#000000` / `#ffffff`).
3. `lib/session.ts`: Implement `AuthAdapter` against your backend auth API / OIDC BFF and replace `export const authAdapter`.
4. `lib/items-store.ts`: Replace demo queries/mutations with your real API client (and add domain routes under `app/account/`, `app/admin/`, or `app/workbench/`).

## Design Guardrails (Verified by `tests/design-discipline.test.ts`)

- **Semantic color tokens only**: no hard-coded hex colors or raw Tailwind palette classes (`bg-blue-500`, etc.) in `.tsx` files (except `viewport.themeColor` in `app/layout.tsx`).
- **Strict 6-step type scale & typography**: `12px`/`14px`/`15px` (`text-reading`)/`16px`/`18px`/`24px` only — no arbitrary `text-[11px]`/`text-[13px]` sizes (tiny avatar initials exempt). CJK uses self-hosted `"HarmonyOS Sans SC"` ahead of native `"SF Pro"` / `"Segoe UI"`.
- **Two-tier corners & `cn()` merging**: multi-line containers use `corner-shape: superellipse(1.35)` (`rounded-card`); circles and single-line pills (`[class*="rounded-full"]`, never `[class*="-full"]`) stay strictly `corner-shape: round`. Keep `extendTailwindMerge` in `lib/utils.ts`.
- **Borderless discipline**: cards (`rounded-card bg-card`), theme tiles, avatars, standalone icons (no gray circle box), and icon-only buttons (`variant="ghost"`).
- **Floating & Solid Glass**: flat cards and routine modals/menus stay opaque; reserve glass strictly for `GlassPillGroup`, `FLOATING_SURFACE` tiers, `StatusCapsule`, and top `ProgressiveBlur` (bottom edges keep zero blur).
- **Wordmark & mobile top bar**: sidebar wordmark (`SectionSwitcher`) never paints a hover background; mobile `CollapsedNavBar` keeps the sidebar trigger separate from `<BrandMark>`; never wrap `<BrandMark>` in `truncate`/`overflow-hidden`.
- **Sidebar & 5-category page flips**: offcanvas `0px` collapse with `SidebarReopen`, `SidebarFlipTrack`, adaptive `Dock`, `SplitDialog`, `Carousel`, and `SlideFrame`. High-frequency Workbenches switch in **0ms** (`PageTransition disabled`); low-frequency Consoles use directional `<ViewTransition>` (`NAV_STILL` in mobile drawers).
- **IME, copy & query safety**: guard custom Enter submits with `isImeComposing`; never expose raw technical keys to end users (`DetailCard`/`DetailList`); export one canonical TanStack Query hook per shared `queryKey`; keep `en` and `zh-CN` in exact parity (`tests/i18n.test.ts`).

## Adding More Anywhere UI Components

```bash
npx shadcn@latest add anywhere-labs/anywhere-ui/<component>
```

## Verification

```bash
corepack yarn typecheck && corepack yarn lint && corepack yarn test && corepack yarn build
```
