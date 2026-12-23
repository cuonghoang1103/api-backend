/**
 * ============================================================
 * NGỮ CẢNH TRANG cho CuongMini — phần THUẦN (không DOM, không React)
 * ============================================================
 *
 * Lỗi gốc CUONGMINITRANG2112 (docs/so-loi.md): ở `/simulation?scenario=oop-pillars&view=encap` gõ "phần này mình chưa
 * hiểu" ⇒ CuongMini hỏi lại "Bạn chưa rõ phần nào?" — khung chat không gửi một chữ nào về trang.
 *
 * Kiến trúc (một lớp dùng chung, không chép theo từng trang):
 *   • Trang đăng ký thứ đang hiện bằng `useNguCanhTrang({...})` (`store/nguCanhTrangStore.ts`).
 *   • Trang chưa đăng ký ⇒ `lib/nguCanhTrangDom.ts` tự trích tiêu đề + H1/H2 + đoạn chữ đang hiện trong khung nhìn.
 *   • `ChatModal` đọc ngữ cảnh MỚI NHẤT lúc bấm Gửi, gửi trường `nguCanhTrang` lên `/api/v1/ai/chat`; máy chủ kiểm
 *     lại bằng zod + cắt + bọc thành khối DỮ LIỆU (`src/services/troLy/nguCanhTrang.ts`).
 *
 * File này giữ các luật thuần để test được: trần, cắt, nhãn chip, gợi ý nhanh theo loại trang, đường dẫn nào là trang
 * học (panel bên phải) và đường dẫn nào là phòng thi (không trích nội dung).
 * Test: `npx tsx --test frontend/src/lib/nguCanhTrang.test.ts`.
 *
 * ⚠️ Trần ở đây KHỚP (hoặc nhỏ hơn) trần máy chủ — máy chủ vẫn cắt lại, đây chỉ để khỏi gửi thừa.
 */

export type LoaiTrang =
  | 'mo-phong' | 'thuat-toan' | 'bai-hoc' | 'roadmap' | 'code-lab' | 'academy'
  | 'luyen-thi' | 'thi-that' | 'ngon-ngu' | 'bai-viet' | 'trang';

export interface NguCanhTrang {
  loai: LoaiTrang;
  /** Tiêu đề ngắn của thứ đang xem — hiện trên chip "📍 Đang xem: …". */
  tieuDe: string;
  /** Đường dẫn (pathname + query) lúc gửi. */
  duongDan?: string;
  /** Vị trí: khoá › chương › bài, lộ trình › giai đoạn › bước… */
  muc?: string[];
  /** Bước / đoạn / slide ĐANG hiện, kèm mô tả. */
  buoc?: string;
  /** Chữ chính đang hiện (bài đọc, đề bài…). */
  noiDung?: string;
  /** Đoạn người dùng vừa bôi đen trên trang. */
  doanChon?: string;
  code?: { ngonNgu?: string; ma: string; dongDangChay?: number };
  /** Kết quả chạy / test / lỗi gần nhất. */
  ketQua?: string;
  ngonNguTrang?: 'vi' | 'en';
  /** Phòng thi tính giờ: KHÔNG gửi nội dung (chỉ tiêu đề + đường dẫn). */
  chan?: boolean;
}

export const TRAN = {
  tieuDe: 200,
  duongDan: 300,
  muc: 8,
  mucMoi: 160,
  buoc: 1500,
  noiDung: 6000,
  doanChon: 1500,
  code: 4000,
  ketQua: 2000,
} as const;
export const TRAN_TONG = 10_000;
export const DAU_CAT = ' …[đã cắt bớt]';

/** Cắt về ≤ n ký tự, có dấu cắt. */
export function catChu(s: string | undefined | null, n: number): string {
  const t = (s ?? '').trim();
  if (t.length <= n) return t;
  return t.slice(0, Math.max(0, n - DAU_CAT.length)).trimEnd() + DAU_CAT;
}

/** Gộp khoảng trắng trong một dòng (tiêu đề, mục). */
const motDong = (s: string | undefined | null) => (s ?? '').replace(/\s+/g, ' ').trim();

/**
 * Chuẩn hoá trước khi gửi: cắt từng trường, bỏ trường rỗng, trần tổng. Phòng thi ⇒ chỉ còn tiêu đề + đường dẫn.
 * Trả `null` nếu không còn gì dùng được.
 */
export function chuanHoaNguCanh(nc: NguCanhTrang | null | undefined): NguCanhTrang | null {
  if (!nc) return null;
  const out: NguCanhTrang = { loai: nc.loai, tieuDe: catChu(motDong(nc.tieuDe), TRAN.tieuDe) };
  const dd = catChu(motDong(nc.duongDan), TRAN.duongDan);
  if (dd) out.duongDan = dd;
  if (nc.chan || nc.loai === 'thi-that') return { ...out, loai: 'thi-that', chan: true };
  const muc = (nc.muc ?? []).map((m) => catChu(motDong(m), TRAN.mucMoi)).filter(Boolean).slice(0, TRAN.muc);
  if (muc.length) out.muc = muc;
  for (const k of ['buoc', 'noiDung', 'doanChon', 'ketQua'] as const) {
    const v = catChu(nc[k], TRAN[k]);
    if (v) out[k] = v;
  }
  if (nc.code?.ma?.trim()) {
    out.code = { ma: catChu(nc.code.ma.replace(/\s+$/, ''), TRAN.code) };
    if (nc.code.ngonNgu) out.code.ngonNgu = nc.code.ngonNgu.slice(0, 30);
    if (nc.code.dongDangChay && nc.code.dongDangChay > 0) out.code.dongDangChay = Math.floor(nc.code.dongDangChay);
  }
  if (nc.ngonNguTrang) out.ngonNguTrang = nc.ngonNguTrang;
  // Trần tổng — cắt nội dung trước (thường dài nhất, ít "đúng chỗ" nhất), rồi code, kết quả.
  const tong = () => out.tieuDe.length + (out.duongDan?.length ?? 0) + (out.muc ?? []).join('').length + (out.buoc?.length ?? 0)
    + (out.noiDung?.length ?? 0) + (out.doanChon?.length ?? 0) + (out.code?.ma.length ?? 0) + (out.ketQua?.length ?? 0);
  for (const k of ['noiDung', 'code', 'ketQua', 'doanChon'] as const) {
    const du = tong() - TRAN_TONG;
    if (du <= 0) break;
    if (k === 'code') { if (out.code) out.code.ma = catChu(out.code.ma, Math.max(200, out.code.ma.length - du)); }
    else if (out[k]) out[k] = catChu(out[k], Math.max(200, out[k]!.length - du));
  }
  if (!out.tieuDe && !out.noiDung && !out.buoc && !out.code && !out.doanChon) return null;
  return out;
}

/** Nhãn chip "📍 Đang xem: …" — ngắn, một dòng. */
export function nhanChip(nc: NguCanhTrang | null | undefined, en = false): string {
  if (!nc) return '';
  const ten = nc.tieuDe || (en ? 'this page' : 'trang này');
  const phu = nc.buoc ? motDong(nc.buoc).split(/[\n—:]/)[0].trim() : '';
  const s = phu && !ten.includes(phu) ? `${ten} · ${phu}` : ten;
  return s.length > 90 ? `${s.slice(0, 88)}…` : s;
}

/** Gợi ý câu hỏi nhanh theo loại trang (song ngữ). */
export function goiYNhanh(loai: LoaiTrang, en = false): string[] {
  const vi: Record<LoaiTrang, string[]> = {
    'mo-phong': ['Giải thích bước này', 'Cho ví dụ đời thường', 'Code ở bước này chạy thế nào?', 'Bước tiếp theo sẽ xảy ra gì?'],
    'thuat-toan': ['Giải thích bước này', 'Vì sao thuật toán làm vậy?', 'Độ phức tạp là bao nhiêu?', 'Cho ví dụ khác'],
    'bai-hoc': ['Giải thích đoạn này', 'Tóm tắt bài này', 'Cho ví dụ khác', 'Hỏi mình 3 câu kiểm tra'],
    roadmap: ['Giải thích bước này', 'Học bước này mất bao lâu?', 'Cần biết gì trước?', 'Cho bài tập nhỏ để luyện'],
    'code-lab': ['Gợi ý hướng làm (chưa lộ đáp án)', 'Vì sao code lỗi?', 'Giải thích đề bài', 'Code của mình còn sai gì?'],
    academy: ['Môn này học gì?', 'Tóm tắt phần này', 'Cho ví dụ dễ hiểu', 'Nên học theo thứ tự nào?'],
    'luyen-thi': ['Giải thích câu này', 'Vì sao đáp án đó đúng?', 'Kiến thức nền của câu này', 'Mẹo nhớ'],
    'thi-that': [],
    'ngon-ngu': ['Giải thích ngữ pháp này', 'Cho thêm ví dụ câu', 'Đọc thế nào?', 'Hỏi mình vài câu luyện'],
    'bai-viet': ['Tóm tắt bài này', 'Giải thích đoạn này', 'Ý chính là gì?', 'Áp dụng thực tế thế nào?'],
    trang: ['Trang này dùng để làm gì?', 'Tóm tắt nội dung đang xem'],
  };
  const enMap: Record<LoaiTrang, string[]> = {
    'mo-phong': ['Explain this step', 'Give a real-life example', 'How does the code here run?', 'What happens next?'],
    'thuat-toan': ['Explain this step', 'Why does the algorithm do this?', 'What is the complexity?', 'Another example'],
    'bai-hoc': ['Explain this part', 'Summarise this lesson', 'Another example', 'Quiz me with 3 questions'],
    roadmap: ['Explain this step', 'How long does this take?', 'What should I know first?', 'Give me a small exercise'],
    'code-lab': ['Hint (no spoilers)', 'Why does my code fail?', 'Explain the task', 'What is still wrong in my code?'],
    academy: ['What does this subject cover?', 'Summarise this part', 'Simple example', 'What order should I study?'],
    'luyen-thi': ['Explain this question', 'Why is that answer right?', 'Background knowledge', 'Memory tip'],
    'thi-that': [],
    'ngon-ngu': ['Explain this grammar', 'More example sentences', 'How is it pronounced?', 'Quiz me'],
    'bai-viet': ['Summarise this article', 'Explain this part', 'Key ideas?', 'How to apply it?'],
    trang: ['What is this page for?', 'Summarise what I am viewing'],
  };
  return (en ? enMap : vi)[loai] ?? [];
}

/** Câu điền sẵn khi bấm nút "Hỏi về bước/đoạn này" của trang học. */
export function cauHoiVeBuoc(loai: LoaiTrang, en = false): string {
  if (en) return loai === 'code-lab' ? 'Help me with this exercise: ' : loai === 'bai-viet' || loai === 'bai-hoc' ? 'Explain this part: ' : 'Explain this step: ';
  return loai === 'code-lab' ? 'Giúp mình bài này: ' : loai === 'bai-viet' || loai === 'bai-hoc' ? 'Giải thích giúp mình đoạn này: ' : 'Giải thích giúp mình bước này: ';
}

/** Loại trang đoán theo đường dẫn — dùng cho ngữ cảnh mặc định (trang chưa đăng ký). */
export function loaiTheoDuongDan(path: string): LoaiTrang {
  const p = path.split('?')[0] || '/';
  if (/^\/simulation(\/|$)/.test(p)) return 'mo-phong';
  if (/^\/algorithms(\/|$)/.test(p)) return 'thuat-toan';
  if (/^\/courses\/[^/]+\/learn/.test(p) || /^\/ct-courses\//.test(p)) return 'bai-hoc';
  if (/^\/roadmap\/[^/]+/.test(p)) return 'roadmap';
  if (/^\/code-lab\/[^/]+\/[^/]+/.test(p)) return 'code-lab';
  if (/^\/academy(\/|$)/.test(p)) return 'academy';
  if (laTrangThi(p)) return 'thi-that';
  if (/^\/exam\/attempt\//.test(p)) return 'luyen-thi';
  if (/^\/(language|ielts|jp|ch)(\/|$)/.test(p)) return 'ngon-ngu';
  if (/^\/(blog|tech-trends|exp-hub|books|forum)\/.+/.test(p) || /^\/courses\/[^/]+$/.test(p)) return 'bai-viet';
  return 'trang';
}

/**
 * Phòng thi (đề tính giờ / thi thử FE-PE): ngữ cảnh mặc định KHÔNG trích chữ trên trang. Phòng ôn cùng CuongMini
 * (không tính giờ) tự đăng ký ngữ cảnh giàu trong `ExamRoomClient` khi `aiAssisted`.
 * `/exam/attempt/<id>` là trang XEM LẠI sau khi nộp, `/exam/<mã môn>` là trang môn — không chặn.
 */
export function laTrangThi(path: string): boolean {
  const p = path.split('?')[0] || '/';
  return /^\/exam\/(\d+|phong|mo-phong)(\/|$)/.test(p) || /\/ielts\/thi-may$/.test(p);
}

/**
 * Trang mở CuongMini thành PANEL BÊN PHẢI (≥1024px) thay vì khung nổi + nền mờ — người học cần vừa nhìn bước/
 * slide/code vừa hỏi. Trước 21/12 chỉ có `/algorithms`.
 */
export function laTrangPanelBen(path: string): boolean {
  const l = loaiTheoDuongDan(path);
  return l !== 'trang' && l !== 'thi-that';
}

/** Bản CHỮ của ngữ cảnh — đường lùi khi khung nổi không mở được và phải sang `/chat` (trang đó không gửi trường riêng). */
export function nguCanhThanhChu(nc: NguCanhTrang | null, en = false): string {
  const c = chuanHoaNguCanh(nc);
  if (!c || c.chan) return '';
  const d: string[] = [en ? `I'm on cuongthai.com — ${c.tieuDe}${c.duongDan ? ` (${c.duongDan})` : ''}.` : `Mình đang ở cuongthai.com — ${c.tieuDe}${c.duongDan ? ` (${c.duongDan})` : ''}.`];
  if (c.muc?.length) d.push(c.muc.join(' › '));
  if (c.buoc) d.push(c.buoc);
  if (c.code) d.push('```' + (c.code.ngonNgu ?? '') + '\n' + catChu(c.code.ma, 1500) + '\n```');
  if (c.ketQua) d.push(catChu(c.ketQua, 600));
  if (!c.buoc && c.noiDung) d.push(catChu(c.noiDung, 900));
  return catChu(d.join('\n'), 2400);
}
