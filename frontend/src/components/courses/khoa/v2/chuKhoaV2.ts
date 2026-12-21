import type { NgonNgu } from '@/components/courses/chuong-trinh/chu';

const THUC_THE_TEN: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
};

/** Giải mã thực thể HTML chỉ để HIỂN THỊ dạng chuỗi thuần (React tự escape khi render). */
export function giaiMa(s: string | null | undefined): string {
  if (!s) return '';
  return s.replace(
    /&(?:#(\d{1,7})|#x([0-9a-fA-F]{1,6})|([a-zA-Z][a-zA-Z0-9]{1,30}));/g,
    (nguyen, thapPhan?: string, thapLuc?: string, ten?: string) => {
      if (thapLuc) {
        const ma = Number.parseInt(thapLuc, 16);
        if (ma === 0xa0) return ' ';
        return Number.isFinite(ma) && ma > 0 && ma <= 0x10ffff && !(ma >= 0xd800 && ma <= 0xdfff)
          ? String.fromCodePoint(ma)
          : nguyen;
      }
      if (thapPhan) {
        const ma = Number.parseInt(thapPhan, 10);
        if (ma === 160) return ' ';
        return Number.isFinite(ma) && ma > 0 && ma <= 0x10ffff && !(ma >= 0xd800 && ma <= 0xdfff)
          ? String.fromCodePoint(ma)
          : nguyen;
      }
      if (ten) {
        return THUC_THE_TEN[ten.toLowerCase()] ?? nguyen;
      }
      return nguyen;
    },
  );
}

/** "11:56" hoặc "1:02:03" cho thời lượng từng bài học video. */
export function thoiLuongVideo(giay: number, _nn?: NgonNgu): string {
  if (!giay || giay <= 0) return '';
  const t = Math.max(0, Math.round(giay));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Chỉ hiện khi ≥ 1 giờ: "32 giờ" / "32 h"; dưới 1 giờ trả chuỗi rỗng. */
export function thoiLuongGio(giay: number, nn: NgonNgu): string {
  if (!giay || giay < 3600) return '';
  const h = Math.round((giay / 3600) * 10) / 10;
  return nn === 'en' ? `${h.toLocaleString('en-US')} h` : `${h.toLocaleString('vi-VN')} giờ`;
}

/** "1 giờ 20 phút" / "1 h 20 min" hoặc "45 phút" / "45 min" cho dòng tóm tắt chương (≥ 60 giây). */
export function thoiLuongChuong(giay: number, nn: NgonNgu): string {
  if (!giay || giay < 60) return '';
  let h = Math.floor(giay / 3600);
  let m = Math.round((giay % 3600) / 60);
  if (m === 60) {
    h += 1;
    m = 0;
  }
  if (h > 0) {
    if (nn === 'en') return m > 0 ? `${h} h ${m} min` : `${h} h`;
    return m > 0 ? `${h} giờ ${m} phút` : `${h} giờ`;
  }
  return nn === 'en' ? `${m} min` : `${m} phút`;
}

const THANG_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** "12/2026" (vi) hoặc "Dec 2026" (en). */
export function thangCapNhat(iso: string | null | undefined, nn: NgonNgu): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const m = d.getUTCMonth();
  const y = d.getUTCFullYear();
  if (nn === 'en') return `${THANG_EN[m]} ${y}`;
  return `${String(m + 1).padStart(2, '0')}/${y}`;
}

const DAU_CHUONG_RE = /^(Chương|Mục|Phần|Chapter|Section|Part)\s+(\d+)\s*[—–:.-]\s*/i;

/** Tách tiền tố "Chương 1 — …", "Section 0: …" khỏi tên chương để đưa số vào ô đánh dấu. */
export function tachSoChuong(title: string): { so: number | null; ten: string } {
  const sach = title.trim();
  if (!sach) return { so: null, ten: '' };
  const m = DAU_CHUONG_RE.exec(sach);
  if (!m) return { so: null, ten: sach };
  const conLai = sach.slice(m[0].length).trim();
  if (!conLai) return { so: null, ten: sach };
  return { so: Number.parseInt(m[2], 10), ten: conLai };
}

/** "Kỳ 3" (tên học kỳ Academy trong CSDL, chỉ tiếng Việt) ⇒ số 3; tên khác ⇒ null. */
export function soKyAcademy(ten: string | null | undefined): number | null {
  const m = /^\s*(?:K[ỳy]|Học kỳ|Term|Semester)\s*(\d{1,2})\s*$/i.exec(ten ?? '');
  return m ? Number.parseInt(m[1], 10) : null;
}

/** Mô tả HTML bị mã hoá hai lần ("&amp;amp;" ⇒ hiện chữ "&amp;"): gỡ đúng MỘT lớp cho các thực thể phổ biến. */
export function goMaHoaKep(html: string): string {
  return html.replace(/&amp;(amp|lt|gt|quot|apos|nbsp|#\d+|#x[0-9a-f]+);/gi, '&$1;');
}

/** Định dạng tiền VND "499.000 ₫". */
export function dinhGiaVnd(so: number): string {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(so);
}

const NGON_NGU_DAY_VI: Record<string, string> = {
  Vietnamese: 'tiếng Việt',
  vi: 'tiếng Việt',
  English: 'tiếng Anh',
  en: 'tiếng Anh',
  Japanese: 'tiếng Nhật',
  ja: 'tiếng Nhật',
  Chinese: 'tiếng Trung',
  zh: 'tiếng Trung',
};

const NGON_NGU_DAY_EN: Record<string, string> = {
  Vietnamese: 'Vietnamese',
  vi: 'Vietnamese',
  English: 'English',
  en: 'English',
  Japanese: 'Japanese',
  ja: 'Japanese',
  Chinese: 'Chinese',
  zh: 'Chinese',
};

export const CHU_KHOA_V2 = {
  vi: {
    fptuAcademy: 'FPTU Academy',
    capNhat: (thang: string) => `Cập nhật ${thang}`,
    giaDinhTruoc: 'Khoá này giả định bạn đã biết:',
    hocNenTangTruoc: 'Học khoá nền tảng trước →',
    daCoNenTang: 'Tôi đã có nền tảng',
    canMaKichHoat: 'Cần mã kích hoạt',
    baiDaXong: (xong: number, tong: number) =>
      `${xong.toLocaleString('vi-VN')}/${tong.toLocaleString('vi-VN')} bài đã xong`,
    tiepTheo: (ten: string) => `Tiếp theo: ${ten}`,
    truyCapQuanTri: 'Truy cập quản trị — không cần đăng ký',
    muaKhoaHoc: 'Mua khoá học',
    nangCapPro: 'Xem gói Pro',
    danhChoPro: 'Dành cho tài khoản Pro',
    mienPhiToi: (ngay: string) => `Miễn phí tới ${ngay}`,
    ghiChuPayos: 'Thanh toán qua PayOS · QR / ATM / Visa',
    ghiChuGhiDanh: 'Bấm là ghi danh và vào bài đầu tiên.',
    ghiChuCanDangNhap: 'Đăng nhập để ghi danh và lưu tiến độ học.',
    coMaKichHoat: 'Có mã kích hoạt?',
    nhapMaKichHoat: 'Nhập mã kích hoạt',
    nhapLaiMaKichHoat: 'Nhập lại mã kích hoạt',
    goiYMa: 'ABC123',
    kichHoat: 'Kích hoạt',
    khoaHocGom: 'Khoá học gồm',
    gomChuongBai: (chuong: number, bai: number, sapRaMat: boolean) => {
      const phanBai = sapRaMat
        ? `${bai.toLocaleString('vi-VN')} bài dự kiến`
        : `${bai.toLocaleString('vi-VN')} bài`;
      if (chuong <= 0) return phanBai;
      const phanChuong = sapRaMat ? `${chuong} phần` : `${chuong} chương`;
      return bai > 0 ? `${phanChuong} · ${phanBai}` : phanChuong;
    },
    gomSlide: (n: number) => `${n.toLocaleString('vi-VN')} bài có slide`,
    gomQuiz: (n: number) => `${n.toLocaleString('vi-VN')} bài kiểm tra`,
    gomCodeLab: (n: number) => `${n.toLocaleString('vi-VN')} bài luyện Code Lab`,
    gomDeFE: (n: number) => `${n.toLocaleString('vi-VN')} đề thi cuối khoá`,
    gomDePE: (n: number) => `${n.toLocaleString('vi-VN')} đề thi thực hành`,
    giangDayBang: (lang: string) => `Giảng dạy bằng ${NGON_NGU_DAY_VI[lang] ?? lang}`,
    banSeHocDuocGi: 'Bạn sẽ học được gì',
    noiDungKhoaHoc: 'Nội dung khoá học',
    soDoKhoaHoc: 'Sơ đồ khoá học',
    dangKyDeHoc: 'Đăng ký để học',
    dangKyDeMoBai: 'Đăng ký khoá học để mở bài này',
    thucHanh: 'Thực hành',
    daXongBai: 'Đã xong',
    phimGioiThieu: 'Phim giới thiệu',
    phimGioiThieuNhan: 'Phim giới thiệu khoá học',
    phimChuThich: (phut: number) => `Phim giới thiệu khoá · ${phut} phút`,
    phimPhu: 'Số liệu đo thật · cảnh minh hoạ bằng AI',
    cungHocKy: (so: number) => `Cùng học kỳ ${so}`,
    nenHocTruoc: 'Nên học trước',
    thuocAcademy: 'Môn này thuộc FPTU Academy',
    xemCaChuongTrinh: 'Xem cả chương trình →',
    vietDanhGia: 'Viết đánh giá',
    khongThayMoTa: 'Khoá học này không tồn tại hoặc chưa được xuất bản.',
    loiTaiMoTa: 'Máy chủ hoặc mạng đang trục trặc. Bạn thử lại sau ít phút nhé.',
    dangTaiKhoa: 'Đang tải khoá học',
    phongLab: 'Phòng lab',
    duAnCuoiKhoa: 'Dự án cuối khoá',
    duAnMoTa: (soDeTai: number, soMoc: number) =>
      `Một dự án thật làm dần theo từng chương: ${soDeTai} đề tài gợi ý (hoặc tự chọn, AI duyệt), ${soMoc} mốc, cuối khoá bảo vệ chấm theo rubric.`,
    duAnGoiY: 'Gợi ý',
    duAnChuaChon: 'Bạn chưa chọn đề tài.',
    duAnChonDeTai: 'Chọn đề tài →',
    duAnMoc: (xong: number, tong: number) => `${xong}/${tong} mốc`,
    mocDaXong: 'Đã xong',
    mocDangLam: 'Đang làm',
    mocChuaLam: 'Chưa nộp',
    diemBaoVeCaoNhat: 'Điểm bảo vệ cao nhất',
  },
  en: {
    fptuAcademy: 'FPTU Academy',
    capNhat: (thang: string) => `Updated ${thang}`,
    giaDinhTruoc: 'This course assumes you already know:',
    hocNenTangTruoc: 'Take the foundation course first →',
    daCoNenTang: 'I have the foundation',
    canMaKichHoat: 'Activation code required',
    baiDaXong: (xong: number, tong: number) =>
      `${xong.toLocaleString('en-US')}/${tong.toLocaleString('en-US')} ${tong === 1 ? 'lesson' : 'lessons'} completed`,
    tiepTheo: (ten: string) => `Next: ${ten}`,
    truyCapQuanTri: 'Admin access — no enrolment needed',
    muaKhoaHoc: 'Buy the course',
    nangCapPro: 'See Pro',
    danhChoPro: 'For Pro accounts',
    mienPhiToi: (ngay: string) => `Free until ${ngay}`,
    ghiChuPayos: 'Pay with PayOS · QR / ATM / Visa',
    ghiChuGhiDanh: 'One click enrols you and opens the first lesson.',
    ghiChuCanDangNhap: 'Sign in to enrol and keep your progress.',
    coMaKichHoat: 'Have an activation code?',
    nhapMaKichHoat: 'Enter activation code',
    nhapLaiMaKichHoat: 'Re-enter activation code',
    goiYMa: 'ABC123',
    kichHoat: 'Activate',
    khoaHocGom: 'This course includes',
    gomChuongBai: (chuong: number, bai: number, sapRaMat: boolean) => {
      const phanBai = sapRaMat
        ? `${bai.toLocaleString('en-US')} planned ${bai === 1 ? 'lesson' : 'lessons'}`
        : `${bai.toLocaleString('en-US')} ${bai === 1 ? 'lesson' : 'lessons'}`;
      if (chuong <= 0) return phanBai;
      const phanChuong = sapRaMat
        ? `${chuong} ${chuong === 1 ? 'part' : 'parts'}`
        : `${chuong} ${chuong === 1 ? 'chapter' : 'chapters'}`;
      return bai > 0 ? `${phanChuong} · ${phanBai}` : phanChuong;
    },
    gomSlide: (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'lesson' : 'lessons'} with slides`,
    gomQuiz: (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'quiz' : 'quizzes'}`,
    gomCodeLab: (n: number) => `${n.toLocaleString('en-US')} Code Lab ${n === 1 ? 'exercise' : 'exercises'}`,
    gomDeFE: (n: number) => `${n.toLocaleString('en-US')} final ${n === 1 ? 'exam' : 'exams'}`,
    gomDePE: (n: number) => `${n.toLocaleString('en-US')} practical ${n === 1 ? 'exam' : 'exams'}`,
    giangDayBang: (lang: string) => `Taught in ${NGON_NGU_DAY_EN[lang] ?? lang}`,
    banSeHocDuocGi: "What you'll learn",
    noiDungKhoaHoc: 'Course content',
    soDoKhoaHoc: 'Course map',
    dangKyDeHoc: 'Enrol to start',
    dangKyDeMoBai: 'Enrol in the course to open this lesson',
    thucHanh: 'Lab',
    daXongBai: 'Completed',
    phimGioiThieu: 'Course film',
    phimGioiThieuNhan: 'Course introduction film',
    phimChuThich: (phut: number) => `Course film · ${phut} min`,
    phimPhu: 'Real measurements · AI-illustrated scenes',
    cungHocKy: (so: number) => `Also in term ${so}`,
    nenHocTruoc: 'Recommended first',
    thuocAcademy: 'This course is part of FPTU Academy',
    xemCaChuongTrinh: 'See the full programme →',
    vietDanhGia: 'Write a review',
    khongThayMoTa: 'This course does not exist or has not been published yet.',
    loiTaiMoTa: 'The server or your connection is having trouble. Please try again in a few minutes.',
    dangTaiKhoa: 'Loading course',
    phongLab: 'Lab',
    duAnCuoiKhoa: 'Final project',
    duAnMoTa: (soDeTai: number, soMoc: number) =>
      `One real project built chapter by chapter: ${soDeTai} suggested topics (or your own, AI-reviewed), ${soMoc} milestones, then a defence graded on a rubric.`,
    duAnGoiY: 'Suggested',
    duAnChuaChon: 'You have not chosen a topic yet.',
    duAnChonDeTai: 'Choose a topic →',
    duAnMoc: (xong: number, tong: number) =>
      `${xong}/${tong} ${tong === 1 ? 'milestone' : 'milestones'}`,
    mocDaXong: 'Done',
    mocDangLam: 'In progress',
    mocChuaLam: 'To do',
    diemBaoVeCaoNhat: 'Best defence score',
  },
} as const;

export type BoChuKhoaV2 = (typeof CHU_KHOA_V2)[NgonNgu];

type _KiemKhoaSongNgu =
  keyof (typeof CHU_KHOA_V2)['vi'] extends keyof (typeof CHU_KHOA_V2)['en']
    ? keyof (typeof CHU_KHOA_V2)['en'] extends keyof (typeof CHU_KHOA_V2)['vi']
      ? true
      : never
    : never;
const _kiemKhoaSongNgu: _KiemKhoaSongNgu = true;
void _kiemKhoaSongNgu;

