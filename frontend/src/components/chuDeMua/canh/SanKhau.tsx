'use client';
/**
 * Sân khấu: tìm chỗ, đặt cảnh của mùa vào đúng một chỗ, cho cảnh biết khi nào được chạy. Cuộn thì cảnh đi cùng trang, không cần JavaScript. Khuất màn
 * hình hoặc đổi tab thì cảnh dừng. Có cảnh thì CuongMini đứng trong cảnh, nút ở góc và chỗ đứng trang chủ nhường (nutNoiStore › coCanh): mỗi trang một con.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { boCho, khiNgungCuon } from '@/components/cuongmini/giacQuan';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { khiYen } from './kich';
import { timSan, type CoCanh, type San } from './timSan';
import s from './canh.module.css';

const giong = (a: San | null, b: San | null) => a === b || (!!a && !!b && a.trong === b.trong && a.bo === b.bo && Math.abs(a.x - b.x) < 3 && Math.abs(a.y - b.y) < 2 && a.ti === b.ti && a.ao === b.ao);
export default function SanKhau({ duong, co, mini, ve }: { duong: string; /** CuongMini có mặt trong cảnh */ mini: boolean; co: readonly CoCanh[]; ve: (o: { bo: number; chay: boolean }) => ReactNode }) {
  const [san, setSan] = useState<San | null>(null), [thay, setThay] = useState(false), goc = useRef<HTMLDivElement>(null), datCoCanh = useNutNoiStore((x) => x.datCoCanh);
  useEffect(() => {
    let hen: ReturnType<typeof setTimeout>, dung = false, cho = false; const chu = {};
    // Sân chọn trong màn hình đầu của trang và ở yên đó. Đã cuộn xuống thì không tìm lại (cảnh sẽ nhảy theo), đợi người dùng về đầu trang.
    const tim = () => { if (dung || document.visibilityState === 'hidden') return; if (window.scrollY > window.innerHeight * 0.4) { cho = true; return; } cho = false; const an = [goc.current, mini ? document.querySelector<HTMLElement>('.cm-cho') : null]; /* chỗ đứng trang chủ sẽ nhường nên tính là trống */ an.forEach((e) => { if (e) e.style.display = 'none'; }); const m = timSan(co); an.forEach((e) => { if (e) e.style.display = ''; }); setSan((c) => (giong(c, m) ? c : m)); };
    const cham = (ms: number) => { clearTimeout(hen); hen = setTimeout(() => khiNgungCuon(chu, tim), ms); }; setSan(null); cham(900); const lai = [2600, 6000].map((ms) => setTimeout(() => khiNgungCuon(chu, tim), ms));
    // Trang dài ra, đổi cỡ, nội dung tải xong ⇒ đo lại; đang cuộn thì không đo
    let rong = window.innerWidth, cao = 0; const ro = new ResizeObserver(() => { const c = document.documentElement.scrollHeight; if (Math.abs(c - cao) > 2 || window.innerWidth !== rong) { cao = c; rong = window.innerWidth; cham(500); } }); ro.observe(document.body); const veDau = () => { if (cho && window.scrollY <= window.innerHeight * 0.4) cham(300); }; window.addEventListener('scrollend', veDau);
    return () => { dung = true; clearTimeout(hen); lai.forEach(clearTimeout); ro.disconnect(); boCho(chu); window.removeEventListener('scrollend', veDau); };
  }, [duong, co, mini]);
  useEffect(() => { const e = goc.current; if (!e || !san) { setThay(false); return; } let trong = false, huy = () => {}; const /* đổi chỗ CuongMini giữa lúc đang cuộn là khựng trên máy yếu ⇒ đợi trang yên hẳn */ xet = () => { huy(); huy = khiYen(() => setThay(trong && document.visibilityState !== 'hidden'), 150); }, io = new IntersectionObserver(([x]) => { trong = x.isIntersecting; xet(); }, { rootMargin: '-60px 0px 0px 0px', threshold: 0.3 }); io.observe(e); document.addEventListener('visibilitychange', xet); return () => { io.disconnect(); huy(); document.removeEventListener('visibilitychange', xet); }; }, [san]);
  useEffect(() => { datCoCanh(mini && !!san && thay); }, [mini, san, thay, datCoCanh]); useEffect(() => () => datCoCanh(false), [datCoCanh]);
  const datCoSan = useNutNoiStore((x) => x.datCoSan), co1 = mini && !!san; useEffect(() => { datCoSan(co1); return () => datCoSan(false); }, [co1, datCoSan]);
  if (!san) return null; const c = co[san.bo];
  return createPortal(
    <div ref={goc} className={san.ao ? `${s.san} ${s.coDat}` : s.san} data-canh-mua="" data-lop-mua="canh" style={{ width: c.rong, height: c.cao, transform: `translate(${Math.round(san.x)}px, ${Math.round(san.y)}px) scale(${san.ti})`, ...(san.trong ? { bottom: 0 } : { top: -c.cao }) }}>{ve({ bo: san.bo, chay: thay })}</div>, san.trong ?? document.body);
}
