/** Luật lập chỉ mục bài giáo trình (24/12/2026). Cần alias "@/": chạy với tsconfig của frontend. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { catCau, duocLapChiMuc, duongGiaoTrinh, laBaiDe, lyDoKhongLapChiMuc, type BaiXetChiMuc } from './giaoTrinhSeo';

const bai = (x: Partial<BaiXetChiMuc> = {}): BaiXetChiMuc => ({ khoa: 'docker', slug: 'dk-1-1-image', ten: '1.1 — Images|||1.1 — Image là gì', chuong: 'Chapter 1 — Images|||Chương 1 — Image', loai: 'VIDEO', mienPhi: true, dangSoan: false, soChu: 1500, ...x });

test('đủ mọi điều kiện mới được; thiếu một là không, nói rõ vì sao', () => {
  assert.equal(duocLapChiMuc(bai()), true);
  assert.equal(lyDoKhongLapChiMuc(bai({ khoa: 'khoa-chua-co-dau-done' })), 'khoa-chua-xong');
  assert.equal(lyDoKhongLapChiMuc(bai({ mienPhi: false })), 'khong-mien-phi');
  assert.equal(lyDoKhongLapChiMuc(bai({ dangSoan: true })), 'dang-soan');
  assert.equal(lyDoKhongLapChiMuc(bai({ slug: null })), 'dang-soan');
  assert.equal(lyDoKhongLapChiMuc(bai({ soChu: 1499 })), 'it-chu');
});

test('quiz, đề thi, chữa đề, đáp án, danh mục tài liệu: không', () => {
  for (const loai of ['QUIZ', 'EXAM', 'TEST', 'SOLUTION', 'TOOLKIT', 'quiz']) assert.ok(laBaiDe(bai({ loai })), loai);
  for (const slug of ['postgresql-fe2-chua-tron-de', 'fer202-q1-1-chua-quiz', 'pro192-luyen-pe-1', 'csd201-final-exam-fe', 'swt301-pe-fa23', 'csd201-tai-lieu-tham-khao', 'x-dap-an']) assert.ok(laBaiDe(bai({ slug })), slug);
  for (const ten of ['PE — Practical Exam (85 min, 30%)|||PE — Thi thực hành', '🎯 PE drill 1 — the papers', 'FE review · Exam 2 — full walkthrough', '18.5 — Timed practical exam', '16.5 — Exam drills (3/3)', 'Lesson|||Chữa trọn đề FE', 'A|||Đề thi thử số 1']) assert.ok(laBaiDe(bai({ ten })), ten);
  for (const chuong of ['📝 PE review — real exams', 'Final Exam (FE)|||Thi cuối kỳ (FE)', 'Exam preparation (PE & FE)|||Ôn thi cuối kỳ', '🧪 Assessments & exams (FLM)']) assert.ok(laBaiDe(bai({ chuong })), chuong);
});

test('bài giảng có chữ gần giống thì vẫn được', () => {
  for (const x of [
    { slug: 'deploy-0-4-chua-giai-quyet', ten: '0.4 — What you have not solved yet|||0.4 — Những gì bạn CHƯA giải quyết' },
    { slug: 'dsa-5-2-de-quy', ten: '5.2 — Recursion on trees|||5.2 — Đệ quy trên cây' },
    { slug: 'nodejs-14-2-unit-test', ten: '14.2 — Unit tests, test doubles|||14.2 — Unit test' },
    { slug: 'rd-0-1-van-de', ten: '0.1 — What Redis solves|||0.1 — Redis giải quyết gì' },
    { slug: 'git-3-1-pull', ten: 'Permissions and people|||Thiết lập quyền' },
    { chuong: 'Chapter 11 — What survived measurement, and a final exam|||Chương 11 — Cái sống qua đo lường' },
  ]) assert.equal(lyDoKhongLapChiMuc(bai(x)), null, JSON.stringify(x));
});

test('mô tả cắt ở ranh giới từ; đường dẫn', () => {
  assert.equal(catCau('<b>Một</b> &lt;div&gt;  hai'), 'Một <div> hai');
  const dai = catCau('chữ '.repeat(100)); assert.ok(dai.length <= 160 && dai.endsWith('chữ…'));
  assert.equal(duongGiaoTrinh('docker', 'dk-1-1'), '/courses/docker/giao-trinh/dk-1-1');
});
