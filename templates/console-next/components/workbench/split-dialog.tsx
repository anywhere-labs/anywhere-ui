"use client"

// Large multi-section settings modal:
// - Wide screens: left navigation rail with optional scope group headers + right independently
//   scrolling content stage and optional sticky save footer.
// - Narrow phones (< 768px): full-screen two-step drill-down (section list -> detail view with
//   back button), automatically resetting scroll position on section changes.
import { useEffect, useRef } from "react"
import type * as React from "react"
import { ArrowLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

export interface SplitSection<Id extends string> {
  id: Id
  label: string
  Icon: React.ComponentType<{ className?: string }>
  /** Optional scope group id; contiguous sections sharing a group render under one quiet heading. */
  group?: string
  groupLabel?: string
  groupBadge?: string
}

export interface SplitDialogLabels {
  close?: string
  back?: string
}

export function SplitDialog<Id extends string>({
  open,
  onOpenChange,
  title,
  heading,
  description,
  sections,
  section,
  onSection,
  navFooter,
  footer,
  inline = false,
  hideInlineHeader = false,
  labels,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Dialog name above the left rail (and list header title on phones). */
  title: string
  /** Optional custom heading node replacing plain `title` (e.g. icon + name). */
  heading?: React.ReactNode
  /** Accessible description for screen readers. */
  description: string
  sections: readonly SplitSection<Id>[]
  /** `null` shows the section list on phones and falls back to the first section on wide screens. */
  section: Id | null
  onSection: (section: Id | null) => void
  /** Optional footer pinned at the bottom of the left navigation rail (e.g. cross-scope jump link). */
  navFooter?: React.ReactNode
  footer?: React.ReactNode
  /** Render inline inside an embedded host container without Dialog portal chrome. */
  inline?: boolean
  /** Suppress the inline back header when a native host navigation bar owns it. */
  hideInlineHeader?: boolean
  labels?: SplitDialogLabels
  children: React.ReactNode
}) {
  const phone = useIsMobile()
  const scrollRef = useRef<HTMLDivElement>(null)
  const shown = sections.find((s) => s.id === section) ?? sections[0]
  const showList = (phone || inline) && section === null

  const closeLabel = labels?.close ?? "Close"
  const backLabel = labels?.back ?? "Back"

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [open, section, showList])

  const nav = (
    <nav
      aria-label={title}
      className={cn(
        "flex flex-col gap-0.5",
        phone ? "px-4 pt-4 pb-8" : navFooter ? "px-3 pb-2" : "px-3 pb-4"
      )}
    >
      {sections.map(({ id, label, Icon, group, groupLabel, groupBadge }, idx) => {
        const current = !phone && shown?.id === id
        const prevGroup = idx > 0 ? sections[idx - 1]?.group : undefined
        const showGroupHeader = Boolean(group && groupLabel && group !== prevGroup)
        return (
          <div key={id} className="contents">
            {showGroupHeader && (
              <div
                data-slot="split-dialog-group"
                data-group={group}
                className={cn(
                  "flex items-center justify-between gap-2 px-3 pb-1.5",
                  idx === 0 ? "pt-0.5" : "mt-2.5 border-t border-border/60 pt-3"
                )}
              >
                <span className="text-xs font-medium tracking-wide text-muted-foreground">
                  {groupLabel}
                </span>
                {groupBadge && (
                  <span className="shrink-0 rounded-full bg-secondary/80 px-2 py-0.5 text-xs font-normal text-muted-foreground">
                    {groupBadge}
                  </span>
                )}
              </div>
            )}
            <button
              type="button"
              aria-current={current ? "page" : undefined}
              onClick={() => onSection(id)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-full text-left text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                phone ? "h-12 px-3" : "h-9 px-3",
                current
                  ? "bg-surface-hover font-medium text-foreground"
                  : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{label}</span>
              {phone && <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />}
            </button>
          </div>
        )
      })}
    </nav>
  )

  const close = (
    <DialogClose render={<Button variant="ghost" size="icon-sm" aria-label={closeLabel} />}>
      <XIcon />
    </DialogClose>
  )

  if (inline) {
    if (!open) return null
    return (
      <div
        data-split-dialog="true"
        data-inline-sheet="true"
        className="flex min-h-full w-full min-w-0 flex-col bg-background text-foreground"
      >
        {!showList && !hideInlineHeader && (
          <header className="sticky top-0 z-10 flex min-h-12 shrink-0 items-center gap-1 border-b border-border/60 bg-background/95 px-2 py-1.5 backdrop-blur">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={backLabel}
              onClick={() => onSection(null)}
            >
              <ArrowLeftIcon />
            </Button>
            <h2 className="flex-1 truncate text-base font-semibold">{shown?.label}</h2>
          </header>
        )}
        <div ref={scrollRef} data-slot="split-dialog-scroll" className="min-w-0 flex-1">
          {showList ? (
            nav
          ) : (
            <div className="px-4 pt-3 pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
              {children}
            </div>
          )}
        </div>
        {!showList && footer && (
          <div className="sticky bottom-0 z-10 shrink-0 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] backdrop-blur">
            {footer}
          </div>
        )}
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        data-split-dialog="true"
        data-phone-fullscreen={phone ? "true" : undefined}
        className={cn(
          "flex gap-0 overflow-hidden p-0",
          phone
            ? "top-0 left-0 h-[var(--viewport-height,100dvh)] w-full max-w-none translate-x-0 translate-y-0 rounded-none sm:max-w-none"
            : "h-[min(620px,calc(100dvh-7rem))] w-[calc(100%-3rem)] max-w-[56rem] sm:max-w-[56rem]"
        )}
      >
        <DialogDescription className="sr-only">{description}</DialogDescription>
        {phone ? (
          <div className="flex min-w-0 flex-1 flex-col pt-[env(safe-area-inset-top,0px)]">
            <header className="flex min-h-14 shrink-0 items-center gap-1 px-2 py-2">
              {showList ? (
                <DialogTitle className="min-w-0 flex-1 truncate px-2 text-base font-semibold">
                  {heading ?? title}
                </DialogTitle>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={backLabel}
                    onClick={() => onSection(null)}
                  >
                    <ArrowLeftIcon />
                  </Button>
                  <DialogTitle className="flex-1 truncate text-base font-semibold">
                    {shown?.label}
                  </DialogTitle>
                </>
              )}
              {close}
            </header>
            <div
              ref={scrollRef}
              data-slot="split-dialog-scroll"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]"
            >
              {showList ? (
                <>
                  {nav}
                  {navFooter && (
                    <div className="border-t border-border/60 px-4 py-3">{navFooter}</div>
                  )}
                </>
              ) : (
                <div className="px-4 pt-2 pb-[max(2rem,env(safe-area-inset-bottom,0px))]">
                  {children}
                </div>
              )}
            </div>
            {!showList && footer && (
              <div className="shrink-0 border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]">
                {footer}
              </div>
            )}
          </div>
        ) : (
          <>
            <aside className="flex w-56 shrink-0 flex-col bg-card">
              <DialogTitle className="min-w-0 shrink-0 px-6 pt-5 pb-3 text-base font-semibold">
                {heading ?? title}
              </DialogTitle>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{nav}</div>
              {navFooter && (
                <div
                  data-slot="split-dialog-nav-footer"
                  className="shrink-0 border-t border-border/60 px-3 py-2.5"
                >
                  {navFooter}
                </div>
              )}
            </aside>
            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex h-16 shrink-0 items-center gap-2 pr-4 pl-8">
                <h2 className="flex-1 truncate text-base font-semibold">{shown?.label}</h2>
                {close}
              </header>
              <div
                ref={scrollRef}
                data-slot="split-dialog-scroll"
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable_both-edges]"
              >
                <div className="mx-auto w-full max-w-2xl px-8 pb-10">{children}</div>
              </div>
              {footer && <div className="shrink-0 border-t border-border px-8 py-3">{footer}</div>}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
