export type NgonNguTuVan = 'vi' | 'en';
export type MarketV2 = 'vietnam' | 'global';

export interface AdvisorLinkV2 {
  label: string;
  url: string;
}

export interface MarketStatV2 {
  demand: number;
  salary: number;
  salaryRange: string;
  note: string;
  sources: AdvisorLinkV2[];
}

export interface AdvisorSpecV2 {
  key: string;
  facultyId: string;
  majorId: string;
  comboId?: string;
  nameVi: string;
  icon: string;
  languages: string[];
  builds: string[];
  products: string[];
  pros: string[];
  cons: string[];
  difficulty: number;
  demand: number;
  salary: number;
  salaryRange: string;
  academyCourses: string[];
  codeSample?: { language: string; label: string; code: string };
  reports: AdvisorLinkV2[];
  vietnam: MarketStatV2;
  global: MarketStatV2;
  hiring: AdvisorLinkV2[];
}

export interface QGroupV2 {
  group: string;
  icon: string;
  questions: string[];
}

export interface ChatMsgV2 {
  role: 'user' | 'assistant';
  content: string;
}

export interface BoChuTuVanV2 {
  fptuAcademy: string;
  duongDan: string;
  tieuDe: string;
  quayLaiChonNganh: string;
  breadcrumbNhan: string;
  soNganhHep: (n: number) => string;
  banDangHocKyMay: string;
  kyThu: (k: number) => string;
  daHocMon: (n: number) => string;
  chuaCoDuLieuTieuDe: string;
  chuaCoDuLieuMoTa: (tenKhoi?: string) => string;
  soSanhDanhGia: string;
  thiTruongNhan: string;
  vietNam: string;
  toanCau: string;
  thangDinhTinh: (m: MarketV2) => string;
  nhuCauTuyen: string;
  matBangLuong: string;
  doKho: string;
  lamRaDuoc: string;
  sanPhamTieuBieu: string;
  uuDiem: string;
  nhuocDiem: string;
  cuPhap: string;
  monAcademyTieuBieu: string;
  noiThuongTuyen: string;
  nguonThongKe: (m: MarketV2) => string;
  tenCoVan: string;
  phuCoVan: string;
  loiChao: string;
  dangSuyNghi: string;
  oNhapNhan: string;
  oNhapGoiY: string;
  gui: string;
  dangNhapLienKet: string;
  deHoiCuongMini: string;
  cauHoiThuongGap: string;
  cauHoiThuongGapMoTa: string;
  luotHoi: (n: number) => string;
}

export const CHU_TU_VAN_V2: Record<NgonNguTuVan, BoChuTuVanV2> = {
  vi: {
    fptuAcademy: 'FPTU Academy',
    duongDan: 'Tư vấn ngành hẹp',
    tieuDe: 'Tư vấn chọn ngành hẹp',
    quayLaiChonNganh: '← Quay lại chọn ngành',
    breadcrumbNhan: 'Đường dẫn',
    soNganhHep: (n) => `${n} ngành hẹp để cân nhắc`,
    banDangHocKyMay: 'Bạn đang học kỳ mấy?',
    kyThu: (k) => `Học kỳ ${k}`,
    daHocMon: (n) => `→ đã học ${n} môn, CuongMini sẽ nối kiến thức này cho bạn.`,
    chuaCoDuLieuTieuDe: 'Dữ liệu chi tiết đang được bổ sung cho khối này',
    chuaCoDuLieuMoTa: (tenKhoi) =>
      `Phần so sánh chi tiết (lương, nhu cầu, sản phẩm, cú pháp mã) hiện tập trung ở khối Công nghệ Thông tin. Bạn vẫn có thể hỏi CuongMini để được tư vấn tổng quát cho khối ${tenKhoi || 'của bạn'}.`,
    soSanhDanhGia: 'So sánh & đánh giá',
    thiTruongNhan: 'Thị trường',
    vietNam: 'Việt Nam',
    toanCau: 'Toàn cầu',
    thangDinhTinh: (m) =>
      `Thang định tính 1–5 cho thị trường ${m === 'vietnam' ? 'Việt Nam' : 'toàn cầu'}. Mức lương và nguồn khảo sát xem chi tiết ở từng thẻ bên dưới.`,
    nhuCauTuyen: 'Nhu cầu tuyển',
    matBangLuong: 'Mặt bằng lương',
    doKho: 'Độ khó',
    lamRaDuoc: 'Làm ra được',
    sanPhamTieuBieu: 'Sản phẩm nổi tiếng dùng hướng này',
    uuDiem: 'Ưu điểm',
    nhuocDiem: 'Nhược điểm',
    cuPhap: 'Cú pháp',
    monAcademyTieuBieu: 'Môn Academy tiêu biểu',
    noiThuongTuyen: 'Nơi thường tuyển',
    nguonThongKe: (m) =>
      m === 'vietnam' ? 'Nguồn thống kê (Việt Nam)' : 'Nguồn thống kê (Toàn cầu)',
    tenCoVan: 'CuongMini Cố Vấn',
    phuCoVan: 'Trả lời theo dữ liệu ngành thật',
    loiChao:
      'Chào bạn, mình là CuongMini — giúp bạn chọn ngành hẹp hợp với thế mạnh, thị trường và các môn bạn đã học. Bấm một câu hỏi gợi ý hoặc tự nhập câu hỏi:',
    dangSuyNghi: 'CuongMini đang suy nghĩ…',
    oNhapNhan: 'Câu hỏi gửi CuongMini',
    oNhapGoiY: 'Hỏi CuongMini… (vd: Mình mạnh toán thì hợp ngành hẹp nào?)',
    gui: 'Gửi',
    dangNhapLienKet: 'Đăng nhập',
    deHoiCuongMini: 'để hỏi CuongMini.',
    cauHoiThuongGap: 'Câu hỏi thường gặp',
    cauHoiThuongGapMoTa: 'Tổng hợp từ câu các bạn đã hỏi CuongMini. Bấm để hỏi lại ngay.',
    luotHoi: (n) => `${n} lượt hỏi`,
  },
  en: {
    fptuAcademy: 'FPTU Academy',
    duongDan: 'Specialisation advisor',
    tieuDe: 'Choose your specialisation',
    quayLaiChonNganh: '← Back to major selection',
    breadcrumbNhan: 'Breadcrumb',
    soNganhHep: (n) => `${n} specialisations to compare`,
    banDangHocKyMay: 'Which term are you in?',
    kyThu: (k) => `Term ${k}`,
    daHocMon: (n) => `→ ${n} subjects completed, CuongMini will connect them for you.`,
    chuaCoDuLieuTieuDe: 'Detailed comparison data is being added for this faculty',
    chuaCoDuLieuMoTa: (tenKhoi) =>
      `Detailed side-by-side metrics (salary, demand, products, syntax) currently focus on Information Technology. You can still ask CuongMini for tailored guidance on ${tenKhoi || 'your faculty'}.`,
    soSanhDanhGia: 'Compare & evaluate',
    thiTruongNhan: 'Market',
    vietNam: 'Vietnam',
    toanCau: 'Global',
    thangDinhTinh: (m) =>
      `Qualitative 1–5 scale for the ${m === 'vietnam' ? 'Vietnam' : 'global'} market. Exact salary bands and survey reports are listed on each card.`,
    nhuCauTuyen: 'Hiring demand',
    matBangLuong: 'Salary level',
    doKho: 'Difficulty',
    lamRaDuoc: 'What you can build',
    sanPhamTieuBieu: 'Notable products built with this stack',
    uuDiem: 'Pros',
    nhuocDiem: 'Cons',
    cuPhap: 'Syntax',
    monAcademyTieuBieu: 'Key Academy subjects',
    noiThuongTuyen: 'Where companies hire',
    nguonThongKe: (m) =>
      m === 'vietnam' ? 'Market sources (Vietnam)' : 'Market sources (Global)',
    tenCoVan: 'CuongMini Advisor',
    phuCoVan: 'Grounded in real industry data',
    loiChao:
      'Hi, I am CuongMini — here to help you pick a specialisation that fits your strengths, the job market, and the subjects you have taken. Choose a suggested question or type your own:',
    dangSuyNghi: 'CuongMini is thinking…',
    oNhapNhan: 'Ask CuongMini a question',
    oNhapGoiY: 'Ask CuongMini… (e.g. I am strong at maths — which specialisation fits me?)',
    gui: 'Send',
    dangNhapLienKet: 'Sign in',
    deHoiCuongMini: 'to ask CuongMini.',
    cauHoiThuongGap: 'Frequently asked questions',
    cauHoiThuongGapMoTa:
      'Collected from questions students have asked CuongMini. Select one to ask immediately.',
    luotHoi: (n) => `${n} asks`,
  },
};
