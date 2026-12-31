/**
 * TypeScript · Chương 16 · Kiểm tra CUỐI KHOÁ (10 câu tình huống trải cả khoá). Slug giữ: typescript-16-5-quiz (→ 10 câu, 04/11/2026).
 * Dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong demo16 và các chương trước.
 */
export default {
  title: 'Final check — 10 scenario questions|||Kiểm tra cuối khoá — 10 câu tình huống',
  slug: 'typescript-16-5-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống cuối khoá: tư duy type-driven (branded type, discriminated union, illegal states), any/unknown/never, tổ chức kiểu, và cách mọi chương ghép vào một kiến trúc. Đo thật tsc 7.0.2 + Node 22.23.3.',
  content: `
<div class="ml-en"><span class="eyebrow">Chapter 16 · Final check</span><h2>Final check</h2>
<p class="lead">Ten scenarios across the whole course — type-driven design, the three special types, organizing types, and how the habits compose into one architecture. Every message comes from a real run (Node 22.23.3, tsc 7.0.2).</p></div>
<div class="ml-vi"><span class="eyebrow">Chương 16 · Kiểm tra cuối khoá</span><h2>Kiểm tra cuối khoá</h2>
<p class="lead">Mười tình huống trải cả khoá — tư duy type-driven, ba kiểu đặc biệt, tổ chức kiểu, và cách các thói quen ghép thành một kiến trúc. Mọi thông báo từ lần chạy thật (Node 22.23.3, tsc 7.0.2).</p></div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'A function takes a branded LabCode. Passing a plain string "BE-201" gives?|||Một hàm nhận một LabCode có nhãn. Truyền một string thường "BE-201" cho ra?',
        options: [
          'No error because the base type is string|||Không lỗi vì kiểu gốc là string',
          'TS2345 because the string lacks the brand|||TS2345 vì chuỗi thiếu nhãn kiểu',
          'TS2339 because the string lacks a method|||TS2339 vì chuỗi thiếu phương thức',
          'TS2322 because the return type is wrong|||TS2322 vì sai kiểu trả về',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo16/ts-16-1/wrongbrand): TS2345. A branded type makes "remember to validate this" a rule the compiler enforces — only the validator produces a LabCode.|||VI: Đo thật (demo16/ts-16-1/wrongbrand): TS2345. Một branded type biến "nhớ validate cái này" thành một luật trình biên dịch ép — chỉ validator sinh ra một LabCode.',
      },
      {
        question: 'A Slot is { kind: "free" } | { kind: "booked"; by: string }. Reading s.by without narrowing gives?|||Một Slot là { kind: "free" } | { kind: "booked"; by: string }. Đọc s.by không thu hẹp cho ra?',
        options: [
          'TS2339 because the free case lacks by|||TS2339 vì nhánh free thiếu by',
          'No error because by is optional|||Không lỗi vì by là tuỳ chọn',
          'TS2345 because s is not booked|||TS2345 vì s chưa được đặt',
          'TS18048 because by may be undefined|||TS18048 vì by có thể là undefined',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo16/ts-16-1/illegalstate): TS2339. A discriminated union encodes "one state at a time" — there is no way to build a free slot that also has a by.|||VI: Đo thật (demo16/ts-16-1/illegalstate): TS2339. Một discriminated union mã hoá "một trạng thái mỗi lần" — không có cách nào dựng một slot free mà cũng có by.',
      },
      {
        question: 'Reading raw.length when raw: unknown gives?|||Đọc raw.length khi raw: unknown cho ra?',
        options: [
          'No error because unknown permits access|||Không lỗi vì unknown cho phép truy cập',
          'TS2345 because raw is not an array|||TS2345 vì raw không phải mảng',
          'TS18046 because raw is still unknown|||TS18046 vì raw vẫn có kiểu unknown',
          'TS2339 because length is missing|||TS2339 vì thiếu length',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo16/ts-16-2/unknown): TS18046. unknown is the safe top type — it accepts anything but makes you prove what it is before you touch it.|||VI: Đo thật (demo16/ts-16-2/unknown): TS18046. unknown là top type an toàn — nhận gì cũng được nhưng bắt bạn chứng minh nó là gì trước khi chạm.',
      },
      {
        question: 'An exhaustive switch over a 3-member union handles only 2, then calls assertNever(x: never). What happens?|||Một switch vét cạn trên union 3 thành viên chỉ xử lý 2, rồi gọi assertNever(x: never). Chuyện gì xảy ra?',
        options: [
          'No error because default catches the case|||Không lỗi vì default bắt trường hợp còn lại',
          'TS2345 because the remaining case is not never|||TS2345 vì nhánh còn lại không phải never',
          'TS2322 because x is a union|||TS2322 vì x là union',
          'TS2339 because the case lacks a property|||TS2339 vì nhánh còn lại thiếu thuộc tính',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo16/ts-16-2/never): TS2345. never is the empty type; if a case is unhandled the value is not never, so assertNever fails — add a union member later and it lights up where you must handle it.|||VI: Đo thật (demo16/ts-16-2/never): TS2345. never là kiểu rỗng; nếu một case chưa xử lý thì giá trị không phải never, nên assertNever trượt — thêm một thành viên union về sau và nó sáng lên đúng chỗ bạn phải xử lý.',
      },
      {
        question: 'Why prefer unknown over any for data from outside?|||Vì sao ưu tiên unknown hơn any cho dữ liệu từ ngoài?',
        options: [
          'unknown checks the incoming data at runtime|||unknown kiểm tra dữ liệu đầu vào lúc chạy',
          'unknown requires narrowing before use|||unknown yêu cầu thu hẹp kiểu trước khi dùng',
          'unknown infers the exact shape of external data|||unknown suy ra cấu trúc chính xác của dữ liệu ngoài',
          'unknown converts invalid values to undefined|||unknown chuyển giá trị không hợp lệ thành undefined',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo16/ts-16-2/anyrun): an any call like data.seats.toFixed() compiles and throws at run time; unknown refuses it until you narrow, so the bug never reaches run time.|||VI: Đo thật (demo16/ts-16-2/anyrun): một lời gọi any như data.seats.toFixed() biên dịch và ném lúc chạy; unknown từ chối nó tới khi bạn thu hẹp, nên bug không bao giờ tới lúc chạy.',
      },
      {
        question: 'Compare two type User declarations with two compatible interface User declarations in the same scope. What happens?|||So sánh hai khai báo type User với hai khai báo interface User tương thích trong cùng phạm vi. Kết quả ra sao?',
        options: [
          'Both declarations cause duplicate identifier errors|||Cả hai cách khai báo đều gây lỗi trùng định danh',
          'Type aliases conflict and interfaces merge|||Bí danh kiểu xung đột còn interface gộp lại',
          'Both declarations merge their members|||Cả hai cách khai báo đều gộp các thành viên',
          'Type aliases merge and interfaces conflict|||Bí danh kiểu gộp lại còn interface xung đột',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo16/ts-16-3): a type alias is a single definition (TS2300 if redeclared); interfaces merge — use interface for shapes you may augment, type for unions/tuples/mapped/conditional.|||VI: Đo thật (demo16/ts-16-3): một type alias là một định nghĩa duy nhất (TS2300 nếu khai lại); interface gộp — dùng interface cho dáng bạn có thể augment, type cho union/tuple/mapped/conditional.',
      },
      {
        question: 'For a Result<T> = { ok: true; data: T } | { ok: false; error }, reading r.data without narrowing on ok gives?|||Với Result<T> = { ok: true; data: T } | { ok: false; error }, đọc r.data không thu hẹp theo ok cho ra?',
        options: [
          'No error because data is optional|||Không lỗi vì data là tuỳ chọn',
          'TS2339 because the error branch lacks data|||TS2339 vì nhánh lỗi thiếu data',
          'TS2345 because r has two cases|||TS2345 vì r có hai nhánh',
          'TS18048 because r may be undefined|||TS18048 vì r có thể là undefined',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo16/ts-16-4/wrongtogether): TS2339. The same discriminated-union pattern as Chapter 5, the API envelope (11) and safeParse (13) — one tag, narrowed, so a failure cannot be read as a success.|||VI: Đo thật (demo16/ts-16-4/wrongtogether): TS2339. Cùng mẫu discriminated union như Chương 5, envelope API (11) và safeParse (13) — một nhãn, được thu hẹp, nên một thất bại không đọc được như một thành công.',
      },
      {
        question: 'Where do the type invariants need run-time validation?|||Các bất biến kiểu cần validate lúc chạy ở đâu?',
        options: [
          'At every assignment between typed variables|||Tại mỗi phép gán giữa các biến đã định kiểu',
          'At boundaries where untrusted data enters|||Tại nơi dữ liệu chưa được kiểm chứng đi vào',
          'At compile time when the types are declared|||Lúc biên dịch khi các kiểu được khai báo',
          'At the output boundary after serialization|||Tại đầu ra sau khi tuần tự hoá',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Types are erased at run time, so the invariants hold only if every boundary validates. Inside the validated edges you trust the types completely — a trusted core behind validated boundaries.|||VI: Kiểu bị xoá lúc chạy, nên các bất biến chỉ giữ nếu mọi biên validate. Bên trong các rìa đã validate bạn tin kiểu hoàn toàn — một lõi đáng tin sau các biên đã validate.',
      },
      {
        question: 'A Zod schema both validates and infers. Why derive the type with z.infer instead of writing it by hand?|||Một schema Zod vừa validate vừa suy kiểu. Vì sao suy kiểu bằng z.infer thay vì viết tay?',
        options: [
          'The inferred type validates incoming data by itself|||Kiểu suy ra tự kiểm tra dữ liệu đầu vào',
          'The inferred type tracks changes to the schema|||Kiểu suy ra cập nhật theo thay đổi của schema',
          'The inferred type makes all schema fields optional|||Kiểu suy ra biến mọi trường của schema thành tuỳ chọn',
          'The inferred type replaces parsing at runtime|||Kiểu suy ra thay thế bước parse lúc chạy',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Chapter 13: a computed type cannot drift; a copied one will — the same lesson as Chapter 9’s seed incident. Prisma’s generated types and Chapter 7’s mapped types are the computed kind too.|||VI: Chương 13: một kiểu được tính không thể trôi; một kiểu chép thì sẽ — cùng bài học với sự cố seed Chương 9. Kiểu sinh của Prisma và mapped type Chương 7 cũng thuộc loại được-tính.',
      },
      {
        question: 'What is the one idea the whole course is built on?|||Ý tưởng duy nhất cả khoá dựng trên là gì?',
        options: [
          'Annotate every local variable to avoid type inference|||Chú thích kiểu mọi biến cục bộ để tránh suy luận kiểu',
          'Encode invariants so the compiler rejects invalid states|||Mã hoá bất biến để trình biên dịch từ chối trạng thái sai',
          'Use any at module boundaries to keep interfaces flexible|||Dùng any ở ranh giới module để giữ interface linh hoạt',
          'Rely on runtime tests to enforce all type constraints|||Dựa vào test lúc chạy để kiểm mọi ràng buộc kiểu',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Sixteen chapters, one idea: let the compiler hold the invariants so you do not have to. Branded types, discriminated unions, validation at boundaries, honest returns — all ways to make a wrong value impossible to write.|||VI: Mười sáu chương, một ý tưởng: để trình biên dịch giữ các bất biến để bạn không phải giữ. Branded type, discriminated union, validate ở biên, kiểu trả về trung thực — đều là cách làm một giá trị sai không viết được.',
      },
    ],
  },
};
