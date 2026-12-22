import type { RoadmapNhomT } from '@/lib/api';
import type { Lang } from '../roadmapUi';
import type { GoiYId } from './nhomLoTrinhV2';

export type { Lang };

export type LoaiLoTrinh = 'all' | RoadmapNhomT;

/** Format numbers according to active UI locale (pair with tabular-nums in CSS). */
export function dinhSo(n: number, lang: Lang): string {
  return n.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN');
}

export { chuanHoaTim } from './nhomLoTrinhV2';

/** Calculate integer percentage while keeping unfinished > 0 paths strictly within 1..99%. */
export function tinhPhanTram(xong: number, tong: number): number {
  if (tong <= 0 || xong <= 0) return 0;
  if (xong >= tong) return 100;
  return Math.min(99, Math.max(1, Math.round((xong / tong) * 100)));
}

type ChuNhom = Record<RoadmapNhomT, { tab: string; ten: string; phu: string }>;
type ChuGoiY = Record<GoiYId, { hoi: string }>;

const NHOM_VI: ChuNhom = {
  'nen-tang': { tab: 'Nền tảng', ten: 'Nền tảng', phu: 'Ai cũng cần, học trước khi chọn nghề' },
  nghe: { tab: 'Nghề kỹ thuật', ten: 'Nghề kỹ thuật', phu: 'Bạn muốn trở thành gì?' },
  'ky-nang': { tab: 'Kỹ năng', ten: 'Kỹ năng và công nghệ', phu: 'Học sâu một công nghệ hoặc một cách làm việc' },
  'di-lam': { tab: 'Đi làm', ten: 'Đi làm', phu: 'Tìm việc, phỏng vấn và làm việc cùng người khác' },
  'san-pham': { tab: 'Sản phẩm', ten: 'Sản phẩm và kinh doanh', phu: 'Đưa thứ bạn làm tới người dùng' },
};
const NHOM_EN: ChuNhom = {
  'nen-tang': { tab: 'Foundations', ten: 'Foundations', phu: 'Everyone needs these before picking a role' },
  nghe: { tab: 'Technical roles', ten: 'Technical roles', phu: 'What do you want to become?' },
  'ky-nang': { tab: 'Skills', ten: 'Skills and technologies', phu: 'Go deep on one technology or way of working' },
  'di-lam': { tab: 'Career', ten: 'Career', phu: 'Job hunting, interviews and working with others' },
  'san-pham': { tab: 'Product', ten: 'Product and business', phu: 'Get what you build into people’s hands' },
};
const GOI_Y_VI: ChuGoiY = {
  'moi-vao': { hoi: 'Mới vào ngành hoặc chưa biết học gì trước' },
  'ren-nghi': { hoi: 'Muốn rèn cách nghĩ trước khi học thêm công nghệ' },
  'dung-ai': { hoi: 'Đang dùng AI viết code và muốn tự tin với kết quả' },
  'sap-di-lam': { hoi: 'Sắp thực tập hoặc đi làm' },
};
const GOI_Y_EN: ChuGoiY = {
  'moi-vao': { hoi: 'New to the field, not sure what comes first' },
  'ren-nghi': { hoi: 'Want to sharpen your thinking before more tech' },
  'dung-ai': { hoi: 'Using AI to write code and need to trust the result' },
  'sap-di-lam': { hoi: 'About to start an internship or a job' },
};

export const CHU_DANH_SACH_V2 = {
  vi: {
    dieuHuongDuongDan: 'Đường dẫn',
    trangChu: 'Trang chủ',
    loTrinh: 'Lộ trình',
    tieuDe: 'Lộ trình học',
    loiDan:
      'Chọn một lộ trình theo nghề, kỹ năng hoặc mục tiêu. Mỗi bước giảng giải ngay tại đây và mở thẳng bài học, slide, mô phỏng, Code Lab trên CuongThai.',
    thongKeLoTrinh: (_n: number) => 'lộ trình',
    thongKeBuoc: (_n: number) => 'bước',
    thongKeCoBai: (_n: number) => 'bước có bài học trên web',
    linkKhoaHoc: 'Học theo khoá học',
    linkAcademy: 'Theo chương trình FPT',

    dangHoc: 'Đang học',
    hocTiep: 'Học tiếp',
    hocTiepAria: (ten: string) => `Học tiếp: ${ten}`,
    tienDoDangHoc: (xong: number, tong: number, pct: number) =>
      `${dinhSo(xong, 'vi')}/${dinhSo(tong, 'vi')}\u00a0bước · ${pct}%`,
    tienDoThanhAria: (ten: string, pct: number) => `Tiến độ ${ten}: ${pct}%`,

    timKiemNhan: 'Tìm lộ trình',
    timKiemGoiY: 'Tìm lộ trình: React, kiểm thử, xin việc…',
    xoaTimKiem: 'Xoá tìm kiếm',
    nhomTabAria: 'Phân loại lộ trình',
    tabTatCa: 'Tất cả',
    nhom: NHOM_VI,
    batDauTuDau: 'Nên bắt đầu từ đâu',
    goiY: GOI_Y_VI,
    ketQuaKhop: (n: number) => `${dinhSo(n, 'vi')} lộ trình khớp`,
    khongKhop: (tuKhoa: string) => `Không có lộ trình nào khớp “${tuKhoa}”`,


    theMetaNgan: (chang: number, buoc: number, coBai: number) =>
      coBai > 0
        ? `${dinhSo(chang, 'vi')} chặng · ${dinhSo(buoc, 'vi')}\u00a0bước · ${dinhSo(coBai, 'vi')} có bài`
        : `${dinhSo(chang, 'vi')} chặng · ${dinhSo(buoc, 'vi')}\u00a0bước`,
    theMetaDayDu: (chang: number, buoc: number, coBai: number) =>
      coBai > 0
        ? `${dinhSo(chang, 'vi')} chặng · ${dinhSo(buoc, 'vi')}\u00a0bước · ${dinhSo(coBai, 'vi')}\u00a0bước có bài học trên web`
        : `${dinhSo(chang, 'vi')} chặng · ${dinhSo(buoc, 'vi')}\u00a0bước`,
    daXong: 'Đã xong',
    tienDoTheSr: (pct: number) => `Đã học ${pct}%`,

    dangTai: 'Đang tải danh sách lộ trình…',
    trongDanhSach: 'Chưa có lộ trình nào.',
  },
  en: {
    dieuHuongDuongDan: 'Breadcrumb',
    trangChu: 'Home',
    loTrinh: 'Learning paths',
    tieuDe: 'Learning paths',
    loiDan:
      'Pick a path by role, skill or goal. Every step is explained right here and opens the matching lessons, slides, simulations and Code Lab on CuongThai.',
    thongKeLoTrinh: (n: number) => (n === 1 ? 'path' : 'paths'),
    thongKeBuoc: (n: number) => (n === 1 ? 'step' : 'steps'),
    thongKeCoBai: (n: number) =>
      n === 1 ? 'step with on-site lessons' : 'steps with on-site lessons',
    linkKhoaHoc: 'Browse courses',
    linkAcademy: 'FPT University curriculum',

    dangHoc: 'In progress',
    hocTiep: 'Continue',
    hocTiepAria: (ten: string) => `Continue: ${ten}`,
    tienDoDangHoc: (xong: number, tong: number, pct: number) =>
      `${dinhSo(xong, 'en')}/${dinhSo(tong, 'en')}\u00a0${tong === 1 ? 'step' : 'steps'} · ${pct}%`,
    tienDoThanhAria: (ten: string, pct: number) => `${ten} progress: ${pct}%`,

    timKiemNhan: 'Search learning paths',
    timKiemGoiY: 'Search paths: React, testing, jobs…',
    xoaTimKiem: 'Clear search',
    nhomTabAria: 'Filter paths by type',
    tabTatCa: 'All',
    nhom: NHOM_EN,
    batDauTuDau: 'Where to start',
    goiY: GOI_Y_EN,
    ketQuaKhop: (n: number) => `${dinhSo(n, 'en')} matching ${n === 1 ? 'path' : 'paths'}`,
    khongKhop: (tuKhoa: string) => `No learning paths match “${tuKhoa}”`,


    theMetaNgan: (chang: number, buoc: number, coBai: number) => {
      const goc = `${dinhSo(chang, 'en')} ${chang === 1 ? 'stage' : 'stages'} · ${dinhSo(buoc, 'en')}\u00a0${buoc === 1 ? 'step' : 'steps'}`;
      return coBai > 0 ? `${goc} · ${dinhSo(coBai, 'en')} with lessons` : goc;
    },
    theMetaDayDu: (chang: number, buoc: number, coBai: number) => {
      const goc = `${dinhSo(chang, 'en')} ${chang === 1 ? 'stage' : 'stages'} · ${dinhSo(buoc, 'en')}\u00a0${buoc === 1 ? 'step' : 'steps'}`;
      return coBai > 0
        ? `${goc} · ${dinhSo(coBai, 'en')}\u00a0${coBai === 1 ? 'step' : 'steps'} with on-site lessons`
        : goc;
    },
    daXong: 'Completed',
    tienDoTheSr: (pct: number) => `${pct}% complete`,

    dangTai: 'Loading learning paths…',
    trongDanhSach: 'No roadmaps yet.',
  },
} as const;

export type BoChuDanhSachV2 = (typeof CHU_DANH_SACH_V2)[Lang];

type _KiemSongNgu =
  keyof (typeof CHU_DANH_SACH_V2)['vi'] extends keyof (typeof CHU_DANH_SACH_V2)['en']
    ? keyof (typeof CHU_DANH_SACH_V2)['en'] extends keyof (typeof CHU_DANH_SACH_V2)['vi']
      ? true
      : never
    : never;
const _kiemSongNgu: _KiemSongNgu = true;
void _kiemSongNgu;
