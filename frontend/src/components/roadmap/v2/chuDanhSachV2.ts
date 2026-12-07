import type { Lang } from '../roadmapUi';

export type { Lang };

export type LoaiLoTrinh = 'all' | 'role' | 'skill';

/** Format numbers according to active UI locale (pair with tabular-nums in CSS). */
export function dinhSo(n: number, lang: Lang): string {
  return n.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN');
}

/** Normalize string for diacritic-insensitive, case-insensitive search (including Vietnamese đ). */
export function chuanHoaTim(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd');
}

/** Calculate integer percentage while keeping unfinished > 0 paths strictly within 1..99%. */
export function tinhPhanTram(xong: number, tong: number): number {
  if (tong <= 0 || xong <= 0) return 0;
  if (xong >= tong) return 100;
  return Math.min(99, Math.max(1, Math.round((xong / tong) * 100)));
}

export const CHU_DANH_SACH_V2 = {
  vi: {
    dieuHuongDuongDan: 'Đường dẫn',
    trangChu: 'Trang chủ',
    loTrinh: 'Lộ trình',
    tieuDe: 'Lộ trình học',
    loiDan:
      'Chọn một lộ trình theo nghề hoặc theo công nghệ. Mỗi bước giảng giải ngay tại đây và mở thẳng bài học, slide, mô phỏng, Code Lab trên CuongThai.',
    thongKeLoTrinh: (_n: number) => 'lộ trình',
    thongKeBuoc: (_n: number) => 'bước',
    thongKeCoBai: (_n: number) => 'bước có bài học trên web',
    linkKhoaHoc: 'Học theo khoá học',
    linkAcademy: 'Theo chương trình FPT',

    dangHoc: 'Đang học',
    hocTiep: 'Học tiếp',
    hocTiepAria: (ten: string) => `Học tiếp: ${ten}`,
    tienDoDangHoc: (xong: number, tong: number, pct: number) =>
      `${dinhSo(xong, 'vi')}/${dinhSo(tong, 'vi')} bước · ${pct}%`,
    tienDoThanhAria: (ten: string, pct: number) => `Tiến độ ${ten}: ${pct}%`,

    timKiemNhan: 'Tìm lộ trình',
    timKiemGoiY: 'Tìm lộ trình — React, DevOps, SQL…',
    xoaTimKiem: 'Xoá tìm kiếm',
    nhomTabAria: 'Phân loại lộ trình',
    tabTatCa: 'Tất cả',
    tabVaiTro: 'Theo vai trò',
    tabKyNang: 'Theo kỹ năng',
    ketQuaKhop: (n: number) => `${dinhSo(n, 'vi')} lộ trình khớp`,
    khongKhop: (tuKhoa: string) => `Không có lộ trình nào khớp “${tuKhoa}”`,

    mucVaiTro: 'Theo vai trò',
    mucVaiTroPhu: 'Bạn muốn trở thành gì?',
    mucKyNang: 'Theo kỹ năng',
    mucKyNangPhu: 'Học sâu một công nghệ',

    theMetaNgan: (chang: number, buoc: number, coBai: number) =>
      coBai > 0
        ? `${dinhSo(chang, 'vi')} chặng · ${dinhSo(buoc, 'vi')} bước · ${dinhSo(coBai, 'vi')} có bài`
        : `${dinhSo(chang, 'vi')} chặng · ${dinhSo(buoc, 'vi')} bước`,
    theMetaDayDu: (chang: number, buoc: number, coBai: number) =>
      coBai > 0
        ? `${dinhSo(chang, 'vi')} chặng · ${dinhSo(buoc, 'vi')} bước · ${dinhSo(coBai, 'vi')} bước có bài học trên web`
        : `${dinhSo(chang, 'vi')} chặng · ${dinhSo(buoc, 'vi')} bước`,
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
      'Pick a path by role or by technology. Every step is explained right here and opens the matching lessons, slides, simulations and Code Lab on CuongThai.',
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
      `${dinhSo(xong, 'en')}/${dinhSo(tong, 'en')} ${tong === 1 ? 'step' : 'steps'} · ${pct}%`,
    tienDoThanhAria: (ten: string, pct: number) => `${ten} progress: ${pct}%`,

    timKiemNhan: 'Search learning paths',
    timKiemGoiY: 'Search paths — React, DevOps, SQL…',
    xoaTimKiem: 'Clear search',
    nhomTabAria: 'Filter paths by type',
    tabTatCa: 'All',
    tabVaiTro: 'By role',
    tabKyNang: 'By skill',
    ketQuaKhop: (n: number) => `${dinhSo(n, 'en')} matching ${n === 1 ? 'path' : 'paths'}`,
    khongKhop: (tuKhoa: string) => `No learning paths match “${tuKhoa}”`,

    mucVaiTro: 'By role',
    mucVaiTroPhu: 'What do you want to become?',
    mucKyNang: 'By skill',
    mucKyNangPhu: 'Go deep on one technology',

    theMetaNgan: (chang: number, buoc: number, coBai: number) => {
      const goc = `${dinhSo(chang, 'en')} ${chang === 1 ? 'stage' : 'stages'} · ${dinhSo(buoc, 'en')} ${buoc === 1 ? 'step' : 'steps'}`;
      return coBai > 0 ? `${goc} · ${dinhSo(coBai, 'en')} with lessons` : goc;
    },
    theMetaDayDu: (chang: number, buoc: number, coBai: number) => {
      const goc = `${dinhSo(chang, 'en')} ${chang === 1 ? 'stage' : 'stages'} · ${dinhSo(buoc, 'en')} ${buoc === 1 ? 'step' : 'steps'}`;
      return coBai > 0
        ? `${goc} · ${dinhSo(coBai, 'en')} ${coBai === 1 ? 'step' : 'steps'} with on-site lessons`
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
