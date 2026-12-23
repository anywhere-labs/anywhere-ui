# Layer 5 · Motion Design (动画与转场体系)

**Purpose**: Use motion solely as spatial communication — keeping high-frequency tools instantaneous while guiding the eye cleanly across low-frequency spatial shifts.

---

## 1. The 2×2 Motion Decision Matrix

Classify every state change by **Interaction Frequency** and **Spatial Change** before adding any `transition` or `@keyframes`:

| | **In-Place Change** (same container / slot) | **Spatial Change** (panel enters, shifts, or anchors) |
| --- | --- | --- |
| **High Frequency** (switching threads, clicking rows, typing, dragging) | **0ms Instant Cut**<br>Zero fade, zero slide. Workbench route switches, sidebar row selection, instant data updates. | **≤ 150ms Micro Feedback / 0ms During Drag**<br>Subtle tactile press (`Button`: `translate-y-px`; floating `StatusCapsule`: `scale-[0.98]`), and **`duration-0`** while actively dragging (`ResizeHandle` `data-resizing="true"`, `Drawer` `data-swiping:duration-0`). |
| **Low Frequency** (console level change, settings modal, onboarding step) | **200–360ms Directional Transition**<br>Console `<ViewTransition>` (`page-rise` 360ms, `nav-forward/back` 320ms), picker drill-down (`220ms ±10px`). | **150–450ms Physical Slide / Anchor Growth**<br>Sidebar & `Dock` (`300ms DOCK_EASE`), `SidebarFlipTrack` (`240ms DOCK_EASE`), `Drawer` (`450ms`, velocity-scaled on fling), `@starting-style` overlays (`150–220ms`). |

---

## 2. Four Physical Axioms

### Axiom 1 · Critically Damped Ease-Out Only — Zero Cheap Overshoot

- Primary spatial curve: **`DOCK_EASE = cubic-bezier(0.32, 0.72, 0, 1)`** (quick launch, smooth settle, zero wobble).
- Secondary reveal curve: **`cubic-bezier(0.22, 1, 0.36, 1)`** (Console `<ViewTransition>`, `Collapsible`, `@starting-style`, `Drawer` settle).
- Never use bouncy overshoot springs (`> 1.0`) on productivity chrome — they read as cheap jitter on dark monochrome surfaces.

### Axiom 2 · Input-Driven Motion Beats Timer-Driven Motion

Bind continuous changes directly to user input whenever possible:
- **Scroll position**: `ProgressiveBlur` 0–16px reveal (`animation-timeline: --soft-edge-scroll`), `.sidebar-scroll-fade` (`animation-timeline: scroll(self y)`), horizontal tab fades (`scroll-fade-x`).
- **Pointer drag**: `Drawer` backdrop opacity tracks `calc(1 - var(--drawer-swipe-progress))` with `data-swiping:duration-0` and velocity-scaled closing `duration-[calc(var(--drawer-swipe-strength)*400ms)]`; `ResizeHandle` disables sidebar/dock transitions while dragging for 1:1 pointer lock.

### Axiom 3 · Rigid-Body Slide, Compositor-First Properties, Zero Bleed-Through

- **Never reflow inner content mid-slide**:
  - Prefer compositor-only properties (`opacity`, `transform`, `clip-path`, `mask-image`).
  - **Single deliberate layout-width exception**: When a docked pane pushes a flex sibling (`Dock` in `push` mode, `Sidebar` gap spacer), animating outer `transition-[width]` on an `overflow-hidden` clip wrapper is allowed **only because the inner pane stays locked to its fixed width (`w-(--dock-w)` / `w-(--sidebar-width)`)** so inner prose never re-wraps mid-flight.
  - `SidebarFlipTrack` translates a fixed `w-[200%]` flex track via `transform-gpu` (pure compositor).
- **Prevent mobile drawer snapshot bleed (`NAV_STILL`)**: Attach `transitionTypes={[NAV_STILL]}` to links inside mobile drawers so `<ViewTransition>` snapshots never flash the arriving page through a closing sheet.

### Axiom 4 · Always Interruptible, 0ms Cross-Entity Snap, Default to 0ms

- **Always interruptible**: Users can reverse a `Dock`, `Drawer`, or `SidebarFlipTrack` mid-flight with zero lock-out.
- **0ms cross-entity snap (anti-ghosting)**: When switching entities (e.g. `Dock`'s `spec.key` changes between sessions), **snap immediately** to the new entity's open state and width — never animate closing Entity A's panel over Entity B's screen.
- **When uncertain, choose 0ms**: Instant response always feels sharper than an unnecessary 250ms fade.
- **Clean reduced-motion handling**: Honor `@media (prefers-reduced-motion: reduce)` per component/rule (`ProgressiveBlur` switches via `steps(1, end)` over `0px 1px`). Never use a global `* { animation-duration: 0.01ms !important }` hack, which breaks animation lifecycle events.

---

## 3. Five-Category Page Flip Motion Calibration

*(For spatial structure and when to pick each category, see [`02-layout.md`](./02-layout.md#3-five-category-page-flip--multi-depth-navigation-spectrum).)*

| Category | Exact Timing & Curve | Reduced-Motion Behavior |
| --- | --- | --- |
| **1 · `SidebarFlipTrack`** | `240ms cubic-bezier(0.32, 0.72, 0, 1)` on `translateX(0 ↔ -50%)`; `instant` skips slide on deep-link | `motion-reduce:transition-none` (instant flip) |
| **2 · Main Route Switches** | **Workbench**: **0ms** (`PageTransition disabled`)<br>**Console**: `console-enter` `420ms` (`scale 0.98→1`), `page-rise` `360ms` (`translateY 10px→0`), `nav-forward/back` `320ms` (`±48px`), mobile drawer links `NAV_STILL` | `::view-transition-*` duration `0s` |
| **3 · Local Drill-Down** | `SplitDialog` phone swaps instantly with `scrollTop = 0`; Picker views `.picker-view-forward/back` `220ms cubic-bezier(0.22, 1, 0.36, 1)` `±10px` | `animation: none` |
| **4 · One-Time Onboarding** | `SlideFrame` `.aw-slide-page` `560ms` (opening slide `900ms`, `--entry-x: ±22px`); `RevealText` `400ms` per phrase (`130ms` stagger, `blur(3px) translateY(3px) → 0`) | `animation: none; opacity: 1; filter: none; transform: none` |
| **5 · `Carousel` & `Pagination`** | Instant slide switch (zero dizzying inertia), `150ms` active dot width transition (`w-1.5 ↔ w-4`) | `motion-reduce:transition-none` |
