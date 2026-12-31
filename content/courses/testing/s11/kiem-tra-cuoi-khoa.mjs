/**
 * Testing · Chương 11 · Bài thi cuối khoá (18 câu tình huống, trải từ Mục 0 tới Chương 11). BÀI MỚI 01/11/2026, slug tst-11-6-kiem-tra-cuoi-khoa.
 * Cùng dạng bài thi cuối khoá của khoá Docker (dk-16-5-kiem-tra-cuoi-khoa): QUIZ, mỗi câu `explanation: 'EN: …|||VI: …'` nói vì sao đúng VÀ vì sao
 * phương án sai hấp dẫn nhất lại sai, kèm số bài để đọc lại.
 * Đáp án rải: A ×5 (câu 2, 5, 9, 13, 18) · B ×5 (4, 7, 10, 14, 17) · C ×4 (1, 6, 11, 15) · D ×4 (3, 8, 12, 16).
 * Mọi con số lấy từ output chạy thật của khoá (sNN/_ma.mjs, _HOP-DONG.md): 41,49% (8.2), 17/50 → 0/50 (8.3), 20/20 đỏ khi rò dòng (4.4),
 * 97,73% vs 100% (11.2), 16 test API “chứng minh” AC6 (11.1), mã lab 900 giá trị / 25 test (11.3), ma trận 12 bug × 5 tầng (11.1).
 */
export default {
  title: '11.6 — Final exam: the whole course in 18 situations|||11.6 — Bài thi cuối khoá: cả khoá trong 18 tình huống',
  slug: 'tst-11-6-kiem-tra-cuoi-khoa',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Bài thi cuối khoá Testing: 18 câu tình huống trải đều từ Mục 0 tới Chương 11 — test không khẳng định, giá trị biên, quên await, múi giờ, test chỉ kiểm mock, cô lập dữ liệu CSDL, 404 thay 403, cleanup của Testing Library, strict mode của Playwright, độ phủ 100% mà đột biến 41,49%, retry che lỗi, tee nuốt mã thoát, check bị skip coi như đạt, golden master theo múi giờ, bug chỉ PostgreSQL mới thấy, đột biến sống vì máy ở Việt Nam, ma trận truy vết đếm thừa, và mã lab trùng nhau. 25 phút, câu nào cũng có lời giải thích.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Final exam</span>
<h2>The whole course in 18 situations</h2>
<p class="lead">This is the last test of the course. Eighteen questions, twenty-five minutes, from the first <code>expect</code> to the pipeline that blocks a pull request. None asks for a definition: each one describes something that really happened on LabFlow Lite while this course was written — a measured number, a red line in a terminal — and asks what you would do.</p>
<p>How to take it: once, without notes, in one sitting. Then read every explanation, also for the questions you got right: it says why the most tempting wrong answer is wrong, and that is where most of the learning is. Each explanation names the lessons to reread. Below 13 correct, go back to those lessons before you put the capstone on your CV.</p>
<h3>Self-check before you start</h3>
<ul>
<li><strong>Foundations (Section 0–2).</strong> I write tests that can fail, name them after the rule they check, pick boundary values, and control time, randomness and errors instead of waiting for them.</li>
<li><strong>Doubles and real dependencies (3–5).</strong> I mock only at boundaries I do not own, test SQL on a real PostgreSQL in a throw-away container, and test an HTTP API from the outside, against its contract.</li>
<li><strong>The user’s side (6–7).</strong> I find elements the way users do, wait for the screen instead of sleeping, and keep end-to-end tests independent of each other.</li>
<li><strong>Trust (8–10).</strong> I read coverage and mutation scores for what they are, hunt flaky tests down instead of retrying them, make CI turn red when a test does, write tests first when it helps, and review tests in a pull request.</li>
<li><strong>The capstone (11).</strong> I plan tests from risks, choose the layer that can see each bug, trace every requirement to a passing test, and ship it all behind one required check.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài thi cuối khoá</span>
<h2>Cả khoá trong 18 tình huống</h2>
<p class="lead">Đây là bài kiểm tra cuối cùng của khoá. Mười tám câu, hai mươi lăm phút, từ dòng <code>expect</code> đầu tiên tới pipeline chặn một pull request. Không câu nào hỏi định nghĩa: mỗi câu kể một chuyện đã xảy ra THẬT trên LabFlow Lite trong lúc soạn khoá — một con số đo được, một dòng đỏ trong terminal — và hỏi bạn sẽ làm gì.</p>
<p>Cách làm: một lượt, không mở tài liệu, ngồi một mạch. Rồi đọc mọi lời giải thích, kể cả của những câu đã làm đúng: nó nói vì sao phương án sai hấp dẫn nhất lại sai, và phần lớn cái bạn học được nằm ở đó. Mỗi lời giải thích ghi số bài cần đọc lại. Dưới 13 câu đúng thì quay lại các bài đó trước khi ghi dự án cuối khoá vào CV.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li><strong>Nền tảng (Mục 0–Chương 2).</strong> Tôi viết test có thể đỏ, đặt tên theo luật mà nó kiểm, chọn giá trị biên, và điều khiển thời gian, ngẫu nhiên, lỗi thay vì ngồi chờ chúng.</li>
<li><strong>Đồ đóng thế và phụ thuộc thật (Chương 3–5).</strong> Tôi chỉ mock ở ranh giới mình không sở hữu, test SQL trên PostgreSQL thật trong container dùng một lần, và test API HTTP từ bên ngoài, đối chiếu với hợp đồng của nó.</li>
<li><strong>Phía người dùng (Chương 6–7).</strong> Tôi tìm phần tử theo cách người dùng tìm, chờ màn hình thay vì ngủ, và giữ các test đầu-cuối độc lập với nhau.</li>
<li><strong>Độ tin cậy (Chương 8–10).</strong> Tôi đọc đúng điểm độ phủ và điểm đột biến, săn test chập chờn thay vì chạy lại cho qua, làm CI đỏ khi test đỏ, viết test trước khi có ích, và review test trong pull request.</li>
<li><strong>Dự án cuối khoá (Chương 11).</strong> Tôi lập kế hoạch test từ rủi ro, chọn đúng tầng nhìn thấy từng bug, truy mọi yêu cầu tới một test xanh, và đưa tất cả ra sau một check bắt buộc duy nhất.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 1500,
    questions: [
      {
        question: "A teammate adds `it('accepts 08:00–10:00', () => { checkSlot('08:00', '10:00'); })` to LabFlow Lite and says: 'No error is thrown, so it passes.' The project's vitest.config.js has expect: { requireAssertions: true }. What does `npm run test:unit` say?|||Một bạn thêm `it('accepts 08:00–10:00', () => { checkSlot('08:00', '10:00'); })` vào LabFlow Lite và nói: 'Không có lỗi nào bị ném, nên nó xanh.' vitest.config.js của dự án có expect: { requireAssertions: true }. `npm run test:unit` báo gì?",
        options: [
          'Green because the function returned without throwing an exception|||Xanh vì hàm trả kết quả mà không ném ngoại lệ',
          'Skipped: Vitest skips a test with no expect and prints a warning|||Bị bỏ qua: Vitest bỏ qua test không có expect và in cảnh báo',
          'Red because no assertion ran|||Đỏ vì không có assertion nào chạy',
          'Green, with a yellow warning in the summary that the run does not fail on|||Xanh, kèm một cảnh báo vàng trong bảng tổng kết mà lần chạy không đỏ vì nó',
        ],
        correctIndex: 2,
        points: 1,
        explanation: "EN: checkSlot never throws, it returns { ok, code }, so 'no error' proves nothing: the test would stay green for every bug in the rule. requireAssertions (lesson 1.1, set in vitest.config.js since Chapter 1) turns 'no expect called' into a failure.|||VI: checkSlot không bao giờ ném lỗi, nó trả { ok, code }, nên 'không có lỗi' chẳng chứng minh được gì: test sẽ vẫn xanh với mọi bug của luật. requireAssertions (bài 1.1, có trong vitest.config.js từ Chương 1) biến 'không gọi expect nào' thành một lần đỏ.",
      },
      {
        question: "BR-05: 'a booking may be made at most 14 days ahead'. Someone writes `daysAhead < MAX_DAYS_AHEAD` instead of `<=`. Which smallest set of tests for isWithinBookingWindow catches this bug AND the opposite one (`<= 15`)?|||BR-05: 'được đặt trước tối đa 14 ngày'. Có người viết `daysAhead < MAX_DAYS_AHEAD` thay vì `<=`. Bộ test nhỏ nhất nào cho isWithinBookingWindow bắt được bug này VÀ bug ngược lại (`<= 15`)?",
        options: [
          '14 → true, 15 → false|||14 → true, 15 → false',
          '7 → true, 30 → false|||7 → true, 30 → false',
          '0 → true, 15 → false|||0 → true, 15 → false',
          '13 → true, 14 → true|||13 → true, 14 → true',
        ],
        correctIndex: 0,
        points: 1,
        explanation: "EN: Boundary value analysis (lesson 1.4, SWT301 4.3): the bug '< 14' turns 14 into false, so '14 → true' goes red; the bug '<= 15' turns 15 into true, so '15 → false' goes red.|||VI: Phân tích giá trị biên (bài 1.4, SWT301 4.3): bug '< 14' biến 14 thành false, nên '14 → true' đỏ; bug '<= 15' biến 15 thành true, nên '15 → false' đỏ.",
      },
      {
        question: "A test reads `it('rejects an overlap', () => { expect(bookLab(repo, sameSlot)).rejects.toThrow('OVERLAP'); });` — no async, no await, no return. What does Vitest 5 report, and what is the lesson?|||Một test viết `it('rejects an overlap', () => { expect(bookLab(repo, sameSlot)).rejects.toThrow('OVERLAP'); });` — không async, không await, không return. Vitest 5 báo gì, và bài học là gì?",
        options: [
          'Green because Vitest ignores assertions on promises without await|||Xanh vì Vitest bỏ qua assertion trên promise thiếu await',
          'A timeout after 5 seconds|||Hết giờ sau 5 giây',
          'A syntax error: .rejects needs an async test function|||Lỗi cú pháp: .rejects cần hàm test async',
          "Red because the assertion was not awaited|||Đỏ vì chưa await assertion",
        ],
        correctIndex: 3,
        points: 1,
        explanation: "EN: Lesson 2.1 ran exactly this: Vitest 5 fails a test whose .rejects/.resolves promise was not awaited, and prints the fix. The underlying danger is real, expect(promise).rejects returns a promise of its own, and a test body that does not wait for it ends before the verdict; Jest's documentation warns that such a test can complete without the assertion ever running.|||VI: Bài 2.1 chạy đúng test này: Vitest 5 đánh hỏng một test có promise .rejects/.resolves không được await, và in luôn cách sửa. Mối nguy bên dưới là có thật, expect(promise).rejects trả về một promise của riêng nó, và thân test không chờ nó thì kết thúc trước khi có kết luận; tài liệu Jest cảnh báo một test như vậy có thể chạy xong mà phép khẳng định chưa bao giờ chạy.",
      },
      {
        question: "The server runs in UTC. At 00:30 on 16 November in Ha Noi (17:30 UTC on 15 November), a student books 30 November, exactly 14 days ahead in Viet Nam. A first version of daysAheadVN took 'today' from new Date().toISOString(). What happened, and what is the fix?|||Máy chủ chạy theo UTC. Lúc 00:30 ngày 16/11 ở Hà Nội (17:30 UTC ngày 15/11), một sinh viên đặt ngày 30/11, đúng 14 ngày sau theo giờ Việt Nam. Một bản đầu của daysAheadVN lấy 'hôm nay' từ new Date().toISOString(). Chuyện gì xảy ra, và sửa thế nào?",
        options: [
          'Nothing: dates are the same everywhere, only times differ|||Không có gì: ngày thì ở đâu cũng như nhau, chỉ giờ là khác',
          "UTC gave 15 days because it was still 15 November, so count dates in Viet Nam time|||UTC cho 15 ngày vì vẫn là 15 tháng 11 nên đếm theo ngày ở Việt Nam",
          'The server used the wrong time zone, so set TZ on each developer laptop|||Server dùng sai múi giờ nên đặt TZ trên từng laptop lập trình',
          'Freeze the clock at 00:30 without changing the date calculation|||Cố định đồng hồ lúc 00:30 và giữ cách tính ngày cũ',
        ],
        correctIndex: 1,
        points: 1,
        explanation: "EN: Between 00:00 and 07:00 in Viet Nam, UTC is still on the previous day (lesson 2.2's bug): the count comes out one higher and a valid booking is refused. The fix is in the code (count in UTC+7) and the proof is a test with a fixed clock on both sides of midnight.|||VI: Từ 00:00 tới 07:00 ở Việt Nam, UTC vẫn đang ở ngày hôm trước (bug của bài 2.2): số ngày ra thừa một và một lượt đặt hợp lệ bị từ chối. Cách sửa nằm trong code (đếm theo UTC+7) và bằng chứng là một test với đồng hồ cố định ở hai phía nửa đêm.",
      },
      {
        question: "A test for bookAndNotify replaces the mailer with vi.fn(), makes the code call it, then asserts `expect(mailer.send).toHaveBeenCalledWith(mailer.send.mock.calls[0][0])`. It is green. What is wrong?|||Một test cho bookAndNotify thay mailer bằng vi.fn(), cho code gọi nó, rồi khẳng định `expect(mailer.send).toHaveBeenCalledWith(mailer.send.mock.calls[0][0])`. Nó xanh. Sai ở đâu?",
        options: [
          'It compares the call with its own arguments instead of the expected message|||Test so lời gọi với chính đối số của nó thay vì thư mong đợi',
          'It verifies the recipient and subject because the matcher checks all fields|||Test xác minh người nhận và tiêu đề vì matcher kiểm tra mọi trường',
          'It should use a real SMTP server instead of a mock|||Nó nên dùng máy chủ SMTP thật thay cho mock',
          'The mock needs a reset before the assertion|||Mock cần đặt lại trước assertion',
        ],
        correctIndex: 0,
        points: 1,
        explanation: "EN: The expected value is read from the mock's own call, so the assertion can never fail (lesson 3.3, 'when mocks make tests worthless'; the Code Lab exercise for 3.1 plants a confirmation sent to the approver to show it).|||VI: Giá trị mong đợi được đọc từ chính lời gọi của mock, nên phép khẳng định không bao giờ đỏ được (bài 3.3, 'khi mock làm test vô giá trị'; đề Code Lab của bài 3.1 cài bug gửi xác nhận cho người duyệt để thấy điều đó). Matcher ở B không sai, giá trị mong đợi mới sai. Máy chủ SMTP thật làm test chậm và chập chờn mà không sửa được phép kiểm vòng tròn.",
      },
      {
        question: "Two integration test files share one PostgreSQL. Each wraps its own tests in a transaction and rolls back, but file B's beforeAll commits seed rows. After that file A's 'the table starts empty' tests go red in every run (20 of 20). What is the fix that LabFlow Lite uses?|||Hai file test tích hợp dùng chung một PostgreSQL. Mỗi file bọc test của mình trong transaction rồi rollback, nhưng beforeAll của file B commit dữ liệu mẫu. Từ đó các test 'bảng bắt đầu rỗng' của file A đỏ ở mọi lần chạy (20/20). LabFlow Lite sửa thế nào?",
        options: [
          'Retry file A twice|||Cho file A chạy lại hai lần',
          'Run files in parallel so the transactions cannot see other files\' seed rows|||Chạy file song song để transaction không thấy dữ liệu mẫu của file khác',
          'Truncate before each file and run files serially|||Dọn bảng trước mỗi file rồi chạy file tuần tự',
          'Use SQLite for the tests so each file gets its own database file|||Dùng SQLite cho test để mỗi file có một file CSDL riêng',
        ],
        correctIndex: 2,
        points: 1,
        explanation: "EN: A rollback only undoes your own transaction; committed rows from another file stay (measured in Chapter 4: 20 of 20 red). Hence the rule in _HOP-DONG and in every integration file: TRUNCATE once in beforeAll, run files one at a time against one database (lesson 4.4).|||VI: Rollback chỉ huỷ transaction của chính bạn; dòng đã commit của file khác vẫn ở đó (đo ở Chương 4: 20/20 đỏ). Vì vậy có luật trong _HOP-DONG và trong mọi file tích hợp: TRUNCATE một lần ở beforeAll, cho các file chạy lần lượt trên một CSDL (bài 4.4).",
      },
      {
        question: "Student Binh, signed in, calls GET /api/bookings/1, which belongs to An. In Chapter 11 he also calls POST /api/bookings/1/cancel. What should the API answer both times, and why?|||Sinh viên Bình đã đăng nhập, gọi GET /api/bookings/1 vốn là của An. Ở Chương 11 Bình còn gọi POST /api/bookings/1/cancel. API nên trả gì cả hai lần, vì sao?",
        options: [
          '403 both times because the student is authenticated but lacks permission|||Cả hai trả 403 vì sinh viên đã đăng nhập nhưng thiếu quyền',
          '404 both times to hide the booking\'s existence|||Cả hai trả 404 để giấu việc lượt đặt tồn tại',
          '401 both times because the user needs to sign in again|||Cả hai trả 401 vì người dùng cần đăng nhập lại',
          '200 both times because bookings are public to students|||Cả hai trả 200 vì sinh viên được xem và sửa mọi lịch',
        ],
        correctIndex: 1,
        points: 1,
        explanation: "EN: LabFlow's API answers 404 for 'missing or not mine' (lesson 5.2; US-11 AC3 in 11.2, with tests for a student, a lecturer and an admin, who gets 200). 403 is the textbook answer for 'authenticated, not allowed', and it is right for a whole route a role may not use (/api/admin/bookings), but for one object it confirms the object exists. 401 is for a missing or invalid token.|||VI: API của LabFlow trả 404 cho 'không có hoặc không phải của tôi' (bài 5.2; US-11 AC3 ở 11.2, có test cho sinh viên, giảng viên và admin, admin nhận 200). 403 là câu trả lời sách vở cho 'đã xác thực, không được phép', và nó đúng cho cả một route mà một vai trò không được dùng (/api/admin/bookings), nhưng với một đối tượng cụ thể, nó xác nhận đối tượng đó có thật. 401 dành cho token thiếu hoặc sai.",
      },
      {
        question: "Two tests in one file both render the booking form. The second fails with 'Found multiple elements with the role button and name Book'. The project runs Vitest without globals. Why, and what does LabFlow Lite do about it?|||Hai test trong một file cùng render form đặt phòng. Test thứ hai đỏ với 'Found multiple elements with the role button and name Book'. Dự án chạy Vitest không bật globals. Vì sao, và LabFlow Lite làm gì?",
        options: [
          'The form renders two Book buttons; use getAllByRole|||Form render hai nút Book; hãy dùng getAllByRole',
          'The DOM persists between files, so change the DOM emulator|||DOM tồn tại giữa các file nên đổi bộ giả lập DOM',
          'The first test forgot to click; add a click|||Test đầu quên bấm; thêm một cú bấm',
          'The old form remains, so register afterEach(cleanup)|||Form cũ vẫn còn nên đăng ký afterEach(cleanup)',
        ],
        correctIndex: 3,
        points: 1,
        explanation: "EN: Measured in lesson 6.1: auto-cleanup hooks into a global afterEach, which does not exist without globals: true, so renders pile up inside one file. The fix lives in the setup file every web test loads.|||VI: Đo ở bài 6.1: tự cleanup móc vào một afterEach toàn cục, thứ không tồn tại khi không có globals: true, nên các lần render chồng lên nhau trong một file. Cách sửa nằm trong file setup mà mọi test web nạp.",
      },
      {
        question: "On the booking page, page.getByLabel('Lab').fill('BE-305') fails: strict mode violation, getByLabel('Lab') resolved to 2 elements. The page has one input labelled Lab. Why, and what is the fix?|||Trên trang đặt phòng, page.getByLabel('Lab').fill('BE-305') đỏ: strict mode violation, getByLabel('Lab') ra 2 phần tử. Trang chỉ có một ô nhập tên Lab. Vì sao, và sửa thế nào?",
        options: [
          "The form also matches, so use exact: true|||Tên form cũng khớp nên dùng exact: true",
          'The page rendered twice; add a wait before fill|||Trang render hai lần; thêm một lần chờ trước fill',
          'Strict mode is a bug in Playwright; turn it off|||Strict mode là bug của Playwright; tắt nó đi',
          'The first match is the intended input, so select it with .first()|||Kết quả đầu là ô cần nhập nên chọn bằng .first()',
        ],
        correctIndex: 0,
        points: 1,
        explanation: "EN: Lesson 7.1 measured it: name matching is case-insensitive and by substring, so the form 'Book a lab' matches 'Lab' too. Strict mode is the safety net that said so.|||VI: Bài 7.1 đo được: so tên không phân biệt hoa thường và theo chuỗi con, nên form 'Book a lab' cũng khớp 'Lab'. Strict mode là lưới an toàn đã nói ra điều đó.",
      },
      {
        question: "A suite for booking.js has 100% statements, branches, functions and lines. Stryker runs it: 39 of 94 mutants killed, score 41.49%. The team lead says: 'We have 100% coverage, ignore Stryker.' What is the right reading?|||Một bộ test cho booking.js đạt 100% câu lệnh, nhánh, hàm và dòng. Stryker chấm nó: diệt 39/94 đột biến, điểm 41,49%. Trưởng nhóm nói: 'Ta có 100% độ phủ, bỏ qua Stryker.' Đọc thế nào mới đúng?",
        options: [
          'The mutation score is wrong because full coverage proves all cases passed|||Điểm mutation sai vì độ phủ đầy đủ chứng minh mọi ca đều đạt',
          'The suite executed every line but its assertions missed 55 changes|||Bộ test chạy mọi dòng nhưng assertion bỏ sót 55 thay đổi',
          'Both numbers are fine; mutation testing is only for libraries|||Cả hai con số đều ổn; mutation testing chỉ dành cho thư viện',
          'Raise the coverage threshold to 100% for branches as well|||Nâng ngưỡng độ phủ nhánh lên 100% luôn',
        ],
        correctIndex: 1,
        points: 1,
        explanation: "EN: Lesson 8.2: the suite asserted with toBeDefined(), so every line ran and almost nothing was checked. Mutation testing measures whether the tests notice a change.|||VI: Bài 8.2: bộ test khẳng định bằng toBeDefined(), nên mọi dòng đều chạy mà gần như không gì được kiểm. Mutation testing đo xem test có nhận ra một thay đổi không.",
      },
      {
        question: "'Two students book one slot at once: exactly one wins' is red in 17 of 50 runs. With --retry=2 it is red in 0 of 50 and the report shows a green tick with '(retry x1)'. The double-booking bug is still in the code. What should the team do?|||Test 'hai sinh viên đặt cùng một khung một lúc: đúng một người thắng' đỏ 17/50 lần. Với --retry=2 nó đỏ 0/50 và báo cáo hiện dấu xanh kèm '(retry x1)'. Bug đặt trùng vẫn còn trong code. Nhóm nên làm gì?",
        options: [
          'Keep the retry because the green runs show the problem is resolved|||Giữ thử lại vì các lượt xanh cho thấy lỗi đã được sửa',
          'Delete the test; it is flaky|||Xoá test; nó chập chờn',
          'Quarantine the test and fix the race|||Tách test ra rồi sửa race condition',
          'Add a sleep(100) between the two bookings|||Thêm sleep(100) giữa hai lượt đặt',
        ],
        correctIndex: 2,
        points: 1,
        explanation: "EN: The test is red because the product is broken some of the time (lessons 8.3, 9.3): retry turned 17/50 into 0/50 without fixing anything. Quarantine keeps the signal visible without blocking everyone, and the real fix (EXCLUDE constraint, Chapter 4) makes it green for the right reason.|||VI: Test đỏ vì sản phẩm hỏng một phần thời gian (bài 8.3, 9.3): retry biến 17/50 thành 0/50 mà không sửa gì. Cách ly giữ tín hiệu còn nhìn thấy mà không chặn mọi người, còn cách sửa thật (ràng buộc EXCLUDE, Chương 4) làm nó xanh đúng lý do.",
      },
      {
        question: "A CI step runs `npx vitest run src/ --reporter=dot | tee unit.log` with no shell: set. The log shows 'Tests 1 failed | 173 passed (174)', yet the step is green. Why, and what is the fix?|||Một bước CI chạy `npx vitest run src/ --reporter=dot | tee unit.log` không khai shell:. Log ghi 'Tests 1 failed | 173 passed (174)', vậy mà bước đó xanh. Vì sao, và sửa thế nào?",
        options: [
          'The runner exits with 0 for a single failure, so change the threshold|||Trình chạy thoát mã 0 khi chỉ có một lỗi nên đổi ngưỡng',
          'The dot reporter hid the failure, so change to a different reporter|||Reporter dot che lỗi nên chuyển sang reporter khác',
          'GitHub ignores the run step’s exit code, so add a log check|||GitHub bỏ qua mã thoát của bước run nên thêm bước kiểm tra log',
          'The successful tee masked the failure, so use shell: bash to enable pipefail|||tee thành công che lỗi nên dùng shell: bash để bật pipefail',
        ],
        correctIndex: 3,
        points: 1,
        explanation: "EN: Lesson 9.3 measured it: without pipefail, '… | tee' reports tee's 0. Declaring shell: bash switches GitHub to bash --noprofile --norc -eo pipefail. Chapter 11's quality report step pipes into $GITHUB_STEP_SUMMARY with tee, so it declares shell: bash, and src/ci/workflow.test.js checks that it does.|||VI: Bài 9.3 đo được: không có pipefail, '… | tee' báo số 0 của tee. Khai shell: bash khiến GitHub chạy bash --noprofile --norc -eo pipefail. Bước báo cáo chất lượng của Chương 11 dẫn qua tee vào $GITHUB_STEP_SUMMARY, nên nó khai shell: bash, và src/ci/workflow.test.js kiểm điều đó.",
      },
      {
        question: "Branch protection requires the check 'naive-gate', a job with needs: [unit] and no if:. On a pull request the unit job fails. What happens to the merge button on GitHub?|||Branch protection đòi check 'naive-gate', một job có needs: [unit] và không có if:. Trên một pull request, job unit đỏ. Nút merge trên GitHub ra sao?",
        options: [
          "Merge stays enabled because the gate is skipped|||Vẫn merge được vì gate bị bỏ qua",
          'Merge is blocked because the gate inherits the failed unit job\'s status|||Merge bị chặn vì gate kế thừa trạng thái lỗi của job unit',
          'GitHub waits forever for naive-gate|||GitHub chờ naive-gate mãi mãi',
          'GitHub reruns the unit job automatically|||GitHub tự chạy lại job unit',
        ],
        correctIndex: 0,
        points: 1,
        explanation: "EN: A job whose needs failed is skipped, not failed, and a skipped required check counts as passed (lesson 9.3, documented with the date it was read). That is why LabFlow's gate is one job, ci-ok, with if: always() and a tested decideMerge that blocks on anything but success; Chapter 11 added mutation and report to its list.|||VI: Một job mà job nó cần bị đỏ thì bị skipped, không phải failed, và một check bắt buộc bị skipped được tính là đạt (bài 9.3, ghi kèm ngày đọc tài liệu). Vì vậy cổng của LabFlow là một job duy nhất, ci-ok, có if: always() và một decideMerge có test, chặn mọi kết quả khác success; Chương 11 thêm mutation và report vào danh sách của nó.",
      },
      {
        question: "The golden-master test of the legacy monthly report (lesson 10.2) is green on every laptop in Ha Noi and in UTC, and red when run with TZ=America/New_York. The approved file was written by the original v0 code. What does this tell you?|||Test golden master của báo cáo tháng cũ (bài 10.2) xanh trên mọi laptop ở Hà Nội và ở UTC, và đỏ khi chạy với TZ=America/New_York. File đã duyệt được ghi bằng chính code v0 gốc. Điều đó nói gì?",
        options: [
          'The approved report has the wrong weekday and needs a fresh snapshot|||Báo cáo đã duyệt ghi sai thứ nên cần tạo snapshot mới',
          "The original code used the local weekday|||Code gốc dùng thứ theo múi giờ địa phương",
          'Golden-master tests are flaky by nature; delete it|||Test golden master vốn chập chờn; xoá nó',
          'New York is not a supported time zone for LabFlow|||New York không phải múi giờ LabFlow hỗ trợ',
        ],
        correctIndex: 1,
        points: 1,
        explanation: "EN: Lesson 10.2 measured it: getDay() reads the local zone, so a date at midnight UTC falls on the previous weekday in New York. Characterization tests pin behaviour; when the behaviour depends on the environment, they reveal it.|||VI: Bài 10.2 đo được: getDay() đọc múi giờ của máy, nên một ngày lúc nửa đêm UTC rơi vào thứ của hôm trước ở New York. Test đặc tả ghim hành vi; khi hành vi phụ thuộc môi trường, chúng làm lộ ra điều đó.",
      },
      {
        question: "In lesson 11.2 a mutant changes the PostgreSQL adapter to read `date` straight from the column instead of to_char(date, 'YYYY-MM-DD'). Every unit and API test stays green. Which layer turns red, and what does the user see?|||Ở bài 11.2, một đột biến đổi adapter PostgreSQL thành đọc `date` thẳng từ cột thay vì to_char(date, 'YYYY-MM-DD'). Mọi test unit và API vẫn xanh. Tầng nào đỏ, và người dùng thấy gì?",
        options: [
          'The UI tests: the date column renders as text|||Test UI: cột ngày hiện thành chữ',
          'None: JSON serialises dates correctly|||Không tầng nào: JSON tự chuyển ngày cho đúng',
          "DB tests fail and cancellation rejects valid bookings|||Test DB lỗi và thao tác huỷ từ chối lịch hợp lệ",
          'E2E tests fail because Playwright reads the wrong date from PostgreSQL|||Test E2E lỗi vì Playwright đọc sai ngày từ PostgreSQL',
        ],
        correctIndex: 2,
        points: 1,
        explanation: "EN: Unit and API tests use the in-memory repository, which stores strings, so they cannot see it; the E2E server of this course also uses the in-memory repository. Only test/integration ran the real adapter, and its contract check on the PostgreSQL-backed API caught the shape (lesson 11.2).|||VI: Test unit và API dùng repository bộ nhớ, vốn lưu chuỗi, nên chúng không thể thấy; server E2E của khoá cũng dùng repository bộ nhớ. Chỉ test/integration chạy adapter thật, và phép kiểm hợp đồng trên API chạy bằng PostgreSQL đã bắt được dạng dữ liệu sai (bài 11.2).",
      },
      {
        question: "Stryker on src/rules/cancel.js: 97.73% on your laptop in Ha Noi (one survivor: ':00+07:00' replaced by \"\" in startsAtVN), 100% on a CI runner in UTC. Same code, same tests. What is going on, and what did LabFlow change?|||Stryker trên src/rules/cancel.js: 97,73% trên laptop của bạn ở Hà Nội (một đột biến sống: ':00+07:00' bị thay bằng \"\" trong startsAtVN), 100% trên runner CI ở UTC. Cùng code, cùng test. Chuyện gì đang xảy ra, và LabFlow đã đổi gì?",
        options: [
          'Both strings refer to the same instant on all machines, so ignore the mutant|||Hai chuỗi chỉ cùng thời điểm trên mọi máy nên bỏ qua mutant',
          'Stryker is non-deterministic; rerun until it says 100%|||Stryker không tất định; chạy lại tới khi nó báo 100%',
          'The test is wrong and must be deleted|||Test sai và phải bị xoá',
          "Local time hides the missing offset, so mutate in UTC|||Giờ địa phương che lỗi thiếu offset nên chạy mutation ở UTC",
        ],
        correctIndex: 3,
        points: 1,
        explanation: "EN: The mutant is only 'equivalent' in one time zone (lesson 11.2): on servers and in CI it is a real bug, cancelling stays open 7 hours too long. Testing in two zones (UTC for pull requests and mutation, Viet Nam at night) covers both directions.|||VI: Đột biến này chỉ 'tương đương' ở một múi giờ (bài 11.2): trên máy chủ và trong CI nó là bug thật, cửa huỷ mở lâu thêm 7 tiếng. Test ở hai múi giờ (UTC cho pull request và mutation, Việt Nam vào ban đêm) phủ cả hai chiều.",
      },
      {
        question: "The first traceability matrix of lesson 11.1 showed US-11 AC6 ('an admin may cancel at any time') proven by 16 API tests. Only two of them involve an admin. Why, and what is the rule?|||Ma trận truy vết đầu tiên của bài 11.1 cho thấy US-11 AC6 ('admin được huỷ bất cứ lúc nào') được 16 test API chứng minh. Chỉ hai trong số đó có admin. Vì sao, và luật là gì?",
        options: [
          'The matrix counts the whole file, so separate the tests into different files|||Ma trận đếm cả file nên tách các test thành file riêng',
          "The describe tag applied to every test inside|||Tag trên describe áp dụng cho mọi test bên trong",
          'Admins are tested indirectly by every API test, so 16 is right|||Admin được test gián tiếp qua mọi test API, nên 16 là đúng',
          'Use a spreadsheet instead of test names|||Dùng bảng tính thay vì tên test',
        ],
        correctIndex: 1,
        points: 1,
        explanation: "EN: A test's full name includes its describe titles, so a range on a describe tags every child (lesson 11.1, first run: 16 for AC2–AC6 alike). A matrix that overclaims is worse than none: it says a criterion is covered when it is not.|||VI: Tên đầy đủ của test có cả tiêu đề các describe, nên một khoảng ghi ở describe gắn nhãn cho mọi test con (bài 11.1, lần chạy đầu: 16 cho AC2–AC6 như nhau). Một ma trận khai khống còn tệ hơn không có: nó nói một tiêu chí đã được phủ khi chưa.",
      },
      {
        question: "After tagging '31 seats waits for approval' with (BR-06), the old E2E test 'a booking by an shows up in the admin list' became flaky in Firefox: strict mode violation, getByRole('row', { name: /QA-912/ }) resolved to 2 elements. Nothing in the app changed. What happened?|||Sau khi gắn nhãn (BR-06) cho '31 seats waits for approval', test E2E cũ 'a booking by an shows up in the admin list' trở nên chập chờn trên Firefox: strict mode violation, getByRole('row', { name: /QA-912/ }) ra 2 phần tử. Ứng dụng không đổi gì. Chuyện gì đã xảy ra?",
        options: [
          "The renamed test got a colliding lab code|||Test đổi tên nhận mã phòng bị trùng",
          'Firefox rendered two copies of the same table after the test name changed|||Firefox render hai bản của cùng bảng sau khi đổi tên test',
          'The admin list shows cancelled bookings now; filter them out|||Danh sách admin giờ hiện cả lượt đã huỷ; lọc chúng ra',
          'Add retries: 2 in the Firefox project|||Thêm retries: 2 cho project Firefox',
        ],
        correctIndex: 0,
        points: 1,
        explanation: "EN: Measured in lesson 11.3: the two Firefox tests got QA-912, and the admin test failed whenever the other one had already booked (order-dependent, hence 'flaky'). The birthday problem: 1 − e^(−25·24/(2·900)) ≈ 28%. Retries would hide a test-data collision that will hit again with every new test. Renaming for traceability was harmless; the hidden coupling through the hash was the bug.|||VI: Đo ở bài 11.3: hai test Firefox cùng nhận QA-912, và test admin đỏ mỗi khi test kia đã đặt trước (phụ thuộc thứ tự, nên 'chập chờn'). Bài toán ngày sinh: 1 − e^(−25·24/(2·900)) ≈ 28%. Retry sẽ giấu một va chạm dữ liệu test, thứ sẽ trúng lại với mỗi test mới. Đổi tên để truy vết là vô hại; mối nối ngầm qua hàm băm mới là bug.",
      },
    ],
  },
};
