/**
 * Web Foundations — Chương 14: Đưa sản phẩm lên mạng (build, biến môi trường,
 * deploy, đo hiệu năng). Song ngữ EN/VI.
 * ⚠️ KHÔNG backtick trần trong content (dùng &#96;); `${` trong code escape thành \${.
 */

import { gallery, galleryGiang } from './_slides.mjs';
import { onTapBai } from './_on-tap/index.mjs';
import { baiMoc } from './_du-an/index.mjs';
import { FE, phanFE } from './_on-tap/fe.mjs';
import L144 from './s14/wf-14-4-performance.mjs';
import L143 from './s14/wf-14-3-deploy.mjs';
import L142 from './s14/wf-14-2-env-secrets.mjs';
import L141 from './s14/wf-14-1-build.mjs';

export default {
  title: 'Chapter 14 — Shipping it|||Chương 14 — Đưa sản phẩm lên mạng',
  description: 'Mã chạy trên máy bạn chưa phải là sản phẩm. Chương này đi hết quãng còn lại: dựng bản production, quản lý biến môi trường và khoá bí mật, đưa lên hosting với tên miền và HTTPS, rồi đo xem nó có thật sự nhanh không.',
  lessons: [
    /* ─────────────────── 14.0 slide bài giảng ─────────────────── */
    {
      title: '14.0 — Shipping it in 12 slides|||14.0 — Đưa lên mạng trong 12 slide',
      slug: 'wf-14-0-slides',
      type: 'DOCUMENT',
      isFreePreview: true,
      description: 'Build, biến môi trường, deploy và đo hiệu năng — 12 slide.',
      content: `
<div class="ml-en"><h2>📑 Shipping it in 12 slides</h2>
<p>Slide 5 is the one to read twice: a key in a frontend variable ships to every visitor.</p>
<p>Skim before the chapter to see what is coming, then come back afterwards to revise. If a slide still does not make sense, the lesson that teaches it is right below.</p></div>
<div class="ml-vi"><h2>📑 Đưa lên mạng trong 12 slide</h2>
<p>Slide 5 nên đọc hai lần: một cái khoá để trong biến frontend là đi tới mọi khách truy cập.</p>
<p>Lướt trước khi học chương để biết sắp học gì, rồi quay lại ôn sau. Slide nào còn chưa hiểu thì bài dạy nó nằm ngay bên dưới.</p></div>
${galleryGiang('wf-ship', [
  [1, ["Cover", "Bìa"]],
  [2, ["Chapter contents", "Nội dung chương"]],
  [3, ["The dev server and the build are TWO different programs", "Dev server và bản build là HAI chương trình"]],
  [4, ["Reading the build output", "Đọc kết quả build"]],
  [5, ["Environment variables: where real incidents start ⭐⭐", "Biến môi trường — chỗ gây sự cố thật ⭐⭐"]],
  [6, ["Change a frontend variable and you must REBUILD", "Đổi biến frontend thì phải DỰNG LẠI"]],
  [7, ["If a key leaks", "Nếu lỡ lộ khoá"]],
  [8, ["Deploying: choose the simplest thing", "Deploy — chọn thứ đơn giản nhất"]],
  [9, ["The 404 trap when you reload the page ⭐", "Bẫy 404 khi tải lại trang ⭐"]],
  [10, ["A checklist before you call it done", "Danh sách kiểm trước khi coi là xong"]],
  [11, ["Measuring performance: Core Web Vitals", "Đo hiệu năng — Core Web Vitals"]],
  [12, ["Four fixes worth doing first", "Bốn cách sửa đáng làm trước"]],
])}
`,
    },

    L141,

    L142,

    L143,

    L144,

    /* ─────────────── mốc dự án 14 (dự án xuyên suốt khoá) ─────────────── */
    baiMoc(14),

    {
      title: '14.5 — Chapter 14 quiz|||14.5 — Kiểm tra chương 14',
      slug: 'wf-14-5-quiz',
      type: 'QUIZ',
      description: 'Sáu câu về build, biến môi trường, deploy SPA và đo hiệu năng — kèm 10 câu tiếng Anh kiểu đề FE (Phần B).',
      content: `
<div class="ml-en"><p class="lead">Six questions on builds, environment variables, deploying a single-page app, and measuring performance.</p>
<h3>The chapter in four points</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Frontend env vars are public</span><span class="lz-t">baked into the bundle at build time</span><span class="lz-d">A key in REACT_APP_* ships to every visitor. Secrets belong on the server, behind a proxy route.</span></div>
<div class="lz-node"><span class="lz-k">Changing them needs a rebuild</span><span class="lz-t">a restart is not enough</span><span class="lz-d">Backend variables are the opposite — read at process start, so restarting does the job.</span></div>
<div class="lz-node"><span class="lz-k">SPAs 404 on reload</span><span class="lz-t">until the host rewrites to index.html</span><span class="lz-d">Clicking a link never asks the server; reloading does, and the path is not a real file.</span></div>
<div class="lz-node"><span class="lz-k">Measure before optimising</span><span class="lz-t">Network tab sorted by Size</span><span class="lz-d">The biggest row is usually the whole problem. Guessing costs days and changes nothing.</span></div>
</div></div>
<div class="ml-vi"><p class="lead">Sáu câu về bản dựng, biến môi trường, deploy ứng dụng một trang và đo hiệu năng.</p>
<h3>Cả chương trong bốn ý</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Biến env của frontend là CÔNG KHAI</span><span class="lz-t">nướng vào bundle lúc build</span><span class="lz-d">Một khoá trong REACT_APP_* đi tới mọi khách truy cập. Khoá bí mật thuộc về máy chủ, sau một route proxy.</span></div>
<div class="lz-node"><span class="lz-k">Đổi chúng thì phải DỰNG LẠI</span><span class="lz-t">khởi động lại là không đủ</span><span class="lz-d">Biến của backend thì ngược lại — đọc lúc tiến trình khởi động, nên restart là xong.</span></div>
<div class="lz-node"><span class="lz-k">SPA trả 404 khi tải lại</span><span class="lz-t">tới khi hosting rewrite về index.html</span><span class="lz-d">Bấm link thì không hỏi máy chủ; tải lại thì có, mà đường dẫn đó không phải file thật.</span></div>
<div class="lz-node"><span class="lz-k">Đo trước khi tối ưu</span><span class="lz-t">tab Network, sắp theo Size</span><span class="lz-d">Dòng to nhất thường là toàn bộ vấn đề. Ngồi đoán thì tốn ngày mà không đổi gì.</span></div>
</div></div>
${onTapBai('wf-14-5-quiz')}
${phanFE(14)}
`,
      quiz: {
        timeLimitSeconds: 1080,
        questions: [
          {
            question: 'Where is it safe to keep a third-party API key?|||Để khoá API của bên thứ ba ở đâu là an toàn?',
            options: [
              'On the backend server|||Trên server backend',
              'In a REACT_APP_ variable|||Trong một biến REACT_APP_',
              'In a comment in the source|||Trong một dòng chú thích ở mã nguồn',
              'In localStorage|||Trong localStorage',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'A deployed React app built with Create React App reads REACT_APP_API_URL. You change that variable and restart the server, but the browser still uses the old URL. Why?|||Ứng dụng React dùng Create React App đã deploy và đọc REACT_APP_API_URL. Bạn đổi biến rồi khởi động lại server, nhưng trình duyệt vẫn dùng URL cũ. Vì sao?',
            options: [
              'The client bundle needs rebuilding|||Bạn cần build lại mã frontend',
              'The variable name is wrong',
              'Environment variables do not work in React|||React không dùng được biến môi trường',
              'You need to clear localStorage|||Phải xoá localStorage',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'A client-rendered SPA uses history routing. Links work, but reloading /pizzas gives 404. Which host setting keeps the existing routes and lets the client router handle reloads?|||SPA dùng history routing phía client. Bấm liên kết thì được nhưng tải lại /pizzas báo 404. Cấu hình host nào giữ route hiện tại và để router phía client xử lý khi tải lại?',
            options: [
              'Serve index.html for client routes|||Trả index.html cho route phía client',
              'Generate a separate HTML file for each route|||Tạo một file HTML cho từng route',
              'Switch from React Router to links|||Bỏ React Router, dùng thẻ a thường',
              'Disable HTTPS|||Tắt HTTPS',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What does a content hash in main.a80b38e9.js enable?|||Mã băm nội dung trong tên main.a80b38e9.js giúp ích gì?',
            options: [
              'Cache each version separately|||Cache riêng từng phiên bản',
              'Hide the source code|||Ẩn mã nguồn JavaScript',
              'Making the file smaller|||Làm file nhỏ đi',
              'Block access to the source|||Chặn đọc mã nguồn',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'A page feels slow. What do you open FIRST?|||Một trang thấy chậm. Bạn mở cái gì TRƯỚC?',
            options: [
              'The Network tab, sorted by Size|||Tab Network, sắp xếp theo Size',
              'The source code of the slowest component|||Mã nguồn của component chậm nhất',
              'A rewrite in a faster framework|||Một bản viết lại bằng framework nhanh hơn',
              'The database|||Cơ sở dữ liệu',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Which metric measures things jumping around while the page loads?|||Chỉ số nào đo việc mọi thứ nhảy nhót trong lúc trang tải?',
            options: ['CLS|||CLS', 'LCP|||LCP', 'INP|||INP', 'TTFB|||TTFB'],
            correctIndex: 0,
            points: 1,
          },
          ...FE[14],
        ],
      },
    },
  ],
};
