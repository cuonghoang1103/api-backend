/**
 * TypeScript · Chương 13 · Quiz Chương 13 (10 câu tình huống về Zod & Prisma). Slug giữ: typescript-13-5-quiz (→ 10 câu, 04/11/2026).
 * Dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong demo13. Mô hình tự-chứa zod.ts / prisma.ts.
 */
export default {
  title: 'Chapter 13 check — 10 scenario questions|||Kiểm tra Chương 13 — 10 câu tình huống',
  slug: 'typescript-13-5-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống về Chương 13: validate runtime với Zod (schema validate + suy kiểu, parse vs safeParse, schema là nguồn sự thật) và kiểu từ Prisma (CreateInput, findUnique T | null). Đo thật tsc 7.0.2 + Node 22.23.3.',
  content: `
<div class="ml-en"><span class="eyebrow">Chapter 13 · Check</span><h2>Chapter 13 check</h2>
<p class="lead">Ten scenarios on validating at the boundary — Zod schemas, parse vs safeParse, the single source of truth, and Prisma’s generated types. Every message comes from a real run (Node 22.23.3, tsc 7.0.2) against self-contained models of Zod and Prisma.</p></div>
<div class="ml-vi"><span class="eyebrow">Chương 13 · Kiểm tra</span><h2>Kiểm tra Chương 13</h2>
<p class="lead">Mười tình huống về validate ở biên — schema Zod, parse so với safeParse, nguồn sự thật duy nhất, và kiểu sinh của Prisma. Mọi thông báo từ lần chạy thật (Node 22.23.3, tsc 7.0.2) với mô hình tự-chứa của Zod và Prisma.</p></div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'Why is `const b = raw as BookingInput` not enough for external data?|||Vì sao `const b = raw as BookingInput` không đủ cho dữ liệu ngoài?',
        options: [
          'The assertion is erased before the program runs|||Ép kiểu bị xoá trước khi chương trình chạy',
          'The assertion validates missing fields at runtime|||Ép kiểu kiểm tra trường bị thiếu lúc chạy',
          'The assertion blocks data of type unknown|||Ép kiểu chặn dữ liệu có kiểu unknown',
          'The assertion converts fields to the declared types|||Ép kiểu chuyển các trường sang kiểu đã khai báo',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Types are erased at run time, so `as T` leaves no check behind — the data is trusted without proof. A Zod schema validates AND infers, closing that gap.|||VI: Kiểu bị xoá lúc chạy, nên `as T` không để lại phép kiểm nào — dữ liệu được tin không bằng chứng. Một schema Zod validate VÀ suy kiểu, đóng lỗ hổng đó.',
      },
      {
        question: 'What does a Zod schema give you?|||Một schema Zod cho bạn gì?',
        options: [
          'A runtime validator and a database migration|||Bộ kiểm tra lúc chạy và migration cơ sở dữ liệu',
          'A static type and an automatic JSON serializer|||Kiểu tĩnh và bộ chuyển sang JSON tự động',
          'A runtime validator and an inferred type|||Bộ kiểm tra lúc chạy và kiểu suy ra',
          'A database table and a generated client|||Bảng cơ sở dữ liệu và client sinh tự động',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo13/ts-13-1): one schema is both the run-time guard (parse) and the compile-time shape (z.Infer). One source of truth for both.|||VI: Đo thật (demo13/ts-13-1): một schema vừa là chốt chặn lúc chạy (parse) vừa là dáng lúc biên dịch (z.Infer). Một nguồn sự thật cho cả hai.',
      },
      {
        question: 'A schema has lab and seats. The code reads booking.purpose on the inferred type. What does tsc say?|||Schema có lab và seats. Code đọc booking.purpose trên kiểu suy ra. tsc nói gì?',
        options: [
          'No error because the inferred type is any|||Không lỗi vì kiểu suy ra là any',
          'TS2339 because purpose is missing|||TS2339 vì thiếu purpose',
          'TS2322 because purpose must be a string|||TS2322 vì purpose phải là chuỗi',
          'TS18048 because booking may be undefined|||TS18048 vì booking có thể là undefined',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo13/ts-13-1/wrongfield): TS2339. z.Infer is not a loose any — it is precisely the schema, so a typo is caught just like a hand-written type.|||VI: Đo thật (demo13/ts-13-1/wrongfield): TS2339. z.Infer không phải một any lỏng — nó chính xác là schema, nên một lỗi gõ bị bắt y như một kiểu viết tay.',
      },
      {
        question: 'What does schema.parse({ seats: "forty" }) do when seats must be a number?|||schema.parse({ seats: "forty" }) làm gì khi seats phải là một number?',
        options: [
          'It returns the object unchanged|||Nó trả về object giữ nguyên',
          'It coerces the string to NaN|||Nó chuyển chuỗi sang NaN',
          'It throws a validation error|||Nó ném lỗi kiểm tra dữ liệu',
          'It returns a failure result object|||Nó trả về object mô tả lỗi',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo13/ts-13-1/badinput): parse throws ("expected number"). Static types cannot stop bad data that only exists at run time — that is exactly what the schema checks.|||VI: Đo thật (demo13/ts-13-1/badinput): parse ném ("expected number"). Kiểu tĩnh không chặn được dữ liệu xấu chỉ tồn tại lúc chạy — đó đúng là thứ schema kiểm.',
      },
      {
        question: 'What does schema.safeParse(input) return?|||schema.safeParse(input) trả về gì?',
        options: [
          'A discriminated union with success as the tag|||Union phân biệt bằng trường success',
          'The parsed data or a thrown error|||Dữ liệu đã kiểm hoặc lỗi được ném ra',
          'A boolean indicating valid input|||Giá trị boolean cho biết đầu vào hợp lệ',
          'A promise resolving to the parsed data|||Promise trả về dữ liệu đã kiểm',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo13/ts-13-2): safeParse returns a discriminated union — the Chapter 5 pattern tagging a validation outcome, so you must handle both branches.|||VI: Đo thật (demo13/ts-13-2): safeParse trả một discriminated union — mẫu Chương 5 gắn nhãn một kết cục validate, nên bạn phải xử lý cả hai nhánh.',
      },
      {
        question: 'A function reads result.data without checking result.success. What does tsc say?|||Một hàm đọc result.data mà không kiểm result.success. tsc nói gì?',
        options: [
          'No error because data is optional|||Không lỗi vì data là tuỳ chọn',
          'TS2339 because the failure branch lacks data|||TS2339 vì nhánh lỗi thiếu data',
          'TS2322 because data may be null|||TS2322 vì data có thể là null',
          'TS18048 because result may be undefined|||TS18048 vì result có thể là undefined',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo13/ts-13-2/wrongbranch): TS2339. The discriminant forces the narrowing, so a handler cannot reach the parsed value without handling the invalid case.|||VI: Đo thật (demo13/ts-13-2/wrongbranch): TS2339. Nhãn ép phép thu hẹp, nên một handler không với tới giá trị đã parse mà chưa xử lý trường hợp không hợp lệ.',
      },
      {
        question: 'When should you use parse rather than safeParse?|||Khi nào nên dùng parse thay vì safeParse?',
        options: [
          'When the caller needs a success flag to branch on|||Khi nơi gọi cần cờ success để rẽ nhánh',
          'When invalid input should throw immediately|||Khi đầu vào sai cần ném lỗi ngay',
          'When invalid input should return an error object|||Khi đầu vào sai cần trả về object lỗi',
          'When the schema should skip validation for trusted data|||Khi schema cần bỏ qua kiểm tra dữ liệu đáng tin cậy',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: parse throws, so use it for the exceptional; safeParse returns a result, so use it for the expected (user input you will show a message for). Both validate the same way.|||VI: parse ném, nên dùng cho ngoại lệ; safeParse trả một kết quả, nên dùng cho dự kiến (đầu vào người dùng bạn sẽ hiện thông báo). Cả hai validate như nhau.',
      },
      {
        question: 'A hand-written type adds a purpose the schema never had; the parsed value is assigned to it. What does tsc say?|||Một kiểu viết tay thêm một purpose schema không có; giá trị đã parse được gán cho nó. tsc nói gì?',
        options: [
          'No error because the two types match|||Không lỗi vì hai kiểu khớp nhau',
          'TS2741 because purpose is missing|||TS2741 vì thiếu purpose',
          'TS2339 because purpose cannot be read|||TS2339 vì không đọc được purpose',
          'TS2353 because purpose is an extra key|||TS2353 vì purpose là khoá thừa',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo13/ts-13-3/drift): TS2741. A type that copies a source of truth drifts; z.Infer computes it instead, so it is always in step — the Chapter 9 seed lesson at the boundary.|||VI: Đo thật (demo13/ts-13-3/drift): TS2741. Một kiểu chép một nguồn sự thật trôi; z.Infer tính nó thay vào đó, nên nó luôn khớp nhịp — bài học seed Chương 9 ở biên.',
      },
      {
        question: 'A function accepts only BookingCreateInput with required lab and seats and no id. What does tsc say when you pass the fresh object { lab, seats, id: 1 }?|||Hàm chỉ nhận BookingCreateInput với lab và seats bắt buộc, không có id. tsc báo gì khi truyền trực tiếp object { lab, seats, id: 1 }?',
        options: [
          'No error because extra keys are ignored|||Không lỗi vì khoá thừa bị bỏ qua',
          'TS2353 because id is an extra field|||TS2353 vì id là trường thừa',
          'TS18047 because id may be null|||TS18047 vì id có thể là null',
          'TS2741 because id is required|||TS2741 vì id là bắt buộc',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo13/ts-13-4/wrongcreate): TS2353. The generated CreateInput encodes a real rule — the client proposes the fields it owns, the server fills the rest.|||VI: Đo thật (demo13/ts-13-4/wrongcreate): TS2353. CreateInput sinh mã hoá một luật thật — client đề xuất các trường nó sở hữu, server điền phần còn lại.',
      },
      {
        question: 'Prisma findUnique returns Booking | null. Reading row.lab directly gives?|||Prisma findUnique trả Booking | null. Đọc row.lab trực tiếp cho ra?',
        options: [
          'No error because a match is guaranteed|||Không lỗi vì luôn có bản ghi khớp',
          'TS2353 because lab is an extra key|||TS2353 vì lab là khoá thừa',
          'TS18047 because row may be null|||TS18047 vì row có thể là null',
          'TS18048 because row may be undefined|||TS18048 vì row có thể là undefined',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo13/ts-13-4/nullrow): TS18047. The generated type is honest about a miss — the same T | null discipline as a Chapter 11 service return, now from the database layer.|||VI: Đo thật (demo13/ts-13-4/nullrow): TS18047. Kiểu sinh trung thực về một cú trượt — cùng kỷ luật T | null như một service trả về ở Chương 11, giờ từ tầng CSDL.',
      },
    ],
  },
};
