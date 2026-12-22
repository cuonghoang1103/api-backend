/**
 * Ba khoá chính (Anh, Nhật, Trung) + tiến độ thật của người học, cho bảng "Ngôn ngữ khác" và trang /language.
 * Hai nguồn, gộp lại: bản trên máy (`<storageKey>:state`, có ngay, chạy cả khi chưa đăng nhập) và máy chủ
 * (`/ielts/tien-do` cho bài đã học, `/my-language` cho thẻ đến hạn). Chưa đọc xong thì trả null, không trả số 0.
 *
 * `stage` / `kho` phải khớp `stage` / `storageKey` trong data.ts của từng khoá (test lib/tienDoBaKhoa.test.ts giữ).
 */
import type { KhoaVo } from './voGiaoDien';

export type MaTieng = 'en' | 'ja' | 'zh';
export type KhoaCuaTieng = {
  code: MaTieng; khoa: KhoaVo; href: string;
  ten: { vi: string; en: string };
  /** Tới đâu: một cụm ngắn dưới tên. */
  toi: string;
  tap: readonly { stage: string; kho: string }[];
};

export const BA_KHOA: readonly KhoaCuaTieng[] = [
  { code: 'en', khoa: 'anh', href: '/language/en/ielts', ten: { vi: 'Tiếng Anh', en: 'English' }, toi: 'IELTS 0 → 8.0', tap: [
    { stage: 'sach1', kho: 'ielts-v2' }, { stage: 'sach2', kho: 'ielts-t2' }, { stage: 'sach3', kho: 'ielts-t3' }, { stage: 'sach4', kho: 'ielts-t4' }, { stage: 'sach5', kho: 'ielts-t5' }] },
  { code: 'ja', khoa: 'nhat', href: '/language/ja/dekiru', ten: { vi: 'Tiếng Nhật', en: 'Japanese' }, toi: 'JLPT N5 → N2', tap: [{ stage: 'dekiru1', kho: 'dekiru-v1' }] },
  { code: 'zh', khoa: 'trung', href: '/language/zh/ch', ten: { vi: 'Tiếng Trung', en: 'Chinese' }, toi: 'HSK 1 → 6', tap: [{ stage: 'ch1', kho: 'ch-v1' }] },
];

export type HangTienDo = { stage: string; kind: string; muc: string; xong: boolean };

/** Bài đã học ghi trên máy này. Bản hỏng hay trình duyệt chặn ⇒ rỗng. */
export function baiTrenMay(kho: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(`${kho}:state`) || 'null');
    return Array.isArray(v?.done) ? v.done.filter((x: unknown) => typeof x === 'string') : [];
  } catch { return []; }
}

/** Số bài đã học của từng tiếng = hợp của bản trên máy và máy chủ, tính riêng từng tập. */
export function demBai(may: (kho: string) => string[], hang: readonly HangTienDo[]): Record<MaTieng, number> {
  const ra = { en: 0, ja: 0, zh: 0 };
  for (const k of BA_KHOA) for (const t of k.tap) {
    const bo = new Set(may(t.kho));
    for (const h of hang) if (h.stage === t.stage && h.kind === 'bai' && h.xong) bo.add(h.muc);
    ra[k.code] += bo.size;
  }
  return ra;
}

/** Tiếng của trang đang mở, đọc từ đường dẫn. */
export const tiengCua = (duong: string): MaTieng | null => (/^\/language\/(en|ja|zh)(?:\/|$)/.exec(duong)?.[1] as MaTieng | undefined) ?? null;
