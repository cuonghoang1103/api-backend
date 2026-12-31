/**
 * TypeScript · Chương 4 · Quiz Chương 4 (10 câu tình huống trên mô hình dữ liệu LabFlow). Slug GIỮ từ bản cũ: typescript-4-5-quiz (bản cũ → 10 câu, 01/11/2026).
 * Mọi dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong labflow-ts: demo4/ts-04-1 (fresh/strict TS2741 không "Did you mean"; fresh/loose 0 lỗi, "free seats: -12";
 * readonly/shallow push biên dịch được, hai phòng cùng nhận GPU), demo4/ts-04-2 (merge: TS2741 'phone' ở dòng tạo object, Node exit 0; extunion TS2312),
 * demo4/ts-04-3 (conflict: TS2322 "not assignable to type 'never'"; override TS2430; andor TS2322), demo4/ts-04-4 (loose 0 lỗi + TypeError; keys TS7053;
 * byid Object.keys ra ['1', '2']); Lab 4 (khởi đầu 0 lỗi, 4.5/10).
 * Đáp án rải: A ×3 (câu 2, 5, 9) · B ×2 (4, 7) · C ×3 (1, 6, 10) · D ×2 (3, 8).
 */
export default {
  title: 'Chapter 4 check — 10 scenario questions|||Kiểm tra Chương 4 — 10 câu tình huống',
  slug: 'typescript-4-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống trên mô hình dữ liệu LabFlow về Chương 4: lỗi gõ đi qua một biến (TS2741 thay vì "Did you mean"), cho optional để tsc im ("free seats: -12"), readonly nông với mảng dùng chung, hai interface trùng tên gộp lại, interface không extends được union (TS2312), intersection ra never, & và |, index signature khi tắt noUncheckedIndexedAccess, Object.keys trả string[], và khoá số thành chuỗi lúc chạy — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Check</span>
<h2>Chapter 4 check</h2>
<p class="lead">Ten scenarios on LabFlow’s data model — object shapes, interfaces and type aliases, <code>extends</code> and <code>&amp;</code>, dictionaries. Every compiler message and runtime result in them comes from a real run (Node 22.23.3, tsc 7.0.2). Each answer explains why the right option is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I know when the excess property check runs and what still protects me when it does not.</li>
<li>I can say what <code>readonly</code> protects — and what it does not.</li>
<li>I can explain declaration merging and when <code>type</code> is the only option.</li>
<li>I know where <code>extends</code> and <code>&amp;</code> report a conflict, and how to make a dictionary’s keys closed.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Kiểm tra Chương 4</h2>
<p class="lead">Mười tình huống trên mô hình dữ liệu của LabFlow — dáng object, interface và type alias, <code>extends</code> và <code>&amp;</code>, từ điển. Mọi thông báo của trình biên dịch và kết quả lúc chạy trong câu hỏi đều lấy từ lần chạy thật (Node 22.23.3, tsc 7.0.2). Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi biết khi nào phép kiểm khoá thừa chạy và thứ gì còn bảo vệ tôi khi nó không chạy.</li>
<li>Tôi nói được <code>readonly</code> bảo vệ gì — và không bảo vệ gì.</li>
<li>Tôi giải thích được gộp khai báo và khi nào <code>type</code> là lựa chọn duy nhất.</li>
<li>Tôi biết <code>extends</code> và <code>&amp;</code> báo xung đột ở đâu, và cách đóng tập khoá của một từ điển.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'type Lab = { code: LabCode; name: string; capacity: number }. A form builds const fromForm = { code, name: \'Backend Lab 1\', capasity: 40 }; and the next line is const lab: Lab = fromForm;. What does tsc report?|||type Lab = { code: LabCode; name: string; capacity: number }. Một form dựng const fromForm = { code, name: \'Backend Lab 1\', capasity: 40 }; và dòng sau là const lab: Lab = fromForm;. tsc báo gì?',
        options: [
          'TS2561 for the misspelled capasity property|||TS2561 vì viết sai tên thuộc tính capasity',
          'No error because variables can have extra properties|||Không lỗi vì biến có thể có thuộc tính thừa',
          'TS2741 because the object lacks the required capacity|||TS2741 vì object thiếu trường capacity bắt buộc',
          'TS2353 for the extra property in the object literal|||TS2353 vì thuộc tính thừa trong object literal',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo4/ts-04-1/fresh/strict): TS2741 "Property \'capacity\' is missing in type \'{ code: "BE-201"; name: string; capasity: number; }\' but required in type \'Lab\'". The excess property check (TS2353/TS2561) only runs on a fresh literal, so “TS2561 for the misspelled capasity property” is what you get only when you type the object where it is created. “No error because variables can have extra properties” is half right: the extra key is accepted — but the missing required one is not.|||VI: Đo thật (demo4/ts-04-1/fresh/strict): TS2741 "Property \'capacity\' is missing in type \'{ code: "BE-201"; name: string; capasity: number; }\' but required in type \'Lab\'". Phép kiểm khoá thừa (TS2353/TS2561) chỉ chạy với literal tươi, nên “TS2561 vì viết sai tên thuộc tính capasity” chỉ xuất hiện khi bạn gõ kiểu cho object ngay chỗ tạo. “Không lỗi vì biến có thể có thuộc tính thừa” đúng một nửa: khoá thừa được nhận — nhưng khoá bắt buộc bị thiếu thì không.',
      },
      {
        question: 'To silence that TS2741, a teammate writes capacity?: number, then changes freeSeats to return (lab.capacity ?? 0) - booked. What happens with the misspelled form data and booked = 12?|||Để tắt TS2741 đó, một đồng đội viết capacity?: number, rồi sửa freeSeats thành return (lab.capacity ?? 0) - booked. Chuyện gì xảy ra với dữ liệu form gõ sai và booked = 12?',
        options: [
          'tsc passes and Node prints "free seats: -12"|||tsc cho qua và Node in "free seats: -12"',
          'tsc reports TS2561 for the misspelled property|||tsc báo TS2561 do sai tên thuộc tính',
          'tsc passes and Node throws a TypeError on capacity|||tsc cho qua và Node ném TypeError ở capacity',
          'tsc reports TS18048 for the optional capacity|||tsc báo TS18048 ở capacity tuỳ chọn',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo4/ts-04-1/fresh/loose): 0 errors, "free seats: -12". Each change silenced one error — the optional property made the typo legal, ?? 0 removed TS18048 (“tsc reports TS18048 on lab.capacity” is what you get before adding ?? 0) — and together they rebuilt the JavaScript bug. “Node throws a TypeError because capacity is undefined” would need code that reads a property of undefined; here undefined only becomes 0.|||VI: Đo thật (demo4/ts-04-1/fresh/loose): 0 lỗi, "free seats: -12". Mỗi thay đổi tắt một lỗi — thuộc tính optional làm lỗi gõ thành hợp lệ, ?? 0 xoá TS18048 (“tsc báo TS18048 ở lab.capacity” là thứ bạn gặp trước khi thêm ?? 0) — và gộp lại chúng dựng lại đúng bug JavaScript. “Node ném TypeError vì capacity là undefined” cần code đọc thuộc tính của undefined; ở đây undefined chỉ thành 0.',
      },
      {
        question: 'type Lab = { readonly code: LabCode; …; readonly equipment: string[] }. Two labs are built with equipment: STANDARD (the same array). Then be201.equipment.push(\'GPU server\'). Result?|||type Lab = { readonly code: LabCode; …; readonly equipment: string[] }. Hai phòng được dựng với equipment: STANDARD (cùng một mảng). Rồi be201.equipment.push(\'GPU server\'). Kết quả?',
        options: [
          'tsc reports TS2540 on the readonly property|||tsc báo TS2540 ở thuộc tính readonly',
          'tsc reports TS2339 on the call to push|||tsc báo TS2339 ở lời gọi push',
          'tsc passes but only BE-201 lists the GPU server|||tsc cho qua nhưng chỉ BE-201 có máy chủ GPU',
          'tsc passes and both labs list the GPU server|||tsc cho qua và cả hai phòng đều có máy chủ GPU',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'readonly blocks assigning a different array to equipment. It leaves push available on the mutable array. Both labs hold a reference to STANDARD, so both see the added GPU server. A readonly string[] would prevent push at compile time.|||readonly chặn gán mảng khác cho equipment nhưng vẫn cho phép push vào mảng có thể sửa. Cả hai phòng cùng tham chiếu STANDARD nên đều thấy máy chủ GPU mới. Kiểu readonly string[] sẽ chặn push lúc biên dịch.',
      },
      {
        question: 'models.ts declares interface User { readonly id: number; email: string; name: string }. 200 lines later another teammate adds interface User { phone: string }. Where does tsc complain?|||models.ts khai interface User { readonly id: number; email: string; name: string }. 200 dòng sau một đồng đội thêm interface User { phone: string }. tsc phàn nàn ở đâu?',
        options: [
          'TS2300 on both declarations of User|||TS2300 ở cả hai khai báo User',
          'TS2741 where a User is created without the required phone field|||TS2741 ở nơi tạo User mà thiếu trường phone bắt buộc',
          'No error because the second interface replaces the first|||Không lỗi vì interface thứ hai thay thế interface đầu',
          'TS2430 on the second declaration of User|||TS2430 ở khai báo User thứ hai',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo4/ts-04-2/merge): one error, TS2741 on line 17 where the user is built — nothing on line 13 — and Node still prints "Hello, Nguyen Van An" (exit 0). “TS2300 on both declarations of User” is what type aliases do (measured in dup: TS2300 twice). Interfaces merge (declaration merging) — useful for augmenting a library, a trap otherwise.|||VI: Đo thật (demo4/ts-04-2/merge): một lỗi, TS2741 ở dòng 17 nơi tạo người dùng — dòng 13 không có gì — và Node vẫn in "Hello, Nguyen Van An" (exit 0). “TS2300 ở cả hai khai báo User” là cách type alias hành xử (đo ở dup: hai lần TS2300). Interface thì gộp (declaration merging) — có ích khi bổ sung thư viện, là bẫy trong trường hợp khác.',
      },
      {
        question: 'BookingState is the union Pending | Confirmed. Which declaration compiles and requires a lab on every state?|||BookingState là union Pending | Confirmed. Khai báo nào hợp lệ và bắt buộc có lab ở mọi trạng thái?',
        options: [
          'type StateWithLab = BookingState & { lab: string };|||type StateWithLab = BookingState & { lab: string };',
          'interface StateWithLab extends BookingState { lab: string }|||interface StateWithLab extends BookingState { lab: string }',
          'type StateWithLab = BookingState | { lab: string };|||type StateWithLab = BookingState | { lab: string };',
          'type StateWithLab = BookingState & { lab?: string };|||type StateWithLab = BookingState & { lab?: string };',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'Intersecting BookingState with a required lab field adds that field to both members. An interface cannot extend the union. A union with a lab shape or an optional lab field would still allow states with no lab.|||Giao BookingState với trường lab bắt buộc sẽ thêm trường này vào cả hai nhánh. Interface không thể extends union này. Nếu dùng union với kiểu lab riêng hoặc để lab tuỳ chọn thì vẫn chấp nhận trạng thái thiếu lab.',
      },
      {
        question: 'type ImportedUser = User & { id: string }, where User extends Entity { readonly id: number }. What happens?|||type ImportedUser = User & { id: string }, trong đó User extends Entity { readonly id: number }. Chuyện gì xảy ra?',
        options: [
          'The declaration fails with TS2430 on id|||Khai báo báo lỗi TS2430 ở id',
          'The type compiles and id becomes string|||Khai báo hợp lệ và id thành string',
          'The type compiles and the intersection makes id never|||Khai báo hợp lệ và phép giao khiến id thành never',
          'The type compiles and id becomes number | string|||Khai báo hợp lệ và id thành number | string',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo4/ts-04-3/conflict): no error at the declaration, TS2322 "not assignable to type \'never\'" at line 7, id: \'U-0007\'. “The declaration fails with TS2430 on id” is what interface ImportedUser extends User gives (TS2430, measured in override) — the reason to prefer extends for entities. An intersection does not override (B) or widen (D): it requires both.|||VI: Đo thật (demo4/ts-04-3/conflict): khai báo không lỗi, TS2322 "not assignable to type \'never\'" ở dòng 7, id: \'U-0007\'. “Khai báo báo lỗi TS2430 ở id” là thứ interface ImportedUser extends User cho ra (TS2430, đo ở override) — lý do nên chọn extends cho thực thể. Intersection không đè (B) cũng không nới rộng (D): nó đòi cả hai.',
      },
      {
        question: 'type HasLab = { lab: string }; type HasSeats = { seats: number }. Which assignment is refused?|||type HasLab = { lab: string }; type HasSeats = { seats: number }. Phép gán nào bị từ chối?',
        options: [
          'const x: HasLab | HasSeats = { seats: 3 };|||const x: HasLab | HasSeats = { seats: 3 };',
          'const x: HasLab & HasSeats = { lab: \'BE-201\' };|||const x: HasLab & HasSeats = { lab: \'BE-201\' };',
          'const x: HasLab & HasSeats = { lab: \'BE-201\', seats: 40 };|||const x: HasLab & HasSeats = { lab: \'BE-201\', seats: 40 };',
          'const x: HasLab | HasSeats = { lab: \'BE-202\' };|||const x: HasLab | HasSeats = { lab: \'BE-202\' };',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo4/ts-04-3/andor): only the & line fails, TS2322 then "Property \'seats\' is missing … required in type \'HasSeats\'". & is "and": more properties, fewer values fit. | is "or": a value with either fits — “const x: HasLab | HasSeats = { lab: \'BE-201\' };” is the trap of reading & as "or".|||VI: Đo thật (demo4/ts-04-3/andor): chỉ dòng & trượt, TS2322 rồi "Property \'seats\' is missing … required in type \'HasSeats\'". & là “và”: nhiều thuộc tính hơn, ít giá trị khớp hơn. | là “hoặc”: giá trị có một trong hai là khớp — “const x: HasLab | HasSeats = { lab: \'BE-201\' };” là bẫy đọc & thành “hoặc”.',
      },
      {
        question: 'const LAB_INFO: { [code: string]: Lab } = { … three labs … }; freeSeats(code: string) returns LAB_INFO[code].capacity - booked. The project’s tsconfig has strict: true but noUncheckedIndexedAccess is off. A request asks for BE-999.|||const LAB_INFO: { [code: string]: Lab } = { … ba phòng … }; freeSeats(code: string) trả LAB_INFO[code].capacity - booked. tsconfig của dự án có strict: true nhưng tắt noUncheckedIndexedAccess. Một request hỏi BE-999.',
        options: [
          'tsc reports TS2532 because the entry may be undefined|||tsc báo TS2532 vì mục tra cứu có thể là undefined',
          'tsc reports TS7053 because BE-999 is not a key|||tsc báo TS7053 vì BE-999 không phải khoá',
          'tsc passes and Node prints NaN for the seat count|||tsc cho qua và Node in NaN cho số ghế',
          'tsc passes and Node throws TypeError reading capacity|||tsc cho qua và Node ném TypeError khi đọc capacity',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured (demo4/ts-04-4/loose): 0 errors, then the TypeError. strict does not include noUncheckedIndexedAccess (also checked with tsc 7.0.2 --ignoreConfig), so a read through an index signature is typed Lab. “tsc reports TS2532 because the entry may be undefined” is what the course tsconfig gives (the flag is on). “tsc reports TS7053 because BE-999 is not a key” needs a closed key set: Record<LabCode, Lab>.|||VI: Đo thật (demo4/ts-04-4/loose): 0 lỗi, rồi TypeError. strict không bao gồm noUncheckedIndexedAccess (đã kiểm cả với tsc 7.0.2 --ignoreConfig), nên đọc qua index signature có kiểu Lab. “tsc báo TS2532 vì mục tra cứu có thể là undefined” là thứ tsconfig của khoá cho ra (cờ bật). “tsc báo TS7053 vì BE-999 không phải khoá” cần tập khoá đóng: Record<LabCode, Lab>.',
      },
      {
        question: 'const CAPACITY: Record<LabCode, number> = { … }. Object.keys(CAPACITY) gives string[] and CAPACITY[key] triggers TS7053. How do you iterate without a cast or weakening the key type?|||const CAPACITY: Record<LabCode, number> = { … }. Object.keys(CAPACITY) cho string[] và CAPACITY[key] báo TS7053. Làm sao duyệt mà không ép kiểu hay nới kiểu khoá?',
        options: [
          'Iterate over the typed LABS list instead of Object.keys|||Duyệt danh sách LABS đã định kiểu thay cho Object.keys',
          'Cast Object.keys(CAPACITY) to LabCode[] at the call site|||Ép Object.keys(CAPACITY) thành LabCode[] ngay tại chỗ gọi',
          'Widen CAPACITY to Record<string, number> for the loop|||Mở rộng CAPACITY thành Record<string, number> để lặp',
          'Annotate the loop variable as keyof typeof CAPACITY|||Chú thích biến lặp bằng keyof typeof CAPACITY',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'Object.keys returns string[] because an object may carry additional runtime keys. Iterating over LABS gives values of type LabCode. Casting the result would merely assert that no extra keys exist.|||Object.keys trả string[] vì object có thể có thêm khoá lúc chạy. Duyệt LABS cho các giá trị kiểu LabCode. Ép kiểu kết quả chỉ khẳng định rằng không có khoá thừa mà không kiểm tra thực tế.',
      },
      {
        question: 'const byId: Record<number, User> = {}; byId[1] = an; byId[2] = binh; console.log(Object.keys(byId)). What does Node print?|||const byId: Record<number, User> = {}; byId[1] = an; byId[2] = binh; console.log(Object.keys(byId)). Node in gì?',
        options: [
          '[ 1, 2 ]|||[ 1, 2 ]',
          '[ \'an\', \'binh\' ]|||[ \'an\', \'binh\' ]',
          '[ \'1\', \'2\' ]|||[ \'1\', \'2\' ]',
          '[ \'1\', 2 ]|||[ \'1\', 2 ]',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo4/ts-04-4/byid): [ \'1\', \'2\' ]. “[ 1, 2 ]” is the intuition the TypeScript type gives; at runtime the keys are strings. A Map keeps its keys as numbers (and has .size — 2 in the same run). Record<number, User> is fine for lookups, but anything that reads the keys back gets strings.|||VI: Đo thật (demo4/ts-04-4/byid): [ \'1\', \'2\' ]. “[ 1, 2 ]” là trực giác kiểu TypeScript gợi ra; lúc chạy khoá là chuỗi. Map giữ khoá dạng số (và có .size — bằng 2 trong cùng lần chạy). Record<number, User> ổn cho tra cứu, nhưng thứ gì đọc ngược khoá ra sẽ nhận chuỗi.',
      },
    ],
  },
};
