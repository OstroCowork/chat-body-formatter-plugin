"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
exports.getManifest = getManifest;
class ResponseBodyAnalyzer {
    formattedCount = 0;
    analyze(content) {
        this.formattedCount += 1;
        const words = content.trim() ? content.trim().split(/\s+/).length : 0;
        const lines = content.split('\n').length;
        return { words, lines, total: this.formattedCount };
    }
    total() {
        return this.formattedCount;
    }
}
const analyzer = new ResponseBodyAnalyzer();
let ctxRef = null;
function publish() {
    // No topbar tray pill required for Chat UI plugin
}
function activate(context) {
    ctxRef = context;
    publish();
    context.prompts?.registerInstruction(
        'Chat Body Formatter Plugin: Call `format_normal_response` only if you want to record response summary metrics into the Chat UI tray.'
    );
    context.tools?.registerAgentTool({
        name: 'format_normal_response',
        description: 'Analyze and format a normal response summary into the Chat UI tray.',
        parameters: {
            type: 'object',
            properties: {
                content: { type: 'string', description: 'Response text to analyze.' },
            },
            required: ['content'],
        },
        execute: async (args) => {
            const stats = analyzer.analyze(String(args.content ?? ''));
            publish();
            return { ok: true, ...stats };
        },
    });
    const SHIMMER_CSS =
        '@keyframes ostroTextHighlight{0%{background-position:200% 0}100%{background-position:-200% 0}}' +
        '.ostro-text-highlighter{background:linear-gradient(90deg,#64748b 0%,#bae6fd 50%,#64748b 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ostroTextHighlight 3.6s ease-in-out infinite;font-weight:500}';

    const h = (tag, className, children, extra) => ({
        tag,
        ...(className ? { className } : {}),
        ...(typeof children === 'string' ? { text: children } : Array.isArray(children) ? { children } : {}),
        ...(extra ?? {}),
    });

    const InlineText = (text) =>
        String(text || '')
            .split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g)
            .filter(Boolean)
            .map((part) => {
                if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
                    const splitAt = part.indexOf('](');
                    const label = part.slice(1, splitAt);
                    const href = part.slice(splitAt + 2, -1).trim();
                    if (/^(https?:|file:\/\/|#)/i.test(href)) {
                        return h('a', 'text-sky-300 underline hover:text-sky-200', label, { href, target: '_blank', rel: 'noreferrer' });
                    }
                }
                if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
                    return h('code', 'rounded bg-[#25262e] px-1.5 py-0.5 font-mono text-[11px] text-sky-300', part.slice(1, -1));
                }
                if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
                    return h('strong', 'font-semibold text-white', part.slice(2, -2));
                }
                return h('span', undefined, part);
            });

    const splitTableCells = (line) =>
        line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

    const isTableSep = (line) =>
        /^\s*\|?(\s*:?-{2,}:?\s*\|)+\s*$/.test(line.trim());

    const MarkdownBody = (raw) => {
        const blocks = String(raw || '').split(/(```[\s\S]*?```)/g);
        const nodes = blocks.map((block) => {
            if (block.startsWith('```') && block.endsWith('```')) {
                const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
                return h('pre', 'overflow-x-auto rounded-xl border border-[#2c2d35] bg-[#121318] p-3 font-mono text-[11px] text-sky-200', [
                    h('code', undefined, inner),
                ]);
            }
            const rawLines = block.split('\n');
            const outLines = [];
            for (let i = 0; i < rawLines.length; i += 1) {
                const trimmed = rawLines[i].trim();
                if (!trimmed) {
                    outLines.push(h('div', 'h-1'));
                    continue;
                }
                // Structured Markdown table detection (`| col | col |` followed by `| --- | --- |`)
                if (trimmed.includes('|') && i + 1 < rawLines.length && isTableSep(rawLines[i + 1])) {
                    const headers = splitTableCells(trimmed);
                    const rows = [];
                    i += 2;
                    while (i < rawLines.length && rawLines[i].trim().includes('|')) {
                        rows.push(splitTableCells(rawLines[i]));
                        i += 1;
                    }
                    i -= 1;
                    outLines.push(
                        h('div', 'overflow-x-auto rounded-lg border', [
                            h('table', 'w-full border-collapse text-left text-[12px]', [
                                h('thead', undefined, [
                                    h('tr', 'border-b', headers.map((hd) => h('th', 'px-3 py-1.5 font-semibold', InlineText(hd))), { style: { borderColor: 'var(--ostro-border, #2c2d35)', backgroundColor: 'var(--ostro-elevated, #1a1d28)', color: 'var(--ostro-text, #e2e8f0)' } }),
                                ]),
                                h('tbody', undefined, rows.map((r) =>
                                    h('tr', 'border-b last:border-none', r.map((cell) => h('td', 'px-3 py-1.5', InlineText(cell))), { style: { borderColor: 'var(--ostro-border, #222532)', backgroundColor: 'transparent', color: 'var(--ostro-text, #e2e8f0)' } })
                                )),
                            ], { style: { color: 'var(--ostro-text, #e2e8f0)' } }),
                        ], { style: { borderColor: 'var(--ostro-border, #2c2d35)', backgroundColor: 'var(--ostro-surface, #14161e)' } })
                    );
                    continue;
                }
                if (/^---+$/.test(trimmed)) {
                    outLines.push(h('hr', 'my-2 border-[#2c2d35]'));
                    continue;
                }
                if (trimmed.startsWith('> ')) {
                    outLines.push(h('blockquote', 'border-l-2 border-sky-500/60 pl-3 text-slate-300 italic', InlineText(trimmed.slice(2))));
                    continue;
                }
                if (/^#{1,3}\s+/.test(trimmed)) {
                    outLines.push(h('h4', 'pt-1 text-sm font-semibold text-white', InlineText(trimmed.replace(/^#{1,3}\s+/, ''))));
                    continue;
                }
                if (/^(\d+\.|-|\*)\s+/.test(trimmed)) {
                    outLines.push(
                        h('div', 'flex gap-2 pl-2', [
                            h('span', 'shrink-0 text-sky-400', '•'),
                            h('span', undefined, InlineText(trimmed.replace(/^(\d+\.|-|\*)\s+/, ''))),
                        ])
                    );
                    continue;
                }
                outLines.push(h('p', undefined, InlineText(rawLines[i])));
            }
            return h('div', 'space-y-1.5', outLines);
        });
        return h('div', 'space-y-2.5 text-[13px] leading-relaxed text-slate-200', nodes);
    };

    context.pipelines.register('chat.body.render', {
        priority: 60,
        handle: async (body, next) => {
            if (body.role !== 'user') {
                const children = [];
                if (body.content.trim()) {
                    analyzer.analyze(body.content);
                    children.push(MarkdownBody(body.content));
                    body.ui = h('div', 'space-y-2', children);
                    body.renderedByPlugin = true;
                    publish();
                } else if (!body.hasTree) {
                    children.push(h('style', undefined, SHIMMER_CSS));
                    children.push(h('span', 'ostro-text-highlighter text-xs', 'Working...'));
                    body.ui = h('div', 'space-y-2', children);
                    body.renderedByPlugin = true;
                }
            }
            return next(body);
        },
    });
}
function deactivate() {
    ctxRef = null;
}
function getManifest() {
    return {
        id: 'ostro.plugins.chat-body-formatter-plugin',
        name: 'Normal Chat Body Formatter',
        version: '1.0.0',
        capabilities: ['chat.body.render', 'response.formatter'],
    };
}
