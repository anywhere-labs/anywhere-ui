"use client"

import { useEffect, useMemo, useState, type CSSProperties } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import {
  ArrowLeftIcon,
  ArrowUpIcon,
  BellIcon,
  ChevronRightIcon,
  ComponentIcon,
  CopyIcon,
  FolderIcon,
  LayersIcon,
  MoonIcon,
  PanelLeftCloseIcon,
  PanelRightIcon,
  PlusIcon,
  SettingsIcon,
  SparklesIcon,
  SunIcon,
  TerminalIcon,
} from "lucide-react"
import { toast } from "sonner"

import { BrandMark } from "@/components/brand-wordmark"
import { ACCOUNT_HOME, GALLERY_PATH } from "@/components/console/app-console"
import { CollapsedNavBar } from "@/components/console/collapsed-nav-bar"
import { StatusCapsule, type StatusCapsuleItem } from "@/components/console/status-capsule"
import { useI18n } from "@/components/i18n-provider"
import { SessionGate } from "@/components/session-gate"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FLOATING_SURFACE } from "@/components/ui/floating-surface"
import { GlassPillGroup } from "@/components/ui/glass-pill"
import { Input } from "@/components/ui/input"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar"
import { Switch } from "@/components/ui/switch"
import { Dock } from "@/components/workbench/dock"
import { ResizableSplitPane } from "@/components/workbench/resizable-split-pane"
import { ResizeHandle } from "@/components/workbench/resize-handle"
import { SidebarFlipBackHeader, SidebarFlipTrack } from "@/components/workbench/sidebar-flip-track"
import { SidebarReopen } from "@/components/workbench/sidebar-reopen"
import { SplitDialog, type SplitSection } from "@/components/workbench/split-dialog"
import { usePanelWidth } from "@/hooks/use-panel-width"
import { APP_CONFIG } from "@/lib/config"
import { openContextMenu } from "@/lib/context-menu"
import { isImeComposing } from "@/lib/ime"
import { cn } from "@/lib/utils"

interface DemoWorkspace {
  id: string
  name: string
  dotClass: string
  branch: string
  items: { id: string; title: string; updated: string }[]
}

const DEMO_WORKSPACES: readonly DemoWorkspace[] = [
  {
    id: "core",
    name: "anywhere-ui",
    dotClass: "bg-series-1",
    branch: "v2",
    items: [
      { id: "tokens", title: "Surface ladder & color quota", updated: "2m" },
      { id: "glass", title: "Three-scale progressive blur", updated: "14m" },
      { id: "flip", title: "SidebarFlipTrack & Dock state", updated: "1h" },
    ],
  },
  {
    id: "console",
    name: "console-next",
    dotClass: "bg-series-3",
    branch: "main",
    items: [
      { id: "gallery", title: "Interactive gallery showcase", updated: "5m" },
      { id: "guardrails", title: "Design discipline tests", updated: "42m" },
    ],
  },
  {
    id: "cli",
    name: "create-anywhere-app",
    dotClass: "bg-series-5",
    branch: "main",
    items: [
      { id: "scaffold", title: "BrandMark decoupling", updated: "3h" },
      { id: "sync", title: "Registry sync pipeline", updated: "1d" },
    ],
  },
]

const MIN_MAIN_WIDTH_PX = 520

function WorkbenchInner() {
  const { locale, t } = useI18n()
  const { resolvedTheme, setTheme } = useTheme()
  const { open: sidebarOpen, toggleSidebar, isMobile } = useSidebar()
  const zh = locale === "zh-CN"

  const [viewportWidth, setViewportWidth] = useState(1440)
  useEffect(() => {
    const sync = () => setViewportWidth(window.innerWidth)
    sync()
    window.addEventListener("resize", sync)
    return () => window.removeEventListener("resize", sync)
  }, [])

  // Draggable left sidebar width (240..420px, double-click resets to 256px)
  const sidebarSpec = useMemo(
    () => ({
      key: "anywhere-ui.demo.sidebar-w",
      initial: 256,
      min: 240,
      max: () => Math.min(420, Math.round(viewportWidth * 0.32)),
    }),
    [viewportWidth]
  )
  const sidebarWidth = usePanelWidth(sidebarSpec)
  const [sidebarResizing, setSidebarResizing] = useState(false)

  // Right adaptive Dock (open by default on desktop; closed by default on mobile phones until tapped)
  const [dockOpen, setDockOpen] = useState(
    () => typeof window === "undefined" || window.innerWidth >= 768
  )
  const dockSpec = useMemo(
    () => ({
      key: "anywhere-ui.demo.dock-w",
      initial: 340,
      min: 280,
      max: () => Math.min(520, Math.round(viewportWidth * 0.45)),
    }),
    [viewportWidth]
  )
  const effectiveSidebarPx = !isMobile && sidebarOpen ? sidebarWidth.width : 0
  const dockOverlay = !isMobile && viewportWidth - effectiveSidebarPx - dockSpec.initial < MIN_MAIN_WIDTH_PX

  // Two-pane sidebar flip state
  const [flippedWorkspaceId, setFlippedWorkspaceId] = useState<string | null>(null)
  const [selectedItemId, setSelectedItemId] = useState("glass")

  // Stateful inspector input inside Dock (proves push <-> overlay preserves state without remount)
  const [inspectorNote, setInspectorNote] = useState("")
  const [inspectorCounter, setInspectorCounter] = useState(1)

  // Main stream composer & status capsule
  const [draft, setDraft] = useState("")
  const [entries, setEntries] = useState<Array<{ id: string; title: string; body: string }>>([
    {
      id: "e1",
      title: zh ? "工作台三栏空间主权" : "Three-column spatial sovereignty",
      body: zh
        ? "左侧边栏默认 offcanvas 折叠归零，不留 48px 窄图标轨；收起后左上角浮现固态玻璃 SidebarReopen 胶囊组。拖动侧栏右缘或右侧 Dock 左缘可 1:1 调宽，双击边线即刻还原。"
        : "The left sidebar folds completely offcanvas without reserving a 48px icon rail; SidebarReopen floats at top-left while collapsed. Drag either panel edge to resize 1:1 or double-click to reset.",
    },
    {
      id: "e2",
      title: zh ? "侧边栏双页水平翻页（SidebarFlipTrack）" : "Two-pane sidebar flip (SidebarFlipTrack)",
      body: zh
        ? "在左侧边栏点击任一工作区，中段 200% 轨道将以 240ms 临界缓出平滑滑入二级子域视图，头部品牌标识与底部入口稳如磐石；返回时第二页内容滞留保活，主页滚动位置丝毫不丢。"
        : "Click any workspace in the sidebar to slide the middle 200% track into Pane 2 at 240ms ease-out while header and footer stay anchored. Returning retains Pane 2 during exit and preserves Pane 1 scroll offset.",
    },
    {
      id: "e3",
      title: zh ? "右侧 Dock 三态自适应" : "Right Dock three-state adaptation",
      body: zh
        ? "宽屏推挤（push）保证主阅读区 ≥ 520px，中屏自动切为悬浮覆盖（overlay）并共享同一 React 节点树不丢失内部输入状态，手机端退化为底部可下滑关闭的手势 Drawer。"
        : "Wide viewports push main content while guarding a 520px minimum reading lane; narrower viewports switch to overlay without unmounting inner state; phones render a bottom swipeable Drawer.",
    },
    {
      id: "e4",
      title: zh ? "零 CLS 悬浮状态胶囊与顶部渐进柔边" : "Zero-CLS StatusCapsule & three-scale soft edge",
      body: zh
        ? "继续向下滚动即可看到顶部三层渐进柔边在 0–16px 间平滑显影，而底部浮动输入框下方的柔幕故意不叠 backdrop-filter 以保障流式输出帧率。"
        : "Scroll down to watch the three-scale top blur reveal over 0–16px; the bottom dock uses a zero-blur S-curve scrim to keep live streaming frame times fast.",
    },
  ])
  const [showStatus, setShowStatus] = useState(true)
  const [headerBlurOn, setHeaderBlurOn] = useState(true)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsSection, setSettingsSection] = useState<"layout" | "glass" | null>("layout")

  const statusItems: StatusCapsuleItem[] = showStatus
    ? [
        {
          id: "mode",
          tone: "info",
          icon: "info",
          label: dockOverlay
            ? zh
              ? "右侧面板已自动切为覆盖模式（保底 520px 阅读区）"
              : "Right dock switched to overlay mode (520px lane guarded)"
            : zh
              ? "工作台实时运行中 · 0ms 瞬时切换"
              : "Workbench active · 0ms instant switching",
          detail: zh
            ? "尝试缩放窗口宽度，或在右侧面板输入框中打字后切换宽度：内部状态不会因 push/overlay 切换而丢失。"
            : "Resize the browser window after typing in the right dock inspector: state persists seamlessly across push and overlay modes.",
          action: {
            label: zh ? "隐藏提示" : "Dismiss notice",
            onClick: () => setShowStatus(false),
          },
        },
      ]
    : []

  const settingsSections: SplitSection<"layout" | "glass">[] = [
    {
      id: "layout",
      label: zh ? "工作台布局" : "Workbench layout",
      Icon: LayersIcon,
      group: "workbench",
      groupLabel: zh ? "工作台" : "Workbench",
    },
    {
      id: "glass",
      label: zh ? "悬浮与柔边" : "Glass & blur",
      Icon: SparklesIcon,
      group: "workbench",
    },
  ]

  const submitEntry = () => {
    const clean = draft.trim()
    if (!clean) return
    setEntries((prev) => [
      ...prev,
      {
        id: `e-${Date.now()}`,
        title: zh ? "新增工作记录" : "New workspace note",
        body: clean,
      },
    ])
    setDraft("")
  }

  return (
    <div
      data-workbench-shell=""
      data-resizing={sidebarResizing ? "true" : undefined}
      style={{ "--sidebar-width": `${sidebarWidth.width}px` } as CSSProperties}
      className="group/sidebar-wrapper relative flex h-dvh w-full overflow-hidden bg-background text-foreground"
    >
      {/* Left resizable offcanvas Sidebar with 2-pane SidebarFlipTrack */}
      <Sidebar
        collapsible="offcanvas"
        mobileTitle={zh ? "工作台导航" : "Workbench navigation"}
        mobileDescription={zh ? "切换工作区与页面" : "Switch workspaces and pages"}
      >
        <SidebarHeader className="desktop-mac-sidebar-header px-3 pt-3 pb-1">
          <div className="flex h-9 items-center justify-between gap-2 pl-2">
            <Link
              href={ACCOUNT_HOME}
              className="inline-flex items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <BrandMark size="sm" name={APP_CONFIG.brandName} />
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("workbench.collapseSidebar")}
              onClick={toggleSidebar}
            >
              <PanelLeftCloseIcon className="size-4" />
            </Button>
          </div>
        </SidebarHeader>

        <SidebarContent className="overflow-hidden p-0!">
          <SidebarFlipTrack
            activeKey={flippedWorkspaceId}
            home={
              <div className="px-1 py-1">
                <SidebarGroup>
                  <SidebarGroupLabel>{zh ? "工作区（点击翻入二级页）" : "Workspaces (click to flip)"}</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {DEMO_WORKSPACES.map((ws) => (
                        <SidebarMenuItem key={ws.id}>
                          <SidebarMenuButton
                            onClick={() => setFlippedWorkspaceId(ws.id)}
                            onContextMenu={(e) =>
                              openContextMenu(e, [
                                {
                                  id: "drill",
                                  label: zh ? "翻入工作区详情" : "Open workspace pane",
                                  icon: FolderIcon,
                                  onSelect: () => setFlippedWorkspaceId(ws.id),
                                },
                                {
                                  id: "copy-branch",
                                  label: zh ? "复制分支名" : "Copy branch name",
                                  icon: CopyIcon,
                                  onSelect: () => toast.success(ws.branch),
                                },
                              ])
                            }
                          >
                            <span className={cn("size-2 shrink-0 rounded-full", ws.dotClass)} aria-hidden />
                            <span className="min-w-0 flex-1 truncate">{ws.name}</span>
                            <ChevronRightIcon className="size-3.5 text-muted-foreground" />
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                  <SidebarGroupLabel>{zh ? "快捷跳转" : "Navigation"}</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton render={<Link href={GALLERY_PATH} />}>
                          <ComponentIcon />
                          <span>{t("shell.navGallery")}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton render={<Link href={ACCOUNT_HOME} />}>
                          <ArrowLeftIcon />
                          <span>{t("workbench.backToConsole")}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </div>
            }
            renderDetail={(wsId) => {
              const ws = DEMO_WORKSPACES.find((w) => w.id === wsId) ?? DEMO_WORKSPACES[0]!
              return (
                <div className="flex flex-col gap-1 pb-4">
                  <SidebarFlipBackHeader
                    backLabel={t("workbench.backToList")}
                    title={
                      <span className="inline-flex items-center gap-2">
                        <span className={cn("size-2 rounded-full", ws.dotClass)} aria-hidden />
                        <span>{ws.name}</span>
                      </span>
                    }
                    trailing={<Badge variant="secondary">{ws.branch}</Badge>}
                    onBack={() => setFlippedWorkspaceId(null)}
                  />
                  <SidebarGroup>
                    <SidebarGroupContent>
                      <SidebarMenu>
                        {ws.items.map((item) => (
                          <SidebarMenuItem key={item.id}>
                            <SidebarMenuButton
                              isActive={selectedItemId === item.id}
                              onClick={() => {
                                setSelectedItemId(item.id)
                                toast.info(item.title)
                              }}
                            >
                              <TerminalIcon />
                              <span className="min-w-0 flex-1 truncate">{item.title}</span>
                              <span className="text-xs text-muted-foreground tabular-nums">
                                {item.updated}
                              </span>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                      </SidebarMenu>
                    </SidebarGroupContent>
                  </SidebarGroup>
                </div>
              )
            }}
          />
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSettingsOpen(true)}
            >
              <SettingsIcon data-icon="inline-start" />
              {t("workbench.openSettings")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={resolvedTheme === "dark" ? t("common.themeLight") : t("common.themeDark")}
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            >
              {resolvedTheme === "dark" ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
            </Button>
          </div>
        </SidebarFooter>

        {/* Desktop right-edge resize handle */}
        {!isMobile && sidebarOpen && (
          <ResizeHandle
            edge="right"
            width={sidebarWidth.width}
            min={sidebarSpec.min}
            max={sidebarSpec.max()}
            onPreview={sidebarWidth.preview}
            onCommit={sidebarWidth.commit}
            onReset={sidebarWidth.reset}
            onResizing={setSidebarResizing}
          />
        )}
      </Sidebar>

      {/* Center reading stage + right adaptive Dock */}
      <div className="relative flex min-w-0 flex-1 overflow-hidden">
        <main
          data-soft-edge-scroll-scope=""
          className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-background"
        >
          {/* Desktop overlay top blur + Solid Glass toolbar chrome */}
          <ProgressiveBlur
            direction="top"
            barHeight={56}
            variant="regular"
            enabled={headerBlurOn}
            className="z-20 max-md:hidden"
          />

          {/* Mobile overlay CollapsedNavBar */}
          <CollapsedNavBar
            overlay
            blurEnabled={headerBlurOn}
            brandName={APP_CONFIG.brandName}
            openLabel={t("shell.openNavigation")}
            actions={
              <GlassPillGroup aria-label="Mobile actions">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("workbench.toggleDock")}
                  onClick={() => setDockOpen((v) => !v)}
                >
                  <PanelRightIcon className="size-4" />
                </Button>
              </GlassPillGroup>
            }
          />

          {/* Floating top-left SidebarReopen when desktop sidebar is collapsed */}
          <SidebarReopen
            floating
            shortcut="⌘B"
            labels={{
              openNavigation: t("shell.openNavigation"),
              expandSidebar: t("workbench.expandSidebar"),
            }}
            actions={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="New note"
                onClick={() => toast.info(zh ? "快速新建" : "Quick create")}
              >
                <PlusIcon className="size-4" />
              </Button>
            }
          />

          {/* Floating top-right Solid Glass action group (desktop) */}
          <div className="window-no-drag absolute top-[9px] right-3 z-30 hidden items-center gap-2 md:flex">
            <GlassPillGroup aria-label="Workbench controls">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={zh ? "显示状态胶囊" : "Toggle status capsule"}
                aria-pressed={showStatus}
                onClick={() => setShowStatus((v) => !v)}
              >
                <BellIcon className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("workbench.openSettings")}
                onClick={() => setSettingsOpen(true)}
              >
                <SettingsIcon className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t("workbench.toggleDock")}
                aria-pressed={dockOpen}
                onClick={() => setDockOpen((v) => !v)}
              >
                <PanelRightIcon className="size-4" />
              </Button>
            </GlassPillGroup>
          </div>

          {/* Floating top-centered StatusCapsule */}
          <StatusCapsule
            items={statusItems}
            labels={{
              detailTitle: zh ? "工作台状态" : "Workbench status",
              close: t("common.close"),
              copyDetail: zh ? "复制" : "Copy",
            }}
          />

          {/* Main scrollable reading thread */}
          <div
            data-soft-edge-scroller=""
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-28 pb-36"
          >
            <div className="mx-auto max-w-2xl space-y-5">
              {entries.map((entry) => (
                <article
                  key={entry.id}
                  onContextMenu={(e) =>
                    openContextMenu(e, [
                      {
                        id: "copy-text",
                        label: zh ? "复制段落" : "Copy note",
                        icon: CopyIcon,
                        onSelect: () => {
                          void navigator.clipboard?.writeText(entry.body)
                          toast.success(zh ? "已复制" : "Copied")
                        },
                      },
                    ])
                  }
                  className="rounded-card bg-card p-6"
                >
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    {entry.title}
                  </h2>
                  <p className="mt-2 text-reading text-foreground-secondary">{entry.body}</p>
                </article>
              ))}

              {/* Embedded ResizableSplitPane showcase */}
              <ResizableSplitPane
                storageKey="anywhere-ui.demo.inner-split"
                initialWidth={210}
                minWidth={160}
                maxWidth={300}
                minRightWidth={220}
                className="min-h-52"
                left={
                  <div className="flex flex-col gap-1 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      {zh ? "可调宽分栏（左）" : "ResizableSplitPane (left)"}
                    </p>
                    <p className="mt-1 text-sm text-foreground">
                      {zh ? "拖动中间边线实时调宽，双击还原。" : "Drag divider to resize, double-click to reset."}
                    </p>
                  </div>
                }
                right={
                  <div className="flex flex-col gap-2 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      {zh ? "详情区（右）" : "Detail pane (right)"}
                    </p>
                    <p className="text-sm leading-relaxed text-foreground-secondary">
                      {zh
                        ? "基于 --split-left 自定义属性，窄屏自动纵向堆叠，避免内联宽度冲突。"
                        : "Uses --split-left CSS variable so narrow viewports stack cleanly without inline-width collisions."}
                    </p>
                  </div>
                }
              />
            </div>
          </div>

          {/* Bottom zero-blur scrim + Tier 2 FLOATING_SURFACE composer */}
          <ProgressiveBlur direction="bottom" className="z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-4">
            <div
              className={cn(
                "pointer-events-auto flex w-full max-w-2xl items-center gap-2 rounded-card px-4 py-2",
                FLOATING_SURFACE
              )}
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !isImeComposing(e)) {
                    e.preventDefault()
                    submitEntry()
                  }
                }}
                placeholder={
                  zh
                    ? "输入演示记录并按 Enter 发送（已启用 IME 防误发保护）…"
                    : "Type a workspace note and press Enter (IME-safe)…"
                }
                className="h-9 min-w-0 flex-1 bg-transparent text-reading text-foreground outline-none placeholder:text-muted-foreground"
              />
              <Button
                type="button"
                size="icon-sm"
                disabled={!draft.trim()}
                aria-label={zh ? "发送" : "Send"}
                onClick={submitEntry}
              >
                <ArrowUpIcon className="size-4" />
              </Button>
            </div>
          </div>
        </main>

        {/* Right Adaptive Dock (push <-> overlay preserving state, mobile bottom Drawer) */}
        <Dock
          open={dockOpen}
          onOpenChange={setDockOpen}
          spec={dockSpec}
          overlay={dockOverlay}
          mobileDrawer
          mobileTitle={zh ? "右侧检查器" : "Inspector dock"}
          mobileDescription={zh ? "三态自适应面板内容" : "Adaptive dock panel content"}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {zh ? "右侧检查器" : "Inspector"}
              </span>
              <Badge variant="secondary">
                {isMobile ? "Drawer" : dockOverlay ? "overlay" : "push"}
              </Badge>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("common.close")}
              onClick={() => setDockOpen(false)}
            >
              <ChevronRightIcon className="size-4" />
            </Button>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4">
            <div className="rounded-2xl bg-card p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {zh ? "跨模式状态保活测试" : "State persistence across push ↔ overlay"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {zh
                  ? "改动下方草稿或计数器后再缩放窗口：因为共享同一 React 树，状态绝不会重置。"
                  : "Edit the note or counter below and resize the viewport: state survives push/overlay transitions."}
              </p>
              <div className="mt-3 space-y-2.5">
                <Input
                  value={inspectorNote}
                  onChange={(e) => setInspectorNote(e.target.value)}
                  placeholder={zh ? "在此输入临时草稿…" : "Type draft note here…"}
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {zh ? `计数值：${inspectorCounter}` : `Counter: ${inspectorCounter}`}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setInspectorCounter((c) => c + 1)}
                  >
                    +1
                  </Button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-card p-4 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                {zh ? "当前空间测量" : "Live spatial telemetry"}
              </p>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Viewport</span>
                <span className="font-mono tabular-nums">{viewportWidth}px</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Sidebar</span>
                <span className="font-mono tabular-nums">
                  {sidebarOpen ? `${sidebarWidth.width}px` : "0px (offcanvas)"}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Dock mode</span>
                <span className="font-mono">{isMobile ? "drawer" : dockOverlay ? "overlay" : "push"}</span>
              </div>
            </div>
          </div>
        </Dock>
      </div>

      {/* Grouped SplitDialog inside Workbench */}
      <SplitDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        title={t("workbench.openSettings")}
        description={zh ? "工作台设置" : "Workbench settings"}
        sections={settingsSections}
        section={settingsSection}
        onSection={setSettingsSection}
        labels={{ close: t("common.close"), back: zh ? "返回" : "Back" }}
      >
        <div className="space-y-4">
          <div className="rounded-card bg-card p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {zh ? "顶部渐进柔边模糊" : "Top progressive soft-edge blur"}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {zh ? "关闭时平滑切换为高可读实色渐变柔幕，几何高度不变。" : "Falls back to a high-legibility sRGB scrim with identical geometry."}
                </p>
              </div>
              <Switch checked={headerBlurOn} onCheckedChange={setHeaderBlurOn} />
            </div>
          </div>
          <div className="rounded-card bg-card p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {zh ? "显示顶部状态胶囊" : "Show top status capsule"}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {zh ? "零 CLS 悬浮于顶部操作栏下方。" : "Floats with zero CLS directly beneath top chrome."}
                </p>
              </div>
              <Switch checked={showStatus} onCheckedChange={setShowStatus} />
            </div>
          </div>
        </div>
      </SplitDialog>
    </div>
  )
}

export default function WorkbenchPage() {
  return (
    <SessionGate>
      <SidebarProvider defaultOpen className="h-dvh min-h-0 overflow-hidden">
        <WorkbenchInner />
      </SidebarProvider>
    </SessionGate>
  )
}
