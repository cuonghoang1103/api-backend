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
import { TIENG_KHI_CHOC } from './tieng/boTieng';
import { ganTiengRobot, keuTieng } from './tieng/cauTieng';

/** Mỗi việc dài bằng đúng kịch bản của nó. */
let DAI = Object.fromEntries(Object.entries(KICH_BAN).map(([k, ds]) => [k, daiKichBan(ds)])) as Record<ViecRobot, number>;
/** Máy diễn mới có độ dài khác cho vài việc (gan/anhXa.ts › DAI_MOI). Việc không nhắc tới giữ như cũ. */
export const datDaiViec = (moi: Partial<Record<ViecRobot, number>>): void => { DAI = { ...DAI, ...moi }; };
export interface CanhQuanh { dong?: boolean; khuya?: boolean; nhac?: boolean; em?: boolean }
/** Việc lúc rảnh, chọn ngẫu nhiên, không lặp lại việc vừa làm. Hứng tuyết chỉ có mùa đông; khuya thì buồn ngủ; đang có nhạc thì chủ yếu nhún nhảy; trang học và phòng ôn chỉ có trò êm. */
export function chonViec(truoc: ViecRobot | null, { dong, khuya, nhac, em }: CanhQuanh, ngau = Math.random()): ViecRobot {
  const goc: ViecRobot[] = em ? ['sach', 'viet', 'ngap'] : nhac ? ['nhunNhay', 'taiNghe', 'nhunNhay', 'vay', 'nhunNhay'] : khuya ? ['khuya', 'ngap', 'cacao', 'khuya', 'sach'] : ['vay', 'cacao', 'sach', 'taiNghe', 'ngap', 'nhayMat', 'chupAnh', 'bongBong'];
  const ds = (dong && !nhac && !em ? [...goc, 'tuyet' as const] : goc).filter((x) => x !== truoc);
  return ds[Math.min(ds.length - 1, Math.floor(ngau * ds.length))];
}
/** Bị chọc: hai lần đầu thì nhột, lần ba nhảy lên, chọc nữa thì dỗi phồng má, chọc mãi thì chóng mặt. */
export const viecKhiBam = (lan: number): ViecRobot => (lan >= 7 ? 'chong' : lan >= 4 ? 'doi' : lan === 3 ? 'nhay' : 'nhot');
/** Nghỉ trước việc kế tiếp (ms). Trò đầu sau chừng mười giây, sau đó thưa: cứ nửa phút một trò; trang học thưa hơn nữa. Giữa hai trò vẫn chớp mắt, liếc, cúi nhìn. */
export const nghiGiua = (dau: boolean, ngau = Math.random(), em = false) => (em ? 34_000 + ngau * 20_000 : dau ? 9_000 + ngau * 4_000 : 22_000 + ngau * 10_000);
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
let dangDien: object | null = null;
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
  const ref = useRef<HTMLSpanElement>(null); const [viec, datViec] = useState<ViecRobot | null>(null); const [nhay, datNhay] = useState(false); const [liec, datLiec] = useState<Liec | null>(null); const [hien, datHien] = useState(false);
  const truoc = useRef<ViecRobot | null>(null); const dau = useRef(true); const hen = useRef<number | undefined>(undefined); const lan = useRef(0); const lucBam = useRef(0);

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
      if (dangDien || dangCuon()) { a = window.setTimeout(lap, 1500); return; }
      const em = trangEm(window.location.pathname); const ngoai = !em && !nhac && !nhe && ref.current?.closest('.cmr-fab') ? troNgoai : null;
      const tro = ngoai ? troKeTiep(luot, ngoai.ds) : null; luot += 1;
      if (ngoai && tro) { dau.current = false; dangDien = toi; b = window.setTimeout(() => { dangDien = null; lap(); }, ngoai.choi(tro)); return; }
      const v = chonViec(truoc.current, { dong: document.documentElement.dataset.mua === 'dong', khuya: laKhuya(), nhac, em }); truoc.current = v; dau.current = false; dangDien = toi; datViec(v);
      b = window.setTimeout(() => { datViec(null); dangDien = null; lap(); }, DAI[v]);
    }, nghiGiua(dau.current, Math.random(), trangEm(window.location.pathname))); }; lap();
    return () => { window.clearTimeout(a); window.clearTimeout(b); if (dangDien === toi) { dangDien = null; troNgoai?.thoi(); } datViec(null); };
  }, [hien, choi, ranh, thuc, nhac, nhe]);

  const bam = useCallback(() => {
    if (!choi || giam()) return; const gio = Date.now(); lan.current = gio - lucBam.current < 5000 ? lan.current + 1 : 1; lucBam.current = gio; const v = viecKhiBam(lan.current);
    // Robot nằm trong một nút (góc màn hình, trang chủ) hay ở sảnh ngoại ngữ thì chỗ đó tự kêu đúng việc của nó.
    const t = TIENG_KHI_CHOC[v]; if (t && !ref.current?.closest('.cmr-fab, [data-cm-sanh]')) keuTieng(t);
    window.clearTimeout(hen.current); datViec(v); hen.current = window.setTimeout(() => datViec(null), DAI[v]);
  }, [choi]);
  useEffect(() => { if (choi) ganTiengRobot(); }, [choi]); useEffect(() => () => window.clearTimeout(hen.current), []);
  /* Phản xạ với chuyện quanh trang, xếp theo thứ tự ưu tiên. `su` (được cảm ơn, làm đúng quiz) ngắt cả lúc đang nghĩ hoặc đang trả lời. */
  const phanXa: ViecRobot | null = gq.matKhau ? 'bitMat' : gq.giac !== 'thuc' ? gq.giac : gq.go ? 'toMo' : null;
  return { ref, viec, nhay, liec, bam, su: gq.su, phanXa, hien: hien || !bat };
}
