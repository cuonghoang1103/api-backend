/**
 * Khoá theo mục giữa CỬA SỔ CHÍNH và việc NỀN (cửa sổ ẩn của hàng đợi đêm / EX hằng ngày) — CHEO.
 *
 * Hai trình dựng cùng mở một mục thì mỗi bên giữ bản dự án nạp lúc mở, lần lưu sau thắng ⇒ mất câm sửa đổi của bên
 * kia (đo thật: mở mục EX vừa tạo trong lúc việc đêm chạy, sửa một chữ ⇒ tiêu đề / lower third / khung 16:9 việc đêm
 * vừa dựng biến mất). Quy tắc:
 *  - Việc nền chỉ chạy trên mục KHÔNG mở ở cửa sổ chính (chờ, hết hạn thì bỏ qua và báo), rồi GIỮ mục tới khi xong.
 *  - Mục đang bị giữ ⇒ cửa sổ chính mở CHỈ ĐỌC (`MoDuAn.chiDoc`) và main TỪ CHỐI lưu từ cửa sổ chính (chốt thứ hai,
 *    phòng khi trình dựng đã mở trước lúc việc nền giữ mục).
 * Module thuần (không electron) để test.
 */

const giu = new Map<string, string>();

export const loiMucNen = (moTa: string): string =>
  `Hàng đợi đêm đang xử lý mục này (${moTa}) — trình dựng mở CHỈ ĐỌC để hai bên không ghi đè nhau. Đợi việc đêm xong rồi đóng và mở lại mục.`;
export const loiMucDangMo = (): string =>
  'Mục đang mở trong trình dựng — việc đêm bỏ qua mục này để không ghi đè sửa đổi của bạn. Đóng mục rồi chạy lại.';

/** Việc nền giữ mục; trả hàm nhả (gọi nhiều lần vô hại). */
export function giuMucNen(mucId: string, moTa: string): () => void {
  if (giu.has(mucId)) throw new Error(`Mục đang có việc nền khác (${giu.get(mucId)}).`);
  giu.set(mucId, moTa);
  let da = false;
  return () => { if (!da) { da = true; giu.delete(mucId); } };
}

/** Mô tả việc nền đang giữ mục (null = rảnh). */
export const viecNenCua = (mucId: string): string | null => giu.get(mucId) ?? null;

/** Lưu dự án: cửa sổ CHÍNH ghi vào mục việc nền đang giữ ⇒ câu lỗi; còn lại null (cho ghi). */
export function kiemGhiDuAn(mucId: string, tuCuaSoChinh: boolean): string | null {
  const v = viecNenCua(mucId);
  return v && tuCuaSoChinh ? loiMucNen(v) : null;
}

/** Đợi tới khi cửa sổ chính KHÔNG mở `mucId` (tối đa `hetMs`). true = rảnh. */
export async function choMucRanh(mucId: string, dangMo: () => string | null, hetMs = 10 * 60_000, buocMs = 2000,
  ngu: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms))): Promise<boolean> {
  const den = Date.now() + hetMs;
  for (;;) {
    if (dangMo() !== mucId) return true;
    if (Date.now() >= den) return false;
    await ngu(Math.min(buocMs, Math.max(1, den - Date.now())));
  }
}
