'use client';
/** Tìm một dòng: Seq Scan đọc từng trang của bảng, Index Scan đi theo cây B-tree. Kèm EXPLAIN ANALYZE thật trên bảng một triệu dòng. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { CAY, EXPLAIN, quet, TIM, TRANG, type KieuQuet } from './engine/sql';

/** pages, ms: trích từ chính bốn bản EXPLAIN trong engine/sql.ts */
const SO_LIEU: Array<[KieuQuet, number, string]> = [['seq', 10310, '32.678'], ['limit', 4374, '13.875'], ['index', 4, '0.006'], ['rong', 10310, '64.149']];
function DanhDau({ chu, nhin }: { chu: string; nhin: string[] }) {
  const re = new RegExp(`(${nhin.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  return <>{chu.split(re).map((x, i) => (i % 2 ? <mark key={i}>{x}</mark> : x))}</>;
}
export default function ScanSim({ lang = 'en', preset = 'seq' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi); const so = (n: number) => n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
  const [k, setK] = useState<KieuQuet>(({ seq: 'seq', limit: 'limit', index: 'index', wide: 'rong' } as Record<string, KieuQuet>)[preset] ?? 'seq');
  const anh = useMemo(() => quet(k), [k]); const p = usePlayer(anh.length, k === 'index' ? 1500 : 650); const a = anh[Math.min(p.i, anh.length - 1)]; const x = EXPLAIN[k];
  const doi = (v: KieuQuet) => { setK(v); p.reset(); };
  useLabBridge('scan', { view: k, pages: a.daDoc, found: a.thay.length, atEnd: p.atEnd }, { preset: (v) => doi(String(v) === 'wide' ? 'rong' : (String(v) as KieuQuet)) });
  const TEN: Record<KieuQuet, string> = { seq: t('No index', 'Không chỉ mục'), limit: t('No index, LIMIT 1', 'Không chỉ mục, LIMIT 1'), index: t('With an index', 'Có chỉ mục'), rong: t('Most of the table', 'Lấy gần cả bảng') };
  return (
    <Frame title={t('Seq Scan or Index Scan?', 'Seq Scan hay Index Scan?')} sub={t('Count the pages PostgreSQL has to read to find a row', 'Đếm số trang PostgreSQL phải đọc để tìm ra một dòng')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={k} onChange={doi} options={(['seq', 'limit', 'index', 'rong'] as const).map((v) => [v, TEN[v]] as [KieuQuet, string])} /><PhimTat lang={lang} /></div>
        <Ma src={k === 'rong' ? 'SELECT * FROM orders WHERE id > 5;' : `SELECT * FROM orders WHERE id = ${TIM}${k === 'limit' ? ' LIMIT 1' : ''};`} loai="sql" />
        {k === 'index' && <div className={d.cay} data-tour="scan-tree"><Cay lang={lang} a={a} /></div>}
        <div data-tour="scan-pages">
          <div className={d.tieuDe}><span>{t('Table orders: 48 rows in 12 pages, not sorted by id', 'Bảng orders: 48 dòng trong 12 trang, không xếp theo id')}</span><i>{t(`${a.daDoc} pages read`, `đã đọc ${a.daDoc} trang`)}</i></div>
          <div className={d.trang}>
            {TRANG.map((tr, i) => <div key={i} className={cx(d.to, a.doc.includes(i) && d.toDoc, a.trang === i && d.toBat)}><small>{t('page', 'trang')} {i}</small>{tr.map((id, j) => <span key={j} className={a.thay.some(([m, n]) => m === i && n === j) ? d.thay : undefined}>{id}</span>)}</div>)}
          </div>
        </div>
        <Chan p={p} lang={lang} ev={a.ev} tone={a.het ? 'ok' : undefined} />
        <div className={d.khoi} data-tour="scan-explain">
          <div className={d.tieuDe}><span>{t('The same query on a real table of 1,000,000 rows', 'Cùng kiểu truy vấn trên bảng thật 1.000.000 dòng')}</span><i>PostgreSQL 14.19</i></div>
          <Ma src={x.sql} loai="sql" />
          <pre className={d.man} tabIndex={0} style={{ marginTop: 8 }}><DanhDau chu={x.ra} nhin={x.nhin} /></pre>
          <p style={{ margin: '8px 0', fontSize: 13.5, lineHeight: 1.5 }}>{chon(lang, x.y)}</p>
          <table className={cx(d.bang, d.bangChu)}>
            <thead><tr><th>{t('Query', 'Truy vấn')}</th><th className={d.so}>{t('Pages read', 'Số trang đọc')}</th><th className={d.so}>{t('Time', 'Thời gian')}</th></tr></thead>
            <tbody>{SO_LIEU.map(([v, tr, ms]) => <tr key={v} className={v === k ? d.dXet : undefined}><td>{TEN[v]}</td><td className={d.so}>{so(tr)}</td><td className={d.so}>{lang === 'vi' ? ms.replace('.', ',') : ms} ms</td></tr>)}</tbody>
          </table>
          <p style={{ margin: '8px 0 0', fontSize: 12.5, color: 'var(--ol-muted)' }}>{t('EXPLAIN (ANALYZE, BUFFERS), one process, all pages already in memory. Your times will differ; the page counts depend on row size.', 'EXPLAIN (ANALYZE, BUFFERS), một tiến trình, mọi trang đã nằm sẵn trong bộ nhớ. Thời gian trên máy bạn sẽ khác; số trang phụ thuộc cỡ của mỗi dòng.')}</p>
        </div>
      </div>
    </Frame>
  );
}

function Cay({ lang, a }: { lang: Lang; a: ReturnType<typeof quet>[number] }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const n = a.nhanh === null ? null : CAY.nhanh[a.nhanh]; const l = n && a.la !== null ? n.la[a.la] : null; const dich = CAY.nhanh.findIndex((x, i) => TIM >= x.tu && (i === 2 || TIM < CAY.nhanh[i + 1].tu));
  return <>
    <div className={d.capNut}><b>{t('Root', 'Gốc')}</b><span>{t('index page 1', 'trang chỉ mục 1')}</span></div>
    <div className={d.nut}>{CAY.nhanh.map((x, i) => <span key={i} className={a.cay && i === dich ? d.nutDi : undefined}>{x.tu}–{x.tu + 15}</span>)}</div>
    <div className={cx(d.capNut, !n && d.chuaToi)}><b>{t('Inner', 'Tầng giữa')}</b><span>{t('index page 2', 'trang chỉ mục 2')}</span></div>
    <div className={cx(d.nut, !n && d.chuaToi)}>{(n ?? CAY.nhanh[dich]).la.map((x, i) => <span key={i} className={n && x.khoa.includes(TIM) ? d.nutDi : undefined}>{n ? `${x.khoa[0]}–${x.khoa[3]}` : '…'}</span>)}</div>
    <div className={cx(d.capNut, !l && d.chuaToi)}><b>{t('Leaf: key and address', 'Lá: khoá và địa chỉ')}</b><span>{t('index page 3', 'trang chỉ mục 3')}</span></div>
    <div className={cx(d.nut, !l && d.chuaToi)}>{(l ?? CAY.nhanh[dich].la[0]).khoa.map((x, i) => <span key={i} className={l && x === TIM ? d.nutDung : undefined}>{l ? x : '…'}<small>{l ? `(${l.tro[i][0]}, ${l.tro[i][1] + 1})` : '\u00a0'}</small></span>)}</div>
  </>;
}
