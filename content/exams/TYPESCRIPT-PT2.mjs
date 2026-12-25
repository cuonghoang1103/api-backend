/**
 * TypeScript — Progress Test 2 (chương 6–11).
 *
 * Đề tự soạn, bám sát giáo trình `content/courses/typescript/s06…s11`.
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi.
 *
 * ⚠️ ĐO THẬT, KHÔNG ĐOÁN. Mọi thông báo lỗi, mọi kiểu suy luận và mọi dòng
 * "in ra gì" trong file này đều lấy từ việc chạy thật trên máy soạn đề:
 *
 *   • TypeScript  5.9.3   (`node_modules/.bin/tsc -v`)
 *   • Node        v22.21.0
 *   • Cờ đo       tsc --noEmit --strict --target ES2022 <file>.ts
 *     – câu nào có import thì thêm  --module NodeNext --moduleResolution NodeNext
 *     – câu nào chạm DOM thì thêm   --lib ES2022,DOM
 *     – câu về cờ ngoài strict thì bật đúng cờ ấy và ghi rõ trong câu
 *   • Express     @types/express 4.17.25 (bản repo đang cài)
 *   • Chạy        node <file>.ts  (Node 22 tự xoá chú thích kiểu)
 *
 * ⚠️ BA CHỖ MÁY KHÁC GIÁO TRÌNH (đo 10/09/2026 — theo MÁY, không theo sách):
 *
 *  1. **`noImplicitReturns` và mã lỗi TS7030 (bài 9.3).** Giáo trình đưa ví dụ
 *
 *         function classify(x: number): string {
 *           if (x > 0) return 'positive';
 *         }
 *
 *     và bảo nó ra `TS7030: Not all code paths return a value.` Đo thật:
 *     đoạn ĐÓ ra **`TS2366: Function lacks ending return statement and return
 *     type does not include 'undefined'.`** và nó nổ **dưới `--strict` không
 *     thôi**, chẳng cần `noImplicitReturns`. Muốn thấy đúng `TS7030` thì phải
 *     **BỎ chú thích kiểu trả về** (`function classify(x: number) {…}`) và
 *     **bật `--noImplicitReturns`** — lúc đó `--strict` trơn im lặng (mã thoát
 *     0). Câu 17 ra đúng phép đo này.
 *
 *  2. **Quy ước gạch dưới của `noUnusedLocals` (bài 9.3, ngược hẳn).** Giáo
 *     trình viết: "một biến cục bộ không dùng tên `_x` cũng được miễn dưới
 *     `noUnusedLocals`, còn một import không dùng tên `_foo` thì KHÔNG và vẫn
 *     báo lỗi". Đo thật trên 5.9.3 thì **ngược cả hai vế**:
 *         const _ignored = 7;                 → TS6133 (KHÔNG được miễn)
 *         import { other as _other } from …   → im lặng (ĐƯỢC miễn)
 *         function h(_req: string, …)         → im lặng (được miễn, đúng sách)
 *     Gạch dưới miễn cho **tham số và tên bind của import**, không miễn cho
 *     **biến cục bộ**. Câu 18 ra theo bản máy.
 *
 *  3. **Phiên bản trình biên dịch.** Bài 0.3 in `Version 7.0.2`; repo ghim
 *     `typescript@^5.6.3` và bản cài thật là **5.9.3**. Mọi con số ở đây là
 *     của 5.9.3.
 *
 * ℹ️ Ghi chú kỹ thuật cho người soạn đề sau: hai câu lập trình cố ý KHÔNG dùng
 *    `enum` và KHÔNG dùng parameter property (`constructor(public x: number)`).
 *    Đó là cú pháp **không xoá được**, nên `node answer.ts` — thứ
 *    `scripts/exam-check.mjs` dùng để chạy đáp án mẫu — từ chối thẳng. (Câu 27
 *    vẫn HỎI về parameter property, vì câu đó do `tsc` chấm chứ không phải chạy.)
 *
 * 📊 Phân bố vị trí đáp án (chỉ tính 30 câu trắc nghiệm):
 *        { '0': 8, '1': 7, '2': 8, '3': 8 }   ← 31 vì câu 20 chọn HAI đáp án
 *   node -e "import('./content/exams/TYPESCRIPT-PT2.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>!q.language).forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Kiểm: node scripts/exam-check.mjs content/exams/TYPESCRIPT-PT2.mjs
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/TYPESCRIPT-PT2.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/typescript-exam-kit.mjs';

export default {
  course: { slug: 'typescript' },
  exams: [
    {
      kind: 'FE',
      code: 'PT2',
      source: 'SAMPLE',
      sortOrder: 2,
      title: B(
        'Progress Test 2 — Chapters 6–11 (generics, advanced & utility types, tsconfig, modules, a typed backend)',
        'Kiểm tra tiến độ 2 — Chương 6–11 (generic, kiểu nâng cao & utility, tsconfig, module, backend có kiểu)',
      ),
      description: B(
        'The middle third of the TypeScript course: type parameters and constraints, mapped and conditional types, the standard utility types, what tsconfig actually controls, declaration files and augmentation, and typing a real Express backend. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba giữa của khoá TypeScript: tham số kiểu và ràng buộc, mapped type và conditional type, bộ utility type chuẩn, tsconfig thật sự điều khiển những gì, file khai báo và augmentation, và gõ kiểu cho một backend Express thật. 30 câu trắc nghiệm cùng 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(2, '6–11'),
      questions: [
        // ── Chương 6 — Generics ─────────────────────────────────────────
        mcq({
          prompt: B(
            'The type argument is written by hand here. What does the compiler say?' + code(
              'function identity<T>(x: T): T { return x; }\n' +
              'const a = identity<string>(42);',
            ),
            'Ở đây tham số kiểu được viết tay. Trình biên dịch nói gì?' + code(
              'function identity<T>(x: T): T { return x; }\n' +
              'const a = identity<string>(42);',
            ),
          ),
          options: [
            B(
              'TS2345 — pinning <code>&lt;string&gt;</code> locks <code>T</code>, so passing <code>42</code> is a type error',
              'TS2345 — ghim <code>&lt;string&gt;</code> khoá chặt <code>T</code>, nên truyền <code>42</code> là lỗi kiểu',
            ),
            B(
              'No error — an explicit type argument is only a fallback hint, so inference from <code>42</code> overrides it',
              'Không lỗi — tham số kiểu tường minh chỉ là gợi ý dự phòng, nên suy luận từ <code>42</code> sẽ ghi đè nó',
            ),
            B(
              'TS2558 "Expected 0 type arguments, but got 1", because <code>T</code> is solved by argument inference first',
              'TS2558 "Expected 0 type arguments, but got 1", vì <code>T</code> đã được suy luận từ đối số trước',
            ),
            B(
              'No compile error, and <code>a</code> is typed <code>string</code> while holding 42 at runtime',
              'Không lỗi biên dịch, còn <code>a</code> mang kiểu <code>string</code> dù lúc chạy giữ số 42',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured: <code>error TS2345: Argument of type &#39;number&#39; is not assignable to parameter of type &#39;string&#39;.</code> Writing <code>&lt;string&gt;</code> at the call site does not suggest a type — it fixes it, and the argument is then checked against it like any ordinary parameter. Inference is the normal path (you almost never write the angle brackets); reach for an explicit argument only when there is nothing to infer from, such as an empty array or a bare <code>Promise</code>. Note the contrast with the last option, which describes what <code>any</code> would do — a generic never lies about the value like that.',
            'Đo được: <code>error TS2345: Argument of type &#39;number&#39; is not assignable to parameter of type &#39;string&#39;.</code> Viết <code>&lt;string&gt;</code> ở chỗ gọi không phải là gợi ý — nó GHIM kiểu, và tham số truyền vào bị kiểm với kiểu ấy y như một tham số thường. Suy luận mới là đường đi bình thường (gần như không bao giờ bạn phải gõ cặp ngoặc nhọn); chỉ dùng tham số kiểu tường minh khi không có gì để suy ra, ví dụ một mảng rỗng hay một <code>Promise</code> trơ. Chú ý lựa chọn cuối: nó mô tả đúng thứ <code>any</code> sẽ làm — generic không bao giờ nói dối về giá trị kiểu đó.',
          ),
        }),

        mcq({
          prompt: B(
            'How many errors does this produce, and what is the reason?' + code(
              'function longest<T>(a: T, b: T) {\n' +
              '  return a.length > b.length ? a : b;\n' +
              '}',
            ),
            'Đoạn này sinh ra mấy lỗi, và vì lý do gì?' + code(
              'function longest<T>(a: T, b: T) {\n' +
              '  return a.length > b.length ? a : b;\n' +
              '}',
            ),
          ),
          options: [
            B(
              'One TS2571 error on the return line, because an unconstrained <code>T</code> behaves just like <code>unknown</code>',
              'Một lỗi TS2571 trên dòng return, vì <code>T</code> không ràng buộc hành xử y hệt <code>unknown</code>',
            ),
            B(
              'Two TS2339 errors, one per <code>.length</code> — unconstrained <code>T</code> has no guaranteed <code>length</code>',
              'Hai lỗi TS2339, mỗi <code>.length</code> một lỗi — <code>T</code> không ràng buộc chưa bảo đảm có <code>length</code>',
            ),
            B(
              'No error on the definition — a generic body is only type-checked at each call site once <code>T</code> is known',
              'Không lỗi ở định nghĩa — thân hàm generic chỉ được kiểm kiểu tại từng chỗ gọi khi đã biết <code>T</code>',
            ),
            B(
              'One error on the return, because the ternary branches have mismatched types',
              'Một lỗi ở câu return, vì hai nhánh của toán tử ba ngôi có kiểu lệch nhau',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured: two errors, at columns 12 and 23 of line 2, both <code>TS2339: Property &#39;length&#39; does not exist on type &#39;T&#39;.</code>. This is the point of a constraint. The body of a generic function is checked ONCE, against what the signature guarantees — not re-checked per call site — so an unconstrained <code>T</code> is untouchable: it could be a number, and numbers have no length. Add <code>T extends { length: number }</code> and the body is allowed to read it, while <code>longest(10, 20)</code> becomes the error instead. Notice what the constraint does NOT do: <code>longest([1,2], [1,2,3])</code> still returns <code>number[]</code>, not the constraint type — <code>T</code> stays the caller\'s real type, and the constraint only sets a floor.',
            'Đo được: hai lỗi, ở cột 12 và cột 23 của dòng 2, đều là <code>TS2339: Property &#39;length&#39; does not exist on type &#39;T&#39;.</code>. Đây chính là lý do ràng buộc tồn tại. Thân một hàm generic được kiểm MỘT LẦN, dựa trên những gì chữ ký bảo đảm — chứ không kiểm lại ở từng chỗ gọi — nên một <code>T</code> không ràng buộc là thứ không đụng vào được: nó có thể là số, mà số thì không có length. Thêm <code>T extends { length: number }</code> là thân hàm được phép đọc, còn <code>longest(10, 20)</code> trở thành lỗi thay thế. Để ý điều ràng buộc KHÔNG làm: <code>longest([1,2], [1,2,3])</code> vẫn trả về <code>number[]</code> chứ không phải kiểu ràng buộc — <code>T</code> vẫn là kiểu thật của người gọi, ràng buộc chỉ đặt một sàn.',
          ),
        }),

        mcq({
          prompt: B(
            'Line A is an error. What is the type of <code>T</code> on line B, where no type argument is given?' + code(
              'class Stack<T> {\n' +
              '  private items: T[] = [];\n' +
              '  push(item: T): void { this.items.push(item); }\n' +
              '  pop(): T | undefined { return this.items.pop(); }\n' +
              '}\n' +
              'const s = new Stack<number>();\n' +
              "s.push('x');                     // A\n" +
              '\n' +
              'const loose = new Stack();       // B\n' +
              'loose.push(1);\n' +
              'const n: number = loose.pop();',
            ),
            'Dòng A là lỗi. Kiểu của <code>T</code> ở dòng B — nơi không truyền tham số kiểu nào — là gì?' + code(
              'class Stack<T> {\n' +
              '  private items: T[] = [];\n' +
              '  push(item: T): void { this.items.push(item); }\n' +
              '  pop(): T | undefined { return this.items.pop(); }\n' +
              '}\n' +
              'const s = new Stack<number>();\n' +
              "s.push('x');                     // A\n" +
              '\n' +
              'const loose = new Stack();       // B\n' +
              'loose.push(1);\n' +
              'const n: number = loose.pop();',
            ),
          ),
          options: [
            B(
              '<code>number</code>, inferred from <code>loose.push(1)</code> on the next line, so the last line compiles cleanly',
              '<code>number</code>, suy ra từ <code>loose.push(1)</code> ở dòng tiếp theo, nên dòng cuối biên dịch sạch',
            ),
            B(
              '<code>never</code>, so <code>loose.push(1)</code> fails immediately and the last line is never checked',
              '<code>never</code>, nên <code>loose.push(1)</code> hỏng ngay lập tức và dòng cuối không được kiểm tới',
            ),
            B(
              '<code>unknown</code> — <code>loose.push(1)</code> is accepted, and the type error shows up on the last line',
              '<code>unknown</code> — <code>loose.push(1)</code> được chấp nhận, còn lỗi kiểu chỉ lộ ra ở dòng cuối',
            ),
            B(
              '<code>any</code>, because omitting a class type argument falls back to implicit any',
              '<code>any</code>, vì bỏ qua tham số kiểu của class thì rơi về implicit any',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Measured. Line A gives <code>TS2345: Argument of type &#39;string&#39; is not assignable to parameter of type &#39;number&#39;.</code> — you chose <code>Stack&lt;number&gt;</code> at construction and every method shares that <code>T</code> for the object\'s whole lifetime. On line B there is nothing to infer from: no type argument, and no constructor parameter mentioning <code>T</code>. So <code>T</code> becomes <code>unknown</code>, <code>push(1)</code> is happily accepted, and the complaint arrives at the consumer with <code>Type &#39;unknown&#39; is not assignable to type &#39;number&#39;</code> — far from the <code>new</code> that caused it. Write <code>new Stack&lt;number&gt;()</code>, annotate the variable, or give the class a default type parameter.',
            'Đo được. Dòng A ra <code>TS2345: Argument of type &#39;string&#39; is not assignable to parameter of type &#39;number&#39;.</code> — bạn chọn <code>Stack&lt;number&gt;</code> lúc khởi tạo và mọi phương thức dùng chung <code>T</code> đó suốt vòng đời đối tượng. Ở dòng B thì không có gì để suy ra: không tham số kiểu, cũng không tham số hàm khởi tạo nào nhắc tới <code>T</code>. Thế là <code>T</code> thành <code>unknown</code>, <code>push(1)</code> được nhận vui vẻ, và lời phàn nàn nổ ra ở chỗ TIÊU THỤ với <code>Type &#39;unknown&#39; is not assignable to type &#39;number&#39;</code> — cách xa cái <code>new</code> đã gây ra nó. Hãy viết <code>new Stack&lt;number&gt;()</code>, hoặc chú thích kiểu cho biến, hoặc cho class một tham số kiểu mặc định.',
          ),
        }),

        mcq({
          prompt: B(
            'Why is the last line an error, and what makes this default a good choice?' + code(
              'interface ApiResult<T = unknown> { ok: boolean; data: T }\n' +
              '\n' +
              'const a: ApiResult = { ok: true, data: 123 };\n' +
              "const b: ApiResult<string> = { ok: true, data: 'x' };\n" +
              'a.data.toUpperCase();',
            ),
            'Vì sao dòng cuối là lỗi, và điều gì làm giá trị mặc định này là lựa chọn tốt?' + code(
              'interface ApiResult<T = unknown> { ok: boolean; data: T }\n' +
              '\n' +
              'const a: ApiResult = { ok: true, data: 123 };\n' +
              "const b: ApiResult<string> = { ok: true, data: 'x' };\n" +
              'a.data.toUpperCase();',
            ),
          ),
          options: [
            B(
              'TS2322 — <code>data: 123</code> on line 3 is the real error, and the last line only shows fallout',
              'TS2322 — <code>data: 123</code> ở dòng 3 mới là lỗi thật, còn dòng cuối chỉ là hệ quả kéo theo',
            ),
            B(
              'TS2314 "Generic type &#39;ApiResult&#39; requires 1 type argument" — defaults do not apply on annotations',
              'TS2314 "Generic type &#39;ApiResult&#39; requires 1 type argument" — mặc định không dùng ở chỗ chú thích',
            ),
            B(
              'TS2339 — bare <code>ApiResult</code> defaults <code>data</code> to an empty object type with no methods',
              'TS2339 — <code>ApiResult</code> trơ đặt mặc định <code>data</code> thành kiểu object rỗng không có phương thức',
            ),
            B(
              'TS18046 on <code>a.data</code> — bare <code>ApiResult</code> uses the <code>unknown</code> default, requiring narrowing first',
              'TS18046 trên <code>a.data</code> — <code>ApiResult</code> trơ dùng mặc định <code>unknown</code>, bắt thu hẹp kiểu trước khi dùng',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured: one error, <code>TS18046: &#39;a.data&#39; is of type &#39;unknown&#39;.</code> — lines 3 and 4 are both fine. A default type parameter works exactly like a default value parameter: it fills in when nothing else decides, and it never overrides inference or an explicit argument. Choosing <code>unknown</code> rather than <code>any</code> as that default is the whole point — an un-annotated route keeps the "you must check me before you use me" contract instead of silently becoming an unchecked hole. This is why the course\'s API layer is declared <code>ApiResponse&lt;T = unknown&gt;</code>.',
            'Đo được: đúng một lỗi, <code>TS18046: &#39;a.data&#39; is of type &#39;unknown&#39;.</code> — dòng 3 và 4 đều không sao. Tham số kiểu mặc định hoạt động y hệt tham số hàm có giá trị mặc định: nó chỉ điền vào khi không còn gì khác quyết định, và nó không bao giờ đè lên suy luận hay lên một đối số tường minh. Chọn <code>unknown</code> thay vì <code>any</code> làm giá trị mặc định chính là toàn bộ ý nghĩa — một route chưa được chú thích vẫn giữ hợp đồng "phải kiểm tôi trước khi dùng" thay vì âm thầm thành một lỗ hổng không ai kiểm. Vì thế lớp API của khoá học được khai là <code>ApiResponse&lt;T = unknown&gt;</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'One of these two calls is an error and the other is not. Which, and why?' + code(
              'function get<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }\n' +
              '\n' +
              "const user = { id: 1, name: 'Ada' };\n" +
              "get(user, 'email');              // A\n" +
              '\n' +
              'type Bag = Record<string, number>;\n' +
              'declare const bag: Bag;\n' +
              "const v = get(bag, 'typoed');    // B",
            ),
            'Một trong hai lời gọi là lỗi, cái kia thì không. Cái nào, và vì sao?' + code(
              'function get<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }\n' +
              '\n' +
              "const user = { id: 1, name: 'Ada' };\n" +
              "get(user, 'email');              // A\n" +
              '\n' +
              'type Bag = Record<string, number>;\n' +
              'declare const bag: Bag;\n' +
              "const v = get(bag, 'typoed');    // B",
            ),
          ),
          options: [
            B(
              'Call A fails with TS2345; B compiles with <code>v: number</code> because <code>keyof Bag</code> is <code>string</code>',
              'Lời gọi A lỗi TS2345; B biên dịch với <code>v: number</code> vì <code>keyof Bag</code> là <code>string</code>',
            ),
            B(
              'Call B fails, because <code>Record</code> has no known keys until properties are assigned at runtime',
              'Lời gọi B hỏng, vì <code>Record</code> chưa có khoá xác định nào cho tới khi gán thuộc tính lúc chạy',
            ),
            B(
              'Both A and B fail with TS2536, because neither literal key can safely index a generic type <code>T</code>',
              'Cả A và B đều lỗi TS2536, vì cả hai khoá literal đều không thể lập chỉ mục an toàn cho kiểu generic <code>T</code>',
            ),
            B(
              'Neither fails — <code>K extends keyof T</code> is checked only when <code>v</code> is used',
              'Không cái nào lỗi — <code>K extends keyof T</code> chỉ được kiểm khi dùng giá trị trả về',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured: exactly one error, <code>TS2345: Argument of type &#39;&quot;email&quot;&#39; is not assignable to parameter of type &#39;&quot;name&quot; | &quot;id&quot;&#39;.</code> on line A. B is the trap. For <code>Record&lt;string, number&gt;</code> — a mapped type over <code>string</code> — the key set is not a closed list of names: <code>keyof Bag</code> is <code>string</code>, so <code>&#39;typoed&#39;</code> satisfies <code>K extends keyof Bag</code>. <code>v</code> comes back typed <code>number</code> at a key that may not exist, and <code>undefined</code> (or <code>NaN</code> in arithmetic) arrives later. If you need the key checked, close the key set (<code>Record&lt;&#39;a&#39; | &#39;b&#39;, number&gt;</code>) or declare the properties explicitly.',
            'Đo được: đúng một lỗi, <code>TS2345: Argument of type &#39;&quot;email&quot;&#39; is not assignable to parameter of type &#39;&quot;name&quot; | &quot;id&quot;&#39;.</code> ở dòng A. B mới là cái bẫy. Với <code>Record&lt;string, number&gt;</code> — một mapped type trên <code>string</code> — tập khoá không phải danh sách tên đóng: <code>keyof Bag</code> là <code>string</code>, nên <code>&#39;typoed&#39;</code> thoả ràng buộc <code>K extends keyof Bag</code>. <code>v</code> trở về mang kiểu <code>number</code> ở một khoá có thể không tồn tại, còn <code>undefined</code> (hoặc <code>NaN</code> khi tính toán) thì đến sau. Cần kiểm khoá thì hãy đóng tập khoá lại (<code>Record&lt;&#39;a&#39; | &#39;b&#39;, number&gt;</code>) hoặc khai báo thẳng các thuộc tính.',
          ),
        }),

        // ── Chương 7 — Kiểu nâng cao ────────────────────────────────────
        mcq({
          prompt: B(
            'Two assignments, one mapped type. Which line errors?' + code(
              'type Frozen<T> = { readonly [K in keyof T]: T[K] };\n' +
              "type Shape = { id: string; meta: { tag: string } };\n" +
              'declare const f: Frozen<Shape>;\n' +
              '\n' +
              "f.meta = { tag: 'y' };     // A\n" +
              "f.meta.tag = 'x';          // B",
            ),
            'Hai phép gán, một mapped type. Dòng nào lỗi?' + code(
              'type Frozen<T> = { readonly [K in keyof T]: T[K] };\n' +
              "type Shape = { id: string; meta: { tag: string } };\n" +
              'declare const f: Frozen<Shape>;\n' +
              '\n' +
              "f.meta = { tag: 'y' };     // A\n" +
              "f.meta.tag = 'x';          // B",
            ),
          ),
          options: [
            B('Both lines — a mapped type walks the whole object tree and marks every nested level readonly', 'Cả hai dòng — mapped type duyệt toàn bộ cây object và đánh dấu readonly cho mọi tầng lồng nhau'),
            B('Only A (TS2540) — <code>readonly</code> applies only at the top level, not inside <code>meta</code>', 'Chỉ A (TS2540) — <code>readonly</code> chỉ áp cho tầng ngoài cùng, không đi vào bên trong <code>meta</code>'),
            B('Only B — a nested write mutates shared state deeper in the tree, so <code>readonly</code> blocks it first', 'Chỉ B — ghi vào trường lồng nhau làm biến đổi trạng thái sâu hơn nên <code>readonly</code> chặn nó trước'),
            B('Neither — <code>readonly</code> is erased during build, so no assignment errors', 'Không dòng nào — <code>readonly</code> bị xoá lúc biên dịch nên không chặn phép gán nào'),
          ],
          correct: 1,
          explanation: EX(
            'Measured: one error, <code>TS2540: Cannot assign to &#39;meta&#39; because it is a read-only property.</code> on line A. A mapped type is a loop over the keys of <code>T</code>: it produces one member per key, applies the modifier to that member, and copies whatever <code>T[K]</code> evaluates to on the right-hand side — untouched. So the mapping is exactly one level deep, and that is equally true of the built-in <code>Readonly</code>, <code>Partial</code> and <code>Required</code>. If you need it deep, write the recursive version (<code>T[K] extends object ? DeepReadonly&lt;T[K]&gt; : T[K]</code>) and know the price: recursion over large types is one of the real causes of slow <code>tsc</code> runs.',
            'Đo được: một lỗi, <code>TS2540: Cannot assign to &#39;meta&#39; because it is a read-only property.</code> ở dòng A. Một mapped type là vòng lặp trên các khoá của <code>T</code>: nó sinh mỗi khoá một thành viên, áp bổ ngữ lên thành viên ấy, và chép nguyên xi thứ mà <code>T[K]</code> cho ra ở vế phải — không đụng vào. Thế nên phép ánh xạ sâu đúng MỘT tầng, và điều đó đúng y như vậy với <code>Readonly</code>, <code>Partial</code> và <code>Required</code> có sẵn. Cần sâu thì viết bản đệ quy (<code>T[K] extends object ? DeepReadonly&lt;T[K]&gt; : T[K]</code>) và biết cái giá phải trả: đệ quy trên kiểu lớn là một trong những nguyên nhân thật khiến <code>tsc</code> chạy chậm.',
          ),
        }),

        mcq({
          prompt: B(
            'This is <code>Partial</code> rebuilt by hand. Which of the two declarations fails?' + code(
              'type MyPartial<T> = { [K in keyof T]?: T[K] };\n' +
              'interface User { id: number; name: string }\n' +
              '\n' +
              "const patch: MyPartial<User> = { name: 'Ada' };   // A\n" +
              'const bad:   MyPartial<User> = { name: 123 };     // B',
            ),
            'Đây là <code>Partial</code> dựng lại bằng tay. Khai báo nào hỏng?' + code(
              'type MyPartial<T> = { [K in keyof T]?: T[K] };\n' +
              'interface User { id: number; name: string }\n' +
              '\n' +
              "const patch: MyPartial<User> = { name: 'Ada' };   // A\n" +
              'const bad:   MyPartial<User> = { name: 123 };     // B',
            ),
          ),
          options: [
            B('Line A — omitting <code>id</code> still violates the interface because <code>?</code> only relaxes property reads', 'Dòng A — bỏ <code>id</code> vẫn vi phạm interface vì dấu <code>?</code> chỉ nới lỏng ở thao tác đọc thuộc tính'),
            B('Both — once every key becomes optional, the mapped type accepts only an empty object literal', 'Cả hai — khi mọi khoá thành tuỳ chọn thì mapped type chỉ còn chấp nhận một object literal rỗng'),
            B('Line B (TS2322) — optional lets a key be absent, never the wrong type', 'Dòng B (TS2322) — tuỳ chọn cho phép vắng khoá, không cho phép sai kiểu'),
            B('Neither — adding <code>?</code> widens every member to <code>T[K] | undefined | unknown</code>, accepting any value', 'Không dòng nào — thêm <code>?</code> nới mỗi trường thành <code>T[K] | undefined | unknown</code>, nhận mọi giá trị'),
          ],
          correct: 2,
          explanation: EX(
            'Measured: one error, <code>TS2322: Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> at the <code>123</code>. Line A is fine: every field is optional now, so leaving out <code>id</code> is legal. That single line — <code>{ [K in keyof T]?: T[K] }</code> — is the entire definition of the built-in <code>Partial&lt;T&gt;</code>, and the second half of the lesson is what it does NOT do: the value type is still <code>T[K]</code>, so <code>name</code> is still <code>string</code>. Optional never means untyped. (It also does not open the object to extra keys — <code>{ role: &#39;admin&#39; }</code> would be TS2353.)',
            'Đo được: một lỗi, <code>TS2322: Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> ngay tại số <code>123</code>. Dòng A không sao: giờ mọi trường đều tuỳ chọn nên bỏ <code>id</code> là hợp lệ. Đúng một dòng ấy — <code>{ [K in keyof T]?: T[K] }</code> — là toàn bộ định nghĩa của <code>Partial&lt;T&gt;</code> có sẵn, và nửa sau của bài học là những gì nó KHÔNG làm: kiểu giá trị vẫn là <code>T[K]</code>, nên <code>name</code> vẫn là <code>string</code>. Tuỳ chọn không bao giờ có nghĩa là hết kiểu. (Nó cũng không mở object ra cho khoá lạ — <code>{ role: &#39;admin&#39; }</code> sẽ là TS2353.)',
          ),
        }),

        mcq({
          prompt: B(
            'What does the minus sign do here, and what is the resulting error?' + code(
              'interface Draft { title?: string; body?: string }\n' +
              'type Complete<T> = { [K in keyof T]-?: T[K] };\n' +
              "const d: Complete<Draft> = { title: 'Hi' };",
            ),
            'Dấu trừ ở đây làm gì, và lỗi sinh ra là gì?' + code(
              'interface Draft { title?: string; body?: string }\n' +
              'type Complete<T> = { [K in keyof T]-?: T[K] };\n' +
              "const d: Complete<Draft> = { title: 'Hi' };",
            ),
          ),
          options: [
            B('It drops keys whose value is <code>undefined</code>, leaving <code>Complete&lt;Draft&gt;</code> empty and triggering TS2353', 'Nó xoá các khoá có giá trị <code>undefined</code>, khiến <code>Complete&lt;Draft&gt;</code> rỗng và nổ TS2353'),
            B('It strips <code>readonly</code> instead of <code>?</code>, so the declaration passes and only a later write gives TS2540', 'Nó gỡ <code>readonly</code> thay vì <code>?</code>, nên khai báo qua được và chỉ phép gán sau đó mới ra TS2540'),
            B('Nothing — <code>-?</code> is a no-op accepted only for symmetry with <code>-readonly</code>', 'Không làm gì — <code>-?</code> chỉ là cú pháp rỗng cho đối xứng với <code>-readonly</code>'),
            B('It removes optionality from every key, causing TS2741 because <code>body</code> is missing', 'Nó gỡ tính tuỳ chọn ở mọi khoá, gây lỗi TS2741 vì đang thiếu thuộc tính <code>body</code>'),
          ],
          correct: 3,
          explanation: EX(
            'Measured, verbatim: <code>error TS2741: Property &#39;body&#39; is missing in type &#39;{ title: string; }&#39; but required in type &#39;Complete&lt;Draft&gt;&#39;.</code> The full grammar is four moves: <code>readonly</code> and <code>?</code> ADD a modifier, <code>-readonly</code> and <code>-?</code> REMOVE one. Only the minus subtracts; a plain <code>readonly</code> or <code>?</code> always adds. <code>-?</code> is exactly how the built-in <code>Required&lt;T&gt;</code> is written, and it does one more thing worth knowing: it also removes <code>undefined</code> from the member\'s type, which is what makes it a real guarantee rather than a cosmetic change.',
            'Đo được, nguyên văn: <code>error TS2741: Property &#39;body&#39; is missing in type &#39;{ title: string; }&#39; but required in type &#39;Complete&lt;Draft&gt;&#39;.</code> Toàn bộ ngữ pháp gồm bốn nước đi: <code>readonly</code> và <code>?</code> THÊM một bổ ngữ, <code>-readonly</code> và <code>-?</code> GỠ một bổ ngữ. Chỉ dấu trừ mới trừ; <code>readonly</code> hay <code>?</code> trơ thì luôn thêm. <code>-?</code> chính là cách <code>Required&lt;T&gt;</code> có sẵn được viết, và nó còn làm thêm một việc đáng nhớ: nó cũng gỡ <code>undefined</code> khỏi kiểu của thành viên, và đó là thứ biến nó thành một bảo đảm thật chứ không phải một thay đổi trang trí.',
          ),
        }),

        mcq({
          prompt: B(
            'Two errors come out of this file. What do they tell you <code>a</code> and <code>b</code> are?' + code(
              'type ElementType<T> = T extends (infer U)[] ? U : T;\n' +
              '\n' +
              'declare const a: ElementType<string[]>;\n' +
              'declare const b: ElementType<number>;\n' +
              '\n' +
              'const x: number = a;\n' +
              'const y: string = b;',
            ),
            'File này ra hai lỗi. Chúng cho biết <code>a</code> và <code>b</code> là gì?' + code(
              'type ElementType<T> = T extends (infer U)[] ? U : T;\n' +
              '\n' +
              'declare const a: ElementType<string[]>;\n' +
              'declare const b: ElementType<number>;\n' +
              '\n' +
              'const x: number = a;\n' +
              'const y: string = b;',
            ),
          ),
          options: [
            B(
              '<code>a</code> is <code>string</code> (unwrapped from the array) and <code>b</code> is <code>number</code> (unchanged by the else branch)',
              '<code>a</code> là <code>string</code> (bóc ra từ mảng) còn <code>b</code> là <code>number</code> (giữ nguyên qua nhánh else)',
            ),
            B(
              '<code>a</code> is <code>string[]</code> and <code>b</code> is <code>never</code> — <code>infer</code> keeps the matched array and the else branch collapses',
              '<code>a</code> là <code>string[]</code> còn <code>b</code> là <code>never</code> — <code>infer</code> giữ cả mảng đã khớp và nhánh else sập về rỗng',
            ),
            B(
              'Both resolve to <code>unknown</code>, because <code>infer</code> only works inside function signature patterns',
              'Cả hai giải ra <code>unknown</code>, vì <code>infer</code> chỉ hoạt động bên trong khuôn chữ ký hàm',
            ),
            B(
              'Both are <code>string | number</code>, since the conditional merges both branches',
              'Cả hai là <code>string | number</code> vì conditional gộp hai nhánh lại',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured, both lines: <code>TS2322: Type &#39;string&#39; is not assignable to type &#39;number&#39;.</code> and <code>TS2322: Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> — which pins <code>a</code> to <code>string</code> and <code>b</code> to <code>number</code>. Read <code>T extends U ? X : Y</code> as "is <code>T</code> assignable to <code>U</code>?" (assignability, not inheritance — <code>&#39;a&#39; extends string</code> is true, <code>string extends &#39;a&#39;</code> is false). <code>infer U</code> is a hole the compiler fills from the match, and it is legal only inside the <code>extends</code> clause. The same two tools, aimed at a function signature instead of an array, are the whole definition of the built-in <code>ReturnType</code>.',
            'Đo được, cả hai dòng: <code>TS2322: Type &#39;string&#39; is not assignable to type &#39;number&#39;.</code> và <code>TS2322: Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> — tức <code>a</code> là <code>string</code> và <code>b</code> là <code>number</code>. Đọc <code>T extends U ? X : Y</code> là "<code>T</code> có gán được cho <code>U</code> không?" (khả năng gán, không phải kế thừa — <code>&#39;a&#39; extends string</code> đúng, còn <code>string extends &#39;a&#39;</code> sai). <code>infer U</code> là một cái lỗ để trình biên dịch điền vào từ phép khớp, và nó chỉ hợp lệ bên trong mệnh đề <code>extends</code>. Đúng hai công cụ ấy, nhắm vào một chữ ký hàm thay vì một mảng, chính là toàn bộ định nghĩa của <code>ReturnType</code> có sẵn.',
          ),
        }),

        mcq({
          prompt: B(
            'This key-remapping type does not compile. What is the error, and what is the standard fix?' + code(
              'type Getters<T> = { [K in keyof T as `get${Capitalize<K>}`]: () => T[K] };',
            ),
            'Kiểu đổi tên khoá này không biên dịch được. Lỗi là gì, và cách sửa chuẩn là gì?' + code(
              'type Getters<T> = { [K in keyof T as `get${Capitalize<K>}`]: () => T[K] };',
            ),
          ),
          options: [
            B(
              'TS2589 "Type instantiation is excessively deep" — a template literal over unbounded <code>T</code> recurses forever',
              'TS2589 "Type instantiation is excessively deep" — template literal trên <code>T</code> không chặn sẽ đệ quy vô hạn',
            ),
            B(
              'TS2344 — <code>keyof T</code> is <code>string | number | symbol</code>, which fails <code>Capitalize</code>; fix with <code>Capitalize&lt;K &amp; string&gt;</code>',
              'TS2344 — <code>keyof T</code> là <code>string | number | symbol</code>, không khớp <code>Capitalize</code>; sửa bằng <code>Capitalize&lt;K &amp; string&gt;</code>',
            ),
            B(
              'TS1005 — the <code>as</code> clause is invalid in a mapped type; key renaming requires a conditional type instead',
              'TS1005 — mệnh đề <code>as</code> không hợp lệ trong mapped type; muốn đổi tên khoá phải dùng conditional type',
            ),
            B(
              'TS2322 — <code>Capitalize</code> is a runtime helper, not a type, so it cannot appear in a template literal type',
              'TS2322 — <code>Capitalize</code> là hàm lúc chạy chứ không phải kiểu, nên không đặt được trong template literal type',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured, all four lines: <code>TS2344: Type &#39;K&#39; does not satisfy the constraint &#39;string&#39;. / Type &#39;keyof T&#39; is not assignable to type &#39;string&#39;. / Type &#39;string | number | symbol&#39; is not assignable to type &#39;string&#39;. / Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> — the error walks you all the way down to the culprit. An object key may legally be a number or a symbol, and <code>Capitalize</code> demands a string. The intersection <code>K &amp; string</code> keeps only the string keys, and quietly drops the rest: a type with a symbol key simply gets no generated getter, with no error to tell you. If losing those keys would be a bug, constrain the input instead (<code>T extends Record&lt;string, unknown&gt;</code>) so the omission cannot happen unnoticed.',
            'Đo được, đủ bốn dòng: <code>TS2344: Type &#39;K&#39; does not satisfy the constraint &#39;string&#39;. / Type &#39;keyof T&#39; is not assignable to type &#39;string&#39;. / Type &#39;string | number | symbol&#39; is not assignable to type &#39;string&#39;. / Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> — lỗi dắt bạn đi thẳng xuống tới thủ phạm. Khoá của một object hoàn toàn có thể là số hoặc symbol, còn <code>Capitalize</code> thì đòi chuỗi. Phép giao <code>K &amp; string</code> giữ lại đúng những khoá chuỗi và lặng lẽ vứt phần còn lại: một kiểu có khoá symbol sẽ đơn giản là không được sinh getter, mà chẳng lỗi nào báo cho bạn. Nếu mất những khoá đó là một con bug thì hãy ràng buộc đầu vào (<code>T extends Record&lt;string, unknown&gt;</code>) để chuyện bỏ sót không thể xảy ra trong im lặng.',
          ),
        }),

        // ── Chương 8 — Utility types ────────────────────────────────────
        mcq({
          prompt: B(
            'One of the two calls fails. Which, and what does that prove about <code>Partial</code>?' + code(
              'interface User { id: number; name: string; email: string }\n' +
              'function updateUser(id: number, patch: Partial<User>) { /* … */ }\n' +
              '\n' +
              "updateUser(1, { name: 'Ada' });                  // A\n" +
              "updateUser(1, { name: 'Ada', role: 'admin' });   // B",
            ),
            'Một trong hai lời gọi hỏng. Lời gọi nào, và điều đó chứng minh gì về <code>Partial</code>?' + code(
              'interface User { id: number; name: string; email: string }\n' +
              'function updateUser(id: number, patch: Partial<User>) { /* … */ }\n' +
              '\n' +
              "updateUser(1, { name: 'Ada' });                  // A\n" +
              "updateUser(1, { name: 'Ada', role: 'admin' });   // B",
            ),
          ),
          options: [
            B('Call A — <code>Partial</code> makes fields optional on reads, but <code>id</code> and <code>email</code> remain required on writes', 'Lời gọi A — <code>Partial</code> làm các trường tuỳ chọn khi đọc, nhưng <code>id</code> và <code>email</code> vẫn bắt buộc khi ghi'),
            B('Both calls — an object literal never satisfies a mapped type unless it has an explicit type annotation', 'Cả hai lời gọi — object literal không thoả một mapped type trừ khi có chú thích kiểu tường minh đi kèm'),
            B('Call B (TS2353) — keys become optional, but unknown properties like <code>role</code> are still rejected', 'Lời gọi B (TS2353) — các khoá thành tuỳ chọn, nhưng thuộc tính lạ như <code>role</code> vẫn bị từ chối'),
            B('Call B, with TS2345 on the whole object rather than an excess-property error on <code>role</code>', 'Lời gọi B, nhưng báo TS2345 cho cả object thay vì lỗi dư thuộc tính ngay tại <code>role</code>'),
          ],
          correct: 2,
          explanation: EX(
            'Measured: one error, <code>TS2353: Object literal may only specify known properties, and &#39;role&#39; does not exist in type &#39;Partial&lt;User&gt;&#39;.</code>, at the <code>role</code> itself. <code>Partial&lt;User&gt;</code> has exactly <code>User</code>\'s keys, each made optional — "optional" never means "any extra key allowed". That is what makes it the right type for a PATCH body: the caller sends any subset, and a misspelt field name is still a compile error. Its home is inputs; as a RETURN type it pushes the checking onto every consumer forever, which is where <code>cfg.port!</code> gets written and the guarantee dies.',
            'Đo được: một lỗi, <code>TS2353: Object literal may only specify known properties, and &#39;role&#39; does not exist in type &#39;Partial&lt;User&gt;&#39;.</code>, ngay tại chữ <code>role</code>. <code>Partial&lt;User&gt;</code> có đúng bộ khoá của <code>User</code>, mỗi khoá được làm thành tuỳ chọn — "tuỳ chọn" không bao giờ nghĩa là "khoá lạ nào cũng được". Chính điều đó khiến nó là kiểu đúng cho thân một request PATCH: người gọi gửi tập con bất kỳ, mà tên trường gõ sai vẫn là lỗi biên dịch. Chỗ của nó là ĐẦU VÀO; làm kiểu TRẢ VỀ thì nó đẩy việc kiểm sang mọi người tiêu thụ, mãi mãi — và đó là nơi ai đó viết <code>cfg.port!</code> rồi bảo đảm ấy chết.',
          ),
        }),

        mcq({
          prompt: B(
            'What is <code>Active</code>, and what does the compiler say?' + code(
              "type Status = 'draft' | 'published' | 'archived';\n" +
              "type Active = Exclude<Status, 'archived'>;\n" +
              "const s: Active = 'archived';",
            ),
            '<code>Active</code> là gì, và trình biên dịch nói gì?' + code(
              "type Status = 'draft' | 'published' | 'archived';\n" +
              "type Active = Exclude<Status, 'archived'>;\n" +
              "const s: Active = 'archived';",
            ),
          ),
          options: [
            B('<code>Active</code> is <code>&#39;archived&#39;</code> — <code>Exclude</code> keeps matching members, while <code>Extract</code> removes them', '<code>Active</code> là <code>&#39;archived&#39;</code> — <code>Exclude</code> giữ thành viên khớp, còn <code>Extract</code> mới loại bỏ'),
            B('<code>Active</code> widens to <code>string</code>, because removing a member from a literal union drops the literals', '<code>Active</code> nới thành <code>string</code>, vì bỏ một thành viên khỏi union literal làm mất các literal'),
            B('<code>Active</code> is <code>never</code> — <code>Exclude</code> distributes over the union and filters out all three members', '<code>Active</code> là <code>never</code> — <code>Exclude</code> phân phối trên union và lọc bỏ sạch cả ba thành viên'),
            B('<code>Active</code> is <code>&#39;draft&#39; | &#39;published&#39;</code>, so the last line fails with TS2322', '<code>Active</code> là <code>&#39;draft&#39; | &#39;published&#39;</code>, nên dòng cuối báo lỗi TS2322'),
          ],
          correct: 3,
          explanation: EX(
            'Measured: <code>error TS2322: Type &#39;&quot;archived&quot;&#39; is not assignable to type &#39;Active&#39;.</code>. <code>Exclude&lt;U, M&gt;</code> removes from union <code>U</code> everything assignable to <code>M</code>; <code>Extract&lt;U, M&gt;</code> is the twin that keeps only those. Under the hood it is a distributive conditional type from chapter 7 — the condition runs once per union member and the results union back together, which is precisely what makes it work on unions at all. <code>NonNullable&lt;T&gt;</code> is the same machine with a friendly name: <code>Exclude&lt;T, null | undefined&gt;</code>.',
            'Đo được: <code>error TS2322: Type &#39;&quot;archived&quot;&#39; is not assignable to type &#39;Active&#39;.</code>. <code>Exclude&lt;U, M&gt;</code> gỡ khỏi union <code>U</code> mọi thứ gán được cho <code>M</code>; <code>Extract&lt;U, M&gt;</code> là anh em chỉ GIỮ lại đúng những thứ đó. Bên dưới nó là một conditional type có phân phối của chương 7 — điều kiện chạy một lượt cho mỗi thành viên union rồi các kết quả hợp lại, và chính điều đó khiến nó làm việc được trên union. <code>NonNullable&lt;T&gt;</code> là cùng cỗ máy ấy với một cái tên dễ nghe: <code>Exclude&lt;T, null | undefined&gt;</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'What is <code>Name</code> here, and why does the third line fail?' + code(
              'type MaybeName = string | null | undefined;\n' +
              'type Name = NonNullable<MaybeName>;\n' +
              'const n: Name = null;',
            ),
            '<code>Name</code> ở đây là gì, và vì sao dòng thứ ba hỏng?' + code(
              'type MaybeName = string | null | undefined;\n' +
              'type Name = NonNullable<MaybeName>;\n' +
              'const n: Name = null;',
            ),
          ),
          options: [
            B(
              '<code>Name</code> resolves to <code>string</code>, so assigning <code>null</code> triggers TS2322 against <code>string</code>',
              '<code>Name</code> giải ra <code>string</code>, nên gán <code>null</code> gây lỗi TS2322 với kiểu <code>string</code>',
            ),
            B(
              '<code>Name</code> is <code>string | undefined</code> — <code>NonNullable</code> strips only <code>null</code>, and the error is TS18048',
              '<code>Name</code> là <code>string | undefined</code> — <code>NonNullable</code> chỉ gỡ <code>null</code>, nên lỗi là TS18048',
            ),
            B(
              '<code>Name</code> stays an opaque wrapper type, so assigning <code>null</code> raises TS2739 for missing properties',
              '<code>Name</code> giữ nguyên là kiểu mờ bọc ngoài, nên gán <code>null</code> báo TS2739 vì thiếu thuộc tính',
            ),
            B(
              '<code>Name</code> collapses to <code>never</code> whenever the input union contains <code>null</code>',
              '<code>Name</code> sập về <code>never</code> hễ union đầu vào có chứa <code>null</code>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured: <code>error TS2322: Type &#39;null&#39; is not assignable to type &#39;string&#39;.</code> — the message quotes the RESOLVED type, which is a small but useful habit to read for: it tells you what the alias actually became. <code>NonNullable&lt;T&gt;</code> removes BOTH <code>null</code> and <code>undefined</code>, so all that is left is <code>string</code>. It is the type-level twin of a guard you already write at runtime, and it pairs with <code>Required</code> for the common case of a field that is both optional and nullable — <code>Required</code> alone strips the <code>?</code> and the implicit <code>undefined</code>, but an explicitly declared <code>| null</code> survives it.',
            'Đo được: <code>error TS2322: Type &#39;null&#39; is not assignable to type &#39;string&#39;.</code> — thông báo trích kiểu ĐÃ GIẢI, và đây là một thói quen đọc nhỏ mà hữu ích: nó cho biết alias thật ra đã thành cái gì. <code>NonNullable&lt;T&gt;</code> gỡ CẢ <code>null</code> lẫn <code>undefined</code>, nên chỉ còn lại <code>string</code>. Nó là bản song sinh ở tầng kiểu của phép kiểm mà bạn vẫn viết lúc chạy, và nó đi cặp với <code>Required</code> cho trường hợp phổ biến một trường vừa tuỳ chọn vừa nullable — riêng <code>Required</code> chỉ gỡ dấu <code>?</code> và cái <code>undefined</code> ngầm, còn một <code>| null</code> khai tường minh thì sống sót.',
          ),
        }),

        mcq({
          prompt: B(
            'Two errors come out of this file. Which pair?' + code(
              "type Status = 'draft' | 'live' | 'archived';\n" +
              '\n' +
              "const strict: Record<Status, string> = { draft: 'Draft', live: 'Live' };            // A\n" +
              "const loose: Partial<Record<Status, string>> = { draft: 'Draft', live: 'Live' };    // B\n" +
              '\n' +
              'declare const s: Status;\n' +
              'const label: string = loose[s];                                                     // C',
            ),
            'File này ra hai lỗi. Cặp nào?' + code(
              "type Status = 'draft' | 'live' | 'archived';\n" +
              '\n' +
              "const strict: Record<Status, string> = { draft: 'Draft', live: 'Live' };            // A\n" +
              "const loose: Partial<Record<Status, string>> = { draft: 'Draft', live: 'Live' };    // B\n" +
              '\n' +
              'declare const s: Status;\n' +
              'const label: string = loose[s];                                                     // C',
            ),
          ),
          options: [
            B('A and B — both literals omit <code>archived</code>, and wrapping in <code>Partial</code> does not relax a <code>Record</code>', 'A và B — cả hai đều thiếu <code>archived</code>, và bọc trong <code>Partial</code> không làm nới lỏng <code>Record</code>'),
            B('A (TS2741 missing <code>archived</code>) and C (TS2322 <code>string | undefined</code>); B compiles without exhaustiveness', 'A (TS2741 thiếu <code>archived</code>) và C (TS2322 <code>string | undefined</code>); B qua được nhưng mất tính đầy đủ'),
            B('B and C — the strict <code>Record</code> compiles because literal union keys are checked only when read', 'B và C — <code>Record</code> nghiêm ngặt vẫn qua vì tập khoá union literal chỉ được kiểm lúc đọc'),
            B('A and C, with C failing as TS7053 for an implicit-any index expression rather than <code>undefined</code>', 'A và C, nhưng C báo TS7053 vì chỉ mục any ngầm chứ không phải do giá trị có thể <code>undefined</code>'),
          ],
          correct: 1,
          explanation: EX(
            'Measured, exactly two: <code>TS2741: Property &#39;archived&#39; is missing in type &#39;{ draft: string; live: string; }&#39; but required in type &#39;Record&lt;Status, string&gt;&#39;.</code> on A, and <code>TS2322: Type &#39;string | undefined&#39; is not assignable to type &#39;string&#39;.</code> on C. A closed <code>Record</code> keyed by a literal union is chapter 5\'s exhaustiveness applied to an object: add a fourth status and every such table stops compiling until you handle it. Wrapping it in <code>Partial</code> — usually done to silence one inconvenient case — throws that guarantee away completely: every key becomes optional, the new status compiles fine, and the read is now <code>string | undefined</code>, which somebody will paper over with <code>!</code>. If one case genuinely has no label, give it an explicit value rather than making all of them optional.',
            'Đo được, đúng hai lỗi: <code>TS2741: Property &#39;archived&#39; is missing in type &#39;{ draft: string; live: string; }&#39; but required in type &#39;Record&lt;Status, string&gt;&#39;.</code> ở A, và <code>TS2322: Type &#39;string | undefined&#39; is not assignable to type &#39;string&#39;.</code> ở C. Một <code>Record</code> đóng, khoá bằng union literal, chính là tính đầy đủ của chương 5 đem áp lên một object: thêm trạng thái thứ tư là mọi bảng như thế ngừng biên dịch cho tới khi bạn xử lý. Bọc nó trong <code>Partial</code> — thường là để dập một ca bất tiện — thì vứt sạch bảo đảm ấy: mọi khoá thành tuỳ chọn, trạng thái mới biên dịch ngon lành, và phép đọc giờ là <code>string | undefined</code>, thứ mà rồi ai đó sẽ trát <code>!</code> lên. Nếu thật sự có một ca không có nhãn thì hãy cho nó một giá trị tường minh, đừng làm tất cả thành tuỳ chọn.',
          ),
        }),

        mcq({
          prompt: B(
            'What is <code>P</code>, and which of the three declarations fails?' + code(
              'function paginate(page: number, size: string, deep?: boolean) {\n' +
              '  return { page, size, deep };\n' +
              '}\n' +
              'type P = Parameters<typeof paginate>;\n' +
              '\n' +
              "const good:  P = [1, '20', true];   // A\n" +
              'const bad:   P = [1, 20, true];     // B\n' +
              "const short: P = [1, '20'];         // C",
            ),
            '<code>P</code> là gì, và khai báo nào trong ba khai báo hỏng?' + code(
              'function paginate(page: number, size: string, deep?: boolean) {\n' +
              '  return { page, size, deep };\n' +
              '}\n' +
              'type P = Parameters<typeof paginate>;\n' +
              '\n' +
              "const good:  P = [1, '20', true];   // A\n" +
              'const bad:   P = [1, 20, true];     // B\n' +
              "const short: P = [1, '20'];         // C",
            ),
          ),
          options: [
            B('<code>P</code> is an object <code>{ page: number; size: string; deep?: boolean }</code>, so all three array literals fail', '<code>P</code> là object <code>{ page: number; size: string; deep?: boolean }</code>, nên cả ba literal mảng đều hỏng'),
            B('<code>P</code> is <code>(number | string | boolean)[]</code>, so all three pass because the types are unioned', '<code>P</code> là <code>(number | string | boolean)[]</code>, nên cả ba đều qua vì kiểu phần tử được hợp lại'),
            B('<code>P</code> is a tuple with an optional third slot; only B fails (TS2322), while C compiles', '<code>P</code> là tuple có phần tử thứ ba tuỳ chọn; chỉ B lỗi (TS2322), còn C biên dịch được'),
            B('<code>P</code> is a fixed tuple, so B and C both fail on length or type', '<code>P</code> là tuple cố định độ dài, nên cả B lẫn C đều báo lỗi'),
          ],
          correct: 2,
          explanation: EX(
            'Measured: <code>P</code> is the labeled tuple <code>[page: number, size: string, deep?: boolean]</code>, and there is one error, <code>TS2322: Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> at the <code>20</code> in B. C is the detail worth remembering: <code>deep?</code> is optional in the signature, so the tuple carries that optionality too and a two-element literal fits. <code>Parameters</code>, like <code>ReturnType</code> and <code>Awaited</code>, is a conditional-plus-<code>infer</code> type that reads a type straight out of an existing declaration — derive rather than re-declare, and the two can never drift apart. The counterweight is worth knowing: deriving a type from an implementation quietly makes that implementation your public API, so keep it for local glue and declare the types that cross a module boundary.',
            'Đo được: <code>P</code> là tuple có nhãn <code>[page: number, size: string, deep?: boolean]</code>, và có đúng một lỗi, <code>TS2322: Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> tại số <code>20</code> ở B. C mới là chi tiết đáng nhớ: <code>deep?</code> là tuỳ chọn trong chữ ký, nên tuple mang theo luôn tính tuỳ chọn ấy và một literal hai phần tử vẫn vừa. <code>Parameters</code>, giống <code>ReturnType</code> và <code>Awaited</code>, là một conditional type kèm <code>infer</code> đọc kiểu thẳng ra từ một khai báo có sẵn — hãy SUY RA thay vì khai lại, và hai bên không bao giờ lệch nhau. Cái giá đối trọng cũng nên biết: suy kiểu ra từ phần cài đặt tức là âm thầm biến phần cài đặt ấy thành API công khai của bạn, nên hãy giữ cách này cho phần keo dán cục bộ và khai tường minh những kiểu đi qua ranh giới module.',
          ),
        }),

        // ── Chương 9 — tsconfig & trình biên dịch ───────────────────────
        mcq({
          prompt: B(
            'A project on <code>tsc 5.9.3</code> has a <code>tsconfig.json</code> with <code>strict: true</code>. A developer runs the two commands below and gets different results from the SAME file. Why?' + code(
              '$ npx tsc --noEmit            # uses the project config\n' +
              '$ npx tsc --noEmit src/x.ts   # names a file explicitly',
            ),
            'Một dự án dùng <code>tsc 5.9.3</code> có <code>tsconfig.json</code> đặt <code>strict: true</code>. Lập trình viên chạy hai lệnh dưới đây và nhận kết quả KHÁC NHAU trên cùng một file. Vì sao?' + code(
              '$ npx tsc --noEmit            # dùng cấu hình của dự án\n' +
              '$ npx tsc --noEmit src/x.ts   # nêu tên file tường minh',
            ),
          ),
          options: [
            B(
              'The second command triggers an incremental build and reuses a stale <code>.tsbuildinfo</code> cache until deleted',
              'Lệnh thứ hai chạy build tăng dần và tái dùng bộ đệm <code>.tsbuildinfo</code> cũ cho tới khi xoá đi',
            ),
            B(
              'The second command checks only that file with the same config, so an <code>@ts-nocheck</code> directive must differ',
              'Lệnh thứ hai kiểm riêng file đó với cùng cấu hình, nên khác biệt hẳn đến từ chỉ thị <code>@ts-nocheck</code>',
            ),
            B(
              'The second command compiles twice across module modes and prints only shared errors',
              'Lệnh thứ hai biên dịch hai lượt theo hai hệ module rồi chỉ in ra các lỗi chung',
            ),
            B(
              'Naming a file makes <code>tsc</code> ignore <code>tsconfig.json</code> and use default flags, turning <code>strict</code> off',
              'Nêu tên file khiến <code>tsc</code> bỏ qua <code>tsconfig.json</code> và dùng cờ mặc định, làm tắt <code>strict</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'On TypeScript 5.x (such as <code>tsc 5.9.3</code>), this is the classic "it works in the editor, not on the command line" trap. Running bare <code>tsc</code> walks up from the current directory looking for <code>tsconfig.json</code> and builds a program from <code>include</code>/<code>exclude</code> plus everything those files import. Passing a filename skips <code>tsconfig.json</code> completely: no <code>strict</code>, no <code>paths</code>, no <code>lib</code> — just defaults (where <code>strict</code> is off). (Note: TypeScript 6.0+ changed this by defaulting <code>strict</code> to <code>true</code> and rejecting file arguments when a <code>tsconfig.json</code> is present.) Two related facts: a file not covered by <code>include</code> or imports is never checked, and <code>tsc</code> still emits JavaScript on type errors unless <code>noEmitOnError</code> is set.',
            'Trên TypeScript 5.x (như <code>tsc 5.9.3</code>), đây là bẫy kinh điển "trong editor thì chạy, ngoài dòng lệnh thì không". Chạy <code>tsc</code> trơ thì nó đi ngược lên từ thư mục hiện tại để tìm <code>tsconfig.json</code> rồi dựng chương trình từ <code>include</code>/<code>exclude</code> cộng mọi thứ các file ấy import. Truyền tên file là bỏ qua hẳn <code>tsconfig.json</code>: không <code>strict</code>, không <code>paths</code>, không <code>lib</code> — chỉ còn mặc định (khi đó <code>strict</code> đang tắt). (Lưu ý: từ TypeScript 6.0 trở đi hành vi này đã đổi, <code>strict</code> mặc định bật và truyền tên file khi có <code>tsconfig.json</code> sẽ báo lỗi.) Hai sự thật liên quan: file không nằm trong <code>include</code> hay chuỗi import sẽ không bao giờ được kiểm, và <code>tsc</code> vẫn xuất JavaScript khi có lỗi kiểu trừ khi bật <code>noEmitOnError</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'Two nearly identical functions. Under <code>--strict</code> alone, and then with <code>--noImplicitReturns</code> added, what does tsc 5.9.3 actually report?' + code(
              '// A — return type annotated\n' +
              'function classifyA(x: number): string {\n' +
              "  if (x > 0) return 'positive';\n" +
              '}\n' +
              '\n' +
              '// B — no return annotation\n' +
              'function classifyB(x: number) {\n' +
              "  if (x > 0) return 'positive';\n" +
              '}',
            ),
            'Hai hàm gần như y hệt nhau. Dưới <code>--strict</code> không thôi, rồi thêm <code>--noImplicitReturns</code>, tsc 5.9.3 thật sự báo gì?' + code(
              '// A — có chú thích kiểu trả về\n' +
              'function classifyA(x: number): string {\n' +
              "  if (x > 0) return 'positive';\n" +
              '}\n' +
              '\n' +
              '// B — không chú thích kiểu trả về\n' +
              'function classifyB(x: number) {\n' +
              "  if (x > 0) return 'positive';\n" +
              '}',
            ),
          ),
          options: [
            B(
              'A is TS2366 under <code>--strict</code> alone; B is TS7030 only with <code>--noImplicitReturns</code>',
              'A báo TS2366 ngay dưới <code>--strict</code>; B chỉ báo TS7030 khi thêm <code>--noImplicitReturns</code>',
            ),
            B(
              'Both give TS7030 only with <code>--noImplicitReturns</code> — the return annotation makes no difference',
              'Cả hai chỉ báo TS7030 khi bật <code>--noImplicitReturns</code> — chú thích kiểu trả về không ảnh hưởng',
            ),
            B(
              'A gives TS7030 while B stays silent in both runs, since B infers <code>string | undefined</code>',
              'A báo TS7030 còn B im lặng ở cả hai lượt, vì B tự suy ra kiểu <code>string | undefined</code>',
            ),
            B(
              'Neither errors — missing returns are valid JavaScript and left to linters',
              'Cả hai đều không lỗi — thiếu return là JavaScript hợp lệ và do linter xử lý',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured on 5.9.3, four runs. A under <code>--strict</code> alone: <code>error TS2366: Function lacks ending return statement and return type does not include &#39;undefined&#39;.</code> — adding <code>--noImplicitReturns</code> changes nothing, it was already an error. B under <code>--strict</code> alone: exit code 0, silent; with <code>--noImplicitReturns</code>: <code>error TS7030: Not all code paths return a value.</code>. ⚠️ The course pairs its ANNOTATED example with the TS7030 message, which is the wrong code for that snippet and overstates what the flag adds. The rule to carry away: annotate the return type and <code>strict</code> already catches the missing branch; <code>noImplicitReturns</code> is what covers the un-annotated functions strict lets through.',
            'Đo trên 5.9.3, bốn lượt chạy. A dưới <code>--strict</code> không thôi: <code>error TS2366: Function lacks ending return statement and return type does not include &#39;undefined&#39;.</code> — thêm <code>--noImplicitReturns</code> chẳng đổi gì, nó vốn đã là lỗi. B dưới <code>--strict</code> không thôi: mã thoát 0, im lặng; thêm <code>--noImplicitReturns</code>: <code>error TS7030: Not all code paths return a value.</code>. ⚠️ Giáo trình ghép ví dụ CÓ chú thích kiểu trả về với thông báo TS7030 — sai mã lỗi cho đoạn đó, và nói quá công của cái cờ. Điều đáng mang theo: chú thích kiểu trả về thì <code>strict</code> đã bắt được nhánh thiếu; <code>noImplicitReturns</code> mới là thứ phủ nốt những hàm không chú thích mà strict cho lọt.',
          ),
        }),

        mcq({
          prompt: B(
            'Compiled with <code>--strict --noUnusedLocals --noUnusedParameters</code> on tsc 5.9.3. Which of the four marked items below go unreported?' + code(
              "import { other as _other } from './lib.js';   // A — unused import, underscored\n" +
              'const scratch = 42;                           // B — unused local\n' +
              'const _ignored = 7;                           // C — unused local, underscored\n' +
              'export function h(_req: string, res: string) { // D — unused parameter, underscored\n' +
              '  return res;\n' +
              '}',
            ),
            'Biên dịch với <code>--strict --noUnusedLocals --noUnusedParameters</code> trên tsc 5.9.3. Những mục nào trong bốn mục đánh dấu dưới đây không bị báo lỗi?' + code(
              "import { other as _other } from './lib.js';   // A — import không dùng, có gạch dưới\n" +
              'const scratch = 42;                           // B — biến cục bộ không dùng\n' +
              'const _ignored = 7;                           // C — biến cục bộ không dùng, có gạch dưới\n' +
              'export function h(_req: string, res: string) { // D — tham số không dùng, có gạch dưới\n' +
              '  return res;\n' +
              '}',
            ),
          ),
          options: [
            B('A, C, and D — leading underscores exempt all three alike', 'A, C và D — dấu gạch dưới đầu tên miễn cho cả ba như nhau'),
            B('A and D — B and C hit TS6133 since underscores do not exempt locals', 'A và D — B và C báo TS6133 vì gạch dưới không miễn cho biến cục bộ'),
            B('C and D — the unused import in A still triggers TS6133 under a separate rule', 'C và D — import không dùng ở A vẫn báo TS6133 theo luật riêng cho import'),
            B('Only D — the underscore exemption applies strictly to function parameters', 'Chỉ D — quy ước miễn trừ gạch dưới chỉ áp dụng riêng cho tham số hàm'),
          ],
          correct: 1,
          explanation: EX(
            'Measured on 5.9.3: two errors, <code>TS6133: &#39;scratch&#39; is declared but its value is never read.</code> and <code>TS6133: &#39;_ignored&#39; is declared but its value is never read.</code>. The underscored import (A) and the underscored parameter (D) are both silent. ⚠️ The course states the opposite on both counts — that an unused local named <code>_x</code> IS exempt and an unused import named <code>_foo</code> is NOT. On this compiler the exemption covers parameters and import binding names, and does not cover local variables. The practical version: <code>_</code> is for names you are contractually required to declare but do not use — an Express <code>(_req, res)</code>. A local you do not use is just dead code; delete it.',
            'Đo trên 5.9.3: hai lỗi, <code>TS6133: &#39;scratch&#39; is declared but its value is never read.</code> và <code>TS6133: &#39;_ignored&#39; is declared but its value is never read.</code>. Import có gạch dưới (A) và tham số có gạch dưới (D) đều im lặng. ⚠️ Giáo trình nói NGƯỢC ở cả hai vế — rằng biến cục bộ tên <code>_x</code> ĐƯỢC miễn còn import tên <code>_foo</code> thì KHÔNG. Trên trình biên dịch này, phép miễn phủ tham số và tên bind của import, và không phủ biến cục bộ. Bản thực dụng: <code>_</code> dành cho những cái tên bạn buộc phải khai theo hợp đồng mà không dùng tới — kiểu <code>(_req, res)</code> của Express. Còn một biến cục bộ không dùng thì chỉ là mã chết; xoá đi.',
          ),
        }),

        mcq({
          prompt: B(
            'This file is compiled with <code>tsc 5.9.3</code> using <code>--target ES5</code>. Which description of the emitted JavaScript is right?' + code(
              "const msg: string = 'hello';\n" +
              'const shout = (s: string): string => s.toUpperCase();\n' +
              'class Greeter { constructor(public who: string) {} }\n' +
              "console.log(shout(msg), new Greeter('x').who);",
            ),
            'File sau được biên dịch bằng <code>tsc 5.9.3</code> với <code>--target ES5</code>. Mô tả nào về JavaScript sinh ra là ĐÚNG?' + code(
              "const msg: string = 'hello';\n" +
              'const shout = (s: string): string => s.toUpperCase();\n' +
              'class Greeter { constructor(public who: string) {} }\n' +
              "console.log(shout(msg), new Greeter('x').who);",
            ),
          ),
          options: [
            B('Types are erased while syntax stays intact — <code>target</code> only sets which runtime APIs exist', 'Kiểu bị xoá còn cú pháp giữ nguyên — <code>target</code> chỉ quyết định những API nào có lúc chạy'),
            B('No JS is emitted, because <code>public who: string</code> is rejected under an ES5 target', 'Không sinh ra JS nào, vì <code>public who: string</code> bị từ chối dưới target ES5'),
            B('Types are erased, <code>const</code> becomes <code>var</code>, arrows become functions, and <code>class</code> becomes an IIFE', 'Xoá kiểu, <code>const</code> thành <code>var</code>, hàm mũi tên thành biểu thức <code>function</code>, và <code>class</code> thành một IIFE'),
            B('Types are erased and <code>const</code> becomes <code>var</code>, while arrow functions and classes stay as-is', 'Xoá kiểu và đổi <code>const</code> thành <code>var</code>, nhưng hàm mũi tên và <code>class</code> vẫn giữ nguyên'),
          ],
          correct: 2,
          explanation: EX(
            'Compiled on <code>tsc 5.9.3</code> (note that <code>--target ES5</code> was deprecated in TS 6.0 and removed in TS 7.0). The output is <code>var msg = &#39;hello&#39;;</code>, <code>var shout = function (s) { return s.toUpperCase(); };</code>, and <code>var Greeter = /** @class */ (function () { function Greeter(who) { this.who = who; } return Greeter; }());</code>. Those are <code>tsc</code>\'s three jobs on display: type-check, erase types, downlevel syntax. Keep <code>target</code> and <code>lib</code> apart in your head — <code>target</code> decides which SYNTAX is emitted, <code>lib</code> decides which runtime APIs the checker believes exist, and raising <code>target</code> quietly raises the default <code>lib</code> too. <code>lib</code> never polyfills: <code>&quot;lib&quot;: [&quot;ES2023&quot;]</code> makes <code>arr.findLast()</code> type-check and still throws on a runtime that lacks it.',
            'Đã biên dịch trên <code>tsc 5.9.3</code> (lưu ý <code>--target ES5</code> bị deprecate từ TS 6.0 và bị gỡ ở TS 7.0). Kết quả là <code>var msg = &#39;hello&#39;;</code>, <code>var shout = function (s) { return s.toUpperCase(); };</code>, và <code>var Greeter = /** @class */ (function () { function Greeter(who) { this.who = who; } return Greeter; }());</code>. Đó chính là ba việc của <code>tsc</code> bày ra trước mắt: kiểm kiểu, xoá kiểu, hạ cấp cú pháp. Hãy tách <code>target</code> và <code>lib</code> trong đầu — <code>target</code> quyết định CÚ PHÁP nào được sinh ra, <code>lib</code> quyết định bộ kiểm tin là lúc chạy có API nào, và nâng <code>target</code> thì âm thầm nâng luôn <code>lib</code> mặc định. <code>lib</code> không bao giờ vá thiếu: <code>&quot;lib&quot;: [&quot;ES2023&quot;]</code> làm <code>arr.findLast()</code> qua kiểm kiểu và vẫn ném lỗi trên một runtime không có nó.',
          ),
        }),

        mcq({
          prompt: B(
            'Choose TWO flags that <code>&quot;strict&quot;: true</code> turns on for you.',
            'Chọn HAI cờ mà <code>&quot;strict&quot;: true</code> tự bật giúp bạn.',
          ),
          options: [
            B('<code>noImplicitAny</code>', '<code>noImplicitAny</code>'),
            B('<code>noUncheckedIndexedAccess</code>', '<code>noUncheckedIndexedAccess</code>'),
            B('<code>strictNullChecks</code>', '<code>strictNullChecks</code>'),
            B('<code>exactOptionalPropertyTypes</code>', '<code>exactOptionalPropertyTypes</code>'),
          ],
          correct: [0, 2],
          explanation: EX(
            'The <code>strict</code> umbrella covers <code>noImplicitAny</code>, <code>strictNullChecks</code>, <code>strictFunctionTypes</code>, <code>strictBindCallApply</code>, <code>strictPropertyInitialization</code>, <code>noImplicitThis</code>, <code>alwaysStrict</code> and <code>useUnknownInCatchVariables</code> — and, importantly, whatever the next version of TypeScript adds to it, which is the whole reason to use the umbrella instead of listing the flags. <code>noUncheckedIndexedAccess</code> and <code>exactOptionalPropertyTypes</code> are NOT in it; neither are <code>noImplicitReturns</code>, <code>noUnusedLocals</code> or <code>noUnusedParameters</code>. Turn those on at project start — they are painful to retrofit onto a large codebase later.',
            'Cái ô <code>strict</code> phủ <code>noImplicitAny</code>, <code>strictNullChecks</code>, <code>strictFunctionTypes</code>, <code>strictBindCallApply</code>, <code>strictPropertyInitialization</code>, <code>noImplicitThis</code>, <code>alwaysStrict</code> và <code>useUnknownInCatchVariables</code> — và, quan trọng không kém, phủ luôn bất cứ cờ nào phiên bản TypeScript kế tiếp thêm vào, đó chính là lý do dùng cái ô thay vì liệt kê từng cờ. <code>noUncheckedIndexedAccess</code> và <code>exactOptionalPropertyTypes</code> KHÔNG nằm trong đó; <code>noImplicitReturns</code>, <code>noUnusedLocals</code> và <code>noUnusedParameters</code> cũng vậy. Hãy bật chúng ngay từ đầu dự án — về sau nhét vào một kho mã lớn là rất cực.',
          ),
        }),

        // ── Chương 10 — Module & khai báo ───────────────────────────────
        mcq({
          prompt: B(
            'The mistake is in <code>app.ts</code> but the signature lives in <code>math.ts</code>. What happens?' + code(
              '// math.ts\n' +
              'export function add(a: number, b: number): number { return a + b; }\n' +
              'export type Vec2 = { x: number; y: number };\n' +
              '\n' +
              '// app.ts\n' +
              "import { add, type Vec2 } from './math.js';\n" +
              'const v: Vec2 = { x: 1, y: 2 };\n' +
              'const sum: number = add(v.x, v.y);\n' +
              "add(1, 'two');",
            ),
            'Sai sót nằm trong <code>app.ts</code> còn chữ ký hàm thì ở <code>math.ts</code>. Chuyện gì xảy ra?' + code(
              '// math.ts\n' +
              'export function add(a: number, b: number): number { return a + b; }\n' +
              'export type Vec2 = { x: number; y: number };\n' +
              '\n' +
              '// app.ts\n' +
              "import { add, type Vec2 } from './math.js';\n" +
              'const v: Vec2 = { x: 1, y: 2 };\n' +
              'const sum: number = add(v.x, v.y);\n' +
              "add(1, 'two');",
            ),
          ),
          options: [
            B('No error — each file compiles in isolation, so calls are checked only within their own file', 'Không lỗi — mỗi file biên dịch độc lập, nên lời gọi chỉ được kiểm trong phạm vi file đó'),
            B('TS2307 — importing <code>./math.js</code> fails because the source file on disk is named <code>math.ts</code>', 'TS2307 — import <code>./math.js</code> bị lỗi vì file mã nguồn trên đĩa mang tên <code>math.ts</code>'),
            B('TS1361 — inline <code>type Vec2</code> cannot be used in a variable type annotation', 'TS1361 — <code>type Vec2</code> nội dòng không dùng được trong chú thích kiểu biến'),
            B('TS2345 on the last line — types cross modules, so <code>add</code> is checked against <code>math.ts</code>', 'TS2345 ở dòng cuối — kiểu vượt qua ranh giới module để kiểm <code>add</code> với <code>math.ts</code>'),
          ],
          correct: 3,
          explanation: EX(
            'Measured: one error, <code>app.ts(5,8): error TS2345: Argument of type &#39;string&#39; is not assignable to parameter of type &#39;number&#39;.</code>. This is the whole point of modules for a type checker: the exported names are the public API, and every call site anywhere in the program is checked against the declaration. Two details in the snippet that trip people up and are both correct here. The path ends in <code>.js</code> because under NodeNext resolution you reference the compiled output, not the source. And <code>type Vec2</code> inline marks that binding as type-only, so it is guaranteed to vanish from the emitted JavaScript.',
            'Đo được: một lỗi, <code>app.ts(5,8): error TS2345: Argument of type &#39;string&#39; is not assignable to parameter of type &#39;number&#39;.</code>. Đây chính là ý nghĩa của module đối với một bộ kiểm kiểu: các tên được export là API công khai, và mọi chỗ gọi ở bất cứ đâu trong chương trình đều bị đối chiếu với khai báo ấy. Hai chi tiết trong đoạn mã hay làm người ta vấp và ở đây đều đúng cả. Đường dẫn kết thúc bằng <code>.js</code> vì dưới cơ chế phân giải NodeNext bạn tham chiếu tới BẢN BIÊN DỊCH chứ không phải mã nguồn. Và <code>type Vec2</code> nội dòng đánh dấu tên đó là chỉ-kiểu, nên nó chắc chắn biến mất khỏi JavaScript sinh ra.',
          ),
        }),

        mcq({
          prompt: B(
            'What does the compiler say about the last line?' + code(
              "import type { add } from './math.js';\n" +
              '\n' +
              'type F = typeof add;\n' +
              'const g: F = (a, b) => a + b;\n' +
              '\n' +
              'console.log(add(1, 2));',
            ),
            'Trình biên dịch nói gì về dòng cuối?' + code(
              "import type { add } from './math.js';\n" +
              '\n' +
              'type F = typeof add;\n' +
              'const g: F = (a, b) => a + b;\n' +
              '\n' +
              'console.log(add(1, 2));',
            ),
          ),
          options: [
            B(
              'TS1361 — <code>add</code> is type-only via <code>import type</code>, so calling it fails',
              'TS1361 — <code>add</code> là <code>import type</code> nên không thể gọi như một giá trị',
            ),
            B(
              'No error — <code>import type</code> is only a bundler hint, so the function remains callable at runtime',
              'Không lỗi — <code>import type</code> chỉ là gợi ý cho bundler nên hàm vẫn gọi được lúc chạy',
            ),
            B(
              'TS2693 — <code>typeof add</code> on line 3 already consumed the binding as a type and released it',
              'TS2693 — <code>typeof add</code> ở dòng 3 đã tiêu thụ tên đó dưới dạng kiểu rồi giải phóng nó',
            ),
            B(
              'TS2304 "Cannot find name &#39;add&#39;" — a type-only import creates no local binding at all',
              'TS2304 "Cannot find name &#39;add&#39;" — import chỉ-kiểu không hề tạo ra tên nào trong file',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured, verbatim: <code>error TS1361: &#39;add&#39; cannot be used as a value because it was imported using &#39;import type&#39;.</code> The binding exists — line 3 uses it happily in <code>typeof add</code> — it just may never be used as a value. That guarantee is the point: <code>import type</code> is erased with certainty, so it can never drag a module into the runtime bundle. A plain <code>import</code> is only erased when the compiler can see every use was type-only, and that is a whole-file decision — which is how import elision silently removes a module\'s side effects. Import a side-effect module with the bare form, <code>import &#39;./register-hooks&#39;</code>, on its own line.',
            'Đo được, nguyên văn: <code>error TS1361: &#39;add&#39; cannot be used as a value because it was imported using &#39;import type&#39;.</code> Tên đó CÓ tồn tại — dòng 3 dùng nó thoải mái trong <code>typeof add</code> — chỉ là không bao giờ được dùng như một GIÁ TRỊ. Chính bảo đảm đó mới là điểm mấu chốt: <code>import type</code> chắc chắn bị xoá, nên nó không bao giờ kéo được một module vào gói chạy. Một <code>import</code> thường chỉ bị xoá khi trình biên dịch thấy mọi cách dùng đều là chỉ-kiểu, mà đó là quyết định theo TOÀN FILE — và đó là cách phép xoá import âm thầm gỡ mất tác dụng phụ của một module. Import một module vì tác dụng phụ thì dùng dạng trơ, <code>import &#39;./register-hooks&#39;</code>, trên một dòng riêng.',
          ),
        }),

        mcq({
          prompt: B(
            'There is no <code>declare module</code> anywhere, yet the call below is type-checked. Why?' + code(
              '// legacy.js — plain JavaScript, no types\n' +
              'exports.shout = function (s) { return s.toUpperCase(); };\n' +
              '\n' +
              '// legacy.d.ts — sits next to it, same basename\n' +
              'export function shout(s: string): string;\n' +
              '\n' +
              '// use.ts\n' +
              "import { shout } from './legacy.js';\n" +
              'console.log(shout(42));',
            ),
            'Không có <code>declare module</code> ở đâu cả, vậy mà lời gọi dưới đây vẫn được kiểm kiểu. Vì sao?' + code(
              '// legacy.js — JavaScript thuần, không kiểu\n' +
              'exports.shout = function (s) { return s.toUpperCase(); };\n' +
              '\n' +
              '// legacy.d.ts — nằm cạnh nó, cùng tên gốc\n' +
              'export function shout(s: string): string;\n' +
              '\n' +
              '// use.ts\n' +
              "import { shout } from './legacy.js';\n" +
              'console.log(shout(42));',
            ),
          ),
          options: [
            B(
              'It is not checked — importing a <code>.js</code> file always yields <code>any</code> unless <code>allowJs</code> is enabled',
              'Nó không được kiểm — mọi import từ file <code>.js</code> đều mang kiểu <code>any</code> nếu không bật <code>allowJs</code>',
            ),
            B(
              '<code>legacy.d.ts</code> pairs with <code>legacy.js</code> by name, so <code>shout(42)</code> fails with TS2345',
              '<code>legacy.d.ts</code> tự ghép với <code>legacy.js</code> theo tên, nên <code>shout(42)</code> lỗi TS2345',
            ),
            B(
              'The <code>.d.ts</code> shadows <code>legacy.js</code> completely, resolving to an empty module that throws at runtime',
              'File <code>.d.ts</code> che hẳn <code>legacy.js</code>, khiến import trỏ tới module rỗng và ném lỗi lúc chạy',
            ),
            B(
              'It only works for <code>.js</code> paths; sidecar files fail for <code>.ts</code> imports',
              'Chỉ chạy vì đường dẫn kết thúc bằng <code>.js</code>, không khớp với tên gốc',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured: <code>use.ts(2,19): error TS2345: Argument of type &#39;number&#39; is not assignable to parameter of type &#39;string&#39;.</code> — no config, no <code>declare module</code>, just the filename convention. This is the tool for gradually typing your OWN JavaScript files: <code>declare module &#39;name&#39;</code> can only name a package, never a relative path, so a sidecar is the way to attach types to <code>./legacy.js</code>. A <code>.d.ts</code> holds declarations and no implementations — it is a header file, and the real code still comes from the <code>.js</code> at runtime.',
            'Đo được: <code>use.ts(2,19): error TS2345: Argument of type &#39;number&#39; is not assignable to parameter of type &#39;string&#39;.</code> — không cấu hình gì, không <code>declare module</code> nào, chỉ nhờ quy ước trùng tên file. Đây là công cụ để dần dần gõ kiểu cho chính các file JavaScript CỦA BẠN: <code>declare module &#39;name&#39;</code> chỉ đặt tên được cho một gói chứ không bao giờ cho một đường dẫn tương đối, nên khai báo kèm bên là cách gắn kiểu cho <code>./legacy.js</code>. Một file <code>.d.ts</code> chỉ chứa khai báo chứ không có phần cài đặt — nó là một file header, còn mã thật vẫn đến từ file <code>.js</code> lúc chạy.',
          ),
        }),

        mcq({
          prompt: B(
            'What does the compiler report on the last line, and what does the type name in the message tell you?' + code(
              'export {};\n' +
              'declare global {\n' +
              '  interface Window { appVersion: string }\n' +
              '}\n' +
              "window.appVersion = '1.0';\n" +
              'console.log(window.appVresion);',
            ),
            'Trình biên dịch báo gì ở dòng cuối, và tên kiểu trong thông báo cho bạn biết điều gì?' + code(
              'export {};\n' +
              'declare global {\n' +
              '  interface Window { appVersion: string }\n' +
              '}\n' +
              "window.appVersion = '1.0';\n" +
              'console.log(window.appVresion);',
            ),
          ),
          options: [
            B(
              'TS2339 with no suggestion — the augmented member is ignored during global property lookup',
              'TS2339 không kèm gợi ý — thành viên vừa augment không được tính khi tra thuộc tính toàn cục',
            ),
            B(
              'TS2669 — global augmentations need a real export, because <code>export {}</code> does not make a module',
              'TS2669 — augment toàn cục cần một export thật, vì <code>export {}</code> chưa biến file thành module',
            ),
            B(
              'TS2551 suggesting <code>appVersion</code> on <code>Window &amp; typeof globalThis</code> — the augmentation merged into <code>Window</code>',
              'TS2551 gợi ý <code>appVersion</code> trên <code>Window &amp; typeof globalThis</code> — khai báo đã hợp nhất vào <code>Window</code>',
            ),
            B(
              'No error — <code>declare global</code> replaces built-in <code>Window</code>, allowing any property access',
              'Không lỗi — <code>declare global</code> thay thế hẳn <code>Window</code>, nên đọc thuộc tính nào cũng được',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Measured (with <code>--lib ES2022,DOM</code>): <code>error TS2551: Property &#39;appVresion&#39; does not exist on type &#39;Window &amp; typeof globalThis&#39;. Did you mean &#39;appVersion&#39;?</code>. The <code>&amp; typeof globalThis</code> in the message is the tell: your declaration did not replace anything, it MERGED into the existing interface, using the same declaration-merging mechanism from chapter 4 — deliberately this time. The <code>export {}</code> is required because <code>declare global</code> is only legal inside a module. Three conditions have to hold for any augmentation to work: the target must be an <code>interface</code> (a <code>type</code> alias cannot be merged into), the file must be inside the program\'s <code>include</code>, and the member you add must be honest — declare <code>user?: User</code> on Express\'s <code>Request</code>, never <code>user: User</code>.',
            'Đo được (với <code>--lib ES2022,DOM</code>): <code>error TS2551: Property &#39;appVresion&#39; does not exist on type &#39;Window &amp; typeof globalThis&#39;. Did you mean &#39;appVersion&#39;?</code>. Cụm <code>&amp; typeof globalThis</code> trong thông báo là dấu hiệu: khai báo của bạn không thay thế cái gì cả, nó HỢP NHẤT vào interface đang có, dùng đúng cơ chế declaration merging của chương 4 — lần này là cố ý. Dòng <code>export {}</code> là bắt buộc vì <code>declare global</code> chỉ hợp lệ bên trong một module. Ba điều kiện phải đúng thì augmentation mới ăn: đích phải là một <code>interface</code> (không hợp nhất được vào một <code>type</code> alias), file phải nằm trong <code>include</code> của chương trình, và thành viên bạn thêm vào phải TRUNG THỰC — hãy khai <code>user?: User</code> trên <code>Request</code> của Express, đừng bao giờ khai <code>user: User</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'A plain-JavaScript package <code>slug-util</code> IS installed in <code>node_modules</code> (with no bundled <code>.d.ts</code> files), and the project compiles under <code>--strict</code>. What is the error, and what is the usual one-line fix?' + code(
              "import slugify from 'slug-util';\n" +
              "console.log(slugify('Hello World'));",
            ),
            'Gói JavaScript thuần <code>slug-util</code> ĐÃ cài trong <code>node_modules</code> (không kèm file <code>.d.ts</code> nào), và dự án biên dịch dưới <code>--strict</code>. Lỗi là gì, và cách sửa một dòng thông thường là gì?' + code(
              "import slugify from 'slug-util';\n" +
              "console.log(slugify('Hello World'));",
            ),
          ),
          options: [
            B(
              'TS2792 "Cannot find module" — fix it by setting <code>moduleResolution</code> to <code>nodenext</code> in tsconfig',
              'TS2792 "Cannot find module" — sửa bằng cách đặt <code>moduleResolution</code> thành <code>nodenext</code> trong tsconfig',
            ),
            B(
              'TS2613 about a missing default export — fix it by enabling <code>esModuleInterop</code>',
              'TS2613 do thiếu default export — sửa bằng cách bật cờ <code>esModuleInterop</code>',
            ),
            B(
              'TS2307 "Cannot find module &#39;slug-util&#39;" — reinstall the package so TypeScript sees it on disk',
              'TS2307 "Cannot find module &#39;slug-util&#39;" — cài lại gói để TypeScript tìm thấy trên đĩa',
            ),
            B(
              'TS7016 (no declaration file found, implicit <code>any</code>) — install <code>npm i -D @types/slug-util</code>',
              'TS7016 (không thấy file khai báo, <code>any</code> ngầm) — cài <code>npm i -D @types/slug-util</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'When a plain-JS package IS present in <code>node_modules</code> but has no declaration files, <code>--strict</code> (specifically <code>noImplicitAny</code>) reports <code>TS7016: Could not find a declaration file for module &#39;slug-util&#39;. &#39;…&#39; implicitly has an &#39;any&#39; type.</code> — by contrast, <code>TS2307</code> appears when the module itself cannot be found at all. TypeScript looks for types in a fixed order: the package\'s own bundled declarations (its <code>types</code> field or <code>exports</code> map), then <code>index.d.ts</code> beside the entry file, then <code>node_modules/@types/&lt;name&gt;</code>. Installing the DefinitelyTyped package (<code>npm i -D @types/slug-util</code>) supplies the third place with no extra config. If no <code>@types</code> package exists, fall back to a hand-written <code>declare module &#39;slug-util&#39;</code> shim — and remember that <code>@types</code> is versioned separately from the runtime library.',
            'Khi một gói JavaScript thuần ĐÃ nằm trong <code>node_modules</code> nhưng không có file khai báo kiểu, <code>--strict</code> (cụ thể là <code>noImplicitAny</code>) báo <code>TS7016: Could not find a declaration file for module &#39;slug-util&#39;. &#39;…&#39; implicitly has an &#39;any&#39; type.</code> — ngược lại, <code>TS2307</code> chỉ xuất hiện khi bản thân module không được tìm thấy. TypeScript tìm kiểu theo thứ tự cố định: khai báo đi kèm gói (trường <code>types</code> hoặc bản đồ <code>exports</code>), rồi <code>index.d.ts</code> cạnh file chính, rồi <code>node_modules/@types/&lt;tên&gt;</code>. Cài gói DefinitelyTyped (<code>npm i -D @types/slug-util</code>) sẽ bổ sung vào vị trí thứ ba mà không cần cấu hình thêm. Nếu không có gói <code>@types</code> nào, hãy viết tay một shim <code>declare module &#39;slug-util&#39;</code> — và nhớ rằng <code>@types</code> được đánh phiên bản riêng với thư viện lúc chạy.',
          ),
        }),

        // ── Chương 11 — Backend Node/Express có kiểu ────────────────────
        mcq({
          prompt: B(
            'One of the two <code>res.data.id</code> reads is an error. Which, and what makes the union work?' + code(
              'type ApiResponse<T> =\n' +
              '  | { ok: true; data: T }\n' +
              '  | { ok: false; error: string };\n' +
              '\n' +
              'interface User { id: number }\n' +
              '\n' +
              'function render(res: ApiResponse<User>): string {\n' +
              '  if (res.ok) return String(res.data.id);   // A\n' +
              '  return String(res.data.id);               // B\n' +
              '}',
            ),
            'Một trong hai phép đọc <code>res.data.id</code> là lỗi. Cái nào, và điều gì khiến union này hoạt động?' + code(
              'type ApiResponse<T> =\n' +
              '  | { ok: true; data: T }\n' +
              '  | { ok: false; error: string };\n' +
              '\n' +
              'interface User { id: number }\n' +
              '\n' +
              'function render(res: ApiResponse<User>): string {\n' +
              '  if (res.ok) return String(res.data.id);   // A\n' +
              '  return String(res.data.id);               // B\n' +
              '}',
            ),
          ),
          options: [
            B(
              'Line B (TS2339) — literal <code>true</code>/<code>false</code> on <code>ok</code> lets <code>if (res.ok)</code> narrow the union',
              'Dòng B (TS2339) — literal <code>true</code>/<code>false</code> ở <code>ok</code> giúp <code>if (res.ok)</code> thu hẹp union',
            ),
            B(
              'Line A — narrowing on a boolean discriminant is unsupported; you must write <code>res.ok === true</code>',
              'Dòng A — không hỗ trợ thu hẹp trên trường phân biệt boolean; phải viết rõ <code>res.ok === true</code>',
            ),
            B(
              'Neither — declaring <code>data</code> on one branch of a union is enough for TypeScript to allow reads',
              'Không dòng nào — chỉ cần một nhánh union khai báo <code>data</code> là đủ để TypeScript cho phép đọc',
            ),
            B(
              'Line B, with TS18048 "&#39;res.data&#39; is possibly &#39;undefined&#39;" instead of a missing-property error',
              'Dòng B, nhưng ra TS18048 "&#39;res.data&#39; is possibly &#39;undefined&#39;" thay vì lỗi thiếu thuộc tính',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured: one error, <code>TS2339: Property &#39;data&#39; does not exist on type &#39;{ ok: false; error: string; }&#39;.</code> on line B. This is chapter 5\'s discriminated union doing load-bearing work across the wire. The detail that makes it function is easy to lose: <code>ok</code> is typed as the LITERAL <code>true</code> on one variant and the literal <code>false</code> on the other. Declare it <code>ok: boolean</code> on both and everything still compiles, the <code>if</code> narrows nothing, and <code>res.data</code> becomes an error inside the success branch — pointing at your access rather than at the declaration that caused it. The envelope also makes "an error that carries data" unrepresentable, which is the real win: the client cannot forget to handle failure.',
            'Đo được: một lỗi, <code>TS2339: Property &#39;data&#39; does not exist on type &#39;{ ok: false; error: string; }&#39;.</code> ở dòng B. Đây là union có trường phân biệt của chương 5 đang gánh việc thật, xuyên qua đường truyền. Chi tiết khiến nó chạy được thì rất dễ tuột: <code>ok</code> mang kiểu LITERAL <code>true</code> ở một biến thể và literal <code>false</code> ở biến thể kia. Khai nó là <code>ok: boolean</code> ở cả hai thì mọi thứ vẫn biên dịch, cái <code>if</code> chẳng thu hẹp gì, và <code>res.data</code> trở thành lỗi ngay trong nhánh THÀNH CÔNG — chỉ vào chỗ bạn truy cập chứ không phải chỗ khai báo đã gây ra nó. Cái phong bì này còn khiến "lỗi mà vẫn có data" trở thành không biểu diễn được, và đó mới là cái lợi thật: phía client không thể quên xử lý nhánh thất bại.',
          ),
        }),

        mcq({
          prompt: B(
            'What does <code>public statusCode: number</code> in the constructor do, and what is the error?' + code(
              'class AppError extends Error {\n' +
              '  constructor(public statusCode: number, message: string) {\n' +
              '    super(message);\n' +
              '  }\n' +
              '}\n' +
              "const e = new AppError(500, 'Boom');\n" +
              'const s: string = e.statusCode;',
            ),
            '<code>public statusCode: number</code> trong hàm khởi tạo làm gì, và lỗi là gì?' + code(
              'class AppError extends Error {\n' +
              '  constructor(public statusCode: number, message: string) {\n' +
              '    super(message);\n' +
              '  }\n' +
              '}\n' +
              "const e = new AppError(500, 'Boom');\n" +
              'const s: string = e.statusCode;',
            ),
          ),
          options: [
            B(
              'It only sets visibility; without a separate field declaration and assignment, <code>e.statusCode</code> is TS2339',
              'Nó chỉ đặt phạm vi truy cập; không khai và gán trường riêng thì <code>e.statusCode</code> báo TS2339',
            ),
            B(
              'A parameter property declares and assigns <code>statusCode: number</code>, so the last line is TS2322',
              'Parameter property vừa khai vừa gán <code>statusCode: number</code>, nên dòng cuối lỗi TS2322',
            ),
            B(
              'It makes the field optional too, so <code>e.statusCode</code> is <code>number | undefined</code> (TS18048)',
              'Nó làm trường thành tuỳ chọn, nên <code>e.statusCode</code> là <code>number | undefined</code> (TS18048)',
            ),
            B(
              'Nothing — <code>public</code> is the default on constructor parameters, and <code>number</code> widens to <code>string</code>',
              'Không có tác dụng — <code>public</code> là mặc định ở hàm khởi tạo, còn <code>number</code> tự nới thành <code>string</code>',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured: <code>error TS2322: Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> on the last line — which proves <code>e.statusCode</code> really is a typed <code>number</code> on the instance. A parameter property is TypeScript\'s shorthand for "declare this field and assign the argument to it", and it is what lets a central error middleware read <code>err.statusCode</code> with confidence instead of <code>(err as any).statusCode</code>. One practical caveat: a parameter property is NOT erasable syntax — <code>node file.ts</code> and other type-strippers reject it outright, so a codebase that runs <code>.ts</code> directly has to declare the field the long way.',
            'Đo được: <code>error TS2322: Type &#39;number&#39; is not assignable to type &#39;string&#39;.</code> ở dòng cuối — điều đó chứng minh <code>e.statusCode</code> đúng là một <code>number</code> có kiểu trên đối tượng. Parameter property là cách viết tắt của TypeScript cho "khai trường này rồi gán đối số vào nó", và chính nó cho phép một middleware xử lý lỗi trung tâm đọc <code>err.statusCode</code> một cách chắc chắn thay vì <code>(err as any).statusCode</code>. Một lưu ý thực tế: parameter property KHÔNG phải cú pháp xoá được — <code>node file.ts</code> và các bộ xoá kiểu khác từ chối thẳng, nên kho mã nào chạy thẳng <code>.ts</code> thì phải khai trường theo cách dài.',
          ),
        }),

        mcq({
          prompt: B(
            'What does the compiler say, and why is this signature better than one that throws on a miss?' + code(
              'interface User { id: number; name: string }\n' +
              '\n' +
              'async function findUser(id: number): Promise<User | null> {\n' +
              "  return id === 1 ? { id, name: 'Ada' } : null;\n" +
              '}\n' +
              '\n' +
              'async function run() {\n' +
              '  const u = await findUser(1);\n' +
              '  console.log(u.name);\n' +
              '}',
            ),
            'Trình biên dịch nói gì, và vì sao chữ ký này tốt hơn một chữ ký ném lỗi khi không tìm thấy?' + code(
              'interface User { id: number; name: string }\n' +
              '\n' +
              'async function findUser(id: number): Promise<User | null> {\n' +
              "  return id === 1 ? { id, name: 'Ada' } : null;\n" +
              '}\n' +
              '\n' +
              'async function run() {\n' +
              '  const u = await findUser(1);\n' +
              '  console.log(u.name);\n' +
              '}',
            ),
          ),
          options: [
            B(
              'TS2339 — <code>await</code> unwraps only the <code>User</code> branch, leaving <code>name</code> missing on the <code>null</code> arm',
              'TS2339 — <code>await</code> chỉ bóc riêng nhánh <code>User</code>, khiến <code>name</code> bị thiếu ở nhánh <code>null</code>',
            ),
            B(
              'No error — passing literal <code>1</code> lets the compiler prove <code>findUser(1)</code> returns a <code>User</code>',
              'Không lỗi — truyền literal <code>1</code> giúp trình biên dịch chứng minh kết quả là một <code>User</code>',
            ),
            B(
              'TS18047 — <code>u</code> may be <code>null</code>, forcing callers to handle the missing-user case',
              'TS18047 — <code>u</code> có thể <code>null</code>, buộc người gọi phải xử lý ca không tìm thấy',
            ),
            B(
              'TS2571 — every awaited <code>Promise</code> resolves to <code>unknown</code> until checked by a type guard',
              'TS2571 — mọi <code>Promise</code> sau khi <code>await</code> đều trả <code>unknown</code> cho tới khi kiểm bằng type guard',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Measured: <code>error TS18047: &#39;u&#39; is possibly &#39;null&#39;.</code>. After <code>await</code>, <code>u</code> is <code>User | null</code>, and <code>strictNullChecks</code> refuses the property read until the miss is narrowed away — <code>if (!u) return res.status(404).json(…)</code>. Notice what the alternative costs: a service declared <code>Promise&lt;User&gt;</code> that throws when the row is absent loses this entirely. The type now claims a user always comes back, every caller believes it, and the "not found" case travels as an exception that nothing in the signature mentions. The <code>| null</code> is not noise; it is the missing case made impossible to forget.',
            'Đo được: <code>error TS18047: &#39;u&#39; is possibly &#39;null&#39;.</code>. Sau <code>await</code>, <code>u</code> là <code>User | null</code>, và <code>strictNullChecks</code> từ chối phép đọc thuộc tính cho tới khi nhánh không-tìm-thấy được thu hẹp đi — <code>if (!u) return res.status(404).json(…)</code>. Hãy để ý cái giá của lựa chọn kia: một service khai <code>Promise&lt;User&gt;</code> rồi ném lỗi khi không có bản ghi sẽ mất sạch điều này. Kiểu giờ khẳng định lúc nào cũng có user trả về, mọi người gọi đều tin, còn trường hợp "không tìm thấy" thì đi lại dưới dạng một ngoại lệ mà chữ ký hàm không hề nhắc tới. Cái <code>| null</code> không phải nhiễu; nó là trường hợp thiếu được làm cho không thể quên.',
          ),
        }),

        mcq({
          prompt: B(
            'Under <code>--strict</code>, what does the compiler report here?' + code(
              'declare class AppError extends Error {\n' +
              '  constructor(statusCode: number, message: string);\n' +
              '}\n' +
              '\n' +
              'function handle(): string {\n' +
              "  try { throw new AppError(400, 'bad'); }\n" +
              '  catch (e) { return e.message; }\n' +
              '}',
            ),
            'Dưới <code>--strict</code>, trình biên dịch báo gì ở đây?' + code(
              'declare class AppError extends Error {\n' +
              '  constructor(statusCode: number, message: string);\n' +
              '}\n' +
              '\n' +
              'function handle(): string {\n' +
              "  try { throw new AppError(400, 'bad'); }\n" +
              '  catch (e) { return e.message; }\n' +
              '}',
            ),
          ),
          options: [
            B(
              'No error — the compiler traces the <code>throw</code> in the <code>try</code> block and infers <code>e</code> as <code>AppError</code>',
              'Không lỗi — trình biên dịch lần theo lệnh <code>throw</code> trong <code>try</code> và suy ra <code>e</code> là <code>AppError</code>',
            ),
            B(
              'TS2571 "Object is of type &#39;unknown&#39;" — the intended fix is annotating <code>catch (e: any)</code>',
              'TS2571 "Object is of type &#39;unknown&#39;" — cách sửa chuẩn là chú thích <code>catch (e: any)</code>',
            ),
            B(
              'TS7006 — catch variables need an explicit annotation like any parameter',
              'TS7006 — biến catch cần chú thích kiểu tường minh như mọi tham số khác',
            ),
            B(
              'TS18046 — <code>e</code> is <code>unknown</code> because anything can be thrown, so narrow before reading <code>.message</code>',
              'TS18046 — <code>e</code> là <code>unknown</code> vì có thể ném bất cứ gì, nên phải thu hẹp trước khi đọc <code>.message</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Measured: <code>error TS18046: &#39;e&#39; is of type &#39;unknown&#39;.</code>. The flag is <code>useUnknownInCatchVariables</code>, part of <code>strict</code>, and it is telling the truth: JavaScript lets you <code>throw</code> a string, a number, <code>undefined</code>, or a library\'s non-<code>Error</code> rejection value, so the compiler cannot promise you an <code>Error</code>. Writing <code>catch (e: any)</code> makes the red line vanish and, on the day something throws a string, sends <code>{&quot;error&quot;: undefined}</code> with a 500 and no clue what happened. Narrow in order: your own <code>e instanceof AppError</code> first, then <code>e instanceof Error</code>, then a final fallback that stringifies the unknown value so the log still carries something.',
            'Đo được: <code>error TS18046: &#39;e&#39; is of type &#39;unknown&#39;.</code>. Cờ gây ra nó là <code>useUnknownInCatchVariables</code>, nằm trong <code>strict</code>, và nó đang nói thật: JavaScript cho phép <code>throw</code> một chuỗi, một số, <code>undefined</code>, hay một giá trị reject không phải <code>Error</code> của thư viện nào đó — nên trình biên dịch không thể hứa với bạn rằng đó là một <code>Error</code>. Viết <code>catch (e: any)</code> thì gạch đỏ biến mất, và tới hôm có thứ gì đó ném ra một chuỗi, hệ thống gửi về <code>{&quot;error&quot;: undefined}</code> kèm mã 500 mà chẳng có manh mối nào. Hãy thu hẹp theo thứ tự: <code>e instanceof AppError</code> của chính bạn trước, rồi <code>e instanceof Error</code>, rồi một nhánh dự phòng cuối cùng chuyển giá trị lạ thành chuỗi để log vẫn còn giữ được cái gì đó.',
          ),
        }),

        mcq({
          prompt: B(
            'Compiled against Express 4 (<code>@types/express</code> 4.x), this file reports errors on A and B but NOT on C. Why is C dangerous at runtime?' + code(
              "import { RequestHandler } from 'express';\n" +
              'interface Params { id: string }\n' +
              'interface User { id: number; name: string }\n' +
              '\n' +
              'const getUser: RequestHandler<Params, User> = (req, res) => {\n' +
              '  const wrong: number = req.params.id;   // A\n' +
              '  res.json({ id: 1 });                   // B\n' +
              '};\n' +
              '\n' +
              'const boom: RequestHandler = async (req, res) => {   // C\n' +
              '  await Promise.resolve();\n' +
              "  throw new Error('after an await');\n" +
              '};',
            ),
            'Biên dịch với Express 4 (<code>@types/express</code> 4.x), file này báo lỗi ở A và B nhưng KHÔNG báo ở C. Vì sao C lại nguy hiểm lúc chạy?' + code(
              "import { RequestHandler } from 'express';\n" +
              'interface Params { id: string }\n' +
              'interface User { id: number; name: string }\n' +
              '\n' +
              'const getUser: RequestHandler<Params, User> = (req, res) => {\n' +
              '  const wrong: number = req.params.id;   // A\n' +
              '  res.json({ id: 1 });                   // B\n' +
              '};\n' +
              '\n' +
              'const boom: RequestHandler = async (req, res) => {   // C\n' +
              '  await Promise.resolve();\n' +
              "  throw new Error('after an await');\n" +
              '};',
            ),
          ),
          options: [
            B(
              'C is checked lazily: an <code>async</code> handler body is only type-checked once mounted on a route',
              'C được kiểm muộn: thân handler <code>async</code> chỉ được kiểm kiểu khi thật sự gắn vào một route',
            ),
            B(
              'C is safe: Express awaits every handler and forwards rejections to error middleware in all versions',
              'C an toàn: Express await mọi handler và tự chuyển lỗi reject tới middleware lỗi ở mọi phiên bản',
            ),
            B(
              'C would fail only under <code>strictFunctionTypes</code>, a flag that <code>strict</code> does not enable',
              'C chỉ lỗi dưới <code>strictFunctionTypes</code>, một cờ mà <code>strict</code> không tự bật',
            ),
            B(
              '<code>RequestHandler</code> accepts the returned <code>Promise</code>, while Express 4 ignores it so rejections skip error middleware',
              '<code>RequestHandler</code> chấp nhận <code>Promise</code> trả ra, còn Express 4 bỏ mặc nên lỗi reject không tới middleware lỗi',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Against Express 4 (<code>@types/express</code> 4.x), there are two compile errors — <code>TS2322: Type &#39;string&#39; is not assignable to type &#39;number&#39;</code> on A (URL params are always strings, even <code>/users/42</code>), and <code>TS2345 … Property &#39;name&#39; is missing in type &#39;{ id: number; }&#39; but required in type &#39;User&#39;</code> on B (<code>Response&lt;User&gt;</code> is a real contract for what your handler sends). C compiles quietly because <code>RequestHandler</code>\'s return type permits functions returning a <code>Promise</code> — yet Express 4\'s runtime ignores returned promises, so a rejection after <code>await</code> bypasses your error middleware, leaving the request hanging or triggering an unhandled rejection. Wrap async handlers (<code>Promise.resolve(h(req, res, next)).catch(next)</code>) or upgrade to Express 5, which automatically forwards rejected promises to error middleware.',
            'Với Express 4 (<code>@types/express</code> 4.x), có đúng hai lỗi biên dịch — <code>TS2322: Type &#39;string&#39; is not assignable to type &#39;number&#39;</code> ở A (tham số URL luôn là chuỗi, kể cả <code>/users/42</code>), và <code>TS2345 … Property &#39;name&#39; is missing in type &#39;{ id: number; }&#39; but required in type &#39;User&#39;</code> ở B (<code>Response&lt;User&gt;</code> là hợp đồng thật cho dữ liệu handler gửi về). C biên dịch im lặng vì kiểu trả về của <code>RequestHandler</code> chấp nhận hàm trả về <code>Promise</code> — nhưng runtime của Express 4 bỏ mặc promise trả ra, nên lỗi reject sau <code>await</code> bỏ qua middleware xử lý lỗi, khiến request bị treo hoặc gây unhandled rejection. Hãy bọc handler async (<code>Promise.resolve(h(req, res, next)).catch(next)</code>) hoặc nâng cấp lên Express 5, phiên bản tự động chuyển promise bị reject tới middleware xử lý lỗi.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Three generic helpers that keep the key (chapters 6 + 8).</b> Write three functions whose type parameters actually relate an input to an output. None of them may use <code>any</code>, and none may take the key as a plain <code>string</code>.</p>' +
            '<ul>' +
            '<li><code>pluck&lt;T, K extends keyof T&gt;(rows, key): T[K][]</code> — the value at <code>key</code> for every row, in order.</li>' +
            '<li><code>pickFields&lt;T, K extends keyof T&gt;(row, keys): Pick&lt;T, K&gt;</code> — a new object carrying only the named keys, in the order they were given.</li>' +
            '<li><code>indexBy&lt;T, K extends keyof T&gt;(rows, key): Record&lt;string, T[]&gt;</code> — group the rows by <code>String(row[key])</code>, each bucket keeping the original order.</li>' +
            '</ul>' +
            '<p>The constraint <code>K extends keyof T</code> is the point of the question: with it, <code>pluck(NOTES, &quot;titel&quot;)</code> is a compile error and <code>pluck(NOTES, &quot;words&quot;)</code> returns <code>number[]</code> rather than a union of every field type. Keep the given data and printing block exactly as they are, and do not install anything.</p>',

            '<p><b>Câu 31 — Ba hàm generic biết giữ lại khoá (chương 6 + 8).</b> Viết ba hàm mà tham số kiểu THẬT SỰ nối một đầu vào với một đầu ra. Không hàm nào được dùng <code>any</code>, và không hàm nào được nhận khoá dưới dạng <code>string</code> trơn.</p>' +
            '<ul>' +
            '<li><code>pluck&lt;T, K extends keyof T&gt;(rows, key): T[K][]</code> — giá trị tại <code>key</code> của từng hàng, đúng thứ tự.</li>' +
            '<li><code>pickFields&lt;T, K extends keyof T&gt;(row, keys): Pick&lt;T, K&gt;</code> — một object mới chỉ mang những khoá được nêu, theo thứ tự đã nêu.</li>' +
            '<li><code>indexBy&lt;T, K extends keyof T&gt;(rows, key): Record&lt;string, T[]&gt;</code> — gom nhóm các hàng theo <code>String(row[key])</code>, mỗi nhóm giữ nguyên thứ tự ban đầu.</li>' +
            '</ul>' +
            '<p>Ràng buộc <code>K extends keyof T</code> chính là điểm của câu hỏi: có nó thì <code>pluck(NOTES, &quot;titel&quot;)</code> là lỗi biên dịch, còn <code>pluck(NOTES, &quot;words&quot;)</code> trả về <code>number[]</code> chứ không phải union của mọi kiểu trường. Giữ nguyên phần dữ liệu và khối in kết quả cho sẵn, và không cài thêm thư viện nào.</p>',
          ),
          language: 'typescript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'interface Note {\n' +
            '  id: number;\n' +
            '  title: string;\n' +
            "  status: 'draft' | 'published';\n" +
            '  words: number;\n' +
            '}\n' +
            'const NOTES: readonly Note[] = [\n' +
            "  { id: 3, title: 'Generics',     status: 'published', words: 900 },\n" +
            "  { id: 1, title: 'Narrowing',    status: 'draft',     words: 120 },\n" +
            "  { id: 2, title: 'Mapped types', status: 'published', words: 450 },\n" +
            "  { id: 4, title: 'tsconfig',     status: 'draft',     words: 120 },\n" +
            '];\n' +
            '\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function pluck<T, K extends keyof T>(rows: readonly T[], key: K): T[K][] {\n' +
            '  // TODO\n' +
            '}\n' +
            '\n' +
            'function pickFields<T, K extends keyof T>(row: T, keys: readonly K[]): Pick<T, K> {\n' +
            '  // TODO\n' +
            '}\n' +
            '\n' +
            'function indexBy<T, K extends keyof T>(rows: readonly T[], key: K): Record<string, T[]> {\n' +
            '  // TODO\n' +
            '}\n' +
            '\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            "console.log(JSON.stringify(pluck(NOTES, 'id')));\n" +
            "console.log(JSON.stringify(pluck(NOTES, 'title')));\n" +
            "console.log(JSON.stringify(pickFields(NOTES[0], ['id', 'title'])));\n" +
            "console.log(JSON.stringify(pickFields(NOTES[1], ['status'])));\n" +
            "const byStatus = indexBy(NOTES, 'status');\n" +
            'console.log(JSON.stringify(Object.keys(byStatus).sort()));\n' +
            "console.log(JSON.stringify(pluck(byStatus.draft, 'id')));\n" +
            "console.log(JSON.stringify(Object.keys(indexBy(NOTES, 'words')).sort()));\n",
          expectedOutput:
            '[3,1,2,4]\n' +
            '["Generics","Narrowing","Mapped types","tsconfig"]\n' +
            '{"id":3,"title":"Generics"}\n' +
            '{"status":"draft"}\n' +
            '["draft","published"]\n' +
            '[1,4]\n' +
            '["120","450","900"]',
          sampleSolution:
            'function pluck<T, K extends keyof T>(rows: readonly T[], key: K): T[K][] {\n' +
            '  return rows.map((row) => row[key]);\n' +
            '}\n' +
            '\n' +
            'function pickFields<T, K extends keyof T>(row: T, keys: readonly K[]): Pick<T, K> {\n' +
            '  // `as` một lần ở đây là cái giá của việc dựng dần một object rỗng;\n' +
            '  // mọi phép ghi bên dưới vẫn được kiểm nhờ K extends keyof T.\n' +
            '  const out = {} as Pick<T, K>;\n' +
            '  for (const k of keys) out[k] = row[k];\n' +
            '  return out;\n' +
            '}\n' +
            '\n' +
            'function indexBy<T, K extends keyof T>(rows: readonly T[], key: K): Record<string, T[]> {\n' +
            '  const out: Record<string, T[]> = {};\n' +
            '  for (const row of rows) {\n' +
            '    const bucket = String(row[key]);\n' +
            '    if (out[bucket] === undefined) out[bucket] = [];\n' +
            '    out[bucket].push(row);\n' +
            '  }\n' +
            '  return out;\n' +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — Parse the environment once, at the boundary (chapters 5 + 8 + 11).</b> <code>process.env</code> is <code>Record&lt;string, string | undefined&gt;</code>: every value is text and every read may be missing. Implement <code>loadConfig(env)</code>, which turns that into a fully-typed <code>AppConfig</code> — or into a list of everything wrong with it.</p>' +
            '<ul>' +
            '<li><code>PORT</code> — required. <code>Number(...)</code> must be an integer in 1…65535. Missing → <code>&quot;PORT: missing&quot;</code>; present but bad → <code>&quot;PORT: not a port number (&lt;raw&gt;)&quot;</code>.</li>' +
            '<li><code>NODE_ENV</code> — required, and one of <code>dev</code> / <code>prod</code>. Missing → <code>&quot;NODE_ENV: missing&quot;</code>; wrong value → <code>&quot;NODE_ENV: not one of dev/prod (&lt;raw&gt;)&quot;</code>.</li>' +
            '<li><code>LOG_LEVEL</code> — optional, defaults to <code>&quot;info&quot;</code>. If present it must be <code>info</code> or <code>debug</code>; otherwise <code>&quot;LOG_LEVEL: not one of info/debug (&lt;raw&gt;)&quot;</code>.</li>' +
            '<li><code>FLAGS</code> — optional, defaults to <code>[]</code>. Split on commas, trim each piece, drop the empty ones. Never an error.</li>' +
            '</ul>' +
            '<p>Collect <b>every</b> problem, in the order the fields are listed above — do not stop at the first. Return <code>{ ok: false, errors }</code> if the list is non-empty, otherwise <code>{ ok: true, config }</code> with the properties in the order <code>port</code>, <code>nodeEnv</code>, <code>logLevel</code>, <code>flags</code>. Keep the given types, data and printing loop exactly as they are, and do not install anything.</p>',

            '<p><b>Câu 32 — Đọc biến môi trường một lần, ngay tại ranh giới (chương 5 + 8 + 11).</b> <code>process.env</code> là <code>Record&lt;string, string | undefined&gt;</code>: mọi giá trị đều là chữ và mọi phép đọc đều có thể thiếu. Hãy cài đặt <code>loadConfig(env)</code> để biến nó thành một <code>AppConfig</code> có kiểu đầy đủ — hoặc thành danh sách mọi thứ đang sai.</p>' +
            '<ul>' +
            '<li><code>PORT</code> — bắt buộc. <code>Number(...)</code> phải là số nguyên trong 1…65535. Thiếu → <code>&quot;PORT: missing&quot;</code>; có mà sai → <code>&quot;PORT: not a port number (&lt;giá trị thô&gt;)&quot;</code>.</li>' +
            '<li><code>NODE_ENV</code> — bắt buộc, và phải là <code>dev</code> hoặc <code>prod</code>. Thiếu → <code>&quot;NODE_ENV: missing&quot;</code>; sai giá trị → <code>&quot;NODE_ENV: not one of dev/prod (&lt;giá trị thô&gt;)&quot;</code>.</li>' +
            '<li><code>LOG_LEVEL</code> — tuỳ chọn, mặc định <code>&quot;info&quot;</code>. Nếu có thì phải là <code>info</code> hoặc <code>debug</code>; không thì <code>&quot;LOG_LEVEL: not one of info/debug (&lt;giá trị thô&gt;)&quot;</code>.</li>' +
            '<li><code>FLAGS</code> — tuỳ chọn, mặc định <code>[]</code>. Tách theo dấu phẩy, cắt khoảng trắng từng mẩu, bỏ các mẩu rỗng. Không bao giờ là lỗi.</li>' +
            '</ul>' +
            '<p>Gom <b>mọi</b> lỗi, theo đúng thứ tự các trường liệt kê ở trên — đừng dừng ở lỗi đầu tiên. Trả về <code>{ ok: false, errors }</code> nếu danh sách khác rỗng, ngược lại trả <code>{ ok: true, config }</code> với các thuộc tính theo thứ tự <code>port</code>, <code>nodeEnv</code>, <code>logLevel</code>, <code>flags</code>. Giữ nguyên phần kiểu, dữ liệu và vòng lặp in kết quả cho sẵn, và không cài thêm thư viện nào.</p>',
          ),
          language: 'typescript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'interface AppConfig {\n' +
            '  port: number;\n' +
            "  nodeEnv: 'dev' | 'prod';\n" +
            "  logLevel: 'info' | 'debug';\n" +
            '  flags: readonly string[];\n' +
            '}\n' +
            'type ConfigResult =\n' +
            '  | { ok: true; config: AppConfig }\n' +
            '  | { ok: false; errors: readonly string[] };\n' +
            '\n' +
            'type Env = Readonly<Record<string, string | undefined>>;\n' +
            '\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function loadConfig(env: Env): ConfigResult {\n' +
            '  // TODO\n' +
            '}\n' +
            '\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const CASES: Env[] = [\n' +
            "  { PORT: '3000', NODE_ENV: 'prod' },\n" +
            "  { PORT: '3000', NODE_ENV: 'dev', LOG_LEVEL: 'debug', FLAGS: ' a , b ,, c ' },\n" +
            "  { PORT: '0', NODE_ENV: 'prod' },\n" +
            "  { PORT: '80.5', NODE_ENV: 'staging' },\n" +
            '  {},\n' +
            "  { PORT: '8080', NODE_ENV: 'dev', LOG_LEVEL: 'trace', FLAGS: '' },\n" +
            '];\n' +
            'for (const env of CASES) console.log(JSON.stringify(loadConfig(env)));\n',
          expectedOutput:
            '{"ok":true,"config":{"port":3000,"nodeEnv":"prod","logLevel":"info","flags":[]}}\n' +
            '{"ok":true,"config":{"port":3000,"nodeEnv":"dev","logLevel":"debug","flags":["a","b","c"]}}\n' +
            '{"ok":false,"errors":["PORT: not a port number (0)"]}\n' +
            '{"ok":false,"errors":["PORT: not a port number (80.5)","NODE_ENV: not one of dev/prod (staging)"]}\n' +
            '{"ok":false,"errors":["PORT: missing","NODE_ENV: missing"]}\n' +
            '{"ok":false,"errors":["LOG_LEVEL: not one of info/debug (trace)"]}',
          sampleSolution:
            'function loadConfig(env: Env): ConfigResult {\n' +
            '  const errors: string[] = [];\n' +
            '\n' +
            '  const rawPort = env.PORT;\n' +
            '  let port = 0;\n' +
            '  if (rawPort === undefined) {\n' +
            "    errors.push('PORT: missing');\n" +
            '  } else {\n' +
            '    const n = Number(rawPort);\n' +
            "    if (!Number.isInteger(n) || n < 1 || n > 65535) errors.push('PORT: not a port number (' + rawPort + ')');\n" +
            '    else port = n;\n' +
            '  }\n' +
            '\n' +
            '  const rawEnvName = env.NODE_ENV;\n' +
            "  let nodeEnv: 'dev' | 'prod' = 'dev';\n" +
            "  if (rawEnvName === undefined) errors.push('NODE_ENV: missing');\n" +
            "  else if (rawEnvName !== 'dev' && rawEnvName !== 'prod') errors.push('NODE_ENV: not one of dev/prod (' + rawEnvName + ')');\n" +
            '  else nodeEnv = rawEnvName;   // đã thu hẹp về đúng literal union\n' +
            '\n' +
            '  const rawLevel = env.LOG_LEVEL;\n' +
            "  let logLevel: 'info' | 'debug' = 'info';\n" +
            '  if (rawLevel !== undefined) {\n' +
            "    if (rawLevel !== 'info' && rawLevel !== 'debug') errors.push('LOG_LEVEL: not one of info/debug (' + rawLevel + ')');\n" +
            '    else logLevel = rawLevel;\n' +
            '  }\n' +
            '\n' +
            '  const rawFlags = env.FLAGS;\n' +
            '  const flags = rawFlags === undefined\n' +
            '    ? []\n' +
            "    : rawFlags.split(',').map((f) => f.trim()).filter((f) => f !== '');\n" +
            '\n' +
            '  if (errors.length > 0) return { ok: false, errors };\n' +
            '  return { ok: true, config: { port, nodeEnv, logLevel, flags } };\n' +
            '}\n',
          rubric: RUBRIC_CODE,
        }),
      ],
    },
  ],
};
