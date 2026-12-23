'use client';
/** Hình pixel của trang nhạc: bìa cho bài chưa có bìa, CuongMini đeo tai nghe, đĩa than, và mấy con ngồi ở chỗ trống. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useChuDeMua } from '@/lib/chuDeMua/useChuDeMua';
import { useMusicStore } from '@/store/musicStore';
import { chonTam, oBia, type BaiCanBia } from './loaiBia';
import s from './pixel.module.css';

const CO = { mini: [64, 72], 'mini-dau': [48, 44], gau: [64, 72], meo: [96, 60], chim: [48, 48], dia: [56, 56] } as const;
export type TenCon = keyof typeof CO;

/** Một con (dải 8 khung). Cử động khi nhạc đang phát, trừ khi `yen`. */
export function Con({ ten, yen = false, className = '', style }: { ten: TenCon; yen?: boolean; className?: string; style?: CSSProperties }) {
  const phat = useMusicStore((m) => m.isPlaying), { hieuUngDong } = useChuDeMua(), [w, h] = CO[ten];
  return (
    <span className={`${s.con} ${className}`} data-chay={(phat && !yen && hieuUngDong) || undefined} style={{ width: w, height: h, ...(ten === 'meo' ? { '--nhip': '2.08s' } : {}), ...style } as CSSProperties} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- dải khung hình, phải giữ nguyên từng điểm */}
      <img src={`/nhac-pixel/${ten}.png`} alt="" width={w * 8} height={h} draggable={false} />
    </span>
  );
}

/** Bìa pixel lấp kín khung cha. `co` = cạnh khung (px); bỏ trống khi khung co giãn. */
export function BiaPixel({ bai, co }: { bai: BaiCanBia; co?: number }) {
  const [x, y] = oBia(bai);
  if (!co) return <span className={s.bia} aria-hidden="true"><span style={{ width: '100%', height: '100%', backgroundImage: 'url(/nhac-pixel/bia-88.png)', backgroundSize: '300% 900%', backgroundPosition: `${x * 50}% ${y * 12.5}%` }} /></span>;
  const { tam, hien } = chonTam(co);
  return (
    <span className={s.bia} aria-hidden="true">
      <span style={{ width: hien, height: hien, backgroundImage: tam === 44 ? 'image-set(url(/nhac-pixel/bia-44.png) 1x, url(/nhac-pixel/bia-88.png) 2x)' : `url(/nhac-pixel/bia-${tam}.png)`, backgroundSize: `${hien * 3}px ${hien * 9}px`, backgroundPosition: `${-x * hien}px ${-y * hien}px` }} />
    </span>
  );
}

const THU_TU = ['mini', 'meo', 'gau'] as const;
/**
 * Sân nhỏ ở góc phải dưới của khối cha (cha phải `position: relative`). Đo chỗ trống thật rồi mới đặt: con nào chạm vào chữ hay nút thì
 * không hiện, nên không bao giờ đẩy hoặc che nội dung. Tắt chung với hiệu ứng mùa (Cài đặt → Giao diện → Hiệu ứng động).
 */
export function SanPixel() {
  const ref = useRef<HTMLSpanElement>(null), [so, setSo] = useState(0), { hieuUngDong } = useChuDeMua(), phat = useMusicStore((m) => m.isPlaying);
  const [san, setSan] = useState(false); useEffect(() => setSan(true), []);
  const bat = san && hieuUngDong;
  useLayoutEffect(() => {
    const cha = ref.current?.parentElement; if (!cha || !bat) return;
    const do_ = () => {
      const k = cha.getBoundingClientRect(), vat: DOMRect[] = []; const di = document.createTreeWalker(cha, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (ref.current?.contains(n) || !n.textContent?.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      while (di.nextNode()) { const nut = di.currentNode.parentElement?.closest('button, a'); if (nut) vat.push(nut.getBoundingClientRect()); else { const r = document.createRange(); r.selectNodeContents(di.currentNode); vat.push(r.getBoundingClientRect()); } }
      let phai = k.right, n = 0; for (const t of THU_TU) { const [w, h] = CO[t], trai = phai - w, tren = k.bottom - h; if (trai < k.left || h > k.height + 14 || vat.some((v) => v.right > trai - 10 && v.left < phai + 4 && v.bottom > tren - 2 && v.top < k.bottom)) break; n++; phai = trai - 10; } setSo(n);
    };
    do_(); const o = new ResizeObserver(do_); o.observe(cha); void document.fonts?.ready.then(do_); return () => o.disconnect();
  }, [bat]);
  return (
    <span ref={ref} className={s.san} aria-hidden="true">
      {bat && THU_TU.slice(0, so).reverse().map((t) => <Con key={t} ten={t} />)}
      {/* eslint-disable-next-line @next/next/no-img-element -- nốt nhạc pixel */}
      {bat && so > 0 && phat && [0, 1].map((i) => <img key={i} src="/nhac-pixel/not.png" alt="" className={s.not} style={{ right: i ? 58 : -2, bottom: 54, animationDelay: `${i * 1.3}s` }} />)}
    </span>
  );
}
