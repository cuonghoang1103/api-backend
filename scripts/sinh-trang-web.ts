/**
 * SINH DANH SÁCH TRANG CỦA WEB cho CuongMini (24/12/2026) từ menu thật và metadata thật ⇒ `src/config/trangWeb.gen.ts`.
 *
 *   npx tsx scripts/sinh-trang-web.ts          ghi lại tệp sinh
 *   npx tsx scripts/sinh-trang-web.ts --kiem   chỉ so, lệch thì thoát mã 1 (test `hoiDap.test.ts` cũng so)
 *
 * Chỉ đọc hai nguồn: `navTree.ts` và `export const metadata` của trang tĩnh. KHÔNG đọc chữ trong thân trang, nên phần "thông tin người bán" ở chân trang
 * và trang chính sách không thể lọt vào kho. Trang chỉ admin thấy, trang kỹ thuật và trang chính sách bị bỏ ở `BO`.
 * Trang không có cả menu lẫn metadata thì viết tay ở `TAY`; cố ý không đưa vào thì ghi lý do ở `BO_QUA`. Trang mới không nằm ở đâu ⇒ `trangSot()` nêu ra, `hoiDap.test.ts` đỏ.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TEP_SINH = path.join(GOC, 'src/config/trangWeb.gen.ts');
const NAV = path.join(GOC, 'frontend/src/components/layout/nav/navTree.ts'); const APP = path.join(GOC, 'frontend/src/app');
const BO = /^\/(admin|bang-hoc|music\/now-playing|creator|chinh-sach|dieu-khoan|huong-dan-mua-hang|payment|checkout|cart|oauth|offline|landing-preview|xem-thu|dang-nhap-app|kiem-tra$|links|nhung-video|verify|reset|language\/linh-vat|work\/(github-app|developer|security)|cuongmini\/gia-han|exam\/mo-phong|ielts|jp|ch$|saved|dashboard\/|tech-trends\/on-thi-jpd113)/;

export interface TrangWeb { href: string; ten: { vi: string; en: string }; mo: { vi: string; en: string }; tu: string; /** Cần đăng nhập. */ dn?: true; /** Trang mua bán: app iOS không được nhắc. */ ban?: true }
const CHUOI = `'((?:[^'\\\\]|\\\\.)*)'`; const go = (s: string) => s.replace(/\\(.)/g, '$1').replace(/\s+/g, ' ').trim();
const COVI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i; const cat = (s: string) => (s.length > 320 ? `${s.slice(0, 317).replace(/\s\S*$/, '')}…` : s);

function tuMenu(): TrangWeb[] {
  const chu = fs.readFileSync(NAV, 'utf8'); const ra: TrangWeb[] = []; const moc = [...chu.matchAll(/\{ href: '([^']+)'/g)];
  for (const [i, m] of moc.entries()) {
    const k = chu.slice(m.index, moc[i + 1]?.index ?? chu.length); const hai = (t: string) => { const x = new RegExp(`${t}: \\{ en: ${CHUOI}, vi: ${CHUOI}`).exec(k); return x ? { en: go(x[1]!), vi: go(x[2]!) } : null; };
    const gate = /gate: '(\w+)'/.exec(k)?.[1]; const ten = hai('title'); const mo = hai('desc'); const href = m[1]!; if (!ten || !mo || gate === 'admin' || gate === 'music' || TAY.some((t) => t.href === href) || BO.test(href) || !href.startsWith('/')) continue;
    ra.push({ href, ten, mo, tu: go(new RegExp(`keywords: ${CHUOI}`).exec(k)?.[1] ?? ''), ...(gate === 'auth' ? { dn: true as const } : {}), ...(gate === 'shop' || gate === 'cart' || href === '/pro' ? { ban: true as const } : {}) });
  }
  return ra;
}
function tuMetadata(): TrangWeb[] {
  const ra: TrangWeb[] = [];
  const di = (thu: string, href: string) => {
    for (const f of fs.readdirSync(thu, { withFileTypes: true })) if (f.isDirectory() && !/^[[_@]/.test(f.name)) di(path.join(thu, f.name), f.name.startsWith('(') ? href : `${href}/${f.name}`);
    if (!href || !fs.existsSync(path.join(thu, 'page.tsx')) || BO.test(href)) return;
    for (const t of ['page.tsx', 'layout.tsx']) {
      const p = path.join(thu, t); if (!fs.existsSync(p)) continue; const k = /export const metadata[^=]*= \{([\s\S]*?)\n\};?/.exec(fs.readFileSync(p, 'utf8'))?.[1]; if (!k || /index: false/.test(k)) continue;
      const M = `(?:'(?:[^'\\\\]|\\\\.)*'|"[^"]*"|\`[^\`$]*\`)`; // chuỗi viết nối bằng dấu + thì ghép đủ
      const q = (ten: string) => { const x = new RegExp(`(?:^|\\n) {2}${ten}:\\s*(?:\\{ absolute: )?(${M}(?:\\s*\\+\\s*${M})*)`).exec(k)?.[1]; return x ? go((x.match(new RegExp(M, 'g')) ?? []).map((y) => y.slice(1, -1)).join('')) : ''; };
      const ten = q('title').replace(/\s*[|·]\s*(CuongThai|cuongthai\.com).*$/i, ''); const mo = cat(q('description')); if (ten && mo) { ra.push({ href, ten: { vi: ten, en: ten }, mo: { vi: mo, en: mo }, tu: '', ...(/\/pro$/.test(href) || /₫|\bPro\b.*giá/.test(mo) ? { ban: true as const } : {}) }); return; }
    }
  };
  di(APP, ''); return ra;
}

/** Trang người dùng hay cần mà menu và metadata không có: viết tay, ngắn, đúng với trang. `dn` = cần đăng nhập. */
const T = (href: string, vi: string, en: string, moVi: string, moEn: string, dn?: true): TrangWeb => ({ href, ten: { vi, en }, mo: { vi: moVi, en: moEn }, tu: '', ...(dn ? { dn } : {}) });
const TAY: readonly TrangWeb[] = [
  T('/forum/tim-nhom/dang', 'Đăng bài tìm nhóm', 'Post a team request', 'Viết bài tìm đồng đội cho đồ án hoặc dự án riêng: chọn môn, vai cần tuyển và số người. Người khác bấm Ứng tuyển, bạn nhận hay từ chối ngay trong bài.', 'Look for teammates for a course project or your own: pick the subject, the roles and how many people. Others apply and you accept or decline on the post.', true),
  T('/music', 'Trang nhạc', 'Music', 'Thư viện nhạc, playlist và phòng nghe chung. Chủ web quyết định ai vào được, và có lúc thay đổi: mọi người, thành viên Pro, hay chỉ người được cấp riêng. Bạn cứ mở trang, chưa có quyền thì trang nói rõ; đừng khẳng định thay trang.', 'Music library, playlists and shared listening rooms. The site owner decides who can enter and that can change, so open the page to see whether your account has access.', true),
  T('/music/khong-gian', 'Không gian học và thư giãn', 'Study space', 'Cảnh và âm thanh nền để ngồi học hay thư giãn. Quyền vào theo cùng cài đặt với trang nhạc; không vào được thì các bài học cũng có tiếng nền.', 'Scenes and background sound for studying or relaxing. Access follows the same setting as the music page; lessons have background sound too.', true),
  T('/academy/tu-van-nganh', 'Tư vấn chọn ngành hẹp FPTU', 'Specialisation adviser', 'Hỏi CuongMini để chọn ngành hẹp ở Đại học FPT theo sở thích và điểm mạnh.', 'Ask CuongMini which FPT University specialisation fits you.', true),
  T('/code-lab/phong-lab', 'Phòng Lab của tôi', 'My lab rooms', 'Tự lập lộ trình thực hành: gom một nhóm bài, đặt mục tiêu số dòng mã, theo dõi tiến độ, có CuongMini kèm.', 'Build your own practice plan from a group of exercises and track progress.', true),
  T('/code-lab/phong-van', 'Luyện phỏng vấn thuật toán', 'Interview practice', 'Luyện đề thuật toán kiểu phỏng vấn, viết mã và chấm ngay trên web.', 'Interview-style algorithm problems graded in the browser.'),
  T('/code-lab/su-co', 'Sự cố và lỗi', 'Bugs and incidents', 'Người học chia sẻ lỗi thật từng gặp khi viết mã và cách gỡ.', 'Real bugs learners ran into and how they fixed them.'),
  T('/cv/review', 'Chấm CV bằng luật', 'CV review', 'Soát lỗi CV theo bộ luật, miễn phí, xem ngay; phần AI chấm sâu cần Pro.', 'Free rule-based CV review; the deeper AI review needs Pro.', true),
  T('/cv/target', 'Nhắm CV theo một công việc', 'Target a job', 'Dán mô tả công việc để xem CV đáp ứng được bao nhiêu yêu cầu, còn thiếu gì.', 'Paste a job description and see which requirements your CV covers.', true),
  T('/cv/import', 'Nhập CV có sẵn', 'Import a CV', 'Đưa CV cũ vào để khỏi gõ lại từ đầu.', 'Bring in an existing CV instead of retyping it.', true),
  T('/interview/drill', 'Ôn thẻ câu phỏng vấn sai', 'Interview flashcards', 'Mỗi ngày ôn lại các ý từng trả lời sai khi luyện phỏng vấn, theo lịch lặp lại ngắt quãng.', 'Daily spaced-repetition cards from interview answers you got wrong.', true),
  T('/interview/history', 'Lịch sử luyện phỏng vấn', 'Interview history', 'Các buổi phỏng vấn thử đã làm và điểm theo thời gian.', 'Past mock interviews and your score trend.', true),
  T('/language/notebook', 'Sổ tay ngôn ngữ', 'Language notebook', 'Lưu từ, câu, ghi chú khi học tiếng Anh, Nhật, Trung, xếp theo thư mục.', 'Save words, sentences and notes by folder while learning a language.', true),
  T('/notes/graph', 'Đồ thị ghi chú', 'Notes graph', 'Xem các ghi chú nối với nhau thế nào dưới dạng đồ thị.', 'See how your notes link to each other as a graph.', true),
  T('/work/hoc-tap', 'Lịch học và việc cá nhân', 'Study and schedule', 'Lịch gộp giờ lớp, giờ tự học, việc cá nhân và hạn thẻ dự án, chỉ mình bạn thấy.', 'A private calendar of classes, self-study, personal tasks and project deadlines.', true),
  T('/work/classes', 'Lớp học trong CT Work', 'Classes', 'Giảng viên tạo lớp, sinh viên vào lớp bằng mã hoặc link mời.', 'Teachers create classes; students join with a code or invite link.', true),
  T('/notifications', 'Tất cả thông báo', 'All notifications', 'Xem lại toàn bộ thông báo đã nhận.', 'Your full notification history.', true),
  T('/saved', 'Bài viết đã lưu', 'Saved posts', 'Các bài đăng bạn đã lưu trên bảng tin, chia theo bộ sưu tập.', 'Posts you saved from the feed, grouped in collections.', true),
  T('/settings/appearance', 'Giao diện', 'Appearance', 'Nền sáng tối, ngôn ngữ, ẩn hay hiện robot, hiệu ứng.', 'Light or dark theme, language, the robot and effects.', true),
  T('/settings/account', 'Tài khoản', 'Account settings', 'Tải dữ liệu của mình, xoá tài khoản.', 'Download your data or delete the account.', true),
  T('/settings/security', 'Bảo mật tài khoản', 'Security settings', 'Đổi mật khẩu và các mục bảo mật của tài khoản.', 'Change your password and manage account security.', true),
  T('/settings/notifications', 'Cài đặt thông báo', 'Notification settings', 'Bật tắt từng loại thông báo.', 'Turn each kind of notification on or off.', true),
  T('/settings/privacy', 'Quyền riêng tư', 'Privacy settings', 'Cho hay không cho người lạ nhắn tin, ẩn hiện lúc đang online, xem và gỡ danh sách đã chặn.', 'Allow or stop messages from strangers, show or hide your online status, and manage blocked people.', true),
  T('/settings/profile', 'Sửa hồ sơ', 'Edit profile', 'Đổi tên hiển thị, ảnh đại diện, giới thiệu.', 'Change your display name, avatar and bio.', true),
];
/** Cố ý không đưa vào danh sách; mỗi dòng một lý do. */
const BO_QUA: ReadonlyArray<readonly [RegExp, string]> = [
  [/^\/forum\/tim-nhom$/, 'chuyển hướng về /forum'],
  [/^\/$/, 'trang chủ'], [/^\/(login|register|forgot-password|verify-|reset-)/, 'có trong bản đồ (THEM) hoặc chỉ mở từ thư'], [/^\/(chinh-sach|dieu-khoan|huong-dan-mua-hang)/, 'chữ có thông tin người bán'],
  [/^\/(cart|checkout|payment|shop\/(payment-return|check-usage))/, 'bước mua hàng'], [/^\/finance\/.+/, 'phần con của /finance'], [/^\/(ct-work|ct-courses)\/.+/, 'phần con của trang giới thiệu app'],
  [/^\/(ielts|jp|ch|tech-trends\/(ielts|on-thi-jpd113)|exam\/mo-phong|long-tieng|games\/love-me|kiem-tra)$/, 'chuyển hướng sang trang khác'], [/^\/(cv\/(intake|profile|recruiter-view|xem)|code-lab\/search|projects\/search|work\/search|about\/(quy-trinh\/to-chuc|nhan-du-an\/tra-cuu))$/, 'bước nằm trong trang cha'],
  [/^\/music\/remix$/, 'cùng quyền với /music'], [/^\/work\/(teaching|connections|developer|security|github-app\/done)$/, 'cài đặt trong CT Work'], [/^\/dashboard\/cyber-tasks$/, 'phần của trang tổng quan'], [/^\/tools\/image-to-doc$/, 'đã có câu trả lời soạn sẵn riêng'],
];
const cacTrang = (thu = APP, href = ''): string[] => fs.readdirSync(thu, { withFileTypes: true }).flatMap((f) => (f.isDirectory() && !/^[[_@]/.test(f.name) ? cacTrang(path.join(thu, f.name), f.name.startsWith('(') ? href : `${href}/${f.name}`) : f.name === 'page.tsx' ? [href || '/'] : []));
/** Trang tĩnh có thật mà không nằm trong danh sách, cũng không có lý do bị bỏ. */
export function trangSot(co: ReadonlySet<string>): string[] { return [...new Set(cacTrang())].filter((h) => !co.has(h) && !BO.test(h) && !BO_QUA.some(([re]) => re.test(h))).sort(); }

export function dungTep(): string {
  const theo = new Map<string, TrangWeb>();
  for (const t of tuMenu()) { const cu = theo.get(t.href); if (cu) cu.tu = [...new Set(`${cu.tu} ${t.tu}`.split(' '))].join(' ').trim(); else theo.set(t.href, t); }
  // Trang có trong menu: giữ tên song ngữ của menu, thêm mô tả dài hơn của metadata.
  for (const t of tuMetadata()) { const cu = theo.get(t.href); if (!cu) theo.set(t.href, t); else if (t.mo.vi.length > cu.mo.vi.length + 40 && COVI.test(t.mo.vi)) cu.mo.vi = `${cu.mo.vi} ${t.mo.vi}`; }
  for (const t of TAY) if (!theo.has(t.href)) theo.set(t.href, t);
  const ds = [...theo.values()].sort((a, b) => (a.href < b.href ? -1 : 1));
  return `/* TỆP SINH TỰ ĐỘNG bằng \`npx tsx scripts/sinh-trang-web.ts\`. Đừng sửa tay: sửa menu hoặc metadata của trang rồi sinh lại. */\nexport interface TrangWeb { href: string; ten: { vi: string; en: string }; mo: { vi: string; en: string }; tu: string; dn?: true; ban?: true }\nexport const TRANG_WEB: readonly TrangWeb[] = [\n${ds.map((t) => `  ${JSON.stringify(t)},`).join('\n')}\n];\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const moi = dungTep(); const cu = fs.existsSync(TEP_SINH) ? fs.readFileSync(TEP_SINH, 'utf8') : '';
  if (process.argv.includes('--kiem')) { if (moi !== cu) { console.error('Danh sách trang đã cũ. Chạy: npx tsx scripts/sinh-trang-web.ts'); process.exit(1); } console.log('khớp'); }
  else { fs.writeFileSync(TEP_SINH, moi); console.log(`${moi.split('\n').length - 5} trang, ${moi.length} ký tự`); }
}
