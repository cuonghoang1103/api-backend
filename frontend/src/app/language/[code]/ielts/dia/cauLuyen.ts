/** Câu cho phần luyện của một ngày — lấy thẳng từ dữ liệu bài (câu ví dụ của từ vựng, khối luyện phát âm). Hàm THUẦN. */
import type { Lesson } from '@/components/sach-hoc/types';
import type { KieuLuyen } from '@/components/sach-hoc/vo/kieu';

export type CauDien = {
  cau: string;
  /** Các mảnh của câu theo dấu cách; `o` = mảnh đầu của chỗ trống, `dai` = số mảnh. */
  tu: string[]; o: number; dai: number;
  /** Chữ đúng (không kèm dấu câu) và dấu câu dính sau nó. */
  dung: string; dau: string;
  /** Ba dải chữ để chọn, có một dải đúng. */
  chon: string[];
  nghia: string;
  /** Lời giải: từ gốc, phiên âm, nghĩa. */
  tuGoc: string; ipa: string; tuVi: string;
};
type Muc = { w: string; pos: string; ipa: string; vi: string; ex: string; exVi: string };

const boDau = (t: string) => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu, '');

/** Chỗ của từ trong câu ví dụ, kể cả dạng chia (post → posts, delete → deleted, set up). Không thấy ⇒ null. */
export function choCuaTu(ex: string, w: string): { o: number; dai: number; dung: string; dau: string } | null {
  const manh = ex.split(/\s+/);
  const can = w.toLowerCase().split(/\s+/);
  const goc = (t: string) => (t.length > 3 ? t.replace(/(e|y)$/, '') : t);
  const khop = (m: string, c: string) => { const x = boDau(m).toLowerCase(); return x === c || (x.startsWith(goc(c)) && x.length <= c.length + 4); };
  for (let i = 0; i + can.length <= manh.length; i++) {
    if (!can.every((c, k) => khop(manh[i + k], c))) continue;
    const cum = manh.slice(i, i + can.length).join(' ');
    const dau = cum.match(/[^\p{L}\p{N}%]+$/u)?.[0] ?? '';
    return { o: i, dai: can.length, dung: dau ? cum.slice(0, -dau.length) : cum, dau };
  }
  return null;
}

export function dungCau(lessons: readonly Lesson[]): CauDien[] {
  const muc: Muc[] = lessons.flatMap((l) => (l.blocks ?? []).flatMap((b) => (b.t === 'vocab' ? b.items : [])));
  const ds = muc.flatMap((m) => {
    const c = m.ex ? choCuaTu(m.ex, m.w) : null;
    return c && !m.ex.includes('{') ? [{ m, c }] : [];
  });
  const loai = (p: string) => p.split(/[,\s]/)[0];
  return ds.flatMap(({ m, c }, i) => {
    // Hai dải sai: cùng loại từ, cùng số chữ, lấy ở dạng đang dùng trong câu của chính chúng; không trùng dải đúng.
    const thuong = c.dung.toLowerCase();
    const cung = ds.filter((x, j) => j !== i && loai(x.m.pos) === loai(m.pos) && x.c.dai === c.dai);
    const kho = (cung.length >= 2 ? cung : ds.filter((_, j) => j !== i)).map((x) => x.c.dung.toLowerCase()).filter((t) => t !== thuong && !thuong.startsWith(t) && !t.startsWith(thuong));
    const sai = [...new Set(kho)];
    if (sai.length < 2) return [];
    const a = sai[(i * 5 + 1) % sai.length];
    const b = sai.filter((t) => t !== a)[(i * 3 + 2) % (sai.length - 1)];
    const hoa = c.dung[0] !== c.dung[0].toLowerCase();
    const kieu = (t: string) => (hoa ? t[0].toUpperCase() + t.slice(1) : t);
    const chon = [kieu(a), kieu(b)];
    chon.splice(i % 3, 0, c.dung);
    return [{ cau: m.ex, tu: m.ex.split(/\s+/), ...c, chon, nghia: m.exVi, tuGoc: m.w, ipa: m.ipa, tuVi: m.vi }];
  });
}

/** Lượt thứ `luot` gồm `n` câu rải đều cả danh sách (từ đầu, giữa, cuối bài đều có). */
export function chonLuot<T>(ds: readonly T[], luot: number, n = 6): T[] {
  if (ds.length <= n) return [...ds];
  const soLuot = Math.ceil(ds.length / n);
  const k = ((luot % soLuot) + soLuot) % soLuot;
  const ra = ds.filter((_, i) => i % soLuot === k);
  for (let i = 0; ra.length < n && i < ds.length; i++) if (!ra.includes(ds[i])) ra.push(ds[i]);
  return ra.slice(0, n);
}

export const cauNhai = (lessons: readonly Lesson[]) => lessons.flatMap((l) => (l.blocks ?? []).flatMap((b) => (b.t === 'phatam' ? b.items : [])));

/** Mảnh đang đọc khi đã phát `f` phần câu (0–1), chia theo số chữ của từng mảnh. Ước lượng: giọng của web chưa kèm mốc từng từ. */
export function manhDangDoc(tu: readonly string[], f: number): number {
  const nang = tu.map((t) => boDau(t).length + 1.6 + (/[,;:]$/.test(t) ? 2.5 : 0));
  const tong = nang.reduce((a, b) => a + b, 0);
  let x = 0;
  for (let i = 0; i < nang.length; i++) { x += nang[i]; if (f * tong <= x) return i; }
  return nang.length - 1;
}

/** Ngày này luyện được những kiểu nào (thiếu dữ liệu thì không hiện nút). */
export function cachLuyen(lessons: Lesson[]): KieuLuyen[] {
  const ra: KieuLuyen[] = [];
  if (dungCau(lessons).length >= 3) {
    ra.push({ ma: 'dien', ten: 'Điền lời', mo: 'Nghe 6 câu của ngày hôm nay, kéo hoặc chạm dải chữ vào chỗ trống. Khoảng 5 phút.' });
    ra.push({ ma: 'nghe', ten: 'Nghe cả bài', mo: 'Nghe 6 câu liền, chữ được tô theo tiếng. Chạm một từ để xem nghĩa.' });
  }
  if (cauNhai(lessons).length) ra.push({ ma: 'nhai', ten: 'Nhại theo', mo: 'Nghe mẫu, đọc theo, máy chấm từng từ. Cần micro.' });
  return ra;
}
