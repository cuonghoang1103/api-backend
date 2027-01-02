/**
 * Web Foundations — khoá NỀN TẢNG của CuongThai (Courses, academyType=GENERAL).
 * Zero → đủ nền để vào Node.js và Next.js/React. Song ngữ EN/VI.
 * 16 chương (Mục 0 + Ch1-15). Sections tách theo file ./web-foundations/sNN-*.mjs.
 * Ch15 (20/11/2026) lấp chỗ trống sau đợt soát phủ: đường hiển thị, thiết kế lỗi, iterable/generator, rò rỉ bộ nhớ, ngày giờ.
 *
 * Dự án xuyên suốt khoá (21/11/2026, docs/du-an-hop-dong.md v1): `duAn` ở cấp gốc (8 đề tài, 15 mốc wf-moc-1…15 cuối mỗi
 * chương, bảo vệ wf-bao-ve-du-an) — nguồn ./web-foundations/_du-an/. Quiz chương + 10 câu tiếng Anh kiểu FE; đề cuối khoá
 * wf-final-exam 45 câu (./web-foundations/_on-tap/fe*.mjs, đáp án mã đã chạy thật).
 *
 * Seed: node scripts/course-seed.mjs --file ./content/courses/web-foundations.mjs --apply
 * Kiểm:  node scripts/course-content-check.mjs ./content/courses/web-foundations.mjs
 */
import s00 from './web-foundations/s00-intro.mjs';
import s01 from './web-foundations/s01-tools.mjs';
import s02 from './web-foundations/s02-html.mjs';
import s03 from './web-foundations/s03-css.mjs';
import s04 from './web-foundations/s04-js.mjs';
import s05 from './web-foundations/s05-js-async.mjs';
import s06 from './web-foundations/s06-http-api.mjs';
import s07 from './web-foundations/s07-auth.mjs';
import s08 from './web-foundations/s08-data-sql.mjs';
import s09 from './web-foundations/s09-typescript.mjs';
import s10 from './web-foundations/s10-thinking-debugging.mjs';
import s11 from './web-foundations/s11-js-advanced.mjs';
import s12 from './web-foundations/s12-css-advanced.mjs';
import s13 from './web-foundations/s13-testing.mjs';
import s14 from './web-foundations/s14-ship.mjs';
import s15 from './web-foundations/s15-browser-internals.mjs';
import { duAn } from './web-foundations/_du-an/index.mjs';
import { GIANG } from './web-foundations/giang/index.mjs'; // phần "học theo slide" của chương 15 đặt ngay đầu bài

export default {
  category: { slug: 'frontend', name: 'Frontend', icon: 'Layout', sortOrder: 2 },
  course: {
    slug: 'web-foundations',
    title: 'Web Programming Foundations|||Nền tảng Lập trình Web',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: true,
    // Bắt thứ tự trong CSDL khớp thứ tự FILE. Không có cờ này thì mọi bài THÊM
    // MỚI bị đẩy xuống cuối chương — bài "N.0 — Slide bài giảng" đặt ở đầu file
    // lại hiện ra SAU cả bài kiểm tra cuối chương (đo thật 19/09/2026).
    syncOrder: true,
    // Bìa: chạy TRONG container backend rồi seed lại (đừng sửa tay).
    // node -r dotenv/config scripts/course-cover.mjs --slug web-foundations --icon html5 --color E34F26 \
    //   --title "Nền tảng Web" --subtitle "Zero → sẵn sàng học Node.js & Next.js"
    // Đã upload R2 09/08 (?v=1 dính cache 404 của Cloudflare từ trước khi ảnh tồn tại → dùng ?v=2).
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/web-foundations.png?v=4',
    shortDescription: 'The bedrock every web course assumes: how the web works, the tools, HTML, CSS, JavaScript, HTTP and APIs, auth, SQL, TypeScript and how to think like a programmer — plus five advanced chapters: deep JS and CSS, testing, shipping, the browser.|||Nền móng mà mọi khoá web đều mặc định bạn đã có: web hoạt động thế nào, công cụ, HTML, CSS, JavaScript, HTTP và API, xác thực, SQL, TypeScript và cách tư duy như lập trình viên — cùng năm chương nâng cao: JS sâu, CSS sâu, kiểm thử, lên mạng, trình duyệt.',
    description: 'Khoá nền tảng do CuongThai biên soạn cho người mới hoàn toàn. Nếu bạn từng mở một khoá Node.js hay Next.js và thấy "chả hiểu gì" — thường không phải vì bạn kém, mà vì khoá đó mặc định bạn đã biết HTML/CSS/JavaScript, hiểu luồng client–server, HTTP, cookie, API… Khoá này lấp đúng khoảng trống đó: 16 chương đi từ "một trang web hiện ra thế nào" tới đủ vốn để tự tin vào các khoá chuyên sâu — mười chương nền tảng, rồi năm chương nâng cao (JavaScript sâu, CSS sâu, kiểm thử, đưa sản phẩm lên mạng, và trình duyệt cùng JavaScript chạy thật ra sao). Mỗi khái niệm đều được định nghĩa, ví von cho dễ nhớ, có ví dụ mô phỏng chạy được và video minh hoạ nhúng từ YouTube.',
    whatYouLearn: 'Hiểu một trang web đi từ URL tới màn hình thế nào (client/server, DNS, HTTP/HTTPS); dùng thành thạo bộ công cụ (terminal, VS Code, Git/GitHub, Node & npm); viết HTML có cấu trúc và CSS bố cục/responsive; nắm JavaScript cốt lõi và JS bất đồng bộ (Promise, async/await, event loop, fetch); đọc hiểu luồng HTTP và REST API (method, status, headers, JSON, query/params); hiểu cookie, session, đăng nhập/JWT, CORS và HTTPS; nắm khái niệm cơ sở dữ liệu, SQL và CRUD; đọc được TypeScript cơ bản; và tư duy lập trình — chia nhỏ vấn đề, gỡ lỗi, đọc thông báo lỗi. Bốn chương nâng cao đi tiếp: closure, this, prototype & class, Map/Set, regex và tư duy bất biến; position & stacking context, transition/animation, kiến trúc CSS và token cho chế độ sáng/tối; viết unit test và kiểm thử giao diện bằng Testing Library, giả lập mạng và chạy test trong CI; dựng bản production, quản lý biến môi trường và khoá bí mật, deploy có HTTPS, rồi đo hiệu năng bằng Core Web Vitals; cuối cùng là bên trong trình duyệt — CSS/JS chặn lần vẽ đầu và layout thrashing, thiết kế lỗi (lớp lỗi riêng, cause, finally, lưới an toàn toàn cục), iterable và generator, tìm và sửa rò rỉ bộ nhớ, ngày giờ và múi giờ không lệch một ngày.',
    requirements: 'Không cần biết lập trình từ trước — khoá bắt đầu từ số 0. Chỉ cần một máy tính (Windows, macOS hoặc Linux) nối mạng, và sự kiên nhẫn gõ theo từng ví dụ. Mọi phần mềm dùng trong khoá đều miễn phí.',
    documentsNote: 'Tài liệu tham chiếu chính: developer.mozilla.org (MDN — bách khoa toàn thư về web, chuẩn nhất) • roadmap.sh (lộ trình học trực quan) • javascript.info (JavaScript từ cơ bản tới sâu). Học xong khoá này, bước tiếp theo là khoá Node.js (backend) và Next.js & React (frontend) của CuongThai.',
  },
  sections: [
    s00,
    s01,
    s02,
    s03,
    s04,
    s05,
    s06,
    s07,
    s08,
    s09,
    s10,
    s11,
    s12,
    s13,
    s14,
    s15,
  ].map((sec) => ({ ...sec, lessons: sec.lessons.map((l) => (GIANG[l.slug] ? { ...l, content: GIANG[l.slug] + l.content } : l)) })),
  // Dự án xuyên suốt khoá — hợp đồng docs/du-an-hop-dong.md §1 (đề tài, mốc, tiêu chí tự chọn, bảo vệ).
  duAn,
};
