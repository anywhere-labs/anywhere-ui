import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import { cn } from "@/lib/utils"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

function walk(dir: string, extensions: readonly string[]): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walk(full, extensions))
    else if (extensions.some((ext) => full.endsWith(ext))) out.push(full)
  }
  return out
}

const componentFiles = [
  ...walk(path.join(root, "app"), [".tsx"]),
  ...walk(path.join(root, "components"), [".tsx"]),
]

describe("Anywhere UI v2 design discipline", () => {
  it("uses semantic color tokens only: no hard-coded hex colors or raw Tailwind palette classes in TSX", () => {
    expect(componentFiles.length).toBeGreaterThan(20)
    const hexOffenders: string[] = []
    const paletteOffenders: string[] = []
    const hex = /(?<![\w&])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/
    const paletteRe =
      /\b(?:bg|text|border|ring|from|to|via)-(?:emerald|green|amber|yellow|sky|blue|red|rose|indigo|purple|violet|pink|cyan|teal|lime|orange)-\d{2,3}\b/

    for (const file of componentFiles) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, index) => {
          const themeColorMeta =
            file.endsWith(path.join("app", "layout.tsx")) && /color: "#/.test(line)
          if (hex.test(line) && !themeColorMeta) {
            hexOffenders.push(`${path.relative(root, file)}:${index + 1}`)
          }
          if (paletteRe.test(line)) {
            paletteOffenders.push(`${path.relative(root, file)}:${index + 1}`)
          }
        })
    }
    expect(hexOffenders).toEqual([])
    expect(paletteOffenders).toEqual([])
  })

  it("preserves two-tier G2 corner geometry, card/reading tokens, and extendTailwindMerge behavior", () => {
    const css = readFileSync(path.join(root, "app/globals.css"), "utf8")
    expect(css).toContain("@supports (corner-shape: superellipse(1.35))")
    expect(css).toContain("corner-shape: superellipse(1.35)")
    expect(css).toContain("corner-shape: round")
    expect(css).not.toContain('[class*="-full"]')
    expect(css).toContain("--radius: 0.75rem;")
    expect(css).toContain("--radius-card-max: 32px;")
    expect(css).toContain("--radius-card: min(var(--radius-4xl), var(--radius-card-max));")
    expect(css).toContain("--text-reading: var(--reading-size);")
    expect(css).toContain('"HarmonyOS Sans SC", "SF Pro Text"')

    // Verify `extendTailwindMerge` cleanly resolves custom radius & reading font-size utilities.
    expect(cn("rounded-full", "rounded-card")).toBe("rounded-card")
    expect(cn("rounded-card", "rounded-2xl")).toBe("rounded-2xl")
    expect(cn("rounded-t-2xl", "rounded-t-card")).toBe("rounded-t-card")
    expect(cn("text-sm", "text-reading")).toBe("text-reading")
    expect(cn("text-reading", "text-base")).toBe("text-base")
    expect(cn("text-base", "text-display")).toBe("text-display")
    expect(cn("text-heading", "text-2xl")).toBe("text-2xl")
  })

  it("loads HarmonyOS Sans SC for CJK only without overriding Latin/ASCII", () => {
    const fontCss = readFileSync(path.join(root, "app/harmonyos-sans-sc.css"), "utf8")
    expect(fontCss).toContain('font-family: "HarmonyOS Sans SC";')
    expect(fontCss).not.toContain("font-text-")
    expect(fontCss).not.toMatch(/unicode-range:[^\n]*U\+20-7E/i)
  })

  it("keeps the sidebar wordmark hover-free, mobile trigger standalone, and BrandMark unclipped", () => {
    expect(componentFiles.length).toBeGreaterThan(20)
    const switcher = readFileSync(
      path.join(root, "components/console/section-switcher.tsx"),
      "utf8"
    )
    expect(switcher).not.toContain("hover:bg-sidebar-accent")

    const navBar = readFileSync(
      path.join(root, "components/console/collapsed-nav-bar.tsx"),
      "utf8"
    )
    expect(navBar).not.toMatch(
      /<Button\b(?:(?!<\/Button>)[\s\S])*?<Brand(?:Mark|Wordmark)\b/
    )

    const clipOffenders: string[] = []
    for (const file of componentFiles) {
      const source = readFileSync(file, "utf8")
      if (/<[a-zA-Z]+[^>]*\b(?:truncate|overflow-hidden)\b[^>]*>\s*<Brand(?:Mark|Wordmark)\b/.test(source)) {
        clipOffenders.push(path.relative(root, file))
      }
    }
    expect(clipOffenders).toEqual([])
  })

  it("enforces the strict 6-step type scale with no arbitrary font sizes (tiny avatar initials exempt)", () => {
    expect(componentFiles.length).toBeGreaterThan(20)
    const arbitraryFontSize = /\btext-\[\d+(?:\.\d+)?(?:px|rem|em)\]/
    const offenders: string[] = []
    for (const file of componentFiles) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, index) => {
          const isAvatarInitial = /<UserAvatar\b/.test(line)
          if (arbitraryFontSize.test(line) && !isAvatarInitial) {
            offenders.push(`${path.relative(root, file)}:${index + 1}`)
          }
        })
    }
    expect(offenders).toEqual([])
  })

  it("guards workbench overscroll elasticity and Chrome 144 universal overscroll-behavior traps", () => {
    const css = readFileSync(path.join(root, "app/globals.css"), "utf8")
    const rootBlockMatch = css.match(/html:has\(\[data-workbench-shell\]\)[\s\S]*?\}/)
    expect(rootBlockMatch).not.toBeNull()
    expect(rootBlockMatch![0]).toContain("overflow: hidden;")
    expect(rootBlockMatch![0]).toContain("overscroll-behavior: contain;")
    expect(rootBlockMatch![0]).toContain("overscroll-behavior-x: none;")
    expect(rootBlockMatch![0]).not.toContain("overscroll-behavior: none;")

    // Chrome 144+ applies `overscroll-behavior` to non-scrollable `overflow: hidden` elements
    // (such as `.truncate` rows). Universal `*` rules with `overscroll-behavior` trap touch drags.
    expect(css).not.toMatch(/\*\s*\{[^}]*overscroll-behavior/)
  })

  it("keeps identical queryFn shapes for every shared React Query key", () => {
    const files = [
      ...walk(path.join(root, "app"), [".ts", ".tsx"]),
      ...walk(path.join(root, "components"), [".ts", ".tsx"]),
      ...walk(path.join(root, "lib"), [".ts", ".tsx"]),
    ]
    expect(files.length).toBeGreaterThan(25)

    let scannedQueries = 0
    const shapesByKey = new Map<string, Set<string>>()
    for (const file of files) {
      const source = readFileSync(file, "utf8")
      for (const match of source.matchAll(/useQuery\(\{[\s\S]*?\n\s*\}\)/g)) {
        const block = match[0]
        const keyMatch = block.match(/queryKey:\s*([^\n,]+)/)
        const fnMatch = block.match(
          /queryFn:\s*([\s\S]*?)(?:,\s*(?:enabled|staleTime|placeholderData|retry)|\n\s*\})/
        )
        if (!keyMatch || !fnMatch) continue
        scannedQueries += 1
        const keyName = keyMatch[1].trim().replace(/\(.*\)/, "(...)")
        const normalizedFn = fnMatch[1]
          .replace(/\s+/g, " ")
          .replace(/,\s*$/, "")
          .trim()
        if (!shapesByKey.has(keyName)) shapesByKey.set(keyName, new Set())
        shapesByKey.get(keyName)!.add(normalizedFn)
      }
    }
    expect(scannedQueries).toBeGreaterThan(0)
    const mismatches = [...shapesByKey.entries()]
      .filter(([, fns]) => fns.size > 1)
      .map(([key, fns]) => `${key}: ${[...fns].join(" VS ")}`)
    expect(mismatches).toEqual([])
  })
})
