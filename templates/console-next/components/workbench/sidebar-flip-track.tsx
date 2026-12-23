"use client"

// Two-pane horizontal sidebar page-flip track ("header fixed, footer fixed, middle flips"):
// 1. `w-[200%] flex transform-gpu` slides cleanly (`240ms cubic-bezier(0.32, 0.72, 0, 1)`) between
//    Pane 1 (`translate-x-0`) and Pane 2 (`-translate-x-1/2`).
// 2. Built-in `retained` exit preservation keeps Pane 2 populated during the 240ms slide-out so
//    backing out never flashes an empty pane mid-transition.
// 3. Off-screen panes receive `inert` + `aria-hidden` to isolate keyboard focus and screen readers.
// 4. Both panes own independent `.sidebar-scroll-fade` vertical scroll containers so Pane 1's
//    scroll offset is preserved verbatim on return.
// 5. Supports `instant` landing (e.g. direct deep-link navigation without an extraneous slide).
import { useState, type ReactNode } from "react"
import { ArrowLeftIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function SidebarFlipTrack<Key extends string>({
  activeKey,
  home,
  renderDetail,
  instant = false,
  homePaneClassName,
  detailPaneClassName,
  className,
}: {
  /** Active sub-domain pane key, or `null` when viewing the primary (home) sidebar pane. */
  activeKey: Key | null
  /** Primary sidebar pane (Pane 1). */
  home: ReactNode
  /** Renders the secondary drill-down pane (Pane 2) for the current or exit-retained key. */
  renderDetail: (key: Key) => ReactNode
  /** Disable transition for direct route deep-link landings. */
  instant?: boolean
  homePaneClassName?: string
  detailPaneClassName?: string
  className?: string
}) {
  // Retain the last active detail key across the 240ms slide-out so Pane 2 never blanks mid-exit.
  const [retainedKey, setRetainedKey] = useState<Key | null>(activeKey)
  if (activeKey !== null && activeKey !== retainedKey) {
    setRetainedKey(activeKey)
  }

  const flipped = activeKey !== null
  const renderedKey = activeKey ?? retainedKey

  return (
    <div
      data-slot="sidebar-flip-track"
      data-sidebar-track=""
      data-flipped={flipped ? "true" : "false"}
      className={cn(
        "flex h-full w-[200%] transform-gpu",
        !instant &&
          "transition-transform duration-[240ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        flipped ? "-translate-x-1/2" : "translate-x-0",
        className
      )}
    >
      <div
        data-sidebar-pane="home"
        inert={flipped}
        aria-hidden={flipped || undefined}
        className={cn(
          "no-scrollbar sidebar-scroll-fade flex h-full w-1/2 shrink-0 flex-col gap-2 overflow-x-hidden overflow-y-auto overscroll-contain",
          homePaneClassName
        )}
      >
        {home}
      </div>
      <div
        key={renderedKey ?? "empty"}
        data-sidebar-pane="detail"
        inert={!flipped}
        aria-hidden={!flipped || undefined}
        className={cn(
          "no-scrollbar sidebar-scroll-fade flex h-full w-1/2 shrink-0 flex-col gap-2 overflow-x-hidden overflow-y-auto overscroll-contain",
          detailPaneClassName
        )}
      >
        {renderedKey !== null ? renderDetail(renderedKey) : null}
      </div>
    </div>
  )
}

/** Unified lightweight back row + sub-domain title bar for Pane 2 inside `SidebarFlipTrack`. */
export function SidebarFlipBackHeader({
  backLabel = "Back",
  title,
  trailing,
  onBack,
  className,
}: {
  backLabel?: string
  title?: ReactNode
  trailing?: ReactNode
  onBack: () => void
  className?: string
}) {
  return (
    <div
      data-slot="sidebar-flip-header"
      className={cn("flex flex-col gap-1 px-2 pt-2", className)}
    >
      <button
        type="button"
        onClick={onBack}
        className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-full px-3 text-left text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
      >
        <ArrowLeftIcon className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{backLabel}</span>
      </button>
      {(title || trailing) && (
        <div className="flex items-center justify-between gap-2 px-3 pt-1 pb-0.5">
          {title && (
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-sidebar-foreground">
              {title}
            </span>
          )}
          {trailing && <div className="shrink-0">{trailing}</div>}
        </div>
      )}
    </div>
  )
}
