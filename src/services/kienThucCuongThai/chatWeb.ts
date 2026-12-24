/**
 * Kiến thức về cuongthai.com cho CuongMini CHAT TRÊN WEB (`ai.service.ts`) — 11/12/2026.
 *
 * Quyết định độ dài (đo 11/12/2026, xem `scripts/eval-cuongmini-kien-thuc.ts` — chế độ mặc định in số đo):
 *   - Bản cốt lõi `tomTatCot()` ~2.400 ký tự (~700–800 token) ⇒ LUÔN kèm, mọi bậc, cả lượt giọng nói. Rẻ, và đủ để
 *     trả lời "Cường là ai", "CT Work có mất phí không", "có app Android không", "báo lỗi ở đâu".
 *   - Bản đầy đủ `kienThucDayDu()` = cốt lõi + chi tiết + hướng dẫn nhanh + danh sách khoá học + bảng giá Pro (DB)
 *     ~12–20 nghìn ký tự trên prod (≈ 4–6 nghìn token, phình theo số khoá). KHÔNG kèm mọi lượt: phần lớn câu hỏi ở
 *     /chat là code/toán/kiến thức chung, trả thêm ~5 nghìn token cho mỗi câu đó là phí; và lớp lùi Groq của bậc mặc
 *     định có trần token/phút thấp — prompt phình là lớp lùi gãy đúng lúc cần nó. Nên chỉ kèm khi câu hỏi (hoặc câu
 *     hỏi ngay trước của người dùng — câu nối tiếp "thế còn Android?") NÓI VỀ trang/sản phẩm/tài khoản/hỗ trợ.
 *     Nhận diện bằng từ khoá trên chữ đã bỏ dấu: rẻ, không gọi model, sai thì chỉ tốn token (nhận thừa) hoặc rơi về
 *     bản cốt lõi (nhận thiếu) — không bao giờ làm hỏng câu trả lời.
 *   - App iOS ⇒ biến thể `boGia` (không giá / cách mua / kênh thanh toán — App Store 3.1.1).
 * Không bao giờ ném: DB hỏng ⇒ `kienThucDayDu` tự lùi phần tĩnh; lỗi lạ ⇒ bản cốt lõi.
 */
import { kienThucDayDu, tomTatCot, type NguonDong } from './index.js';

/** Bỏ dấu + chữ thường + gộp khoảng trắng — để so từ khoá không phụ thuộc gõ có dấu hay không. */
export function boDau(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Câu hỏi nói về trang / sản phẩm / tài khoản / hỗ trợ? (chữ đã bỏ dấu). Danh sách viết hẹp có chủ đích: "lập trình
 * web", "API key", "học React thế nào" là câu kiến thức chung — KHÔNG kéo bản đầy đủ vào.
 */
const HOC_TREN_TRANG = /khoa hoc|\bkhoa\b|academy|luyen phong van|cv builder|lam cv|viet cv|code ?lab|phong thi|de thi|\bexam\b|lo trinh|roadmap|chung chi|\bhoc\b.{0,40}\b(o dau|khoa nao|bat dau|tu dau|tren)\b|\bcourse/;
const SO_CUA_KHOA = /\b(bao nhieu|may) (khoa|bai|chuong|mon)\b|\bky (\d{1,2}|may|nao)\b|\bhow many (courses|lessons|terms)\b|\bterm \d{1,2}\b|\b(which|what) (term|semester)\b/;
const MAU_SAN_PHAM: RegExp[] = [
  // Thương hiệu, chủ trang, sản phẩm
  /cuong ?thai|cuong ?hoang|\bcuong\b|ct ?work|ct ?language|ct ?courses|cuong ?mini|chu trang|\badmin\b|fanpage|\bstudio\b/,
  /\b(web|website|trang|app|ung dung|he thong|nen tang)( web)? (nay|cua ban|cua minh|cua cuong)\b|(tren|o) (web|trang|app|website)\b|^(web|trang|website|app) (co|nay)\b|this (site|website|app)|your (site|website|app)/,
  // Gói, giá, thanh toán
  /\bpro\b|goi (thanh vien|tra phi|nao)|\bgia\b.{0,20}(bao nhieu|the nao|ra sao|nhieu)|bao nhieu tien|mat phi|mien phi|tra phi|\bphi\b|thanh toan|chuyen khoan|payos|vi diem|nap (tien|diem)|gia han|hoan tien|\bmua\b.{0,20}(goi|khoa|o dau|the nao|duoc|bang)|\bmua (pro |goi )?(o )?(dau|tren (web|app)|trong app)\b|\bshop\b|\bprice|pricing|\bcost|\bfree\b|subscription|refund|\bpay(ment)?\b/,
  // Tài khoản
  /dang ky|dang nhap|mat khau|tai khoan|xoa (tai khoan|tk)|\botp\b|ma xac (thuc|nhan)|xac thuc email|sign ?up|log ?in|password|account/,
  // App, nền tảng, công cụ
  /\bapp\b|ung dung|tai (app|ve|ung dung)|android|\bios\b|iphone|ipad|app ?store|desktop|may tinh.{0,15}(app|ung dung|cai)|extension|vs ?code|cursor|\bcli\b|key terminal|llm-key|kiem tra key|download/,
  // Học trên trang
  HOC_TREN_TRANG,
  // Con số của khoá học: "kỳ 5 có những môn nào", "how many courses"
  SO_CUA_KHOA,
  // Hỗ trợ, chính sách, riêng tư
  /bao loi|gop y|ho tro|lien he|messenger|khong vao duoc|loi (web|trang|app|dang nhap|thanh toan)|quyen rieng tu|du lieu (ca nhan|cua (toi|minh|em))|chinh sach|dieu khoan|privacy|support|contact|report (a )?bug|feedback/,
];

/** `boHoc`: lời dặn đã có bản đồ web và mục lục thì câu chỉ hỏi về khoá, bài, đề không cần bản chi tiết ~10.000 ký tự nữa. */
export function cauHoiVeSanPham(cau: string, boHoc = false): boolean {
  const t = boDau(cau);
  if (!t) return false;
  return MAU_SAN_PHAM.some((m) => !(boHoc && (m === HOC_TREN_TRANG || m === SO_CUA_KHOA)) && m.test(t));
}

export interface KetQuaKienThucChat {
  /** Khối chữ đưa vào system prompt (rỗng chỉ khi lỗi lạ tới mức không dựng nổi bản cốt lõi — thực tế không xảy ra). */
  chu: string;
  /** true = bản đầy đủ (có chi tiết + hướng dẫn nhanh + phần động). */
  dayDu: boolean;
}

/**
 * Kiến thức cho MỘT lượt chat web. `history` = lượt trước (mới nhất cuối) — chỉ đọc câu NGƯỜI DÙNG gần nhất để bắt câu
 * nối tiếp. Không bao giờ ném.
 */
export async function kienThucChoChat(o: {
  message: string;
  history?: Array<{ role: string; content: unknown }>;
  appIos?: boolean;
  /** Chỉ cho test/eval: thay nguồn DB. */
  nguon?: NguonDong;
  /** Ép bản đầy đủ (eval đo kích thước). */
  epDayDu?: boolean;
  /** Danh sách khoá đã nằm trong bản đồ web. */
  boKhoa?: boolean;
}): Promise<KetQuaKienThucChat> {
  const boGia = !!o.appIos;
  try {
    const truoc = [...(o.history ?? [])].reverse().find((h) => h.role === 'user' && typeof h.content === 'string');
    const veSanPham = o.epDayDu || cauHoiVeSanPham(o.message, o.boKhoa) || (truoc ? cauHoiVeSanPham(String(truoc.content), o.boKhoa) : false);
    if (!veSanPham) return { chu: tomTatCot({ boGia }), dayDu: false };
    return { chu: await kienThucDayDu({ boGia, nguon: o.nguon, boKhoa: o.boKhoa }), dayDu: true };
  } catch {
    try { return { chu: tomTatCot({ boGia }), dayDu: false }; } catch { return { chu: '', dayDu: false }; }
  }
}
