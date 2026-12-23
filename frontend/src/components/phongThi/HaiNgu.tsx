'use client';

/** Đề tiếng Anh kèm bản tiếng Việt ngay bên dưới, cho phòng ôn. Mức hiện và "đoán nghĩa trước" nhớ theo máy. */
import { useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import ExamRichContent from '@/app/exam/ExamRichContent';
import { capSoMuc } from '@/lib/phongThi/lietKe';
import { tachNgu, type MucNgu } from '@/lib/phongThi/haiNgu';
import { chu, type L } from './dungChung';
import s from './on.module.css';

const KHOA = 'pt-hai-ngu';
/** `chu`: hiện đề bằng chữ cạnh ảnh trang đề; tắt thì chỉ còn ảnh và các ô A, B, C, D. */
export interface TuyChonNgu { muc: MucNgu; doan: boolean; chu: boolean }
/** `doan`: tiếng Việt ẩn, bấm mới hiện, để tự đoán nghĩa trước. */
export function useHaiNgu(): [TuyChonNgu, (b: Partial<TuyChonNgu>) => void] {
  const [v, setV] = useState<TuyChonNgu>({ muc: 'hai', doan: false, chu: true });
  useEffect(() => { try { const j = JSON.parse(localStorage.getItem(KHOA) || 'null') as TuyChonNgu | null; if (j && ['hai', 'en', 'vi'].includes(j.muc)) setV({ muc: j.muc, doan: !!j.doan, chu: j.chu !== false }); } catch { /* chế độ riêng tư */ } }, []);
  const dat = useCallback((b: Partial<TuyChonNgu>) => setV((x) => { const y = { ...x, ...b }; try { localStorage.setItem(KHOA, JSON.stringify(y)); } catch { /* bỏ qua */ } return y; }), []);
  return [v, dat];
}

export default function HaiNgu({ html, muc, anVi = false, inline = false, loiGiai = false }: { html: string; muc: MucNgu; anVi?: boolean; inline?: boolean; loiGiai?: boolean }) {
  const { en, vi } = tachNgu(html); const soMuc = capSoMuc(en, vi);
  const T = inline ? 'span' : 'div';
  const coEn = muc !== 'vi' || vi == null; const coVi = vi != null && muc !== 'en' && !(anVi && muc === 'hai');
  return (
    <T className={s.hai}>
      {coEn && <T lang="en" className={s.en}><ExamRichContent html={en} L="en" inline={inline} loiGiai={loiGiai} soMuc={soMuc} /></T>}
      {coVi && <T lang="vi" className={s.vi} data-kem={coEn}><ExamRichContent html={vi} L="vi" inline={inline} loiGiai={loiGiai} soMuc={soMuc} /></T>}
    </T>
  );
}

/** Thanh chọn của phòng ôn: hiện hay ẩn đề chữ (câu có ảnh trang đề), mức ngôn ngữ, đoán nghĩa trước, tra từ. */
export function ThanhNgu({ L, v, dat, traTu, datTraTu, coVi, coAnh = false }: { L: L; v: TuyChonNgu; dat: (b: Partial<TuyChonNgu>) => void; traTu?: boolean; datTraTu?: (x: boolean) => void; coVi: boolean; coAnh?: boolean }) {
  const t = chu(L);
  return (
    <div className={s.thanh}>
      {coAnh && <button type="button" className={s.tich} role="switch" aria-checked={v.chu} onClick={() => dat({ chu: !v.chu })}><i aria-hidden="true">{v.chu && <Check size={13} strokeWidth={2.6} />}</i>{t('Hiện đề chữ', 'Show text')}</button>}
      {(!coAnh || v.chu) && <><div className={s.muc} role="group" aria-label={t('Ngôn ngữ của đề', 'Question language')}>
        {([['hai', 'EN + VI'], ['en', 'EN'], ['vi', 'VI']] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={v.muc === k} aria-label={{ hai: t('Tiếng Anh kèm tiếng Việt', 'English with Vietnamese'), en: t('Chỉ tiếng Anh', 'English only'), vi: t('Chỉ tiếng Việt', 'Vietnamese only') }[k]} onClick={() => dat({ muc: k })}>{n}</button>)}
      </div>
      {v.muc === 'hai' && coVi && <button type="button" className={s.cong} aria-pressed={v.doan} onClick={() => dat({ doan: !v.doan })}>{t('Đoán nghĩa trước', 'Guess first')}</button>}
      {datTraTu && <button type="button" className={s.cong} aria-pressed={!!traTu} onClick={() => datTraTu(!traTu)}>{t('Tra từ', 'Look up words')}</button>}</>}
    </div>
  );
}
