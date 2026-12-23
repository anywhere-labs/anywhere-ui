/**
 * Unified context menu store & dispatcher.
 *
 * - In standard web browsers, `openContextMenu` opens an accessible top-layer popover menu
 *   rendered by `<WebContextMenuHost />`.
 * - Desktop/Electron or native mobile shells can optionally call `registerNativeContextMenuHandler`
 *   to intercept `openContextMenu` and render a genuine OS-native menu without coupling UI
 *   components to platform bridges.
 */
import type * as React from "react"

export type ContextMenuActionEntry = {
  type?: "normal" | "checkbox" | "radio"
  id: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  disabled?: boolean
  destructive?: boolean
  checked?: boolean
  shortcut?: string
  onSelect?: () => unknown
  submenu?: readonly ContextMenuEntryInput[]
}

export type ContextMenuEntry = { type: "separator" } | ContextMenuActionEntry

export type ContextMenuEntryInput = ContextMenuEntry | null | undefined | false

export interface WebContextMenuState {
  open: boolean
  x: number
  y: number
  entries: ContextMenuEntry[]
}

export interface CapturedContextMenuPosition {
  x: number
  y: number
  fromKeyboard: boolean
}

export type NativeContextMenuHandler = (
  entries: readonly ContextMenuEntry[],
  position: CapturedContextMenuPosition
) => boolean | Promise<boolean>

const CLOSED_STATE: WebContextMenuState = {
  open: false,
  x: 0,
  y: 0,
  entries: [],
}

let currentState: WebContextMenuState = CLOSED_STATE
let nativeHandler: NativeContextMenuHandler | null = null
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of [...listeners]) listener()
}

export function registerNativeContextMenuHandler(
  handler: NativeContextMenuHandler | null
): () => void {
  nativeHandler = handler
  return () => {
    if (nativeHandler === handler) nativeHandler = null
  }
}

export function subscribeWebContextMenu(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getWebContextMenuState(): WebContextMenuState {
  return currentState
}

export function closeWebContextMenu(): void {
  if (!currentState.open) return
  currentState = CLOSED_STATE
  emit()
}

function isSeparator(entry: ContextMenuEntry): entry is { type: "separator" } {
  return entry.type === "separator"
}

/** Drop falsy entries, collapse duplicate/leading/trailing separators, and omit empty submenus. */
export function normalizeContextMenuEntries(
  raw: readonly ContextMenuEntryInput[]
): ContextMenuEntry[] {
  const collected: ContextMenuEntry[] = []
  for (const item of raw) {
    if (!item) continue
    if (isSeparator(item)) {
      if (collected.length === 0 || isSeparator(collected[collected.length - 1]!)) continue
      collected.push({ type: "separator" })
      continue
    }
    const label = item.label.trim()
    if (!item.id || !label) continue
    if (item.submenu) {
      const sub = normalizeContextMenuEntries(item.submenu)
      if (sub.length === 0) continue
      collected.push({ ...item, label, submenu: sub })
    } else {
      collected.push({ ...item, label })
    }
  }
  while (collected.length > 0 && isSeparator(collected[collected.length - 1]!)) {
    collected.pop()
  }
  return collected
}

export function findContextMenuEntry(
  entries: readonly ContextMenuEntry[],
  id: string
): ContextMenuActionEntry | null {
  for (const entry of entries) {
    if (isSeparator(entry)) continue
    if (entry.id === id) return entry
    if (entry.submenu) {
      const found = findContextMenuEntry(normalizeContextMenuEntries(entry.submenu), id)
      if (found) return found
    }
  }
  return null
}

export function captureContextMenuPosition(
  event: MouseEvent | React.MouseEvent
): CapturedContextMenuPosition {
  const fromKeyboard = event.clientX === 0 && event.clientY === 0
  if (fromKeyboard && event.currentTarget instanceof Element) {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.round(rect.left + Math.min(rect.width / 2, 48)),
      y: Math.round(rect.top + rect.height / 2),
      fromKeyboard: true,
    }
  }
  return {
    x: Math.round(event.clientX),
    y: Math.round(event.clientY),
    fromKeyboard: false,
  }
}

export function dispatchContextMenuAt(
  rawEntries: readonly ContextMenuEntryInput[],
  pos: CapturedContextMenuPosition
): boolean {
  const entries = normalizeContextMenuEntries(rawEntries)
  if (entries.length === 0) return false

  if (nativeHandler) {
    closeWebContextMenu()
    const handled = nativeHandler(entries, pos)
    if (handled) return true
  }

  currentState = {
    open: true,
    x: pos.x,
    y: pos.y,
    entries,
  }
  emit()
  return true
}

/**
 * Open a context menu for application objects (rows, tabs, cards, files).
 * Delegates to any registered OS-native handler or falls back to `<WebContextMenuHost />`.
 */
export function openContextMenu(
  event: MouseEvent | React.MouseEvent,
  entries: readonly ContextMenuEntryInput[]
): boolean {
  const normalized = normalizeContextMenuEntries(entries)
  if (normalized.length === 0) return false
  event.preventDefault()
  event.stopPropagation()
  return dispatchContextMenuAt(normalized, captureContextMenuPosition(event))
}
