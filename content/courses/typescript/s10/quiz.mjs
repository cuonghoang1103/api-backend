/**
 * TypeScript · Chương 10 · Quiz Chương 10 (10 câu tình huống về module & .d.ts). Slug giữ: typescript-10-5-quiz (→ 10 câu, 04/11/2026).
 * Dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong demo10. Đáp án rải: A ×3 (1,5,9) · B ×3 (2,6,10) · C ×2 (3,7) · D ×2 (4,8).
 */
export default {
  title: 'Chapter 10 check — 10 scenario questions|||Kiểm tra Chương 10 — 10 câu tình huống',
  slug: 'typescript-10-5-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống về Chương 10: ES module & import type, tệp khai báo (.d.ts), bổ sung (declare global / module augmentation), và lấy kiểu từ package. Đo thật tsc 7.0.2 + Node 22.23.3, có giải thích từng câu.',
  content: `
<div class="ml-en"><span class="eyebrow">Chapter 10 · Check</span><h2>Chapter 10 check</h2>
<p class="lead">Ten scenarios on modules and declaration files — import type, .d.ts, augmentation, and getting types from packages. Every message comes from a real run (Node 22.23.3, tsc 7.0.2).</p></div>
<div class="ml-vi"><span class="eyebrow">Chương 10 · Kiểm tra</span><h2>Kiểm tra Chương 10</h2>
<p class="lead">Mười tình huống về module và tệp khai báo — import type, .d.ts, bổ sung, và lấy kiểu từ package. Mọi thông báo từ lần chạy thật (Node 22.23.3, tsc 7.0.2).</p></div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'Money is a type. Under verbatimModuleSyntax, you write import { Money } from \'./money.ts\'. What does tsc say?|||Money là một kiểu. Dưới verbatimModuleSyntax, bạn viết import { Money } from \'./money.ts\'. tsc nói gì?',
        options: [
          'TS1484 for a type-only import|||TS1484 vì cần import kiểu',
          'No error with a regular import|||Không lỗi với import thường',
          'TS7016 for missing declarations|||TS7016 vì thiếu khai báo',
          'TS2307 for a missing module|||TS2307 vì thiếu module',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-1/importtypebad): TS1484. verbatimModuleSyntax requires a type to be imported with import type, so the whole import is erased and the compiler never emits an import that does not exist at run time.|||VI: Đo thật (demo10/ts-10-1/importtypebad): TS1484. verbatimModuleSyntax đòi một kiểu import bằng import type, nên cả import bị xoá và trình biên dịch không sinh một import không tồn tại lúc chạy.',
      },
      {
        question: 'A .ts file uses import type for a type and a regular import for a value. What does Node 22.23.3 do with the type?|||Tệp .ts dùng import type cho kiểu và import thường cho giá trị. Node 22.23.3 xử lý kiểu ra sao?',
        options: [
          'Node checks the type at runtime|||Node kiểm tra kiểu lúc chạy',
          'Node strips the type import at runtime|||Node xoá import kiểu lúc chạy',
          'Node creates an object for the type|||Node tạo object cho kiểu',
          'Node loads the type as a value|||Node nạp kiểu như giá trị',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-1/exports): the program prints its value with the type gone. Values and types share the import syntax, but only values exist at run time — the type is erased, which is why import type can drop the whole import.|||VI: Đo thật (demo10/ts-10-1/exports): chương trình in giá trị còn kiểu đã mất. Giá trị và kiểu dùng chung cú pháp import, nhưng chỉ giá trị tồn tại lúc chạy — kiểu bị xoá, vì thế import type bỏ được cả import.',
      },
      {
        question: 'You import a slug.js helper that has no declaration file, under strict. What does tsc say?|||Bạn import một helper slug.js không có tệp khai báo, dưới strict. tsc nói gì?',
        options: [
          'No error because JS types are inferred|||Không lỗi vì kiểu JS được suy ra',
          'TS1484 because the import is type-only|||TS1484 vì import chỉ chứa kiểu',
          'TS7016 because declarations are missing|||TS7016 vì thiếu khai báo',
          'TS2345 because the argument is untyped|||TS2345 vì đối số chưa có kiểu',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-2/nodts): TS7016. An untyped import has no declaration, so under strict it is refused rather than silently any — a single untyped import would otherwise turn off every check downstream.|||VI: Đo thật (demo10/ts-10-2/nodts): TS7016. Một import không kiểu không có khai báo, nên dưới strict nó bị từ chối thay vì âm thầm any — một import không kiểu lẽ ra tắt mọi phép kiểm phía sau.',
      },
      {
        question: 'You add a slug.d.ts next to slug.js declaring slugify(text: string): string. What happens?|||Bạn thêm một slug.d.ts cạnh slug.js khai slugify(text: string): string. Chuyện gì xảy ra?',
        options: [
          'tsc ignores slug.d.ts and infers from slug.js|||tsc bỏ qua slug.d.ts và suy luận từ slug.js',
          'tsc requires a matching slug.ts implementation|||tsc yêu cầu phần triển khai slug.ts tương ứng',
          'Node loads slug.d.ts instead of slug.js|||Node nạp slug.d.ts thay cho slug.js',
          'tsc uses slug.d.ts and Node runs slug.js|||tsc dùng slug.d.ts và Node chạy slug.js',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-2/sidecar): the import is typed and the program runs (printed the slug). The .d.ts describes the shape for the compiler; the .js provides the behaviour for Node — types on one side, running code on the other.|||VI: Đo thật (demo10/ts-10-2/sidecar): import có kiểu và chương trình chạy (in slug). .d.ts tả dáng cho trình biên dịch; .js cung cấp hành vi cho Node — kiểu một bên, code chạy một bên.',
      },
      {
        question: 'A package named labflow-legacy is missing from node_modules and has no ambient declaration. What does tsc report for import { parseId } from \'labflow-legacy\'?|||Gói labflow-legacy vắng mặt trong node_modules và không có khai báo ambient. tsc báo gì với import { parseId } from \'labflow-legacy\'?',
        options: [
          'TS2307 for an unresolved module|||TS2307 vì không tìm thấy module',
          'No error because bare imports infer any|||Không lỗi vì import theo tên suy ra any',
          'TS1484 for a type-only import|||TS1484 vì cần import kiểu',
          'TS2339 for a missing property|||TS2339 vì thiếu thuộc tính',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-2/declaremodule): with a declare module \'labflow-legacy\' { … } block it resolves and type-checks (0 errors); without it, the bare import is TS2307. The ambient declaration lives in a .d.ts anywhere in the project.|||VI: Đo thật (demo10/ts-10-2/declaremodule): với một khối declare module \'labflow-legacy\' { … } nó phân giải và kiểu-kiểm (0 lỗi); không có nó, import trần là TS2307. Khai báo ambient nằm trong một .d.ts ở bất kỳ đâu trong dự án.',
      },
      {
        question: 'A module declares interface Lab { code: string } and later interface Lab { seats: number }. What is Lab?|||Một module khai interface Lab { code: string } rồi sau interface Lab { seats: number }. Lab là gì?',
        options: [
          'Two independent interfaces with the same name|||Hai interface độc lập trùng tên',
          'One interface with code and seats|||Một interface có cả code và seats',
          'One interface with seats from the last declaration|||Một interface có seats từ khai báo cuối',
          'A duplicate identifier error on both declarations|||Lỗi trùng định danh ở cả hai khai báo',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-3/merge): a Lab literal must have both code and seats, and the program printed both. Two same-named interfaces merge into one with all the fields — the mechanism under every augmentation.|||VI: Đo thật (demo10/ts-10-3/merge): một literal Lab phải có cả code và seats, và chương trình in cả hai. Hai interface cùng tên gộp thành một với tất cả các trường — cơ chế dưới mọi bổ sung.',
      },
      {
        question: 'Without any augmentation, you write const port: string = process.env.LABFLOW_PORT. What does tsc say?|||Không bổ sung gì, bạn viết const port: string = process.env.LABFLOW_PORT. tsc nói gì?',
        options: [
          'No error because env values are strings|||Không lỗi vì giá trị env là chuỗi',
          'TS7016 because Node lacks declarations|||TS7016 vì Node thiếu khai báo',
          'TS2322 because the value may be undefined|||TS2322 vì giá trị có thể là undefined',
          'TS18047 because the value may be null|||TS18047 vì giá trị có thể là null',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-3): without the augmentation it is TS2322 (process.env.X is string | undefined); declaring LABFLOW_PORT: string on NodeJS.ProcessEnv via declare global makes the read a plain string. Augmentation records a guarantee the types cannot infer.|||VI: Đo thật (demo10/ts-10-3): không bổ sung là TS2322 (process.env.X là string | undefined); khai LABFLOW_PORT: string trên NodeJS.ProcessEnv qua declare global làm lần đọc thành string thuần. Bổ sung ghi một bảo đảm kiểu không suy được.',
      },
      {
        question: 'Which is a rule for a working module augmentation (the Request.user pattern)?|||Đâu là một luật cho một bổ sung module chạy được (mẫu Request.user)?',
        options: [
          'Edit the library source to add the member directly|||Sửa mã nguồn thư viện để thêm thành viên trực tiếp',
          'Run the augmentation before importing the library|||Chạy phần mở rộng trước khi import thư viện',
          'Declare a new interface name for the extended type|||Đặt tên interface mới cho kiểu được mở rộng',
          'Match the declaration’s name and kind in a module|||Khớp tên và loại khai báo trong một module',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Augmentation works by declaration merging: a second interface of the same name joins the first. It must be in a module (so declare global reaches the global scope) and be type-only. That is why Request.user is one small file, not a fork of the library.|||VI: Bổ sung chạy bằng gộp khai báo: một interface thứ hai cùng tên nối vào cái đầu. Nó phải nằm trong một module (để declare global với tới phạm vi toàn cục) và chỉ-kiểu. Vì thế Request.user là một tệp nhỏ, không phải một fork của thư viện.',
      },
      {
        question: 'node:path’s join is typed via @types/node. You call join(\'a\', 42). What does tsc say?|||join của node:path có kiểu qua @types/node. Bạn gọi join(\'a\', 42). tsc nói gì?',
        options: [
          'TS2345 because 42 is not a string|||TS2345 vì 42 không phải chuỗi',
          'No error because join converts numbers|||Không lỗi vì join chuyển đổi số',
          'TS7016 because join has no types|||TS7016 vì join thiếu kiểu',
          'TS2554 because join takes one argument|||TS2554 vì join nhận một đối số',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-4/bundledbad): TS2345. The types that ship with a package are the same checks as code you wrote yourself — a wrong call into a typed dependency is caught at compile time, not decoration.|||VI: Đo thật (demo10/ts-10-4/bundledbad): TS2345. Kiểu đi cùng một package là cùng phép kiểm như code bạn tự viết — một lời gọi sai vào một dependency có kiểu bị bắt lúc biên dịch, không phải trang trí.',
      },
      {
        question: 'How does TypeScript find the types for a package you import?|||TypeScript tìm kiểu cho một package bạn import ra sao?',
        options: [
          'It reads runtime values from the package entry point|||Nó đọc giá trị lúc chạy từ điểm vào của gói',
          'It resolves bundled declarations or installed @types|||Nó tìm khai báo đi kèm gói hoặc @types đã cài',
          'It downloads the matching @types package automatically|||Nó tự tải gói @types tương ứng',
          'It scans the package for the original TypeScript files|||Nó quét gói để tìm tệp TypeScript gốc',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo10/ts-10-4/localpkg): a local package with a "types" field pointing at index.d.ts is typed from the import. TypeScript reads that field first, looks for an @types package next, and if neither exists it is TS7016 and you write the declaration yourself.|||VI: Đo thật (demo10/ts-10-4/localpkg): một package cục bộ với một trường "types" trỏ vào index.d.ts có kiểu từ import. TypeScript đọc trường đó trước, tìm một package @types tiếp, và nếu cả hai đều không có thì TS7016 và bạn tự viết khai báo.',
      },
    ],
  },
};
