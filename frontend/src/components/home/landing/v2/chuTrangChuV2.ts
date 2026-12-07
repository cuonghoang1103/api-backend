/** Chữ trang chủ v2 — đủ hai ngôn ngữ. Số liệu KHÔNG nằm ở đây: hàm nhận số đã định dạng từ dữ liệu thật. */
export type NgonNguTC = 'vi' | 'en';

export function dinhSoTC(n: number, nn: NgonNguTC): string {
  return n.toLocaleString(nn === 'en' ? 'en-US' : 'vi-VN');
}

const VI = {
  hero: {
    nhan: 'Lập trình · Ngoại ngữ · Luyện thi',
    tieuDe: ['Học có lộ trình,', 'làm ra sản phẩm thật.'] as [string, string],
    phu: 'Khoá học từ số 0, môn đại học theo khung FPT, lộ trình nghề, ngoại ngữ và phòng luyện có AI chấm. Đọc miễn phí, luyện bằng phản hồi thật.',
    batDau: 'Bắt đầu học miễn phí',
    xemKhoa: 'Xem khoá học',
    daCoTaiKhoan: 'Đã có tài khoản?',
    dangNhap: 'Đăng nhập',
    hocTiep: 'Học tiếp',
    chonKhoa: 'Chọn khoá học',
    xemLoTrinh: 'Xem lộ trình',
    dangHoc: (khoa: string, bai: string) => (bai ? `Đang học: ${khoa} · ${bai}` : `Đang học: ${khoa}`),
  },
  khungCt: {
    tieuDe: (soKy: number) => `Chương trình ${soKy} học kỳ`,
    phu: 'Đi theo thứ tự, từ nhập môn tới ra nghề',
    ky: (so: number) => `Kỳ ${so}`,
    conLai: (n: number) => `và ${n} kỳ nữa`,
    xemHet: 'Xem cả chương trình',
  },
  so: {
    nhan: 'Số liệu đếm trực tiếp từ nội dung trên web',
    khoa: 'khoá học',
    bai: 'bài học trong khoá',
    gio: 'giờ video',
    loTrinh: 'lộ trình',
    baiTap: 'bài tập Code Lab',
  },
  hocTiep: {
    tieuDe: 'Học tiếp',
    xemTatCa: 'Khoá của tôi',
    tienDo: (p: number) => `${p}%`,
    tienDoSr: (khoa: string, p: number) => `${khoa}, đã học ${p}%`,
  },
  khoa: {
    tieuDe: 'Khoá học từ số 0 tới chuyên sâu',
    moTa: (soKhoa: string, soKy: string) =>
      `${soKhoa} khoá xếp theo ${soKy} học kỳ — mỗi khoá có video, bài đọc, bài tập và dự án cuối khoá.`,
    moTaKhongSo: 'Khoá dài xếp theo học kỳ — mỗi khoá có video, bài đọc, bài tập và dự án cuối khoá.',
    xemTatCa: 'Xem tất cả khoá học',
  },
  academy: {
    nhan: 'FPTU Academy',
    tieuDe: 'Môn đại học theo khung FPT',
    moTa: (soKy: string | null) =>
      soKy
        ? `Học đúng khung FLM của trường, chia theo ${soKy} học kỳ: bài giảng video, slide, bài tập và đề ôn cho từng môn.`
        : 'Học đúng khung FLM của trường: bài giảng video, slide, bài tập và đề ôn cho từng môn.',
    y: ['Chọn ngành để chỉ thấy môn của bạn', 'Sơ đồ môn học theo từng ngành', 'Gia sư AI hỏi đáp ngay trong bài'],
    vao: 'Vào Academy',
  },
  loTrinh: {
    nhan: 'Lộ trình',
    tieuDe: 'Lộ trình theo nghề và kỹ năng',
    moTa: (so: string, buoc: string) =>
      `${so} lộ trình · ${buoc} bước. Mỗi bước giảng giải ngắn và dẫn thẳng tới bài học trên web.`,
    moTaKhongSo: 'Mỗi bước giảng giải ngắn và dẫn thẳng tới bài học trên web.',
    xemTatCa: 'Xem tất cả lộ trình',
    nhanDs: 'Lộ trình phổ biến',
  },
  ngoaiNgu: {
    tieuDe: 'Ngoại ngữ cho người học IT',
    moTa: (tu: string | null, chu: string | null) =>
      [
        tu ? `${tu} từ vựng` : '',
        chu ? `${chu} chữ Hán` : '',
      ]
        .filter(Boolean)
        .join(' · ')
        .concat(tu || chu ? '. ' : '')
        .concat('Luyện nghe, nói và viết với gia sư AI chữa bài.'),
    xemTatCa: 'Mở My Language',
    tiengAnh: { ten: 'Tiếng Anh', moTa: 'IELTS, giao tiếp, 1000 câu nền, luyện nói với AI' },
    tiengNhat: { ten: 'Tiếng Nhật', moTa: 'Giáo trình Dekiru, bảng chữ Kana, ngữ pháp, nhập vai' },
    tiengTrung: { ten: 'Tiếng Trung', moTa: 'Pinyin, thanh điệu, tập viết chữ Hán theo nét, HSK' },
  },
  luyen: {
    tieuDe: 'Luyện trong điều kiện thật',
    moTa: 'Đọc xong thì làm: bài tập có chấm, phỏng vấn thử và đề thi có bấm giờ.',
    codeLab: { ten: 'Code Lab', moTa: 'Bài tập lập trình nhiều ngôn ngữ, chấm tự động ngay khi nộp.', so: (n: string) => `${n} bài tập` },
    phongVan: { ten: 'Phỏng vấn thử với AI', moTa: 'Trả lời thành tiếng như phỏng vấn thật, AI nhận xét từng câu và chấm cả buổi.', so: (n: string) => `${n} câu hỏi` },
    phongThi: { ten: 'Phòng thi', moTa: 'Đề thi thật có đồng hồ bấm giờ, có AI đồng hành khi ôn.', so: (n: string) => `${n} câu hỏi trong đề` },
  },
  sanPham: {
    tieuDe: 'Công cụ để làm việc thật',
    moTa: 'Dựng cùng nền tảng học: quản lý dự án kiểu Jira và AI lập trình cùng bạn.',
    ctWork: {
      nhan: 'Quản lý dự án · đồ án · lớp học',
      moTa: 'Board, sprint, hồ sơ SRS, báo cáo kiểm thử theo mẫu FPT, lớp học và AI agent nhận việc cùng nhóm.',
      lienKet: 'Tìm hiểu CT Work',
    },
    aiCode: {
      nhan: 'App desktop · VS Code',
      moTa: 'Trợ lý CuongMini đọc mã, sửa tệp và chạy lệnh ngay trên máy bạn — có bản cho VS Code, Cursor.',
      lienKet: 'Tải AI Code',
    },
    app: 'Ứng dụng di động',
    ctCourses: 'CT Courses (iPhone, iPad)',
    ctLanguage: 'CT Language',
  },
  chan: {
    gioiThieu: 'Học phải đi đến chỗ làm được.',
    nhom: {
      hoc: 'Học',
      luyen: 'Luyện tập',
      sanPham: 'Sản phẩm',
      cuongThai: 'CuongThai',
    },
    lk: {
      khoaHoc: 'Khoá học',
      academy: 'Academy',
      loTrinh: 'Lộ trình',
      ngoaiNgu: 'Ngoại ngữ',
      codeLab: 'Code Lab',
      phongVan: 'Phỏng vấn',
      phongThi: 'Phòng thi',
      ielts: 'IELTS',
      ctWork: 'CT Work',
      aiCode: 'AI Code',
      cuongMiniCode: 'CuongMini Code',
      cv: 'CV Builder',
      gioiThieu: 'Giới thiệu',
      blog: 'Blog',
      dienDan: 'Diễn đàn',
      gopY: 'Góp ý',
      baoMat: 'Bảo mật',
      dieuKhoan: 'Điều khoản',
    },
    banQuyen: (nam: number) => `© ${nam} CuongThai. Xây dựng và viết bởi CuongHoang.`,
    nhanNav: 'Liên kết cuối trang',
  },
  lkXemThem: 'Xem thêm',
};

type BoChuTC = typeof VI;

const EN: BoChuTC = {
  hero: {
    nhan: 'Programming · Languages · Exam practice',
    tieuDe: ['Learn in order.', 'Build things that work.'] as [string, string],
    phu: 'Courses from zero, university subjects on the FPT syllabus, career roadmaps, languages and practice rooms graded by AI. Free to read, practise with real feedback.',
    batDau: 'Start learning for free',
    xemKhoa: 'Browse courses',
    daCoTaiKhoan: 'Already have an account?',
    dangNhap: 'Log in',
    hocTiep: 'Continue learning',
    chonKhoa: 'Choose a course',
    xemLoTrinh: 'See roadmaps',
    dangHoc: (khoa: string, bai: string) => (bai ? `In progress: ${khoa} · ${bai}` : `In progress: ${khoa}`),
  },
  khungCt: {
    tieuDe: (soKy: number) => `A ${soKy}-term curriculum`,
    phu: 'In order, from your first steps to your first job',
    ky: (so: number) => `Term ${so}`,
    conLai: (n: number) => `and ${n} more terms`,
    xemHet: 'See the whole curriculum',
  },
  so: {
    nhan: 'Counted live from the content on the site',
    khoa: 'courses',
    bai: 'course lessons',
    gio: 'hours of video',
    loTrinh: 'roadmaps',
    baiTap: 'Code Lab exercises',
  },
  hocTiep: {
    tieuDe: 'Continue learning',
    xemTatCa: 'My courses',
    tienDo: (p: number) => `${p}%`,
    tienDoSr: (khoa: string, p: number) => `${khoa}, ${p}% complete`,
  },
  khoa: {
    tieuDe: 'Courses from zero to in-depth',
    moTa: (soKhoa: string, soKy: string) =>
      `${soKhoa} courses arranged into ${soKy} terms — each with videos, readings, exercises and a final project.`,
    moTaKhongSo: 'Long-form courses arranged by term — each with videos, readings, exercises and a final project.',
    xemTatCa: 'See all courses',
  },
  academy: {
    nhan: 'FPTU Academy',
    tieuDe: 'University subjects on the FPT syllabus',
    moTa: (soKy: string | null) =>
      soKy
        ? `Follow the official FLM syllabus across ${soKy} terms: video lectures, slides, exercises and revision papers for every subject.`
        : 'Follow the official FLM syllabus: video lectures, slides, exercises and revision papers for every subject.',
    y: ['Pick your major to see only your subjects', 'A subject map for every major', 'An AI tutor that answers inside the lesson'],
    vao: 'Open Academy',
  },
  loTrinh: {
    nhan: 'Roadmaps',
    tieuDe: 'Roadmaps by role and skill',
    moTa: (so: string, buoc: string) =>
      `${so} roadmaps · ${buoc} steps. Every step comes with a short explanation and a direct link to a lesson on the site.`,
    moTaKhongSo: 'Every step comes with a short explanation and a direct link to a lesson on the site.',
    xemTatCa: 'See all roadmaps',
    nhanDs: 'Popular roadmaps',
  },
  ngoaiNgu: {
    tieuDe: 'Languages for people in tech',
    moTa: (tu: string | null, chu: string | null) =>
      [
        tu ? `${tu} vocabulary words` : '',
        chu ? `${chu} Chinese characters` : '',
      ]
        .filter(Boolean)
        .join(' · ')
        .concat(tu || chu ? '. ' : '')
        .concat('Practise listening, speaking and writing with an AI tutor that corrects your work.'),
    xemTatCa: 'Open My Language',
    tiengAnh: { ten: 'English', moTa: 'IELTS, conversation, 1,000 core sentences, speaking with AI' },
    tiengNhat: { ten: 'Japanese', moTa: 'Dekiru textbook, Kana, grammar, role-play' },
    tiengTrung: { ten: 'Chinese', moTa: 'Pinyin, tones, stroke-by-stroke character writing, HSK' },
  },
  luyen: {
    tieuDe: 'Practise under real conditions',
    moTa: 'Read, then do: graded exercises, mock interviews and timed exams.',
    codeLab: { ten: 'Code Lab', moTa: 'Programming exercises in many languages, graded the moment you submit.', so: (n: string) => `${n} exercises` },
    phongVan: { ten: 'AI mock interviews', moTa: 'Answer out loud as in a real interview; the AI comments on every answer and scores the session.', so: (n: string) => `${n} questions` },
    phongThi: { ten: 'Exam Room', moTa: 'Real past papers with a timer, and an AI companion while you revise.', so: (n: string) => `${n} exam questions` },
  },
  sanPham: {
    tieuDe: 'Tools for real work',
    moTa: 'Built on the same platform: a Jira-style workspace and an AI that codes with you.',
    ctWork: {
      nhan: 'Projects · capstones · classrooms',
      moTa: 'Boards, sprints, SRS documents, FPT-format test reports, classrooms and AI agents that pick up cards with your team.',
      lienKet: 'Discover CT Work',
    },
    aiCode: {
      nhan: 'Desktop app · VS Code',
      moTa: 'CuongMini reads your code, edits files and runs commands on your machine — also inside VS Code and Cursor.',
      lienKet: 'Get AI Code',
    },
    app: 'Mobile apps',
    ctCourses: 'CT Courses (iPhone, iPad)',
    ctLanguage: 'CT Language',
  },
  chan: {
    gioiThieu: 'Learning should end in doing.',
    nhom: {
      hoc: 'Learn',
      luyen: 'Practise',
      sanPham: 'Products',
      cuongThai: 'CuongThai',
    },
    lk: {
      khoaHoc: 'Courses',
      academy: 'Academy',
      loTrinh: 'Roadmaps',
      ngoaiNgu: 'Languages',
      codeLab: 'Code Lab',
      phongVan: 'Interviews',
      phongThi: 'Exam Room',
      ielts: 'IELTS',
      ctWork: 'CT Work',
      aiCode: 'AI Code',
      cuongMiniCode: 'CuongMini Code',
      cv: 'CV Builder',
      gioiThieu: 'About',
      blog: 'Blog',
      dienDan: 'Forum',
      gopY: 'Feedback',
      baoMat: 'Privacy',
      dieuKhoan: 'Terms',
    },
    banQuyen: (nam: number) => `© ${nam} CuongThai. Built and written by CuongHoang.`,
    nhanNav: 'Footer links',
  },
  lkXemThem: 'See more',
};

export const CHU_TRANG_CHU: Record<NgonNguTC, BoChuTC> = { vi: VI, en: EN };
export type { BoChuTC };
