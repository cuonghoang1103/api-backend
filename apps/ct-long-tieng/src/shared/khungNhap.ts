/**
 * KHUNGDU — khung NHÁP khớp bản xuất ở chỗ khung màu thật (`khungMau`, một clip) chưa vẽ: phần TRỘN chuyển cảnh, video phủ
 * khung nhỏ (PiP / khung tròn / phông xanh / mặt nạ) và motion blur trộn khung. Hàm thuần (có test `khungNhap.test.ts`):
 * chọn đúng khung hai bên chỗ nối + tiến độ xfade ở giây T theo CÙNG phép bố trí của bản xuất (`boTriClip` — tay cầm, đệm
 * khung), video phủ nào đang hiện, mẫu nhoè; `main/khungNhap.ts` dựng lệnh ffmpeg từ đó bằng chính các bộ lọc của bản
 * xuất (`giaiChuyen` + xfade, `locThemChuyen`, `locVideoPhu`, `locNhoe`, `locXungTinh`, `locMau`, `locLook`).
 */
import { batDauClip, tongDaiChuoi } from './chuoi';
import { khoangNhoe } from './creator';
import type { DuAn } from './duAn';
import { giaiChuyen, soKhungNhoe } from './hieuUng';
import { boTriClip, type ClipXuat } from './lenhXuat';
import { oDauClip, oKhungChuoi } from './khungXuat';
import { videoPhuMulticam } from './multicam';
import { buocToc, coDoiToc, daiDung } from './toc';

export const FPS_NHAP = 30;
const EPS = 1e-6;

/** Ô khung bản xuất chứa giây dựng T: khung k (pts k/30) — cùng quy ước với `shared/khungXuat.ts`. */
export const oKhung = (T: number, fps = FPS_NHAP): number => Math.max(0, Math.floor(T * fps + EPS));

/**
 * Một bên khung nháp: clip `i` ở giây nguồn `tn`. `goc` = giây nguồn ứng với giây 0 của luồng clip trong bản xuất (đầu vào
 * tua `-ss a − tay cầm`, rồi `fps` làm tròn) ⇒ cửa sổ đọc `cuaSoKhungXuat(goc, tn)` lấy đúng khung bản xuất; null = clip
 * đổi tốc độ ⇒ đọc `-ss tn` như khung màu thật.
 */
export interface BenNhap {
  i: number; tn: number; goc: number | null;
  /** KHUNG043 — clip tốc độ KHÔNG ĐỔI ≠ 1 (không tay cầm): ô khung trong luồng clip + tốc độ ⇒ `cuaSoKhungXuat({ o, v, d0 })`. */
  o?: number; v?: number;
}

export type MauNhap =
  | { loai: 'mot'; T: number; ben: BenNhap }
  | {
    loai: 'chuyen'; T: number;
    /** Chỉ số clip ĐẾN (chuyển cảnh vào clip này). */
    i: number;
    a: BenNhap; b: BenNhap;
    /** Giây kể từ đầu cửa sổ xfade (offset = mốc nối − d/2) ⇒ tiến độ xfade = 1 − u/d. */
    u: number; d: number;
    xfade: string;
    them?: 'mo-ngang' | 'mo-doc' | 'xoay' | 'nhieu' | 'mo';
    /** Chuyển cảnh GL: tên shader + chỉ số khung trong cửa sổ (tiến độ k / so, như bản xuất phủ khung GL). */
    gl?: { ten: string; k: number; so: number };
  };

type CxToiThieu = Pick<ClipXuat, 'a' | 'b' | 'buoc' | 'chuyen' | 'thoiLuongNguon'>;

/** Giây nguồn ở `x` giây kể từ đầu clip trên timeline (0..dai), theo các bước tốc độ (giây nguồn tuyệt đối). */
function nguonTrongClip(c: CxToiThieu, x: number): number {
  const buoc = c.buoc?.length ? c.buoc : [{ a: c.a, b: c.b, v: 1 }];
  let o = 0;
  for (const s of buoc) {
    const dai = (s.b - s.a) / s.v;
    if (x < o + dai - EPS) return s.a + (x - o) * s.v;
    o += dai;
  }
  return buoc[buoc.length - 1].b;
}

/**
 * Khung bản xuất ở giây dựng T: một clip, hay hai bên của một chuyển cảnh (cửa sổ [nối − d/2, nối + d/2) như xfade của
 * bản xuất). Bên đi quá mốc nối đọc TAY CẦM sau `b` (kẹp ở tay cầm có thật ⇒ phần đệm giữ khung cuối), bên đến trước mốc nối
 * đọc tay cầm trước `a` (đệm giữ khung đầu).
 */
export function keHoachKhung(cx: CxToiThieu[], T: number, fps = FPS_NHAP): MauNhap | null {
  if (!cx.length) return null;
  const bt = boTriClip(cx as ClipXuat[]);
  const dau: number[] = [];
  let s = 0;
  for (const x of bt) { dau.push(s); s += x.dai; }
  const tong = s;
  const Tk = Math.min(oKhung(T, fps), Math.max(0, Math.ceil(tong * fps) - 1)) / fps;
  const coTay = (c: CxToiThieu) => !c.buoc?.length || c.buoc.every((x) => x.v === 1);
  // Giây 0 của luồng clip ứng với giây nguồn a − tay cầm trước (đệm đầu là khung lặp, không dời lưới khung nguồn).
  const benTai = (i: number, x: number): BenNhap => {
    const c = cx[i];
    const b = bt[i];
    let tn: number;
    if (x < 0) tn = Math.max(c.a - b.tT, c.a + x * b.vT);
    else if (x > b.dai) tn = Math.min(c.b + b.tS, c.b + (x - b.dai) * b.vS);
    else tn = nguonTrongClip(c, Math.min(x, Math.max(0, b.dai - EPS)));
    // Ô khung trong luồng của clip: khung n của luồng (giây n/fps kể từ đầu luồng, gồm đệm + tay cầm trước).
    if (!coTay(c)) {
      // KHUNG043 — tốc độ không đổi, không tay cầm: luồng bắt đầu ở ô lưới oDauClip(đầu clip) của cả bài.
      const v = c.buoc?.length && c.buoc.every((y) => Math.abs(y.v - c.buoc![0].v) < 1e-9) ? c.buoc[0].v : null;
      if (v === null || b.tT > 0 || b.padT > 0) return { i, tn, goc: null };
      return { i, tn, goc: c.a, o: Math.max(0, Math.round(Tk * fps) - oDauClip(dau[i], fps)), v };
    }
    const dauLuong = dau[i] - (b.padT + b.tT / b.vT);
    const n = Math.round((Tk - dauLuong) * fps);
    const goc = c.a - b.tT;
    const tnO = Math.max(goc, goc + (n / fps - b.padT));
    return { i, tn: Math.min(tnO, c.b + b.tS), goc };
  };
  for (let i = 1; i < cx.length; i += 1) {
    const d = bt[i].d;
    const g = cx[i].chuyen ? giaiChuyen(cx[i].chuyen!.kieu) : null;
    if (!g || d <= 0) continue;
    const o = dau[i] - d / 2;
    if (Tk < o - EPS || Tk >= o + d - EPS) continue;
    const u = Tk - o;
    const so = Math.max(1, Math.round(d * fps));
    return {
      loai: 'chuyen', T: Tk, i, u, d, xfade: g.xfade,
      a: benTai(i - 1, Tk - dau[i - 1]), b: benTai(i, Tk - dau[i]),
      ...(g.them ? { them: g.them } : {}),
      ...(g.gl ? { gl: { ten: g.gl, k: Math.min(so - 1, Math.floor(u * fps + EPS)), so } } : {}),
    };
  }
  // KHUNG043 — clip theo Ô KHUNG của bản xuất (mép clip nằm trên lưới của cả bài), không theo giây dựng: sát mép clip, bản
  // xuất có thể đang hiện clip kề bên.
  const i = oKhungChuoi(bt.map((x) => x.dai), Tk, fps)?.i ?? cx.length - 1;
  return { loai: 'mot', T: Tk, ben: benTai(i, Tk - dau[i]) };
}

/**
 * Motion blur (K2, `locNhoe` = tmix N khung) ở giây T: các giây dựng cần trộn (cũ → mới, kết thúc ở ô khung của T), [] =
 * không nhoè ở T. Bản xuất chạy tmix ở nhánh phụ suốt bài rồi chỉ CHỒNG trong khoảng nhoè (`locNhoeDoThi`) ⇒ khung đầu
 * khoảng vẫn trộn với các khung ngay TRƯỚC khoảng; chỉ dừng ở giây 0.
 */
export function mauNhoe(d: Pick<DuAn, 'chuoi' | 'danhDau' | 'hieuUngNhip'>, T: number, fps = FPS_NHAP): number[] {
  const N = soKhungNhoe(d.hieuUngNhip.nhoe ?? 0);
  if (N < 2) return [];
  const Tk = oKhung(T, fps) / fps;
  if (!d.hieuUngNhip.nhoeTatCa && !khoangNhoe(d).some(([x, y]) => Tk >= x - EPS && Tk <= y + EPS)) return [];
  const ra: number[] = [];
  for (let j = N - 1; j >= 0; j -= 1) { const t = Tk - j / fps; if (t >= -EPS) ra.push(Math.round(t * fps) / fps); }
  return ra.length >= 2 ? ra : [];
}

/** Video phủ (multicam trước, rồi video phủ người dùng — đúng thứ tự chồng của bản xuất) đang hiện ở T. */
export function videoPhuTai(d: Pick<DuAn, 'chuoi' | 'multicam' | 'videoPhu'>, T: number): DuAn['videoPhu'] {
  const tong = tongDaiChuoi(d.chuoi);
  return [...videoPhuMulticam(d), ...d.videoPhu].filter((v) => !v.an && v.batDau < tong - 0.05 && T >= v.batDau - EPS && T < v.batDau + (v.b - v.a) - EPS);
}

/** Ô khung video phủ hiện ở giây dựng T (overlay lấy khung phủ mới nhất có pts ≤ T): giây nguồn của khung đó. */
export function khungPhuTai(v: { a: number; batDau: number }, T: number, fps = FPS_NHAP): number {
  const m = Math.max(0, Math.floor((oKhung(T, fps) / fps - v.batDau) * fps + EPS));
  return v.a + m / fps;
}

/** Chuỗi clip của dự án ở dạng tối thiểu cho `keHoachKhung` (renderer chưa có độ dài nguồn ⇒ coi tay cầm đủ). */
export function cxTuDuAn(d: Pick<DuAn, 'chuoi'>): CxToiThieu[] {
  // Clip ngược / đóng băng: bản xuất đọc tệp dựng sẵn phát xuôi ⇒ ở đây chỉ cần đúng độ dài trên timeline.
  return d.chuoi.map((c) => ({
    ...(c.nguoc || c.dongBang ? { a: 0, b: daiDung(c) } : { a: c.a, b: c.b, ...(coDoiToc(c) ? { buoc: buocToc(c) } : {}) }),
    ...(c.chuyen ? { chuyen: c.chuyen } : {}),
  }));
}

/**
 * Giây T cần khung nháp ĐẦY ĐỦ (đường mới, `window.ctlt.khungNhap`) thay vì khung màu thật một clip: đang trong chuyển cảnh,
 * có video phủ, hoặc có motion blur. Lý do trả về để báo trong kết quả tự kiểm.
 */
export function canKhungNhap(d: Pick<DuAn, 'chuoi' | 'multicam' | 'videoPhu' | 'danhDau' | 'hieuUngNhip'>, T: number): Array<'chuyen' | 'phu' | 'nhoe'> {
  const ra: Array<'chuyen' | 'phu' | 'nhoe'> = [];
  const k = keHoachKhung(cxTuDuAn(d), T);
  if (k?.loai === 'chuyen') ra.push('chuyen');
  if (videoPhuTai(d, T).length) ra.push('phu');
  if (mauNhoe(d, T).length) ra.push('nhoe');
  return ra;
}

/** Giữa mỗi chuyển cảnh trong [a, b) — mốc tự kiểm nên có (khung đen / chữ che giữa lúc trộn). */
export function giuaChuyenCanh(d: Pick<DuAn, 'chuoi'>, a = 0, b = Infinity): number[] {
  const dau = batDauClip(d.chuoi);
  return d.chuoi.flatMap((c, i) => {
    if (i === 0 || !c.chuyen || !giaiChuyen(c.chuyen.kieu)) return [];
    const dai = Math.min(c.chuyen.dai, 0.8 * daiDung(d.chuoi[i - 1]), 0.8 * daiDung(c));
    const t = dau[i] + Math.min(0.2, dai / 4); // lệch nhẹ sau mốc nối: cả hai bên còn thấy rõ
    return t >= a && t < b ? [t] : [];
  });
}
