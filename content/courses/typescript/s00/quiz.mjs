/**
 * TypeScript · Mục 0 · Quiz Mục 0 (10 câu tình huống). BÀI MỚI 01/11/2026, slug typescript-0-5-quiz.
 * Mọi dữ kiện trong câu hỏi đã đo thật (Node 22.23.3, tsc 7.0.2, VS Code 1.124.2 / TS 6.0.3) — xem _HOP-DONG.md mục 1, 3.
 * Đáp án rải: A ×2 (câu 3, 7) · B ×3 (1, 5, 9) · C ×2 (4, 8) · D ×3 (2, 6, 10).
 */
export default {
  title: 'Section 0 check — 10 scenario questions|||Kiểm tra Mục 0 — 10 câu tình huống',
  slug: 'typescript-0-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống về Mục 0: TypeScript là gì, Node chạy .ts mà không kiểm kiểu, enum và erasableSyntaxOnly, TS5112 khi gọi tsc kèm tên tệp, strict mặc định ở TS7, đọc lỗi từ lỗi đầu tiên, @ts-expect-error và TS2578, editor khác tsc, kiểu bị xoá lúc chạy, nghiên cứu 15% và sự cố seed của chính website — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Check</span>
<h2>Section 0 check</h2>
<p class="lead">Ten situations you will really meet in your first week with TypeScript. Every fact in them was measured on Node 22.23.3 and tsc 7.0.2. Each answer explains why the right option is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say in one sentence what TypeScript adds to JavaScript, and what disappears when the code runs.</li>
<li>I can set up a project with pinned <code>typescript</code> and <code>@types/node</code>, and run both <code>npx tsc</code> and <code>node file.ts</code>.</li>
<li>I can read <code>file(line,col): error TSxxxx: message</code> and fix the first error first.</li>
<li>I know why checking (tsc) and running (node) are two separate steps.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Kiểm tra</span>
<h2>Kiểm tra Mục 0</h2>
<p class="lead">Mười tình huống bạn sẽ gặp thật trong tuần đầu dùng TypeScript. Mọi dữ kiện trong câu hỏi đều đã đo trên Node 22.23.3 và tsc 7.0.2. Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được trong một câu TypeScript thêm gì cho JavaScript, và cái gì biến mất khi code chạy.</li>
<li>Tôi dựng được dự án có ghim <code>typescript</code> và <code>@types/node</code>, chạy được cả <code>npx tsc</code> lẫn <code>node file.ts</code>.</li>
<li>Tôi đọc được <code>file(dòng,cột): error TSxxxx: thông báo</code> và sửa lỗi đầu tiên trước.</li>
<li>Tôi hiểu vì sao kiểm kiểu (tsc) và chạy (node) là hai bước tách rời.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'hello.ts contains const n: number = "5"; console.log(n). You run node hello.ts on Node 22.23.3 (no tsc). What happens?|||hello.ts có const n: number = "5"; console.log(n). Bạn chạy node hello.ts trên Node 22.23.3 (không chạy tsc). Chuyện gì xảy ra?',
        options: [
          'Node refuses to run it and prints error TS2322.|||Node từ chối chạy và in error TS2322.',
          'Node prints 5 without checking the annotation.|||Node in 5 mà không kiểm tra chú thích kiểu.',
          'Node runs tsc, reports TS2322 and then prints 5.|||Node chạy tsc, báo TS2322 rồi in 5.',
          'It crashes with ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX.|||Nó chết với ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX.',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'Node strips the type annotation and runs the remaining JavaScript. The string "5" prints as 5. Type checking with tsc would report TS2322. The unsupported syntax error concerns syntax that cannot simply be erased, such as an enum.|||Node xoá chú thích kiểu rồi chạy JavaScript còn lại. Chuỗi "5" được in thành 5. Kiểm kiểu bằng tsc sẽ báo TS2322. Lỗi cú pháp không được hỗ trợ áp dụng cho cú pháp không thể chỉ xoá đi, chẳng hạn enum.',
      },
      {
        question: 'On Node 22.23.3, an enum in booking.ts triggers ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX. You want to keep running .ts files directly and catch this syntax with tsc. What should you do?|||Trên Node 22.23.3, enum trong booking.ts gây ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX. Bạn muốn tiếp tục chạy trực tiếp tệp .ts và dùng tsc để bắt lỗi cú pháp này. Cần làm gì?',
        options: [
          'Keep the enum and enable isolatedModules to strip it at runtime|||Giữ enum và bật isolatedModules để xoá enum lúc chạy',
          'Keep the enum and add a type annotation to each use|||Giữ enum và thêm chú thích kiểu ở từng chỗ dùng',
          'Set noEmit to false and keep running the same .ts file|||Đặt noEmit thành false rồi tiếp tục chạy tệp .ts đó',
          'Use a union of string literals and enable erasableSyntaxOnly|||Dùng union các chuỗi literal và bật erasableSyntaxOnly',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'Node 22 in strip-only mode cannot erase an enum because it creates a JavaScript object. Use type Status = "PENDING" | "CONFIRMED". With erasableSyntaxOnly, tsc reports TS1294 on the enum before execution. Neither isolatedModules nor noEmit changes what Node does with the .ts file.|||Node 22 ở chế độ chỉ xoá kiểu không thể xoá enum vì enum tạo object JavaScript. Dùng type Status = "PENDING" | "CONFIRMED". Khi bật erasableSyntaxOnly, tsc báo TS1294 ở enum trước khi chạy. isolatedModules và noEmit không thay đổi cách Node xử lý tệp .ts.',
      },
      {
        question: 'In the LabFlow TS folder (which has a tsconfig.json) you type npx tsc src/rules/time.ts. With TypeScript 7.0.2, what do you get?|||Trong thư mục LabFlow TS (có tsconfig.json) bạn gõ npx tsc src/rules/time.ts. Với TypeScript 7.0.2, bạn nhận được gì?',
        options: [
          'TS5112 because a config exists and a file was specified|||TS5112 vì có cấu hình mà lệnh lại chỉ định tệp',
          'tsc checks time.ts using the project’s compiler options|||tsc kiểm tra time.ts theo cấu hình của dự án',
          'tsc ignores tsconfig.json and checks with the defaults|||tsc bỏ qua tsconfig.json và kiểm tra với cấu hình mặc định',
          'tsc emits time.js because noEmit applies only to projects|||tsc sinh time.js vì noEmit chỉ áp dụng cho dự án',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured on 7.0.2: the command stops with TS5112 and exit code 1. “tsc ignores tsconfig.json and checks with the defaults” is what the tsc --help text suggests ("Ignoring tsconfig.json"), which is why it is tempting — but in a folder that has a tsconfig the compiler refuses instead of guessing. Check a project with npx tsc -p <folder>.|||VI: Đo trên 7.0.2: lệnh dừng với TS5112 và mã thoát 1. “tsc bỏ qua tsconfig.json và kiểm tra với cấu hình mặc định” là điều mà dòng chữ trong tsc --help gợi ý ("Ignoring tsconfig.json"), nên rất dễ tin — nhưng ở thư mục có tsconfig, trình biên dịch từ chối thay vì đoán. Kiểm một dự án bằng npx tsc -p <thư mục>.',
      },
      {
        question: 'A file with function greet(name) { return "Hi " + name; } is checked by tsc 7.0.2 with --ignoreConfig and no other flags. Result?|||Một tệp có function greet(name) { return "Hi " + name; } được tsc 7.0.2 kiểm với --ignoreConfig, không thêm cờ nào. Kết quả?',
        options: [
          'No error because strict defaults to false|||Không lỗi vì strict mặc định là false',
          'TS2322 for the inferred return type|||TS2322 do kiểu trả về được suy luận',
          'TS7006 for the implicit any on name|||TS7006 vì name ngầm có kiểu any',
          'A warning about name with exit code 0|||Cảnh báo về name với mã thoát 0',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: TypeScript 7 changed the default to strict: true, so noImplicitAny is on even without a tsconfig — measured: TS7006 appears without --strict and disappears with --strict false. “No error because strict defaults to false” was true for TypeScript 5 and older, which is why many old tutorials say it.|||VI: TypeScript 7 đổi mặc định thành strict: true, nên noImplicitAny bật ngay cả khi không có tsconfig — đo được: TS7006 hiện ra dù không có --strict và biến mất khi thêm --strict false. “Không lỗi vì strict mặc định là false” đúng với TypeScript 5 trở về trước, nên nhiều hướng dẫn cũ vẫn nói vậy.',
      },
      {
        question: 'You rename a type and tsc prints 9 errors. The first is in types.ts (Cannot find name), the other 8 are in files that use that type. What is the fastest way forward?|||Bạn đổi tên một kiểu và tsc in 9 lỗi. Lỗi đầu ở types.ts (Cannot find name), 8 lỗi còn lại ở các tệp dùng kiểu đó. Cách nhanh nhất là gì?',
        options: [
          'Fix the eight callers first, starting with the last error|||Sửa tám nơi sử dụng trước, bắt đầu từ lỗi cuối',
          'Fix the missing name in types.ts and rerun tsc|||Sửa tên bị thiếu trong types.ts rồi chạy lại tsc',
          'Add // @ts-ignore above each use of the renamed type|||Thêm // @ts-ignore trên mỗi chỗ dùng kiểu vừa đổi tên',
          'Reinstall dependencies to refresh the type declarations|||Cài lại dependency để cập nhật khai báo kiểu',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: One broken declaration makes every use of it fail, so tsc reports the cause and its consequences. Fix the cause, re-run, then count again. “Add // @ts-ignore above each use of the renamed type” makes the red disappear but removes the protection on 9 lines and hides the real problem.|||VI: Một khai báo hỏng làm mọi chỗ dùng nó hỏng theo, nên tsc báo cả nguyên nhân lẫn hệ quả. Sửa nguyên nhân, chạy lại, rồi đếm lại. “Thêm // @ts-ignore trên mỗi chỗ dùng kiểu vừa đổi tên” làm hết đỏ nhưng gỡ bỏ sự bảo vệ trên 9 dòng và che mất vấn đề thật.',
      },
      {
        question: 'You put // @ts-expect-error above a line, then fix the line so it compiles. What does tsc report now?|||Bạn đặt // @ts-expect-error trên một dòng, rồi sửa dòng đó cho nó biên dịch được. Giờ tsc báo gì?',
        options: [
          'No diagnostic for the fixed line|||Không có thông báo nào cho dòng đã sửa',
          'A warning about an unreachable statement|||Cảnh báo về câu lệnh không thể chạy tới',
          'TS2345 on the next call in the file|||TS2345 ở lời gọi tiếp theo trong tệp',
          'TS2578 for an unused directive|||TS2578 vì chỉ thị không còn tác dụng',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: @ts-expect-error is a promise that the next line has an error; when the promise breaks, tsc says so (TS2578). That is why it is useful for learning and for graders: it proves a wrong call is still refused. “No diagnostic for the fixed line” describes @ts-ignore, which stays silent either way — the dangerous one.|||VI: @ts-expect-error là lời hứa rằng dòng kế có lỗi; khi lời hứa sai, tsc nói ra (TS2578). Vì vậy nó hữu ích cho việc học và cho máy chấm: nó chứng minh một lời gọi sai vẫn bị từ chối. “Không có thông báo nào cho dòng đã sửa” mô tả @ts-ignore — thứ im lặng trong mọi trường hợp, và là thứ nguy hiểm.',
      },
      {
        question: 'VS Code shows no red squiggle in your file, but npx tsc in CI fails. Which explanation fits what we measured?|||VS Code không hiện gạch đỏ nào trong tệp của bạn, nhưng npx tsc trong CI lại hỏng. Giải thích nào khớp với điều ta đã đo?',
        options: [
          'VS Code and CI can use different TS versions and check different files|||VS Code và CI có thể dùng hai bản TS để kiểm các tệp khác nhau',
          'VS Code checks the entire project while CI checks only open files|||VS Code kiểm tra cả dự án còn CI chỉ kiểm tra các tệp đang mở',
          'CI uses VS Code’s bundled compiler instead of the project version|||CI dùng trình biên dịch kèm VS Code thay cho bản của dự án',
          'Node in CI applies stricter type checks than Node on the laptop|||Node trên CI kiểm kiểu chặt hơn Node trên laptop',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'VS Code 1.124.2 bundles TypeScript 6.0.3 and may not have all files open. CI runs the project’s tsc 7.0.2 over the tsconfig project. Use npx tsc to reproduce the check.|||VS Code 1.124.2 đi kèm TypeScript 6.0.3 và có thể chưa mở đủ tệp. CI chạy tsc 7.0.2 của dự án trên các tệp thuộc tsconfig. Dùng npx tsc để chạy lại phép kiểm.',
      },
      {
        question: 'type User = { name: string }; function isUser(x: unknown) { return x instanceof User; } — what does tsc say, and why?|||type User = { name: string }; function isUser(x: unknown) { return x instanceof User; } — tsc nói gì, và vì sao?',
        options: [
          'No error because instanceof accepts any type|||Không lỗi vì instanceof nhận mọi kiểu',
          'TS2322 because the return type is boolean|||TS2322 vì kiểu trả về là boolean',
          'TS2693 because User is a type, not a value|||TS2693 vì User là kiểu chứ không phải giá trị',
          'TS18046 because x has type unknown|||TS18046 vì x có kiểu unknown',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: instanceof needs a constructor that exists when the code runs. A type alias exists only for the checker. To test data at runtime you write a check in JavaScript (typeof, in, a guard function, later Zod). The idea that TS18046 because x has type unknown is tempting because unknown does restrict use, but instanceof is exactly one of the allowed ways to narrow unknown — the problem is the right-hand side.|||VI: instanceof cần một hàm khởi tạo tồn tại khi code chạy. Một type alias chỉ tồn tại với trình kiểm tra. Muốn kiểm dữ liệu lúc chạy thì viết phép kiểm bằng JavaScript (typeof, in, hàm guard, sau này là Zod). Cách hiểu “TS18046 vì x có kiểu unknown” nghe hợp lý vì unknown đúng là hạn chế cách dùng, nhưng instanceof chính là một cách hợp lệ để thu hẹp unknown — vấn đề nằm ở vế phải.',
      },
      {
        question: 'Gao, Bird and Barr (ICSE 2017) annotated 400 public JavaScript bugs. What did they find, and what follows for your project?|||Gao, Bird và Barr (ICSE 2017) gắn kiểu cho 400 bug JavaScript công khai. Họ tìm thấy gì, và điều đó có nghĩa gì cho dự án của bạn?',
        options: [
          'Both caught all 400 bugs, so tests became redundant|||Cả hai bắt đủ 400 lỗi nên test trở nên dư thừa',
          'Each checker caught 15%, so tests still matter|||Mỗi công cụ bắt được 15% nên vẫn cần test',
          'Both caught 38%, so tests can focus on the rest|||Cả hai bắt được 38% nên test có thể tập trung vào phần còn lại',
          'Neither caught any bugs, so tests covered everything|||Không công cụ nào bắt được lỗi nên test phải bao quát mọi thứ',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: 15% of bugs that had already survived testing and review — a conservative number, and a big one. “Both caught 38%, so tests can focus on the rest” mixes up sources: 38% is Airbnb\'s internal postmortem estimate reported by InfoQ, not this study.|||VI: 15% số bug đã lọt qua cả test lẫn review — một con số thận trọng, và vẫn lớn. “Cả hai bắt được 38% nên test có thể tập trung vào phần còn lại” nhầm nguồn: 38% là ước tính hậu kiểm nội bộ của Airbnb do InfoQ đưa tin, không phải nghiên cứu này.',
      },
      {
        question: 'A team renames ContentType CODE to CODE_REVIEW. The seed has its own copy of the old union and is excluded from tsconfig. CI passes but the seed fails. What prevents a repeat?|||Một nhóm đổi ContentType CODE thành CODE_REVIEW. Tệp seed giữ bản sao union cũ và nằm ngoài tsconfig. CI qua nhưng seed lỗi. Làm sao tránh lặp lại?',
        options: [
          'Regenerate the Prisma client but keep the seed’s copied union|||Tạo lại Prisma client nhưng giữ union chép tay trong seed',
          'Check the union in the app and rely on inference in the seed|||Kiểm tra union trong app rồi dựa vào suy luận kiểu trong seed',
          'Run the seed with Node in CI to check all its type annotations|||Chạy seed bằng Node trong CI để kiểm tra mọi chú thích kiểu',
          'Share the source type and include seed files in type checking|||Dùng chung kiểu gốc và đưa tệp seed vào bước kiểm kiểu',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'The copied union still accepts CODE. The project check misses the seed entirely. Import ContentType from the shared source and include the seed in a tsc project, for example with a separate tsconfig.seed.json. Running the seed alone catches this only if execution reaches the bad value.|||Union chép tay vẫn chấp nhận CODE. Bước kiểm tra dự án bỏ sót tệp seed. Hãy import ContentType từ nguồn chung và đưa seed vào một dự án tsc, chẳng hạn dùng tsconfig.seed.json riêng. Chỉ chạy seed thì phải chạy tới chỗ dùng giá trị sai mới phát hiện lỗi.',
      },
    ],
  },
};
