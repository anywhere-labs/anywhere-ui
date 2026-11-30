# Anywhere Email — 事务邮件视觉与双语规范

[English](./email-design.en.md) · **简体中文**

本规范定义 Anywhere Labs 全线产品（`Agents Anywhere`、`Anywhere Account`、`Tokens Anywhere` 等）事务邮件（验证码、账户激活、组织邀请、安全通知）的视觉层级、跨客户端兼容性与双语排版标准。

---

## 1. 暗色优先色板与无边框卡片

邮件客户端普遍不支持 CSS 变量与 `oklch()`，因此在邮件 HTML 中使用**内联十六进制色值**（与 Anywhere UI 控制台深色色板一一对应）：

| 角色 | 色值 | 说明 |
| --- | --- | --- |
| 画布背景（Canvas） | `#000000` | 纯黑外层画布，上下内边距 `40px 16px` |
| 卡片容器（Card） | `#141414` | `max-width: 480px`，`border-radius: 28px`，`padding: 36px 32px`，无边框 |
| 验证码框 / 抬升面（Code Well） | `#191919` | `border-radius: 16px`，`padding: 18px 28px` |
| 细分隔线（Hairline Divider） | `#262626` | `1px solid #262626`，用于页脚与正文分隔 |
| 主标题 / 验证码 / 关键提示 | `#fafafa` | 高对比度主文字 |
| 正文中文（Primary Copy） | `#d4d4d8` | `14px / 22px` |
| 副标题 / 英文对照（Secondary Copy） | `#a1a1aa` | `15px / 22px`（副标题）或 `13px / 20px`（正文） |
| 页脚 / 兜底链接 | `#71717a` | `12px / 18px` |
| 主按钮（Pill CTA） | `#fafafa` 底 + `#0a0a0a` 字 | `border-radius: 9999px`，`padding: 12px 24px`，`font-weight: 600` |

---

## 2. 品牌 Wordmark 静态资产（`@3x` PNG）

主流邮件客户端（Gmail、Apple Mail、Outlook、QQ 邮箱、网易邮箱）大多屏蔽内联 `<svg>` 与 `@font-face` 自定义 Web 字体，因此邮件顶部品牌标识**禁止**使用 SVG 或 `@fontsource/caveat`，统一使用预渲染的 **3x 高清透明背景 PNG**：

- 暗色画布用白色字标：`public/email/wordmark-dark.png`（实际像素按 3x 导出，展示尺寸 `width="158" height="25"`）
- 浅色备用字标：`public/email/wordmark-light.png`
- 自托管或第三方更换 `brand_name` 时，自动回退为加粗无衬线文本（`15px; font-weight: 600; color: #fafafa`）。
- 子产品（如 `Anywhere 账户` / `Anywhere Account`、`Anywhere Auth`）邮件顶部统一保留 `Agents Anywhere` 预设 Wordmark。

---

## 3. 双语堆叠排版与纯文本镜像

每一段可读信息采用**「中文主行 + 英文辅行」紧邻堆叠**（而非整封邮件先全中文再全英文），保证双语用户在移动端首屏即可看到核心信息：

- **邮件主题（Subject）**：`{brand}: {中文主题} · {English subject}`（验证码类邮件可附带 `({code})` 方便系统通知预览与自动填充）。
- **正文段落**：中文 `14px / #d4d4d8`（`margin-bottom: 4px`）紧接英文 `13px / #a1a1aa`。
- **操作按钮（CTA）**：单一胶囊按钮，文案 `{中文动作} / {English action}`，下方附带 `word-break: break-all` 的纯文本兜底链接。
- **纯文本（`text/plain`）**：必须与 HTML 保持完全一致的双语结构与验证码/链接内容，确保无 HTML 客户端与反垃圾评分正常。

---

## 4. 精确有效期时间戳

禁止仅写模糊相对时间（如「15 分钟后过期」），防止邮件延迟投递造成歧义。所有一次性验证码邮件统一展示**精确绝对到期时间**：

- 格式：`YYYY-MM-DD HH:MM:SS (UTC+8)`
- 双语提示：
  - 中文：`将于 2026-11-30 17:10:00 (UTC+8) 过期`
  - 英文：`Expires at 2026-11-30 17:10:00 (UTC+8)`

---

## 5. HTML 结构骨架（Table 布局）

- 使用 `<table role="presentation" cellspacing="0" cellpadding="0">` 与全内联 `style`，不使用 `<style>` 标签或 Flex/Grid。
- 验证码数字使用等宽字体与大字距：`font-size: 32px; line-height: 38px; letter-spacing: 8px; font-weight: 700; font-family: 'SFMono-Regular', Menlo, Consolas, monospace`。
- 系统字体栈：`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', Helvetica, Arial, sans-serif`。
