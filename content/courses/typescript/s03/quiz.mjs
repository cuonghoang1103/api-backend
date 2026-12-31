/**
 * TypeScript · Chương 3 · Quiz Chương 3 (10 câu tình huống trên bộ luật đặt phòng LabFlow). Slug GIỮ từ bản cũ: typescript-3-5-quiz (bản cũ 8 câu → 10 câu, 01/11/2026).
 * Mọi dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong labflow-ts: demo3/ts-03-5/q.ts (TS2554 với tham số "| undefined", mặc định không thay null,
 * ['08','09','10'].map(parseInt) = [8, NaN, 2] mà tsc im lặng), demo3/ts-03-5/async.ts (hàm async ở chỗ callback void: tsc 0 lỗi, Node in "request handled"
 * rồi chết exit 1 vì promise bị từ chối không ai bắt), máy chấm Lab 3 (S1 TS2322, S3 TS2322, S4 TS2769, S8 TS2684; bản khởi đầu E 2/8).
 * Đáp án rải: A ×3 (câu 2, 6, 10) · B ×2 (4, 8) · C ×3 (1, 5, 9) · D ×2 (3, 7).
 */
export default {
  title: 'Chapter 3 check — 10 scenario questions|||Kiểm tra Chương 3 — 10 câu tình huống',
  slug: 'typescript-3-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống trên bộ luật đặt phòng LabFlow về Chương 3: tham số "| undefined" vẫn bắt buộc, giá trị mặc định không thay null, tham số rest, map(parseInt) ra [8, NaN, 2], luật nhận ít tham số hơn vẫn hợp lệ, kiểu Function, overload thay cho union trả về, TS2769, hàm async ở chỗ callback void làm sập Node, và this bị mất khi tách phương thức — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Check</span>
<h2>Chapter 3 check</h2>
<p class="lead">Ten scenarios on LabFlow’s booking rules — functions, callbacks, overloads and <code>this</code>. Every compiler message and runtime result in them comes from a real run (Node 22.23.3, tsc 7.0.2). Each answer explains why the right option is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can choose between an optional parameter, a default value and a rest parameter, and I know what a default does with <code>null</code>.</li>
<li>I can write a function type such as <code>type Rule = (input: BookingInput) =&gt; Problem | null</code> and say which functions fit it.</li>
<li>I know when overloads beat a union return type, and how to read TS2769.</li>
<li>I can explain why <code>const run = v.run; run(input)</code> crashes and how a <code>this</code> parameter stops it.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Kiểm tra Chương 3</h2>
<p class="lead">Mười tình huống trên bộ luật đặt phòng của LabFlow — hàm, callback, overload và <code>this</code>. Mọi thông báo của trình biên dịch và kết quả lúc chạy trong câu hỏi đều lấy từ lần chạy thật (Node 22.23.3, tsc 7.0.2). Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chọn được giữa tham số tuỳ chọn, giá trị mặc định và tham số rest, và biết giá trị mặc định làm gì với <code>null</code>.</li>
<li>Tôi viết được kiểu hàm như <code>type Rule = (input: BookingInput) =&gt; Problem | null</code> và nói được hàm nào khớp với nó.</li>
<li>Tôi biết khi nào overload tốt hơn kiểu trả về union, và đọc được TS2769.</li>
<li>Tôi giải thích được vì sao <code>const run = v.run; run(input)</code> sập và tham số <code>this</code> chặn nó thế nào.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'function describeSeats(seats: number, note: string | undefined) { … } and a teammate calls describeSeats(30). What does tsc say?|||function describeSeats(seats: number, note: string | undefined) { … } và bạn cùng nhóm gọi describeSeats(30). tsc nói gì?',
        options: [
          'No error because undefined permits omission|||Không lỗi vì undefined cho phép bỏ đối số',
          'TS2345 because undefined is not a string|||TS2345 vì undefined không phải string',
          'TS2554 because the second argument is required|||TS2554 vì đối số thứ hai là bắt buộc',
          'TS1016 because note follows a required parameter|||TS1016 vì note đứng sau tham số bắt buộc',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo3/ts-03-5/q.ts line 5): TS2554. A parameter of type string | undefined is still required — the caller must write describeSeats(30, undefined). “No error because undefined permits omission” is how JavaScript behaves, which is exactly why the two spellings mean different things in TypeScript: ?: is "may be omitted", | undefined is "may hold undefined".|||VI: Đo thật (demo3/ts-03-5/q.ts dòng 5): TS2554. Tham số kiểu string | undefined vẫn bắt buộc — người gọi phải viết describeSeats(30, undefined). “Không lỗi vì undefined cho phép bỏ đối số” là cách JavaScript hành xử, và chính vì vậy hai cách viết mang nghĩa khác nhau trong TypeScript: ?: là "được bỏ qua", | undefined là "được chứa undefined".',
      },
      {
        question: 'The function label(lab: string, note: string | null = \'(no note)\') returns lab + \': \' + note. What does console.log(label(\'BE-201\', null)) print?|||Hàm label(lab: string, note: string | null = \'(no note)\') trả lab + \': \' + note. console.log(label(\'BE-201\', null)) in gì?',
        options: [
          '"BE-201: null"|||"BE-201: null"',
          '"BE-201: (no note)"|||"BE-201: (no note)"',
          '"BE-201: undefined"|||"BE-201: undefined"',
          '"BE-201: 0"|||"BE-201: 0"',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured: label(\'BE-201\') and label(\'BE-201\', undefined) print "(no note)", label(\'BE-201\', null) prints "BE-201: null". “"BE-201: (no note)"” is the common belief; it is wrong in JavaScript itself, and TypeScript does not change runtime behaviour. “"BE-201: undefined"” would be true only without "| null" in the parameter type.|||VI: Đo thật: label(\'BE-201\') và label(\'BE-201\', undefined) in "(no note)", label(\'BE-201\', null) in "BE-201: null". “"BE-201: (no note)"” là điều nhiều người tin; nó sai ngay trong JavaScript, và TypeScript không đổi hành vi lúc chạy. “"BE-201: undefined"” chỉ đúng nếu kiểu tham số không có "| null".',
      },
      {
        question: 'totalMinutes(...ranges: TimeRange[]): number. Which call does tsc accept?|||totalMinutes(...ranges: TimeRange[]): number. tsc chấp nhận lời gọi nào?',
        options: [
          'totalMinutes([480], 600)|||totalMinutes([480], 600)',
          'totalMinutes(480, 600)|||totalMinutes(480, 600)',
          'totalMinutes([480, 600, 660])|||totalMinutes([480, 600, 660])',
          'totalMinutes()|||totalMinutes()',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'A rest parameter accepts zero arguments. Each argument supplied must itself be a TimeRange, so two separate numbers, a tuple with three elements and a tuple with one element all fail the check.|||Tham số rest nhận được cả trường hợp không có đối số. Mỗi đối số truyền vào phải là một TimeRange, nên hai số rời, tuple ba phần tử và tuple một phần tử đều không hợp lệ.',
      },
      {
        question: 'A teammate converts hour strings with [\'08\', \'09\', \'10\'].map(parseInt). tsc reports nothing. What does Node print?|||Bạn cùng nhóm đổi chuỗi giờ bằng [\'08\', \'09\', \'10\'].map(parseInt). tsc không báo gì. Node in ra gì?',
        options: [
          '[ 8, 9, 10 ]|||[ 8, 9, 10 ]',
          '[ 8, NaN, 2 ]|||[ 8, NaN, 2 ]',
          '[ 8, 0, 10 ]|||[ 8, 0, 10 ]',
          '[ NaN, NaN, NaN ]|||[ NaN, NaN, NaN ]',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured: [ 8, NaN, 2 ]. The types are all compatible — a number really is passed as the radix — so the checker has nothing to object to. Types prove that the shapes fit, not that the meaning is right; a passing callback with an extra optional parameter is exactly this kind of hole.|||VI: Đo thật: [ 8, NaN, 2 ]. Mọi kiểu đều tương thích — một con số thật sự được truyền làm cơ số — nên trình kiểm không có gì để phản đối. Kiểu chứng minh hình dạng khớp, không chứng minh ý nghĩa đúng; một callback có thêm tham số tuỳ chọn chính là loại lỗ hổng này.',
      },
      {
        question: 'type Rule = (input: BookingInput) => Problem | null. Which of these can go into a readonly Rule[]?|||type Rule = (input: BookingInput) => Problem | null. Hàm nào dưới đây đặt được vào một readonly Rule[]?',
        options: [
          '(seats: number) => null|||(seats: number) => null',
          '(input: BookingInput) => \'TOO_LONG\'|||(input: BookingInput) => \'TOO_LONG\'',
          '(input: BookingInput) => null|||(input: BookingInput) => null',
          '(input: BookingInput, strict: boolean) => null|||(input: BookingInput, strict: boolean) => null',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'A rule receives the whole BookingInput. It can ignore that argument and return null. A number parameter cannot accept the booking, a string is not a Problem and the caller supplies no second boolean argument.|||Mỗi rule nhận cả BookingInput. Hàm có thể bỏ qua đối số đó và trả về null. Tham số number không nhận được lượt đặt, chuỗi không phải Problem và nơi gọi không truyền thêm đối số boolean thứ hai.',
      },
      {
        question: 'Lab 3\'s starter declared type Rule = Function and rules: Rule[]. tsc reported only 2 errors. How many of the 8 wrong uses did it refuse?|||Bản khởi đầu của Lab 3 khai type Rule = Function và rules: Rule[]. tsc chỉ báo 2 lỗi. Nó từ chối được bao nhiêu trong 8 cách dùng sai?',
        options: [
          '2 of 8|||2 trên 8',
          '8 of 8|||8 trên 8',
          '0 of 8|||0 trên 8',
          '6 of 8|||6 trên 8',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured: E 2/8 (score 1/10). Only S3 (a union return into a number) and S7 (a missing argument) were refused. Function is not unknown: you may call it, and the call returns any — it is the function-shaped cousin of any. 6 of 8 is what attempt B reached with a real Rule type.|||VI: Đo thật: E 2/8 (điểm 1/10). Chỉ S3 (kiểu trả về union gán vào number) và S7 (thiếu đối số) bị từ chối. Function không phải unknown: bạn được gọi nó, và lời gọi trả any — nó là anh em hình-hàm của any. 6 trên 8 là mức lần thử B đạt được với kiểu Rule thật.',
      },
      {
        question: 'toMinutes(value: string | string[]): number | number[]. A caller writes const start: number = toMinutes(\'08:00\'). Why is it refused, and what is the fix?|||toMinutes(value: string | string[]): number | number[]. Người gọi viết const start: number = toMinutes(\'08:00\'). Vì sao bị từ chối, và sửa thế nào?',
        options: [
          'The input is too narrow. Widen the argument to string.|||Đầu vào quá hẹp. Mở rộng kiểu đối số thành string.',
          'The result is mutable. Declare the variable with let.|||Kết quả có thể sửa. Khai báo biến bằng let.',
          'The union order matters. Put number before number[].|||Thứ tự union quan trọng. Đặt number trước number[].',
          'The result is a union. Add overloads for each input shape.|||Kết quả là union. Thêm overload cho từng dạng đầu vào.',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'The declared return type remains number | number[] for every call. Use overloads that return number for a string and number[] for a string array. Changing the order of a union does not narrow the result.|||Kiểu trả về đã khai báo vẫn là number | number[] với mọi lời gọi. Dùng overload trả number cho chuỗi và number[] cho mảng chuỗi. Đổi thứ tự các thành phần union không thu hẹp kết quả.',
      },
      {
        question: 'With the two overloads of toMinutes, someone calls toMinutes(480). Which message does tsc 7 print?|||Với hai overload của toMinutes, ai đó gọi toMinutes(480). tsc 7 in thông báo nào?',
        options: [
          'TS2345 against the implementation signature|||TS2345 theo chữ ký của phần triển khai',
          'TS2769 because no overload matches the call|||TS2769 vì không overload nào khớp lời gọi',
          'No error because the implementation accepts numbers|||Không lỗi vì phần triển khai nhận số',
          'TS2554 because the call needs two arguments|||TS2554 vì lời gọi cần hai đối số',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'The public overload signatures accept a string or a string array. Neither accepts a number, so tsc reports TS2769. Callers cannot use the implementation signature to bypass those overloads.|||Các chữ ký overload công khai nhận chuỗi hoặc mảng chuỗi. Không chữ ký nào nhận số nên tsc báo TS2769. Nơi gọi không thể dùng chữ ký triển khai để bỏ qua các overload đó.',
      },
      {
        question: 'validate(onProblem: (p: Problem) => void) receives saveToAuditLog, an async function that throws because the audit database is down. tsc reports nothing. What happens when the file runs?|||validate(onProblem: (p: Problem) => void) nhận saveToAuditLog, một hàm async ném lỗi vì CSDL nhật ký đang sập. tsc không báo gì. Chạy tệp thì chuyện gì xảy ra?',
        options: [
          'The caller catches the error synchronously before the request finishes|||Nơi gọi bắt lỗi đồng bộ trước khi request hoàn tất',
          'The request finishes and the void return type suppresses the rejection|||Request hoàn tất và kiểu trả về void chặn lỗi từ promise',
          'The request finishes, then an unhandled rejection ends Node|||Request xong rồi Node dừng vì lỗi promise chưa xử lý',
          'The request fails to start because tsc rejects the async callback|||Request không chạy vì tsc từ chối callback async',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo3/ts-03-5/async.ts): tsc 0 errors; Node prints "validate finished", "request handled", then the stack of "audit database is down" and exits 1. A () => void slot accepts a function returning Promise<void> because void means "the result is ignored" — but an ignored promise that rejects is an unhandled rejection, which Node 15+ treats as a crash. “The request finishes and the void return type suppresses the rejection” is exactly the misunderstanding: void ignores the value, not the failure.|||VI: Đo thật (demo3/ts-03-5/async.ts): tsc 0 lỗi; Node in "validate finished", "request handled", rồi stack của "audit database is down" và thoát với mã 1. Chỗ () => void nhận hàm trả Promise<void> vì void nghĩa là "kết quả bị bỏ qua" — nhưng một promise bị bỏ qua mà bị từ chối là unhandled rejection, thứ Node 15+ coi là sập. “Request hoàn tất và kiểu trả về void chặn lỗi từ promise” chính là hiểu lầm đó: void bỏ qua giá trị, không bỏ qua thất bại.',
      },
      {
        question: 'createValidator(RULES) returns { rules, run(input) { return validate(input, this.rules); } }. Code passes it as a callback: const run = v.run; run(input). What happens, and what makes tsc catch it?|||createValidator(RULES) trả về { rules, run(input) { return validate(input, this.rules); } }. Code truyền nó làm callback: const run = v.run; run(input). Chuyện gì xảy ra, và cái gì khiến tsc bắt được?',
        options: [
          'run loses this. Add a this: Validator parameter.|||run mất this. Thêm tham số this: Validator.',
          'run keeps this. Add a return type to check it.|||run giữ this. Thêm kiểu trả về để kiểm tra.',
          'run uses globalThis. Add rules to the global scope.|||run dùng globalThis. Thêm rules vào phạm vi toàn cục.',
          'run already fails with TS2683. Enable noImplicitThis.|||run đã báo TS2683. Bật noImplicitThis.',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'Extracting the method loses its receiver. Modules run in strict mode, so this is undefined in the standalone call and reading this.rules throws. A this: Validator parameter makes tsc report TS2684 for that call.|||Tách phương thức ra làm mất đối tượng nhận lời gọi. Module chạy ở strict mode nên this là undefined khi gọi riêng và đọc this.rules gây lỗi. Tham số this: Validator khiến tsc báo TS2684 ở lời gọi đó.',
      },
    ],
  },
};
