/**
 * Bảng học (03/12/2026) — trang /bang-hoc: MỘT chỗ để người học biết hôm nay học gì, đang ở đâu trong lộ trình.
 *
 * Ở đây chỉ có KHUNG tĩnh (nhánh, thứ tự khoá, lộ trình tiếng Anh, cách học). Trạng thái khoá (khung / đang hoàn thiện /
 * đủ) và tiến độ người học do `src/services/bangHoc/bangHoc.service.ts` tính từ CSDL mỗi lần gọi — không ghi tay ở đây.
 *
 * Luật:
 *   - MỌI khoá Courses (academyType GENERAL) phải nằm trong ĐÚNG MỘT nhánh — `bangHoc.test.ts` đối chiếu với
 *     content/courses. Khoá mới chưa xếp vẫn hiện (nhánh "Khoá mới chưa xếp", service tự gom) — không bao giờ giấu.
 *   - Academy CHỈ chuyên ngành hẹp, theo thứ tự: Node.js → Java chuyên sâu → C#.
 *   - `LO_TRINH_CHINH` là thứ tự học thật (giai đoạn 0 → 6) — "Hôm nay học gì" lấy khoá kế tiếp từ đây.
 */

export type VaiTro = 'chinh' | 'mo-rong' | 'de-sau';

export interface KhoaTrongNhanh {
  slug: string;
  vaiTro: VaiTro;
  /** Một câu: vì sao học khoá này / học lúc nào. */
  ghiChu?: string;
}

export interface Nhanh {
  id: string;
  ten: string;
  /** Học xong nhánh làm được gì — một câu. */
  moTa: string;
  /** Giai đoạn của lộ trình chính (0–6) mà nhánh thuộc về; 9 = để sau. */
  giaiDoan: number;
  icon: string;
  khoa: KhoaTrongNhanh[];
}

export const GIAI_DOAN: ReadonlyArray<{ so: number; ten: string; thoiGian: string }> = [
  { so: 0, ten: 'Đồ nghề (học song song suốt lộ trình)', thoiGian: '2 tuần' },
  { so: 1, ten: 'Nền lập trình', thoiGian: '8 tuần' },
  { so: 2, ten: 'Backend Java — nghề chính', thoiGian: '10 tuần' },
  { so: 3, ten: 'Frontend', thoiGian: '6 tuần' },
  { so: 4, ten: 'Làm dự án như đi làm → sẵn sàng OJT', thoiGian: '8 tuần' },
  { so: 5, ten: 'Kỹ sư AI ứng dụng', thoiGian: '10–12 tuần' },
  { so: 6, ten: 'Lên tầm kỹ sư chính', thoiGian: 'học dần khi đã đi làm' },
  { so: 9, ten: 'Để sau / sở thích', thoiGian: '—' },
];

export const NHANH: readonly Nhanh[] = [
  {
    id: 'nen-tang', ten: 'Nền tảng & đồ nghề', giaiDoan: 0, icon: 'Wrench',
    moTa: 'Dùng thạo IDE, terminal, Git và AI như một lập trình viên thật; dựng được trang web tĩnh đầu tiên.',
    khoa: [
      { slug: 'ide-va-do-nghe-dev', vaiTro: 'chinh', ghiChu: 'Học đầu tiên: VS Code/IntelliJ, phím tắt, debug cơ bản.' },
      { slug: 'git', vaiTro: 'chinh', ghiChu: 'Commit mỗi ngày từ hôm nay — GitHub xanh là bằng chứng khi xin OJT.' },
      { slug: 'linux-bash', vaiTro: 'chinh' },
      { slug: 'web-foundations', vaiTro: 'chinh', ghiChu: 'HTML/CSS/JS — nền cho mọi thứ web về sau.' },
      { slug: 'ai-coding', vaiTro: 'chinh', ghiChu: 'Dùng AI để code mà vẫn hiểu từng dòng.' },
      { slug: 'huong-dan-ct-work', vaiTro: 'mo-rong', ghiChu: 'Dùng CT Work quản lý việc học như đi làm.' },
    ],
  },
  {
    id: 'ngon-ngu', ten: 'Ngôn ngữ lập trình', giaiDoan: 1, icon: 'Code2',
    moTa: 'Viết Java và TypeScript sạch, hiểu JVM, collection, đa luồng — đủ để đọc code dự án thật.',
    khoa: [
      { slug: 'java-core-chuyen-sau', vaiTro: 'chinh', ghiChu: 'Sau PRO192: JVM, collection, concurrency, câu hỏi phỏng vấn.' },
      { slug: 'typescript', vaiTro: 'chinh', ghiChu: 'Học trước React (giai đoạn 3).' },
    ],
  },
  {
    id: 'du-lieu-csdl', ten: 'Cơ sở dữ liệu', giaiDoan: 1, icon: 'Database',
    moTa: 'Thiết kế bảng, viết SQL nhanh và đúng, dùng cache và tìm kiếm như hệ thống thật.',
    khoa: [
      { slug: 'postgresql', vaiTro: 'chinh' },
      { slug: 'redis', vaiTro: 'chinh', ghiChu: 'Học trong giai đoạn 2, cùng Spring Boot.' },
      { slug: 'mongodb', vaiTro: 'mo-rong', ghiChu: 'Học khi tới SDN302 (Node.js).' },
      { slug: 'prisma-orm', vaiTro: 'mo-rong', ghiChu: 'ORM của nhánh Node.js.' },
      { slug: 'search-elasticsearch', vaiTro: 'de-sau' },
    ],
  },
  {
    id: 'backend', ten: 'Backend', giaiDoan: 2, icon: 'Server',
    moTa: 'Tự dựng REST API Spring Boot có đăng nhập, test, cache, việc nền và thanh toán — đủ đi OJT backend.',
    khoa: [
      { slug: 'spring-boot', vaiTro: 'chinh', ghiChu: 'Khoá trung tâm của nghề chính.' },
      { slug: 'api-design', vaiTro: 'chinh' },
      { slug: 'authentication', vaiTro: 'chinh' },
      { slug: 'testing', vaiTro: 'chinh' },
      { slug: 'web-security', vaiTro: 'chinh', ghiChu: 'Học ngay sau authentication — lỗi bảo mật phổ biến nhất nằm ở backend.' },
      { slug: 'background-jobs', vaiTro: 'mo-rong' },
      { slug: 'socket-io', vaiTro: 'mo-rong', ghiChu: 'Realtime (chat, thông báo).' },
      { slug: 'online-payments', vaiTro: 'mo-rong' },
      { slug: 'nodejs', vaiTro: 'mo-rong', ghiChu: 'Học khi tới SDN302 — đừng học hai backend cùng lúc.' },
      { slug: 'nestjs', vaiTro: 'mo-rong', ghiChu: 'Sau Node.js, khi làm WDP301.' },
    ],
  },
  {
    id: 'frontend', ten: 'Frontend', giaiDoan: 3, icon: 'LayoutTemplate',
    moTa: 'Làm giao diện React/Next.js đẹp, nhanh, gọi API backend của chính mình.',
    khoa: [
      { slug: 'react', vaiTro: 'chinh' },
      { slug: 'nextjs', vaiTro: 'chinh' },
      { slug: 'tailwind-css', vaiTro: 'chinh' },
      { slug: 'ux-ui-for-developers', vaiTro: 'mo-rong' },
      { slug: 'tu-tay-lam-giao-dien', vaiTro: 'mo-rong' },
      { slug: 'seo-analytics', vaiTro: 'de-sau' },
      { slug: 'react-native', vaiTro: 'de-sau', ghiChu: 'Khi tới MMA301.' },
      { slug: 'desktop-apps', vaiTro: 'de-sau', ghiChu: 'Đang soạn. App cài trên Windows, macOS, Linux.' },
      { slug: 'native-mobile', vaiTro: 'de-sau', ghiChu: 'Đang soạn. Kotlin cho Android, Swift cho iPhone.' },
    ],
  },
  {
    id: 'di-lam', ten: 'Làm dự án như đi làm', giaiDoan: 4, icon: 'Briefcase',
    moTa: 'Tự làm trọn một dự án nhiều vai, đọc code cũ, debug, làm việc nhóm Agile và qua phỏng vấn OJT.',
    khoa: [
      { slug: 'du-an-mot-minh-5-vai', vaiTro: 'chinh', ghiChu: 'Dự án LabFlow một mình 5 vai — tập dượt SWP391.' },
      { slug: 'agile-teamwork', vaiTro: 'chinh' },
      { slug: 'debug-co-phuong-phap', vaiTro: 'chinh' },
      { slug: 'doc-code-cu-va-refactor', vaiTro: 'chinh' },
      { slug: 'log-tu-a-den-z', vaiTro: 'chinh' },
      { slug: 'thuc-tap-cung-claude', vaiTro: 'chinh', ghiChu: 'Làm ticket thật, Claude kèm như một senior.' },
      { slug: 'fullstack-project', vaiTro: 'mo-rong' },
      { slug: 'inside-cuongthai', vaiTro: 'mo-rong', ghiChu: 'Đọc hệ thống thật đang chạy (cuongthai.com).' },
      { slug: 'tieng-anh-ky-thuat-di-lam', vaiTro: 'chinh', ghiChu: 'Song song nhánh Tiếng Anh.' },
      { slug: 'dsa-interview', vaiTro: 'chinh', ghiChu: 'Trước phỏng vấn OJT.' },
      { slug: 'interview-prep', vaiTro: 'chinh', ghiChu: 'Trước phỏng vấn OJT.' },
      { slug: 'phong-van-big-tech', vaiTro: 'mo-rong', ghiChu: 'Khi nhắm công ty lớn.' },
    ],
  },
  {
    id: 'devops', ten: 'Đưa lên mạng: DevOps & Cloud', giaiDoan: 4, icon: 'Cloud',
    moTa: 'Đóng gói Docker, CI/CD, deploy lên VPS/AWS, giám sát và đo tải cho sản phẩm của mình.',
    khoa: [
      { slug: 'docker', vaiTro: 'chinh', ghiChu: 'Học từ giai đoạn 2, cùng Spring Boot.' },
      { slug: 'github-actions', vaiTro: 'chinh' },
      { slug: 'jenkins-gitlab-ci', vaiTro: 'mo-rong', ghiChu: 'Nhiều công ty vẫn dùng.' },
      { slug: 'deploy-vps', vaiTro: 'chinh' },
      { slug: 'nginx', vaiTro: 'chinh' },
      { slug: 'cloud-aws', vaiTro: 'chinh' },
      { slug: 'azure-devops', vaiTro: 'mo-rong' },
      { slug: 'aws-devops-pro', vaiTro: 'mo-rong', ghiChu: 'Sau khoá AWS.' },
      { slug: 'observability-monitoring', vaiTro: 'mo-rong' },
      { slug: 'object-storage', vaiTro: 'mo-rong' },
      { slug: 'performance-load-testing', vaiTro: 'mo-rong' },
      { slug: 'email-infrastructure', vaiTro: 'mo-rong' },
      { slug: 'media-processing', vaiTro: 'mo-rong' },
      { slug: 'van-hanh-he-thong-lon', vaiTro: 'mo-rong', ghiChu: 'Giai đoạn 6, sau observability + log + system-design — capstone vận hành.' },
      { slug: 'kubernetes', vaiTro: 'mo-rong', ghiChu: 'Giai đoạn 6.' },
      { slug: 'kubernetes-admin-cka', vaiTro: 'mo-rong', ghiChu: 'Ôn chứng chỉ CKA.' },
      { slug: 'infrastructure-as-code', vaiTro: 'mo-rong', ghiChu: 'Giai đoạn 6.' },
      { slug: 'cloud-architecture', vaiTro: 'mo-rong', ghiChu: 'Giai đoạn 6.' },
      { slug: 'self-hosting', vaiTro: 'de-sau' },
    ],
  },
  {
    id: 'ai', ten: 'Kỹ sư AI ứng dụng', giaiDoan: 5, icon: 'Sparkles',
    moTa: 'Ghép LLM vào sản phẩm thật: RAG, agent, đánh giá chất lượng, phục vụ model trên production.',
    khoa: [
      { slug: 'python', vaiTro: 'chinh' },
      { slug: 'math-for-ml', vaiTro: 'chinh', ghiChu: 'Chỉ phần cần cho ML.' },
      { slug: 'machine-learning', vaiTro: 'chinh' },
      { slug: 'deep-learning', vaiTro: 'chinh' },
      { slug: 'computer-vision-ocr', vaiTro: 'mo-rong' },
      { slug: 'xay-llm-tu-so-0', vaiTro: 'mo-rong', ghiChu: 'Hiểu bên trong mô hình.' },
      { slug: 'llm-apps', vaiTro: 'chinh', ghiChu: 'Khoá AI dày nhất hiện nay.' },
      { slug: 'ai-da-phuong-thuc', vaiTro: 'mo-rong' },
      { slug: 'rag-vector-search', vaiTro: 'chinh' },
      { slug: 'ai-agents', vaiTro: 'chinh' },
      { slug: 'fastapi', vaiTro: 'chinh', ghiChu: 'Dựng API cho model/agent bằng Python.' },
      { slug: 'mlops-llmops', vaiTro: 'chinh' },
      { slug: 'forward-deployed-engineer', vaiTro: 'chinh', ghiChu: 'Làm AI ngay tại chỗ khách: khảo sát, phạm vi, đo, bàn giao. Học kèm ba khoá AI ở trên.' },
      { slug: 'statistics-data-science', vaiTro: 'mo-rong' },
    ],
  },
  {
    id: 'cs-nen', ten: 'Hiểu máy tính sâu', giaiDoan: 2, icon: 'Cpu',
    moTa: 'Hiểu mạng và hệ điều hành đủ để debug những lỗi "khó hiểu" trên production. Học xen kẽ giai đoạn 2–4.',
    khoa: [
      { slug: 'networking-for-developers', vaiTro: 'chinh' },
      { slug: 'operating-systems-for-developers', vaiTro: 'chinh' },
      { slug: 'nhung-iot-chuyen-sau', vaiTro: 'de-sau' },
    ],
  },
  {
    id: 'kien-truc', ten: 'Kiến trúc & hệ thống lớn', giaiDoan: 6, icon: 'Network',
    moTa: 'Thiết kế hệ thống chịu tải, chia service, xử lý sự kiện — tầm của kỹ sư chính.',
    khoa: [
      { slug: 'system-design', vaiTro: 'chinh' },
      { slug: 'software-architecture', vaiTro: 'chinh' },
      { slug: 'distributed-systems', vaiTro: 'chinh' },
      { slug: 'kafka', vaiTro: 'mo-rong' },
      { slug: 'api-gateway', vaiTro: 'mo-rong' },
    ],
  },
  {
    id: 'bao-mat', ten: 'Bảo mật chuyên sâu', giaiDoan: 6, icon: 'Shield',
    moTa: 'Thiết kế an toàn từ đầu, bảo vệ CI/CD và cloud, xử lý sự cố. (web-security đã nằm ở nhánh Backend.)',
    khoa: [
      { slug: 'threat-modeling', vaiTro: 'chinh' },
      { slug: 'devsecops', vaiTro: 'chinh' },
      { slug: 'incident-response', vaiTro: 'mo-rong' },
      { slug: 'applied-cryptography', vaiTro: 'mo-rong' },
      { slug: 'network-security', vaiTro: 'mo-rong' },
      { slug: 'cloud-container-security', vaiTro: 'mo-rong' },
      { slug: 'ddos-protection', vaiTro: 'mo-rong' },
      { slug: 'privacy-data-law', vaiTro: 'mo-rong' },
      { slug: 'blue-team-siem', vaiTro: 'de-sau' },
      { slug: 'reverse-engineering', vaiTro: 'de-sau' },
    ],
  },
  {
    id: 'de-sau', ten: 'Để sau / sở thích', giaiDoan: 9, icon: 'Archive',
    moTa: 'Hay nhưng KHÔNG cần cho mục tiêu kỹ sư phần mềm + AI lúc này. Học khi đã xong giai đoạn 4.',
    khoa: [
      { slug: 'data-engineering', vaiTro: 'de-sau' },
      { slug: 'spark-lakehouse', vaiTro: 'de-sau' },
      { slug: 'blockchain-fundamentals', vaiTro: 'de-sau' },
      { slug: 'smart-contracts-solidity', vaiTro: 'de-sau' },
      { slug: 'solo-product', vaiTro: 'de-sau' },
      { slug: 'content-creator', vaiTro: 'de-sau' },
      { slug: 'rust-nhap-mon', vaiTro: 'de-sau' },
    ],
  },
];

/** Thứ tự học thật của lộ trình chính (giai đoạn 0 → 6). "Hôm nay học gì" đi theo danh sách này. */
export const LO_TRINH_CHINH: readonly string[] = [
  // GĐ0
  'ide-va-do-nghe-dev', 'git', 'linux-bash', 'ai-coding',
  // GĐ1
  'web-foundations', 'java-core-chuyen-sau', 'postgresql',
  // GĐ2
  'spring-boot', 'api-design', 'authentication', 'web-security', 'testing', 'redis', 'docker', 'networking-for-developers',
  // GĐ3
  'typescript', 'react', 'nextjs', 'tailwind-css',
  // GĐ4
  'du-an-mot-minh-5-vai', 'agile-teamwork', 'debug-co-phuong-phap', 'doc-code-cu-va-refactor', 'log-tu-a-den-z',
  'github-actions', 'deploy-vps', 'nginx', 'cloud-aws', 'operating-systems-for-developers', 'thuc-tap-cung-claude',
  'tieng-anh-ky-thuat-di-lam', 'dsa-interview', 'interview-prep',
  // GĐ5
  'python', 'math-for-ml', 'machine-learning', 'deep-learning', 'llm-apps', 'rag-vector-search', 'ai-agents', 'fastapi',
  'mlops-llmops',
  // GĐ6
  'system-design', 'software-architecture', 'distributed-systems', 'threat-modeling', 'devsecops',
];

// ─── Academy: CHỈ chuyên ngành hẹp ─────────────────────────────────────────────

export interface NhomAcademy {
  id: string;
  ten: string;
  moTa: string;
  thuTu: number;
  mon: Array<{ ma: string; ghiChu?: string }>;
}

export const ACADEMY_HEP: readonly NhomAcademy[] = [
  {
    id: 'nodejs', thuTu: 1, ten: 'Combo Node.js (học trước)',
    moTa: 'Chuyên ngành hẹp của bạn ở trường. Môn nào trùng khoá Courses thì học bên Courses, quay lại đây làm bài/đề của trường.',
    mon: [
      { ma: 'FER202', ghiChu: 'React — nền giao diện cho cả combo.' },
      { ma: 'SDN302', ghiChu: 'Node.js + Express + MongoDB. Học kèm khoá Courses: nodejs, mongodb.' },
      { ma: 'MMA301', ghiChu: 'App di động đa nền tảng. Học kèm: react-native.' },
      { ma: 'WDP301', ghiChu: 'Dự án web nhóm — đem hết combo vào một sản phẩm.' },
    ],
  },
  {
    id: 'java', thuTu: 2, ten: 'Java chuyên sâu',
    moTa: 'Nghề chính để đi OJT FPT Software. Học kèm nhánh Backend (spring-boot) bên Courses.',
    mon: [
      { ma: 'PRO192', ghiChu: 'OOP với Java — nền bắt buộc.' },
      { ma: 'LAB211', ghiChu: 'Luyện code Java tay ≥ 500 LOC.' },
      { ma: 'CSD201', ghiChu: 'Cấu trúc dữ liệu & giải thuật bằng Java.' },
      { ma: 'PRJ301', ghiChu: 'Java Web (Servlet/JSP) — hiểu "bên dưới" Spring.' },
      { ma: 'HSF302', ghiChu: 'Spring Framework — sau khoá Courses spring-boot.' },
      { ma: 'SBA301', ghiChu: 'SPA + Spring Boot — sau React.' },
    ],
  },
  {
    id: 'csharp', thuTu: 3, ten: 'C# / .NET (sau cùng)',
    moTa: 'Học sau khi đã vững Java — cú pháp gần giống, học nhanh.',
    mon: [
      { ma: 'PRN212', ghiChu: 'Lập trình .NET đa nền tảng cơ bản.' },
      { ma: 'PRN222', ghiChu: 'ASP.NET Core.' },
      { ma: 'PRN232', ghiChu: 'Backend .NET đa nền tảng.' },
    ],
  },
];

// ─── Tiếng Anh trong CT Language ──────────────────────────────────────────────

export interface ChangTiengAnh {
  so: number;
  ten: string;
  thoiGian: string;
  mucTieu: string;
  moiNgay: Array<{ phut: number; viec: string; lienKet: string }>;
}

export const TIENG_ANH: { tongMoiNgay: string; chang: ChangTiengAnh[]; moiTuan: string[] } = {
  tongMoiNgay: '45–60 phút/ngày, chia nhỏ được (sáng từ vựng, tối nghe-nói). Không bỏ ngày nào — 15 phút vẫn hơn 0.',
  chang: [
    {
      so: 1, ten: 'Nền tảng A0 — hết sợ tiếng Anh', thoiGian: '4 tuần',
      mucTieu: 'Phát âm đúng, đọc được câu đơn, 500 từ đầu tiên, tự giới thiệu được 1 phút.',
      moiNgay: [
        { phut: 25, viec: 'Bài của ngày trong Nền tảng A0 (28 ngày)', lienKet: '/language/en/nen-tang' },
        { phut: 15, viec: 'Từ vựng theo ngày (Ngày 1 → 28, ôn trước rồi học mới)', lienKet: '/language/en/hoc-tu-vung' },
        { phut: 5, viec: 'Nói to 3 câu về hôm nay (ghi âm lại)', lienKet: '/language/en/nen-tang' },
      ],
    },
    {
      so: 2, ten: 'Câu nền + giao tiếp — nói được', thoiGian: '8 tuần',
      mucTieu: 'Phản xạ 1000 câu nền hai chiều, giao tiếp A2 → B1, nghe hiểu hội thoại chậm.',
      moiNgay: [
        { phut: 15, viec: '1000 câu nền: bấm nghe, nói theo, dịch hai chiều (~15 câu/ngày)', lienKet: '/language/en/cau-nen' },
        { phut: 20, viec: 'Giao tiếp 30 ngày (A2 → B2), 1 bài/ngày', lienKet: '/language/en/giao-tiep' },
        { phut: 15, viec: 'Từ vựng theo ngày (tiếp tục)', lienKet: '/language/en/hoc-tu-vung' },
        { phut: 10, viec: 'Podcast nghe — chép lại 2 câu nghe được', lienKet: '/language/en/podcast' },
      ],
    },
    {
      so: 3, ten: 'Tiếng Anh đi làm — đọc tài liệu, phỏng vấn OJT', thoiGian: '8 tuần (cùng giai đoạn 4 lập trình)',
      mucTieu: 'Đọc tài liệu kỹ thuật, viết commit/PR/ticket, tự giới thiệu + trả lời phỏng vấn kỹ thuật bằng tiếng Anh.',
      moiNgay: [
        { phut: 20, viec: 'Khoá Tiếng Anh kỹ thuật đi làm, 1 bài/ngày', lienKet: '/courses/tieng-anh-ky-thuat-di-lam' },
        { phut: 15, viec: 'Sổ từ chuyên ngành (từ trong đề thi + tài liệu IT)', lienKet: '/language/en/so-chuyen-nganh' },
        { phut: 15, viec: 'Từ vựng theo ngày (tiếp tục)', lienKet: '/language/en/hoc-tu-vung' },
        { phut: 10, viec: 'Viết commit message + mô tả PR của hôm nay bằng tiếng Anh', lienKet: '/language/en/writing' },
      ],
    },
    {
      so: 4, ten: 'IELTS → 8.0 (dài hạn)', thoiGian: '6–12 tháng',
      mucTieu: 'IELTS Academic 8.0 theo 5 tập tự soạn; từ vựng tới Ngày 440 (8.785 từ A1–C2).',
      moiNgay: [
        { phut: 30, viec: 'IELTS: 1 phần/ngày (xoay Listening → Reading → Writing → Speaking)', lienKet: '/language/en/ielts' },
        { phut: 20, viec: 'Từ vựng theo ngày (20 từ/ngày tới Ngày 440)', lienKet: '/language/en/hoc-tu-vung' },
        { phut: 10, viec: 'Nói theo podcast (shadowing)', lienKet: '/language/en/podcast' },
      ],
    },
  ],
  moiTuan: [
    'Chủ nhật: đọc "Nhận xét tuần" của CuongMini — sửa đúng 1 lỗi nó chỉ ra cho tuần sau.',
    'Mỗi tuần quay 1 video 2 phút nói tiếng Anh về thứ vừa học lập trình — nghe lại, ghi 3 lỗi phát âm.',
  ],
};

// ─── Cách học ───────────────────────────────────────────────────────────────

export const CACH_HOC = {
  bonBuoc: [
    { ten: 'Xem', phut: '20–25', viec: 'Xem video/đọc bài, KHÔNG gõ theo — chỉ cố hiểu "vì sao".' },
    { ten: 'Tự gõ lại', phut: '40–50', viec: 'Tắt video, tự gõ lại code/lệnh. Quên thì mới mở lại đúng đoạn đó.' },
    { ten: 'Phá thử', phut: '10–15', viec: 'Cố ý sửa sai một chỗ, đọc thông báo lỗi, tự sửa lại.' },
    { ten: 'Ghi sổ', phut: '5', viec: '3 dòng: hiểu được gì · code/lệnh mấu chốt · lỗi đã gặp và cách sửa.' },
  ],
  luat: [
    'Thời gian LÀM gấp đôi thời gian XEM.',
    'Cùng lúc chỉ: 1 khoá chính + 1 môn đang học ở trường + 30–60 phút tiếng Anh.',
    'Chưa tự làm lại dự án cuối khoá thì CHƯA mở khoá mới.',
    'Tự nghĩ 15 phút rồi mới hỏi AI; xin GỢI Ý chứ không xin lời giải; code AI viết phải giải thích được từng dòng.',
    'Cuối mỗi chương quay 3–5 phút tự giảng lại không nhìn bài — chỗ vấp là chỗ chưa hiểu.',
    'Đo tiến độ bằng số bài TỰ GÕ LẠI ĐƯỢC + dự án, không đo bằng số giờ ngồi.',
  ],
  moiTuan: [
    'Chủ nhật 15 phút: tuần này học được gì · kẹt ở đâu · tuần sau học gì (retro như đi làm).',
    'Mỗi tuần ít nhất 5 ngày có commit lên GitHub.',
  ],
};
