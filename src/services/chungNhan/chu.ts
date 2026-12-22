/** Chữ in trên tờ chứng nhận, hai thứ tiếng. THUẦN. Bản web dùng cùng câu ở frontend/src/components/chungNhan/chu.ts. */
export type NN = 'vi' | 'en';
export type Loai = 'HOAN_THANH' | 'DAT' | 'LO_TRINH' | 'GIAI';
export interface ToGiay {
  ma: string; loai: Loai; ten: string;
  /** Tên khoá, lưu dạng "EN|||VI" như trong bảng courses. */
  khoa: string;
  soBai: number | null; diem: number | null; hang: number | null;
  ngayCap: Date | null;
  /** Khoá soạn theo môn của Trường Đại học FPT ⇒ câu miễn trừ dài hơn. */
  theoMonFptu: boolean;
}
export const phan = (s: string, nn: NN): string => {
  const [en = '', vi = ''] = s.split('|||').map((x) => x.trim());
  return nn === 'vi' ? vi || en : en || vi;
};
export const laNN = (s: unknown): s is NN => s === 'vi' || s === 'en';

const THANG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Ngày theo giờ Việt Nam, không phụ thuộc múi giờ và bộ ICU của máy. */
export function ngay(d: Date | null, nn: NN): string {
  if (!d) return '';
  const v = new Date(d.getTime() + 7 * 3600_000); const [n, t, y] = [v.getUTCDate(), v.getUTCMonth(), v.getUTCFullYear()];
  return nn === 'vi' ? `${String(n).padStart(2, '0')}/${String(t + 1).padStart(2, '0')}/${y}` : `${n} ${THANG[t]} ${y}`;
}
const HANG = { vi: ['Giải Nhất', 'Giải Nhì', 'Giải Ba'], en: ['First Prize', 'Second Prize', 'Third Prize'] };

export function tenLoai(t: Pick<ToGiay, 'loai' | 'hang'>, nn: NN): string {
  if (t.loai === 'GIAI') return HANG[nn][(t.hang ?? 1) - 1] ?? (nn === 'vi' ? 'Giải thưởng' : 'Award');
  const vi = { HOAN_THANH: 'Chứng nhận hoàn thành', DAT: 'Chứng nhận đạt', LO_TRINH: 'Chứng nhận lộ trình' };
  const en = { HOAN_THANH: 'Certificate of Completion', DAT: 'Certificate of Achievement', LO_TRINH: 'Learning Path Certificate' };
  return (nn === 'vi' ? vi : en)[t.loai];
}
export function lyDo(t: Pick<ToGiay, 'loai' | 'soBai' | 'diem' | 'hang'>, nn: NN): string {
  const b = t.soBai;
  if (nn === 'vi') {
    if (t.loai === 'DAT') return `đã học đủ ${b ? `${b} bài` : 'các bài'} và đạt ${t.diem ?? 0} trên 100 điểm bài kiểm tra cuối khoá`;
    if (t.loai === 'LO_TRINH') return 'đã đạt mọi khoá bắt buộc và hoàn thành một dự án được duyệt';
    if (t.loai === 'GIAI') return `xếp hạng ${t.hang ?? 1} trong vòng thi`;
    return b ? `đã học đủ ${b} bài và đạt quiz của mọi chương` : 'đã học đủ các bài của khoá';
  }
  if (t.loai === 'DAT') return `for completing ${b ? `${b} lessons` : 'every lesson'} and scoring ${t.diem ?? 0} out of 100 in the final exam`;
  if (t.loai === 'LO_TRINH') return 'for passing every required course and completing an approved project';
  if (t.loai === 'GIAI') return `for finishing in place ${t.hang ?? 1} in the contest`;
  return b ? `for completing ${b} lessons and passing every chapter quiz` : 'for completing every lesson of the course';
}
export function mienTru(theoMonFptu: boolean, nn: NN): string {
  return nn === 'vi'
    ? `Đây là chứng nhận học tập do cuongthai.com cấp, không phải văn bằng, chứng chỉ của hệ thống giáo dục quốc dân${theoMonFptu ? ' và không do Trường Đại học FPT cấp' : ''}.`
    : `This is a course certificate issued by cuongthai.com. It is not a degree or certificate of the Vietnamese national education system${theoMonFptu ? ' and it is not issued by FPT University' : ''}.`;
}
export const CHU = {
  vi: { trao: 'Trao cho', soan: 'Người soạn khoá', kiem: 'Kiểm tra tại', an: 'Học viên CuongThai' },
  en: { trao: 'Awarded to', soan: 'Course author', kiem: 'Verify at', an: 'CuongThai learner' },
} as const;
export const NGUOI_SOAN = 'Cuong Hoang';

/** Tiêu đề khi gửi đường dẫn. */
export function tieuDeChiaSe(t: ToGiay, nn: NN): string {
  const k = phan(t.khoa, nn); const ten = t.ten || CHU[nn].an;
  if (nn === 'vi') return t.loai === 'DAT' ? `${ten}, đạt ${t.diem} điểm khoá ${k}` : t.loai === 'GIAI' ? `${ten}, ${tenLoai(t, nn)} ${k}` : t.loai === 'LO_TRINH' ? `${ten}, chứng nhận lộ trình ${k}` : `${ten}, hoàn thành khoá ${k}`;
  return t.loai === 'DAT' ? `${ten}, scored ${t.diem} in ${k}` : t.loai === 'GIAI' ? `${ten}, ${tenLoai(t, nn)}, ${k}` : t.loai === 'LO_TRINH' ? `${ten}, ${k} learning path` : `${ten}, completed ${k}`;
}
/** Chỉ lấy tên thật người dùng tự khai; không bao giờ rơi về tên đăng nhập hay email. */
export function tenHienThi(u: { fullName: string | null; displayName?: string | null } | null | undefined): string {
  for (const s of [u?.fullName, u?.displayName]) { const t = (s ?? '').replace(/\s+/g, ' ').trim(); if (t && !t.includes('@')) return t; }
  return '';
}
