/**
 * Trang Chứng nhận qua HTTP thật + Postgres. Không có CSDL ⇒ tự bỏ qua.
 *   DATABASE_URL=… npx tsx --test src/routes/certificate.db.test.ts
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const { default: express } = await import('express');
const { default: jwt } = await import('jsonwebtoken');
const { config } = await import('../config/env.js');
const { prisma } = await import('../config/database.js');
const { errorHandler } = await import('../middleware/errorHandler.js');

const RUN = await (async () => {
  if (!process.env.DATABASE_URL || !['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(process.env.DATABASE_URL).hostname)) return false;
  try { await Promise.race([prisma.$queryRaw`SELECT 1 FROM "certificates" LIMIT 1`, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]); return true; } catch { return false; }
})();
const tag = `cn${Date.now().toString(36)}`;
type U = { id: number; token: string };

describe('chứng nhận (HTTP + CSDL)', { skip: !RUN ? 'không có CSDL' : false }, () => {
  let base = ''; let server: import('node:http').Server; const ids: number[] = []; const khoa: number[] = [];
  let A: U; let B: U; let ghiDanhA = 0;
  const maA = `CUONGTHAI-2026-${tag.toUpperCase()}A`; const maB = `CUONGTHAI-2026-${tag.toUpperCase()}B`;
  const nguoi = async (ten: string, d: Record<string, unknown> = {}): Promise<U> => {
    const u = await prisma.user.create({ data: { username: `${tag}_${ten}`, email: `${tag}_${ten}@example.invalid`, birthYear: 2003, ...d } }); ids.push(u.id);
    const v = Number((await prisma.user.findUniqueOrThrow({ where: { id: u.id } })).roleVersion);
    return { id: u.id, token: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: v }, config.jwtSecret, { expiresIn: '1h' }) };
  };
  const goi = async (u: U | null, p: string, init: RequestInit = {}) => {
    const r = await fetch(`${base}/api/v1${p}`, { ...init, headers: { ...(typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : {}), ...(u ? { Authorization: `Bearer ${u.token}` } : {}) } });
    const buf = Buffer.from(await r.arrayBuffer()); let j: any = null; try { j = JSON.parse(buf.toString()); } catch { /* tệp */ }
    return { status: r.status, h: r.headers, buf, chu: buf.toString('utf8'), j, data: j?.data };
  };

  before(async () => {
    const { default: certificateRoutes } = await import('./certificate.routes.js'); const { default: courseRoutes } = await import('./course.routes.js');
    const app = express(); app.use(express.json()); app.use('/api/v1/certificates', certificateRoutes); app.use('/api/v1/courses', courseRoutes); app.use(errorHandler);
    server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    A = await nguoi('a', { fullName: 'Trần Thị Bưởi' }); B = await nguoi('b');
    const c = await prisma.course.create({ data: { title: `Git ${tag}|||Git tiếng Việt ${tag}`, slug: `${tag}-git`, isPublished: true, isFree: true, accessType: 'FREE' } }); khoa.push(c.id);
    for (const [u, ma] of [[A, maA], [B, maB]] as const) {
      const e = await prisma.enrollment.create({ data: { userId: u.id, courseId: c.id } }); if (u === A) ghiDanhA = e.id;
      await prisma.certificate.create({ data: { userId: u.id, courseId: c.id, enrollmentId: e.id, certificateNumber: ma, issuedAt: new Date('2026-08-01T00:00:00Z') } });
    }
  });
  after(async () => {
    await prisma.course.deleteMany({ where: { id: { in: khoa } } }); await prisma.user.deleteMany({ where: { id: { in: ids } } });
    server?.closeAllConnections(); server?.close(); await prisma.$disconnect();
  });

  it('người lạ tra mã cũ: thấy tên, khoá, ngày; không thấy email, tên đăng nhập, năm sinh, id người dùng', async () => {
    const r = await goi(null, `/certificates/verify/${maA.toLowerCase()}`);
    assert.equal(r.status, 200); assert.equal(r.data.userName, 'Trần Thị Bưởi'); assert.equal(r.data.certificateNumber, maA); assert.equal(r.data.loai, 'HOAN_THANH');
    assert.doesNotMatch(r.chu, new RegExp(`${tag}_a|example\\.invalid|2003|userId|email|username`));
    const b = await goi(null, `/certificates/verify/${maB}`); // người chưa khai tên thật
    assert.equal(b.status, 200); assert.equal(b.data.userName, ''); assert.doesNotMatch(b.chu, new RegExp(`${tag}_b`));
  });
  it('mã theo số ghi danh: chỉ chủ xem được', async () => {
    assert.equal((await goi(null, `/certificates/enrollment/${ghiDanhA}`)).status, 401);
    assert.equal((await goi(B, `/certificates/enrollment/${ghiDanhA}`)).status, 404);
    assert.equal((await goi(A, `/certificates/enrollment/${ghiDanhA}`)).status, 200);
  });
  it('id rác ⇒ 400, không phải 500', async () => {
    for (const p of ['/certificates/enrollment/abc', '/certificates/enrollment/99999999999', '/certificates/course/NaN']) assert.equal((await goi(A, p)).status, 400, p);
    assert.equal((await goi(A, '/certificates/0/redeem', { method: 'POST' })).status, 400);
  });
  it('cả lớp chung một IP cùng mở một tờ: không ai bị chặn', async () => {
    const r = await Promise.all(Array.from({ length: 80 }, () => goi(null, `/certificates/verify/${maA}`)));
    assert.deepEqual([...new Set(r.map((x) => x.status))], [200]);
  });
  it('ảnh và PDF: đúng loại, đúng cỡ; tên tệp lạ hay mã lạ ⇒ 404', async () => {
    const { default: sharp } = await import('sharp');
    const cs = await goi(null, `/certificates/tep/${maA}/chia-se.png?nn=en`); assert.equal(cs.h.get('content-type'), 'image/png'); const m = await sharp(cs.buf).metadata(); assert.deepEqual([m.width, m.height], [1200, 630]);
    const pdf = await goi(null, `/certificates/tep/${maA}/to.pdf?tai=1`); assert.equal(pdf.buf.subarray(0, 5).toString(), '%PDF-'); assert.match(pdf.h.get('content-disposition')!, new RegExp(maA));
    for (const p of [`${maA}/constructor`, `${maA}/..%2f..%2fx`, 'CUONGTHAI-2026-KHONGCO/to.pdf']) assert.equal((await goi(null, `/certificates/tep/${p}`)).status, 404, p);
  });
  describe('cấp tờ: chỉ máy chủ quyết', () => {
    let c = 0; const bai: number[] = []; let q1 = 0; let q2 = 0; let quizKhac = 0; let nhap = 0; let C: U;
    const DE = (n: number) => ({ questions: Array.from({ length: n }, (_, i) => ({ id: `q${i}`, question: `Câu ${i}`, options: ['a', 'b'], correctIndex: 1, points: 1 })) });
    const lam = (n: number, dung: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`q${i}`, [i < dung ? 1 : 0]]));
    const xong = (u: U, k: number, l: number) => goi(u, `/courses/${k}/progress`, { method: 'POST', body: JSON.stringify({ lessonId: l, isCompleted: true }) });
    before(async () => {
      C = await nguoi('c', { fullName: 'Lê Quốc Việt' });
      const k = await prisma.course.create({ data: { title: `Docker ${tag}|||Docker căn bản ${tag}`, slug: `${tag}-docker`, isPublished: true, isFree: true, accessType: 'FREE', status: 'PUBLISHED' } }); c = k.id; khoa.push(k.id);
      const s1 = await prisma.courseSection.create({ data: { courseId: c, title: 'One|||Một', sortOrder: 1 } }); const s2 = await prisma.courseSection.create({ data: { courseId: c, title: 'Two|||Hai', sortOrder: 2 } });
      const tao = async (sectionId: number, d: object) => (await prisma.lesson.create({ data: { sectionId, title: 'Bài', isPublished: true, ...d } })).id;
      bai.push(await tao(s1.id, { sortOrder: 1 }), await tao(s2.id, { sortOrder: 1 }));
      q1 = await tao(s1.id, { sortOrder: 2, lessonType: 'QUIZ', details: { create: { quizData: DE(10) } } }); q2 = await tao(s2.id, { sortOrder: 2, lessonType: 'QUIZ', details: { create: { quizData: DE(5) } } }); bai.push(q1, q2);
      nhap = await tao(s2.id, { sortOrder: 9, isPublished: false });
      const kk = await prisma.course.create({ data: { title: `Khác ${tag}`, slug: `${tag}-khac`, isPublished: true, isFree: true, accessType: 'FREE', status: 'PUBLISHED' } }); khoa.push(kk.id);
      quizKhac = await tao((await prisma.courseSection.create({ data: { courseId: kk.id, title: 'K' } })).id, {});
    });
    const soTo = () => prisma.certificate.count({ where: { userId: C.id, courseId: c } });

    it('gọi thẳng API khi chưa đủ ⇒ 409, dù thân request tự nhận là đủ', async () => {
      assert.equal((await goi(null, `/certificates/xin-cap/${c}`, { method: 'POST' })).status, 401);
      const r = await goi(C, `/certificates/xin-cap/${c}`, { method: 'POST', body: JSON.stringify({ du: true, diem: 100, loai: 'DAT' }) });
      assert.equal(r.status, 409); assert.equal(r.j.code, 'CERT_NOT_READY'); assert.equal(await soTo(), 0);
    });
    it('đánh dấu xong mọi bài, thêm bài khoá khác cho đủ số ⇒ vẫn chưa cấp vì thiếu quiz', async () => {
      for (const l of [...bai, quizKhac]) await xong(C, c, l);
      assert.equal((await goi(C, `/certificates/xin-cap/${c}`, { method: 'POST' })).status, 409); assert.equal(await soTo(), 0);
    });
    it('một chương 80%, chương kia dưới ⇒ chưa; đủ cả hai ⇒ cấp ngay khi nộp quiz', async () => {
      const a = await goi(C, `/courses/lessons/${q1}/quiz/submit`, { method: 'POST', body: JSON.stringify({ answers: lam(10, 8), correct: 10 }) }); assert.equal(a.data.correct, 8); assert.equal(a.data.certificateNumber, undefined);
      const b = await goi(C, `/courses/lessons/${q2}/quiz/submit`, { method: 'POST', body: JSON.stringify({ answers: lam(5, 3) }) }); assert.equal(b.data.certificateNumber, undefined); assert.equal(await soTo(), 0);
      const tq = await goi(C, '/certificates/tong-quan'); const d = tq.data.dangIn.find((x: any) => x.courseId === c); assert.equal(d.phanTram, 99, 'chưa cấp thì không ghi 100%'); assert.deepEqual([d.quiz.tong, d.quiz.dat], [2, 1]); assert.match(d.hocTiep, new RegExp(`lessonId=${q2}$`), 'dẫn thẳng tới quiz còn thiếu');
      const [x, y] = await Promise.all([goi(C, `/courses/lessons/${q2}/quiz/submit`, { method: 'POST', body: JSON.stringify({ answers: lam(5, 4) }) }), goi(C, `/certificates/xin-cap/${c}`, { method: 'POST' })]);
      assert.match(x.data.certificateNumber, /^CT-\d{4}-[2-9A-HJKMNP-Z]{8}$/); assert.ok([200, 409].includes(y.status)); assert.equal(await soTo(), 1, 'hai lời gọi song song vẫn một tờ');
      assert.equal((await goi(C, `/certificates/xin-cap/${c}`, { method: 'POST' })).data.certificateNumber, x.data.certificateNumber, 'gọi lại trả đúng tờ cũ');
    });
    it('câu nâng cao không tính, chương toàn câu nâng cao không chặn', async () => {
      const k = await prisma.course.create({ data: { title: `FER ${tag}`, slug: `${tag}-fer`, isPublished: true, isFree: true, accessType: 'FREE', status: 'PUBLISHED' } }); khoa.push(k.id);
      const nc = (d: ReturnType<typeof DE>, tu: number) => ({ questions: d.questions.map((x, i) => (i < tu ? x : { ...x, question: `Beyond FER202: ${i}|||Nâng cao, ngoài đề FER202: ${i}` })) });
      const taoQuiz = async (title: string, so: number, quizData: object) => (await prisma.lesson.create({ data: { sectionId: (await prisma.courseSection.create({ data: { courseId: k.id, title, sortOrder: so } })).id, title: 'Quiz', isPublished: true, lessonType: 'QUIZ', details: { create: { quizData } } } })).id;
      const a = await taoQuiz('Ch12', 1, nc(DE(15), 11)); const b = await taoQuiz('A2', 2, nc(DE(5), 0));
      for (const l of [a, b]) await xong(C, k.id, l);
      const nop = (dung: number) => goi(C, `/courses/lessons/${a}/quiz/submit`, { method: 'POST', body: JSON.stringify({ answers: lam(15, dung) }) });
      assert.equal((await nop(8)).data.certificateNumber, undefined, '8/11 = 72% câu trong môn');
      const r = await nop(9); assert.deepEqual([r.data.correct, r.data.total], [9, 15], 'điểm hiện cho người học vẫn tính mọi câu'); assert.match(r.data.certificateNumber, /^CT-/);
      assert.deepEqual((await goi(null, `/certificates/verify/${r.data.certificateNumber}`)).data.diemPhan, [{ ten: 'Ch12', phanTram: 81 }]);
    });
    it('bản chụp: đổi tên khoá, tên người, làm lại quiz kém hơn ⇒ tờ không đổi', async () => {
      const ma = (await prisma.certificate.findFirstOrThrow({ where: { userId: C.id, courseId: c } })).certificateNumber;
      await prisma.course.update({ where: { id: c }, data: { title: 'Đã đổi tên' } }); await prisma.user.update({ where: { id: C.id }, data: { fullName: 'Tên Khác' } });
      const r = await goi(null, `/certificates/verify/${ma}`); assert.equal(r.data.userName, 'Lê Quốc Việt'); assert.match(r.data.courseTitle, /Docker căn bản/); assert.equal(r.data.soBai, 4, 'bài nháp không tính'); assert.ok(nhap);
      assert.deepEqual(r.data.diemPhan, [{ ten: 'One|||Một', phanTram: 80 }, { ten: 'Two|||Hai', phanTram: 80 }]); assert.equal(r.data.trangThai, 'HIEU_LUC');
      assert.doesNotMatch(r.chu, new RegExp(`${tag}_c|example\\.invalid|2003|"userId"|hienThi|trongCv`));
    });
    it('riêng tư: người lạ chỉ thấy chữ riêng tư, không tải được tệp; chủ vẫn xem và tải', async () => {
      const ma = (await prisma.certificate.findFirstOrThrow({ where: { userId: C.id, courseId: c } })).certificateNumber;
      assert.equal((await goi(B, `/certificates/cua-toi/${ma}`)).status, 404); assert.equal((await goi(B, `/certificates/cua-toi/${ma}`, { method: 'PATCH', body: '{"hienThi":"RIENG_TU"}' })).status, 404);
      const s = await goi(C, `/certificates/cua-toi/${ma}`, { method: 'PATCH', body: JSON.stringify({ choTimKiem: true }) }); assert.equal(s.data.choTimKiem, true);
      await goi(C, `/certificates/cua-toi/${ma}`, { method: 'PATCH', body: JSON.stringify({ hienThi: 'RIENG_TU' }) });
      const r = await goi(null, `/certificates/verify/${ma}`); assert.deepEqual(r.data, { trangThai: 'RIENG_TU', certificateNumber: ma });
      assert.equal((await goi(null, `/certificates/tep/${ma}/to.pdf`)).status, 404); assert.equal((await goi(B, `/certificates/tep/${ma}/hoa-van.webp`)).status, 404);
      const cua = await goi(C, `/certificates/tep/${ma}/to.pdf`); assert.equal(cua.status, 200); assert.match(cua.h.get('cache-control')!, /no-store/);
      const m = await goi(C, `/certificates/cua-toi/${ma}`); assert.equal(m.data.userName, 'Lê Quốc Việt'); assert.equal(m.data.choTimKiem, false);
    });
    it('đưa vào CV: bấm hai lần cùng lúc một dòng, bấm lại thì gỡ', async () => {
      const ma = (await prisma.certificate.findFirstOrThrow({ where: { userId: C.id, courseId: c } })).certificateNumber; const cv = (co: boolean) => goi(C, `/certificates/cua-toi/${ma}/cv`, { method: 'PUT', body: JSON.stringify({ co, nn: 'vi' }) });
      for (const r of await Promise.all([cv(true), cv(true), cv(true)])) assert.equal(r.status, 200); const ds = await prisma.cvCertification.findMany({ where: { profile: { userId: C.id } } }); assert.equal(ds.length, 1); assert.equal(ds[0]!.credentialId, ma); assert.match(ds[0]!.name, /^Docker căn bản/);
      assert.equal((await goi(C, `/certificates/cua-toi/${ma}`)).data.trongCv, true); await cv(false); assert.equal(await prisma.cvCertification.count({ where: { profile: { userId: C.id } } }), 0);
    });
    it('thu hồi: chỉ quản trị; người lạ thấy lý do, không tải được; khoá đó không cấp lại', async () => {
      const ma = (await prisma.certificate.findFirstOrThrow({ where: { userId: C.id, courseId: c } })).certificateNumber; const { thuHoi } = await import('../services/chungNhan/dichVu.js');
      assert.equal((await goi(C, `/certificates/admin/${ma}/thu-hoi`, { method: 'POST', body: '{"lyDo":"thử thu hồi"}' })).status, 403);
      await thuHoi(ma, 'Bài làm không phải của người học', 'The work was not done by the learner'); const r = await goi(null, `/certificates/verify/${ma}`);
      assert.equal(r.data.trangThai, 'THU_HOI'); assert.equal(r.data.thuHoiLyDo, 'The work was not done by the learner|||Bài làm không phải của người học'); assert.equal(r.data.diemPhan, undefined);
      assert.equal((await goi(null, `/certificates/tep/${ma}/to.png`)).status, 404); assert.equal((await goi(C, `/certificates/xin-cap/${c}`, { method: 'POST' })).j.code, 'CERT_REVOKED'); assert.equal(await soTo(), 1);
    });
    it('xoá tài khoản: bản chụp họ tên trên tờ cũng mất, tờ thành riêng tư', async () => {
      const X = await nguoi('x', { fullName: 'Phạm Xoá Tên' }); const ma = `CT-2026-${tag.toUpperCase()}X`;
      await prisma.certificate.create({ data: { userId: X.id, courseId: c, certificateNumber: ma, issuedAt: new Date(), tenNguoiHoc: 'Phạm Xoá Tên', tenKhoa: 'K' } });
      const { anonymizeAccount } = await import('../services/dataRights.service.js'); await anonymizeAccount(X.id);
      const r = await goi(null, `/certificates/verify/${ma}`); assert.equal(r.data.trangThai, 'RIENG_TU'); assert.equal((await prisma.certificate.findUniqueOrThrow({ where: { certificateNumber: ma } })).tenNguoiHoc, null);
    });
    it('tài khoản mới tinh: có khoá để bắt đầu hoặc danh sách rỗng, không lỗi', async () => {
      const r = await goi(B, '/certificates/tong-quan'); assert.equal(r.status, 200); assert.equal(r.data.daCo.length, 1); const D = await nguoi('d'); const m = await goi(D, '/certificates/tong-quan'); assert.equal(m.status, 200); assert.deepEqual([m.data.daCo, m.data.dangIn], [[], []]); assert.equal(m.data.ten, '');
    });
  });

  it('dò mã: 30 lần sai thì chặn, kể cả mã đúng lẫn trong đó', async () => {
    let bi = 0; for (let i = 0; i < 40; i++) if ((await goi(null, `/certificates/verify/CT-2026-SAI${100 + i}`)).status === 429) bi++;
    assert.ok(bi >= 8, `chặn ${bi}`); assert.equal((await goi(null, `/certificates/verify/${maA}`)).status, 429);
  });
});
