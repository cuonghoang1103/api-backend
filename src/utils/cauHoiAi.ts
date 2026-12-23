/**
 * Đọc phần CHỮ client gửi cho các route hỏi AI (gia sư bài học, phòng thi, Code Lab). THUẦN.
 * Cắt trần TRƯỚC mọi phép xử lý khác: body cho tới vài MB, còn regex và prompt thì không nên thấy cỡ đó.
 */

/** Chữ mắt không thấy: điều khiển, định dạng, vùng dùng riêng, chưa gán, và mọi ký tự "mặc định bỏ qua khi hiển thị". Giữ xuống dòng, tab. */
const RE_AN = /(?![\n\t])[\p{C}\p{Default_Ignorable_Code_Point}]/gu;
/** Thực thể số viết ra một ký tự như vậy: nơi hiển thị giải mã ra là nó lại vô hình. */
const RE_THUC_THE_SO = /&#(?:x([0-9a-f]{1,8})|(\d{1,8}));/gi;
const kyTu = (n: number) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '');

export const boKyTuAn = (s: string): string =>
  s.replace(/\r\n?/g, '\n')
    .replace(RE_THUC_THE_SO, (m, hex, thap) => { const c = kyTu(hex ? parseInt(hex, 16) : Number(thap)); return !c || c.replace(RE_AN, '') === '' ? '' : m; })
    .replace(RE_AN, '');

/** Dài hơn mọi trần câu hỏi của các service (1.200–1.500), nên câu quá dài vẫn bị báo "Câu hỏi dài quá" chứ không âm thầm bị cắt. */
const TRAN_CAU_HOI = 8000;
/** Câu hỏi: đúng chuỗi này vừa gửi AI, vừa lưu vào "Câu hỏi thường gặp". */
export const docCauHoi = (v: unknown): string => (typeof v === 'string' ? boKyTuAn(v.slice(0, TRAN_CAU_HOI)).trim() : '');

export interface LuotCu { role: 'user' | 'assistant'; content: string }
/** 12 lượt gần nhất, mỗi lượt ≤ 12.000 ký tự, cả lịch sử ≤ 40.000 (bỏ từ lượt CŨ nhất). Vai khác, khối ảnh, nội dung không phải chữ: bỏ. */
export const TRAN_LICH_SU = { luot: 12, moiLuot: 12_000, tong: 40_000 };
export function docLichSu(v: unknown): LuotCu[] {
  if (!Array.isArray(v)) return [];
  const ra: LuotCu[] = []; let con = TRAN_LICH_SU.tong;
  for (const m of v.slice(-TRAN_LICH_SU.luot).reverse() as Partial<LuotCu>[]) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') continue;
    const content = boKyTuAn(m.content.slice(0, TRAN_LICH_SU.moiLuot)).trim();
    if (!content) continue;
    if (content.length > con) break;
    con -= content.length; ra.unshift({ role: m.role, content });
  }
  while (ra[0]?.role === 'assistant') ra.shift(); // câu trả lời mồ côi: câu hỏi của nó đã bị cắt
  return ra;
}

export interface CauQuizGui { n: number; prompt: string; options: string[]; correctIndexes: number[] }
/** Đề quiz client gửi kèm (bài không có quiz của riêng nó). Không nhận đáp án: máy chủ không kiểm được. */
export function docQuizGui(v: unknown): CauQuizGui[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const chu = (x: unknown, tran: number) => (typeof x === 'string' ? boKyTuAn(x.slice(0, tran)) : '');
  const ra = v.slice(0, 60).filter((q) => q && typeof q === 'object').map((q: Record<string, unknown>, i) => ({
    n: Number.isInteger(q.n) ? q.n as number : i + 1, prompt: chu(q.prompt, 4000),
    options: Array.isArray(q.options) ? q.options.slice(0, 10).map((o) => chu(o, 1000)) : [], correctIndexes: [],
  })).filter((q) => q.prompt);
  return ra.length ? ra : undefined;
}
