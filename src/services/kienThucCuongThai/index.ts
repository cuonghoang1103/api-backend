/**
 * KIẾN THỨC DÙNG CHUNG về cuongthai.com + chủ trang + sản phẩm (11/12/2026, mở rộng 11/12/2026 tối cho CuongMini web).
 *
 * Một nguồn cho MỌI trợ lý trả lời người ngoài hỏi về trang: bot Messenger fanpage (`src/services/fbBot/`) và
 * CuongMini chat trên web (`ai.service.ts`, qua `chatWeb.ts`). Vì vậy chữ ở đây TRUNG LẬP: không nhắc kênh ("bạn đang
 * ở Messenger"…), không chứa lời dặn cách trả lời. Lời dặn riêng của từng kênh nằm ở prompt của kênh đó.
 *
 *   tomTatCot()       — bản cốt lõi ngắn (1.500–2.500 ký tự, test chặn), TĨNH, không chạm DB.
 *   kienThucDayDu()   — bản đầy đủ: cốt lõi + chi tiết sản phẩm + HƯỚNG DẪN NHANH (hỏi–đáp) + phần ĐỘNG (khoá học đã
 *                       xuất bản, bảng giá Pro trong DB), cache 1 giờ. DB hỏng ⇒ vẫn trả phần tĩnh (không bao giờ ném).
 *   `{ boGia: true }` — biến thể cho app iOS (App Store 3.1.1): KHÔNG có giá, cách mua/gia hạn, trang /pro, ví, shop,
 *                       kênh thanh toán nào. Chỉ còn câu "tính năng X dành cho tài khoản Pro".
 *
 * NGUỒN ĐỐI CHIẾU — mỗi dữ kiện phải có chỗ đứng trong repo; sản phẩm đổi thì sửa ở đây, đừng bịa thêm:
 *   [nav]      frontend/src/components/layout/nav/navTree.ts (menu chính: trang nào có, mô tả; `gate` = ai thấy)
 *   [sitemap]  frontend/src/lib/seo/sitemapTrang.ts (trang công khai)
 *   [about]    frontend/src/app/about/aboutProducts.ts (sản phẩm + nền tảng; app iOS CuongThai còn TestFlight)
 *   [pro]      frontend/src/app/pro/page.tsx (quyền lợi, 3 cách trả, "Không tự động gia hạn", cộng dồn, mã Pro)
 *   [vi]       frontend/src/app/wallet/page.tsx ("1 điểm = 1 đ · dùng để mua hàng trong shop và nâng cấp Pro")
 *   [ctw]      frontend/src/app/ct-work/site.ts (hoiDap — CT Work miễn phí, vai trò, mời, thùng rác, xoá TK)
 *   [ctl]      frontend/src/app/language/app/site.ts (hoiDap — miễn phí, Android, giới hạn CuongMini, Pro qua Apple)
 *   [ctl-pro]  frontend/src/app/language/app/pro/page.tsx (giá CT Language Pro)
 *   [ctc]      frontend/src/app/ct-courses/site.ts (app CT Courses iPhone/iPad; trạng thái store lấy ĐỘNG — không ghi)
 *   [auth]     frontend/src/app/(auth)/register/page.tsx (đăng ký ⇒ /verify-otp), components/auth/NutDangNhapMxh.tsx
 *              (Google · GitHub · Apple khi máy chủ bật), app/forgot-password/ForgotPasswordForm.tsx (OTP 6 số, mật
 *              khẩu ≥ 12 ký tự có hoa/thường/số/ký tự đặc biệt)
 *   [tk]       frontend/src/app/settings/account/page.tsx (tải dữ liệu .json; yêu cầu xoá có hiệu lực sau 72 giờ)
 *   [rieng]    frontend/src/app/settings/privacy/page.tsx (chặn người lạ nhắn tin, danh sách chặn)
 *   [aicode]   frontend/src/app/ai-code/AiCodeClient.tsx ("Cài extension và CLI miễn phí; AI Code dùng hạn mức … Pro
 *              hoặc key terminal (xin ở /llm-key, mua ở /shop)"), app/cli/page.tsx
 *   [exam]     frontend/src/app/exam/page.tsx ("Thi thử FE (trắc nghiệm) và PE (code / viết / nói) với đề thật …")
 *   [chinhsach] app/chinh-sach-bao-mat, chinh-sach-doi-tra, chinh-sach-thanh-toan, dieu-khoan-su-dung (chỉ dẫn link;
 *              các mốc thời gian trong [ngoặc] ở trang đổi trả CHƯA chốt ⇒ cố ý không chép)
 *   [dong]     billing.service.ts › layBangGiaPro (bảng `pro_plans`) · course.routes.ts (lọc khoá công khai)
 *
 * ⛔ Về chủ trang CHỈ dùng đúng đoạn chủ trang cho phép (11/12/2026, sửa theo phiếu 24/12/2026; chuyện kể thêm ở `tinhCach.ts`). Không thêm tuổi, nơi ở, số điện thoại, trường đang
 * học, mục tiêu cá nhân. Email hỗ trợ dưới đây chủ trang cho phép công khai.
 * ⛔ Không ghi tên model / nhà cung cấp AI (trang /pro có nhắc — trợ lý thì KHÔNG được nói, xem luật danh tính).
 */
import { logger } from '../../utils/logger.js';
import { pickLang } from '../../utils/songNgu.js';
import { dongSoLieu, laySoLieu, tongSoLieu, xepTheoKy, type SoLieuKhoa } from '../search/soLieuKhoa.js';

export const LIEN_KET = {
  trangChu: 'https://cuongthai.com',
  khoaHoc: 'https://cuongthai.com/courses',
  academy: 'https://cuongthai.com/academy',
  codeLab: 'https://cuongthai.com/code-lab',
  phongThi: 'https://cuongthai.com/exam',
  lotrinh: 'https://cuongthai.com/roadmap',
  chatAi: 'https://cuongthai.com/chat',
  pro: 'https://cuongthai.com/pro',
  gopY: 'https://cuongthai.com/gop-y',
  gioiThieu: 'https://cuongthai.com/about',
  ctWork: 'https://cuongthai.com/ct-work',
  ctWorkWeb: 'https://cuongthai.com/work',
  ctWorkMayTinh: 'https://cuongthai.com/download/ct-work',
  ctLanguage: 'https://cuongthai.com/language/app',
  ctLanguageWeb: 'https://cuongthai.com/language',
  ctLanguagePro: 'https://cuongthai.com/language/app/pro',
  ctCourses: 'https://cuongthai.com/ct-courses',
  taiApp: 'https://cuongthai.com/download',
  aiCode: 'https://cuongthai.com/ai-code',
  cli: 'https://cuongthai.com/cli',
  dangKy: 'https://cuongthai.com/register',
  dangNhap: 'https://cuongthai.com/login',
  quenMatKhau: 'https://cuongthai.com/forgot-password',
  caiDatTaiKhoan: 'https://cuongthai.com/settings/account',
  caiDatRiengTu: 'https://cuongthai.com/settings/privacy',
  chinhSachBaoMat: 'https://cuongthai.com/chinh-sach-bao-mat',
  dieuKhoan: 'https://cuongthai.com/dieu-khoan-su-dung',
  chatHoTro: 'https://cuongthai.com/messages',
  messenger: 'https://m.me/cuonghoangtech',
  fanpage: 'https://facebook.com/cuonghoangtech',
} as const;

/** Mạng xã hội của chủ trang, xác nhận 24/12/2026. Đổi địa chỉ thì chỉ sửa ở đây (web: `about/aboutCopy.ts`, `nav/navLabels.ts`). */
export const MANG_XA_HOI: ReadonlyArray<{ ten: string; en?: string; link: string }> = [
  { ten: 'YouTube', link: 'https://www.youtube.com/@CuongHoangTech' },
  { ten: 'Fanpage Cuong Hoang Tech', en: 'Cuong Hoang Tech page', link: LIEN_KET.fanpage },
  { ten: 'Facebook cá nhân', en: 'Facebook', link: 'https://www.facebook.com/CuongThaiswit/' },
  { ten: 'GitHub', link: 'https://github.com/cuonghoang1103' },
  { ten: 'LinkedIn', link: 'https://www.linkedin.com/in/cuonghoang-dev/' },
  { ten: 'Threads', link: 'https://www.threads.com/@hcg_03fu' },
  { ten: 'X', link: 'https://x.com/Hncuong311' },
];

/** Số liên hệ, cũng là Zalo: đã công khai ở chân trang, chủ trang cho phép đưa khi khách HỎI CÁCH LIÊN HỆ (24/12/2026). Không đưa vào lời dặn chung, chỉ có trong mục `lien-he`. */
export const SDT_LIEN_HE = '0399 360 938';

/** Email hỗ trợ — chủ trang cho phép công khai (11/12/2026). */
export const EMAIL_HO_TRO = 'cuongthaihnhe176322@gmail.com';

/** Kênh gặp NGƯỜI THẬT — dùng khi chuyển cho admin. */
export function kenhHoTro(): string {
  return [
    `- Chat hỗ trợ trên web: ${LIEN_KET.chatHoTro} (cần đăng nhập)`,
    `- Messenger fanpage Cuong Hoang Tech: ${LIEN_KET.messenger}`,
    `- Email: ${EMAIL_HO_TRO}`,
    `- Góp ý / báo lỗi trên web: ${LIEN_KET.gopY}`,
  ].join('\n');
}

/** Tuỳ chọn biến thể. `boGia` = bỏ MỌI giá / cách mua / kênh thanh toán (app iOS). */
export interface TuyChonKienThuc { boGia?: boolean }

/** Ghép các dòng; phần tử `false`/null bị bỏ (dòng "có giá" khi `boGia`), chuỗi rỗng giữ lại làm dòng trống. */
const ghep = (dong: Array<string | false | null | undefined>): string =>
  dong.filter((d): d is string => typeof d === 'string').join('\n');

// ─── Cốt lõi (≤ 2.500 ký tự ở bản thường — test trong fbBot.test.ts chặn) ─────────────────────────────────────────

function dungCotLoi(boGia: boolean): string {
  const L = LIEN_KET;
  return ghep([
    '# cuongthai.com — dữ kiện cốt lõi',
    '',
    '## Chủ trang',
    // ⛔ Đoạn đã duyệt — đừng thêm gì về đời tư.
    'Hoàng Nghĩa Cường (Cuong Hoang) — sinh viên Kỹ thuật phần mềm, Đại học FPT, chuyên Node.js và Spring Boot, đang hướng tới kỹ sư AI; tự xây dựng và vận hành cuongthai.com, CT Work, CT Language; fanpage Cuong Hoang Tech (' + L.fanpage + ').',
    '',
    '## cuongthai.com',
    // [about] [nav]
    `Trang của một developer, chia sẻ và cùng luyện: khoá học soạn cùng AI (lập trình, DevOps, AI) từ số 0 tới chuyên sâu, có video, lab, dự án (${L.khoaHoc}); Academy theo các môn, các ngành của Đại học FPT (${L.academy}); Code Lab chấm bài tự động (${L.codeLab}); phòng thi đề FE/PE các kỳ trước (${L.phongThi}); lộ trình (${L.lotrinh}); ngoại ngữ, luyện phỏng vấn, CV; trợ lý AI CuongMini (${L.chatAi}, VS Code/Cursor, CLI). Một tài khoản dùng chung cho web, app máy tính, CT Work, CT Language.`,
    // [pro]
    boGia
      ? 'Một số tính năng (AI trong phòng thi/Code Lab, AI cho CV/phỏng vấn, CuongMini Pro/Max không giới hạn câu) dành cho tài khoản Pro; Pro dùng chung web và app.'
      : `Gói Pro (${L.pro}): CuongMini Pro/Max không giới hạn câu, AI trong phòng thi và Code Lab, AI cho CV/phỏng vấn/ngoại ngữ; dùng chung web và app. Mua trên web bằng PayOS, chuyển khoản QR hoặc ví điểm; KHÔNG tự động gia hạn.`,
    '',
    '## Ứng dụng',
    // [about] [ctl] [ctc]
    `App máy tính macOS/Windows/Linux (${L.taiApp}). iPhone/iPad: CT Work, CT Language trên App Store. Chưa có app Android — dùng bản web.`,
    '',
    `## CT Work (${L.ctWork})`,
    // [ctw]
    `App quản lý dự án nhóm kiểu Jira: board, backlog, sprint, chat, họp, tài liệu, code GitHub/GitLab, báo cáo kiểm thử và mẫu đồ án SWP391/SWR302/SWT301 theo FPT, trợ lý AI CuongMini (chỉ đề xuất, giới hạn mỗi ngày). MIỄN PHÍ trên iPhone/iPad, web (${L.ctWorkWeb}) và app máy tính; không có gói trả phí riêng.`,
    '',
    `## CT Language (${L.ctLanguage})`,
    // [ctl] [ctl-pro]
    `App học tiếng Nhật, Trung, Anh cho người Việt từ số 0 tới JLPT, HSK, IELTS: lộ trình mỗi ngày, từ điển, dịch, podcast, thi thử, gọi thoại luyện nói với CuongMini, trò chơi học từ. MIỄN PHÍ, không quảng cáo, trên iPhone/iPad và web (${L.ctLanguageWeb}).`
      + (boGia ? '' : ' CT Language Pro tuỳ chọn: 49.000 ₫/tháng hoặc 399.000 ₫/năm, dùng thử 7 ngày.'),
    '',
    '## Hỗ trợ — gặp người thật',
    kenhHoTro(),
    boGia
      ? 'Cần người thật: lỗi/khôi phục tài khoản, hợp tác, khiếu nại.'
      : 'Cần người thật: hoàn tiền, thanh toán lỗi, lỗi/khôi phục tài khoản, hợp tác, giá đặc biệt.',
  ]);
}

// ─── Chi tiết (chỉ ở bản đầy đủ) ─────────────────────────────────────────────────────────────────────────────────

function dungChiTiet(boGia: boolean): string {
  const L = LIEN_KET;
  return ghep([
    '# Chi tiết thêm (chỉ dùng khi được hỏi)',
    '',
    '## Các trang trên cuongthai.com (đường dẫn tương đối từ https://cuongthai.com)',
    // [nav] — chỉ mục KHÔNG gate hoặc gate theo cờ đang bật; bỏ mục chỉ admin thấy (/bang-hoc, /admin).
    '- Học: /academy (môn Đại học FPT theo ngành và kỳ — slide, ghi chú, luyện đề) · /courses (khoá tự học xếp theo kỳ, từ dòng lệnh đầu tiên tới hệ thống thật) · /roadmap (lộ trình nghề: frontend, backend, DevOps, dữ liệu) · /hoc-tap (huấn luyện học kỳ: AI lập kế hoạch từng môn, báo nguy cơ trượt) · /my-courses (học tiếp) · /certificates/my (chứng nhận khi học xong khoá).',
    // [ctc] hoiDap "CT Courses có miễn phí không?". Pro có mở thêm khoá hay không là do admin đặt ⇒ nói ở phần ĐỘNG (`dongQuyenHoc`), không ghi cứng.
    `- Có tài khoản (miễn phí) là học Academy, khoá học, lộ trình và Code Lab; khoá nào có giá hoặc dành cho Pro thì thẻ khoá ghi rõ. ${boGia ? 'Tài khoản Pro' : 'Gói Pro'} nâng giới hạn AI và mở các tính năng AI chuyên sâu.`,
    '- Thi & đọc: /exam (chọn môn, thi thử FE trắc nghiệm và PE code/viết/nói với đề thật, chấm tự động và bằng AI; cần đăng nhập để làm bài) · /exam/<mã môn>, vd /exam/FER202 (đề của một môn; mỗi đề có hai lối: thi như thật, hoặc ôn cùng CuongMini với đề Anh Việt; luyện theo chương, tiến bộ) · /exam?muc=da-hoi (các câu đã hỏi CuongMini) · /books (thư viện sách) · /tu-dien-lenh (từ điển lệnh terminal Linux/macOS/Windows/git/docker/cloud) · /kham-pha (video 10–15 phút về máy tính, Internet, AI…).',
    '- Viết code: /code-lab (bài tập chấm ngay trong trình duyệt theo chương) · /algorithms (xem thuật toán chạy từng bước) · /simulation (hoạt hình REST, cache, JWT, WebSocket, Git, Docker) · /cpu-lab, /os-lab, /net-lab, /dev-lab (phòng lab trực quan; /dev-lab chạy từng bước JavaScript, SQL, Docker) · /maker-lab (robot AI tự làm) · /playground (sân chơi 3D).',
    '- Nghề nghiệp: /interview (luyện phỏng vấn kỹ thuật, đáp án mẫu, rubric, AI chấm) · /cv (CV Builder cho ngành IT) · /language (tiếng Anh, Nhật, Trung trên web: flashcard, quiz, gia sư AI).',
    '- Trợ lý AI: /chat (AI Chat với CuongMini) · /voice-mini (dán văn bản, chọn giọng, nghe) · /ai-templates (skill, agent, cấu hình MCP dựng sẵn) · /ai-code (CuongMini trong VS Code, Cursor, Windsurf…) · /cli (CuongMini CLI trong terminal) · /llm-key (lấy key cho CLI) · /kiem-tra-key (xem hạn mức key).',
    '- Làm việc: /work (CT Work) · /notes (ghi chú theo môn, chia sẻ được) · /finance (MoneyFlow — thu chi, khoản nợ).',
    '- Cộng đồng: /feed (bảng tin) · /tech-trends (blog: sự cố production thật, bài chuyên sâu, mẹo ôn thi) · /forum (thông báo từ trang) · /friends (tìm người) · /messages (tin nhắn + chat hỗ trợ) · /projects (dự án đã làm) · /repos (kho GitHub chọn lọc) · /exp-hub (ghi chép kinh nghiệm) · /hub (lưu liên kết).',
    // /music cố ý KHÔNG kể: trang chỉ mở cho một số người (cổng nhạc), gợi ý cho người không vào được là dẫn vào ngõ cụt.
    `- Giải trí: /games (trò chơi trình duyệt) · /toc-do-mang (đo tốc độ mạng).`,
    `- Về trang: /about (giới thiệu) · /about/bao-mat (dữ liệu được bảo vệ thế nào) · /about/studio, /about/nhan-du-an (hợp tác làm dự án: chọn gói, gửi yêu cầu) · /about/quy-trinh (quy trình làm dự án).`,
    boGia ? false : '- Mua sắm: /pro (gói Pro) · /shop (công cụ AI và key) · /wallet (ví điểm) · /my-orders (đơn đã mua) · /my-codes (mã và key của tôi).',
    '- Tài khoản: /dashboard · /profile · /settings (tài khoản, giao diện, thông báo, riêng tư).',
    '',
    '## CuongMini — trợ lý AI của trang',
    // [about] [aicode] · bậc chat: src/services/ai.service.ts › CHAT_MODELS + isProEffective — KHÔNG ghi tên model thật.
    '- Một trợ lý ở nhiều nơi: AI Chat trên web (/chat), agent lập trình trong VS Code/Cursor (/ai-code), CLI trong terminal (/cli), khung Ask AI trong CT Work, gia sư trong CT Language. Với code: đọc, sửa, chạy lệnh và hỏi trước khi làm.',
    '- Chọn model CuongMini (khung chat và khung hỏi trong bài học): 3.11 ai cũng dùng được, khách chưa đăng nhập hỏi ở khung chat. Đăng nhập, xác thực email: mỗi ngày 20 câu CuongMini Pro, 20 câu Pro 2, 10 câu Max, tính lại lúc 0 giờ. Tài khoản Pro: không giới hạn câu. Gửi ảnh, PDF thì dùng Pro 2 trở lên.',
    boGia
      ? '- Cài extension và CLI miễn phí; phần AI Code dùng hạn mức của tài khoản (tài khoản Pro hoặc key terminal).'
      : '- Cài extension và CLI miễn phí; phần AI Code dùng hạn mức của tài khoản — gói Pro hoặc key terminal (xin ở /llm-key, mua ở /shop).',
    '- Câu trả lời của AI có thể sai — nên đối chiếu khi cần.',
    '',
    boGia ? false : '## Gói Pro của cuongthai.com — mua trên web',
    // [pro] [vi]
    boGia ? false : ghep([
      `- Mua ở ${L.pro}: chọn gói rồi trả bằng (1) PayOS — tự động xác nhận, (2) chuyển khoản QR — ghi đúng nội dung chuyển khoản, Pro bật sau khi admin xác nhận đã nhận tiền, hoặc (3) ví điểm (1 điểm = 1 ₫, nạp ở /wallet).`,
      '- Không tự động gia hạn; mua tiếp thì số ngày được CỘNG DỒN vào hạn hiện tại; dùng được ngay sau thanh toán; mỗi tháng của gói tính 30 ngày.',
      '- Có mã Pro do admin cấp thì nhập ở ô "Kích hoạt Pro bằng mã" trên trang /pro.',
      '- Đăng nhập cùng tài khoản là có đủ quyền Pro trên app — không mua riêng, không giới hạn số thiết bị.',
      '- Pro mua TRONG app iPhone/iPad (CT Language, CT Courses) là thuê bao Apple: tự gia hạn theo kỳ, huỷ ở Cài đặt › Apple ID › Gói đăng ký (tắt ít nhất 24 giờ trước khi hết kỳ); đổi máy thì chọn Khôi phục giao dịch.',
      `- Chính sách: thanh toán ${L.trangChu}/chinh-sach-thanh-toan · đổi trả & hoàn tiền ${L.trangChu}/chinh-sach-doi-tra (nội dung số đã kích hoạt thường không hoàn tiền, trừ lỗi hệ thống không khắc phục được, đã trả mà không nhận được quyền, hoặc bị tính tiền trùng — yêu cầu hoàn tiền phải qua người thật).`,
    ]),
    boGia ? false : '',
    `## CT Work — chi tiết (${L.ctWork})`,
    // [ctw]
    '- Board/sprint theo Scrum (backlog + sprint) hoặc Kanban (làm liên tục, không sprint) — chọn lúc tạo dự án; dữ liệu đồng bộ tức thì giữa iPhone/iPad (iOS 17+), web, app máy tính; dùng chung tài khoản cuongthai.com hoặc Đăng nhập bằng Apple.',
    '- Vai trò: Admin (toàn quyền dự án, quản lý sprint), Member, Viewer (chỉ xem), Teacher (giảng viên), Client (khách). Mời người: Members & settings › Invitations — email (dùng một lần, hết hạn sau 7 ngày) hoặc link mời có số lượt và số ngày.',
    '- Giảng viên xem tiến độ: mời vai trò Teacher hoặc tạo link công khai chỉ đọc (board, backlog, báo cáo, kết quả kiểm thử).',
    '- Xoá nhầm thẻ/dự án/không gian: vào thùng rác trước, khôi phục được.',
    '- Commit GitHub hiện trên thẻ khi commit message, tên nhánh hoặc pull request chứa mã thẻ (vd SWP-12).',
    '- CuongMini trong CT Work: đọc thẻ, bình luận, tài liệu, sprint bạn được xem; muốn tạo/sửa thì chỉ hiện thẻ đề xuất, bấm Apply mới đổi. Có giới hạn mỗi ngày; bạn hoặc trưởng nhóm dự án có Pro thì cả nhóm dùng thoải mái hơn trong dự án đó.',
    '- Chat nhóm, tin 1–1, ảnh, tệp, tin thoại, GIF; thông báo email: My work › Notification settings (nhận ngay, gộp 08:00 mỗi sáng, hoặc tắt). Hướng dẫn và trợ giúp: /ct-work/huong-dan, /ct-work/tro-giup.',
    '- Xoá tài khoản trong app: Account › Delete account (xoá sau 72 giờ, huỷ được trong khoảng đó). App máy tính CT Work: /download/ct-work.',
    '',
    `## CT Language — chi tiết (${L.ctLanguage})`,
    // [ctl]
    '- Không cần tài khoản để bắt đầu; đăng nhập Apple, Google hoặc GitHub để đồng bộ với web. "Hôm nay 15 phút" xếp sẵn việc ôn/nghe/nói; dịch dùng offline sau khi tải gói ngôn ngữ; 5 trò chơi học từ.',
    '- Thi thử: JLPT N5–N3, HSK 1–4 và IELTS; ngữ pháp phủ N5–N1, HSK 1–6, A1–C1. Mới bắt đầu: tiếng Nhật từ Hiragana, tiếng Trung từ pinyin và thanh điệu, tiếng Anh từ 44 âm IPA.',
    boGia
      ? '- CuongMini: miễn phí 8 câu và 10 lượt nói mỗi ngày; tài khoản Pro được nhiều hơn.'
      : '- CuongMini: miễn phí 8 câu và 10 lượt nói mỗi ngày; Pro 80 câu/ngày và gọi thoại thoải mái. CT Language Pro mua trong app qua App Store (huỷ ở Cài đặt › Apple ID › Gói đăng ký).',
    '- Xoá tài khoản: bấm ảnh đại diện › Xoá tài khoản (hoàn tất sau 72 giờ, huỷ được). Hướng dẫn/trợ giúp: /language/app/huong-dan, /language/app/tro-giup.',
    '',
    `## CT Courses (${L.ctCourses})`,
    // [ctc] — trạng thái trên App Store lấy động ⇒ KHÔNG khẳng định đã/chưa lên store.
    '- App iPhone/iPad học IT: môn theo kỳ, khoá học từ số 0, Code Lab chấm tự động, phòng thi có đồng hồ, phỏng vấn thử với AI, vở viết tay Apple Pencil; đồng bộ tiến độ với cuongthai.com. Tình trạng trên App Store xem ở trang /ct-courses.',
  ]);
}

// ─── Hướng dẫn nhanh (hỏi–đáp) ───────────────────────────────────────────────────────────────────────────────────

function dungHuongDanNhanh(boGia: boolean): string {
  const L = LIEN_KET;
  return ghep([
    '# Hướng dẫn nhanh (hỏi – đáp)',
    // [auth]
    `- Đăng ký: ${L.dangKy} bằng email rồi nhập mã xác thực gửi qua email; hoặc bấm Google / GitHub (và Apple khi có nút). Đăng nhập: ${L.dangNhap}.`,
    `- Quên mật khẩu: ${L.quenMatKhau} → nhập email → nhập mã OTP 6 số gửi tới email → đặt mật khẩu mới (ít nhất 12 ký tự, có chữ hoa, chữ thường, chữ số, ký tự đặc biệt). Không nhận được mã: xem thư mục spam rồi bấm "Gửi lại mã". Vẫn không được: liên hệ hỗ trợ.`,
    `- Đổi mật khẩu, giao diện, thông báo, quyền riêng tư: ${L.trangChu}/settings.`,
    boGia
      ? '- Gói Pro: dành cho tài khoản Pro; quyền Pro dùng chung giữa web và app khi đăng nhập cùng tài khoản.'
      : `- Mua / gia hạn Pro: vào ${L.pro}, chọn gói, trả bằng PayOS, chuyển khoản QR (admin duyệt) hoặc ví điểm. Pro không tự gia hạn: hết hạn thì mua tiếp, số ngày cộng dồn. Thanh toán bị trừ tiền mà chưa có Pro ⇒ liên hệ hỗ trợ kèm mã đơn.`,
    `- Học khoá học: mở ${L.khoaHoc} hoặc ${L.academy}, chọn khoá, học bài (video, bài đọc, slide, lab); tiến độ lưu ở /my-courses. Chưa biết bắt đầu từ đâu: xem ${L.lotrinh}.`,
    `- Code Lab: ${L.codeLab} — chọn bộ bài, viết code ngay trong trình duyệt, "Chạy thử" xem từng ca kiểm thử, nộp bài thì chấm thêm ca ẩn; gợi ý và lời giải mở khi cần.`,
    `- Phòng thi: ${L.phongThi} — chọn môn và đề, đăng nhập để làm bài có đồng hồ, nộp xong xem điểm, lời giải và thảo luận.`,
    `- Tải app: máy tính ${L.taiApp} (macOS, Windows, Linux; tự cập nhật) · CT Work máy tính ${L.ctWorkMayTinh} · iPhone/iPad: tìm "CT Work", "CT Language" trên App Store (link ở ${L.ctWork} và ${L.ctLanguage}). Android: chưa có app, dùng web.`,
    `- Báo lỗi / góp ý: ${L.gopY} (mọi góp ý đều được đọc và trả lời), hoặc chat hỗ trợ ${L.chatHoTro}, hoặc email ${EMAIL_HO_TRO}. Nên ghi rõ trang nào, làm gì thì lỗi, ảnh chụp màn hình.`,
    `- Xoá tài khoản cuongthai.com: ${L.caiDatTaiKhoan} → "Yêu cầu xoá tài khoản" (gõ XOA để xác nhận). Tài khoản vẫn hoạt động 72 giờ để đổi ý, huỷ được bất cứ lúc nào trong 72 giờ; hết hạn thì thông tin cá nhân bị ẩn danh hoá, phiên đăng nhập và token bị thu hồi, hội thoại AI riêng bị xoá — không hoàn tác. Nên bấm "Tải xuống (.json)" để lấy bản sao dữ liệu trước.`,
    `- Quyền riêng tư: chính sách ${L.chinhSachBaoMat} (theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15) · điều khoản ${L.dieuKhoan} · tự tải dữ liệu của mình ở ${L.caiDatTaiKhoan} · chặn người lạ nhắn tin và danh sách chặn ở ${L.caiDatRiengTu}.`,
    `- Hợp tác / thuê làm dự án: ${L.trangChu}/about/nhan-du-an hoặc liên hệ email ${EMAIL_HO_TRO}.`,
  ]);
}

/** Bản cốt lõi ngắn — tĩnh, không chạm DB. `boGia` ⇒ biến thể iOS không giá/thanh toán. */
export function tomTatCot(opts: TuyChonKienThuc = {}): string {
  return dungCotLoi(!!opts.boGia);
}

// ─── Phần ĐỘNG (DB) ─────────────────────────────────────────────────────────

export interface KhoaHocTomTat { title: string; slug: string; level?: string | null; soLieu?: SoLieuKhoa }
export interface GoiPro { name: string; months: number; priceVnd: number }
export interface NguonDong {
  khoaHoc(): Promise<KhoaHocTomTat[]>;
  goiPro(): Promise<GoiPro[]>;
  /** Pro có mở thêm khoá nào lúc này không (`cheDoQuyen.ts › quyenHocCongKhai`, cùng nguồn với trang /pro). */
  proMoThemKhoa?(): Promise<boolean>;
}

/** Nguồn thật: Prisma, nạp lười (module khác import file này không kéo theo kết nối DB). */
export const nguonPrisma: NguonDong = {
  async khoaHoc() {
    // Kèm số bài, kỳ, giờ, giá của từng khoá (WEB-63). Không đọc được thì lùi về danh sách tên.
    const so = (await laySoLieu()).filter((x) => !x.hocKy);
    if (so.length) return so.map((x) => ({ title: x.ten, slug: x.slug, level: x.level, soLieu: x }));
    const { prisma } = await import('../../config/database.js');
    // Cùng bộ lọc với danh sách công khai (`course.routes.ts`): đã xuất bản, không "sắp ra mắt", không khoá riêng admin,
    // không phải môn Academy (Academy có trang riêng).
    return prisma.course.findMany({
      where: { isPublished: true, status: { notIn: ['COMING_SOON', 'ADMIN_ONLY'] }, semesterId: null },
      select: { title: true, slug: true, level: true },
      orderBy: { title: 'asc' },
      take: 150,
    });
  },
  async goiPro() {
    const { prisma } = await import('../../config/database.js');
    return prisma.proPlan.findMany({
      where: { active: true },
      select: { name: true, months: true, priceVnd: true },
      orderBy: [{ sortOrder: 'asc' }, { months: 'asc' }],
    });
  },
  async proMoThemKhoa() { return (await (await import('../course/cheDoQuyen.js')).quyenHocCongKhai()).proMoThemKhoa; },
};

const dongQuyenHoc = (moThem: boolean): string => (moThem
  ? 'Quyền học lúc này: một số khoá cần quyền riêng (tài khoản Pro, hoặc theo nhãn trên thẻ khoá); các khoá còn lại miễn phí khi có tài khoản.'
  : 'Quyền học lúc này: MỌI khoá và môn đang mở đều miễn phí khi có tài khoản. Pro không phải để mở thêm khoá, đừng nói như vậy.');

const CACHE_MS = 10 * 60 * 1000;
/** Cache theo biến thể (thường / bỏ giá). */
const cache = new Map<string, { luc: number; chu: string }>();

/** Chỉ cho test. */
export function xoaCacheKienThuc(): void { cache.clear(); }

const dongVN = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;

/** Tên lưu dạng "EN|||VI" ⇒ "EN (tiếng Việt: VI)": model cần cả hai để trả lời đúng thứ tiếng, nhưng không bao giờ được thấy dấu "|||". */
export function tenHaiTieng(s: string): string {
  const en = pickLang(s, 'en'); const vi = pickLang(s, 'vi'); return en === vi ? en : `${en} (tiếng Việt: ${vi})`;
}

export function dungPhanDong(khoa: KhoaHocTomTat[], goi: GoiPro[], opts: TuyChonKienThuc = {}): string {
  const phan: string[] = [];
  if (khoa.length) {
    phan.push(`## Khoá học đang mở trên cuongthai.com (${khoa.length} khoá; link dạng ${LIEN_KET.khoaHoc}/<slug>)`);
    const so = khoa.flatMap((k) => (k.soLieu ? [k.soLieu] : []));
    if (so.length) {
      const t = tongSoLieu(so); const n = (x: number) => x.toLocaleString('vi-VN');
      phan.push(`Tổng cộng, đúng như dòng đầu trang ${LIEN_KET.khoaHoc}: ${n(t.khoa)} khoá, ${t.ky} kỳ, ${n(t.bai)} bài, ${n(t.gio)} giờ video; ${n(t.dangSoan)} khoá còn đang soạn. Số liệu từng khoá do máy chủ vừa đọc: hỏi số bài, kỳ, giờ, giá thì trả lời thẳng bằng số này. Khoá không ghi giá là miễn phí.`);
      for (const { ky, mon } of xepTheoKy(so)) {
        phan.push(ky ? `### Kỳ ${ky.so} — ${ky.ten} (Term ${ky.so}: ${ky.tenEn})` : '### Khoá chưa xếp vào kỳ nào');
        for (const x of mon) phan.push(`- ${tenHaiTieng(x.ten)} — ${LIEN_KET.khoaHoc}/${x.slug} — ${dongSoLieu(x, { gon: true, boGia: opts.boGia })}`);
      }
    }
    for (const k of khoa) if (!k.soLieu) phan.push(`- ${tenHaiTieng(k.title)} — ${LIEN_KET.khoaHoc}/${k.slug}${k.level ? ` (${k.level})` : ''}`);
  }
  if (goi.length && !opts.boGia) {
    phan.push(`## Bảng giá gói Pro của cuongthai.com khi mua trên web (${LIEN_KET.pro}) — giá hiện hành`);
    for (const g of goi) phan.push(`- ${g.name}: ${dongVN(g.priceVnd)} cho ${g.months} tháng`);
  }
  return phan.join('\n');
}

/**
 * Bản đầy đủ = cốt lõi + chi tiết + hướng dẫn nhanh + phần động. Cache 10 phút (riêng từng biến thể). Không bao giờ ném
 * lỗi: phần động hỏng ⇒ chỉ phần tĩnh (và KHÔNG cache bản thiếu, để lượt sau thử lại).
 */
export async function kienThucDayDu(opts: { nguon?: NguonDong; now?: number; boGia?: boolean; /** Lời dặn đã có bản đồ web ⇒ không kèm danh sách khoá lần nữa. */ boKhoa?: boolean } = {}): Promise<string> {
  const now = opts.now ?? Date.now();
  const boGia = !!opts.boGia;
  const khoaCache = `${boGia ? 'boGia' : 'thuong'}${opts.boKhoa ? '-gon' : ''}`;
  const daCo = cache.get(khoaCache);
  if (!opts.nguon && daCo && now - daCo.luc < CACHE_MS) return daCo.chu;
  const nguon = opts.nguon ?? nguonPrisma;
  let dong = '';
  let ok = true;
  try {
    const [khoa, goi, moThem] = await Promise.all([opts.boKhoa ? Promise.resolve([]) : nguon.khoaHoc(), boGia ? Promise.resolve([]) : nguon.goiPro(), nguon.proMoThemKhoa?.().catch(() => null) ?? null]);
    dong = [moThem === null ? '' : dongQuyenHoc(moThem), dungPhanDong(khoa, goi, { boGia })].filter(Boolean).join('\n');
  } catch (e) {
    ok = false;
    logger.warn('kienThucCuongThai: không đọc được phần động (DB) — dùng phần tĩnh', { err: (e as Error)?.message });
  }
  const chu = [dungCotLoi(boGia), dungChiTiet(boGia), dungHuongDanNhanh(boGia), dong].filter(Boolean).join('\n\n');
  if (ok && !opts.nguon) cache.set(khoaCache, { luc: now, chu });
  return chu;
}
