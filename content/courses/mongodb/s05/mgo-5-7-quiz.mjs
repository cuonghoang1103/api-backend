/**
 * 5.7 — Kiểm tra Chương 5 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 5.1–5.6.
 * Phân bố đáp án: A ×2 (3, 7) · B ×3 (1, 5, 10) · C ×3 (2, 6, 9) · D ×2 (4, 8).
 */
export default {
  title: '5.7 — Chapter 5 quiz|||5.7 — Kiểm tra Chương 5',
  slug: 'mgo-5-7-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống từ Chương 5: quên dấu $ trong $group, trường gõ sai cộng ra 0, tổng bị nhân ba sau $unwind, $unwind làm mất tài liệu, $lookup không index (NestedLoopJoin), báo cáo theo ngày thiếu timezone, $bucket thiếu default, $densify trôi tháng, $match trên trường tính ra quét cả triệu tài liệu, và API nhận pipeline từ client.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz</span>
<h2>Chapter 5 check: the aggregation pipeline</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 5.1–5.6. Most wrong reports in real projects come from exactly these ten mistakes — read every explanation.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can build a report stage by stage and say how many documents leave each stage.</li>
<li>I know which fields may be summed after <code>$unwind</code> and when <code>$unwind</code> drops documents.</li>
<li>I can predict the join strategy of a <code>$lookup</code> and make it use an index.</li>
<li>Every date grouping I write has a time zone, and I know where <code>$densify</code> drifts.</li>
<li>I can read a pipeline explain, and I know what a client-supplied pipeline can do.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Kiểm Chương 5: aggregation pipeline</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 5.1–5.6. Phần lớn báo cáo sai ở dự án thật đến từ đúng mười lỗi này — hãy đọc kỹ mọi lời giải thích.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi dựng được một báo cáo theo từng stage và nói được bao nhiêu tài liệu ra khỏi mỗi stage.</li>
<li>Tôi biết trường nào được cộng sau <code>$unwind</code> và khi nào <code>$unwind</code> làm mất tài liệu.</li>
<li>Tôi đoán được chiến lược nối của một <code>$lookup</code> và làm nó dùng được index.</li>
<li>Mọi phép gom theo ngày tôi viết đều có múi giờ, và tôi biết <code>$densify</code> trôi ở đâu.</li>
<li>Tôi đọc được explain của pipeline, và biết một pipeline do client gửi lên làm được gì.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'What does $group with _id: "shipTo.city" produce for a nonempty set of paid orders?|||$group với _id: "shipTo.city" tạo gì khi có đơn đã thanh toán?',
        options: [
          'One group per distinct city in the orders|||Một nhóm cho mỗi thành phố khác nhau trong đơn',
          'One group keyed by the literal shipTo.city|||Một nhóm với key là chuỗi shipTo.city',
          'An error for an unknown field path|||Lỗi vì đường dẫn trường không xác định',
          'No groups because the city field is nested|||Không có nhóm vì trường thành phố nằm lồng bên trong',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A field path starts with $. "shipTo.city" is a literal, identical for every document, so all 903 PAID orders fall into one group named after the string. No error is raised.|||VI: Đường dẫn trường bắt đầu bằng $. "shipTo.city" là một hằng, giống nhau với mọi tài liệu, nên cả 903 đơn PAID rơi vào một nhóm mang tên chuỗi đó. Không có lỗi nào.',
      },
      {
        question: 'Orders store total, but $group uses { doanhThu: { $sum: "$totl" } } per city. Why is every sum zero?|||Đơn lưu total nhưng $group dùng { doanhThu: { $sum: "$totl" } } theo thành phố. Vì sao mọi tổng đều bằng 0?',
        options: [
          '$sum ignores every Decimal128 value|||$sum bỏ qua mọi giá trị Decimal128',
          '$sum requires $match before grouping|||$sum cần $match trước khi nhóm',
          'The typo makes $sum read a missing field|||Lỗi gõ khiến $sum đọc trường không có',
          '$sum excludes all orders with a city field|||$sum bỏ qua mọi đơn có trường thành phố',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: MongoDB has no column list to validate field names. "$totl" is missing in every document, and $sum ignores non-numeric/missing values, giving 0. Check each stage on a few documents and reconcile with a number computed another way.|||VI: MongoDB không có danh sách cột để kiểm tên trường. "$totl" vắng ở mọi tài liệu, và $sum bỏ qua giá trị không phải số/vắng, nên ra 0. Hãy kiểm từng stage trên vài tài liệu và đối soát với một con số tính bằng cách khác.',
      },
      {
        question: 'Total revenue is 36.9 billion with $group over orders, but 110.9 billion when the same $sum of "$total" runs after { $unwind: "$items" }. What happened?|||Tổng doanh thu là 36,9 tỉ khi $group trên đơn, nhưng 110,9 tỉ khi cùng $sum "$total" chạy sau { $unwind: "$items" }. Chuyện gì đã xảy ra?',
        options: [
          'Each item repeats the full order total|||Mỗi item lặp lại tổng tiền cả đơn',
          '$unwind converts Decimal128 to double|||$unwind chuyển Decimal128 thành double',
          '$unwind adds orders from other collections|||$unwind thêm đơn từ collection khác',
          'The original sum ignores the item prices|||Tổng ban đầu bỏ qua giá của từng item',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: After $unwind, 2,000 orders become 4,969 documents, each carrying the order-level total. Sum only element fields (items.price × items.qty) after $unwind, or compute order totals before it.|||VI: Sau $unwind, 2.000 đơn thành 4.969 tài liệu, mỗi tài liệu mang theo tổng cấp đơn. Sau $unwind chỉ cộng trường của phần tử (items.price × items.qty), hoặc tính tổng cấp đơn trước đó.',
      },
      {
        question: 'Four orders: items ["A","B"], items [], no items field, items "C". How many documents does { $unwind: "$items" } output by default?|||Bốn đơn: items ["A","B"], items [], không có trường items, items "C". Mặc định { $unwind: "$items" } cho ra bao nhiêu tài liệu?',
        options: [
          'Five documents, one per order plus one extra|||Năm document, mỗi đơn một bản và thêm một bản',
          'Four documents, one per order|||Bốn document, mỗi đơn một bản',
          'An error because C is not an array|||Lỗi vì C không phải mảng',
          'Three documents, including one for C|||Ba document, gồm một document cho C',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: By default $unwind drops documents whose array is empty, null or missing, and treats a non-array value as a one-element array. preserveNullAndEmptyArrays: true keeps them (5 documents in the lesson).|||VI: Mặc định $unwind bỏ tài liệu có mảng rỗng, null hoặc vắng, và coi giá trị không phải mảng là mảng một phần tử. preserveNullAndEmptyArrays: true giữ chúng lại (5 tài liệu trong bài).',
      },
      {
        question: 'A $lookup from 20 customer codes into a million orders on foreignField "khach" takes seconds; explain shows strategy NestedLoopJoin. What is the fix?|||Một $lookup từ 20 mã khách vào một triệu đơn trên foreignField "khach" mất vài giây; explain cho strategy NestedLoopJoin. Cách sửa là gì?',
        options: [
          'Enable allowDiskUse for the aggregation|||Bật allowDiskUse cho aggregation',
          'Index khach in the orders collection|||Tạo index khach trên đơn hàng',
          'Replace $lookup with $unionWith|||Thay $lookup bằng $unionWith',
          'Put $unwind before $lookup on the local side|||Đặt $unwind trước $lookup ở phía local',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: NestedLoopJoin scans the foreign collection for each input document. With an index on the foreignField the server does one index lookup per input: in the lesson, 385 keys for 385 orders in a few ms, hundreds of times faster.|||VI: NestedLoopJoin quét collection bên kia cho mỗi tài liệu đầu vào. Có index trên foreignField thì máy chủ tra index một lần cho mỗi đầu vào: trong bài là 385 khoá cho 385 đơn trong vài mili giây, nhanh hơn hàng trăm lần.',
      },
      {
        question: 'How should a report group UTC timestamps by business day in Vietnam?|||Báo cáo nên nhóm timestamp UTC theo ngày kinh doanh ở Việt Nam thế nào?',
        options: [
          'Use UTC boundaries because the timezone only affects display|||Dùng ranh giới UTC vì múi giờ chỉ ảnh hưởng hiển thị',
          'Convert all stored dates to strings before grouping|||Đổi mọi ngày đã lưu thành chuỗi trước khi nhóm',
          'Use local date boundaries and the Vietnam timezone for grouping|||Dùng ranh giới ngày và múi giờ Việt Nam khi nhóm',
          'Adjust the UTC result for daylight saving time|||Điều chỉnh kết quả UTC theo giờ mùa hè',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Without timezone, a day is cut at UTC midnight (07:00 in Vietnam). Seven hours move between days, and a quarterly report can even grow a fake December (378 orders in the lesson). Vietnam has no daylight saving time.|||VI: Không có timezone, ngày bị cắt ở nửa đêm UTC (07:00 ở Việt Nam). Bảy tiếng bị dời giữa các ngày, và một báo cáo quý còn có thể mọc ra tháng 12 giả (378 đơn trong bài). Việt Nam không có giờ mùa hè.',
      },
      {
        question: 'An order totals 5,000,000. Why does $bucket with boundaries [0, 1000000, 5000000] and no default fail?|||Một đơn có tổng 5.000.000. Vì sao $bucket với boundaries [0, 1000000, 5000000] và không có default lại lỗi?',
        options: [
          'A total falls outside the defined buckets|||Có tổng tiền nằm ngoài các bucket',
          'The boundaries must use strings instead of numbers|||Các mốc phải dùng chuỗi thay cho số',
          'The operator cannot group Decimal128 values|||Toán tử không thể nhóm giá trị Decimal128',
          'The pipeline needs an explicit $switch before $bucket|||Pipeline cần $switch rõ ràng trước $bucket',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: The server rewrites $bucket into $group with a $switch; a value outside all boundaries has no branch. Add default: "từ 50 triệu" (the lesson then shows 5 buckets, 246 orders in the last). $bucketAuto chooses boundaries itself.|||VI: Máy chủ viết lại $bucket thành $group với một $switch; giá trị nằm ngoài mọi mốc thì không có nhánh nào. Thêm default: "từ 50 triệu" (bài khi đó cho 5 khoảng, 246 đơn ở khoảng cuối). $bucketAuto tự chọn mốc.',
      },
      {
        question: 'Months are grouped with $dateTrunc (unit month, timezone Asia/Ho_Chi_Minh), then $densify with step 1 month fills gaps. The output has keys on the 28th and duplicated months. Why?|||Tháng được gom bằng $dateTrunc (unit month, timezone Asia/Ho_Chi_Minh), rồi $densify bước 1 tháng để lấp chỗ trống. Kết quả có khoá rơi vào ngày 28 và tháng bị trùng. Vì sao?',
        options: [
          '$densify treats every month as exactly 30 days|||$densify coi mỗi tháng có đúng 30 ngày',
          '$dateTrunc ignores the specified timezone|||$dateTrunc bỏ qua múi giờ đã chỉ định',
          '$densify converts each timestamp to a string|||$densify đổi từng timestamp thành chuỗi',
          '$densify adds months in UTC|||$densify cộng tháng theo UTC',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Local-midnight keys are UTC instants like 2026-05-31T17:00Z. Stepping month by month from 31 December gives 31 Jan, 28 Feb, 28 Mar… Use calendar keys built with $dateFromParts from the Vietnam-time year and month (00:00 UTC), then densify.|||VI: Khoá nửa đêm giờ địa phương là thời điểm UTC kiểu 2026-05-31T17:00Z. Bước từng tháng từ 31/12 ra 31/1, 28/2, 28/3… Hãy dùng khoá theo lịch dựng bằng $dateFromParts từ năm và tháng giờ Việt Nam (00:00 UTC), rồi mới densify.',
      },
      {
        question: 'To count paid orders in 2026 using { trangThai: 1, ngay: 1 }, how should you replace a computed year filter?|||Để đếm đơn đã trả năm 2026 bằng { trangThai: 1, ngay: 1 }, nên thay bộ lọc năm tính sẵn thế nào?',
        options: [
          'Move the same match on nam before $set|||Đưa điều kiện lọc nam lên trước $set',
          'Hint the index but keep the computed year filter|||Ép dùng index nhưng giữ bộ lọc năm tính sẵn',
          'Match a date range on ngay with a status condition|||Lọc khoảng ngay kèm trạng thái',
          'Enable allowDiskUse for the count stage|||Bật allowDiskUse cho bước đếm',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: nam exists only after $set, so no index can serve it; before $set the field does not even exist. A range on ngay (Vietnam-time boundaries) is indexable: the lesson counts 4,840 keys, 0 documents. The optimizer moves and splits $match, but cannot index an expression.|||VI: nam chỉ tồn tại sau $set, nên không index nào phục vụ được; trước $set thì trường đó còn chưa có. Một khoảng trên ngay (mốc giờ Việt Nam) thì dùng được index: bài đếm 4.840 khoá, 0 tài liệu. Bộ tối ưu dời và tách $match, nhưng không index được một biểu thức.',
      },
      {
        question: 'How do you prevent a custom report from running arbitrary client-supplied stages?|||Làm sao ngăn báo cáo tuỳ chỉnh chạy stage tuỳ ý do client gửi?',
        options: [
          'Trust all later stages after a server-side $match|||Tin mọi stage sau $match phía server',
          'Build allowed stages from typed parameters|||Dựng stage cho phép từ tham số đã kiểm tra kiểu',
          'Block only $function and allow other client stages|||Chỉ chặn $function và cho phép các stage khác từ client',
          'Add maxTimeMS and accept the entire client pipeline|||Thêm maxTimeMS và nhận cả pipeline từ client',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A pipeline can read other collections ($lookup, $unionWith), write ($merge, $out) and run code ($function, $where). The SP001 laptop went from 9,504,000 to 1,000 đồng with one request. Build pipelines from parameters; privileges per collection stop what slips through; an allowlist with a deep scan is the last line.|||VI: Pipeline đọc được collection khác ($lookup, $unionWith), ghi được ($merge, $out) và chạy được mã ($function, $where). Laptop SP001 từ 9.504.000 xuống 1.000 đồng chỉ với một request. Dựng pipeline từ tham số; quyền theo từng collection chặn thứ lọt qua; danh sách trắng kèm quét sâu là tuyến cuối.',
      },
    ],
  },
};
