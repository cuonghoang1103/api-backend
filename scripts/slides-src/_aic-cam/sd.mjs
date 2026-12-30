// sd.mjs — đồ dùng riêng khoá System Design (31/12/2026): chương, vài cụm sơ đồ hay lặp lại. Xuất lại cả bo.mjs.
export * from './bo.mjs'; import { T, M, bt } from './bo.mjs';
export const CH = [
  { so: 0, slug: '00-system-design-la-gi', ten: 'Mục 0 — System design thật ra là gì', en: 'What system design really is' },
  { so: 1, slug: '01-uoc-luong-va-chi-phi', ten: 'Chương 1 — Ước lượng và chi phí', en: 'Estimation and cost' },
  { so: 2, slug: '02-tu-mot-may-den-trieu-nguoi', ten: 'Chương 2 — Từ một máy chủ tới một triệu người dùng', en: 'From one server to a million users' },
  { so: 3, slug: '03-khoi-xay-dung', ten: 'Chương 3 — Các khối xây dựng và đánh đổi', en: 'Building blocks and their trade-offs' },
  { so: 4, slug: '04-rut-gon-link', ten: 'Chương 4 — Case study: rút gọn link ở quy mô lớn', en: 'URL shortener at scale' },
  { so: 5, slug: '05-rate-limiter', ten: 'Chương 5 — Case study: rate limiter phân tán', en: 'A distributed rate limiter' },
  { so: 6, slug: '06-news-feed-thong-bao', ten: 'Chương 6 — Case study: news feed và thông báo', en: 'News feed and notifications' },
  { so: 7, slug: '07-chat-va-online', ten: 'Chương 7 — Case study: chat và trạng thái online', en: 'Chat and presence' },
  { so: 8, slug: '08-thanh-toan-va-vi', ten: 'Chương 8 — Case study: thanh toán và ví', en: 'Payments and wallets' },
  { so: 9, slug: '09-dat-ve', ten: 'Chương 9 — Case study: đặt vé chống double-booking', en: 'Ticket booking without double-booking' },
  { so: 10, slug: '10-tim-kiem-goi-y-xep-hang', ten: 'Chương 10 — Case study: tìm kiếm, gợi ý và bảng xếp hạng', en: 'Search, recommendations and leaderboards' },
  { so: 11, slug: '11-media-va-video', ten: 'Chương 11 — Case study: tải lên media và phát video', en: 'Media upload and video streaming' },
  { so: 12, slug: '12-design-doc-adr', ten: 'Chương 12 — Tài liệu thiết kế, review và tiến hoá kiến trúc', en: 'Design docs, reviews and evolving architecture' },
  { so: 13, slug: '13-du-an-cuoi-khoa', ten: 'Chương 13 — Dự án cuối khoá: thiết kế LabFlow AI cho quy mô lớn', en: 'Capstone: design LabFlow AI for scale' },
];
export const Y4 = [290, 475, 660, 845], Y3 = [330, 570, 810];
/** dãy máy ứng dụng a1…an */
export const APP = (S, x, Y = Y4, o = {}) => Y.map((y, i) => S.nut(`a${i + 1}`, x, y, `App ${i + 1}`, { loai: 'app', w: 230, h: 138, c: 42, ...(o[i + 1] ?? {}) })).join('');
/** khách + load balancer */
export const CUA = (S, x = 190, xl = 580, y = 567) => S.nut('u', x, y, 'Users', { loai: 'user', w: 210 }) + S.nut('lb', xl, y, 'Load balancer', { loai: 'lb', w: 350, h: 190, c: 38 }) + S.day('u', 'lb');
export const hangT = (y, t, mm = M.xam, c = 44) => T(90, y, t, { c, a: 'start', m: mm, giua: true });
/** hình câu đoán: icon lớn trên đầu cau3 */
export const hoiH = (ic) => bt(ic, 960, 325, 200, M.cam);
