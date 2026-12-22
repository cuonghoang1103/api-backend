import type { RoadmapLessonT, RoadmapNodeT } from '@/lib/api';
import { demTienDo, type Lang, type Strings } from '../roadmapUi';

export const NGUONG_CHANG_DAI = 16;
export const SO_BUOC_MO_SAN = 12;

export type LocBuoc = 'all' | 'todo' | 'linked' | 'core';
export type TrangThaiBuoc = 'done' | 'current' | 'todo';
export type TrangThaiChang = 'done' | 'current' | 'todo';

export interface KhoaPhuItem {
  slug: string;
  ten: string;
  buoc: number;
  academy: boolean;
  ma?: string;
}

/** Format numbers using locale grouping for tabular display. */
export function dinhSo(n: number, lang: Lang): string {
  return n.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN');
}

/** Normalize string for diacritic-insensitive Vietnamese + English search. */
export function boDau(vanBan: string): string {
  return vanBan
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
}

/** Compute stage status from its nodes, completed set, and active next step. */
export function trangThaiChang(
  nodes: readonly RoadmapNodeT[],
  done: ReadonlySet<number>,
  currentId: number | null,
): TrangThaiChang {
  if (nodes.length === 0) return 'todo';
  const { xong, tong } = demTienDo(nodes, done);
  let chuaCurrent = false;
  for (const n of nodes) {
    if (currentId !== null && n.id === currentId) chuaCurrent = true;
  }
  if (xong === tong) return 'done';
  if (chuaCurrent) return 'current';
  return 'todo';
}

/** Legacy recommended link attached to a node (Code Lab track, course, related path, or external reference). */
export function linkCu(
  n: RoadmapNodeT,
  s: Strings,
): (RoadmapLessonT & { external?: boolean }) | null {
  if (!n.linkType || !n.linkRef) return null;
  const ten = n.linkRef.replace(/-/g, ' ');
  if (n.linkType === 'code-lab') {
    return { href: `/code-lab/${n.linkRef}`, ten, nguon: s.trackLabel['code-lab'], kieu: 'code-lab' };
  }
  if (n.linkType === 'course') {
    return { href: `/courses/${n.linkRef}`, ten, nguon: s.trackLabel.course, kieu: 'bai-doc' };
  }
  if (n.linkType === 'roadmap') {
    return { href: `/roadmap/${n.linkRef}`, ten, nguon: s.trackLabel.roadmap, kieu: 'trang' };
  }
  if (n.linkType === 'external') {
    const ngoai = /^https?:\/\//.test(n.linkRef);
    return {
      href: n.linkRef,
      ten: ngoai ? n.linkRef.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || ten : ten,
      nguon: s.trackLabel.external,
      kieu: 'trang',
      external: ngoai,
    };
  }
  return null;
}

export const CHU_MOT_LO_TRINH_V2 = {
  vi: {
    // Bảng bước trong sơ đồ (22/12/2026)
    xemSoDo: 'Xem dạng sơ đồ',
    lamDuocTieuDe: 'Học xong bạn làm được',
    canTruocTieuDe: 'Cần biết trước',
    dungLaiTieuDe: 'Sẽ dùng lại ở',
    thucHanhTieuDe: 'Thực hành',
    tuKiemTraTieuDe: 'Tự kiểm tra',

    // Breadcrumb & navigation
    breadcrumbNhan: 'Đường dẫn trang',
    trangChu: 'Trang chủ',
    loTrinh: 'Lộ trình',
    tatCaLoTrinh: 'Tất cả lộ trình',

    // Header
    loaiVaiTro: 'Lộ trình theo vai trò',
    loaiKyNang: 'Lộ trình kỹ năng',
    thongKeChang: (n: number) => `${dinhSo(n, 'vi')} chặng`,
    thongKeBuoc: (n: number) => `${dinhSo(n, 'vi')}\u00a0bước`,
    thongKeCoBai: (n: number) => `${dinhSo(n, 'vi')}\u00a0bước có bài học trên web`,
    tienDo: 'Tiến độ',
    tienDoNhan: 'Tiến độ lộ trình',
    tienDoChiTiet: (xong: number, tong: number, pct: number) =>
      `${dinhSo(xong, 'vi')}/${dinhSo(tong, 'vi')}\u00a0bước · ${dinhSo(pct, 'vi')}%`,
    batDauLoTrinh: 'Bắt đầu lộ trình',
    hocTiep: 'Học tiếp',
    buocTiepTheo: (ten: string) => `Bước tiếp theo: ${ten}`,
    daHoanThanh: 'Đã hoàn thành lộ trình',
    onLaiTuBuoc1: 'Ôn lại từ bước 1',
    dangNhapLuuTienDo: 'Đăng nhập để lưu tiến độ',

    // Covering courses
    khoaPhuTieuDe: 'Học trọn bằng khoá trên CuongThai',
    khoaPhuXemThem: (n: number) => `Xem thêm ${dinhSo(n, 'vi')} khoá`,
    khoaPhuThuGon: 'Thu gọn danh sách khoá',
    academy: 'Academy',
    phuBuoc: (n: number) => `phủ ${dinhSo(n, 'vi')}\u00a0bước`,

    // TOC & toolbar
    mucLucLoTrinh: 'Mục lục lộ trình',
    timBuocNhan: 'Tìm bước trong lộ trình',
    timBuocGoiY: (n: number) => `Tìm trong ${dinhSo(n, 'vi')}\u00a0bước…`,
    xoaTimKiem: 'Xoá từ khoá tìm kiếm',
    boLocNhan: 'Lọc các bước',
    locTatCa: 'Tất cả',
    locChuaXong: 'Chưa xong',
    locCoBaiHoc: 'Có bài học',
    locBuocChinh: 'Bước chính',
    soBuocKhop: (n: number) => `${dinhSo(n, 'vi')}\u00a0bước khớp`,
    khongCoBuocKhop: 'Không có bước nào khớp bộ lọc.',
    xoaBoLoc: 'Xoá bộ lọc',

    // Stage & step rows
    danhSachChangNhan: 'Các chặng trong lộ trình',
    buocXongChang: (xong: number, tong: number) =>
      `${dinhSo(xong, 'vi')}/${dinhSo(tong, 'vi')}\u00a0bước xong`,
    daXong: 'Đã xong',
    dangHoc: 'Đang học',
    chuaHoc: 'Chưa học',
    xemThemBuoc: (n: number) => `Xem thêm ${dinhSo(n, 'vi')}\u00a0bước`,
    thuGon: 'Thu gọn',
    danhDauXong: (ten: string) => `Đánh dấu đã xong: ${ten}`,
    boDanhDauXong: (ten: string) => `Bỏ đánh dấu: ${ten}`,
    tuyChon: 'Tuỳ chọn',
    chonMot: 'Chọn một',
    khaiNiem: 'Khái niệm',
    baiTrenWeb: (n: number) => `${dinhSo(n, 'vi')} bài trên web`,
    baiDoc: 'Bài đọc',
    vaoBai: 'Vào bài',
    vaoBaiHocNhan: (ten: string) => `Vào bài học: ${ten}`,

    // Step drawer
    changSo: (so: number, ten: string) => `Chặng ${dinhSo(so, 'vi')} · ${ten}`,
    buocViTri: (thuTu: number, tong: number) =>
      `Bước ${dinhSo(thuTu, 'vi')}/${dinhSo(tong, 'vi')}`,
    buocTruoc: 'Bước trước',
    buocTruocPhim: 'Bước trước (←)',
    buocTiep: 'Bước tiếp',
    buocTiepPhim: 'Bước tiếp (→)',
    dong: 'Đóng',
    dongPhim: 'Đóng (Esc)',
    hocNgayTieuDe: 'Học ngay trên CuongThai',
    hocNgayPhu: 'Mở thẳng đúng bài, slide hoặc mô phỏng',
    deXuat: 'Đề xuất',
    moTabMoi: 'Mở tab mới',
    moTabMoiNhan: (ten: string) => `Mở tab mới: ${ten}`,
    giangGiaiTieuDe: 'Giảng giải',
    chuaCoBaiDoc:
      'Bài đọc chi tiết cho bước này đang được soạn — hãy bắt đầu từ các bài học phía trên.',
    docThemTieuDe: 'Đọc thêm',
    docThemPhu: 'Nguồn bên ngoài, để đào sâu hơn',
    nangCao: 'Nâng cao',
    danhDauDaXong: 'Đánh dấu đã xong',
    dangNhapDeLuu: 'Đăng nhập để lưu tiến độ.',
    hoiCuongMini: 'Hỏi CuongMini',
    hoiCuongMiniNhan: 'Hỏi CuongMini về bước này — bài đọc của bước tự đi kèm',

    // Loading & empty
    dangTai: 'Đang tải lộ trình',
    khongTimThay: 'Không tìm thấy lộ trình.',
  },
  en: {
    // Breadcrumb & navigation
    xemSoDo: 'Open as a map',
    lamDuocTieuDe: 'After this step you can',
    canTruocTieuDe: 'Know first',
    dungLaiTieuDe: 'Used again in',
    thucHanhTieuDe: 'Practice',
    tuKiemTraTieuDe: 'Check yourself',
    breadcrumbNhan: 'Breadcrumb',
    trangChu: 'Home',
    loTrinh: 'Learning paths',
    tatCaLoTrinh: 'All learning paths',

    // Header
    loaiVaiTro: 'Role path',
    loaiKyNang: 'Skill path',
    thongKeChang: (n: number) => `${dinhSo(n, 'en')} ${n === 1 ? 'stage' : 'stages'}`,
    thongKeBuoc: (n: number) => `${dinhSo(n, 'en')}\u00a0${n === 1 ? 'step' : 'steps'}`,
    thongKeCoBai: (n: number) =>
      `${dinhSo(n, 'en')}\u00a0${n === 1 ? 'step' : 'steps'} with on-site lessons`,
    tienDo: 'Progress',
    tienDoNhan: 'Path progress',
    tienDoChiTiet: (xong: number, tong: number, pct: number) =>
      `${dinhSo(xong, 'en')}/${dinhSo(tong, 'en')}\u00a0${tong === 1 ? 'step' : 'steps'} · ${dinhSo(pct, 'en')}%`,
    batDauLoTrinh: 'Start the path',
    hocTiep: 'Continue',
    buocTiepTheo: (ten: string) => `Next step: ${ten}`,
    daHoanThanh: 'Path completed',
    onLaiTuBuoc1: 'Review from step 1',
    dangNhapLuuTienDo: 'Sign in to save your progress',

    // Covering courses
    khoaPhuTieuDe: 'Learn it end-to-end with a course',
    khoaPhuXemThem: (n: number) => `Show ${dinhSo(n, 'en')} more`,
    khoaPhuThuGon: 'Show fewer courses',
    academy: 'Academy',
    phuBuoc: (n: number) => `covers ${dinhSo(n, 'en')}\u00a0${n === 1 ? 'step' : 'steps'}`,

    // TOC & toolbar
    mucLucLoTrinh: 'Path contents',
    timBuocNhan: 'Search steps in this path',
    timBuocGoiY: (n: number) => `Search ${dinhSo(n, 'en')}\u00a0${n === 1 ? 'step' : 'steps'}…`,
    xoaTimKiem: 'Clear search',
    boLocNhan: 'Filter steps',
    locTatCa: 'All',
    locChuaXong: 'Not done',
    locCoBaiHoc: 'With lessons',
    locBuocChinh: 'Core only',
    soBuocKhop: (n: number) => `${dinhSo(n, 'en')} matching ${n === 1 ? 'step' : 'steps'}`,
    khongCoBuocKhop: 'No step matches these filters.',
    xoaBoLoc: 'Clear filters',

    // Stage & step rows
    danhSachChangNhan: 'Stages in this learning path',
    buocXongChang: (xong: number, tong: number) => `${dinhSo(xong, 'en')}/${dinhSo(tong, 'en')} done`,
    daXong: 'Done',
    dangHoc: 'Up next',
    chuaHoc: 'Not started',
    xemThemBuoc: (n: number) => `Show ${dinhSo(n, 'en')} more ${n === 1 ? 'step' : 'steps'}`,
    thuGon: 'Collapse',
    danhDauXong: (ten: string) => `Mark as done: ${ten}`,
    boDanhDauXong: (ten: string) => `Mark as not done: ${ten}`,
    tuyChon: 'Optional',
    chonMot: 'Pick one',
    khaiNiem: 'Concept',
    baiTrenWeb: (n: number) => `${dinhSo(n, 'en')} on-site ${n === 1 ? 'lesson' : 'lessons'}`,
    baiDoc: 'Reading',
    vaoBai: 'Open lesson',
    vaoBaiHocNhan: (ten: string) => `Open lesson: ${ten}`,

    // Step drawer
    changSo: (so: number, ten: string) => `Stage ${dinhSo(so, 'en')} · ${ten}`,
    buocViTri: (thuTu: number, tong: number) =>
      `Step ${dinhSo(thuTu, 'en')}/${dinhSo(tong, 'en')}`,
    buocTruoc: 'Previous step',
    buocTruocPhim: 'Previous step (←)',
    buocTiep: 'Next step',
    buocTiepPhim: 'Next step (→)',
    dong: 'Close',
    dongPhim: 'Close (Esc)',
    hocNgayTieuDe: 'Learn it here on CuongThai',
    hocNgayPhu: 'Opens the exact lesson, slides or simulation',
    deXuat: 'Recommended',
    moTabMoi: 'Open in new tab',
    moTabMoiNhan: (ten: string) => `Open in new tab: ${ten}`,
    giangGiaiTieuDe: 'Explained',
    chuaCoBaiDoc:
      'A full write-up for this step is coming soon — start with the lessons above.',
    docThemTieuDe: 'Further reading',
    docThemPhu: 'External sources, for going deeper',
    nangCao: 'Advanced',
    danhDauDaXong: 'Mark as done',
    dangNhapDeLuu: 'Sign in to save your progress.',
    hoiCuongMini: 'Ask CuongMini',
    hoiCuongMiniNhan: 'Ask CuongMini about this step — the step reading is included',

    // Loading & empty
    dangTai: 'Loading learning path',
    khongTimThay: 'Roadmap not found.',
  },
} as const;

export type BoChuMotLoTrinhV2 = (typeof CHU_MOT_LO_TRINH_V2)[Lang];

type _KiemSongNgu =
  keyof (typeof CHU_MOT_LO_TRINH_V2)['vi'] extends keyof (typeof CHU_MOT_LO_TRINH_V2)['en']
    ? keyof (typeof CHU_MOT_LO_TRINH_V2)['en'] extends keyof (typeof CHU_MOT_LO_TRINH_V2)['vi']
      ? true
      : never
    : never;
const _kiemSongNgu: _KiemSongNgu = true;
void _kiemSongNgu;
