/**
 * Testing · Mục 0 · Quiz Mục 0 (10 câu tình huống). BÀI MỚI 31/10/2026, slug tst-0-4-quiz.
 * Đáp án rải: A ×3 (câu 2, 5, 10) · B ×2 (4, 7) · C ×3 (1, 6, 9) · D ×2 (3, 8).
 */
export default {
  title: 'Section 0 check — 10 scenario questions|||Kiểm tra Mục 0 — 10 câu tình huống',
  slug: 'tst-0-4-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống về Mục 0: test là gì, error/defect/failure, kim tự tháp, sự cố thật, chạy Vitest — mỗi câu có giải thích vì sao đúng và vì sao phương án hấp dẫn nhất lại sai.',
  content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Check</span>
<h2>Section 0 check</h2>
<p class="lead">Ten scenario questions. Each answer comes with an explanation — read it even when you were right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain a test as “known input → compare actual with expected → pass/fail”.</li>
<li>I can tell error, defect and failure apart with a LabFlow example.</li>
<li>I can say where a check belongs: unit, integration/API or end-to-end — and why.</li>
<li>I can name the missing test in at least two of the five real incidents.</li>
<li>I can create a Vitest project, run it, filter it and read a red result.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Kiểm tra</span>
<h2>Kiểm tra Mục 0</h2>
<p class="lead">Mười câu tình huống. Câu nào cũng có giải thích — đọc kể cả khi bạn trả lời đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được test là "đầu vào đã biết → so thực tế với mong đợi → đạt/không đạt".</li>
<li>Tôi phân biệt được error, defect, failure bằng một ví dụ LabFlow.</li>
<li>Tôi nói được một phép kiểm nên nằm ở cấp nào: unit, tích hợp/API hay đầu-cuối — và vì sao.</li>
<li>Tôi gọi tên được cái test còn thiếu trong ít nhất hai trong năm sự cố thật.</li>
<li>Tôi tạo được dự án Vitest, chạy, lọc và đọc được một kết quả đỏ.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A teammate says: "All 40 tests of the booking module are green, so it has no bugs." What is the best reply?|||Một bạn cùng nhóm nói: "40 test của module đặt phòng xanh hết, vậy là nó không còn lỗi." Câu đáp tốt nhất là gì?',
        options: [
          'Right, 40 green tests prove the module is correct|||Đúng, 40 test xanh chứng minh module đúng',
          'Full line coverage would prove the module has no bugs|||Độ phủ dòng 100% sẽ chứng minh module hết lỗi',
          'Green tests confirm only the cases they check|||Test xanh chỉ xác nhận các trường hợp đã kiểm',
          'Only if the tests were written before the code (TDD)|||Chỉ đúng khi test được viết trước code (TDD)',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Tests check only what they were written to check, the broken parseTime still passed the 07:00 test. “100% coverage” is tempting but wrong: coverage counts executed lines, not checked behaviour (Chapter 8 shows a bug surviving 100% coverage).|||VI: Test chỉ kiểm đúng những gì nó được viết để kiểm, bản parseTime hỏng vẫn qua test 07:00. "Độ phủ 100%" nghe hấp dẫn nhưng sai: độ phủ đếm dòng đã chạy, không đếm hành vi đã được kiểm (Chương 8 cho thấy một lỗi sống sót qua độ phủ 100%).',
      },
      {
        question: 'A developer reads BR-05 "at most 14 days ahead" and writes daysAhead < 14. A student books exactly 14 days ahead and sees "not allowed". In this story, what is the FAILURE?|||Lập trình viên đọc BR-05 "đặt trước tối đa 14 ngày" và viết daysAhead < 14. Một sinh viên đặt đúng 14 ngày và thấy "không được phép". Trong câu chuyện này, đâu là FAILURE?',
        options: [
          'The rejection of a valid booking|||Việc từ chối lượt đặt hợp lệ',
          'The use of < instead of <= in the condition|||Việc dùng < thay cho <= trong điều kiện',
          'The developer misunderstanding "at most"|||Việc lập trình viên hiểu sai chữ "tối đa"',
          'The missing test for 14 days|||Việc thiếu test cho 14 ngày',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Failure = wrong behaviour when the software runs. The misunderstanding is the error, the < line is the defect. The missing test is a gap in testing, not part of the chain.|||VI: Failure = hành vi sai khi phần mềm chạy. Hiểu sai là error, dòng < là defect. Thiếu test là lỗ hổng trong kiểm thử, không nằm trong chuỗi error → defect → failure.',
      },
      {
        question: 'LabFlow Lite must never store two bookings for BE-201 that overlap in time, and the rule is enforced by a PostgreSQL constraint. Which test proves it best?|||LabFlow Lite không bao giờ được lưu hai lượt đặt BE-201 trùng giờ nhau, và luật được cưỡng chế bằng một ràng buộc PostgreSQL. Test nào chứng minh tốt nhất?',
        options: [
          'A unit test of checkSlot with two time ranges|||Một unit test cho checkSlot với hai khoảng giờ',
          'An end-to-end test that books twice in the browser|||Một test đầu-cuối đặt hai lần trên trình duyệt',
          'Insert overlapping bookings into an array and check the second result|||Thêm hai lượt trùng giờ vào mảng rồi kiểm tra kết quả thứ hai',
          'Insert overlapping bookings into PostgreSQL and expect a rejection|||Thêm hai lượt trùng giờ vào PostgreSQL và chờ lỗi',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: The rule lives in the database, so only a real database can prove it, an array in memory proves the array, not the constraint. An E2E test would also hit it, but slowly and with a vague failure; rule of thumb: a join goes to an integration test.|||VI: Luật nằm trong cơ sở dữ liệu nên chỉ database thật mới chứng minh được, mảng trong bộ nhớ chỉ chứng minh cái mảng, không phải ràng buộc. Test đầu-cuối cũng chạm tới, nhưng chậm và báo lỗi mơ hồ; kinh nghiệm: chỗ nối thì test tích hợp.',
      },
      {
        question: 'Lesson 0.2 measured 200 unit checks in 3 ms and 200 HTTP checks through Express in 149–207 ms. What is the right conclusion?|||Bài 0.2 đo được 200 lần kiểm unit mất 3 ms và 200 lần kiểm HTTP qua Express mất 149–207 ms. Kết luận đúng là gì?',
        options: [
          'HTTP tests are useless; write only unit tests|||Test HTTP vô dụng; chỉ nên viết unit test',
          'Choose the lowest level that catches the defect and keep HTTP checks for routing|||Chọn mức thấp nhất bắt được lỗi và giữ test HTTP cho phần định tuyến',
          'The measurement is meaningless because timings vary between laptops|||Phép đo vô nghĩa vì thời gian khác nhau giữa các máy',
          'Prefer unit tests because faster checks give stronger evidence|||Ưu tiên unit test vì kiểm tra nhanh hơn thì đáng tin hơn',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Absolute timings vary, the 50–70× ratio does not. Speed is not confidence: API tests prove the parts fit (JSON, routes, status codes), which unit tests cannot. Hence the pyramid, proportion, not elimination.|||VI: Thời gian tuyệt đối thì thay đổi, tỉ lệ 50–70 lần thì không. Nhanh không có nghĩa là đáng tin hơn: test API chứng minh các mảnh khớp nhau (JSON, route, mã trạng thái), điều unit test không làm được. Vì vậy mới có kim tự tháp, tỉ lệ, không phải loại bỏ.',
      },
      {
        question: 'A team’s suite is 80% browser tests, takes 40 minutes, and fails "randomly"; people re-run until green. What is this called, and what is the fix?|||Bộ test của một đội có 80% là test trình duyệt, chạy 40 phút và hỏng "ngẫu nhiên"; mọi người chạy lại tới khi xanh. Hiện tượng này gọi là gì, sửa thế nào?',
        options: [
          'An ice-cream cone, move checks down to the lowest level that still catches the defect|||Mô hình kem ốc quế, chuyển mỗi phép kiểm xuống mức thấp nhất còn bắt được lỗi',
          'The testing trophy; it is fine as long as integration tests are the biggest part|||Chiếc cúp; không sao miễn tầng tích hợp là lớn nhất',
          'A healthy pyramid, run the browser tests on faster machines|||Tháp kiểm thử hợp lý, chạy test trình duyệt trên máy nhanh hơn',
          'Normal flakiness; add automatic retries to every test|||Chập chờn bình thường; thêm tự động chạy lại cho mọi test',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Mostly UI tests on top of few unit tests is the ice-cream cone. Retries hide the problem and the trophy also wants few E2E tests, the cure is pushing checks down.|||VI: Phần lớn là test giao diện trên một ít unit test chính là "cây kem". Chạy lại tự động chỉ che vấn đề, còn chiếc cúp cũng muốn ít test đầu-cuối, cách chữa là đẩy phép kiểm xuống thấp.',
      },
      {
        question: 'In the CrowdStrike 2024 root-cause report, why did tests not catch the 21-vs-20 field mismatch?|||Theo báo cáo nguyên nhân gốc của CrowdStrike 2024, vì sao test không bắt được chuyện 21 trường so với 20 trường?',
        options: [
          'There were no tests at all for the sensor|||Phần mềm cảm biến không hề có test nào',
          'The tests ran on Linux instead of the target Windows systems|||Test chạy trên Linux thay vì Windows như máy đích',
          'The wildcard match skipped reading field 21|||Wildcard khiến test bỏ qua việc đọc trường 21',
          'The update was too large for the test servers|||Bản cập nhật quá lớn so với máy test',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The report says the mismatch evaded several layers of validation and testing, partly because of wildcard matching on the 21st input. Tests existed, they just never exercised the risky value. Lesson: vary every input.|||VI: Báo cáo nói sự lệch nhau lọt qua nhiều lớp kiểm tra và kiểm thử, một phần vì trường thứ 21 được so bằng wildcard. Test có tồn tại, chỉ là chưa bao giờ chạy giá trị nguy hiểm. Bài học: thay đổi mọi đầu vào.',
      },
      {
        question: 'Your package.json has "test": "vitest run". How does a CI server know your tests failed?|||package.json của bạn có "test": "vitest run". Máy chủ CI biết test hỏng bằng cách nào?',
        options: [
          'It scans the output for the word FAIL after each run|||CI tìm chữ FAIL trong output sau mỗi lần chạy',
          'It checks for a nonzero exit code|||CI kiểm tra mã thoát khác 0',
          'It reads the red colour of the output|||Nó đọc màu đỏ của output',
          'It counts the ✓ symbols|||Nó đếm số dấu ✓',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Every tool in CI communicates through exit codes: 0 = success, non-zero = failure. Colours disappear when output is not a terminal, and text formats change between versions.|||VI: Mọi công cụ trong CI giao tiếp bằng mã thoát: 0 = thành công, khác 0 = thất bại. Màu sắc biến mất khi output không phải terminal, còn định dạng chữ thay đổi giữa các phiên bản.',
      },
      {
        question: 'You run node src/rules/time.test.js and get "TypeError: Cannot read properties of undefined (reading \'config\')" from inside node_modules/vitest. What is wrong?|||Bạn chạy node src/rules/time.test.js và nhận "TypeError: Cannot read properties of undefined (reading \'config\')" từ bên trong node_modules/vitest. Sai ở đâu?',
        options: [
          'The project needs a vitest.config.js file to load test globals|||Dự án cần vitest.config.js để nạp biến toàn cục cho test',
          'Node is older than 22.12|||Node cũ hơn 22.12',
          'The import path ./time.js is wrong|||Đường dẫn import ./time.js bị sai',
          'The file needs the Vitest runner|||File cần chạy bằng Vitest',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: describe/it need the runner to prepare them; called directly, Vitest’s internals are undefined. Vitest works without a config file, so “missing config” is the tempting but wrong answer.|||VI: describe/it cần bộ chạy chuẩn bị trước; gọi thẳng thì phần bên trong Vitest là undefined. Vitest chạy được không cần file cấu hình, nên "thiếu config" là đáp án hấp dẫn nhưng sai.',
      },
      {
        question: 'You type npx vitest inside an AI coding agent’s terminal. It runs the tests once and exits instead of watching. Why?|||Bạn gõ npx vitest trong terminal của một agent lập trình AI. Nó chạy test một lượt rồi thoát, không vào chế độ watch. Vì sao?',
        options: [
          'Watch mode was removed in Vitest 5|||Chế độ watch đã bị bỏ ở Vitest 5',
          'Vitest needs watch: true in the configuration to watch files|||Vitest cần watch: true trong cấu hình để theo dõi file',
          'Vitest detected a noninteractive session|||Vitest nhận ra phiên không tương tác',
          'Watch mode only works with TypeScript files|||Chế độ watch chỉ chạy với file TypeScript',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Vitest 5’s default is watch: !isCI && stdin.isTTY && !isAgent. In your own interactive terminal, npm run test:watch watches as expected.|||VI: Mặc định của Vitest 5 là watch: !isCI && stdin.isTTY && !isAgent. Trong terminal tương tác của chính bạn, npm run test:watch vẫn theo dõi bình thường.',
      },
      {
        question: 'A classmate on Node 20 cannot get Vitest 5 to work. What should they do first?|||Một bạn cùng lớp dùng Node 20 không chạy được Vitest 5. Việc đầu tiên nên làm là gì?',
        options: [
          'Upgrade to a supported version such as Node 22.12 or Node 24|||Nâng lên phiên bản được hỗ trợ như Node 22.12 hoặc Node 24',
          'Delete the lockfile and reinstall Vitest on Node 20|||Xoá lockfile rồi cài lại Vitest trên Node 20',
          'Switch to Jest, which supports every Node version|||Chuyển sang Jest vì Jest chạy với mọi phiên bản Node',
          'Add "type": "commonjs" to package.json|||Thêm "type": "commonjs" vào package.json',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Vitest 5’s engines field excludes Node 20. Reinstalling does not change the Node version, and switching runners dodges the problem instead of fixing it.|||VI: Trường engines của Vitest 5 không chấp nhận Node 20. Cài lại gói không đổi được phiên bản Node, còn đổi bộ chạy test là né chứ không sửa vấn đề.',
      },
    ],
  },
};
