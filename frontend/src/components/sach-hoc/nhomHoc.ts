/**
 * Nhóm học của MỘT bài (29/11/2026) — danh sách mục của một Bài chia thành nhóm có thứ tự
 * (Bắt đầu → Trên lớp → Từ vựng → … → Theo sách) + "Học tiếp" = mục chưa xong đầu tiên.
 *
 * Một nguồn cho cả web lẫn app iOS: khoá khai `nhomHoc` trong `defineCourse` (vd. dekiru/nhomHoc.ts),
 * web gọi `xepNhomHoc` ở mục lục / Tổng quan, `scripts/sach-hoc-xuat.mts` ghi `nhomHoc` + `thuTuHoc`
 * vào từng mục và `nhomHocDs` ở gốc index.json. Đặc tả chung: luật xếp ở đây phải y như app.
 *
 *  - Thứ tự học = (nhóm.thuTu, thuTuHoc, thứ tự gốc).
 *  - `nhomHoc` lạ (không có trong danh sách nhóm) ⇒ dồn vào MỘT nhóm cuối, không mất mục.
 *  - Khoá/bài không có gán nhóm ⇒ hàm trả null ⇒ hiện danh sách phẳng như cũ.
 *
 * Tệp TS thuần (không React) — Node nạp được khi chạy script xuất.
 */
import type { Lesson } from './types';

export type NhomHocDef = {
  /** Mã nhóm, vd. 'tu-vung'. */
  id: string;
  ten: string;
  /** EMOJI (app iOS hiện nguyên ký tự). */
  bieuTuong: string;
  moTa: string;
  thuTu: number;
};

export type GanNhomHoc = { nhomHoc: string; thuTuHoc: number };

export type NhomHocKhoa = {
  ds: NhomHocDef[];
  /** Nhóm cuối cho mục chưa xếp (mặc định tên tiếng Việt). */
  khac?: NhomHocDef;
  /** Gán nhóm cho các mục của MỘT bài (khoá theo id mục). null = bài này để phẳng. */
  gan: (lessons: Lesson[]) => Record<string, GanNhomHoc> | null;
};

export type NhomDaXep = { nhom: NhomHocDef; lessons: Lesson[] };

const NHOM_KHAC: NhomHocDef = { id: '_khac', ten: 'Mục khác', bieuTuong: '📎', moTa: 'Các mục chưa xếp nhóm.', thuTu: 9999 };

/**
 * Xếp các mục của một bài thành nhóm theo thứ tự học. null ⇒ hiện phẳng.
 * Mục thiếu gán (bài có gán nhưng sót id) cũng vào nhóm cuối, như `nhomHoc` lạ.
 */
export function xepNhomHoc(lessons: Lesson[], khoa?: NhomHocKhoa | null): NhomDaXep[] | null {
  if (!khoa || !lessons.length) return null;
  const gan = khoa.gan(lessons);
  if (!gan || !Object.keys(gan).length) return null;
  const theoId = new Map(khoa.ds.map((n) => [n.id, n]));
  const nhom = new Map<string, { nhom: NhomHocDef; ds: { l: Lesson; t: number; i: number }[] }>();
  lessons.forEach((l, i) => {
    const g = gan[l.id];
    const n = (g && theoId.get(g.nhomHoc)) || (khoa.khac ?? NHOM_KHAC);
    if (!nhom.has(n.id)) nhom.set(n.id, { nhom: n, ds: [] });
    nhom.get(n.id)!.ds.push({ l, t: g?.thuTuHoc ?? Number.MAX_SAFE_INTEGER, i });
  });
  return [...nhom.values()]
    .sort((a, b) => a.nhom.thuTu - b.nhom.thuTu)
    .map((x) => ({ nhom: x.nhom, lessons: x.ds.sort((a, b) => a.t - b.t || a.i - b.i).map((y) => y.l) }));
}

/** "Học tiếp": mục (có nội dung) chưa xong đầu tiên theo thứ tự nhóm. */
export function mucHocTiep(nhom: NhomDaXep[], done: readonly string[], isReady: (l: Lesson) => boolean): { nhom: NhomHocDef; lesson: Lesson } | null {
  const xong = new Set(done);
  for (const g of nhom) for (const l of g.lessons) if (isReady(l) && !xong.has(l.id)) return { nhom: g.nhom, lesson: l };
  return null;
}

/** Nhóm "hiện tại" = nhóm chứa mục Học tiếp (mở sẵn); xong hết ⇒ null. */
export const nhomHienTai = (nhom: NhomDaXep[], done: readonly string[], isReady: (l: Lesson) => boolean) =>
  mucHocTiep(nhom, done, isReady)?.nhom.id ?? null;

/** Chữ đứng trước tên mục ở ô "Học tiếp". Tên mục đã mở đầu bằng chính nhãn đó ("Bắt đầu: từ câu đơn…") thì không ghi lần hai. */
export const khongLapNhan = (nhan: string, ten: string) =>
  (ten.trim().toLowerCase().startsWith(nhan.trim().toLowerCase()) ? '' : `${nhan}: `);
