var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ../../Nodejs/OstroCoworkRegistries/plugins/chat-body-formatter-plugin/ui.tsx
var ui_exports = {};
__export(ui_exports, {
  default: () => ChatBodyFormatter,
  slot: () => slot
});
module.exports = __toCommonJS(ui_exports);
var import_react = require("react");

// ../../Nodejs/OstroCoworkRegistries/plugins/chat-body-formatter-plugin/src/markdownBlocks.ts
var TABLE_SEP_RE = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/;
var HR_RE = /^(?:---+|\*\*\*+|___+)$/;
function splitTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells = [];
  let cur = "";
  let inCode = false;
  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch === "`") {
      inCode = !inCode;
      cur += ch;
    } else if (ch === "\\" && trimmed[i + 1] === "|") {
      cur += "|";
      i += 1;
    } else if (ch === "|" && !inCode) {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}
function parseMarkdownBlocks(rawText) {
  const lines = rawText.split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i] ?? "";
    const trimmed = rawLine.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }
    if (HR_RE.test(trimmed)) {
      blocks.push({ kind: "hr" });
      i += 1;
      continue;
    }
    if (trimmed.includes("|") && i + 1 < lines.length && TABLE_SEP_RE.test((lines[i + 1] ?? "").trim())) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length) {
        const rowLine = (lines[i] ?? "").trim();
        if (!rowLine || !rowLine.includes("|")) break;
        if (TABLE_SEP_RE.test(rowLine)) {
          i += 1;
          continue;
        }
        rows.push(splitTableRow(rowLine));
        i += 1;
      }
      blocks.push({ kind: "table", headers, rows });
      continue;
    }
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      blocks.push({ kind: "heading", level: headingMatch[1].length, text: headingMatch[2].trim() });
      i += 1;
      continue;
    }
    if (trimmed.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ kind: "blockquote", lines: quoteLines });
      continue;
    }
    const listMatch = /^(\s*)(\d+\.|[-*+])\s+(.+)$/.exec(rawLine);
    if (listMatch) {
      const leadingSpaces = listMatch[1].length;
      const marker = listMatch[2];
      const ordered = /^\d+\.$/.test(marker);
      blocks.push({
        kind: "list-item",
        ordered,
        marker: ordered ? marker : "\u2022",
        indent: Math.min(3, Math.floor(leadingSpaces / 2)),
        text: listMatch[3]
      });
      i += 1;
      continue;
    }
    blocks.push({ kind: "paragraph", text: rawLine });
    i += 1;
  }
  return blocks;
}

// ../../Nodejs/OstroCoworkRegistries/plugins/chat-body-formatter-plugin/ui.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var Prism = null;
try {
  Prism = require("prismjs");
} catch {
  Prism = null;
}
var slot = "chat.body";
var BODY_SHIMMER_ID = "ostro-body-shimmer-style";
var SHIMMER_CSS = "@keyframes ostroTextHighlight{0%{background-position:200% 0}100%{background-position:-200% 0}}.ostro-text-highlighter{display:inline-block;background:linear-gradient(90deg,#64748b 0%,#bae6fd 50%,#64748b 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:ostroTextHighlight 3.6s ease-in-out infinite;font-weight:500}";
var FILE_EXT_RE = /\.(?:[cm]?[jt]sx?|json|md|mdx|css|scss|html?|py|go|rs|java|kt|sql|sh|ya?ml|toml|env|txt|prisma|xml|svg|cjs|mjs)$/i;
var FILE_REF_WITH_RANGE_RE = /^((?:file:\/\/)?[A-Za-z0-9_.@~/\\-]+\.[A-Za-z0-9]{1,8})(?:#(L\d+(?:-L?\d+)?)|:(\d+(?:-\d+)?))?$/i;
var PLAIN_PATH_RE = /\b((?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:[cm]?[jt]sx?|json|mdx?|css|scss|html?|py|go|rs|java|kt|sql|sh|ya?ml|toml|prisma)(?:#L\d+(?:-L?\d+)?|:\d+(?:-\d+)?)?)\b/gi;
function ensureBodyShimmerStyle() {
  if (typeof document === "undefined") return;
  if (document.getElementById("ostro-plugin-shimmer-style")) return;
  let el = document.getElementById(BODY_SHIMMER_ID);
  if (!el) {
    el = document.createElement("style");
    el.id = BODY_SHIMMER_ID;
    el.textContent = SHIMMER_CSS;
    document.head.appendChild(el);
  }
}
function parseFileRef(raw) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes(" ") || /^https?:\/\//i.test(trimmed)) return null;
  const m = FILE_REF_WITH_RANGE_RE.exec(trimmed);
  if (!m) return null;
  const filePart = m[1];
  if (!FILE_EXT_RE.test(filePart)) return null;
  const range = m[2] ? m[2] : m[3] ? `L${m[3]}` : void 0;
  return { relativePath: filePart, lineRange: range };
}
function PlainTextWithFiles({
  text,
  onOpenFile
}) {
  if (!onOpenFile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: text });
  const nodes = [];
  let lastIdx = 0;
  PLAIN_PATH_RE.lastIndex = 0;
  let match;
  while ((match = PLAIN_PATH_RE.exec(text)) !== null) {
    const token = match[1];
    const parsed = parseFileRef(token);
    if (!parsed) continue;
    if (match.index > lastIdx) nodes.push(text.slice(lastIdx, match.index));
    nodes.push(
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          onClick: () => onOpenFile(parsed.relativePath, parsed.lineRange),
          title: `Open ${parsed.relativePath} in Read-Only Editor`,
          className: "inline-flex items-center gap-0.5 rounded bg-[#232632] px-1 py-0.5 font-mono text-[11px] text-sky-300 underline decoration-sky-500/40 hover:bg-sky-500/20 hover:text-white",
          children: token
        },
        `pf-${match.index}`
      )
    );
    lastIdx = match.index + token.length;
  }
  if (lastIdx < text.length) nodes.push(text.slice(lastIdx));
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: nodes.length > 0 ? nodes : text });
}
function InlineText({
  text,
  onOpenFile,
  depth = 0
}) {
  if (depth > 3) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlainTextWithFiles, { text, onOpenFile });
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*\n]+?\*\*|~~[^~\n]+?~~|\*[^*\n]+?\*)/g);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: parts.map((part, idx) => {
    if (!part) return null;
    const mdLink = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (mdLink) {
      const label = mdLink[1];
      const target = mdLink[2];
      const isHttp = /^https?:\/\//i.test(target);
      if (!isHttp && onOpenFile) {
        const parsed = parseFileRef(target) ?? { relativePath: target };
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            onClick: () => onOpenFile(parsed.relativePath, parsed.lineRange),
            title: `Open ${parsed.relativePath} in Read-Only Editor`,
            className: "inline font-medium text-sky-400 underline decoration-sky-500/50 hover:text-sky-200",
            children: label
          },
          idx
        );
      }
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "a",
        {
          href: target,
          target: "_blank",
          rel: "noreferrer",
          className: "text-sky-400 underline hover:text-sky-300",
          children: label
        },
        idx
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      const codeText = part.slice(1, -1);
      const parsed = parseFileRef(codeText);
      if (parsed && onOpenFile) {
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            onClick: () => onOpenFile(parsed.relativePath, parsed.lineRange),
            title: `Open ${parsed.relativePath} in Read-Only Editor`,
            style: {
              border: "1px solid rgba(56,189,248,0.3)",
              backgroundColor: "var(--ostro-elevated, #212533)",
              padding: "1px 6px",
              borderRadius: 5
            },
            className: "font-mono text-[11px] text-sky-300 hover:border-sky-400 hover:bg-sky-500/20 hover:text-white",
            children: codeText
          },
          idx
        );
      }
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "code",
        {
          style: { backgroundColor: "var(--ostro-elevated, #25262e)", padding: "1px 6px", borderRadius: 5 },
          className: "font-mono text-[11px] text-sky-300",
          children: codeText
        },
        idx
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: "font-semibold text-white", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: part.slice(2, -2), onOpenFile, depth: depth + 1 }) }, idx);
    }
    if (part.startsWith("~~") && part.endsWith("~~") && part.length >= 4) {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("del", { className: "text-slate-400", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: part.slice(2, -2), onOpenFile, depth: depth + 1 }) }, idx);
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 3 && !part.startsWith("**")) {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { className: "italic text-slate-200", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: part.slice(1, -1), onOpenFile, depth: depth + 1 }) }, idx);
    }
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlainTextWithFiles, { text: part, onOpenFile }, idx);
  }) });
}
function renderBlock(block, key, onOpenFile) {
  if (block.kind === "hr") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "hr",
      {
        style: { border: "none", borderTop: "1px solid var(--ostro-border, #2d303c)", margin: "10px 0" }
      },
      key
    );
  }
  if (block.kind === "heading") {
    const size = block.level === 1 ? 16 : block.level === 2 ? 14.5 : block.level === 3 ? 13.5 : 13;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "div",
      {
        style: { fontSize: size, fontWeight: 700, color: "var(--ostro-text, #ffffff)", paddingTop: 6, paddingBottom: 2 },
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: block.text, onOpenFile })
      },
      key
    );
  }
  if (block.kind === "table") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "div",
      {
        style: {
          overflowX: "auto",
          borderRadius: 10,
          border: "1px solid var(--ostro-border, #2d303c)",
          backgroundColor: "var(--ostro-surface, #16171d)",
          margin: "8px 0"
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: 12 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { style: { backgroundColor: "var(--ostro-surface, #1e2029)", borderBottom: "1px solid var(--ostro-border, #2d303c)" }, children: block.headers.map((hCell, cIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "th",
            {
              style: {
                textAlign: "left",
                padding: "7px 11px",
                fontWeight: 600,
                color: "var(--ostro-text, #f1f5f9)",
                borderRight: cIdx < block.headers.length - 1 ? "1px solid var(--ostro-border, #262934)" : void 0
              },
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: hCell, onOpenFile })
            },
            cIdx
          )) }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: block.rows.map((row, rIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "tr",
            {
              style: {
                backgroundColor: rIdx % 2 === 1 ? "var(--ostro-hover-bg, rgba(148,163,184,0.08))" : "transparent",
                borderBottom: rIdx < block.rows.length - 1 ? "1px solid var(--ostro-border, #242631)" : void 0
              },
              children: block.headers.map((_, cIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "td",
                {
                  style: {
                    padding: "7px 11px",
                    verticalAlign: "top",
                    color: "var(--ostro-text, #cbd5e1)",
                    borderRight: cIdx < block.headers.length - 1 ? "1px solid var(--ostro-border, #242631)" : void 0
                  },
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: row[cIdx] ?? "", onOpenFile })
                },
                cIdx
              ))
            },
            rIdx
          )) })
        ] })
      },
      key
    );
  }
  if (block.kind === "blockquote") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "blockquote",
      {
        style: {
          borderLeft: "3px solid var(--ostro-accent, #38bdf8)",
          backgroundColor: "var(--ostro-hover-bg, rgba(56,189,248,0.06))",
          padding: "6px 12px",
          borderRadius: "0 8px 8px 0",
          margin: "6px 0",
          color: "var(--ostro-text, #cbd5e1)"
        },
        children: block.lines.map((ln, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: ln, onOpenFile }) }, idx))
      },
      key
    );
  }
  if (block.kind === "list-item") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "div",
      {
        style: {
          display: "flex",
          gap: 8,
          paddingLeft: 8 + block.indent * 16,
          alignItems: "flex-start"
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "shrink-0 font-mono text-sky-400", style: { minWidth: block.ordered ? 18 : 10 }, children: block.marker }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "min-w-0 flex-1", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: block.text, onOpenFile }) })
        ]
      },
      key
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineText, { text: block.text, onOpenFile }) }, key);
}
function MarkdownBody({
  content,
  onOpenFile
}) {
  const blocks = content.split(/(```[\s\S]*?```)/g);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "space-y-2 text-[13px] leading-relaxed text-slate-200", children: blocks.map((block, bIdx) => {
    if (block.startsWith("```") && block.endsWith("```")) {
      const langMatch = /^```([a-zA-Z0-9_-]+)\n/.exec(block);
      const lang = (langMatch?.[1] || "").toLowerCase();
      const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
      const grammar = lang && Prism?.languages?.[lang];
      const highlighted = grammar && Prism?.highlight ? Prism.highlight(inner, grammar, lang) : null;
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "pre",
        {
          style: { border: "1px solid var(--ostro-border, #2c2d35)", backgroundColor: "var(--ostro-code-bg, #121318)", color: "var(--ostro-code-text, #e2e8f0)", padding: 12, borderRadius: 12 },
          className: `overflow-x-auto font-mono text-[11px] ${lang ? `language-${lang}` : "text-sky-200"}`,
          children: highlighted !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { className: `language-${lang}`, dangerouslySetInnerHTML: { __html: highlighted } }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: inner })
        },
        bIdx
      );
    }
    const parsed = parseMarkdownBlocks(block);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "space-y-1.5", children: parsed.map((item, idx) => renderBlock(item, idx, onOpenFile)) }, bIdx);
  }) });
}
function ChatBodyFormatter({
  role,
  content,
  hasTree,
  workspacePath,
  executePluginCommand
}) {
  (0, import_react.useEffect)(() => {
    ensureBodyShimmerStyle();
  }, []);
  ensureBodyShimmerStyle();
  if (role === "user") return null;
  const trimmed = (content ?? "").trim();
  const handleOpenFile = executePluginCommand ? (relativePath, lineRange) => {
    void executePluginCommand("readonly-editor.openFile", {
      workspacePath: workspacePath || "",
      relativePath,
      lineRange: lineRange || "",
      mode: "analyze"
    });
  } : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "space-y-2", children: trimmed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownBody, { content: content ?? "", onOpenFile: handleOpenFile }) : !hasTree ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ostro-text-highlighter text-xs", children: "Working..." }) : null });
}
