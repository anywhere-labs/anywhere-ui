/**
 * Anywhere UI Floating & Solid Glass surface tokens (Tiers 2 & 3).
 *
 * - Tier 1 (`GLASS_PILL_SURFACE` in `glass-pill.tsx`): compact 38px toolbar pills & top status capsules.
 * - Tier 2 (`FLOATING_SURFACE`): floating workbench dock surfaces (input composer, locked bar) — frosted
 *   so scrolling content beneath reads softly while text input stays crisp.
 * - Tier 3 (`FLOATING_TRAY_SURFACE`, `FLOATING_PICKER_SURFACE`, `FLOATING_ELEVATED_SURFACE`): attached
 *   trays, anchored pickers, and high-priority decision cards where legibility outweighs translucency.
 *
 * Standard modals, popovers, dropdown menus, and flat document cards remain opaque (`bg-popover` / `bg-card`).
 */

/** Tier 2: Floating work surface (floating composer, sticky action/locked bar). */
export const FLOATING_SURFACE =
  "border border-input bg-card/75 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)] backdrop-blur-xl backdrop-saturate-150 dark:bg-card/70 dark:shadow-[0_12px_32px_-16px_rgb(0_0_0/0.9)]"

/** Tier 3a: Attached context/queue tray nestled above a floating work surface. */
export const FLOATING_TRAY_SURFACE =
  "border border-input bg-muted/85 backdrop-blur-xl backdrop-saturate-150 dark:bg-surface-raised/80"

/** Tier 3b: Attached picker or completion drawer rising out of a floating input. */
export const FLOATING_PICKER_SURFACE =
  "border border-input bg-card/90 backdrop-blur-xl backdrop-saturate-150 dark:bg-card/90"

/** Tier 3c: High-priority floating decision card (approval takeover, critical prompt). */
export const FLOATING_ELEVATED_SURFACE =
  "border border-border-strong/65 bg-card/95 shadow-[0_12px_32px_-18px_rgb(0_0_0/0.35)] backdrop-blur-xl backdrop-saturate-150 dark:bg-card/95 dark:shadow-[0_14px_36px_-16px_rgb(0_0_0/0.9)]"
