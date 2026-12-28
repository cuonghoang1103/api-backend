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
import { lenhCuaBai, napTuDienLenh } from './tuDienLenh.js';
import { chiMucCua, chuanHoa, kiemKho, lenhCuaNgay, thuocNhom, timLenh } from './tuDienLenhThuan.js';

after(() => { setTimeout(() => process.exit(process.exitCode ?? 0), 200).unref(); });

const kho = napTuDienLenh();
const ds = kho.lenh.map(chiMucCua);

test('dữ liệu: đủ số lượng, khuôn đúng, slug không trùng, lienQuan có thật, danh mục con hợp lệ', () => {
  assert.ok(kho.lenh.length >= 600, `chỉ có ${kho.lenh.length} lệnh`);
  assert.deepEqual(kiemKho(kho), []);
});

test('nhóm hub "Cài thư viện" + "Xem & điều khiển máy": danh mục con đủ, nhóm phụ được đếm + lọc', () => {
  const cai = kho.nhom.find((g) => g.id === 'cai-thu-vien');
  const may = kho.nhom.find((g) => g.id === 'may-tinh');
  assert.ok(cai?.danhMuc?.length && may?.danhMuc?.length);
  // Mỗi danh mục con có ít nhất một lệnh (không để tiêu đề rỗng trên trang).
  for (const g of [cai!, may!]) for (const dm of g.danhMuc!) {
    assert.ok(kho.lenh.some((l) => thuocNhom(l, g.id) && l.danhMuc === dm.id), `${g.id}/${dm.id} rỗng`);
  }
  // Lệnh cài chuyển sang hub vẫn hiện ở nhóm cũ (nhóm phụ) — lọc theo nhóm bắt cả nhóm phụ.
  const npm = timLenh(ds, '', { nhom: 'node-npm' }, 999).map((m) => m.slug);
  assert.ok(npm.includes('npm-install') && npm.includes('node'), npm.join(','));
  assert.equal(kho.lenh.find((l) => l.slug === 'npm-install')?.nhom, 'cai-thu-vien');
  const hub = timLenh(ds, '', { nhom: 'may-tinh' }, 999);
  assert.ok(hub.length >= 60 && hub.every((m) => m.danhMuc));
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
  // Câu người dùng hay gõ (08/12/2026).
  const dau = (q: string, n = 8) => timLenh(ds, q).slice(0, n).map((m) => m.slug);
  assert.ok(dau('xem ip').some((s) => ['ip-addr', 'ipconfig', 'curl-ip', 'hostname', 'get-netipaddress', 'ipconfig-getifaddr'].includes(s)), dau('xem ip').join(','));
  assert.ok(dau('cài thư viện python').some((s) => ['pip-install', 'uv', 'poetry', 'pipx'].includes(s)), dau('cài thư viện python').join(','));
  assert.ok(dau('cài thư viện').some((s) => ['npm-install', 'pip-install'].includes(s)), dau('cài thư viện').join(','));
  assert.ok(dau('xem cấu hình máy').some((s) => ['neofetch', 'fastfetch', 'lscpu', 'system-profiler', 'get-computerinfo', 'systeminfo'].includes(s)), dau('xem cấu hình máy').join(','));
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

test('ô "Lệnh trong bài này": bài → lệnh có thật; bài Chương 19, 20 khoá Linux đều nối được; khoá lạ ⇒ rỗng, không lỗi', () => {
  const co = new Set(kho.lenh.map((l) => l.slug));
  for (const [k, bai] of Object.entries(kho.theoBai ?? {})) for (const [b, ds2] of Object.entries(bai)) {
    assert.ok(ds2.length > 0 && ds2.every((x) => co.has(x)), `${k}/${b}`);
    assert.equal(new Set(ds2).size, ds2.length, `${k}/${b} trùng`);
  }
  for (const b of ['lnx-19-1-du-an-la', 'lnx-19-6-curl-jq', 'lnx-19-7-psql', 'lnx-20-3-powershell-hang-ngay']) {
    const r = lenhCuaBai('linux-bash', b);
    assert.ok(r.khoaCoLenh && r.lenh.length >= 3, `${b}: ${r.lenh.length} lệnh`);
  }
  assert.deepEqual(lenhCuaBai('khoa-khong-co', 'x'), { khoaCoLenh: false, lenh: [] });
  assert.deepEqual(lenhCuaBai('__proto__', 'constructor'), { khoaCoLenh: false, lenh: [] });
  assert.deepEqual(lenhCuaBai('linux-bash', 'constructor'), { khoaCoLenh: true, lenh: [] });
});

test('ô "Lệnh trong bài này" có mặt ở CẢ HAI giao diện trang học (v2 đang chạy thật, v1 dự phòng)', () => {
  for (const p of ['frontend/src/components/courses/hoc/v2/NoiDungBaiV2.tsx', 'frontend/src/app/courses/[slug]/learn/LearnPageClient.tsx']) {
    assert.match(readFileSync(p, 'utf8'), /<LenhTrongBai key=\{currentLesson\.slug\} khoa=\{slug\} bai=\{currentLesson\.slug\} \/>/, p);
  }
});
