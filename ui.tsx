import React, { useEffect } from 'react';
import { parseMarkdownBlocks, type MarkdownBlock } from './src/markdownBlocks';

let Prism: { highlight?: (code: string, grammar: unknown, lang: string) => string; languages?: Record<string, unknown> } | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Prism = require('prismjs') as typeof Prism;
} catch {
  Prism = null;
}

export const slot = 'chat.body';

const BODY_SHIMMER_ID = 'ostro-body-shimmer-style';
const SHIMMER_CSS =
  '@keyframes ostroTextHighlight{0%{background-position:200% 0}100%{background-position:-200% 0}}' +
  '.ostro-text-highlighter{display:inline-block;background:linear-gradient(90deg,#64748b 0%,#bae6fd 50%,#64748b 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:ostroTextHighlight 3.6s ease-in-out infinite;font-weight:500}';

const FILE_EXT_RE = /\.(?:[cm]?[jt]sx?|json|md|mdx|css|scss|html?|py|go|rs|java|kt|sql|sh|ya?ml|toml|env|txt|prisma|xml|svg|cjs|mjs)$/i;
const FILE_REF_WITH_RANGE_RE = /^((?:file:\/\/)?[A-Za-z0-9_.@~/\\-]+\.[A-Za-z0-9]{1,8})(?:#(L\d+(?:-L?\d+)?)|:(\d+(?:-\d+)?))?$/i;
const PLAIN_PATH_RE = /\b((?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:[cm]?[jt]sx?|json|mdx?|css|scss|html?|py|go|rs|java|kt|sql|sh|ya?ml|toml|prisma)(?:#L\d+(?:-L?\d+)?|:\d+(?:-\d+)?)?)\b/gi;

interface OpenFileCallback {
  (relativePath: string, lineRange?: string): void;
}

function ensureBodyShimmerStyle(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById('ostro-plugin-shimmer-style')) return;
  let el = document.getElementById(BODY_SHIMMER_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = BODY_SHIMMER_ID;
    el.textContent = SHIMMER_CSS;
    document.head.appendChild(el);
  }
}

function parseFileRef(raw: string): { readonly relativePath: string; readonly lineRange?: string } | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes(' ') || /^https?:\/\//i.test(trimmed)) return null;
  const m = FILE_REF_WITH_RANGE_RE.exec(trimmed);
  if (!m) return null;
  const filePart = m[1]!;
  if (!FILE_EXT_RE.test(filePart)) return null;
  const range = m[2] ? m[2] : m[3] ? `L${m[3]}` : undefined;
  return { relativePath: filePart, lineRange: range };
}

function PlainTextWithFiles({
  text,
  onOpenFile,
}: {
  readonly text: string;
  readonly onOpenFile?: OpenFileCallback;
}): JSX.Element {
  if (!onOpenFile) return <>{text}</>;
  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  PLAIN_PATH_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PLAIN_PATH_RE.exec(text)) !== null) {
    const token = match[1]!;
    const parsed = parseFileRef(token);
    if (!parsed) continue;
    if (match.index > lastIdx) nodes.push(text.slice(lastIdx, match.index));
    nodes.push(
      <button
        key={`pf-${match.index}`}
        type="button"
        onClick={() => onOpenFile(parsed.relativePath, parsed.lineRange)}
        title={`Open ${parsed.relativePath} in Read-Only Editor`}
        className="inline-flex items-center gap-0.5 rounded bg-[#232632] px-1 py-0.5 font-mono text-[11px] text-sky-300 underline decoration-sky-500/40 hover:bg-sky-500/20 hover:text-white"
      >
        {token}
      </button>
    );
    lastIdx = match.index + token.length;
  }
  if (lastIdx < text.length) nodes.push(text.slice(lastIdx));
  return <>{nodes.length > 0 ? nodes : text}</>;
}

function InlineText({
  text,
  onOpenFile,
  depth = 0,
}: {
  readonly text: string;
  readonly onOpenFile?: OpenFileCallback;
  readonly depth?: number;
}): JSX.Element {
  if (depth > 3) return <PlainTextWithFiles text={text} onOpenFile={onOpenFile} />;
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*\n]+?\*\*|~~[^~\n]+?~~|\*[^*\n]+?\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        const mdLink = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (mdLink) {
          const label = mdLink[1]!;
          const target = mdLink[2]!;
          const isHttp = /^https?:\/\//i.test(target);
          if (!isHttp && onOpenFile) {
            const parsed = parseFileRef(target) ?? { relativePath: target };
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onOpenFile(parsed.relativePath, parsed.lineRange)}
                title={`Open ${parsed.relativePath} in Read-Only Editor`}
                className="inline font-medium text-sky-400 underline decoration-sky-500/50 hover:text-sky-200"
              >
                {label}
              </button>
            );
          }
          return (
            <a
              key={idx}
              href={target}
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 underline hover:text-sky-300"
            >
              {label}
            </a>
          );
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          const codeText = part.slice(1, -1);
          const parsed = parseFileRef(codeText);
          if (parsed && onOpenFile) {
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onOpenFile(parsed.relativePath, parsed.lineRange)}
                title={`Open ${parsed.relativePath} in Read-Only Editor`}
                style={{
                  border: '1px solid rgba(56,189,248,0.3)',
                  backgroundColor: 'var(--ostro-elevated, #212533)',
                  padding: '1px 6px',
                  borderRadius: 5,
                }}
                className="font-mono text-[11px] text-sky-300 hover:border-sky-400 hover:bg-sky-500/20 hover:text-white"
              >
                {codeText}
              </button>
            );
          }
          return (
            <code
              key={idx}
              style={{ backgroundColor: 'var(--ostro-elevated, #25262e)', padding: '1px 6px', borderRadius: 5 }}
              className="font-mono text-[11px] text-sky-300"
            >
              {codeText}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong key={idx} className="font-semibold text-white">
              <InlineText text={part.slice(2, -2)} onOpenFile={onOpenFile} depth={depth + 1} />
            </strong>
          );
        }
        if (part.startsWith('~~') && part.endsWith('~~') && part.length >= 4) {
          return (
            <del key={idx} className="text-slate-400">
              <InlineText text={part.slice(2, -2)} onOpenFile={onOpenFile} depth={depth + 1} />
            </del>
          );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length >= 3 && !part.startsWith('**')) {
          return (
            <em key={idx} className="italic text-slate-200">
              <InlineText text={part.slice(1, -1)} onOpenFile={onOpenFile} depth={depth + 1} />
            </em>
          );
        }
        return <PlainTextWithFiles key={idx} text={part} onOpenFile={onOpenFile} />;
      })}
    </>
  );
}

function renderBlock(block: MarkdownBlock, key: number, onOpenFile?: OpenFileCallback): JSX.Element {
  if (block.kind === 'hr') {
    return (
      <hr
        key={key}
        style={{ border: 'none', borderTop: '1px solid var(--ostro-border, #2d303c)', margin: '10px 0' }}
      />
    );
  }
  if (block.kind === 'heading') {
    const size = block.level === 1 ? 16 : block.level === 2 ? 14.5 : block.level === 3 ? 13.5 : 13;
    return (
      <div
        key={key}
        style={{ fontSize: size, fontWeight: 700, color: 'var(--ostro-text, #ffffff)', paddingTop: 6, paddingBottom: 2 }}
      >
        <InlineText text={block.text} onOpenFile={onOpenFile} />
      </div>
    );
  }
  if (block.kind === 'table') {
    return (
      <div
        key={key}
        style={{
          overflowX: 'auto',
          borderRadius: 10,
          border: '1px solid var(--ostro-border, #2d303c)',
          backgroundColor: 'var(--ostro-surface, #16171d)',
          margin: '8px 0',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--ostro-surface, #1e2029)', borderBottom: '1px solid var(--ostro-border, #2d303c)' }}>
              {block.headers.map((hCell, cIdx) => (
                <th
                  key={cIdx}
                  style={{
                    textAlign: 'left',
                    padding: '7px 11px',
                    fontWeight: 600,
                    color: 'var(--ostro-text, #f1f5f9)',
                    borderRight: cIdx < block.headers.length - 1 ? '1px solid var(--ostro-border, #262934)' : undefined,
                  }}
                >
                  <InlineText text={hCell} onOpenFile={onOpenFile} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                style={{
                  backgroundColor: rIdx % 2 === 1 ? 'var(--ostro-hover-bg, rgba(148,163,184,0.08))' : 'transparent',
                  borderBottom: rIdx < block.rows.length - 1 ? '1px solid var(--ostro-border, #242631)' : undefined,
                }}
              >
                {block.headers.map((_, cIdx) => (
                  <td
                    key={cIdx}
                    style={{
                      padding: '7px 11px',
                      verticalAlign: 'top',
                      color: 'var(--ostro-text, #cbd5e1)',
                      borderRight: cIdx < block.headers.length - 1 ? '1px solid var(--ostro-border, #242631)' : undefined,
                    }}
                  >
                    <InlineText text={row[cIdx] ?? ''} onOpenFile={onOpenFile} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.kind === 'blockquote') {
    return (
      <blockquote
        key={key}
        style={{
          borderLeft: '3px solid var(--ostro-accent, #38bdf8)',
          backgroundColor: 'var(--ostro-hover-bg, rgba(56,189,248,0.06))',
          padding: '6px 12px',
          borderRadius: '0 8px 8px 0',
          margin: '6px 0',
          color: 'var(--ostro-text, #cbd5e1)',
        }}
      >
        {block.lines.map((ln, idx) => (
          <div key={idx}>
            <InlineText text={ln} onOpenFile={onOpenFile} />
          </div>
        ))}
      </blockquote>
    );
  }
  if (block.kind === 'list-item') {
    return (
      <div
        key={key}
        style={{
          display: 'flex',
          gap: 8,
          paddingLeft: 8 + block.indent * 16,
          alignItems: 'flex-start',
        }}
      >
        <span className="shrink-0 font-mono text-sky-400" style={{ minWidth: block.ordered ? 18 : 10 }}>
          {block.marker}
        </span>
        <span className="min-w-0 flex-1">
          <InlineText text={block.text} onOpenFile={onOpenFile} />
        </span>
      </div>
    );
  }
  return (
    <p key={key}>
      <InlineText text={block.text} onOpenFile={onOpenFile} />
    </p>
  );
}

function MarkdownBody({
  content,
  onOpenFile,
}: {
  readonly content: string;
  readonly onOpenFile?: OpenFileCallback;
}): JSX.Element {
  const blocks = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2 text-[13px] leading-relaxed text-slate-200">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const langMatch = /^```([a-zA-Z0-9_-]+)\n/.exec(block);
          const lang = (langMatch?.[1] || '').toLowerCase();
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          const grammar = lang && Prism?.languages?.[lang];
          const highlighted = grammar && Prism?.highlight ? Prism.highlight(inner, grammar, lang) : null;
          return (
            <pre
              key={bIdx}
              style={{ border: '1px solid var(--ostro-border, #2c2d35)', backgroundColor: 'var(--ostro-code-bg, #121318)', color: 'var(--ostro-code-text, #e2e8f0)', padding: 12, borderRadius: 12 }}
              className={`overflow-x-auto font-mono text-[11px] ${
                lang ? `language-${lang}` : 'text-sky-200'
              }`}
            >
              {highlighted !== null ? (
                <code className={`language-${lang}`} dangerouslySetInnerHTML={{ __html: highlighted }} />
              ) : (
                <code>{inner}</code>
              )}
            </pre>
          );
        }
        const parsed = parseMarkdownBlocks(block);
        return (
          <div key={bIdx} className="space-y-1.5">
            {parsed.map((item, idx) => renderBlock(item, idx, onOpenFile))}
          </div>
        );
      })}
    </div>
  );
}

export default function ChatBodyFormatter({
  role,
  content,
  hasTree,
  workspacePath,
  executePluginCommand,
}: {
  role?: string;
  content?: string;
  reasoning?: string;
  hasTree?: boolean;
  workspacePath?: string;
  executePluginCommand?: (id: string, ...args: unknown[]) => Promise<unknown>;
}): JSX.Element | null {
  useEffect(() => {
    ensureBodyShimmerStyle();
  }, []);
  ensureBodyShimmerStyle();
  if (role === 'user') return null;
  const trimmed = (content ?? '').trim();

  const handleOpenFile: OpenFileCallback | undefined = executePluginCommand
    ? (relativePath, lineRange) => {
        void executePluginCommand('readonly-editor.openFile', {
          workspacePath: workspacePath || '',
          relativePath,
          lineRange: lineRange || '',
          mode: 'analyze',
        });
      }
    : undefined;

  return (
    <div className="space-y-2">
      {trimmed ? (
        <MarkdownBody content={content ?? ''} onOpenFile={handleOpenFile} />
      ) : !hasTree ? (
        <span className="ostro-text-highlighter text-xs">Working...</span>
      ) : null}
    </div>
  );
}
