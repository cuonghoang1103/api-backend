/**
 * CT Language — CHUỖI NGÀY HỌC CHUNG: phần CSDL. Luật: `chuoiChungThuan.ts` (đọc chú thích đầu tệp đó).
 *
 * Không thêm bảng nào — đọc hợp các bảng ĐÃ ghi ngày học (400 ngày gần nhất):
 *   hoc_ngay · ctl_so_tu_muc (loai 'ngay') · ctl_hoat_dong_ngay · ielts_vocab_reviews · ielts_cdt_attempts · ctl_luot_thi.
 * Dùng ở: `GET /api/v1/ctlanguage/chuoi` (app iOS — hợp đồng ở docs/ctl-parity.md) và `GET /api/v1/ielts/chuoi`
 * (web + app desktop — trả chuỗi chung ở cấp đầu, chuỗi riêng của khoá trong `khoa`).
 */
import { prisma } from '../../config/database.js';
import { luiNgay, ngayVN, tinhChuoi, type ChuoiNgay, type NgayCo } from './chuoiChungThuan.js';

const SO_NGAY_DOC = 400;

/** Mọi ngày có học của một người (mọi nguồn), từ `tuNgay` tới nay. */
export async function ngayCoHoc(userId: number, homNay = ngayVN()): Promise<NgayCo[]> {
  const tuNgay = luiNgay(homNay, SO_NGAY_DOC);
  const tuLuc = new Date(`${tuNgay}T00:00:00+07:00`);
  const [khoa, soTu, hoatDong, onThe, thiMay, thi] = await Promise.all([
    prisma.hocNgay.findMany({ where: { userId, day: { gte: tuNgay } }, select: { day: true, soViec: true } }),
    prisma.ctlSoTuMuc.findMany({ where: { userId, loai: 'ngay', xoa: false, khoa: { gte: tuNgay } }, select: { khoa: true }, take: 4_000 }),
    prisma.ctlHoatDongNgay.findMany({
      where: { userId, ngay: { gte: new Date(`${tuNgay}T00:00:00Z`) } },
      select: { ngay: true, giay: true, theOn: true, goi: true, thi: true },
    }),
    // Một ngày ôn nhiều thẻ chỉ cần một dòng — groupBy để khỏi kéo hàng nghìn bản ghi.
    prisma.ieltsVocabReview.groupBy({ by: ['ngay'], where: { userId, ngay: { gte: tuNgay } }, _count: { _all: true } }),
    prisma.ieltsCdtAttempt.findMany({ where: { userId, createdAt: { gte: tuLuc } }, select: { createdAt: true }, take: 5_000 }),
    prisma.ctlLuotThi.findMany({ where: { userId, nopLuc: { gte: tuLuc } }, select: { nopLuc: true }, take: 5_000 }),
  ]);
  const ds: NgayCo[] = [];
  for (const k of khoa) ds.push({ day: k.day, nguon: 'khoa', viec: k.soViec });
  for (const s of soTu) ds.push({ day: s.khoa, nguon: 'soTu' });
  for (const h of hoatDong) {
    const viec = h.theOn + h.goi + h.thi + (h.giay >= 60 ? 1 : 0);
    // Mở app vài giây không ôn gì thì chưa tính là học.
    if (viec > 0) ds.push({ day: h.ngay.toISOString().slice(0, 10), nguon: 'hoatDong', viec });
  }
  for (const o of onThe) ds.push({ day: o.ngay, nguon: 'onThe', viec: o._count._all });
  for (const t of thiMay) ds.push({ day: ngayVN(t.createdAt), nguon: 'thiMay' });
  for (const t of thi) if (t.nopLuc) ds.push({ day: ngayVN(t.nopLuc), nguon: 'thi' });
  return ds;
}

/** Chuỗi chung của một người — mọi nền tảng, mọi khoá. */
export async function layChuoiChung(userId: number, bayGio = new Date()): Promise<ChuoiNgay> {
  const homNay = ngayVN(bayGio);
  return tinhChuoi(await ngayCoHoc(userId, homNay), homNay);
}
