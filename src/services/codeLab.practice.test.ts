/**
 * Phần thuần của bộ luyện Code Lab (đợt 1) — không cần CSDL.
 *   npx tsx --test src/services/codeLab.practice.test.ts
 * Phần đọc CSDL (lọc track nháp, endpoint /practice) ở src/routes/codeLab.db.test.ts.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  PRACTICE_TRACK_BY_COURSE,
  PRACTICE_CATALOG,
  apChotLoiGiai,
  chapterPrefixOf,
  chotLoiGiai,
  countByDifficulty,
  estimateMinutes,
  fallbackTrackFor,
  isPracticeCourse,
  isSafeSlug,
  practiceTrackSlugFor,
  sortPracticeItems,
  withSolutionFlags,
  withoutSolution,
} from './codeLab.practice.js';

describe('practiceTrackSlugFor / isPracticeCourse', () => {
  it('nối Machine Learning Fundamentals với đúng mọi bài từ Mục 0 đến Chương 11', () => {
    const courseSlug = 'machine-learning';
    const trackSlug = 'machine-learning-practice';
    assert.equal(isPracticeCourse(courseSlug), true);
    assert.equal(practiceTrackSlugFor(courseSlug), trackSlug);
    const track = JSON.parse(readFileSync('content/codelab/machine-learning-practice/_track.json', 'utf8'));
    const moduleSlugs = track.modules.map((m: { slug: string }) => m.slug);
    assert.deepEqual(moduleSlugs, [
      'ml-0-8-bat-dau-tai-day',
      'ml-0-9-bat-dau-khi-khong-co',
      'ml-0-1-cai-dat',
      'ml-0-2-quy-trinh-ml',
      'ml-1-1-vector-matrix',
      'ml-1-2-dao-ham-truc-giac',
      'ml-1-3-gradient-descent-truc-giac',
      'ml-1-4-khi-nao-can-toan',
      'ml-2-1-phan-phoi',
      'ml-2-2-xac-suat-co-ban',
      'ml-2-3-tuong-quan',
      'ml-2-4-lay-mau',
      'ml-3-1-ndarray',
      'ml-3-2-broadcasting',
      'ml-3-3-aggregation',
      'ml-3-4-random-seed',
      'ml-4-1-doc-du-lieu',
      'ml-4-2-lam-sach',
      'ml-4-3-bien-doi-loc',
      'ml-4-4-groupby-merge',
      'ml-5-1-train-test-split',
      'ml-5-2-fit-predict',
      'ml-5-3-pipeline',
      'ml-5-4-data-leakage',
      'ml-5-5-luu-nap-an-toan',
      'ml-6-1-linear-regression',
      'ml-6-2-metric-hoi-quy',
      'ml-6-3-regularization',
      'ml-6-4-polynomial',
      'ml-7-1-logistic-regression',
      'ml-7-2-metric-phan-loai',
      'ml-7-3-mat-can-bang',
      'ml-7-4-knn-svm',
      'ml-7-5-naive-bayes',
      'ml-7-6-svm-kernel',
      'ml-8-1-decision-tree',
      'ml-8-2-random-forest',
      'ml-8-3-gradient-boosting',
      'ml-8-4-so-sanh-mo-hinh',
      'ml-9-1-unsupervised-vs-supervised',
      'ml-9-2-kmeans',
      'ml-9-3-pca',
      'ml-9-4-ung-dung-thuc-te',
      'ml-9-5-goi-y-co-ban',
      'ml-9-6-goi-y-phan-ra-ma-tran',
      'ml-9-7-goi-y-danh-gia-trien-khai',
      'ml-9-8-isolation-forest',
      'ml-10-1-overfit-underfit',
      'ml-10-2-cross-validation',
      'ml-10-3-hyperparameter',
      'ml-10-4-bao-cao-ket-qua',
      'ml-10-5-giai-thich-mo-hinh',
      'ml-10-6-calibration',
      'ml-10-7-chuoi-thoi-gian',
      'ml-11-1-feature-engineering',
      'ml-11-2-chon-du-lieu-capstone',
      'ml-11-3-xay-quy-trinh',
      'ml-11-4-tong-ket',
    ]);
    assert.deepEqual(PRACTICE_CATALOG.filter(m => m.courseSlug === courseSlug), [
      { loai: 'course', ten: 'Machine Learning Fundamentals', courseSlug, trackSlug, moduleSlugs },
    ]);
  });

  it('nối Toán cho Machine Learning với đúng mọi bài từ Mục 0 đến Chương 13', () => {
    const courseSlug = 'math-for-ml';
    const trackSlug = 'math-for-ml-practice';
    assert.equal(isPracticeCourse(courseSlug), true);
    assert.equal(practiceTrackSlugFor(courseSlug), trackSlug);
    const track = JSON.parse(readFileSync('content/codelab/math-for-ml-practice/_track.json', 'utf8'));
    const moduleSlugs = track.modules.map((m: { slug: string }) => m.slug);
    const soDe = moduleSlugs.reduce((tong: number, slug: string) => {
      const tep = `content/codelab/${trackSlug}/${trackSlug}__${slug}.json`;
      return tong + JSON.parse(readFileSync(tep, 'utf8')).exercises.length;
    }, 0);
    assert.equal(soDe, 217);
    assert.deepEqual(moduleSlugs, [
      'math-ml-0-8-bat-dau-tai-day',
      'math-ml-0-9-bat-dau-hoc-xong',
      'math-ml-0-1-cai-dat',
      'math-ml-0-2-neu-da-hoc-ml',
      'math-ml-0-11-so-am-thu-tu',
      'math-ml-0-12-phan-so-phan-tram',
      'math-ml-0-13-luy-thua-can',
      'math-ml-0-14-truc-toa-do-mui-ten',
      'math-ml-0-15-chu-thay-so',
      'math-ml-0-16-do-thi-do-doc',
      'math-ml-1-1-ky-hieu',
      'math-ml-1-2-ham-so',
      'math-ml-1-3-mu-log',
      'math-ml-1-4-tap-hop-logic',
      'math-ml-2-1-vector-la-gi',
      'math-ml-2-2-phep-toan-vector',
      'math-ml-2-3-tich-vo-huong',
      'math-ml-2-4-chieu',
      'math-ml-3-1-ma-tran-la-gi',
      'math-ml-3-2-nhan-ma-tran',
      'math-ml-3-3-chuyen-vi-nghich-dao',
      'math-ml-3-4-he-phuong-trinh',
      'math-ml-3-5-tensor',
      'math-ml-4-1-doc-lap-hang',
      'math-ml-4-2-tri-rieng',
      'math-ml-4-3-svd',
      'math-ml-4-4-pca-tu-dau',
      'math-ml-4-5-chuan-ma-tran',
      'math-ml-5-1-gioi-han',
      'math-ml-5-2-dao-ham',
      'math-ml-5-3-quy-tac',
      'math-ml-5-4-cuc-tri',
      'math-ml-5-5-tich-phan',
      'math-ml-6-1-dao-ham-rieng',
      'math-ml-6-2-jacobian-hessian',
      'math-ml-6-3-chuoi-nhieu-bien',
      'math-ml-6-4-backprop-tay',
      'math-ml-7-1-gradient-descent',
      'math-ml-7-2-sgd-minibatch',
      'math-ml-7-3-momentum-adam',
      'math-ml-7-4-loi-khong-loi',
      'math-ml-7-5-rang-buoc',
      'math-ml-7-6-khoi-tao-bac-hai',
      'math-ml-8-1-neu-da-hoc-ml-ch2',
      'math-ml-8-2-xac-suat-dieu-kien',
      'math-ml-8-3-bayes',
      'math-ml-8-4-bien-ngau-nhien',
      'math-ml-8-5-phan-phoi',
      'math-ml-8-6-nhieu-bien',
      'math-ml-8-7-xac-suat-chuoi',
      'math-ml-9-1-mle',
      'math-ml-9-2-map',
      'math-ml-9-3-entropy',
      'math-ml-9-4-cross-entropy-kl',
      'math-ml-9-5-softmax-on-dinh',
      'math-ml-10-1-hoi-quy-tuyen-tinh',
      'math-ml-10-2-logistic',
      'math-ml-10-3-mang-hai-lop',
      'math-ml-10-4-attention-toan',
      'math-ml-11-1-float',
      'math-ml-11-2-tran-so',
      'math-ml-11-3-luong-tu-hoa',
      'math-ml-11-4-flops-bo-nho',
      'math-ml-12-1-doc-paper',
      'math-ml-12-2-phong-van',
      'math-ml-12-3-hoc-tiep',
      'math-ml-13-1-bai-toan',
      'math-ml-13-2-pca-gaussian',
      'math-ml-13-3-logistic-canh-bao',
      'math-ml-13-4-so-sanh-bao-cao',
    ]);
    assert.deepEqual(PRACTICE_CATALOG.filter(m => m.courseSlug === courseSlug), [
      { loai: 'course', ten: 'Math for Machine Learning', courseSlug, trackSlug, moduleSlugs },
    ]);
  });

  it('nối khoá Thống kê và Khoa học dữ liệu với bộ luyện riêng', () => {
    const courseSlug = 'statistics-data-science';
    assert.equal(isPracticeCourse(courseSlug), true);
    assert.equal(practiceTrackSlugFor(courseSlug), 'statistics-practice');
    const track = JSON.parse(readFileSync('content/codelab/statistics-practice/_track.json', 'utf8'));
    const moduleSlugs = track.modules.map((m: { slug: string }) => m.slug);
    assert.equal(moduleSlugs.length, 61);
    assert.deepEqual(moduleSlugs.filter((slug: string) => /^stats-ds-(?:[79]|1[0-2])-/.test(slug)), [
      'stats-ds-7-1-tu-duy-bayes',
      'stats-ds-7-2-pymc',
      'stats-ds-7-3-phan-cap',
      'stats-ds-7-4-tan-suat-vs-bayes',
      'stats-ds-9-1-neu-da-hoc-tuong-quan',
      'stats-ds-9-2-dag',
      'stats-ds-9-3-matching',
      'stats-ds-9-4-tua-thi-nghiem',
      'stats-ds-9-5-dowhy',
      'stats-ds-10-1-thanh-phan',
      'stats-ds-10-2-tu-tuong-quan',
      'stats-ds-10-3-mo-hinh-du-bao',
      'stats-ds-10-4-danh-gia-bat-thuong',
      'stats-ds-11-1-ke-chuyen',
      'stats-ds-11-2-bao-cao-tai-lap',
      'stats-ds-11-3-ung-dung-du-lieu',
      'stats-ds-11-4-dao-duc',
      'stats-ds-12-1-cau-hoi-thong-ke',
      'stats-ds-12-2-product-case',
      'stats-ds-12-3-sql-take-home',
      'stats-ds-12-4-chung-chi',
    ]);
    assert.deepEqual(PRACTICE_CATALOG.filter(m => m.courseSlug === courseSlug), [
      { loai: 'course', ten: 'Thống kê và Khoa học dữ liệu', courseSlug, trackSlug: 'statistics-practice', moduleSlugs },
    ]);
  });

  it('FastAPI có bộ luyện riêng theo bài học', () => {
    assert.equal(isPracticeCourse('fastapi'), true);
    assert.equal(practiceTrackSlugFor('fastapi'), 'fastapi-practice');
    assert.deepEqual(PRACTICE_CATALOG.filter(m => m.courseSlug === 'fastapi'), [
      { loai: 'course', ten: 'FastAPI', courseSlug: 'fastapi', trackSlug: 'fastapi-practice' },
    ]);
  });
  it('Git có bộ riêng trong danh mục khoá học', () => {
    assert.equal(isPracticeCourse('git'), true);
    assert.equal(practiceTrackSlugFor('git'), 'git-practice');
    assert.deepEqual(PRACTICE_CATALOG.filter(m => m.courseSlug === 'git'), [
      { loai: 'course', ten: 'Git & GitHub', courseSlug: 'git', trackSlug: 'git-practice' },
    ]);
  });
  it('khoá trong bảng ⇒ track khai trong bảng', () => {
    assert.equal(practiceTrackSlugFor('web-foundations'), 'web-foundations-practice');
    assert.equal(practiceTrackSlugFor('front-end-web-development-with-react'), 'fer202-practice');
    assert.equal(PRACTICE_TRACK_BY_COURSE.fer202, 'fer202-practice');
  });
  it('Docker có bộ luyện riêng theo bài học', () => {
    assert.equal(isPracticeCourse('docker'), true);
    assert.equal(practiceTrackSlugFor('docker'), 'docker-practice');
    assert.deepEqual(PRACTICE_CATALOG.filter(m => m.courseSlug === 'docker'), [
      { loai: 'course', ten: 'Docker', courseSlug: 'docker', trackSlug: 'docker-practice' },
    ]);
  });
  it('khoá ngoài bảng ⇒ quy ước <khoá>-practice', () => {
    assert.equal(practiceTrackSlugFor('course-example'), 'course-example-practice');
    assert.equal(isPracticeCourse('course-example'), false);
    assert.equal(isPracticeCourse('web-foundations'), true);
    // không bị lừa bởi thuộc tính của Object.prototype
    assert.equal(isPracticeCourse('toString'), false);
  });
});

describe('isSafeSlug', () => {
  it('nhận slug thật, chặn ký tự lạ', () => {
    assert.ok(isSafeSlug('wf-3-3-flexbox'));
    assert.ok(isSafeSlug('fer202-8-1-usestate-useeffect'));
    assert.equal(isSafeSlug(''), false);
    assert.equal(isSafeSlug('-abc'), false);
    assert.equal(isSafeSlug('a/b'), false);
    assert.equal(isSafeSlug('a b'), false);
    assert.equal(isSafeSlug('x'.repeat(151)), false);
  });
});

describe('chapterPrefixOf', () => {
  it('bài slide N.0 ⇒ tiền tố chương', () => {
    assert.equal(chapterPrefixOf('wf-3-0-slides'), 'wf-3-');
    assert.equal(chapterPrefixOf('wf-12-0-slides'), 'wf-12-');
  });
  it('bài thường ⇒ null (không gộp nhầm)', () => {
    assert.equal(chapterPrefixOf('wf-3-3-flexbox'), null);
    assert.equal(chapterPrefixOf('wf-3-6-quiz'), null);
    assert.equal(chapterPrefixOf('fer202-1-3-slot1-slides'), null);
  });
});

describe('fallbackTrackFor', () => {
  it('Nền tảng Web theo chương (bảng §4.1)', () => {
    assert.equal(fallbackTrackFor('web-foundations', 'wf-0-2-web-hoat-dong'), 'html-css');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-1-3-git'), 'git');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-2-4-forms'), 'html-css');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-3-3-flexbox'), 'html-css');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-4-1-variables-types'), 'javascript');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-5-2-promises'), 'javascript');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-6-2-http-methods'), 'nodejs-express');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-8-2-select'), 'sql');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-9-1-x'), 'typescript');
    assert.equal(fallbackTrackFor('web-foundations', 'wf-10-1-x'), 'git');
  });
  it('FER202 (§4.2)', () => {
    const c = 'front-end-web-development-with-react';
    assert.equal(fallbackTrackFor(c, 'fer202-2-1-es6'), 'javascript');
    assert.equal(fallbackTrackFor(c, 'fer202-4-ex5-bootstrap'), 'html-css');
    assert.equal(fallbackTrackFor(c, 'fer202-8-1-usestate-useeffect'), 'react');
  });
  it('khoá khác ⇒ null', () => {
    assert.equal(fallbackTrackFor('docker', 'docker-1-1-intro'), null);
  });
});

describe('sortPracticeItems — luật "từ dễ đến khó"', () => {
  const rows = [
    { id: 1, difficulty: 'HARD', sortOrder: 0 },
    { id: 2, difficulty: 'EASY', sortOrder: 5 },
    { id: 3, difficulty: 'MEDIUM', sortOrder: 1 },
    { id: 4, difficulty: 'EASY', sortOrder: 1 },
    { id: 5, difficulty: 'EXPERT', sortOrder: 0 },
    { id: 6, difficulty: 'MEDIUM', sortOrder: 1 },
  ];
  it('EASY→MEDIUM→HARD→EXPERT bất kể sortOrder người soạn đặt; hoà ⇒ sortOrder rồi id', () => {
    assert.deepEqual(sortPracticeItems(rows).map((r) => r.id), [4, 2, 3, 6, 1, 5]);
  });
  it('không đổi mảng gốc', () => {
    const copy = rows.map((r) => r.id);
    sortPracticeItems(rows);
    assert.deepEqual(rows.map((r) => r.id), copy);
  });
  it('gộp chương: cùng độ khó thì theo thứ tự module trước', () => {
    const r = sortPracticeItems([
      { id: 10, difficulty: 'EASY', sortOrder: 0, moduleSortOrder: 2 },
      { id: 11, difficulty: 'EASY', sortOrder: 9, moduleSortOrder: 1 },
      { id: 12, difficulty: 'MEDIUM', sortOrder: 0, moduleSortOrder: 0 },
    ]);
    assert.deepEqual(r.map((x) => x.id), [11, 10, 12]);
  });
});

describe('countByDifficulty / estimateMinutes', () => {
  it('đếm đủ 4 mức, bỏ qua giá trị lạ', () => {
    assert.deepEqual(
      countByDifficulty([{ difficulty: 'EASY' }, { difficulty: 'EASY' }, { difficulty: 'HARD' }, { difficulty: 'X' }]),
      { EASY: 2, MEDIUM: 0, HARD: 1, EXPERT: 0 },
    );
  });
  it('bài không khai phút ⇒ 10 phút', () => {
    assert.equal(estimateMinutes([{ estimatedMinutes: 5 }, { estimatedMinutes: null }, {}]), 25);
    assert.equal(estimateMinutes([]), 0);
  });
});

describe('withoutSolution / withSolutionFlags', () => {
  const ex = {
    id: 1,
    title: 'T',
    problemHtml: '<p>đề</p>',
    solutionCodeJson: [{ name: 'a.js', language: 'javascript', code: 'x' }],
    solutionExplanationHtml: '<p>giải</p>',
    solutionExplanationHtmlVi: null,
    aiExplanationJson: [{ type: 'prose' }],
  };
  it('khách: bỏ hết trường lời giải, giữ đề, có cờ', () => {
    const out = withoutSolution(ex) as Record<string, unknown>;
    for (const f of ['solutionCodeJson', 'solutionExplanationHtml', 'solutionExplanationHtmlVi', 'aiExplanationJson']) {
      assert.equal(f in out, false, f);
    }
    assert.equal(out.problemHtml, '<p>đề</p>');
    assert.equal(out.hasSolution, true);
    assert.equal(out.solutionLocked, true);
  });
  it('bài không có lời giải ⇒ hasSolution false', () => {
    const out = withoutSolution({ id: 2, solutionCodeJson: [], solutionExplanationHtml: '  ' });
    assert.equal(out.hasSolution, false);
  });
  it('đã đăng nhập: GIỮ trường cũ (tương thích app desktop), chỉ bỏ aiExplanationJson', () => {
    const out = withSolutionFlags(ex) as Record<string, unknown>;
    assert.deepEqual(out.solutionCodeJson, ex.solutionCodeJson);
    assert.equal(out.solutionExplanationHtml, '<p>giải</p>');
    assert.equal('aiExplanationJson' in out, false);
    assert.equal(out.hasSolution, true);
    assert.equal(out.solutionLocked, false);
  });
});

describe('chotLoiGiai / apChotLoiGiai — lời giải & starter mở sau khi đạt (CodeLearn)', () => {
  const de = {
    id: 7,
    title: 'F6',
    starterCodeJson: [{ name: 'src/App.js', language: 'javascript', code: 'lời giải F5' }],
    solutionCodeJson: [{ name: 'src/App.js', language: 'javascript', code: 'lời giải F6' }],
    solutionExplanationHtml: '<p>vì sao</p>',
  };
  const chot = chotLoiGiai({ loai: 'react', loiGiaiSauKhiDat: true, khoiDauSauKhiDat: 'fer202-15-5-enroll-my-courses' });

  it('đọc cờ từ testsJson; thiếu / sai kiểu ⇒ không khoá', () => {
    assert.deepEqual(chot, { sauKhiDat: true, khoiDauSau: 'fer202-15-5-enroll-my-courses' });
    assert.deepEqual(chotLoiGiai(null), { sauKhiDat: false, khoiDauSau: null });
    assert.deepEqual(chotLoiGiai({ loiGiaiSauKhiDat: 'true', khoiDauSauKhiDat: '  ' }), { sauKhiDat: false, khoiDauSau: null });
  });
  it('chưa đạt gì ⇒ bỏ lời giải (cờ solutionGate) và thay starter bằng README khoá', () => {
    const out = apChotLoiGiai(withSolutionFlags(de), chot, false, false);
    assert.equal('solutionCodeJson' in out, false);
    assert.equal('solutionExplanationHtml' in out, false);
    assert.equal(out.hasSolution, true);
    assert.equal(out.solutionLocked, true);
    assert.equal(out.solutionGate, 'accepted');
    const starter = out.starterCodeJson as Array<{ name: string; code: string }>;
    assert.equal(starter.length, 1);
    assert.equal(starter[0].name, 'README.md');
    assert.match(starter[0].code, /fer202-15-5-enroll-my-courses/);
    assert.doesNotMatch(starter[0].code, /lời giải F5/);
  });
  it('đã đạt bước trước ⇒ starter thật; đã đạt đề này ⇒ lời giải thật', () => {
    const out = apChotLoiGiai(withSolutionFlags(de), chot, true, true);
    assert.deepEqual(out.solutionCodeJson, de.solutionCodeJson);
    assert.deepEqual(out.starterCodeJson, de.starterCodeJson);
    assert.equal('solutionGate' in out, false);
    assert.equal('starterGate' in out, false);
  });
  it('đề không khai cờ ⇒ payload giữ nguyên', () => {
    const p = withSolutionFlags(de);
    assert.deepEqual(apChotLoiGiai(p, chotLoiGiai({ loai: 'react' }), false, false), p);
  });
});
