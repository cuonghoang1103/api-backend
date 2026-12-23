'use client';

import { useEffect, useRef, useState } from 'react';
import { chuSoDo, ganSoDo } from '@/lib/soDo/soDo';

interface MermaidDiagramProps {
  /** Mermaid source (flowchart / sequence / class / … diagram text). */
  chart: string;
  className?: string;
}

// The diagram-type keywords mermaid recognizes at the start of a diagram.
const DIAGRAM_HEADERS = [
  'graph', 'flowchart', 'sequenceDiagram', 'classDiagram', 'stateDiagram-v2',
  'stateDiagram', 'erDiagram', 'gantt', 'pie', 'journey', 'gitGraph', 'mindmap',
  'timeline', 'quadrantChart', 'requirementDiagram', 'C4Context', 'sankey-beta',
  'xychart-beta', 'block-beta',
];

// Quote flowchart node/edge labels whose bare text (parens, quotes, %, newlines)
// would break the parser. Mirrors src/utils/mermaid.ts on the backend.
function quoteLabels(body: string): string {
  const shapes: Array<[string, string]> = [
    ['[(', ')]'], ['((', '))'], ['{{', '}}'], ['[[', ']]'],
    ['[/', '/]'], ['[\\', '\\]'],
    ['(', ')'], ['[', ']'], ['{', '}'],
  ];
  let out = '';
  let i = 0;
  const n = body.length;
  while (i < n) {
    let matched = false;
    for (const [openStr, closeStr] of shapes) {
      if (!body.startsWith(openStr, i)) continue;
      const start = i + openStr.length;
      const end = body.indexOf(closeStr, start);
      if (end < 0) continue;
      let text = body.slice(start, end);
      // SAFETY: stray inner bracket/pipe → the first-close heuristic mis-fired;
      // leave it untouched rather than mangle it.
      if (/[[\]{}|]/.test(text)) { out += body[i]; i++; matched = true; break; }
      const trimmed = text.trim();
      const isQuoted = trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2;
      const needs = /[()"'%<>=×÷#&\n]/.test(text) || text.includes(':') || text.includes('\\n');
      if (isQuoted) {
        const inner = trimmed.slice(1, -1)
          .replace(/\\n/g, '<br/>').replace(/\n/g, '<br/>')
          .replace(/\\"/g, '&quot;').replace(/"/g, '&quot;');
        out += openStr + '"' + inner + '"' + closeStr;
      } else if (needs) {
        text = text
          .replace(/\\n/g, '<br/>').replace(/\n/g, '<br/>')
          .replace(/\\"/g, '&quot;').replace(/"/g, '&quot;');
        out += openStr + '"' + text + '"' + closeStr;
      } else {
        out += openStr + text + closeStr;
      }
      i = end + closeStr.length;
      matched = true;
      break;
    }
    if (!matched) { out += body[i]; i++; }
  }
  return out.replace(/\|([^|]*)\|/g, (m, t: string) => {
    const tr = t.trim();
    if (tr.startsWith('"')) return m;
    if (/[()"']/.test(t)) return '|"' + t.replace(/"/g, '&quot;') + '"|';
    return m;
  });
}

/**
 * Repair the common ways AI-generated mermaid arrives broken so it renders
 * instead of erroring: ```fences, two diagrams glued into one ("…atesgraph LR"),
 * stray trailing `end`, and unquoted flowchart labels. Kept in sync with the
 * backend sanitizeMermaid (src/utils/mermaid.ts) — the backend now sanitizes at
 * write time; this is the client-side backstop.
 */
export function cleanMermaid(raw: string): string {
  let s = (raw || '').trim();
  s = s.replace(/^```(?:mermaid)?\s*/i, '').replace(/\s*```$/i, '').trim();
  if (!s) return s;
  s = s.split('\n').filter((line) => !/^(caption|note|description|explanation)\s*:/i.test(line.trim())).join('\n');
  const headerRe = new RegExp(`(^|[^A-Za-z])(${DIAGRAM_HEADERS.join('|')})\\b`, 'g');
  const positions: number[] = [];
  let m: RegExpExecArray | null;
  while ((m = headerRe.exec(s)) !== null) {
    positions.push(m.index + (m[1] ? m[1].length : 0));
    if (positions.length >= 2) break;
  }
  if (positions.length >= 2) s = s.slice(0, positions[1]).trim();
  {
    const lines = s.split('\n');
    const openers = lines.filter((l) => /^\s*(subgraph|loop|alt|opt|par|critical|rect|break|box)\b/.test(l)).length;
    let endCount = lines.filter((l) => /^\s*end\s*$/.test(l)).length;
    for (let k = lines.length - 1; k >= 0 && endCount > openers; k--) {
      if (/^\s*end\s*$/.test(lines[k])) { lines.splice(k, 1); endCount--; }
    }
    s = lines.join('\n');
  }
  const head = s.split(/\s|\n/)[0];
  if (head === 'graph' || head === 'flowchart') {
    const nl = s.indexOf('\n');
    if (nl > 0) s = s.slice(0, nl) + '\n' + quoteLabels(s.slice(nl + 1));
  }
  return s.trim();
}

/**
 * Vẽ một sơ đồ Mermaid từ chữ. Màu theo sáng/tối, đo phông, cuộn ngang, xem toàn màn hình: đều ở `lib/soDo/soDo.ts` (dùng chung với bài
 * học và đề thi). Sai cú pháp thì hiện một dòng ghi chú mờ, chữ xung quanh vẫn giải thích đủ; chi tiết lỗi nằm ở `title`.
 */
export function MermaidDiagram({ chart, className = '' }: MermaidDiagramProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    const el = ref.current;
    if (!el || !chart.trim()) return;
    return ganSoDo(el, chart, { va: cleanMermaid, hong: (e) => setError(e instanceof Error ? e.message : 'mermaid') });
  }, [chart]);

  return (
    <>
      {error && (
        // Sơ đồ AI viết hỏng không được chiếm chỗ bằng một khối lỗi đỏ.
        <div
          className={`rounded-lg border border-dashed p-3 text-center text-xs text-[var(--text-muted)] ${className}`}
          style={{ borderColor: 'var(--border-color)' }}
          title={error}
        >
          {chuSoDo(ref.current).hong}
        </div>
      )}
      {/* Giữ phần tử này kể cả khi hỏng: nguồn đổi (AI đang gõ dở) thì vẽ lại ngay vào đúng chỗ. */}
      <div ref={ref} className={error ? 'hidden' : className}>
        <span className="block py-8 text-center text-sm text-[var(--text-muted)]" suppressHydrationWarning>{chuSoDo(ref.current).dang}</span>
      </div>
    </>
  );
}
