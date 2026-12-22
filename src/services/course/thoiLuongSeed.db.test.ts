/**
 * scripts/thoi-luong-seed.mjs + truy vấn gộp trên CSDL thật:
 *   WORK_DB_TEST=1 DATABASE_URL=… npx tsx --test src/services/course/thoiLuongSeed.db.test.ts
 */
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { prisma } from '../../config/database.js';
import { videoCuaKhoa } from '../video/phuDe.service.js';
import { chotThoiLuong, tongThoiLuong, tongThoiLuongTheoKhoa } from './thoiLuongVideo.js';
// @ts-expect-error — script .mjs không có khai báo kiểu
import { chay } from '../../../scripts/thoi-luong-seed.mjs';

const M = 'https://media.example/videos/bai-giang/k';
const YT = 'https://youtu.be/abcdefghijk';
const DEM = {
  'videos/bai-giang/k/a.mp4': { giay: 714 }, 'videos/bai-giang/k/b.mp4': { giay: 600 }, 'videos/bai-giang/k/ex.mp4': { giay: 65 },
};
const chaySeed = async (apply = true) => {
  const dong: string[] = [];
  const kq = await chay(prisma, { apply, dem: DEM, log: (s: string) => dong.push(s) });
  return { ...kq, chu: dong.join('\n') };
};

describe('seed thời lượng', { skip: process.env.WORK_DB_TEST !== '1' }, () => {
  const tag = `tl-${process.pid}`;
  let khoa: { id: number }; let user: { id: number };
  const id: Record<string, number> = {};
  before(async () => {
    khoa = await prisma.course.create({ data: { slug: tag, title: tag, isPublished: true, status: 'PUBLISHED', totalDurationSeconds: 99999 } });
    const sec = await prisma.courseSection.create({ data: { courseId: khoa.id, title: 's' } });
    const bai = async (ten: string, giay: number, videoUrl: string | null, details?: Record<string, unknown>, isPublished = true) => {
      id[ten] = (await prisma.lesson.create({ data: {
        sectionId: sec.id, title: ten, slug: `${tag}-${ten}`, isPublished, videoUrl, videoDurationSeconds: giay, ...(details ? { details: { create: details } } : {}),
      } as never })).id;
    };
    await bai('sai12gio', 43200, `${M}/a.mp4`, { videoUrl: `${M}/a.mp4`, videoUrlVi: `${M}/a.mp4`, videoUrlYt: YT });
    await bai('caHai', 0, `${M}/b.mp4`, { videoUrl: `${M}/b.mp4`, videoUrlVi: `${M}/b.mp4`, videoUrlEn: `${M}/ex.mp4` });
    await bai('trung', 0, `${M}/a.mp4`, { videoUrl: `${M}/a.mp4`, videoUrlVi: `${M}/a.mp4` });
    await bai('chiYt', 19304, YT, { videoUrl: YT, videoUrlYt: YT });
    await bai('chuaDo', 5000, `${M}/moi.mp4`, { videoUrl: `${M}/moi.mp4`, videoUrlVi: `${M}/moi.mp4` });
    await bai('adminTai', 0, null, { videoUrlEn: 'https://media.example/videos/lesson/x.mp4', videoEnSeconds: 120 });
    await bai('nhap', 0, `${M}/b.mp4`, { videoUrlVi: `${M}/b.mp4` }, false);
    await bai('doc', 0, null);
    user = await prisma.user.create({ data: { username: tag, email: `${tag}@x.test`, password: 'x' } as never });
    const gd = await prisma.enrollment.create({ data: { userId: user.id, courseId: khoa.id } });
    await prisma.lessonProgress.create({ data: { enrollmentId: gd.id, lessonId: id.sai12gio!, isCompleted: true, watchTimeSeconds: 321, lastPositionSeconds: 45 } as never });
  });
  after(async () => {
    await prisma.course.deleteMany({ where: { slug: tag } });
    await prisma.user.deleteMany({ where: { username: tag } });
    await prisma.$disconnect();
  });
  const doc = async () => Object.fromEntries(await Promise.all(Object.entries(id).map(async ([ten, i]) =>
    [ten, (await prisma.lesson.findUniqueOrThrow({ where: { id: i } })).videoDurationSeconds])));

  it('xem trước không ghi gì', async () => {
    await chaySeed(false);
    assert.equal((await doc()).sai12gio, 43200);
  });

  it('ghi số thật, bỏ số YouTube/số cũ, giữ số admin tải lên, không đụng tiến độ; chạy lại không đổi gì', async () => {
    const tienDo = JSON.stringify(await prisma.lessonProgress.findMany({ where: { lessonId: id.sai12gio } }));
    const capNhat = (await prisma.lesson.findUniqueOrThrow({ where: { id: id.sai12gio } })).updatedAt.getTime();
    const kq = await chaySeed();
    assert.deepEqual(await doc(), { sai12gio: 714, caHai: 665, trung: 714, chiYt: 0, chuaDo: 0, adminTai: 120, nhap: 600, doc: 0 });
    assert.match(kq.chu, /12:00:00 → 11:54/);
    assert.match(kq.chu, /video chưa có thời lượng/);
    // a (một lần) + b + ex + admin
    assert.equal((await prisma.course.findUniqueOrThrow({ where: { id: khoa.id } })).totalDurationSeconds, 714 + 600 + 65 + 120);
    assert.equal(JSON.stringify(await prisma.lessonProgress.findMany({ where: { lessonId: id.sai12gio } })), tienDo);
    assert.equal((await prisma.lesson.findUniqueOrThrow({ where: { id: id.sai12gio } })).updatedAt.getTime(), capNhat);
    const lai = await chaySeed();
    assert.deepEqual([lai.bai, lai.chiTiet, lai.khoa], [0, 0, 0]);
  });

  it('thư viện video YouTube: độ dài lấy từ phụ đề, không phải giờ bài giảng của mình', async () => {
    await prisma.lessonTranscript.create({ data: { lessonId: id.sai12gio!, videoId: 'abcdefghijk', cues: [{ t: 0, en: 'a' }, { t: 5000.4, en: 'b' }], soCau: 2, soTu: 2 } });
    assert.deepEqual((await videoCuaKhoa(khoa.id)).map((v) => [v.lessonId, v.giay]), [[id.sai12gio, 5000]]);
  });

  it('truy vấn gộp của danh sách = hàm tính của trang khoá', async () => {
    const bai = await prisma.lesson.findMany({ where: { section: { courseId: khoa.id }, isPublished: true }, include: { details: true } });
    const mong = { giay: 1499, giayVi: 1314, giayEn: 185, soVideo: 5, soDaDo: 4 };
    assert.deepEqual(tongThoiLuong(bai), mong);
    assert.deepEqual((await tongThoiLuongTheoKhoa([khoa.id])).get(khoa.id), mong);
  });

  it('admin đổi link ⇒ bỏ số của tệp cũ; gõ tay chỉ khi chưa đo', async () => {
    const truoc = await prisma.lesson.findUniqueOrThrow({ where: { id: id.trung }, include: { details: true } });
    await prisma.lessonDetail.update({ where: { lessonId: id.trung }, data: { videoUrlVi: `${M}/thay.mp4`, videoUrl: `${M}/thay.mp4` } });
    assert.equal(await chotThoiLuong(id.trung!, truoc, 714), 0, 'form gửi lại số cũ thì không tính là gõ tay');
    assert.equal((await prisma.lessonDetail.findUniqueOrThrow({ where: { lessonId: id.trung } })).videoViSeconds, null);
    assert.equal(await chotThoiLuong(id.trung!, null, 400), 400);
    assert.equal(await chotThoiLuong(id.trung!, null, 999), 400);
  });
});
