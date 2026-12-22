/** Chữ của /login và /register — hai ngôn ngữ, theo ngôn ngữ web (WEB-49, 22/12/2026). */
const VI = {
  chao: 'Chào bạn quay lại', chaoPhu: 'Đăng nhập để tiếp tục với CuongThai',
  tenDangNhap: 'Tên đăng nhập', nhapTen: 'Nhập tên đăng nhập', matKhau: 'Mật khẩu', nhapMatKhau: 'Nhập mật khẩu',
  hienMk: 'Hiện mật khẩu', anMk: 'Ẩn mật khẩu', quenMk: 'Quên mật khẩu?',
  captcha: 'Chưa xác minh được CAPTCHA. Bạn thử lại nhé.',
  dangNhap: 'Đăng nhập', dangDangNhap: 'Đang đăng nhập…', hoacDangNhap: 'hoặc đăng nhập bằng',
  chuaCo: 'Chưa có tài khoản?', dangKy: 'Đăng ký', veTrangChu: 'Về trang chủ', xinChao: (t: string) => `Chào ${t}!`,
  taoTk: 'Tạo tài khoản', taoTkPhu: 'Tham gia cộng đồng CuongThai', hoTen: 'Họ tên (không bắt buộc)', viDuTen: 'Nguyễn Văn A',
  taoMk: 'Đặt một mật khẩu mạnh', mkLai: 'Nhập lại mật khẩu', dangTao: 'Đang tạo tài khoản…', hoacDangKy: 'hoặc đăng ký bằng',
  daCo: 'Đã có tài khoản?', daTao: 'Đã tạo tài khoản. Bạn mở email để xác thực nhé.',
  yeuCau: { dai: 'Ít nhất 12 ký tự', hoa: 'Có chữ hoa (A-Z)', thuong: 'Có chữ thường (a-z)', so: 'Có chữ số (0-9)', dacBiet: 'Có ký tự đặc biệt (!@#$...)' },
  loi: {
    tenTrong: 'Bạn chưa nhập tên đăng nhập', mkTrong: 'Bạn chưa nhập mật khẩu', tenNgan: 'Tên đăng nhập cần ít nhất 3 ký tự', tenDai: 'Tên đăng nhập tối đa 50 ký tự',
    tenKyTu: 'Tên đăng nhập chỉ gồm chữ không dấu, số và dấu gạch dưới', email: 'Email chưa đúng định dạng', mkDai: 'Mật khẩu cần ít nhất 12 ký tự', mkQuaDai: 'Mật khẩu tối đa 100 ký tự',
    mkHoa: 'Mật khẩu cần ít nhất 1 chữ hoa', mkThuong: 'Mật khẩu cần ít nhất 1 chữ thường', mkSo: 'Mật khẩu cần ít nhất 1 chữ số', mkDacBiet: 'Mật khẩu cần ít nhất 1 ký tự đặc biệt', mkKhop: 'Hai lần nhập mật khẩu chưa khớp',
    sai: 'Tên đăng nhập hoặc mật khẩu không đúng.', nhanh: 'Bạn thử đăng nhập quá nhiều lần. Chờ một lát rồi thử lại nhé.', chung: 'Có lỗi xảy ra. Bạn thử lại nhé.',
    chuaXacThuc: 'Email chưa được xác thực. Đang chuyển sang trang nhập mã…', khoa: 'Tài khoản của bạn đã bị khoá hoặc vô hiệu hoá. Liên hệ quản trị viên để được hỗ trợ.', trungTen: 'Tên đăng nhập này đã có người dùng.', trungEmail: 'Email này đã có tài khoản. Bạn đăng nhập hoặc lấy lại mật khẩu nhé.', oauth: 'Tài khoản này đăng nhập bằng Google, GitHub hoặc Apple. Bạn bấm nút tương ứng bên dưới nhé.',
  },
  thongBao: {
    session_expired: 'Phiên đăng nhập đã hết hạn vì lâu bạn chưa vào. Đăng nhập lại là tiếp tục đúng trang đang xem.',
    login_required: 'Bạn đăng nhập để vào khoá học nhé', not_admin: 'Bạn không có quyền truy cập trang quản trị',
    account_blocked: 'Tài khoản của bạn đã bị khoá hoặc vô hiệu hoá. Liên hệ quản trị viên để được hỗ trợ.',
  },
};
export type ChuDangNhap = typeof VI;
export type KhoaLoi = keyof ChuDangNhap['loi'];
const EN: ChuDangNhap = {
  chao: 'Welcome back', chaoPhu: 'Sign in to continue with CuongThai',
  tenDangNhap: 'Username', nhapTen: 'Enter your username', matKhau: 'Password', nhapMatKhau: 'Enter your password',
  hienMk: 'Show password', anMk: 'Hide password', quenMk: 'Forgot password?',
  captcha: 'CAPTCHA verification failed. Please try again.',
  dangNhap: 'Sign in', dangDangNhap: 'Signing in…', hoacDangNhap: 'or continue with',
  chuaCo: 'Don’t have an account?', dangKy: 'Sign up', veTrangChu: 'Back to home', xinChao: (t) => `Welcome, ${t}!`,
  taoTk: 'Create account', taoTkPhu: 'Join the CuongThai community', hoTen: 'Full name (optional)', viDuTen: 'John Doe',
  taoMk: 'Create a strong password', mkLai: 'Confirm password', dangTao: 'Creating account…', hoacDangKy: 'or sign up with',
  daCo: 'Already have an account?', daTao: 'Account created. Check your email to verify it.',
  yeuCau: { dai: 'At least 12 characters', hoa: 'An uppercase letter (A-Z)', thuong: 'A lowercase letter (a-z)', so: 'A number (0-9)', dacBiet: 'A special character (!@#$...)' },
  loi: {
    tenTrong: 'Enter your username', mkTrong: 'Enter your password', tenNgan: 'Username must be at least 3 characters', tenDai: 'Username can be at most 50 characters',
    tenKyTu: 'Username can only contain letters, numbers and underscores', email: 'That email address does not look right', mkDai: 'Password must be at least 12 characters', mkQuaDai: 'Password can be at most 100 characters',
    mkHoa: 'Add at least 1 uppercase letter', mkThuong: 'Add at least 1 lowercase letter', mkSo: 'Add at least 1 number', mkDacBiet: 'Add at least 1 special character', mkKhop: 'The two passwords do not match',
    sai: 'Incorrect username or password.', nhanh: 'Too many sign-in attempts. Please wait a moment and try again.', chung: 'Something went wrong. Please try again.',
    chuaXacThuc: 'Your email is not verified yet. Taking you to the code page…', khoa: 'Your account is blocked or disabled. Contact an administrator for help.', trungTen: 'That username is already taken.', trungEmail: 'That email already has an account. Sign in or reset your password.', oauth: 'This account signs in with Google, GitHub or Apple. Use the matching button below.',
  },
  thongBao: {
    session_expired: 'Your session expired because you were away for a while. Sign in to pick up on the same page.',
    login_required: 'Please sign in to open the course', not_admin: 'You do not have access to the admin area',
    account_blocked: 'Your account is blocked or disabled. Contact an administrator for help.',
  },
};
export const CHU_DANG_NHAP: Record<'vi' | 'en', ChuDangNhap> = { vi: VI, en: EN };

/** zod trả KHOÁ của `loi` làm message ⇒ đổi ngôn ngữ là câu lỗi đổi theo. */
export const cauLoi = (t: ChuDangNhap, khoa: string | undefined): string | undefined => (khoa ? t.loi[khoa as KhoaLoi] ?? khoa : undefined);

const THEO_MA: Record<string, KhoaLoi> = {
  INVALID_CREDENTIALS: 'sai', ACCOUNT_DISABLED: 'khoa', ACCOUNT_LOCKED: 'khoa', OAUTH_ACCOUNT: 'oauth',
  USERNAME_EXISTS: 'trungTen', EMAIL_EXISTS: 'trungEmail', EMAIL_NOT_VERIFIED: 'chuaXacThuc',
};
/** Câu của máy chủ lúc Việt lúc Anh ⇒ dịch theo mã lỗi; mã lạ thì chỉ dùng câu đó khi đúng thứ tiếng đang chọn. */
export function loiTuMayChu(t: ChuDangNhap, laVi: boolean, status: number, body: { code?: string; message?: string } | null | undefined): string {
  const khoa = body?.code ? THEO_MA[body.code] : undefined;
  if (khoa) return t.loi[khoa];
  const cau = body?.message;
  if (cau && laVi === /[^\x00-\x7f]/.test(cau)) return cau;
  if (status === 429) return t.loi.nhanh;
  if (status === 401) return t.loi.sai;
  if (status === 403) return t.loi.khoa;
  return t.loi.chung;
}
