"use client"

import type * as React from "react"
import { PanelLeftIcon } from "lucide-react"

import { BrandMark } from "@/components/brand-wordmark"
import { Button } from "@/components/ui/button"
import { GlassPillGroup } from "@/components/ui/glass-pill"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"
import { useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

/**
 * The top bar shown on narrow screens while the sidebar is folded away.
 * - Default mode: clean hairline header with a standalone ghost expand button beside the hover-free brand mark.
 * - `overlay` mode: floats over a scrolling surface with three-scale `ProgressiveBlur`, a Solid Glass
 *   `GlassPillGroup` expand trigger, a hover-free brand mark, and an optional right-side `actions` slot.
 */
export function CollapsedNavBar({
  brand,
  brandName,
  openLabel = "Open navigation",
  actions,
  overlay = false,
  blurEnabled = true,
  className,
}: {
  brand?: React.ReactNode
  brandName?: string
  openLabel?: string
  actions?: React.ReactNode
  /** Float over scrolling content with three-scale progressive blur and Solid Glass pill chrome. */
  overlay?: boolean
  /** Control progressive backdrop blur in `overlay` mode (default `true`). */
  blurEnabled?: boolean
  className?: string
}) {
  const { toggleSidebar } = useSidebar()

  if (overlay) {
    return (
      <header
        data-slot="collapsed-nav-bar"
        data-overlay="true"
        className={cn(
          "pt-[env(safe-area-inset-top,0px)] max-md:touch-none md:hidden",
          "absolute inset-x-0 top-0 z-30",
          className
        )}
      >
        <ProgressiveBlur direction="top" barHeight={56} variant="regular" enabled={blurEnabled} />
        <div className="window-drag desktop-mac-collapsed-clearance desktop-win-header-end relative flex h-14 items-center gap-2 px-3">
          <GlassPillGroup aria-label={openLabel} className="window-no-drag">
            <Button
              variant="ghost"
              size="icon-sm"
              data-sidebar="trigger"
              aria-label={openLabel}
              onClick={toggleSidebar}
            >
              <PanelLeftIcon className="size-4" />
            </Button>
          </GlassPillGroup>
          <div className="min-w-0 flex-1 pl-0.5">
            {brand ?? <BrandMark size="sm" name={brandName} />}
          </div>
          {actions && <div className="window-no-drag shrink-0">{actions}</div>}
        </div>
      </header>
    )
  }

  return (
    <header
      data-slot="collapsed-nav-bar"
      className={cn(
        "flex h-14 items-center gap-2 border-b px-4 pt-[env(safe-area-inset-top,0px)] md:hidden",
        className
      )}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        data-sidebar="trigger"
        aria-label={openLabel}
        onClick={toggleSidebar}
      >
        <PanelLeftIcon />
      </Button>
      <div className="min-w-0 flex-1">
        {brand ?? <BrandMark size="sm" name={brandName} />}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </header>
  )
}
