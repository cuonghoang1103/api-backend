/**
 * Danh sách Phòng thi — phần logic thuần (WEB-32): loại đề, thứ tự đề, chữ theo ngôn ngữ.
 * Tách khỏi ExamPortalClient để test được: npx tsx --test src/app/exam/danhSachDe.test.ts (trong frontend/).
 */
import { giaiMaThucThe, pickLang } from '../../lib/utils';

type DeTomTat = { kind: string; peType?: string | null; code?: string | null; title?: string | null; sortOrder?: number | null };

/**
 * Đề FE THẬT dạng ảnh trang đề gốc (fx-de-thi-build.mjs) lưu kind 'PE' + peType 'WRITE' để đi đường nộp/chấm bài
 * viết — đó là cách CHẤM, không phải loại đề. Nhãn phải theo mã đề (SU26-FE). Không đổi `kind` trong dữ liệu:
 * seed khoá theo (môn, kind, mã) nên đổi là đẻ đề trùng và mất lượt thi/bookmark. Mã có cả PE ⇒ vẫn là PE.
 */
export function laFeAnhDe(e: DeTomTat): boolean {
  const phan = (e.code || '').toUpperCase().split(/[^A-Z0-9]+/);
  return e.kind === 'PE' && e.peType === 'WRITE' && phan.includes('FE') && !phan.includes('PE');
}

export type Category = 'FE' | 'PE' | 'READING' | 'SPEAKING' | 'PT';
export const CAT_ORDER: Category[] = ['PT', 'FE', 'PE', 'READING', 'SPEAKING'];

export function examCategory(e: DeTomTat): Category {
  if (e.peType === 'SPEAK') return 'SPEAKING';
  const code = (e.code || '').toUpperCase();
  if (e.kind === 'FE' && code.startsWith('READ-')) return 'READING';
  if (e.kind === 'FE' && /^PT\d/.test(code)) return 'PT';
  return e.kind === 'FE' || laFeAnhDe(e) ? 'FE' : 'PE';
}

/** 'SU26-FE' ⇒ 20262 (SP=1 · SU=2 · FA=3); mã không mang kỳ ⇒ null. */
function kyThi(code: string): number | null {
  const m = /^(SP|SU|FA)(\d{2})(?!\d)/.exec(code);
  return m ? (2000 + Number(m[2])) * 10 + { SP: 1, SU: 2, FA: 3 }[m[1] as 'SP' | 'SU' | 'FA'] : null;
}

const soSanhChu = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** PT → FE → PE…; trong một loại: đề đánh số theo số (2 trước 10), rồi đề theo kỳ thi, kỳ mới trước. */
export function soSanhDe(a: DeTomTat, b: DeTomTat): number {
  const loai = CAT_ORDER.indexOf(examCategory(a)) - CAT_ORDER.indexOf(examCategory(b));
  if (loai) return loai;
  const ma = (a.code || '').toUpperCase(), mb = (b.code || '').toUpperCase();
  const ka = kyThi(ma), kb = kyThi(mb);
  if (ka !== kb) return ka === null ? -1 : kb === null ? 1 : kb - ka;
  return soSanhChu.compare(ma, mb) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || soSanhChu.compare(a.title || '', b.title || '');
}

/** Tên đề/môn: đúng ngôn ngữ, không lộ thực thể HTML; bản Anh không còn "Đề 14 — …". */
export function tenHien(text: string | null | undefined, L: 'en' | 'vi'): string {
  const s = giaiMaThucThe(pickLang(text, L));
  return L === 'en' ? s.replace(/^Đề (?=\d)/, 'Paper ') : s;
}

/** Tên kỳ lưu tiếng Việt trong CSDL ("Kỳ 6 — Thực tập"). */
export function tenKy(name: string, L: 'en' | 'vi'): string {
  return L === 'vi' ? name : name.replace(/^Kỳ (?=\d)/, 'Term ').replace('Thực tập', 'Internship');
}

export function demSo(n: number, mot: string, nhieu = `${mot}s`): string {
  return `${n} ${n === 1 ? mot : nhieu}`;
}
