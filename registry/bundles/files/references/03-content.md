# Layer 3 · Content Design, Typography & Copywriting

In a quiet monochrome system, typography and words do 80% of the visual and UX work. Discipline in scale, numeric formatting, and honest copy prevents both visual jitter and user distrust.

---

## 1. Strict Six-Step Type Scale & Three Weights

Hierarchy comes from a tight set of sizes applied identically everywhere, paired with weight and luminance — never from inventing one-off pixel sizes.

| Size | Utility Token | Weight | Dedicated Role |
| --- | --- | --- | --- |
| **12px** | `text-xs` | `400` / `500` | **Metadata only**: timestamps, counts, badges, keyboard hints, subtle hint lines under rows. **Never** put text a user must read to make a decision at 12px. |
| **14px** | `text-sm` | `400` / `500` | **UI baseline**: sidebar rows, buttons, menus, form labels, settings rows, table cells, side-panel content, folded reasoning/tool output. |
| **15px** | `text-reading` (`line-height: 1.7`) | `400` | **Reading prose**: long-form replies, document body, composers on desktop/Android. Automatically bumps to **`16px` (`1rem`) on iOS WebKit** (`@supports (-webkit-touch-callout: none)`) to prevent Safari focus zoom while keeping prose and composer optically matched. |
| **16px** | `text-base` | `600` | Section titles, dialog titles (`DialogTitle`, `SheetTitle`, `DrawerTitle`), card titles. |
| **18px** | `text-lg` | `600` | Empty-state titles (`EmptyTitle`), focal detail card headings (`DetailCard`). |
| **24px** | `text-2xl` | `600` | Page titles (`PageHeader`, `StepHeading`). |

- **Zero arbitrary font sizes**: Never write `text-[11px]`, `text-[13px]`, `text-[15px]`, etc. (enforced statically by `tests/design-discipline.test.ts`; the sole documented exception is avatar initials scaled to tiny circular `UserAvatar` chips).
- **Secondary copy keeps its size**: Lower prominence via `text-muted-foreground` rather than dropping a size step.
- **Three weights only**: `400` (`font-normal`) for prose & descriptions, `500` (`font-medium`) for row labels & controls, `600` (`font-semibold`) for page, section, and dialog titles.
- **Contained Markdown headings (`.prose-reading`)**: Inside threads or embedded documents, headings must stay within one step of reading body text instead of hijacking page hierarchy: `h1` `1.25em`, `h2` `1.125em`, `h3–h6` `1em` (`font-semibold`).

---

## 2. Mixed CJK + Latin Typography, Numbers & Time

- **Font stack**:
  ```css
  --font-sans: "HarmonyOS Sans SC", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-display: "HarmonyOS Sans SC", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  ```
  - `app/harmonyos-sans-sc.css` ships **only CJK/punctuation WOFF2 subsets (`sc-*`)** and omits ASCII/Latin (`font-text-*`). Placing `"HarmonyOS Sans SC"` before `-apple-system` ensures Chinese renders uniformly in HarmonyOS Sans across macOS/Windows/Linux while English & numerals fall straight through to native `SF Pro` / `Segoe UI` (0 bytes downloaded on pure English pages).
- **CJK / Latin spacing**: Insert a half-width space between CJK characters and Latin words or numbers (e.g. `已同步 12 台设备`, `支持 SplitDialog 分组设置`).
- **`font-mono` vs `tabular-nums` boundary**:
  - **`font-mono`** is strictly for machine strings: code snippets, file paths, client/account IDs, slugs, URLs, and raw error details (`CopyableValue`, `StatusCapsule` technical block).
  - **Human-readable numbers** (quotas, prices, counts, latency, pagination, timestamps) always use the sans-serif UI font with **`tabular-nums`** so digits align cleanly without looking like terminal output.
- **Time formatting**:
  - High-frequency lists (recent activity, threads): compact relative time (`2m`, `3 小时前`).
  - Security events, audits, expiry deadlines, transactional emails: exact absolute timestamp with explicit timezone (`2026-12-23 14:30:00 (UTC+8)`).

---

## 3. Information Density: Two-Anchor Rows, `DetailCard` & Quiet AI Folding

- **Two-anchor row ceiling**: Any single list or sidebar row carries at most **2 visual anchors** (e.g. title on left + timestamp/status on right). Packing icon + badge + subtitle + count + 3 action buttons onto one line turns scannable lists into noise.
- **Human-first `DetailCard` / `DetailList`**:
  - End-user plan, quota, and account views **must never expose raw database field keys** (e.g. `drive_quota_mb`), OIDC claim paths, or internal slugs (`free`).
  - Render them inside borderless `DetailCard` / `DetailList` rows: localized human title + helpful description on `<dt>`, right-aligned `font-semibold tabular-nums` value with localized unit on `<dd>`.
  - Keep technical keys strictly inside administrator configuration tables.
- **Fold process, highlight conclusions**: AI reasoning traces, tool invocations, and verbose logs collapse by default into a quiet `14px text-muted-foreground` summary line so primary reading space belongs to the answer.

---

## 4. Copywriting Discipline

- **Tone**: Calm, respectful, direct — like a capable colleague, never sycophantic customer support ("We're so sorry for any inconvenience!") or lecturing tutorials.
- **Length caps & punctuation**:
  - Headings ≤ 12 CJK chars (or ~4–5 English words); supporting subtitles ≤ 28 CJK chars (1 concise sentence).
  - **No trailing periods** on headings, button labels, badges, or single-line labels.
  - Natural conversational Chinese prompts (`"我们应该如何称呼您"`, `"密码至少 8 位"`) rather than stiff translationese.
- **Precise verb buttons**: Ban generic `"OK"`, `"Submit"`, `"Confirm"`, `"Yes"`. Name the exact action (`"Save changes"`, `"Reconnect now"`, `"Delete resource"`, `"保存更改"`, `"删除节点"`).
- **Symmetric two-way choices**: When asking users to pick between two approaches (e.g. Standard Cloud vs End-to-End Encrypted), present **both** with parallel structure explaining *what you gain* and *what you trade off* — never use dark-pattern guilt copy on the secondary option.
- **Three-part destructive confirmation (`ConfirmDialog`)**: Every irreversible confirmation clearly answers:
  1. **What will happen** (exact target & scope).
  2. **What stays unaffected** (e.g. local files remain untouched).
  3. **Whether it can be recovered** (permanent vs reversible).

---

## 5. Tri-State Content Formulas

| State | Required Pattern | Forbidden Pattern |
| --- | --- | --- |
| **Loading** | Geometry-matched `Skeleton` (`rounded-card` / `rounded-2xl` / `rounded-full`) or specific action text (`"Connecting to workspace…"`) | Generic blank white flash or layout-jumping spinner |
| **Genuinely Empty** | Calm statement of fact + bare icon (`Empty`) + **1 clear starting CTA** | Playful filler jokes, boxed gray icon circles, or 3 competing buttons |
| **Failed** | Plain-language cause + immediate recovery button + collapsible/copyable technical details (`StatusCapsule` / `Notice`) | Showing an empty state on fetch error, or dumping raw stack traces into the headline |

---

## 6. Wrapping, Truncation & Bilingual Elasticity

- Apply `text-balance` to centered headings and empty-state descriptions to prevent lonely single-character CJK orphans.
- Long file paths or middle-heavy identifiers truncate cleanly preserving start/end context (or scroll horizontally inside dedicated `overflow-x-auto` code/table boxes).
- Never wrap `<BrandMark>` in `truncate` or `overflow-hidden`.
- Design buttons, tabs, and nav pills to tolerate **30%–60% English length expansion** over Chinese without overflowing or wrapping awkwardly.
- Keep `en` and `zh-CN` dictionaries in 100% key and `{placeholder}` parity (`tests/i18n.test.ts`), and mount `<DocumentTitle>` inside `<Suspense>` in `Providers` so Next.js 16 streaming metadata reconciliation never reverts localized `<title>` tags.
