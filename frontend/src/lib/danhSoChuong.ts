/**
 * MỘT phép đánh số chương và đếm vị trí bài cho mọi nơi của khoá học (mục lục trang học, trang khoá, sơ đồ khoá, đầu bài).
 *
 * WEB-66 (24/12/2026): FER202 có hai "Chapter 10" vì mục không ghi số trong tên ("Progress Test 1") lấy số theo vị trí, trùng với
 * chương 10 thật; cột trái ghi 188 bài còn trong bài ghi 189 vì một bên bỏ bài "Bộ công cụ", một bên đếm cả.
 *   • Khoá có chương ghi số trong tên ⇒ chỉ tin số đó. Mục không ghi số (bài kiểm tra, tài liệu, phần thêm) KHÔNG mang số.
 *   • Hai bộ chương nối nhau, bộ sau lại đếm từ 1 (157 môn Academy: bộ theo đề cương rồi tới bộ ngắn soạn trước) ⇒ bộ sau không mang số.
 *   • Khoá không chương nào ghi số ⇒ đánh số theo thứ tự, bỏ qua đề cương và bài kiểm tra.
 *   • Bài công cụ không có vị trí và không nằm trong tổng.
 * Test: `npx tsx --test frontend/src/lib/danhSoChuong.test.ts`. Rà mọi khoá: `npx tsx scripts/courses-ra-so-chuong.mjs`.
 */
import { laBaiCongCu } from './boCongCuThuan';
import { laChuongDeCuong } from './hocNhanh';

type Ngu = 'vi' | 'en';
/** "Chương 3 — …", "Chapter 10B — …", "Chapters 1–2 — …", "Module 1: …", "Giai đoạn 2 — …", "M1 — …". */
const DAU_RE = /^(Chương|Mục|Phần|Chapters?|Sections?|Parts?|Module|Mô-đun|Học phần|Stage|Phase|Giai đoạn|GĐ|Chặng|Lesson|Bài|Unit|Lab|Buổi|Session|Week|Tuần|FLM|M(?=\d))\s*(\d+[A-Z]?(?:\s*[–-]\s*\d+)?|[IVX]+(?=\s))\s*(?:[—–:.·]|-(?=\s))\s*(\S.*)$/iu;
const LA_MA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
const BIEU_TUONG = /^(?:[\p{Extended_Pictographic}\u{FE0F}\u{200D}]+\s*)+/u;
const KIEM_TRA = /^(?:progress test|mock (?:test|exam)|final (?:exam|test)|mid-?term|(?:bài |đề )?(?:kiểm tra|thi)(?![\p{L}])|PE(?![\p{L}])|FE(?![\p{L}])|PT\s*\d)/iu;

/** Tách tiền tố có số khỏi tên chương. Không có số ⇒ `so` và `dau` là null, tên giữ nguyên. */
export function tachDauChuong(ten: string): { dau: string | null; so: string | null; ten: string } {
  const sach = ten.trim();
  const m = DAU_RE.exec(sach);
  if (!m) return { dau: null, so: null, ten: sach };
  const laMa = LA_MA.indexOf(m[2].toUpperCase());
  const so = laMa > 0 ? String(laMa) : m[2].replace(/\s*[–-]\s*/, '–').replace(/^0+(?=\d)/, '');
  return { dau: m[1], so, ten: m[3].trim() };
}
export const laBaiKiemTra = (ten: string): boolean => KIEM_TRA.test(ten.trim().replace(BIEU_TUONG, ''));

export interface SoChuong { /** null ⇒ mục không mang số. */ so: string | null; /** "Chương 3", "Kiểm tra", "Đề cương", "Phần", "Học thêm". */ nhan: string; ten: string }
const NHAN = { vi: { deCuong: 'Đề cương', kiemTra: 'Kiểm tra', phan: 'Phần', them: 'Học thêm', chuong: 'Chương' }, en: { deCuong: 'Syllabus', kiemTra: 'Test', phan: 'Section', them: 'Further study', chuong: 'Chapter' } } as const;

/** Đánh số cả dãy chương của MỘT khoá, theo thứ tự hiển thị. `ten` là tên đã chọn ngôn ngữ. */
export function danhSoChuong(ds: ReadonlyArray<{ ten: string; bai?: ReadonlyArray<{ slug?: string | null }> | null }>, nn: Ngu): SoChuong[] {
  const n = NHAN[nn];
  const tach = ds.map((c) => tachDauChuong(c.ten));
  const coSo = tach.some((x) => x.so != null);
  const daDung = new Map<string, Set<string>>(); const lapLai = new Set<string>();
  let dem = 0;
  return ds.map((c, i) => {
    const { dau, so, ten } = tach[i];
    if (laChuongDeCuong(c.bai ?? [])) return { so: null, nhan: n.deCuong, ten };
    if (so != null) {
      const loai = dau!.toLowerCase().replace(/^(chapter|section|part)s$/, '$1');
      const cu = daDung.get(loai) ?? new Set<string>(); daDung.set(loai, cu);
      if (cu.has(so)) lapLai.add(loai);
      cu.add(so);
      if (lapLai.has(loai)) return { so: null, nhan: n.them, ten };
    }
    if (so != null) return { so, nhan: `${dau} ${so}`.replace(/^M (?=\d)/, 'M'), ten };
    if (laBaiKiemTra(ten)) return { so: null, nhan: n.kiemTra, ten };
    if (coSo) return { so: null, nhan: n.phan, ten };
    dem += 1;
    return { so: String(dem), nhan: `${n.chuong} ${dem}`, ten };
  });
}

/** Khoá trộn nhiều loại mục có số ("FLM 1" và "Chapter 1") ⇒ chỗ nào chỉ in số thì phải in kèm nhãn. */
export const coNhieuLoaiSo = (ds: readonly SoChuong[]): boolean => new Set(ds.filter((x) => x.so != null).map((x) => x.nhan.replace(/s?\s*\d.*$/, ''))).size > 1;

type BaiDem = { lessonType?: string | null };
/** Số bài được tính: bỏ bài "Bộ công cụ" (máy chủ: `laBaiKhongTinh`). */
export const demBai = (ds: readonly BaiDem[] | null | undefined): number => (ds ?? []).filter((b) => !laBaiCongCu(b)).length;
/** "Bài thứ mấy trên mấy". Bài công cụ hoặc bài không có trong khoá ⇒ null (không hiện). */
export function viTriBai(ds: ReadonlyArray<BaiDem & { id: number }>, id: number | null | undefined): { thu: number; tong: number } | null {
  const tinh = ds.filter((b) => !laBaiCongCu(b));
  const i = tinh.findIndex((b) => b.id === id);
  return i < 0 ? null : { thu: i + 1, tong: tinh.length };
}
