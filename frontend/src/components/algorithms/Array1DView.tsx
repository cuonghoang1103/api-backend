'use client';

import type { Array1DState } from './engine';

/**
 * Renders a 1-D array as bars. Height ∝ value; colors show state:
 *  - patched (just changed) → accent
 *  - selected (being compared) → amber
 *  - normal → neutral surface
 */
export default function Array1DView({ state }: { state: Array1DState }) {
  const { data, selected, patched, title } = state;
  const n = data.length || 1;
  const max = Math.max(1, ...data.map((v) => Math.abs(v)));
  const sel = new Set(selected);
  const pat = new Set(patched);

  // Trạng thái phân biệt bằng CHỮ/HÌNH, không chỉ màu (21/12/2026): ▲ = đang xét, ✓ = vừa đổi / đã chốt; kèm chỉ số [i].
  const showLabels = n <= 30;
  return (
    <div className="w-full">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {title ? (
          <div className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary, #888)' }}>
            {title}
          </div>
        ) : <span />}
        <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--text-secondary, #888)' }}>
          <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: '#f59e0b' }} />▲ comparing / current</span>
          <span className="inline-flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: 'var(--accent-color, #6366f1)' }} />✓ changed / found</span>
        </div>
      </div>
      <div
        className="flex items-end gap-[2px] rounded-lg p-3"
        style={{ height: 250, background: 'var(--bg-secondary, rgba(127,127,127,0.06))' }}
      >
        {data.map((v, i) => {
          const h = Math.max(4, (Math.abs(v) / max) * 180);
          const isPat = pat.has(i);
          const isSel = sel.has(i);
          const color = isPat
            ? 'var(--accent-color, #6366f1)'
            : isSel
              ? '#f59e0b'
              : 'var(--surface-3, rgba(127,127,127,0.35))';
          return (
            <div key={i} className="flex flex-1 flex-col items-center justify-end" style={{ minWidth: 0 }}>
              {showLabels ? (
                <span className="mb-0.5 h-3.5 text-[11px] font-bold leading-none" style={{ color: isPat ? 'var(--accent-color, #6366f1)' : '#d97706' }} aria-hidden>
                  {isPat ? '✓' : isSel ? '▲' : ''}
                </span>
              ) : null}
              <div
                className="w-full rounded-t transition-all duration-150"
                style={{ height: h, background: color, outline: isSel && !isPat ? '2px solid #f59e0b' : undefined, outlineOffset: 1 }}
                title={`[${i}] = ${v}${isPat ? ' (changed/found)' : isSel ? ' (comparing)' : ''}`}
              />
              {showLabels ? (
                <>
                  <span className="mt-1 text-[11px] font-semibold tabular-nums" style={{ color: 'var(--text-primary, #ddd)' }}>{v}</span>
                  <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary, #999)' }}>[{i}]</span>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
