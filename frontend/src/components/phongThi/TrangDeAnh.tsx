'use client';

/** Trang đề gốc: ảnh rộng hết cột, phóng to rồi kéo xem. Lúc đang thi, máy chủ đã xoá đáp án in sẵn khỏi ảnh. */
import { useState } from 'react';
import { chu, type L } from './dungChung';
import g from './goc.module.css';
import s from './phong.module.css';

export default function TrangDeAnh({ url, so, L }: { url: string; so: number; L: L }) {
  const t = chu(L);
  const [to, setTo] = useState(1);
  const [loi, setLoi] = useState(false);
  return (
    <div>
      <div className={s.giay} tabIndex={to > 1 ? 0 : -1} role="group" aria-label={t(`Trang đề gốc câu ${so}`, `Original page for question ${so}`)}>
        <div style={{ width: `${to * 100}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={t(`Ảnh trang đề gốc câu ${so}`, `Original page image for question ${so}`)} onError={() => setLoi(true)} onLoad={() => setLoi(false)} draggable={false} />
        </div>
      </div>
      {loi && <p role="alert" className={s.nhan}>{t('Ảnh trang đề chưa tải được. Kiểm tra mạng rồi mở lại câu này.', 'The page image did not load. Check your connection and reopen this question.')}</p>}
      <div className={s.phong}>
        <button type="button" className={g.phu} disabled={to <= 1} onClick={() => setTo((x) => Math.max(1, x - 0.5))} aria-label={t('Thu nhỏ trang đề', 'Zoom out')}>−</button>
        <button type="button" className={g.phu} disabled={to >= 3} onClick={() => setTo((x) => Math.min(3, x + 0.5))} aria-label={t('Phóng to trang đề', 'Zoom in')}>+</button>
        <span className={g.mo} aria-live="polite">{to > 1 ? `${to * 100}%` : t('Phóng to để đọc chữ nhỏ', 'Zoom in for small print')}</span>
      </div>
    </div>
  );
}
