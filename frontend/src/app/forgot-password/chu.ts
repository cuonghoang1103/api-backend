/** Chữ của /forgot-password — hai ngôn ngữ (22/12/2026). */
const VI = {
  tieuDe: 'Quên mật khẩu', xong: 'Thành công!',
  moTa: {
    email: 'Nhập email để nhận mã 6 số', otp: 'Nhập mã 6 số đã gửi đến email của bạn',
    newpass: 'Tạo mật khẩu mới cho tài khoản', success: 'Mật khẩu đã được đặt lại',
  },
  emailTrong: 'Bạn chưa nhập email', emailSai: 'Email chưa đúng định dạng',
  guiMa: 'Gửi mã', dangGui: 'Đang gửi…', daGui: (e: string) => `Nếu ${e} có tài khoản, mã 6 số đã được gửi tới đó`,
  daGuiLai: 'Đã gửi lại mã', loiGui: 'Chưa gửi được mã. Bạn thử lại nhé.', loiNhieu: 'Bạn thao tác hơi nhanh. Chờ một lát rồi thử lại nhé.',
  captcha: 'Chưa xác minh được CAPTCHA. Bạn thử lại nhé.',
  khongNhan: 'Không nhận được mã?', guiLai: 'Gửi lại mã', guiLaiSau: (s: string) => `Gửi lại sau ${s}`, doiEmail: '← Đổi email khác',
  mkMoi: 'Mật khẩu mới', mkLai: 'Nhập lại mật khẩu', goiYMk: 'Ít nhất 12 ký tự',
  loiMk: {
    dai: 'Mật khẩu cần ít nhất 12 ký tự', hoa: 'Mật khẩu cần ít nhất 1 chữ hoa', thuong: 'Mật khẩu cần ít nhất 1 chữ thường',
    so: 'Mật khẩu cần ít nhất 1 chữ số', dacBiet: 'Mật khẩu cần ít nhất 1 ký tự đặc biệt', khop: 'Hai lần nhập mật khẩu chưa khớp',
  },
  datLai: 'Đặt lại mật khẩu', dangXuLy: 'Đang xử lý…',
  maSai: 'Mã không đúng hoặc đã hết hạn. Bạn nhập lại hoặc xin mã mới nhé.', mkYeu: 'Mật khẩu này dễ đoán. Bạn chọn mật khẩu khác nhé.',
  loiDatLai: 'Chưa đặt lại được mật khẩu. Bạn thử lại nhé.',
  daDatLai: 'Mật khẩu của bạn đã được đặt lại.', tuChuyen: 'Tự chuyển sang trang đăng nhập sau 3 giây…',
  dangNhapNgay: 'Đăng nhập ngay', veDangNhap: 'Về trang đăng nhập',
};
const EN: typeof VI = {
  tieuDe: 'Forgot password', xong: 'All done!',
  moTa: {
    email: 'Enter your email to receive a 6-digit code', otp: 'Enter the 6-digit code we sent to your email',
    newpass: 'Choose a new password for your account', success: 'Your password has been reset',
  },
  emailTrong: 'Enter your email', emailSai: 'That email address does not look right',
  guiMa: 'Send code', dangGui: 'Sending…', daGui: (e) => `If ${e} has an account, a 6-digit code is on its way`,
  daGuiLai: 'Code sent again', loiGui: 'Could not send the code. Please try again.', loiNhieu: 'Too many attempts. Please wait a moment and try again.',
  captcha: 'CAPTCHA verification failed. Please try again.',
  khongNhan: 'Didn’t get the code?', guiLai: 'Send again', guiLaiSau: (s) => `Send again in ${s}`, doiEmail: '← Use a different email',
  mkMoi: 'New password', mkLai: 'Confirm password', goiYMk: 'At least 12 characters',
  loiMk: {
    dai: 'Use at least 12 characters', hoa: 'Add at least 1 uppercase letter', thuong: 'Add at least 1 lowercase letter',
    so: 'Add at least 1 number', dacBiet: 'Add at least 1 special character', khop: 'The two passwords do not match',
  },
  datLai: 'Reset password', dangXuLy: 'Working…',
  maSai: 'That code is wrong or has expired. Try again or request a new one.', mkYeu: 'That password is too easy to guess. Please choose another.',
  loiDatLai: 'Could not reset the password. Please try again.',
  daDatLai: 'Your password has been reset.', tuChuyen: 'Taking you to the login page in 3 seconds…',
  dangNhapNgay: 'Log in now', veDangNhap: 'Back to login',
};
export type ChuQuenMk = typeof VI;
export const CHU_QUEN_MK: Record<'vi' | 'en', ChuQuenMk> = { vi: VI, en: EN };

/** Lỗi đầu tiên của mật khẩu mới, hoặc null. Cùng luật với `validatePasswordStrength` ở máy chủ. */
export function loiMatKhau(mk: string, lai: string): keyof ChuQuenMk['loiMk'] | null {
  if (mk.length < 12) return 'dai';
  if (!/[A-Z]/.test(mk)) return 'hoa';
  if (!/[a-z]/.test(mk)) return 'thuong';
  if (!/[0-9]/.test(mk)) return 'so';
  if (!/[^A-Za-z0-9]/.test(mk)) return 'dacBiet';
  return mk === lai ? null : 'khop';
}

/** Lỗi API ⇒ câu theo ngôn ngữ đang chọn (câu của máy chủ chỉ có tiếng Việt). Không đoán theo chữ trong câu. */
export function loiApi(t: ChuQuenMk, err: unknown, macDinh: string): { cau: string; maSai: boolean } {
  const r = (err as { response?: { status?: number; data?: { code?: string } } }).response;
  if (r?.data?.code === 'INVALID_OTP') return { cau: t.maSai, maSai: true };
  if (r?.data?.code === 'WEAK_PASSWORD') return { cau: t.mkYeu, maSai: false };
  if (r?.status === 429) return { cau: t.loiNhieu, maSai: false };
  return { cau: macDinh, maSai: false };
}
