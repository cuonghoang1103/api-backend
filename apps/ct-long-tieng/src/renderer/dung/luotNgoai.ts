/**
 * Gộp ⌘Z cho lời gọi công cụ đến TỪ MCP (Claude Code ngoài app, H3). Trợ lý trong app đặt khoá lượt `luot:ai-…` cho
 * cả một câu hỏi; Claude Code ở terminal thì không có ranh giới lượt ⇒ trước đây mỗi lời gọi là một bước ⌘Z riêng
 * ("chèn tiếng cười chỗ vấp" = 5 bước). Ở đây: các lời gọi liền nhau (cách nhau ≤ NGHI_MS, hoặc còn lời gọi đang chạy)
 * chung MỘT khoá lượt ⇒ một bước ⌘Z. Đang có lượt của Trợ lý trong app thì giữ nguyên khoá của nó.
 */
import { TIEN_TO_LUOT } from '../../shared/lenh';

type Goi = (ten: string, ts: unknown) => Promise<{ ketQua?: unknown; loi?: string }>;
/** Khoá lượt hiện hành của troLyCongCu (layLuotGop / datLuotGop) — truyền vào để test không phải nạp renderer. */
export interface KhoaLuot { lay: () => string | null; dat: (k: string | null) => void }

export const NGHI_MS = 90_000;

export function taoGopLuotNgoai(goi: Goi, { lay: layLuotGop, dat: datLuotGop }: KhoaLuot, bayGio: () => number = Date.now): Goi {
  let khoa: string | null = null;
  let xongLuc = 0;
  let dangChay = 0;
  return async (ten, ts) => {
    const cu = layLuotGop();
    if (cu && cu !== khoa) return goi(ten, ts); // lượt của Trợ lý trong app
    if (!khoa || (dangChay === 0 && bayGio() - xongLuc > NGHI_MS)) khoa = `${TIEN_TO_LUOT}mcp-${bayGio()}`;
    const cua = khoa;
    dangChay++;
    datLuotGop(cua);
    try {
      return await goi(ten, ts);
    } finally {
      dangChay--;
      xongLuc = bayGio();
      if (dangChay === 0 && layLuotGop() === cua) datLuotGop(null);
    }
  };
}
