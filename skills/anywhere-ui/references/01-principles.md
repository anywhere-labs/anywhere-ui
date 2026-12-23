# Layer 1 · Design Principles (设计原则)

**Purpose**: Resolve ambiguity when no concrete rule covers a screen. Each principle holds the knife-edge between two equally damaging failure modes so interfaces feel calm, clear, and effortless rather than either noisy or barren.

---

## 1. Hierarchy Rises from Spacing → Tone → Type; Borders Are the Last Resort

- **Two bad extremes**:
  - *Box-inside-box clutter*: putting `1px` borders around every card, avatar, icon badge, and nested block creates visual static where lines compete with content.
  - *Flat soup*: removing borders without deliberate tonal steps or spacing leaves controls floating in an unreadable fog.
- **Why this works**: Human vision parses Gestalt **proximity** and **luminance contrast** pre-attentively (before conscious scanning), whereas crisp lines act as perceptual walls that force sequential reading.
- **Four-step descending ladder** (stop as soon as hierarchy reads cleanly):
  1. **Spacing (Proximity)**: Keep related rows tight (`4–8px`) and separate distinct sections by at least `2×` the inner gap.
  2. **Pure monochrome tonal ladder**:
     - **Dark (default `.dark`)**: `#000000` canvas → `#141414` card → `#191919` raised/popover → `#252525` hover/accent → `#262626` secondary.
     - **Light (first-class `:root`)**: `#ffffff` canvas → `#f3f3f3` card → `#ececec` raised/muted → `#e4e4e4` hover/secondary (`oklch(0.92 0 0)` sidebar active pill on `oklch(0.985 0 0)`).
  3. **Weight & luminance**: Express hierarchy via `font-semibold (600)` / `font-medium (500)` / `font-normal (400)` and `text-foreground` / `text-foreground-secondary` / `text-muted-foreground` — never by shrinking readable body copy down a size step.
  4. **Borders — strictly 3 permitted exceptions**:
     - ① Non-emphasized interactive boundaries (`Button variant="outline"`, `Input`, `Textarea`).
     - ② Structural seams between adjacent same-tone regions (sidebar seam, table header, `10%` hairline row dividers inside a card or `DetailList`).
     - ③ Specular optical rims of Floating & Solid Glass chrome (`GLASS_PILL_SURFACE`, `FLOATING_SURFACE`).
- **Hard baselines**: Cards (`rounded-card bg-card`) and avatars (`UserAvatar`) are borderless. Standalone icons (empty states, result blocks) never sit inside gray circles or boxes — render bare stroke icons (`size-6`–`size-8 stroke-[1.5]`). Icon-only action buttons use borderless `Button variant="ghost"`.

---

## 2. Neutral Surfaces Carry the Weight; Color Operates on a Strict Quota

- **Two bad extremes**:
  - *Rainbow SaaS carnival*: colored banners, tinted primary buttons, and pastel badges dilute urgency until real errors blend into noise.
  - *Sterile monochrome*: removing every chromatic cue makes live connection states, warnings, and concurrent entities hard to scan.
- **The 95 / 5 surface-area target**:
  - **~95% pure neutral monochrome**: Pure black `#000000` (zero blue/purple cast) by default; independently calibrated `#ffffff` light mode keeping muted ink ≥ 4.5:1 across all surfaces up to `--secondary`.
  - **Single primary emphasis**: High-contrast inverted pill (`bg-foreground text-background`, `variant="default"`). Allow **at most 1 filled `default` primary CTA** per screen or dialog.
  - **3 strictly rationed chromatic passes** (minimal area only):
    1. **Real semantic status**: `--success`, `--warning`, `--destructive` for live state text, small badges, and destructive confirmations.
    2. **Multi-entity differentiation**: 8-series categorical chart palette (`--series-1..8` + `--series-other`, never cycled in one chart) and 16-color small indicator dots (`--series-1..16`, `size-2`–`size-2.5` dots, never colored card outlines).
    3. **Restrained public Hero accents**: Subtle low-saturation metallic gradients (`--silver`, `--gold`, `--gradient-connect`) strictly on public landing hero headlines.
- **Step-1-only marketing rule**: Pitch copy and hero flourishes belong exclusively on entry surfaces and Step 1; they exit immediately once the user enters operational steps, modals, or Step 2 of onboarding.

### Brand Wordmark Philosophy (Soul Anchor Inside Monochrome Chrome)

In a quiet monochrome interface, the **Wordmark** is the signature vessel carrying a product's unique character.

- **Design a bespoke Wordmark for every product**: Never ship the starter fallback text as final branding. Replace `components/brand-wordmark.tsx` (`BrandMark`) with a Wordmark crafted for your product — custom SVG logotype, symbol + wordmark lockup, or distinctive letterforms and proportions.
- **What Anywhere UI governs (shell boundaries only)**:
  1. Single-ink `currentColor` legibility on pure `#000000` and pure `#ffffff` without relying on gradients or drop shadows.
  2. Optical clarity at both compact chrome scale (`size="sm"`) and welcome/hero scale (`size="lg"`).
  3. Zero hover or selected pill background in sidebars/top bars (`hover:bg-sidebar-accent` forbidden; keep `focus-visible`).
  4. Placed beside — never inside — the mobile drawer trigger in `CollapsedNavBar`.
  5. Never wrapped in `truncate` or `overflow-hidden` (`shrink-0 whitespace-nowrap`).
  6. Paired with an adaptive `favicon.svg` (`prefers-color-scheme`) plus dark/light PNGs.

---

## 3. Choose the Density Mode Before Drawing One Pixel

| Dimension | High-Frequency Workbench (作业态) | Low-Frequency Console / Decision (决策态) |
| --- | --- | --- |
| **Typical screens** | Main workspace, live threads, editors, terminals, inspectors | Account home, profile, billing/plans, settings, sign-in, onboarding |
| **Viewport model** | Fixed-height shell (`h-dvh overflow-hidden`); independent pane scrollers | Natural document scroll (`max-w-3xl`–`max-w-5xl`) or centered single column |
| **Chrome density** | Quiet persistent rails, draggable widths, floating glass actions, shortcuts first | Generous breathing room, 1 decision per screen, gated progressive disclosure |
| **Route switching** | **0ms instant cut** (zero delay or ghosting) | Restrained directional `<ViewTransition>` |

Mixing these modes hurts immediately: a console packed with split-docks feels stressful, while a workbench with 360ms page animations feels sluggish by the tenth switch per minute.

---

## 4. Intuition Over Instruction, Honesty Over Flattery

- **Two bad extremes**:
  - *Instructional band-aids*: writing helper paragraphs to compensate for unintuitive controls or confusing navigation.
  - *Silent ambiguity*: hiding failures inside empty states, labelling destructive buttons "OK", or disguising trade-offs behind marketing fluff.
- **User-seat self-interrogation (mandatory after building any feature or writing any copy)**:
  Building a feature or drafting a sentence is never finished on the first pass. Step out of builder mode into a first-time user's seat and interrogate both:
  - **Every feature**: Does using it feel immediately intuitive? Is it as simple as it can be? Where do hidden obstacles or friction still lurk?
  - **Every sentence**: Does it matter to the user's current task context? Is it truly necessary? Could any phrase create doubt or hesitation? *(See concrete Before/After copy examples in [`03-content.md`](./03-content.md#4-copywriting-discipline).)*

| Friction Signal (After Building a Feature) | Ask Yourself | Better Outcome |
| --- | --- | --- |
| Explaining *where* a related setting lives in prose | Why make them hunt for it? | Put a one-click jump signpost in `SplitDialog`'s `navFooter`. |
| Extra "Save" button on a simple preference toggle | Does this actually need batch review? | Apply immediately via `Switch` and remove the Save step. |
| Exposing internal architecture (sync vs cache, daemon vs host) | Does the user care how it's wired to finish their task? | Express the choice in user outcomes (convenience vs trade-off); move internals to docs. |
| Blocking error hidden as "No items found" | Will the user think their data was deleted? | Strictly separate **Loading**, **Failed** (with retry), and **Genuinely Empty**. |
| Vague `"OK"` / `"Confirm"` on an irreversible action | Will the user hesitate or misclick? | Name the exact verb and answer: ① what happens, ② what stays untouched, ③ whether it's reversible. |

---

## 5. Shared Soul Across Platforms, Physical Honesty, Performance Is Taste

- **Shared soul**: Every platform shares the monochrome tonal ladder, CJK/Latin typography feel, two-tier continuous corner & concentric circle rhythm, borderless cards, calm honest voice, and critically damped motion physics.
- **Physical honesty per platform**: Native iOS/macOS/Android shells use OS refractive glass where hardware supports it; **Web** uses fast, crystal-clear **Floating & Solid Glass** calibrated for compositor speed (never heavy fake SVG refraction filters). Desktop embraces shortcuts, right-click menus (`WebContextMenuHost`), edge dragging, and OS safe areas; Mobile avoids `:hover`, respects `dvh` / `safe-area-inset-*`, anchors primary controls in the thumb zone, and uses swipeable `Drawer` sheets.
- **Performance is visual polish**: Layout shift (CLS > 0), dropped scroll frames, unreadable unfocused windows, and ignored `prefers-reduced-motion` preferences are design defects — never "just engineering details".
