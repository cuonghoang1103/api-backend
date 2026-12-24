'use client';
/**
 * CuongMini diễn trên web. Đưa tên động tác vào, nó diễn; đổi tên giữa chừng thì nối liền. Vòng lặp chỉ chạy khi còn gì đang động: diễn xong, ra khỏi màn, tab ẩn hay trang
 * đang cuộn là DỪNG HẲN. Lúc nghỉ chỉ thức dậy để chớp mắt, thở một nhịp rồi dừng tiếp. Người bật giảm chuyển động thấy dáng tĩnh.
 */
import { memo, useEffect, useRef } from 'react';
import '../cuongMiniRobot.css';
import { dangCuon } from '../giacQuan';
import { layGiam, ngheGiam, toiVach } from '../kichBan';
import { HinhDien, nhepMieng } from './hinhDien';
import type { DongTac } from './kieu';
import { layDongTac, type TenDongTac } from './kho';
import { DANG_NGHI, NguoiDien, dangTinh, doiXa, nhamLai, type DongTacSo } from './mayDien';

export interface DienVienProps {
  /** bỏ trống = đứng nghỉ */ dongTac?: TenDongTac | null; /** đổi số này để diễn lại cùng một động tác */ lan?: number; size?: number;
  /** độ lớn tiếng nói lúc này, 0..1: miệng và màn hình ngực đi theo. Chỉ hỏi khi động tác có `nhep` hoặc ngực hiện sóng */ tieng?: () => number;
  xong?: () => void; title?: string; className?: string;
}
export const DienVien = memo(function DienVien({ dongTac = null, lan = 0, size = 160, tieng, xong, title, className = '' }: DienVienProps) {
  const goc = useRef<HTMLSpanElement>(null); const may = useRef<{ dien: (d: DongTacSo | null) => void } | null>(null); const tiengRef = useRef(tieng); tiengRef.current = tieng; const xongRef = useRef(xong); xongRef.current = xong;
  useEffect(() => {
    const noi = goc.current; if (!noi) return undefined; const hinh = new HinhDien(noi, size); const nguoi = new NguoiDien(); let raf = 0; let hen = 0; let henNghi = 0; let thay = true; let gio = 0; let truoc = 0; let chop = -9; let daXong = true; const nho = size < 100; let cu: Float64Array | null = null; 
    /* Nhịp vẽ đi theo tốc độ, nhìn trước một chút: sắp đi nhanh thì vẽ đủ hình (cỡ nhỏ 22, cỡ lớn 60 hình một giây); đi chậm thì mỗi hai nhịp vẽ một hình; giữ dáng thì ngủ tới lúc sắp động. */
    const px = 168 / size; const B = nho ? 0.045 : 1 / 60; const CHAM = (nho ? 2 : 1.7) * px; const YEN = 0.25 * px;
    const nhip = (): number => { if (gio - chop < 0.3 || gio - nguoi.tu < 0.1) return 1; const d = nguoi.dt?.goc ?? null; const t = gio - nguoi.tu; const am = d?.nhep ? 1 : 0; const phu = (k: number) => hinh.phu(d, t + k * B, am); if (!phu(0) || !phu(2)) return 1; const v = nguoi.tinh(gio); if (doiXa(nguoi.tinh(gio + B), v) > CHAM / 2 || doiXa(nguoi.tinh(gio + 2 * B), v) > CHAM) return 1; const K = nho ? 4 : 8; for (let k = 2; k <= K; k += 2) if (phu(k) < 2 || doiXa(nguoi.tinh(gio + k * B), v) > YEN) return 2; return K; };
    const ve = (ep = true) => { const v = nguoi.tinh(gio); const d = nguoi.dt?.goc ?? null; const t = gio - nguoi.tu; const am = d?.nhep || d?.nguc?.some((x) => x[1] === 'song') ? Math.max(0, Math.min(1, tiengRef.current?.() ?? 0)) : 0; if (d?.nhep) nhepMieng(v, am); const c = gio - chop; if (c >= 0 && c < 0.28) nhamLai(v, c < 0.08 ? c / 0.08 : c < 0.11 ? 1 : 1 - (c - 0.11) / 0.17); if (!ep && cu && hinh.phu(d, t, am) === 2 && doiXa(v, cu) < YEN) return; cu = v; hinh.ve(v, d, t, am); };
    const dung = () => { cancelAnimationFrame(raf); window.clearTimeout(hen); raf = 0; hen = 0; };
    const lap = () => { raf = 0; hen = 0; if (layGiam()) { tinh(nguoi.dt); return; } const nay = performance.now(); if (dangCuon()) { truoc = nay; hen = window.setTimeout(lap, 90); return; } gio += Math.min(0.25, (nay - truoc) / 1000); truoc = nay; if (nguoi.conDien(gio) || gio - chop < 0.3) { ve(false); tiep(nhip()); return; } ve(); if (!daXong) { daXong = true; xongRef.current?.(); } nghi(); };
    /* Cỡ nhỏ ở góc trang: 22 hình một giây theo vạch chung là đủ và nhẹ. Cỡ lớn chạy theo nhịp màn hình. */
    const tiep = (k = 1) => { if (nho) hen = window.setTimeout(lap, toiVach(12 + 45 * (k - 1))); else hen = window.setTimeout(() => { hen = 0; raf = requestAnimationFrame(lap); }, 11 + 16.7 * (k - 1)); /* màn 120 Hz: bỏ một nhịp, 60 hình một giây là đủ mượt */ }; const chay = () => { if (raf || hen || !thay || document.hidden) return; truoc = performance.now(); tiep(); };
    const nghi = () => { window.clearTimeout(henNghi); if (layGiam() || (nguoi.dt && nguoi.dt.goc.ket === 'giu')) return; henNghi = window.setTimeout(() => { if (!thay || document.hidden || dangCuon()) { nghi(); return; } if (Math.random() < 0.3) void layDongTac('tho').then((d) => { nguoi.dien(d, gio); chay(); }); else { chop = gio; chay(); } }, 2200 + Math.random() * 3200); };
    /* Giảm chuyển động: dừng mọi thứ đang chạy, đổi thẳng sang dáng tĩnh. */
    const tinh = (d: DongTacSo | null) => { dung(); window.clearTimeout(henNghi); hinh.ve(d ? dangTinh(d.goc) : Float64Array.from(DANG_NGHI), d?.goc ?? null, d ? d.goc.dai * 0.5 : 9); };
    may.current = { dien: (d) => { if (layGiam()) { nguoi.dien(d, gio); tinh(d); xongRef.current?.(); return; } window.clearTimeout(henNghi); daXong = !d; nguoi.dien(d, gio); chay(); } };
    ve(); nghi(); const giam = ngheGiam(() => { if (layGiam()) tinh(nguoi.dt); }); const io = new IntersectionObserver(([e]) => { thay = e.isIntersecting; if (thay) chay(); else dung(); }); io.observe(noi); const an = () => { if (document.hidden) dung(); else chay(); }; document.addEventListener('visibilitychange', an);
    return () => { giam(); dung(); window.clearTimeout(henNghi); io.disconnect(); document.removeEventListener('visibilitychange', an); hinh.go(); may.current = null; };
  }, [size]);
  useEffect(() => { let con = true; if (!dongTac) { may.current?.dien(null); return undefined; } void layDongTac(dongTac).then((d) => { if (con) may.current?.dien(d); }); return () => { con = false; }; }, [dongTac, lan, size]);
  return <span ref={goc} className={`cmr ${className}`} style={{ width: size, height: Math.round(size * 0.98) }} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} />;
});
