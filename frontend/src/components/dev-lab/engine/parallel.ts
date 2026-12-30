/**
 * Hai agent cùng làm: chọn hai việc và cách xếp chỗ. Số giây là một lượt chạy thật của Claude Code 2.1.358 với repo datlich, 30/12/2026.
 * Cặp chưa đo khi chung thư mục thì lấy thời gian làm riêng (hai việc không chạm tệp nào của nhau).
 */
import type { Hai } from './js';

export interface Viec { ma: string; ten: Hai; giay: number; tep: readonly string[] }
export const VIEC: readonly Viec[] = [
  { ma: 'huy', ten: ['Cancel a booking', 'Huỷ một lịch'], giay: 31, tep: ['server.mjs', 'server.test.mjs', 'NHAT-KY.md'] },
  { ma: 'phong', ten: ['List the rooms', 'Danh sách phòng'], giay: 37, tep: ['server.mjs', 'server.test.mjs', 'NHAT-KY.md'] },
  { ma: 'readme', ten: ['Write the README', 'Viết README'], giay: 21, tep: ['README.md'] },
  { ma: 'soat', ten: ['Review a commit (read only)', 'Soát một commit (chỉ đọc)'], giay: 32, tep: [] },
];
export const CACH = ['lan', 'chung', 'rieng'] as const;
export type Cach = (typeof CACH)[number];
/** Đo thật: cùng một thư mục, hai việc chạm ba tệp chung. */
const CHUNG: Record<string, number> = { huy: 64, phong: 57 };
export const GOP = 28;

export interface Lan { ma: string; tu: number; den: number }
export type Ket = 'tuantu' | 'lan-lon' | 'on' | 'dung-do';
export interface Kq { lan: Lan[]; dung: string[]; gop: number; tong: number; ket: Ket }
export function tinh([a, b]: readonly [number, number], cach: Cach): Kq {
  const x = VIEC[a], y = VIEC[b]; const dung = x.tep.filter((t) => y.tep.includes(t));
  if (cach === 'lan') return { lan: [{ ma: x.ma, tu: 0, den: x.giay }, { ma: y.ma, tu: x.giay, den: x.giay + y.giay }], dung: [], gop: 0, tong: x.giay + y.giay, ket: 'tuantu' };
  const kep = cach === 'chung' && dung.length > 0; const gio = (v: Viec) => (kep ? CHUNG[v.ma] ?? v.giay : v.giay);
  const lan = [x, y].map((v) => ({ ma: v.ma, tu: 0, den: gio(v) })); const dai = Math.max(...lan.map((l) => l.den));
  const gop = cach === 'rieng' && dung.length ? GOP : 0;
  return { lan, dung, gop, tong: dai + gop, ket: !dung.length ? 'on' : kep ? 'lan-lon' : 'dung-do' };
}
