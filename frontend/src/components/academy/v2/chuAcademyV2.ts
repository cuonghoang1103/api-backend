import type { Course } from '@/types';
import type { NgonNgu } from '@/components/courses/chuong-trinh/chu';
import { giaiMa } from '@/components/courses/khoa/v2/chuKhoaV2';
import { pickLang } from '@/lib/utils';

export type { NgonNgu };
export { giaiMa };

/** Định dạng số theo ngôn ngữ hiển thị (tabular-nums đi kèm ở lớp CSS). */
export function dinhSo(n: number, nn: NgonNgu): string {
  return n.toLocaleString(nn === 'en' ? 'en-US' : 'vi-VN');
}

const KY_THUC_TAP_RE = /^\s*(?:K[ỳy]|Học kỳ|Term|Semester)\s*(\d{1,2})\s*[—–·-]\s*Thực tập\s*$/i;
const KY_SO_RE = /^\s*(?:K[ỳy]|Học kỳ|Term|Semester)\s*(\d{1,2})\s*$/i;
const KY_CHUAN_BI_RE = /^\s*K[ỳy]\s*chuẩn\s*bị\s*$/i;
const PROJECT_GOI_Y_RE = /^\s*Project\s*gợi\s*ý\s*$/i;

/**
 * Tách số thứ tự kỳ từ tên/mã học kỳ trong CSDL hoặc `locTheoNganh.ts`.
 * Trả `null` cho nhóm đặc biệt (như nhóm dự án OJT gợi ý) hoặc tên lạ.
 */
export function tachSoKy(ten: string | null | undefined, code?: string | null): number | null {
  const s = (ten ?? '').trim();
  const mThucTap = KY_THUC_TAP_RE.exec(s);
  if (mThucTap) return Number.parseInt(mThucTap[1]!, 10);
  const mSo = KY_SO_RE.exec(s);
  if (mSo) return Number.parseInt(mSo[1]!, 10);
  if (KY_CHUAN_BI_RE.test(s)) return 0;

  const ma = (code ?? '').trim();
  const mKy = /^KY(\d{1,2})$/i.exec(ma);
  if (mKy) return Number.parseInt(mKy[1]!, 10);
  const mHola = /^FPTU_Hola(\d{1,2})$/i.exec(ma);
  if (mHola) return Number.parseInt(mHola[1]!, 10);

  return null;
}

/** Giá trị ngắn ghi lên `?ky=<n>` ở chế độ chưa lọc (ưu tiên số kỳ 1..9, dự phòng id). */
export function maKyUrl(nhom: { id: number; name: string; code?: string }): string {
  const so = tachSoKy(nhom.name, nhom.code);
  if (so != null) return String(so);
  if ((nhom.code ?? '').toUpperCase() === 'OJT' || PROJECT_GOI_Y_RE.test(nhom.name)) return 'ojt';
  return String(nhom.id);
}

/**
 * Đổi tên học kỳ tiếng Việt từ CSDL / khung ngành sang nhãn chuẩn song ngữ:
 * - "Kỳ 3" -> "Học kỳ 3" / "Term 3"
 * - "Kỳ 6 — Thực tập" -> "Học kỳ 6 · Thực tập (OJT)" / "Term 6 · Internship (OJT)"
 * - "Kỳ chuẩn bị" -> "Học kỳ 0 · Chuẩn bị" / "Term 0 · Foundation"
 * - "Project gợi ý" -> "Dự án gợi ý (OJT)" / "Suggested OJT projects"
 * Tên khác giữ nguyên (đã giải mã thực thể HTML).
 */
export function tenHocKy(ten: string | null | undefined, nn: NgonNgu): string {
  const s = (ten ?? '').trim();
  if (!s) return '';

  const mThucTap = KY_THUC_TAP_RE.exec(s);
  if (mThucTap) {
    const so = Number.parseInt(mThucTap[1]!, 10);
    return nn === 'en' ? `Term ${so} · Internship (OJT)` : `Học kỳ ${so} · Thực tập (OJT)`;
  }

  const mSo = KY_SO_RE.exec(s);
  if (mSo) {
    const so = Number.parseInt(mSo[1]!, 10);
    if (so === 0) return nn === 'en' ? 'Term 0 · Foundation' : 'Học kỳ 0 · Chuẩn bị';
    return nn === 'en' ? `Term ${so}` : `Học kỳ ${so}`;
  }

  if (KY_CHUAN_BI_RE.test(s)) {
    return nn === 'en' ? 'Term 0 · Foundation' : 'Học kỳ 0 · Chuẩn bị';
  }

  if (PROJECT_GOI_Y_RE.test(s)) {
    return nn === 'en' ? 'Suggested OJT projects' : 'Dự án gợi ý (OJT)';
  }

  return giaiMa(pickLang(s, nn));
}

/** Nhãn ngắn cho dải chip trên điện thoại: "HK3" / "T3", "OJT"… */
export function nhanChipKy(
  nhom: { name: string; code?: string },
  nn: NgonNgu,
): string {
  const so = tachSoKy(nhom.name, nhom.code);
  if (so != null) {
    return nn === 'en' ? `T${so}` : `HK${so}`;
  }
  if ((nhom.code ?? '').toUpperCase() === 'OJT' || PROJECT_GOI_Y_RE.test(nhom.name)) {
    return 'OJT';
  }
  return tenHocKy(nhom.name, nn);
}

const MO_TA_TU_KHUNG = 'Xếp theo khung chương trình của ngành bạn đã chọn';
const MO_TA_PROJECT_GOI_Y = 'Nằm ngoài khung giáo trình — gợi ý theo combo bạn chọn';

/**
 * Chuẩn hoá mô tả học kỳ:
 * - Bỏ câu tự sinh lặp lại ở mọi kỳ của `xepTheoKhung` (thông tin ngành đã nằm ở thanh ngành phía trên).
 * - Dịch câu giải thích nhóm dự án OJT khi chuyển sang giao diện tiếng Anh.
 * - Với mô tả thật từ CSDL: đọc theo ngôn ngữ hiện tại và giải mã thực thể HTML; rỗng thì trả chuỗi rỗng.
 */
export function moTaHocKy(moTa: string | null | undefined, nn: NgonNgu): string {
  const s = (moTa ?? '').trim();
  if (!s || s === MO_TA_TU_KHUNG) return '';
  if (s === MO_TA_PROJECT_GOI_Y) {
    return nn === 'en'
      ? 'Outside the official curriculum — suggested projects for your chosen specialization.'
      : s;
  }
  if (nn === 'en') {
    const coPhanTach = s.includes('|||');
    if (!coPhanTach) {
      // Tránh lộ câu tiếng Việt mặc định từ CSDL khi đang ở giao diện tiếng Anh.
      if (/[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i.test(s)) {
        return '';
      }
    }
  }
  return giaiMa(pickLang(s, nn));
}

/**
 * Nhận diện môn mới chỉ có khung FLM (chưa có bài giảng thật).
 *
 * Hệ suy nghiệm trên dữ liệu (data heuristic): các stub môn học tự sinh từ FLM
 * luôn chứa "Lessons are not written yet" (bản tiếng Anh) hoặc "Bài giảng chưa được dựng"
 * (bản tiếng Việt) trong `shortDescription` hoặc `description`.
 */
export function chiCoKhungFlm(
  course: Pick<Course, 'shortDescription' | 'description'>,
): boolean {
  const enDesc = `${pickLang(course.shortDescription, 'en')} ${pickLang(course.description, 'en')}`.toLowerCase();
  const viDesc = `${pickLang(course.shortDescription, 'vi')} ${pickLang(course.description, 'vi')}`.toLowerCase();
  return (
    enDesc.includes('lessons are not written yet') ||
    viDesc.includes('bài giảng chưa được dựng')
  );
}

export const CHU_ACADEMY_V2 = {
  vi: {
    dieuHuongDuongDan: 'Đường dẫn',
    trangChu: 'Trang chủ',
    fptuAcademy: 'FPTU Academy',
    tieuDe: 'Học theo chương trình 9 kỳ FPT University',
    loiDan:
      'Mỗi môn theo đúng khung FLM của trường: chương, bài giảng, slide, bài tập và đề ôn thi. Chọn ngành để chỉ thấy môn của bạn.',
    nhanHocKyThongKe: 'học kỳ',
    nhanMonThongKe: 'môn',
    nhanBaiThongKe: 'bài',
    khongHocFpt: 'Không học FPT?',
    xemKhoaHoc: 'Xem Khoá học',

    // Khối chọn ngành
    hoiSinhVienTieuDe: 'Bạn là sinh viên FPT University?',
    hoiSinhVienMoTa: 'Chọn ngành để trang chỉ hiện đúng môn của bạn — đổi lúc nào cũng được.',
    chonNganhCuaToi: 'Chọn ngành của tôi',
    khongToiChiXem: 'Không, tôi chỉ xem',
    anKhoiNganh: 'Ẩn',
    buocChon: (buoc: number, tong: number) => `Bước ${buoc}/${tong}`,
    chonKhoiTieuDe: 'Chọn khối ngành',
    chonNganhTieuDe: 'Chọn ngành học',
    chonComboTieuDe: 'Chọn chuyên ngành hẹp',
    soMonCombo: (n: number) =>
      n > 0 ? `${dinhSo(n, 'vi')} môn` : 'Đang cập nhật khung',
    chuaChonDeSau: 'Chưa chọn / để sau',
    chuaChonDeSauMoTa: 'Hiện khung môn chung của ngành',
    hoiPhongTuVan: 'Chưa biết chọn? Hỏi phòng tư vấn →',
    quayLai: 'Quay lại',
    daChonNganhThongBao: (ten: string) => `Đã chọn ngành ${ten}`,

    nganhCuaBan: 'Ngành của bạn',
    dangHienMonNganh: (n: number) => `Đang hiện ${dinhSo(n, 'vi')} môn của ngành`,
    dangXemTatCaMon: (n: number) => `Đang xem tất cả ${dinhSo(n, 'vi')} môn`,
    khungChuongTrinh: (ma: string, tinChi?: number) =>
      tinChi ? `Khung ${ma} · ${dinhSo(tinChi, 'vi')} tín chỉ` : `Khung ${ma}`,
    soDoMonHoc: 'Sơ đồ môn học',
    doiNganh: 'Đổi ngành',
    xemMoiMon: 'Xem mọi môn',
    chiMonCuaToi: 'Chỉ môn của tôi',
    chuaCoMonNganh: (ten: string) =>
      `Ngành hẹp ${ten} chưa có môn nào được dựng trong Academy. Bấm “Đổi ngành” để chọn ngành khác.`,

    sinhVienFptHoi: 'Sinh viên FPT?',
    chonNganhLink: 'Chọn ngành',
    deChiHienMon: 'để chỉ hiện môn của bạn.',

    // Học tiếp
    hocTiep: 'Học tiếp',

    // Thanh công cụ & tìm kiếm
    timKiemNhan: 'Tìm môn học theo mã hoặc tên',
    timKiemGoiY: 'Mã hoặc tên môn, VD: CSD201',
    xoaTimKiem: 'Xoá tìm kiếm',
    maMonMacDinh: 'MÔN HỌC',
    khongKhopTim: (tuKhoa: string) => `Không có môn nào khớp “${tuKhoa}”.`,
    hienMaMonCu: (n: number) => `Hiện mã môn cũ (${dinhSo(n, 'vi')})`,
    hienMaMonCuGiaiThich:
      'Mã môn khoá cũ của cùng một môn được ẩn mặc định — ô tìm kiếm vẫn tìm ra.',

    // Học kỳ & danh sách môn
    hocKyNhan: 'Học kỳ',
    chonHocKyAria: 'Chọn học kỳ',
    tomTatKy: (soMon: number, soBai: number) =>
      soBai > 0
        ? `${dinhSo(soMon, 'vi')} môn · ${dinhSo(soBai, 'vi')} bài`
        : `${dinhSo(soMon, 'vi')} môn`,
    soBai: (n: number) => `${dinhSo(n, 'vi')} bài`,
    khungFlmNgan: 'Khung FLM',
    tienDoAria: (p: number) => `Đã học ${p}%`,
    sapCoBaiGiangDem: (n: number) => `Sắp có bài giảng · ${dinhSo(n, 'vi')} môn`,
    sapCoBaiGiangMoTa:
      'Mới có khung FLM (syllabus, cách tính điểm, lịch thi) — bài giảng đang soạn.',
    kyChuaCoMon: 'Kỳ này chưa có môn.',

    // Huy hiệu trên dòng môn
    daXong: 'Đã xong',
    duAnOjt: 'Dự án OJT',
    duAnOjtTip: 'Dự án gợi ý cho kỳ thực tập — không phải môn trong giáo trình',
    maCu: 'Mã cũ',
    maCuTip: 'Mã môn khoá cũ — vẫn còn bài học',

    // Trạng thái tải & lỗi
    dangTai: 'Đang tải FPTU Academy…',
    loiTai: 'Không tải được FPTU Academy.',
    thuLai: 'Thử lại',
  },
  en: {
    dieuHuongDuongDan: 'Breadcrumb',
    trangChu: 'Home',
    fptuAcademy: 'FPTU Academy',
    tieuDe: 'Study the 9-term FPT University curriculum',
    loiDan:
      'Every subject follows the university FLM syllabus: chapters, lectures, slides, exercises, and exam practice. Pick your major to see only your subjects.',
    nhanHocKyThongKe: 'terms',
    nhanMonThongKe: 'subjects',
    nhanBaiThongKe: 'lessons',
    khongHocFpt: 'Not studying at FPT?',
    xemKhoaHoc: 'Browse Courses',

    // Major block
    hoiSinhVienTieuDe: 'Are you an FPT University student?',
    hoiSinhVienMoTa:
      'Pick your major so the page shows only your subjects — you can change it anytime.',
    chonNganhCuaToi: 'Choose my major',
    khongToiChiXem: 'No, just browsing',
    anKhoiNganh: 'Dismiss',
    buocChon: (buoc: number, tong: number) => `Step ${buoc}/${tong}`,
    chonKhoiTieuDe: 'Choose your faculty',
    chonNganhTieuDe: 'Choose your major',
    chonComboTieuDe: 'Choose your specialization',
    soMonCombo: (n: number) =>
      n > 0
        ? `${dinhSo(n, 'en')} ${n === 1 ? 'subject' : 'subjects'}`
        : 'Updating syllabus',
    chuaChonDeSau: 'Undecided / choose later',
    chuaChonDeSauMoTa: 'Show shared core subjects for now',
    hoiPhongTuVan: 'Not sure yet? Ask the major advisor →',
    quayLai: 'Back',
    daChonNganhThongBao: (ten: string) => `Selected major ${ten}`,

    nganhCuaBan: 'Your major',
    dangHienMonNganh: (n: number) =>
      `Showing ${dinhSo(n, 'en')} ${n === 1 ? 'subject' : 'subjects'} in your major`,
    dangXemTatCaMon: (n: number) =>
      `Showing all ${dinhSo(n, 'en')} ${n === 1 ? 'subject' : 'subjects'}`,
    khungChuongTrinh: (ma: string, tinChi?: number) =>
      tinChi ? `Curriculum ${ma} · ${dinhSo(tinChi, 'en')} credits` : `Curriculum ${ma}`,
    soDoMonHoc: 'Curriculum map',
    doiNganh: 'Change major',
    xemMoiMon: 'Show all subjects',
    chiMonCuaToi: 'Only my subjects',
    chuaCoMonNganh: (ten: string) =>
      `No subjects for ${ten} have been published in Academy yet. Select “Change major” to pick another major.`,

    sinhVienFptHoi: 'FPT student?',
    chonNganhLink: 'Choose your major',
    deChiHienMon: 'to show only your subjects.',

    // Continue learning
    hocTiep: 'Continue learning',

    // Toolbar & search
    timKiemNhan: 'Search subjects by code or name',
    timKiemGoiY: 'Code or name, e.g. CSD201',
    xoaTimKiem: 'Clear search',
    maMonMacDinh: 'COURSE',
    khongKhopTim: (tuKhoa: string) => `No subjects match “${tuKhoa}”.`,
    hienMaMonCu: (n: number) => `Show old codes (${dinhSo(n, 'en')})`,
    hienMaMonCuGiaiThich:
      'Old course codes of the same subject are hidden by default — search still finds them.',

    // Semesters & subject rows
    hocKyNhan: 'Terms',
    chonHocKyAria: 'Select term',
    tomTatKy: (soMon: number, soBai: number) => {
      const m = `${dinhSo(soMon, 'en')} ${soMon === 1 ? 'subject' : 'subjects'}`;
      if (soBai <= 0) return m;
      return `${m} · ${dinhSo(soBai, 'en')} ${soBai === 1 ? 'lesson' : 'lessons'}`;
    },
    soBai: (n: number) => `${dinhSo(n, 'en')} ${n === 1 ? 'lesson' : 'lessons'}`,
    khungFlmNgan: 'FLM syllabus',
    tienDoAria: (p: number) => `${p}% complete`,
    sapCoBaiGiangDem: (n: number) =>
      `Lectures in preparation · ${dinhSo(n, 'en')} ${n === 1 ? 'subject' : 'subjects'}`,
    sapCoBaiGiangMoTa:
      'FLM syllabus frame is available (syllabus, grading, exam schedule) — lectures are being written.',
    kyChuaCoMon: 'No subjects in this term yet.',

    // Row badges
    daXong: 'Completed',
    duAnOjt: 'OJT project',
    duAnOjtTip: 'Suggested project for the internship term — outside the official syllabus',
    maCu: 'Old code',
    maCuTip: 'Legacy course code — lessons are still available',

    // Loading & error
    dangTai: 'Loading FPTU Academy…',
    loiTai: 'Could not load FPTU Academy.',
    thuLai: 'Try again',
  },
} as const;

export type BoChuAcademyV2 = (typeof CHU_ACADEMY_V2)[NgonNgu];

type _KiemAcademySongNgu =
  keyof (typeof CHU_ACADEMY_V2)['vi'] extends keyof (typeof CHU_ACADEMY_V2)['en']
    ? keyof (typeof CHU_ACADEMY_V2)['en'] extends keyof (typeof CHU_ACADEMY_V2)['vi']
      ? true
      : never
    : never;
const _kiemAcademySongNgu: _KiemAcademySongNgu = true;
void _kiemAcademySongNgu;
