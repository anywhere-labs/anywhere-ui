"use client"

// Generic content card carousel:
// - Header shows `1 / N` (`tabular-nums`), a one-click "Expand all / Carousel" toggle,
//   and borderless circular previous/next arrows.
// - Footer renders clickable progress dots (`w-4` pill when active).
// - Supports keyboard ArrowLeft/ArrowRight navigation and 42px horizontal-priority touch swipe
//   (never hijacking vertical scroll).
import { useRef, useState, type ReactNode } from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  GalleryHorizontalEndIcon,
  Rows3Icon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export interface CarouselLabels {
  ariaLabel?: string
  count?: (total: number) => string
  expandAll?: string
  collapse?: string
  previous?: string
  next?: string
  slide?: (index: number, total: number) => string
}

export function Carousel<T>({
  items,
  renderItem,
  initialIndex = 0,
  defaultExpanded = false,
  labels,
  className,
}: {
  items: readonly T[]
  renderItem: (item: T, index: number) => ReactNode
  initialIndex?: number
  defaultExpanded?: boolean
  labels?: CarouselLabels
  className?: string
}) {
  const [index, setIndex] = useState(initialIndex)
  const [expandedAll, setExpandedAll] = useState(defaultExpanded)
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null)

  if (items.length === 0) return null

  const total = items.length
  const safeIndex = Math.max(0, Math.min(total - 1, index))
  const canPrev = safeIndex > 0
  const canNext = safeIndex < total - 1

  const ariaLabel = labels?.ariaLabel ?? "Carousel"
  const countText = labels?.count ? labels.count(total) : `${total} items`
  const expandAllLabel = labels?.expandAll ?? "Expand all"
  const collapseLabel = labels?.collapse ?? "Carousel"
  const prevLabel = labels?.previous ?? "Previous slide"
  const nextLabel = labels?.next ?? "Next slide"
  const slideLabel = (i: number) =>
    labels?.slide ? labels.slide(i + 1, total) : `Slide ${i + 1} of ${total}`

  const goTo = (next: number) => {
    setIndex(Math.max(0, Math.min(total - 1, next)))
  }

  return (
    <section
      data-slot="carousel"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (expandedAll || total <= 1) return
        if (e.key === "ArrowLeft" && canPrev) {
          e.preventDefault()
          goTo(safeIndex - 1)
        } else if (e.key === "ArrowRight" && canNext) {
          e.preventDefault()
          goTo(safeIndex + 1)
        }
      }}
      className={cn(
        "overflow-hidden rounded-card bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {expandedAll ? countText : `${safeIndex + 1} / ${total}`}
        </span>
        <div className="flex items-center gap-1">
          {total > 1 && (
            <button
              type="button"
              data-slot="carousel-toggle-expand"
              onClick={() => setExpandedAll((prev) => !prev)}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
            >
              {expandedAll ? (
                <>
                  <GalleryHorizontalEndIcon className="size-3.5" aria-hidden="true" />
                  <span>{collapseLabel}</span>
                </>
              ) : (
                <>
                  <Rows3Icon className="size-3.5" aria-hidden="true" />
                  <span>{expandAllLabel}</span>
                </>
              )}
            </button>
          )}
          {!expandedAll && total > 1 && (
            <>
              <button
                type="button"
                data-slot="carousel-prev"
                disabled={!canPrev}
                aria-label={prevLabel}
                onClick={() => goTo(safeIndex - 1)}
                className="flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
              >
                <ChevronLeftIcon className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-slot="carousel-next"
                disabled={!canNext}
                aria-label={nextLabel}
                onClick={() => goTo(safeIndex + 1)}
                className="flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
              >
                <ChevronRightIcon className="size-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>

      {expandedAll ? (
        <div className="divide-y divide-border/60">
          {items.map((item, idx) => (
            <div key={idx} data-slot="carousel-slide" className="space-y-2 p-5">
              {total > 1 && (
                <div className="text-xs font-medium text-muted-foreground tabular-nums">
                  {idx + 1} / {total}
                </div>
              )}
              <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                {renderItem(item, idx)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          data-slot="carousel-slide"
          onTouchStart={(e) => {
            const touch = e.touches[0]
            if (!touch) return
            swipeStartRef.current = { x: touch.clientX, y: touch.clientY }
          }}
          onTouchEnd={(e) => {
            const start = swipeStartRef.current
            swipeStartRef.current = null
            const touch = e.changedTouches[0]
            if (!start || !touch || total <= 1) return
            const dx = touch.clientX - start.x
            const dy = touch.clientY - start.y
            if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.2) return
            if (dx < 0 && canNext) goTo(safeIndex + 1)
            else if (dx > 0 && canPrev) goTo(safeIndex - 1)
          }}
          className="p-5 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
        >
          {renderItem(items[safeIndex]!, safeIndex)}
        </div>
      )}

      {!expandedAll && total > 1 && (
        <div
          className="flex items-center justify-center gap-1.5 pb-3.5"
          role="tablist"
          aria-label={ariaLabel}
        >
          {items.map((_, idx) => {
            const active = idx === safeIndex
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={slideLabel(idx)}
                onClick={() => goTo(idx)}
                className={cn(
                  "h-1.5 cursor-pointer rounded-full transition-all duration-150 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none",
                  active
                    ? "w-4 bg-foreground"
                    : "w-1.5 bg-foreground/25 hover:bg-foreground/45"
                )}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}
