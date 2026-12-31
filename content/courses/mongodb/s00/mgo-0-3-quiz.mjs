/**
 * 0.3 — Kiểm tra Mục 0 (soạn 24/11/2026, agent mgo). 10 câu: tài liệu vs bảng, ACID/transaction, lịch sử + SSPL, BSON,
 * khi nào KHÔNG chọn MongoDB, lỗi trường gõ sai (904 ≠ 905), vụ tống tiền 2017, cổng Docker, replica set một thành viên,
 * directConnection. Phân bố đáp án: A ×2 (5, 9) · B ×3 (1, 4, 8) · C ×3 (2, 6, 10) · D ×2 (3, 7).
 */
export default {
  title: '0.3 — Section 0 quiz|||0.3 — Kiểm tra Mục 0',
  slug: 'mgo-0-3-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười tình huống: tờ phiếu và sổ cái, MongoDB có ACID không, giấy phép SSPL, Decimal128, khi nào không chọn MongoDB, trường gõ sai làm lệch báo cáo, bài học tống tiền 2017, cổng Docker vượt ufw, vì sao lab là replica set, directConnection.',
  content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Quiz</span>
<h2>Before Chapter 1: check the foundations</h2>
<p class="lead">Ten short situations from Section 0. Read every explanation — several of them are interview answers you will reuse.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain the document model with an everyday picture and say what it makes cheap and what it makes expensive.</li>
<li>I can name three cases for MongoDB and three against it, with reasons.</li>
<li>I can retell the 2017 ransom wave and the four rules that prevent it.</li>
<li>My lab is running: <code>db.orders.countDocuments({ status: 'PAID' })</code> returns 903.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Kiểm tra</span>
<h2>Trước Chương 1: kiểm lại phần nền</h2>
<p class="lead">Mười tình huống ngắn từ Mục 0. Đọc kỹ mọi lời giải thích — vài câu trong đó là câu trả lời phỏng vấn bạn sẽ dùng lại.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được mô hình tài liệu bằng một hình ảnh đời thường và nói được nó làm cái gì rẻ, cái gì đắt.</li>
<li>Tôi kể được ba trường hợp nên dùng MongoDB và ba trường hợp không nên, kèm lý do.</li>
<li>Tôi kể lại được làn sóng tống tiền 2017 và bốn luật ngăn nó.</li>
<li>Lab của tôi đang chạy: <code>db.orders.countDocuments({ status: 'PAID' })</code> trả về 903.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 600,
    questions: [
      {
        question: 'In the "order slip vs ledger" picture, what does the document model make cheap?|||Trong hình ảnh "tờ phiếu và sổ cái", mô hình tài liệu làm cho việc gì trở nên rẻ?',
        options: [
          'Changing shared data across many records|||Đổi dữ liệu dùng chung giữa nhiều bản ghi',
          'Reading an order and its lines together|||Đọc đơn hàng cùng các dòng hàng',
          'Enforcing a customer foreign key|||Ràng buộc khoá ngoại khách hàng',
          'Joining many entities for ad hoc reports|||Nối nhiều thực thể để làm báo cáo đột xuất',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: What is read together is stored together, so one aggregate is one read or one atomic write. Shared data, foreign keys and ad-hoc joins are exactly where the ledger (SQL) is stronger.|||VI: Thứ đọc cùng nhau được cất cùng nhau, nên một khối là một lần đọc hoặc một lần ghi nguyên tử. Dữ liệu dùng chung, khoá ngoại và JOIN tuỳ ý chính là chỗ sổ cái (SQL) mạnh hơn.',
      },
      {
        question: 'An interviewer says: "MongoDB has no transactions, right?" The best answer is…|||Người phỏng vấn nói: "MongoDB không có transaction, đúng không?" Câu trả lời tốt nhất là…',
        options: [
          'Only single-document transactions are supported|||Chỉ hỗ trợ giao dịch trên một document',
          'Multi-document writes require external locks|||Ghi nhiều document cần khoá bên ngoài',
          'Replica sets support multi-document transactions|||Replica set hỗ trợ giao dịch nhiều document',
          'Only Atlas supports transactions across collections|||Chỉ Atlas hỗ trợ giao dịch qua nhiều collection',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The "no transactions" claim is outdated since June 2018. Add the design point: related data in one document makes most operations single-document and atomic.|||VI: Câu "không có transaction" đã lỗi thời từ 06/2018. Nói thêm ý thiết kế: dữ liệu liên quan nằm chung một tài liệu khiến phần lớn thao tác là đơn tài liệu và nguyên tử.',
      },
      {
        question: 'How do compatible services differ from hosting the MongoDB server under the SSPL?|||Dịch vụ tương thích khác gì việc cung cấp MongoDB server theo SSPL?',
        options: [
          'They run the same server under the Apache licence|||Họ chạy cùng server theo giấy phép Apache',
          'They use a MongoDB build restricted to Linux|||Họ dùng bản MongoDB chỉ chạy trên Linux',
          'They ship the same server with a different driver|||Họ cung cấp cùng server với driver khác',
          'They implement compatible APIs under different licences|||Họ triển khai API tương thích theo giấy phép khác',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: You may use MongoDB freely in your own product; the SSPL targets companies selling "MongoDB as a service". Cloud vendors therefore built their own engines that speak the MongoDB protocol.|||VI: Bạn dùng MongoDB tự do trong sản phẩm của mình; SSPL nhắm vào các công ty bán "MongoDB dạng dịch vụ". Vì thế các hãng đám mây tự viết bộ máy riêng nói được giao thức MongoDB.',
      },
      {
        question: 'Why use Decimal128 for prices such as 0.1 instead of a JavaScript number?|||Vì sao dùng Decimal128 cho giá như 0,1 thay vì number của JavaScript?',
        options: [
          'It stores all prices in fewer bytes than a double|||Nó lưu mọi giá tiền bằng ít byte hơn double',
          'It represents decimal fractions such as 0.1 exactly|||Nó biểu diễn chính xác số thập phân như 0,1',
          'It is the only numeric type that supports indexes|||Đây là kiểu số duy nhất hỗ trợ index',
          'It converts currency values automatically|||Nó tự quy đổi giá trị tiền tệ',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Binary floating point rounds decimal fractions; sums of many prices drift. Decimal128 is BSON’s exact decimal type — Lesson 1.2 shows the bug for real.|||VI: Số thực nhị phân làm tròn phân số thập phân; cộng nhiều giá sẽ lệch dần. Decimal128 là kiểu thập phân chính xác của BSON — Bài 1.2 cho thấy lỗi chạy thật.',
      },
      {
        question: 'Which workload most strongly favours relational constraints across many records?|||Tác vụ nào cần ràng buộc quan hệ giữa nhiều bản ghi nhất?',
        options: [
          'A wallet with transfers across account ledgers|||Ví chuyển tiền giữa các tài khoản',
          'A catalogue with different attributes per category|||Danh mục có thuộc tính khác nhau theo nhóm',
          'A CMS with articles, galleries and videos|||CMS có bài viết, bộ ảnh và video',
          'A store of frequent device readings|||Kho dữ liệu thiết bị gửi liên tục',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: A ledger wants constraints, foreign keys and mature SQL transaction tooling; nothing in MongoDB stops a bug from writing an orphan. The other three are varied shapes or high-volume aggregates — MongoDB’s home ground.|||VI: Sổ cái cần ràng buộc, khoá ngoại và bộ công cụ transaction SQL trưởng thành; trong MongoDB không gì ngăn một lỗi lập trình ghi ra bản ghi mồ côi. Ba hệ còn lại là dữ liệu nhiều hình dạng hoặc khối lượng lớn — sân nhà của MongoDB.',
      },
      {
        question: 'In Lesson 0.1 two orders were inserted, but the count of PAID orders rose from 903 to 904, not 905. Why?|||Ở Bài 0.1 đã chèn hai đơn, nhưng số đơn PAID chỉ tăng từ 903 lên 904 chứ không phải 905. Vì sao?',
        options: [
          'countDocuments rounded the result down|||countDocuments làm tròn kết quả xuống',
          'The driver rejected the second order automatically|||Driver tự từ chối đơn thứ hai',
          'One order used stauts instead of status|||Một đơn dùng stauts thay cho status',
          'The count excludes the most recent insert|||Phép đếm bỏ qua lần insert gần nhất',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Both inserts were acknowledged. The typo field makes the order invisible to every query on status. PostgreSQL rejected the same insert ("column stauts does not exist"); in MongoDB a $jsonSchema validator (Lesson 1.3) is how you get that protection.|||VI: Cả hai lệnh chèn đều được xác nhận. Trường gõ sai khiến đơn đó vô hình với mọi truy vấn theo status. PostgreSQL từ chối đúng lệnh chèn đó ("column stauts does not exist"); trong MongoDB, validator $jsonSchema (Bài 1.3) là cách lấy lại sự bảo vệ ấy.',
      },
      {
        question: 'A test server exposed MongoDB to the internet. Why could strangers delete data without credentials?|||Máy thử nghiệm mở MongoDB ra internet. Vì sao người lạ có thể xoá dữ liệu mà không cần thông tin đăng nhập?',
        options: [
          'A bug in the database’s password hashing|||Lỗi trong hàm băm mật khẩu của database',
          'A leak of administrator credentials|||Rò rỉ thông tin đăng nhập quản trị',
          'Weak encryption of the data files|||Mã hoá file dữ liệu yếu',
          'Public access with authentication disabled|||Truy cập công khai khi tắt xác thực',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'In this scenario the server permits unauthenticated access. Restrict network access and require authentication before exposing a database to clients.|||Trong tình huống này server cho truy cập không cần xác thực. Giới hạn truy cập mạng và yêu cầu xác thực trước khi cho client kết nối.',
      },
      {
        question: 'Why might docker run -p 27017:27017 expose MongoDB despite a ufw block?|||Vì sao docker run -p 27017:27017 có thể mở MongoDB ra ngoài dù ufw chặn?',
        options: [
          'Ufw always filters published ports before Docker|||Ufw luôn lọc cổng publish trước Docker',
          'Docker rules can bypass the ufw block|||Quy tắc Docker có thể vượt chặn ufw',
          'Docker binds all published ports to loopback|||Docker gắn mọi cổng publish vào loopback',
          'MongoDB automatically rejects non-local clients|||MongoDB tự từ chối client ngoài máy',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Docker’s published ports bypass ufw on Linux. And the official image starts mongod listening on all interfaces inside the container, so the localhost default does not help. Bind the published port to 127.0.0.1 and turn authentication on.|||VI: Cổng Docker mở ra vượt qua ufw trên Linux. Và ảnh chính thức cho mongod nghe mọi giao diện bên trong container, nên mặc định localhost chẳng giúp gì. Hãy gắn cổng mở ra vào 127.0.0.1 và bật xác thực.',
      },
      {
        question: 'Why does the course lab start MongoDB as a replica set with only ONE member?|||Vì sao lab của khoá khởi động MongoDB dạng replica set chỉ có MỘT thành viên?',
        options: [
          'To enable transactions and change streams|||Để dùng transaction và change stream',
          'To enable automatic failover to a secondary|||Để tự chuyển sang secondary khi lỗi',
          'To double the database’s write throughput|||Để tăng gấp đôi thông lượng ghi của database',
          'To allow mongosh to connect to the server|||Để mongosh kết nối được tới server',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: One member gives no redundancy at all — failover needs at least three members (Chapter 7). It is there to enable the features that require a replica set.|||VI: Một thành viên thì không dự phòng gì cả — chuyển dự phòng cần ít nhất ba thành viên (Chương 7). Nó có mặt để mở các tính năng đòi hỏi replica set.',
      },
      {
        question: 'From the host, mongodb://127.0.0.1:47017/?replicaSet=rs0 fails with ECONNREFUSED 127.0.0.1:27017. What is the fix for the one-member lab?|||Từ máy thật, mongodb://127.0.0.1:47017/?replicaSet=rs0 báo lỗi ECONNREFUSED 127.0.0.1:27017. Sửa thế nào cho lab một thành viên?',
        options: [
          'Open port 27017 in the host firewall|||Mở cổng 27017 trên firewall của host',
          'Change the container image to mongo:latest|||Đổi image container thành mongo:latest',
          'Set directConnection=true for the mapped port|||Đặt directConnection=true',
          'Run rs.initiate() again with the same settings|||Chạy lại rs.initiate() với cùng cấu hình',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: With replicaSet=rs0 the driver asks for the member list and gets "localhost:27017" — the name inside the container. directConnection skips discovery. In Chapter 7 you fix it properly with resolvable member names.|||VI: Với replicaSet=rs0, driver hỏi danh sách thành viên và nhận "localhost:27017" — tên bên trong container. directConnection bỏ qua bước dò. Ở Chương 7 bạn sửa bài bản bằng tên thành viên phân giải được.',
      },
    ],
  },
};
