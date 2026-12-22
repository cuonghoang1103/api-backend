'use client';
/** Hộp nổi "Tiếng nền và đồng hồ" cho mục học bài. Máy tính: thả dưới nút. Điện thoại: kéo lên từ đáy. */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useMusicAccess } from '@/hooks/useMusicAccess';
import { chuKhongGian } from '@/lib/khongGian/chu';
import { useNapKhongGian } from '@/lib/khongGian/useNap';
import BangTiengNen from './BangTiengNen';
import DongHoNho from './DongHoNho';
import NhacHocBai from './NhacHocBai';
import s from './tiengNen.module.css';

export default function HopTiengNen({ nut, dong, lang, len = false }: { nut: HTMLElement | null; dong: () => void; lang: 'vi' | 'en'; len?: boolean }) {
  const t = chuKhongGian(lang), hop = useRef<HTMLDivElement>(null), { hasAccess } = useMusicAccess();
  const [vt, setVt] = useState<React.CSSProperties>({});
  useNapKhongGian();
  useEffect(() => {
    const dat = () => {
      const r = nut?.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
      if (!r || W <= 640) { setVt({}); return; }
      const trai = Math.max(12, Math.min(W - 392, len ? r.left : r.right - 380));
      setVt(len ? { left: trai, bottom: H - r.top + 8, maxHeight: Math.max(240, r.top - 20) } : { left: trai, top: r.bottom + 8, maxHeight: Math.max(240, H - r.bottom - 20) });
    };
    dat();
    hop.current?.focus();
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); dong(); nut?.focus(); } };
    const ngoai = (e: PointerEvent) => { const x = e.target as Node; if (!hop.current?.contains(x) && !nut?.contains(x)) dong(); };
    window.addEventListener('resize', dat); document.addEventListener('keydown', phim, true); document.addEventListener('pointerdown', ngoai);
    return () => { window.removeEventListener('resize', dat); document.removeEventListener('keydown', phim, true); document.removeEventListener('pointerdown', ngoai); };
  }, [nut, dong, len]);
  return createPortal(
    <div ref={hop} className={s.hop} style={vt} role="dialog" aria-label={t.nutHoc} tabIndex={-1}>
      <header><h2>{t.nutHoc}</h2><button type="button" className={s.tron} aria-label={t.dong} onClick={() => { dong(); nut?.focus(); }}><X size={20} aria-hidden /></button></header>
      <DongHoNho lang={lang} />
      <NhacHocBai lang={lang} />
      <BangTiengNen lang={lang} />
      {hasAccess && <Link className={s.mo} href="/music/khong-gian">{t.moKhongGian}</Link>}
    </div>, document.body);
}
