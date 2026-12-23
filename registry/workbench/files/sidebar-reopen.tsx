"use client"

// Solid Glass pill group that appears at the top-left when the offcanvas sidebar is folded away,
// offering one-click reopen plus optional quick-start action buttons without reserving a permanent
// 48px icon rail.
import type * as React from "react"
import { PanelLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { GlassPillGroup } from "@/components/ui/glass-pill"
import { useSidebar } from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export interface SidebarReopenLabels {
  openNavigation?: string
  expandSidebar?: string
}

export function SidebarReopen({
  floating = false,
  shortcut,
  actions,
  labels,
  className,
}: {
  /** Pin top-left over a full-bleed workbench pane on desktop while the sidebar is collapsed. */
  floating?: boolean
  /** Optional shortcut suffix shown inside the tooltip (e.g. "⌘B" or "Ctrl+B"). */
  shortcut?: string
  /** Optional quick-start `size="icon-sm"` buttons placed beside the expand trigger on desktop. */
  actions?: React.ReactNode
  labels?: SidebarReopenLabels
  className?: string
}) {
  const { state, isMobile, toggleSidebar } = useSidebar()
  if (floating ? isMobile || state !== "collapsed" : !isMobile && state !== "collapsed") {
    return null
  }

  const openNavigation = labels?.openNavigation ?? "Open navigation"
  const expandSidebar = labels?.expandSidebar ?? "Expand sidebar"
  const triggerLabel = isMobile ? openNavigation : expandSidebar
  const tooltipText = shortcut ? `${expandSidebar} · ${shortcut}` : expandSidebar

  return (
    <GlassPillGroup
      aria-label={openNavigation}
      className={cn(
        floating && "window-no-drag desktop-mac-floating-reopen absolute top-[9px] left-3 z-30",
        !isMobile && "animate-in fade-in duration-300 motion-reduce:animate-none",
        className
      )}
    >
      <Tooltip hideOnWindowsDesktop>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              data-sidebar="trigger"
              aria-label={triggerLabel}
              onClick={toggleSidebar}
            />
          }
        >
          <PanelLeftIcon className="size-4" />
        </TooltipTrigger>
        <TooltipContent>{tooltipText}</TooltipContent>
      </Tooltip>
      {!isMobile && actions}
    </GlassPillGroup>
  )
}
