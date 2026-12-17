/**
 * KHUNG043 — clip + ô khung mà BẢN XUẤT hiện ở giây dựng T của chuỗi clip nối thẳng (khung xem khi dừng, khung màu thật,
 * khung nháp). Mép clip của bản xuất nằm trên lưới khung của cả bài (`khungXuat.ts › oKhungChuoi`, `lenhXuat` cắt mỗi luồng
 * clip đúng số khung giữa hai mốc lưới) ⇒ ô khung của clip thứ 2 trở đi KHÔNG suy được từ "giây nguồn của T", và trong nửa
 * khung quanh mép clip bản xuất có thể đang hiện clip KỀ BÊN.
 *
 * Mô hình được (KHUNG047, 0.4.7): mọi clip phát xuôi trên một tệp — tốc độ không đổi, ĐƯỜNG CONG tốc độ (bản xuất nay luôn
 * dựng luồng hình bằng một setpts từng khúc — `khungXuat.ts › luongHinh`), có chuyển cảnh VÀO (tay cầm trước: luồng clip bắt
 * đầu ở ô oDauClip(đầu clip − d/2), xfade đặt nó đúng chỗ đó ⇒ ô trong luồng = ô trong clip + Δ). Clip PHÁT NGƯỢC / ĐÓNG
 * BĂNG phải đổi sang clip phát xuôi trên tệp J7 TRƯỚC (`tepJ7.ts › clipTrenTep` — đúng tệp bản xuất đọc) ⇒ ở đây null.
 * Còn null: nội suy khung (minterpolate thay `fps`), clip sát đầu nguồn có đệm khung trước (padT).
 *
 * Dùng hai bước vì luồng hình phụ thuộc tay cầm SAU (cần độ dài tệp nguồn): `khungXuatO` (thuần, chỉ chuỗi) ⇒ clip + ô;
 * nơi gọi đo tệp ⇒ `luongKhungXuat(ch, kx, thoiLuongNguon)` ⇒ mốc tua đầu luồng (`goc`) ⇒ `lechKhungDau(tệp, goc)` ⇒
 * `tuyLuong(lk, d0)` cho `mepKhungXuat` / `cuaSoKhungXuat` / `giayXemKhungXuat`.
 */
import type { Clip } from './duAn';
import { giaiChuyen } from './hieuUng';
import { hanLuong, luongHinh, mocTuaXuat, oDauClip, oKhungChuoi, oKhungDau, soKhungClip, type LuongHinh, type TuyCuaSo } from './khungXuat';
import { boTriClip, type ClipXuat } from './lenhXuat';
import { buocToc, coDoiToc, daiDung } from './toc';

/** Tốc độ không đổi của clip; null = đường cong / ngược / đóng băng. */
export function tocKhongDoi(c: Clip): number | null {
  if (c.nguoc || c.dongBang) return null;
  if (!coDoiToc(c)) return 1;
  const b = buocToc(c);
  return b.length && b.every((x) => Math.abs(x.v - b[0].v) < 1e-9) ? b[0].v : null;
}

/** Clip mô hình được: phát xuôi trên một tệp, `fps` thường (không nội suy khung). */
const moHinhDuoc = (c: Clip): boolean => !c.nguoc && !c.dongBang && !(c.noiSuy && buocToc(c).some((x) => x.v < 0.99));

export interface KhungXuatO {
  /** Clip bản xuất đang hiện (có thể là clip kề của clip timeline ở mép clip). */
  i: number;
  /** Ô khung trong CLIP (0 = khung đầu clip trên lưới của cả bài). */
  m: number;
  /** Tốc độ không đổi của clip; null = đường cong tốc độ. */
  v: number | null;
  /** Số khung bản xuất của clip. */
  so: number;
}

/** Ô khung bản xuất ở T; null = clip đó không mô hình được (giữ cách cũ). */
export function khungXuatO(ch: Clip[], T: number, fps = 30): KhungXuatO | null {
  const dai = ch.map((c) => daiDung(c));
  const x = oKhungChuoi(dai, T, fps);
  if (!x) return null;
  return khungXuatClip(ch, x.i, x.m, fps);
}

/** Ô m của clip i (đã biết) ⇒ KhungXuatO; null = không mô hình được. */
export function khungXuatClip(ch: Clip[], i: number, m: number, fps = 30): KhungXuatO | null {
  const c = ch[i];
  if (!c || !moHinhDuoc(c)) return null;
  const so = soKhungClip(ch.map((y) => daiDung(y)), fps)[i];
  return { i, m, v: tocKhongDoi(c), so };
}

/** Clip của dự án ⇒ dạng tối thiểu cho `boTriClip` (tay cầm, đệm) — y như main dựng ClipXuat. */
const cxCua = (c: Clip, thoiLuongNguon?: number): ClipXuat => ({
  tep: '', a: c.a, b: c.b, coAm: false, amLuong: 1, vua: { kieu: 'gian' },
  ...(thoiLuongNguon ? { thoiLuongNguon } : {}),
  ...(coDoiToc(c) || c.tiengToc ? { buoc: buocToc(c) } : {}),
  ...(c.chuyen ? { chuyen: c.chuyen } : {}),
});

export interface LuongKhung {
  /** Giây nguồn ở giây 0 của đầu vào clip (`-ss s3(a − tay cầm trước)`). */
  goc: number;
  /** Luồng hình (cùng quyết định với bản xuất). */
  luong: LuongHinh;
  /** Ô trong LUỒNG clip (gồm tay cầm trước). */
  j: number;
  /** Độ dài đầu vào (`-t`). */
  len: number;
}

/**
 * Luồng hình của clip `kx.i` y như bản xuất dựng (`lenhXuat`: đoạn = tay cầm trước + bước tốc độ + tay cầm sau). Tay cầm sau
 * cần độ dài tệp nguồn (`thoiLuongNguon`; thiếu ⇒ coi như không có tay cầm sau — đúng với clip không chuyển cảnh ra).
 */
export function luongKhungXuat(ch: Clip[], kx: KhungXuatO, thoiLuongNguon?: number, fps = 30): LuongKhung | null {
  const ds = ch.map((c, k) => cxCua(c, k === kx.i ? thoiLuongNguon : undefined));
  const bt = boTriClip(ds);
  const b = bt[kx.i];
  const c = ds[kx.i];
  if (b.padT > 1e-3) return null; // đệm khung lặp trước (clip sát đầu nguồn) — tpad, không mô hình
  const buoc = c.buoc?.length ? c.buoc : [{ a: c.a, b: c.b, v: 1 }];
  const goc = c.a - b.tT;
  const phan = [
    { tu: 0, den: b.tT, v: b.vT },
    ...buoc.map((x) => ({ tu: x.a - goc, den: x.b - goc, v: x.v })),
    { tu: c.b - goc, den: c.b - goc + b.tS, v: b.vS },
  ];
  const len = c.b - goc + b.tS;
  let dau = 0;
  for (let k = 0; k < kx.i; k += 1) dau += bt[k].dai;
  // Chuyển cảnh vào: xfade bắt đầu trộn ở khung ĐẦU TIÊN của luồng trước có pts ≥ offset và ghép khung j của luồng clip vào ô
  // đó + j. Bản xuất (0.4.7) đặt offset đúng mép ô oDauClip(đầu clip − d/2) ⇒ luồng clip bắt đầu ở ô đó ⇒ ô luồng = ô clip + Δ.
  const coVao = kx.i > 0 && b.d > 0 && !!c.chuyen && !!giaiChuyen(c.chuyen.kieu);
  const delta = coVao ? oDauClip(dau, fps) - oDauXfade(dau - b.d / 2, fps) : 0;
  return { goc, luong: luongHinh(phan, len), j: kx.m + delta, len };
}

/**
 * Ô bản xuất nơi xfade bắt đầu trộn (= ô đầu luồng clip đến) cho chỗ nối có mốc `nua` = nối − d/2: bản xuất ghi offset =
 * s3(oDauClip(nua)/fps) ⇒ đúng ô oDauClip(nua). (Trước 0.4.7 offset = s3(nua) ⇒ ô ⌈nua·fps⌉ — đo 54,3 / 54,6 / 55,5 ô ⇒
 * 55 / 55 / 56 — lệch lưới một ô khi phần lẻ < ½.)
 */
export const oDauXfade = (nua: number, fps = 30): number => oDauClip(nua, fps);

/** Tham số cửa sổ / mép cho `khungXuat.ts` (d0 đo bằng `lechKhungDau(tệp, lk.goc)`). */
export function tuyLuong(lk: LuongKhung, d0: number, fps = 30): TuyCuaSo {
  const moc = mocTuaXuat(lk.goc);
  const T0 = Math.max(0, d0);
  return { o: lk.j, luong: lk.luong, d0: T0, n0: oKhungDau(T0, fps), moc, fps, han: moc + hanLuong(lk.luong, T0, lk.len) };
}

/**
 * Giới hạn giây nguồn (khung bản xuất phải < giới hạn): tốc độ 1 ⇒ đầu vào `-t (b − a)` đo từ khung đầu đọc được
 * (mốc tua + `d0`), nên khung ngay sau b vẫn có thể lọt vào; đổi tốc độ ⇒ `trim=end=b` cắt đúng b.
 */
export const hanNguon = (c: Pick<Clip, 'a' | 'b'>, v: number, moc: number, d0: number): number => (Math.abs(v - 1) > 1e-9 ? c.b : moc + Math.max(0, d0) + (c.b - c.a));
