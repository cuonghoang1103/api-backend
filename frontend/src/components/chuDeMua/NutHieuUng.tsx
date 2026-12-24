'use client';
/**
 * Nút nhanh ở góc dưới bên trái: một chạm tắt hết hiệu ứng mùa, chạm nữa bật lại (chủ web 25/12/2026). Không đụng tới CuongMini. Bấm giữ, bấm phải hoặc
 * phím mũi tên lên thì mở bảng chọn chủ đề. Trạng thái ghi cùng chỗ với Cài đặt nên đổi ở đâu cũng khớp.
 * Chỉ hiện ở trang có hiệu ứng: ChuDeMuaHost quyết (bài thi, sân chơi 3D, CT Work, bài học… là màn yên nên không có nút).
 */
import { useEffect, useId, useRef, useState } from 'react';
import { doMay } from '@/components/cuongmini/mucMay';
import { useTranslation } from '@/context/LocaleContext';
import { chamNutHieuUng, moBangChon, useTrangThaiNut } from '@/lib/chuDeMua/useChuDeMua';
import type { Le, Mua } from '@/lib/chuDeMua/logic';
import { useMusicStore } from '@/store/musicStore';
import { HinhNut } from './hinhNut';
import s from './nutHieuUng.module.css';

const GIU = 500, CHU = {
  vi: { bat: 'Tắt hiệu ứng mùa', tat: 'Bật hiệu ứng mùa', nheTuDong: 'Bật đủ hiệu ứng mùa', nhe: 'Đang chạy nhẹ cho mượt. Bấm để bật đủ', them: 'Giữ để chọn chủ đề', giam: 'Máy đang bật Giảm chuyển động nên hiệu ứng chạy chậm lại' },
  en: { bat: 'Turn off seasonal effects', tat: 'Turn on seasonal effects', nheTuDong: 'Turn on full seasonal effects', nhe: 'Running light to stay smooth. Tap for full', them: 'Hold to choose a theme', giam: 'Reduce motion is on for this device, so effects run slower' },
} as const;
export default function NutHieuUng({ loai, duong, giam }: { loai: Mua | Le; duong: string; /** hệ điều hành bật giảm chuyển động */ giam: boolean }) {
  const t = CHU[useTranslation().locale === 'vi' ? 'vi' : 'en'], tt = useTrangThaiNut(), nhac = useMusicStore((x) => !!x.currentTrack), id = useId(), [loi, setLoi] = useState(false), truoc = useRef(tt), hen = useRef(0), daGiu = useRef(false);
  useEffect(() => { doMay(); return () => window.clearTimeout(hen.current); }, []);
  // Web vừa tự hạ xuống mức nhẹ thì nói một câu, rồi tự ẩn. Tải lại trang không nói lại.
  useEffect(() => { const doi = truoc.current !== tt; truoc.current = tt; if (tt !== 'nheTuDong') { setLoi(false); return undefined; } if (!doi) return undefined; setLoi(true); const h = window.setTimeout(() => setLoi(false), 14_000); return () => window.clearTimeout(h); }, [tt]);
  const thoi = () => window.clearTimeout(hen.current), mo = () => { if (daGiu.current) return; daGiu.current = true; thoi(); moBangChon(); };
  // /chat, /messages có cột trái riêng sát đáy ⇒ đứng bên phải. /feed trên máy nhỏ có nút bạn bè ở góc này ⇒ đứng trên nó.
  const cho = /^\/(chat|messages)(\/|$)/.test(duong) ? 'phai' : /^\/feed\/?$/.test(duong) ? 'cao' : undefined;
  return (
    <div className={s.goc} data-nut-mua={tt} data-cho={cho} data-tranh-mua style={{ '--nhac': nhac ? '84px' : '0px' } as React.CSSProperties}>
      <button type="button" className={s.nut} aria-pressed={tt !== 'tat'} aria-label={tt === 'nheTuDong' ? t.nhe : t[tt]} aria-describedby={id}
        onPointerDown={(e) => { daGiu.current = false; thoi(); if (e.button === 0) hen.current = window.setTimeout(mo, GIU); }} onPointerUp={thoi} onPointerLeave={thoi} onPointerCancel={thoi}
        onContextMenu={(e) => { e.preventDefault(); mo(); }} onKeyDown={(e) => { daGiu.current = false; if (e.key === 'ArrowUp') { e.preventDefault(); mo(); } }}
        onClick={() => { if (daGiu.current) { daGiu.current = false; return; } chamNutHieuUng(); }}>
        <span className={s.tron}><HinhNut loai={loai} gach={tt === 'tat'} /></span>
      </button>
      <span className={loi ? `${s.chu} ${s.hien}` : s.chu} role={loi ? 'status' : undefined}>{tt === 'nheTuDong' ? t.nhe : t[tt]}<small id={id}>{giam && tt !== 'tat' ? t.giam : t.them}</small></span>
    </div>
  );
}
