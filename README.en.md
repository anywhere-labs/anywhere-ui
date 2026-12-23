# Anywhere UI v2

**English** · [简体中文](./README.md)

**Anywhere UI v2** is Anywhere Labs' six-layer web design system, public shadcn GitHub Source Registry, and one-click console & workbench starter. It delivers a monochrome dark-first palette, **Floating & Solid Glass** materials, a complete offcanvas/flip sidebar & **5-category page-flip architecture**, live interactive **Component Gallery** (`/account/gallery`) and fixed-viewport **Workbench** (`/workbench`) demos, plus a modular 6-layer AI Agent Skill and automated design guardrails.

## One-Click Project Scaffold

Run directly with zero global installation:

```bash
npx github:anywhere-labs/anywhere-ui my-workspace
```

Or pass flags non-interactively:

```bash
npx github:anywhere-labs/anywhere-ui my-workspace \
  --brand "My Workspace" \
  --locale en \
  --yes
```

Available flags:

| Flag | Description |
| --- | --- |
| `--brand <name>` | Brand title & default wordmark slot label (default: `"My Workspace"`) |
| `--slug <name>` | `package.json` name (defaults to directory basename) |
| `--locale <en\|zh-CN>` | Fallback locale (browser still auto-detects `zh-CN` / `en`) |
| `--no-admin` | Omit `/admin` routes for a streamlined starter |
| `--no-install` | Skip running `corepack yarn install` |
| `--no-git` | Skip running `git init` |
| `-y, --yes` | Skip interactive prompts |

### Customize Brand & Connect Your Backend (4 Files)

The scaffolded project runs out of the box (`corepack yarn dev`) with an account console, interactive `/account/gallery`, live `/workbench` demo, and CRUD store. Customize:

1. **`lib/config.ts`** — brand name, description, default locale, and feature flags.
2. **`components/brand-wordmark.tsx`** — replace the starter `BrandMark` fallback with your product's own bespoke monochrome Wordmark (custom SVG logotype, symbol + wordmark lockup, or distinctive lettering).
3. **`lib/session.ts`** — implement `AuthAdapter` against your auth backend (cookie session, OIDC BFF, etc.).
4. **`lib/items-store.ts`** — replace the demo CRUD/settings store with your real API client.

---

## Install Into an Existing Next.js App (shadcn GitHub Registry)

```bash
# Core theme tokens, CJK-only HarmonyOS Sans SC, and pill/G2 UI primitives
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-base

# Full console kit (ConsoleShell, AccountSwitcher, DataTable, FormLayout, DetailList, SignInShell)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-console

# Floating & Solid Glass kit (GlassPillGroup, FLOATING_SURFACE tiers, ProgressiveBlur, StatusCapsule)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-glass

# Workbench layout kit (Drawer, Dock, ResizeHandle, SplitDialog, ResizableSplitPane, SidebarFlipTrack, SidebarReopen, Carousel, WebContextMenuHost, DropInsertionLine, Card, Collapsible, Empty, HoverCard, Item, Progress, VirtualList)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-workbench

# One-time narrative onboarding slide kit (SlideFrame, RevealText, onboarding.css)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-onboarding

# 6-layer AI guardrails (AGENTS.md + SKILL.md + 6 reference modules + design-discipline.test.ts)
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-ai-kit

# Individual components
npx shadcn@latest add anywhere-labs/anywhere-ui/glass-pill
npx shadcn@latest add anywhere-labs/anywhere-ui/progressive-blur
npx shadcn@latest add anywhere-labs/anywhere-ui/status-capsule
npx shadcn@latest add anywhere-labs/anywhere-ui/dock
npx shadcn@latest add anywhere-labs/anywhere-ui/split-dialog
npx shadcn@latest add anywhere-labs/anywhere-ui/sidebar-flip-track
npx shadcn@latest add anywhere-labs/anywhere-ui/carousel
```

Browse all items:

```bash
npx shadcn@latest list anywhere-labs/anywhere-ui
```

---

## Six-Layer Design System Highlights

Full bilingual specification in [`docs/design-system.en.md`](./docs/design-system.en.md) (中文版 [`docs/design-system.md`](./docs/design-system.md)), with the modular AI Agent Skill in [`skills/anywhere-ui/SKILL.md`](./skills/anywhere-ui/SKILL.md) and `skills/anywhere-ui/references/01..06-*.md`:

- **Layer 1 · Principles**: Hierarchy from spacing → tone → typography, borders as last resort; 95% pure monochrome load-bearing + rationed color quota (8 chart series + 16 entity dots); bespoke product `BrandMark` soul anchor; density mode first (Workbench vs Console).
- **Layer 2 · Layout, Complete Sidebar & 5-Category Page Flips**: Strict separation of Workbench, Console, and Focused Flow; offcanvas `0px` sidebar with floating Solid Glass `SidebarReopen`, draggable `ResizeHandle`, mobile swipeable `Drawer` (`data-base-ui-swipe-ignore="y"`), `.sidebar-scroll-fade`, and Desktop native translucent sidebar tokens; 3-state adaptive `Dock` (`push` ↔ `overlay` sharing one React subtree → mobile `Drawer`); `SplitDialog` dual-mode settings.
- **Layer 3 · Content & Typography**: Strict 6-step type scale (`12/14/15/16/18/24px`, iOS 16px focus-zoom prevention, zero arbitrary font sizes) + 3 weights; CJK-only self-hosted **HarmonyOS Sans SC** ahead of native **SF Pro / Segoe UI**; `tabular-nums` for human values; `DetailCard`/`DetailList` hiding raw technical keys.
- **Layer 4 · Components & 4-Tier Floating/Solid Glass**: Flat cards and routine dialogs/menus remain opaque; calibrated glass powers Tier 1 `GlassPillGroup`/`StatusCapsule`, Tier 2 `FLOATING_SURFACE`, Tier 3 trays & elevated decision cards, and Tier 4 3-scale `ProgressiveBlur` (0→16px scroll reveal on top, zero blur on bottom); two-tier `corner-shape` (`superellipse(1.35)` + strictly `round` pills) and concentric radius math.
- **Layer 5 · Motion & 5-Category Flip Calibration**: 2×2 frequency × spatial matrix; critically damped `DOCK_EASE = cubic-bezier(0.32, 0.72, 0, 1)` with zero overshoot; 0ms Workbench switches, directional Console `<ViewTransition>`, 240ms `SidebarFlipTrack` with `retained` exit preservation, `Carousel` expand-all, and one-time `SlideFrame` + `RevealText`.
- **Layer 6 · Craft & Automated Guardrails**: IME-safe Enter (`isImeComposing`), Chrome 144 `overscroll-behavior` & Chromium macOS `scrollBounce` defenses, Backdrop Root protection, `extendTailwindMerge`, and non-vacuous static discipline tests.

## Repository Layout & Local Checks

| Path | Purpose |
| --- | --- |
| `docs/design-system.md` | Authoritative 6-layer bilingual design spec (`design-system.en.md` for English) |
| `docs/email-design.md` | Transactional dark-first bilingual email spec (`email-design.en.md` for English) |
| `templates/console-next/` | Canonical Next.js 16 starter (with live `/account/gallery` & `/workbench` showcases) |
| `registry.json` & `registry/` | shadcn Source Registry manifests and synced source files |
| `packages/create-anywhere-app/` | Zero-dependency Node ESM scaffold CLI and tests |
| `skills/anywhere-ui/` | Concise router `SKILL.md` + `references/01..06-*.md` 6-layer modules |
| `scripts/sync-registry.mjs` | Syncs canonical template & skill files into `registry/` (`--check` in CI) |

```bash
node scripts/sync-registry.mjs --check
npx --yes shadcn@latest registry validate ./registry.json
node --test packages/create-anywhere-app/test/cli.test.mjs
```
