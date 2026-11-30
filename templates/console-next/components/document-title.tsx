"use client"

import { useEffect } from "react"

/**
 * Keeps `document.title` synchronized with a client-resolved localized title.
 * Next.js App Router streaming metadata reconciliation can revert `<title>`
 * shortly after client-side navigation; observing `document.head` re-applies
 * the expected title immediately if overwritten.
 */
export function DocumentTitle({ title }: { title: string }) {
  useEffect(() => {
    const sync = () => {
      if (document.title !== title) {
        document.title = title
      }
    }
    sync()

    if (!document.head) return
    const observer = new MutationObserver(sync)
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    })
    return () => observer.disconnect()
  }, [title])

  return null
}
