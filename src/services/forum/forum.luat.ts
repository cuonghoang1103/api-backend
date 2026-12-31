/**
 * Diễn đàn "Tìm nhóm đồ án" — phần THUẦN (31/12/2026): khuôn dữ liệu vào, danh sách vị trí, phép đếm chỗ. Test: forum.luat.test.ts
 */
import { z } from 'zod';

export const VI_TRI = ['FE', 'BE', 'MOBILE', 'DESIGN', 'MARKETING', 'BA', 'TEST', 'AI', 'OTHER'] as const;
export type ViTri = (typeof VI_TRI)[number];
export const LY_DO = ['SPAM', 'SCAM', 'ABUSE', 'WRONG_PLACE', 'OTHER'] as const;

/** Trần theo NGƯỜI (đếm trong CSDL, nên đổi mạng hay đổi máy vẫn tính). */
export const TRAN = { baiMotNgay: 3, traLoiMotGio: 30, donMotNgay: 10 } as const;

// Ký tự điều khiển (trừ xuống dòng, tab) và ký tự đảo chiều chữ: không có việc gì trong bài đăng, chỉ dùng để giả mạo hiển thị.
// eslint-disable-next-line no-control-regex
const RAC = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B\u202A-\u202E\u2066-\u2069]/g;
export const sach = (s: string): string => s.replace(/\r\n?/g, '\n').replace(RAC, '').replace(/\n{3,}/g, '\n\n').trim();

const chu = (max: number, min = 1) => z.string().max(max * 2).transform(sach).pipe(z.string().min(min).max(max));
const motDong = (max: number, min = 1) => z.string().max(max * 2).transform((s) => sach(s).replace(/\s+/g, ' ')).pipe(z.string().min(min).max(max));
const tuyChon = <T extends z.ZodTypeAny>(k: T) => z.preprocess((v) => (typeof v === 'string' && !sach(v) ? null : v ?? null), k.nullable());

export const schemaViTri = z.object({
  code: z.enum(VI_TRI), name: tuyChon(motDong(60)), slots: z.number().int().min(1).max(10), priority: z.boolean().default(false), needs: tuyChon(chu(600)),
}).refine((r) => r.code !== 'OTHER' || !!r.name, { message: 'Ghi tên vị trí', path: ['name'] });

const ngay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((s) => { const d = new Date(`${s}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s); }, 'Ngày không hợp lệ');

export const schemaBai = z.object({
  title: motDong(140, 8), subject: motDong(20, 2).transform((s) => s.toUpperCase()), city: tuyChon(motDong(60)), hours: tuyChon(motDong(40)), meet: tuyChon(motDong(80)),
  deadline: tuyChon(ngay), have: z.number().int().min(1).max(20), intro: chu(3000, 20), teamInfo: tuyChon(chu(1500)), workInfo: tuyChon(chu(1500)), goal: tuyChon(chu(800)), applyInfo: tuyChon(chu(800)),
  roles: z.array(schemaViTri).min(1).max(6),
});
export type BaiVao = z.infer<typeof schemaBai>;
export const schemaTraLoi = z.object({ body: chu(3000, 2) });
export const schemaDon = z.object({ roleId: z.number().int().positive(), message: chu(1000, 10) });
export const schemaBaoXau = z.object({ replyId: z.number().int().positive().nullish(), reason: z.enum(LY_DO), note: tuyChon(chu(500)) });

export interface ChoNgoi { slots: number; filled: number }
/** Thành viên hiện có / tổng cần, và số chỗ còn trống. */
export function demCho(have: number, roles: readonly ChoNgoi[]): { co: number; tong: number; con: number } {
  const tong = roles.reduce((t, r) => t + r.slots, 0), da = roles.reduce((t, r) => t + Math.min(r.filled, r.slots), 0);
  return { co: have + da, tong: have + tong, con: tong - da };
}

/** Hạn đăng ký tính hết ngày theo giờ Việt Nam. */
export function quaHan(deadline: Date | null, bayGio = new Date()): boolean {
  if (!deadline) return false;
  const homNay = new Date(bayGio.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
  return deadline.toISOString().slice(0, 10) < homNay;
}
