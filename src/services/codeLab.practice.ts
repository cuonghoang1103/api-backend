/**
 * ============================================================
 * Code Lab — bộ luyện tập gắn bài học (đợt 1, 14/10/2026)
 * ============================================================
 *
 * Phần THUẦN (không đụng CSDL) của nút "🏋️ Luyện tập trên Code Lab" dưới video
 * bài giảng — tách riêng để test được mà không cần Postgres
 * (`codeLab.practice.test.ts`). Phần đọc CSDL nằm ở `getPracticeSet` trong
 * `codeLab.service.ts`.
 *
 * Quy ước (KE-HOACH-CODELAB.md §0b-2, không migration):
 *   - mỗi khoá có MỘT track luyện tập: `PRACTICE_TRACK_BY_COURSE[courseSlug]`,
 *     không khai thì theo quy ước `<courseSlug>-practice`;
 *   - module slug = slug bài học (vd `wf-3-3-flexbox`); `@@unique([trackId, slug])`
 *     nên (track, lessonSlug) là duy nhất sẵn;
 *   - bài slide "N.0" (`wf-3-0-slides`) chưa có module riêng ⇒ gộp mọi module cùng
 *     chương (tiền tố `wf-3-`);
 *   - thứ tự "từ dễ đến khó" là LUẬT của endpoint (EASY→MEDIUM→HARD→EXPERT, rồi
 *     thứ tự module, rồi sortOrder) — không phụ thuộc người soạn nhớ đặt sortOrder.
 */

/** Khoá học → track luyện tập. Thêm khoá mới = thêm một dòng. */
export const PRACTICE_TRACK_BY_COURSE: Readonly<Record<string, string>> = Object.freeze({
  'web-foundations': 'web-foundations-practice',
  react: 'react-practice',
  // FER202 học ở /courses/front-end-web-development-with-react/learn (Academy dùng chung LearnPageClient).
  'front-end-web-development-with-react': 'fer202-practice',
  fer202: 'fer202-practice',
  // Academy ôn thi kỳ này (28/10/2026) — track tạo khi bộ đề đầu tiên lên; trước đó thẻ dưới video ghi "đang soạn".
  'software-testing': 'swt301-practice',
  'software-requirements': 'swr302-practice',
  // Kỹ năng nghề (28/10/2026): thuyết trình + báo cáo kỹ thuật, gắn SSG105 Ch3/Ch4 (content/codelab/ky-nang-practice).
  'ssg105-communication-and-in-group-working-skills': 'ky-nang-practice',
  // DBI202 (29/10/2026): máy chấm SQL trong trình duyệt (PostgreSQL WASM, chế độ SQL Server) — content/codelab/dbi202-practice.
  'introduction-to-databases': 'dbi202-practice',
  // OSG202 (30/10/2026): lập lịch CPU, thay trang, Banker, đĩa, i-node… — content/codelab/osg202-practice (máy chấm choice/order/table/js).
  'operating-systems': 'osg202-practice',
  // CEA201 (30/10/2026): cache, Hamming, RAID, pipeline, MESI, MARIE… — content/codelab/cea201-practice (máy chấm choice/order/table/js).
  'computer-organization-and-architecture': 'cea201-practice',
  // MAD101 (30/10/2026): logic, tập hợp, hàm, Big-O, số học, truy hồi, đếm, đồ thị, cây — content/codelab/mad101-practice (máy chấm choice/order/table/js).
  'discrete-mathematics': 'mad101-practice',
  // MAE101 (28/11/2026): giới hạn, đạo hàm, tích phân, khử Gauss, ma trận, định thức, giá trị riêng, vector, hạng — content/codelab/mae101-practice (choice/order/table + 3 Lab viết hàm 'js').
  'mathematics-for-engineering': 'mae101-practice',
  // NWC204 (30/10/2026): subnet/VLSM, CIDR, IPv6, bảng định tuyến, MAC/VLAN, TCP, ACL, NAT… — content/codelab/nwc204-practice (máy chấm choice/order/table/js).
  'nwc204-computer-networking': 'nwc204-practice',
  // Courses (01/11/2026): networking-for-developers (mô phỏng /net-lab, js/choice) · api-design (LabFlow API, js/module/choice).
  'networking-for-developers': 'networking-practice',
  'api-design': 'api-design-practice',
  // Courses (01/11/2026): testing — người học viết TEST, máy chấm 'mutation' (content/codelab/testing-practice).
  testing: 'testing-practice',
  // Courses (01/11/2026): typescript — máy chấm 'ts' (TypeScript 6.0.3 trong trình duyệt, content/codelab/typescript-practice).
  typescript: 'typescript-practice',
  // Courses (01/11/2026): authentication — LabFlow ID (content/codelab/authentication-practice).
  authentication: 'authentication-practice',
  // PRO192 (01/11/2026): Java OOP — đề chạy & tự chấm TRÊN MÁY người học (manual + cham.mjs: javac, ca ẩn, reflection,
  // luật review LAB211), content/codelab/pro192-practice. Module slug = slug bài học ⇒ thẻ "🏋️ Luyện tập" dưới mỗi bài.
  'object-oriented-programming': 'pro192-practice',
  'java-core-chuyen-sau': 'java-core-practice',
  'spring-boot': 'spring-boot-practice',
  // CSD201 (01/11/2026): CTDL & GT bằng Java — đề chạy & tự chấm TRÊN MÁY người học (manual + cham.mjs: javac --release 8, ca ẩn,
  // soi liên kết thật bằng reflection, kiểm độ phức tạp có hạn giờ, đề đúng khuôn PE data.txt → f1.txt), content/codelab/csd201-practice.
  'data-structures-and-algorithms': 'csd201-practice',
  // Courses (23/12/2026): python — máy chấm 'py' (Pyodide trong trình duyệt), content/codelab/python-practice.
  python: 'python-practice',
  // Courses (23/12/2026): linux-bash — đọc lệnh bằng mã (máy chấm 'js'), content/codelab/linux-bash-practice.
  'linux-bash': 'linux-bash-practice',
  git: 'git-practice',
  docker: 'docker-practice',
  // Courses (24/12/2026): rag-vector-search — SQL trên PostgreSQL + pgvector (máy chấm 'sql-pgvector') và Python, content/codelab/rag-practice.
  'rag-vector-search': 'rag-practice',
  // Courses (24/12/2026): ai-agents — Python thuần (máy chấm 'py'), mô hình giả, content/codelab/agents-practice.
  'ai-agents': 'agents-practice',
  'machine-learning': 'machine-learning-practice',
  'math-for-ml': 'math-for-ml-practice',
  'statistics-data-science': 'statistics-practice',
  fastapi: 'fastapi-practice',
});

/**
 * Danh mục LỐI VÀO trang chủ Code Lab (đợt Academy 28/10/2026): "Môn học (Academy)" và
 * "Khoá học (Courses)". Track không có ở đây ⇒ "Kho mở rộng" (kho đề AI cũ — không chắn lộ trình).
 * Thứ tự = thứ tự hiện (FER202 → SWT301 → SWR302 → PRO192 + DBI202 → CSD201 → PRJ301 → OSG202 — KE-HOACH-CODELAB §8).
 * Track chưa tạo ⇒ thẻ "Đang soạn" (người học thấy lộ trình sắp tới, không bấm được).
 */
export interface MucDanhMuc {
  loai: 'academy' | 'course';
  /** Mã môn trường (FER202…) — chỉ Academy. */
  ma?: string;
  ten: string;
  courseSlug: string;
  trackSlug: string;
  moduleSlugs?: readonly string[];
}
export const PRACTICE_CATALOG: readonly MucDanhMuc[] = Object.freeze([
  { loai: 'academy', ma: 'FER202', ten: 'Front-End Web Development with React', courseSlug: 'front-end-web-development-with-react', trackSlug: 'fer202-practice' },
  { loai: 'academy', ma: 'SWT301', ten: 'Software Testing', courseSlug: 'software-testing', trackSlug: 'swt301-practice' },
  { loai: 'academy', ma: 'SWR302', ten: 'Software Requirements', courseSlug: 'software-requirements', trackSlug: 'swr302-practice' },
  { loai: 'academy', ma: 'SSG105', ten: 'Kỹ năng nghề: Thuyết trình & Báo cáo kỹ thuật', courseSlug: 'ssg105-communication-and-in-group-working-skills', trackSlug: 'ky-nang-practice' },
  { loai: 'academy', ma: 'PRO192', ten: 'Object-Oriented Programming (Java)', courseSlug: 'object-oriented-programming', trackSlug: 'pro192-practice' },
  { loai: 'academy', ma: 'DBI202', ten: 'Database Systems', courseSlug: 'introduction-to-databases', trackSlug: 'dbi202-practice' },
  { loai: 'academy', ma: 'LAB211', ten: 'OOP with Java Lab', courseSlug: 'oop-with-java-lab', trackSlug: 'lab211' },
  { loai: 'academy', ma: 'CSD201', ten: 'Data Structures and Algorithms', courseSlug: 'data-structures-and-algorithms', trackSlug: 'csd201-practice' },
  { loai: 'academy', ma: 'PRJ301', ten: 'Java Web Application Development', courseSlug: 'java-web-application-development', trackSlug: 'prj301-practice' },
  { loai: 'academy', ma: 'OSG202', ten: 'Operating Systems', courseSlug: 'operating-systems', trackSlug: 'osg202-practice' },
  { loai: 'academy', ma: 'CEA201', ten: 'Computer Organization and Architecture', courseSlug: 'computer-organization-and-architecture', trackSlug: 'cea201-practice' },
  { loai: 'academy', ma: 'MAD101', ten: 'Discrete Mathematics', courseSlug: 'discrete-mathematics', trackSlug: 'mad101-practice' },
  { loai: 'academy', ma: 'MAE101', ten: 'Mathematics for Engineering', courseSlug: 'mathematics-for-engineering', trackSlug: 'mae101-practice' },
  { loai: 'academy', ma: 'NWC204', ten: 'Computer Networking', courseSlug: 'nwc204-computer-networking', trackSlug: 'nwc204-practice' },
  { loai: 'academy', ma: 'SDN302', ten: 'Server-Side Development with NodeJS, Express, and MongoDB', courseSlug: 'server-side-development-nodejs-express-mongodb', trackSlug: 'server-side-development-nodejs-express-mongodb-practice' },
  { loai: 'course', ten: 'Nền tảng Web', courseSlug: 'web-foundations', trackSlug: 'web-foundations-practice' },
  { loai: 'course', ten: 'Java Core chuyên sâu', courseSlug: 'java-core-chuyen-sau', trackSlug: 'java-core-practice' },
  { loai: 'course', ten: 'Spring Boot', courseSlug: 'spring-boot', trackSlug: 'spring-boot-practice' },
  { loai: 'course', ten: 'React', courseSlug: 'react', trackSlug: 'react-practice' },
  { loai: 'course', ten: 'Networking for Developers', courseSlug: 'networking-for-developers', trackSlug: 'networking-practice' },
  { loai: 'course', ten: 'API & System Design', courseSlug: 'api-design', trackSlug: 'api-design-practice' },
  { loai: 'course', ten: 'Testing', courseSlug: 'testing', trackSlug: 'testing-practice' },
  { loai: 'course', ten: 'TypeScript', courseSlug: 'typescript', trackSlug: 'typescript-practice' },
  { loai: 'course', ten: 'Authentication', courseSlug: 'authentication', trackSlug: 'authentication-practice' },
  { loai: 'course', ten: 'PostgreSQL', courseSlug: 'postgresql', trackSlug: 'postgresql-practice' },
  { loai: 'course', ten: 'Python', courseSlug: 'python', trackSlug: 'python-practice' },
  { loai: 'course', ten: 'Linux & Bash', courseSlug: 'linux-bash', trackSlug: 'linux-bash-practice' },
  { loai: 'course', ten: 'Git & GitHub', courseSlug: 'git', trackSlug: 'git-practice' },
  { loai: 'course', ten: 'Docker', courseSlug: 'docker', trackSlug: 'docker-practice' },
  { loai: 'course', ten: 'RAG & Vector Search', courseSlug: 'rag-vector-search', trackSlug: 'rag-practice' },
  { loai: 'course', ten: 'AI Agents', courseSlug: 'ai-agents', trackSlug: 'agents-practice' },
  {
    loai: 'course', ten: 'Thống kê và Khoa học dữ liệu', courseSlug: 'statistics-data-science', trackSlug: 'statistics-practice',
    moduleSlugs: [
      'stats-ds-0-8-bat-dau-tai-day',
      'stats-ds-0-9-bat-dau-hoc-xong',
      'stats-ds-0-1-cai-dat',
      'stats-ds-0-2-neu-da-hoc-pandas',
      'stats-ds-1-1-loai-cau-hoi',
      'stats-ds-1-2-loai-du-lieu',
      'stats-ds-1-3-sinh-du-lieu',
      'stats-ds-1-4-tidy-data',
      'stats-ds-1-5-khao-sat',
      'stats-ds-2-1-thong-ke-mo-ta',
      'stats-ds-2-2-phan-phoi-ngoai-le',
      'stats-ds-2-3-du-lieu-thieu',
      'stats-ds-2-4-hai-bien',
      'stats-ds-2-5-eda-sql',
      'stats-ds-2-6-du-lieu-lon',
      'stats-ds-3-1-ngu-phap-do-hoa',
      'stats-ds-3-2-chon-bieu-do',
      'stats-ds-3-3-bieu-do-noi-doi',
      'stats-ds-3-4-mau-tiep-can',
      'stats-ds-3-5-tuong-tac',
      'stats-ds-4-1-phan-phoi-mau',
      'stats-ds-4-2-clt',
      'stats-ds-4-3-bootstrap',
      'stats-ds-4-4-khoang-tin-cay',
      'stats-ds-5-1-logic-kiem-dinh',
      'stats-ds-5-2-p-value-dung-sai',
      'stats-ds-5-3-cac-kiem-dinh',
      'stats-ds-5-4-luc-co-mau',
      'stats-ds-5-5-kiem-dinh-boi',
      'stats-ds-5-6-phi-tham-so',
      'stats-ds-6-1-neu-da-hoc-ml',
      'stats-ds-6-2-ols-statsmodels',
      'stats-ds-6-3-gia-dinh-phan-du',
      'stats-ds-6-4-bien-phan-loai',
      'stats-ds-6-5-glm',
      'stats-ds-7-1-tu-duy-bayes',
      'stats-ds-7-2-pymc',
      'stats-ds-7-3-phan-cap',
      'stats-ds-7-4-tan-suat-vs-bayes',
      'stats-ds-8-1-vi-sao-ab',
      'stats-ds-8-2-thiet-ke',
      'stats-ds-8-3-bay-ab',
      'stats-ds-8-4-nang-cao',
      'stats-ds-8-5-tu-dung',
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
    ],
  },
  {
    loai: 'course', ten: 'Machine Learning Fundamentals', courseSlug: 'machine-learning', trackSlug: 'machine-learning-practice',
    moduleSlugs: [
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
    ],
  },
  {
    // 217 đề trong 70 module, gồm 18 đề lấy lại gốc toán ở Mục 0.
    loai: 'course', ten: 'Math for Machine Learning', courseSlug: 'math-for-ml', trackSlug: 'math-for-ml-practice',
    moduleSlugs: [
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
    ],
  },
  { loai: 'course', ten: 'FastAPI', courseSlug: 'fastapi', trackSlug: 'fastapi-practice' },
  { loai: 'course', ten: 'Node.js', courseSlug: 'nodejs', trackSlug: 'nodejs-practice' },
  { loai: 'course', ten: 'Forward Deployed Engineer', courseSlug: 'forward-deployed-engineer', trackSlug: 'forward-deployed-engineer-practice' },
  { loai: 'course', ten: 'Coding Interview Prep (DSA)', courseSlug: 'dsa-interview', trackSlug: 'dsa-interview-practice' },
] as MucDanhMuc[]);

/** Track luyện tập của một khoá (bảng trên, không có thì `<courseSlug>-practice`). */
export function practiceTrackSlugFor(courseSlug: string): string {
  return PRACTICE_TRACK_BY_COURSE[courseSlug] ?? `${courseSlug}-practice`;
}

/** Khoá có nằm trong chương trình luyện tập (nút phải hiện kể cả khi bài chưa có bộ)? */
export function isPracticeCourse(courseSlug: string): boolean {
  return Object.prototype.hasOwnProperty.call(PRACTICE_TRACK_BY_COURSE, courseSlug);
}

/** Slug hợp lệ cho tham số URL (khớp slugify của Code Lab + slug bài học trong content/). */
export function isSafeSlug(s: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,149}$/i.test(s);
}

/**
 * Bài slide mở chương ("wf-3-0-slides") ⇒ tiền tố chương "wf-3-" để gộp bộ của cả
 * chương. Bài khác ⇒ null.
 */
export function chapterPrefixOf(lessonSlug: string): string | null {
  const m = /^(.+?-\d+-)0-slides$/.exec(lessonSlug);
  return m ? m[1] : null;
}

/**
 * Track "gần nhất" để luyện tạm khi bài chưa có bộ riêng — theo bảng §4.1/§4.2 của
 * kế hoạch (Ch1 → git, Ch2/3 → html-css, Ch4/5 → javascript, Ch6/7 → nodejs-express,
 * Ch8 → sql, Ch9 → typescript, Ch10 → git; FER202: ES6 → javascript, Bootstrap →
 * html-css, còn lại → react). Không biết ⇒ null.
 */
export function fallbackTrackFor(courseSlug: string, lessonSlug: string): string | null {
  const wf = /^wf-(\d+)-/.exec(lessonSlug);
  if (courseSlug === 'web-foundations' || wf) {
    const ch = wf ? Number(wf[1]) : NaN;
    if (!Number.isFinite(ch)) return 'html-css';
    if (ch === 1) return 'git';
    if (ch === 0 || ch === 2 || ch === 3) return 'html-css';
    if (ch === 4 || ch === 5) return 'javascript';
    if (ch === 6 || ch === 7) return 'nodejs-express';
    if (ch === 8) return 'sql';
    if (ch === 9) return 'typescript';
    if (ch === 10) return 'git';
    return 'javascript';
  }
  const fer = /^fer202-(\d+)-/.exec(lessonSlug);
  if (fer || courseSlug === 'front-end-web-development-with-react' || courseSlug === 'fer202') {
    const ch = fer ? Number(fer[1]) : NaN;
    if (ch === 0 || ch === 1 || ch === 2) return 'javascript';
    if (ch === 4) return 'html-css';
    return 'react';
  }
  return null;
}

export const DIFFICULTY_RANK: Readonly<Record<string, number>> = Object.freeze({
  EASY: 0,
  MEDIUM: 1,
  HARD: 2,
  EXPERT: 3,
});

export interface PracticeSortable {
  id: number;
  difficulty: string;
  sortOrder: number;
  moduleSortOrder?: number;
}

/** EASY→MEDIUM→HARD→EXPERT, rồi thứ tự module (khi gộp chương), rồi sortOrder, rồi id. Không đổi mảng gốc. */
export function sortPracticeItems<T extends PracticeSortable>(items: readonly T[]): T[] {
  const rank = (d: string) => DIFFICULTY_RANK[d] ?? 99;
  return [...items].sort(
    (a, b) =>
      rank(a.difficulty) - rank(b.difficulty) ||
      (a.moduleSortOrder ?? 0) - (b.moduleSortOrder ?? 0) ||
      a.sortOrder - b.sortOrder ||
      a.id - b.id,
  );
}

export function countByDifficulty(items: readonly { difficulty: string }[]) {
  const out = { EASY: 0, MEDIUM: 0, HARD: 0, EXPERT: 0 } as Record<'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT', number>;
  for (const it of items) {
    if (it.difficulty in out) out[it.difficulty as keyof typeof out]++;
  }
  return out;
}

/** Ước lượng phút cả bộ; bài không khai phút tính 10 phút. */
export function estimateMinutes(items: readonly { estimatedMinutes?: number | null }[]): number {
  return items.reduce((n, it) => n + (it.estimatedMinutes && it.estimatedMinutes > 0 ? it.estimatedMinutes : 10), 0);
}

// ─── Lời giải: không lộ cho khách chưa đăng nhập ───────────────

/** Các trường "đáp án" — không trả cho khách, không trả trong danh sách. */
export const SOLUTION_FIELDS = [
  'solutionCodeJson',
  'solutionExplanationHtml',
  'solutionExplanationHtmlVi',
  'aiExplanationJson',
] as const;

function nonEmpty(v: unknown): boolean {
  if (v == null) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

/**
 * Bỏ lời giải khỏi payload một bài. Giữ cờ `hasSolution` để giao diện vẫn biết
 * có lời giải (hiện "Đăng nhập để xem lời giải") và `solutionLocked` = true.
 */
export function withoutSolution<T extends Record<string, unknown>>(
  ex: T,
): Omit<T, (typeof SOLUTION_FIELDS)[number]> & { hasSolution: boolean; solutionLocked: true } {
  const hasSolution = nonEmpty(ex.solutionCodeJson) || nonEmpty(ex.solutionExplanationHtml);
  const out: Record<string, unknown> = { ...ex };
  for (const f of SOLUTION_FIELDS) delete out[f];
  return { ...(out as Omit<T, (typeof SOLUTION_FIELDS)[number]>), hasSolution, solutionLocked: true };
}

/**
 * Người đã đăng nhập: GIỮ NGUYÊN các trường lời giải cũ (bản app desktop đã phát
 * hành gói sẵn trang bài tập của web và đọc thẳng `solutionCodeJson`/
 * `solutionExplanationHtml`), thêm cờ. Chỉ bỏ `aiExplanationJson` — không client
 * nào đọc nó từ payload này (đọc qua `GET /exercises/:id/ai/explain`), mà nó nặng
 * ~29KB/bài.
 */
export function withSolutionFlags<T extends Record<string, unknown>>(
  ex: T,
): Omit<T, 'aiExplanationJson'> & { hasSolution: boolean; solutionLocked: false } {
  const hasSolution = nonEmpty(ex.solutionCodeJson) || nonEmpty(ex.solutionExplanationHtml);
  const { aiExplanationJson: _drop, ...rest } = ex;
  void _drop;
  return { ...rest, hasSolution, solutionLocked: false };
}

// ─── Lời giải / starter MỞ SAU KHI ĐẠT (assignment CodeLearn, 28/10/2026) ───────────────
//
// Đề khai trong testsJson (cột JSON sẵn có — KHÔNG migration):
//   loiGiaiSauKhiDat: true            ⇒ lời giải (code + giải thích) chỉ trả cho người đã SOLVED đề này.
//                                       SOLVED chỉ đến từ một lượt Nộp đạt 100% (upsertProgress chặn tự đánh dấu
//                                       với đề có máy chấm).
//   khoiDauSauKhiDat: '<module slug>' ⇒ starter chỉ trả cho người đã SOLVED ít nhất một đề của module đó (cùng
//                                       track) — dự án làm dần: starter của Fk chính là lời giải F(k−1).
// Admin/editor luôn thấy đủ. Đây là khoá TỰ GIÁC cho người học (máy chấm chạy ở trình duyệt nên kết quả Nộp do
// client báo), đủ để lời giải không nằm sẵn trước mắt — không phải cơ chế bảo mật.

export interface ChotLoiGiai {
  sauKhiDat: boolean;
  khoiDauSau: string | null;
}

export function chotLoiGiai(testsJson: unknown): ChotLoiGiai {
  const tj = testsJson && typeof testsJson === 'object' && !Array.isArray(testsJson) ? (testsJson as Record<string, unknown>) : {};
  const k = tj.khoiDauSauKhiDat;
  return { sauKhiDat: tj.loiGiaiSauKhiDat === true, khoiDauSau: typeof k === 'string' && k.trim() ? k.trim() : null };
}

/** Starter thay thế khi người học chưa đạt bước trước (editor mở tệp này, nút ⬇ Starter tải tệp này). */
export function starterBiKhoa(moduleSlug: string) {
  return [{
    name: 'README.md',
    language: 'text',
    code: `# Starter locked\n\nThis starter is the reference solution of the previous step (${moduleSlug}).\n`
      + 'It unlocks after an Accepted submission of that step.\n'
      + 'Keep building on YOUR OWN code from the previous step — paste your files here to run the checks.\n\n'
      + `Starter đang khoá: nó chính là lời giải của bước trước (${moduleSlug}).\n`
      + 'Nộp bước trước đạt 100% (Accepted) thì mở. Cứ làm tiếp trên code của chính bạn — dán tệp vào đây để chạy kiểm.\n',
  }];
}

/**
 * Áp khoá lên payload một đề (đã qua withSolutionFlags / withoutSolution).
 * daDat: người xem đã SOLVED đề này · daDatTruoc: đã SOLVED module `khoiDauSau`.
 */
export function apChotLoiGiai<T extends Record<string, unknown>>(ex: T, chot: ChotLoiGiai, daDat: boolean, daDatTruoc: boolean): Record<string, unknown> {
  let out: Record<string, unknown> = ex;
  if (chot.sauKhiDat && !daDat) out = { ...withoutSolution(out), solutionGate: 'accepted' };
  if (chot.khoiDauSau && !daDatTruoc) out = { ...out, starterCodeJson: starterBiKhoa(chot.khoiDauSau), starterGate: { moduleSlug: chot.khoiDauSau } };
  return out;
}
