# Layer 3 · Content Design, Typography & Copywriting

**Purpose**: Make typography and words carry the hierarchy, clarity, and trust that color and ornament cannot — eliminating font-size drift, raw technical jargon, and unnecessary or confusing copy.

---

## 1. Strict Six-Step App Type Scale & Three Weights

Application UI uses exactly **six fixed sizes** paired with weight and luminance — never invent one-off pixel sizes.

| Size | Token | Weight | Dedicated Role |
| --- | --- | --- | --- |
| **12px** | `text-xs` | `400` / `500` | **Metadata only**: timestamps, counts, badges, keyboard hints, subtle secondary row notes. **Never** set text a user must read to make a decision at 12px. |
| **14px** | `text-sm` | `400` / `500` | **UI baseline**: sidebar rows, buttons, menus, form labels, settings rows, table cells, side panels, folded process summaries. |
| **15px** | `text-reading` (`1.7`) | `400` | **Reading prose & composers**: automatically bumps to **`16px` (`1rem`) on iOS WebKit** (`@supports (-webkit-touch-callout: none)`) to prevent Safari focus zoom while keeping prose and inputs optically matched. |
| **16px** | `text-base` | `600` | Section titles, dialog/sheet/drawer titles, card titles. |
| **18px** | `text-lg` | `600` | Empty-state titles (`EmptyTitle`), focal detail card headings (`DetailCard`). |
| **24px** | `text-2xl` | `600` | Page titles (`PageHeader`, `StepHeading`). |

- **Public hero / onboarding exception**: Two fluid headline tokens — `text-display` (`clamp(2.75rem, 6.25vw, 6rem)`) and `text-heading` (`clamp(2.25rem, 4.4vw, 4.5rem)`) — exist strictly for public landing heroes and full-screen `SlideFrame` onboarding. Never use them inside dense consoles or workbenches.
- **Zero arbitrary font sizes**: Never write `text-[11px]`, `text-[13px]`, `text-[15px]`, etc. (enforced by `tests/design-discipline.test.ts`; only tiny circular `<UserAvatar>` initials are exempt).
- **Secondary copy keeps its size**: Lower visual prominence with `text-muted-foreground`, not by shrinking body text down a step.
- **Contained Markdown headings (`.prose-reading`)**: Inside threads or embedded docs, keep headings within one step of body prose (`h1` `1.25em`, `h2` `1.125em`, `h3–h6` `1em`, `font-semibold`).

---

## 2. Mixed CJK + Latin Typography, Numbers & Time

- **Font stack**: `"HarmonyOS Sans SC"` precedes `"SF Pro Text"` / `-apple-system` / `"Segoe UI"`. Because `app/harmonyos-sans-sc.css` loads **only CJK/punctuation WOFF2 subsets (`sc-*`)** and omits ASCII/Latin, Chinese renders uniformly in HarmonyOS Sans across every OS while English and numerals stay on native `SF Pro` / `Segoe UI` (0 bytes downloaded on pure English pages).
- **CJK / Latin spacing**: Insert a half-width space between CJK characters and Latin words or numbers (`已同步 12 台设备`, `支持 SplitDialog 分组设置`).
- **`font-mono` vs `tabular-nums`**:
  - **`font-mono`** is strictly for machine strings: code, paths, IDs, slugs, URLs, and raw error details (`CopyableValue`, `StatusCapsule` technical block).
  - **Human-readable numbers** (quotas, prices, counts, latency, pagination) always use the sans-serif UI font with **`tabular-nums`**.
- **Time formatting**: Compact relative time in high-frequency feeds (`2m`, `3 小时前`); exact absolute timestamp with explicit timezone for security events, audits, expiry deadlines, and transactional emails (`2026-12-23 14:30:00 (UTC+8)`).

---

## 3. Information Density: Two-Anchor Rows, `DetailCard` & Quiet AI Folding

- **Two-anchor row ceiling**: Keep any single list or sidebar row to at most **2 visual anchors** (e.g. title on left + timestamp/status on right). Packing icon + badge + subtitle + count + 3 buttons onto one row turns scannable lists into noise.
- **Human-first `DetailCard` / `DetailList`**: Never expose raw database field keys (`drive_quota_mb`), OIDC claims, or internal slugs (`free`) on end-user pages. Render localized human titles + helpful descriptions on `<dt>` and right-aligned `font-semibold tabular-nums` values with localized units on `<dd>`. Keep raw keys strictly inside admin tables.
- **Fold process, highlight conclusions**: Collapse AI reasoning traces, tool invocations, and verbose logs by default into a quiet `14px text-muted-foreground` summary line so reading space belongs to the answer.

---

## 4. Copywriting Discipline

### The Three-Question Sentence Gate (Audit Every Visible Line)

Before keeping **any** heading, subtitle, helper note, tooltip, badge, or banner, put it through three checks inside the user's exact task context:

1. **Contextual impact**: Does reading this sentence meaningfully help or protect the action the user is taking *right now*?
2. **Necessity**: If you delete it, does the task become harder, slower, or riskier? If not, **delete it** — redundant prose steals attention from the words that matter.
3. **Zero doubt**: Could a first-time user pause and wonder *"what does that mean?"*, *"do I need to do something else?"*, or *"am I about to break something?"*? Rewrite in plain cause-and-effect or eliminate the ambiguity.

| Draft Copy (Fails Gate) | Why It Fails | Clean Rewrite / Action |
| --- | --- | --- |
| *"Your settings are persisted to localStorage and synced via OIDC."* | Fails **Contextual impact** — leaks implementation trivia irrelevant to changing a preference. | **Delete** (or if scope matters: *"Applies to this browser only"*). |
| *"Click the Save button below to apply your changes."* | Fails **Necessity** — repeats what the `"Save changes"` button already says. | **Delete.** |
| *"Switching modes may affect your session state."* | Fails **Zero doubt** — vague warning makes users afraid of losing work without saying what happens. | *"Current drafts stay intact; active connections reconnect automatically."* |
| *"Confirm"* / *"Submit"* | Fails **Zero doubt** — hides the consequence behind a generic label. | Exact verb: *"Delete workspace"* / *"Send invite"* / *"保存更改"*. |

### Style, Length & Confirmation Rules

- **Tone**: Calm, respectful, direct — like a capable colleague, never sycophantic support prose or lecturing tutorials.
- **Length & punctuation**: Headings ≤ 12 CJK chars (~4–5 English words); supporting subtitles ≤ 28 CJK chars (1 concise sentence). **No trailing periods** on headings, buttons, badges, or single-line labels. Write natural conversational Chinese (`"我们应该如何称呼您"`, `"密码至少 8 位"`), not stiff translationese.
- **Symmetric two-way choices**: When comparing two options (e.g. Standard Cloud vs End-to-End Encrypted), present **both** in parallel structure stating *convenience vs trade-off* — never guilt-trip the secondary option.
- **Three-part destructive confirmation (`ConfirmDialog`)**: Every irreversible confirmation answers: ① **what happens** (exact target/scope), ② **what stays unaffected**, and ③ **whether it can be recovered**.

---

## 5. Tri-State Content Formulas

| State | Required Pattern | Forbidden Pattern |
| --- | --- | --- |
| **Loading** | Geometry-matched `Skeleton` (`rounded-card` / `rounded-2xl` / `rounded-full`) or specific action label (`"Connecting to workspace…"`) | Blank white flash or layout-jumping spinner |
| **Genuinely Empty** | Calm factual statement + bare icon (`Empty`) + **1 clear starting CTA** | Filler jokes, gray-circled icons, or 3 competing buttons |
| **Failed** | Plain-language cause + immediate recovery action + collapsible/copyable technical details (`StatusCapsule` / `Notice`) | Showing empty state on fetch error, or dumping stack traces into the title |

---

## 6. Wrapping, Truncation & Bilingual Elasticity

- Apply `text-balance` to centered headings and empty-state descriptions to avoid lonely CJK orphans.
- Truncate long paths preserving start/end context (or scroll horizontally inside dedicated `overflow-x-auto` code/table boxes); never clip `<BrandMark>` with `truncate` or `overflow-hidden`.
- Design buttons, tabs, and pills to tolerate **30%–60% English length expansion** over Chinese.
- Keep `en` and `zh-CN` dictionaries in 100% key and `{placeholder}` parity (`tests/i18n.test.ts`), and mount `<DocumentTitle>` inside `<Suspense>` in `Providers` so Next.js 16 streaming metadata never resets localized `<title>` tags.
