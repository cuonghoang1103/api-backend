/**
 * 4.8 — Kiểm tra Chương 4 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 4.1–4.6.
 * Phân bố đáp án: A ×2 (2, 8) · B ×3 (1, 5, 10) · C ×3 (3, 6, 9) · D ×2 (4, 7).
 */
export default {
  title: '4.8 — Chapter 4 quiz|||4.8 — Kiểm tra Chương 4',
  slug: 'mgo-4-8-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống từ Chương 4: đọc tỉ lệ khoá/tài liệu/nReturned, filter trên FETCH, cách bộ lập kế hoạch chọn index, thứ tự ESR (42 với 125.575 khoá), tiền tố index, sắp xếp vượt 100 MB, partial index không được dùng, TTL không xoá ngay, truy vấn được phủ bị _id phá, defaultMaxTimeMS bị bỏ qua khi không xác thực.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz</span>
<h2>Chapter 4 check: indexes and explain</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 4.1–4.6. Read every explanation — they are the sentences a performance review expects from you.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read an explain bottom-up and name what is wrong from the counters and the stages.</li>
<li>I can classify every field of a query as E, S or R and write the compound index.</li>
<li>I know the surprise rule of multikey, unique, partial, TTL, hidden and collation indexes.</li>
<li>I can make a query covered on purpose and find unused indexes.</li>
<li>I can go from "it is slow" to the guilty query with the slow log, the profiler and currentOp.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Kiểm Chương 4: index và explain</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 4.1–4.6. Đọc kỹ mọi lời giải thích — đó là những câu mà một buổi review hiệu năng chờ nghe từ bạn.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được explain từ dưới lên và nói ra chỗ hỏng từ các bộ đếm và các tầng.</li>
<li>Tôi xếp được mọi trường của một truy vấn vào E, S hay R và viết ra index phức hợp.</li>
<li>Tôi biết luật gây bất ngờ của index multikey, unique, partial, TTL, hidden và collation.</li>
<li>Tôi chủ động làm được một truy vấn được phủ và tìm được index không dùng.</li>
<li>Tôi đi được từ "nó chậm" tới truy vấn có tội bằng log chậm, profiler và currentOp.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'An explain shows: stage IXSCAN on trangThai_1, FETCH with filter { tinh: "Huế" }, then SORT; totalKeysExamined 9,909, totalDocsExamined 9,909, nReturned 1,669. What is the best diagnosis?|||Một explain cho: tầng IXSCAN trên trangThai_1, FETCH có filter { tinh: "Huế" }, rồi SORT; totalKeysExamined 9.909, totalDocsExamined 9.909, nReturned 1.669. Chẩn đoán nào đúng nhất?',
        options: [
          'The index covers the query because IXSCAN appears|||Index bao phủ truy vấn vì có IXSCAN',
          'The index misses the city filter and sort order|||Index thiếu trường tỉnh và trường sort',
          'The query needs sharding to reduce the result count|||Truy vấn cần sharding để giảm số kết quả',
          'The plan needs a hint to force trangThai_1|||Plan cần hint để ép dùng trangThai_1',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A filter on FETCH means the index did not answer that condition; docs/nReturned ≈ 6 and a SORT stage both point to a compound index with equality fields then the sort field (Lessons 4.2–4.3). The plan already uses trangThai_1, so a hint changes nothing.|||VI: Filter nằm trên FETCH nghĩa là index không trả lời được điều kiện đó; tỉ lệ tài liệu/nReturned ≈ 6 và có tầng SORT đều chỉ về một index phức hợp gồm các trường bằng rồi trường sắp xếp (Bài 4.2–4.3). Kế hoạch đang dùng trangThai_1 sẵn rồi, nên hint chẳng đổi được gì.',
      },
      {
        question: 'With indexes trangThai_1 and tinh_1_ngay_-1, how does MongoDB 8.0 (classic multi-planner) choose between them for a new query shape?|||Có hai index trangThai_1 và tinh_1_ngay_-1, MongoDB 8.0 (multi-planner cổ điển) chọn giữa chúng thế nào cho một hình dạng truy vấn mới?',
        options: [
          'It trials both plans and ranks results against work|||Nó thử cả hai plan và so kết quả với công xử lý',
          'It picks the first index created for the collection|||Nó chọn index được tạo đầu tiên cho collection',
          'It compares table statistics collected by ANALYZE|||Nó so số liệu thống kê bảng do ANALYZE thu thập',
          'It picks the index with the most fields|||Nó chọn index có nhiều trường nhất',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: allPlansExecution showed the race: both did 10,011 works; trangThai_1 had produced 101 results, tinh_1_ngay_-1 only 88. The winner is cached per shape (filter fields, sort, projection — not values). explain itself ignores the plan cache.|||VI: allPlansExecution cho thấy cuộc đua: cả hai làm 10.011 works; trangThai_1 đã cho ra 101 kết quả, tinh_1_ngay_-1 chỉ 88. Kẻ thắng được lưu theo hình dạng (trường lọc, sắp xếp, phép chiếu — không tính giá trị). Bản thân explain bỏ qua plan cache.',
      },
      {
        question: 'Screen: status = PAID, total ≥ 10,000,000, sort by date descending, limit 20. Which index examined only 42 keys in the lab?|||Màn hình lọc trạng thái PAID, tổng ≥ 10.000.000, sort ngày giảm dần, limit 20. Index nào chỉ xét 42 key trong lab?',
        options: [
          '{ trangThai: 1, tong: 1, ngay: -1 }|||{ trangThai: 1, tong: 1, ngay: -1 }',
          '{ tong: 1, trangThai: 1, ngay: -1 }|||{ tong: 1, trangThai: 1, ngay: -1 }',
          '{ trangThai: 1, ngay: -1, tong: 1 }|||{ trangThai: 1, ngay: -1, tong: 1 }',
          '{ ngay: -1 }|||{ ngay: -1 }',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Equality–Sort–Range: walk the PAID block already in date order, check tong inside each key, stop at 20 — 42 keys, no SORT. E–R–S examined 125,575 keys and sorted; R–E–S 145,272. The order of fields in the query object is irrelevant; the order in the index decides.|||VI: Equality–Sort–Range: đi qua khối PAID đã theo thứ tự ngày, kiểm tong ngay trong mỗi khoá, dừng ở 20 — 42 khoá, không có SORT. E–R–S xét 125.575 khoá và phải sắp; R–E–S 145.272. Thứ tự trường trong object truy vấn không quan trọng; thứ tự trong index mới quyết định.',
      },
      {
        question: 'Only the index { trangThai: 1, ngay: -1, tong: 1 } exists. Which query is a COLLSCAN?|||Chỉ có index { trangThai: 1, ngay: -1, tong: 1 }. Truy vấn nào là COLLSCAN?',
        options: [
          'find({ trangThai: "NEW" })|||find({ trangThai: "NEW" })',
          'find({ trangThai: "NEW", ngay: { $gte: ISODate("2026-11-01") } })|||find({ trangThai: "NEW", ngay: { $gte: ISODate("2026-11-01") } })',
          'find({ trangThai: "NEW", tong: 50000 })|||find({ trangThai: "NEW", tong: 50000 })',
          'find({ ngay: { $gte: ISODate("2026-11-01") } })|||find({ ngay: { $gte: ISODate("2026-11-01") } })',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: A compound index serves its prefixes (trangThai; trangThai + ngay). Skipping the middle field still uses the index with tong checked on keys (9,910 keys). Dates alone are sorted only inside each status block, so the query on ngay alone scanned 1,000,000 documents — the phone book sorted by city then surname.|||VI: Index phức hợp phục vụ các tiền tố của nó (trangThai; trangThai + ngay). Bỏ qua trường giữa vẫn dùng được index, tong được kiểm trên khoá (9.910 khoá). Riêng ngày chỉ được xếp bên trong từng khối trạng thái, nên truy vấn chỉ theo ngay quét 1.000.000 tài liệu — cuốn danh bạ xếp theo thành phố rồi theo họ.',
      },
      {
        question: 'In the MongoDB 8.0 lab, a sort without an index needed 263.6 MB. What happened with disk use enabled and then disabled?|||Trong lab MongoDB 8.0, sort không có index cần 263,6 MB. Chuyện gì xảy ra khi bật rồi tắt dùng đĩa?',
        options: [
          'The server ran out of memory and stopped|||Server hết bộ nhớ và dừng',
          'The sort spilled to disk, then failed without it|||Sort tràn ra đĩa rồi lỗi khi cấm dùng đĩa',
          'MongoDB created a temporary index for the sort|||MongoDB tự tạo index tạm cho thao tác sắp xếp',
          'The result was truncated at the memory limit|||Kết quả bị cắt ở giới hạn bộ nhớ',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: In-memory sorts are limited to 100 MB; since 6.0 allowDiskUse is on by default, so the sort spilled 3 times and succeeded slowly. Disabled, it fails with QueryExceededMemoryLimitNoDiskUseAllowed. The real fix is an index matching the sort.|||VI: Sắp trong bộ nhớ bị giới hạn 100 MB; từ 6.0 allowDiskUse bật sẵn, nên phép sắp tràn đĩa 3 lần và vẫn xong, nhưng chậm. Tắt đi thì lỗi QueryExceededMemoryLimitNoDiskUseAllowed. Cách sửa thật là một index khớp với phép sắp.',
      },
      {
        question: 'A partial unique index { email: 1 } with partialFilterExpression { daXoa: false } exists. find({ email: "a@x.vn" }) is a COLLSCAN. Why?|||Có index unique partial { email: 1 } với partialFilterExpression { daXoa: false }. find({ email: "a@x.vn" }) lại là COLLSCAN. Vì sao?',
        options: [
          'Partial indexes are used only for uniqueness checks|||Index partial chỉ dùng để kiểm tra tính duy nhất',
          'The query needs an explicit sort on email|||Truy vấn cần sort rõ ràng theo email',
          'The filter can match accounts outside the index|||Bộ lọc có thể khớp tài khoản ngoài index',
          'The index requires lowercase email values|||Index yêu cầu giá trị email viết thường',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The planner uses a partial index only when the query implies its filter; with { email, daXoa: false } it chose email_1. Put the condition in every query that should use the index (e.g. findActiveByEmail).|||VI: Bộ lập kế hoạch chỉ dùng index partial khi truy vấn bao hàm bộ lọc của nó; với { email, daXoa: false } nó chọn email_1. Hãy đưa điều kiện đó vào mọi truy vấn cần dùng index (ví dụ findActiveByEmail).',
      },
      {
        question: 'A TTL index with expireAfterSeconds: 0 covers an expired Date and a string. What happened in the lab?|||Index TTL với expireAfterSeconds: 0 áp dụng cho Date hết hạn và một chuỗi. Lab cho kết quả gì?',
        options: [
          'Both documents were removed immediately|||Cả hai document bị xoá ngay',
          'The Date was removed immediately, the string after a day|||Date bị xoá ngay, chuỗi bị xoá sau một ngày',
          'Both documents stayed until the server restarted|||Cả hai document còn đến khi server khởi động lại',
          'The expired Date was removed later, the string stayed|||Date hết hạn bị xoá sau đó, chuỗi vẫn còn',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: TTL is cleanup by a background task every 60 seconds and only for BSON Dates. Therefore an OTP or session check must still compare hetHan > now in the query.|||VI: TTL là việc dọn dẹp của một tác vụ nền chạy mỗi 60 giây và chỉ với kiểu Date của BSON. Vì thế kiểm OTP hay phiên đăng nhập vẫn phải so hetHan > bây giờ trong truy vấn.',
      },
      {
        question: 'Index { khach: 1, ngay: -1, tong: 1 }. find({ khach: "KH01234" }, { ngay: 1, tong: 1 }) still shows FETCH with 23 documents examined. What is the fix to make it covered?|||Index { khach: 1, ngay: -1, tong: 1 }. find({ khach: "KH01234" }, { ngay: 1, tong: 1 }) vẫn có FETCH, đọc 23 tài liệu. Sửa thế nào để nó được phủ?',
        options: [
          'Exclude _id with { _id: 0, ngay: 1, tong: 1 }|||Loại _id bằng { _id: 0, ngay: 1, tong: 1 }',
          'Force the index with .hint("khach_1_ngay_-1_tong_1")|||Ép dùng index với .hint("khach_1_ngay_-1_tong_1")',
          'Limit the query with .limit(23)|||Giới hạn truy vấn bằng .limit(23)',
          'Make the existing index unique|||Đặt index hiện có thành unique',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: _id is returned by default and is not in the index, so every document had to be fetched. With _id: 0 the plan became PROJECTION_COVERED with 0 documents examined. One extra non-indexed field (tinh) breaks it again; array fields can never be covered.|||VI: _id mặc định được trả về mà không nằm trong index, nên phải FETCH mọi tài liệu. Với _id: 0, kế hoạch thành PROJECTION_COVERED và đọc 0 tài liệu. Thêm một trường ngoài index (tinh) là hỏng lại; trường mảng thì không bao giờ phủ được.',
      },
      {
        question: 'On the lab server (no authentication), defaultMaxTimeMS was set to 100 ms but a 300 ms query still finished. On the --auth server, the readWrite user was stopped and root was not. Why?|||Trên máy lab (không xác thực), defaultMaxTimeMS đặt 100 ms mà truy vấn 300 ms vẫn chạy xong. Trên máy --auth, người dùng readWrite bị dừng còn root thì không. Vì sao?',
        options: [
          'The setting applies only to write operations|||Cấu hình chỉ áp dụng cho thao tác ghi',
          'The setting requires a restart before it applies|||Cấu hình cần khởi động lại mới có hiệu lực',
          'Privileged users can bypass defaultMaxTimeMS|||User có quyền bỏ qua defaultMaxTimeMS',
          'The shell always overrides the server timeout|||Shell luôn ghi đè timeout của server',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: New in 8.0, defaultMaxTimeMS limits reads, but the bypassDefaultMaxTimeMS action (included in root) ignores it. Without --auth nothing is restricted. The default protects you only when the application uses a least-privilege user — another reason a lab without authentication is not production.|||VI: Mới ở 8.0, defaultMaxTimeMS giới hạn lệnh đọc, nhưng quyền bypassDefaultMaxTimeMS (có trong root) bỏ qua nó. Không có --auth thì không gì bị giới hạn. Giá trị mặc định chỉ bảo vệ bạn khi ứng dụng dùng người dùng quyền tối thiểu — thêm một lý do lab không xác thực không phải production.',
      },
      {
        question: 'In the lab, what did explain show for { khach: /0123/ } and how can you narrow the scan for prefix search?|||Trong lab, explain cho { khach: /0123/ } thấy gì và làm sao thu hẹp phạm vi quét khi tìm theo prefix?',
        options: [
          'A narrow index scan, so keep the unanchored pattern|||Quét ít key, nên giữ pattern không neo đầu',
          'A full index scan, so use an escaped prefix like /^0123/|||Quét toàn index, nên dùng prefix đã escape như /^0123/',
          'A collection scan, so remove the index entirely|||Quét collection, nên bỏ hẳn index',
          'A regex error, so use a case-insensitive pattern|||Lỗi regex, nên dùng pattern không phân biệt hoa thường',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Only an anchored, case-sensitive prefix becomes an index range (/^KH0123/: 198 keys). Unanchored or /i patterns test every key (1,000,000) on every keystroke. Cloudflare 2019 shows what one expensive expression evaluated on every request does to a whole fleet.|||VI: Chỉ tiền tố có neo, phân biệt hoa thường mới thành khoảng index (/^KH0123/: 198 khoá). Mẫu không neo hay có /i thì thử mọi khoá (1.000.000) ở mỗi lần gõ phím. Cloudflare 2019 cho thấy một biểu thức đắt được tính ở mọi lượt gọi làm gì với cả một hệ thống máy chủ.',
      },
    ],
  },
};
