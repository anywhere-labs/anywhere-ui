# Anywhere UI v2 设计系统规范

**简体中文** · [English](./design-system.en.md)

**Anywhere UI v2** 是 Anywhere Labs 面向所有 Web 工作台、控制台、账户中心与管理后台的统一视觉与交互设计系统。本规范将真实产品实战沉淀为 **6 层设计体系**——从设计原则、空间布局与侧边栏、内容排版、组件与悬浮固态玻璃（Floating & Solid Glass）、五类翻页与物理动效，到像素级细节打磨与自动化护栏——由本仓库作为唯一单一数据源持续维护，并通过公开 shadcn GitHub Registry 与一键脚手架分发。

> AI 编码助手请优先阅读总纲 [`skills/anywhere-ui/SKILL.md`](../skills/anywhere-ui/SKILL.md)，并按任务按需加载 [`skills/anywhere-ui/references/01..06-*.md`](../skills/anywhere-ui/references/)。

---

## 第 1 层：设计原则（Design Principles）

每一条原则都立在「两个同样有害的极端」之间的刀锋上：

### 1.1 层级靠「间距 → 色阶 → 排版」自然立起来，边框是最后手段

- **避开两端**：一边是「框中套框」的线条噪音，一边是没有明确明暗阶梯的「糊成一片」。
- **四步递减工具**：
  1. **间距分组（Proximity）**：组内紧凑（`4–8px`），区块间留白 ≥ 2 倍组内间距。
  2. **纯黑白明暗色阶**：
     - **深色模式（默认 `.dark`）**：纯黑画布 `#000000` → 无边框卡片 `#141414` → 抬升/浮层 `#191919` → 悬停/强调 `#252525` → 次级 `#262626`。
     - **浅色模式（一等公民 `:root`）**：纯白画布 `#ffffff` → 卡片 `#f3f3f3` → 抬升/柔和 `#ececec` → 悬停/次级 `#e4e4e4`（侧边栏选中态特意校深至 `oklch(0.92 0 0)`）。
  3. **字重与明度**：用 `600 / 500 / 400` 字重与 `foreground / foreground-secondary / muted-foreground` 区分主次，**不靠把正文缩一号**制造层级。
  4. **边框仅发给 3 种明确场景**：① 可交互非主动作边界（`outline` 线框按钮、输入框）；② 同色阶相邻区切割与卡片内行间 `10%` 发丝线；③ 悬浮玻璃的光学轮廓。
- **无边框底线**：卡片（`rounded-card bg-card`）、主题瓷砖、头像（`UserAvatar`）无边框；**独立图标绝不套灰圆底或方框**，直接渲染 `size-6`–`size-8 stroke-[1.5]`；纯图标操作按钮统一无框 `Button variant="ghost"`。

### 1.2 中性色承重，色彩实行「配额制」，内容是唯一主角

- **95% 面积归纯黑白灰中性色**：深色纯黑不偏蓝紫，浅色独立校对保证所有次要文字在每层表面达到 ≥ 4.5:1 对比度。`.tsx` 中严禁硬编码十六进制色值或 Tailwind 原始色板类（如 `bg-blue-500`）。
- **唯一主强调色**：反色高对比胶囊（`bg-foreground text-background`，`variant="default"`），同屏/同弹窗只允许 **1 个** 实心主动作。
- **彩色仅发给 3 类极小面积通行证**：
  1. **真实语义状态**：`--success`（绿）、`--warning`（琥珀）、`--destructive`（红）。
  2. **多实体识别与图表**：8 色图表定性序列（`--series-1..8` + `--series-other`，图内永不循环）与 16 色实体识别小圆点（`--series-1..16`）。
  3. **克制的公开页 Hero 金属渐变**：`--silver`、`--gold`、`--gradient-connect` 仅限入口宣传标题。
- **第二步去宣传**：产品说明与宣传装饰只属于入口与第一步；进入实际操作步骤、表单或弹窗后立刻退场。

### 1.3 Wordmark 品牌原则（灵魂锚点）

在高度克制的纯黑白中性界面里，**Wordmark 是最能承载产品独特性格与辨识度的灵魂锚点**。

- **引导每个新产品设计独一无二的专属 Wordmark**：不要把脚手架里的默认文字占位当作最终品牌。每个产品都应结合自身定位与气质，在 `components/brand-wordmark.tsx`（`BrandMark` 槽位）中落位自己的定制字标、图形标志与文字组合，或具备鲜明性格的字形与比例。
- **设计系统只规定 Wordmark 在黑白壳层中的 6 条通用边界**：
  1. **单色 `currentColor` 锐利成立**：在纯黑 `#000000` 与纯白 `#ffffff` 下皆清晰有力，不依赖阴影或彩色渐变。
  2. **大小尺幅通吃**：顶栏小尺寸（`size="sm"`）与入口大尺寸（`size="lg"`）皆保持平衡。
  3. **侧栏/顶栏零悬停底色**：`SectionSwitcher` 顶栏 Wordmark 严禁出现 `hover:bg-sidebar-accent` 选中背景，仅点击触发交互并保留键盘焦点环。
  4. **移动端独立并列**：`CollapsedNavBar` 中展开侧边栏按钮为独立图标按钮，与右侧 `<BrandMark>` 视觉分离。
  5. **绝不裁切**：严禁给 `<BrandMark>` 外层套 `truncate` 或 `overflow-hidden`。
  6. **明暗自适应图标**：配套使用内嵌 `prefers-color-scheme` 的 `public/favicon.svg` 与明暗 PNG。

### 1.4 先定「场景密度态」，再画一像素

- **高频作业态（Workbench）**：固定视口壳层（`h-dvh overflow-hidden`）、紧凑有序、各栏独立滚动、可拖拽调宽、快捷键优先、**0ms 瞬时切换**。
- **低频决策态（Console / Settings / Auth / Onboarding）**：左导航 + 自然文档流或单列居中聚焦、慷慨留白、一步一决策、前置验证通过后再渐进展开敏感输入、克制的定向 `<ViewTransition>`。

### 1.5 直觉高于教学、做完即反问、诚实高于讨好、跨端同魂与物理诚实

- **每个功能与每句话的「用户视角反问」（交付前必修）**：做出功能或写完文案绝不是终点，必须退回用户视角逐项审问：
  - **做出来的每一个功能**：用户用起来是否符合直觉？是否足够简单（还有哪些步骤、选项或概念可以删减）？整个路径里还存在哪些阻碍与卡点？
  - **写出来的每一句话**：用户看到它，对当前正在做的这件事（上下文）有没有实际影响？这句话是不是必要的（删掉是否会影响判断或安全）？会不会反而让用户产生疑惑、犹豫或误解？
- 跨作用域设置给一键直达路牌，不写大段找入口说明；异步加载中 / 失败 / 真为空严格三态分离；安全/权限/费用取舍平静对等讲清「便利与代价」；破坏性确认必答三要素（会发生什么 + 什么不受影响 + 能否恢复）。
- 跨端共享色阶、排版气质、连续圆角与临界阻尼灵魂；原生端用 OS 折射材质，Web 端用高清晰低开销的**悬浮与固态玻璃**；流畅度、0 CLS 与无障碍降级是视觉完成度本身。

---

## 第 2 层：布局架构、完整侧边栏与 5 类翻页体系（Layout & Navigation）

### 2.1 三种宏观页面原型（绝不混用）

| 原型 | 结构 | 滚动归属 | 典型场景 |
| --- | --- | --- | --- |
| **Workbench（工作台）** | 固定视口持久化壳层（`data-workbench-shell=""`，`h-dvh overflow-hidden`），1–3 栏 | 各栏各自独立 `overflow-y-auto overscroll-contain` | 对话/会话、代码/终端、实时多栏工作区 |
| **Console（控制台）** | 左侧 `Sidebar` + `SidebarInset` 限宽正文（`max-w-3xl`–`max-w-5xl`） | 自然文档流滚动 | 账户首页、资料、组件画廊、管理列表与设置 |
| **Focused Flow（聚焦流）** | 无侧栏单列居中（`SignInShell`、授权同意、邀请）；公开页共享 `--header-width: 1140px` + 动态 `--header-gutter` | 自然文档流滚动 | 登录、多步验证、独立引导、公开文档 |

- 聚焦流页脚紧贴主操作区（`mt-6`），底部以 `h-16` 平衡视觉重心（位于 `38%–45%` 光学居中区），绝不把页脚钉死在大屏最底端。

### 2.2 工作台三栏空间主权与完整侧边栏体系

主阅读区永远拥有最小保底宽度（并排右侧 Dock 时至少保底 **`520px`**）。

- **完整侧边栏骨架（头稳 · 中滚 · 底稳 · 折叠归零）**：
  - 避开「常驻浪费空间的 48px 图标窄轨」和「无限树缩进 + 满屏常驻操作按钮」两个极端。
  - **桌面端默认 `collapsible="offcanvas"` 折叠归零**（`300ms cubic-bezier(0.32, 0.72, 0, 1)`），释放 100% 视口宽度；折叠后左上角浮现固态玻璃 **`SidebarReopen`** 胶囊组（展开 `⌘B`/`Ctrl+B` + 可选高频起手动作）。
  - **右缘可拖拽调宽**：`ResizeHandle`（`240px ~ min(420px, 32vw)`，双击还原 `256px`）；拖拽期间外层挂 `data-resizing="true"` 触发 `transition-none`，保证 **0ms 1:1 跟手**。
  - **移动端自动转为 Base UI 左侧手势 `Drawer`**（`18rem` 宽、`rounded-r-2xl`、安全区内边距），内部**强制包裹 `data-base-ui-swipe-ignore="y"`**（防止 iOS WebKit 轻点微抖触发 `preventDefault()` 吞掉点击事件，同时保留左滑关闭）；路由变化或离开移动端宽度时自动收起。
  - **移动端顶栏 `CollapsedNavBar`**：控制台用干净细线顶栏；工作台启用 **`overlay` 模式**（顶部三层 `ProgressiveBlur` + 独立固态玻璃 `GlassPillGroup` 展开胶囊 + 无悬停 `<BrandMark>` + 右侧 `actions` 胶囊槽）。
  - **滚动驱动上下边缘渐隐（`.sidebar-scroll-fade`）**：`@property --sidebar-fade-top/bottom` + `animation-timeline: scroll(self y)` 在首尾 `24px` 平滑渐隐，贴顶贴底零遮罩；空分组彻底隐藏，长列表截断但永远保底当前活跃项。
  - **行级细节**：单行 `rounded-full`（`round`）vs 双行 `size="lg"` / `data-multiline` `rounded-[16px]`（`superellipse(1.35)`）；`SidebarMenuAction showOnHover` 配合 `group-has-data-[sidebar=menu-action]` 动态腾出 `pr-8`；拖拽排序用 `opacity-45` + `DropInsertionLine`；右键接入 `WebContextMenuHost`。
- **右侧自适应 `Dock`（三态零卸载）**：宽屏推挤（`push`）→ 中屏主阅读区不足 `520px` 时自动切悬浮覆盖（`overlay`）且**共享同一 React 节点树绝不卸载内部状态** → 手机端（`mobileDrawer`）自动降级为底部手势 `Drawer`。左缘挂载 `ResizeHandle` 支持拖拽调宽与双击还原。
- **大型多分组设置 `SplitDialog`**：宽屏左 `w-56 bg-card` 作用域分组导航轨 + 可选 `navFooter` 跨层跳转 + 右独立滚动正文与吸底保存栏；手机端自动降级为全屏「分组列表 → 带返回详情页」并自动 `scrollTop = 0`。

### 2.3 完整 5 类「翻页（Page Flip & Multi-Depth Navigation）」谱系

> **v2 重要纠偏**：严禁对全站所有路由一刀切套用 `<ViewTransition>`，必须按「操作频率 × 层级范围」精确选型：

| 类别 | 组件 / 机制 | 适用场景 | 关键工程与动效规则 |
| --- | --- | --- | --- |
| **1 · 侧边栏双页水平翻页** | `SidebarFlipTrack` + `SidebarFlipBackHeader` | 侧边栏主列表钻入子域（工作区、设备、管理、助手） | 头稳、底稳、中段 `w-[200%] transform-gpu` 轨道 `240ms cubic-bezier(0.32, 0.72, 0, 1)` 滑移。内建 ① `retained` 退场滞留保活防白屏闪烁；② 离屏页 `inert` + `aria-hidden`；③ 双页独立 `.sidebar-scroll-fade` 保住主页滚动位置；④ 统一 `← 返回` 顶栏；⑤ `instant` 深链直达。 |
| **2 · 主内容区路由切页** | 工作台：**0ms 瞬切**（`PageTransition disabled`）<br>控制台：`<ViewTransition>` | 主视图路由切换 | 高频工作台彻底关闭整页过渡；低频控制台保留 `console-enter`（420ms）、`page-rise`（360ms）、`nav-forward/back`（320ms ±48px），移动端抽屉内链接强制 `NAV_STILL` 防穿帮。 |
| **3 · 局部二级钻取翻页** | `SplitDialog`（手机）& Picker 钻取 CSS（`.picker-view-forward/back`、`[data-morph-anchor="top"]`） | 手机端多分组设置；浮层选择器二级钻取 | `SplitDialog` 手机全屏列表 ↔ 详情并归零滚动；Picker 浮层用 `220ms cubic-bezier(0.22, 1, 0.36, 1)`、`±10px` 轻位移淡入并锁底锚防高度变化跳动。 |
| **4 · 首次引导整屏叙事翻页** | `SlideFrame` + `RevealText` + `onboarding.css` | **仅限**全生命周期极低频的首次引导向导 | 方向性整屏切页（`560ms` / 首屏 `900ms`，`--entry-x: ±22px`）+ 按自然标点意群轻柔去模糊显字（`blur(3px) translateY(3px) → 0`）；绝不滥用于日常表单与设置。 |
| **5 · 内容区卡片翻页 & 表格分页** | `Carousel` + `Pagination` | 多方案对比卡片、步骤拆解、后台数据表格 | `Carousel`：`1 / N` 等宽计数 + **一键「展开全部 / 轮播」** + 无框圆箭头 + 点击圆点（活跃 `w-4`）+ `←/→` 键盘 + `42px` 横向优先触屏轻扫；`Pagination`：无框幽灵箭头 + `tabular-nums`。 |

- **跨端边界**：原生移动端由 `NavigationStack` 承担 1:1 边缘右滑推入；Web 端不在浏览器原生手势之上硬叠伪弹性全屏拖拽。

### 2.4 Z 轴五层秩序、容器查询与 OS 安全区

- **Z 轴五层**：Layer 0 全出血内容滚动层 → Layer 1 顶部三层柔边 / 底部零 blur sRGB scrim → Layer 2 悬浮固态玻璃工作壳层 → Layer 3 顶部居中 `StatusCapsule`（0 CLS 悬浮，多条通知收敛为 1 颗 `+N`，禁用堆叠顶栏横幅）→ Layer 4 Portal 浮层与嵌套深度感知模态层（`DialogDepthContext`）。
- **容器查询优先**：可拖拽多栏工作台优先用 `@container`（如 `@container/capsule`）响应局部容器宽而非视口断点；媒体锁 `aspect-ratio` 保障 0 CLS；流式输出仅贴底时跟随，绝不强拉正在上翻历史的用户。
- **OS 窗口安全区**：内置 macOS 红绿灯安全区（`.desktop-mac-*`）、Windows `titleBarOverlay` `56px` 避让与顶栏 Tooltip 自动抑制（`Tooltip hideOnWindowsDesktop`），以及移动端 `100dvh` + `safe-area-inset-*`。

---

## 第 3 层：内容设计与排版规范（Content & Typography）

### 3.1 严格 6 级字号 + 3 档字重

| 字号 | Token | 字重 | 唯一职责 |
| --- | --- | --- | --- |
| **12px** | `text-xs` | `400/500` | 仅限元信息（时间戳、计数、徽章、按键提示），**必读决策文字禁用 12px** |
| **14px** | `text-sm` | `400/500` | UI 基准（侧栏、按钮、菜单、表单、表格、折叠过程摘要） |
| **15px** | `text-reading` (`1.7`) | `400` | 阅读流与输入区；**iOS WebKit 自动升至 `16px`** 防聚焦缩放 |
| **16px** | `text-base` | `600` | 区块标题、弹窗与抽屉标题 |
| **18px** | `text-lg` | `600` | 空态主标题、焦点详情卡片主标题 |
| **24px** | `text-2xl` | `600` | 页面主标题（`PageHeader`） |

- **禁用任意字号**（`text-[11px]`、`text-[13px]` 等，仅超小圆形头像首字母例外）；次要信息降明度（`text-muted-foreground`）不降字号；阅读流内 Markdown 标题收敛在正文 1 步内（`.prose-reading`：`h1 1.25em`、`h2 1.125em`、`h3–h6 1em`）。

### 3.2 中英混排、数字与时间

- **字体栈**：`"HarmonyOS Sans SC"`（`@luzixu/harmonyos-sans` 纯 CJK 子集 `sc-*`，显式省略 ASCII/拉丁分片）排在 `"SF Pro Text"` / `-apple-system` / `"Segoe UI"` 之前，保证中文全平台统一鸿蒙黑体，英文与数字保持原生 SF Pro / Segoe UI 且纯英文页零中文字体下载。
- 中英文/数字间保留半角空格；`font-mono` 仅限代码、路径、ID、Slug 与报错原文；所有面向人的配额、计数、价格与分页用正文无衬线 + `tabular-nums`。
- 高频列表用相对时间，审计/安全/到期事件用精确绝对时间 + 时区。

### 3.3 面向人的信息展示与文案纪律

- **单行 2 锚点上限**；前台套餐、配额与属性一律使用 `DetailCard` / `DetailList` 展示自然语言与带单位对齐数值，**绝不暴露原始技术键名或内部 slug**；AI 思考与工具调用默认折叠为安静的 `14px text-muted-foreground` 摘要行。
- **逐句三问（上下文 · 必要性 · 零疑惑）**：写出的每一句标题、副标题、说明、提示或气泡都必须过三关——① 对用户当下正在做的事有没有实质影响（无关背景与实现自说自话一律删）；② 是不是非写不可（删掉不增风险、不降清晰度就删，避免多余文字稀释关键信息）；③ 会不会让用户读完产生疑惑（“这是什么意思？”“需要我做什么吗？”“会删掉数据吗？”）。
- 标题 ≤ 12 字、副标题 ≤ 28 字、无句末多余句号、禁用含糊的「确定/提交」；加载中 / 真为空 / 失败严格三态分离；居中标题用 `text-balance` 防中文孤字；按钮与标签兼容英文 30%–60% 长度膨胀；全局 `<DocumentTitle>` 防止 Next.js 16 流式元数据回退标题。

---

## 第 4 层：组件选型与悬浮/固态玻璃材质（Components & Solid Glass）

### 4.1 表面色阶 Token 表

| 语义 Token | 深色默认（`.dark`） | 浅色模式（`:root`） | 用途 |
| --- | --- | --- | --- |
| `--background` | `#000000` | `#ffffff` | 页面画布 |
| `--card` | `#141414` | `#f3f3f3` | 无边框内容卡片 |
| `--surface-raised` / `--muted` | `#191919` | `#ececec` | 抬升面、次级底块、未选中开关轨 |
| `--popover` | `#191919` | `#ffffff` | 实色菜单、Popover、弹窗 |
| `--surface-hover` / `--accent` | `#252525` | `#e4e4e4` | 悬停态 |
| `--secondary` | `#262626` | `#e4e4e4` | 卡片内次级胶囊 |
| `--border` / `--input` / `--border-strong` | `10%` / `12%` / `#303030` | `10%` / `12%` / `#d0d0d0` | 发丝分割线 / 输入框 / 线框按钮 |
| `--sidebar` / `--sidebar-accent` | `#000000` / `#191919` | `oklch(0.985 0 0)` / `oklch(0.92 0 0)` | 侧边栏画布与活跃胶囊 |
| `--series-1..8` & `--series-9..16` | 暗色校准 16 色 | 亮色校准 16 色 | 8 色图表序列 + 16 色实体小圆点 |

### 4.2 Web 悬浮与固态玻璃 4 级材质体系

平面内容一律使用无边框实色色阶；仅在真正悬浮于滚动流之上的控制层启用 4 级玻璃：

1. **Tier 1 · 固态玻璃胶囊（`GLASS_PILL_SURFACE` / `GlassPillGroup` / `StatusCapsule`）**：`38px` 同心圆胶囊（内 `32px` 按钮 + `2px` 内边距 + `1px` 边框，`r = 19px`），`bg-popover/78`（暗 `72`）+ 顶缘 `1px` 内高光 + `backdrop-blur-xl backdrop-saturate-180` + 双层柔影。
2. **Tier 2 · 悬浮工作台面（`FLOATING_SURFACE`）**：`bg-card/75`（暗 `70`）+ `border-input` + `backdrop-blur-xl backdrop-saturate-150` + 浮空柔影（悬浮输入区、锁定条）。
3. **Tier 3 · 附着托盘与高权重决策浮卡**：排队托盘 `FLOATING_TRAY_SURFACE`（`bg-muted/85` / 暗 `surface-raised/80`）、选择器 `FLOATING_PICKER_SURFACE`（`bg-card/90`）、审批决策浮卡 `FLOATING_ELEVATED_SURFACE`（`bg-card/95` + `border-border-strong/65`），可读性压倒通透感。
4. **Tier 4 · 三层渐进柔边（`ProgressiveBlur` + `lib/soft-edge-scroll.ts`）**：三层定半径兄弟模糊（`fine 0.65px` + `core 2px` + `halo 30px`）+ S-curve sRGB scrim（`compact / regular / spacious`），`scrollTop = 0` 清晰无遮罩，向下滚 `0→16px` 经 `scroll-timeline` 平滑显影；**底部零 blur**，只铺 sRGB 柔幕。
- **桌面端原生半透明侧边栏（`lib/sidebar-translucency.ts`）**：仅 `:has([data-workbench-shell])` 生效，去外框改用 `inset -1px 0 0 var(--sidebar-seam)` 单像素内缝线；macOS `under-window` 与 Windows Acrylic 叠 `55% / 32% / 12%`，Windows 11 Mica 叠 `40% / 18% / transparent`（10/20/30 三档），移动端抽屉强制实色回退。
- **3 条红线**：① 常规弹窗/菜单保持实色 `bg-popover`；② 绝不给 `ProgressiveBlur` 祖先加 `opacity < 1` 或 `transform` 防 Backdrop Root 隔离；③ 失焦/降级切换实色柔幕且几何尺寸完全不变。

### 4.3 两级圆角几何（`corner-shape`）与同心圆数学

- 多行容器（`rounded-xl`..`rounded-card` ≈ `31.2px`）采用 `corner-shape: superellipse(1.35)`；圆形与单行胶囊（`[class*="rounded-full"]`，绝不写 `[class*="-full"]`）严格保持 `corner-shape: round`。
- 同心圆公式 `R_outer = R_inner + padding + border`：`GlassPillGroup`（`16 + 2 + 1 = 19px` → `38px` 高）、`DropdownMenu` / `WebContextMenuHost`（`rounded-3xl` + `p-1.5` 内嵌 `rounded-[18px]` 菜单项）。
- 控件选型：`Button` 四级（`default`/`outline`/`ghost`/`destructive`）；即时生效用 `Switch`（`44×20` 轨道 + `24×16` 胶囊滑块），表单/批量用 `Checkbox`，2~4 项对比用 `RadioGroup`，5+ 项用 `DropdownSelect`（禁用原生 `<select>`），≤ 4 同级视图用 `Tabs`；`<Input>`/`<Textarea>` 自动接 `<Field>` `useFieldId()` 并启用 `field-sizing: content`。

---

## 第 5 层：动画设计（Motion Design）

### 5.1 2×2 动效决策矩阵

| | **原地变化** | **空间变化** |
| --- | --- | --- |
| **高频操作** | **0ms 瞬切**（工作台路由、列表选中） | **≤ 150ms 纯合成器 / 拖拽期间 `duration-0`**（按压微缩、`ResizeHandle`、`Drawer` 跟手） |
| **低频操作** | **200–360ms 定向转场**（控制台 `<ViewTransition>`、Picker `±10px` 钻取） | **150–350ms 物理滑行 / 锚点生长**（侧栏 & `Dock` 300ms、`SidebarFlipTrack` 240ms、`Drawer` 450ms 动态缩时、`@starting-style` 浮层） |

### 5.2 四条物理公理

1. **临界缓出，零廉价过冲**：核心曲线 `DOCK_EASE = cubic-bezier(0.32, 0.72, 0, 1)` 与 `cubic-bezier(0.22, 1, 0.36, 1)`，绝不使用弹跳弹簧。
2. **输入驱动优先**：滚动用 `scroll-timeline`（顶部柔边、侧栏边缘渐隐），拖拽用 `--drawer-swipe-progress` 与 `data-resizing="true"`。
3. **整体滑行不重排、纯合成器、`NAV_STILL` 防穿帮**：面板滑移时内容宽度锁死不重排；只动 `opacity`/`transform`/`mask-image`；抽屉内链接带 `NAV_STILL`。
4. **永远可打断、跨实体 0ms 快照、拿不准默认 0ms、全量 `prefers-reduced-motion`**：实体切换时立即落位禁鬼影滑行；所有动画与滚动时间线完整响应减少动态偏好。

---

## 第 6 层：细节打磨与自动化护栏（Craft & Automated Guardrails）

- **7 维自检与交付反思**：光学对齐优先于数学居中；交互六态闭环（`focus-visible`、`@media (hover: none)`、`active:not-aria-[haspopup]`、`data-base-ui-swipe-ignore="y"`）；IME 组合输入安全回车（`isImeComposing` 检查 `isComposing || keyCode === 229`）；极端数据压测（`min-w-0`、`text-balance`、`extendTailwindMerge` 合并 `rounded-card` 与 `text-reading`）；明暗双屏逐像素互检；浏览器与 OS 怪癖防御（iOS 16px、Chrome 144 禁 `* { overscroll-behavior }`、Chromium 根 `overscroll-behavior: contain` 保 macOS `scrollBounce`、Backdrop Root、Next 16 `<DocumentTitle>`）；自动化门禁 + **成品图 7 项主动挑刺** + **逐功能直觉/简洁/阻碍复盘与逐句上下文/必要性/零疑惑审校**。
- **成品图 7 项主动挑刺（桌面宽屏 + 手机窄屏 × 深浅双模，绝不只看「有没有报错渲染出来」）**：
  1. **视觉重心错误**：主体下沉/偏移、重壳层抢走主内容第一眼注意力、同屏多个实心主按钮互相打架；
  2. **内容过多或过少**：单行塞超 2 个锚点密不透风，或大卡片里孤零零一行撑出死黑/死白空洞、空态缺少下一步；
  3. **看起来非常杂乱**：框中套框、多余分割线、独立图标套灰圆底、彩色徽章满屏飞或圆角/字重不统一；
  4. **对齐断层与节奏失衡**：页头/标题/正文左缘不在同一轴线、区块间距与组内间距拉不开 2 倍差距、并排卡片高低不齐或数字列没加 `tabular-nums`；
  5. **截断、溢出与折行崩坏**：`<BrandMark>` 被裁切、按钮或关键标题被截断成 `...` 或勉强折行、中文孤字（缺 `text-balance`）、手机端出现横向溢出；
  6. **元素打架与遮挡**：`StatusCapsule` 压住顶栏或首条内容、悬浮底栏遮住最后一条可读内容（缺底部留白）、浮层撞上 OS 窗口按钮或被视口裁切；
  7. **明暗对比失真与浮层粘连**：深色下浮层/玻璃融进 `#000000` 看不清边界、浅色阴影发脏或次要文字发灰发虚、滚动正文穿过顶部柔边时互相打架看不清。
- **自动化守卫（`tests/design-discipline.test.ts` + `tests/i18n.test.ts`）**：静态强制检查零十六进制与原始色板类、两级 `corner-shape` 与 `cn()` 合并、纯 CJK 鸿蒙字体、无悬停 Wordmark 与防裁切、零任意字号、工作台 `overscroll-behavior` 与 Chrome 144 防护、TanStack Query 共享 Key 结构一致、中英文 100% 对齐，以及**禁止恒真空转的守卫单测（`scanned > 0`）**。
