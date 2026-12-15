/**
 * K5 — TỰ chạy lại ducking sau khi sửa bản dựng. Ducking đang BẬT (= `amThanh.ducking` có cấu hình, do lệnh duckingNhac ghi) mà
 * người dùng dời / cắt / tách / đổi tốc độ clip, dời nhạc nền, thêm / bớt SFX lớn… ⇒ 800 ms sau thay đổi cuối, đo lại đoạn có lời
 * rồi dựng lại đường `kfTuDong` (keyframe tay `kfAm` không bao giờ bị đụng).
 *
 * Luật:
 *  - CHỈ khi ducking bật và dự án có nhạc nền. Tắt ducking (tat) ⇒ không chạy.
 *  - GỘP vào bước ⌘Z gần nhất (thay `hienTai` của lịch sử, không thêm bước) ⇒ một ⌘Z bỏ cả thao tác lẫn ducking nó gây ra. Đo lời
 *    mất ~1 s nên nếu trong lúc đo người dùng làm thêm một thao tác KHÔNG đổi lời / nhạc (vd sửa chữ) thì ducking gộp vào thao tác đó.
 *  - Hoàn tác / làm lại KHÔNG chạy (giữ ngăn "làm lại"); kết quả trùng đường đang có ⇒ không ghi gì.
 *  - Không tự kích lại: chữ ký đầu vào (`chuKyGiong` + `chuKyNhac`) bỏ qua đúng những gì ducking ghi (`kfTuDong`,
 *    `giamNhacKhiNoi`, `amThanh.ducking`) ⇒ lần ghi của chính nó không đổi chữ ký; thêm vào đó trạng thái do chính nó ghi bị bỏ qua.
 *  - Chỉ dời nhạc / đổi SFX (chữ ký giọng không đổi) ⇒ dùng lại đoạn lời đã đo, không đo lại.
 */
import type { Clip, DuAn } from './duAn';
import { apDung, type LichSu } from './lenh';
import { doanSfxLon, type Doan } from './amTuDong';
import { tongDaiChuoi } from './chuoi';

/** Thuộc tính clip chỉ về HÌNH — đổi chúng không làm đổi đoạn có lời. */
const CHI_HINH: Array<keyof Clip> = ['chuyenDong', 'xoaPhong', 'theo', 'tuZoom', 'onDinh', 'noiSuy', 'mauLop', 'look', 'vungMatNa', 'net'];

type Cau = { batDau: number; ketThuc: number };

/** Chữ ký những gì quyết định ĐOẠN CÓ LỜI trên timeline (kênh giọng). `cau` (phụ đề) chỉ tính khi rãnh tiếng tắt (lúc đó đo theo câu). */
export function chuKyGiong(d: DuAn, cau?: Cau[]): string {
  const chuoi = d.chuoi.map((c) => { const o: Record<string, unknown> = { ...c }; for (const k of CHI_HINH) delete o[k]; return o; });
  const { giamNhacKhiNoi: _g, ducking: _d, ...am } = d.amThanh;
  return JSON.stringify([chuoi, am, d.videoPhu, d.amThanh.ranh === 'tat' ? (cau ?? []).map((c) => [c.batDau, c.ketThuc]) : null]);
}

/** Chữ ký vị trí nhạc nền + SFX lớn + độ dài bản dựng (đường ducking phụ thuộc, nhưng không cần đo lại lời). */
export function chuKyNhac(d: DuAn): string {
  return JSON.stringify([d.amPhu.filter((a) => a.kieu !== 'sfx').map((a) => [a.id, a.batDau, a.ketThuc]), doanSfxLon(d), tongDaiChuoi(d.chuoi)]);
}

export const duckingDangBat = (d: DuAn): boolean => !!d.amThanh.ducking && d.amPhu.some((a) => a.kieu !== 'sfx');

/** Dựng lại ducking với đoạn lời `loi` theo cấu hình đang lưu. Tắt / lỗi / kết quả trùng đường đang có ⇒ null (không ghi). */
export function chayLaiDucking(d: DuAn, loi: Doan[], thoiLuong = Infinity): DuAn | null {
  const cfg = d.amThanh.ducking;
  if (!cfg || !duckingDangBat(d)) return null;
  const kq = apDung(d, { loai: 'duckingNhac', loi, ...cfg }, thoiLuong);
  if (kq.loi) return null;
  const ky = (x: DuAn) => JSON.stringify([x.amPhu.map((a) => [a.id, a.kfTuDong ?? null]), x.amThanh.giamNhacKhiNoi]);
  return ky(kq.duAn) === ky(d) ? null : kq.duAn;
}

/** Gộp trạng thái tự động vào bước ⌘Z cuối (không thêm bước, không đụng ngăn làm lại). */
export function ghiTuDong(ls: LichSu, moi: DuAn): LichSu {
  return ls.truoc.length ? { ...ls, hienTai: moi } : { ...ls, hienTai: moi, gop: null };
}

export interface CauHinhBoDucking {
  layLs: () => LichSu | null;
  ghiLs: (ls: LichSu) => void;
  /** Phiên trình dựng còn mở (đổi dự án ⇒ false ⇒ bỏ). */
  conMo: () => boolean;
  /** Đo đoạn có lời của bản dựng `d` (giây dựng). null / rỗng ⇒ bỏ lượt. */
  doLoi: (d: DuAn) => Promise<Doan[] | null>;
  thoiLuong?: () => number;
  cau?: () => Cau[];
  /** ms chờ sau thay đổi cuối. */
  cho?: number;
  /** Báo khi đã tự chạy (toast nhẹ). */
  daChay?: (d: DuAn) => void;
}

/** Bộ hẹn giờ: gọi `khiDoi(ls)` mỗi khi lịch sử đổi. Không phụ thuộc React ⇒ test bằng đồng hồ giả. */
export function taoBoDucking(c: CauHinhBoDucking) {
  const cho = c.cho ?? 800;
  let truoc: LichSu | null = null;
  let daGhi: LichSu | null = null;
  let kyKhop: string | null = null;
  let loiDem: { ky: string; loi: Doan[] } | null = null;
  let hen: ReturnType<typeof setTimeout> | null = null;
  let luot = 0;
  let soLanChay = 0;
  const ky = (d: DuAn) => `${chuKyGiong(d, c.cau?.())}\n${chuKyNhac(d)}`;
  const huy = () => { if (hen) clearTimeout(hen); hen = null; luot += 1; };

  async function chay(): Promise<void> {
    hen = null;
    const toi = ++luot;
    const ls = c.layLs();
    if (!ls || !c.conMo() || !duckingDangBat(ls.hienTai)) return;
    const kg = chuKyGiong(ls.hienTai, c.cau?.());
    const kAll = ky(ls.hienTai);
    let loi = loiDem?.ky === kg ? loiDem.loi : null;
    if (!loi) {
      const r = await c.doLoi(ls.hienTai).catch(() => null);
      if (toi !== luot || !r?.length) return;
      loi = r;
      loiDem = { ky: kg, loi };
    }
    const bay = c.layLs();
    // Trong lúc đo đã hoàn tác / đổi lời-nhạc tiếp / đóng dự án ⇒ bỏ (lượt hẹn mới, nếu có, sẽ lo).
    if (!bay || !c.conMo() || bay.sau.length || ky(bay.hienTai) !== kAll) return;
    kyKhop = kAll;
    const moi = chayLaiDucking(bay.hienTai, loi, c.thoiLuong?.() ?? Infinity);
    if (!moi) return;
    const lsMoi = ghiTuDong(bay, moi);
    daGhi = lsMoi;
    truoc = lsMoi;
    soLanChay += 1;
    c.ghiLs(lsMoi);
    c.daChay?.(moi);
  }

  function khiDoi(ls: LichSu | null): void {
    const p = truoc;
    truoc = ls;
    if (!ls || ls === daGhi) return;
    if (!p) { kyKhop = ky(ls.hienTai); return; }
    if (ls.hienTai === p.hienTai) return;
    const laHoanTac = (p.truoc.length > 0 && ls.hienTai === p.truoc[p.truoc.length - 1]) || (p.sau.length > 0 && ls.hienTai === p.sau[0]);
    if (laHoanTac || ls.sau.length || !duckingDangBat(ls.hienTai)) { huy(); kyKhop = ky(ls.hienTai); return; }
    if (ky(ls.hienTai) === kyKhop) return;
    huy();
    hen = setTimeout(() => { void chay(); }, cho);
  }

  return { khiDoi, huy, dangCho: () => hen !== null, soLanChay: () => soLanChay };
}
