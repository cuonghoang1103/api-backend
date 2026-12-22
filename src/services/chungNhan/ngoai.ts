/**
 * Kho chứng chỉ nơi khác cấp (AWS, IELTS, Coursera…). Chỉ chủ xem được. Web cất hộ và nhắc hết hạn, KHÔNG xác nhận tờ đó là
 * thật. Tệp nằm ở R2 dưới một khoá ngẫu nhiên không bao giờ trả ra ngoài; tải về luôn đi qua backend để kiểm chủ.
 */
import { randomBytes } from 'node:crypto';
import type { ExternalCertificate, Prisma } from '@prisma/client';
import sharp from 'sharp';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { getStorageProvider } from '../../storage/StorageProvider.js';
import { logger } from '../../utils/logger.js';
import { hoSoCv } from './dichVu.js';

export const TEP_TOI_DA = 10 * 1024 * 1024;
export const SO_TOI_DA = 100;
export const MOC_NHAC = [90, 30, 7] as const;
const NGAY = 86_400_000;
const loi = (vi: string, en: string, code: string, st = 400) => new AppError(`${vi} / ${en}`, st, code);
const KHONG_CO = () => loi('Không có chứng chỉ này.', 'No such certificate.', 'EXT_CERT_NOT_FOUND', 404);

/** Hôm nay theo giờ Việt Nam, dạng nửa đêm UTC — cùng dạng với cột DATE của Prisma. */
export const homNay = (now = Date.now()): Date => { const v = new Date(now + 7 * 3600_000); return new Date(Date.UTC(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate())); };
export const conNgay = (han: Date, now = Date.now()): number => Math.round((han.getTime() - homNay(now).getTime()) / NGAY);
/** Mốc cần nhắc hôm nay, hoặc null. Mỗi mốc nhắc một lần; thêm tờ lúc còn 20 ngày thì chỉ nhắc mốc 30 rồi 7. THUẦN. */
export function mocCanNhac(con: number, daNhac: number | null): number | null {
  if (con < 0) return null;
  const m = con <= 7 ? 7 : con <= 30 ? 30 : con <= 90 ? 90 : null; return m != null && (daNhac == null || m < daNhac) ? m : null;
}

/** Loại thật theo NỘI DUNG tệp. Tên tệp và kiểu trình duyệt khai không được tin. */
export async function loaiThat(b: Buffer): Promise<{ mime: string; duoi: string } | null> {
  if (b.length < 12) return null;
  if (b.subarray(0, 5).toString('latin1') === '%PDF-') return b.subarray(-2048).toString('latin1').includes('%%EOF') ? { mime: 'application/pdf', duoi: 'pdf' } : null;
  const anh = b.readUInt32BE(0) === 0x89504e47 ? { mime: 'image/png', duoi: 'png', f: 'png' } : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? { mime: 'image/jpeg', duoi: 'jpg', f: 'jpeg' }
    : b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' ? { mime: 'image/webp', duoi: 'webp', f: 'webp' } : null;
  if (!anh) return null;
  // Phải thật sự giải mã được và không phải ảnh nén khổng lồ.
  try { const m = await sharp(b, { limitInputPixels: 80_000_000 }).metadata(); return m.format === anh.f && m.width && m.height && m.width * m.height <= 80_000_000 ? { mime: anh.mime, duoi: anh.duoi } : null; } catch { return null; }
}
/** Tên tệp để hiện lại. multer đưa tên dạng latin1; bỏ đường dẫn, ký tự điều khiển và dấu ngoặc kép. */
export function tenTep(tho: string): string {
  const u = Buffer.from(tho, 'latin1').toString('utf8'); const t = (u.includes('\uFFFD') ? tho : u).normalize('NFC');
  const sach = (t.split(/[\\/]/).pop() ?? '').replace(/[\u0000-\u001f\u007f"<>|\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
  return Array.from(sach).slice(0, 180).join('') || 'chung-chi'; // cắt theo ký tự, không cắt đôi một emoji
}

const chu = (v: unknown, max: number): string | null => { if (v == null) return null; if (typeof v !== 'string') throw loi('Dữ liệu không hợp lệ.', 'Invalid data.', 'EXT_CERT_INVALID'); const t = v.replace(/\s+/g, ' ').trim(); if (t.length > max) throw loi(`Dài quá ${max} ký tự.`, `Longer than ${max} characters.`, 'EXT_CERT_INVALID'); return t || null; };
function ngayTu(v: unknown): Date | null {
  const s = chu(v, 10); if (!s) return null; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); const d = m && new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
  if (!d || d.toISOString().slice(0, 10) !== s || d.getUTCFullYear() < 1950 || d.getUTCFullYear() > 2150) throw loi('Ngày không hợp lệ.', 'Invalid date.', 'EXT_CERT_DATE'); return d;
}
function urlTu(v: unknown): string | null {
  const s = chu(v, 500); if (!s) return null;
  try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`); if ((u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') && !u.username && !u.password && u.href.length <= 500) return u.href; } catch { /* rơi xuống lỗi */ }
  throw loi('Đường dẫn không hợp lệ.', 'Invalid link.', 'EXT_CERT_URL');
}
export interface Than { ten?: unknown; noiCap?: unknown; ngayCap?: unknown; ngayHetHan?: unknown; duongDan?: unknown; boTep?: unknown }
export interface TepGui { buffer: Buffer; originalname: string }

const raNgoai = (c: ExternalCertificate) => ({
  id: c.id, ten: c.ten, noiCap: c.noiCap, ngayCap: c.ngayCap?.toISOString().slice(0, 10) ?? null, ngayHetHan: c.ngayHetHan?.toISOString().slice(0, 10) ?? null,
  conNgay: c.ngayHetHan ? conNgay(c.ngayHetHan) : null, duongDan: c.duongDan, tep: c.tepKhoa ? { ten: c.tepTen, loai: c.tepLoai, co: c.tepCo } : null, trongCv: c.cvCertificationId != null,
});
export async function danhSach(userId: number) {
  return (await prisma.externalCertificate.findMany({ where: { userId }, orderBy: [{ ngayHetHan: { sort: 'asc', nulls: 'last' } }, { id: 'desc' }] })).map(raNgoai);
}
async function cuaToi(userId: number, id: number) { const c = await prisma.externalCertificate.findFirst({ where: { id, userId } }); if (!c) throw KHONG_CO(); return c; }

async function catTep(userId: number, f: TepGui) {
  if (f.buffer.length > TEP_TOI_DA) throw loi('Tệp lớn hơn 10 MB.', 'The file is larger than 10 MB.', 'EXT_CERT_TOO_BIG', 413);
  const l = await loaiThat(f.buffer); if (!l) throw loi('Chỉ nhận tệp PDF, JPG, PNG hoặc WebP còn mở được.', 'Only readable PDF, JPG, PNG or WebP files are accepted.', 'EXT_CERT_FILE_TYPE', 415);
  const khoa = `chung-chi-ngoai/${userId}/${randomBytes(24).toString('hex')}.${l.duoi}`;
  await getStorageProvider().put(khoa, f.buffer, l.mime);
  return { tepKhoa: khoa, tepTen: tenTep(f.originalname), tepLoai: l.mime, tepCo: f.buffer.length };
}
export async function xoaTep(khoa: string | null | undefined): Promise<void> {
  if (!khoa) return; try { await getStorageProvider().delete(khoa); } catch (e) { logger.warn('chứng chỉ ngoài: không xoá được tệp', { error: (e as Error).message }); }
}
const kiemNgay = (cap: Date | null, het: Date | null) => { if (cap && het && het < cap) throw loi('Ngày hết hạn phải sau ngày cấp.', 'The expiry date must be after the issue date.', 'EXT_CERT_DATE'); };

export async function them(userId: number, d: Than, f?: TepGui) {
  const ten = chu(d.ten, 200); if (!ten) throw loi('Hãy ghi tên chứng chỉ.', 'Enter the certificate name.', 'EXT_CERT_NAME');
  const data = { ten, noiCap: chu(d.noiCap, 200), ngayCap: ngayTu(d.ngayCap), ngayHetHan: ngayTu(d.ngayHetHan), duongDan: urlTu(d.duongDan) }; kiemNgay(data.ngayCap, data.ngayHetHan);
  if (await prisma.externalCertificate.count({ where: { userId } }) >= SO_TOI_DA) throw loi(`Mỗi người cất nhiều nhất ${SO_TOI_DA} tờ.`, `You can keep up to ${SO_TOI_DA} certificates.`, 'EXT_CERT_LIMIT', 409);
  const tep = f ? await catTep(userId, f) : {};
  try { return raNgoai(await prisma.externalCertificate.create({ data: { userId, ...data, ...tep } })); } catch (e) { await xoaTep((tep as { tepKhoa?: string }).tepKhoa); throw e; }
}
export async function sua(userId: number, id: number, d: Than, f?: TepGui) {
  const cu = await cuaToi(userId, id); const data: Prisma.ExternalCertificateUncheckedUpdateInput = {};
  if (d.ten !== undefined) { const t = chu(d.ten, 200); if (!t) throw loi('Hãy ghi tên chứng chỉ.', 'Enter the certificate name.', 'EXT_CERT_NAME'); data.ten = t; }
  if (d.noiCap !== undefined) data.noiCap = chu(d.noiCap, 200);
  if (d.duongDan !== undefined) data.duongDan = urlTu(d.duongDan);
  const cap = d.ngayCap !== undefined ? ngayTu(d.ngayCap) : cu.ngayCap; const het = d.ngayHetHan !== undefined ? ngayTu(d.ngayHetHan) : cu.ngayHetHan; kiemNgay(cap, het); data.ngayCap = cap; data.ngayHetHan = het;
  if (het?.getTime() !== cu.ngayHetHan?.getTime()) data.daNhacMoc = null; // gia hạn thì nhắc lại từ đầu
  const tep = f ? await catTep(userId, f) : d.boTep === true || d.boTep === 'true' ? { tepKhoa: null, tepTen: null, tepLoai: null, tepCo: null } : null;
  let moi: ExternalCertificate;
  try {
    moi = await prisma.$transaction(async (tx) => {
      const m = await tx.externalCertificate.update({ where: { id: cu.id }, data: { ...data, ...(tep ?? {}) } });
      if (m.cvCertificationId) await tx.cvCertification.update({ where: { id: m.cvCertificationId }, data: { name: m.ten, issuer: m.noiCap, issueDate: m.ngayCap, expiryDate: m.ngayHetHan, url: m.duongDan } });
      return m;
    });
  } catch (e) { if (f) await xoaTep(tep?.tepKhoa); throw e; }
  if (tep) await xoaTep(cu.tepKhoa);
  return raNgoai(moi);
}
export async function xoa(userId: number, id: number) {
  const c = await cuaToi(userId, id);
  await prisma.$transaction([...(c.cvCertificationId ? [prisma.cvCertification.deleteMany({ where: { id: c.cvCertificationId } })] : []), prisma.externalCertificate.deleteMany({ where: { id: c.id, userId } })]);
  await xoaTep(c.tepKhoa);
}
export async function docTep(userId: number, id: number) {
  const c = await cuaToi(userId, id); if (!c.tepKhoa) throw KHONG_CO();
  const { stream } = await getStorageProvider().readStream(c.tepKhoa); return { stream, ten: c.tepTen ?? 'chung-chi', loai: c.tepLoai ?? 'application/octet-stream', co: c.tepCo };
}
export async function datCvNgoai(userId: number, id: number, co: boolean) {
  await cuaToi(userId, id); const hoSo = co ? await hoSoCv(userId) : null;
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM external_certificates WHERE id = ${id} FOR UPDATE`; // bấm hai lần thật nhanh vẫn một dòng
    const c = await tx.externalCertificate.findUniqueOrThrow({ where: { id } });
    if (co && !c.cvCertificationId) {
      const m = await tx.cvCertification.create({ data: { profileId: hoSo!.id, name: c.ten, issuer: c.noiCap, issueDate: c.ngayCap, expiryDate: c.ngayHetHan, url: c.duongDan } });
      await tx.externalCertificate.update({ where: { id }, data: { cvCertificationId: m.id } });
    } else if (!co && c.cvCertificationId) await tx.cvCertification.deleteMany({ where: { id: c.cvCertificationId } }); // khoá ngoại tự về NULL
    return { trongCv: co };
  });
}

/** Chạy mỗi sáng. Đánh dấu mốc TRƯỚC khi gửi, có điều kiện trên giá trị cũ ⇒ hai tiến trình cùng chạy cũng chỉ gửi một lần. */
export async function nhacHetHan(gui: (userId: number, tieuDe: string, than: string) => Promise<unknown>, now = Date.now()): Promise<number> {
  const h = homNay(now); let n = 0; let sau = 0;
  for (;;) {
    const ds = await prisma.externalCertificate.findMany({ where: { id: { gt: sau }, ngayHetHan: { gte: h, lte: new Date(h.getTime() + 90 * NGAY) }, user: { enabled: true } }, orderBy: { id: 'asc' }, take: 500, select: { id: true, userId: true, ten: true, ngayHetHan: true, daNhacMoc: true } });
    if (!ds.length) return n; sau = ds[ds.length - 1]!.id;
    for (const c of ds) {
      const con = conNgay(c.ngayHetHan!, now); const m = mocCanNhac(con, c.daNhacMoc); if (m == null) continue;
      if (!(await prisma.externalCertificate.updateMany({ where: { id: c.id, daNhacMoc: c.daNhacMoc }, data: { daNhacMoc: m } })).count) continue;
      const [y, t, d] = c.ngayHetHan!.toISOString().slice(0, 10).split('-');
      await gui(c.userId, con === 0 ? `Chứng chỉ ${c.ten} hết hạn hôm nay` : `Chứng chỉ ${c.ten} còn ${con} ngày là hết hạn`, `Hết hạn ngày ${d}/${t}/${y}. Gia hạn hoặc thi lại sớm, rồi sửa ngày mới trong trang Chứng nhận.`); n++;
    }
  }
}
