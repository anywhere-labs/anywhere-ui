#!/usr/bin/env node
import { mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const template = path.join(root, "templates/console-next")
const checkOnly = process.argv.includes("--check")

/**
 * Canonical source -> synced target mappings.
 * `templates/console-next/` and `skills/anywhere-ui/` are the single sources of
 * truth; running this script keeps `registry/` and the template's embedded
 * `.agents/skills/` copy 100% synchronized.
 */
const SKILL_REFERENCES = [
  "01-principles.md",
  "02-layout.md",
  "03-content.md",
  "04-components-and-solid-glass.md",
  "05-motion.md",
  "06-craft-and-polish.md",
]

const UI_COMPONENTS = [
  "alert-dialog.tsx",
  "avatar.tsx",
  "badge.tsx",
  "button.tsx",
  "card.tsx",
  "carousel.tsx",
  "checkbox.tsx",
  "collapsible.tsx",
  "dialog.tsx",
  "drawer.tsx",
  "drop-insertion-line.tsx",
  "dropdown-menu.tsx",
  "empty.tsx",
  "floating-surface.ts",
  "glass-pill.tsx",
  "hover-card.tsx",
  "input-group.tsx",
  "input.tsx",
  "item.tsx",
  "label.tsx",
  "popover.tsx",
  "progress.tsx",
  "progressive-blur.tsx",
  "radio-group.tsx",
  "scroll-area.tsx",
  "separator.tsx",
  "sheet.tsx",
  "sidebar.tsx",
  "skeleton.tsx",
  "sonner.tsx",
  "switch.tsx",
  "table.tsx",
  "tabs.tsx",
  "textarea.tsx",
  "tooltip.tsx",
  "virtual-list.tsx",
  "web-context-menu-host.tsx",
]

const CONSOLE_COMPONENTS = [
  "components/brand-wordmark.tsx",
  "components/copy-button.tsx",
  "components/document-title.tsx",
  "components/dropdown-select.tsx",
  "components/field.tsx",
  "components/spinner.tsx",
  "components/auth/code-input.tsx",
  "components/auth/password-input.tsx",
  "components/auth/provider-icon.tsx",
  "components/auth/use-cooldown.ts",
  "components/sign-in/inline-account-switcher.tsx",
  "components/sign-in/or-divider.tsx",
  "components/sign-in/sign-in-shell.tsx",
  "components/console/action-list.tsx",
  "components/console/collapsed-nav-bar.tsx",
  "components/console/confirm-dialog.tsx",
  "components/console/console-shell.tsx",
  "components/console/console-sidebar.tsx",
  "components/console/copyable-value.tsx",
  "components/console/data-table.tsx",
  "components/console/detail-list.tsx",
  "components/console/form-layout.tsx",
  "components/console/nav.ts",
  "components/console/page-header.tsx",
  "components/console/page-transition.tsx",
  "components/console/pagination.tsx",
  "components/console/search-input.tsx",
  "components/console/section-switcher.tsx",
  "components/console/status-capsule.tsx",
  "components/console/use-reveal-in-transition.ts",
  "components/console/user-avatar.tsx",
]

const WORKBENCH_COMPONENTS = [
  ["components/workbench/dock.tsx", "dock.tsx"],
  ["components/workbench/resize-handle.tsx", "resize-handle.tsx"],
  ["components/workbench/split-dialog.tsx", "split-dialog.tsx"],
  ["components/workbench/resizable-split-pane.tsx", "resizable-split-pane.tsx"],
  ["components/workbench/sidebar-reopen.tsx", "sidebar-reopen.tsx"],
  ["components/workbench/sidebar-flip-track.tsx", "sidebar-flip-track.tsx"],
  ["components/onboarding/reveal-text.tsx", "onboarding/reveal-text.tsx"],
  ["components/onboarding/slide-frame.tsx", "onboarding/slide-frame.tsx"],
  ["components/onboarding/onboarding.css", "onboarding/onboarding.css"],
]

const copies = [
  // Skill & 6-layer references into starter template
  [
    path.join(root, "skills/anywhere-ui/SKILL.md"),
    path.join(template, ".agents/skills/anywhere-ui/SKILL.md"),
  ],
  ...SKILL_REFERENCES.map((file) => [
    path.join(root, "skills/anywhere-ui/references", file),
    path.join(template, ".agents/skills/anywhere-ui/references", file),
  ]),
  // Theme, core utilities & hooks
  [
    path.join(template, "app/globals.css"),
    path.join(root, "registry/theme/files/globals.css"),
  ],
  [
    path.join(template, "app/harmonyos-sans-sc.css"),
    path.join(root, "registry/theme/files/harmonyos-sans-sc.css"),
  ],
  [
    path.join(template, "lib/utils.ts"),
    path.join(root, "registry/theme/files/utils.ts"),
  ],
  [
    path.join(template, "lib/ime.ts"),
    path.join(root, "registry/theme/files/ime.ts"),
  ],
  [
    path.join(template, "lib/soft-edge-scroll.ts"),
    path.join(root, "registry/theme/files/soft-edge-scroll.ts"),
  ],
  [
    path.join(template, "lib/sidebar-translucency.ts"),
    path.join(root, "registry/theme/files/sidebar-translucency.ts"),
  ],
  [
    path.join(template, "lib/context-menu.ts"),
    path.join(root, "registry/theme/files/context-menu.ts"),
  ],
  [
    path.join(template, "hooks/use-mobile.ts"),
    path.join(root, "registry/theme/files/use-mobile.ts"),
  ],
  [
    path.join(template, "hooks/use-panel-width.ts"),
    path.join(root, "registry/theme/files/use-panel-width.ts"),
  ],
  // UI primitives (includes Glass primitives & Carousel / Drawer / Context Menu)
  ...UI_COMPONENTS.map((file) => [
    path.join(template, "components/ui", file),
    path.join(root, "registry/ui/files", file),
  ]),
  // Console & auth kit components
  ...CONSOLE_COMPONENTS.map((rel) => [
    path.join(template, rel),
    path.join(root, "registry/console/files", rel.replace(/^components\//, "")),
  ]),
  // Workbench & onboarding kit components
  ...WORKBENCH_COMPONENTS.map(([srcRel, dstRel]) => [
    path.join(template, srcRel),
    path.join(root, "registry/workbench/files", dstRel),
  ]),
  // AI guardrail bundle (AGENTS.md + SKILL.md + 6 references + design-discipline.test.ts)
  [
    path.join(template, "AGENTS.md"),
    path.join(root, "registry/bundles/files/AGENTS.md"),
  ],
  [
    path.join(root, "skills/anywhere-ui/SKILL.md"),
    path.join(root, "registry/bundles/files/SKILL.md"),
  ],
  ...SKILL_REFERENCES.map((file) => [
    path.join(root, "skills/anywhere-ui/references", file),
    path.join(root, "registry/bundles/files/references", file),
  ]),
  [
    path.join(template, "tests/design-discipline.test.ts"),
    path.join(root, "registry/bundles/files/design-discipline.test.ts"),
  ],
]

const drifted = []
let updated = 0

for (const [src, dst] of copies) {
  const expected = readFileSync(src, "utf8")
  const actual = existsSync(dst) ? readFileSync(dst, "utf8") : null
  if (actual !== expected) {
    if (checkOnly) {
      drifted.push(`${path.relative(root, dst)} (from ${path.relative(root, src)})`)
    } else {
      mkdirSync(path.dirname(dst), { recursive: true })
      writeFileSync(dst, expected, "utf8")
      updated++
    }
  }
}

if (checkOnly) {
  if (drifted.length > 0) {
    console.error("Registry sync drift detected:\n" + drifted.map((d) => `  - ${d}`).join("\n"))
    console.error("\nRun `node scripts/sync-registry.mjs` to update synced files.")
    process.exit(1)
  }
  console.log(`All ${copies.length} synced registry files match canonical sources.`)
} else {
  console.log(`Synced ${copies.length} files (${updated} updated).`)
}
