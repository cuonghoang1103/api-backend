/**
 * TypeScript · Chương 15 · Quiz Chương 15 (10 câu tình huống về hiệu năng build). Slug giữ: typescript-15-5-quiz (→ 10 câu, 04/11/2026).
 * Dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong demo15, tái lập được.
 */
export default {
  title: 'Chapter 15 check — 10 scenario questions|||Kiểm tra Chương 15 — 10 câu tình huống',
  slug: 'typescript-15-5-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống về Chương 15: hiệu năng build — skipLibCheck, incremental & project references, tách kiểm kiểu khỏi transpile (export type), và cắt gọn đồ thị module (import type). Đo thật tsc 7.0.2 + Node 22.23.3.',
  content: `
<div class="ml-en"><span class="eyebrow">Chapter 15 · Check</span><h2>Chapter 15 check</h2>
<p class="lead">Ten scenarios on build performance — skipLibCheck, incremental builds, project references, and the import/export-type discipline. Every message comes from a real, reproducible run (Node 22.23.3, tsc 7.0.2).</p></div>
<div class="ml-vi"><span class="eyebrow">Chương 15 · Kiểm tra</span><h2>Kiểm tra Chương 15</h2>
<p class="lead">Mười tình huống về hiệu năng build — skipLibCheck, incremental build, project references, và kỷ luật import/export type. Mọi thông báo từ lần chạy thật, tái lập được (Node 22.23.3, tsc 7.0.2).</p></div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'What does skipLibCheck do?|||skipLibCheck làm gì?',
        options: [
          'It skips checking application sources|||Bỏ qua kiểm kiểu trong mã ứng dụng',
          'It skips type checking in .d.ts files|||Bỏ qua kiểm kiểu trong tệp .d.ts',
          'It skips emitting declaration files|||Bỏ qua bước sinh tệp khai báo',
          'It skips resolving imported packages|||Bỏ qua bước phân giải gói được import',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo15/ts-15-1): with skipLibCheck off, a broken dependency .d.ts is TS2304; with it on (the course config), tsc trusts the declarations and checks only your code.|||VI: Đo thật (demo15/ts-15-1): với skipLibCheck tắt, một .d.ts dependency hỏng là TS2304; bật (config khoá), tsc tin các khai báo và chỉ kiểm code của bạn.',
      },
      {
        question: 'With skipLibCheck off, a dependency’s .d.ts references a missing type. What happens?|||Với skipLibCheck tắt, một .d.ts của dependency tham chiếu một kiểu thiếu. Chuyện gì xảy ra?',
        options: [
          'No error because declaration files are skipped|||Không lỗi vì tệp khai báo bị bỏ qua',
          'TS2304 for the missing name in the .d.ts file|||TS2304 vì thiếu tên trong tệp .d.ts',
          'TS7016 for a missing declaration file|||TS7016 vì thiếu tệp khai báo',
          'TS2307 for a missing module|||TS2307 vì thiếu module',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo15/ts-15-1/nolib): TS2304. Without skipLibCheck, a bad .d.ts anywhere in node_modules fails the build — which is why skipLibCheck is on by default in most configs.|||VI: Đo thật (demo15/ts-15-1/nolib): TS2304. Không có skipLibCheck, một .d.ts xấu bất kỳ trong node_modules làm hỏng build — đó là vì sao skipLibCheck bật mặc định ở đa số config.',
      },
      {
        question: 'In the lesson’s project references demo, what does a second tsc -b --verbose report with no changes?|||Trong demo project references của bài, lần chạy tsc -b --verbose thứ hai báo gì khi không có thay đổi?',
        options: [
          'All projects need a fresh build|||Mọi dự án đều cần build lại',
          'Every project is already up to date|||Mọi dự án đều đã được cập nhật',
          'Only the root project needs a build|||Chỉ dự án gốc cần build lại',
          'All referenced projects need a rebuild|||Mọi dự án được tham chiếu đều cần build lại',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo15/ts-15-2): the first build builds core then app; the second reports both “up to date”. The .tsbuildinfo cache makes a no-change build near-instant.|||VI: Đo thật (demo15/ts-15-2): build đầu build core rồi app; build thứ hai báo cả hai “up to date”. Cache .tsbuildinfo làm một build không-đổi gần như tức thời.',
      },
      {
        question: 'Which option must a referenced project enable in the lesson’s tsc -b setup?|||Dự án được tham chiếu phải bật tuỳ chọn nào trong cấu hình tsc -b của bài?',
        options: [
          '"strict": true|||"strict": true',
          '"composite": true|||"composite": true',
          '"isolatedModules": true|||"isolatedModules": true',
          '"noEmit": true|||"noEmit": true',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo15/ts-15-2): references require composite: true; each project emits its declarations, so a consumer type-checks against the built types and tsc can skip an unchanged project entirely.|||VI: Đo thật (demo15/ts-15-2): references cần composite: true; mỗi dự án phát khai báo, nên bên tiêu thụ kiểm với kiểu đã build và tsc bỏ qua hẳn một dự án không đổi.',
      },
      {
        question: 'Why split a build into tsc --noEmit (check) and a separate transpiler (emit)?|||Vì sao tách một build thành tsc --noEmit (kiểm) và một transpiler riêng (phát)?',
        options: [
          'To make both tools verify the same type errors independently|||Để cả hai công cụ tự kiểm tra cùng các lỗi kiểu',
          'To run per-file transpilation independently of type checking|||Để chuyển mã từng tệp độc lập với bước kiểm kiểu',
          'To generate JavaScript because tsc can only check types|||Để sinh JavaScript vì tsc chỉ có thể kiểm kiểu',
          'To let the transpiler infer missing types before tsc runs|||Để trình chuyển mã suy ra kiểu còn thiếu trước khi chạy tsc',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: checking (whole-program) and transpiling (per-file) are different jobs; a fast transpiler (esbuild/swc/Node) emits while tsc --noEmit checks in parallel, so the dev loop does not wait.|||VI: kiểm (toàn chương trình) và transpile (từng-tệp) là hai việc khác; một transpiler nhanh (esbuild/swc/Node) phát trong khi tsc --noEmit kiểm song song, nên vòng dev không chờ.',
      },
      {
        question: 'A module does `export { Booking }` where Booking is a type. What does tsc say (verbatimModuleSyntax)?|||Một module làm `export { Booking }` nơi Booking là một kiểu. tsc nói gì (verbatimModuleSyntax)?',
        options: [
          'No error because the export is erased|||Không lỗi vì export được xoá',
          'TS1205 because the export needs export type|||TS1205 vì cần export type',
          'TS2304 because Booking is unknown|||TS2304 vì không biết Booking',
          'TS1484 because the import needs import type|||TS1484 vì cần import type',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo15/ts-15-3): TS1205. verbatimModuleSyntax enforces transpile-readiness — write `export type { Booking }` so the intent is on the line and a per-file transpiler can erase it.|||VI: Đo thật (demo15/ts-15-3): TS1205. verbatimModuleSyntax ép sự-sẵn-sàng-transpile — viết `export type { Booking }` để ý định nằm trên dòng và một transpiler từng-tệp xoá được nó.',
      },
      {
        question: 'A file does `import { Booking }` where Booking is only a type. What does tsc say?|||Một tệp làm `import { Booking }` nơi Booking chỉ là một kiểu. tsc nói gì?',
        options: [
          'No error because the import is erased|||Không lỗi vì import được xoá',
          'TS1205 because the export needs export type|||TS1205 vì cần export type',
          'TS1484 because the import needs import type|||TS1484 vì cần import type',
          'TS2307 because the module cannot be resolved|||TS2307 vì không tìm thấy module',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo15/ts-15-4): TS1484. A plain import of a type would survive as a runtime edge to a module that may have nothing to export after erasure; `import type` is erased.|||VI: Đo thật (demo15/ts-15-4): TS1484. Một import thường của một kiểu sẽ sống như một cạnh lúc chạy tới một module có thể không còn gì export sau khi xoá; `import type` bị xoá.',
      },
      {
        question: 'What happens to an `import type` in the emitted JavaScript?|||Một `import type` trong JavaScript phát ra thì sao?',
        options: [
          'The import becomes a regular value import|||Import trở thành import giá trị thông thường',
          'The import disappears from the output|||Import biến mất khỏi mã đầu ra',
          'The import becomes a side-effect import|||Import trở thành lệnh nạp module vì tác dụng phụ',
          'The import becomes a dynamic import call|||Import trở thành lời gọi import động',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo15/ts-15-4/ok): the import type disappears from the output and the module runs. A trimmed graph bundles faster, ships smaller, and makes circular type deps harmless.|||VI: Đo thật (demo15/ts-15-4/ok): import type biến mất khỏi output và module chạy. Một đồ thị cắt gọn bundle nhanh hơn, ship nhỏ hơn, và làm phụ thuộc kiểu vòng vô hại.',
      },
      {
        question: 'Why can Node’s type-stripping run a file but not a standard decorator?|||Vì sao type-stripping của Node chạy được một tệp nhưng không chạy một decorator chuẩn?',
        options: [
          'Stripping removes annotations but cannot generate decorator logic|||Bước xoá kiểu bỏ chú thích nhưng không sinh logic của decorator',
          'Stripping needs a declaration file to resolve each decorator|||Bước xoá kiểu cần tệp khai báo để phân giải từng decorator',
          'Stripping preserves decorators because Node executes them directly|||Bước xoá kiểu giữ decorator vì Node chạy chúng trực tiếp',
          'Stripping removes decorators along with all type annotations|||Bước xoá kiểu bỏ decorator cùng mọi chú thích kiểu',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Type-stripping (Node, and the per-file transpile of this chapter) erases type syntax only; a decorator (Chapter 14) adds run-time wrapping, so it needs a real compile step — the same reason transpile-readiness is about types, not behaviour.|||VI: Type-stripping (Node, và transpile từng-tệp của chương này) chỉ xoá cú pháp kiểu; một decorator (Chương 14) thêm bọc lúc chạy, nên cần một bước biên dịch thật — cùng lý do sự-sẵn-sàng-transpile là về kiểu, không về hành vi.',
      },
      {
        question: 'Which habit trims the module graph the most?|||Thói quen nào cắt gọn đồ thị module nhiều nhất?',
        options: [
          'Use any for values imported from other modules|||Dùng any cho giá trị import từ module khác',
          'Use import type for type-only dependencies|||Dùng import type cho dependency chỉ chứa kiểu',
          'Re-export all dependencies from a single module|||Export lại mọi dependency từ một module duy nhất',
          'Use static value imports for all type declarations|||Dùng import giá trị tĩnh cho mọi khai báo kiểu',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: import type keeps a compile-time-only type out of the runtime graph; combined with export type, every file is transpile-ready and the bundle carries only the values it runs.|||VI: import type giữ một kiểu chỉ-lúc-biên-dịch ngoài đồ thị lúc chạy; kết hợp với export type, mỗi tệp sẵn-sàng-transpile và bundle chỉ mang các giá trị nó chạy.',
      },
    ],
  },
};
