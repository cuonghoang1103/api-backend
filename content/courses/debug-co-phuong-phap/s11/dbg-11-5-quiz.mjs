/**
 * 11.5 — Kiểm tra Chương 11 (soạn 24/11/2026). 10 câu; đáp án dựa trên output chạy thật của bài 11.1–11.4
 * (Chrome 150 + CDP, HAR, node --test, git, PostgreSQL 16, dữ liệu Lab 10.5). Phân bố đáp án: A2 B3 C3 D2.
 */
export default {
  title: '11.5 — Chapter 11 quiz|||11.5 — Kiểm tra Chương 11',
  slug: 'dbg-11-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: báo cáo "Lỗi đặt lịch" thiếu gì, thu nhỏ ra biên 255/256 và đếm ký tự hay byte, severity khác priority, HAR "sanitized" của Chrome còn sót mật khẩu và token trong body/URL, request id trong bug report, commit "fix bug" chỉ thêm maxlength, test chặn tái phát phải đỏ trước, .length đếm đơn vị UTF-16, 5 Whys dừng ở một người, hành động postmortem có người và hạn.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, all taken from runs in this chapter. Read the explanation after submitting.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can turn "it doesn't work" into a report a stranger reproduces in five minutes.</li>
<li>I can tell severity from priority and justify both.</li>
<li>I never attach a HAR, log or cURL command without scanning it for secrets.</li>
<li>I only trust a regression test I have seen fail on the old code.</li>
<li>I can write a one-page postmortem with data, factors and owned actions, without blame.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, đều lấy từ các lần chạy trong chương này. Đọc phần giải thích sau khi nộp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi biến được câu "nó không chạy" thành một báo cáo mà người lạ tái hiện trong năm phút.</li>
<li>Tôi phân biệt được severity với priority và giải thích được cả hai.</li>
<li>Tôi không bao giờ đính kèm HAR, log hay lệnh cURL khi chưa soát bí mật.</li>
<li>Tôi chỉ tin một test chặn tái phát khi đã thấy nó hỏng trên mã cũ.</li>
<li>Tôi viết được postmortem một trang có dữ liệu, các yếu tố và hành động có người nhận, không đổ lỗi.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'You receive: "Booking error — booking doesn\'t work, please fix asap" with a screenshot of "Có lỗi xảy ra". What is the most useful first reply?|||Bạn nhận được: "Lỗi đặt lịch — đặt lịch không được, fix gấp" kèm ảnh "Có lỗi xảy ra". Câu trả lời đầu tiên có ích nhất là gì?',
        options: [
          'Close the report until a trace arrives|||Đóng báo cáo đến khi có trace',
          'Ask for missing input and timing|||Hỏi thêm đầu vào và thời điểm lỗi',
          'Ask for the password to reproduce the exact session|||Xin mật khẩu để tái hiện đúng phiên',
          'Restart the API and ask the user to try again|||Khởi động lại API rồi nhờ người dùng thử lại',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: A vague report needs the missing context, not a verdict. Never ask for a password; use a test account or ask for a sanitized HAR.|||VI: Báo cáo mơ hồ cần bổ sung bối cảnh, không cần một phán quyết. Đừng bao giờ xin mật khẩu; dùng tài khoản test hoặc xin HAR đã che.',
      },
      {
        question: 'Tests return 201 at 255 characters (including 765 bytes of Vietnamese) and 500 at 256. Which title describes the observed boundary?|||Phép thử trả 201 ở 255 ký tự (kể cả tiếng Việt dài 765 byte) và 500 ở 256 ký tự. Tiêu đề nào mô tả đúng ranh giới đã đo?',
        options: [
          'POST /api/dat-lich returns 500 for notes over 255 characters|||POST /api/dat-lich trả 500 khi ghi chú dài hơn 255 ký tự',
          'POST /api/dat-lich returns 500 for notes over 255 bytes|||POST /api/dat-lich trả 500 khi ghi chú dài hơn 255 byte',
          'POST /api/dat-lich fails on Vietnamese text in every note|||POST /api/dat-lich lỗi với tiếng Việt trong mọi ghi chú',
          'POST /api/dat-lich rejects notes with exactly 255 characters|||POST /api/dat-lich từ chối ghi chú đúng 255 ký tự',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: 765 bytes passed, so the limit counts characters. "Database error" is a guess; the symptom, place and boundary are facts.|||VI: 765 byte vẫn qua, vậy giới hạn đếm theo ký tự. "Lỗi cơ sở dữ liệu" là phỏng đoán; triệu chứng, nơi xảy ra và biên mới là sự thật.',
      },
      {
        question: 'A fictional product name is misspelled on the home page before tomorrow’s demo. Under the lesson’s severity and priority scale, how do you classify it?|||Tên sản phẩm giả định bị viết sai trên trang chủ trước buổi demo ngày mai. Theo thang severity và priority của bài, phân loại thế nào?',
        options: [
          'Critical / P0',
          'Major / P3',
          'Trivial / P1',
          'Trivial / P3',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Technically trivial, but the business wants it fixed today. Severity and priority are independent; the lead decides priority.|||VI: Về kỹ thuật là trivial, nhưng doanh nghiệp muốn sửa trong hôm nay. Severity và priority độc lập với nhau; trưởng nhóm quyết định priority.',
      },
      {
        question: 'You export "HAR (sanitized)" from Chrome DevTools after logging in. In lesson 11.1, what was still inside?|||Bạn xuất "HAR (sanitized)" từ Chrome DevTools sau khi đăng nhập. Ở bài 11.1, trong đó vẫn còn gì?',
        options: [
          'Only timing and response size information|||Chỉ thông tin thời gian và dung lượng phản hồi',
          'Only the Cookie header from the login request|||Chỉ header Cookie của request đăng nhập',
          'Authorization headers from all requests|||Header Authorization của mọi request',
          'Passwords and tokens in bodies and URLs|||Mật khẩu và token trong body và URL',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Chrome documents that the sanitized export excludes Cookie, Set-Cookie and Authorization headers — nothing more. 4 of 8 secrets remained. Okta 2023: session tokens in support HAR files were used to hijack 5 customers\' sessions.|||VI: Chrome ghi rõ bản sanitized bỏ header Cookie, Set-Cookie và Authorization — không hơn. Còn 4 trên 8 chỗ bí mật. Okta 2023: session token trong HAR gửi bộ phận hỗ trợ bị dùng để chiếm phiên của 5 khách.',
      },
      {
        question: 'Why should the request id from the 500 response go into the bug report?|||Vì sao nên đưa request id của phản hồi 500 vào bug report?',
        options: [
          'It proves the user logged in successfully|||Nó chứng minh người dùng đăng nhập thành công',
          'It links the response to the log entry|||Nó nối phản hồi với đúng dòng log',
          'It lets the developer replay the request|||Nó cho phép lập trình viên phát lại request',
          'It satisfies a mandatory HTTP requirement|||Nó đáp ứng yêu cầu bắt buộc của HTTP',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Without it, the developer searches logs by time and guesses. With it, the report links directly to the server\'s view of the failure.|||VI: Không có nó, dev phải lục log theo giờ rồi đoán. Có nó, báo cáo nối thẳng tới góc nhìn của server về lỗi.',
      },
      {
        question: 'A UI fix sets maxlength="255" and all tests pass. A direct API call with 256 characters still returns 500. What follows?|||Bản sửa UI đặt maxlength="255" và mọi test đều qua. Gọi thẳng API với 256 ký tự vẫn trả 500. Kết luận gì?',
        options: [
          'The browser limit also validates the API|||Giới hạn trình duyệt cũng kiểm tra API',
          'The API still fails on a long note|||API vẫn lỗi với ghi chú dài',
          'The test suite now covers long notes|||Bộ test giờ bao quát ghi chú dài',
          'The database truncates long notes automatically|||CSDL tự cắt ngắn ghi chú dài',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: A UI limit is not a rule; every other client bypasses it. Green tests that never exercise the bug prove nothing about it.|||VI: Giới hạn trên giao diện không phải luật; mọi client khác đều đi vòng qua được. Test xanh mà không bao giờ chạy tới lỗi thì chẳng chứng minh gì về lỗi đó.',
      },
      {
        question: 'You wrote a fix and a new test; the test passes. What must you still do before trusting the test?|||Bạn đã viết bản sửa và một test mới; test qua. Còn phải làm gì trước khi tin test này?',
        options: [
          'Trust the green run because the new test passes|||Tin kết quả xanh vì test mới qua',
          'Run the same test ten times on the fixed code|||Chạy cùng test mười lần trên mã đã sửa',
          'Run the test on old code and verify why it fails|||Chạy test trên mã cũ và kiểm tra lý do lỗi',
          'Ask a reviewer to check the name of the test|||Nhờ người review xem tên test',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: A regression test proves the fix only if it is red without it. In 11.2 two of the three new tests were green on the old code too — useful guards, not proof.|||VI: Test chặn tái phát chỉ chứng minh được bản sửa khi nó đỏ lúc chưa có bản sửa. Ở 11.2, hai trong ba test mới cũng xanh trên mã cũ — là lưới chặn hữu ích, không phải bằng chứng.',
      },
      {
        question: 'Which expected result exposes the difference between JavaScript length and PostgreSQL varchar(255) when each emoji is a single 😀 code point?|||Kết quả mong đợi nào cho thấy khác biệt giữa độ dài JavaScript và PostgreSQL varchar(255) khi mỗi emoji là một điểm mã 😀?',
        options: [
          '256 ASCII letters → 400|||256 chữ ASCII → 400',
          'An empty note → 201|||Ghi chú rỗng → 201',
          '255 emoji → 201|||255 emoji → 201',
          '255 ASCII letters → 201|||255 chữ ASCII → 201',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: JavaScript .length counts UTF-16 code units; PostgreSQL counts characters. [...s].length counts code points. Boundary tests with multi-byte data catch it.|||VI: .length của JavaScript đếm đơn vị UTF-16; PostgreSQL đếm ký tự. [...s].length đếm code point. Test biên với dữ liệu nhiều byte bắt được lỗi này.',
      },
      {
        question: 'A five-whys review ends at “the PM changed the flag” even though every route slowed down. What is missing?|||Phân tích 5 lần hỏi vì sao dừng ở “PM đổi cờ” dù mọi route đều chậm. Còn thiếu gì?',
        options: [
          'It identifies the only cause that needs action|||Nó xác định nguyên nhân duy nhất cần xử lý',
          'It should name the developer who added the flag|||Nó nên nêu tên lập trình viên thêm cờ',
          'It should stop after exactly seven questions|||Nó nên dừng sau đúng bảy câu hỏi',
          'It misses system factors such as event-loop blocking|||Nó bỏ sót yếu tố hệ thống như nghẽn event loop',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Allspaw (2014): we "find" a root cause where we stop looking. The flag tool allowed a 0 → 25% jump, test data had no null rooms, the app histogram missed the wait — all contributed.|||VI: Allspaw (2014): ta "tìm thấy" nguyên nhân gốc ở chỗ ta thôi tìm. Công cụ cờ cho nhảy 0 → 25%, dữ liệu test không có phòng null, histogram của ứng dụng không thấy thời gian chờ — đều góp phần.',
      },
      {
        question: 'Which action item has a measurable outcome, an owner and a deadline?|||Việc nào có kết quả đo được, người phụ trách và hạn hoàn thành?',
        options: [
          'Alert on p99 lag above 100 ms, SRE, due 28 Nov|||Báo lag p99 trên 100 ms, SRE, hạn 28/11',
          'Ask everyone to be more careful with deployments|||Nhắc mọi người cẩn thận hơn khi triển khai',
          'Improve monitoring across the whole service|||Cải thiện giám sát trên toàn bộ service',
          'Require approval for all changes to feature flags|||Yêu cầu phê duyệt mọi thay đổi cờ tính năng',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: One owner, a date, and a change to the system that does not depend on people remembering. "Be careful" and person-targeted rules are not actions.|||VI: Một người phụ trách, một hạn, và một thay đổi trong hệ thống không phụ thuộc vào trí nhớ con người. "Cẩn thận hơn" và luật nhắm vào một người không phải hành động.',
      },
    ],
  },
};
