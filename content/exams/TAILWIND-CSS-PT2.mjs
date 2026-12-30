/**
 * Tailwind CSS — Progress Test 2 (Chương 4 → Chương 7).
 *
 * Đề tự soạn, bám sát `content/courses/tailwind-css/s04-component.mjs`,
 * `s05-cau-hinh.mjs`, `s06-bien-css.mjs`, `s07-layer.mjs`.
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ PHIÊN BẢN: **Tailwind CSS 3.4.14 — v3, KHÔNG phải v4.**
 * ────────────────────────────────────────────────────────────────────────────
 * `frontend/package.json:108` ghi `"tailwindcss": "^3.4.14"`; hộp cát đo đề này
 * cài đúng `tailwindcss@3.4.14` và in ra `3.4.14`. Mọi đáp án là hành vi của
 * v3: `tailwind.config.js` + ba chỉ thị `@tailwind`, `@layer` là chỉ thị DI DỜI
 * lúc dựng (bị xoá khỏi đầu ra), và `<alpha-value>` là cách duy nhất cho bổ từ
 * độ mờ trên màu biến. v4 (`@theme`, `@import "tailwindcss"`, `@layer` thật
 * trong đầu ra, `color-mix()`) chỉ được nhắc như DẤU HIỆU PHÂN BIỆT.
 *
 * ⚠️ MỌI SỐ ĐO ĐỀU LẤY TỪ MÁY. Hộp cát NGOÀI kho api-backend
 * (`scratchpad/tailwind-pt/lab`); không gói nào thêm vào `package.json` của
 * kho. Dựng bằng `./node_modules/.bin/tailwindcss -c <config> -i in.css -o
 * out.css` rồi ĐỌC `out.css`. Đã chạy thật và trở thành đáp án:
 *   • `@apply btn hover:bg-blue-700 md:px-10` CHẠY ĐƯỢC và tách thành BA quy
 *     tắc — `.btn-hov` (dòng 581), `.btn-hov:hover` (593) và
 *     `@media (min-width:768px){ .btn-hov }` (598) — tất cả nằm TRƯỚC `.p-4`
 *     (605), nên một `p-4` trơn THẮNG cái `md:px-10` bên trong `@apply`;
 *   • `.btn-lg { @apply btn px-8 }` chép 7 trong 9 khai báo của `.btn`;
 *   • `grep -c '@layer' out.css` → **0**;
 *   • CSS tuỳ biến viết TRƯỚC ba chỉ thị: `.unlayered` ở dòng **1**, `.p-4` ở
 *     561 ⇒ tiện ích THẮNG. Cùng vị trí ấy nhưng bọc `@layer utilities` thì
 *     quy tắc bị DI DỜI xuống dòng **565** ⇒ nó THẮNG;
 *   • viết SAU ba chỉ thị: `.p-4` 557 · `.inlayer` 561 · `.unlayered` 565;
 *   • `@tailwind base` một mình: **555 dòng, 41 quy tắc**;
 *     `corePlugins: { preflight: false }` vẫn cho ra **111 dòng** (khối biến
 *     `*, ::before, ::after`), chứ không phải 0;
 *   • `theme.spacing` (ngoài extend) chỉ thay khoá `spacing` — `text-red-500`
 *     và cả 27 họ màu VẪN SỐNG, chỉ `p-4` chết;
 *   • màu: `#123456` → `--tw-bg-opacity: 1; background-color: rgb(18 52 86 /
 *     var(--tw-bg-opacity))`, `/50` → `rgb(18 52 86 / 0.5)`, `/5` → `0.05`;
 *     `var(--c)` trần → `background-color: var(--c)` và `/50` sinh SỐ 0 quy
 *     tắc; `rgb(var(--c) / <alpha-value>)` → cả hai dạng đều sinh đúng;
 *   • plugin `addVariant('hocus', ['&:hover','&:focus-visible'])` sinh HAI quy
 *     tắc cho mỗi tiện ích, và `hocus:md:p-2` lồng đúng trong `@media`;
 *   • tailwind-merge 2.5.4 (16 ca đối chiếu với lời giải mẫu câu 31, khớp
 *     16/16): `px-4 py-2 rounded px-8` → `py-2 rounded px-8`, `px-4 p-8` →
 *     `p-8`, `p-8 px-4` → GIỮ CẢ HAI, `pl-8 px-2` → `px-2`, `px-2 pl-8` → GIỮ
 *     CẢ HAI, `m-1 mx-2 mt-3` → GIỮ CẢ BA, `!p-8 p-2` → GIỮ CẢ HAI.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * ⚠️ MỘT CHỖ GIÁO TRÌNH SAI HẲN SO VỚI MÁY (đo 10/09/2026) — ĐỀ THEO MÁY
 * ────────────────────────────────────────────────────────────────────────────
 *
 * **Bài 5.1, mục "Trap": "extend một họ màu thì XOÁ trọn họ mặc định cùng tên,
 * kể cả khi bạn đang ở trong extend — muốn chỉnh hai sắc xám thì phải chép lại
 * cả mười một."** Trên 3.4.14 điều đó **KHÔNG đúng**. Đo thật:
 *
 *     theme: { extend: { colors: { gray: { 500: '#888888' } } } }
 *     → resolveConfig: gray có ĐỦ 11 khoá 50…950
 *     → dựng thật:  .bg-gray-500 = rgb(136 136 136)   (giá trị MỚI)
 *                   .bg-gray-700 = rgb(55 65 81)      (mặc định, CÒN SỐNG)
 *                   .bg-gray-950 = rgb(3 7 18)        (mặc định, CÒN SỐNG)
 *
 * `extend` trộn **SÂU** (đệ quy qua các object lồng nhau), nên chỉnh một bậc
 * chỉ đè đúng bậc đó. Cái ĐÚNG trong bài là nửa còn lại: viết `theme.colors`
 * NGOÀI `extend` thì thay trọn khoá `colors` — đo thật, lúc ấy chỉ còn đúng họ
 * bạn cung cấp. Câu 8 ra đề theo MÁY, và câu 32 bắt học viên cài đúng phép
 * trộn sâu ấy.
 *
 * (Ghi thêm, không phải lỗi: bài 7.1 nói `@layer` bị xoá sạch — đo lại đúng,
 * `grep -c '@layer'` trả 0. Bài 7.4 nói Preflight 555 dòng / 41 quy tắc — đo
 * lại đúng từng con số.)
 *
 * ────────────────────────────────────────────────────────────────────────────
 * Cân vị trí đáp án (đếm bằng lệnh dưới):  { '0': 7, '1': 8, '2': 8, '3': 7 }
 *   node -e "import('./content/exams/TAILWIND-CSS-PT2.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Số câu theo chương: Chương 4 → 7 · Chương 5 → 8 · Chương 6 → 8 · Chương 7 → 7.
 *
 * Kiểm: node scripts/exam-check.mjs content/exams/TAILWIND-CSS-PT2.mjs
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/TAILWIND-CSS-PT2.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/tailwind-exam-kit.mjs';

export default {
  course: { slug: 'tailwind-css' },
  exams: [
    {
      kind: 'FE',
      code: 'PT2',
      source: 'SAMPLE',
      sortOrder: 2,
      title: B(
        'Progress Test 2 — Chapters 4 to 7 (components, config, CSS variables, layers)',
        'Kiểm tra tiến độ 2 — Chương 4 đến 7 (component, cấu hình, biến CSS, layer)',
      ),
      description: B(
        'The middle third of the Tailwind CSS course: where to reuse and why @apply is the wrong place, extending the config without deleting the defaults, CSS variables as the theme mechanism and the alpha trap they hide, and what @layer really is on version 3. 30 multiple-choice questions plus 2 coding questions you write here in the exam room, all measured against Tailwind CLI 3.4.14.',
        'Một phần ba giữa của khoá Tailwind CSS: tái sử dụng ở đâu và vì sao @apply là chỗ sai, mở rộng config mà không xoá mất giá trị mặc định, biến CSS làm cơ chế theme cùng cái bẫy độ mờ nó giấu bên trong, và @layer thật ra là gì trên bản 3. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi, tất cả đều đo trên Tailwind CLI 3.4.14.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(2, '4–7'),
      questions: [
        // ── Chương 4 — Component ────────────────────────────────────────
        mcq({
          prompt: B(
            'A team adds a lint rule capping <code>className</code> at 120 characters, reasoning from the measured distribution (79% under 80, 4.4% over 160, longest 787). What does that rule actually produce?',
            'Một đội thêm luật lint chặn <code>className</code> ở 120 ký tự, lý lẽ dựa trên phân bố đo được (79% dưới 80, 4,4% vượt 160, dài nhất 787). Luật đó thật sự đẻ ra cái gì?',
          ),
          options: [
            B(
              'The 4.4% over 160 characters turn into reusable components while the 79% stay untouched, making length caps the cheapest way to enforce extraction',
              'Nhóm 4,4% vượt 160 ký tự thành component dùng lại còn 79% giữ nguyên, biến luật chặn độ dài thành cách rẻ nhất để ép tách component',
            ),
            B(
              'Nothing, because a linter cannot see class attributes built from a template literal, so the rule is unenforceable in practice',
              'Không gì cả, vì bộ lint không thấy được thuộc tính lớp dựng từ chuỗi mẫu, nên luật này thực tế không thi hành được',
            ),
            B(
              'Genuine one-off layouts get split into hollow wrappers, and teams stash class strings in variables—hiding length without fixing duplication',
              'Bố cục dùng một lần bị tách thành component rỗng, còn đội ngũ giấu chuỗi lớp vào biến—che đi độ dài mà không bỏ được sự trùng lặp',
            ),
            B(
              'A measurable size win, since shorter class attributes mean fewer distinct utilities and therefore a smaller generated stylesheet',
              'Một khoản lợi đo được về kích thước, vì thuộc tính lớp ngắn hơn nghĩa là ít tiện ích duy nhất hơn nên bảng kiểu phát sinh nhỏ hơn',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Length is the wrong metric because it does not measure the thing that costs you. What costs you is <em>how many places must change together</em>: four copies of a 200-character class list means a design change touches four files and a reviewer must diff four nearly-identical strings. One 787-character hero section used once costs nothing and extracting it adds indirection while removing nothing. The usable rule is repetition — long and used once, leave it; long and used 2–3 times, extract if the copies are already drifting; long and used 4+ times, extract. And the size argument is backwards: the stylesheet tracks the vocabulary of distinct utilities, not the length of any attribute, so shortening attributes changes the output by zero bytes.',
            'Độ dài là phép đo sai vì nó không đo thứ làm bạn tốn kém. Thứ làm bạn tốn kém là <em>có bao nhiêu chỗ phải đổi cùng nhau</em>: bốn bản sao của một danh sách lớp 200 ký tự nghĩa là một thay đổi thiết kế phải chạm bốn file và người review phải so bốn chuỗi gần như giống hệt. Một khối hero 787 ký tự dùng đúng một lần thì chẳng tốn gì, và tách nó ra chỉ thêm một tầng gián tiếp mà không bỏ được thứ gì. Luật dùng được là SỰ LẶP LẠI — dài mà dùng một lần thì để yên; dài mà dùng 2–3 lần thì tách nếu các bản sao đã bắt đầu trôi khác nhau; dài mà dùng 4 lần trở lên thì tách. Còn lý lẽ về kích thước thì ngược: bảng kiểu bám theo VỐN TỪ tiện ích duy nhất chứ không theo độ dài của thuộc tính nào, nên rút ngắn thuộc tính làm đầu ra thay đổi đúng không byte.',
          ),
        }),

        mcq({
          prompt: B(
            'This is built, and these are the real line numbers from the output file:' + code(
              '@layer components {\n' +
              '  .btn     { @apply px-4 py-2 rounded bg-blue-500 text-white; }\n' +
              '  .btn-hov { @apply btn hover:bg-blue-700 md:px-10; }\n' +
              '}\n' +
              '\n' +
              '581:  .btn-hov { … padding-left: 1rem; padding-right: 1rem … }\n' +
              '593:  .btn-hov:hover { background-color: rgb(29 78 216 …) }\n' +
              '598:  @media (min-width: 768px) { .btn-hov { padding-left: 2.5rem … } }\n' +
              '605:  .p-4 { padding: 1rem }',
            ) + 'An element carries <code>class="btn-hov p-4"</code> on a 900px screen. What is its padding, and what did <code>@apply</code> do with the variants?',
            'Đoạn này được dựng, và đây là số dòng THẬT trong file đầu ra:' + code(
              '@layer components {\n' +
              '  .btn     { @apply px-4 py-2 rounded bg-blue-500 text-white; }\n' +
              '  .btn-hov { @apply btn hover:bg-blue-700 md:px-10; }\n' +
              '}\n' +
              '\n' +
              '581:  .btn-hov { … padding-left: 1rem; padding-right: 1rem … }\n' +
              '593:  .btn-hov:hover { background-color: rgb(29 78 216 …) }\n' +
              '598:  @media (min-width: 768px) { .btn-hov { padding-left: 2.5rem … } }\n' +
              '605:  .p-4 { padding: 1rem }',
            ) + 'Một thẻ mang <code>class="btn-hov p-4"</code> trên màn 900px. Padding của nó bằng bao nhiêu, và <code>@apply</code> đã làm gì với các biến thể?',
          ),
          options: [
            B(
              '1rem on all sides: <code>@apply</code> splits variants into separate rules, all emitted before <code>.p-4</code> (line 605), so the plain utility wins',
              '1rem cả bốn cạnh: <code>@apply</code> tách biến thể thành quy tắc riêng, đều sinh trước <code>.p-4</code> (dòng 605), nên tiện ích trơn thắng',
            ),
            B(
              '2.5rem horizontally: a media query raises a rule\'s precedence above unprefixed utilities regardless of output order, enabling responsive overrides',
              '2,5rem chiều ngang: truy vấn media nâng độ ưu tiên của quy tắc lên trên tiện ích không tiền tố bất kể thứ tự, giúp ghi đè đáp ứng hoạt động',
            ),
            B(
              '1rem on all sides: <code>@apply</code> rejects variant prefixes inside <code>@layer components</code>, so <code>hover:</code> and <code>md:</code> were silently stripped at build time',
              '1rem cả bốn cạnh: <code>@apply</code> từ chối tiền tố biến thể trong <code>@layer components</code>, nên hai phần <code>hover:</code> và <code>md:</code> bị âm thầm lược bỏ lúc dựng',
            ),
            B(
              '2.5rem horizontally: <code>.btn-hov</code> is a component class, and multi-declaration rules outrank single utilities',
              '2,5rem chiều ngang: <code>.btn-hov</code> là lớp component, mà quy tắc mang nhiều khai báo luôn thắng tiện ích đơn',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Both halves are read off the build. <code>@apply</code> does accept variant utilities and expands them faithfully — one base rule, one <code>:hover</code> rule, one <code>@media</code> block, three rules from one line. But everything inside <code>@layer components</code> is relocated into the components band, which sits before the utilities band, so all three land in the 580s and 590s while <code>.p-4</code> lands at 605. A media query adds no specificity, so at 900px both <code>.btn-hov</code> inside the media block and <code>.p-4</code> score 0,1,0 and the later one wins: 1rem. That is the ordering you usually want — a caller\'s utility should beat a component class — but it means a responsive rule baked into a component class is weaker than a plain utility pasted at the call site, which is not obvious from the source and is one more reason the component belongs in JSX rather than in CSS.',
            'Cả hai nửa đều đọc ra từ bản dựng. <code>@apply</code> CÓ nhận tiện ích mang biến thể và bung chúng ra trung thực — một quy tắc nền, một quy tắc <code>:hover</code>, một khối <code>@media</code>, ba quy tắc từ một dòng. Nhưng mọi thứ trong <code>@layer components</code> đều bị dời vào dải components, mà dải ấy nằm trước dải utilities, nên cả ba rơi vào khoảng dòng 580–598 còn <code>.p-4</code> rơi xuống 605. Truy vấn media không thêm độ đặc hiệu, nên ở 900px thì cả <code>.btn-hov</code> bên trong khối media lẫn <code>.p-4</code> đều 0,1,0 và cái đứng sau thắng: 1rem. Thứ tự ấy thường là thứ bạn muốn — tiện ích của người gọi nên thắng lớp component — nhưng nó có nghĩa một quy tắc đáp ứng nướng sẵn trong lớp component lại yếu hơn một tiện ích trơn dán ở chỗ gọi, điều không nhìn ra được từ mã nguồn và là thêm một lý do nữa để component sống trong JSX chứ không phải trong CSS.',
          ),
        }),

        mcq({
          prompt: B(
            'A team replaces long class lists with custom CSS classes built via <code>@apply</code>, such as <code>.btn { @apply px-4 py-2 … }</code>. A caller writes <code>cn(&quot;btn&quot;, &quot;px-8&quot;)</code> expecting the padding to change. What happens, and why?',
            'Một đội thay danh sách lớp dài bằng các lớp CSS dựng bằng <code>@apply</code>, như <code>.btn { @apply px-4 py-2 … }</code>. Người gọi viết <code>cn(&quot;btn&quot;, &quot;px-8&quot;)</code> mong padding đổi. Chuyện gì xảy ra, và vì sao?',
          ),
          options: [
            B(
              '<code>twMerge</code> resolves the conflict accurately because it parses the compiled CSS at runtime to inspect which properties each class sets',
              '<code>twMerge</code> phân giải xung đột chính xác vì nó đọc tệp CSS đã biên dịch lúc chạy để kiểm tra từng lớp đặt những thuộc tính nào',
            ),
            B(
              '<code>twMerge</code> ignores unknown classes like <code>.btn</code> and keeps both, leaving CSS emit order—where <code>.btn</code> was placed—to decide if <code>px-8</code> wins',
              '<code>twMerge</code> không biết lớp lạ như <code>.btn</code> nên giữ cả hai, để thứ tự phát sinh CSS—chỗ đặt <code>.btn</code>—quyết định <code>px-8</code> có thắng không',
            ),
            B(
              '<code>cn()</code> throws a runtime error on unrecognized classes so developers catch custom <code>@apply</code> conflicts during testing',
              '<code>cn()</code> ném lỗi lúc chạy khi gặp lớp lạ để lập trình viên phát hiện sớm xung đột từ <code>@apply</code> khi kiểm thử',
            ),
            B(
              'It always works: any class built with <code>@apply</code> inherits the conflict groups of its inlined utilities, registering <code>.btn</code> as padding',
              'Nó luôn chạy đúng: lớp dựng bằng <code>@apply</code> thừa hưởng nhóm xung đột của tiện ích nội tuyến, nên <code>.btn</code> được nhận diện là lớp padding',
            ),
          ],
          correct: 1,
          explanation: EX(
            '<code>tailwind-merge</code> works from a static model of Tailwind\'s own utility taxonomy. It has never heard of <code>.btn</code>, cannot know that it sets padding, and refuses to guess—so it returns both classes and lets the browser decide by stylesheet emit order instead of <code>cn()</code> argument order. If <code>.btn</code> sits in <code>@layer components</code>, <code>px-8</code> (in utilities) does win deterministically; move <code>.btn</code> to <code>@layer utilities</code> or place it unlayered after <code>@tailwind utilities</code> and the exact same call silently stops overriding padding. That fragility is one of five trade-offs of <code>@apply</code>, alongside lost deduplication (measured: <code>.btn-lg</code> copies 7 of <code>.btn</code>\'s 9 declarations), reduced call-site readability, harder deletion, and awkward variants. <code>extendTailwindMerge()</code> can teach the library about custom classes, but that adds a second registry to maintain—in a codebase with components, a JSX component is usually the cleaner fix.',
            '<code>tailwind-merge</code> làm việc dựa trên mô hình tĩnh về phân loại tiện ích của chính Tailwind. Nó chưa từng biết tới <code>.btn</code>, không thể biết lớp đó đặt padding, và từ chối đoán—nên nó trả về cả hai lớp rồi để trình duyệt quyết định theo thứ tự phát sinh trong CSS thay vì thứ tự đối số của <code>cn()</code>. Nếu <code>.btn</code> nằm trong <code>@layer components</code> thì <code>px-8</code> (ở dải utilities) vẫn thắng một cách xác định; nhưng đổi <code>.btn</code> sang <code>@layer utilities</code> hoặc viết ngoài layer sau <code>@tailwind utilities</code> thì đúng lời gọi ấy âm thầm thôi ghi đè padding. Sự mong manh này là một trong năm thứ <code>@apply</code> đánh mất, cùng với phép khử trùng lặp (đo thật: <code>.btn-lg</code> chép 7 trên 9 khai báo của <code>.btn</code>), khả năng đọc ngay tại chỗ gọi, khả năng xoá an toàn và xử lý biến thể gọn gàng. <code>extendTailwindMerge()</code> có thể dạy thư viện về lớp tuỳ biến, nhưng đó là thêm một sổ đăng ký phải giữ đồng bộ—trong kho mã có tầng component, component JSX thường là cách sạch hơn.',
          ),
        }),

        mcq({
          prompt: B(
            'Three levels of contract for a design-system primitive: no <code>className</code> prop at all, <code>className</code> merged last, or <code>className</code> concatenated. Which reading of the trade-off is right?',
            'Ba mức hợp đồng cho một component nền tảng của hệ thống thiết kế: không có thuộc tính <code>className</code>, <code>className</code> hợp nhất SAU CÙNG, hoặc <code>className</code> nối chuỗi. Cách đọc nào về sự đánh đổi là đúng?',
          ),
          options: [
            B(
              'Concatenation is the honest middle ground: it appends the caller\'s class without letting it override the design system, which is the balance a primitive wants',
              'Nối chuỗi là con đường giữa trung thực: nó áp lớp của người gọi mà không cho lớp ấy ghi đè hệ thống thiết kế, đúng thế cân bằng mà một component nền tảng muốn',
            ),
            B(
              'Omitting <code>className</code> is always wrong, since a component that cannot be positioned by its parent is unusable in real layouts',
              'Bỏ <code>className</code> luôn sai, vì một component mà cha nó không định vị được thì không dùng nổi trong bố cục thật',
            ),
            B(
              'Merged-last and concatenated behave identically in production and differ only in bundle size, so either choice works if the team is consistent',
              'Hợp nhất-sau-cùng và nối chuỗi hành xử như nhau trên production, chỉ khác kích thước gói, nên chọn cách nào cũng ổn miễn cả đội nhất quán',
            ),
            B(
              'No prop is strictest and often best; merged-last holds reliably for Tailwind utilities; concatenation varies by input and offers no real contract',
              'Không có prop là chặt nhất; hợp nhất-sau-cùng giữ đúng lời hứa với tiện ích Tailwind; nối chuỗi đổi hành vi theo đầu vào nên chẳng phải hợp đồng',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The concatenated form works for classes that do not collide and fails silently for ones that do, so its behavior depends on which utilities the caller happens to choose—you cannot document it without caveats, and it passes one test while failing another. Merging last with <code>twMerge</code> keeps its override promise reliably for Tailwind utilities (though not for unconfigured custom CSS classes like <code>.btn</code>, as Q3 shows). Refusing the prop is a real option rather than a failure of imagination: a component that decides its own appearance and exposes named variants is what makes a design system a system. The open version means your <code>Button</code> does not actually control what buttons look like, and six months later an audit finds eleven visually distinct buttons all rendered by <code>&lt;Button&gt;</code>. A useful middle position exists—accept <code>className</code> for layout (margin, width, grid placement, which only the parent can know) and treat a request to change colors or padding as a request for a new variant.',
            'Dạng nối chuỗi chạy đúng với những lớp không đụng nhau và hỏng im lặng với những lớp có đụng, nên hành vi của nó phụ thuộc vào việc người gọi tình cờ chọn tiện ích nào—bạn không thể ghi tài liệu cho nó mà không kèm điều kiện, và nó qua được phép thử này nhưng hỏng đúng ca khác. Hợp nhất sau cùng qua <code>twMerge</code> giữ đúng lời hứa ghi đè với các tiện ích Tailwind (dù không áp dụng cho lớp CSS tự đặt chưa cấu hình như <code>.btn</code> ở câu 3). Từ chối thuộc tính ấy là một lựa chọn thật chứ không phải thiếu tưởng tượng: một component tự quyết diện mạo của mình và mở ra các biến thể có tên chính là thứ làm cho hệ thống thiết kế trở thành một hệ thống. Bản mở nghĩa là <code>Button</code> của bạn thật ra không kiểm soát nút trông thế nào, và sáu tháng sau một đợt rà sẽ tìm ra mười một cái nút khác nhau mà cùng do <code>&lt;Button&gt;</code> dựng ra. Có một vị trí trung dung hữu ích—nhận <code>className</code> cho bố cục (lề, chiều rộng, vị trí trong lưới, những thứ chỉ thẻ cha biết) và coi yêu cầu đổi màu hay đổi padding là yêu cầu thêm một biến thể mới.',
          ),
        }),

        mcq({
          prompt: B(
            'A caller passes <code>w-full</code> to a component and nothing changes. The class IS on an element in DevTools and the rule IS in the built CSS.' + code(
              'export function Field({ className, ...props }) {\n' +
              '  return (\n' +
              '    <div className={cn("mb-4", className)}>\n' +
              '      <label>…</label>\n' +
              '      <input {...props} />\n' +
              '    </div>\n' +
              '  );\n' +
              '}',
            ),
            'Người gọi truyền <code>w-full</code> vào một component và không có gì thay đổi. Lớp ấy CÓ trên một thẻ trong DevTools và quy tắc CÓ trong CSS đã dựng.' + code(
              'export function Field({ className, ...props }) {\n' +
              '  return (\n' +
              '    <div className={cn("mb-4", className)}>\n' +
              '      <label>…</label>\n' +
              '      <input {...props} />\n' +
              '    </div>\n' +
              '  );\n' +
              '}',
            ),
          ),
          options: [
            B(
              '<code>cn()</code> places the caller\'s classes before the base string internally, so <code>mb-4</code> overrides <code>w-full</code>; swapping the arguments fixes it',
              '<code>cn()</code> tự đảo lớp của người gọi lên trước chuỗi gốc bên trong nên <code>mb-4</code> thắng <code>w-full</code>; chỉ cần đổi thứ tự hai đối số là chạy',
            ),
            B(
              'The <code>{...props}</code> spread forwards <code>className</code> onto the <code>&lt;input&gt;</code> as well, creating duplicate rules that cancel out',
              'Phép trải <code>{...props}</code> cũng truyền <code>className</code> xuống <code>&lt;input&gt;</code>, khiến hai bản sao đè lên rồi triệt tiêu nhau',
            ),
            B(
              '<code>w-full</code> landed on the already full-width wrapper <code>&lt;div&gt;</code> instead of the <code>&lt;input&gt;</code>; wrapper components must pick and document their target',
              '<code>w-full</code> rơi vào thẻ bọc <code>&lt;div&gt;</code> vốn đã rộng hết cỡ chứ không tới <code>&lt;input&gt;</code>; component có thẻ bọc phải chọn rõ thẻ nhận lớp',
            ),
            B(
              'The component omits <code>forwardRef</code>, and without a forwarded ref React drops unrecognized layout utilities from form controls during reconciliation',
              'Component thiếu <code>forwardRef</code>, mà không có ref chuyển tiếp thì React loại bỏ những lớp bố cục lạ khỏi thẻ biểu mẫu trong lúc đối chiếu cây',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Nothing errors and the class IS applied — just on the wrong element, which is why DevTools shows it "working". The merge is correct here (caller last), the ref question is separate, and React never touches class strings. This is the wrapper trap: a component rendering more than one DOM node has to decide where <code>className</code> lands, and whichever it picks, a caller has no way to know from the outside. Two honest fixes: put <code>className</code> on the element the component\'s NAME implies, or expose two explicitly named props such as <code>className</code> and <code>inputClassName</code>. Alongside it are the other three mechanical requirements when you accept the prop at all — merge it LAST through <code>cn()</code>, spread the remaining props so <code>aria-label</code> and <code>data-testid</code> get through, and forward the ref when you wrap a real DOM element, because adding it later is a breaking change for everyone who worked around its absence.',
            'Không có lỗi nào và cái lớp CÓ được áp — chỉ là áp nhầm thẻ, và vì thế DevTools trông như nó "đang chạy". Phép hợp nhất ở đây đúng (người gọi đứng sau), chuyện ref là chuyện khác, còn React thì không bao giờ đụng vào chuỗi lớp. Đây là cái bẫy thẻ bọc: một component dựng ra nhiều hơn một nút DOM buộc phải quyết <code>className</code> rơi vào đâu, và chọn cái nào thì người gọi đứng ngoài cũng không có cách nào biết. Hai cách sửa trung thực: đặt <code>className</code> lên đúng cái thẻ mà TÊN của component gợi ra, hoặc mở hai thuộc tính có tên rõ ràng như <code>className</code> và <code>inputClassName</code>. Đi kèm nó là ba yêu cầu cơ học còn lại khi đã nhận thuộc tính này — hợp nhất nó SAU CÙNG qua <code>cn()</code>, trải các props còn lại để <code>aria-label</code> và <code>data-testid</code> đi qua được, và chuyển tiếp ref khi bạn bọc một thẻ DOM thật, vì thêm nó về sau là một thay đổi phá vỡ với mọi người đã trót lách qua sự vắng mặt của nó.',
          ),
        }),

        mcq({
          prompt: B(
            'A component ends up with <code>variant: &quot;blue&quot; | &quot;red&quot; | &quot;grey&quot; | &quot;outline-blue&quot; | … </code> — eleven members. Two naming failures are in play. Which diagnosis is right?',
            'Một component cuối cùng có <code>variant: &quot;blue&quot; | &quot;red&quot; | &quot;grey&quot; | &quot;outline-blue&quot; | … </code> — mười một thành viên. Có hai lỗi đặt tên cùng lúc. Chẩn đoán nào đúng?',
          ),
          options: [
            B(
              'Named by appearance rather than intent—breaking call sites on a rebrand—and eleven variants signals one component doing several unrelated jobs',
              'Đặt tên theo màu thay vì ý định—dễ sai khắp nơi khi đổi thương hiệu—còn mười một biến thể cho thấy nó đang gánh nhiều việc tách biệt',
            ),
            B(
              'Eleven members is healthy as long as the union is derived via <code>VariantProps</code>, because a generated type cannot drift from the variant config',
              'Mười một thành viên vẫn ổn miễn union được suy ra qua <code>VariantProps</code>, vì kiểu sinh tự động không thể trôi lệch khỏi cấu hình biến thể',
            ),
            B(
              'Only the count is an issue; color names are the clearest possible variant API because readers can picture the exact UI without opening the file',
              'Chỉ số lượng mới là vấn đề; tên màu là API biến thể rõ ràng nhất vì người đọc hình dung ngay giao diện mà không cần mở tệp component ra xem',
            ),
            B(
              'The clean fix is removing the <code>variant</code> prop entirely and letting callers pass <code>className</code> for every visual variation',
              'Cách sửa gọn là bỏ hẳn thuộc tính <code>variant</code> rồi để người gọi truyền <code>className</code> cho mọi khác biệt về giao diện',
            ),
          ],
          correct: 0,
          explanation: EX(
            '<code>variant=&quot;blue&quot;</code> records a pigment, not a role. When the brand moves from blue to green, every call site is wrong and the rename is not mechanical, because some blues meant "primary" and others just meant "blue" — the information needed to tell them apart was never written down. Name by intent (<code>primary</code>, <code>danger</code>, <code>ghost</code>) and the mapping to color lives in one place. The second failure is the opposite of too few: a union with eleven members is a component doing eleven jobs, and a <code>Button</code> and an <code>IconButton</code> that share nothing but a border radius should not be one file. The two failures are connected — too few variants is what pushes callers to <code>className</code> until the design system stops constraining anything, and the overcorrection is a variant for every visual difference anyone ever needed.',
            '<code>variant=&quot;blue&quot;</code> ghi lại một sắc tố chứ không phải một VAI TRÒ. Khi nhận diện thương hiệu chuyển từ xanh lam sang xanh lá thì mọi chỗ gọi đều sai và phép đổi tên không máy móc được, vì có chỗ "blue" nghĩa là "hành động chính" còn chỗ khác chỉ nghĩa là "màu xanh lam" — cái thông tin phân biệt hai loại ấy chưa từng được ghi lại. Đặt tên theo ý định (<code>primary</code>, <code>danger</code>, <code>ghost</code>) thì phép ánh xạ sang màu chỉ nằm ở một chỗ. Lỗi thứ hai là mặt trái của "quá ít": một union mười một thành viên là một component làm mười một việc, và một <code>Button</code> với một <code>IconButton</code> chẳng chung gì ngoài bán kính bo góc thì không nên là một file. Hai lỗi ấy nối với nhau — quá ít biến thể chính là thứ đẩy người gọi sang <code>className</code> cho tới khi hệ thống thiết kế thôi ràng buộc được gì, rồi phản ứng thái quá là đẻ ra một biến thể cho mọi khác biệt hình ảnh mà từng có ai cần.',
          ),
        }),

        mcq({
          prompt: B(
            'A codebase has hardcoded <code>#0a0a14</code> copied across many settings views, leaving the settings screen pitch black in light mode. The team extracts those surfaces into a feature-scoped <code>components/settings/primitives.tsx</code> backed by CSS variables (using no <code>dark:</code> utilities, per project rules). What made this extraction worth doing?',
            'Một kho mã sao chép cứng màu <code>#0a0a14</code> ở nhiều màn hình cài đặt, khiến trang cài đặt vẫn đen kịt ở chế độ sáng. Đội ngũ tách các bề mặt đó vào file theo tính năng <code>components/settings/primitives.tsx</code> dùng biến CSS (không dùng tiện ích <code>dark:</code> theo quy ước dự án). Điều gì làm cuộc tách này đáng làm?',
          ),
          options: [
            B(
              'File size discipline: keeping shared primitives inside one small module under 400 lines is the primary metric that justifies component extraction',
              'Kỷ luật kích thước file: gom các thành phần nền tảng vào một mô-đun gọn dưới 400 dòng là thước đo chính để biện minh cho việc tách component',
            ),
            B(
              'The duplicated code was broken in many places at once, so extracting and switching to variables was a correctness fix rather than mere tidying',
              'Đoạn mã bị lặp đang sai ở nhiều chỗ cùng lúc, nên việc tách ra rồi đổi sang biến CSS là sửa lỗi tính đúng đắn chứ không chỉ dọn cho gọn',
            ),
            B(
              'Global reuse: moving the primitives into a central <code>components/ui/</code> layer so every feature area in the app shares one identical button',
              'Tái sử dụng toàn cục: dời các thành phần vào thư mục <code>components/ui/</code> chung để mọi phân hệ trong ứng dụng dùng chung một kiểu nút',
            ),
            B(
              'Variant alignment: swapping every <code>dark:</code> utility for a custom <code>theme-dark:</code> prefix configured in Tailwind to match the global dark class',
              'Đồng bộ biến thể: thay toàn bộ tiện ích <code>dark:</code> bằng tiền tố <code>theme-dark:</code> tuỳ biến trong Tailwind cho khớp lớp tối toàn cục',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Duplication is a maintenance cost when the copies are correct and a correctness cost when they are not, and the second is a much better reason to extract — it is the one that shows up in incident reports. Every copy of <code>#0a0a14</code> was a place the light theme could not reach, and there was no single place to fix it. Two details of the fix are worth carrying. It is feature-scoped (<code>components/settings/primitives.tsx</code>, not a global <code>ui/</code> folder), a deliberate trade of some duplication for the ability to change the settings button without a regression sweep across finance and language. And it honours the repository rule from the 2026-07-02 incident: the global dark class is <code>theme-dark</code>, <code>.dark</code> is reserved for the Notes wrapper, and there is no <code>theme-dark:</code> variant — the file reads CSS variables instead, so it follows whichever theme is active with no second code path. The trap next door: extracting the components while leaving the hardcoded hex feels like progress and changes nothing a user can see.',
            'Sự trùng lặp là chi phí BẢO TRÌ khi các bản sao đúng, và là chi phí TÍNH ĐÚNG khi chúng sai — cái thứ hai là lý do tách hay hơn hẳn, và là cái xuất hiện trong các báo cáo sự cố. Mỗi bản sao của <code>#0a0a14</code> là một chỗ mà theme sáng không với tới được, và chẳng có một chỗ duy nhất nào để sửa. Hai chi tiết của cách sửa đáng mang theo. Nó bó theo TÍNH NĂNG (<code>components/settings/primitives.tsx</code> chứ không phải một thư mục <code>ui/</code> toàn cục), một sự đánh đổi có chủ ý: chịu chút trùng lặp để đổi lấy khả năng sửa cái nút của settings mà không phải quét hồi quy khắp finance với language. Và nó tôn trọng luật của kho từ sự cố 02/07/2026: lớp tối toàn cục là <code>theme-dark</code>, <code>.dark</code> để dành cho khung Notes, và KHÔNG hề có biến thể <code>theme-dark:</code> nào — file này đọc biến CSS thay thế, nên nó bám theo bất cứ theme nào đang bật mà không cần đường mã thứ hai. Cái bẫy ngay bên cạnh: tách component ra mà để nguyên mã hex đóng cứng thì cảm giác như đã tiến bộ, còn người dùng thì chẳng thấy gì đổi.',
          ),
        }),
        // ── Chương 5 — Cấu hình ─────────────────────────────────────────
        mcq({
          prompt: B(
            'A config adjusts one shade of gray. Built on 3.4.14, these are the real emitted values:' + code(
              'theme: { extend: { colors: { gray: { 500: "#888888" } } } }\n' +
              '\n' +
              '.bg-gray-500 { background-color: rgb(136 136 136 / …) }\n' +
              '.bg-gray-700 { background-color: rgb(55 65 81 / …) }\n' +
              '.bg-gray-950 { background-color: rgb(3 7 18 / …) }',
            ) + 'What does that show about how <code>extend</code> merges?',
            'Một config chỉnh một sắc xám. Dựng trên 3.4.14, đây là các giá trị THẬT được phát sinh:' + code(
              'theme: { extend: { colors: { gray: { 500: "#888888" } } } }\n' +
              '\n' +
              '.bg-gray-500 { background-color: rgb(136 136 136 / …) }\n' +
              '.bg-gray-700 { background-color: rgb(55 65 81 / …) }\n' +
              '.bg-gray-950 { background-color: rgb(3 7 18 / …) }',
            ) + 'Điều đó cho thấy gì về cách <code>extend</code> trộn?',
          ),
          options: [
            B(
              'The merge is one level deep, so the whole default <code>gray</code> family was replaced — the other shades only survive because Preflight re-declares them',
              'Phép trộn chỉ sâu một tầng nên trọn họ <code>gray</code> mặc định đã bị thay — các sắc còn lại chỉ sống sót vì Preflight khai lại chúng',
            ),
            B(
              'Nothing about merging: color families are special-cased and always merged, while every other theme key inside <code>extend</code> replaces wholesale',
              'Không nói gì về phép trộn: họ màu được xử lý riêng và luôn được trộn, còn mọi khoá theme khác bên trong <code>extend</code> đều thay thế trọn gói',
            ),
            B(
              '<code>extend</code> merges DEEPLY: <code>gray</code> keeps all eleven steps and only 500 is overridden, so adjusting two shades does not mean respelling the family',
              '<code>extend</code> trộn SÂU: <code>gray</code> giữ đủ mười một bậc và chỉ 500 bị đè, nên chỉnh hai sắc không có nghĩa là phải chép lại cả họ',
            ),
            B(
              'It shows the build silently fell back to the default palette, because supplying a partial family is invalid and Tailwind discards the whole entry',
              'Nó cho thấy bản dựng âm thầm lùi về bảng màu mặc định, vì cung cấp một họ khuyết là không hợp lệ nên Tailwind vứt cả mục đó đi',
            ),
          ],
          correct: 2,
          explanation: EX(
            '⚠️ <b>The machine disagrees with the course here, and the exam follows the machine.</b> Lesson 5.1\'s trap says that extending a color family "does not merge with Tailwind\'s gray — it replaces that family entirely, even though you are inside extend… if you want to adjust two shades of gray, you must respell all eleven". On 3.4.14 that is not what happens: <code>resolveConfig</code> reports all eleven keys 50…950 present, and the build emits <code>gray-700</code> and <code>gray-950</code> at their default values alongside the overridden <code>gray-500</code>. <code>extend</code> merges recursively through nested objects. The other half of the lesson IS correct and is the half that bites: a key written OUTSIDE <code>extend</code> replaces that key wholesale — measured, <code>theme: { colors: { gray: {…} } }</code> leaves exactly one family and deletes the other 26, while <code>theme: { spacing: {…} }</code> deletes the spacing scale and leaves the colors untouched. Replacement is per key, and it is the nesting level, not the family, that decides.',
            '⚠️ <b>Ở chỗ này máy khác giáo trình, và đề theo MÁY.</b> Mục "Trap" của bài 5.1 nói rằng mở rộng một họ màu thì "không trộn với gray của Tailwind — nó thay trọn họ ấy, kể cả khi bạn đang ở trong extend… muốn chỉnh hai sắc xám thì phải chép lại cả mười một". Trên 3.4.14 thì không phải vậy: <code>resolveConfig</code> báo đủ mười một khoá 50…950, và bản dựng phát sinh <code>gray-700</code> với <code>gray-950</code> ở giá trị mặc định của chúng bên cạnh <code>gray-500</code> đã bị đè. <code>extend</code> trộn ĐỆ QUY qua các object lồng nhau. Nửa còn lại của bài thì ĐÚNG, và đó mới là nửa cắn người: một khoá viết NGOÀI <code>extend</code> thay trọn khoá đó — đo thật, <code>theme: { colors: { gray: {…} } }</code> để lại đúng một họ và xoá 26 họ kia, còn <code>theme: { spacing: {…} }</code> xoá thang khoảng cách và để nguyên phần màu. Phép thay là THEO TỪNG KHOÁ, và thứ quyết định là bậc lồng nhau chứ không phải cái họ màu.',
          ),
        }),

        mcq({
          prompt: B(
            'A config key can be written as a function receiving the resolved theme. Why is this form worth the extra syntax?' + code(
              'extend: {\n' +
              "  spacing: { nav: '4rem' },\n" +
              '  minHeight: ({ theme }) => ({\n' +
              "    'screen-1/2': '50vh',\n" +
              "    'below-nav': `calc(100vh - ${theme('spacing.nav')})`,\n" +
              '  }),\n' +
              '}',
            ),
            'Một khoá config có thể viết dưới dạng hàm nhận theme đã giải. Vì sao dạng ấy đáng phần cú pháp phụ trội?' + code(
              'extend: {\n' +
              "  spacing: { nav: '4rem' },\n" +
              '  minHeight: ({ theme }) => ({\n' +
              "    'screen-1/2': '50vh',\n" +
              "    'below-nav': `calc(100vh - ${theme('spacing.nav')})`,\n" +
              '  }),\n' +
              '}',
            ),
          ),
          options: [
            B(
              'It defers evaluation to runtime so config values can read browser environment settings and change between development and production',
              'Nó hoãn việc tính tới lúc chạy để giá trị cấu hình đọc được thiết lập trình duyệt và khác nhau giữa bản phát triển với production',
            ),
            B(
              'It is the only way to register a key containing a slash, because a plain object literal cannot hold <code>screen-1/2</code> as a key',
              'Đó là cách duy nhất để khai báo một khoá chứa dấu gạch chéo, vì object literal thuần không giữ được <code>screen-1/2</code> làm tên khoá',
            ),
            B(
              'It keeps one source of truth: deriving <code>below-nav</code> from <code>spacing.nav</code> prevents copies from drifting when the token changes',
              'Nó giữ một nguồn sự thật: suy ra <code>below-nav</code> từ <code>spacing.nav</code> giúp tránh lệch bản sao khi giá trị gốc thay đổi',
            ),
            B(
              'It makes generated utilities respond to the viewport, because <code>theme()</code> is re-evaluated on window resize in the browser',
              'Nó làm tiện ích phát sinh tự thích ứng theo viewport, vì <code>theme()</code> được tính lại mỗi khi cửa sổ trình duyệt đổi cỡ',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The config is evaluated once at build time—nothing here reaches the browser and nothing re-evaluates on resize. What the function form buys is that one config entry can be derived from another instead of duplicating a literal value. Here <code>below-nav</code> reads <code>spacing.nav</code> directly; if the nav height later changes from <code>4rem</code> to <code>3.5rem</code>, both spacing utilities and <code>min-h-below-nav</code> stay in sync automatically instead of silently drifting. (Note that in Tailwind 3.4, keys like <code>maxHeight</code> and <code>minHeight</code> already include the default <code>spacing</code> scale, so the function form is specifically valuable for computed values and cross-key references.) It is also worth knowing which keys carry the most leverage: adding one <code>spacing</code> key feeds dozens of utilities at once (padding, margin, gap, width, height, and more).',
            'Config được tính đúng một lần lúc dựng—không thứ gì ở đây tới được trình duyệt và không gì được tính lại khi đổi cỡ cửa sổ. Cái mà dạng hàm mua được là một mục config có thể được suy ra từ mục khác thay vì chép cứng giá trị ở nhiều nơi. Ở đây <code>below-nav</code> đọc thẳng <code>spacing.nav</code>; nếu sau này chiều cao thanh điều hướng đổi từ <code>4rem</code> sang <code>3.5rem</code>, cả tiện ích spacing lẫn <code>min-h-below-nav</code> đều tự đồng bộ thay vì âm thầm trôi lệch. (Lưu ý rằng trên Tailwind 3.4, các khoá như <code>maxHeight</code> và <code>minHeight</code> mặc định đã gồm sẵn thang <code>spacing</code>, nên dạng hàm hữu ích nhất khi tính giá trị dẫn xuất hoặc tham chiếu chéo sang khoá khác.) Cũng đáng nhớ khoá có đòn bẩy lớn nhất là <code>spacing</code>: thêm một khoá mới lập tức nuôi hàng chục tiện ích cùng lúc (padding, margin, gap, width, height và nhiều nữa).',
          ),
        }),

        mcq({
          prompt: B(
            'An audit greps for every literal use of four config colors and gets zero for all four. Before deleting them, what is the honest next step, and why?',
            'Một đợt rà grep mọi lượt dùng NGUYÊN VĂN của bốn màu trong config và nhận về số không cho cả bốn. Trước khi xoá chúng, bước tiếp theo trung thực là gì, và vì sao?',
          ),
          options: [
            B(
              'Nothing further: a class that appears nowhere in the source cannot be generated, so a zero from the scanner\'s own vocabulary is conclusive',
              'Không cần gì thêm: một lớp không xuất hiện ở đâu trong mã nguồn thì không thể được sinh ra, nên số không từ chính vốn từ của bộ quét là kết luận dứt điểm',
            ),
            B(
              'Run a plain-text search for the bare token name, since literal class greps miss names assembled via template strings or runtime maps',
              'Tìm văn bản thuần theo tên token trần, vì phép grep tên lớp nguyên văn sẽ bỏ sót những tên được ghép bằng chuỗi mẫu hoặc ánh xạ lúc chạy',
            ),
            B(
              'Rebuild with <code>--minify</code> and diff the output size, since an unused color costs bytes and the diff proves whether it was really unused',
              'Dựng lại với <code>--minify</code> rồi so dung lượng đầu ra, vì màu không dùng vẫn tốn byte và phép so chứng minh nó có thật sự thừa không',
            ),
            B(
              'Delete them immediately: a zero-use config entry is by definition dead weight, and leaving it is what let the count reach four in the first place',
              'Xoá ngay: một mục config không ai dùng thì theo định nghĩa là gánh nặng chết, và để nó lại chính là thứ khiến con số leo lên bốn ngay từ đầu',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The grep has the same blind spot as the linter from Chapter 3: it finds classes written literally and is structurally unable to see one composed at runtime. So a zero means "no LITERAL uses", not "no uses" — and deleting on that basis breaks whatever was reaching the color the other way. On this codebase the bare-name search also returns nothing for the four light colors, which is why the conclusion stands there. The second half matters more than the procedure: a zero on one half of a matched pair is not tidiness debt, it is a design that did not take, and it usually points at a live bug. Here it points at the settings screen staying black in light mode, because 2,677 uses of theme-named colors had nothing to switch to. Deleting the four zero-use entries would tidy the symptom and leave the cause exactly where it was.',
            'Phép grep có đúng điểm mù của bộ lint ở chương 3: nó tìm được lớp viết nguyên văn và về mặt cấu trúc thì không thể thấy lớp ghép lúc chạy. Nên số không nghĩa là "không có lượt dùng NGUYÊN VĂN" chứ không phải "không có lượt dùng nào" — và xoá dựa trên đó là làm hỏng bất cứ thứ gì đang với tới cái màu ấy bằng đường kia. Trên kho này, phép tìm tên trần cũng trả về không cho bốn màu sáng, nên kết luận ở đó đứng vững. Nửa sau quan trọng hơn cái thủ tục: số không ở một nửa của một cặp không phải nợ dọn dẹp, mà là một thiết kế KHÔNG ĐƯỢC ĐÓN NHẬN, và nó thường chỉ vào một con bọ đang sống. Ở đây nó chỉ vào việc màn hình cài đặt vẫn đen ở chế độ sáng, vì 2.677 lượt dùng những màu đặt tên theo theme chẳng có gì để chuyển sang. Xoá bốn mục không ai dùng chỉ dọn được triệu chứng và để nguyên nguyên nhân ở đúng chỗ cũ.',
          ),
        }),

        mcq({
          prompt: B(
            'A paired light/dark color palette in the config (separate tokens like <code>darkcard</code> and <code>lightcard</code>) failed because using it correctly required adding a second class at every call site, leaving the light half unused. Which other config entries share that same failure mode?',
            'Một bảng màu chia cặp sáng/tối trong config (các token riêng như <code>darkcard</code> và <code>lightcard</code>) đã thất bại vì muốn dùng đúng thì phải nhớ thêm lớp thứ hai ở mọi chỗ gọi, khiến nửa sáng bị bỏ quên. Những mục config nào khác có cùng kiểu thất bại đó?',
          ),
          options: [
            B(
              'None: the failure is specific to color tokens, because only colors have light and dark counterparts that must switch with the active theme',
              'Không mục nào: thất bại này chỉ xảy ra với token màu, vì chỉ màu sắc mới có cặp sáng/tối cần chuyển đổi theo theme đang bật',
            ),
            B(
              'Entries written as theme functions, because deferred evaluation lets the resolved output diverge from what developers read in the config file',
              'Các mục viết dưới dạng hàm theme, vì cơ chế tính trễ khiến giá trị giải ra có thể khác với thứ lập trình viên đọc trong tệp cấu hình',
            ),
            B(
              'Only entries that generate multiple utilities at once, since a single-utility token cannot require a paired step by construction',
              'Chỉ những mục sinh cùng lúc nhiều tiện ích, vì một token chỉ tạo một tiện ích thì tự bản thân đã không thể đòi hỏi bước đi kèm',
            ),
            B(
              'Any entry whose correct use requires remembering a companion rule—like a shadow assuming one background—because teams half-apply it',
              'Mọi mục đòi người dùng phải nhớ thêm quy tắc đi kèm—như bóng đổ giả định một nền riêng—vì sớm muộn chúng cũng bị áp nửa vời',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The measured failure was 2,677 uses of the dark half against zero uses of the light half, and the cause was structural rather than about color: choosing between a pair requires a variant at every use site, forgetting the second half is invisible until someone opens the other theme, and the repository forbids <code>dark:</code> outside Notes so there was no sanctioned mechanism for choosing at all. Generalize that and the rule is about MEMORY, not about hue: prefer entries that are correct on their own, because those cannot be forgotten halfway. The design that won in the same codebase is the one-name-per-role variable palette — <code>text-text-primary</code> is correct in both themes with nothing to remember, and it is used 5,558 times across the <code>text</code> family, more than any other custom family in the config.',
            'Thất bại đo được là 2.677 lượt dùng nửa tối so với không lượt nào của nửa sáng, và nguyên nhân mang tính cấu trúc chứ không phải chuyện màu mè: chọn giữa một cặp thì cần một biến thể ở mọi chỗ dùng, quên mất nửa thứ hai thì vô hình cho tới khi có ai mở theme kia ra, và kho này lại cấm <code>dark:</code> ngoài Notes nên chẳng có cơ chế chọn nào được phép cả. Khái quát lên thì luật này nói về TRÍ NHỚ chứ không nói về sắc độ: hãy ưu tiên những mục tự nó đã đúng, vì những mục ấy không thể bị quên nửa chừng. Thiết kế thắng cuộc trong cùng kho mã là bảng màu biến một-tên-cho-một-vai-trò — <code>text-text-primary</code> đúng ở cả hai theme mà chẳng phải nhớ gì, và họ <code>text</code> được dùng 5.558 lần, nhiều hơn mọi họ tuỳ biến khác trong config.',
          ),
        }),

        mcq({
          prompt: B(
            'Three layers of color naming: primitive (<code>slate-900</code>, <code>#0f172a</code>), semantic (<code>--bg-card</code>, <code>--text-primary</code>) and component (the class a developer types). There is a one-question test for whether a name belongs to the semantic layer. What is it?',
            'Ba tầng đặt tên màu: nguyên thuỷ (<code>slate-900</code>, <code>#0f172a</code>), ngữ nghĩa (<code>--bg-card</code>, <code>--text-primary</code>) và component (cái lớp lập trình viên gõ). Có một câu hỏi duy nhất để kiểm một cái tên có thuộc tầng ngữ nghĩa hay không. Câu ấy là gì?',
          ),
          options: [
            B(
              '"Does the name appear in more than one file?" — a name used in one place is a local detail and belongs to the primitive layer wherever it is defined',
              '"Cái tên này có xuất hiện ở hơn một file không?" — tên chỉ dùng một chỗ là chi tiết cục bộ và thuộc tầng nguyên thuỷ, dù nó được định nghĩa ở đâu',
            ),
            B(
              '"If the design changed, would this name become a lie?" — <code>bg-blue-600</code> breaks on a rebrand and <code>bg-darkcard</code> breaks on adding a light theme; <code>bg-card</code> survives both',
              '"Nếu thiết kế đổi, cái tên này có thành một lời nói dối không?" — <code>bg-blue-600</code> vỡ khi đổi nhận diện và <code>bg-darkcard</code> vỡ khi thêm theme sáng; <code>bg-card</code> sống sót cả hai',
            ),
            B(
              '"Is the value a CSS variable?" — semantic names resolve at runtime by definition, so anything holding a literal hex is a primitive',
              '"Giá trị của nó có phải một biến CSS không?" — tên ngữ nghĩa theo định nghĩa là giải lúc chạy, nên thứ gì giữ một mã hex nguyên văn đều là nguyên thuỷ',
            ),
            B(
              '"Is it used more than a thousand times?" — heavy use is what promotes a name into the semantic layer, which is why <code>darkborder</code> at 1,409 uses qualifies',
              '"Nó có được dùng quá một nghìn lần không?" — mức dùng nặng là thứ nâng một cái tên lên tầng ngữ nghĩa, nên <code>darkborder</code> với 1.409 lượt dùng là đủ tiêu chuẩn',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The test is mechanical because it names the axis of change. Rebrand blue to green and <code>bg-blue-600</code> is wrong everywhere it meant "primary action" — and the rename is not mechanical, because some blues meant primary and others just meant blue. Add a light theme and <code>bg-darkcard</code> is wrong everywhere it meant "card surface". Both encoded something that turned out to be variable. Two more failing shapes are worth recognising: a name that encodes a PLACE (<code>sidebar-bg</code>) breaks when the same surface appears in a modal, and a semantic name that is secretly a pigment — <code>primary</code> used for backgrounds, borders, text and focus rings at once — cannot be changed independently and needs splitting into <code>bg-primary</code>, <code>text-on-primary</code> and <code>border-primary</code>. Being a CSS variable does not make a name semantic and 1,409 uses do not either; both of those are true of <code>darkborder</code>, which is the counter-example the codebase supplies.',
            'Phép kiểm này máy móc được vì nó gọi tên cái TRỤC thay đổi. Đổi nhận diện từ xanh lam sang xanh lá thì <code>bg-blue-600</code> sai ở mọi chỗ nó từng có nghĩa "hành động chính" — và phép đổi tên không máy móc được, vì có chỗ "blue" nghĩa là primary còn chỗ khác chỉ nghĩa là màu xanh lam. Thêm một theme sáng thì <code>bg-darkcard</code> sai ở mọi chỗ nó có nghĩa "mặt của thẻ bài". Cả hai đều mã hoá một thứ hoá ra lại biến thiên. Còn hai hình dạng hỏng nữa đáng nhận diện: cái tên mã hoá một NƠI CHỐN (<code>sidebar-bg</code>) vỡ khi cùng cái mặt ấy xuất hiện trong một hộp thoại, và một cái tên ngữ nghĩa mà thật ra là sắc tố — <code>primary</code> dùng cho nền, viền, chữ và vòng focus cùng lúc — thì không đổi độc lập được và cần chẻ thành <code>bg-primary</code>, <code>text-on-primary</code> và <code>border-primary</code>. Là biến CSS không làm một cái tên thành ngữ nghĩa, và 1.409 lượt dùng cũng không: cả hai điều đó đều đúng với <code>darkborder</code>, phản ví dụ mà chính kho mã này cung cấp.',
          ),
        }),

        mcq({
          prompt: B(
            'Renaming <code>darkbg</code> to a semantic role token across 641 call sites follows four steps: (1) add the new token alongside <code>darkbg</code>, (2) point its variable at the OLD hex value so both render identically, (3) migrate call sites in batches, and (4) assign the new light-theme value. Why is keeping Step 2 separate worth the extra pass instead of switching to the new color while renaming?',
            'Đổi tên <code>darkbg</code> sang một token theo vai trò trên 641 chỗ gọi gồm bốn bước: (1) thêm token mới song song với <code>darkbg</code>, (2) trỏ biến của nó vào mã hex CŨ để cả hai hiển thị giống hệt, (3) chuyển dần chỗ gọi theo từng lô, và (4) đặt giá trị mới cho theme sáng. Vì sao nên tách riêng bước 2 thay vì đổi luôn màu mới trong lúc đổi tên?',
          ),
          options: [
            B(
              'Because Tailwind caches resolved hex values across builds, so a light-theme value will not take effect until a separate deploy invalidates the cache',
              'Vì Tailwind lưu đệm giá trị hex đã giải qua nhiều bản dựng, nên giá trị theme sáng sẽ không có hiệu lực cho tới khi một lần deploy riêng xoá đệm',
            ),
            B(
              'Because a Tailwind config cannot define two color tokens with different CSS values at the same time until the legacy name is removed',
              'Vì tệp cấu hình Tailwind không thể khai báo đồng thời hai token màu mang giá trị CSS khác nhau trước khi tên cũ được xoá bỏ',
            ),
            B(
              'Because combining rename and value change makes every visual diff ambiguous—hiding rename bugs inside intended color shifts across 641 sites',
              'Vì gộp đổi tên với đổi màu làm mọi khác biệt hình ảnh trở nên mập mờ—khó phân biệt lỗi đổi tên với màu mới cố ý trên 641 chỗ',
            ),
            B(
              'Because CSS custom properties cannot be overridden inside a light-theme selector while any legacy utility class still appears in the source tree',
              'Vì biến CSS tuỳ chỉnh không thể bị ghi đè trong khối theme sáng chừng nào lớp tiện ích cũ vẫn còn xuất hiện trong mã nguồn',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Making the new name a visual synonym first (Step 2) is what turns a 641-site refactor into a boring one, and boring is the goal—every batch in Step 3 changes nothing visually, so reviewers only confirm the rename mapping with no visual changes to second-guess. Skip Step 2 and both changes land at once: any shifted pixel could be a bad rename or an intended new color, with no fast way to tell them apart across 641 sites. Keeping the four steps separate lets Step 4 flip every migrated call site to the new light value cleanly in one step once the rename is verified.',
            'Biến cái tên mới thành từ đồng nghĩa về mặt hình ảnh trước (bước 2) là thứ giúp cuộc tái cấu trúc 641 chỗ trở nên nhàm chán, mà nhàm chán mới là mục tiêu—mỗi lô ở bước 3 không đổi gì trên giao diện nên người review chỉ cần kiểm tra đúng phép đổi tên, không phải đoán hành vi. Bỏ bước 2 thì hai thay đổi ập tới cùng lúc: bất kỳ pixel nào lệch màu cũng có thể là lỗi đổi tên hoặc màu mới cố ý, rất khó phân biệt trên 641 chỗ. Tách bạch đủ bốn bước giúp bước 4 đổi toàn bộ chỗ đã chuyển sang giá trị theme sáng gọn gàng sau khi phần đổi tên đã được xác nhận.',
          ),
        }),

        mcq({
          prompt: B(
            'An accessibility audit greps for <code>motion-reduce:animate-none</code> next to each animated class and reports six unguarded infinite animations. The finding was WRONG. What was the mistake, and what is the rule?',
            'Một đợt rà trợ năng grep tìm <code>motion-reduce:animate-none</code> bên cạnh từng lớp hoạt ảnh rồi báo sáu hoạt ảnh vô hạn không được canh chừng. Kết luận ấy SAI. Sai ở đâu, và luật rút ra là gì?',
          ),
          options: [
            B(
              'The regex missed single-quoted and template-literal attributes and under-counted—always validate a grep on a known match before reporting it',
              'Biểu thức grep khớp thiếu dấu nháy đơn và chuỗi mẫu nên đếm hụt—cần thử grep trên một dòng chắc chắn khớp trước khi tin vào báo cáo',
            ),
            B(
              'It checked only one mechanism and missed a global CSS <code>prefers-reduced-motion</code> block—enumerate every valid guard before reporting a gap',
              'Nó chỉ kiểm một cơ chế mà bỏ sót khối CSS <code>prefers-reduced-motion</code> toàn cục—hãy liệt kê đủ mọi cách canh chừng trước khi báo thiếu',
            ),
            B(
              'Transform-only animations run on the GPU compositor thread rather than layout, which exempts them from reduced-motion accessibility rules',
              'Hoạt ảnh chỉ dùng transform chạy trên luồng tổng hợp GPU thay vì bố cục, nên chúng được miễn toàn bộ yêu cầu trợ năng về giảm chuyển động',
            ),
            B(
              'Nine of thirteen declared animations are unused, making six unguarded infinite animations impossible arithmetic',
              'Chín trong mười ba hoạt ảnh khai báo không ai dùng, nên sáu hoạt ảnh không canh chừng là phép tính bất khả',
            ),
          ],
          correct: 1,
          explanation: EX(
            'There are two ways to guard an animation and the audit checked one. The variant form <code>animate-float motion-reduce:animate-none</code> is visible at the call site and greppable, and must be repeated at every use — so the fifth use added six months later is the one that forgets. The CSS form is a single <code>@media (prefers-reduced-motion: reduce)</code> block naming the classes; it covers every use forever including ones added later, and it is invisible from the component, which is exactly what tripped the audit. This repository uses both, and all four of its live animations are named in the CSS block. A false negative in an audit is worse than no audit: acting on this one would have added a redundant variant to six elements, and the next reader would see the variant on some uses and not others and conclude the bare ones are bugs. A wrong audit does not stay wrong quietly — it propagates into the code as noise.',
            'Có HAI cách canh một hoạt ảnh và bản rà chỉ kiểm một. Dạng biến thể <code>animate-float motion-reduce:animate-none</code> nhìn thấy được ngay tại chỗ gọi và grep ra được, nhưng phải lặp lại ở MỌI lượt dùng — nên lượt thứ năm thêm vào sáu tháng sau chính là lượt bị quên. Dạng CSS là một khối <code>@media (prefers-reduced-motion: reduce)</code> duy nhất nêu tên các lớp; nó phủ mọi lượt dùng mãi mãi kể cả lượt thêm sau này, và nó VÔ HÌNH từ phía component — đúng thứ đã làm bản rà vấp. Kho này dùng cả hai, và cả bốn hoạt ảnh đang sống đều được nêu tên trong khối CSS. Một âm tính giả trong một bản rà còn tệ hơn không rà: hành động theo nó là thêm một biến thể thừa vào sáu thẻ, rồi người đọc sau thấy biến thể ấy ở vài chỗ mà không có ở chỗ khác sẽ kết luận mấy chỗ trơn là bọ. Một bản rà sai không nằm im mà sai — nó lan vào mã dưới dạng nhiễu.',
          ),
        }),

        mcq({
          prompt: B(
            'A Tailwind 3.4 plugin produces this output for <code>class="hocus:p-4 writing-vertical hocus:md:p-2"</code>:' + code(
              "plugin(({ addVariant, addUtilities }) => {\n" +
              "  addVariant('hocus', ['&:hover', '&:focus-visible']);\n" +
              "  addUtilities({ '.writing-vertical': { 'writing-mode': 'vertical-rl' } });\n" +
              '})\n' +
              '\n' +
              '.writing-vertical          { writing-mode: vertical-rl }\n' +
              '.hocus\\:p-4:hover         { padding: 1rem }\n' +
              '.hocus\\:p-4:focus-visible { padding: 1rem }\n' +
              '@media (min-width: 768px) {\n' +
              '  .hocus\\:md\\:p-2:hover         { padding: 0.5rem }\n' +
              '  .hocus\\:md\\:p-2:focus-visible { padding: 0.5rem }\n' +
              '}',
            ) + 'Which half of this plugin earns the dependency, and which does not?',
            'Một plugin trên Tailwind 3.4 sinh ra toàn bộ đầu ra này cho <code>class="hocus:p-4 writing-vertical hocus:md:p-2"</code>:' + code(
              "plugin(({ addVariant, addUtilities }) => {\n" +
              "  addVariant('hocus', ['&:hover', '&:focus-visible']);\n" +
              "  addUtilities({ '.writing-vertical': { 'writing-mode': 'vertical-rl' } });\n" +
              '})\n' +
              '\n' +
              '.writing-vertical          { writing-mode: vertical-rl }\n' +
              '.hocus\\:p-4:hover         { padding: 1rem }\n' +
              '.hocus\\:p-4:focus-visible { padding: 1rem }\n' +
              '@media (min-width: 768px) {\n' +
              '  .hocus\\:md\\:p-2:hover         { padding: 0.5rem }\n' +
              '  .hocus\\:md\\:p-2:focus-visible { padding: 0.5rem }\n' +
              '}',
            ) + 'Nửa nào của plugin này xứng với một gói phụ thuộc, và nửa nào không?',
          ),
          options: [
            B(
              'Neither half: both custom variants and static utilities are easy to write in plain CSS, so plugins only pay off when reading theme values',
              'Không nửa nào: cả biến thể tuỳ chỉnh lẫn tiện ích tĩnh đều viết gọn bằng CSS thuần, nên plugin chỉ đáng dùng khi cần đọc giá trị theme',
            ),
            B(
              '<code>addVariant</code> earns it—it composes with every utility and <code>md:</code>; one fixed <code>addUtilities</code> rule is three lines in <code>@layer utilities</code>',
              '<code>addVariant</code> xứng vì ghép được với mọi tiện ích và <code>md:</code>; còn một quy tắc cố định trong <code>addUtilities</code> chỉ là ba dòng ở <code>@layer utilities</code>',
            ),
            B(
              '<code>addUtilities</code> earns it because plugin-registered utilities are recognized automatically by <code>tailwind-merge</code> while hand-written CSS is not',
              '<code>addUtilities</code> xứng vì tiện ích do plugin đăng ký được <code>tailwind-merge</code> tự động nhận diện còn CSS viết tay thì không',
            ),
            B(
              'Both equally: rules registered in a plugin are tree-shaken by Tailwind, whereas rules written in <code>@layer utilities</code> always ship in the bundle',
              'Cả hai như nhau: quy tắc đăng ký qua plugin được Tailwind rung cây loại bỏ, còn quy tắc viết trong <code>@layer utilities</code> luôn đi theo bản dựng',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Read the output: one <code>addVariant</code> line produced two rules per utility, and the variant composed with <code>md:</code> to produce two more inside the media query—for every utility in the framework, present and future. Reproducing that by hand is not 300 lines; it is impossible. The utility half is the opposite: <code>.writing-vertical</code> is one static rule (not built into Tailwind 3.4 core), and wrapping it in a plugin buys nothing over three lines in <code>@layer utilities</code> (which Tailwind also tree-shakes when unused). The third plugin form, not shown here, is the one that most justifies the machinery—generating a family of utilities from the resolved theme, so adding a spacing key automatically produces the matching utility instead of a parallel list to maintain. Note the broader trade-off too: a third-party plugin like <code>@tailwindcss/typography</code> brings opinionated color defaults along with its code, so teams sometimes choose hand-written CSS over fighting a plugin\'s decisions.',
            'Đọc đầu ra: một dòng <code>addVariant</code> đẻ ra hai quy tắc cho mỗi tiện ích, và biến thể ấy kết hợp được với <code>md:</code> để đẻ thêm hai quy tắc nữa bên trong truy vấn media—cho mọi tiện ích của khung, hiện tại lẫn tương lai. Tái tạo chuyện đó bằng tay không phải 300 dòng, mà là bất khả. Nửa tiện ích thì ngược lại: <code>.writing-vertical</code> là một quy tắc tĩnh (chưa có sẵn trong lõi Tailwind 3.4), và bọc nó trong plugin chẳng mua được gì so với ba dòng trong <code>@layer utilities</code> (thứ Tailwind cũng tự rung cây loại bỏ khi không dùng). Dạng plugin thứ ba mới là dạng biện minh mạnh nhất cho cả bộ máy—sinh cả một họ tiện ích từ theme đã giải, để thêm một khoá spacing là tự động có tiện ích tương ứng thay vì nuôi danh sách song song. Cũng để ý sự đánh đổi chung: một plugin bên thứ ba như <code>@tailwindcss/typography</code> mang theo cả các quyết định màu mặc định, nên nhiều đội chọn tự viết CSS kiểm soát được thay vì phải đấu với mặc định của plugin.',
          ),
        }),

        // ── Chương 6 — Biến CSS ─────────────────────────────────────────
        mcq({
          prompt: B(
            'A preview pane must render in the opposite theme to the page around it (for instance, a dark preview inside a light page, or a light preview inside a dark page), using the SAME component and class names:' + code(
              '<div class="bg-card">                      <!-- page theme -->\n' +
              '  <div style="--bg-card:#18191a; --text-primary:#e4e6eb">\n' +
              '    <div class="bg-card text-text-primary">…</div>\n' +
              '  </div>\n' +
              '</div>',
            ) + 'Why does redefining CSS variables on the wrapper work, and why do Tailwind\'s built-in <code>dark:</code> utilities (whether media-based or class-based on <code>&lt;html&gt;</code>) fall short here?',
            'Một khung xem trước phải hiển thị theo theme ngược với trang bao quanh (ví dụ khung tối trong trang sáng, hoặc khung sáng trong trang tối), dùng CÙNG component và cùng tên lớp:' + code(
              '<div class="bg-card">                      <!-- theme của trang -->\n' +
              '  <div style="--bg-card:#18191a; --text-primary:#e4e6eb">\n' +
              '    <div class="bg-card text-text-primary">…</div>\n' +
              '  </div>\n' +
              '</div>',
            ) + 'Vì sao định nghĩa lại biến CSS trên thẻ bọc lại chạy được, còn tiện ích <code>dark:</code> sẵn có của Tailwind (dù theo media query hay theo lớp trên <code>&lt;html&gt;</code>) lại hụt hơi ở đây?',
          ),
          options: [
            B(
              'It does not actually work: custom properties declared in an inline <code>style</code> attribute apply only to that element and never inherit downward',
              'Cách này thật ra không chạy: thuộc tính tuỳ chỉnh khai trong <code>style</code> inline chỉ có hiệu lực trên đúng thẻ đó và không kế thừa xuống thẻ con',
            ),
            B(
              'Tailwind scans the inline <code>style</code> block and generates duplicate utility classes for each theme scope, letting one class hold two values',
              'Tailwind quét khối <code>style</code> inline rồi sinh bản sao tiện ích cho từng phạm vi theme, cho phép cùng một tên lớp mang hai giá trị',
            ),
            B(
              'Variables cascade per subtree to invert either way; <code>dark:</code> relies on a global media query or <code>.dark</code> ancestor and cannot turn off inside it',
              'Biến CSS kế thừa theo nhánh nên đảo được hai chiều; <code>dark:</code> bám media toàn cục hoặc tổ tiên <code>.dark</code> nên không tắt ngược cho thẻ con',
            ),
            B(
              'Inline <code>style</code> attributes outrank stylesheet classes in CSS specificity, so the wrapper\'s values directly replace the utility rules',
              'Thuộc tính <code>style</code> inline có độ đặc hiệu cao hơn lớp trong bảng kiểu, nên giá trị trên thẻ bọc trực tiếp thay thế các quy tắc tiện ích',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Tailwind emits <code>var(--bg-card)</code> literally and never resolves it; resolution happens in the browser, per element, at paint time, against whichever definition is nearest in the ancestor chain. Custom properties inherit down the DOM tree, so setting them on a wrapper creates a locally scoped theme in either direction—dark inside light or light inside dark—with the exact same class names and no rebuild. By contrast, Tailwind\'s default <code>darkMode: "media"</code> compiles <code>dark:</code> to a viewport-wide <code>@media (prefers-color-scheme: dark)</code> query that cannot be scoped to a subtree at all, and class/selector mode (e.g., <code>.dark</code> on <code>&lt;html&gt;</code>) matches every descendant of a <code>.dark</code> ancestor, so once the page is dark you cannot turn <code>dark:</code> back off inside a nested light preview pane. One guard worth keeping: an undefined variable is invalid at computed-value time, so supply a fallback for load-bearing tokens such as <code>var(--text-primary, #1c1e21)</code>.',
            'Tailwind phát sinh <code>var(--bg-card)</code> nguyên văn và không bao giờ phân giải nó; việc phân giải diễn ra trong trình duyệt, theo từng thẻ, lúc vẽ, dựa vào định nghĩa gần nhất trên chuỗi tổ tiên. Thuộc tính tuỳ chỉnh kế thừa xuống cây DOM, nên đặt lại chúng trên thẻ bọc tạo ra một theme có phạm vi cục bộ theo cả hai chiều—tối trong sáng lẫn sáng trong tối—với đúng tên lớp cũ và không cần dựng lại. Trái lại, chế độ mặc định <code>darkMode: "media"</code> biên dịch <code>dark:</code> thành <code>@media (prefers-color-scheme: dark)</code> ở mức toàn viewport nên không bó vào nhánh cây được; còn chế độ class/selector (như đặt <code>.dark</code> trên <code>&lt;html&gt;</code>) khớp mọi con cháu của tổ tiên <code>.dark</code>, nên khi cả trang đang tối thì bạn không thể tắt ngược <code>dark:</code> cho một khung xem trước sáng nằm bên trong. Một lá chắn đáng giữ: biến chưa định nghĩa sẽ không hợp lệ ở thời điểm tính giá trị, nên hãy kèm giá trị dự phòng cho token quan trọng như <code>var(--text-primary, #1c1e21)</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'Two ways to reach the same variable, compiling to identical CSS: a config entry used as <code>text-text-secondary</code>, or the bracket form <code>text-[var(--text-secondary)]</code>, which this repository writes 281 times. What is the real difference?',
            'Hai cách với tới cùng một biến, biên dịch ra CSS y hệt nhau: một mục config dùng dưới dạng <code>text-text-secondary</code>, hoặc dạng ngoặc <code>text-[var(--text-secondary)]</code> mà kho này viết 281 lần. Khác biệt thật sự là gì?',
          ),
          options: [
            B(
              'The bracket form is evaluated at build time while the config entry resolves at runtime, so only the config token responds to theme toggles',
              'Dạng ngoặc được tính cố định lúc dựng còn mục config giải lúc chạy, nên chỉ token trong config mới đổi màu khi bật công tắc theme',
            ),
            B(
              'Maintainability: the name lives once in config with autocomplete, while a bracket typo compiles cleanly and silently inherits parent color',
              'Khả năng bảo trì: tên biến nằm một chỗ trong config và có gợi ý, còn gõ sai trong ngoặc vẫn sinh lớp và âm thầm thừa hưởng màu thẻ cha',
            ),
            B(
              'The bracket form cannot accept an opacity modifier while config color tokens always can, which is why those 281 uses must be migrated before anything else',
              'Dạng ngoặc hoàn toàn không nhận được bổ từ độ mờ còn dạng config thì luôn nhận được, và vì thế 281 lượt kia phải được chuyển đổi trước mọi thứ khác',
            ),
            B(
              'Output size: each of the 281 bracket uses emits its own duplicate CSS rule, whereas the config token emits a single shared rule',
              'Kích thước đầu ra: 281 lớp dạng ngoặc mỗi chỗ sinh một quy tắc riêng, còn dạng config chỉ sinh một quy tắc dùng chung',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Both forms emit the same declaration and both resolve in the browser, so nothing about behavior or output size separates them—<code>text-[var(--x)]</code> written 281 times still deduplicates to one rule, because the generator emits the vocabulary, not the use sites. What differs is where the variable name lives. In the config it appears once, renaming <code>--text-secondary</code> is a one-line change, and the editor can autocomplete the class so a typo produces a visibly wrong class name. In the bracket form the name is repeated at every call site with no autocomplete, and a typo produces a class that generates cleanly and points to an undefined variable—invalid at computed-value time, declaration dropped, text inherits the parent color, no error at any stage. That is why the 281 uses are worth migrating even though nothing is broken today: it is mechanical, produces identical styling and declarations, and can be paused halfway indefinitely.',
            'Cả hai dạng đều sinh cùng một khai báo và cả hai đều phân giải trong trình duyệt, nên chẳng có gì về hành vi hay kích thước đầu ra phân biệt chúng—<code>text-[var(--x)]</code> viết 281 lần vẫn khử trùng lặp về một quy tắc, vì trình sinh phát sinh theo vốn từ chứ không theo số chỗ dùng. Cái khác nhau là tên biến sống ở đâu. Trong config nó xuất hiện một lần, đổi tên <code>--text-secondary</code> là sửa một dòng, và trình soạn thảo gợi ý được tên lớp nên gõ sai sẽ ra một tên lớp sai lồ lộ. Ở dạng ngoặc, cái tên bị lặp ở mọi chỗ gọi, không có gợi ý, và gõ sai thì sinh ra một lớp hoàn hảo trỏ tới một biến không tồn tại—không hợp lệ ở thời điểm tính giá trị, khai báo bị vứt, chữ thừa hưởng màu của cha, không lỗi ở khâu nào cả. Vì thế 281 lượt ấy đáng chuyển đổi dù hôm nay chẳng có gì hỏng: máy móc, cho khai báo và hiển thị giống hệt, và dừng giữa chừng bao lâu cũng được.',
          ),
        }),

        mcq({
          prompt: B(
            'The fix for the opacity trap is two changes — variables rewritten as space-separated channels, and the config wrapped in <code>rgb(… / &lt;alpha-value&gt;)</code>. Why must they ship in ONE commit?',
            'Cách sửa cái bẫy độ mờ gồm hai thay đổi — viết lại biến thành các kênh cách nhau bằng dấu cách, và bọc trong config bằng <code>rgb(… / &lt;alpha-value&gt;)</code>. Vì sao chúng phải đi trong MỘT commit?',
          ),
          options: [
            B(
              'Either half alone produces invalid CSS—<code>rgb(#65676b / 1)</code> or bare channel numbers—breaking every normal use of that color',
              'Chỉ đẩy một nửa sẽ sinh CSS sai cú pháp—<code>rgb(#65676b / 1)</code> hoặc dãy kênh trần—làm hỏng mọi chỗ dùng thường của màu đó',
            ),
            B(
              'Because Tailwind caches resolved theme values, so two commits leave stale cache entries until cleared manually',
              'Vì Tailwind lưu đệm cấu hình đã giải, nên tách hai commit tạo mục đệm cũ đánh nhau tới khi xoá thủ công',
            ),
            B(
              'They do not need to ship together: the two halves are independent, and landing the config change first simply leaves opacity modifiers broken longer',
              'Không nhất thiết: hai nửa độc lập nhau, và triển khai config trước chỉ đơn giản là để các bổ từ độ mờ hỏng thêm một lượt deploy nữa',
            ),
            B(
              'Because space-separated channels are only valid inside <code>:root</code>, so every theme override block must be moved and rewritten at once',
              'Vì dạng kênh cách nhau bằng dấu cách chỉ hợp lệ trong <code>:root</code>, nên mọi khối ghi đè theme phải được dời và viết lại cùng lúc',
            ),
          ],
          correct: 0,
          explanation: EX(
            'This is the migration hazard that makes the fix worse than the bug if it is split. Change only the config and the emitted value becomes <code>rgb(#65676b / 1)</code>, which is not valid CSS and renders nothing. Change only the variables and <code>var(--text-muted)</code> resolves to <code>101 103 107</code>, also not a color. Either half alone turns a 91-class opacity defect into a 4,304-site invisible-text incident — and the danger is not carelessness but ordinary process: two commits that get reverted independently, or a config file that ships in a build the CSS file missed. Two more details from the same lesson: the channel format is genuinely unreadable, so keep the hex in a comment because there is no way to have both in the value; and only convert colors that actually take an opacity modifier, since a variable already holding <code>rgba(0,0,0,0.04)</code> cannot become three channels without someone deciding what its opacity should be.',
            'Đây là mối nguy chuyển đổi làm cho phép sửa còn tệ hơn con bọ nếu bị chẻ đôi. Chỉ đổi config thì giá trị phát sinh thành <code>rgb(#65676b / 1)</code>, không phải CSS hợp lệ và không dựng ra gì. Chỉ đổi biến thì <code>var(--text-muted)</code> giải ra <code>101 103 107</code>, cũng không phải một màu. Nửa nào đứng một mình cũng biến một khiếm khuyết độ mờ ở 91 lớp thành một sự cố chữ-vô-hình ở 4.304 chỗ — và nguy cơ không nằm ở sự cẩu thả mà ở quy trình bình thường: hai commit bị revert độc lập nhau, hoặc một file config lên bản dựng mà file CSS lỡ chuyến. Thêm hai chi tiết từ cùng bài học: dạng kênh thật sự không đọc nổi nên hãy giữ mã hex trong một chú thích, vì không có cách nào để cả hai cùng nằm trong giá trị; và chỉ chuyển những màu THẬT SỰ có dùng bổ từ độ mờ, vì một biến vốn đã mang <code>rgba(0,0,0,0.04)</code> thì không thành ba kênh được nếu chưa ai quyết độ mờ của nó nên là bao nhiêu.',
          ),
        }),

        mcq({
          prompt: B(
            'The opacity trap survived TypeScript, ESLint, the build, code review and visual regression tests. What kind of check catches it, and what is the general principle?' + code(
              '$ grep -rhoE \'[a-z-]+-(text|cat)-[a-z-]+/[0-9]+\' src --include="*.tsx" | sort -u \\\n' +
              '    | while read -r cls; do\n' +
              '        esc=$(echo "$cls" | sed \'s#/#\\\\\\\\/#\')\n' +
              '        grep -q "$esc" .next/static/css/*.css || echo "DEAD: $cls"\n' +
              '      done',
            ),
            'Cái bẫy độ mờ sống sót qua TypeScript, ESLint, bản dựng, review mã và cả kiểm hồi quy hình ảnh. Loại phép kiểm nào bắt được nó, và nguyên tắc chung là gì?' + code(
              '$ grep -rhoE \'[a-z-]+-(text|cat)-[a-z-]+/[0-9]+\' src --include="*.tsx" | sort -u \\\n' +
              '    | while read -r cls; do\n' +
              '        esc=$(echo "$cls" | sed \'s#/#\\\\\\\\/#\')\n' +
              '        grep -q "$esc" .next/static/css/*.css || echo "DEAD: $cls"\n' +
              '      done',
            ),
          ),
          options: [
            B(
              'A stricter TypeScript union for class names so invalid utilities fail compilation—the only reliable fix, since shell scripts can be bypassed',
              'Một kiểu union TypeScript chặt hơn cho tên lớp để tiện ích sai báo lỗi biên dịch—cách sửa bền duy nhất vì script shell dễ bị bỏ qua',
            ),
            B(
              'Inspect the built artifact: verify every opacity class in source actually exists in compiled CSS, because silent bugs leave exit code zero',
              'Kiểm tra hiện vật đã dựng: xác nhận mọi lớp độ mờ trong mã nguồn đều có mặt trong CSS biên dịch, vì lỗi im lặng vẫn trả mã thoát 0',
            ),
            B(
              'A visual regression suite with refreshed snapshots, since spotting 60% versus 100% text opacity is precisely what pixel diffing is built for',
              'Một bộ kiểm hồi quy hình ảnh với ảnh mẫu mới, vì phát hiện khác biệt giữa 60% và 100% độ mờ chữ đúng là việc phép so pixel sinh ra để làm',
            ),
            B(
              'Nothing automated can catch it: deciding how transparent muted text should look is a visual judgment call that requires human review',
              'Không phép tự động nào bắt được: chữ mờ nên trong suốt tới đâu là phán đoán thiết kế nên buộc phải có con người xem trang đã dựng',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Every layer of tooling was happy for a structural reason. TypeScript never sees class strings. ESLint has no opinion about a class that does not exist. The build succeeds because a missing rule is not an error. Visual regression passes if the baseline was captured after the bug existed — which it was. And the rendered result, muted gray at 100% instead of 60%, reads as a design choice rather than a defect. Ten lines in CI turn that silent visual defect into a build failure, and the principle generalizes past this bug: check the artifact, not the exit code. Note also the narrower lesson that makes people trust the broken class in the first place — the base class and its opacity variants are generated INDEPENDENTLY, so <code>text-text-muted</code> rendering perfectly says nothing about <code>text-text-muted/60</code>. One build and one grep settles it permanently for a given color.',
            'Từng tầng công cụ đều hài lòng vì một lý do cấu trúc. TypeScript không bao giờ nhìn thấy chuỗi lớp. ESLint chẳng có ý kiến gì về một cái lớp không tồn tại. Bản dựng thành công vì thiếu một quy tắc không phải là lỗi. Kiểm hồi quy hình ảnh thì qua nếu ảnh nền được chụp SAU khi con bọ đã có — và nó đã được chụp sau. Còn kết quả hiển thị, chữ xám mờ ở 100% thay vì 60%, đọc ra như một lựa chọn thiết kế chứ không phải một khiếm khuyết. Mười dòng trong CI biến khiếm khuyết hình ảnh im lặng ấy thành một bản dựng đỏ, và nguyên tắc này khái quát vượt ra ngoài con bọ này: hãy kiểm HIỆN VẬT, đừng kiểm mã thoát. Cũng để ý bài học hẹp hơn — thứ khiến người ta tin tưởng cái lớp hỏng ngay từ đầu: lớp nền và các biến thể độ mờ của nó được sinh ĐỘC LẬP với nhau, nên <code>text-text-muted</code> hiển thị hoàn hảo chẳng nói lên điều gì về <code>text-text-muted/60</code>. Một lần dựng và một lần grep là dứt điểm vĩnh viễn cho một màu.',
          ),
        }),

        mcq({
          prompt: B(
            'This theme puts LIGHT in <code>:root</code> and overrides 40 of its 42 variables in <code>html.theme-dark</code>. Why does that direction matter, and why is 40 rather than 42 a good sign?',
            'Theme này đặt SÁNG trong <code>:root</code> rồi đè 40 trên 42 biến của nó trong <code>html.theme-dark</code>. Vì sao CHIỀU ấy quan trọng, và vì sao con số 40 chứ không phải 42 lại là dấu hiệu tốt?',
          ),
          options: [
            B(
              'Light must be the base because <code>color-scheme: light</code> can only be declared on <code>:root</code>, and the two un-overridden variables are the ones the dark block failed to define',
              'Sáng buộc phải là nền vì <code>color-scheme: light</code> chỉ khai được trên <code>:root</code>, và hai biến không bị đè là hai biến mà khối tối quên định nghĩa',
            ),
            B(
              'The direction is arbitrary; what matters is only that the override block has higher specificity, and 40 versus 42 is an accident of how the palette was authored',
              'Chiều nào cũng được; điều quan trọng chỉ là khối ghi đè có độ đặc hiệu cao hơn, còn 40 so với 42 là chuyện tình cờ của cách bảng màu được viết ra',
            ),
            B(
              'Dark must never be the base because dark tokens fail WCAG contrast checks whenever the theme class is missing',
              'Tối không bao giờ được làm nền vì giá trị tối trượt kiểm tương phản WCAG mỗi khi thiếu lớp theme',
            ),
            B(
              '<code>:root</code> applies before JS runs or when it throws, so a light base fails readably—and two theme-independent tokens is healthier than overriding all 42',
              '<code>:root</code> áp dụng trước khi JS chạy hoặc lúc JS lỗi nên nền sáng vẫn đọc được—và giữ hai biến dùng chung lành mạnh hơn đè toàn bộ 42 biến',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Whatever <code>:root</code> holds is what renders when no theme class is present: during the first paint before JavaScript runs, in a server-rendered response, or if the theme script throws. A light base means a failure produces a readable light page; a dark base would give a user who chose light a dark page at exactly the moment something else already went wrong. The 40-of-42 figure is a structural signal rather than an oddity: two values are deliberately theme-independent, such as an accent hue that is the brand color in both modes. A dark block overriding all 42 would suggest the base block contains nothing shared, which usually means the two themes are really two unrelated palettes wearing one variable namespace. And the asymmetry has a trap of its own — a variable added only to <code>html.theme-dark</code> works in dark and renders as nothing in light, because an undefined variable is invalid at computed-value time. Add to <code>:root</code> first, then override.',
            'Thứ gì nằm trong <code>:root</code> là thứ được dựng khi không có lớp theme nào: ở lần vẽ đầu tiên trước khi JavaScript chạy, trong một phản hồi dựng ở máy chủ, hoặc khi script theme ném lỗi. Nền sáng nghĩa là hỏng thì ra một trang sáng đọc được; nền tối thì lại đưa một trang tối cho người dùng vốn đã chọn sáng, đúng vào lúc có thứ khác đã trục trặc. Con số 40 trên 42 là một tín hiệu cấu trúc chứ không phải chuyện lạ: hai giá trị cố ý không phụ thuộc theme, ví dụ một sắc nhấn vốn là màu thương hiệu ở cả hai chế độ. Một khối tối đè cả 42 sẽ ngụ ý khối nền chẳng chứa thứ gì dùng chung, mà điều đó thường nghĩa là hai theme thật ra là hai bảng màu chẳng liên quan gì, chỉ đội chung một không gian tên biến. Và sự bất đối xứng ấy có cái bẫy riêng — một biến chỉ thêm vào <code>html.theme-dark</code> thì chạy ở chế độ tối và dựng ra hư vô ở chế độ sáng, vì biến chưa định nghĩa là không hợp lệ ở thời điểm tính giá trị. Hãy thêm vào <code>:root</code> trước, rồi mới đè.',
          ),
        }),

        mcq({
          prompt: B(
            'Alongside <code>:root</code> (light) and <code>html.theme-dark</code>, this stylesheet has an <code>html.light</code> block whose nineteen variables repeat values already in <code>:root</code>. When is that not dead weight?',
            'Bên cạnh <code>:root</code> (sáng) và <code>html.theme-dark</code>, bảng kiểu này còn một khối <code>html.light</code> với mười chín biến lặp lại đúng những giá trị đã có trong <code>:root</code>. Khi nào đó không phải gánh nặng thừa?',
          ),
          options: [
            B(
              'Never—repeating values from <code>:root</code> is pure duplication, so the clean fix is deleting <code>html.light</code> and only toggling the dark class',
              'Không bao giờ—theo định nghĩa đó là trùng lặp, và cách sửa là xoá khối ấy rồi để script gỡ lớp tối ra',
            ),
            B(
              'Whenever any variable uses an opacity modifier, because <code>:root</code> custom properties cannot store the channel syntax <code>&lt;alpha-value&gt;</code> expects',
              'Khi có biến dùng kèm bổ từ độ mờ, vì biến khai báo trong <code>:root</code> không lưu được dạng kênh mà <code>&lt;alpha-value&gt;</code> đòi hỏi',
            ),
            B(
              'When pages are server-rendered, since <code>:root</code> rules do not activate until client hydration finishes and a class selector covers first paint',
              'Khi trang dựng ở máy chủ, vì quy tắc <code>:root</code> chưa kích hoạt cho tới khi hydration xong nên cần selector lớp cho lần vẽ đầu',
            ),
            B(
              'When the script swaps classes instead of removing one: it overrides <code>:root</code> and separates "user chose light" from "no choice yet"',
              'Khi script hoán đổi lớp thay vì gỡ bỏ: khai sáng tường minh đè <code>:root</code> và phân biệt "đã chọn sáng" với "chưa chọn"',
            ),
          ],
          correct: 3,
          explanation: EX(
            'It depends entirely on how the toggle is implemented, and both models are defensible. If the script only ever adds or removes <code>theme-dark</code>, then removing it falls back to <code>:root</code>, which is light, and the <code>html.light</code> block genuinely is unnecessary. If the script always sets SOME class, light must define the light values explicitly or the toggle has nothing to switch to. The swap model is more robust for a third reason worth planning around: it distinguishes an explicit user choice from the absence of one, which is what you need the day someone asks for a "follow the system" option — a codebase that only removes the dark class cannot express that difference and has to add a third state from scratch. The specificity point is a bonus: a class selector beats <code>:root</code>, so an explicit choice cannot be undercut by a stray base value.',
            'Chuyện này hoàn toàn phụ thuộc cách cài đặt công tắc, và cả hai mô hình đều bảo vệ được. Nếu script chỉ thêm hoặc gỡ <code>theme-dark</code> thì gỡ nó ra là rơi về <code>:root</code>, vốn là sáng, và khối <code>html.light</code> thật sự thừa. Nếu script LÚC NÀO CŨNG đặt MỘT lớp nào đó thì sáng buộc phải khai giá trị sáng tường minh, không thì công tắc chẳng có gì để chuyển sang. Mô hình hoán đổi vững hơn vì lý do thứ ba đáng tính trước: nó phân biệt một lựa chọn tường minh của người dùng với việc chưa hề có lựa chọn nào, và đó chính là thứ bạn cần vào ngày có người xin thêm tuỳ chọn "theo hệ thống" — một kho mã chỉ biết gỡ lớp tối thì không diễn đạt nổi khác biệt ấy và phải dựng trạng thái thứ ba từ đầu. Điểm về độ đặc hiệu là phần thưởng thêm: một selector lớp thắng <code>:root</code>, nên một lựa chọn tường minh không bị một giá trị nền lạc chỗ cắt ngang.',
          ),
        }),

        mcq({
          prompt: B(
            'A developer likes CSS variables so much that they apply one per card for four fixed category colors repeated across 200 cards. What has this pattern traded away?' + code(
              '{items.map((it) => (\n' +
              '  <div key={it.id} style={{ "--card-bg": it.color }} className="bg-[var(--card-bg)] p-4">\n' +
              '    …\n' +
              '  </div>\n' +
              '))}',
            ),
            'Một lập trình viên thích biến CSS tới mức áp nó cho từng thẻ bài với bốn màu chuyên mục cố định lặp đi lặp lại trên 200 thẻ. Cách làm này đánh đổi mất gì?' + code(
              '{items.map((it) => (\n' +
              '  <div key={it.id} style={{ "--card-bg": it.color }} className="bg-[var(--card-bg)] p-4">\n' +
              '    …\n' +
              '  </div>\n' +
              '))}',
            ),
          ),
          options: [
            B(
              'Stylesheet size: Tailwind generates one CSS rule per card value, adding 200 rules to the compiled bundle',
              'Kích thước bảng kiểu: Tailwind sinh một quy tắc riêng cho mỗi giá trị thẻ, đẩy thêm 200 quy tắc vào bản dựng',
            ),
            B(
              'Nothing measurable: custom properties are cheap, and repeating inline styles across 200 cards is just as compact as using four utility classes',
              'Không mất gì đáng kể: biến tuỳ chỉnh rất nhẹ, nên lặp thuộc tính style inline trên 200 thẻ cũng gọn ngang dùng bốn lớp tiện ích tĩnh',
            ),
            B(
              'Deduplication: the utility emits once, but repeating four fixed colors in inline <code>style</code> moves duplication from CSS into the HTML',
              'Khả năng khử trùng lặp: tiện ích chỉ sinh một lần, nhưng lặp bốn màu cố định trong <code>style</code> inline đẩy trùng lặp vào mã HTML',
            ),
            B(
              'Rendering reliability: React strips custom properties from inline <code>style</code> objects, so Tailwind\'s arbitrary syntax never reads <code>--card-bg</code>',
              'Độ tin cậy khi dựng: React loại bỏ thuộc tính tuỳ chỉnh khỏi đối tượng <code>style</code> inline, nên cú pháp ngoặc của Tailwind không đọc được',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The utility class really is generated once—that part is fine—but 200 copies of an inline <code>style</code> attribute ship in the HTML payload for just four fixed category colors, moving duplication from the stylesheet (where utility classes deduplicate it) into the markup (where it repeats on every node). The distinction is where the variable is set and whether the values are truly dynamic: set on an ancestor, one variable declaration scopes an entire subtree; for truly arbitrary runtime values from user data, an inline <code>style</code> is normal and the extra CSS variable adds nothing; for a small fixed set of four category colors, four static utility classes are simpler and smaller. The other three failure cases for a variable share the same shape: a value that never varies (use a utility), something a variant already expresses (you still end up writing a media query to set the variable), and a class name—no variable can ever become one.',
            'Cái lớp tiện ích thật sự chỉ sinh một lần—phần đó không sao—nhưng 200 bản sao thuộc tính <code>style</code> inline đi theo mã HTML chỉ cho bốn màu chuyên mục cố định, đẩy sự trùng lặp từ bảng kiểu (nơi utility CSS khử trùng lặp được) sang mã đánh dấu (nơi nó lặp lại trên mọi thẻ). Điểm phân biệt nằm ở chỗ biến được đặt ở đâu và giá trị có thật sự động hay không: đặt trên tổ tiên thì một khai báo phủ cả nhánh cây; nếu giá trị hoàn toàn động theo dữ liệu người dùng thì <code>style</code> inline là cách bình thường và thêm biến CSS chẳng giúp ích gì; còn với tập nhỏ gồm bốn màu cố định thì bốn lớp tiện ích tĩnh gọn và nhẹ hơn hẳn. Ba trường hợp sai còn lại của biến CSS cũng cùng hình dạng: giá trị không bao giờ đổi (dùng tiện ích), thứ biến thể đã diễn đạt được (rốt cuộc vẫn phải viết media query để gán biến), và tên lớp—không biến nào biến thành tên lớp được.',
          ),
        }),

        mcq({
          prompt: B(
            'Three findings in the same theme system: (A) 91 dead opacity classes rendering fully opaque (fixable in the theme CSS and config), (B) 767 bracket uses that should be config entries, (C) 2,677 theme-named colors that cannot be themed. Which order, and why is the tempting order wrong?',
            'Ba phát hiện trong cùng hệ theme: (A) 91 lớp độ mờ chết đang hiển thị đục hoàn toàn (sửa được ngay ở CSS biến và config), (B) 767 lượt dùng dạng ngoặc lẽ ra là mục config, (C) 2.677 màu đặt tên theo theme nên không đổi theme được. Thứ tự nào đúng, và vì sao thứ tự hấp dẫn kia lại sai?',
          ),
          options: [
            B(
              'Fix A, then B, then C: A resolves the only visible bug without editing call sites, B is mechanical with identical rendering, and C needs design calls',
              'Sửa A, rồi B, rồi C: A xử lý lỗi duy nhất người dùng thấy mà không đụng chỗ gọi, B máy móc với hiển thị y hệt, còn C cần quyết định thiết kế',
            ),
            B(
              'Fix C, then B, then A—largest first, because the 2,677 renames establish the naming convention everything else must follow and doing them last wastes work',
              'Sửa C, rồi B, rồi A—lớn nhất trước, vì 2.677 phép đổi tên đặt ra khuôn đặt tên cho mọi thứ khác, làm sau cùng sẽ buộc phải sửa lại toàn bộ',
            ),
            B(
              'Fix B, then A, then C—the 767 bracket tokens must move into config before any color can accept an <code>&lt;alpha-value&gt;</code> wrapper, so B blocks A',
              'Sửa B, rồi A, rồi C—các mục config phải tồn tại trước khi bất kỳ màu nào mang được lớp bọc <code>&lt;alpha-value&gt;</code>, nên A bị chặn cho tới khi B xong',
            ),
            B(
              'Combine all three into one "theme migration" epic, since they touch the same system and splitting them forces three separate reviews of the same files',
              'Gộp cả ba thành một hạng mục "chuyển đổi theme", vì chúng cùng một hệ thống và chẻ ra nghĩa là phải review ba lượt riêng trên cùng các file',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Ordering by size puts C first, yet C changes nothing a user can see immediately, requires design decisions before code moves, and touches 2,677 call sites—meaning weeks of churn while 91 real defects stay broken. A is the opposite on every axis: it is a live user-visible bug, the fix lives in the theme CSS variables and Tailwind config, and none of the 91 call sites need edits—they simply start working. B is genuinely mechanical: add config entries alongside what exists, replace bracket forms in batches, and keep identical CSS declarations and rendered appearance (the emitted selector name changes, of course, though the styling is identical), pausable halfway indefinitely. Nothing blocks A on B because the <code>&lt;alpha-value&gt;</code> wrapper goes on colors already in the config. Bundling all three into one epic only makes a bug fix, a refactor, and a design change block one another. Ship A first—with a CI artifact check in the same PR so it stays fixed.',
            'Sắp theo kích thước là đẩy C lên đầu, mà C lại không đổi ngay gì người dùng thấy được, cần quyết định thiết kế trước khi đụng mã, và chạm tới 2.677 chỗ—nên bắt đầu ở đó là nhiều tuần khuấy động trong khi 91 lỗi thật vẫn hỏng. A thì ngược lại trên mọi trục: đó là lỗi thật người dùng thấy, cách sửa gói gọn trong biến CSS theme và file config, và 91 chỗ gọi không cần sửa—chúng tự động chạy đúng. B thì máy móc thật sự: thêm mục config song song, thay dạng ngoặc theo từng lô, giữ nguyên khai báo CSS và hiển thị giống hệt (tên selector phát sinh tất nhiên đổi, nhưng kiểu dáng y nguyên), và dừng nửa chừng bao lâu cũng được. Không gì chặn A phải chờ B, vì lớp bọc <code>&lt;alpha-value&gt;</code> đặt lên chính những màu đã có trong config. Gộp cả ba thành một hạng mục chỉ khiến sửa lỗi, tái cấu trúc và đổi thiết kế tự chặn nhau. Hãy đẩy A trước—kèm phép kiểm hiện vật trong CI ở cùng PR để lỗi không quay lại.',
          ),
        }),

        // ── Chương 7 — @layer ───────────────────────────────────────────
        mcq({
          prompt: B(
            'Two custom rules sit in the SAME place in the entry file — both before the three <code>@tailwind</code> directives — and only one of them is wrapped. These are the real emitted line numbers:' + code(
              '.unlayered { padding: 99px; }\n' +
              '@layer utilities { .inlayer { padding: 77px; } }\n' +
              '@tailwind base;\n' +
              '@tailwind components;\n' +
              '@tailwind utilities;\n' +
              '\n' +
              '  1:  .unlayered\n' +
              '561:  .p-4\n' +
              '565:  .inlayer',
            ) + 'What does the pair prove?',
            'Hai quy tắc tuỳ biến nằm CÙNG MỘT CHỖ trong file đầu vào — đều trước ba chỉ thị <code>@tailwind</code> — và chỉ một trong hai được bọc. Đây là số dòng THẬT được phát sinh:' + code(
              '.unlayered { padding: 99px; }\n' +
              '@layer utilities { .inlayer { padding: 77px; } }\n' +
              '@tailwind base;\n' +
              '@tailwind components;\n' +
              '@tailwind utilities;\n' +
              '\n' +
              '  1:  .unlayered\n' +
              '561:  .p-4\n' +
              '565:  .inlayer',
            ) + 'Cặp ấy chứng minh điều gì?',
          ),
          options: [
            B(
              'Unlayered CSS stays where you wrote it—losing to <code>p-4</code> here—while <code>@layer</code> relocates its rule into the matching generated block',
              'CSS ngoài layer giữ nguyên chỗ viết—nên ở đây thua <code>p-4</code>—còn <code>@layer</code> di dời quy tắc vào đúng khối được phát sinh tương ứng',
            ),
            B(
              'Both rules were hoisted to the end of the file; the four-line gap between 561 and 565 is Preflight padding and carries no meaning',
              'Cả hai quy tắc bị nâng xuống cuối file; khoảng bốn dòng giữa 561 và 565 chỉ là phần đệm của Preflight',
            ),
            B(
              'Cascade layers apply: <code>.inlayer</code> wins because layered rules outrank unlayered ones, which is the CSS <code>@layer</code> rule Tailwind implements faithfully',
              'Cascade layer có hiệu lực: <code>.inlayer</code> thắng vì quy tắc trong layer xếp trên quy tắc ngoài layer, đúng luật <code>@layer</code> của CSS mà Tailwind cài đặt trung thành',
            ),
            B(
              'Nothing about position: <code>.inlayer</code> wins on specificity, because wrapping a rule in <code>@layer utilities</code> adds an implicit class to its selector',
              'Không liên quan tới vị trí: <code>.inlayer</code> thắng nhờ độ đặc hiệu, vì bọc một quy tắc trong <code>@layer utilities</code> là thêm một lớp ngầm vào selector của nó',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Same source position, opposite outcome, and the line numbers say why. <code>.unlayered</code> was never moved: it is emitted at line 1, before every utility, so <code>p-4</code> at 561 beats it. <code>.inlayer</code> was relocated into the generated utilities block at 565, after <code>p-4</code>, so it wins — and it would win from anywhere in the file, which is the real benefit: position-independence in a 4,462-line stylesheet that someone will eventually reorder or split. Note what this is NOT. Tailwind 3 strips the directive entirely; <code>grep -c "@layer" out.css</code> returns 0, so the output is flat CSS and the CSS cascade-layer rule "unlayered beats layered" — which is real, and verified in Chromium — never applies to it. And layering adds no specificity: a layered rule and a utility still tie at 0,1,0 and are decided by position. Two mechanisms, one spelling.',
            'Cùng vị trí trong nguồn, kết quả ngược nhau, và số dòng nói rõ vì sao. <code>.unlayered</code> không hề bị dời: nó được sinh ở dòng 1, trước mọi tiện ích, nên <code>p-4</code> ở 561 thắng nó. <code>.inlayer</code> thì bị DI DỜI vào khối utilities được phát sinh, xuống dòng 565, sau <code>p-4</code>, nên nó thắng — và nó sẽ thắng dù đặt ở đâu trong file, đó mới là lợi ích thật: độc lập với vị trí trong một bảng kiểu 4.462 dòng mà rồi sẽ có người sắp lại hoặc chẻ ra. Để ý cái này KHÔNG phải là gì. Tailwind 3 xoá sạch chỉ thị ấy; <code>grep -c "@layer" out.css</code> trả 0, nên đầu ra là CSS phẳng và luật cascade-layer của CSS "ngoài layer thắng trong layer" — luật ấy có thật và đã kiểm trên Chromium — không bao giờ áp vào nó. Và bọc layer KHÔNG thêm độ đặc hiệu: một quy tắc trong layer với một tiện ích vẫn hoà ở 0,1,0 và được phân định bằng vị trí. Hai cơ chế, một cách viết.',
          ),
        }),

        mcq({
          prompt: B(
            'In Tailwind 3, someone writes that hand-written unlayered CSS beats utilities "structurally", and a teammate corrects that to "by source order" (because it sits after <code>@tailwind utilities</code>). Why is that correction worth making rather than shrugging at?',
            'Trên Tailwind 3, có người nói CSS viết tay ngoài layer thắng tiện ích "về mặt cấu trúc", và đồng đội sửa lại thành "nhờ thứ tự nguồn" (vì nó đặt sau <code>@tailwind utilities</code>). Vì sao phép sửa ấy đáng làm chứ không nên nhún vai cho qua?',
          ),
          options: [
            B(
              'Because "structural" is simply inaccurate wording for a build step, and precise terms help developers search documentation faster',
              'Vì "cấu trúc" đơn giản là từ dùng sai cho một bước lúc dựng, và thuật ngữ chính xác giúp cả đội tra cứu tài liệu nhanh hơn',
            ),
            B(
              'Because Tailwind 4 enables native cascade layers, so upgrading would suddenly make those unlayered rules lose to utilities under the old wording',
              'Vì Tailwind 4 dùng cascade layer gốc, nên dự án nâng cấp sẽ thấy đúng những quy tắc ngoài layer đó đột nhiên thua tiện ích dưới cách gọi cũ',
            ),
            B(
              'Because the conclusion itself was wrong: unlayered rules emitted after <code>@tailwind utilities</code> still lose to Tailwind\'s generated utility classes',
              'Vì bản thân kết luận cũng sai: các quy tắc ngoài layer sinh sau <code>@tailwind utilities</code> vẫn thua các lớp tiện ích do Tailwind sinh ra',
            ),
            B(
              '"Structural" implies a full refactor, while "source order" shows a simple move—putting the directives below flips equal-specificity ties',
              '"Cấu trúc" ngụ ý phải viết lại lớn, còn "thứ tự nguồn" chỉ ra cách dời ba chỉ thị xuống dưới để đảo chiều các cặp hoà độ đặc hiệu',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The observation for single-class rules placed after lines 1–3 of <code>globals.css</code> was right: they are emitted after every utility and beat equal-specificity utilities. What was wrong was the reason, and the reason determines the size of the fix. If the cause were native cascade layers, fixing it would mean adopting layers throughout. Because Tailwind 3 strips <code>@layer</code> and relies on source order, moving the three directives below the custom CSS flips every equal-specificity (<code>0,1,0</code>) tie in one edit—an option you cannot see if you believe the wrong mechanism. (Higher-specificity selectors such as <code>.rich-content h2</code> at <code>0,1,1</code> still win on specificity regardless of order, as Q26 and Q29 show.) Note also that in Tailwind 4, which does emit native CSS <code>@layer</code>, unlayered rules actually outrank layered utilities rather than losing to them.',
            'Quan sát với các quy tắc một-lớp đặt sau dòng 1–3 của <code>globals.css</code> là đúng: chúng được sinh sau mọi tiện ích nên thắng những tiện ích cùng độ đặc hiệu. Cái sai là lý do, mà lý do lại quyết định kích cỡ cách sửa. Nếu nguyên nhân là cascade layer gốc thì phải tổ chức lại layer khắp nơi. Vì Tailwind 3 xoá <code>@layer</code> và dựa vào thứ tự nguồn, dời ba chỉ thị xuống dưới phần CSS tuỳ biến sẽ đảo chiều mọi cặp hoà độ đặc hiệu (<code>0,1,0</code>) chỉ bằng một sửa đổi nhỏ—phương án bạn không nhìn ra nổi nếu tin vào cơ chế sai. (Các selector có độ đặc hiệu cao hơn như <code>.rich-content h2</code> ở <code>0,1,1</code> vẫn thắng nhờ độ đặc hiệu bất kể vị trí, như câu 26 và 29 chỉ ra.) Cũng lưu ý rằng trên Tailwind 4 có <code>@layer</code> gốc, quy tắc ngoài layer thực tế thắng tiện ích trong layer chứ không thua.',
          ),
        }),

        mcq({
          prompt: B(
            'In Tailwind 3, a team wraps <code>.rich-content h2 { font-size: 1.5rem }</code> in <code>@layer components</code>, expecting <code>text-3xl</code> on the heading to start winning. What happens?',
            'Trên Tailwind 3, một đội bọc <code>.rich-content h2 { font-size: 1.5rem }</code> vào <code>@layer components</code>, mong <code>text-3xl</code> trên tiêu đề bắt đầu thắng. Chuyện gì xảy ra?',
          ),
          options: [
            B(
              'Nothing changes: Tailwind 3 strips <code>@layer</code> into flat CSS, so <code>0,1,1</code> still beats <code>0,1,0</code>—layer order only breaks specificity ties',
              'Không gì đổi: Tailwind 3 xoá <code>@layer</code> thành CSS phẳng, nên <code>0,1,1</code> vẫn thắng <code>0,1,0</code>—thứ tự layer chỉ phân định khi độ đặc hiệu hoà',
            ),
            B(
              'It works: rules in the components band are emitted before utilities, and being emitted earlier is what makes a rule overridable regardless of its selector',
              'Nó chạy: quy tắc trong dải components được sinh trước tiện ích, và được sinh sớm hơn chính là thứ làm một quy tắc bị ghi đè được, bất kể selector của nó',
            ),
            B(
              'The rule stops matching entirely, because <code>@layer components</code> only accepts single-class selectors and drops anything with a combinator',
              'Quy tắc thôi khớp hoàn toàn, vì <code>@layer components</code> chỉ nhận selector một lớp và loại bỏ mọi thứ có dấu kết hợp',
            ),
            B(
              'It works, but only for utilities that carry a variant, since an unprefixed utility and a layered rule remain at the same cascade level',
              'Nó chạy, nhưng chỉ với những tiện ích mang biến thể, vì một tiện ích không tiền tố và một quy tắc trong layer vẫn ở cùng một mức cascade',
            ),
          ],
          correct: 0,
          explanation: EX(
            'In Tailwind 3, <code>@layer</code> is only a build-time relocation directive—it is stripped from the compiled output, leaving flat CSS. In flat CSS, the cascade compares specificity BEFORE source order, so a <code>0,1,1</code> descendant selector still beats a <code>0,1,0</code> utility from anywhere in the file. (By contrast, in Tailwind 4—which emits native CSS cascade layers—layer precedence beats specificity, so <code>@layer utilities</code> would override <code>@layer components</code>.) On Tailwind 3, only equal-specificity rules (<code>0,1,0</code> single-class ties) benefit from moving into <code>@layer components</code>. There is also a good reason not to flatten <code>.rich-content</code>: it styles class-less HTML from a rich-text editor where Preflight stripped heading sizes and elements cannot carry utilities directly.',
            'Trên Tailwind 3, <code>@layer</code> chỉ là chỉ thị di dời lúc dựng—nó bị xoá khỏi CSS đầu ra, để lại CSS phẳng. Trong CSS phẳng, cascade so độ đặc hiệu TRƯỚC thứ tự nguồn, nên selector con cháu <code>0,1,1</code> vẫn thắng tiện ích <code>0,1,0</code> bất kể đứng đâu trong file. (Ngược lại, trên Tailwind 4 vốn sinh cascade layer gốc của CSS, thứ tự layer thắng độ đặc hiệu nên <code>@layer utilities</code> sẽ đè được <code>@layer components</code>.) Với Tailwind 3, chỉ các quy tắc hoà độ đặc hiệu (<code>0,1,0</code> một lớp) mới hưởng lợi từ <code>@layer components</code>. Ngoài ra <code>.rich-content</code> vốn tạo kiểu cho HTML không có lớp từ trình soạn thảo, nơi Preflight đã bỏ cỡ chữ tiêu đề và thẻ không gắn trực tiếp tiện ích được.',
          ),
        }),

        mcq({
          prompt: B(
            'In Tailwind 3, a <code>.card</code> class keeps losing to utilities, so someone moves it from <code>@layer components</code> to <code>@layer utilities</code>. It works. What did that cost?',
            'Trên Tailwind 3, một lớp <code>.card</code> cứ thua tiện ích, nên có người dời nó từ <code>@layer components</code> sang <code>@layer utilities</code>. Nó chạy. Cái giá là gì?',
          ),
          options: [
            B(
              'Nothing: the three bands are a convention rather than a mechanism, so which one a class sits in is a matter of taste as long as the result is right',
              'Không gì cả: ba cái dải chỉ là quy ước chứ không phải cơ chế, nên một lớp nằm dải nào cũng là chuyện khẩu vị miễn kết quả đúng',
            ),
            B(
              'Its specificity rose from 0,1,0 to 0,2,0, which is why it now wins — and that makes it beat hand-written descendant selectors it previously lost to',
              'Độ đặc hiệu của nó tăng từ 0,1,0 lên 0,2,0, và vì thế giờ nó thắng — thành ra nó thắng luôn cả những selector con cháu viết tay mà trước đây nó thua',
            ),
            B(
              'The rule is now tree-shaken, so it disappears from the output on any page where <code>.card</code> is applied conditionally at runtime',
              'Quy tắc ấy giờ bị rung cây loại bỏ, nên nó biến mất khỏi đầu ra ở mọi trang mà <code>.card</code> được áp có điều kiện lúc chạy',
            ),
            B(
              'Plain utilities like <code>p-8</code> can no longer override <code>.card</code>, forcing call sites that need an override to escalate to <code>!important</code> or inline styles',
              'Các tiện ích trơn như <code>p-8</code> không còn ghi đè được <code>.card</code>, buộc chỗ gọi cần chỉnh riêng phải leo thang lên <code>!important</code> hoặc style inline',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The three bands encode who overrides whom: <code>base</code> for bare element defaults, <code>components</code> for named classes that utilities should override, and <code>utilities</code> for single-purpose helpers that should beat component classes. Moving <code>.card</code> into <code>@layer utilities</code> puts it after Tailwind\'s plain core utilities (such as <code>p-8</code>), so plain utilities at call sites can no longer override it—forcing developers to escalate to <code>!important</code> or inline styles. (Variant utilities such as <code>hover:p-4</code> or <code>md:p-2</code> can still win because they have higher specificity or are emitted later, which makes the behavior even harder to predict.) Also note the two wrong mechanisms in the distractors: layering never changes specificity, and both <code>@layer components</code> and <code>@layer utilities</code> are already tree-shaken when unused.',
            'Ba dải mã hoá quy tắc ai ghi đè ai: <code>base</code> cho mặc định thẻ trần, <code>components</code> cho các lớp có tên mà tiện ích nên ghi đè được, và <code>utilities</code> cho các trợ thủ một-mục-đích nên thắng lớp component. Đẩy <code>.card</code> sang <code>@layer utilities</code> đặt nó sau các tiện ích trơn lõi của Tailwind (như <code>p-8</code>), khiến tiện ích trơn ở chỗ gọi không còn ghi đè được nó nữa—buộc lập trình viên leo thang lên <code>!important</code> hoặc style inline. (Các tiện ích có biến thể như <code>hover:p-4</code> hay <code>md:p-2</code> vẫn có thể thắng vì độ đặc hiệu cao hơn hoặc được sinh sau, càng làm hành vi khó đoán.) Cũng để ý hai cơ chế sai ở các phương án kia: bọc layer không đổi độ đặc hiệu, và cả <code>@layer components</code> lẫn <code>@layer utilities</code> vốn đều được rung cây loại bỏ khi không dùng.',
          ),
        }),

        mcq({
          prompt: B(
            'Two measurements of <code>@tailwind base</code> on 3.4.14. Which pair matches the CLI, and what follows?' + code(
              '$ echo "@tailwind base;" > only-base.css && npx tailwindcss -i only-base.css -o out.css\n' +
              '$ wc -l out.css                       # ???\n' +
              '\n' +
              '# then, with corePlugins: { preflight: false } on only-base.css\n' +
              '$ wc -l out.css                       # ???',
            ),
            'Hai phép đo về <code>@tailwind base</code> trên 3.4.14. Cặp nào khớp với CLI, và suy ra điều gì?' + code(
              '$ echo "@tailwind base;" > only-base.css && npx tailwindcss -i only-base.css -o out.css\n' +
              '$ wc -l out.css                       # ???\n' +
              '\n' +
              '# rồi, với corePlugins: { preflight: false } trên only-base.css\n' +
              '$ wc -l out.css                       # ???',
            ),
          ),
          options: [
            B(
              '555 lines then 0 lines — disabling Preflight empties the base layer completely, which is what makes it a clean opt-out for incremental adoption',
              '555 dòng rồi 0 dòng — tắt Preflight là dọn sạch hẳn dải base, và đó là thứ làm cho nó thành một lối rút lui gọn gàng khi đưa Tailwind vào dần',
            ),
            B(
              '41 lines then 41 lines — Preflight is 41 rules and disabling it only removes their declarations, leaving the selectors in place as no-ops',
              '41 dòng rồi 41 dòng — Preflight là 41 quy tắc, và tắt nó chỉ gỡ phần khai báo, để lại selector nằm đó như những quy tắc rỗng',
            ),
            B(
              '555 lines (41 rules), then still over 100 lines—a chunk of base survives because the <code>*, ::before, ::after</code> defaults are not Preflight',
              '555 dòng (41 quy tắc), rồi vẫn còn hơn 100 dòng—một phần base vẫn sống vì khối biến mặc định <code>*, ::before, ::after</code> không thuộc Preflight',
            ),
            B(
              '2,048 lines then 555 lines — the first figure includes the full color palette, and turning Preflight off leaves only the reset',
              '2.048 dòng rồi 555 dòng — con số đầu bao gồm cả bảng màu đầy đủ, và tắt Preflight thì chỉ còn phần reset',
            ),
          ],
          correct: 2,
          explanation: EX(
            'On Tailwind 3.4.14, <code>@tailwind base;</code> emits 555 lines (41 rules), which combines Preflight\'s element resets with Tailwind\'s <code>*, ::before, ::after</code> and <code>::backdrop</code> block of <code>--tw-*</code> custom-property defaults. Setting <code>corePlugins: { preflight: false }</code> removes Preflight\'s resets, yet over 100 lines of base variable defaults still survive because transform, ring, shadow, and filter utilities depend on them. That is why disabling Preflight does not empty the base layer, and why line numbers in compiled CSS start well past line 100 even without Preflight. Four Preflight removals explain a whole class of visual surprises: headings lose size and weight, lists lose bullets and indent, buttons lose border/background/font, and images become <code>display: block</code> with <code>max-width: 100%</code>. For markdown or rich-text HTML where you cannot add utility classes, you restore those with a scoped rule such as <code>.rich-content</code>.',
            'Trên Tailwind 3.4.14, <code>@tailwind base;</code> sinh ra 555 dòng (41 quy tắc), gồm cả phần reset thẻ của Preflight lẫn khối giá trị mặc định cho biến <code>--tw-*</code> trên <code>*, ::before, ::after</code> và <code>::backdrop</code>. Đặt <code>corePlugins: { preflight: false }</code> gỡ bỏ các quy tắc reset của Preflight, nhưng vẫn còn hơn 100 dòng biến mặc định của lớp base sống sót vì các tiện ích transform, ring, shadow và filter đều dựa vào chúng. Vì thế tắt Preflight không làm trống lớp base. Bốn thứ Preflight gỡ bỏ giải thích cả một họ bất ngờ về giao diện: tiêu đề mất cỡ chữ và độ đậm, danh sách mất dấu đầu dòng và thụt lề, nút mất viền/nền/phông riêng, còn ảnh thành <code>display: block</code> với <code>max-width: 100%</code>. Với HTML sinh từ markdown hay trình soạn thảo nơi không gắn trực tiếp tiện ích được, bạn khôi phục chúng bằng quy tắc có phạm vi như <code>.rich-content</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'A worked diagnosis: <code>text-3xl</code> does nothing on a heading inside lesson content. Here is the grep output from the unminified build:' + code(
              '$ grep -c "\\.text-3xl" out.css\n' +
              '1\n' +
              '$ grep -n -A 2 -E "^\\.(text-3xl|rich-content h2)\\b" out.css\n' +
              '1893:.rich-content h2 {\n' +
              '1894-  font-size: 1.5rem;\n' +
              '1895-}\n' +
              '--\n' +
              '2412:.text-3xl {\n' +
              '2413-  font-size: 1.875rem;\n' +
              '2414-  line-height: 2.25rem;',
            ) + 'Which reading is right?',
            'Một ca chẩn đoán làm mẫu: <code>text-3xl</code> chẳng có tác dụng gì trên một tiêu đề nằm trong nội dung bài học. Đây là kết quả grep trên file CSS đã dựng chưa nén:' + code(
              '$ grep -c "\\.text-3xl" out.css\n' +
              '1\n' +
              '$ grep -n -A 2 -E "^\\.(text-3xl|rich-content h2)\\b" out.css\n' +
              '1893:.rich-content h2 {\n' +
              '1894-  font-size: 1.5rem;\n' +
              '1895-}\n' +
              '--\n' +
              '2412:.text-3xl {\n' +
              '2413-  font-size: 1.875rem;\n' +
              '2414-  line-height: 2.25rem;',
            ) + 'Cách đọc nào đúng?',
          ),
          options: [
            B(
              '<code>.text-3xl</code> is at 2412 and therefore later, so it wins — the heading must be failing for another reason, such as the class never reaching the element',
              '<code>.text-3xl</code> ở dòng 2412 nên đứng sau, vậy nó thắng — cái tiêu đề chắc hỏng vì lý do khác, chẳng hạn cái lớp không tới được thẻ',
            ),
            B(
              'Step 1 already answered it: <code>grep -c</code> returning 1 means one rule exists but only one, so the variant forms are missing and the class is half-generated',
              'Bước 1 đã trả lời rồi: <code>grep -c</code> trả 1 nghĩa là chỉ tồn tại đúng một quy tắc, nên các dạng biến thể bị thiếu và cái lớp mới sinh được một nửa',
            ),
            B(
              'Neither rule wins: two declarations for the same property on one element cancel, and the heading falls back to the Preflight default of <code>inherit</code>',
              'Không quy tắc nào thắng: hai khai báo cho cùng một thuộc tính trên một thẻ triệt tiêu nhau, và tiêu đề rơi về mặc định <code>inherit</code> của Preflight',
            ),
            B(
              'The rule exists, so it is a cascade issue—specificity beats order, so <code>.rich-content h2</code> (0,1,1) defeats <code>0,1,0</code> despite coming earlier',
              'Quy tắc có tồn tại nên đây là bài toán cascade—độ đặc hiệu thắng thứ tự, nên <code>.rich-content h2</code> (0,1,1) thắng <code>0,1,0</code> dù đứng sớm hơn',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The procedure has four steps and their ORDER is the cascade\'s own order, not a preference. First, does the rule exist at all? <code>grep -c</code> returns 1, so this is not a generation bug — no cascade reasoning applies until that returns non-zero, and an absent rule looks identical in DevTools to a rule that lost. Second, list the competitors with line numbers. Third, compare specificity: <code>.rich-content h2</code> is one class plus one element = 0,1,1 against a utility\'s 0,1,0, so it wins outright and the diagnosis ends here. Fourth — comparing line numbers — is never reached, and anyone who ran it first would predict the opposite answer, because <code>.text-3xl</code> IS emitted later. Getting the order wrong gives the wrong answer for 450 of this repository\'s 620 unlayered rules. And the diagnosis determines the fix: because this is a specificity loss, moving directives, wrapping in layers and reordering the file all change nothing. The real options are adding a class to the element, scoping the utility with <code>[&amp;_h2]:text-3xl</code>, or accepting that <code>.rich-content</code> owns its headings.',
            'Thủ tục có bốn bước và THỨ TỰ của chúng là thứ tự của chính cascade chứ không phải sở thích. Một, quy tắc có tồn tại không? <code>grep -c</code> trả 1, nên đây không phải lỗi phát sinh — chưa suy luận cascade được chừng nào con số ấy còn là 0, và một quy tắc VẮNG MẶT trông y hệt một quy tắc THUA khi nhìn trong DevTools. Hai, liệt kê các đối thủ kèm số dòng. Ba, so độ đặc hiệu: <code>.rich-content h2</code> là một lớp cộng một phần tử = 0,1,1 so với 0,1,0 của tiện ích, nên nó thắng dứt điểm và chẩn đoán kết thúc ngay đây. Bốn — so số dòng — không bao giờ tới lượt, và ai chạy bước này trước sẽ dự đoán ngược lại, vì <code>.text-3xl</code> ĐÚNG là được sinh sau. Đảo thứ tự là cho câu trả lời sai với 450 trong 620 quy tắc ngoài layer của kho này. Và chẩn đoán quyết định cách sửa: vì đây là thua về độ đặc hiệu nên dời chỉ thị, bọc layer hay sắp lại file đều không đổi gì. Các phương án thật là thêm một lớp vào thẻ, bó tiện ích lại bằng <code>[&amp;_h2]:text-3xl</code>, hoặc chấp nhận rằng <code>.rich-content</code> sở hữu các tiêu đề của nó.',
          ),
        }),

        mcq({
          prompt: B(
            'Trying to answer "what beats my class", a developer searches <code>globals.css</code> for a competing rule and finds nothing. Why is that search structurally unable to answer the question?',
            'Để trả lời "cái gì đang thắng lớp của tôi", một lập trình viên tìm trong <code>globals.css</code> một quy tắc cạnh tranh và không thấy gì. Vì sao phép tìm ấy về mặt cấu trúc không trả lời nổi câu hỏi?',
          ),
          options: [
            B(
              'The entry file is only the input: it lacks the 555 lines generated from <code>@tailwind base</code> and every utility, so you must inspect the built CSS',
              'File đầu vào chỉ là nguồn: nó thiếu 555 dòng sinh từ <code>@tailwind base</code> và mọi tiện ích, nên câu hỏi chỉ giải được trên CSS đã dựng',
            ),
            B(
              'Because PostCSS rewrites selectors during the build, so a rule in the source rarely matches its own text in the output',
              'Vì PostCSS viết lại selector trong lúc dựng, nên một quy tắc trong nguồn hiếm khi khớp với chính chữ của nó trong đầu ra',
            ),
            B(
              'Because <code>globals.css</code> is not the entry file in a Next.js project; the real entry is generated under <code>.next/</code> and the source is only a fragment of it',
              'Vì <code>globals.css</code> không phải file đầu vào trong một dự án Next.js; đầu vào thật được sinh dưới <code>.next/</code> và mã nguồn chỉ là một mẩu của nó',
            ),
            B(
              'It is not unable: every rule that can beat a utility must be hand-written, and hand-written rules by definition live in the source',
              'Nó không hề bất lực: mọi quy tắc thắng được một tiện ích đều phải do người viết, và quy tắc do người viết thì theo định nghĩa nằm trong mã nguồn',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The entry file holds three directives and your own rules; everything else—the 555 lines generated from <code>@tailwind base</code> (Preflight plus <code>--tw-*</code> defaults) and every utility Tailwind generated—exists only in the output. Searching the input therefore misses most of the file that actually ships, including the very rules you are competing with. This is the same principle as the CI guard in Chapter 6: check the artifact, not the input, because the interesting failures leave no error anywhere else. Three places to find the built CSS, each right for a different question: <code>.next/static/css/*.css</code> after a production build; <code>npx tailwindcss -i globals.css -o /tmp/out.css</code> directly, which is fastest for a pure cascade question; and the browser\'s Network tab or <code>document.styleSheets</code> when you suspect the deployed file differs from your local build. And the reason to read the file rather than staying in DevTools: DevTools cannot tell you whether a class was ever generated, nor how far apart two competing rules sit.',
            'File đầu vào chỉ chứa ba chỉ thị và các quy tắc của chính bạn; mọi thứ còn lại—555 dòng sinh từ <code>@tailwind base</code> (gồm Preflight cùng các biến mặc định <code>--tw-*</code>) và mọi tiện ích Tailwind sinh ra—chỉ tồn tại trong đầu ra. Nên tìm trong đầu vào là bỏ sót phần lớn cái file thật sự được xuất xưởng, kể cả chính những quy tắc bạn đang phải đấu. Vẫn đúng nguyên tắc của chốt kiểm CI: kiểm hiện vật chứ không kiểm đầu vào, vì những thất bại đáng sợ không để lại lỗi ở đâu khác. Ba chỗ tìm CSS đã dựng, mỗi chỗ đúng cho một câu hỏi khác nhau: <code>.next/static/css/*.css</code> sau một bản dựng production; chạy thẳng <code>npx tailwindcss -i globals.css -o /tmp/out.css</code> khi chỉ cần hỏi về cascade; và tab Network của trình duyệt hoặc <code>document.styleSheets</code> khi nghi file triển khai khác với bản dựng ở máy. Còn lý do phải đọc file thay vì ở lại trong DevTools: DevTools không nói được một cái lớp có từng được sinh ra hay không, và cũng không nói được hai quy tắc đối đầu cách nhau bao xa.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          language: 'javascript',
          prompt: B(
            '<p><b>Q31 — Build <code>cn()</code> yourself (chapters 3 and 4).</b> The <code>className</code> prop is a promise that the caller\'s class takes effect, and the only implementation that keeps it for every input is <code>cn = (...i) =&gt; twMerge(clsx(i))</code>. Write both halves over the tables given to you — no libraries.</p>' +
            '<p><code>clsx(...inputs)</code> — flatten into one space-separated string. A string contributes itself, an array is flattened recursively, an object contributes each key whose value is truthy, and <code>false</code>, <code>null</code>, <code>undefined</code> and <code>&quot;&quot;</code> contribute nothing.</p>' +
            '<p><code>twMerge(str)</code> — drop the classes a later class supersedes, keeping the survivors in their original order. Three rules, and the third is the one people get wrong:</p>' +
            '<ul>' +
            '<li>A class\'s <b>group</b> comes from <code>NHOM</code> by <b>longest matching prefix</b> — <code>text-sm</code> must beat <code>text</code>. A class no prefix matches has no group and is always kept.</li>' +
            '<li>Its <b>context</b> is its variant prefix (everything up to and including the last <code>:</code>) plus a leading <code>!</code> if present. Two classes only conflict inside the SAME context, which is why <code>hover:p-2 p-8</code> and <code>!p-8 p-2</code> both keep both.</li>' +
            '<li>Walk the list from RIGHT to LEFT. A class is dropped if its context+group was already claimed by a class to its right. When you keep a class, it claims its own group AND every group listed for it in <code>NUOT</code> — which is why <code>px-4 p-8</code> collapses to <code>p-8</code> while <code>p-8 px-4</code> keeps both.</li>' +
            '</ul>' +
            '<p>Keep the given data and the printing block exactly as they are, and do not <code>require</code> anything.</p>',

            '<p><b>Câu 31 — Tự dựng <code>cn()</code> (chương 3 và 4).</b> Thuộc tính <code>className</code> là một lời hứa rằng lớp của người gọi sẽ có tác dụng, và bản cài đặt duy nhất giữ được lời hứa ấy với MỌI đầu vào là <code>cn = (...i) =&gt; twMerge(clsx(i))</code>. Hãy viết cả hai nửa dựa trên các bảng cho sẵn — không thư viện.</p>' +
            '<p><code>clsx(...inputs)</code> — dàn phẳng thành một chuỗi cách nhau bằng dấu cách. Một chuỗi đóng góp chính nó, một mảng được dàn phẳng đệ quy, một object đóng góp mỗi khoá có giá trị đúng, còn <code>false</code>, <code>null</code>, <code>undefined</code> và <code>&quot;&quot;</code> không đóng góp gì.</p>' +
            '<p><code>twMerge(str)</code> — bỏ đi những lớp bị một lớp đứng sau thay thế, giữ những cái sống sót theo ĐÚNG thứ tự ban đầu. Ba luật, và luật thứ ba là chỗ người ta hay hiểu sai:</p>' +
            '<ul>' +
            '<li><b>Nhóm</b> của một lớp tra từ <code>NHOM</code> theo <b>tiền tố khớp DÀI NHẤT</b> — <code>text-sm</code> phải thắng <code>text</code>. Lớp không tiền tố nào khớp thì không có nhóm và luôn được giữ.</li>' +
            '<li><b>Ngữ cảnh</b> của nó là tiền tố biến thể (toàn bộ phần tới hết dấu <code>:</code> cuối cùng) cộng dấu <code>!</code> đứng đầu nếu có. Hai lớp chỉ xung đột trong CÙNG một ngữ cảnh, và vì thế <code>hover:p-2 p-8</code> lẫn <code>!p-8 p-2</code> đều giữ cả hai.</li>' +
            '<li>Duyệt danh sách từ PHẢI sang TRÁI. Một lớp bị bỏ nếu cặp ngữ-cảnh+nhóm của nó đã bị một lớp bên phải chiếm mất. Khi giữ lại một lớp, nó chiếm nhóm của chính nó VÀ mọi nhóm được liệt kê cho nó trong <code>NUOT</code> — và vì thế <code>px-4 p-8</code> co lại còn <code>p-8</code> trong khi <code>p-8 px-4</code> giữ cả hai.</li>' +
            '</ul>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả, và không <code>require</code> thứ gì.</p>',
          ),
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            '// Mỗi tiện ích thuộc đúng MỘT nhóm xung đột. Tra theo TIỀN TỐ DÀI NHẤT.\n' +
            'const NHOM = {\n' +
            "  p: 'p', px: 'px', py: 'py', pt: 'pt', pr: 'pr', pb: 'pb', pl: 'pl',\n" +
            "  m: 'm', mx: 'mx', my: 'my', mt: 'mt', mr: 'mr', mb: 'mb', ml: 'ml',\n" +
            "  gap: 'gap', w: 'w', h: 'h', size: 'size',\n" +
            "  rounded: 'rounded', block: 'display', flex: 'display', grid: 'display',\n" +
            "  'text-xs': 'font-size', 'text-sm': 'font-size', 'text-base': 'font-size',\n" +
            "  'text-lg': 'font-size', 'text-xl': 'font-size',\n" +
            "  'text-red-500': 'text-color', 'text-blue-500': 'text-color',\n" +
            "  'bg-red-500': 'bg-color', 'bg-blue-500': 'bg-color',\n" +
            '};\n' +
            '// Nhóm nào NUỐT nhóm nào khi nó đứng SAU.\n' +
            'const NUOT = {\n' +
            "  p: ['px', 'py', 'pt', 'pr', 'pb', 'pl'],\n" +
            "  px: ['pl', 'pr'], py: ['pt', 'pb'],\n" +
            "  m: ['mx', 'my', 'mt', 'mr', 'mb', 'ml'],\n" +
            "  mx: ['ml', 'mr'], my: ['mt', 'mb'],\n" +
            "  size: ['w', 'h'],\n" +
            '};\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function clsx(...dauVao) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function twMerge(chuoi) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const cn = (...i) => twMerge(clsx(...i));\n\n' +
            'const CA_MERGE = [\n' +
            "  'px-4 py-2 rounded px-8', 'p-2 p-8', 'px-4 p-8', 'p-8 px-4',\n" +
            "  'mt-4 mb-4 my-8', 'my-8 mt-4', 'text-sm text-lg', 'text-sm text-red-500',\n" +
            "  'block flex grid', 'hover:p-2 p-8', '!p-8 p-2', 'p-4 !p-8',\n" +
            "  'px-2 pl-8', 'pl-8 px-2', 'm-1 mx-2 mt-3', 'w-4 size-8',\n" +
            '];\n' +
            "for (const c of CA_MERGE) console.log(JSON.stringify(c) + ' -> ' + JSON.stringify(twMerge(c)));\n" +
            "console.log('clsx  : ' + JSON.stringify(clsx('px-4', ['py-2', null], { rounded: true, hidden: false }, undefined, '')));\n" +
            "console.log('cn A  : ' + JSON.stringify(cn('px-4 py-2 rounded', undefined, 'px-8')));\n" +
            "console.log('cn B  : ' + JSON.stringify(cn('px-8', 'px-4 py-2 rounded')));\n" +
            "console.log('cn C  : ' + JSON.stringify(cn('inline-flex', { 'bg-red-500': true, 'bg-blue-500': false }, ['p-2', ['p-8']])));\n",
          expectedOutput:
            '"px-4 py-2 rounded px-8" -> "py-2 rounded px-8"\n' +
            '"p-2 p-8" -> "p-8"\n' +
            '"px-4 p-8" -> "p-8"\n' +
            '"p-8 px-4" -> "p-8 px-4"\n' +
            '"mt-4 mb-4 my-8" -> "my-8"\n' +
            '"my-8 mt-4" -> "my-8 mt-4"\n' +
            '"text-sm text-lg" -> "text-lg"\n' +
            '"text-sm text-red-500" -> "text-sm text-red-500"\n' +
            '"block flex grid" -> "grid"\n' +
            '"hover:p-2 p-8" -> "hover:p-2 p-8"\n' +
            '"!p-8 p-2" -> "!p-8 p-2"\n' +
            '"p-4 !p-8" -> "p-4 !p-8"\n' +
            '"px-2 pl-8" -> "px-2 pl-8"\n' +
            '"pl-8 px-2" -> "px-2"\n' +
            '"m-1 mx-2 mt-3" -> "m-1 mx-2 mt-3"\n' +
            '"w-4 size-8" -> "size-8"\n' +
            'clsx  : "px-4 py-2 rounded"\n' +
            'cn A  : "py-2 rounded px-8"\n' +
            'cn B  : "px-4 py-2 rounded"\n' +
            'cn C  : "inline-flex bg-red-500 p-8"',
          sampleSolution:
            'function clsx(...dauVao) {\n' +
            '  const ra = [];\n' +
            '  const di = (v) => {\n' +
            '    if (!v) return;\n' +
            "    if (typeof v === 'string') { if (v.trim()) ra.push(v.trim()); return; }\n" +
            '    if (Array.isArray(v)) { v.forEach(di); return; }\n' +
            "    if (typeof v === 'object') {\n" +
            '      for (const [k, bat] of Object.entries(v)) if (bat) ra.push(k);\n' +
            '    }\n' +
            '  };\n' +
            '  dauVao.forEach(di);\n' +
            "  return ra.join(' ');\n" +
            '}\n\n' +
            'function tach(lop) {\n' +
            "  const i = lop.lastIndexOf(':');\n" +
            "  const bienThe = i < 0 ? '' : lop.slice(0, i + 1);\n" +
            '  let goc = i < 0 ? lop : lop.slice(i + 1);\n' +
            "  let quanTrong = '';\n" +
            "  if (goc.startsWith('!')) { quanTrong = '!'; goc = goc.slice(1); }\n" +
            "  // Tiền tố DÀI NHẤT khớp bảng: 'text-sm' phải thắng 'text'.\n" +
            '  let khop = null;\n' +
            '  for (const k of Object.keys(NHOM)) {\n' +
            "    if ((goc === k || goc.startsWith(k + '-')) && (khop === null || k.length > khop.length)) khop = k;\n" +
            '  }\n' +
            '  return { lop, khoa: bienThe + quanTrong, nhom: khop === null ? null : NHOM[khop] };\n' +
            '}\n\n' +
            'function twMerge(chuoi) {\n' +
            '  const lop = chuoi.split(/\\s+/).filter(Boolean).map(tach);\n' +
            '  const giu = [];\n' +
            '  const daChiem = new Set();\n' +
            '  // Đi từ PHẢI sang TRÁI: cái viết sau được quyền loại cái viết trước.\n' +
            '  for (let i = lop.length - 1; i >= 0; i--) {\n' +
            '    const t = lop[i];\n' +
            '    if (t.nhom === null) { giu.unshift(t.lop); continue; }\n' +
            "    const the = t.khoa + '|' + t.nhom;\n" +
            '    if (daChiem.has(the)) continue;\n' +
            '    giu.unshift(t.lop);\n' +
            '    daChiem.add(the);\n' +
            "    for (const n of (NUOT[t.nhom] ?? [])) daChiem.add(t.khoa + '|' + n);\n" +
            '  }\n' +
            "  return giu.join(' ');\n" +
            '}\n',
        }),

        codeQ({
          points: 5,
          language: 'javascript',
          prompt: B(
            '<p><b>Q32 — Resolve the config, then decide what generates (chapters 5 and 6).</b> Two config mistakes in this course are silent, and both are decided before a single rule is written: a key placed outside <code>extend</code> deletes a scale, and a colour written as a bare <code>var()</code> refuses to generate its opacity variants. Implement the resolver and the generator so both become visible.</p>' +
            '<p><code>giaiTheme(macDinh, config)</code> — the resolved theme. A key in <code>config.theme</code> that is NOT <code>extend</code> replaces that key wholesale and leaves the other keys alone. A key in <code>config.theme.extend</code> is merged into it with a <b>deep</b> merge: nested plain objects merge recursively, so overriding one shade of a colour family keeps the other shades. (Measured on 3.4.14 — the course says otherwise.)</p>' +
            '<p><code>phangMau(mau)</code> — flatten the colour tree into <code>{ &quot;gray-500&quot;: &quot;#6b7280&quot;, … }</code>, joining nesting levels with <code>-</code>.</p>' +
            '<p><code>phatSinh(theme, lop)</code> — the declarations Tailwind would emit for one class, as a string, or <code>null</code> when no rule is generated at all. The exact forms, all copied from a real build:</p>' +
            '<ul>' +
            '<li><code>p-&lt;k&gt;</code> → <code>padding: &lt;theme.spacing[k]&gt;</code>. Missing key → <code>null</code>.</li>' +
            '<li><code>text-&lt;k&gt;</code> where <code>k</code> is in <code>theme.fontSize</code> and there is no opacity modifier → <code>font-size: S; line-height: L</code> for the tuple form <code>[S, { lineHeight: L }]</code>, or <code>font-size: S</code> for a plain string.</li>' +
            '<li><code>bg-</code>, <code>text-</code> and <code>border-</code> otherwise look the name up in the flattened colours and set <code>background-color</code>, <code>color</code> or <code>border-color</code>. The opacity variable is <code>--tw-bg-opacity</code>, <code>--tw-text-opacity</code> or <code>--tw-border-opacity</code> to match.</li>' +
            '<li>A <code>#rrggbb</code> value: bare → <code>&lt;var&gt;: 1; &lt;prop&gt;: rgb(R G B / var(&lt;var&gt;))</code> with the channels in decimal; with <code>/NN</code> → <code>&lt;prop&gt;: rgb(R G B / &lt;NN/100&gt;)</code>.</li>' +
            '<li>A value containing <code>&lt;alpha-value&gt;</code>: bare → <code>&lt;var&gt;: 1; &lt;prop&gt;: &lt;value with &lt;alpha-value&gt; replaced by var(&lt;var&gt;)&gt;</code>; with <code>/NN</code> → the same substitution using the number.</li>' +
            '<li>A bare <code>var(--x)</code>: bare → <code>&lt;prop&gt;: var(--x)</code>; with <code>/NN</code> → <b><code>null</code></b>. This is the trap, and it is why the base class works while every opacity variant of it is dead.</li>' +
            '<li>An unknown colour name → <code>null</code>.</li>' +
            '</ul>' +
            '<p>Keep the given data and the printing loop exactly as they are, and do not <code>require</code> anything.</p>',

            '<p><b>Câu 32 — Giải config, rồi quyết xem cái gì được phát sinh (chương 5 và 6).</b> Hai lỗi cấu hình trong khoá này đều IM LẶNG, và cả hai được quyết trước khi có một quy tắc nào được viết ra: một khoá đặt ngoài <code>extend</code> xoá mất cả một thang, và một màu viết dưới dạng <code>var()</code> trần thì từ chối sinh các biến thể độ mờ của nó. Hãy cài đặt bộ giải và bộ sinh để cả hai lộ ra.</p>' +
            '<p><code>giaiTheme(macDinh, config)</code> — theme đã giải. Một khoá trong <code>config.theme</code> mà KHÔNG phải <code>extend</code> thì thay trọn khoá đó và để yên các khoá khác. Một khoá trong <code>config.theme.extend</code> thì được trộn vào theo kiểu <b>SÂU</b>: các object lồng nhau trộn đệ quy, nên đè một bậc của một họ màu vẫn giữ được các bậc còn lại. (Đo thật trên 3.4.14 — giáo trình nói khác.)</p>' +
            '<p><code>phangMau(mau)</code> — dàn phẳng cây màu thành <code>{ &quot;gray-500&quot;: &quot;#6b7280&quot;, … }</code>, nối các bậc lồng nhau bằng dấu <code>-</code>.</p>' +
            '<p><code>phatSinh(theme, lop)</code> — chuỗi khai báo mà Tailwind sẽ phát sinh cho một lớp, hoặc <code>null</code> khi không quy tắc nào được sinh ra. Các dạng chính xác, đều chép từ một bản dựng thật:</p>' +
            '<ul>' +
            '<li><code>p-&lt;k&gt;</code> → <code>padding: &lt;theme.spacing[k]&gt;</code>. Thiếu khoá → <code>null</code>.</li>' +
            '<li><code>text-&lt;k&gt;</code> khi <code>k</code> có trong <code>theme.fontSize</code> và không có bổ từ độ mờ → <code>font-size: S; line-height: L</code> với dạng bộ đôi <code>[S, { lineHeight: L }]</code>, hoặc <code>font-size: S</code> với chuỗi thuần.</li>' +
            '<li>Ngoài ra <code>bg-</code>, <code>text-</code> và <code>border-</code> tra tên trong bảng màu đã dàn phẳng rồi đặt <code>background-color</code>, <code>color</code> hoặc <code>border-color</code>. Biến độ mờ tương ứng là <code>--tw-bg-opacity</code>, <code>--tw-text-opacity</code> hoặc <code>--tw-border-opacity</code>.</li>' +
            '<li>Giá trị <code>#rrggbb</code>: dạng trần → <code>&lt;bien&gt;: 1; &lt;prop&gt;: rgb(R G B / var(&lt;bien&gt;))</code> với ba kênh hệ mười; kèm <code>/NN</code> → <code>&lt;prop&gt;: rgb(R G B / &lt;NN/100&gt;)</code>.</li>' +
            '<li>Giá trị có chứa <code>&lt;alpha-value&gt;</code>: dạng trần → <code>&lt;bien&gt;: 1; &lt;prop&gt;: &lt;giá trị, thay &lt;alpha-value&gt; bằng var(&lt;bien&gt;)&gt;</code>; kèm <code>/NN</code> → vẫn phép thay ấy nhưng bằng con số.</li>' +
            '<li>Giá trị <code>var(--x)</code> trần: dạng trần → <code>&lt;prop&gt;: var(--x)</code>; kèm <code>/NN</code> → <b><code>null</code></b>. Đây chính là cái bẫy, và là lý do lớp nền chạy tốt trong khi mọi biến thể độ mờ của nó đều chết.</li>' +
            '<li>Tên màu không biết → <code>null</code>.</li>' +
            '</ul>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và vòng lặp in kết quả, và không <code>require</code> thứ gì.</p>',
          ),
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const MAC_DINH = {\n' +
            "  spacing: { 0: '0px', 1: '0.25rem', 2: '0.5rem', 4: '1rem', 8: '2rem', px: '1px' },\n" +
            "  fontSize: { sm: ['0.875rem', { lineHeight: '1.25rem' }], base: ['1rem', { lineHeight: '1.5rem' }] },\n" +
            '  colors: {\n' +
            "    white: '#ffffff',\n" +
            "    gray: { 50: '#f9fafb', 500: '#6b7280', 700: '#374151', 950: '#030712' },\n" +
            "    blue: { 500: '#3b82f6' },\n" +
            '  },\n' +
            '};\n\n' +
            'const CONFIGS = {\n' +
            "  A: { theme: { extend: { spacing: { brand: '7px' }, colors: { brand: '#123456' } } } },\n" +
            "  B: { theme: { spacing: { brand: '7px' } } },\n" +
            "  C: { theme: { extend: { colors: { gray: { 500: '#888888' } } } } },\n" +
            '  D: { theme: { extend: { colors: {\n' +
            "        naive: 'var(--c-naive)',\n" +
            "        smart: 'rgb(var(--c-smart) / <alpha-value>)',\n" +
            "        text: { muted: 'var(--text-muted)' },\n" +
            '      } } } },\n' +
            '};\n\n' +
            'const LOP = [\n' +
            "  'p-4', 'p-brand', 'p-13',\n" +
            "  'text-sm',\n" +
            "  'bg-gray-500', 'bg-gray-700', 'bg-gray-950',\n" +
            "  'bg-brand', 'bg-brand/50',\n" +
            "  'bg-naive', 'bg-naive/50',\n" +
            "  'bg-smart', 'bg-smart/50',\n" +
            "  'text-text-muted', 'text-text-muted/60',\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function giaiTheme(macDinh, config) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function phangMau(mau, tienTo) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function phatSinh(theme, lop) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            "for (const ten of ['A', 'B', 'C', 'D']) {\n" +
            '  const theme = giaiTheme(MAC_DINH, CONFIGS[ten]);\n' +
            "  console.log('=== config ' + ten\n" +
            "    + ' | spacing=' + Object.keys(theme.spacing).join(',')\n" +
            "    + ' | mau=' + Object.keys(phangMau(theme.colors)).join(','));\n" +
            '  for (const l of LOP) {\n' +
            '    const css = phatSinh(theme, l);\n' +
            "    if (css) console.log('  .' + l + '  { ' + css + ' }');\n" +
            '  }\n' +
            "  console.log('  KHONG SINH: ' + JSON.stringify(LOP.filter((l) => phatSinh(theme, l) === null)));\n" +
            '}\n',
          expectedOutput:
            '=== config A | spacing=0,1,2,4,8,px,brand | mau=white,gray-50,gray-500,gray-700,gray-950,blue-500,brand\n' +
            '  .p-4  { padding: 1rem }\n' +
            '  .p-brand  { padding: 7px }\n' +
            '  .text-sm  { font-size: 0.875rem; line-height: 1.25rem }\n' +
            '  .bg-gray-500  { --tw-bg-opacity: 1; background-color: rgb(107 114 128 / var(--tw-bg-opacity)) }\n' +
            '  .bg-gray-700  { --tw-bg-opacity: 1; background-color: rgb(55 65 81 / var(--tw-bg-opacity)) }\n' +
            '  .bg-gray-950  { --tw-bg-opacity: 1; background-color: rgb(3 7 18 / var(--tw-bg-opacity)) }\n' +
            '  .bg-brand  { --tw-bg-opacity: 1; background-color: rgb(18 52 86 / var(--tw-bg-opacity)) }\n' +
            '  .bg-brand/50  { background-color: rgb(18 52 86 / 0.5) }\n' +
            '  KHONG SINH: ["p-13","bg-naive","bg-naive/50","bg-smart","bg-smart/50","text-text-muted","text-text-muted/60"]\n' +
            '=== config B | spacing=brand | mau=white,gray-50,gray-500,gray-700,gray-950,blue-500\n' +
            '  .p-brand  { padding: 7px }\n' +
            '  .text-sm  { font-size: 0.875rem; line-height: 1.25rem }\n' +
            '  .bg-gray-500  { --tw-bg-opacity: 1; background-color: rgb(107 114 128 / var(--tw-bg-opacity)) }\n' +
            '  .bg-gray-700  { --tw-bg-opacity: 1; background-color: rgb(55 65 81 / var(--tw-bg-opacity)) }\n' +
            '  .bg-gray-950  { --tw-bg-opacity: 1; background-color: rgb(3 7 18 / var(--tw-bg-opacity)) }\n' +
            '  KHONG SINH: ["p-4","p-13","bg-brand","bg-brand/50","bg-naive","bg-naive/50","bg-smart","bg-smart/50","text-text-muted","text-text-muted/60"]\n' +
            '=== config C | spacing=0,1,2,4,8,px | mau=white,gray-50,gray-500,gray-700,gray-950,blue-500\n' +
            '  .p-4  { padding: 1rem }\n' +
            '  .text-sm  { font-size: 0.875rem; line-height: 1.25rem }\n' +
            '  .bg-gray-500  { --tw-bg-opacity: 1; background-color: rgb(136 136 136 / var(--tw-bg-opacity)) }\n' +
            '  .bg-gray-700  { --tw-bg-opacity: 1; background-color: rgb(55 65 81 / var(--tw-bg-opacity)) }\n' +
            '  .bg-gray-950  { --tw-bg-opacity: 1; background-color: rgb(3 7 18 / var(--tw-bg-opacity)) }\n' +
            '  KHONG SINH: ["p-brand","p-13","bg-brand","bg-brand/50","bg-naive","bg-naive/50","bg-smart","bg-smart/50","text-text-muted","text-text-muted/60"]\n' +
            '=== config D | spacing=0,1,2,4,8,px | mau=white,gray-50,gray-500,gray-700,gray-950,blue-500,naive,smart,text-muted\n' +
            '  .p-4  { padding: 1rem }\n' +
            '  .text-sm  { font-size: 0.875rem; line-height: 1.25rem }\n' +
            '  .bg-gray-500  { --tw-bg-opacity: 1; background-color: rgb(107 114 128 / var(--tw-bg-opacity)) }\n' +
            '  .bg-gray-700  { --tw-bg-opacity: 1; background-color: rgb(55 65 81 / var(--tw-bg-opacity)) }\n' +
            '  .bg-gray-950  { --tw-bg-opacity: 1; background-color: rgb(3 7 18 / var(--tw-bg-opacity)) }\n' +
            '  .bg-naive  { background-color: var(--c-naive) }\n' +
            '  .bg-smart  { --tw-bg-opacity: 1; background-color: rgb(var(--c-smart) / var(--tw-bg-opacity)) }\n' +
            '  .bg-smart/50  { background-color: rgb(var(--c-smart) / 0.5) }\n' +
            '  .text-text-muted  { color: var(--text-muted) }\n' +
            '  KHONG SINH: ["p-brand","p-13","bg-brand","bg-brand/50","bg-naive/50","text-text-muted/60"]',
          sampleSolution:
            'function laObject(v) {\n' +
            "  return v !== null && typeof v === 'object' && !Array.isArray(v);\n" +
            '}\n\n' +
            'function tronSau(a, b) {\n' +
            '  const ra = { ...a };\n' +
            '  for (const [k, v] of Object.entries(b)) {\n' +
            '    ra[k] = laObject(v) && laObject(a[k]) ? tronSau(a[k], v) : v;\n' +
            '  }\n' +
            '  return ra;\n' +
            '}\n\n' +
            'function giaiTheme(macDinh, config) {\n' +
            '  const t = config.theme ?? {};\n' +
            '  const ra = { ...macDinh };\n' +
            '  // Ngoài `extend`: THAY THẾ trọn khoá đó, các khoá khác không đụng tới.\n' +
            "  for (const [k, v] of Object.entries(t)) if (k !== 'extend') ra[k] = v;\n" +
            '  // Trong `extend`: TRỘN SÂU — nên đè một bậc màu KHÔNG xoá mười bậc kia.\n' +
            '  for (const [k, v] of Object.entries(t.extend ?? {})) {\n' +
            '    ra[k] = laObject(v) && laObject(ra[k]) ? tronSau(ra[k], v) : v;\n' +
            '  }\n' +
            '  return ra;\n' +
            '}\n\n' +
            "function phangMau(mau, tienTo = '') {\n" +
            '  const ra = {};\n' +
            '  for (const [k, v] of Object.entries(mau ?? {})) {\n' +
            "    const ten = tienTo ? tienTo + '-' + k : k;\n" +
            '    if (laObject(v)) Object.assign(ra, phangMau(v, ten));\n' +
            '    else ra[ten] = v;\n' +
            '  }\n' +
            '  return ra;\n' +
            '}\n\n' +
            'function hexRaKenh(hex) {\n' +
            "  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ');\n" +
            '}\n\n' +
            'function phatSinh(theme, lop) {\n' +
            "  const [ten, doMo] = lop.split('/');\n" +
            '  const alpha = doMo === undefined ? null : String(Number(doMo) / 100);\n\n' +
            "  if (ten.startsWith('p-') && doMo === undefined) {\n" +
            '    const v = theme.spacing?.[ten.slice(2)];\n' +
            '    return v === undefined ? null : `padding: ${v}`;\n' +
            '  }\n' +
            "  const co = { 'bg-': 'background-color', 'text-': 'color', 'border-': 'border-color' };\n" +
            '  for (const [tienTo, prop] of Object.entries(co)) {\n' +
            '    if (!ten.startsWith(tienTo)) continue;\n' +
            '    const con = ten.slice(tienTo.length);\n' +
            '    // `text-sm` là CỠ CHỮ chứ không phải màu, và nó có thể mang line-height.\n' +
            "    if (tienTo === 'text-' && theme.fontSize?.[con] !== undefined && doMo === undefined) {\n" +
            '      const f = theme.fontSize[con];\n' +
            '      return Array.isArray(f) ? `font-size: ${f[0]}; line-height: ${f[1].lineHeight}` : `font-size: ${f}`;\n' +
            '    }\n' +
            '    const gia = phangMau(theme.colors)[con];\n' +
            '    if (gia === undefined) return null;\n' +
            "    const bien = prop === 'background-color' ? '--tw-bg-opacity'\n" +
            "      : prop === 'color' ? '--tw-text-opacity' : '--tw-border-opacity';\n" +
            "    if (gia.startsWith('#')) {\n" +
            '      const k = hexRaKenh(gia);\n' +
            '      return alpha === null\n' +
            '        ? `${bien}: 1; ${prop}: rgb(${k} / var(${bien}))`\n' +
            '        : `${prop}: rgb(${k} / ${alpha})`;\n' +
            '    }\n' +
            "    if (gia.includes('<alpha-value>')) {\n" +
            '      return alpha === null\n' +
            "        ? `${bien}: 1; ${prop}: ${gia.replace('<alpha-value>', `var(${bien})`)}`\n" +
            "        : `${prop}: ${gia.replace('<alpha-value>', alpha)}`;\n" +
            '    }\n' +
            '    // var() trần: bổ từ độ mờ KHÔNG chèn được kênh alpha ⇒ không sinh gì cả.\n' +
            '    return alpha === null ? `${prop}: ${gia}` : null;\n' +
            '  }\n' +
            '  return null;\n' +
            '}\n',
          rubric: RUBRIC_CODE,
        }),
      ],
    },
  ],
};
