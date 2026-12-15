/**
 * Lớp HOẠT HÌNH LOTTIE và lớp MÔ HÌNH 3D (.glb) — cửa chung cho `ve.ts` (xem trước lẫn bản xuất).
 *
 * Tệp này NHẸ: chỉ giữ sổ tài nguyên đã nạp và hàm vẽ ĐỒNG BỘ. Phần nặng nạp ĐỘNG khi dự án có lớp cần:
 *  - Lottie: `lottie-web` bản light-canvas (đóng gói cục bộ, KHÔNG có biểu thức ⇒ không `eval`, hợp CSP `script-src 'self'`).
 *  - Mô hình: three.js `GLTFLoader` + máy vẽ / ánh sáng dùng chung với chữ 3D (`./moHinh3d` ← `./baChieu`).
 * Hỏng một bên thì lớp đó vẽ khung chờ nét đứt, app vẫn chạy.
 *
 * Vẽ là hàm của GIÂY (`khungLottie`, `giayMoHinh`, `tuThe3d` ở shared) — không đồng hồ thật — nên khung xem và bản xuất
 * ra cùng một hình ở cùng một giây. Thuần web (canvas / WebGL): không gọi API của Node / Electron.
 */
import type { DuAn, LopAnh } from '../../shared/duAn';
import type { Lenh } from '../../shared/lenh';
import { khungLottie, lamSachLottie, kiemLottie, type ClipMoHinh } from '../../shared/lopDong';

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

// ── Lottie ──────────────────────────────────────────────────────────────────

interface HoatHinhLottie {
  goToAndStop: (v: number, laKhung?: boolean) => void;
  resize: () => void;
  destroy: () => void;
  addEventListener: (ten: string, f: () => void) => unknown;
  isLoaded?: boolean;
}
interface TrinhLottie { loadAnimation: (o: Record<string, unknown>) => HoatHinhLottie }
interface Lot { anim: HoatHinhLottie; cv: HTMLCanvasElement; w: number; h: number; fr: number; tong: number; dai: number }

const lot = new Map<string, Lot | null>();
const mh = new Map<string, { dai: number; coHoatHinh: boolean; dsClip: ClipMoHinh[] } | null>();
const dangNap = new Map<string, Promise<boolean>>();
let mMoHinh: typeof import('./moHinh3d') | null = null;

function bytesTuUrl(url: string): Promise<ArrayBuffer> | ArrayBuffer {
  // Tệp lớp đến dạng data: URL (CSP không cho fetch data:) ⇒ tự giải base64; tệp kho ⇒ fetch qua giao thức media của app.
  if (!url.startsWith('data:')) return fetch(url).then((r) => r.arrayBuffer());
  const s = atob(url.slice(url.indexOf(',') + 1));
  const b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i += 1) b[i] = s.charCodeAt(i);
  return b.buffer;
}

async function napLottie(tep: string, url: string): Promise<boolean> {
  const j = JSON.parse(new TextDecoder().decode(await bytesTuUrl(url))) as Record<string, unknown>;
  const tt = kiemLottie(j);
  if ('loi' in tt) return false;
  lamSachLottie(j);
  const m = (await import('lottie-web/build/player/lottie_light_canvas')) as unknown as { default?: TrinhLottie } & TrinhLottie;
  const lottie = m.default ?? m;
  const cv = document.createElement('canvas');
  cv.width = Math.max(2, Math.round(tt.w));
  cv.height = Math.max(2, Math.round(tt.h));
  const ctx = cv.getContext('2d')!;
  // Trao sẵn context (không container): trình vẽ kéo giãn khung Lottie vừa đúng canvas này, không tự phát, không lặp.
  const anim = lottie.loadAnimation({ renderer: 'canvas', loop: false, autoplay: false, animationData: j, rendererSettings: { context: ctx, clearCanvas: true } });
  // Ảnh nhúng (base64) giải mã bất đồng bộ ⇒ chờ DOMLoaded rồi mới coi là vẽ được (trần 8 s: ảnh hỏng không treo app).
  if (!anim.isLoaded) {
    await new Promise<void>((xong) => {
      const h = window.setTimeout(xong, 8000);
      anim.addEventListener('DOMLoaded', () => { window.clearTimeout(h); xong(); });
      anim.addEventListener('data_failed', () => { window.clearTimeout(h); xong(); });
    });
  }
  lot.set(tep, { anim, cv, w: tt.w, h: tt.h, fr: tt.fr, tong: tt.op - tt.ip, dai: tt.dai });
  return true;
}

async function napMoHinh(tep: string, url: string): Promise<boolean> {
  mMoHinh ??= await import('./moHinh3d');
  const tt = await mMoHinh.napMoHinh(tep, await bytesTuUrl(url));
  mh.set(tep, tt);
  return !!tt;
}

/**
 * Nạp (một lần mỗi tệp) hoạt hình Lottie `.json` / mô hình `.glb` từ `url` (data: URL của tệp lớp hoặc URL kho).
 * Xong thì `veLopDong` vẽ được ngay. Trả false nếu tệp không đọc được.
 */
export function napLopDong(tep: string, url: string): Promise<boolean> {
  const laLottie = /\.json$/i.test(tep);
  const kho = laLottie ? lot : mh;
  if (kho.has(tep)) return Promise.resolve(!!kho.get(tep));
  let p = dangNap.get(tep);
  if (!p) {
    p = (laLottie ? napLottie(tep, url) : napMoHinh(tep, url)).catch(() => false).then((ok) => { if (!ok) kho.set(tep, null); dangNap.delete(tep); return ok; });
    dangNap.set(tep, p);
  }
  return p;
}

/** Thông tin tệp đã nạp (để ghi vào lớp lúc chèn): Lottie ⇒ kích thước + độ dài; mô hình ⇒ có hoạt hoạ + độ dài. */
export function thongTinLopDong(tep: string): { w: number; h: number; dai: number; coHoatHinh: boolean; dsClip?: ClipMoHinh[] } | null {
  const l = lot.get(tep);
  if (l) return { w: l.w, h: l.h, dai: l.dai, coHoatHinh: true };
  const m = mh.get(tep);
  return m ? { w: 1, h: 1, dai: m.dai, coHoatHinh: m.coHoatHinh, dsClip: m.dsClip } : null;
}

/** Lớp Lottie / mô hình đã nạp xong (vẽ được)? */
export const daNapLopDong = (tep: string): boolean => !!(lot.get(tep) ?? mh.get(tep));

/**
 * Vẽ lớp Lottie / mô hình quanh gốc (0, 0) của canvas (đã dời / xoay / phóng theo lớp), hộp w×h, ở giây r của lớp.
 * Trả false nếu chưa nạp — nơi gọi vẽ khung chờ.
 */
export function veLopDong(c: Ctx, l: LopAnh, w: number, h: number, r: number): boolean {
  if (l.lottie) {
    const x = lot.get(l.tep);
    if (!x) return false;
    // Lottie là vector ⇒ vẽ ở đúng cỡ điểm ảnh của canvas đích (trần 4096 mỗi chiều).
    const mt = c.getTransform();
    const k = Math.max(0.05, Math.hypot(mt.a, mt.b));
    const giam = Math.min(1, 4096 / (w * k), 4096 / (h * k));
    const pw = Math.max(2, Math.round(w * k * giam));
    const ph = Math.max(2, Math.round(h * k * giam));
    if (x.cv.width !== pw || x.cv.height !== ph) { x.cv.width = pw; x.cv.height = ph; x.anim.resize(); }
    x.anim.goToAndStop(khungLottie(l.lottie, r, x.fr, x.tong), true);
    c.drawImage(x.cv, 0, 0, pw, ph, -w / 2, -h / 2, w, h);
    return true;
  }
  if (l.moHinh && l.baChieu && mMoHinh) return mMoHinh.veMoHinh(c, l, w, h, r);
  return false;
}

/**
 * Lệnh AI (thuc_hien_lenh) đụng tới clip hoạt hoạ của lớp mô hình mà lớp / lệnh CHƯA mang danh sách clip ⇒ bổ sung
 * `dsClip` từ tệp đã nạp, để lớp biết độ dài clip đã chọn (bản xuất chia khung động đúng) và tên sai bị báo lỗi.
 */
export function boSungClipMoHinh(l: Lenh, d: DuAn): Lenh {
  if (l.loai === 'themMoHinh3d') {
    const ds = mh.get(l.tep)?.dsClip;
    const cu = (typeof l.moHinh === 'object' && l.moHinh ? l.moHinh : {});
    if (!ds?.length || cu.dsClip) return l;
    return { ...l, moHinh: { coHoatHinh: ds.some((c) => c.dai > 0), ...cu, dsClip: ds } };
  }
  if (l.loai !== 'suaLop') return l;
  const lop = d.lop.find((x) => x.id === l.id);
  if (!lop || lop.loai !== 'anh' || !lop.moHinh || lop.moHinh.dsClip) return l;
  const ds = mh.get(lop.tep)?.dsClip;
  if (!ds?.length) return l;
  const coThayDoi = typeof l.thayDoi === 'object' && l.thayDoi;
  const td = (coThayDoi ? l.thayDoi : l) as { moHinh?: unknown };
  if (typeof td.moHinh !== 'object' || !td.moHinh) return l;
  const moHinh = { ...(td.moHinh as object), dsClip: ds };
  return coThayDoi ? { ...l, thayDoi: { ...l.thayDoi, moHinh } } : ({ ...l, moHinh } as unknown as Lenh);
}
