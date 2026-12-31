/**
 * Testing · Chương 10B · Quiz Chương 10B (10 câu tình huống). BÀI MỚI 24/11/2026, slug tst-10b-8-quiz.
 * Đáp án rải: A ×2 (câu 3, 8) · B ×3 (1, 5, 9) · C ×3 (2, 6, 10) · D ×2 (4, 7). Mọi con số trong câu hỏi lấy từ output thật của chương.
 */
export default {
  title: 'Chapter 10B check — 10 scenario questions|||Kiểm tra Chương 10B — 10 câu tình huống',
  slug: 'tst-10b-8-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống về Chương 10B: tầng biến nào thắng, forEach trên danh sách rỗng, biến gõ sai tên làm test IDOR xanh, assertion trong callback không done, token hết hạn giữa lượt chạy, "{{seats}}" trong ngoặc kép, đọc lượt CI đỏ dây chuyền, artifact nào được công khai, mock trả 201 cho giờ lệch lưới, và test đặt sát giờ ở sai phòng.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10B · Check</span>
<h2>Chapter 10B check</h2>
<p class="lead">Ten scenarios about testing an API with Postman and Newman. Every number in the questions comes from a real run in this chapter. Every answer is explained, including why the most tempting wrong option is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can organise a collection with folders, environments and variables, and I know which scope wins.</li>
<li>I can write test scripts that fail for the right reason, including asynchronous ones.</li>
<li>I can run a collection with auth, data files and Newman in CI, and read a red report.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10B · Kiểm tra</span>
<h2>Kiểm tra Chương 10B</h2>
<p class="lead">Mười tình huống về test API bằng Postman và Newman. Mọi con số trong câu hỏi đều lấy từ một lượt chạy thật trong chương. Câu nào cũng có giải thích, kể cả vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi sắp xếp được collection với folder, environment và biến, và biết tầng biến nào thắng.</li>
<li>Tôi viết được test script đỏ đúng lý do, kể cả script bất đồng bộ.</li>
<li>Tôi chạy được collection có auth, tệp dữ liệu và Newman trong CI, và đọc được một báo cáo đỏ.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'The variable who is defined as a global ("global"), a collection variable ("collection") and in the loaded environment ("environment"). No data file, no script sets it. Which value is sent?|||Biến who được định nghĩa ở global ("global"), ở collection ("collection") và trong environment đang nạp ("environment"). Không có tệp dữ liệu, không script nào đặt nó. Giá trị nào được gửi?',
        options: [
          'The global value “global”|||Giá trị toàn cục “global”',
          'The environment value “environment”|||Giá trị môi trường “environment”',
          'The collection value “collection”|||Giá trị collection “collection”',
          'An error for duplicate names|||Lỗi trùng tên biến',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured in lesson 10B.1: with an environment loaded, the sent value was "environment"; adding a data row made it "data"; a local value set in the pre-request beat everything.|||VI: Đo ở bài 10B.1: có environment thì giá trị gửi đi là "environment"; thêm một dòng data thành "data"; giá trị local đặt trong pre-request thắng tất cả.',
      },
      {
        question: 'pm.test("every booking is CONFIRMED", () => pm.response.json().forEach((b) => pm.expect(b.status).to.eql("CONFIRMED"))) is green for a lecturer who has no bookings. What is going on?|||pm.test("every booking is CONFIRMED", () => pm.response.json().forEach((b) => pm.expect(b.status).to.eql("CONFIRMED"))) xanh với một giảng viên chưa có lượt đặt nào. Chuyện gì đang xảy ra?',
        options: [
          'The runner checked a default booking supplied by Postman|||Trình chạy kiểm tra lượt đặt mẫu do Postman tạo',
          'Postman skipped the test when it detected an empty JSON response|||Postman bỏ qua test khi thấy phản hồi JSON rỗng',
          'The empty array gave forEach no items to check|||Mảng rỗng nên forEach không gọi callback',
          'The response was not JSON, so json() returned undefined|||Phản hồi không phải JSON nên json() trả undefined',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: In lesson 10B.2 the trap T1 was green and its fixed version, which asks for length.above(0) first, was red for the same response.|||VI: Ở bài 10B.2 bẫy T1 xanh còn bản sửa, đòi length.above(0) trước, đỏ với cùng phản hồi.',
      },
      {
        question: 'The request "Another student cannot read it" uses GET {{baseUrl}}/api/bookings/{{bookingID}} while the variable saved earlier is bookingId. The test expects 404 and is green. What is the best reaction?|||Request "Another student cannot read it" dùng GET {{baseUrl}}/api/bookings/{{bookingID}} trong khi biến đã lưu là bookingId. Test chờ 404 và xanh. Phản ứng tốt nhất là gì?',
        options: [
          'Fix the variable name and check the decoded URL|||Sửa tên biến rồi kiểm tra URL đã giải mã',
          'Nothing, 404 is the expected answer, so the API is safe from IDOR|||Không làm gì, 404 là câu trả lời mong đợi, nên API an toàn khỏi IDOR',
          'Change the expected status to 403 to test the permission check more strictly|||Đổi mã mong đợi thành 403 để kiểm tra quyền chặt hơn',
          'Add pm.expect(pm.request.url.toString()).to.not.include("{{"), that alone catches it|||Thêm pm.expect(pm.request.url.toString()).to.not.include("{{"), một mình nó là bắt được',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: The request used %7B%7BbookingID%7D%7D as the ID. Decoding reveals the unresolved placeholder. Check that the URL contains the saved bookingId before treating the 404 as evidence of an access check.|||VI: Request dùng %7B%7BbookingID%7D%7D làm ID. Giải mã URL sẽ thấy biến chưa được thay. Bạn cần kiểm tra URL có đúng bookingId đã lưu rồi mới kết luận mã 404 phản ánh việc kiểm tra quyền.',
      },
      {
        question: 'Inside pm.test("admin list", () => { pm.sendRequest(url, (err, res) => pm.expect(res.code).to.eql(200)); }) the second request answers 401. What does the run report?|||Bên trong pm.test("admin list", () => { pm.sendRequest(url, (err, res) => pm.expect(res.code).to.eql(200)); }) request thứ hai trả 401. Lượt chạy báo gì?',
        options: [
          'The test fails because Postman waits for the callback|||Test đỏ vì Postman chờ callback chạy xong',
          'The test throws a TypeError because res is undefined|||Test báo TypeError vì res chưa có giá trị',
          'The test hangs because the callback received a 401|||Test bị treo vì callback nhận mã 401',
          'The test passes because it returns before the callback runs|||Test xanh vì kết thúc trước khi callback chạy',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: The test function returns before the callback checks the response. In the lesson the log showed 401 while the test passed. Use the done callback to signal completion after checking the response.|||VI: Hàm test kết thúc trước khi callback kiểm tra phản hồi. Trong bài, log hiện 401 mà test vẫn xanh. Bạn dùng callback done để báo test đã xong sau khi kiểm tra phản hồi.',
      },
      {
        question: 'A nightly collection logs in once, then makes 300 requests over 20 minutes. Tokens live 15 minutes. From request 230 on, everything is 401. Best fix?|||Collection chạy đêm đăng nhập một lần rồi gửi 300 request trong 20 phút. Token sống 15 phút. Từ request 230 trở đi, tất cả là 401. Cách sửa tốt nhất?',
        options: [
          'Extend token lifetime to a full day in every environment|||Kéo dài hiệu lực token lên một ngày ở mọi môi trường',
          'Renew the token with a collection pre-request script before it expires|||Làm mới token bằng script trước request của collection trước khi hết hạn',
          'Add --delay-request so the run is slower and more stable|||Thêm --delay-request để lượt chạy chậm và ổn định hơn',
          'Mark the 401 tests as allowed failures with --suppress-exit-code|||Đánh dấu các test 401 là được phép đỏ bằng --suppress-exit-code',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: In lesson 10B.3 a two-second token produced two 401 responses in three requests. Renewing the token before expiry let all three pass. Delaying requests consumes more of the token lifetime. Suppressing the exit code hides failures from CI.|||VI: Trong bài 10B.3, token sống hai giây nên hai trong ba request nhận mã 401. Làm mới token trước khi hết hạn giúp cả ba request qua. Trì hoãn request khiến token dễ hết hạn hơn. Bỏ qua mã thoát khiến CI không nhận ra lỗi.',
      },
      {
        question: 'With body "seats": "{{seats}}" and a CSV of 15 boundary cases, 12 cases are red and 3 are green ("0 seats", "201 seats", "hour 24", all expecting 400 VALIDATION). What do the 3 green cases prove?|||Với body "seats": "{{seats}}" và một CSV 15 ca biên, 12 ca đỏ và 3 ca xanh ("0 seats", "201 seats", "hour 24", đều chờ 400 VALIDATION). Ba ca xanh chứng minh điều gì?',
        options: [
          'They confirm the server correctly checks the limits on seats and hours|||Chúng xác nhận server kiểm tra đúng giới hạn số chỗ và giờ',
          'That CSV files are unreliable and JSON must always be used|||Rằng tệp CSV không đáng tin và phải luôn dùng JSON',
          'They show that the API rejected the string type before checking the limits|||Chúng cho thấy API từ chối kiểu chuỗi trước khi kiểm tra giới hạn',
          'That the three rows are the only valid ones in the file|||Rằng ba dòng đó là những dòng hợp lệ duy nhất trong tệp',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Lesson 10B.4: the API said "Invalid input: expected number, received string" for every row; the three rows that happened to expect 400 passed for the wrong field.|||VI: Bài 10B.4: API trả "Invalid input: expected number, received string" cho mọi dòng; ba dòng tình cờ chờ 400 thì xanh vì sai ở trường khác.',
      },
      {
        question: 'A CI run of the collection shows 12 failed assertions: three "200 and a token" in 1 Auth, then 401s everywhere after. What should you look at first?|||Một lượt CI của collection có 12 assertion đỏ: ba cái "200 and a token" trong 1 Auth, rồi 401 khắp nơi phía sau. Bạn nhìn gì trước tiên?',
        options: [
          'The slowest request, because timeouts cause cascades|||Request chậm nhất, vì hết giờ gây ra đỏ dây chuyền',
          'Check the final failed request for a token that expired during the run|||Kiểm tra request lỗi cuối để tìm token hết hạn trong lúc chạy',
          'Rerun until it is green, 12 failures at once is probably flakiness|||Chạy lại tới khi xanh, 12 lỗi cùng lúc chắc là chập chờn',
          'Check the first failed login and its credentials|||Kiểm tra lượt đăng nhập lỗi đầu tiên và thông tin đăng nhập',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Exactly the red run measured in lesson 10B.5 (PW=sai): 3 refused logins, 9 consequences, exit 1. Read top-down and stop at the first failure not explained by an earlier one.|||VI: Đúng lượt đỏ đã đo ở bài 10B.5 (PW=sai): 3 lần đăng nhập bị từ chối, 9 hệ quả, exit 1. Đọc từ trên xuống và dừng ở lỗi đầu tiên không do lỗi trước gây ra.',
      },
      {
        question: 'In the lesson\'s run, which Newman report contained neither passwords nor tokens?|||Trong lần chạy ở bài học, báo cáo Newman nào không chứa mật khẩu hay token?',
        options: [
          'The JUnit XML, measured: no password and no token in it|||JUnit XML, đã đo: không có mật khẩu, không có token',
          'The htmlextra HTML report, because it is the easiest to read|||Báo cáo HTML htmlextra, vì nó dễ đọc nhất',
          'The JSON report, because it is machine-readable and complete|||Báo cáo JSON, vì máy đọc được và đầy đủ',
          'Any of them, CI artifacts are only visible to the repository owner|||Cái nào cũng được, artifact CI chỉ chủ repo mới thấy',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Lesson 10B.3 counted: JUnit 0 passwords / 0 tokens; htmlextra 3 passwords / 11 JWTs; JSON 4 passwords / 16 JWTs, full reports record every request and response.|||VI: Bài 10B.3 đã đếm: JUnit 0 mật khẩu / 0 token; htmlextra 3 mật khẩu / 11 JWT; JSON 4 mật khẩu / 16 JWT, báo cáo đầy đủ ghi lại mọi request và phản hồi.',
      },
      {
        question: 'The mobile team tests against a Prism mock built from the OpenAPI contract with examples. A booking starting at 09:15 (off the 30-minute grid) gets 201 Created. What does that tell you?|||Đội di động test vào một mock Prism dựng từ hợp đồng OpenAPI có ví dụ. Một lượt đặt bắt đầu lúc 09:15 (lệch lưới 30 phút) nhận 201 Created. Điều đó cho bạn biết gì?',
        options: [
          'The real API accepts 09:15 because the contract permits the time format|||API thật nhận 09:15 vì hợp đồng cho phép định dạng giờ đó',
          'The mock returned an example response without checking the booking rule|||Mock trả phản hồi mẫu mà không kiểm tra quy tắc đặt phòng',
          'The mock is broken and must be replaced by a Postman mock server|||Mock bị hỏng và phải thay bằng mock server của Postman',
          'The example in the contract is wrong and must be changed to 09:15|||Example trong hợp đồng sai và phải đổi thành 09:15',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Lesson 10B.6: the mock answered 201 with "start": "09:00", the example, not the request. The whole collection against the mock failed 10 of 43 assertions, all on rules and permissions.|||VI: Bài 10B.6: mock trả 201 với "start": "09:00", là example, không phải request. Cả collection chạy vào mock đỏ 10/43 assertion, toàn ở luật và phân quyền.',
      },
      {
        question: 'In Lab 10B a learner books 11:00–12:00 in an empty lab BE-205 to test "back-to-back bookings are allowed". The grader says B3 (<= instead of < in the overlap check) is missed. Why?|||Ở Lab 10B một người học đặt 11:00–12:00 ở phòng trống BE-205 để test "hai lượt đặt sát giờ được phép". Máy chấm báo bỏ lọt B3 (<= thay vì < trong kiểm trùng giờ). Vì sao?',
        options: [
          'Because Newman does not support comparing times|||Vì Newman không hỗ trợ so sánh giờ',
          'Because B3 only affects lecturers|||Vì B3 chỉ ảnh hưởng tới giảng viên',
          'No booking ends at 11:00 in that lab|||Không có lượt nào kết thúc lúc 11:00 ở phòng đó',
          'The test expects 201 but the correct overlap check should return 409|||Test mong đợi 201 nhưng kiểm tra trùng giờ đúng phải trả 409',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The measured first attempt scored 8/10 with B3 and B4 missed; the reference books 11:00–12:00 in BE-201 right after An’s 09:00–11:00 and catches B3.|||VI: Lần thử đầu đo được 8/10, bỏ lọt B3 và B4; lời giải đặt 11:00–12:00 ở BE-201 ngay sau lượt 09:00–11:00 của An và bắt được B3.',
      },
    ],
  },
};
