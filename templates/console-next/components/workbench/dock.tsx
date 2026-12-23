"use client"

// Right-side adaptive panel:
// - Wide screens (`overlay={false}`): docks beside the main column and pushes it smoothly while the
//   inner pane keeps its constant width (`w-(--dock-w)`) so inner content never reflows mid-slide.
// - Medium screens (`overlay={true}`): slides over the content from the right edge using the EXACT
//   same React element tree so crossing the width threshold never unmounts internal state.
// - Mobile (`mobileDrawer={true}` on `< 768px`): degrades cleanly into a bottom swipeable `Drawer`.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react"

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { ResizeHandle } from "@/components/workbench/resize-handle"
import { useIsMobile } from "@/hooks/use-mobile"
import { clampWidth, usePanelWidth, type PanelWidthSpec } from "@/hooks/use-panel-width"
import { cn } from "@/lib/utils"

/** Critically damped ease-out slide (quick out of the gate, soft settle, zero cheap overshoot). */
export const DOCK_EASE =
  "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
const SLIDE_MS = 350

export function Dock({
  open,
  onOpenChange,
  spec,
  cap,
  fallbackWidth,
  onWidthCommit,
  onWidthReset,
  overlay = false,
  mobileDrawer = false,
  mobileTitle = "Panel",
  mobileDescription = "Side panel details",
  keepMounted = false,
  resizeLabel = "Resize panel",
  resizeTitle = "Drag to resize, double-click to reset",
  className,
  children,
}: {
  open: boolean
  onOpenChange?: (open: boolean) => void
  spec: PanelWidthSpec
  /** Remaining width budget: the panel is never wider than `cap`. */
  cap?: number
  fallbackWidth?: number | null
  onWidthCommit?: (width: number) => void
  onWidthReset?: () => void
  /** Overlay over main content instead of pushing it aside (preserves the same React subtree). */
  overlay?: boolean
  /** Automatically render as a swipeable bottom Drawer below `md` (< 768px). */
  mobileDrawer?: boolean
  mobileTitle?: string
  mobileDescription?: string
  keepMounted?: boolean
  resizeLabel?: string
  resizeTitle?: string
  className?: string
  children: ReactNode
}) {
  const isMobile = useIsMobile()
  const { width, preview, commit, reset } = usePanelWidth(spec, {
    fallbackWidth,
    onCommit: onWidthCommit,
    onReset: onWidthReset,
  })
  const [resizing, setResizing] = useState(false)
  const shown = clampWidth(spec, width, cap)

  const [lastKey, setLastKey] = useState(spec.key)
  const keyChanged = spec.key !== lastKey

  const [mounted, setMounted] = useState(open)
  if (keyChanged) {
    setLastKey(spec.key)
    setMounted(open || keepMounted)
  } else if (open && !mounted) {
    setMounted(true)
  }
  useEffect(() => {
    if (open || keepMounted || !mounted) return
    const timer = window.setTimeout(() => setMounted(false), SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [open, keepMounted, mounted])

  // Animate open/close within the same entity; snap instantly when `spec.key` switches entities.
  const [wasOpen, setWasOpen] = useState(open)
  const [sliding, setSliding] = useState(false)
  if (keyChanged) {
    if (open !== wasOpen) setWasOpen(open)
    if (sliding) setSliding(false)
  } else if (open !== wasOpen) {
    setWasOpen(open)
    setSliding(true)
  }
  useEffect(() => {
    if (!sliding) return
    const timer = window.setTimeout(() => setSliding(false), SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [sliding, open])

  if (mobileDrawer && isMobile) {
    return (
      <Drawer
        open={open}
        onOpenChange={(next) => onOpenChange?.(next)}
        swipeDirection="down"
        showSwipeHandle
      >
        <DrawerContent
          data-slot="dock-mobile-drawer"
          className={cn("h-[82dvh] max-h-[88dvh] bg-background", className)}
        >
          <DrawerHeader className="sr-only">
            <DrawerTitle>{mobileTitle}</DrawerTitle>
            <DrawerDescription>{mobileDescription}</DrawerDescription>
          </DrawerHeader>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
        </DrawerContent>
      </Drawer>
    )
  }

  const ease = sliding && !resizing && DOCK_EASE
  return (
    <div
      inert={!open}
      data-slot="dock"
      data-mode={overlay ? "overlay" : "push"}
      data-state={open ? "open" : "closed"}
      style={{ "--dock-w": `${shown}px` } as CSSProperties}
      className={cn(
        overlay
          ? cn("absolute inset-y-0 right-0 z-30 w-(--dock-w)", !open && "pointer-events-none")
          : cn(
              "relative h-full shrink-0 overflow-hidden",
              open ? "w-(--dock-w)" : "w-0",
              ease && `transition-[width] ${ease}`
            )
      )}
    >
      <div
        className={cn(
          "absolute inset-y-0 left-0 flex w-(--dock-w) flex-col border-l border-border bg-background",
          overlay && (open ? "translate-x-0 shadow-xl" : "translate-x-full shadow-none"),
          overlay && ease && `transition-[translate,box-shadow] ${ease}`,
          className
        )}
      >
        {mounted && children}
      </div>
      {open && (
        <ResizeHandle
          edge="left"
          inside
          width={shown}
          min={spec.min}
          max={clampWidth(spec, Infinity, cap)}
          label={resizeLabel}
          title={resizeTitle}
          onPreview={preview}
          onCommit={commit}
          onReset={reset}
          onResizing={setResizing}
        />
      )}
    </div>
  )
}
