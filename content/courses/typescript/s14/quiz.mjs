/**
 * TypeScript · Chương 14 · Quiz Chương 14 (10 câu tình huống về class & decorator). Slug giữ: typescript-14-5-quiz (→ 10 câu, 04/11/2026).
 * Dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong demo14. Class native, decorator chuẩn TC39.
 */
export default {
  title: 'Chapter 14 check — 10 scenario questions|||Kiểm tra Chương 14 — 10 câu tình huống',
  slug: 'typescript-14-5-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống về Chương 14: class & modifier truy cập (private/readonly), abstract & implements, #private/getter/static, và decorator chuẩn TC39. Đo thật tsc 7.0.2 + Node 22.23.3.',
  content: `
<div class="ml-en"><span class="eyebrow">Chapter 14 · Check</span><h2>Chapter 14 check</h2>
<p class="lead">Ten scenarios on the object-oriented half of TypeScript — access modifiers, abstract classes, <code>#private</code>, and decorators. Every message comes from a real run (Node 22.23.3, tsc 7.0.2).</p></div>
<div class="ml-vi"><span class="eyebrow">Chương 14 · Kiểm tra</span><h2>Kiểm tra Chương 14</h2>
<p class="lead">Mười tình huống về nửa hướng-đối-tượng của TypeScript — modifier truy cập, abstract class, <code>#private</code>, và decorator. Mọi thông báo từ lần chạy thật (Node 22.23.3, tsc 7.0.2).</p></div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'Reading a private field from outside the class gives?|||Đọc một trường private từ ngoài class cho ra?',
        options: [
          'TS2341 for private access|||TS2341 vì truy cập private',
          'No error for a public read|||Không lỗi với thao tác đọc công khai',
          'TS2540 for a readonly field|||TS2540 vì trường readonly',
          'TS18013 for a #private field|||TS18013 vì trường #private',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-1/private): TS2341. TypeScript’s private is a compile-time boundary (erased at run time); for run-time hiding use #private (14.3).|||VI: Đo thật (demo14/ts-14-1/private): TS2341. private của TypeScript là một ranh giới lúc biên dịch (bị xoá lúc chạy); giấu lúc chạy thì dùng #private (14.3).',
      },
      {
        question: 'Reassigning a readonly field after the constructor gives?|||Gán lại một trường readonly sau constructor cho ra?',
        options: [
          'No error for a second assignment|||Không lỗi khi gán lần hai',
          'TS2341 for private access|||TS2341 vì truy cập private',
          'TS2540 for a readonly write|||TS2540 vì ghi vào trường readonly',
          'TS2322 for incompatible types|||TS2322 vì kiểu không tương thích',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-1/readonly): TS2540. A readonly field is set once in the constructor and never again — the Chapter 8 Readonly, on a class field.|||VI: Đo thật (demo14/ts-14-1/readonly): TS2540. Một trường readonly được đặt một lần trong constructor và không bao giờ nữa — Readonly của Chương 8, trên một trường class.',
      },
      {
        question: 'new BookingRepo() where BookingRepo is abstract gives?|||new BookingRepo() khi BookingRepo là abstract cho ra?',
        options: [
          'No error because abstract classes are concrete at runtime|||Không lỗi vì class abstract thành class cụ thể lúc chạy',
          'TS2511 because an abstract class cannot be instantiated|||TS2511 vì không thể tạo instance của class abstract',
          'TS2420 because the interface is incomplete|||TS2420 vì interface chưa đầy đủ',
          'TS2554 because the constructor requires arguments|||TS2554 vì constructor cần đối số',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-2/instantiate): TS2511. An abstract class has holes (the abstract methods); you instantiate a concrete subclass instead.|||VI: Đo thật (demo14/ts-14-2/instantiate): TS2511. Một abstract class có lỗ (các method abstract); bạn dựng một lớp con cụ thể thay vào đó.',
      },
      {
        question: 'A class says implements Repo but is missing a method. What does tsc say?|||Một class nói implements Repo nhưng thiếu một method. tsc nói gì?',
        options: [
          'No error because implements is optional|||Không lỗi vì implements là tuỳ chọn',
          'TS2511 because Repo is abstract|||TS2511 vì Repo là abstract',
          'TS2339 because the method is missing|||TS2339 vì thiếu phương thức',
          'TS2420 because a method is missing|||TS2420 vì thiếu phương thức',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-2/implements): TS2420. implements is a promise the compiler checks — add a method to the interface and every implementer that has not caught up lights up.|||VI: Đo thật (demo14/ts-14-2/implements): TS2420. implements là một lời hứa trình biên dịch kiểm — thêm một method vào interface và mọi bên cài chưa theo kịp sáng lên.',
      },
      {
        question: 'What is the difference between private and #private?|||Khác nhau giữa private và #private là gì?',
        options: [
          'JavaScript enforces both forms with the same visibility rules|||JavaScript thực thi cả hai dạng với cùng quy tắc truy cập',
          'TypeScript checks private and JavaScript enforces #private|||TypeScript kiểm tra private còn JavaScript thực thi #private',
          'JavaScript enforces private and TypeScript checks #private|||JavaScript thực thi private còn TypeScript kiểm tra #private',
          'TypeScript checks both forms and erases them during compilation|||TypeScript kiểm cả hai dạng rồi xoá khi biên dịch',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-3): private is erased in the output, so only the type checker enforces it; #private is a real JavaScript field no outside code can read.|||VI: Đo thật (demo14/ts-14-3): private bị xoá ở output, nên chỉ bộ kiểm kiểu ép nó; #private là một trường JavaScript thật không code ngoài nào đọc được.',
      },
      {
        question: 'Reading svc.#count from outside the class gives?|||Đọc svc.#count từ ngoài class cho ra?',
        options: [
          'TS18013 for access to a private identifier|||TS18013 vì truy cập định danh private',
          'No error because #count is a normal field|||Không lỗi vì #count là trường thường',
          'TS2341 for a TypeScript private modifier|||TS2341 vì từ khoá private của TypeScript',
          'TS2339 for an undeclared field|||TS2339 vì trường chưa khai báo',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-3/access): TS18013. A #private field is real encapsulation — even plain JavaScript cannot read it, so there is no cast or run-time escape.|||VI: Đo thật (demo14/ts-14-3/access): TS18013. Một trường #private là đóng gói thật — cả JavaScript thuần cũng không đọc được, nên không phép ép hay lối thoát lúc chạy.',
      },
      {
        question: 'What is a getter (get x()) on a class?|||Một getter (get x()) trên một class là gì?',
        options: [
          'A static method shared by all instances|||Phương thức tĩnh dùng chung giữa các instance',
          'A method invoked by reading a property|||Phương thức được gọi khi đọc thuộc tính',
          'A field that stores the last computed value|||Trường lưu giá trị tính được gần nhất',
          'A constructor parameter copied into a field|||Tham số constructor được chép vào trường',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A getter exposes a computed, read-only view of internal state; callers read it like a field but cannot assign. A static member, by contrast, belongs to the class, not an instance.|||VI: Một getter phơi một view chỉ-đọc được tính từ trạng thái trong; bên gọi đọc nó như một field nhưng không gán. Một thành viên static thì thuộc về class, không thuộc một instance.',
      },
      {
        question: 'What kind of decorators does TypeScript use (no experimentalDecorators)?|||TypeScript dùng loại decorator nào (không experimentalDecorators)?',
        options: [
          'Legacy decorators with a target and property key|||Decorator kiểu cũ nhận target và khoá thuộc tính',
          'TC39 decorators with a context for each kind|||Decorator TC39 có context riêng cho từng loại',
          'Angular decorators with dependency injection metadata|||Decorator Angular có metadata cho dependency injection',
          'Class decorators without support for member decorators|||Decorator cho class, không hỗ trợ thành viên',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-4): TypeScript implements the TC39 standard decorators; each kind has a context type, and decorators run through a build step (not Node’s type-stripping).|||VI: Đo thật (demo14/ts-14-4): TypeScript cài decorator chuẩn TC39; mỗi loại có một kiểu context, và decorator chạy qua một bước build (không phải type-stripping của Node).',
      },
      {
        question: 'Putting a method decorator on a field gives?|||Đặt một method decorator lên một field cho ra?',
        options: [
          'No error because the contexts match|||Không lỗi vì hai context khớp nhau',
          'TS2540 for writing to a readonly field|||TS2540 vì ghi vào trường readonly',
          'TS1240 for a field decorator signature mismatch|||TS1240 vì chữ ký decorator của trường không khớp',
          'TS1241 for a method decorator signature mismatch|||TS1241 vì chữ ký decorator của phương thức không khớp',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-4/wrongtarget): TS1240. Each decorator kind has its own context type, so the type system keeps a method decorator off a field where it would be meaningless.|||VI: Đo thật (demo14/ts-14-4/wrongtarget): TS1240. Mỗi loại decorator có kiểu context riêng, nên hệ kiểu giữ một method decorator khỏi một field nơi nó vô nghĩa.',
      },
      {
        question: 'Why do decorators need a build step rather than Node’s type-stripping?|||Vì sao decorator cần một bước build thay vì type-stripping của Node?',
        options: [
          'Decorators need type information from every imported module|||Decorator cần thông tin kiểu từ mọi module được import',
          'Decorators add runtime behavior that stripping cannot emit|||Decorator thêm hành vi lúc chạy mà bước xoá kiểu không sinh ra được',
          'Decorators are type annotations that Node must check first|||Decorator là chú thích kiểu Node cần kiểm tra trước',
          'Decorators require a declaration file for each decorated class|||Decorator cần tệp khai báo cho từng class được gắn',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo14/ts-14-4): Node’s type-stripping only removes type syntax; a standard decorator adds real run-time wrapping, so you compile to JS (tsc emit) and then run — the output shows the wrapper and the original both ran.|||VI: Đo thật (demo14/ts-14-4): type-stripping của Node chỉ bỏ cú pháp kiểu; một decorator chuẩn thêm bọc thật lúc chạy, nên bạn biên dịch sang JS (tsc emit) rồi chạy — output cho thấy cả wrapper và bản gốc đều chạy.',
      },
    ],
  },
};
