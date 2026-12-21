/**
 * 💾 Lưu hội thoại gia sư theo TỪNG trang bài (21/12/2026 — mục 87).
 *
 * Trước đây hội thoại chỉ nằm trong state React: đóng/mở khung vẫn còn, nhưng Cmd-R, mất mạng rồi tải lại
 * hay chuyển bài là mất sạch câu hỏi lẫn câu trả lời. Nay mỗi trang (khoá + bài/buổi) giữ ≤ 30 lượt gần nhất
 * trong localStorage của TRÌNH DUYỆT NÀY (không đồng bộ giữa thiết bị — giao diện nói rõ điều đó), hết hạn
 * sau 14 ngày. Lượt đang soạn dở lúc tải lại ⇒ đánh dấu "bị gián đoạn" kèm nút Hỏi lại (giữ nguyên câu hỏi).
 *
 * Hàm thuần + kho truyền vào ⇒ kiểm được bằng `node --test` (lichSuGiaSu.test.ts).
 */
import type { TutorAsk } from './tutorContext';

export type LuotGiaSu = {
  /** Mã lượt — để câu trả lời về muộn vá đúng lượt (không vá "lượt cuối" của trang khác). */
  id?: string;
  q: string;
  a: string | null;
  err?: string;
  /** Câu hỏi gốc — để "Hỏi lại" khi lỗi / bị gián đoạn. */
  ask?: TutorAsk;
  /** Lượt được khôi phục từ lần mở trước (hiện nhãn nhỏ). */
  cu?: boolean;
};

type Kho = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const TOI_DA_LUOT = 30;
const HAN_MS = 14 * 24 * 3600 * 1000;
const TOI_DA_CHU = 8000;
export const LOI_GIAN_DOAN = 'Câu trả lời bị gián đoạn (trang đã tải lại hoặc mất mạng giữa chừng).';

export const khoaLichSu = (stage: string, viewKey: string) => `sachhoc:gia-su:${stage}:${viewKey}`;

function khoHienTai(): Kho | null {
  try { return typeof window === 'undefined' ? null : window.localStorage; } catch { return null; }
}

/** Đọc lịch sử một trang. Lượt đang soạn dở (a = null, chưa lỗi) ⇒ đổi thành lỗi "bị gián đoạn". */
export function docLichSu(khoa: string, kho: Kho | null = khoHienTai(), bayGio = Date.now()): LuotGiaSu[] {
  if (!kho) return [];
  try {
    const raw = kho.getItem(khoa);
    if (!raw) return [];
    const j = JSON.parse(raw) as { t?: number; turns?: unknown };
    if (!j || typeof j.t !== 'number' || bayGio - j.t > HAN_MS || !Array.isArray(j.turns)) { kho.removeItem(khoa); return []; }
    return j.turns
      .filter((x): x is LuotGiaSu => !!x && typeof (x as LuotGiaSu).q === 'string')
      .slice(-TOI_DA_LUOT)
      .map((x) => ({
        ...x,
        cu: true,
        ...(x.a === null && !x.err ? { err: LOI_GIAN_DOAN } : {}),
      }));
  } catch {
    return [];
  }
}

/** Ghi lịch sử một trang (rỗng ⇒ xoá khoá). Cắt câu trả lời quá dài để không làm đầy bộ nhớ trình duyệt. */
export function ghiLichSu(khoa: string, turns: LuotGiaSu[], kho: Kho | null = khoHienTai(), bayGio = Date.now()): void {
  if (!kho) return;
  try {
    if (!turns.length) { kho.removeItem(khoa); return; }
    const gon = turns.slice(-TOI_DA_LUOT).map(({ cu: _cu, ...x }) => ({ ...x, ...(x.a && x.a.length > TOI_DA_CHU ? { a: `${x.a.slice(0, TOI_DA_CHU)}…` } : {}) }));
    kho.setItem(khoa, JSON.stringify({ t: bayGio, turns: gon }));
  } catch { /* đầy bộ nhớ / chế độ riêng tư: bỏ qua, hội thoại vẫn còn trong phiên */ }
}

/** Vá đúng lượt `id` (câu trả lời về / lỗi). Không thấy id ⇒ giữ nguyên. */
export function vaLuot(turns: LuotGiaSu[], id: string, patch: Partial<LuotGiaSu>): LuotGiaSu[] {
  return turns.map((x) => (x.id === id ? { ...x, ...patch } : x));
}
