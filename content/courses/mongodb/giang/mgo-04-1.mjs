/** Giảng theo slide — bài 4.1 (deck mgo-04-1, 20 slide). EN = giải thích súc tích; VI = tiếng Việt tự nhiên cho người mới. */
import { walkMgo } from '../_slides.mjs';

export default walkMgo(
  'mgo-04-1',
  'How an index works: COLLSCAN vs IXSCAN, measured',
  'Index hoạt động thế nào: COLLSCAN với IXSCAN, đo thật',
  [
    [
      1,
      'How an index works: COLLSCAN vs IXSCAN, measured',
      `<p>Lesson 4.1 opens Chapter 4 on indexes and query plans. Chapter 3 focused on shaping documents; now we measure how fast MongoDB finds them across one million real orders. Every command and timing shown ran on MongoDB 8.0 with WiredTiger.</p>`,
      `<p>Bài 4.1 mở đầu Chương 4 về index (chỉ mục) và kế hoạch truy vấn. Chương 3 quyết định hình dạng tài liệu; giờ ta đo xem MongoDB tìm chúng nhanh tới đâu trên một triệu đơn hàng thật. Mọi lệnh và con số đều chạy trực tiếp trên MongoDB 8.0 với bộ máy lưu trữ WiredTiger.</p>`,
    ],
    [
      2,
      'What you will get from this lesson',
      `<p>With 50 test documents every query feels instant, so a missing index stays hidden until production grows to a million documents. This lesson walks through four pillars: measuring <code>COLLSCAN</code> vs <code>IXSCAN + FETCH</code>, peeking inside WiredTiger’s B-tree, weighing write and RAM costs, and judging queries by work done rather than milliseconds.</p><p>If you took the PostgreSQL course, the concepts are identical — only the stage names change: <strong>Seq Scan</strong> corresponds to <strong>COLLSCAN</strong>, and <strong>Index Scan</strong> to <strong>IXSCAN + FETCH</strong>.</p>`,
      `<p>Với 50 tài liệu thử thì truy vấn nào cũng chạy tức thì, nên thiếu index sẽ ẩn kín cho tới khi dữ liệu phình lên hàng triệu đơn. Bài này đi qua bốn trụ cột: đo <code>COLLSCAN</code> với <code>IXSCAN + FETCH</code>, nhìn vào trong cây B-tree của WiredTiger, cân nhắc cái giá khi ghi và tốn RAM, rồi đánh giá truy vấn bằng khối lượng việc thay vì mili giây.</p><p>Nếu bạn đã học khoá PostgreSQL thì ý tưởng giống hệt — chỉ đổi tên gọi: <strong>Seq Scan</strong> tương ứng <strong>COLLSCAN</strong>, còn <strong>Index Scan</strong> tương ứng <strong>IXSCAN + FETCH</strong>.</p>`,
    ],
    [
      3,
      'Everyday example first: the index at the back of a textbook',
      `<p>Searching a 600-page textbook for every mention of “transaction” without an index forces you to scan all 600 pages. The index at the back is a separate, sorted list that tells you “transaction … 212, 340, 341”, so you find the word in seconds and jump straight to three pages.</p><p>Two costs follow immediately, and both apply to every database index: the index takes extra paper (storage and cache RAM), and whenever a page is added or edited, the index must be updated too (slower writes).</p>`,
      `<p>Tìm mọi trang nhắc tới “transaction” trong cuốn giáo trình 600 trang mà không có mục tra cứu thì bạn phải lật đọc cả 600 trang. Phần tra cứu cuối sách là một danh sách riêng đã xếp theo vần, báo thẳng “transaction … 212, 340, 341”, giúp bạn nhảy ngay tới ba trang cần đọc.</p><p>Hai hệ quả đi kèm luôn đúng với mọi index trong cơ sở dữ liệu: tốn thêm giấy (dung lượng đĩa và bộ nhớ RAM) và mỗi lần thêm hay sửa trang thì phải cập nhật luôn phần tra cứu (lệnh ghi chậm hơn).</p>`,
    ],
    [
      4,
      'Our lab dataset: one million orders (ch4.don)',
      `<p>The deterministic script <code>_demo/don-trieu.js</code> loads 1,000,000 orders into <code>ch4.don</code>, so your machine produces the exact same documents. Each order averages 172 bytes (164.4 MB total) and contains customer code, skewed order status (55% DELIVERED, 1% NEW), province, total in VND, date, and 1–3 items.</p><p>Notice <code>getIndexes()</code>: right after loading, the collection has only one index — <code>_id_</code>, which MongoDB always creates automatically.</p>`,
      `<p>Kịch bản tất định <code>_demo/don-trieu.js</code> nạp 1.000.000 đơn hàng vào <code>ch4.don</code>, nên chạy trên máy bạn cũng ra y hệt dữ liệu này. Mỗi đơn trung bình 172 byte (tổng 164,4 MB), gồm mã khách, trạng thái lệch như cửa hàng thật (55% DELIVERED, 1% NEW), tỉnh, tổng tiền VND, ngày và 1–3 món hàng.</p><p>Chú ý <code>getIndexes()</code>: mới nạp xong, collection chỉ có duy nhất một index là <code>_id_</code> mà MongoDB luôn tự tạo sẵn.</p>`,
    ],
    [
      5,
      'Without an index: COLLSCAN',
      `<p>We ask for one customer’s order history — <code>khach: 'KH01234'</code> — and inspect five numbers from <code>explain("executionStats")</code>. The winning stage is <strong>COLLSCAN</strong> (collection scan): MongoDB examined 0 index keys and all 1,000,000 documents to return just 23 orders in 269 ms.</p><p>Because nothing tells the server where <code>KH01234</code> lives, it has to inspect every single document. At 10 million orders this query becomes ten times slower while the customer still only has 23 orders.</p>`,
      `<p>Ta truy vấn lịch sử đơn hàng của một khách — <code>khach: 'KH01234'</code> — rồi xem năm con số từ <code>explain("executionStats")</code>. Kế hoạch là <strong>COLLSCAN</strong> (collection scan — quét toàn bộ collection): MongoDB xét 0 khoá index và đọc đủ 1.000.000 tài liệu chỉ để trả về 23 đơn trong 269 ms.</p><p>Không có gì chỉ đường xem đơn của <code>KH01234</code> nằm ở đâu nên máy chủ buộc phải nhìn từng tài liệu một. Lên 10 triệu đơn thì truy vấn tệ gấp mười lần dù câu trả lời vẫn chỉ là 23 đơn.</p>`,
    ],
    [
      6,
      'With an index: IXSCAN + FETCH',
      `<p>Creating <code>{ khach: 1 }</code> takes 1,226 ms — a one-time cost for a million documents. Re-running the exact same query changes the plan to <code>FETCH ← IXSCAN</code> on index <code>khach_1</code> within tight bounds <code>["KH01234", "KH01234"]</code>.</p><p><strong>IXSCAN</strong> walks only the 23 matching index keys, and <strong>FETCH</strong> reads exactly those 23 documents by their internal address. Twenty-three keys, twenty-three docs, twenty-three returned in 3 ms — the ideal 1 : 1 : 1 ratio.</p>`,
      `<p>Tạo index <code>{ khach: 1 }</code> mất 1.226 ms — chi phí trả một lần cho cả triệu tài liệu. Chạy lại đúng truy vấn cũ thì kế hoạch đổi thành <code>FETCH ← IXSCAN</code> trên index <code>khach_1</code> trong khoảng hẹp <code>["KH01234", "KH01234"]</code>.</p><p><strong>IXSCAN</strong> (index scan — quét index) chỉ đi qua đúng 23 khoá khớp, còn <strong>FETCH</strong> dùng địa chỉ lưu kèm để lấy đúng 23 tài liệu đó. 23 khoá, 23 tài liệu, trả về 23 trong 3 ms — tỉ lệ lý tưởng 1 : 1 : 1.</p>`,
    ],
    [
      7,
      'Side-by-side: COLLSCAN vs IXSCAN + FETCH',
      `<p>Seeing both plans stacked makes the mechanism obvious. <code>COLLSCAN</code> sweeps sequentially across every document in the collection, discarding 999,977 of them. <code>IXSCAN</code> jumps straight into the tight bounds of <code>khach_1</code>, collects 23 pointers, and hands them to <code>FETCH</code>.</p><p>Keep the highlighted row in mind: dropping <code>totalDocsExamined</code> from 1,000,000 down to 23 is what actually cut the latency from 269 ms to 3 ms.</p>`,
      `<p>Đặt hai kế hoạch cạnh nhau giúp thấy rõ bản chất khác biệt. <code>COLLSCAN</code> phải lướt tuần tự qua từng tài liệu và bỏ đi 999.977 đơn không khớp. <code>IXSCAN</code> nhảy thẳng vào đúng khoảng khoá trong <code>khach_1</code>, nhặt 23 con trỏ rồi đưa cho <code>FETCH</code> đọc tài liệu.</p><p>Hãy nhớ dòng được tô sáng: giảm <code>totalDocsExamined</code> từ 1.000.000 xuống 23 mới là nguyên nhân thật sự kéo thời gian từ 269 ms xuống 3 ms.</p>`,
    ],
    [
      8,
      'Measured across 20 customers: 188× faster',
      `<p>To measure real query throughput without <code>explain()</code> overhead, we run the lookup for 20 different customers using the index, then run the same 20 queries forcing a collection scan with <code>hint({ $natural: 1 })</code>.</p><p>The bar chart is drawn to scale: 29 ms with the index versus 5,438 ms scanning the collection — 188 times faster. Exact multipliers fluctuate on a busy laptop, but the over-100× gap always holds.</p>`,
      `<p>Để đo tốc độ thực tế mà không vướng phần phụ của <code>explain()</code>, ta chạy truy vấn cho 20 khách khác nhau khi có index, rồi chạy lại 20 lần đó kèm <code>hint({ $natural: 1 })</code> để ép MongoDB quét toàn bộ collection.</p><p>Hai thanh ngang vẽ đúng tỉ lệ: 29 ms khi có index so với 5.438 ms khi quét hết — nhanh hơn 188 lần. Hệ số chính xác có thể dao động đôi chút trên máy đang bận, nhưng khoảng cách hơn trăm lần luôn không đổi.</p>`,
    ],
    [
      9,
      'Inside WiredTiger: a B-tree of sorted keys',
      `<p>Under the hood, a MongoDB index in WiredTiger is a <strong>B-tree</strong> — a balanced tree of pages. Upper pages store separator keys that route you to the right branch; leaf pages store every key in sorted order alongside its <strong>RecordId</strong> (the document’s address in the collection file).</p><p>Because each page holds hundreds of keys and you read only one page per level, finding any key among a million entries takes just three or four hops, followed by <code>FETCH</code> reading only the 23 matched documents.</p>`,
      `<p>Bên dưới, index của MongoDB trong WiredTiger là một <strong>B-tree</strong> (cây cân bằng gồm các trang dữ liệu). Các trang trên chỉ giữ vạch phân cách để rẽ đúng nhánh; trang lá giữ mọi khoá theo thứ tự đã sắp, mỗi khoá kèm một <strong>RecordId</strong> (địa chỉ nội bộ của tài liệu trong tệp collection).</p><p>Vì mỗi trang chứa hàng trăm khoá và bạn chỉ cần đọc mỗi tầng một trang, tìm một khoá trong một triệu mục chỉ tốn ba bốn bước, sau đó <code>FETCH</code> lấy đúng 23 tài liệu khớp.</p>`,
    ],
    [
      10,
      'Sorted leaves give you free order and cheap ranges',
      `<p>Because leaf pages keep keys sorted, scanning through <code>khach_1</code> automatically yields documents in ascending customer order without any sorting step. Running <code>find().hint({ khach: 1 }).limit(5)</code> immediately returns the first five <code>KH00001</code> entries.</p><p>That sorted structure unlocks three huge wins: zero in-memory sorting when an index matches <code>sort()</code> (Lesson 4.3), cheap contiguous walks for <code>$gte</code>/<code>$lt</code> ranges, and tight bounds for prefix regexes like <code>/^KH012/</code> (Lesson 4.6).</p>`,
      `<p>Nhờ các trang lá luôn được sắp xếp sẵn, đọc collection qua <code>khach_1</code> tự động trả tài liệu theo thứ tự tăng dần của mã khách mà không tốn bước sắp xếp nào. Lệnh <code>find().hint({ khach: 1 }).limit(5)</code> lập tức in ra năm đơn đầu tiên của <code>KH00001</code>.</p><p>Cấu trúc đã sắp này mang lại ba lợi ích lớn: <code>sort()</code> miễn phí không cần sắp trong bộ nhớ (Bài 4.3), truy vấn khoảng <code>$gte</code>/<code>$lt</code> chỉ đi qua một lát liền mạch, và regex neo đầu chuỗi như <code>/^KH012/</code> cũng dùng được khoảng khoá hẹp (Bài 4.6).</p>`,
    ],
    [
      11,
      'Index size & WiredTiger prefix compression',
      `<p>After flushing with <code>fsync</code>, <code>_id_</code> takes 28.9 MB while <code>khach_1</code> takes only 10.7 MB — almost three times smaller even though both contain one million entries.</p><p>The reason is WiredTiger’s <strong>prefix compression</strong>: consecutive sorted keys that share a common beginning like <code>"KH0123"</code> store that prefix once and record only the differing suffixes. Customer codes repeat roughly 20 times each and share prefixes, whereas every integer <code>_id</code> is unique. Always remember that index size depends on the values, not just document count.</p>`,
      `<p>Sau khi gọi <code>fsync</code> để ghi xuống đĩa, <code>_id_</code> chiếm 28,9 MB còn <code>khach_1</code> chỉ 10,7 MB — nhỏ hơn gần ba lần dù cả hai đều chứa đúng một triệu mục.</p><p>Lý do là kỹ thuật <strong>prefix compression</strong> (nén tiền tố) của WiredTiger: các khoá đứng liền nhau có chung phần đầu như <code>"KH0123"</code> chỉ lưu phần chung một lần rồi ghi phần đuôi khác nhau. Mã khách lặp lại chừng 20 lần mỗi mã và chung tiền tố dài, trong khi các <code>_id</code> số nguyên thì cái nào cũng khác. Nên cỡ index phụ thuộc mạnh vào giá trị và độ lặp, không chỉ vào số dòng.</p>`,
    ],
    [
      12,
      'The price: every write updates every index (measured)',
      `<p>Indexes are not free: MongoDB must keep every index strictly synchronized with the collection. Inserting the exact same 100,000 orders into <code>ghi1</code> (only <code>_id_</code>) takes 968 ms, while inserting into <code>ghi6</code> (six indexes) takes 1,961 ms — roughly twice as long.</p><p>Storage grows dramatically too: both collections hold 16.44 MB of document data, yet index size jumps from 2.75 MB on <code>ghi1</code> to 15.62 MB on <code>ghi6</code>.</p>`,
      `<p>Index không hề miễn phí: MongoDB phải giữ mọi index khớp tuyệt đối với collection. Chèn cùng 100.000 đơn hàng vào <code>ghi1</code> (chỉ có <code>_id_</code>) tốn 968 ms, nhưng chèn vào <code>ghi6</code> (sáu index) tốn 1.961 ms — chậm đi khoảng gấp đôi.</p><p>Dung lượng cũng phình mạnh: cả hai collection đều có 16,44 MB dữ liệu tài liệu, nhưng tổng cỡ index vọt từ 2,75 MB ở <code>ghi1</code> lên 15,62 MB ở <code>ghi6</code>.</p>`,
    ],
    [
      13,
      'Write amplification & RAM cache trade-off',
      `<p>This diagram explains why “just index every field” is a classic production mistake. One insert into <code>ghi6</code> fans out into seven separate structures (the collection plus six B-trees), and updating an indexed field must both delete the old key and insert the new one.</p><p>On the right, 15.62 MB of indexes sits nearly equal to the 16.44 MB of actual data — and both compete for the same WiredTiger RAM cache. Index only what your frequent queries actually filter and sort on; Lesson 4.5 shows how to detect unused indexes.</p>`,
      `<p>Sơ đồ này cho thấy vì sao “cứ đánh index hết mọi trường” là sai lầm kinh điển trên production. Một lệnh chèn vào <code>ghi6</code> phải cập nhật tới bảy nơi (tệp collection cộng sáu cây B-tree), còn cập nhật trường có index phải vừa xoá khoá cũ vừa chèn khoá mới.</p><p>Bên phải, 15,62 MB index gần bằng cả 16,44 MB dữ liệu thật — và cả hai đều tranh nhau bộ nhớ đệm RAM của WiredTiger. Chỉ đánh index cho những trường mà truy vấn hay chạy dùng để lọc hoặc sắp xếp; Bài 4.5 sẽ chỉ cách dọn index thừa.</p>`,
    ],
    [
      14,
      'Building an index on a live collection',
      `<p>Since MongoDB 4.2, building an index holds an exclusive lock only briefly at the start and at the end; reads and writes keep running during the scan and sort phase. On a replica set, every member builds simultaneously and the primary commits only once the <strong>commit quorum</strong> (all voting, data-bearing members by default) finishes.</p><p>Even without long locks, scanning 500 GB and sorting keys burns heavy CPU, disk I/O, and memory — which is why production teams build large indexes outside peak hours and always create the index before deploying code that depends on it.</p>`,
      `<p>Từ MongoDB 4.2, việc dựng index chỉ giữ khoá độc quyền trong thoáng chốc ở đầu và cuối; suốt giai đoạn quét collection và sắp khoá ở giữa, đọc và ghi vẫn diễn ra bình thường. Trên replica set, các thành viên cùng dựng song song và primary chỉ chốt khi đạt <strong>commit quorum</strong> (mặc định là mọi thành viên có quyền bầu và lưu dữ liệu đã xong).</p><p>Dù không chặn truy vấn, quét 500 GB và sắp khoá vẫn ngốn mạnh CPU, ổ đĩa và RAM — vì vậy ở công ty người ta luôn dựng index lớn ngoài giờ cao điểm và tạo index trước khi triển khai đoạn mã mới cần nó.</p>`,
    ],
    [
      15,
      'Trap: judging an index by milliseconds',
      `<p>Never trust milliseconds on a tiny or warm-cache test database. On 2,000 orders, a <code>COLLSCAN</code> finishes in 1 ms and tricks you into shipping broken code that takes 300 ms at a million orders.</p><p>Always check the machine-independent ratio of <code>totalDocsExamined</code> and <code>totalKeysExamined</code> against <code>nReturned</code>. Examining 1,000,000 documents to return 23 (43,478 : 1) is broken at any speed; 1 : 1 is healthy.</p>`,
      `<p>Đừng bao giờ đánh giá index bằng mili giây trên dữ liệu thử nhỏ hoặc cache đã nóng. Với 2.000 đơn, <code>COLLSCAN</code> chỉ mất 1 ms khiến bạn tưởng là “đủ nhanh”, để rồi lên một triệu đơn lại chậm tới 300 ms mỗi lượt gọi.</p><p>Hãy nhìn tỉ lệ không phụ thuộc vào máy: <code>totalDocsExamined</code> và <code>totalKeysExamined</code> so với <code>nReturned</code>. Xét 1.000.000 tài liệu để trả về 23 (tỉ lệ 43.478 : 1) là hỏng bất kể nhanh hay chậm; tỉ lệ 1 : 1 mới là khoẻ mạnh.</p>`,
    ],
    [
      16,
      'At work: the “page is slow” ticket',
      `<p>A classic production ticket reads: “Order history takes 2–3 seconds since last month.” Nobody changed the code — the collection simply grew. A senior engineer will immediately ask “what does explain say?”, not “did you add Redis?”.</p><p>Follow the four-step workflow: pull the query from the slow-query log, run <code>explain("executionStats")</code> on a production copy, paste the five numbers into the ticket, and ship the index with a migration script plus before-and-after proof.</p>`,
      `<p>Một phiếu lỗi rất quen khi đi làm: “Trang lịch sử đơn mất 2–3 giây từ tháng trước.” Mã không hề sửa — chỉ là dữ liệu lớn lên. Câu đầu tiên anh chị senior hỏi sẽ là “explain nói gì?”, chứ không phải “em thêm cache chưa?”.</p><p>Hãy đi đúng bốn bước: lấy câu truy vấn từ log chậm, chạy <code>explain("executionStats")</code> trên bản sao dữ liệu production, dán đủ năm con số vào phiếu, rồi gửi kịch bản migration tạo index kèm bằng chứng trước và sau.</p>`,
    ],
    [
      17,
      'Selectivity in practice: which index helps more?',
      `<p>Not every index helps equally. Querying <code>{ tinh: 'Huế', trangThai: 'NEW' }</code> returns 1,669 orders. Indexing <code>tinh</code> alone still scans 167,223 keys and docs because there are only 6 provinces — low <strong>selectivity</strong>.</p><p>Indexing <code>trangThai</code> alone examines just 9,909 keys and docs because <code>NEW</code> accounts for only 1% of orders — high selectivity. An index helps in proportion to how much it narrows the search; Lesson 4.3 combines both fields in a compound index.</p>`,
      `<p>Không phải index nào cũng giúp ngang nhau. Truy vấn <code>{ tinh: 'Huế', trangThai: 'NEW' }</code> trả về 1.669 đơn. Chỉ đánh index <code>tinh</code> vẫn phải xét 167.223 khoá và tài liệu vì cả dữ liệu chỉ có 6 tỉnh — <strong>selectivity</strong> (độ chọn lọc) thấp.</p><p>Ngược lại, chỉ đánh index <code>trangThai</code> chỉ xét 9.909 khoá và tài liệu vì trạng thái <code>NEW</code> chỉ chiếm 1% tổng đơn — độ chọn lọc cao hơn hẳn. Index giúp tỉ lệ với mức nó thu hẹp vùng tìm; Bài 4.3 sẽ ghép cả hai trường thành compound index.</p>`,
    ],
    [
      18,
      'Exercise: default _id_ range & index size comparison',
      `<p>Two quick hands-on checks from the lab. First, querying <code>_id</code> between 500,000 and 500,100 automatically uses the built-in <code>_id_</code> index with bounds <code>[500000, 500100]</code>: 101 keys, 101 docs, 101 returned.</p><p>Second, creating <code>{ tong: 1 }</code> produces an index of only ~6 MB — smaller than <code>khach_1</code> (~11 MB) and far smaller than <code>_id_</code> (~29 MB), despite all three having 1,000,000 entries. Order totals have ~20,000 distinct small integers repeated ~50 times each, so they compress best. Remember to drop <code>tong_1</code> afterwards.</p>`,
      `<p>Hai bài thực hành ngắn từ lab. Thứ nhất, tìm <code>_id</code> từ 500.000 tới 500.100 tự động dùng index <code>_id_</code> có sẵn với khoảng <code>[500000, 500100]</code>: đúng 101 khoá, 101 tài liệu, trả 101.</p><p>Thứ hai, tạo <code>{ tong: 1 }</code> chỉ tốn khoảng 6 MB — nhỏ hơn <code>khach_1</code> (~11 MB) và nhỏ hơn hẳn <code>_id_</code> (~29 MB) dù cả ba đều có một triệu mục. Tổng tiền là số nguyên nhỏ chỉ có ~20.000 giá trị khác nhau lặp ~50 lần mỗi giá trị nên nén tốt nhất. Làm xong nhớ xoá <code>tong_1</code>.</p>`,
    ],
    [
      19,
      'Check yourself (interview-ready)',
      `<p>Pause and answer these three classic interview questions before checking the green box: how <code>COLLSCAN</code> differs from <code>IXSCAN + FETCH</code> and what structure backs an index, why you never index every field, and how to prove an index is working properly.</p><p>If you can state B-tree + RecordId, write/RAM cost, and keys/docs examined vs <code>nReturned</code> in your own words, you own this lesson.</p>`,
      `<p>Dừng lại và tự trả lời ba câu phỏng vấn kinh điển này trước khi đọc hộp xanh: <code>COLLSCAN</code> khác <code>IXSCAN + FETCH</code> ra sao và index dùng cấu trúc dữ liệu gì, vì sao không đánh index mọi trường, và cách chứng minh index đang hoạt động đúng.</p><p>Nếu bạn tự nói trôi chảy được B-tree + RecordId, chi phí ghi/RAM, và so sánh số khoá/tài liệu đã xét với <code>nReturned</code> thì bạn đã nắm chắc bài này.</p>`,
    ],
    [
      20,
      'Summary',
      `<p>Five takeaways to carry forward: without an index, <code>COLLSCAN</code> read 1,000,000 docs for 23 results; with <code>{ khach: 1 }</code>, <code>IXSCAN + FETCH</code> read 23 keys and 23 docs in 3 ms (188× faster over 20 queries). A WiredTiger B-tree gives sorted order and cheap ranges, but every index slows writes and uses RAM, so always judge with examined-vs-returned ratios.</p><p>Next up is Lesson 4.2, where we read the complete <code>explain("executionStats")</code> tree including stages, bounds, rejected plans, and in-memory sorts.</p>`,
      `<p>Năm ý chính mang theo: không index thì <code>COLLSCAN</code> đọc 1.000.000 tài liệu để trả 23; có <code>{ khach: 1 }</code> thì <code>IXSCAN + FETCH</code> chỉ xét 23 khoá, 23 tài liệu trong 3 ms (nhanh hơn 188 lần qua 20 truy vấn). Cây B-tree trong WiredTiger cho luôn thứ tự sắp và truy vấn khoảng rẻ, nhưng mỗi index làm chậm ghi và tốn RAM, nên luôn đánh giá bằng tỉ lệ đã xét trên trả về.</p><p>Bài sau là 4.2, nơi ta mổ xẻ toàn bộ cây <code>explain("executionStats")</code> gồm từng tầng, khoảng khoá, kế hoạch bị loại và sắp xếp trong bộ nhớ.</p>`,
    ],
  ],
);
