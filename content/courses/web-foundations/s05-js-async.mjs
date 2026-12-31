/**
 * Web Foundations — Chương 5: JavaScript nâng cao (bất đồng bộ, event loop,
 * Promise, async/await, fetch, ES modules). Song ngữ EN/VI (.ml-en / .ml-vi,
 * số khối bằng nhau). ⚠️ KHÔNG backtick trần trong content (dùng &#96;); `${`
 * trong code escape thành \${. Câu "in ra gì" (thứ tự event loop) đã CHẠY THẬT.
 */

import { gallery, galleryGiang } from './_slides.mjs';
import L55 from './s05/wf-5-5-es-modules.mjs';
import L54 from './s05/wf-5-4-fetch-apis.mjs';
import L53 from './s05/wf-5-3-async-await.mjs';
import L52 from './s05/wf-5-2-promises.mjs';
import L51 from './s05/wf-5-1-event-loop.mjs';
import { onTapBai } from './_on-tap/index.mjs';
import { baiMoc } from './_du-an/index.mjs';
import { FE, phanFE } from './_on-tap/fe.mjs';

export default {
  title: 'Chapter 5 — Asynchronous JavaScript & modules|||Chương 5 — JavaScript bất đồng bộ & modules',
  description: 'Web đầy những việc phải chờ: tải dữ liệu từ server, đọc file, hẹn giờ. JavaScript xử lý chúng mà không "đứng hình" nhờ mô hình bất đồng bộ. Học event loop, Promise, async/await, gọi API bằng fetch, và cách chia code thành module với import/export — đúng những thứ Node.js và React dựa vào.',
  lessons: [
    /* ─────────────────────── 5.0 slide bài giảng ─────────────────────── */
    {
      title: '5.0 — Lecture slides: the whole chapter in 15 slides|||5.0 — Slide bài giảng: cả chương trong 15 slide',
      slug: 'wf-5-0-slides',
      type: 'DOCUMENT',
      isFreePreview: true,
      description: 'Bộ slide bài giảng chương 5 — event loop, Promise, async/await, fetch và ES Modules. Mã tô màu như VS Code, đánh dấu ⭐ phần sẽ gặp lại ở FER202.',
      content: `
<div class="ml-en"><h2>📑 Chapter 5 in 15 slides</h2>
<p>This is the hardest chapter of the course, so use the deck twice: skim it before you start so the vocabulary is familiar, then come back after the lessons to check that each slide now makes sense on its own.</p>
<p>Slide 4 (the event loop) and slide 8 (<code>res.ok</code>) are the two that people skip and then lose an afternoon to. Give them an extra minute.</p></div>
<div class="ml-vi"><h2>📑 Chương 5 trong 15 slide</h2>
<p>Đây là chương khó nhất của khoá, nên dùng bộ slide này hai lần: lướt trước khi học để quen từ ngữ, rồi quay lại sau khi học xong để kiểm xem mỗi slide giờ tự nó đã dễ hiểu chưa.</p>
<p>Slide 4 (event loop) và slide 8 (<code>res.ok</code>) là hai chỗ người ta hay bỏ qua rồi mất cả buổi chiều vì nó. Dành thêm một phút cho chúng.</p></div>
${galleryGiang('wf-js2', [
  [1, ['Chapter cover', 'Bìa chương']],
  [2, ['Chapter contents: seven parts', 'Nội dung chương — bảy phần']],
  [3, ['JavaScript has only ONE thread: why a page freezes', 'JavaScript chỉ có MỘT luồng — vì sao trang bị đứng hình']],
  [4, ['The event loop: call stack · Web APIs · queues', 'Event loop: call stack · Web APIs · hàng đợi']],
  [5, ['Callbacks and "callback hell"', 'Callback và "callback hell"']],
  [6, ['Promises: three states, .then / .catch / .finally', 'Promise — ba trạng thái, .then / .catch / .finally']],
  [7, ['async / await: asynchronous code that reads like synchronous ⭐', 'async / await — viết bất đồng bộ như đồng bộ ⭐']],
  [8, ['try / catch, and the res.ok trap of fetch', 'try / catch — và bẫy res.ok của fetch']],
  [9, ['fetch: GET and POST JSON ⭐⭐', 'fetch — GET và POST JSON ⭐⭐']],
  [10, ['Promise.all: in parallel instead of one by one', 'Promise.all — chạy song song thay vì tuần tự']],
  [11, 'ES Modules: export / import · default vs named ⭐'],
  [12, ['Four common asynchronous traps', 'Bốn bẫy bất đồng bộ hay gặp']],
  [13, ['Reference: where chapter 5 is used in FER202', 'Bảng đối chiếu: chương 5 dùng ở đâu trong FER202']],
  [14, ['Practice: four exercises with public APIs', 'Tự luyện — bốn bài với API công khai']],
  [15, ['Where to learn more', 'Học thêm ở đâu']],
])}
`,
    },

    /* ─────────────────────────── 5.1 ─────────────────────────── */
    L51,

    /* ─────────────────────────── 5.2 ─────────────────────────── */
    L52,

    /* ─────────────────────────── 5.3 ─────────────────────────── */
    L53,

    /* ─────────────────────────── 5.4 ─────────────────────────── */
    L54,

    /* ─────────────────────────── 5.5 ─────────────────────────── */
    L55,

    /* ─────────────────────────── 5.6 quiz ─────────────────────────── */
    /* ─────────────── mốc dự án 5 (dự án xuyên suốt khoá) ─────────────── */
    baiMoc(5),

    {
      title: '5.6 — Chapter 5 quiz|||5.6 — Kiểm tra chương 5',
      slug: 'wf-5-6-quiz',
      type: 'QUIZ',
      isFreePreview: false,
      description: 'Mười câu về event loop, Promise, async/await, fetch và ES modules — có câu thứ tự in ra đã chạy thật — kèm 10 câu tiếng Anh kiểu đề FE (Phần B).',
      content: `
<div class="ml-en"><p class="lead">Ten questions on Chapter 5: synchronous vs asynchronous, the event loop and print order, Promise states, async/await and try/catch, fetch and response.ok, and ES module import/export. The ordering answers were verified by running the code.</p>
<p class="note-ct"><strong>Now practice by doing.</strong> Async is best learned hands-on. On Code Lab, write Promises, async/await and fetch-style tasks — run your code to check the output, then mark the exercise solved yourself (automatic grading is still being built).</p>
<h3>The chapter in four points</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">One thread</span><span class="lz-t">Slow work is handed off</span><span class="lz-d">A long synchronous loop blocks clicks, timers and repaints. If a page freezes, look for a loop, not a network call.</span></div>
<div class="lz-node"><span class="lz-k">Promises settle once</span><span class="lz-t">And you must return them</span><span class="lz-d">A <code>.then</code> that forgets to return the inner promise breaks the chain silently and swallows its errors.</span></div>
<div class="lz-node"><span class="lz-k">await is sequential</span><span class="lz-t">Promise.all is not</span><span class="lz-d">Two <code>await</code>s in a row wait twice. And <code>await</code> inside <code>forEach</code> does nothing at all — use <code>for…of</code>.</span></div>
<div class="lz-node"><span class="lz-k">fetch and modules</span><span class="lz-t">Two silent traps</span><span class="lz-d"><code>fetch</code> does not reject on 404 or 500 — check <code>res.ok</code>. And modules need a real server, not <code>file://</code>.</span></div>
</div>
<p class="note-ct"><strong>Async bugs are ordering bugs.</strong> When something is <code>undefined</code> that should have a value, add a <code>console.log</code> with a label at each step and read the order they print in — it is almost never the order you assumed.</p>
<div class="link-card"><a href="/code-lab/web-foundations-practice?bai=wf-5-0-slides&khoa=web-foundations">Practice on Code Lab → Chapter 5 practice set</a></div></div>
<div class="ml-vi"><p class="lead">Mười câu cho Chương 5: đồng bộ vs bất đồng bộ, event loop và thứ tự in ra, các trạng thái Promise, async/await và try/catch, fetch và response.ok, và import/export ES module. Đáp án thứ tự đã được xác minh bằng cách chạy code.</p>
<p class="note-ct"><strong>Giờ luyện bằng cách làm.</strong> Bất đồng bộ học tốt nhất qua thực hành. Trên Code Lab, hãy viết Promise, async/await và bài kiểu fetch — chạy thử để xem kết quả, rồi tự đánh dấu đã giải (máy chấm tự động đang được làm).</p>
<h3>Cả chương trong bốn ý</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Một luồng duy nhất</span><span class="lz-t">Việc chậm được giao đi nơi khác</span><span class="lz-d">Một vòng lặp đồng bộ dài chặn cả cú bấm, bộ đếm giờ và việc vẽ lại. Trang đơ thì hãy tìm một vòng lặp, đừng tìm một lời gọi mạng.</span></div>
<div class="lz-node"><span class="lz-k">Promise chốt một lần</span><span class="lz-t">Và bạn phải return chúng</span><span class="lz-d">Một <code>.then</code> quên return cái promise bên trong sẽ làm đứt chuỗi một cách lặng lẽ và nuốt luôn lỗi của nó.</span></div>
<div class="lz-node"><span class="lz-k">await là tuần tự</span><span class="lz-t">Promise.all thì không</span><span class="lz-d">Hai <code>await</code> liền nhau là chờ hai lần. Và <code>await</code> trong <code>forEach</code> thì chẳng làm gì cả — hãy dùng <code>for…of</code>.</span></div>
<div class="lz-node"><span class="lz-k">fetch và module</span><span class="lz-t">Hai cái bẫy lặng lẽ</span><span class="lz-d"><code>fetch</code> không từ chối khi gặp 404 hay 500 — hãy kiểm <code>res.ok</code>. Và module cần một máy chủ thật, không phải <code>file://</code>.</span></div>
</div>
<p class="note-ct"><strong>Lỗi bất đồng bộ là lỗi thứ tự.</strong> Khi một thứ đang là <code>undefined</code> mà lẽ ra phải có giá trị, hãy thêm một <code>console.log</code> có nhãn ở từng bước rồi đọc thứ tự chúng in ra — nó gần như chẳng bao giờ là thứ tự bạn đã giả định.</p>
<div class="link-card"><a href="/code-lab/web-foundations-practice?bai=wf-5-0-slides&khoa=web-foundations">Luyện tập ở Code Lab → bộ đề Chương 5</a></div></div>
${onTapBai('wf-5-6-quiz')}
${phanFE(5)}
`,
      quiz: {
        timeLimitSeconds: 1320,
        questions: [
          {
            question: 'How can JavaScript handle another event while waiting for a network request?|||JavaScript xử lý sự kiện khác thế nào khi đang chờ request mạng?',
            options: [
              'The event loop runs ready callbacks|||Event loop chạy callback đã sẵn sàng',
              'It creates a new thread for each task|||Nó tạo một luồng mới cho mỗi tác vụ',
              'It pauses the whole program until done|||Nó tạm dừng cả chương trình tới khi xong',
              'It runs everything at random|||Nó chạy mọi thứ ngẫu nhiên',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What does this print?  console.log("start"); setTimeout(() => console.log("timeout"), 0); console.log("end");|||Đoạn này in ra gì?  console.log("start"); setTimeout(() => console.log("timeout"), 0); console.log("end");',
            options: [
              'start, end, timeout|||start, end, timeout',
              'start, timeout, end|||start, timeout, end',
              'timeout, start, end|||timeout, start, end',
              'start, end|||start, end',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'A Promise callback (microtask) and a setTimeout callback are both queued. Which runs first?|||Một callback Promise (microtask) và một callback setTimeout cùng vào hàng đợi. Cái nào chạy trước?',
            options: [
              'The Promise callback runs before the timer|||Callback của Promise chạy trước timer',
              'The setTimeout callback runs first|||Callback setTimeout chạy trước',
              'They run in parallel on separate threads|||Hai callback chạy song song trên hai luồng',
              'The callback listed earlier in the code|||Callback được viết trước trong mã',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What are the three states of a Promise?|||Ba trạng thái của một Promise là gì?',
            options: [
              'pending, fulfilled, rejected|||pending, fulfilled, rejected',
              'waiting, running, finished|||waiting, running, finished',
              'pending, running, resolved|||pending, running, resolved',
              'true, false, undefined|||true, false, undefined',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What does the "await" keyword do inside an async function?|||Từ khoá "await" làm gì bên trong một hàm async?',
            options: [
              'Pauses this function until the Promise settles|||Tạm dừng hàm đến khi Promise có kết quả',
              'Pauses the browser until the function returns|||Tạm dừng trình duyệt đến khi hàm trả về',
              'Cancels the Promise if it takes too long|||Huỷ Promise nếu chờ quá lâu',
              'Blocks other code until the value is ready|||Chặn mã khác đến khi có kết quả',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'How do you catch an error from an awaited call?|||Làm sao bắt lỗi từ một lời gọi có await?',
            options: [
              'Wrap it in try/catch|||Bọc nó trong try/catch',
              'It cannot be caught|||Không bắt được',
              'Use an if statement on the value|||Dùng câu if trên giá trị',
              'Add a second await|||Thêm một await thứ hai',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Two independent requests each take one second. Which code waits for both in about a second?|||Hai request độc lập, mỗi request mất một giây. Đoạn mã nào chờ cả hai xong trong khoảng một giây?',
            options: [
              'await Promise.all([fetchA(), fetchB()])|||await Promise.all([fetchA(), fetchB()])',
              'await fetchA(); await fetchB();|||await fetchA(); await fetchB();',
              'for (const f of [fetchA, fetchB]) await f();|||for (const f of [fetchA, fetchB]) await f();',
              'await fetchB(); await fetchA();|||await fetchB(); await fetchA();',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Does fetch() reject its Promise on an HTTP 404 response?|||fetch() có reject Promise của nó khi phản hồi HTTP 404 không?',
            options: [
              'No. It resolves with a Response.|||Không. Promise trả về một Response.',
              'Yes, because 404 is an error.|||Có, vì 404 là mã lỗi.',
              'Yes, for any status outside 2xx.|||Có, với mọi mã ngoài nhóm 2xx.',
              'No. It returns null instead.|||Không. Hàm trả về null.',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'To read the JSON body of a fetch response, you…|||Để đọc phần thân JSON của một phản hồi fetch, bạn…',
            options: [
              'await response.json()|||await response.json()',
              'read response.body|||Đọc response.body',
              'call JSON.parse(response)|||gọi JSON.parse(response)',
              'use response.text without await|||dùng response.text không cần await',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'In native browser modules with case-sensitive paths, only ./User.js exists. It exports a default function User. Which import binds that function to User?|||Trong module chạy trực tiếp trên trình duyệt, đường dẫn phân biệt hoa thường và chỉ có ./User.js. File export default hàm User. Cách import nào gán hàm đó cho tên User?',
            options: [
              'import User from "./User.js"|||import User from "./User.js"',
              'import User from "./user.js"|||import User from "./user.js"',
              'import { User } from "./User.js"|||import { User } from "./User.js"',
              'import User from "./User"|||import User from "./User"',
            ],
            correctIndex: 0,
            points: 1,
          },
          ...FE[5],
        ],
      },
    },
  ],
};
