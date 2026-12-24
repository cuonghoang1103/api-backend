/**
 * Chữ của /pro — hai ngôn ngữ (22/12/2026). Giá KHÔNG nằm ở đây: luôn lấy từ GET /pro/plans.
 * Quyền lợi: thứ tự mục phải khớp `NHOM_QUYEN` trong page.tsx (icon ở đó, chữ ở đây) — chu.test.ts kiểm hai bản cùng khung.
 */
/** `can`: chỉ là quyền lợi Pro khi điều kiện đó ĐÚNG (xem `QUYEN_HIEN_TAI`) — sai thì không hiện, không tính vào tổng. */
export type DieuKienQuyen = 'proMoThemKhoa';
export interface MucQuyen { title: string; desc: string; badge?: string; can?: DieuKienQuyen }
export interface NhomQuyen { ten: string; mo: string; items: MucQuyen[] }

const VI = {
  soDinhDang: 'vi-VN',
  trangChu: 'Trang chủ',
  quyenLoi: (n: number) => `${n} quyền lợi trên web và app desktop — trong đó có `,
  aiCodeMoTa: ', agent đọc và sửa mã ngay trên máy bạn.',
  camKet: ['Không tự động gia hạn', 'Cộng dồn khi mua tiếp', 'Dùng được ngay sau thanh toán'],
  dangTai: 'Đang tải…',
  adminTen: 'Bạn là Admin — cấp cao nhất', adminMo: 'Tài khoản admin mặc định có toàn bộ quyền Pro, không cần nhập mã.',
  dangPro: 'Bạn đang là thành viên PRO ✨', thoiHan: 'Thời hạn', camOn: 'Cảm ơn bạn đã ủng hộ!', vinhVien: 'Vĩnh viễn', den: (d: string) => `đến ${d}`,
  taiTren: 'Tải trên', sapCoTren: 'Sắp có trên', chuaPhatHanh: 'Chưa phát hành', choIphone: 'cho iPhone · iPad', choAndroid: 'cho Android',
  chayTren: ['Chạy trên ', 'app desktop', ' (macOS · Windows · Linux) — không có trên trình duyệt.'], taiApp: 'Tải app →',
  dungTerminal: ['Muốn dùng AI trong ', 'terminal', '? Cài CuongMini CLI bằng một dòng lệnh.'], caiCli: 'Cài CLI →',
  giaHan: 'Gia hạn Pro', chonGoi: 'Chọn gói', vi: 'Ví', diem: 'điểm',
  thang: (n: number) => `${n} tháng`, tenGoi: (n: number) => `Pro ${n} tháng`, dThang: 'đ/tháng', traMotLan: 'Trả một lần',
  tietKiem: (p: number) => `tiết kiệm ${p}%`, nhanTietKiem: (p: number) => `Tiết kiệm ${p}%`, phoBien: 'Phổ biến nhất', giaGoc: 'giá gốc',
  viDu: 'Ví đủ điểm', canDiem: (n: string) => `Cần ${n} điểm`,
  congThem: 'Cộng thêm', hieuLuc: 'Hiệu lực', ngay: (n: number) => `${n} ngày`,
  congDon: 'Bạn đang là Pro — số ngày này được cộng dồn vào hạn hiện tại, không thay thế.',
  viDiem: 'Ví điểm', canDangNhap: 'Cần đăng nhập', truDiem: (n: string) => `Trừ ${n} điểm`, thieuDiem: (n: string) => `Thiếu ${n} điểm`,
  tuXacNhan: 'Tự động xác nhận', chuyenKhoan: 'Chuyển khoản', adminDuyet: 'Admin duyệt',
  napThem: 'Ví chưa đủ điểm — bấm để nạp thêm.', dangXuLy: 'Đang xử lý…', giaHanNut: 'Gia hạn', nangCap: 'Nâng cấp', dangNhapMua: 'Đăng nhập để mua gói',
  quetMa: 'Quét mã để chuyển khoản', nganHang: 'Ngân hàng', soTk: 'Số tài khoản', chuTk: 'Chủ tài khoản', soTien: 'Số tiền', noiDung: 'Nội dung', chep: (x: string) => `Chép ${x}`,
  ghiDung: (x: string) => `Ghi đúng nội dung “${x}”`, sauDuyet: ' khi chuyển. Pro được kích hoạt sau khi admin xác nhận đã nhận tiền.', xong: 'Xong',
  maTieuDe: 'Kích hoạt Pro bằng mã', maGiaHan: 'Gia hạn / nhập mã khác', maMoTa: 'Nhập mã Pro do admin cấp. Chưa có mã? Liên hệ admin để được cấp.',
  viDuMa: 'VD: PRO-XXXXXXXX', maPro: 'Mã Pro', kichHoat: 'Kích hoạt', dangNhapKichHoat: 'Đăng nhập để kích hoạt',
  tb: {
    thanhToanXong: '🎉 Thanh toán thành công! Tài khoản của bạn đã lên Pro.', canDangNhap: 'Vui lòng đăng nhập trước khi mua gói.', daNangCap: (x: string) => `🎉 Đã nâng cấp ${x}!`,
    taoYeuCau: 'Đã tạo yêu cầu. Quét mã QR để chuyển khoản.', loiMua: 'Không mua được gói. Vui lòng thử lại.', loiChep: 'Trình duyệt không cho chép tự động — vui lòng chép tay.',
    nhapMa: 'Nhập mã Pro', maXong: '🎉 Chúc mừng! Tài khoản của bạn đã được nâng cấp Pro.',
    maHetPhien: 'Phiên đăng nhập chưa hợp lệ. Hãy đăng xuất rồi đăng nhập lại, sau đó nhập mã.', maSai: 'Mã không hợp lệ hoặc đã hết lượt.',
  },
  nhom: [
    { ten: 'AI Code — trên app desktop', mo: 'Thứ chỉ Pro mới mở được, và là thứ khác biệt nhất', items: [
      { title: 'Chế độ Lập trình', desc: 'Agent đọc và sửa mã ngay trên máy bạn: đọc/ghi file, grep, glob, xem git diff, commit, mở pull request.', badge: 'Chỉ Pro' },
      { title: 'Chạy lệnh & việc nền', desc: 'Agent chạy lệnh, theo dõi tiến trình nền, và giao việc cho agent phụ khi việc lớn.' },
      // ⚠️ Phải nói rõ hai giới hạn thật của key, bỏ đi là quảng cáo sai: web được ưu tiên (`canh` đóng key con khi key chính
      // chạm 70% cửa sổ 5 giờ) và mỗi key có hạn mức riêng mỗi cửa sổ (canh/han-muc.json).
      { title: 'CuongMini trên Terminal — CuongMini CLI', desc: 'Cài CuongMini CLI bằng một dòng lệnh, gõ cuongmini trong thư mục dự án — AI đọc, sửa code và chạy lệnh ngay trong terminal, không cần mở trình duyệt. Pro dùng được luôn, hạn mức chung một ví với app. Key OpenCode cũ vẫn chạy tới hết hạn; key cá nhân có hạn mức riêng theo chu kỳ và tạm nhường lượt cho web khi web tải nặng.', badge: 'Chỉ Pro' },
      { title: 'Chọn model theo việc', desc: 'Model nhẹ cho việc hằng ngày, model mạnh cho việc khó, đổi ngay giữa cuộc. Nhãn ghi rõ mức tốn của từng model.' },
    ] },
    { ten: 'Ứng dụng di động', mo: 'iOS · Android — cùng một tài khoản Pro', items: [
      { title: 'Mọi tính năng Pro trên điện thoại', desc: 'Đăng nhập cùng tài khoản là có đủ quyền Pro trên app — không phải mua riêng, không giới hạn số thiết bị.' },
    ] },
    { ten: 'Học tập', mo: 'Academy · Code Lab · phòng thi', items: [
      { title: 'Toàn bộ khoá học', desc: 'Mở mọi khoá, không cần nhập mã kích hoạt.', can: 'proMoThemKhoa' },
      { title: 'CuongMini Pro, Pro 2 và Max không giới hạn câu', desc: 'Dùng ở khung chat và ngay trong bài học: giải thích đoạn đang đọc, cho ví dụ khác, đọc ảnh và tệp. Tài khoản thường có 20 câu Pro, 20 câu Pro 2 và 10 câu Max mỗi ngày; CuongMini 3.11 ai cũng dùng được.' },
      { title: 'Hỏi CuongMini khi thi', desc: 'Trong phòng thi /exam, hỏi AI về đúng câu đang làm — giải thích vì sao sai, không chỉ đáp án.', badge: 'Ít người biết' },
      { title: 'Code Lab: AI kèm + AI giải thích', desc: 'AI kèm từng bước khi bí, và giải thích vì sao mã của bạn chạy sai thay vì chỉ báo lỗi.', badge: 'Ít người biết' },
    ] },
    { ten: 'Nghề nghiệp', mo: 'CV · phỏng vấn', items: [
      { title: 'CV Builder — toàn bộ AI', desc: 'AI chấm sâu + soi rủi ro phỏng vấn, viết lại từng dòng, phỏng vấn để lấy nội dung, cover letter, và xuất CV song ngữ Việt–Anh.' },
      { title: 'Interview Simulator — AI chấm', desc: 'Mở khoá "AI chấm" và "AI đầy đủ" khi luyện phỏng vấn, kèm nhận xét từng câu trả lời.' },
    ] },
    { ten: 'Ngoại ngữ', mo: 'My Language — 9 mục luyện', items: [
      { title: 'Gia sư AI cho mọi kỹ năng', desc: 'Hội thoại, đóng vai, chấm phát âm, chấm bài viết, chữa ngữ pháp, dịch, đọc hiểu, từ vựng và quiz do AI ra đề.' },
    ] },
    { ten: 'Đọc · nghe', mo: 'Trợ lý AI trên nội dung dài', items: [
      { title: 'Trợ lý AI đọc bài', desc: 'Ở /tech-trends: tóm tắt TL;DR, hỏi đáp về bài đang đọc, và giải thích khối mã trong bài.', badge: 'Ít người biết' },
      { title: 'Tóm tắt AI ở Voice Hub', desc: 'Nắm nội dung một tập dài trước khi quyết định nghe hết.', badge: 'Ít người biết' },
      { title: 'Trang nhạc', desc: 'Vào được /music khi trang đang mở cho gói Pro.' },
    ] },
    { ten: 'Hạn mức & nhận diện', mo: 'Sử dụng tẹt ga không lo về giá', items: [
      // ⚠️ CỐ Ý không ghi con số token cụ thể (chủ web yêu cầu 13/09/2026) — trần thật ở INTERVIEW_DAILY_TOKEN_CAP.
      { title: 'Hạn mức AI rộng rãi', desc: 'Dùng thoải mái mọi tính năng AI trên web và app — hạn mức cao hơn hẳn tài khoản thường, không phải dè chừng từng lượt hỏi.', badge: 'Tẹt ga' },
      { title: 'AI Chat bậc Pro & Max', desc: 'Dùng CuongMini Pro, Pro 2 và Max. Cả ba bậc đều đọc được ảnh và PDF bạn gửi.' },
      { title: 'Huy hiệu PRO', desc: 'Khung avatar và nhãn PRO hiện ở hồ sơ, bình luận và bảng xếp hạng.' },
    ] },
  ] as NhomQuyen[],
};

const EN: typeof VI = {
  soDinhDang: 'en-US',
  trangChu: 'Home',
  quyenLoi: (n) => `${n} benefits on the web and the desktop app — including `,
  aiCodeMoTa: ', an agent that reads and edits code right on your machine.',
  camKet: ['No automatic renewal', 'Extra purchases add up', 'Ready to use right after payment'],
  dangTai: 'Loading…',
  adminTen: 'You are an admin — the highest level', adminMo: 'Admin accounts have every Pro benefit by default; no code needed.',
  dangPro: 'You are a PRO member ✨', thoiHan: 'Valid', camOn: 'Thank you for the support!', vinhVien: 'for life', den: (d) => `until ${d}`,
  taiTren: 'Download on', sapCoTren: 'Coming soon to', chuaPhatHanh: 'Not released yet', choIphone: 'for iPhone · iPad', choAndroid: 'for Android',
  chayTren: ['Runs in the ', 'desktop app', ' (macOS · Windows · Linux) — not in the browser.'], taiApp: 'Get the app →',
  dungTerminal: ['Prefer AI in the ', 'terminal', '? Install CuongMini CLI with one command.'], caiCli: 'Get the CLI →',
  giaHan: 'Extend Pro', chonGoi: 'Choose a plan', vi: 'Wallet', diem: 'points',
  thang: (n) => `${n} month${n > 1 ? 's' : ''}`, tenGoi: (n) => `Pro · ${n} month${n > 1 ? 's' : ''}`, dThang: 'đ/month', traMotLan: 'One-time payment',
  tietKiem: (p) => `save ${p}%`, nhanTietKiem: (p) => `Save ${p}%`, phoBien: 'Most popular', giaGoc: 'base price',
  viDu: 'Enough points', canDiem: (n) => `Needs ${n} points`,
  congThem: 'Adds', hieuLuc: 'Valid for', ngay: (n) => `${n} days`,
  congDon: 'You are already Pro — these days are added to your current expiry date.',
  viDiem: 'Wallet points', canDangNhap: 'Log in first', truDiem: (n) => `Uses ${n} points`, thieuDiem: (n) => `${n} points short`,
  tuXacNhan: 'Confirmed automatically', chuyenKhoan: 'Bank transfer', adminDuyet: 'Approved by an admin',
  napThem: 'Not enough points — tap to top up.', dangXuLy: 'Working…', giaHanNut: 'Extend', nangCap: 'Upgrade', dangNhapMua: 'Log in to buy a plan',
  quetMa: 'Scan to transfer', nganHang: 'Bank', soTk: 'Account number', chuTk: 'Account holder', soTien: 'Amount', noiDung: 'Message', chep: (x) => `Copy ${x}`,
  ghiDung: (x) => `Use exactly “${x}” as the message`, sauDuyet: ' when you transfer. Pro is activated once an admin confirms the payment.', xong: 'Done',
  maTieuDe: 'Activate Pro with a code', maGiaHan: 'Extend / redeem another code', maMoTa: 'Enter the Pro code an admin gave you. No code yet? Contact the admin to get one.',
  viDuMa: 'e.g. PRO-XXXXXXXX', maPro: 'Pro code', kichHoat: 'Activate', dangNhapKichHoat: 'Log in to activate',
  tb: {
    thanhToanXong: '🎉 Payment received! Your account is now Pro.', canDangNhap: 'Please log in before buying a plan.', daNangCap: (x) => `🎉 Upgraded: ${x}!`,
    taoYeuCau: 'Request created. Scan the QR code to transfer.', loiMua: 'Could not buy the plan. Please try again.', loiChep: 'Your browser blocked copying — please copy it by hand.',
    nhapMa: 'Enter a Pro code', maXong: '🎉 Your account has been upgraded to Pro.',
    maHetPhien: 'Your session is not valid. Log out, log in again, then enter the code.', maSai: 'That code is invalid or has been used up.',
  },
  nhom: [
    { ten: 'AI Code — in the desktop app', mo: 'Pro only, and the biggest difference', items: [
      { title: 'Coding mode', desc: 'An agent that reads and edits code on your machine: read/write files, grep, glob, git diff, commit, open pull requests.', badge: 'Pro only' },
      { title: 'Commands & background jobs', desc: 'The agent runs commands, watches background processes and hands big jobs to sub-agents.' },
      { title: 'CuongMini in the terminal — CuongMini CLI', desc: 'Install CuongMini CLI with one command and type cuongmini in your project folder — the AI reads and edits code and runs commands right in the terminal. Included with Pro, sharing one allowance with the app. Older OpenCode keys keep working until they expire; personal keys have their own allowance per cycle and step aside while the site is under heavy load.', badge: 'Pro only' },
      { title: 'Pick a model for the job', desc: 'A light model for everyday work, a stronger one for hard problems, switched mid-conversation. Labels show how much each one uses.' },
    ] },
    { ten: 'Mobile apps', mo: 'iOS · Android — the same Pro account', items: [
      { title: 'Every Pro feature on your phone', desc: 'Log in with the same account and the app has your Pro benefits — nothing extra to buy, no device limit.' },
    ] },
    { ten: 'Learning', mo: 'Academy · Code Lab · exam room', items: [
      { title: 'Every course', desc: 'All courses open, no activation code.', can: 'proMoThemKhoa' },
      { title: 'Unlimited CuongMini Pro, Pro 2 and Max', desc: 'In the chat and right inside lessons: explain this passage, give another example, read images and files. Free accounts get 20 Pro, 20 Pro 2 and 10 Max questions a day; CuongMini 3.11 is open to everyone.' },
      { title: 'Ask CuongMini during exams', desc: 'In /exam, ask about the exact question you are on — why an answer is wrong, not just which one is right.', badge: 'Easy to miss' },
      { title: 'Code Lab: AI coach + AI explanations', desc: 'Step-by-step coaching when you are stuck, and an explanation of why your code fails rather than just the error.', badge: 'Easy to miss' },
    ] },
    { ten: 'Career', mo: 'CV · interviews', items: [
      { title: 'CV Builder — all AI features', desc: 'In-depth review with interview-risk checks, line-by-line rewriting, an interview that draws out your content, cover letters, and a bilingual Vietnamese–English export.' },
      { title: 'Interview Simulator — AI grading', desc: 'Unlocks “AI graded” and “Full AI” practice, with feedback on every answer.' },
    ] },
    { ten: 'Languages', mo: 'My Language — 9 practice areas', items: [
      { title: 'An AI tutor for every skill', desc: 'Conversation, role-play, pronunciation and writing feedback, grammar, translation, reading, vocabulary and AI-made quizzes.' },
    ] },
    { ten: 'Reading & listening', mo: 'An AI assistant for long content', items: [
      { title: 'AI reading assistant', desc: 'On /tech-trends: a TL;DR, questions about the article you are reading, and explanations of its code.', badge: 'Easy to miss' },
      { title: 'AI summaries in Voice Hub', desc: 'Know what a long episode covers before you decide to listen to all of it.', badge: 'Easy to miss' },
      { title: 'Music', desc: 'Open /music while it is available to Pro members.' },
    ] },
    { ten: 'Allowance & identity', mo: 'Use it freely without worrying about cost', items: [
      { title: 'A generous AI allowance', desc: 'Use every AI feature on the web and in the apps with a much higher allowance than a regular account.', badge: 'Generous' },
      { title: 'AI Chat Pro & Max', desc: 'Use CuongMini Pro, Pro 2 and Max. All three tiers can read the images and PDFs you attach.' },
      { title: 'PRO badge', desc: 'An avatar frame and PRO label on your profile, comments and leaderboards.' },
    ] },
  ],
};

export type ChuPro = typeof VI;
export const CHU_PRO: Record<'vi' | 'en', ChuPro> = { vi: VI, en: EN };

/** Nhãn thẻ gói: tiếng Việt dùng nhãn admin đặt; tiếng Anh dựng lại từ số liệu của gói (nhãn trong CSDL chỉ có tiếng Việt). */
export function nhanGoi(p: { badge: string | null; popular: boolean; savingPercent: number }, lang: 'vi' | 'en'): string | null {
  if (lang === 'vi') return p.badge;
  if (p.popular) return EN.phoBien;
  return p.savingPercent > 0 ? EN.nhanTietKiem(p.savingPercent) : null;
}

/**
 * Mặc định AN TOÀN khi chưa đọc được / đọc hỏng `GET /courses/quyen-hoc`: mọi khoá đang miễn phí cho mọi tài khoản ⇒ KHÔNG bán
 * "mở mọi khoá" như một quyền lợi Pro. Admin siết khoá ở /admin/quyen-khoa-hoc thì API trả `proMoThemKhoa: true` và mục đó tự hiện.
 */
export const QUYEN_HIEN_TAI: Record<DieuKienQuyen, boolean> = { proMoThemKhoa: false };

/** THUẦN: thân phản hồi của `GET /courses/quyen-hoc` ⇒ điều kiện quyền. Sai hình dạng ⇒ mặc định an toàn. */
export function quyenTuApi(than: unknown): Record<DieuKienQuyen, boolean> {
  const d = (than as { data?: { proMoThemKhoa?: unknown } } | null | undefined)?.data;
  return { proMoThemKhoa: d?.proMoThemKhoa === true };
}

/** Mục được phép hiện + vị trí GỐC (icon tra theo vị trí gốc). */
export function mucDangCo(g: NhomQuyen, quyen: Record<DieuKienQuyen, boolean> = QUYEN_HIEN_TAI): Array<{ muc: MucQuyen; i: number }> {
  return g.items.map((muc, i) => ({ muc, i })).filter(({ muc }) => !muc.can || quyen[muc.can]);
}
