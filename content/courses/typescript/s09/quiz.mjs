/**
 * TypeScript · Chương 9 · Quiz Chương 9 (10 câu tình huống về tsconfig & trình biên dịch). Slug giữ: typescript-9-5-quiz (bản cũ → 10 câu, 04/11/2026).
 * Dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong demo9: 9.1 (scope 0 lỗi / seed TS2322), 9.2 (noImplicitAny TS7006, strictNullChecks TS18048),
 * 9.3 (indexed TS18048, returns TS7030), 9.4 (findLast es2022 TS2550, module TS2835). Đáp án rải: A ×3 (1,5,9) · B ×3 (2,6,10) · C ×2 (3,7) · D ×2 (4,8).
 */
export default {
  title: 'Chapter 9 check — 10 scenario questions|||Kiểm tra Chương 9 — 10 câu tình huống',
  slug: 'typescript-9-5-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống về Chương 9: tsconfig & trình biên dịch — lỗ hổng include (sự cố seed 08/08), strict (noImplicitAny, strictNullChecks), các cờ an toàn thêm, và target/lib/module/noEmit. Mọi thông báo đo thật bằng tsc 7.0.2 + Node 22.23.3, có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Check</span>
<h2>Chapter 9 check</h2>
<p class="lead">Ten scenarios on tsconfig and the compiler — the include gap, the strict family, the extra safety flags, and target/lib/module/noEmit. Every message comes from a real run (Node 22.23.3, tsc 7.0.2). Each answer explains why the right option is right and why the most tempting wrong one is wrong.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Kiểm tra</span>
<h2>Kiểm tra Chương 9</h2>
<p class="lead">Mười tình huống về tsconfig và trình biên dịch — lỗ hổng include, họ strict, các cờ an toàn thêm, và target/lib/module/noEmit. Mọi thông báo từ lần chạy thật (Node 22.23.3, tsc 7.0.2). Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'A project has include: ["src"], no other errors and no imports from seed/. A seed file uses an obsolete value. What happens when you run tsc -p .?|||Dự án có include: ["src"], không có lỗi khác và không import từ seed/. Tệp seed dùng giá trị cũ. Chạy tsc -p . thì sao?',
        options: [
          'No errors because seed is excluded|||Không lỗi vì seed bị loại',
          'TS2322 because tsc checks the seed too|||TS2322 vì tsc kiểm tra cả seed',
          'TS6059 because seed is outside src|||TS6059 vì seed nằm ngoài src',
          'No errors because tsc ignores obsolete values|||Không lỗi vì tsc bỏ qua giá trị cũ',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-1/scope): 0 errors. tsc only checks the files in include; seed/ is excluded, so the dead value is invisible. This is the 08/08 incident — a clean build means the files you pointed at are correct, not that the codebase is.|||VI: Đo thật (demo9/ts-09-1/scope): 0 lỗi. tsc chỉ kiểm các tệp trong include; seed/ bị loại, nên giá trị chết là vô hình. Đây là sự cố 08/08 — một build sạch nghĩa là các tệp bạn trỏ tới đúng, không phải cả mã nguồn.',
      },
      {
        question: 'You add a second config that includes the seed file (which imports the real ContentType and still uses the old value \'CODE\'). What does tsc say now?|||Bạn thêm một config thứ hai include tệp seed (nó import ContentType thật và còn dùng giá trị cũ \'CODE\'). tsc nói gì bây giờ?',
        options: [
          'No error because seed remains excluded|||Không lỗi vì seed vẫn bị loại',
          'TS2322 because CODE is outside ContentType|||TS2322 vì CODE nằm ngoài ContentType',
          'TS7006 because CODE has implicit any|||TS7006 vì CODE ngầm có kiểu any',
          'TS2835 because the enum needs an extension|||TS2835 vì enum cần phần mở rộng',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-1/scope, tsconfig.seed.json): TS2322. Once the seed is in the project AND imports the real ContentType, the renamed value is a compile error. A second typecheck config in CI is how you close the gap.|||VI: Đo thật (demo9/ts-09-1/scope, tsconfig.seed.json): TS2322. Khi seed vào dự án VÀ import ContentType thật, giá trị đổi tên là một lỗi biên dịch. Một config typecheck thứ hai trong CI là cách đóng lỗ hổng.',
      },
      {
        question: 'Node 22.23.3 runs a .ts file that declares interface Rect and a function using it. What happens to the types?|||Node 22.23.3 chạy tệp .ts có interface Rect và hàm dùng kiểu này. Chuyện gì xảy ra với các kiểu?',
        options: [
          'Node validates each argument against Rect at runtime|||Node kiểm từng đối số theo Rect lúc chạy',
          'Node rejects the file because an interface needs compilation|||Node từ chối tệp vì interface cần biên dịch',
          'Node removes the type declarations and runs the remaining JavaScript|||Node xoá các khai báo kiểu rồi chạy phần JavaScript còn lại',
          'Node converts type annotations to runtime assertions|||Node chuyển chú thích kiểu thành assertion lúc chạy',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-1/erase): node runs the .ts and prints 12. Node 22 strips the types and runs the JavaScript; the types never run. Their whole value is the check tsc does first — which is why its configuration matters.|||VI: Đo thật (demo9/ts-09-1/erase): node chạy .ts và in 12. Node 22 bỏ kiểu và chạy JavaScript; kiểu không bao giờ chạy. Toàn bộ giá trị của chúng là phép kiểm tsc làm trước — vì thế cấu hình của nó quan trọng.',
      },
      {
        question: 'Under strict, a function parse(raw) with no type on raw. What does tsc say?|||Dưới strict, một hàm parse(raw) không có kiểu trên raw. tsc nói gì?',
        options: [
          'No error because usage determines the type|||Không lỗi vì cách dùng quyết định kiểu',
          'TS18048 because raw may be undefined|||TS18048 vì raw có thể là undefined',
          'TS2322 because raw is not a string|||TS2322 vì raw không phải chuỗi',
          'TS7006 because raw has implicit any|||TS7006 vì raw ngầm có kiểu any',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-2/implicitany): TS7006. noImplicitAny (part of strict) refuses an untyped parameter, because a silent any turns off every check inside the function. You must say what raw is.|||VI: Đo thật (demo9/ts-09-2/implicitany): TS7006. noImplicitAny (một phần của strict) từ chối một tham số không kiểu, vì một any âm thầm tắt mọi phép kiểm trong hàm. Bạn phải nói raw là gì.',
      },
      {
        question: 'const u = users.find(x => x.id === id); return u.name;  — under strictNullChecks, what does tsc say?|||const u = users.find(x => x.id === id); return u.name;  — dưới strictNullChecks, tsc nói gì?',
        options: [
          'TS18048 because u may be undefined|||TS18048 vì u có thể là undefined',
          'No error because find returns a User|||Không lỗi vì find trả về User',
          'TS7006 because x has implicit any|||TS7006 vì x ngầm có kiểu any',
          'TS2345 because the predicate returns boolean|||TS2345 vì predicate trả về boolean',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-2/nullchecks): TS18048. find returns User | undefined; strictNullChecks makes undefined a type you must handle — a guard, a default, or ?. — before touching the value. Without the flag this crash ships.|||VI: Đo thật (demo9/ts-09-2/nullchecks): TS18048. find trả User | undefined; strictNullChecks làm undefined một kiểu bạn phải xử lý — một guard, một mặc định, hay ?. — trước khi chạm giá trị. Không có cờ này cú sập lên sản phẩm.',
      },
      {
        question: 'A file greet(user) has an implicit any and an unguarded possibly-undefined value. You compile it with strict:false. What does tsc report?|||Một tệp greet(user) có một implicit any và một giá trị có-thể-undefined không chặn. Bạn biên dịch với strict:false. tsc báo gì?',
        options: [
          'TS7006 and TS18048 because both checks are active|||TS7006 và TS18048 vì cả hai phép kiểm đều bật',
          'No errors because both checks are disabled|||Không lỗi vì cả hai phép kiểm đều tắt',
          'TS7006 because implicit any is still checked|||TS7006 vì implicit any vẫn được kiểm tra',
          'TS18048 because undefined is still checked|||TS18048 vì undefined vẫn được kiểm tra',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-2/umbrella): strict:false → 0 errors; strict on → TS7006 + TS18048. The code did not change, the question tsc was asked did. Turning strict off to pass a build fixes nothing — it stops asking.|||VI: Đo thật (demo9/ts-09-2/umbrella): strict:false → 0 lỗi; strict bật → TS7006 + TS18048. Code không đổi, câu hỏi đặt cho tsc đổi. Tắt strict để build qua không sửa gì — nó chỉ ngừng hỏi.',
      },
      {
        question: 'const first = labs[0]; return first.code;  with noUncheckedIndexedAccess on. What does tsc say?|||const first = labs[0]; return first.code;  với noUncheckedIndexedAccess bật. tsc nói gì?',
        options: [
          'No error because labs[0] has type Lab|||Không lỗi vì labs[0] có kiểu Lab',
          'TS2532 because labs may be undefined|||TS2532 vì labs có thể là undefined',
          'TS18048 because first may be undefined|||TS18048 vì first có thể là undefined',
          'TS7030 because the return is conditional|||TS7030 vì return có điều kiện',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-3/indexed): TS18048. noUncheckedIndexedAccess adds undefined to every index and key access, because the array could be empty — a little friction for never reading past the end. The course leaves it on.|||VI: Đo thật (demo9/ts-09-3/indexed): TS18048. noUncheckedIndexedAccess thêm undefined vào mọi truy cập chỉ mục và khoá, vì mảng có thể rỗng — một chút ma sát để không bao giờ đọc quá cuối. Khoá để nó bật.',
      },
      {
        question: 'grade(score) returns on two branches but falls off the end on a third, with noImplicitReturns on. What does tsc say?|||grade(score) trả về ở hai nhánh nhưng rơi khỏi cuối ở nhánh thứ ba, với noImplicitReturns bật. tsc nói gì?',
        options: [
          'No error because some paths return a value|||Không lỗi vì vài nhánh có trả về giá trị',
          'TS2322 because the result is a union|||TS2322 vì kết quả là union',
          'TS6133 because score is unused|||TS6133 vì score không được dùng',
          'TS7030 because a path lacks a return|||TS7030 vì có nhánh thiếu return',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-3/returns): TS7030. noImplicitReturns (outside the strict umbrella) catches a branch that silently returns undefined — the forgotten else. noUnusedLocals (TS6133) and noUncheckedIndexedAccess are its siblings beyond strict.|||VI: Đo thật (demo9/ts-09-3/returns): TS7030. noImplicitReturns (ngoài chiếc ô strict) bắt một nhánh âm thầm trả undefined — cái else bị quên. noUnusedLocals (TS6133) và noUncheckedIndexedAccess là anh em của nó ngoài strict.',
      },
      {
        question: 'With labs: string[] and lib set to es2022, what does tsc report for const found = labs.findLast(c => c.startsWith(\'AL\'));?|||Với labs: string[] và lib đặt es2022, tsc báo gì cho const found = labs.findLast(c => c.startsWith(\'AL\'));?',
        options: [
          'TS2550 because ES2022 lacks findLast|||TS2550 vì ES2022 thiếu findLast',
          'No error because lib includes findLast|||Không lỗi vì lib có findLast',
          'TS7006 because c is implicitly any|||TS7006 vì c ngầm có kiểu any',
          'TS2339 because startsWith is missing|||TS2339 vì thiếu startsWith',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-4/libold): TS2550, with a hint to change lib to es2023 or later. findLast is an ES2023 method; too old a lib and a real method looks like a typo. The course lib (es2024) knows it, so the same call runs (printed AL-301).|||VI: Đo thật (demo9/ts-09-4/libold): TS2550, kèm gợi ý đổi lib sang es2023 trở lên. findLast là method ES2023; lib quá cũ thì một method thật trông như lỗi gõ. lib của khoá (es2024) biết nó, nên cùng lời gọi chạy (in AL-301).',
      },
      {
        question: 'In an ES module under nodenext, helper.ts exists next to the importing file. What does tsc say about import { helper } from \'./helper\'?|||Trong ES module dùng nodenext, helper.ts nằm cạnh tệp import. tsc báo gì về import { helper } from \'./helper\'?',
        options: [
          'No error because extensions are optional|||Không lỗi vì phần mở rộng là tuỳ chọn',
          'TS2307 because helper is missing|||TS2307 vì thiếu helper',
          'TS2835 for a missing file extension|||TS2835 vì thiếu phần mở rộng tệp',
          'TS7016 because helper lacks declarations|||TS7016 vì helper thiếu khai báo',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo9/ts-09-4/module): TS2835, Did you mean \'./helper.js\'? module/moduleResolution decide how an import becomes a file; nodenext needs the extension. The course adds allowImportingTsExtensions so you write \'./helper.ts\'. tsc --noEmit is the CI gate that runs all these checks.|||VI: Đo thật (demo9/ts-09-4/module): TS2835, Did you mean \'./helper.js\'? module/moduleResolution quyết định một import thành một tệp ra sao; nodenext cần phần mở rộng. Khoá thêm allowImportingTsExtensions nên bạn viết \'./helper.ts\'. tsc --noEmit là cổng CI chạy mọi phép kiểm này.',
      },
    ],
  },
};
