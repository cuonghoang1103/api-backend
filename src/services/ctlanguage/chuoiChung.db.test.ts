/**
 * Chuỗi ngày học CHUNG trên CSDL THẬT (local): hợp `hoc_ngay` (web) + `ctl_so_tu_muc` loai 'ngay' (app iOS) + các nguồn
 * khác thành MỘT chuỗi; `/ielts/chuoi` trả chuỗi chung ở cấp đầu + chuỗi riêng của khoá trong `khoa`; học sách trên web
 * lần đầu trong ngày ⇒ có bản ghi `ngay` trong sổ tay đồng bộ (bản app iOS đang có thấy ngay).
 *
 *   WORK_DB_TEST=1 npx tsx --test src/services/ctlanguage/chuoiChung.db.test.ts
 *
 * Tạo 1 user tạm, chạy, xoá đúng user đó (FK CASCADE dọn các bảng). Không có DATABASE_URL ⇒ bỏ qua.
 */
import 'dotenv/config';
import { strict as assert } from 'node:assert';
import { test, after, before } from 'node:test';

const coDb = Boolean(process.env.DATABASE_URL);
const t = coDb ? test : test.skip;

let prisma: typeof import('../../config/database.js').prisma;
let chung: typeof import('./chuoiChung.js');
let ielts: typeof import('../ielts/ielts.service.js');
let thuan: typeof import('./chuoiChungThuan.js');
let uid = 0;

before(async () => {
  if (!coDb) return;
  prisma = (await import('../../config/database.js')).prisma;
  chung = await import('./chuoiChung.js');
  ielts = await import('../ielts/ielts.service.js');
  thuan = await import('./chuoiChungThuan.js');
  const tag = `ctlchuoi${Date.now().toString(36)}`;
  uid = (await prisma.user.create({ data: { username: tag, email: `${tag}@test.invalid` } })).id;
});

after(async () => {
  if (!coDb) return;
  if (uid) {
    await prisma.hocNgay.deleteMany({ where: { userId: uid } });
    await prisma.ieltsProgress.deleteMany({ where: { userId: uid } });
    await prisma.ctlSoTuMuc.deleteMany({ where: { userId: uid } });
    await prisma.user.delete({ where: { id: uid } }).catch(() => undefined);
  }
  await prisma.$disconnect();
});

t('web (hoc_ngay) + iPad (sổ tay) ⇒ một chuỗi; /ielts/chuoi kèm chuỗi riêng của khoá', async () => {
  const hom = thuan.ngayVN();
  const lui = (n: number) => thuan.luiNgay(hom, n);
  // Hôm kia học trên iPad (chỉ sổ tay), hôm qua học sách trên web.
  await prisma.ctlSoTuMuc.create({ data: { userId: uid, loai: 'ngay', khoa: lui(2), duLieu: {}, capNhat: new Date() } });
  await prisma.hocNgay.create({ data: { userId: uid, stage: 'sach1', day: lui(1), soViec: 3 } });
  // Bia mộ không tính (ngày đã học không xoá được, nhưng phòng dữ liệu cũ).
  await prisma.ctlSoTuMuc.create({ data: { userId: uid, loai: 'ngay', khoa: lui(5), duLieu: {}, capNhat: new Date(), xoa: true } });

  const c = await chung.layChuoiChung(uid);
  assert.equal(c.chuoi, 2);
  assert.equal(c.daHocHomNay, false);
  assert.equal(c.tongNgay, 2);
  assert.deepEqual(c.ngay[12], { day: lui(1), viec: 3, nguon: ['khoa'] });
  assert.deepEqual(c.ngay[11], { day: lui(2), viec: 1, nguon: ['soTu'] });

  // Hôm nay học câu nền trên web (qua /ielts/tien-do) ⇒ chuỗi 3, và sổ tay có ngày hôm nay cho app iOS cũ.
  await ielts.ghiTienDo(uid, [{ stage: 'caunen1', kind: 'bai', muc: 'cn1-khung', xong: true }]);
  const c2 = await chung.layChuoiChung(uid);
  assert.equal(c2.chuoi, 3);
  assert.equal(c2.daHocHomNay, true);
  const banGhi = await prisma.ctlSoTuMuc.findUnique({ where: { userId_loai_khoa: { userId: uid, loai: 'ngay', khoa: hom } } });
  assert.ok(banGhi && !banGhi.xoa, 'web học lần đầu trong ngày ⇒ có bản ghi ngay trong sổ tay');

  // Lần thứ hai trong ngày không ghi lại (phien_ban không nhảy).
  const pb = banGhi!.phienBan;
  await ielts.ghiTienDo(uid, [{ stage: 'caunen1', kind: 'bai', muc: 'cn1-nghe', xong: true }]);
  const lai = await prisma.ctlSoTuMuc.findUnique({ where: { userId_loai_khoa: { userId: uid, loai: 'ngay', khoa: hom } } });
  assert.equal(lai!.phienBan, pb);

  const k = await ielts.layChuoi(uid, 'sach1');
  assert.equal(k.chuoi, 3, 'cấp đầu = chuỗi chung');
  assert.deepEqual({ ...k.khoa }, { stage: 'sach1', chuoi: 1, kyLuc: 1, tongNgay: 1, daHocHomNay: false });
});

t('dekirucau1 là khoá hợp lệ; thẻ câu nền tiếng Nhật > 2.000 ký tự không bị cắt', async () => {
  const dai = Array.from({ length: 80 }, (_, i) => `${i.toString(16).padStart(8, '0')}:3,20261205,4,1,20261128`).join('|');
  assert.ok(dai.length > 2000);
  await ielts.ghiTienDo(uid, [{ stage: 'dekirucau1', kind: 'kehoach', muc: 'the-1', ghiChu: dai }]);
  const r = await ielts.layTienDo(uid, 'dekirucau1');
  const the = r.items.find((x) => x.kind === 'kehoach' && x.muc === 'the-1') as { ghiChu?: string | null } | undefined;
  assert.equal(the?.ghiChu, dai);
  // Khoá khác vẫn giữ trần 2.000.
  await ielts.ghiTienDo(uid, [{ stage: 'sach1', kind: 'kehoach', muc: 'ke-hoach', ghiChu: dai }]);
  const s = (await ielts.layTienDo(uid, 'sach1')).items.find((x) => x.kind === 'kehoach') as { ghiChu?: string | null } | undefined;
  assert.equal(s?.ghiChu?.length, 2000);
  await prisma.ieltsProgress.deleteMany({ where: { userId: uid } });
});
