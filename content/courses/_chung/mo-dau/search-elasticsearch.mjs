/**
 * Bài mở đầu khoá Search: Elasticsearch, OpenSearch & PostgreSQL Full-Text — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ đề cương khung: mục lục cuối sách thay vì lật từng trang · Lucene 1999 → Solr → Elasticsearch 2010 → Elastic đổi giấy phép 2021 →
 * OpenSearch 2021 · làn sóng tống tiền xoá dữ liệu cụm Elasticsearch/MongoDB mở (đầu 2017) · vì sao người dùng bỏ đi khi tìm kiếm tệ |
 * TMĐT/tài liệu/khoá học · vị trí backend/search/relevance engineer · lộ trình postgresql → khoá này → rag-vector-search · bộ truy vấn thật để đo.
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống; không có số đo nào tự đặt ra.
 */
export default {
  'search-0-8-bat-dau-tai-day': {
    description: 'Tìm kiếm bằng hình ảnh mục lục cuối sách, lịch sử Lucene → Solr → Elasticsearch → OpenSearch (và vụ đổi giấy phép 2021), làn sóng tống tiền các cụm Elasticsearch để ngỏ ra Internet đầu 2017, và vì sao người dùng bỏ đi khi ô tìm kiếm tệ.',
    en: {
      lead: 'Welcome. You can write <code>WHERE title LIKE \'%docker%\'</code>, and it works — until the table grows, a user types "lap trinh" without accents, or someone searches "dockerfile" and expects "Docker" lessons first. This lesson explains, before any setup, why search is its own engineering problem, where today’s search engines came from, and the security mistake that made headlines.',
      picture: { body: '<p>To find every page that mentions "photosynthesis" in a 600-page biology book, you do not flip through all 600 pages. You open the <strong>index at the back of the book</strong>: the word, then the list of pages. Someone did the hard work once, ahead of time, so every lookup is instant.</p><p>A search engine builds exactly that index for your data — an <strong>inverted index</strong>: for every word, the list of documents that contain it. Then it adds what a book index cannot: it ranks results by how relevant they are, understands that "Hà Nội", "ha noi" and "hanoi" are the same place, and forgives a typo.</p>' },
      oneLine: 'a search engine builds an inverted index (word → documents) ahead of time, analyses text into searchable terms, and ranks matches by relevance — something a SQL <code>LIKE</code> scan was never designed to do.',
      what: '<p><strong>Lucene</strong>, the Java search library under almost every open-source search engine, was written by <strong>Doug Cutting</strong> in 1999 (the same Doug Cutting who later co-created Hadoop) and joined the Apache Software Foundation in 2001. <strong>Solr</strong>, a search server on top of Lucene, was created at CNET in 2004 and donated to Apache in 2006. <strong>Elasticsearch</strong>, by <strong>Shay Banon</strong>, was first released in 2010: Lucene wrapped in a distributed, JSON-over-HTTP server that was easy to scale. The company Elastic grew around it.</p><p>In <strong>2021</strong> Elastic changed Elasticsearch’s licence from Apache 2.0 to the SSPL and Elastic License, largely in response to cloud providers selling it as a service. AWS answered by forking the last Apache-licensed version as <strong>OpenSearch</strong> (2021). In 2024 Elastic added the open-source AGPL as another licence option, and OpenSearch moved to a foundation under the Linux Foundation. This course teaches both: the APIs are still very similar.</p><p><strong>Clusters left open to the Internet.</strong> Early in <strong>2017</strong>, attackers ran automated campaigns against MongoDB and then Elasticsearch servers exposed to the Internet without authentication: they deleted the data and left a ransom note. Many data leaks in the following years had the same root cause — a search cluster reachable by anyone. Chapter 10 treats security as part of running a cluster, not an extra.</p><p><strong>Why it matters to users.</strong> When a search box returns nothing for a word typed without accents, or puts the right result on page three, people assume the content does not exist and leave. For an online shop or a course site, search quality is directly a product problem.</p>',
      neighbors: [
        { k: 'SQL LIKE %…%', v: 'Scans every row, cannot use a normal index for a leading wildcard, knows nothing about accents, word forms or ranking. Fine for tiny tables; not search.' },
        { k: 'PostgreSQL full-text + pg_trgm', v: 'Real search features inside your database (tsvector, ranking, trigram similarity). Often enough — Chapter 7 compares it fairly with Elasticsearch.' },
        { k: 'Vector search', v: 'Matches meaning via embeddings rather than words. Complements keyword search; hybrid search (Chapter 9) uses both.' },
        { k: 'ELK for logs', v: 'Elasticsearch is also used to search logs (with Logstash and Kibana). This course is about product search; security logging is in the Blue Team / SIEM course.' },
      ],
      realWorld: [
        { name: 'Wikipedia — CirrusSearch', v: 'Wikipedia’s on-site search runs on Elasticsearch through the CirrusSearch extension of MediaWiki.', src: 'https://www.mediawiki.org/wiki/Extension:CirrusSearch' },
        { name: 'GitHub code search', v: 'GitHub explains why it eventually built its own engine for code search instead of Elasticsearch — a useful lesson in when general tools stop fitting.', src: 'https://github.blog/2023-02-06-the-technology-behind-githubs-new-code-search/' },
        { name: 'OpenSearch', v: 'The open-source fork of Elasticsearch, also offered as a managed service on AWS.', src: 'https://opensearch.org/' },
        { name: 'PostgreSQL full-text search', v: 'Built-in text search in the database you already use: tsvector, tsquery, ranking and GIN indexes.', src: 'https://www.postgresql.org/docs/current/textsearch.html' },
        { name: 'This website', v: 'The capstone builds Vietnamese search for cuongthai.com’s courses and lessons — accents, no-accent typing, typos and ranking included.' },
      ],
      outcomes: [
        'Explain the inverted index and BM25, and measure search quality with precision and recall.',
        'Build a Vietnamese analyzer that handles accents, no-accent typing and word segmentation.',
        'Design mappings, write query DSL and bool queries, and tune relevance with measurements.',
        'Add faceted filters, autocomplete and spelling correction; choose PostgreSQL full-text or Elasticsearch/OpenSearch with reasons.',
        'Keep the index in sync with the database, add semantic and hybrid search, and run, back up and secure a cluster.',
      ],
      terms: [
        { k: 'Inverted index', v: 'A map from each term to the documents containing it — the "index at the back of the book".' },
        { k: 'Analyzer', v: 'The pipeline that turns text into terms: lowercasing, removing accents, splitting words, synonyms.' },
        { k: 'BM25', v: 'The standard relevance formula in Lucene-based engines: rare words and repeated matches score higher, long documents are normalised.' },
        { k: 'Precision / recall', v: 'Of the results shown, how many are relevant / of all relevant documents, how many were found.' },
        { k: 'Shard / replica', v: 'A slice of an index on one node / a copy of a shard for safety and read capacity.' },
      ],
      summary: [
        'Search = an inverted index built ahead of time + text analysis + relevance ranking; <code>LIKE</code> does none of these.',
        'Lucene 1999 → Solr 2004 → Elasticsearch 2010 → licence change and the OpenSearch fork in 2021.',
        'The 2017 ransom wave against open clusters shows that a search cluster must never be reachable without authentication.',
      ],
      next: '"Start here" part 2 — where search is used at work, the jobs, the path, and how to study with a real query set.',
    },
    vi: {
      lead: 'Chào bạn. Bạn viết được <code>WHERE title LIKE \'%docker%\'</code>, và nó chạy — cho tới khi bảng lớn lên, người dùng gõ "lap trinh" không dấu, hay ai đó tìm "dockerfile" và mong thấy các bài Docker đứng đầu. Bài này giải thích, trước khi cài đặt gì, vì sao tìm kiếm là một bài toán kỹ thuật riêng, các công cụ tìm kiếm hôm nay từ đâu ra, và lỗi bảo mật từng lên báo.',
      picture: { body: '<p>Muốn tìm mọi trang nhắc tới "quang hợp" trong một cuốn sách sinh học 600 trang, bạn không lật đủ 600 trang. Bạn mở <strong>mục lục tra cứu ở cuối sách</strong>: từ khoá, rồi danh sách số trang. Ai đó đã làm phần việc vất vả một lần, từ trước, nên lần tra nào cũng tức thì.</p><p>Công cụ tìm kiếm dựng đúng loại mục lục đó cho dữ liệu của bạn — gọi là <strong>chỉ mục ngược (inverted index)</strong>: với mỗi từ, danh sách tài liệu chứa nó. Rồi nó thêm những thứ mục lục sách không làm được: xếp kết quả theo độ liên quan, hiểu "Hà Nội", "ha noi" và "hanoi" là một nơi, và bỏ qua lỗi gõ sai.</p>' },
      oneLine: 'công cụ tìm kiếm dựng sẵn chỉ mục ngược (từ → tài liệu), phân tích văn bản thành các từ tìm được, và xếp hạng kết quả theo độ liên quan — việc mà một phép quét <code>LIKE</code> của SQL chưa bao giờ được thiết kế để làm.',
      what: '<p><strong>Lucene</strong>, thư viện tìm kiếm Java nằm dưới gần như mọi công cụ tìm kiếm mã nguồn mở, do <strong>Doug Cutting</strong> viết năm 1999 (chính Doug Cutting sau này đồng sáng lập Hadoop) và gia nhập Apache Software Foundation năm 2001. <strong>Solr</strong>, server tìm kiếm dựng trên Lucene, ra đời ở CNET năm 2004 và được trao cho Apache năm 2006. <strong>Elasticsearch</strong> của <strong>Shay Banon</strong> phát hành lần đầu năm 2010: Lucene được bọc thành một server phân tán, nói JSON qua HTTP, dễ mở rộng. Công ty Elastic lớn lên quanh nó.</p><p>Năm <strong>2021</strong> Elastic đổi giấy phép Elasticsearch từ Apache 2.0 sang SSPL và Elastic License, phần lớn để phản ứng với việc các nhà cung cấp cloud bán nó như một dịch vụ. AWS đáp lại bằng cách tách nhánh từ phiên bản cuối cùng còn giấy phép Apache, đặt tên <strong>OpenSearch</strong> (2021). Năm 2024 Elastic thêm giấy phép mã nguồn mở AGPL như một lựa chọn, còn OpenSearch chuyển về một quỹ thuộc Linux Foundation. Khoá này dạy cả hai: API của chúng vẫn rất giống nhau.</p><p><strong>Những cụm để ngỏ ra Internet.</strong> Đầu năm <strong>2017</strong>, kẻ tấn công chạy các chiến dịch tự động nhắm vào server MongoDB rồi tới Elasticsearch mở ra Internet mà không có xác thực: chúng xoá dữ liệu và để lại lời đòi tiền chuộc. Rất nhiều vụ lộ dữ liệu những năm sau đó có cùng gốc rễ — một cụm tìm kiếm ai cũng truy cập được. Chương 10 coi bảo mật là một phần của việc vận hành cụm, không phải phần thêm.</p><p><strong>Vì sao người dùng quan tâm.</strong> Khi ô tìm kiếm không trả gì cho một từ gõ không dấu, hay để kết quả đúng ở trang ba, người ta nghĩ nội dung không tồn tại và bỏ đi. Với cửa hàng online hay trang khoá học, chất lượng tìm kiếm chính là vấn đề sản phẩm.</p>',
      neighbors: [
        { k: 'SQL LIKE %…%', v: 'Quét mọi dòng, không dùng được index thường khi ký tự đại diện đứng đầu, không biết gì về dấu, biến thể từ hay xếp hạng. Bảng nhỏ thì ổn; nhưng đó không phải tìm kiếm.' },
        { k: 'PostgreSQL full-text + pg_trgm', v: 'Tính năng tìm kiếm thật ngay trong database (tsvector, xếp hạng, độ giống trigram). Thường là đủ — Chương 7 so sánh công bằng với Elasticsearch.' },
        { k: 'Tìm kiếm vector', v: 'Khớp theo nghĩa qua embedding thay vì theo từ. Bổ sung cho tìm theo từ khoá; tìm kiếm lai (Chương 9) dùng cả hai.' },
        { k: 'ELK cho log', v: 'Elasticsearch cũng dùng để tìm log (cùng Logstash và Kibana). Khoá này nói về tìm kiếm cho sản phẩm; log bảo mật học ở khoá Blue Team / SIEM.' },
      ],
      realWorld: [
        { name: 'Wikipedia — CirrusSearch', v: 'Ô tìm kiếm của Wikipedia chạy trên Elasticsearch qua phần mở rộng CirrusSearch của MediaWiki.', src: 'https://www.mediawiki.org/wiki/Extension:CirrusSearch' },
        { name: 'Tìm kiếm code của GitHub', v: 'GitHub giải thích vì sao cuối cùng họ tự dựng engine riêng cho tìm kiếm code thay vì Elasticsearch — bài học hay về lúc công cụ đa dụng không còn vừa.', src: 'https://github.blog/2023-02-06-the-technology-behind-githubs-new-code-search/' },
        { name: 'OpenSearch', v: 'Nhánh mã nguồn mở tách từ Elasticsearch, cũng có dạng dịch vụ quản lý sẵn trên AWS.', src: 'https://opensearch.org/' },
        { name: 'PostgreSQL full-text search', v: 'Tìm kiếm văn bản có sẵn trong chính database bạn đang dùng: tsvector, tsquery, xếp hạng và index GIN.', src: 'https://www.postgresql.org/docs/current/textsearch.html' },
        { name: 'Chính trang web này', v: 'Dự án cuối khoá dựng tìm kiếm tiếng Việt cho khoá học và bài học của cuongthai.com — có dấu, không dấu, gõ sai và xếp hạng.' },
      ],
      outcomes: [
        'Giải thích chỉ mục ngược và BM25, đo chất lượng tìm kiếm bằng precision và recall.',
        'Dựng analyzer tiếng Việt xử lý dấu, gõ không dấu và tách từ.',
        'Thiết kế mapping, viết query DSL và bool query, tinh chỉnh độ liên quan có đo lường.',
        'Làm bộ lọc theo mục, gợi ý khi gõ và sửa lỗi chính tả; chọn PostgreSQL full-text hay Elasticsearch/OpenSearch có lý do.',
        'Giữ chỉ mục đồng bộ với database, thêm tìm kiếm ngữ nghĩa và lai, và chạy, sao lưu, bảo vệ một cụm.',
      ],
      terms: [
        { k: 'Chỉ mục ngược (inverted index)', v: 'Bảng từ mỗi từ tới các tài liệu chứa nó — "mục lục cuối sách".' },
        { k: 'Analyzer', v: 'Chuỗi xử lý biến văn bản thành từ: viết thường, bỏ dấu, tách từ, từ đồng nghĩa.' },
        { k: 'BM25', v: 'Công thức độ liên quan chuẩn của các engine dựa trên Lucene: từ hiếm và khớp nhiều lần được điểm cao, tài liệu dài được chuẩn hoá.' },
        { k: 'Precision / recall', v: 'Trong các kết quả hiện ra, bao nhiêu là liên quan / trong mọi tài liệu liên quan, tìm được bao nhiêu.' },
        { k: 'Shard / replica', v: 'Một lát của index nằm trên một node / bản sao của shard để an toàn và tăng sức đọc.' },
      ],
      summary: [
        'Tìm kiếm = chỉ mục ngược dựng sẵn + phân tích văn bản + xếp hạng độ liên quan; <code>LIKE</code> không làm điều nào trong số đó.',
        'Lucene 1999 → Solr 2004 → Elasticsearch 2010 → đổi giấy phép và nhánh OpenSearch năm 2021.',
        'Làn sóng tống tiền năm 2017 nhắm vào các cụm để ngỏ cho thấy cụm tìm kiếm không bao giờ được mở ra mà không có xác thực.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — tìm kiếm được dùng ở đâu khi đi làm, nghề nghiệp, lộ trình, và cách học với bộ truy vấn thật.',
    },
  },
  'search-0-9-bat-dau-hoc-xong': {
    description: 'Học xong làm được gì (tìm kiếm cho TMĐT, tài liệu, khoá học), vị trí backend/search engineer/relevance engineer, khi nào PostgreSQL full-text là đủ, lộ trình postgresql → khoá này → rag-vector-search, và cách học luôn có bộ truy vấn thật để đo.',
    en: {
      lead: 'Part 1 explained why search is its own problem. This part covers what goes wrong in real products, when you do not need Elasticsearch at all, the jobs, and the one study habit that makes this course work: always measure with real queries.',
      withoutIt: [
        { title: 'The search that slows the database.', body: 'Every keystroke in an autocomplete box runs <code>LIKE \'%…%\'</code> over the whole table. Fine with 1,000 rows; with a large catalogue the database spends its time scanning instead of serving orders. Lesson 0.2 shows the query plan.' },
        { title: 'Zero results for Vietnamese typed without accents.', body: '"ao khoac nam" finds nothing because the products are stored as "áo khoác nam". Users do not retry with accents — they leave. Chapter 2 builds an analyzer that matches both, plus word segmentation for compound words.' },
        { title: 'An index that drifts from the database.', body: 'The app writes to PostgreSQL and then to Elasticsearch; one write fails, and the search shows a product that was deleted or a price that changed yesterday. Chapter 8 covers dual-write pitfalls, the outbox pattern and CDC with Debezium.' },
      ],
      whenNot: '<p>Many apps never need a separate search cluster. If your data is in PostgreSQL, the catalogue is modest and you need keyword search with ranking and fuzzy matching, <strong>PostgreSQL full-text search plus pg_trgm</strong> is often enough — one less system to run, back up and secure. Chapter 7 lays the two side by side on the same dataset. Reach for Elasticsearch/OpenSearch when you need advanced relevance tuning, rich facets over large data, heavy query load separate from the database, or multi-language analysis at scale.</p>',
      prereq: [
        { href: '/courses/postgresql', title: 'PostgreSQL', why: 'SQL and especially Chapter 13 (tsvector, tsquery, pg_trgm, GIN) — the baseline this course compares against.' },
        { href: '/courses/docker', title: 'Docker', why: 'The lab runs Elasticsearch or OpenSearch, Kibana/Dashboards and PostgreSQL in Docker.' },
        { href: '/courses/nodejs', title: 'Node.js', why: 'Or Spring Boot: a backend language to call the search API from your app.' },
      ],
      jobs: '<p>Search work appears in <strong>e-commerce</strong> (product search, filters, autocomplete), <strong>document and knowledge bases</strong>, <strong>course and content sites</strong>, and job or real-estate listings. Most often it is done by a <strong>backend developer</strong> who owns the search feature; larger companies have <strong>search engineers</strong> and <strong>relevance engineers</strong> whose whole job is ranking quality. System-design interviews frequently ask "design search for an e-commerce site" or "design autocomplete" — Chapter 11 rehearses them.</p>',
      roadmap: true,
      studyPlan: [
        'Path: PostgreSQL → this course → RAG, Embeddings & Vector Search (where keyword and semantic search meet).',
        'Build a real query set early: 30–50 searches people actually type (with and without accents, with typos) and the results you expect.',
        'Every time you change an analyzer, mapping or boost, re-run the query set and compare precision/recall. Never tune by feel.',
        'Keep the capstone index (cuongthai.com courses and lessons) growing through the chapters.',
      ],
      related: [
        { href: '/courses/rag-vector-search', title: 'RAG, Embeddings & Vector Search', why: 'After: embeddings, vector databases and hybrid retrieval for AI.' },
        { href: '/courses/system-design', title: 'System Design in Practice', why: 'Alongside: where a search service sits in a larger system.' },
        { href: '/courses/kafka', title: 'Apache Kafka', why: 'Alongside: the event stream behind CDC-based index sync.' },
        { href: '/courses/blue-team-siem', title: 'Blue Team: Detection, SIEM & Forensics', why: 'Different use of Elastic: searching security logs.' },
      ],
      projects: [
        'Vietnamese search for cuongthai.com courses and lessons: accents, no-accent typing, typos, facets and autocomplete (the capstone).',
        'A product search for a small shop with category and price facets, synonyms and a measured relevance report.',
        'PostgreSQL full-text vs OpenSearch on the same dataset: quality, latency and operational cost, with a recommendation.',
        'An index kept in sync with PostgreSQL via the outbox pattern or Debezium, with a lag alert.',
        'Hybrid search over a document collection: BM25 plus vector similarity, merged with reciprocal rank fusion.',
      ],
      summary: [
        'Without proper search: scans that slow the database, zero results for no-accent Vietnamese, and an index that drifts.',
        'PostgreSQL full-text + pg_trgm is often enough; Elasticsearch/OpenSearch pays off for advanced relevance, facets and scale.',
        'Always measure changes against a real query set — that habit is what separates search engineering from guessing.',
      ],
      next: 'Lesson 0.1 — the lab: Elasticsearch or OpenSearch + Kibana/Dashboards + PostgreSQL in Docker.',
    },
    vi: {
      lead: 'Phần 1 giải thích vì sao tìm kiếm là bài toán riêng. Phần này nói về những gì hỏng trong sản phẩm thật, khi nào hoàn toàn không cần Elasticsearch, nghề nghiệp, và một thói quen học khiến khoá này hiệu quả: luôn đo bằng truy vấn thật.',
      withoutIt: [
        { title: 'Ô tìm kiếm làm chậm database.', body: 'Mỗi lần gõ phím trong ô gợi ý lại chạy <code>LIKE \'%…%\'</code> trên cả bảng. 1.000 dòng thì không sao; với danh mục lớn, database mất thời gian quét thay vì phục vụ đơn hàng. Bài 0.2 cho bạn xem query plan.' },
        { title: 'Không ra kết quả khi gõ tiếng Việt không dấu.', body: '"ao khoac nam" không tìm thấy gì vì sản phẩm lưu là "áo khoác nam". Người dùng không gõ lại có dấu — họ bỏ đi. Chương 2 dựng analyzer khớp được cả hai, cộng tách từ cho từ ghép.' },
        { title: 'Chỉ mục lệch khỏi database.', body: 'Ứng dụng ghi vào PostgreSQL rồi ghi sang Elasticsearch; một lần ghi hỏng, và trang tìm kiếm hiện sản phẩm đã bị xoá hay giá đã đổi từ hôm qua. Chương 8 bàn về cạm bẫy dual-write, mẫu outbox và CDC bằng Debezium.' },
      ],
      whenNot: '<p>Rất nhiều ứng dụng không bao giờ cần một cụm tìm kiếm riêng. Nếu dữ liệu nằm trong PostgreSQL, danh mục vừa phải và bạn cần tìm theo từ khoá có xếp hạng và khớp gần đúng, thì <strong>PostgreSQL full-text search cộng pg_trgm</strong> thường là đủ — bớt một hệ thống phải chạy, sao lưu và bảo vệ. Chương 7 đặt hai bên cạnh nhau trên cùng bộ dữ liệu. Hãy dùng Elasticsearch/OpenSearch khi cần tinh chỉnh độ liên quan nâng cao, bộ lọc theo mục phong phú trên dữ liệu lớn, tải truy vấn nặng tách khỏi database, hoặc phân tích đa ngôn ngữ ở quy mô lớn.</p>',
      prereq: [
        { href: '/courses/postgresql', title: 'PostgreSQL', why: 'SQL và nhất là Chương 13 (tsvector, tsquery, pg_trgm, GIN) — mốc mà khoá này so sánh.' },
        { href: '/courses/docker', title: 'Docker', why: 'Lab chạy Elasticsearch hoặc OpenSearch, Kibana/Dashboards và PostgreSQL bằng Docker.' },
        { href: '/courses/nodejs', title: 'Node.js', why: 'Hoặc Spring Boot: một ngôn ngữ backend để gọi API tìm kiếm từ ứng dụng.' },
      ],
      jobs: '<p>Việc tìm kiếm có mặt ở <strong>thương mại điện tử</strong> (tìm sản phẩm, bộ lọc, gợi ý khi gõ), <strong>kho tài liệu và tri thức</strong>, <strong>trang khoá học và nội dung</strong>, trang tuyển dụng hay bất động sản. Thường thì một <strong>lập trình viên backend</strong> phụ trách tính năng tìm kiếm; công ty lớn có <strong>search engineer</strong> và <strong>relevance engineer</strong> chuyên lo chất lượng xếp hạng. Phỏng vấn System Design hay hỏi "thiết kế tìm kiếm cho trang thương mại điện tử" hoặc "thiết kế gợi ý khi gõ" — Chương 11 luyện các câu đó.</p>',
      roadmap: true,
      studyPlan: [
        'Lộ trình: PostgreSQL → khoá này → RAG, Embeddings & Vector Search (nơi tìm theo từ khoá và theo nghĩa gặp nhau).',
        'Dựng bộ truy vấn thật từ sớm: 30–50 câu người dùng thật sự gõ (có dấu, không dấu, gõ sai) cùng kết quả bạn mong đợi.',
        'Mỗi lần đổi analyzer, mapping hay boost, chạy lại bộ truy vấn và so precision/recall. Không bao giờ tinh chỉnh theo cảm giác.',
        'Nuôi chỉ mục của dự án cuối (khoá học và bài học cuongthai.com) lớn dần qua từng chương.',
      ],
      related: [
        { href: '/courses/rag-vector-search', title: 'RAG, Embeddings & Vector Search', why: 'Học sau: embedding, database vector và truy hồi lai cho AI.' },
        { href: '/courses/system-design', title: 'System Design in Practice', why: 'Học kèm: service tìm kiếm nằm ở đâu trong một hệ thống lớn.' },
        { href: '/courses/kafka', title: 'Apache Kafka', why: 'Học kèm: dòng sự kiện phía sau việc đồng bộ chỉ mục bằng CDC.' },
        { href: '/courses/blue-team-siem', title: 'Blue Team: Detection, SIEM & Forensics', why: 'Một cách dùng Elastic khác: tìm trong log bảo mật.' },
      ],
      projects: [
        'Tìm kiếm tiếng Việt cho khoá học và bài học cuongthai.com: có dấu, không dấu, gõ sai, bộ lọc theo mục và gợi ý khi gõ (dự án cuối khoá).',
        'Tìm sản phẩm cho một cửa hàng nhỏ, có bộ lọc danh mục và giá, từ đồng nghĩa, kèm báo cáo độ liên quan có đo lường.',
        'PostgreSQL full-text so với OpenSearch trên cùng bộ dữ liệu: chất lượng, độ trễ và chi phí vận hành, kèm khuyến nghị.',
        'Chỉ mục đồng bộ với PostgreSQL bằng mẫu outbox hoặc Debezium, có cảnh báo khi bị trễ.',
        'Tìm kiếm lai trên một bộ tài liệu: BM25 cộng độ giống vector, gộp bằng reciprocal rank fusion.',
      ],
      summary: [
        'Thiếu tìm kiếm đúng nghĩa: quét bảng làm chậm database, gõ không dấu ra trắng trang, và chỉ mục lệch dần.',
        'PostgreSQL full-text + pg_trgm thường là đủ; Elasticsearch/OpenSearch đáng tiền khi cần độ liên quan nâng cao, bộ lọc theo mục và quy mô.',
        'Luôn đo mọi thay đổi bằng bộ truy vấn thật — thói quen đó là thứ phân biệt kỹ thuật tìm kiếm với đoán mò.',
      ],
      next: 'Bài 0.1 — phòng lab: Elasticsearch hoặc OpenSearch + Kibana/Dashboards + PostgreSQL bằng Docker.',
    },
  },
};
