/**
 * TypeScript · Chương 2 · Quiz Chương 2 (10 câu tình huống trên lịch phòng LabFlow). Slug GIỮ từ bản cũ: typescript-2-5-quiz (bản cũ 8 câu → 10 câu, 01/11/2026).
 * Mọi dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong labflow-ts: demo2/ts-02-5/q.ts (push trên tuple thường ⇒ độ dài 3, TS2345
 * "Target requires 2 element(s)", TS2322 '"LAB_CLOSED"' → never, TS2345 → 'never' với { bookings: [] }, TS2345 LABS.includes(string)),
 * máy chấm Lab 2 (TS2532 cho findEntry(...).bookedBy; lần thử "! và as" 4/10, 0/8).
 * Đáp án rải: A ×3 (câu 3, 6, 9) · B ×3 (1, 5, 10) · C ×2 (4, 8) · D ×2 (2, 7).
 */
export default {
  title: 'Chapter 2 check — 10 scenario questions|||Kiểm tra Chương 2 — 10 câu tình huống',
  slug: 'typescript-2-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống trên lịch phòng LabFlow về Chương 2: || và ??, TS2532 khi một lượt đặt có thể không tồn tại, null hay trường tuỳ chọn cho dữ liệu CSDL, vì sao ! và as cho 0/8 ở Lab 2, mảng readonly và sort, lỗ hổng push trên tuple thường, mảng suy luận không phải tuple, switch vét cạn với never, bẫy never[] và LABS.includes với string — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Check</span>
<h2>Chapter 2 check</h2>
<p class="lead">Ten scenarios on LabFlow’s lab schedule. Every compiler message and runtime result in them comes from a real run (Node 22.23.3, tsc 7.0.2). Each answer explains why the right option is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say when a value should be <code>null</code>, when a field should be optional, and why <code>??</code> is not <code>||</code>.</li>
<li>I can choose between <code>T[]</code>, <code>readonly T[]</code> and a tuple, and I know the holes in a mutable tuple.</li>
<li>I can use <code>never</code> to make a <code>switch</code> fail to compile when someone adds a new case.</li>
<li>I can derive a union type from one <code>as const</code> list instead of copying it.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Kiểm tra Chương 2</h2>
<p class="lead">Mười tình huống trên lịch phòng lab của LabFlow. Mọi thông báo của trình biên dịch và kết quả lúc chạy trong câu hỏi đều lấy từ lần chạy thật (Node 22.23.3, tsc 7.0.2). Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được khi nào giá trị nên là <code>null</code>, khi nào trường nên là tuỳ chọn, và vì sao <code>??</code> không phải <code>||</code>.</li>
<li>Tôi chọn được giữa <code>T[]</code>, <code>readonly T[]</code> và tuple, và biết lỗ hổng của tuple thường.</li>
<li>Tôi dùng được <code>never</code> để một <code>switch</code> biên dịch hỏng khi ai đó thêm trường hợp mới.</li>
<li>Tôi suy ra được một kiểu union từ một danh sách <code>as const</code> thay vì chép lại nó.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'A booking has note: \'\' (the student deliberately left the note empty). The schedule page shows "(no note)" because the code is entry.note || \'(no note)\'. tsc reports nothing. What is the fix, and why did tsc stay silent?|||Một lượt đặt có note: \'\' (sinh viên cố ý để trống ghi chú). Trang lịch hiện "(no note)" vì code là entry.note || \'(no note)\'. tsc không báo gì. Sửa thế nào, và vì sao tsc im lặng?',
        options: [
          'Use note: string to make tsc reject || on an empty string.|||Dùng note: string để tsc từ chối || với chuỗi rỗng.',
          'Use ?? to preserve empty strings. Both operators type-check.|||Dùng ?? để giữ chuỗi rỗng. Cả hai toán tử đều hợp kiểu.',
          'Use note! with || to keep empty strings at runtime.|||Dùng note! với || để giữ chuỗi rỗng lúc chạy.',
          'Enable strictNullChecks to make || skip empty strings.|||Bật strictNullChecks để || bỏ qua chuỗi rỗng.',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: || falls back on every falsy value, ?? only on null and undefined. That is a behaviour difference, not a type error, so it compiles either way — Lab 2\'s test "an empty note stays empty" is what catches it. The idea that Use note! with || to keep empty strings at runtime is tempting but ! only silences tsc; it changes nothing at runtime.|||VI: || lùi về giá trị mặc định với mọi giá trị falsy, ?? chỉ với null và undefined. Đó là khác biệt hành vi, không phải lỗi kiểu, nên viết kiểu nào cũng biên dịch được — test "ghi chú rỗng vẫn rỗng" của Lab 2 mới bắt được nó. Cách hiểu “Dùng note! với || để giữ chuỗi rỗng lúc chạy” nghe hợp lý nhưng ! chỉ bịt miệng tsc; lúc chạy không thay đổi gì.',
      },
      {
        question: 'findEntry(schedule, id) returns ScheduleEntry | undefined. A teammate writes findEntry(today, 7).bookedBy. What does tsc 7 say?|||findEntry(schedule, id) trả ScheduleEntry | undefined. Bạn cùng nhóm viết findEntry(today, 7).bookedBy. tsc 7 nói gì?',
        options: [
          'No error because undefined fits every type|||Không lỗi vì undefined hợp với mọi kiểu',
          'TS2339 because bookedBy is missing from ScheduleEntry|||TS2339 vì ScheduleEntry thiếu bookedBy',
          'TS18046 because the return value is unknown|||TS18046 vì giá trị trả về có kiểu unknown',
          'TS2532 because the result may be undefined|||TS2532 vì kết quả có thể là undefined',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured in Lab 2 (wrong use S1): TS2532, the wording tsc uses when the possibly-missing value is an expression; for a named variable it says TS18048 "\'x\' is possibly \'undefined\'". “No error because undefined fits every type” describes strict: false — exactly the setting under which the starter compiled with 0 errors and then crashed with "Cannot read properties of undefined".|||VI: Đo ở Lab 2 (cách dùng sai S1): TS2532, cách tsc nói khi giá trị có thể thiếu là một biểu thức; với biến có tên nó nói TS18048 "\'x\' is possibly \'undefined\'". “Không lỗi vì undefined hợp với mọi kiểu” mô tả strict: false — đúng cấu hình mà bản khởi đầu biên dịch với 0 lỗi rồi sập với "Cannot read properties of undefined".',
      },
      {
        question: 'The API always sends note as a string or null and includes cancelledAt as a string only for cancelled bookings. Which type matches this contract exactly?|||API luôn gửi note dưới dạng chuỗi hoặc null và chỉ gửi cancelledAt dạng chuỗi khi lịch đã huỷ. Kiểu nào mô tả chính xác giao kèo này?',
        options: [
          '{ note: string | null; cancelledAt?: string }|||{ note: string | null; cancelledAt?: string }',
          '{ note: string; cancelledAt: string }|||{ note: string; cancelledAt: string }',
          '{ note?: string; cancelledAt: string | null }|||{ note?: string; cancelledAt: string | null }',
          '{ note?: string | null; cancelledAt: string }|||{ note?: string | null; cancelledAt: string }',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: JSON keeps a NULL column as "note": null — the key is there, its value is null. An omitted key reads as undefined, which is what ?: says. “{ note?: string; cancelledAt: string | null }” swaps them: it would accept a row with no note key and reject a NULL note — Lab 2\'s correct use { note: null } would fail. Strict mode never adds null for you; that is its whole point.|||VI: JSON giữ cột NULL thành "note": null — khoá có mặt, giá trị là null. Khoá bị bỏ đi thì đọc ra undefined, đúng như ?: nói. “{ note?: string; cancelledAt: string | null }” đảo ngược: nó nhận dòng không có khoá note và từ chối ghi chú NULL — cách dùng đúng { note: null } của Lab 2 sẽ hỏng. Strict không bao giờ tự thêm null hộ bạn; đó chính là ý nghĩa của nó.',
      },
      {
        question: 'Lab 2, attempt A: the teammate fixed the two runtime bugs the tests found, then made every strict error disappear with ! and as (e.g. schedule.find(…) as ScheduleEntry). tsc is clean, 13/13 tests pass. How many of the 8 wrong uses does the grader see refused?|||Lab 2, lần thử A: bạn cùng nhóm sửa hai bug lúc chạy mà test tìm ra, rồi làm mọi lỗi strict biến mất bằng ! và as (vd schedule.find(…) as ScheduleEntry). tsc sạch, 13/13 test qua. Máy chấm thấy bao nhiêu trong 8 cách dùng sai bị từ chối?',
        options: [
          '8 of 8|||8 trên 8',
          '4 of 8|||4 trên 8',
          '0 of 8|||0 trên 8',
          'Compilation fails|||Biên dịch lỗi',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'The grader found zero rejected wrong calls. Assertions and non-null assertions silence checks without changing the runtime values. The repaired tests still pass, but the score remains 4/10 because the public types are too permissive.|||Bộ chấm không thấy lời gọi sai nào bị từ chối. Ép kiểu và dấu ! tắt phép kiểm mà không đổi giá trị lúc chạy. Test đã sửa vẫn qua nhưng điểm chỉ 4/10 vì các kiểu công khai quá rộng.',
      },
      {
        question: 'sortByStart(schedule) returns schedule.sort(…). After calling it, the "today" list held by the page cache is in a new order too. You change the parameter to readonly ScheduleEntry[]. What happens?|||sortByStart(schedule) trả về schedule.sort(…). Gọi xong, danh sách "today" mà cache của trang đang giữ cũng bị đổi thứ tự. Bạn đổi tham số thành readonly ScheduleEntry[]. Chuyện gì xảy ra?',
        options: [
          'tsc allows sort because the parameter is local|||tsc cho phép sort vì tham số là biến cục bộ',
          'tsc rejects sort on the readonly array parameter|||tsc từ chối sort trên tham số mảng readonly',
          'Node throws because readonly freezes the array|||Node ném lỗi vì readonly đóng băng mảng',
          'tsc inserts a copy before calling sort|||tsc thêm bước sao chép trước khi gọi sort',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A readonly array type has no mutating methods (sort, push, splice…), so the in-place sort becomes a compile error and the copying toSorted is the natural fix. “Node throws because readonly freezes the array” confuses the type with Object.freeze: readonly is erased before Node runs anything; only Object.freeze acts at runtime.|||VI: Kiểu mảng readonly không có phương thức làm đổi mảng (sort, push, splice…), nên sort tại chỗ thành lỗi biên dịch và toSorted (tạo bản sao) là cách sửa tự nhiên. “Node ném lỗi vì readonly đóng băng mảng” nhầm kiểu với Object.freeze: readonly bị xoá trước khi Node chạy; chỉ Object.freeze mới tác dụng lúc chạy.',
      },
      {
        question: 'const r: [number, number] = [480, 600]; r.push(660); console.log(r.length). What happens?|||const r: [number, number] = [480, 600]; r.push(660); console.log(r.length). Chuyện gì xảy ra?',
        options: [
          'tsc accepts push and Node prints 3 for r.length|||tsc chấp nhận push và Node in 3 cho r.length',
          'tsc reports TS2322 for the extra element|||tsc báo TS2322 vì thừa phần tử',
          'tsc passes and Node throws a RangeError|||tsc cho qua và Node ném RangeError',
          'tsc reports TS2493 for index 2|||tsc báo TS2493 ở chỉ số 2',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured: no error, and "Q6 3 [480,600,660]". The length check (TS2322, “tsc reports TS2322 for the extra element”) applies when you assign a 3-element literal; push is a method of Array and a mutable tuple keeps it. That is why Lab 2 uses readonly [start: number, end: number].|||VI: Đo thật: không lỗi, và in "Q6 3 [480,600,660]". Kiểm độ dài (TS2322, “tsc báo TS2322 vì thừa phần tử”) áp dụng khi bạn gán một literal ba phần tử; push là phương thức của Array và tuple thường vẫn giữ nó. Vì vậy Lab 2 dùng readonly [start: number, end: number].',
      },
      {
        question: 'const fromForm = [480, 600]; minutesOf(fromForm); where minutesOf(range: TimeRange) and TimeRange = readonly [start: number, end: number]. Why does tsc refuse it?|||Với const fromForm = [480, 600]; minutesOf(fromForm); trong đó minutesOf(range: TimeRange) và TimeRange = readonly [start: number, end: number], vì sao tsc từ chối?',
        options: [
          'The inferred tuple lacks the start and end labels|||Tuple suy ra thiếu nhãn start và end',
          'The mutable array cannot be passed as a readonly value|||Mảng có thể sửa không truyền được vào tham số readonly',
          'The inferred number[] allows only one numeric argument|||Kiểu number[] suy ra chỉ cho phép một đối số kiểu số',
          'The inferred number[] does not guarantee two elements|||Kiểu number[] suy ra không đảm bảo đủ hai phần tử',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured on demo2/ts-02-5/q.ts line 13: TS2345 with that exact second line. Inference picks the general type number[] for an array (lesson 1.3 widening), and a number[] may have any length. Passing the literal directly — minutesOf([480, 600]) — would work, because the parameter gives it a context.|||VI: Đo ở demo2/ts-02-5/q.ts dòng 13: TS2345 với đúng dòng thứ hai đó. Suy luận chọn kiểu tổng quát number[] cho mảng (nới kiểu, bài 1.3), mà number[] có thể dài bao nhiêu cũng được. Truyền thẳng literal — minutesOf([480, 600]) — thì được, vì tham số cho nó một ngữ cảnh.',
      },
      {
        question: 'message(code) has a switch over the four SlotCode values and, in default, const unreachable: never = code. A teammate adds \'LAB_CLOSED\' to the code type but not to the switch. What happens?|||message(code) có switch qua bốn giá trị SlotCode và trong default có const unreachable: never = code. Bạn cùng nhóm thêm \'LAB_CLOSED\' vào kiểu mã nhưng không thêm vào switch. Chuyện gì xảy ra?',
        options: [
          'tsc passes and the missing case returns undefined|||tsc cho qua và trường hợp thiếu trả về undefined',
          'tsc rejects default in a switch on literal types|||tsc từ chối default trong switch trên kiểu literal',
          'tsc reports TS2322 at the assignment to never|||tsc báo TS2322 ở phép gán cho never',
          'tsc reports TS2367 at the first existing case|||tsc báo TS2367 ở case đầu tiên đã có',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'The new member reaches the default branch. Assigning it to never raises TS2322. Without the exhaustiveness check, the function could silently return undefined for the new member at runtime.|||Thành viên mới đi vào nhánh default. Gán giá trị đó cho never gây TS2322. Nếu thiếu phép kiểm đủ trường hợp, hàm có thể âm thầm trả undefined cho thành viên mới lúc chạy.',
      },
      {
        question: 'const day = { lab: \'BE-201\', bookings: [] }; day.bookings.push({ id: 1 }); tsc refuses the push. What is the type of day.bookings, and the fix?|||const day = { lab: \'BE-201\', bookings: [] }; day.bookings.push({ id: 1 }); tsc từ chối lệnh push. day.bookings có kiểu gì, và sửa ra sao?',
        options: [
          'never[]. Declare day with a typed bookings array.|||never[]. Khai báo day với mảng bookings có kiểu rõ ràng.',
          'any[]. Enable strict mode to infer the element type.|||any[]. Bật strict để suy ra kiểu phần tử.',
          'unknown[]. Narrow each element before pushing it.|||unknown[]. Thu hẹp kiểu từng phần tử trước khi push.',
          'readonly []. Change day from const to let.|||readonly []. Đổi khai báo day từ const sang let.',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured: TS2345 "Argument of type \'{ id: number; }\' is not assignable to parameter of type \'never\'". never is the empty type: no value belongs to it. A lone let list = [] is different — tsc lets that one evolve as you push — but inside an object literal the property is fixed at never[]. “any[]. Enable strict mode to infer the element type” describes loose mode, not strict.|||VI: Đo thật: TS2345 "Argument of type \'{ id: number; }\' is not assignable to parameter of type \'never\'". never là kiểu rỗng: không giá trị nào thuộc về nó. Một let list = [] đứng riêng thì khác — tsc cho nó "lớn dần" theo các lệnh push — nhưng trong object literal thuộc tính bị chốt là never[]. “any[]. Bật strict để suy ra kiểu phần tử” mô tả chế độ lỏng, không phải strict.',
      },
      {
        question: 'LABS = [\'BE-201\', \'BE-202\', \'AL-301\'] as const and type LabCode = (typeof LABS)[number]. A query string gives text: string. LABS.includes(text) is refused. Why, and what is a clean fix?|||LABS = [\'BE-201\', \'BE-202\', \'AL-301\'] as const và type LabCode = (typeof LABS)[number]. Query string cho text: string. LABS.includes(text) bị từ chối. Vì sao, và sửa sạch thế nào?',
        options: [
          'includes requires a mutable tuple. Copy LABS before calling it.|||includes cần tuple có thể sửa. Sao chép LABS trước khi gọi.',
          'includes expects LabCode. Use some with an equality check in a guard.|||includes đòi LabCode. Dùng some để so sánh bằng trong type guard.',
          'includes expects string. Convert LABS to an enum first.|||includes đòi string. Chuyển LABS thành enum trước.',
          'includes needs a literal. Cast text as LabCode to validate it.|||includes cần literal. Ép text thành LabCode để kiểm tra giá trị.',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'The readonly tuple’s includes method expects a LabCode. A wider string could come from any URL. Use LABS.some(lab => lab === text) inside a type guard to test the value before narrowing it.|||Phương thức includes của tuple readonly cần LabCode. Chuỗi rộng hơn có thể đến từ URL bất kỳ. Dùng LABS.some(lab => lab === text) trong type guard để kiểm giá trị trước khi thu hẹp kiểu.',
      },
    ],
  },
};
