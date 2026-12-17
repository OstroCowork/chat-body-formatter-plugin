# Normal Chat Body Formatter (`chat-body-formatter-plugin`)

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](./package.json)
[![Version: v1.0.0](https://img.shields.io/badge/Version-v1.0.0-brightgreen.svg)](./CHANGELOG.md)
[![Type: plugins](https://img.shields.io/badge/Type-plugins-purple.svg)](./package.json)
[![Category: Chat Rendering](https://img.shields.io/badge/Category-Chat%20Rendering-informational.svg)](./package.json)
[![Marketplace](https://img.shields.io/badge/Marketplace-Ostro%20Cowork-orange.svg)](https://marketplace.ostrojs.com/plugins/chat-body-formatter-plugin)
[![Team: @OstroCowork/plugins](https://img.shields.io/badge/Team-%40OstroCowork%2Fplugins-181717.svg?logo=github)](https://github.com/orgs/OstroCowork/teams/plugins)

> Enhances standard chat response bodies with structured Markdown rendering, syntax-highlighted code blocks, and clickable file references via `chat.body.render`.

---

## Overview & Features

`chat-body-formatter-plugin` is a system-locked official plugin (`audience: "system_only"`, `publisherTier: "official_default"`, `removable: false`, `isSystem: true`) that powers standard assistant message rendering across both the `chat.body.render` pipeline and the `chat.body` React slot.

### Real Features (from Source)
- **Structured Markdown Block Parser (`src/markdownBlocks.ts`)**:
  - Parses GFM pipe tables (with escaped pipe & inline backtick awareness), headings (`h1`–`h6`), blockquotes, horizontal rules (`---`, `***`, `___`), ordered/unordered nested lists (up to 3 indent levels), and paragraphs.
- **PrismJS Syntax-Highlighted Code Blocks (`ui.tsx`)**:
  - Splits fenced code blocks (` ```lang `), highlights code with `prismjs` when a language grammar is loaded, and styles blocks using `--ostro-surface` / `--ostro-border` CSS tokens.
- **Inline Formatting & Clickable File Links (`ui.tsx`)**:
  - Supports markdown links, inline code, `**bold**`, `*italic*`, and `~~strikethrough~~`.
  - Automatically detects relative file references (including `#L<start>-L<end>` or `:<line>` ranges) in plain text, inline code, and non-HTTP markdown links, dispatching `readonly-editor.openFile` (`mode: 'analyze'`).
- **Pipeline Handler & Response Metrics (`extension.js`)**:
  - Registers `chat.body.render` at `priority: 60`, runs `ResponseBodyAnalyzer` (word/line count tracking), builds `body.ui` virtual nodes for non-user messages, and injects a `"Working..."` shimmer placeholder (`#ostro-body-shimmer-style`) when content is empty and `!hasTree`.
  - Note: While `extension.js` includes a `format_normal_response` registration call, `audience` is `system_only`, so Core governance blocks agent tool/prompt registration at runtime.

---

## Architecture & Files

| File | Purpose |
| :--- | :--- |
| [`package.json`](./package.json) | Manifest declaring `system_only` governance, `readonly-file-editor-plugin` dependency, `chat.body.render` pipeline, `tray: true`, and `ui.chat` permission. |
| [`extension.js`](./extension.js) | Main module registering the `chat.body.render` pipeline handler (priority `60`) and `ResponseBodyAnalyzer`. |
| [`ui.tsx`](./ui.tsx) | React `chat.body` slot component (`ChatBodyFormatter`) rendering parsed markdown blocks, PrismJS code fences, and clickable file buttons. |
| [`ui.js`](./ui.js) | Compiled CommonJS UI bundle of `ui.tsx`. |
| [`src/markdownBlocks.ts`](./src/markdownBlocks.ts) | Pure TypeScript block parser (`parseMarkdownBlocks`, `splitTableRow`) for tables, headings, blockquotes, lists, HRs, and paragraphs. |
| [`README.md`](./README.md) | Plugin documentation. |
| [`CHANGELOG.md`](./CHANGELOG.md) | Version `1.0.0` baseline changelog. |

---

## Contributed Slots, Settings Menu & Commands

| Contribution Type | Identifier / Slot | Details |
| :--- | :--- | :--- |
| **UI Slot (`ui.tsx`)** | `chat.body` | `ChatBodyFormatter` — renders assistant markdown bodies and `"Working..."` shimmer state. |
| **Pipeline** | `chat.body.render` | Priority `60` — transforms non-user response bodies into structured `body.ui` trees (`body.renderedByPlugin = true`). |
| **Tray (`contributes.tray`)** | `true` | Declared in `package.json`; `publish()` in `extension.js` is intentionally a no-op (no topbar pill). |
| **Settings Menu** | *None* | No `settingsMenu` entry contributed. |
| **Commands** | *None* | Invokes `readonly-editor.openFile` when clicking file references in `ui.tsx`. |

---

## Permissions & Database Schema

- **Permissions (`package.json`)**: `ui.chat`
- **Dependencies**: `plugins: ["readonly-file-editor-plugin"]`
- **Governance**: `audience: "system_only"`, `publisherTier: "official_default"`, `trustStatus: "verified_official"`, `removable: false`, `isSystem: true`
- **Engines & OS**: `ostroCowork: "^5.0.0"` · `darwin`, `win32`, `linux`
- **Database Schema**: None. No `migrations/` directory or persistent storage tables.

---

## Configuration

This plugin does not declare a `settingsSchema` in `package.json`.

---

## Installation & Copyright

Install via Ostro Cowork deep link:

```text
ostro-cowork://install?type=plugins&slug=chat-body-formatter-plugin&repo=https://github.com/OstroCowork/chat-body-formatter-plugin
```

- **Marketplace**: [https://marketplace.ostrojs.com/plugins/chat-body-formatter-plugin](https://marketplace.ostrojs.com/plugins/chat-body-formatter-plugin)
- **Repository**: [https://github.com/OstroCowork/chat-body-formatter-plugin](https://github.com/OstroCowork/chat-body-formatter-plugin)

Copyright © 2026 Amar Kumar Singh (OstroJS / Ostro Cowork) — Apache-2.0
