/**
 * Chia một bài thành từng TRANG NHỎ để lật (vỏ trang bài học mới, 22/12/2026). Hàm THUẦN: không đổi, không bỏ, không đảo
 * khối nào — nối mọi trang lại phải ra đúng danh sách khối ban đầu (tiêu đề `h` thành tên trang, giữ nguyên chữ ở `tieuDe`).
 *
 * Quy tắc (Thiet-ke-tieng-Anh.md › "Quy tắc chia trang"; tiếng Trung dùng chung):
 *  1. Gặp tiêu đề `h` ⇒ trang mới.
 *  2. Gặp sơ đồ khi trang đã có từ 4 khối ⇒ trang mới.
 *  3. Bài luyện đứng sau từ 3 khối bài giảng ⇒ trang riêng "Luyện: …". Bài không có tiêu đề nào (bài tập cuối ngày) thì
 *     mỗi bài luyện một trang.
 *  4. Bài nghe / bài đọc và câu hỏi của nó KHÔNG BAO GIỜ tách trang: từ lúc gặp bài nghe tới hết loạt câu hỏi đi liền sau
 *     nó thì quy tắc 2, 3 tạm nghỉ. Nhiều bài đặt "Questions 1–5" thành một tiêu đề riêng ngay sau bài nghe/đọc: tiêu đề
 *     đó nằm lại cùng trang.
 */
import type { Block } from '../types';

export type Trang = {
  /** Tên gọn cho mục lục và nút "Lật sang". */
  ten: string;
  /** Tiêu đề nguyên văn (khối `h` đã mở trang này) — null khi trang mở bằng sơ đồ / bài luyện, vốn tự có tên. */
  tieuDe: string | null;
  blocks: Block[];
  /** Vị trí của từng khối trong bài gốc — để gắn video theo mục, nhảy tới đúng chỗ. */
  viTri: number[];
  /** Vị trí khối `h` của trang trong bài gốc; null khi không có. */
  viTriH: number | null;
};

const LUYEN = new Set<Block['t']>(['quiz', 'mcq', 'dictation', 'build', 'readkanji', 'write', 'phatam', 'essay', 'speak', 'luyenCau', 'giayViet', 'nganHang', 'thiNoiAi']);
const NGUON = new Set<Block['t']>(['listen', 'passage']);
export const laBaiLuyen = (b: Block) => LUYEN.has(b.t);
export const laNguon = (b: Block) => NGUON.has(b.t);

/** Bỏ markup, số thứ tự và biểu tượng đứng đầu: "2. Thì **hiện tại**" → "Thì hiện tại". */
export function tenGon(t: string): string {
  const x = t
    .replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1')
    .replace(/\*\*|==|~~/g, '')
    .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '')
    .replace(/^(?:\d+[a-z]?[.)]|[①-⑳])\s*/, '')
    .trim();
  return x ? x[0].toUpperCase() + x.slice(1) : 'Trang';
}

function tenKhoi(b: Block): string {
  const t = 'title' in b && typeof b.title === 'string' ? b.title : '';
  if (!laBaiLuyen(b)) return t ? tenGon(t) : 'Sơ đồ';
  const x = tenGon(t || (b.t === 'dictation' ? 'Nghe và chép lại' : b.t === 'phatam' ? 'Phát âm' : 'Bài tập'))
    .replace(/^Luyện nhanh mục \d+\s*[—–-]\s*/i, '');
  return /^(luyện|kiểm tra|bài|questions?\b|[ivx]+\.)/i.test(x) ? x : `Luyện: ${x}`;
}

export function chiaTrang(blocks: readonly Block[], tenDau = 'Mở đầu'): Trang[] {
  const coH = blocks.some((b) => b.t === 'h');
  const ra: Trang[] = [];
  let c: Trang = { ten: tenDau, tieuDe: null, blocks: [], viTri: [], viTriH: null };
  /** Số khối bài giảng kể từ đầu trang hoặc từ bài luyện gần nhất. */
  let giang = 0;
  /** Đã có bài nghe/đọc trong trang mà loạt câu hỏi của nó chưa kết thúc. */
  let choHoi = false;
  let truocLaLuyen = false;
  const dong = () => { if (c.blocks.length || c.tieuDe !== null) ra.push(c); };
  const mo = (ten: string, tieuDe: string | null, viTriH: number | null) => {
    dong();
    c = { ten, tieuDe, blocks: [], viTri: [], viTriH };
    giang = 0; choHoi = false; truocLaLuyen = false;
  };

  blocks.forEach((b, i) => {
    if (b.t === 'h') {
      // Hai tiêu đề liền nhau: tiêu đề sau nằm trong trang của tiêu đề trước, không đẻ ra trang rỗng.
      const lienTruoc = c.tieuDe !== null && c.blocks.length === 0;
      const cauHoiCuaNguon = /^questions?\b/i.test(tenGon(b.text)) && c.blocks.some(laNguon);
      if (!lienTruoc && !cauHoiCuaNguon) { mo(tenGon(b.text), b.text, i); return; }
    }
    const luyen = laBaiLuyen(b);
    // Loạt câu hỏi của bài nghe vừa hết (gặp khối khác sau bài luyện) ⇒ các quy tắc cắt chạy lại.
    if (choHoi && truocLaLuyen && !luyen) choHoi = false;
    if (b.t === 'h' && c.blocks.some(laNguon)) choHoi = true; // "Questions 6–10" của cùng bài nghe
    if (!choHoi && c.blocks.length > 0) {
      const cat = (b.t === 'sodo' && c.blocks.length >= 4)
        || (b.t === 'hinh' && c.blocks.length >= 3)
        || (luyen && !truocLaLuyen && giang >= 3)
        || (luyen && !coH);
      if (cat) mo(tenKhoi(b), null, null);
    }
    c.blocks.push(b); c.viTri.push(i);
    if (laNguon(b)) { choHoi = true; giang = 0; } else if (luyen) giang = 0; else giang += 1;
    truocLaLuyen = luyen;
  });
  dong();
  return ra;
}

/** Trang chứa khối thứ `i` của bài gốc (tiêu đề hoặc nội dung); không thấy ⇒ 0. */
export function trangCuaKhoi(ds: readonly Trang[], i: number): number {
  return Math.max(0, ds.findIndex((t) => t.viTriH === i || t.viTri.includes(i)));
}
/** Trang chứa bài tập có mã `id`; không thấy ⇒ −1. */
export function trangCuaBaiTap(ds: readonly Trang[], id: string): number {
  return ds.findIndex((t) => t.blocks.some((b) => 'id' in b && b.id === id));
}

/** Đếm nhanh "có gì bên trong" một bài, cho danh sách phần của ngày. */
export function demBenTrong(blocks: readonly Block[], soVideo = 0): string {
  const n = (f: (b: Block) => boolean) => blocks.filter(f).length;
  const tu = blocks.reduce((a, b) => a + (b.t === 'vocab' ? b.items.length : 0), 0);
  const muc: [number, string][] = [
    [soVideo, 'video'], [n((b) => b.t === 'dialogue'), 'hội thoại'], [tu, 'từ'], [n((b) => b.t === 'table' || b.t === 'patterns'), 'bảng'],
    [n((b) => b.t === 'listen'), 'bài nghe'], [n((b) => b.t === 'passage'), 'bài đọc'], [n(laBaiLuyen), 'bài luyện'],
  ];
  return muc.filter(([k]) => k > 0).map(([k, t]) => `${k} ${t}`).join(', ');
}
