/**
 * MỘT bản dự án đang mở cho mỗi mục (P0 21/12 — "Tự cắt theo nhịp" luôn báo "Chưa có đoạn con").
 *
 * Trước đây màn "Xem bản gốc" (TrinhPhat) tự đọc dự án TỪ ĐĨA, thêm đoạn con / sao / mốc rồi ghi lại đĩa — trong khi
 * trình dựng (TrinhDung) vẫn mở cùng mục với bản trong bộ nhớ (lịch sử undo) KHÔNG biết gì về thay đổi đó:
 *   1. quay về Dựng ⇒ `catTheoNhip` chạy trên bản trình dựng ⇒ `doanCon` rỗng ⇒ "Chưa có đoạn con";
 *   2. lần tự lưu kế tiếp của trình dựng (0,7 s sau bất kỳ sửa nào, vd "Bắt nhịp") GHI ĐÈ tệp ⇒ đoạn con vừa tạo MẤT
 *      (người dùng phải "tạo lại đoạn" sau khi mở lại dự án — đúng như báo cáo).
 * Nay trình dựng đăng ký bản đang mở ở đây; màn xem nguồn thấy mục đang mở trong trình dựng thì chạy lệnh QUA trình dựng
 * (cùng lịch sử, cùng tự lưu) — chỉ còn một bản dữ liệu. Không có trình dựng nào mở mục đó ⇒ đọc/ghi đĩa như cũ.
 * Hàm thuần (không React) để test được (`duAnDangMo.test.ts`).
 */
import { chuanHoaDuAn, duAnMoi, type DuAn } from '../shared/duAn';
import { apDung, type KetQuaLenh, type Lenh } from '../shared/lenh';

export interface CuaDuAnMo {
  mucId: string;
  /** Bản hiện tại của trình dựng (null = chưa nạp xong). */
  lay: () => DuAn | null;
  /** Chạy lệnh qua lịch sử của trình dựng (ghi undo, tự lưu). */
  chay: (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;
}

const dangMo = new Map<string, CuaDuAnMo>();

/** Trình dựng gọi khi mở mục; trả hàm huỷ đăng ký (gọi khi đóng / đổi mục). */
export function dangKyDuAnMo(c: CuaDuAnMo): () => void {
  dangMo.set(c.mucId, c);
  return () => { if (dangMo.get(c.mucId) === c) dangMo.delete(c.mucId); };
}

/** Cửa của mục đang mở trong trình dựng VÀ đã nạp xong; không có ⇒ null. */
export function duAnMo(mucId: string): CuaDuAnMo | null {
  const c = dangMo.get(mucId);
  return c && c.lay() ? c : null;
}

/** Màn xem nguồn nạp dự án: ưu tiên bản đang mở trong trình dựng, không có mới đọc đĩa. */
export async function napDuAnNguon(
  mucId: string,
  docDia: (id: string) => Promise<{ duAn: unknown; thoiLuong?: number | null }>,
): Promise<DuAn> {
  const c = duAnMo(mucId);
  if (c) return c.lay()!;
  const r = await docDia(mucId);
  return r.duAn ? chuanHoaDuAn(r.duAn, r.thoiLuong ?? 0) : duAnMoi(r.thoiLuong ?? 0);
}

let demGop = 0;

/**
 * Chạy một (hoặc chuỗi) lệnh từ màn xem nguồn. Mục đang mở trong trình dựng ⇒ qua trình dựng (chuỗi lệnh gộp MỘT bước
 * ⌘Z; lỗi giữa chừng ⇒ hoàn lại phần đã áp không được — xem ghi chú), KHÔNG ghi đĩa (trình dựng tự lưu). Không ⇒ áp trên
 * `banTam` rồi ghi đĩa như trước.
 */
export async function chayLenhNguon(
  mucId: string,
  lenh: Lenh | Lenh[],
  banTam: DuAn,
  thoiLuong: number,
  ghiDia: (id: string, d: DuAn) => Promise<{ ok: boolean; loi?: string }>,
): Promise<{ duAn: DuAn; loi?: string; quaTrinhDung: boolean }> {
  const ds = Array.isArray(lenh) ? lenh : [lenh];
  const c = duAnMo(mucId);
  if (c) {
    // Kiểm cả chuỗi trên bản sao trước ⇒ lỗi ở lệnh 2 không để lại lệnh 1 đã áp nửa chừng trong lịch sử.
    let thu = c.lay()!;
    for (const l of ds) { const r = apDung(thu, l, thoiLuong || Infinity); if (r.loi) return { duAn: c.lay()!, loi: r.loi, quaTrinhDung: true }; thu = r.duAn; }
    const khoa = `xem-nguon-${(demGop += 1)}`;
    for (const l of ds) { const r = c.chay(l, khoa); if (r.loi) return { duAn: c.lay()!, loi: r.loi, quaTrinhDung: true }; }
    return { duAn: c.lay()!, quaTrinhDung: true };
  }
  let d = banTam;
  for (const l of ds) { const r = apDung(d, l, thoiLuong || Infinity); if (r.loi) return { duAn: banTam, loi: r.loi, quaTrinhDung: false }; d = r.duAn; }
  const g = await ghiDia(mucId, d);
  return g.ok ? { duAn: d, quaTrinhDung: false } : { duAn: d, loi: g.loi ?? 'Không lưu được dự án.', quaTrinhDung: false };
}
