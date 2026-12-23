'use client';

/** Từ khoá trong đề ở phòng ôn, và bộ thẻ "từ của môn này" ở trang môn. Có ngay từ máy chủ, không chờ AI. */
import { useEffect, useMemo, useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { phongThiApi, type TuKhoa, type TuMon } from '@/lib/phongThi/api';
import { coGiong, docTu, khoaTuDe, useTuThuoc } from '@/lib/phongThi/tuThuoc';
import { chu, dem, type L } from './dungChung';
import g from './goc.module.css';
import s from './tuKhoa.module.css';

function NutDoc({ t, L }: { t: Pick<TuKhoa, 'tu' | 'nn'>; L: L }) {
  const [co, setCo] = useState(false); useEffect(() => setCo(coGiong()), []);
  return co ? <button type="button" className={s.doc} aria-label={chu(L)(`Nghe phát âm ${t.tu}`, `Hear ${t.tu}`)} onClick={() => docTu(t.tu, t.nn)}><Volume2 size={16} strokeWidth={1.7} aria-hidden="true" /></button> : null;
}
function NutThuoc({ t, L, thuoc, doi }: { t: TuKhoa; L: L; thuoc: boolean; doi: (t: TuKhoa, x: boolean) => void }) {
  return <button type="button" className={s.thuoc} role="checkbox" aria-checked={thuoc} aria-label={chu(L)(`Đã thuộc ${t.tu}`, `I know ${t.tu}`)} title={chu(L)('Đã thuộc', 'I know this')} onClick={() => doi(t, !thuoc)}><i>{thuoc && <Check size={12} strokeWidth={2.8} aria-hidden="true" />}</i></button>;
}

/** `anNghia`: đang bật "Đoán nghĩa trước" và chưa xem đáp án. */
export default function TuKhoaDe({ ds, L, anNghia, mo }: { ds: TuKhoa[]; L: L; anNghia: boolean; mo: (t: TuKhoa) => void }) {
  const t = chu(L); const { thuoc, doi } = useTuThuoc(); const [lo, setLo] = useState<ReadonlySet<string>>(new Set());
  if (!ds.length) return null;
  const con = ds.filter((x) => !thuoc.has(khoaTuDe(x))).length;
  return (
    <section className={s.khoi} data-khong-tra aria-label={t('Từ khoá trong đề', 'Key words')}>
      <h3>{t('Từ khoá trong đề', 'Key words')}<span>{con ? t(`còn ${con} từ chưa thuộc`, `${con} still to learn`) : t('đã thuộc hết', 'all known')}</span></h3>
      <ul>
        {ds.map((x) => { const k = khoaTuDe(x); const an = anNghia && !lo.has(k); return (
          <li key={k} data-thuoc={thuoc.has(k)} data-mon={x.mon}>
            <NutThuoc t={x} L={L} thuoc={thuoc.has(k)} doi={doi} />
            <button type="button" className={s.tu} onClick={() => mo(x)} title={t('Xem ví dụ, lưu vào sổ từ', 'See an example, save it')}><b lang={x.nn}>{x.tu}</b>{x.doc && <small lang={x.nn}>{x.doc}</small>}</button>
            <NutDoc t={x} L={L} />
            {an ? <button type="button" className={s.hien} onClick={() => setLo((y) => new Set(y).add(k))}>{t('xem nghĩa', 'show meaning')}</button> : <span lang="vi">{x.vi}</span>}
          </li>); })}
      </ul>
    </section>
  );
}

/** Thẻ "Từ vựng" của trang môn: lật thẻ ôn, và danh sách để tra. */
export function TuCuaMon({ ma, L }: { ma: string; L: L }) {
  const t = chu(L); const { thuoc, doi } = useTuThuoc();
  const [d, setD] = useState<{ tu: TuMon[]; soCau: number; coTu: number } | null>(null); const [loi, setLoi] = useState(false);
  const [loc, setLoc] = useState<'mon' | 'tat-ca' | 'thuoc'>('mon'); const [n, setN] = useState(40);
  const [the, setThe] = useState<{ ds: TuMon[]; i: number; lat: boolean; dung: number } | null>(null);
  const nap = () => { setLoi(false); phongThiApi.tuCuaMon(ma).then((r) => setD(r.data.data)).catch(() => setLoi(true)); };
  useEffect(nap, [ma]); // eslint-disable-line react-hooks/exhaustive-deps
  const chua = useMemo(() => (d?.tu ?? []).filter((x) => !thuoc.has(khoaTuDe(x))), [d, thuoc]);
  const hien = (d?.tu ?? []).filter((x) => (loc === 'thuoc' ? thuoc.has(khoaTuDe(x)) : loc === 'mon' ? x.mon : true));
  const cham = (nho: boolean) => setThe((x) => { if (!x) return x; const c = x.ds[x.i]; if (nho) doi(c, true); const ds = nho ? x.ds : [...x.ds, c]; return x.i + 1 >= ds.length ? { ...x, ds, i: ds.length, lat: false, dung: x.dung + Number(nho) } : { ds, i: x.i + 1, lat: false, dung: x.dung + Number(nho) }; });
  useEffect(() => {
    if (!the || the.i >= the.ds.length) return;
    const phim = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.closest?.('input,textarea,select')) return; if (e.key === ' ' || e.key === 'Enter') { if ((e.target as HTMLElement)?.closest?.('button')) return; e.preventDefault(); setThe((x) => x && { ...x, lat: true }); } else if (the.lat && (e.key === '1' || e.key === '2')) cham(e.key === '2'); };
    window.addEventListener('keydown', phim); return () => window.removeEventListener('keydown', phim);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  if (loi) return <p className={s.trong} role="alert">{t('Chưa tải được từ vựng. ', 'Could not load the word list. ')}<button type="button" className={g.gach} onClick={nap}>{t('Tải lại', 'Try again')}</button></p>;
  if (!d) return <p className={s.trong} role="status">{t('Đang gom từ trong các đề của môn', 'Collecting words from this course')}</p>;
  if (!d.tu.length) return <p className={s.trong}>{t('Đề của môn này chủ yếu là ảnh hoặc công thức nên chưa rút được từ.', 'Papers for this course are mostly images or formulas, so there are no words yet.')}</p>;

  if (the) {
    const c = the.ds[the.i];
    return !c ? (
      <div className={s.the}><p className={s.mat}>{t(`Xong ${the.dung} từ`, `${dem(the.dung, 'word')} done`)}</p><p className={g.mo}>{chua.length ? t(`Còn ${chua.length} từ của môn chưa thuộc.`, `${chua.length} words left in this course.`) : t('Bạn đã thuộc hết từ của môn này.', 'You know every word for this course.')}</p>
        <div className={s.nut}>{chua.length > 0 && <button type="button" className={g.on} onClick={() => setThe({ ds: chua.slice(0, 15), i: 0, lat: false, dung: 0 })}>{t('Ôn tiếp 15 từ', '15 more')}</button>}<button type="button" className={g.phu} onClick={() => setThe(null)}>{t('Về danh sách', 'Back to the list')}</button></div></div>
    ) : (
      <div className={s.the}>
        <p className={g.mo}>{t(`Thẻ ${the.i + 1} trên ${the.ds.length}`, `Card ${the.i + 1} of ${the.ds.length}`)}</p>
        <p className={s.mat} lang={c.nn}>{c.tu} <NutDoc key={c.tu} t={c} L={L} /></p>{c.doc && <p className={g.mo} lang={c.nn}>{c.doc}</p>}
        {c.vd && <p className={s.vd} lang={c.nn}><ToDam cau={c.vd} tu={c.tu} /></p>}
        <div className={s.sau} aria-live="polite">{the.lat ? <p lang="vi">{c.vi}</p> : <button type="button" className={g.phu} onClick={() => setThe({ ...the, lat: true })}>{t('Lật thẻ', 'Show meaning')}</button>}</div>
        {the.lat && <div className={s.nut}><button type="button" className={g.phu} onClick={() => cham(false)}>{t('Chưa nhớ', 'Not yet')}</button><button type="button" className={g.on} onClick={() => cham(true)}>{t('Đã thuộc', 'I know it')}</button></div>}
        <button type="button" className={g.lk} onClick={() => setThe(null)}>{t('Dừng ôn', 'Stop')}</button>
      </div>);
  }
  return (<>
    <div className={s.dau}>
      <p>{t(`${d.tu.length} từ rút từ ${d.soCau.toLocaleString('vi-VN')} câu của môn. Bạn đã thuộc ${d.tu.length - chua.length}.`, `${d.tu.length} words from ${dem(d.soCau, 'question')}. You know ${d.tu.length - chua.length}.`)}</p>
      {chua.length > 0 && <button type="button" className={g.on} onClick={() => setThe({ ds: chua.slice(0, 15), i: 0, lat: false, dung: 0 })}>{t('Ôn thẻ 15 từ', 'Study 15 cards')}</button>}
    </div>
    <div className={s.loc} role="group" aria-label={t('Lọc từ', 'Filter words')}>{([['mon', t('Thuật ngữ của môn', 'Course terms')], ['tat-ca', t('Tất cả', 'All')], ['thuoc', t('Đã thuộc', 'Known')]] as const).map(([k, x]) => <button key={k} type="button" aria-pressed={loc === k} onClick={() => { setLoc(k); setN(40); }}>{x}</button>)}</div>
    <ul className={s.bang}>
      {hien.slice(0, n).map((x) => { const k = khoaTuDe(x); return (
        <li key={k} data-thuoc={thuoc.has(k)}>
          <NutThuoc t={x} L={L} thuoc={thuoc.has(k)} doi={doi} />
          <div><b lang={x.nn}>{x.tu}</b>{x.doc && <small lang={x.nn}>{x.doc}</small>}<NutDoc t={x} L={L} /></div>
          <span lang="vi">{x.vi}</span><em>{t(`${x.n} câu`, dem(x.n, 'question'))}</em>
          {x.vd && <p lang={x.nn}><ToDam cau={x.vd} tu={x.tu} /></p>}
        </li>); })}
    </ul>
    {!hien.length && <p className={s.trong}>{t('Chưa có từ nào ở mục này.', 'Nothing here yet.')}</p>}
    {hien.length > n && <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}><button type="button" className={g.phu} onClick={() => setN(n + 60)}>{t(`Xem thêm ${hien.length - n} từ`, `Show ${hien.length - n} more`)}</button></div>}
  </>);
}

/** Tô từ đang học trong câu ví dụ. Không thấy đúng dạng (đã chia) thì để nguyên câu. */
export function ToDam({ cau, tu }: { cau: string; tu: string }) {
  const goc = tu.toLowerCase().split(' ')[0].slice(0, Math.max(3, tu.split(' ')[0].length - 2)); const i = cau.toLowerCase().indexOf(tu.toLowerCase()); const a = i >= 0 ? i : ` ${cau.toLowerCase()}`.search(new RegExp(`[^\\p{L}]${goc.replace(/[^\p{L}\p{N}]/gu, '\\$&')}`, 'u'));
  if (a < 0) return <>{cau}</>;
  let b = i >= 0 ? a + tu.length : a; while (b < cau.length && /[\p{L}\p{N}]/u.test(cau[b]) && !/[\u3040-\u9fff]/.test(cau[b])) b += 1;
  return <>{cau.slice(0, a)}<mark>{cau.slice(a, b)}</mark>{cau.slice(b)}</>;
}
