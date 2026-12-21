---
version: alpha
name: Studio Product Hub & Cinema Docs
description: A restrained, gallery-grade developer product hub and documentation language built on a cool zinc-white daylight canvas and obsidian dark mode, dual-voice Inter + JetBrains Mono typography, monochrome-ink actions with a single precision cobalt signal, and an inverted obsidian macOS cinema stage that lets live screen recordings carry the visual weight.

colors:
  # Brand & Structural Accents
  primary: "#18181b"
  primary-active: "#27272a"
  secondary: "#09090b"
  on-primary: "#ffffff"
  accent: "#2563eb"
  accent-active: "#1d4ed8"
  accent-soft: "rgba(37, 99, 235, 0.08)"

  # Light Mode Surfaces (Gallery Daylight — Default)
  canvas: "#fafafa"
  canvas-soft: "#f4f4f5"
  surface: "#ffffff"
  surface-glass: "rgba(255, 255, 255, 0.82)"
  ink: "#09090b"
  ink-secondary: "#3f3f46"
  ink-muted: "#71717a"
  ink-faint: "#a1a1aa"
  hairline: "#e4e4e7"
  hairline-strong: "#d4d4d8"

  # Dark Mode Surfaces (Obsidian — Polarity Parity)
  dark-canvas: "#09090b"
  dark-canvas-soft: "#111113"
  dark-surface: "#18181b"
  dark-surface-glass: "rgba(9, 9, 11, 0.82)"
  dark-ink: "#fafafa"
  dark-ink-secondary: "#a1a1aa"
  dark-ink-muted: "#71717a"
  dark-ink-faint: "#52525b"
  dark-hairline: "#27272a"
  dark-primary: "#fafafa"
  dark-primary-active: "#e4e4e7"
  dark-on-primary: "#09090b"
  dark-accent: "#3b82f6"
  dark-accent-soft: "rgba(59, 130, 246, 0.14)"

  # Semantic & Micro-Status Palette (Dots, Timestamps, Window Chrome Only)
  status-live: "#10b981"
  status-beta: "#f59e0b"
  status-agent: "#8b5cf6"
  status-oss: "#06b6d4"
  status-error: "#ef4444"
  chrome-red: "#ff5f56"
  chrome-yellow: "#ffbd2e"
  chrome-green: "#27c93f"

typography:
  display-1:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: -1.68px
  display-2:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.11
    letterSpacing: -1.08px
  heading-1:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.7px
  heading-2:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.4px
  heading-3:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.25px
  title:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: -0.15px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  button:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: -0.05px
  caption:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0
  eyebrow:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: 0.65px
  mono-code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  mono-meta:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: -0.1px

rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 28px
  xxl: 32px

components:
  nav-bar:
    backgroundColor: "{colors.surface-glass}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    typography: "{typography.body-sm}"
    padding: 12px 24px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 8px 14px
  button-primary-pressed:
    backgroundColor: "{colors.primary-active}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: 8px 14px
  button-utility:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink-secondary}"
    borderColor: "{colors.hairline}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: 5px 10px
  button-icon-circular:
    backgroundColor: "rgba(24, 24, 27, 0.05)"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
  badge-pill:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink-secondary}"
    borderColor: "{colors.hairline}"
    typography: "{typography.mono-meta}"
    rounded: "{rounded.full}"
    padding: 3px 10px
  feature-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 20px
  feature-card-elevated:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    padding: 24px
  pricing-plan-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 24px
  pricing-plan-card-featured:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    borderColor: "{colors.accent}"
    rounded: "{rounded.lg}"
    padding: 24px
  text-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline-strong}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 8px 12px
  hero-band:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.display-1}"
    padding: 48px 0
  footer:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink-muted}"
    borderColor: "{colors.hairline}"
    typography: "{typography.caption}"
    padding: 32px

  # ─── Signature Product Hub & Video Cinema Primitives ───
  video-cinema-frame:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.dark-ink}"
    borderColor: "{colors.dark-hairline}"
    rounded: "{rounded.xl}"
    padding: 0
  chapter-item:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 10px 12px
  chapter-item-active:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.ink}"
    activeIndicator: "{colors.accent}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: 10px 12px
  code-install-block:
    backgroundColor: "{colors.dark-canvas-soft}"
    textColor: "{colors.dark-ink}"
    borderColor: "{colors.dark-hairline}"
    typography: "{typography.mono-code}"
    rounded: "{rounded.md}"
    padding: 16px
  command-palette:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.xl}"
    padding: 0
  kbd-shortcut:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink-muted}"
    borderColor: "{colors.hairline-strong}"
    typography: "{typography.mono-meta}"
    rounded: "{rounded.xs}"
    padding: 2px 6px
  product-index-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 12px 16px

  # ─── Examples (illustrative) — kit-mirror demonstration surfaces ───
  ex-pricing-tier:
    description: "Default Release / Access tier card. Re-uses feature-card chrome with studio canvas-soft surface."
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  ex-pricing-tier-featured:
    description: "Featured/highlighted tier — polarity-flipped obsidian surface (dark fill + light text in light mode, light fill + dark text in dark mode)."
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  ex-product-selector:
    description: "Product Quick-Access / Release Matrix card — summarizes install channels (CLI, Docker, Binary, Live URL)."
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  ex-cart-drawer:
    description: "Studio Export / Attached Media summary drawer — line items per attached video chapter or exported project bundle."
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
    item-divider: "{colors.hairline}"
  ex-app-shell-row:
    description: "3-Column Documentation Sidebar nav row inside the App Shell example. Active state uses precision cobalt accent as the indicator."
    backgroundColor: "{colors.canvas}"
    activeIndicator: "{colors.accent}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs} {spacing.sm}"
  ex-data-table-cell:
    description: "Default compact index / repository table th + td chrome. Header uses uppercase eyebrow typography; body uses body-sm with mono-meta cells for versions and timestamps."
    headerBackground: "{colors.canvas-soft}"
    headerTypography: "{typography.eyebrow}"
    bodyTypography: "{typography.body-sm}"
    cellPadding: "{spacing.sm} {spacing.md}"
    rowBorder: "{colors.hairline}"
  ex-auth-form-card:
    description: "GitHub Sync / Studio Config form card. Re-uses feature-card chrome with text-input primitives inside."
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  ex-modal-card:
    description: "Quick Access & Command Palette modal surface — crisp hairline frame with elevated multi-stop ambient shadow."
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.xl}"
    padding: "{spacing.lg}"
  ex-empty-state-card:
    description: "Drag-and-drop screen-recording empty frame (dashed hairline border on recessed canvas-soft well)."
    backgroundColor: "{colors.canvas-soft}"
    borderColor: "{colors.hairline-strong}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xxl}"
    captionTypography: "{typography.body-sm}"
  ex-toast:
    description: "Copy-to-clipboard / GitHub sync toast notification — compact high-contrast surface with micro-status dot."
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    padding: "{spacing.xs} {spacing.md}"
    typography: "{typography.button}"
---

## Overview

**Studio Product Hub & Cinema Docs** feels like a Swiss-engineered developer gallery — quiet, architectural, and obsessively legible. Where Notion softens its workspace with warm beige paper (`#f6f5f4`) and playful multi-color stickers, this system shifts to a cooler, gallery-crisp **neutral zinc daylight** (`{colors.canvas}` `#fafafa`) with **true obsidian dark mode parity** (`{colors.dark-canvas}` `#09090b`). Pure white cards (`{colors.surface}` `#ffffff`) sit cleanly on hairline borders (`{colors.hairline}` `#e4e4e7`), stripping away marketing ornament so real software artifacts — live screen recordings, architecture diagrams, CLI install commands, and versioned releases — take center stage.

Primary actions remain strictly **monochrome ink** (`{colors.primary}` `#18181b` in light mode, flipping to `#fafafa` in dark mode) rather than loud colored pills. A single technical focus color — **Precision Cobalt** (`{colors.accent}` `#2563eb`, lifted to `#3b82f6` on obsidian) — is reserved exclusively for interactive state: synced video chapter highlights, active sidebar indicators, inline documentation links, and keyboard focus rings. Status colors (`emerald`, `amber`, `violet`, `cyan`) never paint cards or CTA buttons; they appear only as 6px live-status dots, subtle category indicators, and macOS window chrome.

The visual anchor of every product page is a deliberate dark island: the **macOS-Framed 16:9 Video Cinema Stage** (`{colors.secondary}` `#09090b`). Even in daylight mode, the video viewport and terminal install blocks stay obsidian dark, creating natural optical framing for UI screen recordings and preventing white-on-white bleed. Pair that with dual-voice typography — tight **Inter** for editorial prose and **JetBrains Mono** for timestamps (`01:42`), version tags (`v2.4.0`), keyboard shortcuts (`⌘K`), and shell commands — and the entire interface communicates craft without ever shouting.

**Key Characteristics:**

- Cool gallery-white canvas (`{colors.canvas}` `#fafafa`) paired with first-class **Obsidian Dark Mode** (`{colors.dark-canvas}` `#09090b`)
- Monochrome-ink primary actions (`{colors.primary}`) that flip polarity across themes; **Precision Cobalt** (`{colors.accent}`) reserved strictly for focus, active chapters, and inline doc links
- Dual-voice typography: tightly-tracked **Inter** for UI & editorial headings + **JetBrains Mono** for timestamps, CLI blocks, version numbers, and `⌘K` keycaps
- Engineered, tactile radii (`6px` inputs/buttons, `8px` tabs/code, `12px` cards, `16px` cinema stage & modals) — pill radii (`9999px`) reserved strictly for filter chips and status badges
- **Obsidian Cinema & Terminal Islands** (`{colors.secondary}`) inside daylight layouts to frame 16:9 screen recordings and code blocks cleanly
- Glassmorphic sticky navigation (`56px`, `12px` backdrop blur) with built-in `⌘K` command-palette trigger and seamless view switching (Grid ↔ Compact Index List)
- Micro-status discipline: color enters only through 6px status dots, chapter progress scrubbers, and macOS traffic-light dots

## Colors

> Designed for full dual-theme parity. Every structural light token resolves to a calibrated obsidian counterpart so toggling between Daylight and Dark Mode requires zero layout adjustment and maintains WCAG AA+ contrast across text, hairlines, and code blocks.

### Brand & Structural Accents

- **Monochrome Ink** (`{colors.primary}` `#18181b` / Dark: `{colors.dark-primary}` `#fafafa`): primary button fill ("Get / Launch", "Export JSON", "Add Chapter"). Confident, timeless, and immune to competing with colorful product screenshots or screen recordings.
- **Pressed Ink** (`{colors.primary-active}` `#27272a` / Dark: `#e4e4e7`): depressed/active state of primary CTAs.
- **Obsidian Stage** (`{colors.secondary}` `#09090b`): permanent dark-bezel framing for the 16:9 macOS Video Cinema viewport and CLI install blocks, keeping screen recordings crisp regardless of page theme.
- **Precision Cobalt** (`{colors.accent}` `#2563eb` / Dark: `{colors.dark-accent}` `#3b82f6`): the sole chromatic structural signal. Powers active video chapter bars, scrubber fill, inline documentation links, active 3-column sidebar markers, and keyboard focus rings.
- **Cobalt Tint** (`{colors.accent-soft}` `rgba(37, 99, 235, 0.08)` / Dark: `rgba(59, 130, 246, 0.14)`): translucent highlight backing the currently playing timestamp chapter or active search result.

### Surface (Light ↔ Obsidian Dark Parity)

| Role          | Light Token                | Light Hex                | Dark Token                    | Dark Hex            | Use                                           |
| ------------- | -------------------------- | ------------------------ | ----------------------------- | ------------------- | --------------------------------------------- |
| Page Canvas   | `{colors.canvas}`          | `#fafafa`                | `{colors.dark-canvas}`        | `#09090b`           | Main page backdrop                            |
| Recessed Well | `{colors.canvas-soft}`     | `#f4f4f5`                | `{colors.dark-canvas-soft}`   | `#111113`           | Sidebars, filter tracks, footer, code headers |
| Card / Input  | `{colors.surface}`         | `#ffffff`                | `{colors.dark-surface}`       | `#18181b`           | Product cards, forms, modals, index rows      |
| Sticky Glass  | `{colors.surface-glass}`   | `rgba(255,255,255,0.82)` | `{colors.dark-surface-glass}` | `rgba(9,9,11,0.82)` | `56px` sticky header with `blur(12px)`        |
| Hairline      | `{colors.hairline}`        | `#e4e4e7`                | `{colors.dark-hairline}`      | `#27272a`           | 1px card edges, dividers, table rows          |
| Strong Border | `{colors.hairline-strong}` | `#d4d4d8`                | `{colors.dark-hairline}`      | `#3f3f46`           | Inputs, `⌘K` keycaps, dashed dropzones        |

### Text

- **Primary Ink** (`{colors.ink}` `#09090b` / Dark: `#fafafa`): page headlines, card titles, primary labels, active chapter titles.
- **Secondary Ink** (`{colors.ink-secondary}` `#3f3f46` / Dark: `#a1a1aa`): documentation prose, card descriptions, sidebar links, inactive chapters.
- **Muted Ink** (`{colors.ink-muted}` `#71717a` / Dark: `#71717a`): timestamps (`01:24`), stack tags, footer links, "On this page" anchors.
- **Faint Ink** (`{colors.ink-faint}` `#a1a1aa` / Dark: `#52525b`): input placeholders, keyboard hints, empty-state metadata.

### Semantic & Micro-Status Palette

Unlike decorative illustration palettes, chromatic hues here carry **strict operational meaning** and are constrained to 6–8px status dots, thin badges, and macOS window dots:

- **Live / Shipped** (`{colors.status-live}` — `#10b981`): active production deployment dot, successful GitHub sync toast, copy-confirmed check icon.
- **Beta / Active Build** (`{colors.status-beta}` — `#f59e0b`): in-progress release status dot, local unsaved recording indicator.
- **AI & Agents** (`{colors.status-agent}` — `#8b5cf6`): subtle category marker for autonomous agent & LLM projects.
- **Open Source / CLI** (`{colors.status-oss}` — `#06b6d4`): subtle category marker for developer utilities and open-source libraries.
- **Error / Destructive** (`{colors.status-error}` — `#ef4444`): failed GitHub API fetch, remove-chapter action.
- **macOS Cinema Chrome** (`#ff5f56`, `#ffbd2e`, `#27c93f`): muted 10px window dots seated exclusively in the Video Cinema titlebar.

## Typography

### Font Family

This system uses a **dual-voice pairing**:

1. **UI & Editorial Voice — `Inter`**: Clean, neutral grotesque with optical legibility (`font-feature-settings: "cv02", "cv03", "cv04", "cv11"` and `tabular-nums` on counts). Fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
2. **Technical & Metadata Voice — `JetBrains Mono`**: Crisp monospace with generous x-height reserved for CLI install snippets, synced video timestamps (`00:48`), version strings (`v1.4.2`), GitHub repo slugs, and `⌘K` keycaps. Fallback: `"Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace`.

### Hierarchy

| Token                    | Family         | Size | Weight | Line Height | Letter Spacing | Use                                             |
| ------------------------ | -------------- | ---- | ------ | ----------- | -------------- | ----------------------------------------------- |
| `{typography.display-1}` | Inter          | 48px | 700    | 1.06        | −1.68px        | Directory editorial hero title                  |
| `{typography.display-2}` | Inter          | 36px | 700    | 1.11        | −1.08px        | Product documentation page title                |
| `{typography.heading-1}` | Inter          | 28px | 600    | 1.20        | −0.70px        | Major doc section headings                      |
| `{typography.heading-2}` | Inter          | 20px | 600    | 1.30        | −0.40px        | Sub-section headings, modal headers             |
| `{typography.heading-3}` | Inter          | 17px | 600    | 1.35        | −0.25px        | Product card titles, studio panels              |
| `{typography.title}`     | Inter          | 15px | 600    | 1.40        | −0.15px        | Active chapter titles, table primary cells      |
| `{typography.body-md}`   | Inter          | 15px | 400    | 1.60        | 0              | Long-form documentation prose                   |
| `{typography.body-sm}`   | Inter          | 14px | 400    | 1.50        | 0              | Card summaries, nav links, chapter descriptions |
| `{typography.button}`    | Inter          | 13px | 500    | 1.40        | −0.05px        | Buttons, filter pills, view switchers           |
| `{typography.caption}`   | Inter          | 13px | 400    | 1.45        | 0              | Footnotes, timestamps captions, footer links    |
| `{typography.eyebrow}`   | Inter          | 11px | 600    | 1.35        | +0.65px        | Uppercase sidebar group headers, table `th`     |
| `{typography.mono-code}` | JetBrains Mono | 13px | 400    | 1.60        | 0              | Terminal commands, JSON export preview, config  |
| `{typography.mono-meta}` | JetBrains Mono | 12px | 500    | 1.33        | −0.10px        | `01:42` chapter chips, `v2.1`, `⌘K`, repo stats |

### Principles

- **Editorial restraint over billboard scale**: Hero headlines cap at `48px` (rather than `64px` marketing banners) so the product directory and video controls remain above the fold.
- **Monospace as a structural cue**: Whenever the eye encounters `JetBrains Mono`, it instantly knows it is reading machine-actionable data — a seekable timestamp, a copyable shell command, a version tag, or a keyboard shortcut.
- **Tabular alignment**: Enable `font-variant-numeric: tabular-nums` on video duration readouts, chapter timestamps, and GitHub star/repo counters so live playback never jitters horizontally.

### Note on Font Substitutes

Both **Inter** and **JetBrains Mono** are open-source and directly loadable via Google Fonts or `@fontsource`. If substituting for system-only offline bundles, use `-apple-system, BlinkMacSystemFont` paired with `ui-monospace, SFMono-Regular`, preserving the exact negative display tracking values above.

## Layout

### Spacing System

- **Base unit**: `4px` micro-grid on an `8px` spatial rhythm.
- **Tokens**: `{spacing.xxs}` 4px · `{spacing.xs}` 8px · `{spacing.sm}` 12px · `{spacing.md}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 28px · `{spacing.xxl}` 32px.
- Dense developer controls (filter bar, `⌘K` rows, sidebar links) tighten to `8px`–`12px`; cards breathe at `20px`–`24px`; editorial sections separate by `48px`–`64px`.

### Grid & Container

The system operates across **three disciplined layout modes**:

1. **Products Directory (`max-width: 1200px`, centered, `24px` outer gutters)**:
   - **Grid View**: 3-column equal-height card grid (`gap: 16px`) on desktop, 2-column on tablet, 1-column on mobile.
   - **Compact Index View**: Full-width single-column specification rows separated by `1px` `{colors.hairline}` dividers for rapid scanning across 10+ repositories.
2. **Screen-Recording Cinema Split (inside Product Detail)**:
   - Asymmetric `12-column` split (`8 cols` macOS 16:9 Video Cinema Stage + `4 cols` Synced Feature Chapters Rail, `gap: 16px`), keeping video controls and clickable timestamps simultaneously visible without vertical scrolling.
3. **3-Column Documentation Workspace (`max-width: 1320px`)**:
   - **Left Sidebar (`240px`, sticky `top: 72px`)**: Product Switcher dropdown + grouped documentation navigation (_Overview_, _Video Demo_, _Use & Download_, _Quickstart_, _Architecture_, _Changelog_).
   - **Center Reading Column (`minmax(0, 740px)`)**: Optimal 65–75ch reading measure with embedded Cinema Stage and tabbed install blocks.
   - **Right Context Rail (`220px`, sticky `top: 72px`)**: _On this page_ scroll-spy headings + _Product Details_ metadata card (Version, Stack, License, GitHub Link, Live Demo).

### Whitespace Philosophy

Whitespace separates functional zones while hairlines separate peers. The directory header, filter toolbar, and card grid rely on generous vertical breathing room (`32px`–`48px`) without heavy background stripes; inside the 3-column docs workspace, subtle `1px` vertical dividers quietly anchor the left and right sticky rails.

### Responsive Strategy

#### Breakpoints

| Name    | Width       | Key Changes                                                                                                 |
| ------- | ----------- | ----------------------------------------------------------------------------------------------------------- |
| Wide    | 1320px+     | Full 3-column docs workspace, 3-up product grid, side-by-side cinema + chapters                             |
| Desktop | 1024–1319px | Right "On this page" rail hides; 2-column docs + 3-up product grid                                          |
| Tablet  | 768–1023px  | Product grid collapses to 2-up; Cinema + Chapters stack vertically; left doc sidebar converts to top drawer |
| Mobile  | ≤767px      | Single-column product stack, compact top bar (`⌘K` icon-only), full-width install tabs and modal sheets     |

#### Touch Targets

All interactive controls (filter pills, chapter rows, playback speed buttons, theme toggle) enforce a minimum `36px` height on desktop and `44px` tap target on mobile (`≤767px`).

#### Collapsing Strategy

- On tablet and below, the sticky left documentation sidebar collapses into a compact dropdown **Product & Section Switcher** bar pinned beneath the `56px` nav bar.
- The 8:4 Cinema + Chapters split stacks vertically with the 16:9 video pinned on top and chapters scrolling cleanly underneath.

#### Media & Screen-Recording Behavior

- All product videos enforce a strict `16:9` aspect ratio (`aspect-ratio: 16 / 9`) inside the obsidian macOS cinema bezel with `object-fit: contain` so screen-recorded UI edges are never cropped.
- Drag-and-drop empty states maintain the exact `16:9` container geometry to prevent Cumulative Layout Shift (CLS) when a user drops a local `.mp4`/`.webm`/`.mov` file or pastes a Loom/YouTube URL.

## Elevation & Depth

| Level                | Treatment                                                                                             | Use                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| 0 — Flat Hairline    | `1px solid {colors.hairline}`, no shadow                                                              | Default product cards, index rows, filter tracks, sidebars |
| 1 — Tactile Lift     | `0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.04)` + `1px solid {colors.hairline-strong}`      | Elevated feature cards, active dropdowns, popovers         |
| 2 — Cinema Stage     | `0 12px 32px -8px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.06) inset`                           | Obsidian macOS 16:9 Video Cinema frame                     |
| 3 — Floating Overlay | `0 24px 64px -12px rgba(0,0,0,0.22), 0 0 0 1px {colors.hairline}` + `rgba(9,9,11,0.45)` backdrop blur | `⌘K` Command Palette, Quick Access modal, Studio drawer    |

### Decorative Depth

Depth comes from **optical contrast and translucency**, never loud gradients or neon glows:

- **Sticky Glassmorphism**: The `56px` top navigation bar floats over scrolling documentation using `backdrop-filter: blur(12px)` and `82%` surface opacity, letting content softly diffuse beneath a crisp `1px` bottom hairline.
- **Obsidian Framing**: Setting the Video Cinema Stage and CLI code blocks on `#09090b` / `#111113` with an inner `1px` `rgba(255,255,255,0.08)` top-edge highlight creates subtle hardware-like physicality in both Light and Dark modes.

## Shapes

### Border Radius Scale

| Token            | Value  | Use                                                                                               |
| ---------------- | ------ | ------------------------------------------------------------------------------------------------- |
| `{rounded.xs}`   | 4px    | Keyboard shortcut keycaps (`⌘K`, `ESC`), inline code spans, micro-tags                            |
| `{rounded.sm}`   | 6px    | Text inputs, utility buttons, sidebar nav items, copy buttons, dropdown items                     |
| `{rounded.md}`   | 8px    | Primary & secondary buttons, CLI install code blocks, chapter rows, view switchers                |
| `{rounded.lg}`   | 12px   | Product cards, Studio panels, Quick Access tabs, empty-state dropzones                            |
| `{rounded.xl}`   | 16px   | macOS Video Cinema frame, `⌘K` Command Palette, Modal dialogs                                     |
| `{rounded.full}` | 9999px | Category filter pills, status dots, playback speed chips (`1x`–`2x`), circular theme/icon toggles |

### Media & Cinema Frame Geometry

Every screen recording sits inside a nested-radius container: the outer macOS bezel uses `{rounded.xl}` (`16px`) with a `36px` top window titlebar (`3` × `10px` circular dots on the left, centered monospace filename/URL pill, right-aligned PiP & fullscreen controls), while the inner video viewport hugs the bezel cleanly with zero wasted padding.

## Components

> **Default and Active/Pressed states documented.** All tokens map directly to the YAML front matter above and support automatic polarity flipping in Obsidian Dark Mode.

### Navigation

**`nav-bar`** — Glassmorphic Sticky Top Bar

- `56px` height, sticky `top: 0`, `{colors.surface-glass}` background with `backdrop-filter: blur(12px)` and `1px solid {colors.hairline}` bottom border.
- Left: brand wordmark (`vitthal.builds`) + subtle section tabs (_Products_, _Docs_). Center/Right: interactive `⌘K` search trigger bar, **GitHub Sync** utility button (with live emerald pulse when synced), **`+ Studio`** button, and single-click Light/Dark mode circular toggle.

### Buttons

**`button-primary`** — Primary Action ("Get / Launch", "Export products.json", "Save Chapter")

- Background `{colors.primary}` (`#18181b` light / `#fafafa` dark), text `{colors.on-primary}`, type `{typography.button}`, radius `{rounded.md}` (`8px`), padding `8px 14px`.
- Pressed state (`button-primary-pressed`): background `{colors.primary-active}` with subtle `scale(0.98)` tactile depression.

**`button-secondary`** — Secondary Action ("View Docs", "Watch Demo", "GitHub Repo")

- Surface `{colors.surface}`, text `{colors.ink}`, `1px solid {colors.hairline}`, type `{typography.button}`, radius `{rounded.md}` (`8px`), padding `8px 14px`.

**`button-utility`** — Compact Toolbar / Header Control ("Grid / List", "Copy", "1.5x")

- Surface `{colors.canvas-soft}`, text `{colors.ink-secondary}`, `1px solid {colors.hairline}`, radius `{rounded.sm}` (`6px`), padding `5px 10px`.

**`button-icon-circular`** — Theme Toggle & Media Transport Control

- Circular `{rounded.full}` `32px × 32px` control with subtle `rgba(24, 24, 27, 0.05)` fill (light) or `rgba(255, 255, 255, 0.08)` fill (dark), icon in `{colors.ink}`.

### Cards & Containers

**`feature-card`** — Product Directory Card

- Surface `{colors.surface}`, `1px solid {colors.hairline}`, radius `{rounded.lg}` (`12px`), padding `20px`.
- Top row: monochrome product icon tile (`36px`, `{rounded.md}`) + product title + monospace version badge (`v2.1`) + 6px status dot. Middle: concise 2-line summary in `{colors.ink-secondary}` + quiet stack pills. Footer: hairline divider separating `Docs` / `Watch Demo` links and a compact `Get / Launch` trigger.

**`product-index-row`** — Compact Index List Row

- Single horizontal strip (`{colors.surface}`, `1px solid {colors.hairline}`, `{rounded.md}`, padding `12px 16px`) displaying `[Status Dot] [Product Name] [1-line summary] [Stack Mono-Tag] [Video Indicator] [Version] [Launch]`. Built for dense scanning across 10–30 projects.

**`feature-card-elevated`** — Floating Panel / Studio Card

- Same chrome as `feature-card` with Level-1 tactile lift shadow for Quick Access sections and GitHub Sync import cards.

### Inputs & Forms

**`text-input`** — Search, URL & Chapter Composer Input

- Surface `{colors.surface}`, text `{colors.ink}`, placeholder `{colors.ink-faint}`, `1px solid {colors.hairline-strong}`, radius `{rounded.sm}` (`6px`), padding `8px 12px`.
- Focus state: border shifts to `{colors.accent}` (`#2563eb`) with a crisp `3px` outer focus ring in `{colors.accent-soft}`.

### Signature Components

**`video-cinema-frame`** — macOS-Framed 16:9 Screen-Recording Showcase

- Permanent obsidian shell (`{colors.secondary}` `#09090b`, `1px solid {colors.dark-hairline}`, `{rounded.xl}` `16px`) with Level-2 Cinema Stage shadow.
- Includes a `36px` window chrome bar (3 muted macOS dots, centered monospace filename/demo slug, Picture-in-Picture toggle), `16:9` HTML5 video / Loom / YouTube embed viewport with drag-and-drop overlay for local `.mp4`/`.webm`/`.mov` files, and a sleek bottom transport bar featuring a `{colors.accent}` progress scrubber, `tabular-nums` timecode, and `1x / 1.25x / 1.5x / 2x` speed selector.

**`chapter-item` & `chapter-item-active`** — Synced Feature Chapters Rail

- Vertical list of clickable feature chapters bound to the video player's `currentTime`.
- Default (`chapter-item`): transparent fill, monospace timestamp pill (`00:48` in `{typography.mono-meta}`), chapter title, and 1-line feature note.
- Active (`chapter-item-active`): `{colors.accent-soft}` fill, `2px` solid `{colors.accent}` left indicator bar, bold `{colors.ink}` title, and cobalt-tinted timestamp badge. Includes a compact inline `+ Add Chapter` composer at the bottom of the rail.

**`code-install-block`** — Tabbed CLI / Docker / Release Block

- Recessed obsidian surface (`{colors.dark-canvas-soft}` `#111113`, `1px solid {colors.dark-hairline}`, `{rounded.md}` `8px`).
- Header bar houses protocol tabs (_npm / pnpm_, _Docker_, _Git Clone_, _Release Binary_) and a right-aligned one-click **Copy** button that swaps to an emerald `{colors.status-live}` **Copied** checkmark for 2 seconds.

**`command-palette`** — `⌘K` Global Fuzzy Search Modal

- Centered `{rounded.xl}` (`16px`) overlay (`max-width: 560px`) at Level-3 elevation with `rgba(9,9,11,0.45)` backdrop blur.
- Top search input (`16px`, borderless bottom hairline), scrollable grouped result rows (_Products_, _Video Chapters_, _Docs Sections_, _Synced GitHub Repos_) highlighted in `{colors.accent-soft}`, and a recessed `{colors.canvas-soft}` footer showing `kbd-shortcut` hints (`↑↓ Navigate`, `↵ Open`, `ESC Close`).

**`kbd-shortcut`** — Monospace Keycap Badge

- Surface `{colors.canvas-soft}`, border `1px solid {colors.hairline-strong}` with a subtle `1px` bottom keycap bevel, `{typography.mono-meta}` (`11px–12px`), `{rounded.xs}` (`4px`), padding `2px 6px`.

**`badge-pill`** — Filter & Stack Pill

- Surface `{colors.canvas-soft}`, text `{colors.ink-secondary}`, `1px solid {colors.hairline}`, `{rounded.full}`, padding `3px 10px`. Selected filter pill flips to `{colors.primary}` background with `{colors.on-primary}` text.

**`footer`** — Compact Directory Footer

- Recessed `{colors.canvas-soft}` band separated by a `1px solid {colors.hairline}` top rule, `{colors.ink-muted}` text at `{typography.caption}`, padding `{spacing.xxl}`. Links cleanly to portfolio, GitHub profile, learning tracks, and JSON export.

### Examples (illustrative)

> Kit-mirror demonstration surfaces preserving 1:1 schema compatibility with downstream consumers (`/preview-design`, `/generate-kit`).

**`ex-pricing-tier`** — Default Release / Access tier card. Re-uses `feature-card` chrome on `{colors.canvas-soft}`.

- Properties: `backgroundColor`, `textColor`, `borderColor`, `rounded`, `padding`

**`ex-pricing-tier-featured`** — Featured tier — polarity-flipped obsidian surface (`#18181b` + white text in light mode; `#fafafa` + obsidian text in dark mode).

- Properties: `backgroundColor`, `textColor`, `rounded`, `padding`

**`ex-product-selector`** — Product Quick-Access / Release Matrix card summarizing download & launch channels.

- Properties: `backgroundColor`, `borderColor`, `rounded`, `padding`

**`ex-cart-drawer`** — Studio Export / Attached Media summary drawer listing attached screen recordings and exportable `products.json` items.

- Properties: `backgroundColor`, `borderColor`, `rounded`, `padding`, `item-divider`

**`ex-app-shell-row`** — 3-Column Documentation Sidebar nav row. Active state uses `{colors.accent}` cobalt indicator.

- Properties: `backgroundColor`, `activeIndicator`, `rounded`, `padding`

**`ex-data-table-cell`** — Compact Index / GitHub Repository table cell chrome. Uppercase `eyebrow` headers; `body-sm` + `mono-meta` cells.

- Properties: `headerBackground`, `headerTypography`, `bodyTypography`, `cellPadding`, `rowBorder`

**`ex-auth-form-card`** — GitHub Sync / Studio Config card wrapping `text-input` primitives inside `feature-card` chrome.

- Properties: `backgroundColor`, `borderColor`, `rounded`, `padding`

**`ex-modal-card`** — Quick Access & Command Palette dialog surface with Level-3 elevation.

- Properties: `backgroundColor`, `borderColor`, `rounded`, `padding`

**`ex-empty-state-card`** — Drag-and-drop screen-recording empty frame (`16:9` aspect ratio, dashed `{colors.hairline-strong}` border).

- Properties: `backgroundColor`, `borderColor`, `rounded`, `padding`, `captionTypography`

**`ex-toast`** — Copy-confirmed / GitHub-synced floating toast in high-contrast `{colors.primary}` with a `6px` status dot.

- Properties: `backgroundColor`, `textColor`, `rounded`, `padding`, `typography`

## Do's and Don'ts

### Do

- Keep primary buttons monochrome (`{colors.primary}`) so real product UIs inside the 16:9 Video Cinema Stage remain the visual centerpiece.
- Reserve **Precision Cobalt** (`{colors.accent}`) strictly for active states, chapter progress, inline doc links, and keyboard focus rings.
- Always pair **Inter** prose with **JetBrains Mono** for timestamps (`01:42`), version tags (`v2.0.1`), CLI install commands, and `⌘K` keycaps.
- Keep the **Video Cinema Stage** and **CLI Install Blocks** on obsidian dark surfaces (`#09090b` / `#111113`) even in Daylight mode for optical framing.
- Maintain strict `1px` `{colors.hairline}` discipline and `tabular-nums` on every live playback timer and GitHub metric.
- Flip polarity cleanly in Dark Mode (`#fafafa` → `#09090b` canvas, `#18181b` → `#fafafa` primary CTA, `#2563eb` → `#3b82f6` cobalt accent).

### Don't

- Don't use multi-color gradients, neon drop-shadows, or decorative illustration stickers on structural chrome or CTA buttons.
- Don't use fully-rounded pill shapes (`{rounded.full}`) on primary buttons, modals, or text inputs — keep buttons engineered at `{rounded.md}` (`8px`) and inputs at `{rounded.sm}` (`6px`).
- Don't paint entire cards or banners in semantic status colors (`emerald`, `amber`, `violet`) — confine those to 6px status dots and subtle badges.
- Don't exceed `740px` line width inside the center Documentation Workspace reading column.
- Don't crop `16:9` screen recordings with `object-fit: cover`; always use `object-fit: contain` inside the macOS cinema bezel so UI edges remain readable.
- Don't warm-tint the zinc palette into beige or sepia; cool neutral zinc (`#fafafa` / `#f4f4f5` / `#e4e4e7`) is what separates this gallery-engineered aesthetic from warm paper-document tools.
