/**
 * doc-code-cu-va-refactor/_chung.mjs — tiện ích chung của khoá "Đọc code cũ và refactor" (soạn 22/11/2026).
 *
 * Tô màu mã dùng lại bộ của khoá Spring Boot (cùng lớp CSS tok-*): java/xml/sql/bash/props/yml/out/tl/giai.
 * Viết bài song ngữ bằng MỘT hàm nhận cờ `en` rồi bọc: ml((en) => `…${en ? 'EN' : 'VI'}…`)
 *   ⇒ <div class="ml-en">…</div><div class="ml-vi">…</div> — mã và output dùng chung, chỉ lời giảng tách đôi.
 *
 * Repo lab: ./lab/legacy-thu-vien (nguồn) + ./lab/_tao-lich-su.py (dựng lịch sử git 13 commit 2016–2019).
 * Gói cho người học: python3 lab/_tao-lich-su.py lab/legacy-thu-vien /tmp/x/legacy-thu-vien && (cd /tmp/x && zip -qr legacy-thu-vien.zip legacy-thu-vien)
 * rồi đẩy lên R2 đúng đường ZIP_LAB bên dưới.
 *
 * ⚠️ Trong template literal: `${` của EL/JSP/shell viết \${ ; không backtick trần (dùng &#96;); gạch chéo ngược viết \\.
 */
export { java, xml, sql, bash, props, yml, out, tl, giai, esc, js } from '../spring-boot/_chung.mjs';

export const ZIP_LAB = 'https://media.cuongthai.com/files/courses/doc-code-cu-va-refactor/legacy-thu-vien-v2.zip';

/** Repo Node cũ (soạn 24/11/2026 cùng Chương 3): ./lab/legacy-express — API Express 4 kiểu callback, Node 14, moment, Jest 26.
 *  Gói: (cd lab && zip -qr /tmp/legacy-express-v1.zip legacy-express -x 'legacy-express/node_modules/*') rồi đẩy R2 đúng đường dưới. */
export const ZIP_EXPRESS = 'https://media.cuongthai.com/files/courses/doc-code-cu-va-refactor/legacy-express-v1.zip';

/** Lời giải Ch3–Ch9 + script dựng nền (23/12/2026): lab/loi-giai/. Gói: (cd lab && zip -qrX /tmp/legacy-loi-giai-v1.zip loi-giai).
 *  Đổi nội dung thì đẩy R2 bằng tên mới (v2…). */
export const ZIP_LOI_GIAI = 'https://media.cuongthai.com/files/courses/doc-code-cu-va-refactor/legacy-loi-giai-v1.zip';
/** Câu dẫn tải lời giải, đặt đầu mỗi khối lời giải mẫu. */
export const taiLoiGiai = (en) => `<p>${en
  ? `Download all solutions: <a href="${ZIP_LOI_GIAI}">legacy-loi-giai-v1.zip</a>. Unzip it next to the lab repositories; wherever a lesson says <code>lab/loi-giai/</code>, it means the <code>loi-giai/</code> folder in this file.`
  : `Tải trọn bộ lời giải: <a href="${ZIP_LOI_GIAI}">legacy-loi-giai-v1.zip</a>. Giải nén cạnh các repo lab; bài viết <code>lab/loi-giai/</code> ở đâu thì đó chính là thư mục <code>loi-giai/</code> trong gói này.`}</p>`;

/** Môi trường chạy thật output từ Chương 3 (máy Linux x86_64 — số đo thời gian khác Mac M1 của chương 0–2). */
export const MOI_TRUONG_3 = 'Fedora Linux x86_64 · Temurin JDK 8u504 (ảnh maven:3.9-eclipse-temurin-8, Maven 3.9.16) · Temurin JDK 17.0.19 · Tomcat 9.0.124 · MySQL 8.0.46 · Docker Engine 29.6.2 · Node 14.21.3 + Jest 26.6.3 · Testcontainers 2.0.5';

/** Môi trường đã chạy thật mọi output trong khoá (ghi ở đầu mỗi bài có output). */
export const MOI_TRUONG = 'Mac M1 (arm64) · Zulu JDK 8.0.514 · OpenJDK 21.0.9 · Maven 3.9.11 · Tomcat 9.0.124 / 10.1.62 · MySQL 8.0.46 · Docker Desktop (Engine 29) · Node 26.8.1';

/** Bọc một hàm (en) => html thành hai khối ngôn ngữ. */
export const ml = (f) => `\n<div class="ml-en">\n${f(true)}\n</div>\n<div class="ml-vi">\n${f(false)}\n</div>\n`;

/** Thẻ liên kết sang bài/khoá khác trên trang (không mở tab mới). */
export const lk = (href, ico, title, sub) => `<a class="link-card lien-ket-cheo" href="${href}">
  <span class="lc-ico">${ico}</span>
  <span class="lc-body"><span class="lc-title">${title}</span><span class="lc-sub">${sub}</span></span>
</a>`;

/** Đường dẫn tới một bài của khoá khác. */
export const bai = (khoa, slug) => `/courses/${khoa}/learn?lessonSlug=${slug}`;

/** Bảng thuật ngữ: [[gốc, nghĩa Việt, giải thích VI, giải thích EN], …] */
export const thuatNgu = (en, rows) => `<div class="kv-grid">${rows.map(([goc, viet, vi, eng]) =>
  `<div class="kv"><div class="k">${en ? goc : `${goc} (${viet})`}</div><div class="v">${en ? eng : vi}</div></div>`).join('')}</div>`;

/** Câu hỏi quiz. */
export const Q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, points: 1, explanation });
