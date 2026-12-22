'use client';
/**
 * Nút tai nghe ở đầu trang học bài (22/12/2026). MỌI NGƯỜI dùng được, kể cả khách và người không vào được trang nhạc.
 * Trang nhẹ: chỉ có nút; bảng, kho và máy phát tải khi bấm lần đầu. Không bao giờ tự phát.
 *   <NutTiengNen lang="vi" className="…" />
 *   coGiong: trang có trình đọc riêng ngoài thẻ <audio> thì đưa hàm "đang đọc không" để tiếng nền tự nhỏ.
 */
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Headphones } from 'lucide-react';
import ChoTiengNen from './ChoTiengNen';

/** Chép hai câu này thay vì nạp cả bộ chữ vào trang bài học. */
const CHU = { vi: ['Tiếng nền và đồng hồ', 'đang chạy'], en: ['Sounds and timer', 'running'] } as const;
const HopTiengNen = dynamic(() => import('./HopTiengNen'), { ssr: false });

export default function NutTiengNen({ lang, className, nhan, coGiong, coIcon = 18 }: { lang: 'vi' | 'en'; className?: string; /** Hiện chữ cạnh biểu tượng. */ nhan?: boolean; coGiong?: () => boolean; coIcon?: number }) {
  const [tenNut, chuChay] = CHU[lang], nut = useRef<HTMLButtonElement>(null), [mo, setMo] = useState(false), dong = useCallback(() => setMo(false), []);
  const [song, setSong] = useState({ bat: false, dh: false });
  // App desktop không dùng layout của web ⇒ không có phần chạy toàn trang; nút tự mang theo, và rời trang thì tắt tiếng (không còn chỗ bấm tắt).
  const [tuCho, setTuCho] = useState(false);
  useEffect(() => {
    // Layout gắn phần của nó sau nút này một nhịp ⇒ đợi rồi mới kết luận là không có.
    let minh = false;
    const h = setTimeout(() => { if (!document.documentElement.dataset.kgCho) { minh = true; setTuCho(true); } }, 1000);
    return () => { clearTimeout(h); if (minh && document.documentElement.dataset.kgKho) { void import('@/lib/khongGian/kho').then((m) => m.useKhongGian.getState().tatTieng()); void import('@/lib/khongGian/nhacHoc').then((m) => m.useNhacHoc.getState().dung()); } };
  }, []);
  // Kho tải rồi (đã từng bấm) thì nó báo trạng thái qua sự kiện; nút tự nó không kéo kho vào trang.
  useEffect(() => {
    const f = (e: Event) => setSong((e as CustomEvent<{ bat: boolean; dh: boolean }>).detail);
    window.addEventListener('ct-kg:song', f);
    window.dispatchEvent(new Event('ct-kg:hoi'));
    return () => window.removeEventListener('ct-kg:song', f);
  }, []);
  // Báo cho thanh nhỏ toàn trang biết trang này đã có nút riêng.
  useEffect(() => { const d = document.documentElement; d.dataset.kgNut = String(Number(d.dataset.kgNut ?? 0) + 1); window.dispatchEvent(new Event('ct-kg:hoi')); return () => { d.dataset.kgNut = String(Math.max(0, Number(d.dataset.kgNut ?? 1) - 1)); window.dispatchEvent(new Event('ct-kg:hoi')); }; }, []);
  useEffect(() => {
    if (!coGiong || (!mo && !song.bat)) return;
    let go: (() => void) | undefined, thoi = false;
    void import('@/lib/khongGian/nhoKhiNoi').then((m) => { if (!thoi) go = m.themNguon(coGiong); });
    return () => { thoi = true; go?.(); };
  }, [coGiong, mo, song.bat]);
  const dangSong = song.bat || song.dh, ten = dangSong ? `${tenNut} (${chuChay})` : tenNut;
  return (
    <>
      <button ref={nut} type="button" className={className} aria-label={ten} title={ten} aria-expanded={mo} aria-haspopup="dialog" onClick={() => setMo((v) => !v)} style={{ position: 'relative' }}>
        <Headphones size={coIcon} aria-hidden />{nhan && <span>{tenNut}</span>}
        {dangSong && <span aria-hidden style={{ position: 'absolute', top: 4, right: 4, width: 8, height: 8, borderRadius: '50%', background: '#e08a1e' }} />}
      </button>
      {tuCho && <ChoTiengNen />}
      {mo && <HopTiengNen nut={nut.current} dong={dong} lang={lang} />}
    </>
  );
}
