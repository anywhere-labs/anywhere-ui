# Anywhere UI v2

[English](./README.en.md) · **简体中文**

**Anywhere UI v2** 是 Anywhere Labs 的 6 层 Web 设计系统、公开 shadcn GitHub Source Registry 与一键控制台/工作台脚手架。内置极简纯黑白灰视觉体系、**悬浮与固态玻璃（Floating & Solid Glass）**、完整侧边栏与 **5 类翻页体系**、实时交互组件画廊（`/account/gallery`）与固定视口工作台样例（`/workbench`），以及可按需加载的 6 层 AI Agent Skill 与自动化设计护栏。

## 一键初始化完整项目

无需预先安装全局 CLI，直接执行：

```bash
npx github:anywhere-labs/anywhere-ui my-workspace
```

支持交互式向导或非交互参数：

```bash
npx github:anywhere-labs/anywhere-ui my-workspace \
  --brand "My Workspace" \
  --locale zh-CN \
  --yes
```

常用参数：

| 参数 | 说明 |
| --- | --- |
| `--brand <name>` | 设置默认标题与 Wordmark 槽位名称（默认 `"My Workspace"`） |
| `--slug <name>` | 设置 `package.json` 的包名 |
| `--locale <en\|zh-CN>` | 设置默认兜底语言（浏览器仍会自动识别 `zh-CN` / `en`） |
| `--no-admin` | 仅保留个人账户与演示页面，省略 `/admin` 管理模块 |
| `--no-install` | 跳过 `corepack yarn install` |
| `--no-git` | 跳过 `git init` |
| `-y, --yes` | 跳过交互提问 |

### 接入真实业务与品牌识别（4 个入口文件）

生成后的项目立即可运行（`corepack yarn dev`），内置账户控制台、`/account/gallery` 交互组件画廊、`/workbench` 固定视口工作台样例与演示 CRUD；接入真实业务时只需修改：

1. **`lib/config.ts`**：品牌名称、描述、默认语言与功能开关。
2. **`components/brand-wordmark.tsx`**：在 `BrandMark` 槽位中换上你产品独一无二的专属单色 Wordmark（定制 SVG 字标、图形与文字组合等）。
3. **`lib/session.ts`**：实现 `AuthAdapter`（接入你的 Cookie Session、OIDC BFF 等后端）。
4. **`lib/items-store.ts`**：将示例 CRUD 查询与设置接口替换为真实业务 API。

---

## 在现有 Next.js 项目中按需安装（shadcn GitHub Registry）

本仓库是公开的 shadcn Source Registry，无需额外配置即可按套件或单组件安装：

```bash
# 基础主题 + 鸿蒙纯 CJK 字体 + 核心胶囊 / G2 UI 原语
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-base

# 完整控制台套件（ConsoleShell / AccountSwitcher / DataTable / FormLayout / DetailList / SignInShell）
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-console

# 悬浮与固态玻璃套件（GlassPillGroup / FLOATING_SURFACE / ProgressiveBlur / StatusCapsule）
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-glass

# 工作台与布局套件（Drawer / Dock / ResizeHandle / SplitDialog / ResizableSplitPane / SidebarFlipTrack / SidebarReopen / Carousel / WebContextMenuHost / DropInsertionLine / Card / Collapsible / Empty / HoverCard / Item / Progress / VirtualList）
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-workbench

# 首次引导整屏叙事翻页套件（SlideFrame / RevealText / onboarding.css）
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-onboarding

# AI 6 层设计护栏（AGENTS.md + SKILL.md + 6 份深度参考模块 + design-discipline.test.ts）
npx shadcn@latest add anywhere-labs/anywhere-ui/anywhere-ai-kit

# 按需安装单个组件
npx shadcn@latest add anywhere-labs/anywhere-ui/glass-pill
npx shadcn@latest add anywhere-labs/anywhere-ui/progressive-blur
npx shadcn@latest add anywhere-labs/anywhere-ui/status-capsule
npx shadcn@latest add anywhere-labs/anywhere-ui/dock
npx shadcn@latest add anywhere-labs/anywhere-ui/split-dialog
npx shadcn@latest add anywhere-labs/anywhere-ui/sidebar-flip-track
npx shadcn@latest add anywhere-labs/anywhere-ui/carousel
```

查看全部可用组件：

```bash
npx shadcn@latest list anywhere-labs/anywhere-ui
```

---

## 6 层设计体系亮点

完整设计手册见 [`docs/design-system.md`](./docs/design-system.md)（英文版 [`docs/design-system.en.md`](./docs/design-system.en.md)），AI Agent 总纲见 [`skills/anywhere-ui/SKILL.md`](./skills/anywhere-ui/SKILL.md) 与 `skills/anywhere-ui/references/01..06-*.md`：

- **第 1 层 · 设计原则**：间距 → 色阶 → 排版自然立层级，边框为最后手段；95% 纯黑白中性色承重 + 色彩配额制（8 色图表 + 16 色实体点）；鼓励每个新产品打造独一无二的专属 `BrandMark`；先定高频作业态 vs 低频决策态。
- **第 2 层 · 布局、完整侧边栏与 5 类翻页**：Workbench / Console / Focused Flow 三种原型绝不混用；侧边栏默认 `offcanvas` 折叠归零（`SidebarReopen` 固态玻璃胶囊、右缘拖拽调宽、`Drawer` + `data-base-ui-swipe-ignore="y"`、`.sidebar-scroll-fade`、桌面原生半透明 Token）；右侧 `Dock` 推挤/覆盖共享 React 树不卸载状态；`SplitDialog` 桌面分组轨 + 手机全屏列表→详情。
- **第 3 层 · 内容与排版**：严格 6 级字号（`12/14/15/16/18/24px`，iOS 16px 防缩放，禁任意字号）+ 3 档字重；纯 CJK 自托管 **HarmonyOS Sans SC** + 原生 SF Pro / Segoe UI；`tabular-nums` 对齐人读数字、`DetailCard`/`DetailList` 隐藏内部字段键名。
- **第 4 层 · 组件与 4 级悬浮固态玻璃**：平面卡片与常规弹窗/菜单保持实色；悬浮控制层分为 Tier 1 固态玻璃胶囊（`GlassPillGroup`）、Tier 2 悬浮台面（`FLOATING_SURFACE`）、Tier 3 托盘与高权重决策浮卡、Tier 4 三层渐进柔边（`ProgressiveBlur`，顶部 `0→16px` 滚动显影、底部零 blur）；两级 `corner-shape`（`superellipse(1.35)` + 正圆胶囊）与同心圆数学。
- **第 5 层 · 动效与 5 类翻页校准**：2×2 频率 × 空间矩阵；`DOCK_EASE = cubic-bezier(0.32, 0.72, 0, 1)` 临界缓出零过冲；工作台 0ms 瞬切、控制台定向 `<ViewTransition>`、`SidebarFlipTrack` 240ms + `retained` 退场保活、`Carousel` 一键展开、首次引导 `SlideFrame` + `RevealText`。
- **第 6 层 · 细节打磨与自动化护栏**：IME 安全回车（`isImeComposing`）、Chrome 144 `overscroll-behavior` 与 Chromium 根弹性防护、Backdrop Root 防隔离、`extendTailwindMerge`、全量静态单测守卫且强制扫描非空。

## 仓库目录与本地验证

| 目录 | 说明 |
| --- | --- |
| `docs/design-system.md` | 完整 6 层双语设计规范（英文版 `docs/design-system.en.md`） |
| `docs/email-design.md` | 事务邮件暗色优先双语规范（英文版 `docs/email-design.en.md`） |
| `templates/console-next/` | 权威单一数据源：Next.js 16 模板（含 `/account/gallery` 画廊与 `/workbench` 工作台样例） |
| `registry.json` & `registry/` | shadcn Source Registry 清单与同步文件 |
| `packages/create-anywhere-app/` | 零依赖 Node ESM 脚手架 CLI 与测试 |
| `skills/anywhere-ui/` | 精炼总纲 `SKILL.md` + `references/01..06-*.md` 6 层深度模块 |
| `scripts/sync-registry.mjs` | 将模板与 Skill 同步至 Registry（支持 `--check` 漂移检查） |

```bash
node scripts/sync-registry.mjs --check
npx --yes shadcn@latest registry validate ./registry.json
node --test packages/create-anywhere-app/test/cli.test.mjs
```
