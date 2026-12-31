/**
 * Web Foundations — Chương 10 (CAPSTONE): Tư duy lập trình, gỡ lỗi & quy trình Git.
 * Đóng khoá: chia nhỏ vấn đề, đọc lỗi + vòng lặp debug, git workflow (branch/PR/merge/conflict),
 * cách học tiếp, và bức tranh full-stack nối mọi chương lại + trỏ sang khoá Node.js/Next.js.
 * Song ngữ EN/VI (.ml-en / .ml-vi, số khối bằng nhau). ⚠️ KHÔNG backtick trần
 * trong content (dùng &#96;); `${` trong code escape thành \${. Quiz có field content.
 */

import { gallery, galleryGiang } from './_slides.mjs';
import L105 from './s10/wf-10-5-full-stack-picture.mjs';
import L104 from './s10/wf-10-4-keep-learning.mjs';
import L103 from './s10/wf-10-3-git-workflow.mjs';
import L102 from './s10/wf-10-2-reading-errors-debugging.mjs';
import L101 from './s10/wf-10-1-think-like-a-programmer.mjs';
import { onTapBai } from './_on-tap/index.mjs';
import { baiMoc } from './_du-an/index.mjs';
import { FE, phanFE } from './_on-tap/fe.mjs';

export default {
  title: 'Chapter 10 — Thinking, debugging & Git workflow|||Chương 10 — Tư duy lập trình, gỡ lỗi & quy trình Git',
  description: 'Chương cuối khoá gói lại thứ quan trọng nhất: cách nghĩ về một vấn đề trước khi gõ code, cách đọc một lỗi thay vì sợ nó, cách làm việc với Git như một lập trình viên thật (nhánh, Pull Request, merge), cách tự học sau khi hết khoá, và một bức tranh tổng kết nối mọi mảnh — trình duyệt, HTTP, server, database — lại với nhau.',
  lessons: [
    /* ─────────────────── 10.0 slide bài giảng ─────────────────── */
    {
      title: '10.0 — Lecture slides: thinking & debugging in 12 slides|||10.0 — Slide bài giảng: tư duy & gỡ lỗi trong 12 slide',
      slug: 'wf-10-0-slides',
      type: 'DOCUMENT',
      isFreePreview: true,
      description: 'Chia nhỏ vấn đề, đọc lỗi, vòng lặp gỡ lỗi, quy trình Git và lộ trình học tiếp.',
      content: `
<div class="ml-en"><h2>📑 Lecture slides: thinking & debugging in 12 slides</h2>
<p>No new syntax in this deck — it is about how to work. Slides 5 and 6 (reading an error, the debugging loop) are the ones worth rereading whenever you feel stuck.</p>
<p>Two ways to use it: skim before the chapter to see what is coming, then come back afterwards to revise. If a slide still does not make sense, the lesson that teaches it is right below.</p></div>
<div class="ml-vi"><h2>📑 Slide bài giảng: tư duy & gỡ lỗi trong 12 slide</h2>
<p>Deck này không có cú pháp mới — nó nói về cách làm việc. Slide 5 và 6 (đọc lỗi, vòng lặp gỡ lỗi) đáng đọc lại mỗi khi bạn thấy bí.</p>
<p>Hai cách dùng: lướt trước khi học chương để biết sắp học gì, rồi quay lại ôn sau. Slide nào còn chưa hiểu thì bài dạy nó nằm ngay bên dưới.</p></div>
${galleryGiang('wf-think', [
  [1, ["Cover", "Bìa"]],
  [2, ["Chapter contents", "Nội dung chương"]],
  [3, ["Breaking things down: the most important skill", "Chia nhỏ — kỹ năng quan trọng nhất"]],
  [4, ["Four steps before you type a line", "Bốn bước trước khi gõ dòng nào"]],
  [5, ["Reading an error message from the top down ⭐", "Đọc thông báo lỗi — từ trên xuống ⭐"]],
  [6, ["The debugging loop: five steps", "Vòng lặp gỡ lỗi — năm bước"]],
  [7, ["console.log that gives information, not noise", "console.log cho ra thông tin, không phải tiếng ồn"]],
  [8, ["Rubber duck: say it out loud", "Rubber duck — nói thành lời"]],
  [9, ["A real Git workflow", "Quy trình Git thật"]],
  [10, ["Writing commit messages", "Viết lời nhắn commit"]],
  [11, ["The full-stack picture", "Bức tranh full-stack"]],
  [12, ["What to learn after this course", "Học tiếp gì sau khoá này"]],
])}
`,
    },

    /* ─────────────────────────── 10.1 ─────────────────────────── */
    L101,

    /* ─────────────────────────── 10.2 ─────────────────────────── */
    L102,

    /* ─────────────────────────── 10.3 ─────────────────────────── */
    L103,

    /* ─────────────────────────── 10.4 ─────────────────────────── */
    L104,

    /* ─────────────────────────── 10.5 ─────────────────────────── */
    L105,

    /* ─────────────────────────── 10.6 quiz ─────────────────────────── */
    /* ─────────────── mốc dự án 10 (dự án xuyên suốt khoá) ─────────────── */
    baiMoc(10),

    {
      title: '10.6 — Chapter 10 quiz (capstone)|||10.6 — Kiểm tra chương 10 (khép khoá)',
      slug: 'wf-10-6-quiz',
      type: 'QUIZ',
      isFreePreview: false,
      description: 'Mười câu về chia nhỏ vấn đề, đọc lỗi, quy trình Git (branch/PR/merge/xung đột), và thói quen tự học — khép lại toàn khoá Web Foundations — kèm 10 câu tiếng Anh kiểu đề FE (Phần B).',
      content: `
<div class="ml-en"><p class="lead">Ten questions covering the whole capstone chapter: problem decomposition, reading errors and the debugging loop, the Git branch/PR/merge/conflict workflow, and habits for learning after the course ends.</p>
<p class="note-ct"><strong>Now practice by doing.</strong> Reading about Git workflow is not the same as living it. On Code Lab, create branches, commit, open pull requests and resolve a real merge conflict on the Git track.</p>
<h3>The chapter in four points</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Input, output, one example</span><span class="lz-t">Then the smallest running version</span><span class="lz-d">A hundred untested lines gives you nothing to bisect. Run after every few lines, even if it only prints.</span></div>
<div class="lz-node"><span class="lz-k">Read the whole error</span><span class="lz-t">The first frame in your own code</span><span class="lz-d">Skip <code>node_modules</code>. Then print the suspect value at each frame going back until you find where it should have had one.</span></div>
<div class="lz-node"><span class="lz-k">Never swallow an error</span><span class="lz-t">An empty catch deletes the evidence</span><span class="lz-d">Handle it, or log the whole error and rethrow. "Make it go away" is not "fix it".</span></div>
<div class="lz-node"><span class="lz-k">Branch, commit small, pull first</span><span class="lz-t">And never force-push a shared branch</span><span class="lz-d">Someone else's commits disappear without warning, and they find out during their next pull.</span></div>
</div>
<p class="note-ct"><strong>You have finished the foundations.</strong> The next thing to do is not another course — it is one small application you designed yourself, with users, a database, and a deploy. Everything you were taught here will be tested by it, and the parts you only half-learned will announce themselves.</p>
<div class="link-card"><a href="/code-lab/web-foundations-practice?bai=wf-10-0-slides&khoa=web-foundations">Practice on Code Lab → Chapter 10 practice set (30 auto-graded exercises)</a></div>
<div class="link-card"><a href="/code-lab/git">Go further → the Git track</a></div></div>
<div class="ml-vi"><p class="lead">Mười câu bao trọn chương khép khoá: chia nhỏ vấn đề, đọc lỗi và vòng lặp gỡ lỗi, quy trình Git branch/PR/merge/xung đột, và thói quen tự học sau khi khoá kết thúc.</p>
<p class="note-ct"><strong>Giờ luyện bằng cách làm.</strong> Đọc về quy trình Git không giống như sống với nó. Trên Code Lab, hãy tạo nhánh, commit, mở pull request và giải quyết một xung đột merge thật ở track Git.</p>
<h3>Cả chương trong bốn ý</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Đầu vào, đầu ra, một ví dụ</span><span class="lz-t">Rồi phiên bản nhỏ nhất chạy được</span><span class="lz-d">Một trăm dòng chưa thử thì chẳng có gì để chia đôi. Hãy chạy sau mỗi vài dòng, dù chỉ để in ra một thứ.</span></div>
<div class="lz-node"><span class="lz-k">Đọc cả cái lỗi</span><span class="lz-t">Khung đầu tiên thuộc mã của bạn</span><span class="lz-d">Bỏ qua <code>node_modules</code>. Rồi in giá trị đáng ngờ ở từng khung ngược về cho tới khi tìm ra chỗ lẽ ra nó phải có giá trị.</span></div>
<div class="lz-node"><span class="lz-k">Đừng bao giờ nuốt một lỗi</span><span class="lz-t">Catch rỗng xoá sạch bằng chứng</span><span class="lz-d">Hãy xử nó, hoặc ghi cả cái lỗi ra rồi ném lại. "Cho nó biến mất" không phải "sửa nó".</span></div>
<div class="lz-node"><span class="lz-k">Tạo nhánh, commit nhỏ, pull trước</span><span class="lz-t">Và đừng bao giờ force-push nhánh dùng chung</span><span class="lz-d">Commit của người khác biến mất không một lời báo, và họ phát hiện ra trong lần pull kế tiếp.</span></div>
</div>
<p class="note-ct"><strong>Bạn đã học xong phần nền tảng.</strong> Việc tiếp theo nên làm không phải là thêm một khoá học nữa — mà là một ứng dụng nhỏ do chính bạn thiết kế, có người dùng, có cơ sở dữ liệu, và có triển khai. Mọi thứ được dạy ở đây sẽ bị nó đem ra thử, và những phần bạn mới học được một nửa sẽ tự lộ ra.</p>
<div class="link-card"><a href="/code-lab/web-foundations-practice?bai=wf-10-0-slides&khoa=web-foundations">Luyện tập ở Code Lab → bộ đề Chương 10 (30 bài, máy chấm tự động)</a></div>
<div class="link-card"><a href="/code-lab/git">Học sâu hơn → track Git</a></div></div>
${onTapBai('wf-10-6-quiz')}
${phanFE(10)}
`,
      quiz: {
        timeLimitSeconds: 1320,
        questions: [
          {
            question: 'What should you do BEFORE writing real code to solve a new problem?|||Bạn nên làm gì TRƯỚC KHI viết code thật để giải một vấn đề mới?',
            options: [
              'State the goal and sketch the steps in plain language|||Nêu mục tiêu và phác thảo các bước bằng ngôn ngữ thường',
              'Write the most complex, general solution first|||Viết lời giải phức tạp, tổng quát nhất trước',
              'Handle every edge case before anything works|||Xử lý mọi trường hợp biên trước khi có gì chạy được',
              'Start typing code and see what happens|||Bắt đầu gõ code và xem chuyện gì xảy ra',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'In decomposing a problem, what comes right after solving the simplest version?|||Khi chia nhỏ một vấn đề, cái gì đến ngay sau khi giải phiên bản đơn giản nhất?',
            options: [
              'Add and test one requirement at a time|||Thêm và kiểm tra từng yêu cầu',
              'Delete the plan and start over|||Xoá kế hoạch và bắt đầu lại',
              'Immediately ship it to production|||Lập tức đưa lên production',
              'Rewrite it in a different language|||Viết lại bằng ngôn ngữ khác',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'You see "TypeError: Cannot read properties of undefined (reading name) at app.js:14". What should you check FIRST?|||Bạn thấy "TypeError: Cannot read properties of undefined (reading name) at app.js:14". Bạn nên kiểm cái gì TRƯỚC TIÊN?',
            options: [
              'The value used on line 14 of app.js|||Giá trị dùng ở dòng 14 của app.js',
              'The first line of app.js|||Dòng đầu tiên của app.js',
              'Delete the whole function and rewrite it blindly|||Xoá cả hàm và viết lại mù quáng',
              'Ignore it, the app will still work|||Bỏ qua nó, app vẫn sẽ chạy',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What does a stack trace tell you?|||Một stack trace cho bạn biết điều gì?',
            options: [
              'The chain of calls leading to the error|||Chuỗi lời gọi dẫn tới lỗi',
              'The total lines of code in the whole project|||Tổng số dòng mã trong toàn bộ dự án',
              'The CSS classes applied to an element|||Các class CSS áp lên một phần tử',
              'The database schema|||Schema của database',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What is the debugging loop this lesson teaches?|||Vòng lặp gỡ lỗi bài này dạy là gì?',
            options: [
              'Test a hypothesis and revise it|||Thử giả thuyết rồi điều chỉnh',
              'Make random edits until something works|||Sửa ngẫu nhiên cho đến khi có gì đó chạy',
              'Rewrite the whole file from scratch every time|||Viết lại toàn bộ file từ đầu mỗi lần',
              'Wait for someone else to fix it|||Chờ người khác sửa giúp',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Why should new work go on a feature branch instead of directly on main?|||Vì sao việc mới nên nằm trên một nhánh tính năng thay vì trực tiếp trên main?',
            options: [
              'You can discard work without changing main|||Bạn có thể bỏ phần việc mà không đổi main',
              'Branches make the code run faster|||Nhánh khiến code chạy nhanh hơn',
              'main cannot store any commits|||main không thể lưu commit nào',
              'It is required by JavaScript syntax|||Nó là bắt buộc theo cú pháp JavaScript',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What is the purpose of a Pull Request?|||Mục đích của một Pull Request là gì?',
            options: [
              'Propose changes for review|||Đề xuất thay đổi để review',
              'Permanently delete the main branch|||Xoá vĩnh viễn nhánh main',
              'Download the project for the first time|||Tải dự án lần đầu',
              'Merge without a review|||Merge ngay mà không review',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'A merge conflict appears in a file with <<<<<<< and >>>>>>> markers. What do you do?|||Một xung đột merge xuất hiện trong file với dấu <<<<<<< và >>>>>>>. Bạn làm gì?',
            options: [
              'Resolve the conflict, remove markers, stage and commit|||Xử lý xung đột, xoá dấu, stage rồi commit',
              'Delete the entire file to make the conflict go away|||Xoá cả file để xung đột biến mất',
              'Keep both versions and remove only the markers|||Giữ cả hai bản và chỉ xoá dấu xung đột',
              'Let Git choose the correct version when you push|||Chờ Git chọn bản đúng khi bạn push',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What is "tutorial hell"?|||"Tutorial hell" là gì?',
            options: [
              'Following tutorials without building alone|||Học theo hướng dẫn mà chưa tự làm được gì',
              'A type of runtime error in JavaScript|||Một loại lỗi runtime trong JavaScript',
              'A Git command for reverting commits|||Một lệnh Git để hoàn tác commit',
              'A required step before every deploy|||Một bước bắt buộc trước mỗi lần deploy',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'What makes a good question when asking for help with a bug?|||Điều gì khiến một câu hỏi tốt khi nhờ giúp đỡ với một lỗi?',
            options: [
              'A small failing example and the expected result|||Ví dụ lỗi tối giản cùng kết quả mong đợi',
              "The complete stack trace without steps to reproduce|||Toàn bộ stack trace nhưng thiếu cách tái hiện lỗi",
              'Pasting the entire project with no explanation|||Dán cả dự án mà không giải thích gì',
              'A description of the bug without code or input|||Mô tả lỗi nhưng thiếu mã hay dữ liệu đầu vào',
            ],
            correctIndex: 0,
            points: 1,
          },
          ...FE[10],
        ],
      },
    },
  ],
};
