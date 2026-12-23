"use client"

import type * as React from "react"

import { cn } from "@/lib/utils"

export const DEFAULT_BRAND_NAME = "Anywhere Studio"

const sizes = {
  sm: "text-base",
  default: "text-lg",
  lg: "text-2xl",
}

/**
 * Product brand wordmark slot.
 *
 * Inside Anywhere UI's restrained monochrome shell, the wordmark is the signature anchor that
 * gives each product its distinct identity. Replace this component (or pass a custom `mark` /
 * `children`) with your product's bespoke wordmark — custom SVG logotype, symbol + wordmark
 * lockup, or distinctive lettering designed for crisp `currentColor` rendering on pure black
 * and pure white canvases.
 *
 * Shell invariants guaranteed by this slot:
 * - Inherits `currentColor` and adapts cleanly across dark and light modes.
 * - Uses `shrink-0 whitespace-nowrap` and must never be wrapped in `truncate` or `overflow-hidden`.
 * - Carries zero hover/selected background in sidebars and top bars.
 */
export function BrandMark({
  size = "default",
  name = DEFAULT_BRAND_NAME,
  mark,
  children,
  className,
}: {
  size?: keyof typeof sizes
  name?: string
  /** Optional bespoke wordmark element (custom SVG logotype, symbol + wordmark lockup, etc.). */
  mark?: React.ReactNode
  /** Equivalent to `mark`; allows passing custom SVG/JSX as children. */
  children?: React.ReactNode
  className?: string
}) {
  const custom = children ?? mark
  if (custom) {
    return (
      <span
        data-slot="brand-mark"
        className={cn(
          "inline-flex shrink-0 items-center leading-none text-current whitespace-nowrap select-none",
          sizes[size],
          className
        )}
      >
        {custom}
      </span>
    )
  }

  return (
    <span
      data-slot="brand-mark"
      className={cn(
        "inline-flex shrink-0 items-center font-heading leading-none font-semibold tracking-tight text-current whitespace-nowrap select-none",
        sizes[size],
        className
      )}
    >
      {name}
    </span>
  )
}

/** Backward-compatible alias for `BrandMark`. */
export const BrandWordmark = BrandMark
