import { dich } from './dich';
/**
 * Code Lab — MỤC LỤC chương/bài của một track (14/10/2026).
 *
 * Chủ web: "đừng ấn vào 1 khoá là hiện ALL chương, bài cùng 1 trang — user không
 * biết nên làm bài nào". Trang track mặc định giờ là MỤC LỤC: chương ▸ bài học
 * (module) ▸ số đề; bấm một bài học mới mở bộ đề của RIÊNG bài đó (`?bai=`).
 *
 * Tệp này là phần THUẦN (không React, không mạng) để test bằng
 *   npx tsx --test frontend/src/lib/codelabToc.test.ts
 *
 * Quy ước dữ liệu (đo trên prod 14/10/2026):
 *   - track luyện tập (`*-practice`) đặt tên module "N.M Tên bài" và slug
 *     `wf-N-M-…` / `fer202-N-…` ⇒ số chương = N;
 *   - track thường (javascript, html-css…) đặt tên "JavaScript Fundamentals" —
 *     không có số chương ⇒ nhóm theo cấp độ nếu cấp độ đi tăng dần theo thứ tự
 *     module, không thì MỘT nhóm "Các bài học" (đổi thứ tự lộ trình để gom theo
 *     cấp độ là phá ý người soạn).
 */

export type DoKhoToc = 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
export type CapDoToc = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

/** Track luyện tập ↔ khoá học — NGƯỢC của `PRACTICE_TRACK_BY_COURSE` (src/services/codeLab.practice.ts). */
export const KHOA_CUA_TRACK: Readonly<Record<string, string>> = Object.freeze({
  'web-foundations-practice': 'web-foundations',
  'react-practice': 'react',
  'fer202-practice': 'front-end-web-development-with-react',
  'swt301-practice': 'software-testing',
  'swr302-practice': 'software-requirements',
  'ky-nang-practice': 'ssg105-communication-and-in-group-working-skills',
  'dbi202-practice': 'introduction-to-databases',
  'osg202-practice': 'operating-systems',
  'cea201-practice': 'computer-organization-and-architecture',
  'nwc204-practice': 'nwc204-computer-networking',
  'mad101-practice': 'discrete-mathematics',
  'pro192-practice': 'object-oriented-programming',
  'java-core-practice': 'java-core-chuyen-sau',
  'spring-boot-practice': 'spring-boot',
  'csd201-practice': 'data-structures-and-algorithms',
  'python-practice': 'python',
  'linux-bash-practice': 'linux-bash',
  'git-practice': 'git',
  'docker-practice': 'docker',
  'rag-practice': 'rag-vector-search',
  'agents-practice': 'ai-agents',
  'machine-learning-practice': 'machine-learning',
  'math-for-ml-practice': 'math-for-ml',
  'statistics-practice': 'statistics-data-science',
  'fastapi-practice': 'fastapi',
});

/**
 * Tên chương — chép từ tiêu đề section của khoá (content/courses/web-foundations/sXX-*.mjs,
 * và section của khoá FER202 trên prod). Không gọi API khoá học cho việc này: payload
 * `GET /courses/web-foundations` nặng ~300 KB chỉ để lấy 15 dòng tên. Thiếu tên ⇒ "Chương N".
 */
export const TEN_CHUONG: Readonly<Record<string, Readonly<Record<number, string>>>> = Object.freeze({
  'machine-learning-practice': {
    get 0() { return dich('Machine learning thực chất là gì', 'What machine learning actually is'); },
    get 1() { return dich('Toán vừa đủ: vector và đạo hàm', 'Just enough math: vectors and derivatives'); },
    get 2() { return dich('Xác suất và thống kê thiết yếu', 'Probability and statistics essentials'); },
    get 3() { return dich('Nền tảng numpy', 'numpy fundamentals'); },
    get 4() { return dich('pandas để xử lý dữ liệu', 'pandas for data wrangling'); },
    get 5() { return dich('Quy trình làm việc với scikit-learn', 'The scikit-learn workflow'); },
    get 6() { return dich('Mô hình hồi quy', 'Regression models'); },
    get 7() { return dich('Mô hình phân loại', 'Classification models'); },
    get 8() { return dich('Cây quyết định và ensemble', 'Trees and ensembles'); },
    get 9() { return dich('Phân cụm và giảm chiều', 'Clustering and dimensionality reduction'); },
    get 10() { return dich('Đánh giá mô hình và overfitting', 'Model evaluation and overfitting'); },
    get 11() { return dich('Feature engineering và dự án cuối khoá', 'Feature engineering and capstone'); },
  },
  'math-for-ml-practice': {
    get 0() { return dich('Vì sao cần toán cho ML, và học không sợ', 'Why math for ML, and how to learn it without fear'); },
    get 1() { return dich('Đọc toán: ký hiệu, hàm số, mũ và logarit', 'Reading math: notation, functions, exponentials and logs'); },
    get 2() { return dich('Vector', 'Vectors'); },
    get 3() { return dich('Ma trận', 'Matrices'); },
    get 4() { return dich('Đại số tuyến tính sâu hơn: hạng, vector riêng, SVD và PCA', 'Deeper linear algebra: rank, eigenvectors, SVD and PCA'); },
    get 5() { return dich('Giải tích một biến', 'Single-variable calculus'); },
    get 6() { return dich('Giải tích nhiều biến và backpropagation', 'Multivariable calculus and backpropagation'); },
    get 7() { return dich('Tối ưu hoá', 'Optimization'); },
    get 8() { return dich('Xác suất', 'Probability'); },
    get 9() { return dich('Ước lượng và lý thuyết thông tin', 'Estimation and information theory'); },
    get 10() { return dich('Toán bên trong mô hình thật, bằng numpy thuần', 'The math inside real models, in plain numpy'); },
    get 11() { return dich('Con số trên máy tính thật', 'Numbers on real computers'); },
    get 12() { return dich('Đọc paper, phỏng vấn và học tiếp ở đâu', 'Reading papers, interviews and where to go next'); },
    get 13() { return dich('Dự án cuối khoá: phát hiện bất thường cảm biến cho LabFlow AI bằng numpy thuần', 'Capstone: sensor anomaly detection for LabFlow AI in plain numpy'); },
  },
  'statistics-practice': {
    get 0() { return dich('Khoa học dữ liệu là gì, và vì sao thống kê đi trước', 'What data science is, and why statistics comes first'); },
    get 1() { return dich('Dữ liệu và câu hỏi', 'Data and questions'); },
    get 2() { return dich('Phân tích khám phá dữ liệu (EDA)', 'Exploratory data analysis (EDA)'); },
    get 3() { return dich('Trực quan hoá không nói dối', 'Visualization that does not lie'); },
    get 4() { return dich('Lấy mẫu, bootstrap và khoảng tin cậy', 'Sampling, the bootstrap and confidence intervals'); },
    get 5() { return dich('Kiểm định giả thuyết cho đúng', 'Hypothesis testing done right'); },
    get 6() { return dich('Hồi quy để giải thích', 'Regression for explanation'); },
    get 7() { return dich('Thống kê Bayes', 'Bayesian statistics'); },
    get 8() { return dich('A/B test và thí nghiệm trực tuyến', 'A/B testing and online experiments'); },
    get 9() { return dich('Suy luận nhân quả từ dữ liệu quan sát', 'Causal inference from observational data'); },
    get 10() { return dich('Chuỗi thời gian và dự báo', 'Time series and forecasting'); },
    get 11() { return dich('Truyền đạt bằng dữ liệu', 'Communicating with data'); },
    get 12() { return dich('Nghề nghiệp, phỏng vấn và chứng chỉ', 'Careers, interviews and certificates'); },
  },
  'fastapi-practice': {
    get 0() { return dich('Vì sao FastAPI', 'Why FastAPI'); },
    get 1() { return dich('Routing và Pydantic căn bản', 'Routing and Pydantic basics'); },
    get 2() { return dich('Pydantic v2 đào sâu', 'Pydantic v2 in depth'); },
    get 3() { return dich('Dependency Injection', 'Dependency injection'); },
    get 4() { return dich('Cơ sở dữ liệu với SQLModel/SQLAlchemy', 'Database with SQLModel/SQLAlchemy'); },
    get 5() { return dich('Xác thực', 'Authentication'); },
    get 6() { return dich('Tác vụ nền', 'Background tasks and jobs'); },
    get 7() { return dich('Streaming cho phản hồi AI', 'Streaming for AI responses'); },
    get 8() { return dich('Lỗi, middleware và CORS', 'Errors, middleware and CORS'); },
    get 9() { return dich('Test FastAPI', 'Testing FastAPI'); },
    get 10() { return dich('Docker và deploy', 'Docker and deployment'); },
    get 11() { return dich('Dự án cuối khoá: API AI có streaming', 'Capstone: a streaming AI API'); },
    get 12() { return dich('Tự tấn công API của mình', 'Attack your own API'); },
    get 13() { return dich('Chịu tải', 'Under load'); },
    get 14() { return dich('Kết khoá và phỏng vấn', 'The end, and the interview'); },
  },
  'docker-practice': {
    get 1() { return dich('Container & image: mô hình tư duy', 'Containers & images: the mental model'); },
    get 2() { return dich('Chạy container', 'Running containers'); },
    get 3() { return dich('Image & registry', 'Images & registries'); },
    get 4() { return dich('Dockerfile, từ cơ bản tới trôi chảy', 'Dockerfile, from basics to fluent'); },
    get 5() { return dich('Tầng ảnh, cache & dựng nhanh', 'Layers, cache & fast builds'); },
    get 6() { return dich('Ảnh nhỏ và an toàn', 'Small and safe images'); },
    get 7() { return dich('Dữ liệu: volume, bind mount, tmpfs', 'Data: volumes, bind mounts, tmpfs'); },
    get 8() { return dich('Mạng', 'Networking'); },
    get 9() { return dich('Docker Compose', 'Docker Compose'); },
    get 10() { return dich('Compose trong đời thật', 'Compose in real life'); },
    get 11() { return dich('Chạy trên production', 'Running it in production'); },
    get 12() { return dich('Chẩn đoán container', 'Diagnosing containers'); },
    get 13() { return dich('Docker trong vòng lặp phát triển', 'Docker in your daily dev loop'); },
    get 14() { return dich('Docker cho mọi việc: công cụ, tự host, AI', 'Docker for everything: tools, self-hosting, AI'); },
    get 15() { return dich('Nâng cao: build, bảo mật, nhiều máy', 'Advanced: builds, security, several hosts'); },
    get 16() { return dich('Dự án cuối khoá', 'Capstone project'); },
  },
  'git-practice': {
    get 1() { return dich('Mô hình: ảnh chụp, không phải bản khác biệt', 'The model: snapshots, not diffs'); },
    get 2() { return dich('Đọc lịch sử: khảo cổ trên chính mã của bạn', 'Reading history: archaeology on your own code'); },
    get 3() { return dich('Nhánh & hợp nhất', 'Branching & merging'); },
    get 4() { return dich('Hoàn tác: lưới an toàn', 'Undo: the safety net'); },
    get 5() { return dich('Remote & GitHub', 'Remotes & GitHub'); },
    get 6() { return dich('Pull request & code review', 'Pull requests & code review'); },
    get 7() { return dich('Quy trình nhóm, tag & phát hành', 'Team workflows, tags & releases'); },
    get 8() { return dich('Viết lại lịch sử an toàn', 'Rewriting history safely'); },
    get 9() { return dich('Bên dưới nắp capo: kho đối tượng', 'Under the hood: the object database'); },
    get 10() { return dich('Kho mã lớn & quy trình nâng cao', 'Big repositories & advanced workflows'); },
    get 11() { return dich('Nền tảng GitHub', 'The GitHub platform'); },
    get 12() { return dich('Hook, ký commit & tự động hoá', 'Hooks, signing & automation'); },
    get 13() { return dich('Cứu hộ & Git trong quy trình thật', 'Disaster recovery & Git in a real workflow'); },
    get 14() { return dich('Git trong công cụ hằng ngày', 'Git in everyday tools'); },
    get 15() { return dich('Hồ sơ, portfolio & mã nguồn mở', 'Profile, portfolio & open source'); },
    get 16() { return dich('Vận hành dự án nhóm', 'Running a team project'); },
    get 17() { return dich('Khởi động nhanh trên Windows & Mac', 'Quick start on Windows & Mac'); },
    get 18() { return dich('Tai nạn nhóm & cách cứu hộ', 'Team accidents & recovery'); },
  },
  'spring-boot-practice': {
    get 3() { return dich('Lõi Spring, nhìn từ bên trong', 'Spring core, from the inside'); },
    get 4() { return dich('REST controller', 'REST controllers'); },
    get 5() { return dich('Validate dữ liệu và xử lý lỗi', 'Validation and error handling'); },
    6: 'Spring Data JPA + PostgreSQL',
    get 7() { return dich('JPA chuyên sâu', 'Advanced JPA'); },
    get 8() { return dich('Flyway và xoá mềm', 'Flyway and soft deletion'); },
    9: 'Spring Security + JWT',
    get 10() { return dich('Bảo vệ API', 'API protection'); },
    get 11() { return dich('Kiểm thử', 'Testing'); },
    get 12() { return dich('API cho frontend', 'Frontend APIs'); },
    get 13() { return dich('Bộ nhớ đệm', 'Caching'); },
    get 14() { return dich('Việc nền', 'Background jobs'); },
    get 15() { return dich('Quan sát hệ thống', 'Observability'); },
    get 16() { return dich('Hiệu năng', 'Performance'); },
    get 17() { return dich('Docker và CI', 'Docker and CI'); },
    get 19() { return dich('Spring MVC và Thymeleaf', 'Spring MVC and Thymeleaf'); },
    get 20() { return dich('Spring Data MongoDB', 'Spring Data MongoDB'); },
    get 21() { return dich('React và Spring Boot', 'React and Spring Boot'); },
  },
  'java-core-practice': {
    get 0() { return dich('Học Java Core chuyên sâu thế nào', 'How to learn Java Core in depth'); },
    get 1() { return dich('JVM từ bên trong', 'The JVM from the inside'); },
    get 2() { return dich('Kiểu dữ liệu, String và tính bất biến', 'Data types, String and immutability'); },
    get 3() { return dich('Collections từ bên trong', 'Collections from the inside'); },
    get 4() { return dich('Generics, reflection, annotation và proxy', 'Generics, reflection, annotations and proxies'); },
    get 5() { return dich('Exception, I/O và NIO', 'Exceptions, I/O and NIO'); },
    get 6() { return dich('Lambda và Stream từ bên trong', 'Lambdas and streams from the inside'); },
    get 7() { return dich('Java 8 tới 27: phiên bản, module và nâng cấp', 'Java 8 to 27: versions, modules and upgrades'); },
    get 8() { return dich('Đa luồng (1): Thread, mô hình bộ nhớ và khoá', 'Concurrency (1): threads, the memory model and locks'); },
    get 9() { return dich('Đa luồng (2): Executor, CompletableFuture và công cụ đồng bộ', 'Concurrency (2): executors, CompletableFuture and synchronizers'); },
    get 10() { return dich('Đa luồng (3): lỗi sống còn, virtual thread và kiểm thử', 'Concurrency (3): liveness, virtual threads and testing'); },
    get 11() { return dich('Mẫu thiết kế ngay trong JDK', 'Design patterns inside the JDK'); },
    get 12() { return dich('Hiệu năng và chẩn đoán production', 'Performance and production diagnostics'); },
    get 13() { return dich('Phỏng vấn Java Core', 'Java Core interviews'); },
    get 14() { return dich('Dự án cuối khoá: CTCache', 'Capstone project: CTCache'); },
  },
  'react-practice': {
    get 1() { return dich('Component và props', 'Components and props'); },
    get 2() { return dich('State và sự kiện', 'State and events'); },
    get 3() { return dich('Form', 'Forms'); },
    get 4() { return dich('Effect', 'Effects'); },
    get 5() { return dich('Chia sẻ state', 'Sharing state'); },
    get 6() { return dich('Lấy dữ liệu', 'Data fetching'); },
    get 7() { return dich('Định tuyến và cấu trúc', 'Routing and structure'); },
    get 8() { return dich('Hiệu năng và khả năng tiếp cận', 'Performance and accessibility'); },
    get 9() { return dich('Test React', 'Testing React'); },
    get 10() { return dich('Dự án giữa khoá: giao diện đặt lịch', 'Mid-course project: the booking UI'); },
    get 11() { return dich('React bên trong', 'React under the hood'); },
    get 12() { return dich('React 19 & concurrent', 'React 19 and concurrent rendering'); },
    get 13() { return dich('Mẫu thiết kế & kiến trúc', 'Design patterns and architecture'); },
    get 14() { return dich('Lên production', 'Going to production'); },
  },
  'web-foundations-practice': {
    get 0() { return dich('Giới thiệu, nền tảng & cài đặt', 'Introduction, foundations & setup'); },
    get 1() { return dich('Bộ công cụ: terminal, VS Code, Git, npm', 'Toolkit: terminal, VS Code, Git, npm'); },
    get 2() { return dich('HTML: cấu trúc của mọi trang web', 'HTML: the structure of every web page'); },
    get 3() { return dich('CSS & thiết kế responsive', 'CSS & responsive design'); },
    get 4() { return dich('JavaScript nền tảng', 'JavaScript foundations'); },
    get 5() { return dich('JavaScript bất đồng bộ & modules', 'Asynchronous JavaScript & modules'); },
    6: 'HTTP & API',
    get 7() { return dich('Xác thực & bảo mật', 'Authentication & security'); },
    get 8() { return dich('Dữ liệu & SQL', 'Data & SQL'); },
    get 9() { return dich('TypeScript cơ bản', 'TypeScript basics'); },
    get 10() { return dich('Tư duy lập trình, gỡ lỗi & quy trình Git', 'Programming mindset, debugging & Git workflow'); },
    get 11() { return dich('JavaScript nâng cao', 'Advanced JavaScript'); },
    get 12() { return dich('CSS nâng cao', 'Advanced CSS'); },
    get 13() { return dich('Kiểm thử', 'Testing'); },
    get 14() { return dich('Đưa sản phẩm lên mạng', 'Putting your product online'); },
  },
  'fer202-practice': {
    get 0() { return dich('Giới thiệu môn học', 'Course introduction'); },
    get 1() { return dich('Tổng quan & cài đặt', 'Overview & setup'); },
    2: 'ES6 cho React',
    3: 'JSX & render',
    4: 'Bootstrap & React-Bootstrap',
    5: 'Component & State',
    get 6() { return dich('Xử lý sự kiện', 'Handling events'); },
    get 7() { return dich('Mẫu props & Context', 'Props patterns & Context'); },
    8: 'Hooks',
    get 9() { return dich('Routing với React Router', 'Routing with React Router'); },
    10: 'Code splitting: lazy & Suspense',
    get 11() { return dich('Giao tiếp client-server', 'Client-server communication'); },
    get 12() { return dich('Kiến trúc Flux & Redux', 'Flux architecture & Redux'); },
    get 13() { return dich('Luyện PE — đề thực hành có đồng hồ', 'PE practice — timed practical exams'); },
    get 14() { return dich('Nâng cao: hiệu năng, kiểm thử, TypeScript', 'Advanced: performance, testing, TypeScript'); },
    get 15() { return dich('Assignment — CodeLearn (dự án cuối kỳ)', 'Assignment — CodeLearn (final project)'); },
  },
  'swt301-practice': {
    get 1() { return dich('Nền tảng kiểm thử', 'Testing foundations'); },
    get 2() { return dich('Kiểm thử trong vòng đời phần mềm', 'Testing in the software life cycle'); },
    get 3() { return dich('Kiểm thử tĩnh (Static testing)', 'Static testing'); },
    get 4() { return dich('Kỹ thuật hộp đen (Black-box)', 'Black-box techniques'); },
    get 5() { return dich('Kỹ thuật hộp trắng (White-box)', 'White-box techniques'); },
    get 6() { return dich('Kỹ thuật dựa kinh nghiệm', 'Experience-based techniques'); },
    get 7() { return dich('Quản lý kiểm thử', 'Test management'); },
    get 8() { return dich('Công cụ & tự động hoá', 'Tools & automation'); },
    get 9() { return dich('Kiểm thử trong Agile', 'Testing in Agile'); },
    get 10() { return dich('Lab trường — Report 5.1 / 5.2 / 5.3', 'University lab — Report 5.1 / 5.2 / 5.3'); },
    get 11() { return dich('Luyện PE — đề thực hành có đồng hồ', 'PE practice — timed practical exams'); },
  },
  'swr302-practice': {
    get 1() { return dich('Nền tảng yêu cầu phần mềm', 'Software requirements foundations'); },
    get 2() { return dich('Khách hàng, BA, tầm nhìn & phạm vi', 'Customers, BAs, vision & scope'); },
    get 3() { return dich('Khai thác yêu cầu (Elicitation)', 'Requirements elicitation'); },
    get 4() { return dich('Phân tích & mô hình hoá', 'Analysis & modelling'); },
    get 5() { return dich('Đặc tả: SRS & thuộc tính chất lượng', 'Specification: SRS & quality attributes'); },
    get 6() { return dich('Thẩm định yêu cầu (Validation)', 'Requirements validation'); },
    get 7() { return dich('Quản lý yêu cầu: thay đổi & truy vết', 'Requirements management: change & traceability'); },
    get 8() { return dich('Từ yêu cầu tới thiết kế & prototype', 'From requirements to design & prototypes'); },
    get 9() { return dich('Yêu cầu trong Agile', 'Requirements in Agile'); },
    get 10() { return dich('Xếp ưu tiên & yêu cầu cho AI/ML', 'Prioritisation & requirements for AI/ML'); },
    get 11() { return dich('Luyện PE — đề thực hành có đồng hồ', 'PE practice — timed practical exams'); },
    get 12() { return dich('Chuyên đề: nâng cấp/thay thế, gói có sẵn, công cụ, cải tiến, rủi ro', 'Special topics: upgrades and replacements, packaged software, tools, improvement, risk'); },
  },
  // DBI202 (29/10/2026) — số chương theo khoá introduction-to-databases (content/academy/DBI202.mjs).
  'dbi202-practice': {
    get 5() { return dich('SQL DDL: tạo bảng & ràng buộc', 'SQL DDL: creating tables & constraints'); },
    get 6() { return dich('Truy vấn SQL: SELECT, JOIN, GROUP BY, truy vấn con, DML', 'SQL queries: SELECT, JOIN, GROUP BY, subqueries, DML'); },
    get 7() { return dich('View (procedure/trigger T-SQL: máy chấm SQL Server — sắp có)', 'Views (T-SQL procedures/triggers: SQL Server grader coming soon)'); },
    get 9() { return dich('Luyện PE — đề thực hành có đồng hồ', 'PE practice — timed practical exams'); },
  },
  // OSG202 (30/10/2026) — số chương theo Tanenbaum/khoá operating-systems (content/academy/OSG202.mjs).
  'osg202-practice': {
    get 1() { return dich('Giới thiệu: kernel, lời gọi hệ thống, phần cứng', 'Introduction: kernel, system calls, hardware'); },
    get 2() { return dich('Tiến trình, luồng, đồng bộ & lập lịch CPU', 'Processes, threads, synchronisation & CPU scheduling'); },
    get 3() { return dich('Quản lý bộ nhớ & bộ nhớ ảo', 'Memory management & virtual memory'); },
    get 4() { return dich('Hệ thống tệp', 'File systems'); },
    get 5() { return dich('Vào/ra, đĩa & RAID', 'I/O, disks & RAID'); },
    get 6() { return dich('Deadlock & thuật toán nhà băng', "Deadlock & the banker's algorithm"); },
    7: 'Linux & shell',
    get 8() { return dich('Hệ thống nhiều bộ xử lý', 'Multiprocessor systems'); },
    get 9() { return dich('Bảo mật', 'Security'); },
    10: 'UNIX, Linux & Android',
    11: 'Windows 8',
    get 12() { return dich('Thiết kế hệ điều hành', 'Operating system design'); },
    get 13() { return dich('Luyện FE — đề thi thử có đồng hồ', 'FE practice — timed mock exams'); },
    get 14() { return dich('Chuyên sâu cho backend: hệ điều hành trên máy chủ thật', 'For backend developers: the operating system on real servers'); },
    get 15() { return dich('Nâng cao 1: ảo hoá & đám mây', 'Advanced 1: virtualisation & the cloud'); },
  },
  // CEA201 (30/10/2026) — số chương theo khoá computer-organization-and-architecture (content/academy/CEA201.mjs); 16–18 = các bài nâng cao N1–N3.
  'cea201-practice': {
    get 1() { return dich('Giới thiệu: tổ chức vs kiến trúc', 'Introduction: organisation vs architecture'); },
    get 2() { return dich('Tiến hoá & hiệu năng máy tính', 'Computer evolution & performance'); },
    get 3() { return dich('Chu trình lệnh, ngắt & bus', 'Instruction cycle, interrupts & buses'); },
    get 4() { return dich('Bộ nhớ cache', 'Cache memory'); },
    get 5() { return dich('Bộ nhớ trong & sửa lỗi', 'Internal memory & error correction'); },
    get 6() { return dich('Bộ nhớ ngoài: đĩa, RAID, SSD', 'External memory: disks, RAID, SSD'); },
    get 7() { return dich('Nhập/Xuất (I/O)', 'Input/Output (I/O)'); },
    get 8() { return dich('Hỗ trợ hệ điều hành & bộ nhớ ảo', 'Operating system support & virtual memory'); },
    get 9() { return dich('Logic số', 'Digital logic'); },
    get 10() { return dich('Tập lệnh & biểu diễn dữ liệu', 'Instruction sets & data representation'); },
    get 11() { return dich('Chế độ địa chỉ', 'Addressing modes'); },
    get 12() { return dich('Cấu trúc bộ xử lý & pipeline', 'Processor structure & pipelining'); },
    get 13() { return dich('RISC và CISC', 'RISC and CISC'); },
    get 14() { return dich('Song song mức lệnh & superscalar', 'Instruction-level parallelism & superscalar'); },
    get 15() { return dich('Đa lõi & nhất quán cache', 'Multicore & cache coherence'); },
    get 16() { return dich('Hợp ngữ MARIE (thực hành)', 'MARIE assembly (hands-on)'); },
    get 17() { return dich('Dự đoán rẽ nhánh', 'Branch prediction'); },
    get 18() { return dich('Thực hiện suy đoán: Spectre/Meltdown', 'Speculative execution: Spectre/Meltdown'); },
    get 20() { return dich('Luyện FE — đề thi thử có đồng hồ', 'FE practice — timed mock exams'); },
  },
  // MAD101 (30/10/2026) — số chương theo khoá discrete-mathematics (content/academy/MAD101.mjs); Lab của chương xếp sau các bài luyện.
  'mad101-practice': {
    get 1() { return dich('Logic & chứng minh', 'Logic & proofs'); },
    get 2() { return dich('Tập hợp, hàm, dãy; quan hệ & ma trận', 'Sets, functions, sequences; relations & matrices'); },
    get 3() { return dich('Độ phức tạp thuật toán (Big-O)', 'Algorithm complexity (Big-O)'); },
    get 4() { return dich('Số học: chia hết, đồng dư, Euclid, nguyên tố', 'Number theory: divisibility, congruence, Euclid, primes'); },
    get 5() { return dich('Quy nạp, đệ quy & hệ thức truy hồi', 'Induction, recursion & recurrence relations'); },
    get 6() { return dich('Đếm & tổ hợp', 'Counting & combinatorics'); },
    get 7() { return dich('Đồ thị & đường đi ngắn nhất', 'Graphs & shortest paths'); },
    get 8() { return dich('Cây & cây khung nhỏ nhất', 'Trees & minimum spanning trees'); },
    get 20() { return dich('Luyện FE — đề thi thử có đồng hồ', 'FE practice — timed mock exams'); },
  },
  // NWC204 (30/10/2026) — số chương theo khoá nwc204-computer-networking (content/academy/NWC204.mjs); 4 gồm cả chương bổ sung 4B (hệ đếm).
  'nwc204-practice': {
    get 3() { return dich('Giao thức, mô hình OSI/TCP-IP & đóng gói', 'Protocols, the OSI/TCP-IP models & encapsulation'); },
    get 4() { return dich('Tầng vật lý, độ trễ & hệ đếm nhị phân/hex (4B)', 'Physical layer, latency & binary/hex (4B)'); },
    get 5() { return dich('Tầng liên kết: phát hiện lỗi, CRC, truy cập đường truyền', 'Link layer: error detection, CRC, media access'); },
    get 6() { return dich('Ethernet, bảng MAC & VLAN', 'Ethernet, MAC tables & VLANs'); },
    get 7() { return dich('Tầng mạng: gói IPv4, phân mảnh, định tuyến', 'Network layer: IPv4 packets, fragmentation, routing'); },
    get 8() { return dich('ARP & địa chỉ MAC/IP từng chặng', 'ARP & MAC/IP addresses hop by hop'); },
    get 10() { return dich('Địa chỉ IPv4: subnet, VLSM, CIDR, wildcard', 'IPv4 addressing: subnets, VLSM, CIDR, wildcards'); },
    get 11() { return dich('Địa chỉ IPv6', 'IPv6 addressing'); },
    12: 'ICMP: ping & traceroute',
    get 13() { return dich('Tầng giao vận: TCP, cửa sổ trượt', 'Transport layer: TCP, sliding window'); },
    get 14() { return dich('Tầng ứng dụng: DNS, DHCP, HTTP', 'Application layer: DNS, DHCP, HTTP'); },
    get 15() { return dich('An ninh mạng: ACL & NAT', 'Network security: ACLs & NAT'); },
    get 20() { return dich('Luyện FE — đề thi thử có đồng hồ', 'FE practice — timed mock exams'); },
  },
  // Kỹ năng nghề — số chương theo SSG105 (Ch3 Written communication, Ch4 Presentations).
  'ky-nang-practice': {
    get 3() { return dich('📝 Báo cáo kỹ thuật (SSG105 Ch3)', '📝 Technical reports (SSG105 Ch3)'); },
    get 4() { return dich('🎤 Thuyết trình & bảo vệ Q&A (SSG105 Ch4)', '🎤 Presenting & defending in Q&A (SSG105 Ch4)'); },
  },
  // PRO192 (01/11/2026) — số chương theo khoá object-oriented-programming (content/academy/PRO192.mjs); 10–13 = LAB211, ⭐ Chuyên sâu,
  // dự án cuối khoá, luyện PE (tên module "10.1 …" … "13.4 …" do content/codelab/pro192-practice đặt).
  'pro192-practice': {
    get 1() { return dich('Tư duy OO & Java cơ bản', 'OO thinking & Java basics'); },
    get 2() { return dich('Lớp & đối tượng', 'Classes & objects'); },
    get 3() { return dich('Đóng gói & trừu tượng', 'Encapsulation & abstraction'); },
    get 4() { return dich('Kế thừa & đa hình', 'Inheritance & polymorphism'); },
    5: 'Abstract class & interface',
    get 6() { return dich('Xử lý ngoại lệ', 'Exception handling'); },
    get 7() { return dich('Mảng đối tượng', 'Arrays of objects'); },
    8: 'Java Collections',
    get 9() { return dich('Luồng & đọc/ghi tệp', 'Streams & file I/O'); },
    get 10() { return dich('LAB211 thực chiến — qua review của thầy', "LAB211 for real: passing the lecturer's review"); },
    get 11() { return dich('⭐ Chuyên sâu: Java 17, JVM, thiết kế, đa luồng', '⭐ In depth: Java 17, the JVM, design, multithreading'); },
    get 12() { return dich('Dự án cuối khoá — CT Library 1.0', 'Final project — CT Library 1.0'); },
    get 13() { return dich('Luyện PE — đề thi thực hành', 'PE practice — practical exams'); },
    get 14() { return dich('Nâng cao 1: Generics, lambda & Stream API', 'Advanced 1: Generics, lambdas & the Stream API'); },
    get 15() { return dich('Nâng cao 2: Nguyên tắc thiết kế, từ PRO192 tới dự án thật', 'Advanced 2: Design principles, from PRO192 to real projects'); },
  },
  // Linux & Bash (23/12/2026) — số chương theo khoá /courses/linux-bash.
  'linux-bash-practice': {
    get 18() { return dich('Đọc và kiểm soát lệnh AI chạy', 'Reading and controlling the commands AI runs'); },
  },
  // Python (23/12/2026) — số chương theo khoá /courses/python (content/courses/python.mjs).
  'python-practice': {
    get 0() { return dich('Vì sao Python, và từ JavaScript sang Python', 'Why Python, and from JavaScript to Python'); },
    get 1() { return dich('Kiểu dữ liệu và điều khiển luồng', 'Data types and control flow'); },
    get 2() { return dich('Hàm, module và package', 'Functions, modules and packages'); },
    get 3() { return dich('Cấu trúc dữ liệu và comprehension', 'Data structures and comprehensions'); },
    get 4() { return dich('Lập trình hướng đối tượng', 'Object-oriented programming'); },
    get 5() { return dich('Lỗi, context manager và file', 'Errors, context managers and files'); },
    get 6() { return dich('Công cụ hiện đại', 'Modern tooling'); },
    get 7() { return dich('Test với pytest', 'Testing with pytest'); },
    get 8() { return dich('Gọi HTTP API', 'Calling HTTP APIs'); },
    get 9() { return dich('Python bất đồng bộ', 'Asynchronous Python'); },
    get 10() { return dich('Dữ liệu: numpy, pandas và SQL', 'Data: numpy, pandas and SQL'); },
    get 11() { return dich('Dự án: công cụ dữ liệu bất đồng bộ', 'Project: an asynchronous data tool'); },
    get 12() { return dich('Dự án cuối: tự động hoá việc văn phòng', 'Final project: automating office work'); },
  },
  // RAG & Vector Search (24/12/2026) — số chương theo khoá /courses/rag-vector-search.
  'rag-practice': {
    get 0() { return dich('Vector, bộ câu hỏi và thước đo', 'Vectors, question sets and metrics'); },
    get 1() { return dich('Mô hình embedding', 'Embedding models'); },
    get 2() { return dich('Cắt đoạn và làm sạch tài liệu', 'Chunking and cleaning documents'); },
    get 3() { return dich('pgvector: tìm chính xác và index', 'pgvector: exact search and indexes'); },
    get 4() { return dich('Lưu, đồng bộ, lọc', 'Storing, syncing, filtering'); },
    get 5() { return dich('Tìm theo từ và ghép hai cách', 'Keyword search and combining both'); },
    get 6() { return dich('Ứng viên và giám khảo', 'Candidates and judges'); },
    get 7() { return dich('Câu trả lời có bằng chứng', 'Answers with evidence'); },
    get 8() { return dich('Đo và chẩn đoán', 'Measuring and diagnosing'); },
    get 9() { return dich('Vận hành', 'Operations'); },
    get 10() { return dich('Dự án cuối khoá', 'Final project'); },
    get 11() { return dich('Quyền xem và an toàn', 'Access rights and safety'); },
    get 12() { return dich('Khi RAG đơn giản chưa đủ', 'When simple RAG is not enough'); },
  },
  // AI Agents (24/12/2026) — số chương theo khoá /courses/ai-agents.
  'agents-practice': {
    get 0() { return dich('Agent thực chất là gì', 'What an agent really is'); },
    get 1() { return dich('Vòng lặp và phanh', 'The loop and the brakes'); },
    get 2() { return dich('Thiết kế tool và lời báo lỗi', 'Designing tools and error messages'); },
    get 3() { return dich('MCP: đường dây và máy chủ lạ', 'MCP: the wire and foreign servers'); },
    get 4() { return dich('Bộ nhớ và ngữ cảnh', 'Memory and context'); },
    get 5() { return dich('Nhiều agent', 'Several agents'); },
    get 6() { return dich('Rào chắn', 'Guardrails'); },
    get 7() { return dich('Đánh giá agent', 'Evaluating agents'); },
    get 8() { return dich('Người chấm và vết chạy', 'Judges and traces'); },
    get 9() { return dich('Tiền và độ trễ', 'Cost and latency'); },
    get 10() { return dich('Dự án: tool, bộ đo, báo cáo tuần', 'Project: tools, evaluation, weekly report'); },
    get 11() { return dich('Agent chạy nhiều giờ', 'Agents that run for hours'); },
  },
  // CSD201 (01/11/2026) — số chương theo khoá data-structures-and-algorithms (content/academy/CSD201.mjs); 9 = Nâng cao,
  // 10 = ⭐ Chuyên sâu, 11 = Luyện PE bằng đề thật (tên module "N.M …" do content/codelab/csd201-practice đặt).
  'csd201-practice': {
    get 0() { return dich('Mở đầu — độ phức tạp & Big-O', 'Getting started — complexity & Big-O'); },
    get 1() { return dich('Danh sách & danh sách liên kết', 'Lists & linked lists'); },
    get 2() { return dich('Ngăn xếp, hàng đợi & hàng đợi ưu tiên', 'Stacks, queues & priority queues'); },
    get 3() { return dich('Đệ quy', 'Recursion'); },
    get 4() { return dich('Cây & cây nhị phân tìm kiếm', 'Trees & binary search trees'); },
    get 5() { return dich('Đồ thị', 'Graphs'); },
    get 6() { return dich('Sắp xếp', 'Sorting'); },
    get 7() { return dich('Băm', 'Hashing'); },
    get 8() { return dich('Xử lý văn bản & nén', 'Text processing & compression'); },
    get 9() { return dich('Nâng cao — Red-Black, B-tree, Union-Find, khấu hao', 'Advanced — Red-Black, B-tree, Union-Find, amortised analysis'); },
    get 10() { return dich('⭐ Chuyên sâu — thuật toán phỏng vấn', '⭐ In depth — interview algorithms'); },
    get 11() { return dich('🎯 Luyện PE — đề thi thật', '🎯 PE practice — real exam papers'); },
  },
});

export const TEN_CAP_DO: Readonly<Record<CapDoToc, string>> = Object.freeze({
  get BEGINNER() { return dich('Cơ bản', 'Beginner'); },
  get INTERMEDIATE() { return dich('Trung cấp', 'Intermediate'); },
  get ADVANCED() { return dich('Nâng cao', 'Advanced'); },
});

const HANG_CAP_DO: Record<string, number> = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };

/** Hình dạng tối thiểu cần để dựng mục lục (khớp `CodeModule` / `CodeExerciseListItem`). */
export interface DeToc {
  id: number;
  difficulty: DoKhoToc;
  estimatedMinutes?: number | null;
  sortOrder?: number | null;
}
export interface ModuleToc {
  id: number;
  name: string;
  slug: string;
  level: CapDoToc;
  sortOrder: number;
  description?: string | null;
  hasLesson?: boolean;
  exercises?: DeToc[];
}

/**
 * Số chương của một module. Ưu tiên tên "N.M …" (vd "2.1 HTML là gì" ⇒ 2; chương chèn "10B.1 …" ⇒ 10); track
 * luyện tập (`*-practice`) còn được đọc từ slug `wf-3-3-flexbox` / `fer202-6-ex16-…`.
 * Không xác định ⇒ null.
 */
export function soChuongCuaModule(m: Pick<ModuleToc, 'name' | 'slug'>, trackSlug = ''): number | null {
  const ten = /^\s*(\d{1,2})[A-Z]?\.(\d{1,2})\b/.exec(m.name || '');
  if (ten) return Number(ten[1]);
  if (trackSlug.endsWith('-practice')) {
    return soChuongTuSlug(m.slug);
  }
  return null;
}

/** Số chương của một slug bài học/module (`wf-3-0-slides` ⇒ 3) — dùng cho bộ "cả chương". */
export function soChuongTuSlug(slug: string): number | null {
  const s = /^(?:stats-ds|math-ml|[a-z][a-z0-9]*)-(\d{1,2})[a-z]?-/.exec(slug || '');
  return s ? Number(s[1]) : null;
}

/** "3.3 Flexbox: …" ⇒ "Flexbox: …" (số thứ tự hiện riêng ở cột trái). Không có số ⇒ giữ nguyên. */
export function tenBoSo(name: string): string {
  return (name || '').replace(/^\s*\d{1,2}[A-Z]?\.\d{1,2}\s*[—–:.-]?\s*/, '') || name;
}

/** "3.3" của "3.3 Flexbox" — null nếu tên không đánh số. */
export function soBaiTrongTen(name: string): string | null {
  const m = /^\s*(\d{1,2}[A-Z]?\.\d{1,2})\b/.exec(name || '');
  return m ? m[1] : null;
}

export function tenChuong(trackSlug: string, so: number): string {
  const ten = TEN_CHUONG[trackSlug]?.[so];
  if (['java-core-practice', 'fastapi-practice', 'statistics-practice', 'machine-learning-practice', 'math-for-ml-practice'].includes(trackSlug) && so === 0) return dich(`Mục 0 — ${ten}`, `Section 0 — ${ten}`);
  return ten ? dich(`Chương ${so} — ${ten}`, `Chapter ${so} — ${ten}`) : dich(`Chương ${so}`, `Chapter ${so}`);
}

export interface ThongKeModule {
  soDe: number;
  doKho: Record<DoKhoToc, number>;
  /** Ước lượng phút cả bộ — đề không khai phút tính 10 (cùng luật `estimateMinutes` của backend). */
  phut: number;
  daLam: number;
}

export function thongKeModule(m: Pick<ModuleToc, 'exercises'>, daGiai: (id: number) => boolean = () => false): ThongKeModule {
  const doKho: Record<DoKhoToc, number> = { EASY: 0, MEDIUM: 0, HARD: 0, EXPERT: 0 };
  let phut = 0;
  let daLam = 0;
  const ds = m.exercises || [];
  for (const e of ds) {
    if (e.difficulty in doKho) doKho[e.difficulty]++;
    phut += e.estimatedMinutes && e.estimatedMinutes > 0 ? e.estimatedMinutes : 10;
    if (daGiai(e.id)) daLam++;
  }
  return { soDe: ds.length, doKho, phut, daLam };
}

export interface DongMucLuc<M extends ModuleToc = ModuleToc> {
  module: M;
  /** Số thứ tự 1..N của bài học trong cả track (không nhảy khi gập/tìm). */
  stt: number;
  /** "3.3" nếu tên module có đánh số. */
  soBai: string | null;
  tk: ThongKeModule;
}
export interface NhomMucLuc<M extends ModuleToc = ModuleToc> {
  key: string;
  /** Số chương (kiểu `chuong`) — null với nhóm cấp độ / nhóm phẳng. */
  so: number | null;
  ten: string;
  dong: DongMucLuc<M>[];
  soDe: number;
  daLam: number;
}
export type KieuMucLuc = 'chuong' | 'capdo' | 'phang';

export interface MucLuc<M extends ModuleToc = ModuleToc> {
  kieu: KieuMucLuc;
  nhom: NhomMucLuc<M>[];
}

/** Module theo thứ tự lộ trình (sortOrder, rồi id) — không đổi mảng gốc. */
export function sapModule<M extends ModuleToc>(mods: readonly M[]): M[] {
  return [...mods].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

/**
 * Dựng mục lục:
 *   - mọi module có đề đều đọc được số chương ⇒ nhóm theo CHƯƠNG (tăng dần);
 *   - không thì cấp độ đi TĂNG DẦN theo thứ tự module và có ≥2 cấp ⇒ nhóm theo CẤP ĐỘ;
 *   - còn lại ⇒ MỘT nhóm "Các bài học" giữ nguyên thứ tự lộ trình.
 */
export function dungMucLuc<M extends ModuleToc>(
  trackSlug: string,
  modules: readonly M[],
  daGiai: (id: number) => boolean = () => false,
): MucLuc<M> {
  const ds = sapModule(modules);
  const dong: DongMucLuc<M>[] = ds.map((m, i) => ({
    module: m,
    stt: i + 1,
    soBai: soBaiTrongTen(m.name),
    tk: thongKeModule(m, daGiai),
  }));
  const tong = (rows: DongMucLuc<M>[]) => ({
    soDe: rows.reduce((n, r) => n + r.tk.soDe, 0),
    daLam: rows.reduce((n, r) => n + r.tk.daLam, 0),
  });

  const chuongCua = ds.map((m) => soChuongCuaModule(m, trackSlug));
  const coDe = ds.map((m) => (m.exercises || []).length > 0);
  const duSoChuong = ds.length > 0 && chuongCua.every((c, i) => c != null || !coDe[i]) && chuongCua.some((c) => c != null);
  if (duSoChuong) {
    const map = new Map<number, DongMucLuc<M>[]>();
    // Module không có số chương (và không có đề) theo chương của module đứng trước nó.
    let truoc = chuongCua.find((c) => c != null) as number;
    dong.forEach((d, i) => {
      const c = chuongCua[i] ?? truoc;
      truoc = c;
      if (!map.has(c)) map.set(c, []);
      map.get(c)!.push(d);
    });
    const nhom = [...map.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([so, rows]) => ({ key: `ch-${so}`, so, ten: tenChuong(trackSlug, so), dong: rows, ...tong(rows) }));
    return { kieu: 'chuong', nhom };
  }

  const hang = ds.map((m) => HANG_CAP_DO[m.level] ?? 0);
  const tangDan = hang.every((h, i) => i === 0 || h >= hang[i - 1]);
  if (tangDan && new Set(hang).size >= 2) {
    const nhom: NhomMucLuc<M>[] = [];
    for (const d of dong) {
      const lv = d.module.level;
      let g = nhom[nhom.length - 1];
      if (!g || g.key !== `lv-${lv}`) {
        g = { key: `lv-${lv}`, so: null, ten: TEN_CAP_DO[lv] ?? lv, dong: [], soDe: 0, daLam: 0 };
        nhom.push(g);
      }
      g.dong.push(d);
    }
    for (const g of nhom) Object.assign(g, tong(g.dong));
    return { kieu: 'capdo', nhom };
  }

  return { kieu: 'phang', nhom: [{ key: 'all', so: null, ten: dich('Các bài học', 'Lessons'), dong, ...tong(dong) }] };
}

/** Bài học (module có đề) chưa làm xong đầu tiên theo thứ tự lộ trình — "Bắt đầu từ". Xong hết ⇒ null. */
export function baiChuaLamDauTien<M extends ModuleToc>(ml: MucLuc<M>): { nhom: NhomMucLuc<M>; dong: DongMucLuc<M> } | null {
  for (const nhom of ml.nhom) {
    for (const dong of nhom.dong) {
      if (dong.tk.soDe > 0 && dong.tk.daLam < dong.tk.soDe) return { nhom, dong };
    }
  }
  return null;
}

/** Bỏ dấu tiếng Việt + thường hoá, để ô tìm "flex" khớp "Flexbox", "bieu mau" khớp "Biểu mẫu". */
export function chuanHoaTim(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/** Lọc mục lục theo ô tìm (tên/mô tả/slug module). Nhóm rỗng bị bỏ. Chuỗi trống ⇒ giữ nguyên. */
export function locMucLuc<M extends ModuleToc>(ml: MucLuc<M>, q: string): MucLuc<M> {
  const k = chuanHoaTim(q);
  if (!k) return ml;
  const khop = (m: M) => chuanHoaTim(`${m.name} ${m.description || ''} ${m.slug}`).includes(k);
  return {
    kieu: ml.kieu,
    nhom: ml.nhom
      .map((g) => ({ ...g, dong: g.dong.filter((d) => khop(d.module)) }))
      .filter((g) => g.dong.length > 0),
  };
}

/** Module (có đề) kế tiếp/trước trong lộ trình — nút "Bài học tiếp theo →". */
export function moduleLanCan<M extends ModuleToc>(modules: readonly M[], slug: string): { truoc: M | null; sau: M | null } {
  const ds = sapModule(modules).filter((m) => (m.exercises || []).length > 0 || m.slug === slug);
  const i = ds.findIndex((m) => m.slug === slug);
  if (i < 0) return { truoc: null, sau: null };
  return { truoc: i > 0 ? ds[i - 1] : null, sau: i < ds.length - 1 ? ds[i + 1] : null };
}

/**
 * Đường tới trang bài học của một module: `/code-lab/<track>?bai=<module>` (+ `khoa`
 * khi track gắn khoá — trang bài học khi đó hỏi `GET /code-lab/practice/:khoa/:bai`
 * và nhận cờ `solved`). `them` = tham số mang theo khác (vd `ref`, `reflabel`).
 */
export function duongBaiHoc(trackSlug: string, moduleSlug: string, them?: Record<string, string | null | undefined>): string {
  const q = new URLSearchParams();
  q.set('bai', moduleSlug);
  const khoa = KHOA_CUA_TRACK[trackSlug];
  if (khoa) q.set('khoa', khoa);
  for (const [k, v] of Object.entries(them || {})) if (v) q.set(k, v);
  return `/code-lab/${encodeURIComponent(trackSlug)}?${q.toString()}`;
}

/** Đường tới mục lục, mở sẵn một chương (`?chuong=N`). */
export function duongMucLuc(trackSlug: string, chuong?: number | null): string {
  return chuong == null ? `/code-lab/${encodeURIComponent(trackSlug)}` : `/code-lab/${encodeURIComponent(trackSlug)}?chuong=${chuong}`;
}
