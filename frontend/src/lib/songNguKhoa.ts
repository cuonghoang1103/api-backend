/**
 * MỘT chỗ ghép bản tiếng Anh vào gói khoá học (`descriptionEn`… do API thêm, src/services/course/moTaEn.ts) thành dạng
 * "EN|||VI" mà mọi giao diện khoá đã đọc bằng `pickLang` / `moTaTheoNgonNgu`. Trang khoá, sơ đồ, mục lục, trang học và SEO
 * đều nhận dữ liệu đã qua hàm này. Trường không có bản EN thì giữ nguyên.
 */
const TRUONG = ['shortDescription', 'description', 'requirements', 'whatYouLearn'] as const;

function ghep<T>(o: T): T {
  if (!o || typeof o !== 'object') return o;
  const g = o as Record<string, unknown>;
  let ra: Record<string, unknown> | null = null;
  for (const k of TRUONG) {
    const en = g[`${k}En`];
    const vi = g[k];
    if (typeof en === 'string' && en && typeof vi === 'string' && vi && !vi.includes('|||')) (ra ??= { ...g })[k] = `${en}|||${vi}`;
  }
  return (ra ?? g) as T;
}

export function ghepSongNguKhoa<T>(khoa: T): T {
  if (!khoa || typeof khoa !== 'object') return khoa;
  const k = ghep(khoa) as Record<string, unknown>;
  if (!Array.isArray(k.sections)) return k as T;
  return {
    ...k,
    sections: k.sections.map((s) => {
      const c = ghep(s) as Record<string, unknown>;
      return Array.isArray(c?.lessons) ? { ...c, lessons: c.lessons.map(ghep) } : c;
    }),
  } as T;
}

/** Ngôn ngữ đang xem theo cookie `locale` (LocaleContext ghi). Phía máy chủ ⇒ false. */
export const dangXemTiengAnh = (): boolean => typeof document !== 'undefined' && /(?:^|;\s*)locale=en(?:;|$)/.test(document.cookie);

type KhoaCoBai = { sections?: Array<{ lessons?: Array<{ id: number; description?: string | null }> | null }> | null };
/** Lấy mô tả bài đã ghép EN từ gói `en`, đặt vào gói đang hiện; mọi thứ khác (tiến độ, quyền…) giữ của gói đang hiện. */
export function gopMoTaBai<T extends KhoaCoBai>(dangHien: T, en: KhoaCoBai): T {
  const m = new Map((en.sections ?? []).flatMap((s) => (s.lessons ?? []).map((l) => [l.id, l.description] as const)));
  return { ...dangHien, coEnBai: true, sections: (dangHien.sections ?? []).map((s) => ({ ...s, lessons: (s.lessons ?? []).map((l) => (m.get(l.id)?.includes('|||') ? { ...l, description: m.get(l.id) } : l)) })) };
}
