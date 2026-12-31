/**
 * 8.6 — Kiểm tra Chương 8 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 8.1–8.5.
 * Phân bố đáp án: A ×2 (4, 9) · B ×3 (1, 6, 10) · C ×3 (2, 5, 8) · D ×2 (3, 7).
 */
export default {
  title: '8.6 — Chapter 8 quiz|||8.6 — Kiểm tra Chương 8',
  slug: 'mgo-8-6-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống từ Chương 8: MongoClient mỗi request, pool to hơn mà không nhanh hơn, trần 409 kết nối, ObjectId dạng chuỗi trả null, updateOne lọt validator, strictQuery biến lỗi gõ thành khớp tất cả, transaction quên session, syncIndexes xoá index của DBA, @Transactional thiếu MongoTransactionManager, saveAll 20.000 lệnh so với một lệnh ghi lô.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz</span>
<h2>Chapter 8 check: MongoDB from applications</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 8.1–8.5. Each is a bug that passes code review and the happy-path test, then shows up in production. Read every explanation, including for questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say how many connections my application can open in total, and what the server allows.</li>
<li>I know which Mongoose operations validate and run middleware, and which do not.</li>
<li>Every transaction I write carries its session, and I know which stack retries transient errors for me.</li>
<li>I store money as Decimal128 and send it as a string, and I can prove it with $type.</li>
<li>I update many documents with one bulk command, not a loop of saves.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>Kiểm Chương 8: MongoDB từ ứng dụng</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 8.1–8.5. Câu nào cũng là một lỗi qua được review mã và bài test đường đẹp, rồi mới lộ ra ở production. Hãy đọc mọi lời giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được ứng dụng của mình mở tối đa bao nhiêu kết nối, và máy chủ cho phép bao nhiêu.</li>
<li>Tôi biết thao tác Mongoose nào kiểm hợp lệ và chạy middleware, thao tác nào không.</li>
<li>Mọi transaction tôi viết đều mang session, và tôi biết nền tảng nào tự thử lại lỗi tạm thời giúp mình.</li>
<li>Tôi lưu tiền bằng Decimal128 và gửi đi dạng chuỗi, và chứng minh được bằng $type.</li>
<li>Tôi cập nhật nhiều tài liệu bằng một lệnh ghi lô, không bằng vòng save.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'An Express route does `const c = new MongoClient(URI)`, runs one findOne, then `await c.close()`. In the lab, 300 requests this way versus one shared client: what was measured?|||Một route Express làm `const c = new MongoClient(URI)`, chạy một findOne, rồi `await c.close()`. Trên lab, 300 request theo cách này so với một client dùng chung: đo được gì?',
        options: [
          'About 300 connections with no slowdown|||Khoảng 300 kết nối và không chậm hơn',
          'About 600 connections and tenfold latency|||Khoảng 600 kết nối và độ trễ gấp mười',
          'Two connections shared across all clients|||Hai kết nối dùng chung giữa mọi client',
          'A refusal after the first 100 requests|||Bị từ chối sau 100 request đầu',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Each MongoClient opens a monitoring connection plus an application connection, so 300 short-lived clients created about 600 connections and were ~10× slower even on localhost without TLS or authentication. Create one client per process and import it everywhere.|||VI: Mỗi MongoClient mở một kết nối theo dõi cộng một kết nối ứng dụng, nên 300 client sống ngắn tạo khoảng 600 kết nối và chậm ~10 lần ngay trên localhost không TLS, không xác thực. Tạo một client mỗi tiến trình và import khắp nơi.',
      },
      {
        question: '50 concurrent queries of ~200 ms each. maxPoolSize 10 finished in about 1 s; maxPoolSize 50 also took about 1 s. What explains it?|||50 truy vấn đồng thời, mỗi truy vấn ~200 ms. maxPoolSize 10 xong trong khoảng 1 giây; maxPoolSize 50 cũng mất khoảng 1 giây. Điều gì giải thích chuyện này?',
        options: [
          'The driver ignored pool sizes above ten|||Driver bỏ qua kích thước pool trên mười',
          'The driver limited the entire pool to two connections|||Driver giới hạn cả pool ở hai kết nối',
          'The storage engine queued requests for read tickets|||Storage engine xếp hàng chờ read ticket',
          'The wait queue cancelled forty queries|||Hàng đợi huỷ 40 truy vấn',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The pool did open 50 connections, but serverStatus().queues.execution.read showed ~10–14 read tickets and dozens of queries queued for one. Since 7.0 MongoDB adjusts tickets dynamically; a bigger pool moves the queue from the driver to the server. Fix slow queries before raising the pool.|||VI: Pool đúng là đã mở 50 kết nối, nhưng serverStatus().queues.execution.read cho thấy ~10–14 vé đọc và hàng chục truy vấn xếp hàng chờ vé. Từ 7.0 MongoDB tự điều chỉnh số vé; pool to hơn chỉ dời hàng đợi từ driver sang máy chủ. Sửa truy vấn chậm trước khi tăng pool.',
      },
      {
        question: 'Five API containers, each with the default pool, hit the lab server during a spike. Some users get MongoNetworkError "connection … closed" while the server is healthy. Why?|||Năm container API, mỗi cái dùng pool mặc định, dồn vào máy chủ lab trong một đợt tăng tải. Một số người dùng nhận MongoNetworkError "connection … closed" trong khi máy chủ vẫn khoẻ. Vì sao?',
        options: [
          'The driver limits each pool to five connections|||Driver giới hạn mỗi pool ở năm kết nối',
          'The server rejects all writes without retries|||Server từ chối mọi lượt ghi không thử lại',
          'The storage cache limits each API to one connection|||Cache lưu trữ giới hạn mỗi API một kết nối',
          'The combined pools exceed the server’s connection limit|||Tổng các pool vượt giới hạn kết nối của server',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: maxIncomingConnections defaults on Linux to (RLIMIT_NOFILE / 2) × 0.8; the container had 1,024 open files, so 409. The log showed "Connection refused because there are too many open connections". Budget instances × maxPoolSize (+ monitoring) below the limit.|||VI: maxIncomingConnections trên Linux mặc định là (RLIMIT_NOFILE / 2) × 0,8; container có 1.024 tệp mở, nên 409. Log ghi "Connection refused because there are too many open connections". Hãy tính số bản × maxPoolSize (+ theo dõi) dưới trần.',
      },
      {
        question: 'The raw Node.js driver queries an ObjectId field with its hex string. What happens?|||Driver Node.js thuần truy vấn trường ObjectId bằng chuỗi hex tương ứng. Điều gì xảy ra?',
        options: [
          'It returns null because the types differ|||Nó trả null vì kiểu chuỗi khác ObjectId trong database',
          'It converts the string to ObjectId automatically|||Nó tự đổi chuỗi thành ObjectId',
          'It throws BSONError for every valid string ID|||Nó ném BSONError với mọi ID chuỗi hợp lệ',
          'It returns the document with _id converted to a string|||Nó trả document với _id đã chuyển thành chuỗi',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: The raw driver does not cast (Mongoose does). The lab printed null for the string and the document for new ObjectId(string). new ObjectId("khong-hop-le") throws, so validate with ObjectId.isValid and answer 400.|||VI: Driver thô không ép kiểu (Mongoose thì có). Lab in null với chuỗi và in tài liệu với new ObjectId(chuỗi). new ObjectId("khong-hop-le") ném lỗi, nên kiểm bằng ObjectId.isValid và trả 400.',
      },
      {
        question: 'In the lesson’s Mongoose setup, updateOne sets a negative price and an invalid enum value with default options. What happens?|||Trong cấu hình Mongoose của bài, updateOne đặt giá âm và giá trị enum sai với tuỳ chọn mặc định. Điều gì xảy ra?',
        options: [
          'Both values trigger a ValidationError|||Cả hai giá trị gây ValidationError',
          'Both values are rejected by the save hook|||Cả hai giá trị bị hook save từ chối',
          'Both values are stored without update validation|||Cả hai được lưu mà không qua validation',
          'Only the negative price triggers validation|||Chỉ giá âm kích hoạt validation',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured on Mongoose 9.13: the database then held gia −5 and loai "mu", and the save-hook counter did not move. With runValidators: true the update failed with ValidationError. Enforce invariants on the server with $jsonSchema too.|||VI: Đo trên Mongoose 9.13: database khi đó chứa gia −5 và loai "mu", còn bộ đếm hook save không nhúc nhích. Có runValidators: true thì lệnh hỏng với ValidationError. Hãy bắt buộc bất biến cả ở máy chủ bằng $jsonSchema.',
      },
      {
        question: 'A developer types `{ loia: "ao" }` (typo of loai) in a Mongoose filter. Which setting turns this into "match every document"?|||Một lập trình viên gõ `{ loia: "ao" }` (nhầm loai) trong bộ lọc Mongoose. Thiết lập nào biến nó thành "khớp mọi tài liệu"?',
        options: [
          'strictQuery: false|||strictQuery: false',
          'strictQuery: true|||strictQuery: true',
          'strictQuery: "throw"|||strictQuery: "throw"',
          'strict: false|||strict: false',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: With strictQuery true the lab counted 2 (everything) instead of 0 — in deleteMany that deletes the collection. The default false sends the filter as written (matches nothing); "throw" raised StrictModeError and both products survived.|||VI: Với strictQuery true lab đếm ra 2 (tất cả) thay vì 0 — trong deleteMany là xoá sạch collection. Mặc định false gửi bộ lọc nguyên văn (không khớp gì); "throw" ném StrictModeError và cả hai sản phẩm còn nguyên.',
      },
      {
        question: 'With automatic session propagation off, Don.create([...]) succeeds without session, then the stock update in the transaction fails. What remains?|||Khi tắt truyền session tự động, Don.create([...]) thành công ngoài session rồi update tồn kho trong transaction lỗi. Còn gì?',
        options: [
          'Both writes roll back with the transaction|||Cả hai lượt ghi rollback cùng transaction',
          'Both writes commit outside the session|||Cả hai lượt ghi commit ngoài session',
          'Only the stock change remains in the database|||Chỉ thay đổi tồn kho còn trong DB',
          'The order stays and the stock rolls back|||Đơn vẫn còn nhưng thay đổi tồn kho bị rollback',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: The lab left order D2 in the database although the user was told "cancelled". Pass { session } to every call, or set mongoose.set("transactionAsyncLocalStorage", true) (Mongoose ≥ 8.4) — the third run was correct even with the session forgotten.|||VI: Lab để lại đơn D2 trong database dù người dùng được báo "đã hủy". Truyền { session } cho mọi lệnh, hoặc đặt mongoose.set("transactionAsyncLocalStorage", true) (Mongoose ≥ 8.4) — lượt thứ ba đúng dù vẫn quên session.',
      },
      {
        question: 'A startup script calls `Model.syncIndexes()` for every model. A DBA had added the index `dba_city_sdt` by hand. After the next deploy…|||Script khởi động gọi `Model.syncIndexes()` cho mọi model. Một DBA đã thêm tay index `dba_city_sdt`. Sau lần triển khai kế tiếp…',
        options: [
          'The index is kept because a DBA created it|||Index được giữ vì DBA tạo',
          'The index is hidden but kept on disk|||Index bị ẩn nhưng vẫn lưu trên đĩa',
          'The index is dropped if absent from the schema|||Index bị xoá nếu không có trong schema',
          'The deploy fails with an index conflict|||Deploy lỗi do xung đột index',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: diffIndexes() reported toDrop ["dba_city_sdt"] and syncIndexes() dropped it. Keep the schema as the single source of truth, turn autoIndex off in production, and manage indexes in a migration step; run diffIndexes in CI.|||VI: diffIndexes() báo toDrop ["dba_city_sdt"] và syncIndexes() đã xoá nó. Giữ schema làm nguồn sự thật duy nhất, tắt autoIndex ở production, quản lý index bằng bước di trú; chạy diffIndexes trong CI.',
      },
      {
        question: 'In the lesson’s Spring Boot 4 app without a transaction manager, what happens to an inserted order when the @Transactional method throws?|||Trong app Spring Boot 4 của bài không có transaction manager, đơn đã insert sẽ ra sao khi phương thức @Transactional ném lỗi?',
        options: [
          'The order remains because no transaction starts|||Đơn vẫn còn vì không có transaction nào bắt đầu',
          'The order rolls back under an automatic MongoTransactionManager|||Đơn rollback nhờ MongoTransactionManager tự cấu hình',
          'The application fails to start without a manager|||Ứng dụng không khởi động khi thiếu manager',
          'The insert is deferred until the method returns|||Insert bị trì hoãn đến khi phương thức trả về',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Without the bean the lab left D1, D2, D3; with it, D1 and D3. No warning at startup. Keep a failure test that asserts the first write is absent after the second step fails. Also remember Spring does not retry TransientTransactionError (lab 8.5: 36 requests answered 500 without a retry loop).|||VI: Thiếu bean, lab còn D1, D2, D3; có bean, còn D1 và D3. Không cảnh báo lúc khởi động. Giữ một bài test thất bại khẳng định lần ghi đầu không còn sau khi bước hai hỏng. Nhớ thêm Spring không tự thử lại TransientTransactionError (lab 8.5: 36 request trả 500 khi không có vòng thử lại).',
      },
      {
        question: 'Changing the price of 20,000 existing products: `repo.saveAll(list)` took around two minutes, `bulkOps` with 20,000 updateOne about one second. What is the main cause?|||Đổi giá 20.000 sản phẩm đã có: `repo.saveAll(list)` mất cỡ hai phút, `bulkOps` với 20.000 updateOne khoảng một giây. Nguyên nhân chính là gì?',
        options: [
          'saveAll converts every price to a string before saving|||saveAll đổi mọi giá thành chuỗi trước khi lưu',
          'saveAll waits for acknowledgement on each existing document|||saveAll chờ xác nhận cho từng document đã có',
          'bulkOps skips the journal for every write|||bulkOps bỏ journal ở mọi lượt ghi',
          'saveAll retries each write in a transaction|||saveAll thử lại từng lượt ghi trong transaction',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: The command listener counted 20,000 update commands versus 1. mongosh measured ~5–8 ms per command with w:majority (and the same with w:1, j:true) versus ~0.4 ms with w:1: the wait is per command, so batching pays it once. Do not lower the write concern to "fix" it.|||VI: Bộ đếm lệnh ghi được 20.000 lệnh update so với 1. mongosh đo ~5–8 ms mỗi lệnh với w:majority (và tương đương với w:1, j:true) so với ~0,4 ms với w:1: khoản chờ tính theo lệnh, gom lô thì chỉ trả một lần. Đừng hạ write concern để "chữa".',
      },
    ],
  },
};
