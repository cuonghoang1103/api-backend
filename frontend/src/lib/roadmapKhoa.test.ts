/**
 * Test bộ dựng roadmap sơ đồ đầu khoá — `npx tsx --test frontend/src/lib/roadmapKhoa.test.ts`.
 * Dùng cấu trúc THẬT của content/courses/postgresql.mjs + content/roadmap-khoa/postgresql.json.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { dungRoadmap, loaiBai, tachSo, thoiLuongChu, type ChuongVao, type MetaRoadmap } from './roadmapKhoa';

const GOC = path.resolve(__dirname, '..', '..', '..');

test('loaiBai — nhận đúng loại từ slug/tiêu đề thật', () => {
  const t = (slug: string, title: string, lessonType?: string) => loaiBai({ slug, title, lessonType });
  assert.equal(t('postgresql-2-5-quiz', '2.5 — Chapter 2 quiz|||2.5 — Kiểm tra Chương 2'), 'quiz');
  assert.equal(t('pro192-quiz-ch1', 'Chapter 1 Quiz|||Quiz chương 1', 'QUIZ'), 'quiz');
  assert.equal(t('postgresql-lab-1-luoc-do-ct-shop', 'Lab 1 — CT Shop: from ERD to a working schema|||Lab 1 — CT Shop: từ ERD'), 'lab');
  assert.equal(t('postgresql-moc-3', '🛠 Project milestone 3 — The schema|||🛠 Mốc dự án 3 — Lược đồ'), 'du-an');
  assert.equal(t('postgresql-bao-ve-du-an', '🎓 Finish & defend your course project|||🎓 Hoàn thiện & bảo vệ dự án'), 'du-an');
  assert.equal(t('postgresql-pe1-chua-tron-de', 'PE1 fully solved — 5 questions|||Chữa trọn đề PE1'), 'de-thi');
  assert.equal(t('postgresql-fe2-chua-tron-de', 'Final exam FE2 — all 50 questions, solved|||Chữa trọn đề FE2'), 'de-thi');
  assert.equal(t('pro192-slide-pro3-1', '1.B — 📑 Slide by slide · Getting Started|||1.B — 📑 Học theo slide'), 'slide');
  assert.equal(t('pro192-on-ch1', '1.H — 🧪 Practice + 🗂 Glossary|||1.H — 🧪 Luyện tập'), 'on-tap');
  assert.equal(t('pro192-bat-dau-tai-day', '⭐ Start here (1/2) — What PRO192 is|||⭐ Bắt đầu tại đây (1/2)'), 'bat-dau');
  assert.equal(t('pro192-tai-lieu-tham-khao', '📚 Course materials & references|||📚 Tài liệu tham khảo'), 'tai-lieu');
  assert.equal(t('postgresql-2-1-so', '2.1 — Numbers|||2.1 — Số: số nguyên, numeric & cạm bẫy tiền bạc'), 'bai');
  assert.equal(t('postgresql-0-3-cai-dat', '0.3 — Installing PostgreSQL|||0.3 — Cài đặt PostgreSQL'), 'bat-dau');
});

test('tachSo — số bài và tên', () => {
  assert.deepEqual(tachSo('3.2 — Khoá ngoại & toàn vẹn tham chiếu'), { so: '3.2', ten: 'Khoá ngoại & toàn vẹn tham chiếu' });
  assert.deepEqual(tachSo('Lab 1 — CT Shop: từ ERD tới lược đồ'), { so: 'Lab 1', ten: 'CT Shop: từ ERD tới lược đồ' });
  assert.deepEqual(tachSo('1.B — 📑 Học theo slide'), { so: '1.B', ten: '📑 Học theo slide' });
  assert.deepEqual(tachSo('Quiz chương 1'), { so: null, ten: 'Quiz chương 1' });
  assert.equal(thoiLuongChu(3900), '1\u00a0giờ 5\u00a0phút');
  assert.equal(thoiLuongChu(30), '1\u00a0phút');
  assert.equal(thoiLuongChu(0), '');
});

test('Không có meta ⇒ vẫn dựng đủ, KH-06 không bịa bài liên quan', () => {
  const sections: ChuongVao[] = [
    { id: 1, title: 'Chapter 1 — Basics|||Chương 1 — Cơ bản', sortOrder: 1, lessons: [
      { id: 11, slug: 'k-1-1', title: '1.1 — A|||1.1 — Bài A', description: 'Học A|||Học A tiếng Việt', sortOrder: 1, videoDurationSeconds: 600 },
      { id: 12, slug: 'k-1-2', title: '1.2 — B|||1.2 — Bài B', sortOrder: 2 },
      { id: 13, slug: 'k-lab-1', title: 'Lab 1 — L|||Lab 1 — Thực hành', sortOrder: 3 },
      { id: 14, slug: 'k-1-q-quiz', title: 'Quiz|||Kiểm tra chương 1', lessonType: 'QUIZ', sortOrder: 4 },
    ] },
    { id: 2, title: 'Chương 2 — Nâng cao', sortOrder: 2, lessons: [{ id: 21, slug: 'k-2-1', title: '2.1 — C', sortOrder: 1 }] },
    { id: 3, title: 'Trống', sortOrder: 3, lessons: [] },
  ];
  const r = dungRoadmap(sections, null, { xong: (id) => id === 11 });
  assert.equal(r.chang.length, 2, 'chương rỗng bị bỏ');
  assert.equal(r.tongNut, 5);
  assert.equal(r.soCoMoTa, 0);
  const [c1, c2] = r.chang;
  assert.deepEqual([c1.nhan, c1.ten], ['Chương 1', 'Cơ bản']);
  assert.deepEqual(c1.nut.map((n) => [n.id, n.ben, n.loai]), [[11, 'trai', 'bai'], [12, 'trai', 'bai'], [13, 'phai', 'lab'], [14, 'phai', 'quiz']]);
  const [a, b] = c1.nut;
  assert.equal(a.hoc, 'Học A tiếng Việt');
  assert.equal(a.trangThai, 'xong');
  assert.equal(b.trangThai, 'dang', 'bài chưa xong đầu tiên là "đang học"');
  assert.equal(b.canBiet, '');
  assert.deepEqual([b.canBietBai, b.ketHopBai], [[], []], 'KH-06: bài liền trước/liền sau không phải "cần biết trước"');
  assert.equal(b.ketHop, '');
  assert.equal(b.lamDuoc, '');
  assert.deepEqual(c1.nut.map((n) => n.so), ['1.1', '1.2', '1.3', '1.4'], 'KH-16: lab và quiz có số đều');
  assert.equal(c1.nut[2].ten, 'Lab 1 — Thực hành');
  assert.deepEqual(c2.nut[0].canBietBai, []);
  assert.equal(c1.trangThai, 'dang');
  assert.deepEqual(r.chang.flatMap((c) => c.nut.map((n) => n.thuTu)), [0, 1, 2, 3, 4]);
});

test('KH-14: chương không có lab ⇒ cột thực hành để TRỐNG, không đẩy bài giảng sang', () => {
  const r = dungRoadmap([{ id: 1, title: 'Mục 0 — Giới thiệu', lessons: [1, 2, 3, 4, 5].map((i) => ({ id: i, slug: `x-${i}`, title: `0.${i} — Bài ${i}`, sortOrder: i })) }], null);
  assert.deepEqual(r.chang[0].nut.map((n) => n.ben), ['trai', 'trai', 'trai', 'trai', 'trai']);
  assert.equal(r.chang[0].nhan, 'Mục 0');
});

test('KH-01: chương chỉ "đang học" khi chứa bài đang mở; học 0% ⇒ không chương nào "đang"', () => {
  const ba: ChuongVao[] = [1, 2, 3].map((c) => ({ id: c, title: `Chương ${c} — C${c}`, sortOrder: c, lessons: [1, 2].map((i) => ({ id: c * 10 + i, slug: `c-${c}-${i}`, title: `${c}.${i} — B`, sortOrder: i })) }));
  const tt = (o: Parameters<typeof dungRoadmap>[2]) => dungRoadmap(ba, null, o).chang.map((c) => c.trangThai);
  assert.deepEqual(tt({}), ['chua', 'chua', 'chua']);
  assert.deepEqual(tt({ hienTai: 21 }), ['chua', 'dang', 'chua'], 'mở bài 2.1, chưa học gì');
  assert.deepEqual(tt({ hienTai: 31, xong: (id) => id === 11 || id === 21 || id === 22 }), ['chua', 'xong', 'dang'], 'chương học dở nhưng không mở ⇒ không tím');
  // Mở lại một bài ĐÃ xong: bài vẫn xanh nhưng chương chứa nó vẫn là chỗ đang đứng.
  assert.deepEqual(tt({ hienTai: 11, xong: (id) => id === 11 }), ['dang', 'chua', 'chua']);
});

test('Khoá thật PostgreSQL + tệp meta thật: mọi bài có 4 ý, link "cần biết trước" luôn trỏ bài ĐỨNG TRƯỚC', async () => {
  const tepMeta = path.join(GOC, 'content/roadmap-khoa/postgresql.json');
  if (!fs.existsSync(tepMeta)) return;
  const spec = (await import(pathToFileURL(path.join(GOC, 'content/courses/postgresql.mjs')).href)).default;
  let id = 0;
  const sections: ChuongVao[] = spec.sections.map((s: { title: string; description?: string; lessons: Array<{ slug: string; title: string; description?: string; type?: string }> }, i: number) => ({
    id: 1000 + i, title: s.title, description: s.description, sortOrder: i,
    lessons: s.lessons.map((l, j) => ({ id: ++id, slug: l.slug, title: l.title, description: l.description, lessonType: l.type, sortOrder: j })),
  }));
  const meta: MetaRoadmap = JSON.parse(fs.readFileSync(tepMeta, 'utf8'));
  const r = dungRoadmap(sections, meta);
  assert.equal(r.tongNut, id);
  assert.equal(r.soCoMoTa, id, 'mọi bài có mô tả biên soạn');
  const viTri = new Map(r.chang.flatMap((c) => c.nut).map((n) => [n.id, n.thuTu]));
  for (const n of r.chang.flatMap((c) => c.nut)) {
    for (const y of [n.hoc, n.canBiet, n.lamDuoc, n.ketHop]) assert.ok(y.length > 10, `${n.slug}: ý rỗng`);
    for (const t of n.canBietBai) assert.ok(viTri.get(t.id)! < n.thuTu, `${n.slug}: cần biết trước trỏ bài sau (${t.ten})`);
    for (const t of n.ketHopBai) assert.notEqual(t.id, n.id);
  }
  const loai = new Set(r.chang.flatMap((c) => c.nut.map((n) => n.loai)));
  for (const l of ['bat-dau', 'bai', 'lab', 'quiz', 'du-an', 'de-thi'] as const) assert.ok(loai.has(l), `thiếu loại ${l}`);
  assert.ok(r.chang.every((c) => c.hoc.length > 10), 'mọi chương có tóm tắt');
});

test('Dữ liệu giáo trình (id bài) thắng danh sách slug cũ; id lạ bị bỏ', () => {
  const sec: ChuongVao[] = [{ id: 1, title: 'Chương 7 — J', lessons: [1, 2, 3].map((i) => ({ id: i, slug: `s${i}`, title: `7.${i} — B${i}`, sortOrder: i })) }];
  const n = dungRoadmap(sec, { bai: { s2: { nenHocTruoc: [1, 999], dungLaiO: [3], namDuoc: ['a'], canBietBai: ['s3'] } } }).chang[0].nut[1];
  assert.deepEqual([n.canBietBai.map((x) => x.id), n.ketHopBai.map((x) => x.id), n.xemTruoc.namDuoc], [[1], [3], ['a']]);
});
