'use client';

/**
 * Nhịp sống của CuongMini: chớp mắt, việc nhỏ lúc rảnh, nhìn theo chuột, bị chọc thì nhột.
 * Cả trang chỉ có MỘT con diễn cùng lúc, MỘT trình nghe chuột, MỘT IntersectionObserver. Khuất màn hình hoặc đổi tab thì không hẹn giờ nào chạy.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { MAN_YEN, khopTienTo } from '../../lib/chuDeMua/logic';
import { dangCuon, dungRobot, khiNgungCuon, laKhuya, themRobot, useGiacQuan } from './giacQuan';
import { doMay, docMuc, ngheMuc } from './mucMay';
import { KICH_BAN, daiKichBan, type ViecRobot } from './dang';
import type { TenDongTac } from './dien/kho';
import { layMucVui } from './gan/mucVui';
import { imLang } from './gan/tinhHuong';
import { dangXem } from './loiNhan/timCho';
import { chonTro, coTiengRanh, nghiTro, NHO_TRO, phanUngBam, type TroRanh } from './ranh';
import { TIENG_KHI_CHOC } from './tieng/boTieng';
import { ganTiengRobot, keuRieng, keuTieng } from './tieng/cauTieng';

/** Mỗi việc dài bằng đúng kịch bản của nó. */
let DAI = Object.fromEntries(Object.entries(KICH_BAN).map(([k, ds]) => [k, daiKichBan(ds)])) as Record<ViecRobot, number>;
/** Máy diễn mới có độ dài khác cho vài việc (gan/anhXa.ts › DAI_MOI). Việc không nhắc tới giữ như cũ. */
export const datDaiViec = (moi: Partial<Record<ViecRobot, number>>): void => { DAI = { ...DAI, ...moi }; };
/** Trò chỉ máy diễn mới có, dài bao lâu (gan/anhXa.ts › DAI_TRO). Rỗng = máy mới chưa sẵn, chỉ chọn trong những việc bản cũ biết. */
let DAI_TRO: Partial<Record<TenDongTac, number>> | null = null;
export const datDaiTro = (x: Partial<Record<TenDongTac, number>>): void => { DAI_TRO = x; };
/** Đang bôi chữ để đọc hay chép: đừng nhúc nhích bên cạnh. */
const dangBoi = () => { const c = window.getSelection?.(); return !!c && !c.isCollapsed; };
/** Trang học, phòng thi, trình đọc sách. */
export const trangEm = (duong: string) => duong.startsWith('/exam') || khopTienTo(duong, MAN_YEN);

/** Trò diễn bằng cảnh riêng trên nút trợ lý (chuDeMua/v2/TroTrenNut): nạp muộn, có thì xen vào lịch chung nên không bao giờ hai trò cùng lúc. */
export interface TroNgoai { ds: readonly string[]; /** bắt đầu diễn, trả về độ dài (ms) */ choi: (t: string) => number; thoi: () => void }
let troNgoai: TroNgoai | null = null; let luot = 0;
/** Xen kẽ: một trò có cảnh, một việc nhỏ; các trò có cảnh đi lần lượt để trong một phút đầu ai cũng thấy đủ loại. */
export const troKeTiep = (lan: number, ds: readonly string[]): string | null => (ds.length && lan % 2 === 0 ? ds[(lan / 2) % ds.length] : null);
export const datTroNgoai = (x: TroNgoai | null) => { troNgoai = x; };
/** Mắt lệch theo con trỏ, phần trăm bề ngang của robot. Xa quá 520px thì nhìn thẳng. */
export function huongNhin(dx: number, dy: number): [number, number] {
  const d = Math.hypot(dx, dy); if (d < 1 || d > 520) return [0, 0]; const k = Math.min(1, d / 90);
  return [Math.round((dx / d) * 3 * k * 4) / 4, Math.round((dy / d) * 2.1 * k * 4) / 4];
}

const giam = () => typeof window === 'undefined' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let dangDien: object | null = null; let lucKeu = Date.now() - 75_000; /* mở trang chừng một phút mới cất lời lần đầu */
/** Lúc rảnh thỉnh thoảng cất tiếng: phần lớn là cười, hỏi, ngân nga; luật im chung vẫn xét. */
const RANH_KEU = ['cuoiTit', 'hoi', 'chao', 'tuHao'] as const; const keuRanh = () => keuRieng(RANH_KEU[Math.floor(Math.random() * RANH_KEU.length)], 'ranh');
/** Mượn sân khấu cho một cảnh ngoài lịch (khách ghé chơi): chỉ được khi không ai đang diễn và trang không cuộn. Diễn xong phải trả. */
export function muonSan(chu: object): boolean { if (dangDien || dangCuon()) return false; dangDien = chu; return true; }
export function traSan(chu: object): void { if (dangDien === chu) dangDien = null; }
const thay = new WeakMap<Element, (co: boolean) => void>(); let io: IntersectionObserver | null = null;
/** Con nào không có mắt là phần tử DOM (vẽ trên canvas) thì tự nhận hướng nhìn ở đây. */
const nhanNhin = new WeakMap<Element, (x: number, y: number) => void>(); export const datNhanNhin = (el: Element, f: ((x: number, y: number) => void) | null): void => { if (f) nhanNhin.set(el, f); else nhanNhin.delete(el); };
const mat = new Set<HTMLElement>(); let raf = 0; let cx = 0; let cy = 0;
const capNhat = () => {
  raf = 0;
  for (const el of mat) {
    const n = el.querySelector<SVGElement>('[data-nhin]'); const f = nhanNhin.get(el); if (!n && !f) continue; const b = el.getBoundingClientRect();
    const dx = cx - (b.left + b.width / 2); const dy = cy - (b.top + b.height * 0.46); if (Math.hypot(dx, dy) < 150) dungRobot(); const [x, y] = huongNhin(dx, dy); if (f) f(x * 1.7, y * 1.7); if (!n) continue; const t = giam() ? '' : `translate(${x * 1.7} ${y * 1.7})`; if (n.getAttribute('transform') !== t) n.setAttribute('transform', t);
  }
};
const chuot = (e: PointerEvent) => { if (e.pointerType === 'touch') return; cx = e.clientX; cy = e.clientY; if (!raf) raf = requestAnimationFrame(capNhat); };
function theoMat(el: HTMLElement): () => void {
  if (!mat.size) window.addEventListener('pointermove', chuot, { passive: true }); mat.add(el);
  return () => { mat.delete(el); if (!mat.size) { window.removeEventListener('pointermove', chuot); if (raf) { cancelAnimationFrame(raf); raf = 0; } } };
}

/** Mắt lúc đứng yên không nhìn chằm chằm: phần lớn là chớp, thỉnh thoảng liếc chỗ khác hoặc nhắm mắt thở một hơi. */
export type Liec = 'trai' | 'phai' | 'xuong' | 'tho';
export function chonMat(ngau: number): { liec: Liec | null; dai: number } { return ngau < 0.44 ? { liec: null, dai: 130 } : ngau < 0.54 ? { liec: 'trai', dai: 1500 } : ngau < 0.62 ? { liec: 'phai', dai: 1500 } : ngau < 0.78 ? { liec: 'xuong', dai: 1900 } : { liec: 'tho', dai: 2800 }; }

export function useRobot({ bat, choi, chopMat, ranh }: { bat: boolean; choi: boolean; chopMat: boolean; ranh: boolean }) {
  const ref = useRef<HTMLSpanElement>(null); const [viec, datViec] = useState<ViecRobot | null>(null); const [tro, datTro] = useState<TenDongTac | null>(null); const [biBam, datBiBam] = useState(false); const [nhay, datNhay] = useState(false); const [liec, datLiec] = useState<Liec | null>(null); const [hien, datHien] = useState(false);
  const gan = useRef<TroRanh[]>([]); const ganBam = useRef<string[]>([]); const dau = useRef(true); const hen = useRef<number | undefined>(undefined); const lan = useRef(0); const lucBam = useRef(0);

  const nhe = useSyncExternalStore(ngheMuc, docMuc, () => 'du' as const) === 'nhe'; const gq = useGiacQuan(choi); const thuc = gq.giac === 'thuc' && !gq.su && !gq.go && !gq.matKhau; const { nhac } = gq;

  // Có đang thấy không: ngoài màn hình hoặc tab ẩn thì mọi hoạt hình dừng (data-dung) và không hẹn giờ.
  useEffect(() => {
    const el = ref.current; if (!el || !bat) return undefined; let trong = false;
    const xet = () => { const h = trong && !document.hidden; el.dataset.dung = h ? '0' : '1'; khiNgungCuon(el, () => datHien(h)); };
    if (typeof IntersectionObserver === 'undefined') { trong = true; xet(); } else { io ??= new IntersectionObserver((ds) => ds.forEach((x) => thay.get(x.target)?.(x.isIntersecting))); thay.set(el, (c) => { trong = c; xet(); }); io.observe(el); }
    document.addEventListener('visibilitychange', xet); const bo = themRobot(el); doMay();
    return () => { bo(); document.removeEventListener('visibilitychange', xet); io?.unobserve(el); thay.delete(el); };
  }, [bat]);

  useEffect(() => {
    if (!hien || !chopMat || giam()) return undefined; let a = 0; let b = 0;
    const lap = () => { a = window.setTimeout(() => {
      const m = chonMat(Math.random()); if (m.liec && m.liec !== 'tho') datLiec(m.liec); else { datNhay(true); datLiec(m.liec); }
      b = window.setTimeout(() => { datNhay(false); datLiec(null); lap(); }, m.dai);
    }, 1900 + Math.random() * 2100); }; lap();
    return () => { window.clearTimeout(a); window.clearTimeout(b); datNhay(false); datLiec(null); };
  }, [hien, chopMat]);

  useEffect(() => { if (!hien || !choi || !ranh || giam() || !ref.current || window.matchMedia?.('(pointer: coarse)').matches) return undefined; return theoMat(ref.current); }, [hien, choi, ranh]);

  useEffect(() => {
    if (!hien || !choi || !ranh || !thuc || giam()) return undefined;
    const toi = {}; let a = 0; let b = 0;
    const lap = () => { a = window.setTimeout(() => {
      if (dangDien || dangCuon() || dangXem() || dangBoi() || imLang(window.location.pathname)) { a = window.setTimeout(lap, 1500); return; }
      const em = trangEm(window.location.pathname);
      const ngoai = !em && !nhac && !nhe && ref.current?.closest('.cmr-fab') ? troNgoai : null;
      const tro = ngoai ? troKeTiep(luot, ngoai.ds) : null; luot += 1;
      if (ngoai && tro) { dau.current = false; dangDien = toi; b = window.setTimeout(() => { dangDien = null; lap(); }, ngoai.choi(tro)); return; }
      const t = chonTro(gan.current, { moi: !!DAI_TRO, dong: document.documentElement.dataset.mua === 'dong', khuya: laKhuya(), nhac, em }); gan.current = [...gan.current, t].slice(-NHO_TRO); dau.current = false; dangDien = toi; const m = t.startsWith('m:') ? (t.slice(2) as TenDongTac) : null; if (m) datTro(m); else datViec(t as ViecRobot);
      const nay = Date.now(); if (coTiengRanh({ nay, truoc: lucKeu, em, gio: new Date().getHours(), muc: layMucVui() })) { lucKeu = nay; keuRanh(); }
      b = window.setTimeout(() => { datViec(null); datTro(null); dangDien = null; lap(); }, m ? DAI_TRO?.[m] ?? 4000 : DAI[t as ViecRobot]);
    }, nghiTro({ dau: dau.current, em: trangEm(window.location.pathname), muc: layMucVui() })); }; lap();
    return () => { window.clearTimeout(a); window.clearTimeout(b); if (dangDien === toi) { dangDien = null; troNgoai?.thoi(); } datViec(null); datTro(null); };
  }, [hien, choi, ranh, thuc, nhac, nhe]);

  const bam = useCallback(() => {
    /* nút góc đứng yên khi khung chat mở, nhưng bấm vào vẫn phản ứng: nút tự cho nó cử động lại vài giây */ if ((!choi && !ref.current?.closest('.cmr-fab')) || giam()) return; const gio = Date.now(); lan.current = gio - lucBam.current < 5000 ? lan.current + 1 : 1; lucBam.current = gio; const v = phanUngBam(lan.current, ganBam.current); ganBam.current = [...ganBam.current, v].slice(-4);
    // Robot nằm trong một nút (góc màn hình, trang chủ) hay ở sảnh ngoại ngữ thì chỗ đó tự kêu đúng việc của nó.
    const t = TIENG_KHI_CHOC[v]; if (t && !ref.current?.closest('[data-cm-sanh]')) { if (ref.current?.closest('.cmr-fab')) keuRieng(t, 'choc', v); else keuTieng(t); }
    window.clearTimeout(hen.current); datTro(null); datViec(v); datBiBam(true); hen.current = window.setTimeout(() => { datViec(null); datBiBam(false); }, DAI[v]);
  }, [choi]);
  useEffect(() => { if (choi) ganTiengRobot(); }, [choi]); useEffect(() => () => window.clearTimeout(hen.current), []);
  /* Phản xạ với chuyện quanh trang, xếp theo thứ tự ưu tiên. `su` (được cảm ơn, làm đúng quiz) ngắt cả lúc đang nghĩ hoặc đang trả lời. */
  const phanXa: ViecRobot | null = gq.matKhau ? 'bitMat' : gq.giac !== 'thuc' ? gq.giac : gq.go ? 'toMo' : null;
  return { ref, viec, tro, biBam, nhay, liec, bam, su: gq.su, phanXa, hien: hien || !bat };
}
