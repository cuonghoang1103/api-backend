/**
 * Testing · Chương 1 · Quiz Chương 1 (10 câu tình huống). BÀI MỚI 01/11/2026, slug tst-1-6-quiz.
 * Đáp án rải: A ×2 (câu 3, 7) · B ×3 (1, 5, 9) · C ×2 (4, 8) · D ×3 (2, 6, 10).
 */
export default {
  title: 'Chapter 1 check — 10 scenario questions|||Kiểm tra Chương 1 — 10 câu tình huống',
  slug: 'tst-1-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống về Chương 1: AAA, test không khẳng định, toBe/toEqual, số thập phân, toThrow, snapshot -u, .only trong CI, giá trị biên, bảng quyết định, property-based và đột biến — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Check</span>
<h2>Chapter 1 check</h2>
<p class="lead">Ten scenarios taken from LabFlow Lite. Every question has an explanation of why the right answer is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can write a test in Arrange–Act–Assert form and give it a name that states the rule.</li>
<li>I can choose between <code>toBe</code>, <code>toEqual</code>, <code>toStrictEqual</code>, <code>toMatchObject</code> and <code>toBeCloseTo</code>.</li>
<li>I can test an error with <code>expect(() =&gt; …).toThrow(Class)</code>.</li>
<li>I can pick boundary values and build a decision table as <code>it.each</code>.</li>
<li>I can read a fast-check counterexample and a mutation-testing report.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Kiểm tra Chương 1</h2>
<p class="lead">Mười tình huống lấy từ LabFlow Lite. Câu nào cũng có giải thích vì sao đáp án đúng là đúng, và vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi viết được một test theo dạng Arrange–Act–Assert và đặt tên nói rõ luật.</li>
<li>Tôi chọn được giữa <code>toBe</code>, <code>toEqual</code>, <code>toStrictEqual</code>, <code>toMatchObject</code> và <code>toBeCloseTo</code>.</li>
<li>Tôi test được một lỗi bằng <code>expect(() =&gt; …).toThrow(Class)</code>.</li>
<li>Tôi chọn được giá trị biên và dựng bảng quyết định bằng <code>it.each</code>.</li>
<li>Tôi đọc được một phản ví dụ của fast-check và một báo cáo kiểm thử đột biến.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: "A teammate's test reads: it('creates a booking', () => { createBooking(validInput); }). It is green. What does it prove?|||Test của một bạn cùng nhóm: it('creates a booking', () => { createBooking(validInput); }). Nó xanh. Nó chứng minh điều gì?",
        options: [
          'That the new booking has the expected status and duration|||Lượt đặt mới có đúng trạng thái và thời lượng',
          'That createBooking finished without throwing for this input|||Hàm createBooking chạy với đầu vào này mà không ném lỗi',
          'That every rule of createBooking is covered|||Rằng mọi luật của createBooking đã được phủ',
          'That Vitest skipped the test because it contains no expect call|||Rằng Vitest bỏ qua test vì thiếu lời gọi expect',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: The function ran without throwing. A wrong return value could still pass because the test has no assertion. Enable expect.requireAssertions to catch this. |||VI: Hàm chạy mà không ném lỗi. Kết quả trả về có thể sai mà test vẫn xanh vì thiếu assertion. Bạn bật expect.requireAssertions để phát hiện trường hợp này.',
      },
      {
        question: 'expect(createBooking(input)).toBe({ lab: "BE-201", start: "08:00", end: "10:00", minutes: 120, status: "CONFIRMED" }) fails with "Received: serializes to the same string". What should you change?|||expect(createBooking(input)).toBe({ lab: "BE-201", start: "08:00", end: "10:00", minutes: 120, status: "CONFIRMED" }) hỏng với "Received: serializes to the same string". Nên sửa gì?',
        options: [
          'Spread the expected object into a new object and keep toBe|||Dùng spread để sao chép object mong đợi rồi giữ toBe',
          'Reuse the same object instance for each call to createBooking|||Dùng lại cùng một đối tượng cho mỗi lần gọi createBooking',
          'Use toBeTruthy, because the booking exists|||Dùng toBeTruthy, vì lượt đặt có tồn tại',
          'Use toEqual to compare the fields of the two booking objects|||Dùng toEqual để so sánh các trường của hai đối tượng đặt phòng',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: toBe uses Object.is, so a fresh object fails the identity check even if its fields match. toEqual compares the contents. toBeTruthy only checks that the result is truthy.|||VI: toBe dùng Object.is nên hai object khác nhau vẫn trượt dù các trường giống nhau. toEqual so sánh nội dung. toBeTruthy chỉ kiểm tra kết quả có giá trị truthy hay không.',
      },
      {
        question: 'usageRate of bookings of 30, 120 and 60 minutes should be 25% of the 840-minute day, but expect(rate).toBe(0.25) receives 0.24999999999999997. Best fix?|||usageRate của các lượt 30, 120 và 60 phút lẽ ra là 25% của ngày 840 phút, nhưng expect(rate).toBe(0.25) nhận được 0.24999999999999997. Cách sửa tốt nhất?',
        options: [
          'Use toBeCloseTo(0.25) to tolerate small floating-point errors|||Dùng toBeCloseTo(0.25) để chấp nhận sai số số thực nhỏ',
          'Change the expected value to 0.24999999999999997|||Đổi giá trị mong đợi thành 0.24999999999999997',
          'Round the rate to an integer with Math.round before comparing|||Làm tròn tỉ lệ thành số nguyên bằng Math.round trước khi so sánh',
          'It is a bug in Vitest; report it|||Đây là lỗi của Vitest; báo cáo nó',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Binary floating point cannot store 30/840 exactly; the sum lands one step below 0.25. Hard-coding 0.24999999999999997 pins an accident of rounding; Math.round(0.25) is 0 and checks nothing useful.|||VI: Số thực nhị phân không lưu chính xác được 30/840; tổng rơi xuống dưới 0.25 một bước. Ghi cứng 0.24999999999999997 là ghim một sự tình cờ của phép làm tròn; còn Math.round(0.25) bằng 0 và chẳng kiểm được gì.',
      },
      {
        question: "expect(parseTime('7h')).toThrow(TypeError) makes the test crash with TypeError: Invalid time \"7h\" instead of passing. Why?|||expect(parseTime('7h')).toThrow(TypeError) làm test chết với TypeError: Invalid time \"7h\" thay vì đạt. Vì sao?",
        options: [
          'parseTime throws a RangeError, not a TypeError|||parseTime ném RangeError chứ không phải TypeError',
          'toThrow only works with async functions|||toThrow chỉ dùng được với hàm async',
          'parseTime throws before expect runs|||parseTime ném lỗi trước khi expect chạy',
          'toThrow needs the error message as a string instead of a class|||toThrow cần chuỗi thông báo lỗi thay cho class',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Arguments are evaluated first, so the error escapes before toThrow can catch it. The crash message itself shows it is a TypeError; toThrow accepts a class, a regex or a string.|||VI: Tham số được tính trước, nên lỗi thoát ra trước khi toThrow kịp bắt. Chính thông báo lỗi cho thấy đó là TypeError; toThrow nhận class, regex hoặc chuỗi đều được.',
      },
      {
        question: 'An inline snapshot of a booking turns red after a change (CONFIRMED → PENDING for 20 seats). A teammate runs vitest -u and everything is green. What happened?|||Một inline snapshot của lượt đặt chuyển đỏ sau một thay đổi (CONFIRMED → PENDING với 20 chỗ). Một bạn chạy vitest -u và mọi thứ xanh. Chuyện gì đã xảy ra?',
        options: [
          'Vitest updated the booking rule to match the original snapshot|||Vitest sửa quy tắc đặt lịch cho khớp snapshot cũ',
          'Vitest rewrote the snapshot to expect PENDING for 20 seats|||Vitest ghi lại snapshot để mong đợi PENDING cho 20 chỗ',
          'Nothing, -u only updates snapshots that are not used|||Không có gì, -u chỉ cập nhật snapshot không được dùng',
          'The snapshot file was deleted, so the test is skipped|||File snapshot bị xoá nên test bị bỏ qua',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: -u writes whatever the code produces now as the new expected value. BR-06 says approval only above 30 seats, so the red snapshot had caught a real bug. Before -u, ask whether the behaviour change was intended.|||VI: -u ghi thứ code đang tạo ra làm giá trị mong đợi mới. BR-06 nói chỉ cần duyệt khi trên 30 chỗ, nên snapshot đỏ lúc đó đã bắt được một bug thật. Trước khi -u, hãy hỏi thay đổi hành vi đó có chủ ý không.',
      },
      {
        question: 'For BR-05 "at most 14 days ahead" (integers), which set of inputs finds an off-by-one bug most reliably?|||Với BR-05 "đặt trước tối đa 14 ngày" (số nguyên), bộ đầu vào nào bắt lỗi lệch một đơn vị chắc chắn nhất?',
        options: [
          '−1, 0, 5, 7, 10|||−1, 0, 5, 7, 10',
          '0, 1, 7, 10, 14|||0, 1, 7, 10, 14',
          '0, 7, 14, 20, 30|||0, 7, 14, 20, 30',
          '−1, 0, 13, 14, 15|||−1, 0, 13, 14, 15',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Off-by-one bugs (< instead of <=) only change behaviour at a boundary, so test on each boundary and one step outside. 0, 7, 14 touches the boundaries but never steps outside them, so a bug accepting 15 or −1 survives.|||VI: Lỗi lệch một đơn vị (< thay vì <=) chỉ đổi hành vi ngay tại biên, nên test trên mỗi biên và một bước ra ngoài. 0, 7, 14 chạm biên nhưng không bước ra ngoài, nên một bug chấp nhận 15 hay −1 vẫn sống sót.',
      },
      {
        question: 'Which full decision table for three roles and seats > 30 tests the boundary directly?|||Bảng quyết định đầy đủ nào cho ba vai trò và điều kiện seats > 30 kiểm tra trực tiếp mốc biên?',
        options: [
          '6 rows (3 roles × 2), using 30 and 31 seats|||6 dòng (3 vai trò × 2), dùng 30 và 31 chỗ',
          '3 rows, one per role, using 50 seats|||3 dòng, mỗi vai trò một dòng, dùng 50 chỗ',
          '2 rows, seats ≤ 30 and seats > 30, with any role|||2 dòng, số chỗ ≤ 30 và > 30, vai trò nào cũng được',
          '6 rows, using 5 and 100 seats so the difference is obvious|||6 dòng, dùng 5 và 100 chỗ để khác biệt cho rõ',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Every combination of the two conditions is a column: 3 × 2 = 6. Choosing 30 and 31 also tests the BR-06 boundary in every row; 5 and 100 give the same six rows but would miss a > 29 or >= 30 bug.|||VI: Mỗi tổ hợp của hai điều kiện là một cột: 3 × 2 = 6. Chọn 30 và 31 thì dòng nào cũng kiểm luôn biên của BR-06; 5 và 100 cũng cho sáu dòng nhưng sẽ bỏ lọt bug kiểu > 29 hay >= 30.',
      },
      {
        question: 'You forgot it.only in a test file and pushed. Locally npm test was green. What does Vitest do on the CI server (CI=true)?|||Bạn quên it.only trong một file test và đã push. Ở máy bạn npm test xanh. Vitest làm gì trên máy CI (CI=true)?',
        options: [
          'It runs just the marked test and reports the same result as locally|||Chỉ chạy test đánh dấu và báo kết quả giống trên máy bạn',
          'Ignores .only and runs every test|||Bỏ qua .only và chạy mọi test',
          'It fails because Vitest disallows the .only modifier on CI by default|||Test lỗi vì Vitest mặc định cấm dùng .only khi chạy trên CI',
          'Deletes the .only automatically and commits the fix|||Tự xoá .only và commit bản sửa',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured in lesson 1.3: with CI=true the run fails with that exact error. Locally the same file is green with every other test skipped, which is why .only must never be committed.|||VI: Đã đo ở bài 1.3: với CI=true lần chạy hỏng với đúng thông báo đó. Ở máy bạn, cùng file đó xanh trong khi mọi test khác bị bỏ qua, vì vậy không bao giờ được commit .only.',
      },
      {
        question: 'fast-check reports: "Property failed after 8 tests … Counterexample: [390] … seed: 981865028". What is the most useful next step?|||fast-check báo: "Property failed after 8 tests … Counterexample: [390] … seed: 981865028". Bước tiếp theo có ích nhất là gì?',
        options: [
          'Increase numRuns so a larger sample can outweigh the single failure|||Tăng numRuns để mẫu lớn hơn bù được một lần thất bại',
          'Replay the seed and keep 390 as a regression case|||Chạy lại với seed rồi giữ 390 làm ca kiểm tra lỗi tái diễn',
          'Delete the property; random tests are flaky|||Xoá thuộc tính đi; test ngẫu nhiên thì chập chờn',
          'Restrict the generator to 0…389 to exclude the failing input|||Giới hạn bộ sinh ở 0…389 để loại giá trị gây lỗi',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A counterexample is a real bug, and the seed makes it reproducible, so it is not flakiness. More runs cannot make a false property pass, and shrinking the input range hides the bug instead of fixing it.|||VI: Phản ví dụ là một bug thật, và seed giúp tái hiện nó, nên đây không phải chập chờn. Chạy nhiều hơn không thể làm một thuộc tính sai trở thành đạt, còn thu hẹp khoảng đầu vào là giấu bug chứ không sửa.',
      },
      {
        question: 'The mutation script prints "✘ SURVIVED #3 slot ending at 21:00 rejected". What does it tell you?|||Script đột biến in "✘ SURVIVED #3 slot ending at 21:00 rejected". Nó cho bạn biết điều gì?',
        options: [
          'The original implementation rejects bookings that end at 21:00|||Code gốc từ chối lượt đặt kết thúc đúng 21:00',
          'The mutation script is broken and should be fixed|||Script đột biến bị hỏng và cần sửa',
          'Your suite has too many tests about opening hours|||Bộ test của bạn có quá nhiều test về giờ mở cửa',
          'The suite missed the change from > to >= at the 21:00 boundary|||Bộ test bỏ sót thay đổi từ > sang >= tại mốc 21:00',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: "Survived" means your suite stayed green while that bug was planted; the real code is fine. Add a boundary row such as 20:00–21:00 → { ok: true, minutes: 60 } and the mutant is killed.|||VI: "Survived" nghĩa là bộ test vẫn xanh khi con bug đó được cài; code thật thì không sao. Thêm một dòng biên như 20:00–21:00 → { ok: true, minutes: 60 } là con đột biến bị diệt.',
      },
    ],
  },
};
