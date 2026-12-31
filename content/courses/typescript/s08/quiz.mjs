/**
 * TypeScript · Chương 8 · Quiz Chương 8 (10 câu tình huống về utility types). Slug giữ: typescript-8-5-quiz (bản cũ → 10 câu, 04/11/2026).
 * Mọi dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong demo8: 8.1 (Partial {seats} ok, Required TS2739, Readonly TS2540),
 * 8.2 (Omit create id TS2353, leak TS2339, Pick key TS2344), 8.3 (Record miss TS2741, open read TS2322), 8.4 (Exclude TS2322, Awaited=Booking).
 * Đáp án rải: A ×3 (1, 5, 9) · B ×3 (2, 6, 10) · C ×2 (3, 7) · D ×2 (4, 8).
 */
export default {
  title: 'Chapter 8 check — 10 scenario questions|||Kiểm tra Chương 8 — 10 câu tình huống',
  slug: 'typescript-8-5-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống về Chương 8: Partial/Required/Readonly, Pick/Omit cho DTO, Record (đóng và mở), Exclude/NonNullable/ReturnType/Awaited. Mọi dữ kiện đo thật bằng tsc 7.0.2 + Node 22.23.3, có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Check</span>
<h2>Chapter 8 check</h2>
<p class="lead">Ten scenarios on the utility types — Partial, Required, Readonly, Pick, Omit, Record, Exclude, NonNullable, ReturnType, Awaited. Every compiler message comes from a real run (Node 22.23.3, tsc 7.0.2). Each answer explains why the right option is right and why the most tempting wrong one is wrong.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>Kiểm tra Chương 8</h2>
<p class="lead">Mười tình huống về utility types — Partial, Required, Readonly, Pick, Omit, Record, Exclude, NonNullable, ReturnType, Awaited. Mọi thông báo trình biên dịch đều từ lần chạy thật (Node 22.23.3, tsc 7.0.2). Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'applyPatch takes patch: Partial<Booking> where Booking has four fields. Does applyPatch(base, { seats: 30 }) compile, and what is Partial<Booking>?|||applyPatch nhận patch: Partial<Booking> với Booking có bốn trường. applyPatch(base, { seats: 30 }) có biên dịch không, và Partial<Booking> là gì?',
        options: [
          'Yes, every field is optional|||Có, mọi trường đều tuỳ chọn',
          'No, every field is required|||Không, mọi trường đều bắt buộc',
          'Yes, every field becomes readonly|||Có, mọi trường đều thành readonly',
          'No, seats is an excess property|||Không, seats là thuộc tính thừa',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'Partial<Booking> makes each property optional while retaining its original value type. The caller may send just seats. The original Booking type still requires every field declared as mandatory.|||Partial<Booking> biến từng thuộc tính thành tuỳ chọn và giữ nguyên kiểu giá trị. Nơi gọi có thể chỉ gửi seats. Kiểu Booking gốc vẫn yêu cầu đủ các trường được khai báo bắt buộc.',
      },
      {
        question: 'type Draft = { title: string; body?: string; tags?: string[] }. const x: Required<Draft> = { title: \'Hi\' }. What does tsc say?|||type Draft = { title: string; body?: string; tags?: string[] }. const x: Required<Draft> = { title: \'Hi\' }. tsc nói gì?',
        options: [
          'No error because both fields stay optional|||Không lỗi vì cả hai trường vẫn tuỳ chọn',
          'TS2739 because body and tags are missing|||TS2739 vì thiếu body và tags',
          'TS2540 because title is readonly|||TS2540 vì title là readonly',
          'TS2353 because title is an extra key|||TS2353 vì title là khoá thừa',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo8/ts-08-1/required): TS2739, body and tags missing. Required<T> is { [K in keyof T]-?: T[K] } — it strips the optional modifier, so the plain Draft that accepted { title } is now refused.|||VI: Đo thật (demo8/ts-08-1/required): TS2739, thiếu body và tags. Required<T> là { [K in keyof T]-?: T[K] } — nó gỡ modifier optional, nên Draft trơn vốn nhận { title } giờ bị từ chối.',
      },
      {
        question: 'const cfg: Readonly<Config> = { host: \'localhost\', port: 5432 }; cfg.port = 5433. What happens, and is the object frozen at run time?|||const cfg: Readonly<Config> = { host: \'localhost\', port: 5432 }; cfg.port = 5433. Chuyện gì xảy ra, và object có bị đóng băng lúc chạy không?',
        options: [
          'No error and no runtime freeze|||Không lỗi và object không bị đóng băng lúc chạy',
          'No error and a runtime freeze|||Không lỗi và object bị đóng băng lúc chạy',
          'TS2540 and no runtime freeze|||TS2540 và object không bị đóng băng lúc chạy',
          'TS2540 and a runtime freeze|||TS2540 và object bị đóng băng lúc chạy',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo8/ts-08-1/readonly): TS2540. Readonly<T> makes every field read-only at the type level only — there is no runtime freeze (“No error and a runtime freeze” is wrong; Object.freeze does that, 2.2), and a nested object or array stays mutable.|||VI: Đo thật (demo8/ts-08-1/readonly): TS2540. Readonly<T> làm mọi trường chỉ đọc chỉ ở tầng kiểu — không có đóng băng lúc chạy (“Không lỗi và object bị đóng băng lúc chạy” sai; Object.freeze mới làm vậy, 2.2), và một object/mảng lồng bên trong vẫn sửa được.',
      },
      {
        question: 'type CreateBooking = Omit<Booking, \'id\' | \'status\'>. const bad: CreateBooking = { lab: \'BE-201\', seats: 40, id: 99 }. What does tsc say?|||type CreateBooking = Omit<Booking, \'id\' | \'status\'>. const bad: CreateBooking = { lab: \'BE-201\', seats: 40, id: 99 }. tsc nói gì?',
        options: [
          'No error because Omit hides id on reads only|||Không lỗi vì Omit chỉ ẩn id khi đọc',
          'TS2741 because status is missing|||TS2741 vì thiếu status',
          'TS2339 because id cannot be read|||TS2339 vì không đọc được id',
          'TS2353 because id is an extra property|||TS2353 vì id là thuộc tính thừa',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured (demo8/ts-08-2/omitbad): TS2353, id does not exist in CreateBooking. Omit removes the key entirely, so a create DTO is a boundary tsc enforces — the server owns id, and a client literal carrying it is refused.|||VI: Đo thật (demo8/ts-08-2/omitbad): TS2353, id không tồn tại trong CreateBooking. Omit bỏ hẳn khoá, nên một DTO tạo là một ranh giới tsc ép — server sở hữu id, và một literal của client mang nó bị từ chối.',
      },
      {
        question: 'type PublicUser = Omit<User, \'passwordHash\'>. Inside a function taking a PublicUser, you write u.passwordHash. What does tsc say?|||type PublicUser = Omit<User, \'passwordHash\'>. Trong một hàm nhận một PublicUser, bạn viết u.passwordHash. tsc nói gì?',
        options: [
          'TS2339 because PublicUser lacks passwordHash|||TS2339 vì PublicUser thiếu passwordHash',
          'No error because the field may exist at runtime|||Không lỗi vì trường có thể tồn tại lúc chạy',
          'TS2353 because passwordHash is an extra key|||TS2353 vì passwordHash là khoá thừa',
          'TS2540 because passwordHash is readonly|||TS2540 vì passwordHash là readonly',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo8/ts-08-2/leak): TS2339. The field is gone from the type, so reading it cannot compile — a leak of a secret becomes a compile error, the strongest place to catch it. Whatever the value carries at run time, the type refuses the read.|||VI: Đo thật (demo8/ts-08-2/leak): TS2339. Trường biến mất khỏi kiểu, nên đọc nó không biên dịch được — một vụ lộ bí mật thành một lỗi biên dịch, chỗ mạnh nhất để bắt. Dù giá trị mang gì lúc chạy, kiểu từ chối lần đọc.',
      },
      {
        question: 'type Bad = Pick<User, \'id\' | \'emial\'> where User has id, name, email. What does tsc say?|||type Bad = Pick<User, \'id\' | \'emial\'> với User có id, name, email. tsc nói gì?',
        options: [
          'No error because Pick accepts any string|||Không lỗi vì Pick nhận mọi chuỗi',
          'TS2344 because emial is outside keyof User|||TS2344 vì emial nằm ngoài keyof User',
          'TS2353 because emial is an extra property|||TS2353 vì emial là khoá thừa',
          'TS2741 because email is missing|||TS2741 vì thiếu email',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'Pick requires its keys to belong to keyof User. The spelling emial does not match email, so the type argument violates the constraint and triggers TS2344.|||Pick yêu cầu các khoá thuộc keyof User. Tên emial viết sai so với email nên đối số kiểu vi phạm ràng buộc và gây TS2344.',
      },
      {
        question: 'const seats: Record<LabCode, number> = { \'BE-201\': 40, \'BE-202\': 24 } where LabCode is \'BE-201\' | \'BE-202\' | \'AL-301\'. What does tsc say?|||const seats: Record<LabCode, number> = { \'BE-201\': 40, \'BE-202\': 24 } với LabCode là \'BE-201\' | \'BE-202\' | \'AL-301\'. tsc nói gì?',
        options: [
          'No error because a subset of keys suffices|||Không lỗi vì chỉ cần một phần các khoá',
          'TS2322 because the values must be strings|||TS2322 vì giá trị phải là chuỗi',
          'TS2741 because the required key AL-301 is missing|||TS2741 vì thiếu khoá bắt buộc AL-301',
          'TS2353 because BE-202 is an extra key|||TS2353 vì BE-202 là khoá thừa',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo8/ts-08-3/recordmiss): TS2741, AL-301 missing. Over a union of keys the table must be complete — the same safety as the exhaustive switch in 5.4, from the data side, so a status-label or translation table cannot forget a case.|||VI: Đo thật (demo8/ts-08-3/recordmiss): TS2741, thiếu AL-301. Trên một union khoá bảng phải đầy đủ — cùng độ an toàn như switch vét cạn ở 5.4, từ phía dữ liệu, nên một bảng nhãn trạng thái hay bảng dịch không quên được một trường hợp.',
      },
      {
        question: 'const cache: Record<string, number> = { a: 1 }; const n: number = cache[\'z\']. With noUncheckedIndexedAccess on, what does tsc say?|||const cache: Record<string, number> = { a: 1 }; const n: number = cache[\'z\']. Với noUncheckedIndexedAccess bật, tsc nói gì?',
        options: [
          'No error because cache returns a number|||Không lỗi vì cache trả về số',
          'TS7053 because z is not a known key|||TS7053 vì z không phải khoá đã biết',
          'TS2339 because cache lacks z|||TS2339 vì cache thiếu z',
          'TS2322 because the value may be undefined|||TS2322 vì giá trị có thể là undefined',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured (demo8/ts-08-3/openbad): TS2322, number | undefined not assignable to number. An open (string-keyed) Record cannot promise a key exists, so under noUncheckedIndexedAccess every read is V | undefined — guard with ?? and it reads cleanly (demo8/ts-08-3/open printed 1 0).|||VI: Đo thật (demo8/ts-08-3/openbad): TS2322, number | undefined không gán được cho number. Một Record mở (khoá string) không hứa được một khoá tồn tại, nên dưới noUncheckedIndexedAccess mỗi lần đọc là V | undefined — chặn bằng ?? thì đọc gọn (demo8/ts-08-3/open in 1 0).',
      },
      {
        question: 'type Active = Exclude<Status, \'CANCELLED\'> where Status is \'PENDING\' | \'CONFIRMED\' | \'CANCELLED\'. const next: Active = \'CANCELLED\'. What does tsc say?|||type Active = Exclude<Status, \'CANCELLED\'> với Status là \'PENDING\' | \'CONFIRMED\' | \'CANCELLED\'. const next: Active = \'CANCELLED\'. tsc nói gì?',
        options: [
          'TS2322 because Active excludes CANCELLED|||TS2322 vì Active loại CANCELLED',
          'No error because Active still includes CANCELLED|||Không lỗi vì Active vẫn chứa CANCELLED',
          'TS2741 because Active lacks a status field|||TS2741 vì Active thiếu trường status',
          'TS2344 because Exclude requires an object|||TS2344 vì Exclude cần object',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo8/ts-08-4/exclude): TS2322. Exclude<U, M> distributes over the union and drops the members you name, so Active is PENDING | CONFIRMED — a union derived from Status, not a second hand-written list. NonNullable is the special case that drops null and undefined.|||VI: Đo thật (demo8/ts-08-4/exclude): TS2322. Exclude<U, M> distribute qua union và bỏ các thành viên bạn nêu, nên Active là PENDING | CONFIRMED — một union suy từ Status, không phải một danh sách thứ hai viết tay. NonNullable là trường hợp đặc biệt bỏ null và undefined.',
      },
      {
        question: 'async function fetchBooking(id: number): Promise<Booking>. What is Awaited<ReturnType<typeof fetchBooking>>?|||async function fetchBooking(id: number): Promise<Booking>. Awaited<ReturnType<typeof fetchBooking>> là gì?',
        options: [
          'Promise<Booking>|||Promise<Booking>',
          'Booking|||Booking',
          'number|||number',
          'never|||never',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo8/ts-08-4/awaited): Booking, used as b with b.id and b.lab, printing 1 BE-201. ReturnType reads the function’s result (Promise<Booking>) and Awaited unwraps the Promise — the type you actually have after await, read straight from the async function.|||VI: Đo thật (demo8/ts-08-4/awaited): Booking, dùng như b với b.id và b.lab, in 1 BE-201. ReturnType đọc kết quả của hàm (Promise<Booking>) và Awaited mở Promise — kiểu bạn thật sự có sau await, đọc thẳng từ hàm async.',
      },
    ],
  },
};
