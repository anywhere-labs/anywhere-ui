"use client"

import type { CSSProperties, ReactNode } from "react"

import { RevealText, revealEnd } from "@/components/onboarding/reveal-text"
import { cn } from "@/lib/utils"

/**
 * Full-screen narrative step frame for one-time onboarding flows (Category 4 Page Flip).
 * Wrap each step in a container with `className="aw-slide-page"` (and `aw-slide-page-welcome`
 * on the opening slide) plus `--entry-x: 22px` (forward) or `-22px` (back).
 * Never reuse in everyday forms or routine settings pages.
 */
export function SlideFrame({
  id,
  backAction,
  kicker,
  title,
  titleBrand,
  titleSuffix,
  description,
  details,
  sideContent,
  actions,
  englishTitle,
  className,
}: {
  id: string
  /** Unified top-left back control placed directly above the slide's `<h1>` title. */
  backAction?: ReactNode
  kicker?: string
  title: string
  /** Optional product brand mark rendered cleanly as the second line inside `<h1>`. */
  titleBrand?: ReactNode
  titleSuffix?: ReactNode
  description: string
  details?: ReactNode
  sideContent?: ReactNode
  actions: ReactNode
  englishTitle?: boolean
  className?: string
}) {
  const brandDelay = Math.min(revealEnd(title, 120) - 240, 220)
  const descriptionDelay = titleBrand
    ? Math.max(brandDelay + 140, 320)
    : Math.min(revealEnd(title, 120) - 90, 260)
  const detailDelay = Math.min(revealEnd(description, descriptionDelay) - 30, 420)

  return (
    <section
      className={cn("aw-slide-layout", sideContent && "aw-slide-layout-with-panel", className)}
      aria-labelledby={`${id}-title`}
      data-slide={id}
    >
      <div className="aw-slide-copy">
        {backAction && (
          <div
            className="aw-slide-back aw-reveal-detail"
            style={{ "--reveal-delay": "30ms" } as CSSProperties}
          >
            {backAction}
          </div>
        )}
        {kicker && (
          <p
            className="aw-slide-step-kicker aw-reveal-detail"
            style={{ "--reveal-delay": "40ms" } as CSSProperties}
          >
            {kicker}
          </p>
        )}
        {titleBrand ? (
          <h1
            id={`${id}-title`}
            tabIndex={-1}
            className={cn(
              "aw-slide-title aw-slide-title-with-brand",
              englishTitle && "aw-slide-title-english"
            )}
          >
            <RevealText as="span" text={title} delay={120} suffix={titleSuffix} className="block" />
            <span
              className="aw-slide-title-brand aw-reveal-detail"
              style={{ "--reveal-delay": `${brandDelay}ms` } as CSSProperties}
            >
              {titleBrand}
            </span>
          </h1>
        ) : (
          <RevealText
            as="h1"
            id={`${id}-title`}
            text={title}
            delay={120}
            suffix={titleSuffix}
            className={cn("aw-slide-title", englishTitle && "aw-slide-title-english")}
          />
        )}
        <RevealText text={description} delay={descriptionDelay} className="aw-slide-description" />
        {details && (
          <div
            className="aw-slide-details aw-reveal-detail"
            data-reveal
            style={{ "--reveal-delay": `${detailDelay}ms` } as CSSProperties}
          >
            {details}
          </div>
        )}
        {!sideContent && <div className="aw-slide-actions">{actions}</div>}
      </div>
      {sideContent && (
        <>
          <div
            className="aw-slide-panel aw-reveal-detail"
            style={{ "--reveal-delay": "220ms" } as CSSProperties}
          >
            {sideContent}
          </div>
          <div className="aw-slide-actions">{actions}</div>
        </>
      )}
    </section>
  )
}
