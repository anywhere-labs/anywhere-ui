// Synchronizes Desktop native translucent sidebar attributes (`data-desktop-sidebar-translucent`,
// `data-desktop-sidebar-translucency`, and on Windows `data-desktop-sidebar-material`) on `<html>`
// and caches the latest preference in `localStorage` so a cold-start inline script in `RootLayout`
// can restore it before first paint without flicker.

export type SidebarTranslucencyLevel = 10 | 20 | 30
export type SidebarTranslucencyMaterial = "mica" | "acrylic"

export const DEFAULT_SIDEBAR_TRANSLUCENCY_KEY = "anywhere.desktop.sidebarTranslucency"
export const SIDEBAR_TRANSLUCENCY_EVENT = "anywhere:desktop-sidebar-translucency"

export const DEFAULT_SIDEBAR_TRANSLUCENCY_LEVEL: SidebarTranslucencyLevel = 20
export const DEFAULT_SIDEBAR_TRANSLUCENCY_MATERIAL: SidebarTranslucencyMaterial = "mica"

export interface SidebarTranslucencyState {
  enabled: boolean
  level: SidebarTranslucencyLevel
  material?: SidebarTranslucencyMaterial
}

export function normalizeSidebarTranslucencyLevel(value: unknown): SidebarTranslucencyLevel {
  if (value === 10 || value === 20 || value === 30) return value
  return DEFAULT_SIDEBAR_TRANSLUCENCY_LEVEL
}

export function normalizeSidebarTranslucencyMaterial(value: unknown): SidebarTranslucencyMaterial {
  if (value === "mica" || value === "acrylic") return value
  return DEFAULT_SIDEBAR_TRANSLUCENCY_MATERIAL
}

export function readCachedSidebarTranslucency(
  storageKey = DEFAULT_SIDEBAR_TRANSLUCENCY_KEY
): SidebarTranslucencyState | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { enabled?: unknown; level?: unknown; material?: unknown }
    if (typeof parsed.enabled !== "boolean") return null
    return {
      enabled: parsed.enabled,
      level: normalizeSidebarTranslucencyLevel(parsed.level),
      ...(parsed.material === "mica" || parsed.material === "acrylic"
        ? { material: parsed.material }
        : {}),
    }
  } catch {
    return null
  }
}

export function applySidebarTranslucencyToDocument(
  doc: Document,
  state: SidebarTranslucencyState,
  options?: { storageKey?: string; persist?: boolean; notify?: boolean }
): void {
  const root = doc.documentElement
  const level = normalizeSidebarTranslucencyLevel(state.level)
  const material =
    state.material !== undefined ? normalizeSidebarTranslucencyMaterial(state.material) : undefined
  const storageKey = options?.storageKey ?? DEFAULT_SIDEBAR_TRANSLUCENCY_KEY

  if (state.enabled) {
    root.dataset.desktopSidebarTranslucent = "true"
    root.dataset.desktopSidebarTranslucency = String(level)
    if (material) {
      root.dataset.desktopSidebarMaterial = material
    } else {
      delete root.dataset.desktopSidebarMaterial
    }
  } else {
    delete root.dataset.desktopSidebarTranslucent
    delete root.dataset.desktopSidebarTranslucency
    delete root.dataset.desktopSidebarMaterial
  }

  const normalizedState: SidebarTranslucencyState = {
    enabled: state.enabled,
    level,
    ...(material ? { material } : {}),
  }

  if (options?.persist !== false && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(normalizedState))
    } catch {
      // Ignore private/unavailable storage.
    }
  }

  if (options?.notify !== false && typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<SidebarTranslucencyState>(SIDEBAR_TRANSLUCENCY_EVENT, {
        detail: normalizedState,
      })
    )
  }
}

/**
 * Generates a small cold-start inline `<script>` body that restores cached translucent sidebar
 * attributes onto `<html>` before hydration so desktop shells never flash opaque on launch.
 */
export function buildSidebarTranslucencyInitScript(
  storageKey = DEFAULT_SIDEBAR_TRANSLUCENCY_KEY
): string {
  const escaped = JSON.stringify(storageKey)
  return `(function(){try{var raw=localStorage.getItem(${escaped});if(!raw)return;var s=JSON.parse(raw);if(!s||s.enabled!==true)return;var r=document.documentElement;r.dataset.desktopSidebarTranslucent="true";var l=(s.level===10||s.level===20||s.level===30)?s.level:20;r.dataset.desktopSidebarTranslucency=String(l);if(s.material==="mica"||s.material==="acrylic")r.dataset.desktopSidebarMaterial=s.material;}catch(e){}})();`
}
