/** Đọc và cấp tờ chứng nhận. Dữ liệu ra ngoài chỉ gồm đúng trường cần; không bao giờ có email hay tên đăng nhập. */
import { randomInt } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { GHI_DANH_CON_HIEU_LUC, loiGhiDanhNgung } from '../course/quyenNoiDung.js';
import { laNN, phan, tenHienThi, type Loai, type NN, type ToGiay } from './chu.js';
import { NGUONG_QUIZ, tinhTinhTrang } from './dieuKien.js';

export const chuanMa = (s: unknown): string => (typeof s === 'string' ? s.trim().toUpperCase().replace(/[\u2010-\u2015\s]+/g, '-') : '');
export const maHopLe = (s: string): boolean => /^[A-Z0-9][A-Z0-9-]{5,63}$/.test(s);
/** Mã mới: 8 ký tự ngẫu nhiên từ bộ 31 ký tự (bỏ 0, O, 1, I, L cho khỏi đọc nhầm), khoảng 850 tỉ khả năng mỗi năm. */
const BO_CHU = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const maMoi = (nam = new Date(Date.now() + 7 * 3600_000).getUTCFullYear()): string => `CT-${nam}-${Array.from({ length: 8 }, () => BO_CHU[randomInt(BO_CHU.length)]).join('')}`;

const CHON = {
  id: true, userId: true, courseId: true, certificateNumber: true, issuedAt: true, createdAt: true, loai: true, tenNguoiHoc: true, tenKhoa: true,
  soBai: true, diem: true, diemPhan: true, bangChung: true, theoMonFptu: true, ngonNgu: true, hienThi: true, choTimKiem: true, daXemLuc: true, thuHoiLuc: true, thuHoiLyDo: true,
  course: { select: { id: true, title: true, slug: true, thumbnailUrl: true, semesterId: true, isPublished: true } }, user: { select: { fullName: true, displayName: true } },
} satisfies Prisma.CertificateSelect;
type Hang = Prisma.CertificateGetPayload<{ select: typeof CHON }>;
export type TrangThai = 'HIEU_LUC' | 'THU_HOI' | 'RIENG_TU';
const LOAI: readonly string[] = ['HOAN_THANH', 'DAT', 'LO_TRINH', 'GIAI'];

/** Bản chụp trước, dữ liệu sống sau: tờ cấp trước 23/12/2026 không có bản chụp nên vẫn đọc tên hiện tại. */
const thanhTo = (c: Hang): ToGiay => ({
  ma: c.certificateNumber, loai: (LOAI.includes(c.loai) ? c.loai : 'HOAN_THANH') as Loai, ten: c.tenNguoiHoc ?? tenHienThi(c.user), khoa: c.tenKhoa ?? c.course.title,
  soBai: c.soBai, diem: c.diem, hang: null, ngayCap: c.issuedAt ?? c.createdAt, theoMonFptu: c.theoMonFptu ?? c.course.semesterId != null,
});
const trangThai = (c: Hang): TrangThai => (c.thuHoiLuc ? 'THU_HOI' : c.hienThi === 'RIENG_TU' ? 'RIENG_TU' : 'HIEU_LUC');
export interface Doc { id: number; userId: number; tt: TrangThai; to: ToGiay; hang: Hang }
const thanhDoc = (c: Hang): Doc => ({ id: c.id, userId: c.userId, tt: trangThai(c), to: thanhTo(c), hang: c });

export async function docTo(maTho: unknown): Promise<Doc | null> {
  const ma = chuanMa(maTho); if (!maHopLe(ma)) return null;
  const c = await prisma.certificate.findUnique({ where: { certificateNumber: ma }, select: CHON });
  return c && thanhDoc(c);
}
export async function docCuaToi(userId: number, ma: unknown): Promise<Doc> {
  const c = await docTo(ma); if (!c || c.userId !== userId) throw new AppError('Không có chứng nhận nào mang mã này. / No certificate has this number.', 404, 'CERT_NOT_FOUND');
  return c;
}
export async function cuaNguoi(userId: number): Promise<Doc[]> {
  return (await prisma.certificate.findMany({ where: { userId }, select: CHON, orderBy: [{ issuedAt: 'desc' }, { id: 'desc' }] })).map(thanhDoc);
}

/** `certificateNumber/issuedAt/courseTitle/userName` là tên cũ mà app đang đọc. */
export const raNgoai = (t: ToGiay) => ({
  certificateNumber: t.ma, issuedAt: t.ngayCap, courseTitle: t.khoa, userName: t.ten, loai: t.loai, soBai: t.soBai, diem: t.diem, hang: t.hang, theoMonFptu: t.theoMonFptu,
});
const phanDiem = (v: unknown): { ten: string; phanTram: number }[] => (Array.isArray(v) ? v : []).filter((x): x is { ten: string; phanTram: number } => typeof x?.ten === 'string' && typeof x?.phanTram === 'number').slice(0, 60);

/** Thứ NGƯỜI LẠ thấy. Tờ riêng tư chỉ nói là riêng tư; tờ thu hồi nói lý do nhưng không khoe điểm nữa. */
export function banCongKhai(c: Doc) {
  if (c.tt === 'RIENG_TU') return { trangThai: c.tt, certificateNumber: c.to.ma };
  if (c.tt === 'THU_HOI') return { trangThai: c.tt, ...raNgoai({ ...c.to, diem: null, soBai: null }), thuHoiLuc: c.hang.thuHoiLuc, thuHoiLyDo: c.hang.thuHoiLyDo };
  return banDu(c);
}
export function banDu(c: Doc) {
  const b = (c.hang.bangChung ?? {}) as { quizTrungBinh?: unknown };
  return {
    trangThai: c.tt, ...raNgoai(c.to), diemPhan: phanDiem(c.hang.diemPhan), quizTrungBinh: typeof b.quizTrungBinh === 'number' ? b.quizTrungBinh : null,
    khoaSlug: c.hang.course.isPublished ? c.hang.course.slug : null, choTimKiem: c.tt === 'HIEU_LUC' && c.hang.choTimKiem, ngonNgu: laNN(c.hang.ngonNgu) ? c.hang.ngonNgu : 'vi',
  };
}
/** Chủ tờ thấy thêm: cài đặt hiển thị, đã có trong CV chưa, đã xem cảnh đóng dấu chưa. */
export async function banCuaChu(c: Doc) {
  return { ...banDu(c), trangThai: c.tt, thuHoiLuc: c.hang.thuHoiLuc, thuHoiLyDo: c.hang.thuHoiLyDo, hienThi: c.hang.hienThi, daXem: c.hang.daXemLuc != null, trongCv: (await maTrongCv(c.userId)).has(c.to.ma), laChu: true };
}

// ─── Cấp ──────────────────────────────────────────────
/**
 * Cấp tờ "Hoàn thành" nếu MÁY CHỦ tính là đủ. Gọi lại bao nhiêu lần, song song hay không, cũng chỉ ra một tờ. Khoá đã có tờ
 * (kể cả đã thu hồi) thì không cấp tờ mới. Trả mã của tờ còn hiệu lực, hoặc null.
 */
export async function capNeuDu(userId: number, courseId: number, nn: NN = 'vi'): Promise<string | null> {
  const uk = { userId_courseId: { userId, courseId } }; const chon = { certificateNumber: true, thuHoiLuc: true } as const;
  const daCo = await prisma.certificate.findUnique({ where: uk, select: chon }); if (daCo) return daCo.thuHoiLuc ? null : daCo.certificateNumber;
  const tt = await tinhTinhTrang(userId, courseId, true); if (!tt.du) return null;
  const [u, c, e] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { fullName: true, displayName: true } }),
    prisma.course.findUnique({ where: { id: courseId }, select: { title: true, semesterId: true, isPublished: true } }),
    prisma.enrollment.findUnique({ where: uk, select: { id: true, status: true } }),
  ]);
  if (!c?.isPublished || !e || !GHI_DANH_CON_HIEU_LUC.includes(e.status)) return null; // ghi danh bị ngưng thì không cấp tờ mới; tờ đã cấp giữ nguyên
  for (let lan = 0; lan < 4; lan++) {
    try {
      const moi = await prisma.certificate.create({
        data: {
          userId, courseId, enrollmentId: e.id, certificateNumber: maMoi(), issuedAt: new Date(), loai: 'HOAN_THANH', tenNguoiHoc: tenHienThi(u).slice(0, 150) || null, tenKhoa: c.title,
          soBai: tt.tongBai, diemPhan: tt.chuong.map((x) => ({ ten: x.ten, phanTram: x.phanTram })), bangChung: { quizTrungBinh: tt.quizTrungBinh, soChuongQuiz: tt.chuong.length, nguongQuiz: NGUONG_QUIZ }, theoMonFptu: c.semesterId != null, ngonNgu: nn,
        }, select: { certificateNumber: true },
      });
      return moi.certificateNumber;
    } catch (err) {
      if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== 'P2002') throw err;
      const ai = await prisma.certificate.findUnique({ where: uk, select: chon }); if (ai) return ai.thuHoiLuc ? null : ai.certificateNumber; // lượt song song đã cấp; còn lại là trùng mã ⇒ thử mã khác
    }
  }
  return null;
}
/** Người học bấm xin cấp. Chưa đủ ⇒ 409 kèm đúng phần còn thiếu, không cấp gì. */
export async function xinCap(userId: number, courseId: number, nn: NN) {
  const ma = await capNeuDu(userId, courseId, nn); if (ma) return { certificateNumber: ma };
  const thuHoi = await prisma.certificate.findUnique({ where: { userId_courseId: { userId, courseId } }, select: { thuHoiLuc: true } });
  if (thuHoi?.thuHoiLuc) throw new AppError('Tờ của khoá này đã bị thu hồi. / The certificate for this course was revoked.', 409, 'CERT_REVOKED');
  const e = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } }, select: { status: true } });
  if (e && !GHI_DANH_CON_HIEU_LUC.includes(e.status)) throw loiGhiDanhNgung();
  const tt = await tinhTinhTrang(userId, courseId);
  throw new AppError('Chưa đủ điều kiện nhận chứng nhận. / You have not met the requirements yet.', 409, 'CERT_NOT_READY', { tinhTrang: { ...tt } });
}

// ─── Chủ tờ chỉnh ─────────────────────────────────────
export async function suaTo(userId: number, ma: unknown, d: { hienThi?: unknown; choTimKiem?: unknown; daXem?: unknown }) {
  const c = await docCuaToi(userId, ma); const data: Prisma.CertificateUpdateInput = {};
  if (d.hienThi !== undefined) { if (d.hienThi !== 'CONG_KHAI' && d.hienThi !== 'RIENG_TU') throw new AppError('hienThi không hợp lệ', 400); data.hienThi = d.hienThi; if (d.hienThi === 'RIENG_TU') data.choTimKiem = false; }
  if (d.choTimKiem !== undefined) { if (typeof d.choTimKiem !== 'boolean') throw new AppError('choTimKiem không hợp lệ', 400); if ((data.hienThi ?? c.hang.hienThi) === 'CONG_KHAI') data.choTimKiem = d.choTimKiem; }
  if (d.daXem === true && !c.hang.daXemLuc) data.daXemLuc = new Date();
  if (Object.keys(data).length) await prisma.certificate.update({ where: { id: c.id }, data });
  return banCuaChu(await docCuaToi(userId, ma));
}
/** Lý do hiện cho mọi người ở trang kiểm tra, nên cần cả tiếng Anh; thiếu thì bản tiếng Anh dùng tạm câu tiếng Việt. */
export async function thuHoi(ma: unknown, lyDo: unknown, lyDoEn?: unknown) {
  const c = await docTo(ma); if (!c) throw new AppError('Không có chứng nhận nào mang mã này.', 404, 'CERT_NOT_FOUND');
  const l = typeof lyDo === 'string' ? lyDo.trim() : ''; const e = typeof lyDoEn === 'string' ? lyDoEn.trim() : '';
  if (l.length < 5 || l.length > 240 || e.length > 240) throw new AppError('Ghi lý do thu hồi, 5 tới 240 ký tự mỗi thứ tiếng.', 400);
  await prisma.certificate.update({ where: { id: c.id }, data: { thuHoiLuc: new Date(), thuHoiLyDo: e ? `${e}|||${l}` : l, choTimKiem: false } });
}
export async function boThuHoi(ma: unknown) {
  const c = await docTo(ma); if (!c) throw new AppError('Không có chứng nhận nào mang mã này.', 404, 'CERT_NOT_FOUND');
  await prisma.certificate.update({ where: { id: c.id }, data: { thuHoiLuc: null, thuHoiLyDo: null } });
}

// ─── Đưa vào CV ───────────────────────────────────────
/** Mã các tờ đang có trong mục Chứng chỉ của /cv/profile. */
export async function maTrongCv(userId: number): Promise<Set<string>> {
  const ds = await prisma.cvCertification.findMany({ where: { profile: { userId }, credentialId: { not: null } }, select: { credentialId: true } });
  return new Set(ds.map((d) => d.credentialId!));
}
/** Hồ sơ CV của người dùng, chưa có thì tạo. Không dùng upsert: hai lượt đầu tiên cùng lúc sẽ vỡ ràng buộc duy nhất. */
export async function hoSoCv(userId: number): Promise<{ id: number }> {
  await prisma.cvProfile.createMany({ data: [{ userId }], skipDuplicates: true });
  return prisma.cvProfile.findUniqueOrThrow({ where: { userId }, select: { id: true } });
}
export async function datCv(userId: number, ma: unknown, co: boolean, nn: NN) {
  const c = await docCuaToi(userId, ma); const noi = { profile: { userId }, credentialId: c.to.ma };
  if (!co) { await prisma.cvCertification.deleteMany({ where: noi }); return { trongCv: false }; }
  if (c.tt === 'THU_HOI') throw new AppError('Tờ đã thu hồi không đưa vào CV được. / A revoked certificate cannot go on your CV.', 409, 'CERT_REVOKED');
  const hoSo = await hoSoCv(userId);
  await prisma.$transaction(async (tx) => {
    // Khoá hàng hồ sơ: bấm hai lần thật nhanh vẫn chỉ ra một dòng.
    await tx.$queryRaw`SELECT id FROM cv_profiles WHERE id = ${hoSo.id} FOR UPDATE`;
    if (await tx.cvCertification.findFirst({ where: noi, select: { id: true } })) return;
    await tx.cvCertification.create({ data: { profileId: hoSo.id, name: phan(c.to.khoa, nn).slice(0, 200), issuer: 'CuongThai', issueDate: c.to.ngayCap, credentialId: c.to.ma, url: `https://cuongthai.com/certificates/${c.to.ma}` } });
  });
  return { trongCv: true };
}
