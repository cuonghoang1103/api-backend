/**
 * 1.6 — Kiểm tra Chương 1 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 1.1–1.4.
 * Phân bố đáp án: A ×2 (3, 7) · B ×3 (1, 5, 9) · C ×3 (2, 6, 10) · D ×2 (4, 8).
 */
export default {
  title: '1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1',
  slug: 'mgo-1-6-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống từ Chương 1: gõ sai tên collection, ObjectId để lộ thời gian, mảng chạm 16 MB, int với double, báo cáo theo ngày Việt Nam, validator và đơn mồ côi, đưa validator vào hệ thống đang chạy, bẫy additionalProperties, kill -9 và journal, bộ đệm trong container 2 GB.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>Chapter 1 check: documents, types, validation, the engine</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 1.1–1.4. Read every explanation — most are ready-made interview answers.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can state the three <code>_id</code> rules and the 16 MiB limit, and say how a real document reaches it.</li>
<li>I know why CT Shop stores money as Decimal128 and why "orders on 14/10" gave 6 or 9.</li>
<li>I can introduce a validator to a live collection in four steps.</li>
<li>I can draw the path of a write: cache → journal → checkpoint → data files.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Kiểm Chương 1: tài liệu, kiểu, kiểm hợp lệ, bộ máy lưu trữ</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 1.1–1.4. Đọc kỹ mọi lời giải thích — phần lớn là câu trả lời phỏng vấn dùng được ngay.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được ba luật của <code>_id</code> và giới hạn 16 MiB, và kể được một tài liệu thật chạm tới giới hạn đó như thế nào.</li>
<li>Tôi biết vì sao CT Shop lưu tiền bằng Decimal128 và vì sao "số đơn ngày 14/10" ra 6 hoặc 9.</li>
<li>Tôi đưa được validator vào một collection đang chạy theo bốn bước.</li>
<li>Tôi vẽ được đường đi của một lệnh ghi: bộ đệm → journal → checkpoint → tệp dữ liệu.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'With permission to create collections, what happens when insertOne targets oders instead of orders?|||Có quyền tạo collection, insertOne vào oders thay vì orders sẽ ra sao?',
        options: [
          'It returns a missing collection error|||Nó trả lỗi thiếu collection',
          'It creates a collection named oders|||Nó tạo collection tên oders',
          'It corrects the name to orders|||Nó sửa tên thành orders',
          'It checks the validator on orders first|||Nó kiểm tra validator trên orders trước',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Collections are created by the first write — you saw getCollectionNames() go from [] to [ "notes" ]. Defend with one constant per collection name, explicit createCollection with validators, and a startup check of collection names.|||VI: Collection được tạo bởi lần ghi đầu — bạn đã thấy getCollectionNames() đi từ [] thành [ "notes" ]. Phòng bằng một hằng số cho mỗi tên collection, tạo collection tường minh kèm validator, và kiểm danh sách tên collection lúc khởi động.',
      },
      {
        question: 'Your API exposes invoices at /invoices/<ObjectId>. Which statement is true?|||API của bạn để hoá đơn ở đường /invoices/<ObjectId>. Câu nào đúng?',
        options: [
          'The entire ID is a random secret token|||Toàn bộ ID là token bí mật ngẫu nhiên',
          'The first four bytes encode the customer ID|||Bốn byte đầu mã hoá ID khách hàng',
          'The first four bytes encode creation time|||Bốn byte đầu mã hoá thời điểm tạo',
          'The server encrypts the ID before returning it|||Server mã hoá ID trước khi trả về',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: 4-byte timestamp + 5-byte per-process random value + 3-byte counter. getTimestamp() decoded 69240c40 to 2025-11-24T07:41:52Z. Authorise every request; use random tokens for reset links.|||VI: 4 byte thời gian + 5 byte ngẫu nhiên theo tiến trình + 3 byte bộ đếm. getTimestamp() đã giải 69240c40 thành 07:41:52 UTC ngày 24/11/2025. Hãy kiểm quyền mọi request; dùng token ngẫu nhiên cho liên kết đặt lại mật khẩu.',
      },
      {
        question: 'A chat-room document embeds every message. After months, one popular room fails with "Resulting document after update is larger than 16777216". The right fix is…|||Một tài liệu phòng chat nhúng mọi tin nhắn. Sau vài tháng, một phòng đông người báo lỗi "Resulting document after update is larger than 16777216". Cách sửa đúng là…',
        options: [
          'Store messages separately with a room reference|||Lưu tin nhắn riêng kèm tham chiếu tới room',
          'Raise maxBsonObjectSize in the server configuration|||Tăng maxBsonObjectSize trong cấu hình server',
          'Compress the collection with zstd|||Nén collection bằng zstd',
          'Split the room into documents with the same _id|||Tách room thành các document có cùng _id',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: 16 MiB is a hard limit (our $push failed on the 16th 1 MB entry). An unbounded array is a design error: bounded data embeds, unbounded data gets its own collection. Compression is on disk only; _id must be unique.|||VI: 16 MiB là giới hạn cứng (lệnh $push của ta thất bại ở mục 1 MB thứ 16). Mảng không giới hạn là lỗi thiết kế: dữ liệu có giới hạn thì nhúng, không giới hạn thì tách collection. Nén chỉ áp dụng trên đĩa; _id phải không trùng.',
      },
      {
        question: 'In the lesson’s Node.js driver test, what BSON types are stored for 150000 and 149999.5 respectively?|||Trong phép thử driver Node.js của bài, 150000 và 149999,5 lần lượt được lưu với kiểu BSON nào?',
        options: [
          'Two Decimal128 values for prices|||Hai giá trị Decimal128 cho giá tiền',
          'Two doubles for JavaScript numbers|||Hai double cho số JavaScript',
          'Two strings for numeric input|||Hai chuỗi cho dữ liệu số',
          'An int followed by a double|||Một int rồi một double',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: The JS driver stores whole numbers that fit 32 bits as int and everything else as double ($type showed int / double / double). Use Decimal128 for money and enforce bsonType: "decimal" in a validator.|||VI: Driver JS lưu số nguyên vừa 32 bit thành int, còn lại thành double ($type đã cho int / double / double). Dùng Decimal128 cho tiền và ép bsonType: "decimal" trong validator.',
      },
      {
        question: 'For a business day in UTC+07:00, UTC midnight gives 6 orders and local midnight gives 9. Which count applies?|||Với ngày kinh doanh ở UTC+07:00, đếm theo nửa đêm UTC được 6 đơn, theo giờ địa phương được 9. Dùng số nào?',
        options: [
          '6, using the database’s UTC boundaries|||6, dùng ranh giới UTC của database',
          '9, using the local day’s boundaries|||9, theo ngày địa phương',
          '15, combining the counts from both time zones|||15, cộng số đếm từ cả hai múi giờ',
          '7.5, averaging the two daily counts|||7,5, lấy trung bình hai số đếm',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A BSON Date is an instant with no zone. Both counts are correct answers to different questions; the business question uses Vietnam days. In aggregation use timezone: "Asia/Ho_Chi_Minh".|||VI: Date BSON là một thời điểm không có múi giờ. Cả hai con số đều đúng cho hai câu hỏi khác nhau; câu hỏi nghiệp vụ dùng ngày Việt Nam. Trong aggregation dùng timezone: "Asia/Ho_Chi_Minh".',
      },
      {
        question: 'With the order validator enabled (customerId pattern ^KH[0-9]{4}$), why was order 9001 for customer KH9999 still in the collection and never flagged?|||Khi validator đơn hàng đã bật (customerId theo pattern ^KH[0-9]{4}$), vì sao đơn 9001 của khách KH9999 vẫn nằm trong collection và không bị đánh dấu?',
        options: [
          'The validator checks updates but skips inserts|||Validator kiểm tra update nhưng bỏ qua insert',
          'The pattern requires a customer in another collection|||Pattern yêu cầu có khách trong collection khác',
          'The pattern checks format, not customer existence|||Pattern chỉ kiểm tra định dạng mã khách',
          'The validator skips every existing customer ID|||Validator bỏ qua mọi ID khách đã có',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: There are no foreign keys in MongoDB. Referential integrity is enforced by application code, transactions, or periodic orphan checks ($lookup + $match on empty arrays, Chapter 5).|||VI: MongoDB không có khoá ngoại. Toàn vẹn tham chiếu do mã ứng dụng, transaction, hoặc lượt dò bản ghi mồ côi định kỳ lo ($lookup + $match mảng rỗng, Chương 5).',
      },
      {
        question: 'You must add a strict validator to a 3-year-old production orders collection. The safest order of steps is…|||Bạn phải gắn validator chặt cho collection orders đã chạy ba năm. Thứ tự an toàn nhất là…',
        options: [
          'Measure violations, warn, fix data and writers, then enforce|||Đo lỗi, cảnh báo, sửa dữ liệu và code ghi rồi áp dụng',
          'Enforce errors immediately, then inspect failed writes|||Chặn lỗi ngay rồi xem các lượt ghi thất bại',
          'Enable warnings and leave existing writers unchanged|||Bật cảnh báo rồi giữ nguyên code ghi hiện tại',
          'Fix only new documents and skip validation on updates|||Chỉ sửa document mới rồi bỏ qua validation khi update',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: warn mode logs "Document would fail validation" with the failing rule while writes still succeed — you find buggy writers without an outage. moderate keeps legacy invalid documents editable.|||VI: Chế độ warn ghi log "Document would fail validation" kèm luật bị phạm trong khi lệnh ghi vẫn thành công — bạn tìm ra nơi ghi lỗi mà không làm sập hệ thống. moderate giữ cho tài liệu cũ đang sai vẫn sửa được.',
      },
      {
        question: 'A schema with additionalProperties: false and properties: { name } rejects { name: "Áo thun" }. Why?|||Một schema có additionalProperties: false và properties: { name } từ chối { name: "Áo thun" }. Vì sao?',
        options: [
          'The schema prohibits Vietnamese characters|||Schema cấm ký tự tiếng Việt',
          'The name field must appear in required as well|||Trường name cũng phải có trong required',
          'The rule requires validationLevel moderate|||Quy tắc yêu cầu validationLevel moderate',
          'The added _id is missing from properties|||Trường _id được thêm nhưng thiếu trong properties',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: errInfo listed additionalProperties: [ "_id" ]. Every strict schema must list _id. Use strict schemas for core collections where typos cost money.|||VI: errInfo liệt kê additionalProperties: [ "_id" ]. Schema chặt nào cũng phải liệt kê _id. Dùng schema chặt cho collection lõi nơi gõ sai là mất tiền.',
      },
      {
        question: 'In the lab, two acknowledged writes use { w: 1, j: true } before SIGKILL. What happens on restart?|||Trong lab, hai lượt ghi đã được xác nhận với { w: 1, j: true } trước SIGKILL. Khởi động lại thì sao?',
        options: [
          'An unclean restart with both orders lost|||Khởi động lại sau khi bị dừng đột ngột và mất cả hai đơn',
          'An unclean restart with both orders recovered|||Khởi động lại sau khi bị dừng đột ngột và khôi phục cả hai đơn',
          'A clean restart with only the first order recovered|||Khởi động lại bình thường và chỉ khôi phục đơn đầu',
          'A blocked restart until manual repair|||Không khởi động lại được đến khi sửa thủ công',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: j: true acknowledges only after the journal entry is on disk. On restart WiredTiger loads the last checkpoint and replays the journal. Without j (standalone, w: 1) up to ~100 ms of acknowledged writes can be lost.|||VI: j: true chỉ xác nhận khi mục journal đã nằm trên đĩa. Khi khởi động lại, WiredTiger nạp checkpoint gần nhất rồi chạy lại journal. Không có j (máy đơn, w: 1) có thể mất tới khoảng 100 ms lệnh ghi đã xác nhận.',
      },
      {
        question: 'mongod 8.0 runs in a container started with --memory 2g and no cache option. How big is the WiredTiger cache?|||mongod 8.0 chạy trong container khởi động với --memory 2g và không có tuỳ chọn bộ đệm. Bộ đệm WiredTiger lớn bao nhiêu?',
        options: [
          '1 GB, half the container limit|||1 GB, bằng nửa giới hạn container',
          '2 GB, the entire container limit|||2 GB, bằng toàn bộ giới hạn container',
          '512 MB, half of the remaining 1 GB|||512 MB, nửa phần còn lại sau khi trừ 1 GB',
          '256 MB, a fixed container default|||256 MB, mức mặc định cố định cho container',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured: memLimitMB 2048 ⇒ 512 MB cache. Without a limit the lab saw 31,915 MB and reserved 15,445 MB. Limit memory when several services share a machine.|||VI: Đo thật: memLimitMB 2048 ⇒ bộ đệm 512 MB. Không giới hạn thì lab thấy 31.915 MB và giữ chỗ 15.445 MB. Hãy giới hạn bộ nhớ khi nhiều dịch vụ dùng chung máy.',
      },
    ],
  },
};
