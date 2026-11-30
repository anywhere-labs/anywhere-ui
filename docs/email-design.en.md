# Anywhere Email — Transactional Email Specification

**English** · [简体中文](./email-design.md)

This specification defines the visual hierarchy, cross-client compatibility rules, and stacked bilingual typography for transactional emails across Anywhere Labs products (`Agents Anywhere`, `Anywhere Account`, `Tokens Anywhere`) — covering verification codes, account activation, organization invites, and security notices.

---

## 1. Dark-First Palette & Borderless Card

Email clients widely strip CSS custom properties and `oklch()`, so email HTML uses **inline hex tokens** mapped directly to the Anywhere UI dark console palette:

| Role | Hex | Notes |
| --- | --- | --- |
| Outer Canvas | `#000000` | Pure black canvas, `padding: 40px 16px` |
| Borderless Card | `#141414` | `max-width: 480px`, `border-radius: 28px`, `padding: 36px 32px` |
| Code Well | `#191919` | `border-radius: 16px`, `padding: 18px 28px` |
| Hairline Divider | `#262626` | `1px solid #262626` above footer |
| Primary Heading / Code / Expiry | `#fafafa` | High-contrast primary foreground |
| Primary Copy (zh-CN) | `#d4d4d8` | `14px / 22px` |
| Secondary Copy (en) / Subheading | `#a1a1aa` | `15px / 22px` (subheading) or `13px / 20px` (body) |
| Footer / Fallback URL | `#71717a` | `12px / 18px` |
| Pill CTA | `#fafafa` bg / `#0a0a0a` text | `border-radius: 9999px`, `padding: 12px 24px`, `font-weight: 600` |

---

## 2. Static `@3x` Brand Wordmark Assets

Most email clients (Gmail, Apple Mail, Outlook, QQ Mail) strip inline `<svg>` and `@font-face` web fonts. Never ship inline SVG or `@fontsource/caveat` in email templates — render pre-rasterized **`@3x` transparent PNGs** instead:

- Dark-canvas white wordmark: `public/email/wordmark-dark.png` (displayed at `width="158" height="25"`)
- Light-surface dark wordmark: `public/email/wordmark-light.png`
- When a self-hoster customizes `brand_name` outside official Anywhere Labs names, fall back cleanly to bold system sans text (`15px; font-weight: 600; color: #fafafa`).
- Sub-products (`Anywhere Account` / `Anywhere Auth`) keep the unified `Agents Anywhere` wordmark in the email header.

---

## 3. Stacked Bilingual Copy & Plain-Text Mirror

Pair each semantic block as **Chinese primary line + English secondary line** rather than duplicating two full emails back-to-back, keeping the OTP code or CTA visible above the fold on mobile:

- **Subject**: `{brand}: {zh-CN subject} · {English subject}` (include `({code})` on OTP emails for OS notification preview & autofill).
- **Body pairs**: Chinese `14px / #d4d4d8` (`margin-bottom: 4px`) followed by English `13px / #a1a1aa`.
- **CTA**: Single pill button `{zh-CN action} / {English action}` paired with a wrapped plain-URL fallback (`word-break: break-all`) underneath.
- **Plain-text (`text/plain`)**: Mirror every heading, bilingual line, code, expiry, and link faithfully for deliverability and text-only clients.

---

## 4. Exact Expiration Timestamps

Avoid vague relative durations ("expires in 15 minutes") that become misleading if mail delivery is delayed. Always display an **explicit absolute timestamp**:

- Format: `YYYY-MM-DD HH:MM:SS (UTC+8)`
- Bilingual lines:
  - `将于 2026-11-30 17:10:00 (UTC+8) 过期`
  - `Expires at 2026-11-30 17:10:00 (UTC+8)`

---

## 5. Table-Based HTML Structure

- Use `<table role="presentation" cellspacing="0" cellpadding="0">` with inline `style` attributes; avoid `<style>` blocks, CSS Grid, or Flexbox.
- OTP code styling: `font-size: 32px; line-height: 38px; letter-spacing: 8px; font-weight: 700; font-family: 'SFMono-Regular', Menlo, Consolas, monospace`.
- System font stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', Helvetica, Arial, sans-serif`.
