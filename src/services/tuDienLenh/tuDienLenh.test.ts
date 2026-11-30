/**
 * ⌨️ Từ điển lệnh — `npx tsx --test src/services/tuDienLenh/tuDienLenh.test.ts`
 *  1. Dữ liệu `content/tu-dien-lenh/` hợp lệ: khuôn từng mục, slug không trùng, lienQuan trỏ tới lệnh có thật, mọi lệnh
 *     phá dữ liệu nổi tiếng đều có cảnh báo "nguy-hiem", ví dụ không chứa lệnh tự huỷ máy kiểu `rm -rf /`.
 *  2. Tìm kiếm tiếng Việt không dấu / "tôi muốn…" ra đúng lệnh; lệnh của ngày cố định trong ngày.
 *  3. Tuyến công khai: 200 + cache, 404 đúng chỗ; index.ts gắn tuyến; deploy.sh smoke-test có tuyến.
 */
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { after, test } from 'node:test';
import express from 'express';
import { errorHandler } from '../../middleware/errorHandler.js';
import { napTuDienLenh } from './tuDienLenh.js';
import { chiMucCua, chuanHoa, kiemLenh, lenhCuaNgay, timLenh } from './tuDienLenhThuan.js';

after(() => { setTimeout(() => process.exit(process.exitCode ?? 0), 200).unref(); });

const kho = napTuDienLenh();
const ds = kho.lenh.map(chiMucCua);

test('dữ liệu: đủ số lượng, khuôn đúng, slug không trùng, lienQuan có thật', () => {
  assert.ok(kho.lenh.length >= 600, `chỉ có ${kho.lenh.length} lệnh`);
  const nhom = new Set(kho.nhom.map((g) => g.id));
  const slug = new Set<string>();
  const loi: string[] = [];
  for (const l of kho.lenh) {
    if (slug.has(l.slug)) loi.push(`${l.slug}: trùng slug`);
    slug.add(l.slug);
    for (const e of kiemLenh(l, nhom)) loi.push(`${l.slug}: ${e}`);
  }
  for (const l of kho.lenh) for (const s of l.lienQuan) if (!slug.has(s)) loi.push(`${l.slug}: lienQuan lạ ${s}`);
  assert.deepEqual(loi, []);
});

test('lệnh phá dữ liệu nổi tiếng đều có cảnh báo nguy-hiem', () => {
  const PHAI = ['rm', 'dd', 'shred', 'git-reset', 'git-clean', 'git-push-force', 'docker-system-prune', 'kubectl-delete', 'terraform-destroy',
    'dropdb', 'prisma-migrate-reset', 'diskpart', 'mkfs', 'fdisk', 'remove-item', 'del'];
  const thieu = PHAI.filter((s) => {
    const l = kho.lenh.find((x) => x.slug === s);
    return l && !l.canhBao.some((c) => c.muc === 'nguy-hiem');
  });
  assert.deepEqual(thieu, []);
});

test('không ví dụ nào là lệnh tự huỷ máy chép-dán được', () => {
  const XAU = [/\brm\s+-[a-z]*r[a-z]*f?[a-z]*\s+\/(?:\s|$|\*)/i, /\bdd\b[^\n]*\bof=\/dev\/sda\b(?![^\n]*#)/, /:\(\)\s*\{\s*:\|:&\s*\};:/, /\bmkfs[.\w]*\s+\/dev\/sda\b/, /\bchmod\s+-R\s+777\s+\/(?:\s|$)/];
  const gap: string[] = [];
  for (const l of kho.lenh) for (const v of l.viDu) if (XAU.some((r) => r.test(v.lenh))) gap.push(`${l.slug}: ${v.lenh}`);
  assert.deepEqual(gap, []);
});

test('tìm kiếm: không dấu, "tôi muốn…", lọc HĐH', () => {
  assert.equal(chuanHoa('Xem LOG mới nhất'), 'xem log moi nhat');
  assert.equal(timLenh(ds, 'git rebase')[0]?.slug, 'git-rebase');
  assert.equal(timLenh(ds, 'grep')[0]?.slug, 'grep');
  const log = timLenh(ds, 'xem log').slice(0, 8).map((m) => m.slug);
  assert.ok(log.some((s) => /tail|journalctl|less|log/.test(s)), log.join(','));
  const win = timLenh(ds, '', { hdh: 'windows' });
  assert.ok(win.length > 50 && win.every((m) => m.hdh.includes('windows')));
  assert.ok(timLenh(ds, 'giai nen').some((m) => ['tar', 'unzip', '7z', 'expand-archive'].includes(m.slug)));
});

test('lệnh của ngày cố định trong ngày, không chọn lệnh nguy hiểm', () => {
  const a = lenhCuaNgay(ds, '2026-11-30');
  assert.ok(a && !a.nguyHiem && a.muc !== 'chuyen-gia');
  assert.equal(lenhCuaNgay(ds, '2026-11-30')?.slug, a.slug);
});

test('tuyến công khai: 200 + cache; 404 lệnh/nhóm lạ; index.ts + deploy.sh', async () => {
  const app = express();
  app.use('/t', (await import('../../routes/tuDienLenh.routes.js')).default);
  app.use(errorHandler);
  const sv = app.listen(0);
  try {
    const goc = `http://127.0.0.1:${(sv.address() as { port: number }).port}`;
    const lay = async (p: string) => { const r = await fetch(goc + p); return { ma: r.status, cache: r.headers.get('cache-control'), than: await r.json() as { data?: any } }; };
    const tq = await lay('/t');
    assert.equal(tq.ma, 200);
    assert.match(tq.cache ?? '', /public/);
    assert.ok(tq.than.data.tong >= 600 && tq.than.data.nhom.length >= 15 && tq.than.data.lenhCuaNgay);
    const cm = await lay('/t/chi-muc');
    assert.equal(cm.than.data.lenh.length, tq.than.data.tong);
    const ct = await lay('/t/lenh/git-rebase');
    assert.equal(ct.ma, 200);
    assert.equal(ct.than.data.lenh.ten, 'git rebase');
    assert.ok(Array.isArray(ct.than.data.baiHoc) && Array.isArray(ct.than.data.lienQuan));
    assert.equal((await lay('/t/lenh/khong-co-lenh-nay')).ma, 404);
    assert.equal((await lay('/t/nhom/git')).than.data.nhom.id, 'git');
    assert.equal((await lay('/t/nhom/abc')).ma, 404);
    assert.ok((await lay('/t/tim?q=docker%20logs')).than.data.ketQua[0].slug.startsWith('docker'));
    assert.ok((await lay('/t/slugs')).than.data.lenh.length >= 600);
  } finally { sv.close(); }
  assert.match(readFileSync('src/index.ts', 'utf8'), /app\.use\('\/api\/v1\/tu-dien-lenh', tuDienLenhRoutes\)/);
  assert.match(readFileSync('deploy.sh', 'utf8'), /^\s+tu-dien-lenh \\$/m);
});

test('hàm tìm ở frontend (lib/tuDienLenh.ts) là bản sao NGUYÊN VĂN của backend', () => {
  const cat = (p: string) => { const s = readFileSync(p, 'utf8'); const a = s.indexOf('const TU_DEM'); return s.slice(a, s.indexOf('\n}\n', s.indexOf('export function diemKhop', a)) + 2); };
  assert.equal(cat('frontend/src/lib/tuDienLenh.ts'), cat('src/services/tuDienLenh/tuDienLenhThuan.ts'));
});
