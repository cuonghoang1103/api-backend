/**
 * TypeScript · Chương 7 · Quiz Chương 7 (10 câu tình huống về kiểu nâng cao). Slug GIỮ: typescript-7-5-quiz (bản cũ → 10 câu, 03/11/2026).
 * Mọi dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong labflow-ts: demo7/ts-07-1 (hand-form drift 0 lỗi, Readonly TS2540, Record mapped),
 * demo7/ts-07-2 (Required -? TS2739, Mutable -readonly), demo7/ts-07-3 (infer element TS2322, NonNullable distributes TS2322, ReturnType),
 * demo7/ts-07-4 (template literal union, key remap getCode, typo event TS2820). Đáp án rải: A ×3 (2, 5, 8) · B ×3 (1, 6, 10) · C ×2 (4, 9) · D ×2 (3, 7).
 */
export default {
  title: 'Chapter 7 check — 10 scenario questions|||Kiểm tra Chương 7 — 10 câu tình huống',
  slug: 'typescript-7-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống về Chương 7: mapped types (hand-form trôi, Readonly, Record), modifier ánh xạ (Partial, Required với -?, Mutable với -readonly), conditional types & infer (element type, ReturnType, NonNullable distributes), và template literal types (tên sự kiện, key remapping, gõ sai ⇒ TS2820). Mọi dữ kiện đo thật bằng tsc 7.0.2 + Node 22.23.3, có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Check</span>
<h2>Chapter 7 check</h2>
<p class="lead">Ten scenarios on advanced types — mapped types, mapping modifiers, conditional types with <code>infer</code>, and template literal types. Every compiler message and runtime result comes from a real run (Node 22.23.3, tsc 7.0.2). Each answer explains why the right option is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can write a mapped type and say how <code>Readonly</code> and <code>Record</code> are built from one.</li>
<li>I know what <code>+?</code>, <code>-?</code> and <code>-readonly</code> do.</li>
<li>I can read a conditional type and what <code>infer</code> captures.</li>
<li>I can build a string type from a union and know why a typo in it is a compile error.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra</span>
<h2>Kiểm tra Chương 7</h2>
<p class="lead">Mười tình huống về kiểu nâng cao — mapped types, modifier ánh xạ, conditional types với <code>infer</code>, và template literal types. Mọi thông báo trình biên dịch và kết quả lúc chạy đều từ lần chạy thật (Node 22.23.3, tsc 7.0.2). Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi viết được một mapped type và nói được <code>Readonly</code> với <code>Record</code> dựng từ nó thế nào.</li>
<li>Tôi biết <code>+?</code>, <code>-?</code> và <code>-readonly</code> làm gì.</li>
<li>Tôi đọc được một conditional type và <code>infer</code> bắt gì.</li>
<li>Tôi dựng được một kiểu chuỗi từ một union và biết vì sao gõ sai trong đó là lỗi biên dịch.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'type Lab = { code: string; capacity: number; floor: number }. A teammate hand-writes type LabForm = { code: string; capacity: string } (a "string form"). What does tsc say, and what is the risk?|||type Lab = { code: string; capacity: number; floor: number }. Một đồng đội viết tay type LabForm = { code: string; capacity: string } (một "form chuỗi"). tsc nói gì, và rủi ro là gì?',
        options: [
          'tsc passes and the two types can drift apart|||tsc cho qua và hai kiểu có thể lệch nhau',
          'tsc reports TS2741 because LabForm lacks floor|||tsc báo TS2741 vì LabForm thiếu floor',
          'tsc reports TS2322 because capacity types differ|||tsc báo TS2322 vì hai kiểu capacity khác nhau',
          'tsc passes and adds floor to LabForm automatically|||tsc cho qua và tự thêm floor vào LabForm',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-1/drift): 0 errors. LabForm is a separate type with no link to Lab, so nothing reminds you it is out of date — the same drift that broke the seed in 5.4. A mapped type derives the form from Lab and gains new fields automatically. Options B/C assume tsc compares the two, but it does not.|||VI: Đo thật (demo7/ts-07-1/drift): 0 lỗi. LabForm là một kiểu riêng không liên kết với Lab, nên không gì nhắc nó đã cũ — cùng kiểu trôi làm vỡ seed ở 5.4. Một mapped type suy form từ Lab và tự có trường mới. Các cách hiểu này giả định tsc so hai cái, nhưng không.',
      },
      {
        question: 'type Frozen<T> = { readonly [K in keyof T]: T[K] }. const lab: Frozen<{ code: string; capacity: number }> = { code: \'BE-201\', capacity: 40 }; lab.capacity = 50. What happens?|||type Frozen<T> = { readonly [K in keyof T]: T[K] }. const lab: Frozen<{ code: string; capacity: number }> = { code: \'BE-201\', capacity: 40 }; lab.capacity = 50. Chuyện gì xảy ra?',
        options: [
          'No error because Frozen is an alias|||Không lỗi vì Frozen là bí danh',
          'TS2540 because capacity is a readonly property|||TS2540 vì capacity là thuộc tính readonly',
          'No error because only code is readonly|||Không lỗi vì chỉ code là readonly',
          'TS2741 because capacity is missing|||TS2741 vì thiếu capacity',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-1/frozen): TS2540. Putting readonly in front of the mapped key makes every field read-only — this is exactly the built-in Readonly<T>. readonly is compile-time only, so there is no runtime freeze; Object.freeze does that (2.2).|||VI: Đo thật (demo7/ts-07-1/frozen): TS2540. Đặt readonly trước khoá ánh xạ làm mọi trường chỉ đọc — đây đúng là Readonly<T> dựng sẵn. readonly chỉ có lúc biên dịch, nên không có đóng băng lúc chạy; Object.freeze mới làm vậy (2.2).',
      },
      {
        question: 'type Patch<T> = { [K in keyof T]?: T[K] }. applyPatch(booking, { seats: 30 }) where Booking has four fields. Does it compile, and what built-in type is Patch?|||type Patch<T> = { [K in keyof T]?: T[K] }. applyPatch(booking, { seats: 30 }) với Booking có bốn trường. Có biên dịch không, và Patch là utility type dựng sẵn nào?',
        options: [
          'No, it matches Required<T>|||Không, tương đương Required<T>',
          'Yes, it matches Readonly<T>|||Có, tương đương Readonly<T>',
          'No, it matches Pick<T, \'lab\'>|||Không, tương đương Pick<T, \'lab\'>',
          'Yes, it matches Partial<T>|||Có, tương đương Partial<T>',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'The mapped type adds ? to every property, making it equivalent to Partial<T>. A patch containing only seats is valid. Required<T> would instead require all fields.|||Mapped type thêm ? vào từng thuộc tính nên tương đương Partial<T>. Bản cập nhật chỉ có seats vẫn hợp lệ. Required<T> lại yêu cầu đủ mọi trường.',
      },
      {
        question: 'type Draft = { title: string; body?: string }. type Complete<T> = { [K in keyof T]-?: T[K] }. const d: Complete<Draft> = { title: \'Hi\' }. What does tsc say?|||type Draft = { title: string; body?: string }. type Complete<T> = { [K in keyof T]-?: T[K] }. const d: Complete<Draft> = { title: \'Hi\' }. tsc nói gì?',
        options: [
          'No error because body remains optional|||Không lỗi vì body vẫn tuỳ chọn',
          'TS2322 because title has the wrong type|||TS2322 vì title sai kiểu',
          'TS2741 because body is now required|||TS2741 vì body giờ là bắt buộc',
          'TS2540 because body is readonly|||TS2540 vì body là readonly',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-2/required): TS2741 (in the two-field version TS2739; the point is the same). -? removes the optional modifier, turning Draft into a type where body is required — the built-in Required<T>. The plain Draft accepted { title }, the mapped version does not.|||VI: Đo thật (demo7/ts-07-2/required): TS2741 (bản hai trường ra TS2739; ý nghĩa như nhau). -? gỡ modifier optional, biến Draft thành một kiểu mà body bắt buộc — Required<T> dựng sẵn. Draft trơn nhận { title }, bản ánh xạ thì không.',
      },
      {
        question: 'type ElementType<T> = T extends readonly (infer E)[] ? E : T. What is ElementType<number[]>, and what is ElementType<boolean>?|||type ElementType<T> = T extends readonly (infer E)[] ? E : T. ElementType<number[]> là gì, và ElementType<boolean> là gì?',
        options: [
          'number and boolean|||number và boolean',
          'number[] and never|||number[] và never',
          'any and any|||any và any',
          'boolean and number|||boolean và number',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-3/element): assigning a string to ElementType<number[]> is TS2322 because it is number; ElementType<boolean> is boolean (not an array → the T branch). infer E declares a type variable in the extends pattern that captures the array\'s element type.|||VI: Đo thật (demo7/ts-07-3/element): gán một string cho ElementType<number[]> là TS2322 vì nó là number; ElementType<boolean> là boolean (không phải mảng → nhánh T). infer E khai một biến kiểu trong mẫu extends bắt kiểu phần tử của mảng.',
      },
      {
        question: 'type NoNull<T> = T extends null | undefined ? never : T. What is NoNull<string | null | undefined>?|||type NoNull<T> = T extends null | undefined ? never : T. NoNull<string | null | undefined> là gì?',
        options: [
          'never|||never',
          'string|||string',
          'string | null | undefined|||string | null | undefined',
          'null | undefined|||null | undefined',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-3/distrib): assigning null to NoNull<string | null | undefined> is TS2322 because the type is string. A conditional over a union is applied to each member separately — never | never | string — then joined. This distribution is NonNullable<T> and why conditionals over unions are powerful.|||VI: Đo thật (demo7/ts-07-3/distrib): gán null cho NoNull<string | null | undefined> là TS2322 vì kiểu là string. Một conditional qua union áp cho từng thành viên — never | never | string — rồi nối. Phép distribute này là NonNullable<T> và là vì sao conditional qua union mạnh.',
      },
      {
        question: 'type Return<F> = F extends (...args: never[]) => infer R ? R : never. checkSlot returns SlotResult. What is Return<typeof checkSlot>?|||type Return<F> = F extends (...args: never[]) => infer R ? R : never. checkSlot trả SlotResult. Return<typeof checkSlot> là gì?',
        options: [
          '[string, string]|||[string, string]',
          'never|||never',
          'SlotResult|||SlotResult',
          'typeof checkSlot|||typeof checkSlot',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-3/ret): Return<typeof checkSlot> is SlotResult, used as { ok: true; minutes: 120 } and printed 120. typeof turns the value checkSlot into its type (1.3); infer R captures the return type. This is ReturnType<F>, which stays correct when checkSlot changes.|||VI: Đo thật (demo7/ts-07-3/ret): Return<typeof checkSlot> là SlotResult, dùng như { ok: true; minutes: 120 } và in 120. typeof biến giá trị checkSlot thành kiểu của nó (1.3); infer R bắt kiểu trả về. Đây là ReturnType<F>, vẫn đúng khi checkSlot đổi.',
      },
      {
        question: 'type BookingAction = \'created\' | \'confirmed\' | \'cancelled\'. type BookingEvent = (template) booking:ACTION for each action. const bad: BookingEvent = \'booking:creatd\'. What does tsc say?|||type BookingAction = \'created\' | \'confirmed\' | \'cancelled\'. type BookingEvent = (template) booking:ACTION cho mỗi action. const bad: BookingEvent = \'booking:creatd\'. tsc nói gì?',
        options: [
          'TS2820 with a suggestion for booking:created|||TS2820 kèm gợi ý dùng booking:created',
          'No error because the booking: prefix matches|||Không lỗi vì tiền tố booking: khớp',
          'TS2322 without a spelling suggestion|||TS2322 không có gợi ý sửa chính tả',
          'TS2345 because created is not an action|||TS2345 vì created không phải action',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-4/typo): TS2820 with "Did you mean \'booking:created\'?". A template literal type over a union produces a finite set of literals, so a misspelling is refused with a suggestion. A plain string would accept it and the handler would silently never fire — the whole value of Lab 7\'s typed events.|||VI: Đo thật (demo7/ts-07-4/typo): TS2820 kèm "Did you mean \'booking:created\'?". Một template literal type qua một union sinh một tập literal hữu hạn, nên một lỗi gõ bị từ chối kèm gợi ý. Một string trơn sẽ nhận nó và handler âm thầm không chạy — chính giá trị của sự kiện có kiểu ở Lab 7.',
      },
      {
        question: 'const seats: Record<LabCode, number> where LabCode = \'BE-201\' | \'BE-202\' | \'AL-301\'. How is Record related to mapped types?|||const seats: Record<LabCode, number> với LabCode = \'BE-201\' | \'BE-202\' | \'AL-301\'. Record liên quan mapped types thế nào?',
        options: [
          'Record maps each value to a LabCode key|||Record ánh xạ từng giá trị sang một khoá LabCode',
          'Record maps LabCode to optional number fields|||Record ánh xạ LabCode sang các trường number tuỳ chọn',
          'Record maps each key in LabCode to number|||Record ánh xạ từng khoá trong LabCode sang number',
          'Record maps any string key to a number here|||Record ánh xạ mọi khoá chuỗi sang number ở đây',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-1/record): { [K in LabCode]: number } behaves as Record<LabCode, number> and reads seats[\'AL-301\'] as a number. Record is a mapped type over a union of keys — the closed table from 4.4 and 5.4, so leaving a lab out is a compile error.|||VI: Đo thật (demo7/ts-07-1/record): { [K in LabCode]: number } hành xử như Record<LabCode, number> và đọc seats[\'AL-301\'] là một number. Record là một mapped type qua một union khoá — bảng đóng của 4.4 và 5.4, nên bỏ sót một lab là lỗi biên dịch.',
      },
      {
        question: 'type Getters<T> = { [K in keyof T as (template) get+Capitalize<K>]: () => T[K] }. For Lab = { code: string; capacity: number }, what keys does Getters<Lab> have?|||type Getters<T> = { [K in keyof T as (template) get+Capitalize<K>]: () => T[K] }. Với Lab = { code: string; capacity: number }, Getters<Lab> có những khoá nào?',
        options: [
          'code and capacity|||code và capacity',
          'getCode and getCapacity|||getCode và getCapacity',
          'getcode and getcapacity|||getcode và getcapacity',
          'getLabCode and getLabCapacity|||getLabCode và getLabCapacity',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo7/ts-07-4/keyremap): Getters<Lab> has getCode() and getCapacity(), which returned \'BE-201\' and 40. [K in keyof T as NewKey] renames each key; combined with a template literal and Capitalize it builds getCode, getCapacity — how a library turns a shape into getX methods or onX handlers.|||VI: Đo thật (demo7/ts-07-4/keyremap): Getters<Lab> có getCode() và getCapacity(), trả \'BE-201\' và 40. [K in keyof T as NewKey] đổi tên mỗi khoá; kết hợp template literal và Capitalize nó dựng getCode, getCapacity — cách một thư viện biến một dáng thành method getX hay handler onX.',
      },
    ],
  },
};
