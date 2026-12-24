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
import type { The } from '../dang';
import type { DongTac, NetMat } from './kieu';
import { miengLuc, type KhoTieng, type MotTieng } from './tieng';
import { layDongTac, layNet, layTieng, type TenDongTac, type TenNet } from './kho';
import { DANG_NGHI, NguoiDien, chuanBi, SO, dangTinh, gioLap, vatDi, doiXa, nhamLai, type DongTacSo } from './mayDien';

export interface PhuKien { dau: string; co: string; phu: string; cam: { neo: 'giua' | 'P'; html: string } | null }
const NS = 'http://www.w3.org/2000/svg';
/** Đặt đồ mùa vào đúng chỗ trong cây hình: mũ theo đầu, khăn theo thân, chăn giữa thân và đầu, đồ cầm theo tay. */
function mang(hinh: HinhDien, p: PhuKien | null): void {
  const s = hinh.svg; s.querySelectorAll('[data-phu-kien]').forEach((e) => e.remove()); const g = (html: string) => { const e = document.createElementNS(NS, 'g'); e.setAttribute('data-phu-kien', ''); e.innerHTML = html; return e; }; const o = (k: string) => s.querySelector(`[data-o="${k}"]`);
  if (p) { if (p.dau) o('do')?.prepend(g(p.dau)); if (p.co) o('nguc')?.parentElement?.append(g(p.co)); if (p.phu) o('dau')?.parentElement?.before(g(p.phu)); if (p.cam?.neo === 'P') o('hP')?.prepend(g(p.cam.html)); /* bàn tay vẽ sau nên nắm đè lên cán */ else if (p.cam) o('giua')?.append(g(p.cam.html)); }
  /* cây vừa đổi: báo cho nền canvas đọc lại (hinhDien.ts chưa có cửa riêng cho việc này) */ const nen = (hinh as unknown as { nen: { docMau(): void; doiCay(): void } | null }).nen; nen?.docMau(); nen?.doiCay();
}
export interface DienVienProps {
  /** bỏ trống = đứng nghỉ */ dongTac?: TenDongTac | null; /** đổi số này để diễn lại cùng một động tác */ lan?: number; size?: number;
  /** biểu cảm đè lên động tác: vừa đi vừa vui, vừa đọc vừa tò mò */ net?: TenNet | null;
  /** độ lớn tiếng nói lúc này, 0..1: miệng và màn hình ngực đi theo. Chỉ hỏi khi động tác có `nhep` hoặc ngực hiện sóng */ tieng?: () => number;
  /** nằm trong một khung .cmr có sẵn: không tự làm khung */ trong?: boolean; /** dáng đứng nghỉ khác mặc định (tay đang cầm đồ của mùa) */ the?: Partial<The>; /** đồ đội, quàng, cầm theo mùa: mã SVG dựng sẵn */ phuKien?: PhuKien | null; /** có tự chớp mắt, thở lúc nghỉ không */ chop?: boolean;
  /** đã vẽ xong khung đầu */ veXong?: () => void; /** nhận hàm liếc mắt: lệch ngang, lệch dọc, nghiêng đầu (đơn vị hình, độ) */ nhinRef?: React.MutableRefObject<((x: number, y: number, nghieng?: number) => void) | null>;
  /** cho phép kêu tiếng cảm thán. Mặc định tắt: đi, đọc sách lúc rảnh thì im; nơi gọi bật khi người dùng vừa bấm hoặc có mốc thật, và cài đặt chung đang mở tiếng */ coTieng?: boolean;
  /** phát tệp `ten`-`cach`.mp3 sau `tre` giây; trả hàm để ngắt */ onTieng?: (ten: string, cach: number, tre: number) => void | (() => void);
  /** tiếng do máy phát chung của web lo: `onTieng` chỉ báo tới lúc nên kêu, còn miệng nhép theo tiếng thật được đưa vào `miengRef` */ miengRef?: React.MutableRefObject<((m: MotTieng, tre: number) => void) | null>;
  xong?: () => void; title?: string; className?: string;
}
export const DienVien = memo(function DienVien({ dongTac = null, net = null, lan = 0, size = 160, tieng, coTieng = false, onTieng, xong, trong = false, the, phuKien = null, chop: tuChop = true, veXong, nhinRef, miengRef, title, className = '' }: DienVienProps) {
  const goc = useRef<HTMLSpanElement>(null); const may = useRef<{ dien: (d: DongTacSo | null) => void; net: (n: NetMat | null) => void; the: (t: Partial<The> | undefined) => void; mang: (p: PhuKien | null) => void } | null>(null); const chopRef = useRef(tuChop); chopRef.current = tuChop; const veXongRef = useRef(veXong); veXongRef.current = veXong; const dau = useRef({ the, phuKien }); dau.current = { the, phuKien }; const tiengRef = useRef(tieng); tiengRef.current = tieng; const xongRef = useRef(xong); xongRef.current = xong; const keu = useRef({ coTieng, onTieng }); keu.current = { coTieng, onTieng };
  useEffect(() => {
    const noi = goc.current; if (!noi) return undefined; const hinh = new HinhDien(noi, size); const nguoi = new NguoiDien(); let raf = 0; let hen = 0; let henNghi = 0; let thay = true; let gio = 0; let truoc = 0; let chop = -9; let chopToi = 2; let daXong = true; const nho = size < 100; let cu: Float64Array | null = null; 
    /* Nhịp vẽ đi theo tốc độ, nhìn trước một chút: sắp đi nhanh thì vẽ đủ hình (cỡ nhỏ 15, cú bật thật nhanh thì 22; cỡ lớn 60 hình một giây); đi chậm thì mỗi hai nhịp vẽ một hình; giữ dáng thì ngủ tới lúc sắp động. */
    const px = 168 / size; const B = nho ? 0.045 : 1 / 60; const CHAM = (nho ? 3 : 4.6) * px; const VOT = 4.5 * px; const YEN = 0.25 * px;
    /* Cỡ lớn: đồ đang vào, ra, hạt bay, chữ đang gõ, hoặc đồ dời nhanh thì mới cần đủ 60 hình; đồ chỉ nghiêng nhẹ, nhún nhẹ thì 30 hình là mắt không phân biệt được. */
    const phuNhanh = (d: DongTac | null, t: number): boolean => { if (!d) return false; const tl = gioLap(d, t); for (const h of d.hat ?? []) if (h.ten !== 'hoi' && h.ten !== 'bong' && h.ten !== 'zz' && tl >= h.t && tl < h.t + 0.12 + (h.dai ?? 0.9)) return true; for (const v of d.vat ?? []) { if ((t >= v.vao && t < v.vao + 0.36) || (v.ra !== undefined && t >= v.ra && t < v.ra + 0.3)) return true; if (v.di && (v.ra === undefined || t < v.ra) && t >= v.vao) { const a = vatDi(v.di, tl); const b = vatDi(v.di, tl + B); /* góc nghiêng đổi ra đơn vị hình ở mép đồ, cách tâm chừng 20 */ if (Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]) * 0.35, Math.abs(b[3] - a[3]) * 20) > CHAM / 2) return true; } } return false; };
    const nhip = (): number => {
      const d = nguoi.dt?.goc ?? null; const t = gio - nguoi.tu; const vua = nho ? 1.5 : 1; const thua = d?.thua || (nho && d?.nhip) ? 2 : vua; if (dangT || (hangT.length && hangT[0][0] - gio < 0.4) || (nho && gio - chop < 0.3)) return vua; if (t < 0.1) return 1; if (gio - chop < 0.3 && !(!nho && phuNhanh(d, t))) return Math.max(vua, 2);
      const am = d?.nhep ? 1 : 0; const phu = (k: number) => hinh.phu(d, t + k * B, am); if (!phu(0) || !phu(2)) { if (nho || phuNhanh(d, t) || phuNhanh(d, t + 2 * B)) return thua; } const v = nguoi.tinh(gio); const xa1 = doiXa(nguoi.tinh(gio + B), v); if (xa1 > CHAM / 2 || doiXa(nguoi.tinh(gio + 2 * B), v) > CHAM) return nho && xa1 > VOT && !d?.toc /* đi, chạy lặp đều: 15 hình một giây là đủ mượt ở cỡ góc, không cần nhịp 22 của cú bật */ ? 1 : thua;
      const K = nho ? 4 : 8; for (let k = 2; k <= K; k += 2) if (phu(k) < 2 || doiXa(nguoi.tinh(gio + k * B), v) > YEN) return 2; return K;
    };
    /* Tiếng: hẹn trước chừng 0,25 giây để loa phát đúng lúc miệng mở; đang kêu thì vẽ đủ hình. */
    let khoT: KhoTieng | null = null; let hangT: Array<[number, string]> = []; let dangT: { m: MotTieng; tu: number; ngat: void | (() => void) } | null = null; const cachCu: Record<string, number> = {};
    const imT = () => { hangT = []; if (miengRef) return; /* tiếng của máy phát chung thì cứ nhép cho hết */ if (dangT && typeof dangT.ngat === 'function') dangT.ngat(); dangT = null; };
    const henT = (ds: ReadonlyArray<readonly [number, string]>, tu: number) => { if (!keu.current.coTieng || !ds.length || layGiam()) return; /* máy phát chung tự có tiếng của nó: khỏi tải bảng đo */ if (miengRef) { hangT = ds.map(([t, k]) => [tu + t, k]); return; } const lay = () => { hangT = ds.map(([t, k]) => [tu + t, k]); }; if (khoT) lay(); else void layTieng().then((k) => { khoT = k; lay(); chay(); }); };
    const xetT = () => { while (hangT.length && hangT[0][0] - gio < 0.25) { const [luc, ten] = hangT.shift()!; const ds = khoT?.[ten]; if ((!ds && !miengRef) || !keu.current.coTieng || luc < gio - 0.3) continue; if (miengRef) { keu.current.onTieng?.(ten, 0, Math.max(0, luc - gio)); continue; } if (!ds) continue; const c = ((cachCu[ten] ?? Math.floor(Math.random() * ds.length)) + 1) % ds.length; cachCu[ten] = c; const m = ds[c]; const tre = Math.max(0, luc - m.dau - gio); if (dangT && typeof dangT.ngat === 'function') dangT.ngat(); dangT = { m, tu: gio + tre, ngat: keu.current.onTieng?.(ten, c + 1, tre) }; } if (dangT && gio - dangT.tu > dangT.m.dai) dangT = null; };
    /* Dáng nghỉ của mùa (tay cầm đèn, cầm cờ…): một động tác một mốc. */
    let theNay: DongTacSo | null = null; const dungThe = (t: Partial<The> | undefined) => { theNay = t && Object.keys(t).length ? chuanBi({ ten: 'camDo', phien: 1, moTa: '', dai: 0.6, moc: [{ t: 0, dai: 0.4, den: t as never }], ket: 'giu', tinh: t as never }) : null; }; dungThe(dau.current.the);
    /* Mắt nhìn theo chuột, liếc: đích đổi thì trôi tới trong chừng 0,25 giây. */
    const nhinDich = [0, 0, 0]; const nhin = [0, 0, 0]; const dangNhin = () => nhin.some((x, i) => Math.abs(x - nhinDich[i]) > 0.06); const troi = (dt: number) => { const k = 1 - Math.exp(-dt * 13); for (let i = 0; i < 3; i += 1) nhin[i] += (nhinDich[i] - nhin[i]) * k; };
    const mieng11 = new Float64Array(11); const o11 = SO.mi0;
    const ve = (ep = true) => { const v = nguoi.tinh(gio); v[SO.lx] += nhin[0]; v[SO.ly] += nhin[1]; v[SO.hr] += nhin[2]; const d = nguoi.dt?.goc ?? null; const t = gio - nguoi.tu; const am = d?.nhep || d?.nguc?.some((x) => x[1] === 'song') ? Math.max(0, Math.min(1, tiengRef.current?.() ?? (d.nhip ? 0.3 + 0.6 * Math.exp(-5 * ((t - (d.lap?.[0] ?? 0) + 9 * d.nhip) % d.nhip)) : 0))) : 0; if (d?.nhep) nhepMieng(v, am); xetT(); if (dangT) { const q = miengLuc(dangT.m, gio - dangT.tu); if (q.vao > 0) { for (let i = 0; i < 11; i += 1) mieng11[i] = v[o11 + i]; nhepMieng(v, q.mo, q.tron, q.be); for (let i = 0; i < 11; i += 1) v[o11 + i] = mieng11[i] + (v[o11 + i] - mieng11[i]) * q.vao; } } const c = gio - chop; if (c >= 0 && c < 0.28) nhamLai(v, c < 0.08 ? c / 0.08 : c < 0.11 ? 1 : 1 - (c - 0.11) / 0.17); if (!ep && cu && hinh.phu(d, t, am) === 2 && doiXa(v, cu) < YEN) return; cu = v; hinh.ve(v, d, t, am, nguoi.tenNguc); };
    const dung = () => { cancelAnimationFrame(raf); window.clearTimeout(hen); raf = 0; hen = 0; };
    const lap = () => { raf = 0; hen = 0; if (layGiam()) { tinh(nguoi.dt); return; } const nay = performance.now(); if (dangCuon()) { truoc = nay; hen = window.setTimeout(lap, 90); return; } const dt = Math.min(0.25, (nay - truoc) / 1000); gio += dt; truoc = nay; if (dangNhin()) troi(dt); const g = nguoi.dt?.goc; if (chopRef.current && g?.lap && !g.chop && gio > chopToi) { chop = gio; chopToi = gio + 2.4 + Math.random() * 3; } if (nguoi.conDien(gio) || gio - chop < 0.3 || dangT || hangT.length || dangNhin()) { ve(false); tiep(nhip()); return; } ve(); if (!daXong) { daXong = true; xongRef.current?.(); } nghi(); };
    /* Cỡ nhỏ ở góc trang: 22 hình một giây theo vạch chung là đủ và nhẹ. Cỡ lớn chạy theo nhịp màn hình. */
    const tiep = (k = 1) => { if (nho) hen = window.setTimeout(lap, k === 1.5 ? toiVach(12, 67) : toiVach(12 + 45 * (k - 1))); else hen = window.setTimeout(() => { hen = 0; raf = requestAnimationFrame(lap); }, 13 + 16.7 * (k - 1)); /* màn 120 Hz: bỏ một nhịp, 60 hình một giây là đủ mượt */ }; const chay = () => { if (raf || hen || !thay || document.hidden) return; truoc = performance.now(); tiep(); };
    const nghi = () => { window.clearTimeout(henNghi); const cam = nguoi.dt !== null && nguoi.dt === theNay; if (!chopRef.current || layGiam() || (nguoi.dt && nguoi.dt.goc.ket === 'giu' && !cam)) return; henNghi = window.setTimeout(() => { if (!thay || document.hidden || dangCuon()) { nghi(); return; } if (!cam && Math.random() < 0.3) void layDongTac('tho').then((d) => { nguoi.dien(d, gio); chay(); }); else { chop = gio; chay(); } }, 2200 + Math.random() * 3200); };
    /* Giảm chuyển động: dừng mọi thứ đang chạy, đổi thẳng sang dáng tĩnh. */
    const tinh = (d: DongTacSo | null) => { dung(); window.clearTimeout(henNghi); hinh.ve(nguoi.netTinh(d ? dangTinh(d.goc) : Float64Array.from(DANG_NGHI)), d?.goc ?? null, d ? d.goc.dai * 0.5 : 9, 0, nguoi.tenNguc); };
    /* Đang ngủ giữ dáng mà có lệnh mới: chốt giờ tới lúc này rồi dậy ngay, không thì động tác mới mất mấy phần mười giây đầu. */
    const day = () => { if (raf || hen) { const nay = performance.now(); gio += Math.min(0.25, (nay - truoc) / 1000); dung(); truoc = nay; } };
    const doiThe = (t: Partial<The> | undefined) => { const dangNghi = !nguoi.dt || nguoi.dt === theNay; dungThe(t); if (dangNghi) may.current?.dien(null); };
    may.current = { the: doiThe, mang: (p) => { mang(hinh, p); if (layGiam()) tinh(nguoi.dt); else ve(); }, dien: (d0) => { const d = d0 ?? theNay; day(); if (layGiam()) { nguoi.dien(d, gio); tinh(d); xongRef.current?.(); return; } window.clearTimeout(henNghi); daXong = !d0; imT(); nguoi.dien(d, gio); henT(d?.goc.tieng ?? [], gio); chay(); }, net: (n) => { day(); nguoi.net(n, gio); if (n?.tieng && !dangT) henT([[0.24, n.tieng]], gio); if (layGiam()) tinh(nguoi.dt); else chay(); } };
    if (dau.current.phuKien) mang(hinh, dau.current.phuKien); if (theNay) nguoi.dien(theNay, -9); if (nhinRef) nhinRef.current = (x, y, ng = 0) => { if (layGiam()) return; nhinDich[0] = x; nhinDich[1] = y; nhinDich[2] = ng; if (dangNhin()) chay(); };
    if (miengRef) miengRef.current = (m, tre) => { if (layGiam()) return; day(); dangT = { m, tu: gio + tre, ngat: undefined }; chay(); };
    if (layGiam()) tinh(nguoi.dt); else ve(); veXongRef.current?.(); nghi(); const giam = ngheGiam(() => { if (layGiam()) tinh(nguoi.dt); }); const io = new IntersectionObserver(([e]) => { thay = e.isIntersecting; if (thay) chay(); else dung(); }); io.observe(noi); const an = () => { if (document.hidden) dung(); else chay(); }; document.addEventListener('visibilitychange', an);
    return () => { giam(); dung(); imT(); window.clearTimeout(henNghi); io.disconnect(); document.removeEventListener('visibilitychange', an); hinh.go(); may.current = null; if (nhinRef) nhinRef.current = null; if (miengRef) miengRef.current = null; };
  }, [size, nhinRef, miengRef]);
  const lanDau = useRef(true); useEffect(() => { if (lanDau.current) return; may.current?.the(the); }, [the]); useEffect(() => { if (lanDau.current) { lanDau.current = false; return; } may.current?.mang(phuKien); }, [phuKien]);
  useEffect(() => { let con = true; if (!dongTac) { may.current?.dien(null); return undefined; } void layDongTac(dongTac).then((d) => { if (con) may.current?.dien(d); }); return () => { con = false; }; }, [dongTac, lan, size]);
  useEffect(() => { let con = true; if (!net) { may.current?.net(null); return undefined; } void layNet(net).then((n) => { if (con) may.current?.net(n); }); return () => { con = false; }; }, [net, size]);
  return <span ref={goc} className={trong ? className : `cmr ${className}`} style={trong ? { position: 'absolute', inset: 0 } : { width: size, height: Math.round(size * 0.98) }} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} />;
});
