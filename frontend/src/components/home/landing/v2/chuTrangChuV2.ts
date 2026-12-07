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
    videoCachLam: 'Video cách làm',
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
  noiBat: {
    nhanKhu: 'Học mà chơi',
    sanChoi: {
      chip: 'Sân chơi 3D',
      alt: 'Khung hình thật trong sân chơi 3D của CuongThai: chiếc xe địa hình đỗ dưới tán cây hoa',
      tieuDe: 'Lái xe quanh đảo học tập',
      moTa: 'Thế giới 3D chạy ngay trong trình duyệt — phá tường để nhận câu hỏi từ vựng.',
      vao: 'Vào sân chơi',
      aria: 'Vào sân chơi 3D (mở hộp thoại lưu ý trước khi tải khoảng 35 MB)',
      anhPhu: ['Đường đua', 'Thành tích', 'Hậu trường'] as [string, string, string],
    },
    lang: {
      chip: 'Làng pixel',
      tieuDe: 'Làng CuongMini',
      moTa: 'Các bạn nhỏ trực từng góc web — chạm để nghe gợi ý.',
      vao: 'Gặp các bạn',
      alt: 'Khung hình làng pixel ban đêm: CuongMini và các agent đứng quanh đống lửa dưới dây đèn',
    },
    amThanh: { bat: 'Tắt âm thanh hiệu ứng', tat: 'Bật âm thanh hiệu ứng', nhan: 'Âm thanh' },
  },
  langPixel: {
    tieuDe: 'Làng pixel CuongMini',
    moTa: (n: number) =>
      `CuongMini cùng ${n} người bạn nhỏ, mỗi bạn trông một góc web — luyện code, học trên trường, đi thi, học tiếng, làm dự án nhóm. Chạm vào một bạn để nghe gợi ý.`,
    nhanDs: 'Ai trực ở đâu',
    tai: 'Đang dựng làng…',
  },
  cuaSanChoi: {
    nhan: 'Trước khi bước vào',
    tieuDe: 'Sân chơi này chạy bằng card đồ hoạ của bạn',
    moDau:
      'Đây là thế giới 3D thời gian thực, dựng hoàn toàn bằng GPU trên thiết bị của bạn — không stream từ máy chủ, nên độ mượt phụ thuộc vào chiếc máy bạn đang dùng.',
    y: [
      ['Tải khoảng 35 MB', 'lần đầu chờ một chút nếu mạng chậm; lần sau trình duyệt dùng lại bộ nhớ đệm.'],
      ['Cần trình duyệt tương đối mới', 'Chrome, Edge hoặc Safari vài năm gần đây; WebGPU có WebGL dự phòng.'],
      ['Không dành cho máy yếu', 'laptop cũ, điện thoại giá rẻ và GPU tích hợp có thể bị giật.'],
    ] as Array<[string, string]>,
    ket: 'Mọi phần khác của web vẫn chạy bình thường nếu bạn bỏ qua.',
    oLai: 'Ở lại trang này',
    vao: 'Bước vào sân chơi',
    dong: 'Đóng',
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
    videoCachLam: 'How they were built (video)',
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
  noiBat: {
    nhanKhu: 'Learn by playing',
    sanChoi: {
      chip: '3D playground',
      alt: 'A real frame from the CuongThai 3D playground: an off-road car parked under a blossom tree',
      tieuDe: 'Drive around the learning island',
      moTa: 'A 3D world right in your browser — break a wall to get a vocabulary question.',
      vao: 'Enter the playground',
      aria: 'Enter the 3D playground (opens a notice before downloading about 35 MB)',
      anhPhu: ['Race track', 'Achievements', 'Behind the scenes'] as [string, string, string],
    },
    lang: {
      chip: 'Pixel village',
      tieuDe: 'The CuongMini village',
      moTa: 'Little friends keep each corner of the site — tap one for a tip.',
      vao: 'Meet them',
      alt: 'A frame of the night pixel village: CuongMini and the agents around a campfire under string lights',
    },
    amThanh: { bat: 'Turn effect sounds off', tat: 'Turn effect sounds on', nhan: 'Sound' },
  },
  langPixel: {
    tieuDe: 'The CuongMini pixel village',
    moTa: (n: number) =>
      `CuongMini and ${n} small friends each look after one part of the site — coding, coursework, exams, languages, team projects. Tap one for a tip.`,
    nhanDs: 'Who keeps what',
    tai: 'Building the village…',
  },
  cuaSanChoi: {
    nhan: 'Before you enter',
    tieuDe: 'This one runs on your graphics card',
    moDau:
      'The playground is a real-time 3D world rendered entirely on your device’s GPU — nothing is streamed from a server, so performance depends on the machine you are using.',
    y: [
      ['About 35 MB to download', 'the first visit takes a moment on a slow connection; it is cached afterwards.'],
      ['Needs a recent browser', 'Chrome, Edge or Safari from the last couple of years; WebGPU with a WebGL fallback.'],
      ['Not built for weak hardware', 'older laptops, low-end phones and integrated graphics may stutter.'],
    ] as Array<[string, string]>,
    ket: 'Everything else on the site works without it.',
    oLai: 'Stay here',
    vao: 'Enter the playground',
    dong: 'Close',
  },
  lkXemThem: 'See more',
};

export const CHU_TRANG_CHU: Record<NgonNguTC, BoChuTC> = { vi: VI, en: EN };
export type { BoChuTC };
