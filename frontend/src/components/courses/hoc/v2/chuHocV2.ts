import type { VideoTrackKey } from '@/types';
import type { NgonNgu } from '@/components/courses/chuong-trinh/chu';
import {
  giaiMa,
  tachSoChuong,
  thoiLuongVideo,
} from '@/components/courses/khoa/v2/chuKhoaV2';

export { giaiMa, tachSoChuong, thoiLuongVideo };
export type { NgonNgu };

export type LoaiBaiHocV2 = 'video' | 'doc' | 'quiz' | 'bai-tap' | 'dap-an' | 'lab';

export const VIDEO_TRACK_ORDER_V2: readonly VideoTrackKey[] = ['VI', 'EN', 'YT'];

export const TRACK_LABEL_V2: Record<VideoTrackKey, string> = {
  VI: 'VN',
  EN: 'EX',
  YT: 'YT',
};

export const TRACK_HINT_V2: Record<VideoTrackKey, { vi: string; en: string }> = {
  VI: { vi: 'Bài giảng tiếng Việt', en: 'Vietnamese lecture' },
  EN: {
    vi: 'Cường tự giảng lại & thực hành',
    en: 'Cuong explains it himself & practises',
  },
  YT: { vi: 'Video tuyển chọn trên YouTube', en: 'Hand-picked YouTube lecture' },
};

/** Phân loại bài học để chọn biểu tượng và nhãn trạng thái. */
export function loaiBai(
  lesson: {
    lessonType?: string | null;
    title?: string | null;
    content?: string | null;
    videoTracks?: ReadonlyArray<unknown> | null;
    videoDurationSeconds?: number | null;
    videoUrl?: string | null;
    coVideo?: boolean;
  },
  tenDaChon?: string,
): LoaiBaiHocV2 {
  const kieu = lesson.lessonType ?? '';
  if (kieu === 'QUIZ') return 'quiz';
  if (kieu === 'EXERCISE') return 'bai-tap';
  if (kieu === 'SOLUTION') return 'dap-an';

  const tieuDe = (tenDaChon ?? lesson.title ?? '').trim();
  const noiDung = lesson.content ?? '';
  if (/^lab\b/i.test(tieuDe) || /\b(?:os-lab|cpu-lab)\b/.test(noiDung)) {
    return 'lab';
  }

  if (
    lesson.coVideo ||
    (lesson.videoTracks && lesson.videoTracks.length > 0) ||
    (lesson.videoDurationSeconds ?? 0) > 0 ||
    Boolean(lesson.videoUrl)
  ) {
    return 'video';
  }

  return 'doc';
}

/** Ước tính số phút đọc từ HTML bài học (tối thiểu 1 phút, tốc độ 220 từ/phút). */
export function phutDoc(html: string | null | undefined): number {
  if (!html) return 1;
  const sach = giaiMa(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  ).trim();
  if (!sach) return 1;
  const soTu = sach.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(soTu / 220));
}

/** Định dạng dung lượng tệp đính kèm theo ngôn ngữ ("1,2 MB" / "1.2 MB"). */
export function dungLuong(bytes: number, nn: NgonNgu): string {
  if (!bytes || bytes <= 0) return '0 B';
  const donVi = ['B', 'KB', 'MB', 'GB'] as const;
  let giaTri = bytes;
  let i = 0;
  while (giaTri >= 1024 && i < donVi.length - 1) {
    giaTri /= 1024;
    i += 1;
  }
  const soChuSoLe = i === 0 || giaTri >= 10 ? 0 : 1;
  const chuSo = new Intl.NumberFormat(nn === 'en' ? 'en-US' : 'vi-VN', {
    maximumFractionDigits: soChuSoLe,
  }).format(giaTri);
  return `${chuSo} ${donVi[i]}`;
}

export const CHU_HOC_V2 = {
  vi: {
    dangTaiBaiHoc: 'Đang tải bài học',
    khongThayKhoa: 'Không tìm thấy khoá học',
    khongThayKhoaMoTa: (slug: string) =>
      `Khoá học "${slug}" không tồn tại hoặc đã bị xoá.`,
    veDanhSachKhoa: 'Về danh sách khoá học',
    veAcademy: 'Về Academy',
    matKetNoi: 'Mất kết nối',
    matKetNoiMoTa: 'Không tải được khoá học. Vui lòng kiểm tra mạng và thử lại.',
    thuLai: 'Thử lại',

    mucLuc: 'Mục lục',
    dongMucLuc: 'Đóng mục lục',
    anMucLuc: 'Ẩn mục lục',
    hienMucLuc: 'Hiện mục lục',
    tienDoKhoa: 'Tiến độ khoá học',
    phanTramHoanThanh: (pct: number) => `${pct}% hoàn thành`,
    phanTramNgan: (pct: number) => `${pct}%`,
    baiTruoc: 'Bài trước',
    baiTiep: 'Bài tiếp',
    soDoKhoaHoc: 'Sơ đồ khoá học',
    ngonNguHienThi: 'Ngôn ngữ hiển thị',
    nhanNgonNguEn: 'EN',
    nhanNgonNguVi: 'VI',
    thoatBaiHoc: 'Thoát bài học',

    noiDungKhoaHoc: 'Nội dung khoá học',
    tomTatTienDo: (xong: number, tong: number, pct: number) =>
      `${xong.toLocaleString('vi-VN')}/${tong.toLocaleString('vi-VN')} bài · ${pct}%`,
    tomTatHocThu: (thu: number) => (thu > 0 ? `${thu} bài học thử, mở ngay không cần tài khoản` : 'Đăng ký miễn phí để học'),
    baiKhoa: 'Cần tài khoản hoặc ghi danh',
    taiLieuCanTaiKhoan: 'Cần đăng nhập và ghi danh để tải:',
    taiLieuKhoaHoc: 'Tài liệu khoá học',
    loaiVideo: 'Video',
    loaiVideoThamKhao: 'Video tham khảo',
    loaiBaiDoc: 'Bài đọc',
    loaiTracNghiem: 'Trắc nghiệm',
    loaiBaiTap: 'Bài tập',
    loaiDapAn: 'Đáp án',
    loaiThucHanh: 'Thực hành',
    daXong: 'Đã xong',

    dieuHuongBai: 'Điều hướng bài học',
    nhanTruoc: 'Bài trước',
    nhanTiep: 'Bài tiếp',
    danhDauDaXong: 'Đánh dấu đã xong',
    veTrangKhoaHoc: 'Về trang khoá học',
    veKhoaHocNgan: 'Về khoá học',

    chucMungHoanThanh: 'Chúc mừng! Bạn đã hoàn thành khoá học',
    moTaChungChi:
      'Chứng nhận đã được cấp. Xem chứng nhận hoặc đổi mã giảm 10% cho khoá học tiếp theo.',
    xemChungChi: 'Xem chứng nhận',
    thieuQuizTieuDe: 'Bạn đã học đủ bài, còn thiếu quiz',
    thieuQuizMoTa: 'Chứng nhận được cấp ngay khi quiz mỗi chương từ 80%. Câu ghi "Nâng cao, ngoài đề" không tính. Làm lại bao nhiêu lần cũng được, lấy lần tốt nhất. Quiz làm trước 22/12/2026 chưa được lưu điểm, làm lại một lượt là được.',
    xemConThieu: 'Xem chương còn thiếu',
    doiMaGiam: 'Đổi mã giảm 10%',
    saoChepMa: 'Sao chép mã giảm giá',
    daSaoChepMa: 'Đã sao chép mã',
    hanDungMa: (ngay: string) => `Hạn dùng đến ${ngay} · dùng 1 lần cho khoá tiếp theo`,

    chuongSo: (so: number, ten: string) => (ten ? `Chương ${so} · ${ten}` : `Chương ${so}`),
    phutDocNhan: (phut: number) => `${phut.toLocaleString('vi-VN')}\u00a0phút đọc`,
    baiThu: (so: number, tong: number) =>
      `Bài ${so.toLocaleString('vi-VN')}/${tong.toLocaleString('vi-VN')}`,

    chuaCoPdf: 'Chưa có file PDF cho bài này.',
    ngonNguVideo: 'Ngôn ngữ video',
    sapCo: 'sắp có',
    goiYSapCo: (hint: string) => `${hint} — sắp có`,
    nguonVideo: (ten: string) => `Nguồn: ${ten}`,
    dangTaiVideo: 'Đang tải video…',
    chuyenBaiTiep: 'Chuyển sang bài tiếp theo…',
    xemTrenYoutube: 'Xem trên YouTube',

    ghiChuGiangDay: 'Ghi chú giảng dạy',
    maNguon: 'Mã nguồn',
    moTrenGithub: 'Mở trên GitHub',
    taiLieuDinhKem: 'Tài liệu đính kèm',
    luotTai: (n: number) => `${n.toLocaleString('vi-VN')} lượt tải`,
    xemTruoc: 'Xem trước',
    taiVe: 'Tải về',
    chonBaiDeBatDau: 'Chọn một bài để bắt đầu',
  },
  en: {
    dangTaiBaiHoc: 'Loading lesson',
    khongThayKhoa: 'Course not found',
    khongThayKhoaMoTa: (slug: string) =>
      `The course "${slug}" does not exist or has been removed.`,
    veDanhSachKhoa: 'Back to courses',
    veAcademy: 'Go to Academy',
    matKetNoi: 'Connection lost',
    matKetNoiMoTa:
      'Could not load the course. Please check your connection and try again.',
    thuLai: 'Try again',

    mucLuc: 'Contents',
    dongMucLuc: 'Close contents',
    anMucLuc: 'Hide contents',
    hienMucLuc: 'Show contents',
    tienDoKhoa: 'Course progress',
    phanTramHoanThanh: (pct: number) => `${pct}% complete`,
    phanTramNgan: (pct: number) => `${pct}%`,
    baiTruoc: 'Previous lesson',
    baiTiep: 'Next lesson',
    soDoKhoaHoc: 'Course map',
    ngonNguHienThi: 'Display language',
    nhanNgonNguEn: 'EN',
    nhanNgonNguVi: 'VI',
    thoatBaiHoc: 'Exit lesson',

    noiDungKhoaHoc: 'Course content',
    tomTatTienDo: (xong: number, tong: number, pct: number) =>
      `${xong.toLocaleString('en-US')}/${tong.toLocaleString('en-US')} ${
        tong === 1 ? 'lesson' : 'lessons'
      } · ${pct}%`,
    tomTatHocThu: (thu: number) => (thu > 0 ? `${thu} preview ${thu === 1 ? 'lesson' : 'lessons'}, open without an account` : 'Sign up free to start'),
    baiKhoa: 'Needs an account or enrolment',
    taiLieuCanTaiKhoan: 'Log in and enrol to download:',
    taiLieuKhoaHoc: 'Course documents',
    loaiVideo: 'Video',
    loaiVideoThamKhao: 'Reference video',
    loaiBaiDoc: 'Reading',
    loaiTracNghiem: 'Quiz',
    loaiBaiTap: 'Exercise',
    loaiDapAn: 'Solution',
    loaiThucHanh: 'Lab',
    daXong: 'Completed',

    dieuHuongBai: 'Lesson navigation',
    nhanTruoc: 'Previous',
    nhanTiep: 'Next lesson',
    danhDauDaXong: 'Mark as complete',
    veTrangKhoaHoc: 'Back to course',
    veKhoaHocNgan: 'Back to course',

    chucMungHoanThanh: 'Congratulations! You completed the course',
    moTaChungChi:
      'Your certificate has been issued. View it or redeem a 10% discount code for your next course.',
    xemChungChi: 'View certificate',
    thieuQuizTieuDe: 'All lessons done, quizzes still to pass',
    thieuQuizMoTa: 'Your certificate is issued as soon as every chapter quiz reaches 80%. Questions that start with "Beyond" and a course code are not counted. Retake them as often as you like; the best attempt counts. Scores from before 22 December 2026 were not saved, so one more attempt is all it takes.',
    xemConThieu: 'See what is left',
    doiMaGiam: 'Redeem 10% code',
    saoChepMa: 'Copy discount code',
    daSaoChepMa: 'Code copied',
    hanDungMa: (ngay: string) =>
      `Valid until ${ngay} · one-time use on your next course`,

    chuongSo: (so: number, ten: string) =>
      ten ? `Chapter ${so} · ${ten}` : `Chapter ${so}`,
    phutDocNhan: (phut: number) => `${phut.toLocaleString('en-US')}\u00a0min read`,
    baiThu: (so: number, tong: number) =>
      `Lesson ${so.toLocaleString('en-US')} of ${tong.toLocaleString('en-US')}`,

    chuaCoPdf: 'No PDF file for this lesson yet.',
    ngonNguVideo: 'Video track',
    sapCo: 'soon',
    goiYSapCo: (hint: string) => `${hint} — coming soon`,
    nguonVideo: (ten: string) => `Source: ${ten}`,
    dangTaiVideo: 'Loading video…',
    chuyenBaiTiep: 'Moving to next lesson…',
    xemTrenYoutube: 'Watch on YouTube',

    ghiChuGiangDay: 'Teaching notes',
    maNguon: 'Source code',
    moTrenGithub: 'Open on GitHub',
    taiLieuDinhKem: 'Attachments',
    luotTai: (n: number) =>
      `${n.toLocaleString('en-US')} ${n === 1 ? 'download' : 'downloads'}`,
    xemTruoc: 'Preview',
    taiVe: 'Download',
    chonBaiDeBatDau: 'Select a lesson to start',
  },
} as const;

export type BoChuHocV2 = (typeof CHU_HOC_V2)[NgonNgu];

type _KiemHocSongNgu =
  keyof (typeof CHU_HOC_V2)['vi'] extends keyof (typeof CHU_HOC_V2)['en']
    ? keyof (typeof CHU_HOC_V2)['en'] extends keyof (typeof CHU_HOC_V2)['vi']
      ? true
      : never
    : never;
const _kiemHocSongNgu: _KiemHocSongNgu = true;
void _kiemHocSongNgu;
