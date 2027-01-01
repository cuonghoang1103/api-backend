/**
 * Mục lục Code Lab — nhóm chương / cấp độ, bài chưa làm đầu tiên, tìm nhanh:
 *   npx tsx --test frontend/src/lib/codelabToc.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  KHOA_CUA_TRACK,
  baiChuaLamDauTien, chuanHoaTim, dungMucLuc, duongBaiHoc, duongMucLuc, locMucLuc, moduleLanCan,
  soChuongCuaModule, soChuongTuSlug, tenBoSo, tenChuong, thongKeModule, type ModuleToc,
} from './codelabToc';
import { datNgonDich } from './dich';

datNgonDich('vi'); // mặc định là tiếng Anh

let nextId = 1;
const de = (difficulty: 'EASY' | 'MEDIUM' | 'HARD', estimatedMinutes: number | null = 8) => ({ id: nextId++, difficulty, estimatedMinutes });
const mod = (sortOrder: number, slug: string, name: string, level: ModuleToc['level'] = 'BEGINNER', n = 3): ModuleToc => ({
  id: 1000 + sortOrder, sortOrder, slug, name, level,
  exercises: Array.from({ length: n }, (_, i) => de(i === 0 ? 'EASY' : i === n - 1 ? 'HARD' : 'MEDIUM')),
});

// Đúng hình dạng track web-foundations-practice trên prod (tên "N.M …", slug wf-N-M-…).
const WF: ModuleToc[] = [
  mod(5, 'wf-3-1-css-basics', '3.1 CSS căn bản: bộ chọn, thuộc tính, xếp tầng'),
  mod(0, 'wf-2-1-html-basics', '2.1 HTML là gì: phần tử, thẻ, thuộc tính'),
  mod(1, 'wf-2-2-text-links-images', '2.2 Chữ, liên kết và ảnh'),
  mod(7, 'wf-3-3-flexbox', '3.3 Flexbox: xếp mọi thứ theo hàng hoặc cột'),
  mod(6, 'wf-3-2-box-model', '3.2 Box model: mọi phần tử là một cái hộp'),
];

describe('soChuongCuaModule', () => {
  it('Machine Learning gom Mục 0 và đủ Chương 1–11, nối đúng bài giảng', () => {
    const track = 'machine-learning-practice';
    const ml = dungMucLuc(track, [
      mod(0, 'ml-0-8-bat-dau-tai-day', '0.8 Start here'),
      mod(1, 'ml-0-1-cai-dat', '0.1 Set up your tools'),
      mod(2, 'ml-1-1-vector-matrix', '1.1 Vectors and matrices'),
      mod(3, 'ml-2-1-phan-phoi', '2.1 Distributions'),
      mod(4, 'ml-3-1-ndarray', '3.1 Arrays'),
      mod(5, 'ml-4-1-doc-du-lieu', '4.1 Reading data'),
      mod(6, 'ml-5-1-train-test-split', '5.1 Train/test split and why it matters'),
      mod(7, 'ml-6-1-linear-regression', '6.1 Linear regression'),
      mod(8, 'ml-7-1-logistic-regression', '7.1 Logistic regression'),
      mod(9, 'ml-8-1-decision-tree', '8.1 Decision trees'),
      mod(10, 'ml-9-1-unsupervised-vs-supervised', '9.1 Learning without labels'),
      mod(11, 'ml-10-1-overfit-underfit', '10.1 Overfitting vs underfitting'),
      mod(12, 'ml-11-1-feature-engineering', '11.1 Feature engineering'),
    ]);
    assert.deepEqual(ml.nhom.map(g => g.ten), [
      'Mục 0 — Machine learning thực chất là gì',
      'Chương 1 — Toán vừa đủ: vector và đạo hàm',
      'Chương 2 — Xác suất và thống kê thiết yếu',
      'Chương 3 — Nền tảng numpy',
      'Chương 4 — pandas để xử lý dữ liệu',
      'Chương 5 — Quy trình làm việc với scikit-learn',
      'Chương 6 — Mô hình hồi quy',
      'Chương 7 — Mô hình phân loại',
      'Chương 8 — Cây quyết định và ensemble',
      'Chương 9 — Phân cụm và giảm chiều',
      'Chương 10 — Đánh giá mô hình và overfitting',
      'Chương 11 — Feature engineering và dự án cuối khoá',
    ]);
    assert.deepEqual(ml.nhom[0].dong.map(d => d.module.slug), ['ml-0-8-bat-dau-tai-day', 'ml-0-1-cai-dat']);
    assert.equal(duongBaiHoc(track, 'ml-5-1-train-test-split'),
      '/code-lab/machine-learning-practice?bai=ml-5-1-train-test-split&khoa=machine-learning');
    datNgonDich('en');
    try {
      assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => tenChuong(track, n)), [
        'Section 0 — What machine learning actually is', 'Chapter 1 — Just enough math: vectors and derivatives',
        'Chapter 2 — Probability and statistics essentials', 'Chapter 3 — numpy fundamentals',
        'Chapter 4 — pandas for data wrangling', 'Chapter 5 — The scikit-learn workflow',
        'Chapter 6 — Regression models', 'Chapter 7 — Classification models', 'Chapter 8 — Trees and ensembles',
        'Chapter 9 — Clustering and dimensionality reduction', 'Chapter 10 — Model evaluation and overfitting',
        'Chapter 11 — Feature engineering and capstone',
      ]);
    } finally {
      datNgonDich('vi');
    }
  });

  it('Toán cho ML gom Mục 0 và Chương 1–13, nhận slug có tiền tố math-ml', () => {
    const track = 'math-for-ml-practice';
    const ml = dungMucLuc(track, [
      mod(0, 'math-ml-0-8-bat-dau-tai-day', 'Start here (1/2)'),
      mod(1, 'math-ml-0-1-cai-dat', '0.1 Set up your tools'),
      mod(2, 'math-ml-1-1-ky-hieu', '1.1 Reading math: notation, functions, exponentials and logs'),
      mod(3, 'math-ml-2-1-vector-la-gi', '2.1 Vectors'),
      mod(4, 'math-ml-3-1-ma-tran-la-gi', '3.1 Matrices'),
      mod(5, 'math-ml-4-1-doc-lap-hang', '4.1 Deeper linear algebra: rank, eigenvectors, SVD and PCA'),
      mod(6, 'math-ml-5-1-gioi-han', '5.1 Single-variable calculus'),
      mod(7, 'math-ml-6-1-dao-ham-rieng', '6.1 Multivariable calculus and backpropagation'),
      mod(8, 'math-ml-7-1-gradient-descent', '7.1 Optimization'),
      mod(9, 'math-ml-8-1-neu-da-hoc-ml-ch2', '8.1 Probability'),
      mod(10, 'math-ml-9-1-mle', '9.1 Estimation and information theory'),
      mod(11, 'math-ml-10-1-hoi-quy-tuyen-tinh', '10.1 The math inside real models, in plain numpy'),
      mod(12, 'math-ml-11-1-float', '11.1 Numbers on real computers'),
      mod(13, 'math-ml-12-1-doc-paper', '12.1 Reading papers, interviews and where to go next'),
      mod(14, 'math-ml-13-1-bai-toan', '13.1 Capstone: sensor anomaly detection for LabFlow AI in plain numpy'),
    ]);
    assert.equal(soChuongTuSlug('math-ml-4-5-chuan-ma-tran'), 4);
    assert.equal(soChuongTuSlug('math-ml-13-4-so-sanh-bao-cao'), 13);
    assert.deepEqual(ml.nhom.map(g => g.ten), [
      'Mục 0 — Vì sao cần toán cho ML, và học không sợ',
      'Chương 1 — Đọc toán: ký hiệu, hàm số, mũ và logarit',
      'Chương 2 — Vector',
      'Chương 3 — Ma trận',
      'Chương 4 — Đại số tuyến tính sâu hơn: hạng, vector riêng, SVD và PCA',
      'Chương 5 — Giải tích một biến',
      'Chương 6 — Giải tích nhiều biến và backpropagation',
      'Chương 7 — Tối ưu hoá',
      'Chương 8 — Xác suất',
      'Chương 9 — Ước lượng và lý thuyết thông tin',
      'Chương 10 — Toán bên trong mô hình thật, bằng numpy thuần',
      'Chương 11 — Con số trên máy tính thật',
      'Chương 12 — Đọc paper, phỏng vấn và học tiếp ở đâu',
      'Chương 13 — Dự án cuối khoá: phát hiện bất thường cảm biến cho LabFlow AI bằng numpy thuần',
    ]);
    assert.deepEqual(ml.nhom[0].dong.map(d => d.module.slug), ['math-ml-0-8-bat-dau-tai-day', 'math-ml-0-1-cai-dat']);
    assert.equal(duongBaiHoc(track, 'math-ml-3-2-nhan-ma-tran'),
      '/code-lab/math-for-ml-practice?bai=math-ml-3-2-nhan-ma-tran&khoa=math-for-ml');
    datNgonDich('en');
    try {
      assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(n => tenChuong(track, n)), [
        'Section 0 — Why math for ML, and how to learn it without fear',
        'Chapter 1 — Reading math: notation, functions, exponentials and logs',
        'Chapter 2 — Vectors',
        'Chapter 3 — Matrices',
        'Chapter 4 — Deeper linear algebra: rank, eigenvectors, SVD and PCA',
        'Chapter 5 — Single-variable calculus',
        'Chapter 6 — Multivariable calculus and backpropagation',
        'Chapter 7 — Optimization',
        'Chapter 8 — Probability',
        'Chapter 9 — Estimation and information theory',
        'Chapter 10 — The math inside real models, in plain numpy',
        'Chapter 11 — Numbers on real computers',
        'Chapter 12 — Reading papers, interviews and where to go next',
        'Chapter 13 — Capstone: sensor anomaly detection for LabFlow AI in plain numpy',
      ]);
    } finally {
      datNgonDich('vi');
    }
  });

  it('Thống kê gom hai bài mở đầu và nhận slug có tiền tố stats-ds', () => {
    const track = 'statistics-practice';
    const ml = dungMucLuc(track, [
      mod(0, 'stats-ds-0-8-bat-dau-tai-day', 'Start here (1/2)'),
      mod(1, 'stats-ds-0-9-bat-dau-hoc-xong', 'Start here (2/2)'),
      mod(2, 'stats-ds-0-1-cai-dat', '0.1 Your analysis lab'),
      mod(3, 'stats-ds-1-1-loai-cau-hoi', '1.1 Six kinds of questions'),
      mod(4, 'stats-ds-2-1-thong-ke-mo-ta', '2.1 Descriptive statistics'),
      mod(5, 'stats-ds-3-1-ngu-phap-do-hoa', '3.1 The grammar of graphics'),
      mod(6, 'stats-ds-4-1-phan-phoi-mau', '4.1 Sampling distributions'),
      mod(7, 'stats-ds-5-1-logic-kiem-dinh', '5.1 Hypothesis testing done right'),
      mod(8, 'stats-ds-6-1-neu-da-hoc-ml', '6.1 Regression for explanation'),
      mod(9, 'stats-ds-7-1-tu-duy-bayes', '7.1 Bayesian thinking'),
      mod(10, 'stats-ds-8-1-vi-sao-ab', '8.1 A/B testing and online experiments'),
      mod(11, 'stats-ds-9-1-neu-da-hoc-tuong-quan', '9.1 Potential outcomes'),
      mod(12, 'stats-ds-10-1-thanh-phan', '10.1 Components of a time series'),
      mod(13, 'stats-ds-11-1-ke-chuyen', '11.1 Data storytelling'),
      mod(14, 'stats-ds-12-1-cau-hoi-thong-ke', '12.1 Statistics interview questions'),
    ]);
    assert.equal(soChuongTuSlug('stats-ds-4-0-slides'), 4);
    assert.equal(duongBaiHoc(track, 'stats-ds-0-8-bat-dau-tai-day'),
      '/code-lab/statistics-practice?bai=stats-ds-0-8-bat-dau-tai-day&khoa=statistics-data-science');
    assert.deepEqual(ml.nhom.map(g => g.ten), [
      'Mục 0 — Khoa học dữ liệu là gì, và vì sao thống kê đi trước',
      'Chương 1 — Dữ liệu và câu hỏi', 'Chương 2 — Phân tích khám phá dữ liệu (EDA)',
      'Chương 3 — Trực quan hoá không nói dối', 'Chương 4 — Lấy mẫu, bootstrap và khoảng tin cậy',
      'Chương 5 — Kiểm định giả thuyết cho đúng',
      'Chương 6 — Hồi quy để giải thích',
      'Chương 7 — Thống kê Bayes',
      'Chương 8 — A/B test và thí nghiệm trực tuyến',
      'Chương 9 — Suy luận nhân quả từ dữ liệu quan sát',
      'Chương 10 — Chuỗi thời gian và dự báo',
      'Chương 11 — Truyền đạt bằng dữ liệu',
      'Chương 12 — Nghề nghiệp, phỏng vấn và chứng chỉ',
    ]);
    datNgonDich('en');
    try {
      assert.equal(tenChuong(track, 4), 'Chapter 4 — Sampling, the bootstrap and confidence intervals');
      assert.equal(tenChuong(track, 5), 'Chapter 5 — Hypothesis testing done right');
      assert.equal(tenChuong(track, 6), 'Chapter 6 — Regression for explanation');
      assert.equal(tenChuong(track, 7), 'Chapter 7 — Bayesian statistics');
      assert.equal(tenChuong(track, 9), 'Chapter 9 — Causal inference from observational data');
      assert.equal(tenChuong(track, 10), 'Chapter 10 — Time series and forecasting');
      assert.equal(tenChuong(track, 11), 'Chapter 11 — Communicating with data');
      assert.equal(tenChuong(track, 12), 'Chapter 12 — Careers, interviews and certificates');
      assert.equal(tenChuong(track, 8), 'Chapter 8 — A/B testing and online experiments');
    } finally {
      datNgonDich('vi');
    }
  });

  it('FastAPI nối bài mở đầu và mười bốn chương với khoá học', () => {
    const track = 'fastapi-practice';
    const ml = dungMucLuc(track, [
      mod(0, 'fa-0-8-bat-dau-tai-day', '0.8 Why FastAPI'),
      mod(1, 'fa-0-1-cai-dat', '0.1 First server'),
      mod(2, 'fa-1-1-path-query', '1.1 Path and query'),
      mod(3, 'fa-2-1-validator', '2.1 Validators'),
      mod(4, 'fa-3-1-depends-co-ban', '3.1 Dependencies'),
      mod(5, 'fa-4-1-sqlmodel-co-ban', '4.1 SQLModel'),
      mod(6, 'fa-5-1-oauth2-form', '5.1 Login'),
      mod(7, 'fa-6-1-background-tasks', '6.1 Background tasks'),
      mod(8, 'fa-7-1-streamingresponse', '7.1 Streaming'),
      mod(9, 'fa-8-1-exception-handler', '8.1 Errors, middleware and CORS'),
      mod(10, 'fa-9-1-testclient', '9.1 Testing FastAPI'),
      mod(11, 'fa-10-1-uvicorn-gunicorn', '10.1 Docker and deployment'),
      mod(12, 'fa-11-1-thiet-ke-api', '11.1 Capstone: a streaming AI API'),
      mod(13, 'fa-12-1-thua-truong', '12.1 Attack your own API'),
      mod(14, 'fa-13-1-do-cho-dung', '13.1 Under load'),
      mod(15, 'fa-14-1-phong-van', '14.1 The end, and the interview'),
    ]);
    assert.equal(duongBaiHoc(track, 'fa-0-1-cai-dat'), '/code-lab/fastapi-practice?bai=fa-0-1-cai-dat&khoa=fastapi');
    assert.deepEqual(ml.nhom.map(g => g.ten), [
      'Mục 0 — Vì sao FastAPI', 'Chương 1 — Routing và Pydantic căn bản',
      'Chương 2 — Pydantic v2 đào sâu', 'Chương 3 — Dependency Injection',
      'Chương 4 — Cơ sở dữ liệu với SQLModel/SQLAlchemy', 'Chương 5 — Xác thực',
      'Chương 6 — Tác vụ nền', 'Chương 7 — Streaming cho phản hồi AI',
      'Chương 8 — Lỗi, middleware và CORS',
      'Chương 9 — Test FastAPI',
      'Chương 10 — Docker và deploy',
      'Chương 11 — Dự án cuối khoá: API AI có streaming',
      'Chương 12 — Tự tấn công API của mình',
      'Chương 13 — Chịu tải',
      'Chương 14 — Kết khoá và phỏng vấn',
    ]);
    datNgonDich('en');
    try {
      assert.equal(tenChuong(track, 0), 'Section 0 — Why FastAPI');
      assert.equal(tenChuong(track, 3), 'Chapter 3 — Dependency injection');
    } finally {
      datNgonDich('vi');
    }
  });
  it('Docker nối bài học và nhóm đủ Chương 1–12 theo thứ tự, kể cả bài thực hành .7', () => {
    assert.equal(KHOA_CUA_TRACK['docker-practice'], 'docker');
    const ml = dungMucLuc('docker-practice', [
      mod(0, 'dk-1-1-container-la-gi', '1.1 What a container is actually made of'),
      mod(1, 'dk-2-1-docker-run', '2.1 docker run'),
      mod(2, 'dk-3-1-ten-anh', '3.1 Reading an image name'),
      mod(3, 'dk-4-1-dockerfile-dau-tien', '4.1 Your first Dockerfile'),
      mod(4, 'dk-4-7-thuc-hanh', '4.7 Practice'),
      mod(5, 'dk-5-1-cache-tang', '5.1 The layer cache'),
      mod(6, 'dk-6-1-multi-stage', '6.1 Multi-stage builds'),
      mod(7, 'dk-7-1-ba-cach-gan', '7.1 Why containers forget'),
      mod(8, 'dk-8-1-mang-bridge', '8.1 Networks'),
      mod(9, 'dk-9-1-file-dau-tien', '9.1 Your first compose file'),
      mod(10, 'dk-10-1-ban-ve', '10.1 The blueprint'),
      mod(11, 'dk-11-1-restart', '11.1 Restart policies'),
      mod(12, 'dk-12-1-phuong-phap', '12.1 The method'),
    ]);
    assert.deepEqual(ml.nhom.map(g => g.ten), [
      'Chương 1 — Container & image: mô hình tư duy',
      'Chương 2 — Chạy container',
      'Chương 3 — Image & registry',
      'Chương 4 — Dockerfile, từ cơ bản tới trôi chảy',
      'Chương 5 — Tầng ảnh, cache & dựng nhanh',
      'Chương 6 — Ảnh nhỏ và an toàn',
      'Chương 7 — Dữ liệu: volume, bind mount, tmpfs',
      'Chương 8 — Mạng',
      'Chương 9 — Docker Compose',
      'Chương 10 — Compose trong đời thật',
      'Chương 11 — Chạy trên production',
      'Chương 12 — Chẩn đoán container',
    ]);
    datNgonDich('en');
    try {
      assert.equal(tenChuong('docker-practice', 2), 'Chapter 2 — Running containers');
      assert.equal(tenChuong('docker-practice', 8), 'Chapter 8 — Networking');
      assert.equal(tenChuong('docker-practice', 12), 'Chapter 12 — Diagnosing containers');
    } finally {
      datNgonDich('vi');
    }
  });
  it('Git ghép mốc dự án với chương theo số bài trong tên', () => {
    assert.equal(KHOA_CUA_TRACK['git-practice'], 'git');
    const ds = [
      mod(0, 'git-1-1-ba-cai-cay', '1.1 The three trees'),
      mod(1, 'git-moc-2', '1.6 Clean commits'),
      mod(2, 'git-2-1-git-log', '2.1 git log'),
      mod(3, 'git-moc-3', '2.6 Read your own history'),
      mod(4, 'git-3-1-nhanh-la-gi', '3.1 Branches'),
      mod(5, 'git-moc-4', '3.6 Branches and merges'),
      mod(6, 'git-moc-5', '4.6 Undo'),
      mod(7, 'git-moc-6', '5.5 Remotes'),
      mod(8, 'git-moc-7', '6.5 Review'),
      mod(9, 'git-moc-8', '7.4 Workflow'),
      mod(10, 'git-moc-9', '8.4 Rewrite'),
      mod(11, 'git-moc-10', '9.4 Objects'),
      mod(12, 'git-moc-11', '10.4 Layout'),
      mod(13, 'git-moc-12', '11.4 CI'),
      mod(14, 'git-moc-13', '12.4 Hooks'),
      mod(15, 'git-moc-14', '13.3 Recovery'),
    ];
    const ml = dungMucLuc('git-practice', ds);
    assert.deepEqual(ml.nhom.map(g => g.so), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    assert.equal(ml.nhom[12].ten, 'Chương 13 — Cứu hộ & Git trong quy trình thật');
    assert.equal(ml.nhom[5].ten, 'Chương 6 — Pull request & code review');
    assert.equal(ml.nhom[2].ten, 'Chương 3 — Nhánh & hợp nhất');
    datNgonDich('en');
    try {
      assert.equal(tenChuong('git-practice', 3), 'Chapter 3 — Branching & merging');
    } finally {
      datNgonDich('vi');
    }
  });
  it('đọc từ tên "N.M …"', () => {
    assert.equal(soChuongCuaModule({ name: '2.1 HTML là gì', slug: 'x' }), 2);
    assert.equal(soChuongCuaModule({ name: '12.3 Grid nâng cao', slug: 'x' }), 12);
    // chương chèn (Testing 10B): thuộc chương 10, số bài hiện nguyên "10B.1"
    assert.equal(soChuongCuaModule({ name: '10B.1 Postman from zero', slug: 'tst-10b-1-collection-bien' }, 'testing-practice'), 10);
    assert.equal(tenBoSo('10B.1 Postman from zero'), 'Postman from zero');
  });
  it('track *-practice: lùi về slug khi tên không đánh số', () => {
    assert.equal(soChuongCuaModule({ name: 'Bài 16: Event handling', slug: 'fer202-6-ex16-event-handling' }, 'fer202-practice'), 6);
  });
  it('track thường: KHÔNG đọc slug (es6-modern-javascript không phải chương 6)', () => {
    assert.equal(soChuongCuaModule({ name: 'ES6+ Modern JavaScript', slug: 'es6-modern-javascript' }, 'javascript'), null);
    assert.equal(soChuongCuaModule({ name: 'Arrays', slug: 'web-3-arrays' }, 'javascript'), null);
  });
  it('soChuongTuSlug: bài slide N.0 ⇒ chương N', () => {
    assert.equal(soChuongTuSlug('wf-3-0-slides'), 3);
    assert.equal(soChuongTuSlug('javascript-fundamentals'), null);
  });
});

describe('dungMucLuc — track luyện tập ⇒ nhóm theo chương', () => {
  const ml = dungMucLuc('web-foundations-practice', WF);
  it('kiểu chương, chương tăng dần, tên chương lấy từ khoá', () => {
    assert.equal(ml.kieu, 'chuong');
    assert.deepEqual(ml.nhom.map((g) => g.so), [2, 3]);
    assert.equal(ml.nhom[0].ten, 'Chương 2 — HTML: cấu trúc của mọi trang web');
    assert.equal(ml.nhom[1].ten, 'Chương 3 — CSS & thiết kế responsive');
  });
  it('bài trong chương theo sortOrder; stt liên tục cả track', () => {
    assert.deepEqual(ml.nhom[1].dong.map((d) => d.module.slug), ['wf-3-1-css-basics', 'wf-3-2-box-model', 'wf-3-3-flexbox']);
    assert.deepEqual(ml.nhom.flatMap((g) => g.dong.map((d) => d.stt)), [1, 2, 3, 4, 5]);
    assert.equal(ml.nhom[1].dong[2].soBai, '3.3');
  });
  it('tổng số đề mỗi chương', () => {
    assert.equal(ml.nhom[0].soDe, 6);
    assert.equal(ml.nhom[1].soDe, 9);
  });
  it('chương không có tên trong bảng ⇒ "Chương N"', () => {
    assert.equal(tenChuong('khong-co-track', 7), 'Chương 7');
  });
});

describe('dungMucLuc — track thường', () => {
  it('cấp độ tăng dần ⇒ nhóm theo cấp độ, giữ thứ tự lộ trình', () => {
    const ml = dungMucLuc('react', [
      mod(0, 'react-basics', 'React Basics', 'BEGINNER'),
      mod(1, 'hooks', 'Hooks', 'INTERMEDIATE'),
      mod(2, 'state', 'State', 'INTERMEDIATE'),
      mod(3, 'perf', 'Performance', 'ADVANCED'),
    ]);
    assert.equal(ml.kieu, 'capdo');
    assert.deepEqual(ml.nhom.map((g) => g.ten), ['Cơ bản', 'Trung cấp', 'Nâng cao']);
    assert.deepEqual(ml.nhom[1].dong.map((d) => d.stt), [2, 3]);
  });
  it('cấp độ lên xuống (track javascript thật) ⇒ MỘT nhóm "Các bài học"', () => {
    const ml = dungMucLuc('javascript', [
      mod(0, 'javascript-fundamentals', 'JavaScript Fundamentals', 'BEGINNER'),
      mod(1, 'arrays-and-objects', 'Arrays and Objects', 'INTERMEDIATE'),
      mod(2, 'patterns', 'JavaScript Patterns and Testing', 'ADVANCED'),
      mod(3, 'security', 'Security, Error Handling', 'INTERMEDIATE'),
    ]);
    assert.equal(ml.kieu, 'phang');
    assert.equal(ml.nhom.length, 1);
    assert.equal(ml.nhom[0].ten, 'Các bài học');
    assert.equal(ml.nhom[0].dong.length, 4);
  });
});

describe('tiến độ + "Bắt đầu từ"', () => {
  it('bài chưa làm xong đầu tiên theo thứ tự lộ trình', () => {
    const ids21 = WF[1].exercises!.map((e) => e.id);
    const ids22 = WF[2].exercises!.map((e) => e.id);
    const xong = new Set([...ids21, ids22[0]]);
    const ml = dungMucLuc('web-foundations-practice', WF, (id) => xong.has(id));
    const b = baiChuaLamDauTien(ml);
    assert.equal(b?.dong.module.slug, 'wf-2-2-text-links-images');
    assert.equal(b?.dong.tk.daLam, 1);
    assert.equal(b?.nhom.so, 2);
  });
  it('khách (chưa giải gì) ⇒ bài đầu tiên', () => {
    assert.equal(baiChuaLamDauTien(dungMucLuc('web-foundations-practice', WF))?.dong.module.slug, 'wf-2-1-html-basics');
  });
  it('làm hết ⇒ null', () => {
    assert.equal(baiChuaLamDauTien(dungMucLuc('web-foundations-practice', WF, () => true)), null);
  });
  it('thongKeModule: đếm độ khó, phút (thiếu phút tính 10), đã làm', () => {
    const tk = thongKeModule({ exercises: [de('EASY', 8), de('EASY', null), de('HARD', 20)] }, (id) => id % 2 === 0);
    assert.deepEqual(tk.doKho, { EASY: 2, MEDIUM: 0, HARD: 1, EXPERT: 0 });
    assert.equal(tk.phut, 38);
    assert.equal(tk.soDe, 3);
  });
});

describe('tìm nhanh', () => {
  it('bỏ dấu + không phân biệt hoa thường', () => {
    assert.equal(chuanHoaTim('Biểu mẫu Đơn'), 'bieu mau don');
    const ml = locMucLuc(dungMucLuc('web-foundations-practice', WF), 'flex');
    assert.deepEqual(ml.nhom.map((g) => g.so), [3]);
    assert.deepEqual(ml.nhom[0].dong.map((d) => d.module.slug), ['wf-3-3-flexbox']);
  });
  it('chuỗi trống giữ nguyên; không khớp ⇒ không nhóm nào', () => {
    const goc = dungMucLuc('web-foundations-practice', WF);
    assert.equal(locMucLuc(goc, '  '), goc);
    assert.equal(locMucLuc(goc, 'zzz').nhom.length, 0);
  });
});

describe('điều hướng', () => {
  it('moduleLanCan theo thứ tự lộ trình, bỏ module không có đề', () => {
    const ds = [...WF, { ...mod(2, 'wf-2-3-rong', '2.3 Rỗng', 'BEGINNER', 0) }];
    const r = moduleLanCan(ds, 'wf-2-2-text-links-images');
    assert.equal(r.truoc?.slug, 'wf-2-1-html-basics');
    assert.equal(r.sau?.slug, 'wf-3-1-css-basics');
    assert.equal(moduleLanCan(ds, 'wf-3-3-flexbox').sau, null);
    assert.deepEqual(moduleLanCan(ds, 'khong-co'), { truoc: null, sau: null });
  });
  it('duongBaiHoc thêm khoa khi track gắn khoá', () => {
    assert.equal(duongBaiHoc('web-foundations-practice', 'wf-3-3-flexbox'), '/code-lab/web-foundations-practice?bai=wf-3-3-flexbox&khoa=web-foundations');
    assert.equal(duongBaiHoc('javascript', 'arrays-and-objects'), '/code-lab/javascript?bai=arrays-and-objects');
    assert.equal(duongBaiHoc('javascript', 'x', { ref: '/courses/a', reflabel: '' }), '/code-lab/javascript?bai=x&ref=%2Fcourses%2Fa');
    assert.equal(duongMucLuc('javascript', 3), '/code-lab/javascript?chuong=3');
  });
  it('tenBoSo bỏ số "3.3 " đầu tên', () => {
    assert.equal(tenBoSo('3.3 Flexbox: xếp mọi thứ'), 'Flexbox: xếp mọi thứ');
    assert.equal(tenBoSo('JavaScript Fundamentals'), 'JavaScript Fundamentals');
  });
});

it('đổi ngôn ngữ ⇒ tên chương đổi theo ngay, không cần tải lại', () => {
  assert.match(tenChuong('python-practice', 7), /^Chương 7/);
  datNgonDich('en'); assert.match(tenChuong('python-practice', 7), /^Chapter 7/); datNgonDich('vi');
});
