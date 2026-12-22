/**
 * Chữ của trang Chứng nhận, hai thứ tiếng. Phần in TRÊN TỜ GIẤY phải trùng từng chữ với bản dựng PDF/ảnh ở máy chủ
 * (src/services/chungNhan/chu.ts) — `scripts/chung-nhan.test.ts` so hai tệp.
 */
export type NN = 'vi' | 'en';
export type Loai = 'HOAN_THANH' | 'DAT' | 'LO_TRINH' | 'GIAI';
export interface To {
  certificateNumber: string; issuedAt: string | null; courseTitle: string; userName: string;
  loai: Loai; soBai: number | null; diem: number | null; hang: number | null; theoMonFptu: boolean;
}
/** Bản đọc từ máy chủ. Người lạ chỉ nhận phần đầu; `laChu` có khi đúng chủ tờ đang mở. */
export interface ToDu extends To {
  trangThai: 'HIEU_LUC' | 'THU_HOI' | 'RIENG_TU'; diemPhan?: { ten: string; phanTram: number }[]; quizTrungBinh?: number | null; khoaSlug?: string | null; choTimKiem?: boolean; ngonNgu?: NN;
  thuHoiLuc?: string | null; thuHoiLyDo?: string | null; laChu?: boolean; hienThi?: 'CONG_KHAI' | 'RIENG_TU'; daXem?: boolean; trongCv?: boolean;
}
export type ToTra = ToDu | { trangThai: 'RIENG_TU'; certificateNumber: string };
export const coNoiDung = (t: ToTra): t is ToDu => 'courseTitle' in t;

/** Một nửa của chuỗi "EN|||VI". Tự viết lại (không import pickLang) để test chạy được ngoài Next. */
export function phan(s: string | null | undefined, nn: NN): string {
  const [en = '', vi = ''] = (s ?? '').split('|||').map((x) => x.trim()); return nn === 'vi' ? vi || en : en || vi;
}
/** Mã trên đường dẫn để hiện lại cho người xem. Đường dẫn rác ("%E0%A4%A") làm decodeURIComponent ném lỗi ⇒ hiện nguyên văn. */
export function giaiMa(s: string): string {
  try { return decodeURIComponent(s).slice(0, 64); } catch { return s.slice(0, 64); }
}

const THANG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Ngày theo giờ Việt Nam. Không dùng toLocaleDateString: máy chủ và trình duyệt có thể ra khác nhau, gây lệch khi hydrate. */
export function ngay(d: string | Date | null | undefined, nn: NN): string {
  if (!d) return '';
  const v = new Date(new Date(d).getTime() + 7 * 3600_000); const [n, t, y] = [v.getUTCDate(), v.getUTCMonth(), v.getUTCFullYear()];
  return nn === 'vi' ? `${String(n).padStart(2, '0')}/${String(t + 1).padStart(2, '0')}/${y}` : `${n} ${THANG[t]} ${y}`;
}
const HANG = { vi: ['Giải Nhất', 'Giải Nhì', 'Giải Ba'], en: ['First Prize', 'Second Prize', 'Third Prize'] };
export function tenLoai(t: Pick<To, 'loai' | 'hang'>, nn: NN): string {
  if (t.loai === 'GIAI') return HANG[nn][(t.hang ?? 1) - 1] ?? (nn === 'vi' ? 'Giải thưởng' : 'Award');
  const vi = { HOAN_THANH: 'Chứng nhận hoàn thành', DAT: 'Chứng nhận đạt', LO_TRINH: 'Chứng nhận lộ trình' };
  const en = { HOAN_THANH: 'Certificate of Completion', DAT: 'Certificate of Achievement', LO_TRINH: 'Learning Path Certificate' };
  return (nn === 'vi' ? vi : en)[t.loai];
}
export function lyDo(t: Pick<To, 'loai' | 'soBai' | 'diem' | 'hang'>, nn: NN): string {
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
export const TREN_TO = {
  vi: { trao: 'Trao cho', soan: 'Người soạn khoá', an: 'Học viên CuongThai' },
  en: { trao: 'Awarded to', soan: 'Course author', an: 'CuongThai learner' },
} as const;
export const NGUOI_SOAN = 'Cuong Hoang';
export function tieuDeChiaSe(t: To, nn: NN): string {
  const k = phan(t.courseTitle, nn); const ten = t.userName || TREN_TO[nn].an;
  if (nn === 'vi') return t.loai === 'DAT' ? `${ten}, đạt ${t.diem} điểm khoá ${k}` : t.loai === 'GIAI' ? `${ten}, ${tenLoai(t, nn)} ${k}` : t.loai === 'LO_TRINH' ? `${ten}, chứng nhận lộ trình ${k}` : `${ten}, hoàn thành khoá ${k}`;
  return t.loai === 'DAT' ? `${ten}, scored ${t.diem} in ${k}` : t.loai === 'GIAI' ? `${ten}, ${tenLoai(t, nn)}, ${k}` : t.loai === 'LO_TRINH' ? `${ten}, ${k} learning path` : `${ten}, completed ${k}`;
}
export const tepCua = (ma: string, tep: 'hoa-van.webp' | 'chia-se.png' | 'to.png' | 'to.pdf', nn: NN, tai = false) =>
  `/api/v1/certificates/tep/${encodeURIComponent(ma)}/${tep}?nn=${nn}${tai ? '&tai=1' : ''}`;
/** Người ta dán đủ kiểu: cả đường dẫn, chữ thường, dư khoảng trắng. Ra mã chuẩn, hoặc '' nếu trống. */
export function gonMa(s: string): string {
  const t = s.trim().replace(/[?#].*$/, '').replace(/\/+$/, ''); return (t.split('/').pop() ?? '').trim().toUpperCase().replace(/[\u2010-\u2015\s]+/g, '-').slice(0, 64);
}
