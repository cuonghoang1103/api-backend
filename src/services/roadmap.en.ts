/**
 * Bản tiếng Anh của lộ trình (22/12/2026) — đọc lúc trả API, KHÔNG có cột mới trong CSDL.
 *
 *   content/roadmap/_en/<slug>.json      { "_": { ten, moTa }, "_chang": { "<nhãn chặng>": { ten, tenNgan } },
 *                                          "<chặng> › <tiêu đề>": { ten, moTa? } }
 *   content/roadmap/_en/_bai.json        { "<href>|<tên bài tiếng Việt>": { ten, nguon } }   (bài học trên web)
 *   content/roadmap/_en/_tai-nguyen.json { "<tên tài nguyên có dấu tiếng Việt>": "<EN>" }
 *
 * Thiếu bản dịch ⇒ trường …En là null, client hiện tiếng Việt. Test quét đủ/thiếu: roadmap.en.test.ts.
 * Bài đọc: content/roadmap/_en/_bai-doc/<slug>.json { "<chặng> › <tiêu đề>": Markdown EN }, dịch cuốn chiếu bằng
 * scripts/roadmap-dich-bai-doc.py; bước chưa dịch ⇒ bodyEn null, client hiện bài tiếng Việt kèm một dòng báo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { khoaBuoc } from './roadmap.noiDung.js';

export interface BuocEn { ten: string; moTa?: string }
export interface LoTrinhEn { ten: string | null; moTa: string | null; chang: Record<string, { ten: string; tenNgan: string }>; buoc: Record<string, BuocEn> }

const thuMuc = () => path.join(path.resolve(process.env.ROADMAP_CONTENT_DIR || 'content/roadmap'), '_en');
function docTep<T>(ten: string, macDinh: T): T {
  try { return JSON.parse(fs.readFileSync(path.join(thuMuc(), ten), 'utf8')) as T; } catch { return macDinh; }
}

const boNho = new Map<string, LoTrinhEn>();
export function docEn(slug: string): LoTrinhEn {
  const co = boNho.get(slug);
  if (co) return co;
  const { _, _chang, ...buoc } = /^[a-z0-9-]+$/.test(slug)
    ? docTep<Record<string, never> & { _?: { ten: string; moTa: string }; _chang?: LoTrinhEn['chang'] }>(`${slug}.json`, {} as never) : ({} as never);
  const ra: LoTrinhEn = { ten: _?.ten ?? null, moTa: _?.moTa ?? null, chang: _chang ?? {}, buoc: buoc as Record<string, BuocEn> };
  boNho.set(slug, ra);
  return ra;
}

const baiDoc = new Map<string, Record<string, string>>();
export function baiDocEn(slug: string, chang: string, tieuDe: string): string | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  if (!baiDoc.has(slug)) baiDoc.set(slug, docTep(`_bai-doc/${slug}.json`, {}));
  return baiDoc.get(slug)![khoaBuoc(chang, tieuDe)] ?? null;
}

let bai: Record<string, { ten: string; nguon: string }> | null = null;
let taiNguyen: Record<string, string> | null = null;

/** Thêm `tenEn`, `nguonEn` cho bài học trên web. */
export function baiEn<T extends { href: string; ten: string; nguon?: string }>(ds: T[] | null): Array<T & { tenEn?: string; nguonEn?: string }> | null {
  bai ??= docTep('_bai.json', {});
  return ds && ds.map((l) => { const e = bai![`${l.href}|${l.ten}`]; return e ? { ...l, tenEn: e.ten, nguonEn: e.nguon } : l; });
}

/** Thêm `titleEn` cho tài nguyên ngoài; tên không có dấu tiếng Việt thì dùng luôn. */
export function taiNguyenEn<T extends { title: string }>(ds: T[] | null): Array<T & { titleEn: string }> | null {
  taiNguyen ??= docTep('_tai-nguyen.json', {});
  return ds && ds.map((r) => ({ ...r, titleEn: taiNguyen![r.title] ?? r.title }));
}

export function buocEn(en: LoTrinhEn, chang: string, tieuDe: string, lamDuoc: string | null): { titleEn: string | null; descriptionEn: string | null; lamDuocEn: string | null } {
  const b = en.buoc[khoaBuoc(chang, tieuDe)];
  // "Học xong làm được gì" soạn trùng với mô tả ngắn của bước ⇒ dùng chung một bản dịch
  return { titleEn: b?.ten ?? null, descriptionEn: b?.moTa ?? null, lamDuocEn: lamDuoc ? b?.moTa ?? null : null };
}
