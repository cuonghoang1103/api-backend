/**
 * Hộp "cài đúng phiên bản" cho bài mở đầu (pr-0-8) và bài cài đặt (pr-0-2). Viết 23/12/2026, một ngày sau khi Prisma 8.0.1 ra.
 * Câu báo lỗi: chạy thật 23/12/2026 trong thư mục trống (npm install prisma --save-dev; npm install @prisma/client ⇒ prisma 8.0.1 + client 7.10.1),
 * rồi cài đè bản 6.19.3 và chạy lại đường cài của bài 0.2 với PostgreSQL thật: được. Ngày hỗ trợ: https://www.prisma.io/docs/orm/release-status, đọc cùng ngày.
 * Có bản lớn mới thì sửa ở đây, và chạy scripts/kiem-lenh-cai-prisma.test.mjs.
 */
const LOI = `$ npm ls
├── @prisma/client@7.10.1
└── prisma@8.0.1
$ npx prisma init --datasource-provider postgresql
✘ [CLI.V7_FLAG] &#96;--datasource-provider&#96; on &#96;prisma init&#96; is a Prisma 7 flag and is not available in Prisma 8
$ npx prisma generate
✘ [CLI.V7_COMMAND] &#96;prisma generate&#96; is a Prisma 7 command and is not available in Prisma 8`;
const VE = `npm install --save-dev prisma@6.19.3
npm install @prisma/client@6.19.3
npx prisma -v        `;
const REL = 'https://www.prisma.io/docs/orm/release-status';

export const HOP_EN = `<div class="callout warn">
<p><strong>Install with the version number (written on 23 December 2026).</strong> Prisma 8 came out on 22 December 2026. Since then <code>npm install prisma</code> without a number gives you version 8, a different tool: it does not read <code>schema.prisma</code> and has no <code>generate</code>, <code>migrate dev</code> or <code>db push</code>. This course was run with <strong>6.19.3</strong>, so its commands carry this number.</p>
<p><strong>How to see that you have the wrong one:</strong></p>
<div class="out">${LOI}</div>
<p><strong>The way back</strong> (tried in the same folder):</p>
<pre><code class="language-bash">${VE}# must say 6.19.3 twice</code></pre>
<p><strong>And for your own new project?</strong> Version 6 has had no updates since 19 November 2026: fine for learning, not for a new product. Version 7 is supported until 22 June 2028; schema, migrations and queries are written as in this course, but the client needs a driver adapter and the address of the database moves to <code>prisma.config.ts</code>. The courses <a href="/courses/nodejs">Node.js</a> (Chapter 7) and <a href="/courses/nestjs">NestJS</a> (Chapter 6) use it. Version 8 is the current one, with new commands (<code>contract emit</code>, <code>db migrate</code>) that this course does not teach. Dates: <a href="${REL}" target="_blank" rel="noopener">Prisma, release status</a>.</p>
</div>`;

export const HOP_VI = `<div class="callout warn">
<p><strong>Cài thì ghi số phiên bản (viết ngày 23/12/2026).</strong> Prisma 8 ra ngày 22/12/2026. Từ đó, <code>npm install prisma</code> không kèm số là bạn nhận bản 8, một công cụ khác hẳn: nó không đọc <code>schema.prisma</code>, và không có <code>generate</code>, <code>migrate dev</code> hay <code>db push</code>. Khoá này chạy thật bằng <strong>6.19.3</strong>, nên các lệnh cài đều ghi số đó.</p>
<p><strong>Dấu hiệu cài nhầm:</strong></p>
<div class="out">${LOI}</div>
<p><strong>Đường quay lại</strong> (đã thử ngay trong thư mục đó):</p>
<pre><code class="language-bash">${VE}# phải thấy 6.19.3 hai lần</code></pre>
<p><strong>Còn dự án mới của riêng bạn?</strong> Bản 6 không còn được cập nhật từ 19/11/2026: để học thì được, để làm sản phẩm mới thì không nên. Bản 7 được hỗ trợ tới 22/06/2028; lược đồ, migration và truy vấn viết như trong khoá này, chỉ khác là client cần một driver adapter và địa chỉ cơ sở dữ liệu dời sang <code>prisma.config.ts</code>. Khoá <a href="/courses/nodejs">Node.js</a> (Chương 7) và <a href="/courses/nestjs">NestJS</a> (Chương 6) dùng bản này. Bản 8 là bản hiện hành, có bộ lệnh mới (<code>contract emit</code>, <code>db migrate</code>) mà khoá này không dạy. Ngày tháng lấy ở: <a href="${REL}" target="_blank" rel="noopener">Prisma, release status</a>.</p>
</div>`;
