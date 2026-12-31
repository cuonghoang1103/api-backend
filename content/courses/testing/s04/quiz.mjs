/**
 * Testing · Chương 4 · Quiz Chương 4 (10 câu tình huống). BÀI MỚI 01/11/2026, slug tst-4-6-quiz.
 * Đáp án rải: A ×3 (câu 1, 5, 9) · B ×2 (3, 7) · C ×2 (2, 8) · D ×3 (4, 6, 10).
 */
export default {
  title: 'Chapter 4 check — 10 scenario questions|||Kiểm tra Chương 4 — 10 câu tình huống',
  slug: 'tst-4-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống về Chương 4: lỗi tranh chấp trên PostgreSQL, ràng buộc loại trừ, OVERLAP bị bọc thành STORAGE_DOWN, SQLite thay PostgreSQL, up --wait, tmpfs, provide/inject, dữ liệu rò giữa test, giới hạn của cô lập bằng rollback, đột biến tốt và đột biến phá cú pháp.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Check</span>
<h2>Chapter 4 check</h2>
<p class="lead">Ten scenarios about integration tests with a real PostgreSQL. Every answer is explained, including why the most tempting wrong option is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain which bugs only a real database shows, and how an exclusion constraint prevents double bookings.</li>
<li>I can start a throwaway PostgreSQL with Compose or Testcontainers and apply the schema every run.</li>
<li>I can keep tests isolated with TRUNCATE or a rolled-back transaction, and I know the limits of each.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Kiểm tra Chương 4</h2>
<p class="lead">Mười tình huống về test tích hợp với PostgreSQL thật. Câu nào cũng có giải thích, kể cả vì sao đáp án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được bug nào chỉ cơ sở dữ liệu thật mới lộ, và ràng buộc loại trừ ngăn đặt trùng ra sao.</li>
<li>Tôi bật được một PostgreSQL dùng một lần bằng Compose hoặc Testcontainers và áp schema ở mỗi lần chạy.</li>
<li>Tôi giữ được test cô lập bằng TRUNCATE hoặc transaction rollback, và biết giới hạn của từng cách.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'Without any constraint, two concurrent bookLab calls for BE-201 at 08:00 on real PostgreSQL both succeed. Why?|||Không có ràng buộc nào, hai lời gọi bookLab đồng thời cho BE-201 lúc 08:00 trên PostgreSQL thật đều thành công. Vì sao?',
        options: [
          'Both checks finished before either insert, so each call saw a free slot|||Cả hai lượt kiểm tra xong trước khi ghi nên cả hai đều thấy phòng trống',
          'The pool reused a connection and skipped the second overlap check|||Pool dùng lại kết nối và bỏ qua bước kiểm tra trùng thứ hai',
          'PostgreSQL does not support concurrent writes|||PostgreSQL không hỗ trợ ghi đồng thời',
          'Vitest runs the two calls in different test files|||Vitest chạy hai lời gọi trong hai file test khác nhau',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Each request asks “is it free?” on its own connection; both see an empty slot; both insert. This is the Chapter 2 race, now reproduced on PostgreSQL. More connections make it more likely, not less, and PostgreSQL handles concurrent writes fine, it simply was never told the rule.|||VI: Mỗi yêu cầu hỏi “còn trống không?” trên kết nối riêng; cả hai thấy trống; cả hai ghi. Đây là lỗi tranh chấp của Chương 2, nay tái hiện trên PostgreSQL. Nhiều kết nối hơn chỉ làm nó dễ xảy ra hơn, và PostgreSQL ghi đồng thời bình thường, chỉ là chưa ai nói cho nó biết luật.',
      },
      {
        question: 'Which schema element makes PostgreSQL itself refuse two overlapping bookings of the same lab?|||Thành phần schema nào khiến chính PostgreSQL từ chối hai lượt đặt chồng giờ của cùng một phòng?',
        options: [
          'UNIQUE (lab, date, start_time)|||UNIQUE (lab, date, start_time)',
          'CHECK (start_time < end_time)|||CHECK (start_time < end_time)',
          "EXCLUDE USING gist (lab WITH =, tsrange(date + start_time, date + end_time, '[)') WITH &&)|||EXCLUDE USING gist (lab WITH =, tsrange(date + start_time, date + end_time, '[)') WITH &&)",
          'EXCLUDE USING gist (lab WITH =, tsrange(date + start_time, date + end_time, \'[)\') WITH = )|||EXCLUDE USING gist (lab WITH =, tsrange(date + start_time, date + end_time, \'[)\') WITH = )',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: An exclusion constraint compares every pair of rows with the given operators: same lab (=) and overlapping range (&&). UNIQUE only catches identical start times, 08:00–10:00 and 09:00–11:00 would both pass. CHECK looks at one row at a time.|||VI: Ràng buộc loại trừ so mọi cặp dòng bằng các phép so đã cho: cùng phòng (=) và khoảng giờ chồng nhau (&&). UNIQUE chỉ bắt giờ bắt đầu trùng hệt, 08:00–10:00 và 09:00–11:00 vẫn lọt cả hai. CHECK chỉ nhìn từng dòng một.',
      },
      {
        question: 'After adding the constraint, the race test fails: the losing booking is STORAGE_DOWN, not OVERLAP. The adapter maps 23P01 correctly. What is wrong?|||Sau khi thêm ràng buộc, test tranh chấp hỏng: lượt thua nhận STORAGE_DOWN, không phải OVERLAP. Adapter đã đổi 23P01 đúng. Sai ở đâu?',
        options: [
          'The constraint was not created|||Ràng buộc chưa được tạo',
          "The service wraps OVERLAP as STORAGE_DOWN|||Service bọc OVERLAP thành STORAGE_DOWN",
          'The driver reports 23P01 when the connection drops during an insert|||Driver báo 23P01 khi mất kết nối trong lúc insert',
          'The pool was closed too early|||Pool bị đóng quá sớm',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Lesson 2.3 turned every insert failure into STORAGE_DOWN. Chapter 4 adds one line before it: if (err instanceof BookingError) throw err;. That exact line is Lab 4 mutant #8. If the constraint were missing, both bookings would succeed instead.|||VI: Bài 2.3 biến mọi lỗi lúc ghi thành STORAGE_DOWN. Chương 4 thêm một dòng trước đó: if (err instanceof BookingError) throw err;. Chính dòng đó là đột biến số 8 của Lab 4. Nếu thiếu ràng buộc, cả hai lượt đã cùng thành công.',
      },
      {
        question: 'A team runs integration tests on in-memory SQLite “because it is faster”; production runs PostgreSQL. What is the main risk?|||Một nhóm chạy test tích hợp trên SQLite trong bộ nhớ “vì nhanh hơn”; production chạy PostgreSQL. Rủi ro chính là gì?',
        options: [
          'Both engines use SQL so they enforce the same column types|||Cả hai dùng SQL nên kiểm tra kiểu cột giống nhau',
          'SQLite is slower than PostgreSQL|||SQLite chậm hơn PostgreSQL',
          'SQLite cannot run in CI|||SQLite không chạy được trên CI',
          'SQLite can accept data PostgreSQL rejects|||SQLite có thể nhận dữ liệu PostgreSQL từ chối',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured in lesson 4.1: SQLite stored "thirty" in an INTEGER column; PostgreSQL refused it with 22P02. Exclusion constraints, tsrange and many types do not exist in SQLite at all. “Standard SQL” covers far less than real applications use.|||VI: Đo ở bài 4.1: SQLite lưu "thirty" vào cột INTEGER; PostgreSQL từ chối với 22P02. Ràng buộc loại trừ, tsrange và nhiều kiểu dữ liệu hoàn toàn không có trong SQLite. “SQL chuẩn” bao được ít hơn nhiều so với thứ ứng dụng thật dùng.',
      },
      {
        question: 'Why use docker compose up -d --wait with a pg_isready healthcheck instead of up -d && sleep 5?|||Vì sao dùng docker compose up -d --wait với healthcheck pg_isready thay vì up -d && sleep 5?',
        options: [
          'Compose waits for the healthcheck to pass|||Compose chờ healthcheck đạt',
          'Compose skips sleep on Windows|||Compose bỏ qua sleep trên Windows',
          'Compose runs the schema migrations before it returns control|||Compose chạy migration tạo schema trước khi trả quyền điều khiển',
          'The healthcheck makes PostgreSQL start faster|||Healthcheck làm PostgreSQL khởi động nhanh hơn',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: A fixed sleep is either too long (wasted time, measured startup was 2.1 s) or too short on a slow CI runner (flaky “connection refused”). The schema is applied by the global setup, not by Compose.|||VI: Ngủ cố định thì hoặc quá dài (phí thời gian; khởi động đo được là 2,1 giây) hoặc quá ngắn trên máy CI chậm (lỗi chập chờn “connection refused”). Schema do global setup áp, không phải Compose.',
      },
      {
        question: 'What does putting the PostgreSQL data directory on tmpfs give a test database?|||Đặt thư mục dữ liệu của PostgreSQL lên tmpfs mang lại gì cho cơ sở dữ liệu test?',
        options: [
          'Fast writes and data kept across container restarts|||Ghi nhanh và giữ dữ liệu qua các lần khởi động lại',
          'Encryption at rest|||Mã hoá dữ liệu khi lưu',
          'It is required by PostgreSQL 17|||PostgreSQL 17 bắt buộc như vậy',
          'Fast writes and data lost on stop|||Ghi nhanh và mất dữ liệu khi dừng',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: 2000 single-row inserts took about 0.67 s on tmpfs and 0.85 s on a Docker volume on our machine. The gap depends on the disk, measure yours. Survival across restarts is the opposite of what tmpfs does, and exactly what test data does not need.|||VI: 2000 lần chèn một dòng mất khoảng 0,67 giây trên tmpfs và 0,85 giây trên volume Docker ở máy chúng tôi. Mức chênh tuỳ ổ đĩa, hãy tự đo. Sống sót qua khởi động lại là điều ngược hẳn với tmpfs, và đúng là thứ dữ liệu test không cần.',
      },
      {
        question: 'The global setup starts a container with Testcontainers. How should test files get its URL?|||Global setup bật container bằng Testcontainers. Các file test nên lấy URL của nó thế nào?',
        options: [
          'Each test file reads a hard-coded port 5432|||Mỗi file test đọc cổng 5432 viết cứng',
          "Pass the URL with provide in global setup and read it with inject in tests|||Truyền URL bằng provide ở setup chung rồi đọc bằng inject trong test",
          'Import the container instance directly from the global setup module|||Import trực tiếp instance container từ module setup chung',
          'Start a second container in every test file|||Bật thêm một container trong mỗi file test',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Test files run in separate workers, so objects from the setup are not shared; provide/inject is Vitest’s channel for serialisable values. The port is random on purpose, so 5432 would be wrong, and could even hit a real database.|||VI: Các file test chạy trong worker riêng, nên object trong setup không dùng chung được; provide/inject là kênh của Vitest cho các giá trị tuần tự hoá được. Cổng cố ý ngẫu nhiên, nên 5432 là sai, và có khi còn chạm vào một cơ sở dữ liệu thật.',
      },
      {
        question: 'Test B passes alone but fails with OVERLAP when it runs after test A in the same file; both book BE-201 at 08:00. Best fix?|||Test B chạy riêng thì đạt nhưng hỏng với OVERLAP khi chạy sau test A trong cùng file; cả hai đặt BE-201 lúc 08:00. Cách sửa tốt nhất?',
        options: [
          'Rename the failing test so it runs before the conflicting booking|||Đổi tên test lỗi để nó chạy trước lượt đặt gây xung đột',
          'Delete test A|||Xoá test A',
          'Clear bookings before each test|||Xoá lượt đặt trước mỗi test',
          'Mark B with it.fails|||Đánh dấu B bằng it.fails',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Both tests are correct; the leftover row is the problem. Isolation makes every test start from an empty table. Reordering hides the dependency until someone adds a test; it.fails would document a non-existent bug.|||VI: Cả hai test đều đúng; dòng dữ liệu còn sót mới là vấn đề. Cô lập làm mọi test bắt đầu từ bảng rỗng. Đổi thứ tự chỉ giấu sự phụ thuộc tới khi có người thêm test; it.fails là ghi nhận một bug không hề tồn tại.',
      },
      {
        question: 'Which test cannot use “BEGIN in beforeEach, ROLLBACK in afterEach on one client” as its isolation?|||Test nào không dùng được cách cô lập “BEGIN trong beforeEach, ROLLBACK trong afterEach trên một client”?',
        options: [
          'Two bookings on separate connections|||Hai lượt đặt trên hai kết nối riêng',
          'One insert followed by a read on the same connection|||Một lần insert rồi đọc lại trên cùng kết nối',
          'Insert 0 seats and expect 23514|||Chèn 0 chỗ và mong 23514',
          'The boundaries of findOverlap|||Các biên của findOverlap',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Rollback isolation routes everything through one connection inside one transaction. A race needs two independent connections, and rows written by another connection are not inside that transaction. Use TRUNCATE for such tests, as the Lab 4 reference does.|||VI: Cô lập bằng rollback dồn mọi thứ qua một kết nối trong một transaction. Tranh chấp cần hai kết nối độc lập, và dòng do kết nối khác ghi thì không nằm trong transaction đó. Với các test như vậy hãy dùng TRUNCATE, như lời giải Lab 4.',
      },
      {
        question: "For Lab 4, why is “delete 'lab = $1 AND' from the query” a poor mutant, compared with replacing it by '$1::text IS NOT NULL AND'?|||Ở Lab 4, vì sao “xoá 'lab = $1 AND' khỏi câu truy vấn” là một đột biến kém, so với thay nó bằng '$1::text IS NOT NULL AND'?",
        options: [
          'The deletion removes the lab filter from the original query too|||Việc xoá cũng làm mất bộ lọc phòng ở truy vấn gốc',
          'Removing the condition exposes a bug in the original lab filter|||Bỏ điều kiện sẽ lộ lỗi trong bộ lọc phòng gốc',
          'The deletion makes PostgreSQL scan every row and time out|||Việc xoá khiến PostgreSQL quét hết các dòng rồi hết thời gian chờ',
          'The query fails before testing the filter|||Truy vấn lỗi trước khi kiểm tra bộ lọc',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: In Lab 4 the deletion breaks the parameterized query, so the test fails before it checks the booking rule. The replacement keeps the parameter and lets the query run. Now the test has to detect that bookings in another lab block the slot.|||VI: Ở Lab 4, xoá điều kiện khiến truy vấn có tham số bị lỗi trước khi test kiểm tra luật đặt phòng. Cách thay thế giữ lại tham số để truy vấn chạy được. Lúc này test phải phát hiện việc đặt phòng khác cũng chặn khung giờ đang xét.',
      },
    ],
  },
};
