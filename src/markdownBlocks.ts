export type MarkdownBlock =
  | { readonly kind: 'hr' }
  | { readonly kind: 'heading'; readonly level: number; readonly text: string }
  | { readonly kind: 'table'; readonly headers: ReadonlyArray<string>; readonly rows: ReadonlyArray<ReadonlyArray<string>> }
  | { readonly kind: 'blockquote'; readonly lines: ReadonlyArray<string> }
  | { readonly kind: 'list-item'; readonly ordered: boolean; readonly marker: string; readonly indent: number; readonly text: string }
  | { readonly kind: 'paragraph'; readonly text: string };

const TABLE_SEP_RE = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/;
const HR_RE = /^(?:---+|\*\*\*+|___+)$/;

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i]!;
    if (ch === '`') {
      inCode = !inCode;
      cur += ch;
    } else if (ch === '\\' && trimmed[i + 1] === '|') {
      cur += '|';
      i += 1;
    } else if (ch === '|' && !inCode) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export function parseMarkdownBlocks(rawText: string): MarkdownBlock[] {
  const lines = rawText.split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i] ?? '';
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (HR_RE.test(trimmed)) {
      blocks.push({ kind: 'hr' });
      i += 1;
      continue;
    }

    // GFM Pipe Table: header line + separator line (|---|---|) + 0..N body rows
    if (trimmed.includes('|') && i + 1 < lines.length && TABLE_SEP_RE.test((lines[i + 1] ?? '').trim())) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = (lines[i] ?? '').trim();
        if (!rowLine || !rowLine.includes('|')) break;
        if (TABLE_SEP_RE.test(rowLine)) {
          i += 1;
          continue;
        }
        rows.push(splitTableRow(rowLine));
        i += 1;
      }
      blocks.push({ kind: 'table', headers, rows });
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      blocks.push({ kind: 'heading', level: headingMatch[1]!.length, text: headingMatch[2]!.trim() });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('>')) {
        quoteLines.push((lines[i] ?? '').trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ kind: 'blockquote', lines: quoteLines });
      continue;
    }

    const listMatch = /^(\s*)(\d+\.|[-*+])\s+(.+)$/.exec(rawLine);
    if (listMatch) {
      const leadingSpaces = listMatch[1]!.length;
      const marker = listMatch[2]!;
      const ordered = /^\d+\.$/.test(marker);
      blocks.push({
        kind: 'list-item',
        ordered,
        marker: ordered ? marker : '•',
        indent: Math.min(3, Math.floor(leadingSpaces / 2)),
        text: listMatch[3]!,
      });
      i += 1;
      continue;
    }

    blocks.push({ kind: 'paragraph', text: rawLine });
    i += 1;
  }

  return blocks;
}
