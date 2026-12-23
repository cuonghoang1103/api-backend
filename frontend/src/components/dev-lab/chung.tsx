'use client';
/** Mảnh dùng chung của phòng lab lập trình: chân điều khiển, khối mã có dòng đang chạy, bảng dữ liệu. */
import type { ReactNode } from 'react';
import { Controls, cx, Explain, tx, type Lang, type Player } from '../os-lab/ui';
import d from './devlab.module.css';

export { d };
export type { Lang };
export const chon = (lang: Lang, h: readonly [string, string]) => (lang === 'vi' ? h[1] : h[0]);

/** Lời giải thích của bước hiện tại + thanh điều khiển. Trên điện thoại cả cụm dính đáy màn hình. */
export function Chan({ p, lang, ev, tone, extra }: { p: Player; lang: Lang; ev: readonly [string, string]; tone?: 'ok' | 'bad' | 'warn'; extra?: ReactNode }) {
  return (
    <div className={d.dinh}>
      <Explain tone={tone}>{chon(lang, ev)}</Explain>
      <Controls p={p} lang={lang} extra={extra} />
    </div>
  );
}
export const PhimTat = ({ lang }: { lang: Lang }) => (
  <span className={d.phim}><kbd>←</kbd> <kbd>→</kbd> {tx(lang, 'step', 'từng bước')} · <kbd>Space</kbd> {tx(lang, 'play', 'chạy')} · <kbd>Home</kbd> {tx(lang, 'restart', 'về đầu')}</span>
);

const TU_JS = /('(?:[^'\\]|\\.)*')|\b(function|return|const|let|async|await)\b/g;
const TU_SQL = /('(?:[^'\\]|\\.)*')|\b(SELECT|FROM|LEFT JOIN|INNER JOIN|JOIN|ON|WHERE|GROUP BY|ORDER BY|LIMIT|CREATE INDEX|BEGIN|COMMIT|ROLLBACK|ISOLATION LEVEL|REPEATABLE READ|UPDATE|SET|FOR UPDATE|VACUUM|VERBOSE)\b/g;
const TU_PY = /('(?:[^'\\]|\\.)*')|\b(def|return|import|from|for|in|is|not|if|else|print|None|True|False)\b/g;
const TU_JAVA = /("(?:[^"\\]|\\.)*")|(@\w+|\b(?:class|final|static|void|return|new|int|this)\b)/g;
const TU = { js: TU_JS, sql: TU_SQL, py: TU_PY, java: TU_JAVA };
export function toMau(dong: string, loai: keyof typeof TU): ReactNode[] {
  const ra: ReactNode[] = []; let cuoi = 0;
  for (const m of Array.from(dong.matchAll(TU[loai]))) {
    if (m.index! > cuoi) ra.push(dong.slice(cuoi, m.index)); ra.push(<span key={m.index} className={m[1] ? d.chuoi : d.tuKhoa}>{m[0]}</span>); cuoi = m.index! + m[0].length;
  }
  ra.push(dong.slice(cuoi)); return ra;
}
/** `ai`: nhiều luồng cùng chạy ⇒ dòng nào đang có ai (chữ rỗng: chỉ tô dòng). */
export function Ma({ src, loai, ln, tour, ai }: { src: string; loai: keyof typeof TU; ln?: number | null; tour?: string; ai?: Record<number, string> }) {
  return (
    <pre className={d.ma} data-tour={tour} tabIndex={0}>
      {src.split('\n').map((x, i) => <div key={i} className={cx(d.dong, (ln === i + 1 || ai?.[i + 1] !== undefined) && d.dongBat)} aria-current={ln === i + 1 || ai?.[i + 1] !== undefined ? 'step' : undefined}><span aria-hidden>{i + 1}</span><span>{toMau(x, loai)}{ai?.[i + 1] && <em className={d.maAi}>{ai[i + 1]}</em>}</span></div>)}
    </pre>
  );
}

export type O = string | number | null;
export const oChu = (o: O) => (o === null ? <span className={d.trong}>NULL</span> : o);
export function BangDl({ ten, phu, cot, dong, lop, khoa, tour }: { ten: ReactNode; phu?: ReactNode; cot: string[]; dong: O[][]; lop?: (i: number) => string | undefined; khoa?: number; tour?: string }) {
  return (
    <div className={d.bangO} data-tour={tour}>
      <div className={d.tieuDe}><span>{ten}</span>{phu && <i>{phu}</i>}</div>
      <div style={{ overflowX: 'auto' }}>
        <table className={d.bang}>
          <thead><tr>{cot.map((c, i) => <th key={c} className={typeof dong[0]?.[i] === 'number' ? d.so : undefined}>{c}</th>)}</tr></thead>
          <tbody>{dong.map((r, i) => <tr key={i} className={lop?.(i)}>{r.map((o, j) => <td key={j} className={cx(typeof (dong[0]?.[j]) === 'number' && d.so, khoa === j && d.khoa)}>{oChu(o)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
