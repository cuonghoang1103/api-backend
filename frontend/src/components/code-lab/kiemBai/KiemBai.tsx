'use client';
/**
 * KIỂM BÀI CỦA BẠN (30/12/2026): ba cách đưa bài vào: viết ở đây, mở tệp từ máy, dán kết quả console.
 * Thanh này nhẹ và nằm trong `memo`: gõ mã không vẽ lại nó, không nạp thêm gì. Phần nặng (đọc tệp, so kết quả) tải khi mở mục đó;
 * riêng bài không có máy chấm mà có kết quả mẫu thì mẫu luôn hiện.
 */
import dynamic from 'next/dynamic';
import { memo, useCallback, useMemo, useState } from 'react';
import { useNgonNguDn } from '@/lib/dichKhu';
import { usePreferencesStore } from '@/store/preferencesStore';
import { docMucVui } from '@/components/cuongmini/gan/mucVui';
import type { CodeExercise } from '@/types/code-lab';
import { CHU_KIEM_BAI } from './chu';
import css from './kiem-bai.module.css';
import type { NapVaoKhung } from './KhungMo';
import { layMau } from './mauKetQua';
import { laTuKiem } from './soKetQua';

const cho = () => <p className={css.nho} style={{ minHeight: 60 }} aria-hidden />; const KhungDan = dynamic(() => import('./KhungDan'), { ssr: false, loading: cho }); const KhungMo = dynamic(() => import('./KhungMo'), { ssr: false, loading: cho });
type Cach = 'viet' | 'mo' | 'dan'; const NHO_HON = { vui: 'vua', vua: 'yen', yen: 'vui' } as const;

function KiemBaiGoc({ ex, lang, coMayCham, isAuthed, runOut, nap }: { ex: CodeExercise; lang: 'vi' | 'en'; coMayCham: boolean; isAuthed: boolean; runOut: string | null; /** phải giữ nguyên tham chiếu giữa các lần vẽ */ nap: NapVaoKhung }) {
  const nn = useNgonNguDn(); const t = CHU_KIEM_BAI[nn === 'en' ? 'en' : 'vi']; const [cach, setCach] = useState<Cach>('viet'); const [daMo, setDaMo] = useState({ mo: false, dan: false }); const [keo, setKeo] = useState(false); const [tha, setTha] = useState<File[] | null>(null); const daNhan = useCallback(() => setTha(null), []);
  const mau = useMemo(() => layMau(ex, lang), [ex, lang]); const coMau = mau.length > 0; const luonHien = coMau && !coMayCham; const hienDan = cach === 'dan' || (luonHien && cach !== 'mo'); const chon = (c: Cach) => { setCach(c); if (c !== 'viet') setDaMo((x) => ({ ...x, [c]: true })); };
  const troLy = usePreferencesStore((s) => s.hienTroLy); const muc = docMucVui(usePreferencesStore((s) => s.mucCuongMini)); const datMuc = usePreferencesStore((s) => s.setMucCuongMini); const coTep = (e: React.DragEvent) => e.dataTransfer.types.includes('Files');
  const CACH: Array<[Cach, string]> = [['viet', t.viet], ['mo', t.mo], ...(coMau ? [['dan', t.dan] as [Cach, string]] : [])];
  return (
    <section className={css.khung} aria-label={t.tieuDe} data-keo={keo || undefined} onDragOver={(e) => { if (!coTep(e)) return; e.preventDefault(); setKeo(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeo(false); }} onDrop={(e) => { if (!coTep(e)) return; e.preventDefault(); setKeo(false); chon('mo'); setTha([...e.dataTransfer.files]); }}>
      <div className={css.dau}>
        <h2 className={css.ten}>{t.tieuDe}</h2>
        <div className={css.cach} role="tablist" aria-label={t.cach} onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const i = (CACH.findIndex(([c]) => c === cach) + d + CACH.length) % CACH.length; chon(CACH[i][0]); (e.currentTarget.children[i] as HTMLElement).focus(); }}>{CACH.map(([c, ten]) => <button key={c} type="button" role="tab" id={`cl-kb-${c}`} aria-selected={cach === c} aria-controls="cl-kb-phan" tabIndex={cach === c ? 0 : -1} onClick={() => chon(c)}>{ten}</button>)}</div>
        {troLy && <button type="button" className={css.yen} title={t.mucNay[muc]} onClick={() => datMuc(NHO_HON[muc])}>{muc === 'yen' ? t.goi : muc === 'vua' ? t.bot2 : t.bot}</button>}
      </div>
      <div id="cl-kb-phan" role="tabpanel" aria-labelledby={`cl-kb-${cach}`}>
        {cach === 'viet' && <p className={css.nho}>{coMayCham ? t.vietMay : coMau ? (laTuKiem(mau[0].ra) ? t.tkViet : t.vietTay) : t.vietKhongMau}</p>}
        {daMo.mo && <div hidden={cach !== 'mo'}><KhungMo tha={tha} daNhan={daNhan} nap={nap} coMayCham={coMayCham} coMau={coMau} t={t} /></div>}
        {coMau && (daMo.dan || luonHien) && <div hidden={!hienDan}><KhungDan mau={mau} nhapLieu={cach === 'dan'} runOut={runOut} exId={ex.id} tuDoiChieu={!coMayCham} isAuthed={isAuthed} t={t} en={nn === 'en'} /></div>}
      </div>
    </section>
  );
}
/** `key={ex.id}` ở nơi gọi: sang đề khác là khung mới. */
export const KiemBai = memo(KiemBaiGoc);
