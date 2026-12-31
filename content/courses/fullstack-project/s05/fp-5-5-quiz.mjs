/**
 * 5.5 — Kiểm tra Chương 5 (soạn 24/11/2026, agent fsp). BÀI THÊM (không có trong khung), slug mới fp-5-5-quiz.
 * 10 câu; đáp án dựa trên output chạy thật của bài 5.1–5.4 (PostgreSQL 18.7, Prisma 7.10.1, Express 5.3.0, Zod 4.6.7).
 * Phân bố đáp án: A2 B3 C3 D2.
 */
export default {
  title: '5.5 — Chapter 5 quiz|||5.5 — Kiểm tra Chương 5',
  slug: 'fp-5-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: đếm truy vấn N+1, vì sao _count của Prisma 7 chậm với 1 triệu bình luận, NFD và giới hạn độ dài, 409 với bài nháp của mình, OFFSET trôi trang, cursor mili giây vs micro giây, điều kiện OR không dùng chỉ mục, cursor có sẵn của Prisma khi bài bị xoá, lỗi 413 thành 500, và requestId làm vỡ phép kiểm chống dò email.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations taken from what actually happened while adding comments, pagination and one error shape to ChiaSe. Read every explanation, including for the questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can show the number of SQL queries one request runs, and read the SQL itself.</li>
<li>I can explain why fewer queries is not automatically faster, with my own EXPLAIN output.</li>
<li>I can walk my feed page by page and prove nothing repeats or disappears — including ties.</li>
<li>I can name every place in my API that writes an error response (the answer should be one).</li>
<li>My Checkpoint 5 passes 23/23 on a clean clone.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống lấy từ chính những gì đã xảy ra khi thêm bình luận, phân trang và một hình dạng lỗi cho ChiaSe. Đọc mọi phần giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chỉ ra được một request chạy bao nhiêu câu SQL, và đọc được chính câu SQL đó.</li>
<li>Tôi giải thích được vì sao ít truy vấn chưa chắc đã nhanh, bằng output EXPLAIN của chính mình.</li>
<li>Tôi đi được feed từng trang và chứng minh không bài nào lặp hay biến mất — kể cả bài trùng giờ.</li>
<li>Tôi kể được mọi chỗ trong API viết phản hồi lỗi (câu trả lời nên là: một chỗ).</li>
<li>Checkpoint 5 của tôi đạt 23/23 trên bản clone sạch.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'The feed returns 20 posts. The first version added commentCount with prisma.comment.count({ where: { postId } }) for each post inside Promise.all. How many SQL statements did one GET /posts run?|||Feed trả 20 bài. Bản đầu thêm commentCount bằng prisma.comment.count({ where: { postId } }) cho từng bài trong Promise.all. Một lần GET /posts chạy bao nhiêu câu SQL?',
        options: [
          '2, since Promise.all combines the counts|||2 vì Promise.all gộp các lượt đếm',
          '22, counting posts, authors and 20 counts|||22, gồm bài viết, tác giả và 20 lượt đếm',
          '20, one query per post in the feed|||20, mỗi bài trên feed có một truy vấn',
          '1, since Prisma batches all statements|||1 vì Prisma gộp mọi câu lệnh',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Measured with the query counter: "· 22 sql". Promise.all runs the queries concurrently, it does not merge them — it is still N+1, and the 20 counts compete for a pool of 10 connections.|||VI: Đo bằng bộ đếm truy vấn: "· 22 sql". Promise.all chạy các truy vấn đồng thời, không gộp chúng — vẫn là N+1, và 20 câu COUNT tranh nhau pool 10 kết nối.',
      },
      {
        question: 'Switching to Prisma\'s _count reduced the feed to 2 queries, yet with 1,000,087 comments the page took 65.2 ms (the N+1 version: 14.4 ms). Why?|||Chuyển sang _count của Prisma, feed còn 2 truy vấn, vậy mà với 1.000.087 bình luận trang mất 65,2 ms (bản N+1: 14,4 ms). Vì sao?',
        options: [
          'The comments table lacked a post_id index|||Bảng bình luận thiếu index post_id',
          'The two queries had to run sequentially|||Hai truy vấn buộc chạy tuần tự',
          'The subquery grouped the entire comments table|||Truy vấn con gom nhóm toàn bảng bình luận',
          'Node counted the comments in JavaScript|||Node đếm bình luận bằng JavaScript',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The generated SQL was LEFT JOIN (SELECT post_id, COUNT(*) FROM comments WHERE 1=1 GROUP BY post_id). Its cost grows with the whole table. Counting only the page\'s ids (groupBy … WHERE post_id IN (…)) took 6.8 ms. Fewer queries is not the goal; less work is.|||VI: SQL sinh ra là LEFT JOIN (SELECT post_id, COUNT(*) FROM comments WHERE 1=1 GROUP BY post_id). Chi phí tăng theo cả bảng. Chỉ đếm các id của trang (groupBy … WHERE post_id IN (…)) mất 6,8 ms. Mục tiêu không phải ít truy vấn, mà là ít việc.',
      },
      {
        question: 'In the lesson’s Mac test, why did z.string().max(1000) reject 1,000 visible letters ệ?|||Trong phép thử trên Mac của bài, vì sao z.string().max(1000) từ chối 1.000 chữ ệ nhìn thấy?',
        options: [
          'NFD expands each letter into three code points|||NFD tách mỗi chữ thành ba điểm mã Unicode',
          'Zod measures the length in UTF-8 bytes|||Zod đo độ dài bằng byte UTF-8',
          'PostgreSQL counts bytes for VARCHAR limits|||PostgreSQL đếm byte khi giới hạn VARCHAR',
          'The keyboard appends a hidden final character|||Bàn phím thêm ký tự ẩn ở cuối',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Measured: NFC "ệ" = 1 code point, NFD = 3; 1000 NFD letters = 3000 code points and Zod says "Too big". With .transform(s => s.normalize("NFC")) before .max(1000), both forms are accepted and stored identically (1000 characters, 3000 bytes).|||VI: Đã đo: "ệ" NFC = 1 code point, NFD = 3; 1000 chữ NFD = 3000 code point và Zod báo "Too big". Thêm .transform(s => s.normalize("NFC")) trước .max(1000), cả hai dạng đều được nhận và lưu giống hệt (1000 ký tự, 3000 byte).',
      },
      {
        question: 'The author and another user each try to comment on the same draft. What does ChiaSe return?|||Tác giả và người khác cùng thử bình luận vào một bản nháp. ChiaSe trả gì?',
        options: [
          'Author 403, other user 403|||Tác giả 403, người khác 403',
          'Author 404, other user 404|||Tác giả 404, người khác 404',
          'Author 201, other user 404|||Tác giả 201, người khác 404',
          'Author 409, other user 404|||Tác giả 409, người khác 404',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Other users get 404 because the draft is private. The author can see it, but comments require a published post, so the current state conflicts with the request and gives 409.|||VI: Người khác nhận 404 vì bản nháp là tài nguyên riêng. Tác giả thấy được bài nhưng chỉ được bình luận trên bài đã đăng, nên yêu cầu xung đột với trạng thái hiện tại và nhận 409.',
      },
      {
        question: 'The feed sorts newest first. After page one (LIMIT 3 OFFSET 0), a new post takes first place. What happens at OFFSET 3?|||Feed xếp bài mới nhất trước. Sau trang một (LIMIT 3 OFFSET 0), bài mới lên đầu. OFFSET 3 cho kết quả gì?',
        options: [
          'The new post appears first on page two|||Bài mới đứng đầu trang hai',
          'The last post on page one appears again|||Bài cuối trang một xuất hiện lại',
          'The offset triggers an out-of-range error|||Offset gây lỗi vượt phạm vi',
          'The next three posts appear without overlap|||Ba bài tiếp theo xuất hiện không trùng lặp',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Real output: page 1 ended with "Nhập lô 22", page 2 began with "Nhập lô 22". OFFSET counts from the top at query time. A cursor says "after this post", so inserts above it do not move it.|||VI: Output thật: trang 1 kết thúc bằng "Nhập lô 22", trang 2 bắt đầu bằng "Nhập lô 22". OFFSET đếm từ trên xuống tại thời điểm truy vấn. Cursor nói "sau bài này", nên bài chèn phía trên không làm nó xê dịch.',
      },
      {
        question: '25 posts were inserted by one INSERT, so they share created_at = 13:51:29.110369. Walking the feed with our first cursor (built from a JavaScript Date) lost 15 of them. Why?|||25 bài được chèn bằng một câu INSERT nên cùng created_at = 13:51:29.110369. Đi feed bằng cursor đầu tiên của ta (dựng từ Date của JavaScript) mất 15 bài. Vì sao?',
        options: [
          'Base64url truncated the timestamp string|||Base64url cắt bớt chuỗi timestamp',
          'The visibility filter excluded draft posts|||Bộ lọc hiển thị loại bài nháp',
          'Date lost the timestamp’s microseconds|||Date làm mất phần micro giây của timestamp',
          'UUIDv7 could not break ties between posts|||UUIDv7 không phân biệt được các bài cùng giờ',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Column precision must match what the client can represent. After altering the columns to timestamptz(3) (1.3 s for 1M rows, full table rewrite), walking with limits 7, 10 and 50 lost nothing.|||VI: Độ chính xác của cột phải khớp thứ client biểu diễn được. Sau khi đổi cột sang timestamptz(3) (1,3 giây cho 1 triệu dòng, viết lại cả bảng), đi feed với limit 7, 10 và 50 không mất bài nào.',
      },
      {
        question: 'EXPLAIN of the cursor query shows Index Cond: (status = published), Filter: (created_at < t OR (created_at = t AND id < x)), Rows Removed by Filter: 150000. What is the fix that Prisma can express?|||EXPLAIN của truy vấn cursor cho thấy Index Cond: (status = published), Filter: (created_at < t OR (created_at = t AND id < x)), Rows Removed by Filter: 150000. Cách sửa nào Prisma diễn tả được?',
        options: [
          'Add a redundant created_at <= t bound|||Thêm điều kiện dư created_at <= t',
          'Replace the OR with offset pagination|||Thay OR bằng phân trang theo offset',
          'Add a separate index on the id column|||Thêm index riêng cho cột id',
          'Raise the page size to reduce query count|||Tăng kích thước trang để giảm số truy vấn',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Measured: 2,909 buffers (same as OFFSET 150000) ⇒ 5 buffers, 0.086 ms; the API\'s deep page went from 25.2 ms to 6.3 ms. A real row comparison (created_at, id) < (t, x) also uses the index, but Prisma cannot generate it.|||VI: Đã đo: 2.909 buffer (bằng OFFSET 150000) ⇒ 5 buffer, 0,086 ms; trang sâu qua API từ 25,2 ms còn 6,3 ms. So sánh bộ thật (created_at, id) < (t, x) cũng dùng chỉ mục, nhưng Prisma không sinh được.',
      },
      {
        question: 'In the lesson’s Prisma pagination test, what happens when the cursor row is deleted before page two?|||Trong phép thử phân trang Prisma của bài, chuyện gì xảy ra khi hàng làm cursor bị xoá trước trang hai?',
        options: [
          'Prisma throws P2025 for the missing row|||Prisma ném P2025 vì hàng không còn',
          'Page two starts at the newest post again|||Trang hai lại bắt đầu từ bài mới nhất',
          'Prisma remembers the previous position|||Prisma nhớ vị trí trước đó',
          'Page two is empty after a failed cursor lookup|||Trang hai rỗng vì không tìm được vị trí cursor',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Real output: "trang 2 (cursor đã bị xoá): 0 bài []". ChiaSe\'s cursor carries (createdAt, id) itself, so deleting that post changes nothing. (Prisma\'s version, on the other hand, never had the millisecond bug.)|||VI: Output thật: "trang 2 (cursor đã bị xoá): 0 bài []". Cursor của ChiaSe tự mang (createdAt, id), nên xoá bài đó chẳng ảnh hưởng gì. (Ngược lại, bản của Prisma chưa bao giờ dính lỗi mili giây.)',
      },
      {
        question: 'Before lesson 5.3, sending a 200 KB JSON body returned 500 LOI_MAY_CHU with a PayloadTooLargeError stack in the log. Why 500?|||Trước bài 5.3, gửi body JSON 200 KB trả 500 LOI_MAY_CHU kèm stack PayloadTooLargeError trong log. Vì sao là 500?',
        options: [
          'The server ran out of memory reading JSON|||Server hết RAM khi đọc JSON',
          'PostgreSQL rejected the oversized text|||PostgreSQL từ chối đoạn văn quá dài',
          'The handler missed the parser’s 413 error|||Handler bỏ sót lỗi 413 từ parser',
          'Zod rejected the body above its 100 KB limit|||Zod từ chối body vượt giới hạn 100 KB',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The audit found five client mistakes reported as 500 (413, two 415s, broken gzip, broken URL). Library errors with a 4xx status are now mapped to the error contract and logged as one warning line.|||VI: Lần soát tìm ra năm lỗi do client bị báo thành 500 (413, hai lỗi 415, gzip hỏng, URL hỏng). Lỗi thư viện mang status 4xx giờ được ánh xạ sang hợp đồng lỗi và ghi một dòng cảnh báo.',
      },
      {
        question: 'After adding requestId to every error, Checkpoint 3\'s check "wrong password and unknown email return identical bodies" failed. What is the right fix?|||Sau khi thêm requestId vào mọi lỗi, phép kiểm "sai mật khẩu và email không tồn tại trả thân giống hệt" của Checkpoint 3 trượt. Cách sửa đúng là gì?',
        options: [
          'Remove the check for matching error bodies|||Bỏ phép kiểm hai nội dung lỗi trùng nhau',
          'Compare the bodies apart from requestId|||So nội dung sau khi bỏ requestId',
          'Remove requestId from all 401 responses|||Gỡ requestId khỏi mọi phản hồi 401',
          'Give each case a distinct error code|||Đặt mã lỗi khác nhau cho mỗi trường hợp',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Keep the security property, fix the comparison. Different answers for "exists" vs "does not exist" is exactly what let someone collect 5.4 million Twitter profiles (disclosed 05/08/2022).|||VI: Giữ tính chất bảo mật, sửa phép so. Trả lời khác nhau giữa "có" và "không có" chính là thứ cho phép ai đó gom 5,4 triệu hồ sơ Twitter (công bố 05/08/2022).',
      },
    ],
  },
};
