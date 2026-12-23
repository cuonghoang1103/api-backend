/**
 * Bảng lesson_previews + GET roadmap / giao-trinh / ?mau=1 qua HTTP + CSDL thật (mục 4b, 22/12/2026).
 *   WORK_DB_TEST=1 npx tsx --test src/routes/course.xemTruoc.db.test.ts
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
import { _quenChiMuc } from '../services/course/xemTruoc/chiMuc.js';
import { _demNoiDung, dongBoKhoa, napRoadmapCu, napTepHinh, napTepSoan } from '../services/course/xemTruoc/index.js';

const RUN = process.env.WORK_DB_TEST === '1';
const tag = `xtr-${randomBytes(3).toString('hex')}`;
const DAI = 'x'.repeat(4500);
const than = (n: string) => `<p class="lead">Câu mở ${n}. Dùng <code>grep -c</code> nhé.</p><p>BI-MAT-${n} ${DAI}</p><p>Nhớ lại Bài 1.1 trước.</p>
<h3>Thực hành (30 phút)</h3><ol><li>Làm việc ${n} cho xong</li></ol><p>Đạt khi: chạy được.</p>
<h3>Lệnh</h3><div class="out">$ ls -l ${n}\ntotal 7</div><p>Kết quả có 7 khối dữ liệu ${n}.</p>
<h3>Thuật ngữ</h3><div class="kv-grid"><div class="kv"><span class="k">từ ${n}</span><span class="v">nghĩa ${n}</span></div></div>
<h3>Tóm tắt</h3><ul><li>Điều một của ${n}</li><li>Điều hai của ${n}</li></ul>
<a class="link-card" href="https://vi-du.test/${n}"><span class="lc-title">Nguồn ${n}</span></a>`;

describe('Xem trước và giáo trình', { skip: !RUN }, () => {
  let base = ''; let server: import('node:http').Server;
  let khoa = { id: 0, slug: '' }; let kin = { id: 0, slug: '' }; let rieng = { id: 0, slug: '' };
  const bai: Record<string, { id: number; slug: string }> = {};
  let token = ''; let uid = 0;
  const goi = async (p: string, tk = '') => { const r = await fetch(`${base}/api/v1/courses${p}`, { headers: tk ? { Authorization: `Bearer ${tk}` } : {} }); return { ma: r.status, cache: r.headers.get('cache-control') ?? '', d: ((await r.json()) as any).data }; };
  const tao = async (ma: string, data: Record<string, unknown>) => {
    const c = await prisma.course.create({
      data: {
        slug: `${tag}-${ma}`, title: `Course|||Khoá ${ma}`, status: 'PUBLISHED', isPublished: true, accessType: 'FREE', isFree: true, ...data,
        sections: { create: [{ title: 'Chapter 1 — A|||Chương 1 — A', sortOrder: 0, lessons: { create: ['mot', 'hai', 'ba', 'bon'].map((n, i) => ({
          title: `1.${i + 1} — ${n}|||1.${i + 1} — ${n}: phụ`, slug: `${tag}-${ma}-${n}`, sortOrder: i, isPublished: n !== 'bon', lessonType: 'VIDEO', content: than(n), videoUrl: `https://youtu.be/BI-MAT${n}`,
        })) } }] },
      } as any, include: { sections: { include: { lessons: { orderBy: { sortOrder: 'asc' } } } } },
    });
    return c;
  };
  before(async () => {
    const app = express(); app.use(express.json());
    app.use('/api/v1/courses', (await import('./roadmapKhoa.routes.js')).default);
    app.use('/api/v1/courses', (await import('./course.routes.js')).default);
    app.use(errorHandler);
    await new Promise<void>((r) => { server = app.listen(0, '127.0.0.1', () => r()); });
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const c = await tao('mo', {}); khoa = { id: c.id, slug: c.slug };
    c.sections[0]!.lessons.forEach((l, i) => { bai[['mot', 'hai', 'ba', 'bon'][i]!] = { id: l.id, slug: l.slug! }; });
    const n = await tao('nhap', { status: 'DRAFT', isPublished: false }); kin = { id: n.id, slug: n.slug };
    const r = await tao('rieng', { status: 'ADMIN_ONLY' }); rieng = { id: r.id, slug: r.slug };
    const u = await prisma.user.create({ data: { username: `${tag}u`, email: `${tag}@e2e.invalid`, password: 'x' } as any });
    uid = u.id;
    token = jwt.sign({ userId: u.id, id: u.id, username: u.username, email: u.email }, config.jwtSecret, { expiresIn: '1h' });
    for (const k of [khoa, kin, rieng]) await dongBoKhoa(k.id, k.slug);
  });
  after(async () => {
    for (const k of [khoa, kin, rieng]) if (k.id) await prisma.course.delete({ where: { id: k.id } }).catch(() => {});
    if (uid) await prisma.user.delete({ where: { id: uid } }).catch(() => {});
    await new Promise((r) => { server?.close(r); });
    await prisma.$disconnect();
  });

  it('chạy lại không rút lại bài nào; đổi nội dung một bài thì chỉ rút bài đó', async () => {
    assert.deepEqual(await dongBoKhoa(khoa.id, khoa.slug), { khoa: khoa.slug, bai: 4, rut: 0, boQua: 4, noi: 0 });
    await prisma.lesson.update({ where: { id: bai.hai!.id }, data: { content: `${than('hai')}<p>thêm</p>` } });
    const k = await dongBoKhoa(khoa.id, khoa.slug);
    assert.equal(k.rut, 1); assert.equal(k.boQua, 3);
  });

  it('roadmap: khuôn cũ còn nguyên cho app, thêm phần rút, nối đúng bài', async () => {
    const { ma, d } = await goi(`/${khoa.slug}/roadmap`);
    assert.equal(ma, 200);
    const m = d.bai[bai.hai!.slug];
    for (const k of ['hoc', 'canBiet', 'lamDuoc', 'ketHop']) assert.equal(typeof m[k], 'string', k);
    assert.deepEqual(m.canBietBai, [bai.mot!.slug]);
    assert.deepEqual(m.nenHocTruoc, [bai.mot!.id]);
    assert.equal(m.khaiNiem.length, 1); assert.equal(m.thucHanh.phut, 30); assert.equal(m.nguon[0].url, 'https://vi-du.test/hai');
    assert.ok(!d.bai[bai.bon!.slug], 'bài nháp không ra');
  });

  it('⛔ không đường nào lộ thân bài hay link video; khoá nháp và khoá riêng như không tồn tại', async () => {
    for (const p of [`/${khoa.slug}/roadmap`, `/${khoa.slug}/bai/${bai.ba!.slug}/giao-trinh`, `/${khoa.slug}/bai/${bai.ba!.id}/giao-trinh`]) {
      const s = JSON.stringify((await goi(p)).d);
      assert.doesNotMatch(s, /BI-MAT|youtu/, p);
    }
    for (const k of [kin, rieng]) {
      assert.equal((await goi(`/${k.slug}/roadmap`)).d, null);
      assert.equal((await goi(`/${k.slug}/bai/${k.slug}-mot/giao-trinh`)).ma, 404);
      assert.equal((await goi(`/${k.slug}/bai/${k.slug}-mot/giao-trinh`, token)).ma, 404);
    }
    assert.equal((await goi(`/${khoa.slug}/bai/${bai.bon!.slug}/giao-trinh`)).ma, 404);
  });

  it('khách không nhận phần lệnh của bài ngoài học thử; người đăng nhập khoá miễn phí thì có', async () => {
    const khach = await goi(`/${khoa.slug}/bai/${bai.ba!.slug}/giao-trinh`);
    assert.equal(khach.d.xem, false); assert.equal(khach.d.lenh, undefined); assert.deepEqual(khach.d.khoaPhan, ['lenh']);
    assert.match(khach.cache, /no-store/);
    const nguoi = await goi(`/${khoa.slug}/bai/${bai.ba!.slug}/giao-trinh`, token);
    assert.equal(nguoi.d.xem, true); assert.equal(nguoi.d.lenh.khoi.find((k: any) => k.kieu === 'lenh').chep, 'ls -l ba');
    assert.equal(nguoi.d.so, '1.3'); assert.equal(nguoi.d.tenPhu, 'phụ');
  });

  it('giáo trình: mở lại lấy từ bộ đệm, bản khách và bản có quyền không lẫn nhau, bài đổi thì ra bản mới ngay', async () => {
    const p = `/${khoa.slug}/bai/${bai.ba!.slug}/giao-trinh`; const khach = (await goi(p)).d; const nguoi = (await goi(p, token)).d; const n = _demNoiDung.muc;
    assert.deepEqual((await goi(p)).d, khach); assert.deepEqual((await goi(p, token)).d, nguoi); assert.equal(_demNoiDung.muc, n, 'không dựng thêm bản nào');
    assert.equal(khach.lenh, undefined); assert.ok(nguoi.lenh);
    const cu = await prisma.lessonPreview.findUniqueOrThrow({ where: { lessonId_ngonNgu: { lessonId: bai.ba!.id, ngonNgu: 'vi' } } });
    await prisma.lessonPreview.update({ where: { lessonId_ngonNgu: { lessonId: bai.ba!.id, ngonNgu: 'vi' } }, data: { cauHoi: 'Câu vừa đổi' } });
    assert.equal((await goi(p)).d.moDau, 'Câu vừa đổi');
    await prisma.lessonPreview.update({ where: { lessonId_ngonNgu: { lessonId: bai.ba!.id, ngonNgu: 'vi' } }, data: { cauHoi: cu.cauHoi } });
  });

  it('phần soạn: nháp không hiện, đã soát thì hiện và bộ rút không ghi đè', async () => {
    const vi = { cauHoi: 'Câu mở viết tay.', moPhong: { tieuDe: 'Mô phỏng', khoi: [{ kieu: 'chu' as const, chu: 'abc' }] } };
    const tep = (trangThai: 'nhap' | 'da-soat') => ({ khoa: khoa.slug, bai: { [bai.ba!.slug]: { trangThai, vi }, 'bai-la': { trangThai, vi } } });
    assert.deepEqual((await napTepSoan(tep('nhap'))).lac, ['bai-la']);
    let d = (await goi(`/${khoa.slug}/bai/${bai.ba!.slug}/giao-trinh`, token)).d;
    assert.equal(d.moPhong, undefined); assert.match(d.moDau, /Câu mở ba/);
    assert.equal((await napTepSoan(tep('da-soat'))).nap, 1);
    assert.equal((await napTepSoan(tep('da-soat'))).nap, 0);
    await dongBoKhoa(khoa.id, khoa.slug, true);
    d = (await goi(`/${khoa.slug}/bai/${bai.ba!.slug}/giao-trinh`, token)).d;
    assert.equal(d.moPhong.tieuDe, 'Mô phỏng'); assert.equal(d.moDau, 'Câu mở viết tay.'); assert.equal(d.khaiNiem.length, 1);
  });

  it('4 ý cũ nhập một lần, giữ nhãn soan, sống sót qua lần rút lại', async () => {
    const meta = { chuong: { [bai.mot!.slug]: { hoc: 'h', lamDuoc: 'l' } }, bai: { [bai.mot!.slug]: { hoc: 'Học cũ', canBiet: 'Biết cũ', lamDuoc: 'Làm cũ', ketHop: 'Hợp cũ', canBietBai: [bai.hai!.slug] } } };
    assert.equal((await napRoadmapCu(khoa.slug, meta)).nap, 1);
    assert.equal((await napRoadmapCu(khoa.slug, meta)).nap, 0);
    await dongBoKhoa(khoa.id, khoa.slug, true);
    const { d } = await goi(`/${khoa.slug}/roadmap`);
    assert.equal(d.bai[bai.mot!.slug].hoc, 'Học cũ'); assert.deepEqual(d.bai[bai.mot!.slug].canBietBai, [bai.hai!.slug]); assert.equal(d.chuong[bai.mot!.slug].hoc, 'h');
    assert.equal((await prisma.lessonPreview.findUniqueOrThrow({ where: { lessonId_ngonNgu: { lessonId: bai.mot!.id, ngonNgu: 'vi' } } })).nguonDuLieu, 'soan');
  });

  it('hình: đủ cỡ và alt mới nhận, không trả lời nhắc, gỡ khỏi kê khai thì mất hình', async () => {
    const h = { url: 'https://r2.test/a.webp', url800: 'https://r2.test/a8.webp', rong: 1600, cao: 900, alt: { vi: 'cuốn sổ', en: 'a book' }, chuThich: { vi: 'chú thích' }, loiNhac: 'LOI-NHAC', bamMoTa: 'b' };
    assert.equal((await napTepHinh(khoa.slug, { [bai.mot!.slug]: h, [bai.hai!.slug]: { ...h, rong: 0 } })).lac.length, 1);
    assert.equal((await napTepHinh(khoa.slug, { [bai.mot!.slug]: h })).nap, 0);
    const r = await goi(`/${khoa.slug}/bai/${bai.mot!.slug}/giao-trinh`);
    assert.equal(r.d.hinh.alt, 'cuốn sổ'); assert.doesNotMatch(JSON.stringify(r.d), /LOI-NHAC/);
    assert.equal((await napTepHinh(khoa.slug, {})).go, 1);
  });

  it('chi-muc: kê đúng bài công khai, đếm đúng phần khách đọc được; khoá nháp, khoá riêng, bài nháp không có mặt', async () => {
    _quenChiMuc();
    const r = await goi(`/giao-trinh/chi-muc?lang=vi&khoa=${khoa.slug},${kin.slug},${rieng.slug},khong-co-that,../../x`);
    assert.equal(r.ma, 200);
    assert.deepEqual(r.d.map((b: any) => b.slug), ['mot', 'hai', 'ba'].map((n) => bai[n]!.slug));
    for (const b of r.d) { assert.equal(b.mienPhi, true); assert.equal(b.loai, 'VIDEO'); assert.match(b.ten, /\|\|\|/); assert.doesNotMatch(JSON.stringify(b), /BI-MAT/); }
    // Lệnh bị khoá với khách không được tính là chữ đọc được; số ở trang bài và ở danh sách là một.
    const d = (await goi(`/${khoa.slug}/bai/${bai.ba!.slug}/giao-trinh`)).d;
    assert.ok(d.khoaPhan.includes('lenh')); assert.equal(d.seo.soChu, r.d[2].soChu); assert.deepEqual(d.seo.ban, r.d[2].ban); assert.deepEqual(Object.keys(d.seo.ban), ['vi'], 'chưa có bản Anh thì không kê'); assert.ok(d.seo.soChu > 40 && d.seo.soChu < 600, String(d.seo.soChu));
    assert.equal((await goi('/giao-trinh/chi-muc')).d.length, 0);
  });

  it('bài liền trước / liền sau theo thứ tự khoá, bỏ bài nháp', async () => {
    const ke = async (n: string) => { const { d } = await goi(`/${khoa.slug}/bai/${bai[n]!.slug}/giao-trinh`); return [d.lienTruoc?.slug ?? null, d.lienSau?.slug ?? null]; };
    assert.deepEqual(await ke('mot'), [null, bai.hai!.slug]);
    assert.deepEqual(await ke('hai'), [bai.mot!.slug, bai.ba!.slug]);
    assert.deepEqual(await ke('ba'), [bai.hai!.slug, null]);
  });

  it('?mau=1 trả bản tô màu; không có tham số thì đúng từng ký tự như CSDL', async () => {
    const goc = (await prisma.lesson.findUniqueOrThrow({ where: { id: bai.ba!.id } })).content;
    assert.equal((await goi(`/${khoa.id}/lessons/${bai.ba!.id}`, token)).d.content, goc);
    const mau = (await goi(`/${khoa.id}/lessons/${bai.ba!.id}?mau=1`, token)).d.content;
    assert.match(mau, /<code><span class="mau-lenh">grep<\/span>/);
    assert.equal((await prisma.lesson.findUniqueOrThrow({ where: { id: bai.ba!.id } })).content, goc);
    assert.equal((await goi(`/${khoa.id}/lessons/${bai.ba!.id}?mau=1`)).ma, 401);
  });
});
