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
 *  5. Hết câu hỏi của một bài nghe/đọc mà gặp bài nghe/đọc khác ⇒ trang mới cho bài kia.
 *  6. Loạt bài luyện dài (không gắn với bài nghe/đọc): quá 20 câu một trang thì bài luyện sau sang trang mới.
 *     Ở quy tắc 5 và 6, lời dẫn (`p`) đứng sát trước bài sau đi theo nó.
 */
import { tachBoSung } from './chuBoSung';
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

/** Phần tử DOM đứng đầu mỗi trang khi cả bài nằm trên MỘT trang dài (phong cách Cổ điển): mốc `vt-<vị trí khối>` (sau tiêu đề, hoặc trước khối đầu trang), riêng bài tập dùng khung `bt-<id>` sẵn có. Trang đầu không cần mốc. */
export const mocTrang = (trang: readonly Trang[]): (string | null)[] => trang.map((t, i) => {
  if (!i) return null;
  const d = t.blocks[0];
  return t.viTriH === null && laBaiLuyen(d) && 'id' in d && d.id ? `bt-${d.id}` : `vt-${t.viTriH ?? t.viTri[0]}`;
});

/** Tên máy tự đặt cho trang không có tiêu đề. Giao diện tiếng Anh truyền bảng khác (chu/chung.ts › trangCt). */
export type TenTrang = { moDau: string; trang: string; soDo: string; ngheChep: string; phatAm: string; baiTap: string; luyen: string };
const TEN_VI: TenTrang = { moDau: 'Mở đầu', trang: 'Trang', soDo: 'Sơ đồ', ngheChep: 'Nghe và chép lại', phatAm: 'Phát âm', baiTap: 'Bài tập', luyen: 'Luyện' };

/** Bỏ markup, số thứ tự và biểu tượng đứng đầu: "2. Thì **hiện tại**" → "Thì hiện tại". */
export function tenGon(t: string, trong = TEN_VI.trang): string {
  const x = tachBoSung(t).chu
    .replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1')
    .replace(/\*\*|==|~~/g, '')
    .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '')
    .replace(/^(?:\d+[a-z]?[.)]|[①-⑳])\s*/, '')
    .trim();
  return x ? x[0].toUpperCase() + x.slice(1) : trong;
}

/** Số câu của một bài luyện (bài viết, đọc chữ… tính một). */
export const soCau = (b: Block) => (!laBaiLuyen(b) ? 0 : 'items' in b && Array.isArray(b.items) ? b.items.length : 'questions' in b ? b.questions.length : 1);
const CAU_MOI_TRANG = 20;

function tenKhoi(b: Block, ct: TenTrang): string {
  const t = 'title' in b && typeof b.title === 'string' ? b.title : '';
  if (!laBaiLuyen(b)) return t ? tenGon(t, ct.trang) : ct.soDo;
  const x = tenGon(t || (b.t === 'dictation' ? ct.ngheChep : b.t === 'phatam' ? ct.phatAm : ct.baiTap), ct.trang)
    .replace(/^Luyện nhanh mục \d+\s*[—–-]\s*/i, '');
  return /^(luyện|kiểm tra|bài|questions?\b|[ivx]+\.)/i.test(x) || x === ct.baiTap ? x : `${ct.luyen}: ${x}`;
}

export function chiaTrang(blocks: readonly Block[], ct: TenTrang = TEN_VI): Trang[] {
  const coH = blocks.some((b) => b.t === 'h');
  const ra: Trang[] = [];
  let c: Trang = { ten: ct.moDau, tieuDe: null, blocks: [], viTri: [], viTriH: null };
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
      if (!lienTruoc && !cauHoiCuaNguon) { mo(tenGon(b.text, ct.trang), b.text, i); return; }
    }
    const luyen = laBaiLuyen(b);
    // Loạt câu hỏi của bài nghe vừa hết (gặp khối khác sau bài luyện) ⇒ các quy tắc cắt chạy lại.
    if (choHoi && truocLaLuyen && !luyen) choHoi = false;
    if (b.t === 'h' && c.blocks.some(laNguon)) choHoi = true; // "Questions 6–10" của cùng bài nghe
    const cuoiLuyen = c.blocks.map(laBaiLuyen).lastIndexOf(true);
    const nguonDaXong = laNguon(b) && c.blocks.slice(0, cuoiLuyen + 1).some(laNguon);
    const daCo = c.blocks.reduce((n, x) => n + soCau(x), 0);
    if (cuoiLuyen >= 0 && (nguonDaXong || (luyen && !c.blocks.some(laNguon) && daCo + soCau(b) > CAU_MOI_TRANG))) {
      let tu = c.blocks.length;
      while (tu > cuoiLuyen + 1 && c.blocks[tu - 1].t === 'p') tu -= 1;
      const theo = c.blocks.splice(tu), viTriTheo = c.viTri.splice(tu);
      mo(tenKhoi(b, ct), null, null);
      c.blocks.push(...theo); c.viTri.push(...viTriTheo);
    } else if (!choHoi && c.blocks.length > 0) {
      const cat = (b.t === 'sodo' && c.blocks.length >= 4)
        || (b.t === 'hinh' && c.blocks.length >= 3)
        || (luyen && !truocLaLuyen && giang >= 3)
        || (luyen && !coH);
      if (cat) mo(tenKhoi(b, ct), null, null);
    }
    c.blocks.push(b); c.viTri.push(i);
    if (laNguon(b)) { choHoi = true; giang = 0; } else if (luyen) giang = 0; else giang += 1;
    truocLaLuyen = luyen;
  });
  dong();
  return ra;
}

/**
 * Trang có bài đọc (hoặc bài nghe) dài đi với câu hỏi ⇒ đặt cạnh nhau: màn rộng hai cột, màn hẹp hai thẻ. Trả ranh giới
 * [trước | nguồn | câu hỏi | sau], thứ tự khối không đổi; null ⇒ xếp dọc như thường (bài ngắn, ít câu).
 */
export type Cot = { kieu: 'doc' | 'nghe'; nguon: number; hoi: number; sau: number };
export function chiaCot(blocks: readonly Block[]): Cot | null {
  const nguon = blocks.findIndex(laNguon);
  const cuoi = blocks.map(laBaiLuyen).lastIndexOf(true);
  if (nguon < 0 || cuoi < nguon || blocks.slice(0, nguon).some(laBaiLuyen)) return null;
  let hoi = nguon;
  while (hoi < blocks.length && laNguon(blocks[hoi])) hoi += 1;
  const cau = blocks.reduce((n, b) => n + soCau(b), 0);
  const chu = blocks.slice(nguon, hoi).reduce((n, b) => n + (b.t === 'passage' ? b.paras.reduce((m, p) => m + p.text.length, 0) : 0), 0);
  const doc = chu > 0;
  if (doc ? chu < 900 || cau < 3 : cau < 8) return null;
  return { kieu: doc ? 'doc' : 'nghe', nguon, hoi, sau: cuoi + 1 };
}

/** Trang chứa khối thứ `i` của bài gốc (tiêu đề hoặc nội dung); không thấy ⇒ 0. */
export function trangCuaKhoi(ds: readonly Trang[], i: number): number {
  return Math.max(0, ds.findIndex((t) => t.viTriH === i || t.viTri.includes(i)));
}
/** Trang chứa bài tập có mã `id`; không thấy ⇒ −1. */
export function trangCuaBaiTap(ds: readonly Trang[], id: string): number {
  return ds.findIndex((t) => t.blocks.some((b) => 'id' in b && b.id === id));
}

type LoaiDem = 'video' | 'hoiThoai' | 'tu' | 'bang' | 'nghe' | 'doc' | 'luyen';
const DEM_VI: Record<LoaiDem, string> = { video: 'video', hoiThoai: 'hội thoại', tu: 'từ', bang: 'bảng', nghe: 'bài nghe', doc: 'bài đọc', luyen: 'bài luyện' };
/** Đếm nhanh "có gì bên trong" một bài, cho danh sách phần của ngày. */
export function demBenTrong(blocks: readonly Block[], soVideo = 0, dem: (loai: LoaiDem, n: number) => string = (t, k) => `${k} ${DEM_VI[t]}`): string {
  const n = (f: (b: Block) => boolean) => blocks.filter(f).length;
  const tu = blocks.reduce((a, b) => a + (b.t === 'vocab' ? b.items.length : 0), 0);
  const muc: [number, LoaiDem][] = [
    [soVideo, 'video'], [n((b) => b.t === 'dialogue'), 'hoiThoai'], [tu, 'tu'], [n((b) => b.t === 'table' || b.t === 'patterns'), 'bang'],
    [n((b) => b.t === 'listen'), 'nghe'], [n((b) => b.t === 'passage'), 'doc'], [n(laBaiLuyen), 'luyen'],
  ];
  return muc.filter(([k]) => k > 0).map(([k, t]) => dem(t, k)).join(', ');
}
