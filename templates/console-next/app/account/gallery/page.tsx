"use client"

import { useState, type CSSProperties } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  FolderIcon,
  LayersIcon,
  MonitorIcon,
  MoonIcon,
  MoreHorizontalIcon,
  PanelRightIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  SettingsIcon,
  ShieldIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  SunIcon,
  TerminalIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

import "@/components/onboarding/onboarding.css"
import { BrandMark } from "@/components/brand-wordmark"
import { WORKBENCH_PATH } from "@/components/console/app-console"
import { DetailCard } from "@/components/console/detail-list"
import { PageContainer, PageHeader } from "@/components/console/page-header"
import { Pagination } from "@/components/console/pagination"
import { StatusCapsule, type StatusCapsuleItem } from "@/components/console/status-capsule"
import { DropdownSelect } from "@/components/dropdown-select"
import { Field } from "@/components/field"
import { useI18n } from "@/components/i18n-provider"
import { SlideFrame } from "@/components/onboarding/slide-frame"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Carousel } from "@/components/ui/carousel"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { DropInsertionLine, type DropEdge } from "@/components/ui/drop-insertion-line"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import {
  FLOATING_ELEVATED_SURFACE,
  FLOATING_SURFACE,
  FLOATING_TRAY_SURFACE,
} from "@/components/ui/floating-surface"
import { GlassPillGroup } from "@/components/ui/glass-pill"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Input } from "@/components/ui/input"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { ProgressiveBlur, type SoftEdgeVariant } from "@/components/ui/progressive-blur"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { SplitDialog, type SplitSection } from "@/components/workbench/split-dialog"
import { useIsMobile } from "@/hooks/use-mobile"
import { openContextMenu } from "@/lib/context-menu"
import { cn } from "@/lib/utils"

const ENTITY_DOT_CLASSES = [
  "bg-series-1",
  "bg-series-2",
  "bg-series-3",
  "bg-series-4",
  "bg-series-5",
  "bg-series-6",
  "bg-series-7",
  "bg-series-8",
  "bg-series-9",
  "bg-series-10",
  "bg-series-11",
  "bg-series-12",
  "bg-series-13",
  "bg-series-14",
  "bg-series-15",
  "bg-series-16",
] as const

type SplitTabId = "general" | "glass" | "shortcuts" | "security"

export default function GalleryPage() {
  const { locale, t } = useI18n()
  const { resolvedTheme, setTheme } = useTheme()
  const isMobile = useIsMobile()
  const zh = locale === "zh-CN"

  // Glass stage controls
  const [blurEnabled, setBlurEnabled] = useState(true)
  const [blurVariant, setBlurVariant] = useState<SoftEdgeVariant>("regular")
  const [showElevatedCard, setShowElevatedCard] = useState(false)
  const [multiNotice, setMultiNotice] = useState(true)

  // Page-flip & overlay demos
  const [splitOpen, setSplitOpen] = useState(false)
  const [splitSection, setSplitSection] = useState<SplitTabId | null>("general")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [onboardingOpen, setOnboardingOpen] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(0)
  const [onboardingDir, setOnboardingDir] = useState<1 | -1>(1)
  const [pageIndex, setPageIndex] = useState(1)

  // Controls showcase state
  const [switchOn, setSwitchOn] = useState(true)
  const [checked, setChecked] = useState(true)
  const [densityChoice, setDensityChoice] = useState("workbench")
  const [regionChoice, setRegionChoice] = useState("tokyo")
  const [collapsibleOpen, setCollapsibleOpen] = useState(false)
  const [dropEdge, setDropEdge] = useState<DropEdge>("after")
  const [activeTab, setActiveTab] = useState("overview")

  const statusItems: StatusCapsuleItem[] = multiNotice
    ? [
        {
          id: "sync",
          tone: "warning",
          icon: "warning",
          label: zh ? "同步延迟：等待工作节点恢复" : "Sync delayed: waiting for node",
          badge: zh ? "重连中" : "Retry",
          detail: zh
            ? "当前工作节点在 12 秒前断开连接，未发送的改动已暂存在本地浏览器中。"
            : "The remote node disconnected 12s ago. Unsent edits remain safely buffered locally.",
          technicalDetail: "mesh_tunnel_err: dial tcp 10.24.0.8:443: i/o timeout (attempt 2/5)",
          action: {
            label: zh ? "立即重连" : "Reconnect now",
            onClick: () => toast.success(zh ? "已触发重连" : "Reconnection triggered"),
          },
        },
        {
          id: "update",
          tone: "info",
          icon: "info",
          label: zh ? "检测到新版本 v2.0.0 可用" : "Version v2.0.0 is ready to install",
          detail: zh
            ? "包含三层渐进柔边优化与侧边栏双页水平翻页。"
            : "Includes three-scale progressive blur and two-pane sidebar flip transitions.",
        },
      ]
    : [
        {
          id: "ready",
          tone: "success",
          icon: "reconnected",
          label: zh ? "所有连接已恢复正常" : "All workspace channels connected",
        },
      ]

  const splitSections: SplitSection<SplitTabId>[] = [
    {
      id: "general",
      label: zh ? "通用偏好" : "General",
      Icon: SettingsIcon,
      group: "workspace",
      groupLabel: zh ? "工作区" : "Workspace",
      groupBadge: zh ? "同步" : "Synced",
    },
    {
      id: "glass",
      label: zh ? "玻璃与柔边" : "Glass & soft edge",
      Icon: SparklesIcon,
      group: "workspace",
    },
    {
      id: "shortcuts",
      label: zh ? "快捷键" : "Shortcuts",
      Icon: TerminalIcon,
      group: "device",
      groupLabel: zh ? "当前设备" : "This device",
      groupBadge: zh ? "本地" : "Local",
    },
    {
      id: "security",
      label: zh ? "安全与隐私" : "Security",
      Icon: ShieldIcon,
      group: "device",
    },
  ]

  const carouselCards = [
    {
      title: zh ? "1 · 侧边栏双页水平翻页" : "1 · Two-pane sidebar flip",
      summary: zh
        ? "头稳、底稳、中段 200% 轨道以 240ms 临界缓出滑移；内置 retained 退场保活与独立滚动记忆。"
        : "Fixed header & footer while the middle 200% track slides at 240ms critically damped ease-out with retained exit preservation.",
      tag: "SidebarFlipTrack",
    },
    {
      title: zh ? "2 · 主内容区按频率分层切页" : "2 · Frequency-aware route switching",
      summary: zh
        ? "高频工作台 0ms 瞬切零拖沓；低频控制台保留 320–420ms 定向 <ViewTransition>，抽屉内强制 NAV_STILL。"
        : "0ms instant switching in high-frequency workbenches; restrained directional <ViewTransition> in low-frequency consoles.",
      tag: "PageTransition",
    },
    {
      title: zh ? "3 · 局部二级钻取" : "3 · Local two-level drill-down",
      summary: zh
        ? "SplitDialog 在手机端自动降级为分组列表 → 带返回详情页；Picker 浮层采用 ±10px 轻位移并锁底锚。"
        : "SplitDialog degrades to list → detail on phones; picker drill-downs use ±10px directional crossfades with bottom-anchor locking.",
      tag: "SplitDialog",
    },
    {
      title: zh ? "4 · 内容区卡片翻页 & 叙事向导" : "4 · Card carousel & narrative slides",
      summary: zh
        ? "Carousel 支持 1 / N 计数、一键展开全部与 42px 触屏轻扫；首次引导专用 SlideFrame + RevealText 仪式感翻页。"
        : "Carousel pairs 1 / N tabular counters, expand-all toggle, and 42px swipe gestures; one-time onboarding uses SlideFrame + RevealText.",
      tag: "Carousel / SlideFrame",
    },
  ]

  const onboardingSlides = [
    {
      id: "welcome",
      kicker: zh ? "步骤 1 / 3 · 欢迎" : "Step 1 of 3 · Welcome",
      title: zh ? "克制之美，\n为专注而生。" : "Calm surfaces,\nbuilt for focus.",
      description: zh
        ? "95% 纯黑白中性色承重，让文字、状态与产品自己的灵魂字标成为唯一主角。"
        : "95% pure monochrome hierarchy lets typography, live state, and your product's own bespoke wordmark lead.",
    },
    {
      id: "glass",
      kicker: zh ? "步骤 2 / 3 · 材质" : "Step 2 of 3 · Materials",
      title: zh ? "四级悬浮与\n固态玻璃。" : "Four-tier Floating\n& Solid Glass.",
      description: zh
        ? "平面内容坚持无边框色阶，只把高清晰低开销的毛玻璃留给真正浮在滚动流之上的控制层。"
        : "Flat document cards stay borderless and opaque; calibrated frosted glass is reserved strictly for floating control chrome.",
    },
    {
      id: "ready",
      kicker: zh ? "步骤 3 / 3 · 就绪" : "Step 3 of 3 · Ready",
      title: zh ? "一套灵魂，\n跨端一致。" : "One soul,\nacross every screen.",
      description: zh
        ? "从固定视口工作台到居中决策控制台，每一像素都由自动化护栏守护。"
        : "From fixed-viewport workbenches to centered consoles, every invariant is enforced by automated discipline tests.",
    },
  ]

  const currentOnboarding = onboardingSlides[onboardingStep] ?? onboardingSlides[0]!

  const openDemoContextMenu = (e: React.MouseEvent) => {
    openContextMenu(e, [
      {
        id: "open",
        label: zh ? "在右侧面板打开" : "Open in right dock",
        icon: PanelRightIcon,
        shortcut: "⌘J",
        onSelect: () => toast.info(zh ? "已触发打开右侧面板" : "Open in right dock triggered"),
      },
      {
        id: "copy",
        label: zh ? "复制组件路径" : "Copy component path",
        icon: CopyIcon,
        shortcut: "⌘C",
        onSelect: () => toast.success(zh ? "已复制路径" : "Path copied"),
      },
      { type: "separator" },
      {
        id: "move",
        label: zh ? "归档至分组" : "Move to group",
        icon: FolderIcon,
        submenu: [
          {
            id: "glass-suite",
            label: "anywhere-glass",
            onSelect: () => toast.info("Moved to anywhere-glass"),
          },
          {
            id: "workbench-suite",
            label: "anywhere-workbench",
            onSelect: () => toast.info("Moved to anywhere-workbench"),
          },
        ],
      },
      { type: "separator" },
      {
        id: "remove",
        label: zh ? "移出收藏" : "Remove bookmark",
        icon: Trash2Icon,
        destructive: true,
        onSelect: () => toast.error(zh ? "已移出收藏（演示）" : "Removed bookmark (demo)"),
      },
    ])
  }

  return (
    <PageContainer className="max-w-5xl space-y-12 pb-20">
      <PageHeader
        title={t("gallery.title")}
        description={t("gallery.description")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            >
              {resolvedTheme === "dark" ? <SunIcon data-icon="inline-start" /> : <MoonIcon data-icon="inline-start" />}
              {resolvedTheme === "dark" ? t("common.themeLight") : t("common.themeDark")}
            </Button>
            <Button
              size="sm"
              render={<Link href={WORKBENCH_PATH} />}
              nativeButton={false}
            >
              {t("gallery.openWorkbench")}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        }
      />

      {/* 1. Surface Ladder & Color Quota */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold tracking-tight">
            {t("gallery.sectionSurfaces")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("gallery.sectionSurfacesDesc")}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { token: "bg-background", label: "Canvas", sub: "--background · Level 0", cls: "bg-background ring-1 ring-border" },
            { token: "bg-card", label: "Card (Borderless)", sub: "--card · Level 1", cls: "bg-card" },
            { token: "bg-surface-raised", label: "Raised / Muted", sub: "--surface-raised · Level 2", cls: "bg-surface-raised" },
            { token: "bg-surface-hover", label: "Hover / Accent", sub: "--surface-hover · Level 3", cls: "bg-surface-hover" },
          ].map((swatch) => (
            <div key={swatch.token} className={cn("rounded-card p-5", swatch.cls)}>
              <p className="text-sm font-medium text-foreground">{swatch.label}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{swatch.token}</p>
              <p className="mt-3 text-xs text-muted-foreground tabular-nums">{swatch.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{zh ? "语义状态通行证" : "Semantic status passes"}</CardTitle>
              <CardDescription>
                {zh
                  ? "彩色仅用于真实状态反馈与多实体识别，绝不作为装饰背景铺开。"
                  : "Chromatic hues appear strictly for live semantic status and multi-entity identifiers."}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{zh ? "反色主强调" : "Primary"}</Badge>
              <Badge variant="secondary">{zh ? "中性次级" : "Secondary"}</Badge>
              <Badge variant="outline">{zh ? "线框标签" : "Outline"}</Badge>
              <Badge className="bg-success/15 text-success">{zh ? "已连接" : "Connected"}</Badge>
              <Badge className="bg-warning/15 text-warning">{zh ? "需确认" : "Attention"}</Badge>
              <Badge variant="destructive">{zh ? "连接断开" : "Offline"}</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{zh ? "16 色实体圆点 & 8 色图表序列" : "16-color entity dots & 8-series chart palette"}</CardTitle>
              <CardDescription>
                {zh
                  ? "前 8 色同时用于图表序列（series-1..8），全 16 色用于设备/工作区识别圆点。"
                  : "Slots 1–8 power categorical charts; all 16 chromatic slots identify concurrent entities."}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2.5">
              {ENTITY_DOT_CLASSES.map((dotClass, idx) => (
                <div
                  key={dotClass}
                  className="inline-flex items-center gap-1.5 rounded-full bg-background px-2.5 py-1 text-xs text-muted-foreground tabular-nums"
                >
                  <span className={cn("size-2.5 rounded-full", dotClass)} aria-hidden />
                  <span>{idx + 1}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 2. Type Scale & Two-Tier Corner Geometry */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold tracking-tight">
            {t("gallery.sectionTypeGeometry")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("gallery.sectionTypeGeometryDesc")}</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>{zh ? "严格 6 级字号标尺" : "Six-step fixed type scale"}</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {[
                { size: "24px", token: "text-2xl font-semibold", sample: zh ? "页面主标题 Page Header" : "Page Header Title" },
                { size: "18px", token: "text-lg font-semibold", sample: zh ? "空态与大卡片标题 Empty Title" : "Empty State & Card Title" },
                { size: "16px", token: "text-base font-semibold", sample: zh ? "区块与弹窗标题 Section Heading" : "Section & Dialog Heading" },
                { size: "15px", token: "text-reading", sample: zh ? "长阅读正文与对话回复（line-height 1.7，iOS 自动 16px）" : "Reading prose & conversation replies (1.7 line-height)" },
                { size: "14px", token: "text-sm font-medium", sample: zh ? "基准控件、侧边栏、表单与按钮文字 1,280.40" : "Standard UI controls, rows, menus & tabular 1,280.40" },
                { size: "12px", token: "text-xs text-muted-foreground", sample: zh ? "仅用于元信息：时间戳、计数、徽章 · 2 分钟前" : "Metadata only: timestamps, counts, hints · 2m ago" },
              ].map((row) => (
                <div key={row.size} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <span className={cn("tabular-nums", row.token)}>{row.sample}</span>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                    {row.size}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>{zh ? "两级圆角与同心圆" : "Two-tier corners & concentricity"}</CardTitle>
              <CardDescription>
                {zh
                  ? "多行容器用 superellipse(1.35)，单行胶囊与圆形严格 corner-shape: round。"
                  : "Multi-line boxes use superellipse(1.35); single-line capsules stay strictly round."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-card bg-background p-4">
                <p className="text-sm font-medium">rounded-card (~31.2px)</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  superellipse(1.35) · G2 smooth container
                </p>
                <div className="mt-3 rounded-xl bg-card p-3">
                  <p className="text-xs text-muted-foreground">Nested inset panel (rounded-xl)</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <GlassPillGroup aria-label="Concentric capsule sample">
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Search">
                    <SearchIcon className="size-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Notify">
                    <BellIcon className="size-4" />
                  </Button>
                </GlassPillGroup>
                <span className="text-xs text-muted-foreground tabular-nums">
                  38px = 32px + 2×2px + 2×1px
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-3">
                <BrandMark size="sm" name="Bespoke Brand" />
                <span className="text-xs text-muted-foreground">
                  {zh ? "无裁剪 · currentColor" : "Unclipped · currentColor"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 3. Floating & Solid Glass Interactive Stage */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-heading text-base font-semibold tracking-tight">
              {t("gallery.sectionGlass")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("gallery.sectionGlassDesc")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["compact", "regular", "spacious"] as const).map((variant) => (
              <Button
                key={variant}
                type="button"
                size="xs"
                variant={blurVariant === variant ? "default" : "outline"}
                onClick={() => setBlurVariant(variant)}
              >
                {variant}
              </Button>
            ))}
            <Button
              type="button"
              size="xs"
              variant={blurEnabled ? "secondary" : "outline"}
              onClick={() => setBlurEnabled((v) => !v)}
            >
              {t("gallery.toggleBlur")}: {blurEnabled ? "ON" : "OFF"}
            </Button>
            <Button
              type="button"
              size="xs"
              variant={multiNotice ? "secondary" : "outline"}
              onClick={() => setMultiNotice((v) => !v)}
            >
              {t("gallery.toggleMultiNotice")}
            </Button>
            <Button
              type="button"
              size="xs"
              variant={showElevatedCard ? "secondary" : "outline"}
              onClick={() => setShowElevatedCard((v) => !v)}
            >
              {t("gallery.toggleElevated")}
            </Button>
          </div>
        </div>

        <div
          data-soft-edge-scroll-scope=""
          className="relative h-[460px] overflow-hidden rounded-card bg-background ring-1 ring-border"
        >
          {/* Tier 4: Three-scale top ProgressiveBlur (0 -> 16px scroll reveal) */}
          <ProgressiveBlur
            direction="top"
            barHeight={56}
            variant={blurVariant}
            safeArea={false}
            enabled={blurEnabled}
            className="z-20"
          />

          {/* Overlay top bar with Tier 1 GlassPillGroups */}
          <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-14 items-center justify-between px-4">
            <GlassPillGroup aria-label="Left toolbar" className="pointer-events-auto">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Workspace actions"
                onClick={() => toast.info(zh ? "固态玻璃胶囊点击响应" : "Solid Glass pill clicked")}
              >
                <LayersIcon className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="New item"
                onClick={() => toast.info(zh ? "新建起手动作" : "Quick create triggered")}
              >
                <PlusIcon className="size-4" />
              </Button>
            </GlassPillGroup>

            <GlassPillGroup aria-label="Right toolbar" className="pointer-events-auto">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Filter"
                onClick={() => setShowElevatedCard((v) => !v)}
              >
                <SlidersHorizontalIcon className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Refresh"
                onClick={() => toast.success(zh ? "已刷新实时视图" : "Live stream refreshed")}
              >
                <RefreshCwIcon className="size-4" />
              </Button>
            </GlassPillGroup>
          </header>

          {/* Tier 1 StatusCapsule (top-centered, zero CLS) */}
          <StatusCapsule
            items={statusItems}
            labels={{
              detailTitle: zh ? "状态详情" : "Status details",
              noticesTitle: (n) => (zh ? `${n} 条状态通知` : `${n} active notices`),
              close: t("common.close"),
              copyDetail: zh ? "复制详情" : "Copy details",
              copied: zh ? "已复制" : "Copied",
              copyFailed: t("common.copyFailed"),
              jump: zh ? "跳转" : "Jump",
            }}
          />

          {/* Full-bleed scrollable reading canvas */}
          <div
            data-soft-edge-scroller=""
            className="h-full overflow-y-auto overscroll-contain px-6 pt-24 pb-44"
          >
            <div className="prose-reading mx-auto max-w-2xl space-y-5">
              <p className="text-xs font-medium text-muted-foreground">
                {zh
                  ? "向下滚动阅读流，观察顶部三层渐进柔边（0.65px + 2px + 30px + sRGB scrim）从 scrollTop=0 清晰态平滑显影。"
                  : "Scroll down this reading stream to see the 3-layer progressive blur (0.65px + 2px + 30px + sRGB scrim) reveal over 0–16px."}
              </p>
              {Array.from({ length: 8 }, (_, idx) => (
                <div key={idx} className="rounded-2xl bg-card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
                      <span
                        className={cn("size-2 rounded-full", ENTITY_DOT_CLASSES[idx % ENTITY_DOT_CLASSES.length])}
                        aria-hidden
                      />
                      {zh ? `设计层次样本 #${idx + 1}` : `Optical layer sample #${idx + 1}`}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      0{idx + 1}:14
                    </span>
                  </div>
                  <p className="mt-2 text-reading text-foreground-secondary">
                    {zh
                      ? "在纯黑与纯白画布上，平面阅读内容始终保持无边框实色色阶；只有真正悬浮在滚动内容之上的控制胶囊、浮动输入区与三层顶部柔边，才使用经过校准的悬浮与固态玻璃材质。"
                      : "On pure black and pure white canvases, document content stays opaque and borderless; calibrated translucent glass is reserved strictly for floating toolbar pills, docked workbars, and the top progressive soft edge."}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom zero-blur S-curve scrim */}
          <ProgressiveBlur direction="bottom" safeArea={false} className="z-10" />

          {/* Bottom floating dock stack: Tier 3 Elevated / Tray + Tier 2 Floating Surface */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-4">
            <div className="pointer-events-auto w-full max-w-xl space-y-2">
              {showElevatedCard ? (
                <div
                  className={cn(
                    "floating-entry rounded-card p-4",
                    FLOATING_ELEVATED_SURFACE
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {zh ? "Tier 3 · 高权重决策浮卡（bg-card/95）" : "Tier 3 · Elevated decision card (bg-card/95)"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {zh
                          ? "当浮卡承载审批或破坏性确认时，可读性压倒通透感，提高不透明度并启用强发丝描边。"
                          : "For approval or critical decisions, legibility overrides translucency with 95% opacity and border-border-strong/65."}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t("common.close")}
                      onClick={() => setShowElevatedCard(false)}
                    >
                      <XIcon className="size-3.5" />
                    </Button>
                  </div>
                  <div className="mt-3 flex justify-end gap-2">
                    <Button type="button" variant="outline" size="xs" onClick={() => setShowElevatedCard(false)}>
                      {t("common.cancel")}
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      onClick={() => {
                        setShowElevatedCard(false)
                        toast.success(zh ? "已批准执行" : "Approved")
                      }}
                    >
                      {zh ? "允许执行" : "Allow once"}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    className={cn(
                      "floating-entry mx-4 -mb-2 flex items-center justify-between gap-2 rounded-t-2xl border-b-0 px-4 py-2 text-xs text-muted-foreground",
                      FLOATING_TRAY_SURFACE
                    )}
                  >
                    <span>
                      {zh ? "Tier 3 · 附着排队托盘（bg-muted/85）" : "Tier 3 · Attached queue tray (bg-muted/85)"}
                    </span>
                    <span className="tabular-nums">2 queued</span>
                  </div>
                  <div
                    className={cn(
                      "flex items-center gap-2 rounded-card px-4 py-2.5",
                      FLOATING_SURFACE
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                      {zh
                        ? "Tier 2 · 悬浮工作台面（bg-card/75 + backdrop-blur-xl）…"
                        : "Tier 2 · Floating work surface (bg-card/75 + backdrop-blur-xl)…"}
                    </span>
                    <Button
                      type="button"
                      size="icon-sm"
                      aria-label="Send"
                      onClick={() => toast.info(zh ? "已发送演示消息" : "Demo prompt submitted")}
                    >
                      <ArrowRightIcon className="size-4" />
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Page Flip & Multi-Depth Navigation (5 Categories) */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold tracking-tight">
            {t("gallery.sectionPageFlip")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("gallery.sectionPageFlipDesc")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSplitSection(isMobile ? null : "general")
              setSplitOpen(true)
            }}
          >
            <SettingsIcon data-icon="inline-start" />
            {t("gallery.openSplitDialog")}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setDrawerOpen(true)}>
            <PanelRightIcon data-icon="inline-start" />
            {t("gallery.openDrawer")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setOnboardingStep(0)
              setOnboardingDir(1)
              setOnboardingOpen(true)
            }}
          >
            <SparklesIcon data-icon="inline-start" />
            {t("gallery.openOnboarding")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            render={<Link href={WORKBENCH_PATH} />}
            nativeButton={false}
          >
            <MonitorIcon data-icon="inline-start" />
            {zh ? "体验侧边栏双页翻页 & 0ms 工作台" : "Try SidebarFlipTrack & 0ms Workbench"}
          </Button>
        </div>

        <Carousel
          items={carouselCards}
          labels={{
            ariaLabel: zh ? "五类翻页体系卡片" : "Five page-flip patterns",
            count: (n) => (zh ? `共 ${n} 项` : `${n} patterns`),
            expandAll: zh ? "展开全部" : "Expand all",
            collapse: zh ? "轮播" : "Carousel",
            previous: zh ? "上一张" : "Previous",
            next: zh ? "下一张" : "Next",
            slide: (i, n) => (zh ? `第 ${i} / ${n} 张` : `Slide ${i} of ${n}`),
          }}
          renderItem={(card) => (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  {card.title}
                </h3>
                <Badge variant="secondary">{card.tag}</Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{card.summary}</p>
            </div>
          )}
        />

        <div className="rounded-card bg-card px-6 py-4">
          <Pagination
            page={pageIndex}
            pageSize={10}
            total={48}
            showTotal
            onPageChange={setPageIndex}
            labels={{
              formatPage: ({ page, pageCount, total }) =>
                zh ? `第 ${page} / ${pageCount} 页 · 共 ${total} 条` : `Page ${page} of ${pageCount} · ${total} items`,
              previous: t("common.previousPage"),
              next: t("common.nextPage"),
            }}
          />
        </div>
      </section>

      {/* 5. Controls, Cards & List Craft */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-heading text-base font-semibold tracking-tight">
            {t("gallery.sectionControls")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("gallery.sectionControlsDesc")}</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{zh ? "胶囊按钮与表单控件" : "Pill buttons & form controls"}</CardTitle>
              <CardDescription>
                {zh
                  ? "单屏唯一实心 default 主动作，其余退为 outline 与无框 ghost；<Field> 自动绑定 label 与输入 ID。"
                  : "One solid default CTA per group; <Field> auto-links labels via useFieldId()."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button">{zh ? "保存更改" : "Save changes"}</Button>
                <Button type="button" variant="outline">{zh ? "导出配置" : "Export"}</Button>
                <Button type="button" variant="ghost">{zh ? "重置" : "Reset"}</Button>
                <Button type="button" variant="destructive">{zh ? "删除节点" : "Remove"}</Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={zh ? "工作区名称" : "Workspace name"}>
                  <Input defaultValue="Anywhere Studio" />
                </Field>
                <Field label={zh ? "默认区域" : "Default region"}>
                  <DropdownSelect
                    label={zh ? "默认区域" : "Default region"}
                    value={regionChoice}
                    onChange={setRegionChoice}
                    options={[
                      { value: "tokyo", label: zh ? "东京（低延迟）" : "Tokyo (low latency)" },
                      { value: "singapore", label: zh ? "新加坡" : "Singapore" },
                      { value: "frankfurt", label: zh ? "法兰克福" : "Frankfurt" },
                    ]}
                  />
                </Field>
              </div>

              <Field
                label={zh ? "自增高多行备注（field-sizing: content）" : "Auto-sizing notes (field-sizing: content)"}
              >
                <Textarea
                  placeholder={zh ? "输入多行文字时高度将平滑自适应…" : "Grows naturally as you type…"}
                />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                <div className="flex items-center gap-3">
                  <Switch checked={switchOn} onCheckedChange={setSwitchOn} aria-label="Toggle instant sync" />
                  <span className="text-sm text-foreground">
                    {zh ? "即时生效开关" : "Instant toggle"}
                  </span>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                  <Checkbox checked={checked} onCheckedChange={(v) => setChecked(Boolean(v))} />
                  <span>{zh ? "批量复选" : "Batch select"}</span>
                </label>
              </div>

              <RadioGroup value={densityChoice} onValueChange={setDensityChoice} className="flex flex-wrap gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <RadioGroupItem value="workbench" />
                  <span>{zh ? "高频作业态" : "Workbench mode"}</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <RadioGroupItem value="console" />
                  <span>{zh ? "低频决策态" : "Console mode"}</span>
                </label>
              </RadioGroup>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{zh ? "Tabs、Progress、HoverCard 与折叠" : "Tabs, Progress, HoverCard & Collapsible"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList>
                    <TabsTrigger value="overview">{zh ? "概览" : "Overview"}</TabsTrigger>
                    <TabsTrigger value="activity">{zh ? "动态" : "Activity"}</TabsTrigger>
                    <TabsTrigger value="empty">{zh ? "空态" : "Empty state"}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="overview" className="pt-3">
                    <Progress value={72}>
                      <ProgressLabel>{zh ? "本月同步配额" : "Monthly sync quota"}</ProgressLabel>
                      <ProgressValue />
                    </Progress>
                  </TabsContent>
                  <TabsContent value="activity" className="pt-3">
                    <ItemGroup>
                      <Item variant="default" size="sm" className="bg-background">
                        <ItemMedia variant="icon">
                          <CheckIcon />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>{zh ? "配置快照已校验" : "Snapshot verified"}</ItemTitle>
                          <ItemDescription>{zh ? "3 分钟前 · 零回归告警" : "3m ago · 0 guardrail warnings"}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                          <HoverCard>
                            <HoverCardTrigger
                              render={<Button type="button" variant="ghost" size="xs" />}
                            >
                              {zh ? "预览" : "Inspect"}
                            </HoverCardTrigger>
                            <HoverCardContent>
                              <p className="text-sm font-medium">{zh ? "自动化护栏通过" : "Guardrails passing"}</p>
                              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                {zh
                                  ? "无硬编码色值、两级圆角完好、中英文占位符 100% 对齐。"
                                  : "Zero hex colors, two-tier corners intact, bilingual i18n parity verified."}
                              </p>
                            </HoverCardContent>
                          </HoverCard>
                        </ItemActions>
                      </Item>
                    </ItemGroup>
                  </TabsContent>
                  <TabsContent value="empty" className="pt-3">
                    <Empty className="rounded-2xl bg-background py-6">
                      <EmptyHeader>
                        <EmptyMedia>
                          <LayersIcon />
                        </EmptyMedia>
                        <EmptyTitle>{zh ? "暂无待处理项" : "Nothing pending"}</EmptyTitle>
                        <EmptyDescription>
                          {zh
                            ? "独立图标不加灰圆底框，平静陈述当前状态。"
                            : "Bare standalone icon with calm, honest empty copy."}
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  </TabsContent>
                </Tabs>

                <Collapsible open={collapsibleOpen} onOpenChange={setCollapsibleOpen}>
                  <CollapsibleTrigger
                    render={
                      <button
                        type="button"
                        className="flex w-full cursor-pointer items-center justify-between rounded-full bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
                      />
                    }
                  >
                    <span>{zh ? "折叠细节（Collapsible）" : "Progressive disclosure (Collapsible)"}</span>
                    <ChevronDownIcon
                      className={cn(
                        "size-4 text-muted-foreground transition-transform duration-200",
                        collapsibleOpen && "rotate-180"
                      )}
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <p className="px-4 pt-3 text-sm leading-relaxed text-muted-foreground">
                      {zh
                        ? "AI 过程细节、技术日志与次要诊断默认安静折叠，让主视觉始终留给用户要读的结论。"
                        : "Diagnostic traces and secondary details stay folded by default so primary reading content owns the viewport."}
                    </p>
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{zh ? "上下文菜单与拖拽插入线" : "Context menu & drop insertion line"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div
                  onContextMenu={openDemoContextMenu}
                  className="relative flex items-center justify-between rounded-2xl bg-background px-4 py-3"
                >
                  <DropInsertionLine edge={dropEdge} placement="spaced" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {zh ? "可排序工作区行（支持右键）" : "Reorderable item (right-click enabled)"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {zh ? "顶层 Popover 上下文菜单 + 镂空首环插入线" : "Top-layer popover context menu + hollow-ring insertion line"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => setDropEdge((e) => (e === "before" ? "after" : "before"))}
                    >
                      {dropEdge}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t("gallery.openContextMenu")}
                      onClick={openDemoContextMenu}
                    >
                      <MoreHorizontalIcon className="size-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <DetailCard
          title={zh ? "面向人的结构化权益展示（DetailCard）" : "Human-first structured details (DetailCard)"}
          description={zh ? "前台页面只展示清晰自然语言与带单位对齐数值，绝不泄露原始字段键名或内部 slug。" : "End-user views display localized language and right-aligned tabular units — never raw technical field keys."}
          items={[
            {
              key: "cloud-storage",
              label: zh ? "云端传输空间" : "Cloud transfer storage",
              description: zh ? "用于跨设备临时传递大文件与截图，到期自动清理。" : "Temporary cross-device file storage with automatic expiry.",
              value: "2 GB",
            },
            {
              key: "workspace-nodes",
              label: zh ? "并发在线工作节点" : "Concurrent workspace nodes",
              description: zh ? "同一账号下可同时保持直连或加密通道的设备数量。" : "Devices simultaneously connected under one account.",
              value: zh ? "10 台" : "10 devices",
            },
          ]}
        />
      </section>

      {/* SplitDialog interactive demo */}
      <SplitDialog
        open={splitOpen}
        onOpenChange={setSplitOpen}
        title={zh ? "工作区设置" : "Workspace settings"}
        description={zh ? "多分组设置弹窗演示" : "Grouped multi-section settings modal demo"}
        sections={splitSections}
        section={splitSection}
        onSection={setSplitSection}
        labels={{ close: t("common.close"), back: zh ? "返回" : "Back" }}
        navFooter={
          <p className="px-2 text-xs text-muted-foreground">
            {zh ? "窄屏自动切为列表 → 详情" : "Auto-flips to list → detail on phones"}
          </p>
        }
        footer={
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setSplitOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setSplitOpen(false)
                toast.success(t("common.saved"))
              }}
            >
              {t("common.save")}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {splitSection === "glass"
              ? zh
                ? "顶部渐进柔边支持 compact / regular / spacious 三档延伸，并在窗口失焦时自动回退为高可读实色柔幕。"
                : "Top progressive blur supports compact, regular, and spacious presets, falling back to an opaque scrim when unfocused."
              : splitSection === "shortcuts"
                ? zh
                  ? "⌘B / Ctrl+B 折起侧边栏，⌘J / Ctrl+J 切换右侧 Dock，双击拖拽边线恢复默认宽度。"
                  : "Use ⌘B / Ctrl+B to collapse the sidebar, ⌘J / Ctrl+J for the right dock, and double-click resize handles to reset."
                : splitSection === "security"
                  ? zh
                    ? "涉及安全与权限的设置需先讲清便利与代价，再给出明确可控的开关。"
                    : "Security preferences explain trade-offs calmly in plain language before presenting controls."
                  : zh
                    ? "此窗口在宽屏下采用左分组导航轨 + 右独立滚动正文；在手机端全屏自动变为分组列表与带返回的二级详情页。"
                    : "Wide screens pair a grouped left rail with an independent scroll stage; phones automatically present a full-screen list → detail flow."}
          </p>
          <div className="rounded-card bg-card p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {zh ? "启用顶部渐进柔边" : "Enable top progressive blur"}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {zh ? "即时同步到上方交互画廊舞台。" : "Syncs immediately with the gallery stage."}
                </p>
              </div>
              <Switch checked={blurEnabled} onCheckedChange={setBlurEnabled} />
            </div>
          </div>
        </div>
      </SplitDialog>

      {/* Swipeable Bottom Drawer demo */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} swipeDirection="down" showSwipeHandle>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{zh ? "手势拖拽抽屉（Drawer）" : "Swipeable Drawer"}</DrawerTitle>
            <DrawerDescription>
              {zh
                ? "向下拖动顶部抓手即可 1:1 跟手关闭，背景遮罩透明度随滑动进度实时联动。"
                : "Drag downward from the grab handle for 1:1 physics dismissal with swipe-linked backdrop fade."}
            </DrawerDescription>
          </DrawerHeader>
          <div className="space-y-3 p-4">
            <div className="rounded-2xl bg-card p-4 text-sm text-muted-foreground">
              {zh
                ? "使用 Base UI Drawer 原生手势物理：滑动期间 duration-0 零延迟跟手，松手后按滑速动态缩时落位。"
                : "Built on Base UI Drawer: duration-0 while swiping, then velocity-scaled critically damped settle on release."}
            </div>
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button className="w-full" />}>
              {zh ? "知道了" : "Done"}
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Narrative Full-Screen Onboarding Slide demo */}
      {onboardingOpen && (
        <div className="aw-onboarding-viewport">
          <div className="aw-onboarding-shell">
            <div className="aw-onboarding-body">
              <header className="flex h-16 items-center justify-between">
                <BrandMark size="sm" name="Anywhere UI v2" />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setOnboardingOpen(false)}
                >
                  <XIcon data-icon="inline-start" />
                  {t("common.close")}
                </Button>
              </header>
              <main className="aw-onboarding-main">
                <div
                  key={currentOnboarding.id}
                  className={cn(
                    "aw-slide-page",
                    onboardingStep === 0 && "aw-slide-page-welcome"
                  )}
                  style={{ "--entry-x": `${onboardingDir * 22}px` } as CSSProperties}
                >
                  <SlideFrame
                    id={currentOnboarding.id}
                    kicker={currentOnboarding.kicker}
                    title={currentOnboarding.title}
                    description={currentOnboarding.description}
                    englishTitle={!zh}
                    backAction={
                      onboardingStep > 0 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setOnboardingDir(-1)
                            setOnboardingStep((s) => Math.max(0, s - 1))
                          }}
                        >
                          <ArrowLeftIcon data-icon="inline-start" />
                          {zh ? "上一步" : "Back"}
                        </Button>
                      ) : undefined
                    }
                    sideContent={
                      <div className="aw-onboarding-panel-card space-y-3">
                        <p className="text-xs font-medium text-muted-foreground tabular-nums">
                          {onboardingStep + 1} / {onboardingSlides.length}
                        </p>
                        <p className="text-base font-semibold tracking-tight text-foreground">
                          {zh ? "仅用于一次性的首次引导仪式" : "Reserved strictly for one-time onboarding"}
                        </p>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {zh
                            ? "RevealText 按自然标点意群以 400ms 轻柔去模糊显字，并在 prefers-reduced-motion 下完全降级为静态直出。"
                            : "RevealText reveals natural punctuation phrases with subtle blur-to-sharp ease-out and degrades cleanly under prefers-reduced-motion."}
                        </p>
                      </div>
                    }
                    actions={
                      onboardingStep < onboardingSlides.length - 1 ? (
                        <Button
                          type="button"
                          size="lg"
                          onClick={() => {
                            setOnboardingDir(1)
                            setOnboardingStep((s) => Math.min(onboardingSlides.length - 1, s + 1))
                          }}
                        >
                          {zh ? "继续" : "Continue"}
                          <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="lg"
                          onClick={() => setOnboardingOpen(false)}
                        >
                          {zh ? "完成预览" : "Finish preview"}
                        </Button>
                      )
                    }
                  />
                </div>
              </main>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
