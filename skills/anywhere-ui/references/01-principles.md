# Layer 1 · Design Principles (设计原则)

Principles exist to resolve ambiguity when no concrete rule covers a screen. Every principle below sits on a **knife-edge between two equally destructive failure modes** — avoiding both is what gives Anywhere UI its calm authority.

---

## 1. Hierarchy Rises from Spacing → Tone → Type; Borders Are the Last Resort

- **Two bad extremes**:
  - *Box-inside-box clutter*: slapping `1px` borders around every card, avatar, icon badge, and nested block produces visual static where lines compete with content.
  - *Flat soup*: removing borders without establishing deliberate tonal steps or proximity spacing leaves controls floating in an unreadable gray fog.
- **Cognitive mechanism**: The human eye resolves Gestalt **proximity** and **luminance contrast** pre-attentively (in < 50ms) at near-zero cognitive cost, whereas crisp lines act as hard perceptual walls that force sequential scanning.
- **Four-step descending tool ladder** (stop as soon as the hierarchy reads clearly):
  1. **Spacing (Proximity)**: Group related rows tightly (`4–8px`) and separate distinct sections generously (`≥ 2×` inner spacing).
  2. **Monochrome tonal steps**: Step cleanly along the calibrated luminance ladder:
     - **Dark (default)**: `#000000` canvas → `#141414` card → `#191919` raised/popover → `#252525` hover/accent → `#262626` secondary.
     - **Light (first-class sibling)**: `#ffffff` canvas → `#f3f3f3` card → `#ececec` raised/muted → `#e4e4e4` hover/secondary (`oklch(0.92 0 0)` sidebar active pill on `#fafafa`).
  3. **Weight & luminance**: Differentiate primary vs secondary labels via `font-semibold (600)` / `font-medium (500)` / `font-normal (400)` and `text-foreground` / `text-foreground-secondary` / `text-muted-foreground` — never by shrinking body text down a step.
  4. **Hairline borders — strictly 3 permitted exceptions**:
     - ① Non-emphasized interactive boundaries (`Button variant="outline"`, `Input`, `Textarea`).
     - ② Structural seams between adjacent same-tone regions (e.g. sidebar edge, table header, hairline dividers inside a card or `DetailList`).
     - ③ Specular optical rims of Floating & Solid Glass surfaces (`GLASS_PILL_SURFACE`, `FLOATING_SURFACE`).
- **Hard baselines**:
  - Cards (`rounded-card bg-card`) are **borderless**.
  - Avatars (`UserAvatar`) are **borderless**.
  - Standalone icons (empty states, result blocks, hero spots) **never** sit inside gray circle/square boxes (`rounded-full bg-surface-raised`); render crisp bare stroke icons (`size-6`–`size-8 stroke-[1.5]`).
  - Icon-only action buttons (table row actions, copy, pagination, mobile drawer trigger) use borderless `Button variant="ghost"`.

---

## 2. Neutral Surfaces Carry the Weight; Color Operates on a Strict Quota

- **Two bad extremes**:
  - *Rainbow SaaS carnival*: colored hero banners, tinted primary buttons, and pastel badges dilute urgency until actual errors vanish into noise.
  - *Sterile lifeless monochrome*: stripping every cue makes live connection status, warnings, and concurrent workspaces impossible to scan at a glance.
- **The 95 / 5 Color Quota**:
  - **95% pure neutral monochrome**: Pure black `#000000` (zero blue/purple tint) is the default dark canvas; pure white `#ffffff` is an independently calibrated first-class light theme (every muted ink keeps ≥ 4.5:1 contrast across all surfaces up to `--secondary`).
  - **One primary emphasis**: The sole primary CTA uses inverted high-contrast monochrome (`bg-foreground text-background`, `variant="default"`). Allow **at most 1 filled `default` primary button** per screen or dialog.
  - **3 strictly rationed chromatic passes** (minimal surface area only):
    1. **Real semantic status**: `--success` (green), `--warning` (amber), `--destructive` (red) — reserved for live status text, tiny badges, and destructive confirmations.
    2. **Multi-entity differentiation**: 8-series categorical chart palette (`--series-1..8`, never cycled within one chart) and 16-color small indicator dots (`--series-1..16`, `size-2`–`size-2.5` dots, never full colored card borders).
    3. **Restrained public Hero accents**: Subtle low-saturation metallic gradients (`--silver`, `--gold`, `--gradient-connect`) strictly on public landing hero headlines.
- **Step-1-only marketing rule**: Explanatory pitch copy and decorative hero flourishes belong **exclusively** on entry pages and Step 1. Once a user enters an operational workflow, modal, or Step 2 of onboarding, marketing copy exits immediately.

### Brand Wordmark Philosophy (Soul Anchor Inside Monochrome Chrome)

Inside a deliberately quiet monochrome interface, the **Wordmark** is the primary vessel that carries a product's distinct character and soul.

- **Guide every product to craft its own bespoke Wordmark**: Never treat the starter template's fallback text as final shipping branding. Each new product should design a unique Wordmark tailored to its domain and temperament — whether a bespoke SVG logotype, a custom emblem + wordmark lockup, or distinctive letterforms and proportions.
- **What Anywhere UI governs (shell boundaries only)**:
  1. **Single-ink `currentColor` fidelity**: Must read sharply at full contrast on both pure `#000000` and pure `#ffffff` without relying on gradients or drop shadows.
  2. **Multi-scale clarity**: Remains balanced both at compact top-bar / sidebar scale (`size="sm"`) and entry/welcome hero scale (`size="lg"`).
  3. **Hover-free chrome**: Never paints a hover or selected pill background (`hover:bg-sidebar-accent` is forbidden on the top sidebar wordmark). Clicking remains interactive with a clean `focus-visible` ring.
  4. **Standalone mobile sibling**: In narrow top bars (`CollapsedNavBar`), sits beside — never wrapped inside — the sidebar expand button.
  5. **Zero clipping**: Never wrap `<BrandMark>` in `truncate` or `overflow-hidden` containers; preserve `shrink-0 whitespace-nowrap`.
  6. **Adaptive favicons**: Pair the wordmark with an adaptive `favicon.svg` (inline `prefers-color-scheme`) plus dark/light PNG fallbacks.

---

## 3. Choose the Density State Before Drawing One Pixel

| Dimension | High-Frequency Workbench (作业态) | Low-Frequency Console / Decision (决策态) |
| --- | --- | --- |
| **Typical screens** | Main workspace, live threads, file/terminal/inspector shells | Account home, profile, billing/plans, settings, sign-in, onboarding |
| **Viewport model** | Fixed-height persistent shell (`h-dvh overflow-hidden`); independent pane scrollers | Natural document scroll (`max-w-3xl`–`max-w-5xl`) or centered single-column focus |
| **Chrome density** | Quiet persistent rails, draggable widths, floating glass actions, keyboard shortcuts first | Generous breathing room, 1 decision per screen, gated progressive disclosure |
| **Route switching** | **0ms instant switch** (zero page-transition delay or ghosting) | Restrained directional `<ViewTransition>` (`console-enter`, `page-rise`, `nav-forward/back`) |

Mixing these two states causes immediate friction: a console cluttered with persistent split-docks feels stressful, while a workbench with 360ms page animations feels sluggish on the tenth switch per minute.

---

## 4. Intuition Over Teaching, Honesty Over Flattery

- **Two bad extremes**:
  - *Wall-of-text tutorials*: compensating for broken navigation with multi-sentence helper callouts nobody reads.
  - *Silent ambiguity*: hiding failures inside empty states, labelling destructive buttons "OK", or disguising security trade-offs behind marketing buzzwords.
- **Operational rules**:
  - **Direct signposts over prose**: When a setting lives in another scope (e.g. device-level vs workspace-level), place a one-click jump link in `SplitDialog`'s `navFooter` rather than explaining how to navigate there.
  - **Strict tri-state separation**: **Loading**, **Failed**, and **Genuinely Empty** are three distinct UI states. Never camouflage a network/permission error as "No items found".
  - **Plain-language trade-offs**: For security, privacy, billing, or visual performance choices, calmly state *convenience vs cost* on equal footing; move cryptographic or protocol internals into help documentation.
  - **Precise verbs & 3-part destructive confirmation**: Ban vague button labels ("OK", "Submit", "Confirm"). Every irreversible confirmation must state: ① what happens, ② what stays unaffected, and ③ whether it can be undone.

---

## 5. Shared Soul Across Platforms, Physical Honesty, Performance Is Taste

- **Shared soul**: Every platform shares the exact tonal ladder, CJK/Latin typography feel, two-tier continuous corner & concentric circle rhythm, borderless card discipline, calm copywriting voice, and critically damped motion physics.
- **Physical honesty per platform**:
  - Native iOS / macOS / Android shells render real optical refraction where OS APIs provide it; **Web** uses high-clarity, low-cost **Floating & Solid Glass** calibrated for compositor speed (never heavy fake SVG refraction filters that drop frames).
  - Desktop leverages keyboard shortcuts, right-click context menus (`WebContextMenuHost` / native Electron menus), edge drag resizing, and OS window safe areas.
  - Mobile never relies on `:hover`, respects `dvh` / `safe-area-inset-*`, places primary actions in the thumb zone, and uses native-feeling swipeable `Drawer` sheets.
- **Performance is visual polish**: Layout shift (CLS > 0), frame drops during scroll, unreadable contrast when a window loses focus, or ignored `prefers-reduced-motion` preferences are design defects — never "just engineering details".
