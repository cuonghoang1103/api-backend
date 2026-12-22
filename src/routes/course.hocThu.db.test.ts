/**
 * LUẬT HỌC THỬ (services/course/hocThu.ts) qua HTTP + CSDL thật (22/12/2026) — ma trận người xem × loại bài × đường API.
 *   WORK_DB_TEST=1 npx tsx --test src/routes/course.hocThu.db.test.ts
 *
 * Mọi bài trong CSDL đều bật `isFreePreview = true` (đúng như seed thật từng làm) để chứng minh cờ đó không còn tự mở bài.
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { giuMacDinhChoTest } from '../services/course/cheDoQuyen.js';

const RUN = process.env.WORK_DB_TEST === '1';
const tag = `hthu-${randomBytes(3).toString('hex')}`;
/** Mọi thứ mang chữ này không bao giờ được tới tay người chưa có quyền. */
const MAT = 'BI-MAT';
const DAI = 'x'.repeat(4500); // vượt NGUONG_BYTE ⇒ "có nội dung thật"

type Nguoi = 'khach' | 'thuong' | 'ghiDanhFree' | 'daMua' | 'pro' | 'admin';
type Khoa = { id: number; slug: string; thu1: number; thu2: number; quiz: number; kin: number; nhap: number };

describe('Luật học thử — ma trận quyền', { skip: !RUN }, () => {
  let base = '';
  let server: import('node:http').Server;
  let semesterId = 0;
  const token: Partial<Record<Nguoi, string>> = {};
  const uid: Partial<Record<Nguoi, number>> = {};
  const khoa: Record<string, Khoa> = {};
  const khoaPhu: number[] = [];

  const call = async (p: string, ai: Nguoi = 'khach', body?: unknown, tk?: string) => {
    const t = tk ?? token[ai];
    const res = await fetch(`${base}${p}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, cache: res.headers.get('cache-control') ?? '', body: (await res.json().catch(() => ({}))) as any };
  };
  const C = '/api/v1/courses';

  const bai = (ten: string, sortOrder: number, dau: string, x: Record<string, unknown> = {}) => ({
    title: ten, slug: `${tag}-${ten}-${randomBytes(2).toString('hex')}`, sortOrder, isFreePreview: true, isPublished: true, lessonType: 'VIDEO',
    content: `<p>${dau}-noi-dung ${DAI}</p>`, videoUrl: `https://youtu.be/${dau}video`,
    details: { create: { videoUrl: `https://youtu.be/${dau}video`, videoUrlYt: `https://youtu.be/${dau}video`, sourceCodeUrl: `https://x.test/${dau}`, teachingNotes: `${MAT}-ghi-chu`, quizData: { dap: dau } } },
    documents: { create: [{ title: `${dau}.pdf`, fileUrl: `https://x.test/${dau}.pdf`, fileSizeBytes: BigInt(1), fileType: 'pdf' }] },
    assignments: { create: [{ title: `${dau}-bai-tap`, instructions: `${dau}-de-bai` }] },
    phuDe: { create: { videoId: `${dau}`.slice(0, 11), cues: [{ t: 0, en: `${dau}-loi-giang` }], soCau: 1, soTu: 1 } },
    ...x,
  });
  const taoKhoa = async (ma: string, data: Record<string, unknown>, sections?: unknown[]) => {
    const c = await prisma.course.create({
      data: {
        slug: `${tag}-${ma}`, title: `${ma} ${tag}`, status: 'PUBLISHED', isPublished: true, semesterId, ...data,
        // sortOrder của chương cố ý ngược thứ tự tạo: bài thử phải theo thứ tự HIỂN THỊ.
        sections: { create: sections ?? [
          { title: 'Chương 2', sortOrder: 2, lessons: { create: [bai('kin', 0, MAT)] } },
          { title: 'Chương 1', sortOrder: 1, lessons: { create: [
            bai('nhap', 0, MAT, { isPublished: false }), bai('thu1', 1, 'CONG-KHAI'), bai('quiz', 2, MAT, { lessonType: 'QUIZ' }), bai('thu2', 3, 'CONG-KHAI'),
          ] } },
        ] },
      } as any,
      include: { sections: { include: { lessons: true } } },
    });
    const id = (t: string) => c.sections.flatMap((s) => s.lessons).find((l) => l.title === t)?.id ?? 0;
    return { id: c.id, slug: c.slug, thu1: id('thu1'), thu2: id('thu2'), quiz: id('quiz'), kin: id('kin'), nhap: id('nhap') };
  };

  before(async () => {
    const app = express();
    app.use(express.json());
    app.use(C, (await import('./course.routes.js')).default);
    app.use('/api/v1/video-hoc', (await import('./video.routes.js')).default);
    app.use('/api/v1/hoc-lieu', (await import('./hocLieu.routes.js')).default);
    app.use(errorHandler);
    giuMacDinhChoTest();
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

    const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, update: {}, create: { name: 'ROLE_ADMIN' } });
    for (const n of ['thuong', 'ghiDanhFree', 'daMua', 'pro', 'admin'] as const) {
      const u = await prisma.user.create({ data: {
        username: `${tag}_${n}`.replace(/-/g, '_'), email: `${tag}-${n}@example.com`, password: 'x',
        ...(n === 'pro' ? { isPro: true } : {}), ...(n === 'admin' ? { roles: { create: { roleId: role.id } } } : {}),
      } });
      uid[n] = u.id;
      token[n] = jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: 0 }, config.jwtSecret);
    }
    semesterId = (await prisma.semester.create({ data: { name: tag, code: tag, ordinal: 100_000 + Math.floor(Math.random() * 1e9) } as any })).id;
    khoa.free = await taoKhoa('free', { accessType: 'FREE', isFree: true });
    khoa.paid = await taoKhoa('paid', { accessType: 'PAID', isFree: false, price: 100000 });
    khoa.code = await taoKhoa('code', { accessType: 'CODE', isFree: false });
    khoa.rieng = await taoKhoa('rieng', { accessType: 'FREE', isFree: true, status: 'ADMIN_ONLY', isPublished: false });
    khoa.nhap = await taoKhoa('nhap', { accessType: 'FREE', isFree: true, status: 'DRAFT', isPublished: false });
    khoa.mot = await taoKhoa('mot', { accessType: 'FREE', isFree: true }, [{ title: 'C', sortOrder: 0, lessons: { create: [bai('thu1', 0, 'CONG-KHAI')] } }]);
    khoa.sapCo = await taoKhoa('sapco', { accessType: 'FREE', isFree: true }, [{ title: 'C', sortOrder: 0, lessons: { create: [
      { title: 'kin', slug: `${tag}-khung`, sortOrder: 0, isFreePreview: true, isPublished: true, content: `${MAT} khung ngắn` },
    ] } }]);
    khoaPhu.push(...Object.values(khoa).map((k) => k.id));
    // ghiDanhFree: có dòng ghi danh FREE ở cả khoá free lẫn khoá paid (khoá từng miễn phí rồi đổi giá) — không được mở khoá paid.
    for (const k of ['free', 'paid']) await prisma.enrollment.create({ data: { userId: uid.ghiDanhFree!, courseId: khoa[k]!.id } });
    await prisma.enrollment.create({ data: { userId: uid.daMua!, courseId: khoa.paid.id, source: 'PAID' } as any });
    await prisma.courseOrder.create({ data: { userId: uid.daMua!, courseId: khoa.paid.id, orderCode: tag, amount: 100000, status: 'PAID' } as any });
    await prisma.enrollment.create({ data: { userId: uid.daMua!, courseId: khoa.code.id, source: 'CODE' } as any });
  });

  after(async () => {
    server?.close();
    const u = Object.values(uid) as number[];
    await prisma.courseOrder.deleteMany({ where: { userId: { in: u } } }).catch(() => {});
    await prisma.enrollment.deleteMany({ where: { userId: { in: u } } }).catch(() => {});
    await prisma.course.deleteMany({ where: { id: { in: khoaPhu } } }).catch(() => {});
    if (semesterId) await prisma.semester.delete({ where: { id: semesterId } }).catch(() => {});
    await prisma.userRole.deleteMany({ where: { userId: { in: u } } }).catch(() => {});
    await prisma.user.deleteMany({ where: { id: { in: u } } }).catch(() => {});
    await prisma.$disconnect();
  });

  const khongLo = (b: unknown, noi: string) => assert.ok(!JSON.stringify(b).includes(MAT), `${noi} lộ nội dung khoá`);

  /** true = học được cả khoá. */
  const QUYEN: Record<'free' | 'paid' | 'code', Record<Nguoi, boolean>> = {
    free: { khach: false, thuong: true, ghiDanhFree: true, daMua: true, pro: true, admin: true },
    paid: { khach: false, thuong: false, ghiDanhFree: false, daMua: true, pro: true, admin: true },
    code: { khach: false, thuong: false, ghiDanhFree: false, daMua: true, pro: true, admin: true },
  };

  for (const ma of ['free', 'paid', 'code'] as const) {
    for (const ai of Object.keys(QUYEN[ma]) as Nguoi[]) {
      const day = QUYEN[ma][ai];
      const chan = ai === 'khach' ? 401 : 402;
      it(`${ai} × khoá ${ma}: ${day ? 'học cả khoá' : 'chỉ 2 bài đầu'}`, async () => {
        const k = khoa[ma]!;
        // Bài học thử
        for (const id of [k.thu1, k.thu2]) {
          const r = await call(`${C}/${k.id}/lessons/${id}`, ai);
          assert.equal(r.status, 200);
          assert.match(r.body.data.content, /CONG-KHAI-noi-dung/);
          assert.ok(r.body.data.videoTracks[0].url);
          assert.equal(r.body.data.isFreePreview, true);
          if (!day) khongLo(r.body, 'bài thử');
        }
        // Bài thường + quiz
        for (const id of [k.kin, k.quiz]) {
          const r = await call(`${C}/${k.id}/lessons/${id}`, ai);
          assert.equal(r.status, day ? 200 : chan, `bài ${id}`);
          if (day) { assert.match(r.body.data.content, /BI-MAT-noi-dung/); assert.equal(r.body.data.isFreePreview, false); } else { khongLo(r.body, 'bài kín'); assert.match(r.body.message, /học tiếp/); }
          assert.equal((await call(`${C}/lessons/${id}/assignments`, ai)).status, day ? 200 : chan);
        }
        // Bài nháp
        const nhap = await call(`${C}/${k.id}/lessons/${k.nhap}`, ai);
        assert.equal(nhap.status, ai === 'admin' ? 200 : 404);
        // Các đường trả cả khoá: mục lục đủ tên bài, nội dung thì không
        for (const p of [`${C}/${k.slug}`, `${C}/${k.slug}?gon=1`, `${C}/${k.id}/curriculum`, `${C}/semester/${semesterId}`]) {
          const r = await call(p, ai);
          assert.equal(r.status, 200, p);
          const goc = p.includes('semester') ? r.body.data.find((c: any) => c.id === k.id) : r.body.data;
          const ds = (Array.isArray(goc) ? goc : goc.sections).flatMap((s: any) => s.lessons);
          for (const id of [k.thu1, k.thu2, k.quiz, k.kin]) assert.ok(ds.some((l: any) => l.id === id && l.title), `${p} thiếu tên bài`);
          if (ai !== 'admin') {
            assert.ok(!ds.some((l: any) => l.id === k.nhap), `${p} lộ bài nháp`);
            assert.deepEqual(ds.filter((l: any) => l.isFreePreview).map((l: any) => l.id).sort(), [k.thu1, k.thu2].sort(), `${p}: nhãn Học thử`);
          }
          if (!day) {
            const kin = ds.find((l: any) => l.id === k.kin);
            for (const f of ['content', 'videoUrl', 'videoTracks', 'sourceCodeUrl', 'teachingNotes', 'details']) assert.equal(kin[f], undefined, `${p}.${f}`);
            khongLo(goc, p);
          }
        }
        if (ai === 'khach') {
          for (const p of [`/api/v1/video-hoc/phu-de/${k.thu1}`, `/api/v1/hoc-lieu?action=outline&course=${k.slug}`, `${C}/lessons/${k.kin}/ai/asks`, `${C}/${k.id}/documents`]) assert.equal((await call(p)).status, 401, p);
          return;
        }
        // Phụ đề, phòng video, lệnh trong video, hỏi đáp gia sư
        for (const d of ['phu-de', 'phong', 'lenh', 'co-phu-de']) {
          assert.equal((await call(`/api/v1/video-hoc/${d}/${k.thu1}`, ai)).status, 200, `${d} bài thử`);
          const r = await call(`/api/v1/video-hoc/${d}/${k.kin}`, ai);
          assert.equal(r.status, day ? 200 : 402, `${d} bài kín`);
          if (!day) khongLo(r.body, d);
        }
        assert.equal((await call(`${C}/lessons/${k.kin}/ai/asks`, ai)).status, day ? 200 : 402);
        const hoi = day ? null : await call(`${C}/lessons/${k.kin}/ai/ask`, ai, { question: 'tóm tắt bài' });
        if (hoi) { assert.equal(hoi.status, 402); khongLo(hoi.body, 'gia sư'); }
        const thuVien = await call(`/api/v1/video-hoc/khoa/${k.id}`, ai);
        assert.equal(thuVien.body.data.length > 0, day);
        // Học liệu của CuongMini
        const ml = await call(`/api/v1/hoc-lieu?action=outline&course=${k.slug}`, ai);
        const mo = ml.body.data.chuong.flatMap((c: any) => c.bai).filter((b: any) => b.mo).map((b: any) => b.id);
        assert.equal(mo.length, day ? 4 : 2);
        const doc = await call(`/api/v1/hoc-lieu?action=lesson&course=${k.slug}&lesson=${k.kin}`, ai);
        if (day) assert.match(JSON.stringify(doc.body), /BI-MAT/); else { assert.equal(doc.body.data.khoa_noi_dung, true); khongLo(doc.body, 'học liệu'); }
      });
    }
  }

  it('ghi danh FREE sót lại không tải được tài liệu của khoá đã đổi sang trả phí', async () => {
    assert.equal((await call(`${C}/${khoa.paid!.id}/documents`, 'ghiDanhFree')).status, 402);
    assert.equal((await call(`${C}/${khoa.paid!.id}/documents`, 'daMua')).status, 200);
    assert.equal((await call(`${C}/${khoa.free!.id}/documents`, 'ghiDanhFree')).status, 200);
  });

  it('học thử không tạo ghi danh ở khoá trả phí; khoá miễn phí tích tiến độ là tự ghi danh', async () => {
    assert.equal((await call(`${C}/${khoa.paid!.id}/progress`, 'thuong', { lessonId: khoa.paid!.thu1, isCompleted: true })).status, 402);
    assert.equal(await prisma.enrollment.count({ where: { userId: uid.thuong } }), 0);
    assert.equal((await call(`${C}/${khoa.free!.id}/progress`, 'thuong', { lessonId: khoa.free!.thu1, isCompleted: true })).status, 200);
    assert.equal(await prisma.enrollment.count({ where: { userId: uid.thuong } }), 1);
  });

  it('khoá 1 bài ⇒ bài đó học thử; khoá toàn bài "sắp có" ⇒ không bài nào', async () => {
    const mot = await call(`${C}/${khoa.mot!.slug}`);
    assert.deepEqual(mot.body.data.sections[0].lessons.map((l: any) => l.isFreePreview), [true]);
    const sap = await call(`${C}/${khoa.sapCo!.slug}`);
    assert.deepEqual(sap.body.data.sections[0].lessons.map((l: any) => l.isFreePreview), [false]);
    khongLo(sap.body, 'khoá sắp có');
    assert.equal((await call(`${C}/${khoa.sapCo!.id}/lessons/${khoa.sapCo!.kin}`)).status, 401);
  });

  it('khoá ADMIN_ONLY và khoá nháp: khách lẫn người thường 404 ở mọi đường; admin vào được', async () => {
    for (const ma of ['rieng', 'nhap']) {
      const k = khoa[ma]!;
      for (const ai of ['khach', 'thuong', 'pro'] as const) {
        for (const p of [`${C}/${k.slug}`, `${C}/${k.id}/lessons/${k.thu1}`, `${C}/${k.id}/curriculum`]) {
          assert.equal((await call(p, ai)).status, 404, `${ma} ${ai} ${p}`);
        }
        const ky = await call(`${C}/semester/${semesterId}?includeDraft=true&gon=1`, ai);
        assert.ok(!ky.body.data.some((c: any) => c.id === k.id), 'includeDraft chỉ dành cho admin');
      }
      assert.equal((await call(`${C}/${k.slug}`, 'admin')).status, 200);
      assert.equal((await call(`${C}/${k.id}/lessons/${k.kin}`, 'admin')).status, 200);
    }
  });

  it('WEB-42: DANH SÁCH khoá (mọi biến thể × mọi người) không bao giờ mang thân bài, không có khoá nháp / ADMIN_ONLY', async () => {
    const an = [khoa.rieng!.id, khoa.nhap!.id];
    for (const q of ['', '&gon=1']) for (const ai of ['khach', 'thuong', 'ghiDanhFree', 'daMua', 'pro', 'admin'] as const) {
      const r = await call(`${C}?academy=1&size=50&keyword=${tag}${q}`, ai);
      assert.equal(r.status, 200);
      const ten = `${ai}${q}`;
      assert.ok(r.body.data.length >= 3, ten);
      assert.ok(!r.body.data.some((c: any) => an.includes(c.id)), `${ten}: lộ khoá ẩn`);
      khongLo(r.body, ten);
      assert.doesNotMatch(JSON.stringify(r.body), /CONG-KHAI|"(content|lessons|sections|details|videoTracks|quizData|assignments|documents)":/, ten);
      // Nhãn quyền theo chế độ đang hiệu lực.
      const theo = Object.fromEntries(r.body.data.map((c: any) => [c.id, c]));
      assert.deepEqual([khoa.free, khoa.paid, khoa.code].map((k) => theo[k!.id].accessType), ['FREE', 'PAID', 'CODE'], ten);
      assert.deepEqual([theo[khoa.free!.id].isFree, theo[khoa.paid!.id].price], [true, 100000], ten);
      if (ai === 'khach') assert.doesNotMatch(r.cache, /private/); else assert.match(r.cache, /no-store/, ten);
      // Mặc định: isEnrolled = VÀO HỌC ĐƯỢC, trùng với trang chi tiết (ghi danh FREE sót lại không mở khoá trả phí).
      if (!q) for (const ma of ['free', 'paid', 'code'] as const) {
        assert.equal(theo[khoa[ma]!.id].isEnrolled, QUYEN[ma][ai], `${ten} ${ma}`);
        assert.equal((await call(`${C}/${khoa[ma]!.slug}?gon=1`, ai)).body.data.isEnrolled, QUYEN[ma][ai], `chi tiết ${ten} ${ma}`);
      }
    }
  });

  it('bản gọn của admin có khoá nháp ⇒ không cho tầng cache chung giữ', async () => {
    const p = `${C}/semester/${semesterId}?includeDraft=true&gon=1`;
    const ad = await call(p, 'admin');
    assert.ok(ad.body.data.some((c: any) => c.id === khoa.nhap!.id));
    assert.match(ad.cache, /private, no-store/);
    assert.match((await call(p)).cache, /public/);
  });

  it('thời lượng: cột cũ (người xem ghi) không lọt ra nơi nào, kể cả màn soạn của admin', async () => {
    const k = khoa.code!;
    await prisma.lesson.update({ where: { id: k.thu2 }, data: { videoDurationSeconds: 15574 } });
    await prisma.lessonDetail.update({ where: { lessonId: k.thu2 }, data: { videoUrlVi: 'https://x.test/b.mp4', videoPlatformVi: 'DIRECT', defaultVideoTrack: 'VI' } });
    const lay = (r: any) => r.body.data.sections.flatMap((s: any) => s.lessons).find((l: any) => l.id === k.thu2);
    const soan = await call(`${C}/admin/${k.id}`, 'admin');
    assert.equal(lay(soan).videoDurationSeconds, 0);
    for (const ai of ['khach', 'admin'] as const) {
      const l = lay(await call(`${C}/${k.slug}?gon=1`, ai));
      assert.deepEqual([l.videoDurationSeconds, l.coVideo], [0, true], ai);
    }
  });

  it('admin soạn khoá nhận cờ GỐC trong CSDL (lưu lại không làm đổi dữ liệu)', async () => {
    const r = await call(`${C}/semester/${semesterId}?includeDraft=true`, 'admin');
    const l = r.body.data.find((c: any) => c.id === khoa.free!.id).sections.flatMap((s: any) => s.lessons).find((x: any) => x.id === khoa.free!.kin);
    assert.equal(l.isFreePreview, true);
  });

  it('JWT hết hạn nhưng còn làm mới được ⇒ 401 (app/web tự làm mới), không lặng lẽ thành khách; token hỏng ⇒ khách', async () => {
    const now = Math.floor(Date.now() / 1000);
    const ky = (iat: number) => jwt.sign({ userId: uid.thuong, username: 'a', email: 'a@example.com', roles: [], roleVersion: 0, iat, exp: iat + 60 }, config.jwtSecret);
    const p = `${C}/${khoa.free!.slug}?gon=1`;
    assert.equal((await call(p, 'khach', undefined, ky(now - 86400))).status, 401);
    assert.equal((await call(p, 'khach', undefined, ky(now - 40 * 86400))).body.data.isEnrolled, false);
    assert.equal((await call(p, 'khach', undefined, 'hong.hong.hong')).status, 200);
  });

  it('báo thời lượng từ trình phát của người xem: nhận lời gọi (app cũ) nhưng không ghi gì', async () => {
    const k = khoa.free!;
    await prisma.lessonDetail.update({ where: { lessonId: k.thu1 }, data: { videoUrlVi: 'https://x.test/a.mp4', videoPlatformVi: 'DIRECT', defaultVideoTrack: 'VI' } });
    const doc = async () => (await prisma.lesson.findUniqueOrThrow({ where: { id: k.thu1 } })).videoDurationSeconds;
    await call(`${C}/lessons/${k.thu1}/duration`, 'thuong', { seconds: 15574, track: 'YT' });
    await call(`${C}/lessons/${k.thu1}/duration`, 'thuong', { seconds: 15574 });
    const r = await call(`${C}/lessons/${k.thu1}/duration`, 'thuong', { seconds: 420, track: 'VI' });
    assert.deepEqual([r.status, r.body.data.videoDurationSeconds, await doc()], [200, 0, 0]);
  });

  it('ghi lượt làm quiz: đúng cửa quyền của bài, chấm ở máy chủ, có giới hạn lượt', async () => {
    const DE = { questions: [{ id: 'q1', question: 'Q?', options: ['a', 'b'], correctIndex: 1, points: 1 }] };
    const { quiz } = khoa.paid!;
    const quizFree = khoa.free!.quiz;
    for (const id of [quiz, quizFree]) await prisma.lesson.update({ where: { id }, data: { lessonType: 'QUIZ', details: { update: { quizData: DE } } } });
    const goi = (id: number, viec: string, ai: Nguoi, b: unknown = {}) => call(`${C}/lessons/${id}/quiz/${viec}`, ai, b);
    for (const viec of ['start', 'submit']) {
      assert.equal((await goi(quiz, viec, 'khach')).status, 401);
      assert.equal((await goi(quiz, viec, 'thuong')).status, 402, 'bài khoá trả phí');
      assert.equal((await goi(khoa.nhap!.quiz, viec, 'thuong')).status, 404, 'khoá nháp');
    }
    assert.equal(await prisma.lessonQuizAttempt.count({ where: { lessonId: { in: [quiz, khoa.nhap!.quiz] } } }), 0, 'bị chặn thì không ghi hàng nào');
    /* Bài quiz không bao giờ là bài học thử (hocThu.ts) ⇒ khoá trả phí thì 402; khoá miễn phí thì ai đăng nhập cũng làm được. */
    assert.equal((await goi(quizFree, 'start', 'thuong')).status, 200, 'khoá miễn phí');
    assert.equal((await goi(quiz, 'start', 'daMua')).status, 200);
    const r = await goi(quiz, 'submit', 'daMua', { answers: { q1: [1] }, correct: 99, userId: uid.admin });
    assert.deepEqual([r.status, r.body.data.correct, r.body.data.total], [200, 1, 1]);
    const h = await prisma.lessonQuizAttempt.findMany({ where: { lessonId: quiz } });
    assert.deepEqual(h.map((x) => [x.userId, !!x.submittedAt]), [[uid.daMua, true]], 'ghi cho đúng người trong token');
    let ma = 0;
    for (let i = 0; i < 31; i++) ma = (await goi(quiz, 'start', 'pro')).status;
    assert.equal(ma, 429);
  });
});
