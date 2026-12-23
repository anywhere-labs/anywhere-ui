# Anywhere UI — Agent Working Guide

This repository is the **single source of truth** for the **Anywhere UI v2** web design system, shadcn Source Registry, and Next.js starter template (`templates/console-next/`).

## Repository Layout

| Path | Role |
| --- | --- |
| `docs/design-system.md` & `docs/design-system.en.md` | Authoritative bilingual Anywhere UI v2 6-layer specification (principles, layout & sidebar, content, components & Floating/Solid Glass, motion & 5-category page flips, craft & guardrails). |
| `docs/email-design.md` & `docs/email-design.en.md` | Authoritative bilingual Anywhere Email transactional specification (`#000000`/`#141414` dark-first card, `@3x` wordmark PNGs, stacked copy, exact `UTC+8` expiry). |
| `templates/console-next/` | **Canonical source of truth** for tokens, UI primitives, Glass & Workbench suites, Onboarding slides, Console components, live `/account/gallery` + `/workbench` showcases, and guardrails. Always edit here first. |
| `skills/anywhere-ui/` | Canonical reusable AI Agent Skill (`SKILL.md` concise router + `references/01..06-*.md` deep modules). Synced to `templates/console-next/.agents/skills/anywhere-ui/` and `registry/bundles/files/` by `scripts/sync-registry.mjs`. |
| `registry.json` & `registry/*/registry.json` | shadcn Source Registry manifests (`npx shadcn@latest add anywhere-labs/anywhere-ui/<item>`). |
| `registry/*/files/` | Synced copies of canonical files for shadcn Registry builds. Never hand-edit without running `node scripts/sync-registry.mjs`. |
| `packages/create-anywhere-app/` | Zero-dependency Node ESM scaffold CLI (`npx github:anywhere-labs/anywhere-ui <dir>`). |
| `scripts/sync-registry.mjs` | Syncs canonical files from `templates/console-next/` and `skills/` into `registry/` (`--check` fails CI on drift). |

## Core Design System Invariants (Do Not Regress)

Read [`skills/anywhere-ui/SKILL.md`](./skills/anywhere-ui/SKILL.md) (and the relevant module under `skills/anywhere-ui/references/`) before making UI changes. Key invariants enforced by `templates/console-next/tests/design-discipline.test.ts`:

1. **Semantic tokens only**: zero hard-coded hex colors or raw Tailwind palette classes (`bg-blue-500`, etc.) in `.tsx` files (except `viewport.themeColor` in `app/layout.tsx`).
2. **Pure monochrome dark-first palette**: `#000000` canvas, `#141414` borderless cards, `#ffffff` light canvas, `#f3f3f3` light cards, `oklch(0.92 0 0)` light sidebar active pill, 8-series chart palette + 16-color entity dots (`--series-1..16`).
3. **Typography**: Strict 6-step type scale (`12/14/15/16/18/24px`, zero arbitrary font sizes except tiny avatar initials). CJK-only `"HarmonyOS Sans SC"` ahead of native `"SF Pro"` / `"Segoe UI"`, `tabular-nums` for human-readable numbers, `font-mono` strictly for machine identifiers.
4. **Two-tier corner geometry & `extendTailwindMerge`**:
   - Multi-line containers (`rounded-xl`..`rounded-card`): `corner-shape: superellipse(1.35)` with `--radius: 0.75rem`, `--radius-card-max: 32px`.
   - Circles & single-line pills (`[class*="rounded-full"]`, never `[class*="-full"]`): strictly `corner-shape: round`.
   - `lib/utils.ts` registers `card` and `reading`/`display`/`heading` in `extendTailwindMerge`.
5. **Bespoke Wordmark slot (`BrandMark`)**: Every product designs its own bespoke Wordmark in `components/brand-wordmark.tsx`. Shell invariants: `currentColor` crisp on pure black/white, hover-free top sidebar wordmark, standalone mobile drawer trigger in `CollapsedNavBar`, never wrapped in `truncate`/`overflow-hidden`.
6. **Floating & Solid Glass (4 tiers)**: Flat document cards and routine dialogs/menus stay opaque; reserve glass strictly for `GlassPillGroup`, `FLOATING_SURFACE` tiers, `StatusCapsule`, and 3-scale top `ProgressiveBlur` (bottom edges keep zero blur). Never isolate `ProgressiveBlur` inside an `opacity < 1` or `transform` ancestor.
7. **Complete sidebar & 5-category page flips**: Offcanvas `0px` collapse with `SidebarReopen`, `ResizeHandle`, mobile swipeable `Drawer` (`data-base-ui-swipe-ignore="y"`), `SidebarFlipTrack` (240ms + `retained` + `inert` + scroll preservation), `Dock` (push ↔ overlay sharing 1 React tree → mobile `Drawer`), `SplitDialog`, `Carousel`, and one-time `SlideFrame`. Workbench switches in **0ms**; Console uses directional `<ViewTransition>` (`NAV_STILL` in mobile drawers).
8. **Craft & guardrails**: Chrome 144 `overscroll-behavior` safety, Chromium root `overscroll-behavior: contain` (preserving macOS `scrollBounce`), IME-safe Enter (`isImeComposing`), `DetailCard`/`DetailList` human-first copy, canonical TanStack Query hooks, and non-vacuous file-scanning tests (`scanned > 0`).

## Verification Before Pushing

1. Never commit lockfiles (`yarn.lock`, `package-lock.json`, `pnpm-lock.yaml`).
2. After editing `templates/console-next/` or `skills/`:
   - `node scripts/sync-registry.mjs`
   - `node scripts/sync-registry.mjs --check`
   - `npx --yes shadcn@latest registry validate ./registry.json`
   - `node --test packages/create-anywhere-app/test/cli.test.mjs`
   - Inside `templates/console-next/`: `corepack yarn typecheck && corepack yarn lint && corepack yarn test && corepack yarn build`.
3. Keep `README.md` / `README.en.md` and `docs/design-system.md` / `docs/design-system.en.md` in sync.

## Writing

Use [writing](.agents/skills/writing/SKILL.md) for announcements and release notes, [ux-writing](.agents/skills/ux-writing/SKILL.md) for interface text and user help, and [tech-writing](.agents/skills/tech-writing/SKILL.md) for developer guides and reference material.
