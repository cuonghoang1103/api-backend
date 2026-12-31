/**
 * Web Foundations — Chương 13: Kiểm thử (unit test, Vitest/Jest, Testing
 * Library, mocking, CI). Song ngữ EN/VI.
 * ⚠️ KHÔNG backtick trần trong content (dùng &#96;); `${` trong code escape thành \${.
 */

import { gallery, galleryGiang } from './_slides.mjs';
import { onTapBai } from './_on-tap/index.mjs';
import { baiMoc } from './_du-an/index.mjs';
import { FE, phanFE } from './_on-tap/fe.mjs';
import L134 from './s13/wf-13-4-mocking-ci.mjs';
import L133 from './s13/wf-13-3-testing-library.mjs';
import L132 from './s13/wf-13-2-unit-tests.mjs';
import L131 from './s13/wf-13-1-why-test.mjs';

export default {
  title: 'Chapter 13 — Testing|||Chương 13 — Kiểm thử',
  description: 'Chương duy nhất phân biệt người học nghề với người làm nghề. Viết phép kiểm tự động để biết mã còn chạy đúng sau mỗi lần sửa — unit test, kiểm thử giao diện, giả lập mạng, và chạy tất cả trong CI.',
  lessons: [
    /* ─────────────────── 13.0 slide bài giảng ─────────────────── */
    {
      title: '13.0 — Testing in 12 slides|||13.0 — Kiểm thử trong 12 slide',
      slug: 'wf-13-0-slides',
      type: 'DOCUMENT',
      isFreePreview: true,
      description: 'Tháp ba tầng, Arrange/Act/Assert, Testing Library, giả lập và CI — 12 slide.',
      content: `
<div class="ml-en"><h2>📑 Testing in 12 slides</h2>
<p>Slide 12 is the rule that matters most: break the code on purpose and prove the test goes red.</p>
<p>Skim before the chapter to see what is coming, then come back afterwards to revise. If a slide still does not make sense, the lesson that teaches it is right below.</p></div>
<div class="ml-vi"><h2>📑 Kiểm thử trong 12 slide</h2>
<p>Slide 12 là luật quan trọng nhất: cố ý làm hỏng mã và chứng minh test biết chuyển đỏ.</p>
<p>Lướt trước khi học chương để biết sắp học gì, rồi quay lại ôn sau. Slide nào còn chưa hiểu thì bài dạy nó nằm ngay bên dưới.</p></div>
${galleryGiang('wf-test', [
  [1, ["Cover", "Bìa"]],
  [2, ["Chapter contents", "Nội dung chương"]],
  [3, ["Why testing by hand fails", "Vì sao kiểm bằng tay thất bại"]],
  [4, ["The three-level pyramid", "Tháp ba tầng"]],
  [5, "Arrange · Act · Assert"],
  [6, ["The matchers that cover 95% of needs", "Matcher chiếm 95% nhu cầu"]],
  [7, ["Find elements the way a PERSON does ⭐⭐", "Tìm phần tử như một CON NGƯỜI ⭐⭐"]],
  [8, "get · query · find"],
  [9, ["Mocking the network, and the FAILURE branch", "Giả lập mạng — và nhánh HỎNG"]],
  [10, ["Controlling time, running in CI", "Điều khiển thời gian, chạy trong CI"]],
  [11, ["Test the TEST before you trust it", "Kiểm BỘ KIỂM trước khi tin nó"]],
  [12, ["Practice", "Tự luyện"]],
])}
`,
    },

    L131,

    L132,

    L133,

    L134,

    /* ─────────────── mốc dự án 13 (dự án xuyên suốt khoá) ─────────────── */
    baiMoc(13),

    {
      title: '13.5 — Chapter 13 quiz|||13.5 — Kiểm tra chương 13',
      slug: 'wf-13-5-quiz',
      type: 'QUIZ',
      description: 'Sáu câu về tháp kiểm thử, matcher, Testing Library, mocking và CI — kèm 10 câu tiếng Anh kiểu đề FE (Phần B).',
      content: `
<div class="ml-en"><p class="lead">Six questions on the test pyramid, matchers, queries, mocking and CI.</p>
<h3>The chapter in four points</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Many unit, few end-to-end</span><span class="lz-t">the pyramid, not the ice cream cone</span><span class="lz-d">Fast tests get run; slow flaky ones get ignored, then deleted.</span></div>
<div class="lz-node"><span class="lz-k">toEqual for objects</span><span class="lz-t">toBe is ===</span><span class="lz-d">Two separate objects are never ===, no matter how identical their contents.</span></div>
<div class="lz-node"><span class="lz-k">Query by role and label</span><span class="lz-t">never by CSS class</span><span class="lz-d">A renamed class should not turn a working button into a failing test.</span></div>
<div class="lz-node"><span class="lz-k">Break it on purpose</span><span class="lz-t">to prove the test can fail</span><span class="lz-d">A test that passes on broken code is worse than none — it sells you confidence you did not earn.</span></div>
</div></div>
<div class="ml-vi"><p class="lead">Sáu câu về tháp kiểm thử, matcher, cách tìm phần tử, giả lập và CI.</p>
<h3>Cả chương trong bốn ý</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-k">Nhiều unit, ít E2E</span><span class="lz-t">kim tự tháp, không phải cây kem ốc quế</span><span class="lz-d">Test nhanh thì người ta chạy; test chậm và chập chờn thì bị bỏ qua, rồi bị xoá.</span></div>
<div class="lz-node"><span class="lz-k">toEqual cho object</span><span class="lz-t">toBe là ===</span><span class="lz-d">Hai object riêng biệt không bao giờ ===, dù ruột giống hệt nhau.</span></div>
<div class="lz-node"><span class="lz-k">Tìm theo role và label</span><span class="lz-t">đừng bao giờ theo class CSS</span><span class="lz-d">Đổi tên một class không nên biến cái nút đang chạy tốt thành một test đỏ.</span></div>
<div class="lz-node"><span class="lz-k">Cố ý làm hỏng</span><span class="lz-t">để chứng minh test BIẾT đỏ</span><span class="lz-d">Test xanh trên mã hỏng còn tệ hơn không có — nó bán cho bạn sự yên tâm bạn chưa xứng đáng có.</span></div>
</div></div>
${onTapBai('wf-13-5-quiz')}
${phanFE(13)}
`,
      quiz: {
        timeLimitSeconds: 1080,
        questions: [
          {
            question: 'In the testing pyramid, which level typically has the most tests?|||Trong tháp kiểm thử, tầng nào thường có nhiều test nhất?',
            options: ['Unit tests|||Kiểm thử đơn vị', 'Integration|||Tích hợp', 'End-to-end|||Đầu cuối', 'Manual tests|||Kiểm thử thủ công'],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'expect({ a: 1 }).toBe({ a: 1 }) — what happens?|||expect({ a: 1 }).toBe({ a: 1 }) — chuyện gì xảy ra?',
            options: [
              'It fails because the references differ.|||Trượt vì hai tham chiếu khác nhau.',
              'It passes because the contents match.|||Đạt vì nội dung giống nhau.',
              'It fails because objects need JSON encoding.|||Trượt vì object cần được mã hoá JSON.',
              'It passes because both objects have one key.|||Đạt vì cả hai object có một khoá.',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'A button has an accessible name. Which Testing Library query checks its role and name?|||Nút bấm có accessible name. Truy vấn Testing Library nào kiểm tra cả role và tên?',
            options: [
              'getByRole|||getByRole',
              'getByText|||getByText',
              'getByTestId|||getByTestId',
              'getByTitle|||getByTitle',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Which Testing Library query family returns null when it finds no matching element, so you can assert absence?|||Nhóm truy vấn nào trong Testing Library trả về null khi không tìm thấy phần tử khớp để bạn kiểm tra phần tử vắng mặt?',
            options: ['queryBy...|||queryBy...', 'getBy...|||getBy...', 'findBy...|||findBy...', 'getAllBy...'],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Why mock fetch in a test?|||Vì sao phải giả lập fetch trong test?',
            options: [
              'To control the response without a network call|||Để kiểm soát phản hồi mà không cần gọi mạng',
              'To let Node access fetch outside the browser|||Để Node dùng được fetch ngoài trình duyệt',
              'To increase the coverage number|||Để tăng con số độ phủ',
              'To verify that requests reach the live server|||Để kiểm tra request đến được server thật',
            ],
            correctIndex: 0,
            points: 1,
          },
          {
            question: 'Your whole suite is green. What still needs checking before you ship?|||Cả bộ test đều xanh. Trước khi ship còn phải kiểm gì nữa?',
            options: [
              'Check the build and test for false positives|||Kiểm tra build và xem test có báo đạt sai không',
              'Check the number of passing tests only|||Chỉ xem số test đã qua',
              'Only check coverage, since a high percentage proves correctness|||Chỉ xem coverage vì tỷ lệ cao chứng minh mã chạy đúng',
              'That every file has at least one test|||Mọi file đều có ít nhất một test',
            ],
            correctIndex: 0,
            points: 1,
          },
          ...FE[13],
        ],
      },
    },
  ],
};
