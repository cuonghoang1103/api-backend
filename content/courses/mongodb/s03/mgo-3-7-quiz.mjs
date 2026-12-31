/**
 * 3.7 — Kiểm tra Chương 3 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 3.1–3.5.
 * Phân bố đáp án: A ×2 (3, 7) · B ×3 (1, 5, 9) · C ×3 (4, 6, 8) · D ×2 (2, 10).
 */
export default {
  title: '3.7 — Chapter 3 quiz|||3.7 — Kiểm tra Chương 3',
  slug: 'mgo-3-7-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống từ Chương 3: tham chiếu giá hiện tại làm sai đơn cũ, chép email vào mọi đơn, một–nhiều với index, mảng hai chiều ghi dở, bộ lọc của lô di chuyển schema, truy vấn pattern attribute, điểm trung bình computed, bucket theo giờ, quá nhiều collection làm sập mongod, mảng bình luận chạm 16 MiB.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Chapter 3 check: embedding, relationships, patterns, anti-patterns</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 3.1–3.5. Read every explanation — they are the sentences a design review expects from you.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can write a workload table and justify each embed/reference decision with a query or a bound.</li>
<li>I can tell few / many / squillions apart and pick a shape and an index for each.</li>
<li>I can name the pattern behind every copied or computed field, with its refresh or reconciliation rule.</li>
<li>I can describe how each of the five anti-patterns fails in production.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Kiểm Chương 3: nhúng, quan hệ, pattern, anti-pattern</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 3.1–3.5. Đọc kỹ mọi lời giải thích — đó là những câu mà một buổi review thiết kế chờ nghe từ bạn.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi viết được bảng tải công việc và giải thích mỗi quyết định nhúng/tham chiếu bằng một truy vấn hoặc một giới hạn.</li>
<li>Tôi phân biệt được vài / nhiều / vô số và chọn được hình dạng cùng index cho từng loại.</li>
<li>Tôi gọi được tên pattern đứng sau mỗi trường chép hay tính sẵn, kèm luật làm mới hoặc đối soát.</li>
<li>Tôi mô tả được mỗi anti-pattern trong năm cái hỏng thế nào trên production.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'Every order page calculates its total from current product prices. SP002 rises 20% and occurs in 91 past orders. What happens on those pages?|||Mỗi trang đơn hàng tính tổng từ giá hiện tại. SP002 tăng 20% và có trong 91 đơn cũ. Các trang đó hiển thị thế nào?',
        options: [
          'Only the new orders show the higher price|||Chỉ đơn mới hiển thị giá cao hơn',
          'All 91 display a higher total|||Cả 91 đơn hiển thị tổng cao hơn',
          'All 91 retain prices from the oplog|||Cả 91 đơn giữ giá cũ từ oplog',
          'The product update fails due to references|||Cập nhật sản phẩm lỗi vì có tham chiếu',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: The run showed soDon 91, lech 91. Price at purchase is a historical fact: it must be an embedded snapshot, never a reference to the current value. MongoDB has no foreign keys to block anything, and the oplog is for replication, not history.|||VI: Lần chạy cho soDon 91, lech 91. Giá lúc mua là một sự thật lịch sử: nó phải là ảnh chụp nhúng, không bao giờ là tham chiếu tới giá trị hiện tại. MongoDB không có khoá ngoại để chặn gì cả, còn oplog dùng cho nhân bản, không phải lịch sử.',
      },
      {
        question: 'An app copies each customer’s current email into every order. What risk arises when the email changes?|||App chép email hiện tại của khách vào mọi đơn. Khi email thay đổi có rủi ro gì?',
        options: [
          'MongoDB updates the copies automatically|||MongoDB tự cập nhật các bản sao',
          'One updateMany is atomic across all orders|||Một updateMany là nguyên tử trên mọi đơn',
          'The reference changes the copied values on read|||Tham chiếu làm đổi giá trị sao chép lúc đọc',
          'Copies can disagree after a partial update|||Các bản sao có thể lệch nhau khi ghi dở',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: updateMany matched 13 orders (20 for KH0066). updateMany is atomic per document, not across documents, and the customer update is a separate write. Extended references are for fields read on the hot page and rarely changed (display name) — with a written refresh rule.|||VI: updateMany khớp 13 đơn (20 với KH0066). updateMany nguyên tử theo từng tài liệu, không phải trên cả nhóm, và lệnh cập nhật khách là một lần ghi riêng. Extended reference dành cho trường được đọc ở trang nóng và hiếm đổi (tên hiển thị) — kèm luật làm mới viết rõ.',
      },
      {
        question: 'Which design supports a query for the newest three reviews by product without scanning unrelated reviews?|||Thiết kế nào hỗ trợ lấy ba đánh giá mới nhất theo sản phẩm mà không quét đánh giá khác?',
        options: [
          'A reviews index on productId then descending createdAt|||Index reviews theo productId rồi createdAt giảm dần',
          'An array of review IDs followed by a lookup on reviews|||Mảng ID đánh giá rồi lookup trên reviews',
          'All reviews embedded in the product document|||Mọi đánh giá nhúng trong document sản phẩm',
          'A reviews index on createdAt alone|||Index reviews chỉ gồm createdAt',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: totalDocsExamined was 3 — the compound index already stores "this product, newest first". The reviewIds version scanned 2,766 keys and fetched 1,591 reviews; embedding all of them would make the product 103 KB. An index on createdAt alone would have to filter out other products.|||VI: totalDocsExamined là 3 — index ghép đã cất sẵn "sản phẩm này, mới nhất trước". Bản reviewIds quét 2.766 khoá và lấy 1.591 đánh giá; nhúng tất cả sẽ làm sản phẩm nặng 103 KB. Index chỉ trên createdAt sẽ phải lọc bỏ các sản phẩm khác.',
      },
      {
        question: 'A batch migration rewrites v1 customers with replaceOne({ _id, schemaVersion: { $ne: 2 } }, converted). Why is schemaVersion in the filter?|||Một lô di chuyển viết lại khách v1 bằng replaceOne({ _id, schemaVersion: { $ne: 2 } }, bảnĐãĐổi). Vì sao có schemaVersion trong bộ lọc?',
        options: [
          'It forces the use of a compound index|||Nó buộc dùng index ghép',
          'It satisfies a two-field requirement of replaceOne|||Nó đáp ứng yêu cầu hai trường của replaceOne',
          'It prevents overwriting a newer v2 document|||Nó ngăn ghi đè document v2 mới hơn',
          'It converts existing v2 documents back to v1|||Nó chuyển document v2 có sẵn về v1',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Same idea as the conditional updates of Lesson 2.5. In the run, KH0001 had been migrated lazily first; the batches fixed 199 and skipped it. Without the condition, a slow batch could overwrite a fresh edit with an older conversion.|||VI: Cùng ý tưởng với cập nhật có điều kiện ở Bài 2.5. Trong lần chạy, KH0001 đã được di chuyển lười trước; các lô sửa 199 và bỏ qua nó. Không có điều kiện, một lô chậm có thể ghi đè một lần sửa mới bằng bản chuyển đổi cũ hơn.',
      },
      {
        question: 'Students and classes keep arrays on both sides. The process adds L2 to SV1 and dies before adding SV1 to L2. What is true?|||Sinh viên và lớp giữ mảng ở cả hai bên. Tiến trình thêm L2 vào SV1 rồi chết trước khi thêm SV1 vào L2. Điều gì đúng?',
        options: [
          'Both sides record the link automatically|||Cả hai phía tự ghi liên kết',
          'Only SV1 records the link to L2|||Chỉ SV1 ghi liên kết tới L2',
          'Neither side records the link after rollback|||Không bên nào ghi liên kết sau rollback',
          'Only L2 records the link to SV1|||Chỉ L2 ghi liên kết tới SV1',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: The detection aggregation returned [{ lop: "L2", sv: "SV1" }]. Two arrays are two copies of one fact. A one-sided array with a multikey index, a transaction (Chapter 6), or a dangKy link collection with a unique index removes the problem. $addToSet only prevents duplicates inside one array.|||VI: Aggregation dò lỗi trả về [{ lop: "L2", sv: "SV1" }]. Hai mảng là hai bản chép của một sự thật. Mảng một bên kèm index multikey, một transaction (Chương 6), hoặc collection nối dangKy có index duy nhất sẽ loại bỏ vấn đề. $addToSet chỉ chống trùng bên trong một mảng.',
      },
      {
        question: 'Laptops store numeric attributes as attrs: [{ k, v }]. Which query requires the ramGB entry itself to be at least 16?|||Laptop lưu thuộc tính số dạng attrs: [{ k, v }]. Truy vấn nào yêu cầu chính phần tử ramGB có giá trị ít nhất 16?',
        options: [
          '{ "attrs.k": "ramGB", "attrs.v": { $gte: 16 } }|||{ "attrs.k": "ramGB", "attrs.v": { $gte: 16 } }',
          '{ attrs: { $elemMatch: { k: "ramGB", v: { $gt: 16 } } } }|||{ attrs: { $elemMatch: { k: "ramGB", v: { $gt: 16 } } } }',
          '{ attrs: { $elemMatch: { k: "ramGB", v: { $gte: 16 } } } }|||{ attrs: { $elemMatch: { k: "ramGB", v: { $gte: 16 } } } }',
          '{ ramGB: { $gte: 16 } }|||{ ramGB: { $gte: 16 } }',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: $elemMatch binds k and v to the same array entry. Dot notation can combine ramGB with an unrelated SSD capacity. Using $gt instead of $gte excludes exactly 16 GB.|||VI: $elemMatch ràng buộc k và v trên cùng phần tử. Dot notation có thể ghép ramGB với dung lượng SSD. Dùng $gt thay $gte sẽ bỏ máy có đúng 16 GB.',
      },
      {
        question: 'How can you maintain a cached average under concurrent inserts without scanning all reviews?|||Làm sao duy trì trung bình lưu sẵn khi insert đồng thời mà không quét mọi đánh giá?',
        options: [
          'Increment the sum and count atomically, then divide on read|||Tăng tổng và số lượt trong một update rồi chia lúc đọc',
          'Read the old average and replace it in application code|||Đọc trung bình cũ rồi thay giá trị trong code ứng dụng',
          'Aggregate all reviews on every product page view|||Tổng hợp mọi đánh giá mỗi lần xem trang sản phẩm',
          'Embed all reviews and compute the average in the browser|||Nhúng mọi đánh giá rồi tính trung bình ở trình duyệt',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: $inc on sum and count is atomic and never drifts through rounding. Read-modify-write in Node loses updates under concurrency. Recomputing on read was several times slower in the run. The reconciliation caught the CSV import that bypassed the $inc (goc 1597 vs giuSan 1596).|||VI: $inc trên tổng và số lượng là nguyên tử và không trôi vì làm tròn. Đọc–sửa–ghi trong Node mất cập nhật khi có ghi đồng thời. Tính lại lúc đọc chậm hơn vài lần trong lần chạy. Phép đối soát đã bắt được lần nhập CSV lách $inc (goc 1597 so với giuSan 1596).',
      },
      {
        question: '100,800 sensor readings are stored as one document per sensor per hour with pre-computed n and tong. How many documents does the daily average for one sensor read?|||100.800 số đo cảm biến được lưu thành mỗi cảm biến mỗi giờ một tài liệu, có sẵn n và tong. Trung bình ngày của một cảm biến đọc bao nhiêu tài liệu?',
        options: [
          '1,440|||1.440',
          '1|||1',
          '24|||24',
          '60|||60',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: One document per hour ⇒ 24 per day; the per-reading collection read 1,440. Both gave 25.006. The bucket size follows the most common query; a time series collection (Chapter 10) does the bucketing and compression for you.|||VI: Mỗi giờ một tài liệu ⇒ 24 tài liệu mỗi ngày; collection mỗi số đo một tài liệu đọc 1.440. Cả hai cho 25.006. Cỡ bucket đi theo truy vấn hay gặp nhất; time series collection (Chương 10) tự gom và nén cho bạn.',
      },
      {
        question: 'A multi-tenant design creates one collection per customer on a mongod limited to 1,024 open files. What did the lab show after a few hundred collections?|||Một thiết kế nhiều khách thuê tạo mỗi khách một collection trên một mongod giới hạn 1.024 tệp mở. Lab cho thấy gì sau vài trăm collection?',
        options: [
          'createCollection returned a warning and mongod kept running|||createCollection cảnh báo và mongod vẫn chạy',
          'WiredTiger hit the open-file limit and mongod crashed|||WiredTiger chạm giới hạn file mở và mongod sập',
          'WiredTiger reused one file for every collection|||WiredTiger dùng lại một file cho mọi collection',
          'MongoDB merged small collections automatically|||MongoDB tự gộp các collection nhỏ',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Each collection and each index is a WiredTiger file. When the file limit was hit, the storage error was fatal and every connected application lost the database. With nofile 64000, 3,000 collections cost 6,011 files and 12,020 data handles. Use one collection with tenantId leading the indexes, and set ulimit ≥ 64000.|||VI: Mỗi collection và mỗi index là một tệp WiredTiger. Khi chạm giới hạn tệp, lỗi lưu trữ là lỗi chết người và mọi ứng dụng đang nối đều mất cơ sở dữ liệu. Với nofile 64000, 3.000 collection tốn 6.011 tệp và 12.020 data handle. Hãy dùng một collection có tenantId đứng đầu các index, và đặt ulimit ≥ 64000.',
      },
      {
        question: 'A post document collects 4 KB comments with $push. What did the measurement show?|||Một tài liệu bài viết gom bình luận 4 KB bằng $push. Phép đo cho thấy gì?',
        options: [
          'Pushes took constant time until the disk filled|||Push mất thời gian cố định đến khi đầy đĩa',
          'MongoDB split the document automatically at 16 MB|||MongoDB tự tách document khi đạt 16 MB',
          'MongoDB dropped old comments to stay under the limit|||MongoDB bỏ bình luận cũ để không vượt giới hạn',
          'Pushes slowed and eventually hit the BSON size limit|||Push chậm dần rồi chạm giới hạn dung lượng BSON',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: WiredTiger writes a new version of the whole document on each update, so a 15 MB document costs ~15 MB per push. Nothing is split or dropped automatically — unless you ask for it with $slice (subset pattern). Comments belong in their own collection.|||VI: WiredTiger ghi một phiên bản mới của cả tài liệu ở mỗi lần cập nhật, nên tài liệu 15 MB tốn khoảng 15 MB mỗi lượt push. Không có gì tự tách hay tự bỏ — trừ khi bạn yêu cầu bằng $slice (pattern subset). Bình luận thuộc về collection riêng.',
      },
    ],
  },
};
