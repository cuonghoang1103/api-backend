/**
 * Bản tiếng Anh của mô tả khoá / chương / bài, yêu cầu, mục tiêu (22/12/2026) — đọc lúc trả API.
 *
 * content/courses-en/<khoá>.json = { "<mã băm câu tiếng Việt>": "<EN>" }, dịch bằng scripts/khoa-hoc-dich-en.py.
 * Tra theo MÃ BĂM của chính câu tiếng Việt: ai sửa câu gốc thì bản EN cũ tự thôi hiện, không bao giờ lệch nghĩa.
 * API thêm trường MỚI (`descriptionEn`…), không đổi trường cũ: app iOS / desktop đang đọc `description` nguyên chuỗi.
 * Thiếu tệp hoặc thiếu câu ⇒ không có trường …En, client hiện tiếng Việt.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** NFC + gộp khoảng trắng + cắt đầu đuôi. PHẢI khớp `chuan` trong scripts/khoa-hoc-dich-en.py. */
export const chuanHoaCau = (s: string): string => s.normalize('NFC').replace(/\s+/g, ' ').trim();
export const bamCau = (s: string): string => createHash('sha256').update(chuanHoaCau(s)).digest('hex').slice(0, 16);

type Tu = Readonly<Record<string, string>>;
const TRONG: Tu = Object.freeze({});
const dem = new Map<string, Tu>();

/** Đọc một lần rồi giữ trong RAM (tệp chỉ đổi khi deploy ảnh mới). */
function tuDien(slug: string): Tu {
  const co = dem.get(slug);
  if (co) return co;
  let d = TRONG;
  if (/^[a-z0-9-]+$/.test(slug)) {
    try {
      d = JSON.parse(fs.readFileSync(path.join(path.resolve(process.env.COURSES_EN_DIR || 'content/courses-en'), `${slug}.json`), 'utf8')) as Tu;
    } catch { /* chưa dịch ⇒ lùi về tiếng Việt */ }
  }
  dem.set(slug, d);
  return d;
}
/** Chỉ dùng cho test. */
export const xoaDemMoTaEn = (): void => dem.clear();

const TRUONG = ['shortDescription', 'description', 'requirements', 'whatYouLearn'] as const;
type CoMoTa = { [K in (typeof TRUONG)[number]]?: string | null };
type ThemEn = { [K in (typeof TRUONG)[number] as `${K}En`]?: string };

function them<T extends object>(o: T, tu: Tu): T & ThemEn {
  const en: ThemEn = {};
  for (const k of TRUONG) {
    const v = (o as CoMoTa)[k];
    if (typeof v !== 'string' || !v || v.includes('|||')) continue; // đã song ngữ trong CSDL ⇒ để nguyên
    const e = tu[bamCau(v)];
    if (e) en[`${k}En`] = e;
  }
  return Object.keys(en).length ? { ...o, ...en } : o;
}

/**
 * Thêm trường …En cho gói `GET /courses/:slug`. Không gọi ở màn soạn của admin (bấm lưu không ghi nhầm).
 * Khoá + chương luôn có EN; mô tả BÀI chỉ thêm khi `baiHoc` (?en=1): đo 23/12/2026 trên trang giới thiệu, trả hết thì gói
 * nặng thêm 33–42%, chỉ khoá + chương thì dưới 8%. `coEnBai` cho client biết gói này đã có EN của bài.
 */
export function themMoTaEn<L extends object, S extends { lessons: L[] }, C extends { slug: string; sections: S[] }>(khoa: C, baiHoc = false): C & { coEnBai?: true } {
  const tu = tuDien(khoa.slug);
  if (tu === TRONG) return baiHoc ? { ...khoa, coEnBai: true } : khoa;
  return {
    ...them(khoa, tu),
    sections: khoa.sections.map((s) => ({ ...them(s, tu), lessons: baiHoc ? s.lessons.map((l) => them(l, tu)) : s.lessons })),
    ...(baiHoc ? { coEnBai: true as const } : {}),
  };
}

/** Mô tả EN của MỘT bài (đường `/:courseId/lessons/:lessonId`). */
export function moTaBaiEn(slug: string | null | undefined, moTa: string | null): { descriptionEn?: string } {
  const e = slug && moTa && !moTa.includes('|||') ? tuDien(slug)[bamCau(moTa)] : undefined;
  return e ? { descriptionEn: e } : {};
}
