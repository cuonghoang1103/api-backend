/**
 * 2.8 — Kiểm tra Chương 2 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 2.1–2.6.
 * Phân bố đáp án: A ×2 (3, 7) · B ×3 (1, 5, 9) · C ×3 (4, 8, 10) · D ×2 (2, 6).
 */
export default {
  title: '2.8 — Chapter 2 quiz|||2.8 — Kiểm tra Chương 2',
  slug: 'mgo-2-8-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống từ Chương 2: lô chèn có thứ tự gặp trùng khoá, so số với chuỗi, khoá trùng trong object JavaScript, $ne và trường vắng mặt, điều kiện mảng rơi vào hai phần tử, so khớp nguyên tài liệu nhúng, findOneAndUpdate trả bản trước, chống bán quá số hàng, chi phí skip, collation tiếng Việt.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>Chapter 2 check: writes, queries, arrays, atomicity, pagination</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 2.1–2.6. Read every explanation — most are ready-made interview answers.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can predict which documents an ordered and an unordered failed batch leave behind.</li>
<li>I know three ways a query silently returns the wrong count (type, duplicate key, missing field).</li>
<li>I can say when two array conditions need <code>$elemMatch</code>.</li>
<li>I can write a stock reservation that cannot oversell, and a keyset page with a tie-breaker.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Kiểm Chương 2: ghi, truy vấn, mảng, tính nguyên tử, phân trang</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 2.1–2.6. Đọc kỹ mọi lời giải thích — phần lớn là câu trả lời phỏng vấn dùng được ngay.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đoán được một lô lỗi có thứ tự và không thứ tự để lại những tài liệu nào.</li>
<li>Tôi biết ba cách một truy vấn lặng lẽ trả về số đếm sai (kiểu, khoá trùng, trường vắng mặt).</li>
<li>Tôi nói được khi nào hai điều kiện trên mảng cần <code>$elemMatch</code>.</li>
<li>Tôi viết được lệnh giữ hàng không thể bán quá, và một trang keyset có khoá phá hoà.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'With a unique code index, insertMany([GIAM10, GIAM20, GIAM10, FREESHIP, GIAM20]) uses default options on an empty collection. What remains?|||Collection trống có index code duy nhất. Chạy insertMany([GIAM10, GIAM20, GIAM10, FREESHIP, GIAM20]) với tuỳ chọn mặc định thì còn gì?',
        options: [
          'No documents after a batch rollback|||Không có document nào do rollback cả lô',
          'GIAM10 and GIAM20 only|||Chỉ GIAM10 và GIAM20',
          'GIAM10, GIAM20 and FREESHIP|||GIAM10, GIAM20 và FREESHIP',
          'All five documents with new IDs|||Cả năm document với ID mới',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Default is ordered: true — stop at the first error, keep what came before. The run showed insertedCount = 2, error at index 2. With ordered: false you would get 3 (GIAM10, GIAM20, FREESHIP) and errors at 2 and 4. Neither mode rolls back.|||VI: Mặc định là ordered: true — dừng ở lỗi đầu tiên, giữ phần đứng trước. Lần chạy cho insertedCount = 2, lỗi ở chỉ số 2. Với ordered: false bạn được 3 (GIAM10, GIAM20, FREESHIP) và lỗi ở 2 và 4. Không chế độ nào rollback.',
      },
      {
        question: 'What does countDocuments return for { total: { $gte: "20000000" } } if every total is Decimal128?|||countDocuments trả gì với { total: { $gte: "20000000" } } nếu mọi total đều là Decimal128?',
        options: [
          'The numeric count after implicit string conversion|||Số đếm như khi dùng số do tự chuyển chuỗi',
          'A type error comparing a string with Decimal128|||Lỗi kiểu khi so chuỗi với Decimal128',
          'All orders because strings sort after numbers|||Mọi đơn vì chuỗi xếp sau số',
          'Zero matches without an error|||Không khớp đơn nào và không báo lỗi',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Query comparison operators only match values of the same type bracket. Decimal128(…) and the number 20000000 both gave 549; the string gave 0, silently. Query parameters are always strings — convert and validate at the API boundary.|||VI: Toán tử so sánh trong truy vấn chỉ khớp giá trị cùng nhóm kiểu. Decimal128(…) và số 20000000 đều cho 549; chuỗi cho 0, im lặng. Tham số query luôn là chuỗi — hãy chuyển kiểu và kiểm ngay ở biên API.',
      },
      {
        question: 'const f = { total: { $gte: A }, total: { $lt: B } }; countDocuments(f) gave 1525, the correct answer is 74. Why?|||const f = { total: { $gte: A }, total: { $lt: B } }; countDocuments(f) cho 1525, đáp án đúng là 74. Vì sao?',
        options: [
          'JavaScript kept only the second total key|||JavaScript chỉ giữ key total thứ hai',
          'MongoDB combined the conditions with OR|||MongoDB gộp hai điều kiện bằng OR',
          'Decimal128 ranges require a separate $and clause|||Khoảng Decimal128 cần mệnh đề $and riêng',
          'countDocuments ignored the second operator|||countDocuments bỏ qua toán tử thứ hai',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: An object cannot hold the same key twice; printjson(f) showed only { total: { $lt: … } }. Put both operators in one sub-document: { total: { $gte: A, $lt: B } }. ESLint no-dupe-keys catches the literal form; tests catch filters built step by step.|||VI: Một object không thể chứa cùng một khoá hai lần; printjson(f) chỉ còn { total: { $lt: … } }. Đặt cả hai toán tử trong một tài liệu con: { total: { $gte: A, $lt: B } }. ESLint no-dupe-keys bắt dạng literal; test bắt các bộ lọc dựng từng bước.',
      },
      {
        question: 'A buggy service inserted one order without a status field. The dashboard counts "unpaid" with { status: { $ne: "PAID" } }. What happens to that order?|||Một dịch vụ lỗi chèn một đơn không có trường status. Dashboard đếm "chưa trả tiền" bằng { status: { $ne: "PAID" } }. Đơn đó bị tính thế nào?',
        options: [
          'Excluded because $ne requires the field to exist|||Bị loại vì $ne yêu cầu trường phải tồn tại',
          'Rejected because the filter requires a status|||Bị từ chối vì bộ lọc yêu cầu status',
          'Included because $ne matches missing fields|||Được tính vì $ne khớp cả trường bị thiếu',
          'Included only if the validator allows null|||Được tính chỉ khi validator cho phép null',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: "Not PAID" gave 1,098 = 2,001 − 903, counting the status-less order. $nin ["PAID","SHIPPED","PENDING"] also returned it next to the CANCELLED orders. Use positive conditions, or add $exists: true, and require status in a validator.|||VI: "Không PAID" cho 1.098 = 2.001 − 903, tính cả đơn không có status. $nin ["PAID","SHIPPED","PENDING"] cũng trả về nó cạnh các đơn CANCELLED. Dùng điều kiện khẳng định, hoặc thêm $exists: true, và bắt buộc status bằng validator.',
      },
      {
        question: '{ "items.qty": { $gte: 3 }, "items.price": { $gte: 10000000 } } counted 357 orders; the $elemMatch version counted 204. Which statement is right?|||{ "items.qty": { $gte: 3 }, "items.price": { $gte: 10000000 } } đếm được 357 đơn; bản $elemMatch đếm được 204. Phát biểu nào đúng?',
        options: [
          '$elemMatch skips orders with multiple matching items|||$elemMatch bỏ đơn có nhiều phần tử khớp',
          'Different items can satisfy the two conditions|||Hai điều kiện có thể khớp hai item khác nhau',
          'Decimal128 rounding changes the price threshold|||Làm tròn Decimal128 làm đổi ngưỡng giá',
          'Dot notation counts each matching item separately|||Dot notation đếm riêng từng phần tử khớp',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Each dot condition is checked on its own: "some item has qty ≥ 3" AND "some item has price ≥ 10M". Order 1 had a ×3 course and expensive laptops ×1 — no single line with both. Same element ⇒ $elemMatch.|||VI: Mỗi điều kiện dấu chấm được kiểm riêng: "có món nào đó qty ≥ 3" VÀ "có món nào đó giá ≥ 10 triệu". Đơn 1 có khoá học ×3 và các laptop đắt ×1 — không dòng nào có cả hai. Cùng phần tử ⇒ $elemMatch.',
      },
      {
        question: 'A report uses { shipTo: { city: "Huế" } }. Next month the team adds a district field to every shipping address. What happens to the report?|||Một báo cáo dùng { shipTo: { city: "Huế" } }. Tháng sau nhóm thêm trường district vào mọi địa chỉ giao hàng. Báo cáo sẽ ra sao?',
        options: [
          'The same matches because extra fields are ignored|||Kết quả như cũ vì trường thêm bị bỏ qua',
          'More matches because the filter ignores city|||Nhiều kết quả hơn vì bộ lọc bỏ qua city',
          'A query error because district is missing|||Lỗi truy vấn vì thiếu district',
          'No matches because the whole object must match|||Không khớp vì phải so cả object',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Equality on an embedded document requires the same fields, values and order — the two addresses that differed only in field order already showed it (only document 1 matched). Use dot notation: { "shipTo.city": "Huế" }.|||VI: So bằng trên tài liệu nhúng đòi cùng trường, cùng giá trị và cùng thứ tự — hai địa chỉ chỉ khác thứ tự trường đã cho thấy điều đó (chỉ tài liệu 1 khớp). Hãy dùng dấu chấm: { "shipTo.city": "Huế" }.',
      },
      {
        question: 'A Node.js driver call to findOneAndUpdate increments seq without returnDocument. Why is the returned seq stale?|||Driver Node.js gọi findOneAndUpdate tăng seq mà không đặt returnDocument. Vì sao seq trả về là giá trị cũ?',
        options: [
          'It returns the pre-update value by default|||Mặc định trả giá trị trước update',
          'It always returns the incremented value|||Nó luôn trả giá trị sau khi tăng',
          'It applies $inc in two separate writes|||Nó áp dụng $inc qua hai lượt ghi riêng',
          'It requires a transaction for any increment|||Nó cần transaction cho mỗi lần tăng',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: The default is the document before the change; the demo returned seq: 3 although the call had just reserved 4. Add returnDocument: "after" (and upsert: true to create the counter). The increment itself is atomic.|||VI: Mặc định là tài liệu trước khi đổi; demo trả seq: 3 dù lần gọi vừa giữ số 4. Thêm returnDocument: "after" (và upsert: true để tạo bộ đếm). Bản thân phép tăng là nguyên tử.',
      },
      {
        question: 'Which method prevents overselling if checkout succeeds only when modifiedCount is 1?|||Cách nào ngăn bán quá tồn kho nếu chỉ xác nhận mua khi modifiedCount bằng 1?',
        options: [
          'Read stock, then write the computed value with $set|||Đọc stock rồi ghi giá trị đã tính bằng $set',
          'Read stock, then decrement with an unconditional $inc|||Đọc stock rồi giảm bằng $inc không điều kiện',
          'Filter on stock ≥ 1 and decrement with $inc in one update|||Lọc stock ≥ 1 rồi giảm bằng $inc trong cùng update',
          'Check stock in the client before each unconditional update|||Kiểm tra stock ở client trước mỗi update không điều kiện',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The stock check and decrement must be atomic. A read followed by an unconditional update lets another buyer take the last unit first. Check modifiedCount before confirming the sale.|||VI: Kiểm tra tồn kho và giảm số lượng phải diễn ra trong cùng thao tác nguyên tử. Nếu đọc rồi cập nhật vô điều kiện, người khác có thể đã mua món cuối. Kiểm tra modifiedCount trước khi xác nhận bán.',
      },
      {
        question: 'On 200,000 documents, find().sort({ _id: 1 }).skip(199980).limit(20) — how many index keys did explain report as examined?|||Trên 200.000 tài liệu, find().sort({ _id: 1 }).skip(199980).limit(20) — explain báo đã quét bao nhiêu khoá chỉ mục?',
        options: [
          '20 keys because skip jumps to the offset|||20 key vì skip nhảy thẳng đến vị trí',
          '200,000 keys including skipped entries|||200.000 key gồm cả mục bị bỏ qua',
          'Zero keys because skip uses metadata|||Không có key vì skip dùng metadata',
          '199,980 keys excluding the result page|||199.980 key không tính trang kết quả',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: totalKeysExamined was 200,000 with only 20 documents examined; the keyset version (_id > 199960) examined 20 keys. Deep skip pages cost proportional to the offset — use keyset for APIs, feeds and exports.|||VI: totalKeysExamined là 200.000 trong khi chỉ đọc 20 tài liệu; bản keyset (_id > 199960) quét 20 khoá. Trang skip càng sâu càng tốn tỉ lệ với độ lệch — dùng keyset cho API, feed và xuất dữ liệu.',
      },
      {
        question: 'find({ t: "an" }).collation({ locale: "vi", strength: 1 }) on values an, An, án, àn, Ân, ăn, AN. Which are returned?|||find({ t: "an" }).collation({ locale: "vi", strength: 1 }) trên các giá trị an, An, án, àn, Ân, ăn, AN. Những giá trị nào được trả về?',
        options: [
          'an, An, Ân, ăn, AN|||an, An, Ân, ăn, AN',
          'an, An, AN|||an, An, AN',
          'an, An, án, àn, AN|||an, An, án, àn, AN',
          'an, An, án, àn, Ân, ăn, AN|||an, An, án, àn, Ân, ăn, AN',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Strength 1 ignores case and tone marks, but in the Vietnamese collation ă and â are separate letters. The en locale at strength 1 returned all seven. For accent-free search ("nguyen" → "Nguyễn") store a normalised search field instead.|||VI: Strength 1 bỏ qua hoa thường và dấu thanh, nhưng trong collation tiếng Việt ă và â là chữ cái riêng. Locale en ở strength 1 trả về cả bảy. Với tìm kiếm không dấu ("nguyen" → "Nguyễn"), hãy lưu một trường tìm kiếm đã chuẩn hoá.',
      },
    ],
  },
};
