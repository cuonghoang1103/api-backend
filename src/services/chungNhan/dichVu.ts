/** Đọc tờ chứng nhận từ CSDL. Chỉ trả đúng trường cần; không bao giờ trả email hay tên đăng nhập. */
import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { tenHienThi, type ToGiay } from './chu.js';

export const chuanMa = (s: unknown): string => (typeof s === 'string' ? s.trim().toUpperCase() : '');
export const maHopLe = (s: string): boolean => /^[A-Z0-9][A-Z0-9-]{5,63}$/.test(s);

const CHON = {
  id: true, userId: true, certificateNumber: true, issuedAt: true, createdAt: true,
  course: { select: { id: true, title: true, thumbnailUrl: true, semesterId: true } }, user: { select: { fullName: true, displayName: true } },
} satisfies Prisma.CertificateSelect;
type Hang = Prisma.CertificateGetPayload<{ select: typeof CHON }>;
const thanhTo = (c: Hang): ToGiay => ({
  ma: c.certificateNumber, loai: 'HOAN_THANH', ten: tenHienThi(c.user), khoa: c.course.title, soBai: null, diem: null, hang: null,
  ngayCap: c.issuedAt ?? c.createdAt, theoMonFptu: c.course.semesterId != null,
});

export async function docTo(maTho: unknown): Promise<{ id: number; userId: number; to: ToGiay } | null> {
  const ma = chuanMa(maTho); if (!maHopLe(ma)) return null;
  const c = await prisma.certificate.findUnique({ where: { certificateNumber: ma }, select: CHON });
  return c && { id: c.id, userId: c.userId, to: thanhTo(c) };
}
export async function cuaNguoi(userId: number) {
  const ds = await prisma.certificate.findMany({ where: { userId }, select: CHON, orderBy: [{ issuedAt: 'desc' }, { id: 'desc' }] });
  return ds.map((c) => ({ id: c.id, to: thanhTo(c), course: { id: c.course.id, title: c.course.title, thumbnailUrl: c.course.thumbnailUrl } }));
}
