export type NgonNguSoDo = 'vi' | 'en';

export interface BoChuSoDoV2 {
  fptuAcademy: string;
  tieuDe: string;
  veAcademy: string;
  breadcrumbNhan: string;
  soMon: (n: number) => string;
  raTruongTieuDe: string;
  goiYBamMon: string;
  bonTangTieuDe: string;
  bonTangMoTa: string;
  tang: Record<string, string>;
  kyDon: (k: number) => string;
  kyKhoang: (tu: number, den: number) => string;
  loTrinhTieuDe: string;
  hocKy: (k: number) => string;
  coBai: string;
  duAnOjt: string;
  moiCoKhung: string;
  trongTieuDe: string;
  trongMoTa: string;
  chonNganh: string;
  dongChiTiet: string;
  dongGopNghe: string;
  monHocVeGi: string;
  vaoHocMonNay: string;
  chuaDungBai: string;
}

export const CHU_SO_DO_V2: Record<NgonNguSoDo, BoChuSoDoV2> = {
  vi: {
    fptuAcademy: 'FPTU Academy',
    tieuDe: 'Sơ đồ môn học',
    veAcademy: '← Về Academy',
    breadcrumbNhan: 'Đường dẫn',
    soMon: (n) => `${n} môn`,
    raTruongTieuDe: 'Ra trường bạn làm được gì?',
    goiYBamMon: 'Bấm một môn để xem môn đó cho bạn kỹ năng gì.',
    bonTangTieuDe: 'Bốn tầng của chương trình',
    bonTangMoTa:
      'Đi từ nền tảng rộng ở dưới lên chuyên sâu và đồ án tốt nghiệp ở trên.',
    tang: {
      foundation: 'Nền tảng',
      core: 'Cốt lõi chuyên ngành',
      ojt: 'Thực tập (OJT)',
      advanced: 'Chuyên sâu & Đồ án',
    },
    kyDon: (k) => `Kỳ ${k}`,
    kyKhoang: (tu, den) => `Kỳ ${tu}–${den}`,
    loTrinhTieuDe: 'Lộ trình theo từng học kỳ',
    hocKy: (k) => `Học kỳ ${k}`,
    coBai: 'Có bài',
    duAnOjt: 'Dự án OJT',
    moiCoKhung: 'Mới có khung',
    trongTieuDe: 'Chưa có khung lộ trình cho lựa chọn này',
    trongMoTa: 'Hãy chọn ngành hẹp cụ thể rồi quay lại xem sơ đồ 9 học kỳ.',
    chonNganh: 'Chọn ngành',
    dongChiTiet: 'Đóng chi tiết môn học',
    dongGopNghe: 'Đóng góp cho nghề nghiệp',
    monHocVeGi: 'Môn học về gì',
    vaoHocMonNay: 'Vào học môn này',
    chuaDungBai: 'Academy chưa dựng bài cho môn này — sẽ bổ sung.',
  },
  en: {
    fptuAcademy: 'FPTU Academy',
    tieuDe: 'Curriculum map',
    veAcademy: '← Back to Academy',
    breadcrumbNhan: 'Breadcrumb',
    soMon: (n) => `${n} subjects`,
    raTruongTieuDe: 'What you can do after graduating',
    goiYBamMon: 'Select any subject to see the skills it gives you.',
    bonTangTieuDe: 'Four layers of the curriculum',
    bonTangMoTa:
      'Stacked from broad foundations at the base to specialisation and capstone at the top.',
    tang: {
      foundation: 'Foundation',
      core: 'Core subjects',
      ojt: 'Internship (OJT)',
      advanced: 'Specialisation & Capstone',
    },
    kyDon: (k) => `Term ${k}`,
    kyKhoang: (tu, den) => `Terms ${tu}–${den}`,
    loTrinhTieuDe: 'Term-by-term curriculum',
    hocKy: (k) => `Term ${k}`,
    coBai: 'Available',
    duAnOjt: 'OJT project',
    moiCoKhung: 'Syllabus only',
    trongTieuDe: 'No curriculum roadmap for this selection yet',
    trongMoTa: 'Choose a specific specialisation to view its 9-term curriculum map.',
    chonNganh: 'Choose major',
    dongChiTiet: 'Close subject details',
    dongGopNghe: 'Career contribution',
    monHocVeGi: 'About this subject',
    vaoHocMonNay: 'Go to course',
    chuaDungBai: 'Academy has not built lessons for this subject yet — coming soon.',
  },
};
