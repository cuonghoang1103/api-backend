'use client';

/** Mục "Âm thanh" trong ngăn Công cụ của ba khoá ngoại ngữ: bật tắt, độ to, tiếng nền. Cùng một cài đặt với nút loa (NutLoa). */
import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { useTranslation } from '@/context/LocaleContext';
import { datCaiDat, keu, nen as phatNen, tenMuc, tuBatTieng, useCaiDat, useDangIm, type TenTieng } from '@/lib/amThanhHoc';
import s from './loa.module.css';

const CHU = {
  vi: { ten: 'Âm thanh', cong: 'Tiếng động khi bấm', to: 'Độ to', muc: { im: 'im', nho: 'nhỏ', vua: 'vừa', to: 'to' }, pt: 'phần trăm', tatNen: 'Tắt', mo: 'Tự nhỏ lại khi có giọng đọc, im hẳn khi bạn thu âm hoặc làm bài có giờ. Nhớ trên máy này.', im: 'Đang im vì bạn làm bài có giờ.', bat: 'Vẫn bật tiếng' },
  en: { ten: 'Sound', cong: 'Sound effects', to: 'Volume', muc: { im: 'silent', nho: 'low', vua: 'medium', to: 'loud' }, pt: 'percent', tatNen: 'Off', mo: 'Softer while a voice is playing, silent while you record or take a timed test. Saved on this device.', im: 'Silent during your timed test.', bat: 'Turn on anyway' },
};
export type NenLoa = { ma: TenTieng; ten: { vi: string; en: string }; mo: { vi: string; en: string } };

export function MucAmThanh({ thu, nen }: { /** Tiếng mẫu sau khi kéo xong. */ thu: TenTieng; nen?: NenLoa }) {
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en', c = CHU[nn];
  const cd = useCaiDat(), im = useDangIm(), id = useId();
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(hen.current), []);
  // Kéo hay bấm phím mũi tên đều đợi dừng tay 0,3 giây rồi mới kêu mẫu một tiếng.
  const doiTo = (to: number) => {
    datCaiDat({ to, bat: to > 0 });
    clearTimeout(hen.current);
    if (to > 0) hen.current = setTimeout(() => keu(thu), 300);
  };
  const to = cd.bat ? cd.to : 0, muc = (v: number) => c.muc[tenMuc(v)];
  const toNen = (nen && cd.nen[nen.ma]) ?? 0;
  return (
    <section className={s.o} aria-labelledby={id} data-im>
      <h3 id={id}>{c.ten}</h3>
      {im && <p>{c.im} <button type="button" className={s.lien} onClick={tuBatTieng}>{c.bat}</button></p>}
      <label className={s.hang}>
        <span>{c.cong}</span>
        <input type="checkbox" role="switch" className={s.cong} checked={to > 0} onChange={(e) => { datCaiDat({ bat: e.target.checked }); if (e.target.checked) keu(thu); }} />
      </label>
      <label className={s.keo}>
        <span>{c.to}<output>{to === 0 ? c.tatNen : `${to}, ${muc(to)}`}</output></span>
        <input type="range" min={0} max={100} step={5} value={to} style={{ '--v': `${to}%` } as CSSProperties} aria-valuetext={`${to} ${c.pt}, ${muc(to)}`} onChange={(e) => doiTo(Number(e.target.value))} />
      </label>
      {nen && (
        <label className={s.keo} data-mo={!cd.bat || undefined}>
          <span>{nen.ten[nn]}<output>{toNen === 0 ? c.tatNen : `${toNen}, ${muc(toNen)}`}</output></span>
          <small>{nen.mo[nn]}</small>
          <input
            type="range" min={0} max={100} step={5} value={toNen} disabled={!cd.bat} style={{ '--v': `${toNen}%` } as CSSProperties} aria-valuetext={`${toNen} ${c.pt}, ${muc(toNen)}`}
            onChange={(e) => { const v = Number(e.target.value); datCaiDat({ nen: { ...cd.nen, [nen.ma]: v } }); if (v > 0) phatNen(nen.ma); }}
          />
        </label>
      )}
      <small>{c.mo}</small>
    </section>
  );
}
