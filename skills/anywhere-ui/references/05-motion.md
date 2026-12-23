# Layer 5 · Motion Design (动画与转场体系)

Motion is spatial communication, never decoration. Adding an animation where the user expects instant response makes software feel heavy; removing an animation where spatial context jumps makes users lose their place.

---

## 1. The 2×2 Motion Decision Matrix

Before writing a single `transition` or `@keyframes`, classify the change by **Interaction Frequency** and **Spatial Change**:

| | **In-Place Change** (same container / slot) | **Spatial Change** (panel enters, shifts, or anchors) |
| --- | --- | --- |
| **High Frequency** (dozens of times per session: switching threads, clicking rows, typing, dragging) | **0ms Instant Cut**<br>Zero fade, zero slide. Workbench route switches, sidebar item selection, instant data updates. | **≤ 150ms Compositor-Only / 0ms During Drag**<br>Micro press feedback (`scale-[0.95]`, 150ms), `duration-0` while actively dragging (`ResizeHandle`, `Drawer` `data-swiping:duration-0`). |
| **Low Frequency** (occasional: switching console level, opening settings, onboarding step) | **200–360ms Directional Transition**<br>Console `<ViewTransition>` (`page-rise` 360ms, `nav-forward/back` 320ms), picker drill-down (`220ms ±10px`). | **150–350ms Physical Slide / Anchor Growth**<br>Sidebar & `Dock` (`300ms DOCK_EASE`), `SidebarFlipTrack` (`240ms DOCK_EASE`), `Drawer` (`450ms` velocity-scaled), `@starting-style` overlays (`150–220ms`). |

---

## 2. Four Physical Axioms

### Axiom 1 · Critically Damped Ease-Out Only — Zero Cheap Overshoot

- Primary spatial curve: **`DOCK_EASE = cubic-bezier(0.32, 0.72, 0, 1)`** (quick launch, smooth continuous settle, zero spring wobble).
- Secondary editorial reveal curve: **`cubic-bezier(0.22, 1, 0.36, 1)`** (used for Console `<ViewTransition>`, `Collapsible`, `@starting-style`, and `Drawer` settle).
- Never use bouncy overshoot curves (`backOut` / spring overshoot > 1.0) on productivity chrome — they read as cartoonish jitter in dark monochrome interfaces.

### Axiom 2 · Input-Driven Motion Beats Timer-Driven Motion

- Bind continuous visual changes directly to user input whenever possible:
  - **Scroll position**: `ProgressiveBlur` top 0–16px reveal (`animation-timeline: --soft-edge-scroll`), `.sidebar-scroll-fade` (`animation-timeline: scroll(self y)`), horizontal tab edge fades (`scroll-fade-x`).
  - **Pointer drag**: `Drawer` backdrop opacity tracks `calc(1 - var(--drawer-swipe-progress))` with `duration-0` while swiping and velocity-scaled closing `duration-[calc(var(--drawer-swipe-strength)*400ms)]`; `ResizeHandle` suppresses panel transition via `data-resizing="true"` for 1:1 tracking.

### Axiom 3 · Rigid-Body Slide, Compositor-Only Properties, Zero Bleed-Through

- **Never reflow inner content during a panel slide**: `Dock` keeps its inner panel at a constant `w-(--dock-w)` while clipping/translating the outer shell; `SidebarFlipTrack` translates a fixed `w-[200%]` flex track via `transform-gpu` so text never wraps/unwraps mid-flight.
- **Compositor-only properties**: Animate `opacity`, `transform` (`translate`, `scale`), `clip-path`, and `mask-image`. Avoid animating `top`/`left`/`margin`/`box-shadow` across large areas.
- **Prevent drawer snapshot bleed (`NAV_STILL`)**: Always attach `transitionTypes={[NAV_STILL]}` to links inside mobile navigation drawers so `<ViewTransition>` snapshots never flash the arriving page through a closing sheet.

### Axiom 4 · Always Interruptible, 0ms Cross-Entity Snap, Default to 0ms

- **Always interruptible**: Users must be able to reverse a `Dock`, `Drawer`, or `SidebarFlipTrack` mid-flight without waiting for a timer lock.
- **0ms cross-entity snap (anti-ghosting)**: When switching from Entity A to Entity B (e.g. `Dock`'s `spec.key` changes across sessions), **snap immediately** to Entity B's remembered open state and width — never play a ghost slide closing Entity A's panel over Entity B's screen.
- **When unsure, default to 0ms**: Instant response always feels sharper than an unnecessary 250ms fade.
- **Universal reduced-motion & background pause**:
  - Honor `@media (prefers-reduced-motion: reduce)` on every transition, keyframe, `@starting-style`, `<ViewTransition>`, and scroll-driven animation (`ProgressiveBlur` switches cleanly via `steps(1, end)` over `0px 1px` rather than continuous opacity ramping).
  - Never apply a global `* { animation-duration: 0.01ms !important }` hack (it breaks event lifecycles and can look harsher); handle reduced motion per component/rule cleanly.

---

## 3. Five-Category Page Flip Motion Calibration

| Category | Exact Timing & Curve | Reduced-Motion Behavior |
| --- | --- | --- |
| **1 · `SidebarFlipTrack`** | `240ms cubic-bezier(0.32, 0.72, 0, 1)` on `translateX(0 ↔ -50%)`; `retained` preserves Pane 2 during exit; `instant` skips slide on direct deep-link | `motion-reduce:transition-none` (instant flip) |
| **2 · Main Route Switches** | **Workbench**: **0ms** (`PageTransition disabled`)<br>**Console**: `console-enter` `420ms` (`scale 0.98→1`), `page-rise` `360ms` (`translateY 10px→0`), `nav-forward/back` `320ms` (`±48px`), mobile drawer links `NAV_STILL` | `::view-transition-*` duration `0s` |
| **3 · Local Drill-Down** | `SplitDialog` mobile swaps list ↔ detail with `scrollTop = 0`; Picker views `.picker-view-forward/back` `220ms cubic-bezier(0.22, 1, 0.36, 1)` `±10px` with `[data-morph-anchor="top"]` | `animation: none` |
| **4 · One-Time Onboarding** | `SlideFrame` `.aw-slide-page` `560ms` (opening slide `900ms`, `--entry-x: ±22px`); `RevealText` `400ms` per phrase (`130ms` stagger, `blur(3px) translateY(3px) → 0`) | `animation: none; opacity: 1; filter: none; transform: none` |
| **5 · `Carousel` & `Pagination`** | Instant slide switch (zero dizzying carousel inertia), `150ms` dot width transition (`w-1.5 ↔ w-4`) | `motion-reduce:transition-none` |
