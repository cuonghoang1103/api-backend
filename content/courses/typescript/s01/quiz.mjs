/**
 * TypeScript · Chương 1 · Quiz Chương 1 (10 câu tình huống trên LabFlow). Slug GIỮ từ bản cũ: typescript-1-5-quiz (bản cũ 8 câu → 10 câu, 01/11/2026).
 * Mọi dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2): NaN/true của js/booking.js, TS2345 khi role bị nới thành string, TS18048, TS18046,
 * máy chấm Lab 1 (khởi đầu 3/8, bản "any" 1/8).
 * Đáp án rải: A ×3 (câu 2, 6, 10) · B ×2 (4, 8) · C ×3 (1, 5, 9) · D ×2 (3, 7).
 */
export default {
  title: 'Chapter 1 check — 10 scenario questions|||Kiểm tra Chương 1 — 10 câu tình huống',
  slug: 'typescript-1-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống trên LabFlow về Chương 1: lỗi gõ tên trả về NaN, giá trị sai không làm sập mà sai nghiệp vụ, dữ liệu JSON không được kiểm, lỗi logic vẫn biên dịch, nới kiểu literal, kiểu trả về suy luận thiếu, unknown, any làm yếu trình kiểm tra, chỉ số mảng và cách chuyển dần JS sang TS — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Check</span>
<h2>Chapter 1 check</h2>
<p class="lead">Ten scenarios on LabFlow's booking rules. The JavaScript results, compiler messages and grader numbers in them are real runs. Each answer says why the right option is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can show a bug that JavaScript runs silently and the TS error code that refuses it.</li>
<li>I can explain why a value from JSON.parse is not checked, and write a small guard for it.</li>
<li>I know where inference is enough and where I must annotate (parameters, exported return types).</li>
<li>I can choose unknown instead of any and narrow it before use.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Kiểm tra Chương 1</h2>
<p class="lead">Mười tình huống trên luật đặt phòng của LabFlow. Kết quả JavaScript, thông báo của trình biên dịch và điểm của máy chấm trong câu hỏi đều là lần chạy thật. Câu nào cũng nói vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chỉ ra được một bug JavaScript chạy im lặng và mã lỗi TS từ chối nó.</li>
<li>Tôi giải thích được vì sao giá trị từ JSON.parse không được kiểm, và viết được một guard nhỏ cho nó.</li>
<li>Tôi biết chỗ nào suy luận là đủ và chỗ nào phải chú thích (tham số, kiểu trả về của hàm export).</li>
<li>Tôi chọn unknown thay cho any và thu hẹp nó trước khi dùng.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'What value does the JavaScript version of usageRate([{ minute: 60 }]) return when minute is misspelled?|||Bản JavaScript của usageRate([{ minute: 60 }]) trả về gì khi viết nhầm minute?',
        options: [
          'TypeError|||TypeError',
          'undefined|||undefined',
          'NaN|||NaN',
          '0|||0',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'The missing b.minutes property evaluates to undefined. Dividing it by 840 gives NaN, and adding other numbers keeps that result. Reading a missing property on an existing object does not throw TypeError.|||Thuộc tính b.minutes bị thiếu nên có giá trị undefined. Chia cho 840 được NaN, cộng thêm số khác vẫn cho kết quả đó. Đọc thuộc tính thiếu trên object đang tồn tại không ném TypeError.',
      },
      {
        question: 'needsApproval({ seats: 31, role: "lecturer" }) in the JavaScript version of LabFlow returns what, and why?|||Trong bản JavaScript của LabFlow, needsApproval({ seats: 31, role: "lecturer" }) trả về gì và vì sao?',
        options: [
          'true because the role comparison is case-sensitive|||true vì phép so sánh vai trò phân biệt hoa thường',
          'false because the comparison ignores case|||false vì phép so sánh bỏ qua hoa thường',
          'RangeError because the seat count exceeds 30|||RangeError vì số ghế vượt quá 30',
          'TypeError because the role is not recognized|||TypeError vì vai trò không được nhận diện',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'The comparison with "LECTURER" is case-sensitive. The lowercase input misses that exemption and 31 seats require approval. A literal Role union would let tsc reject the misspelling before runtime.|||So sánh với "LECTURER" có phân biệt hoa thường. Giá trị viết thường không được miễn duyệt và 31 chỗ cần phê duyệt. Union literal Role giúp tsc phát hiện cách viết sai trước khi chạy.',
      },
      {
        question: 'A handler does const input: BookingInput = JSON.parse(body); createBooking(input). The request body has "seats": "31" (a string). What happens?|||Một handler làm const input: BookingInput = JSON.parse(body); createBooking(input). Body của request có "seats": "31" (chuỗi). Chuyện gì xảy ra?',
        options: [
          'tsc rejects the assignment with TS2322|||tsc từ chối phép gán với lỗi TS2322',
          'tsc passes and JSON.parse converts "31" to 31|||tsc cho qua rồi JSON.parse đổi "31" thành 31',
          'tsc passes and createBooking accepts the string|||tsc cho qua rồi createBooking nhận chuỗi',
          'tsc passes and needsApproval throws RangeError|||tsc cho qua rồi needsApproval ném RangeError',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: The checker only knows what you claimed; the body does not exist at compile time. The idea that tsc rejects the assignment with TS2322 is tempting, but tsc never sees the string — the data arrives when the program runs. The fix is a runtime check at the boundary (a guard now, Zod in Chapter 13).|||VI: Trình kiểm tra chỉ biết điều bạn khai; body không tồn tại lúc biên dịch. Cách hiểu “tsc từ chối phép gán với lỗi TS2322” nghe hợp lý, nhưng tsc không bao giờ thấy chuỗi đó — dữ liệu đến khi chương trình chạy. Cách sửa là kiểm lúc chạy ở biên (giờ là một guard, Chương 13 là Zod).',
      },
      {
        question: 'checkSlot is changed from if (e <= s) to if (e < s). Which check notices that 08:00–08:00 is now accepted?|||checkSlot bị đổi từ if (e <= s) thành if (e < s). Phép kiểm nào nhận ra 08:00–08:00 giờ được chấp nhận?',
        options: [
          'A tsc check for comparisons between disjoint types|||Phép kiểm của tsc khi so sánh hai kiểu không giao nhau',
          'A test expecting END_BEFORE_START for equal times|||Test đòi hỏi END_BEFORE_START khi hai giờ trùng nhau',
          'A Node check for invalid time ranges at runtime|||Phép kiểm khoảng giờ không hợp lệ của Node lúc chạy',
          'A test expecting END_BEFORE_START for reversed times|||Test đòi hỏi END_BEFORE_START khi giờ kết thúc sớm hơn',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Both versions take two numbers and return a boolean; nothing about types changed, so tsc is green. Types and tests catch different bugs. The idea that A tsc check for comparisons between disjoint types is tempting because TS2367 is about comparisons — but it fires only when two types cannot overlap, not when you pick the wrong operator.|||VI: Cả hai phiên bản đều nhận hai số và trả về boolean; không gì về kiểu thay đổi, nên tsc xanh. Kiểu và test bắt những loại bug khác nhau. Cách hiểu “Phép kiểm của tsc khi so sánh hai kiểu không giao nhau” nghe hợp lý vì TS2367 nói về phép so sánh — nhưng nó chỉ báo khi hai kiểu không thể trùng nhau, không phải khi bạn chọn sai toán tử.',
      },
      {
        question: 'const input = { lab: "BE-201", seats: 31, role: "STUDENT", start: "08:00", end: "10:00" }; createBooking(input); — tsc reports TS2345 "Type \'string\' is not assignable to type \'Role\'". Why, and what fixes it?|||const input = { lab: "BE-201", seats: 31, role: "STUDENT", start: "08:00", end: "10:00" }; createBooking(input); — tsc báo TS2345 "Type \'string\' is not assignable to type \'Role\'". Vì sao, và sửa thế nào?',
        options: [
          'Role excludes STUDENT. Add it to the union.|||Role thiếu STUDENT. Thêm giá trị đó vào union.',
          'const makes role readonly. Declare input with let.|||const khiến role thành readonly. Khai báo input bằng let.',
          'role widens to string. Annotate input as BookingInput.|||role bị mở rộng thành string. Khai báo input kiểu BookingInput.',
          'role is inferred as any. Enable noImplicitAny.|||role được suy ra là any. Bật noImplicitAny.',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'The variable is const, but its properties remain mutable. TypeScript widens role to string. Annotating input as BookingInput supplies the expected Role type. The approaches as const and satisfies BookingInput also preserve the literal.|||Biến khai báo bằng const nhưng các thuộc tính vẫn sửa được. TypeScript mở rộng role thành string. Khai báo input kiểu BookingInput cung cấp kiểu Role dự kiến. Dùng as const hoặc satisfies BookingInput cũng giữ được literal.',
      },
      {
        question: 'checkSlot has typed parameters but no return type. After if (!slot.ok) throw …, slot.minutes is still number | undefined. Why?|||checkSlot có kiểu cho tham số nhưng không khai kiểu trả về. Sau if (!slot.ok) throw …, slot.minutes vẫn là number | undefined. Vì sao?',
        options: [
          'Both branches infer ok as boolean instead of a literal|||Cả hai nhánh suy ra ok là boolean thay vì literal',
          'throw leaves the failing branch reachable|||throw vẫn cho phép chạy tiếp ở nhánh lỗi',
          'The success branch declares minutes as optional|||Nhánh thành công khai báo minutes là tuỳ chọn',
          'The missing return annotation makes slot unknown|||Thiếu kiểu trả về khiến slot có kiểu unknown',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'Both object literals infer ok as boolean. The checker cannot use it to distinguish the branches. With an explicit SlotResult union tagged by ok: true and ok: false, throwing on !slot.ok leaves the branch with minutes.|||Cả hai object literal đều suy ra ok là boolean nên trình kiểm kiểu không phân biệt được hai nhánh. Khai báo SlotResult là union có ok: true và ok: false thì sau khi ném lỗi ở !slot.ok chỉ còn nhánh có minutes.',
      },
      {
        question: 'const data: unknown = JSON.parse(text); console.log(data.seats); — what does tsc do?|||const data: unknown = JSON.parse(text); console.log(data.seats); — tsc làm gì?',
        options: [
          'No error because unknown behaves like any|||Không lỗi vì unknown hoạt động như any',
          'TS2339 because data has no seats property|||TS2339 vì data không có thuộc tính seats',
          'TS2322 because JSON.parse returns any|||TS2322 vì JSON.parse trả về any',
          'TS18046 because data is still unknown|||TS18046 vì data vẫn có kiểu unknown',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: unknown accepts any value but lets you do nothing with it until you prove what it is — the opposite of any, which lets you do everything. “No error because unknown behaves like any” is the classic confusion; the two are opposites in what they allow.|||VI: unknown nhận mọi giá trị nhưng không cho bạn làm gì với nó cho tới khi bạn chứng minh nó là gì — ngược với any, thứ cho bạn làm mọi thứ. “Không lỗi vì unknown hoạt động như any” là chỗ nhầm kinh điển; hai thứ này trái ngược nhau về những gì được phép.',
      },
      {
        question: 'Lab 1 grader: the untouched starter (JavaScript renamed to .ts) refuses 3 of the 8 wrong calls; an attempt that adds : any everywhere refuses only 1. What explains this?|||Máy chấm Lab 1: bản khởi đầu chưa sửa (JavaScript đổi đuôi .ts) từ chối 3/8 lời gọi sai; một lần thử thêm : any khắp nơi chỉ từ chối 1. Điều gì giải thích chuyện này?',
        options: [
          'any narrows the accepted inputs to the starter’s types|||any thu hẹp đầu vào về các kiểu của bản khởi đầu',
          'any discards the inferred shapes of inputs and outputs|||any làm mất cấu trúc đầu vào và đầu ra do tsc suy luận',
          'any makes tsc stop checking the file after the first error|||any khiến tsc dừng kiểm tệp sau lỗi đầu tiên',
          'any preserves the parameter checks but disables return checks|||any giữ kiểm tra tham số nhưng tắt kiểm tra giá trị trả về',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured: starter 3/8 (S3 argument count, S4 the seat typo, S6 the minute typo), all-any 1/8 (only S3). The starter is not a solution — it fails to compile under strict (13 implicit-any errors) and scores 2.5/10 — but any made the checker weaker than doing nothing.|||VI: Đo được: bản khởi đầu 3/8 (S3 số đối số, S4 gõ nhầm seat, S6 gõ nhầm minute), bản toàn any 1/8 (chỉ S3). Bản khởi đầu không phải lời giải — nó không biên dịch được dưới strict (13 lỗi implicit any) và được 2.5/10 — nhưng any làm trình kiểm tra yếu hơn cả khi không làm gì.',
      },
      {
        question: 'With labs: string[] and noUncheckedIndexedAccess enabled, what does tsc report for const first = labs[3]; first.toUpperCase();?|||Với labs: string[] và noUncheckedIndexedAccess bật, tsc báo gì cho const first = labs[3]; first.toUpperCase();?',
        options: [
          'No error because labs has type string[]|||Không lỗi vì labs có kiểu string[]',
          'TS2339 because first lacks toUpperCase|||TS2339 vì first thiếu toUpperCase',
          'TS18048 because first may be undefined|||TS18048 vì first có thể là undefined',
          'TS2532 because labs may be undefined|||TS2532 vì labs có thể là undefined',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Without the flag, labs[3] is typed string and the crash "Cannot read properties of undefined" waits for runtime. With it, the type is string | undefined. “No error because labs has type string[]” is what you get with the flag off — which is why the course turns it on.|||VI: Không có cờ này, labs[3] có kiểu string và cú sập "Cannot read properties of undefined" chờ tới lúc chạy. Có cờ, kiểu là string | undefined. “Không lỗi vì labs có kiểu string[]” là điều bạn nhận khi tắt cờ — chính vì vậy khoá bật nó.',
      },
      {
        question: 'Your team has 200 JavaScript files and a demo next month. What is the realistic way to adopt TypeScript?|||Nhóm bạn có 200 tệp JavaScript và một buổi demo tháng sau. Cách thực tế để dùng TypeScript là gì?',
        options: [
          'Check JS with allowJs and checkJs, then migrate file by file|||Kiểm JS bằng allowJs và checkJs rồi chuyển từng tệp',
          'Freeze feature work and rewrite all 200 files before the demo|||Dừng phát triển tính năng rồi viết lại cả 200 tệp trước buổi demo',
          'Rename all files to .ts and silence errors with any until the demo|||Đổi hết sang .ts rồi dùng any để dập lỗi tới buổi demo',
          'Enable allowJs without checkJs to catch errors in existing JS|||Bật allowJs mà bỏ checkJs để bắt lỗi trong mã JS hiện có',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: TypeScript was designed to be adopted gradually — every JavaScript file is already valid input. “Rename all files to .ts and silence errors with any until the demo” feels fast, but Lab 1 measured what it buys: a checker weaker than doing nothing, and "later" rarely comes.|||VI: TypeScript được thiết kế để áp dụng dần — mọi tệp JavaScript vốn đã là đầu vào hợp lệ. “Đổi hết sang .ts rồi dùng any để dập lỗi tới buổi demo” có vẻ nhanh, nhưng Lab 1 đã đo cái giá của nó: một trình kiểm tra yếu hơn cả không làm gì, và "sau này" hiếm khi tới.',
      },
    ],
  },
};
