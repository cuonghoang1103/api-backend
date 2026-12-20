/**
 * Bài mở đầu khoá Data Engineering — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ đề cương khung: nhà bếp (OLTP) vs phòng kế toán (OLAP) · Inmon 1992, Kimball 1996 → MapReduce 2004 / Hadoop 2006 → Spark →
 * Airflow (Airbnb 2014–2015) → dbt 2016 → ClickHouse mở mã 2016 → lakehouse · Anh 10/2020 gần 16.000 ca COVID bị bỏ sót vì giới
 * hạn dòng Excel cũ · báo cáo sai quyết định sai | vị trí · trả lời câu hỏi của chính sản phẩm · lộ trình · một bộ dữ liệu xuyên suốt.
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống; không có số đo nào tự đặt ra.
 */
export default {
  'dataeng-0-8-bat-dau-tai-day': {
    description: 'Data engineering bằng hình ảnh nhà bếp và phòng kế toán (OLTP vs OLAP), lịch sử từ kho dữ liệu Inmon/Kimball tới Hadoop, Airflow, dbt, ClickHouse và lakehouse, vụ gần 16.000 ca COVID bị bỏ sót ở Anh năm 2020, và vì sao báo cáo sai dẫn tới quyết định sai.',
    en: {
      lead: 'Welcome. You can build a backend and write SQL. Then one day someone asks: "How many students finished a course last month, and where do they drop off?" — and the honest answer is "I would have to run a heavy query on production and hope nothing breaks". This course is about answering that question properly. No commands yet: first the idea, its history, and why it matters.',
      picture: { body: '<p>A restaurant has a <strong>kitchen</strong> and an <strong>accounting office</strong>. The kitchen handles one order at a time, fast: take order, cook, serve, next. The accounting office asks different questions: "What did we sell most this quarter? Which dish loses money?" If the accountant walks into the kitchen during dinner rush and starts counting every plate, service slows down for everyone.</p><p>Your production database is the kitchen (<strong>OLTP</strong> — online transaction processing). Analytics is the accounting office (<strong>OLAP</strong> — online analytical processing). Data engineering is the job of <em>copying the receipts</em> from the kitchen to the office regularly and reliably, organising them so questions are fast to answer, and making sure the numbers are right.</p>' },
      oneLine: 'data engineering is building and running the pipelines that move data from where it is produced to where it is analysed — reliably, on schedule, in a shape that makes questions fast and answers trustworthy.',
      what: '<p>The idea is older than the web. <strong>Bill Inmon</strong>’s <em>Building the Data Warehouse</em> (1992) argued for a central, integrated store for analysis; <strong>Ralph Kimball</strong>’s <em>The Data Warehouse Toolkit</em> (1996) gave the practical method still taught today: <strong>star schemas</strong> with fact and dimension tables. When web data outgrew single machines, Google published <strong>MapReduce</strong> (2004) and the open-source <strong>Hadoop</strong> (2006, at Yahoo) brought it to everyone; <strong>Spark</strong> later made distributed processing far faster and easier.</p><p>The modern toolset arrived in the 2010s: <strong>Airflow</strong>, started at Airbnb in 2014 and open-sourced in 2015, to schedule pipelines as code; <strong>dbt</strong> (2016) to write transformations as tested SQL models; <strong>ClickHouse</strong>, built at Yandex for web analytics and open-sourced in 2016, as a very fast columnar database. Today’s <strong>lakehouse</strong> stores open file formats (Parquet, Iceberg, Delta) on cheap object storage and queries them like a warehouse.</p><p><strong>Why it matters — a real headline.</strong> In October 2020, Public Health England reported that nearly <strong>16,000 positive COVID-19 cases</strong> had been left out of the UK’s daily figures. Part of the pipeline passed data through the old Excel <code>.xls</code> format, which holds at most 65,536 rows per sheet; rows beyond the limit were silently dropped, and contact tracing for those people was delayed. Nobody wrote a wrong formula — the pipeline itself was fragile. A wrong report leads to wrong decisions, and in that case to real harm.</p>',
      neighbors: [
        { k: 'Backend development', v: 'Builds the kitchen (the app and its OLTP database). Data engineering builds the road from the kitchen to the office.' },
        { k: 'Data analyst / data scientist', v: 'Asks questions of the data. Data engineers make sure the data exists, is fresh and is correct.' },
        { k: 'Database administrator', v: 'Keeps one database healthy. Data engineers connect many sources into an analytics platform.' },
        { k: 'ML engineer', v: 'Trains and serves models. Models need clean, versioned data — usually delivered by data pipelines.' },
      ],
      realWorld: [
        { name: 'Apache Airflow — Airbnb', v: 'Started at Airbnb in October 2014 to manage its growing number of data pipelines, later donated to the Apache Software Foundation.', src: 'https://airflow.apache.org/docs/apache-airflow/stable/project.html' },
        { name: 'ClickHouse — Yandex', v: 'A columnar analytics database first built for Yandex’s web analytics product, open-sourced in 2016; the warehouse used in this course.', src: 'https://github.com/ClickHouse/ClickHouse' },
        { name: 'dbt', v: 'Turns SQL SELECT statements into tested, documented models with dependencies — the "T" in ELT for many teams.', src: 'https://docs.getdbt.com/' },
        { name: 'Debezium', v: 'Open-source change data capture: streams every insert/update/delete from PostgreSQL’s log, used in Chapter 3.', src: 'https://debezium.io/' },
        { name: 'This website', v: 'cuongthai.com keeps lessons, progress and quiz results in its production PostgreSQL. The capstone builds the "accounting office" for it — completion rates, drop-off points, the Pro funnel — without touching the kitchen.' },
      ],
      outcomes: [
        'Explain OLTP vs OLAP and why heavy reports must not run on the production database.',
        'Design a star schema (facts, dimensions, slowly changing dimensions) for a business question.',
        'Build an ELT pipeline from PostgreSQL to ClickHouse by batch or CDC, and store Parquet on R2/S3.',
        'Write dbt models with tests and docs, and schedule them with Airflow or Dagster.',
        'Check data quality automatically, build Metabase/Superset dashboards, and estimate cost by scale.',
      ],
      terms: [
        { k: 'OLTP / OLAP', v: 'Many small fast transactions (the app) vs few large analytical queries (reports).' },
        { k: 'Columnar storage', v: 'Storing each column together so a query reading 3 of 50 columns reads far less data.' },
        { k: 'ETL / ELT', v: 'Extract–Transform–Load vs Extract–Load–Transform (transform inside the warehouse, e.g. with dbt).' },
        { k: 'Star schema', v: 'A central fact table (events, orders) linked to dimension tables (who, what, when).' },
        { k: 'CDC', v: 'Change Data Capture — reading a database’s change log to copy changes as they happen.' },
      ],
      summary: [
        'Production DB = kitchen (OLTP); analytics = accounting office (OLAP); data engineering moves and shapes the receipts.',
        'Inmon 1992 and Kimball 1996 → MapReduce/Hadoop → Spark → Airflow, dbt, ClickHouse → lakehouse.',
        'The 2020 UK case shows a fragile pipeline can silently lose data — and wrong reports lead to wrong decisions.',
      ],
      next: '"Start here" part 2 — the jobs this leads to, the path, and how to study with one dataset across the course.',
    },
    vi: {
      lead: 'Chào bạn. Bạn dựng được backend và viết được SQL. Rồi một ngày có người hỏi: "Tháng trước bao nhiêu học viên học xong một khoá, và họ bỏ dở ở đâu?" — và câu trả lời thật lòng là "em phải chạy một câu truy vấn nặng trên production và cầu cho không có gì sập". Khoá này dạy trả lời câu hỏi đó cho đàng hoàng. Chưa có lệnh nào: trước hết là ý tưởng, lịch sử, và vì sao nó quan trọng.',
      picture: { body: '<p>Một nhà hàng có <strong>nhà bếp</strong> và <strong>phòng kế toán</strong>. Nhà bếp xử lý từng đơn một, thật nhanh: nhận đơn, nấu, mang ra, đơn tiếp. Phòng kế toán hỏi những câu khác hẳn: "Quý này món nào bán chạy nhất? Món nào lỗ?" Nếu kế toán đi vào bếp giữa giờ cao điểm và bắt đầu đếm từng cái đĩa, cả nhà hàng phục vụ chậm lại.</p><p>Database production của bạn là nhà bếp (<strong>OLTP</strong> — xử lý giao dịch trực tuyến). Phân tích là phòng kế toán (<strong>OLAP</strong> — xử lý phân tích trực tuyến). Data engineering là công việc <em>chuyển hoá đơn</em> từ bếp sang phòng kế toán đều đặn và tin cậy, sắp xếp chúng để câu hỏi được trả lời nhanh, và bảo đảm con số là đúng.</p>' },
      oneLine: 'data engineering là dựng và vận hành các pipeline đưa dữ liệu từ nơi nó sinh ra tới nơi nó được phân tích — tin cậy, đúng lịch, ở hình dạng giúp câu hỏi chạy nhanh và câu trả lời đáng tin.',
      what: '<p>Ý tưởng này có trước cả web. Cuốn <em>Building the Data Warehouse</em> (1992) của <strong>Bill Inmon</strong> đề xuất một kho tập trung, tích hợp để phân tích; cuốn <em>The Data Warehouse Toolkit</em> (1996) của <strong>Ralph Kimball</strong> đưa ra phương pháp thực hành vẫn được dạy tới hôm nay: <strong>star schema</strong> với bảng fact và bảng dimension. Khi dữ liệu web vượt quá một máy, Google công bố <strong>MapReduce</strong> (2004) và <strong>Hadoop</strong> mã nguồn mở (2006, ở Yahoo) đưa nó tới mọi người; sau đó <strong>Spark</strong> làm cho xử lý phân tán nhanh và dễ hơn nhiều.</p><p>Bộ công cụ hiện đại tới trong thập niên 2010: <strong>Airflow</strong>, bắt đầu ở Airbnb năm 2014 và mở mã năm 2015, để lên lịch pipeline bằng code; <strong>dbt</strong> (2016) để viết phép biến đổi thành model SQL có test; <strong>ClickHouse</strong>, dựng ở Yandex cho sản phẩm phân tích web và mở mã năm 2016, là database dạng cột rất nhanh. <strong>Lakehouse</strong> ngày nay lưu định dạng file mở (Parquet, Iceberg, Delta) trên object storage giá rẻ và truy vấn chúng như một kho dữ liệu.</p><p><strong>Vì sao quan trọng — một vụ lên báo thật.</strong> Tháng 10/2020, cơ quan Y tế Công cộng Anh (Public Health England) thông báo gần <strong>16.000 ca dương tính COVID-19</strong> đã bị bỏ sót khỏi số liệu hằng ngày. Một khâu trong pipeline chuyển dữ liệu qua định dạng Excel cũ <code>.xls</code>, vốn chỉ chứa tối đa 65.536 dòng mỗi sheet; các dòng vượt giới hạn bị cắt mà không báo lỗi, và việc truy vết người tiếp xúc với những ca đó bị chậm. Không ai viết sai công thức — chính pipeline mong manh. Báo cáo sai dẫn tới quyết định sai, và trong trường hợp này là hậu quả thật.</p>',
      neighbors: [
        { k: 'Lập trình backend', v: 'Dựng nhà bếp (ứng dụng và database OLTP). Data engineering dựng con đường từ bếp tới phòng kế toán.' },
        { k: 'Data analyst / data scientist', v: 'Đặt câu hỏi cho dữ liệu. Data engineer bảo đảm dữ liệu có mặt, mới và đúng.' },
        { k: 'Quản trị CSDL (DBA)', v: 'Giữ một database khoẻ mạnh. Data engineer nối nhiều nguồn vào một nền tảng phân tích.' },
        { k: 'ML engineer', v: 'Huấn luyện và phục vụ mô hình. Mô hình cần dữ liệu sạch, có phiên bản — thường do pipeline dữ liệu cung cấp.' },
      ],
      realWorld: [
        { name: 'Apache Airflow — Airbnb', v: 'Bắt đầu ở Airbnb tháng 10/2014 để quản lý số pipeline dữ liệu ngày càng nhiều, sau đó trao cho Apache Software Foundation.', src: 'https://airflow.apache.org/docs/apache-airflow/stable/project.html' },
        { name: 'ClickHouse — Yandex', v: 'Database phân tích dạng cột, ban đầu dựng cho sản phẩm phân tích web của Yandex, mở mã năm 2016; là kho dữ liệu dùng trong khoá này.', src: 'https://github.com/ClickHouse/ClickHouse' },
        { name: 'dbt', v: 'Biến các câu SELECT thành model có test, có tài liệu, có quan hệ phụ thuộc — chữ "T" trong ELT của rất nhiều đội.', src: 'https://docs.getdbt.com/' },
        { name: 'Debezium', v: 'Change data capture mã nguồn mở: đọc từng insert/update/delete từ log của PostgreSQL, dùng ở Chương 3.', src: 'https://debezium.io/' },
        { name: 'Chính trang web này', v: 'cuongthai.com lưu bài học, tiến độ và kết quả quiz trong PostgreSQL production. Dự án cuối khoá dựng "phòng kế toán" cho nó — tỉ lệ học xong, điểm bỏ dở, phễu Pro — mà không đụng vào nhà bếp.' },
      ],
      outcomes: [
        'Giải thích OLTP khác OLAP và vì sao báo cáo nặng không được chạy trên database production.',
        'Thiết kế star schema (fact, dimension, slowly changing dimension) cho một câu hỏi nghiệp vụ.',
        'Dựng pipeline ELT từ PostgreSQL sang ClickHouse bằng batch hoặc CDC, và lưu Parquet trên R2/S3.',
        'Viết model dbt có test và tài liệu, lên lịch bằng Airflow hoặc Dagster.',
        'Kiểm chất lượng dữ liệu tự động, dựng dashboard Metabase/Superset, và ước lượng chi phí theo quy mô.',
      ],
      terms: [
        { k: 'OLTP / OLAP', v: 'Rất nhiều giao dịch nhỏ, nhanh (ứng dụng) so với ít truy vấn phân tích lớn (báo cáo).' },
        { k: 'Lưu trữ theo cột', v: 'Lưu mỗi cột liền nhau, nên câu truy vấn đọc 3 trên 50 cột chỉ phải đọc ít dữ liệu hơn nhiều.' },
        { k: 'ETL / ELT', v: 'Trích–Biến đổi–Nạp so với Trích–Nạp–Biến đổi (biến đổi ngay trong kho, ví dụ bằng dbt).' },
        { k: 'Star schema', v: 'Một bảng fact ở giữa (sự kiện, đơn hàng) nối tới các bảng dimension (ai, cái gì, khi nào).' },
        { k: 'CDC', v: 'Change Data Capture — đọc log thay đổi của database để chép thay đổi ngay khi nó xảy ra.' },
      ],
      summary: [
        'Database production = nhà bếp (OLTP); phân tích = phòng kế toán (OLAP); data engineering chuyển và sắp xếp hoá đơn.',
        'Inmon 1992 và Kimball 1996 → MapReduce/Hadoop → Spark → Airflow, dbt, ClickHouse → lakehouse.',
        'Vụ ở Anh năm 2020 cho thấy pipeline mong manh có thể âm thầm làm mất dữ liệu — và báo cáo sai dẫn tới quyết định sai.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — nghề nghiệp, lộ trình, và cách học với một bộ dữ liệu xuyên suốt cả khoá.',
    },
  },
  'dataeng-0-9-bat-dau-hoc-xong': {
    description: 'Học xong làm được gì (data engineer, analytics engineer, backend làm dữ liệu), trả lời câu hỏi kinh doanh của chính sản phẩm mình, khi nào chưa cần cả nền tảng dữ liệu, lộ trình postgresql + python → khoá này → machine-learning, và cách học với một bộ dữ liệu xuyên suốt.',
    en: {
      lead: 'Part 1 explained what data engineering is. This part is about you: what goes wrong in a product without it, when you do not need it yet, which jobs it leads to, and how to study it so it sticks.',
      withoutIt: [
        { title: 'The report that slows the website.', body: 'A dashboard query joins five big tables on the production PostgreSQL every few minutes. Users feel the site get slower at exactly the hour the manager opens the report. Lesson 0.2 is entirely about why you do not report on production.' },
        { title: 'Three numbers for "active users".', body: 'Marketing counts logins, product counts lesson views, finance counts payments — all called "active users". Meetings become arguments about whose number is right. A modelled warehouse with one tested definition (dbt, Chapter 6) ends that.' },
        { title: 'The pipeline that breaks silently.', body: 'A cron script copies data every night. One night a column is renamed, the script writes zeros, and the dashboard shows a "drop" nobody questions for a week. Orchestration with alerts (Chapter 7) and data-quality tests (Chapter 8) catch it the same morning.' },
      ],
      whenNot: '<p>A small app with a few thousand rows does not need ClickHouse, Airflow and dbt. A <strong>read replica</strong> or a nightly copy, a few SQL views and Metabase on top are often enough — and the course says so honestly in Chapter 11 when it compares costs. The full platform pays off when reports start to hurt production, when several sources must be combined, or when the business needs numbers it can trust every morning.</p>',
      prereq: [
        { href: '/courses/postgresql', title: 'PostgreSQL', why: 'Solid SQL: JOIN, GROUP BY and window functions are used in every chapter.' },
        { href: '/courses/python', title: 'Python for Backend & AI', why: 'Basic Python for ingestion scripts and orchestration code.' },
        { href: '/courses/docker', title: 'Docker', why: 'The whole lab (PostgreSQL, ClickHouse, dbt, Airflow/Dagster, Metabase) runs in Docker Compose.' },
        { href: '/courses/kafka', title: 'Apache Kafka', why: 'Optional: helpful before the streaming chapters (3 and 10).' },
      ],
      jobs: '<p>This course leads to <strong>data engineer</strong> (pipelines and platforms), <strong>analytics engineer</strong> (clean, tested models in dbt that analysts query) and the very common <strong>backend developer who also owns data</strong> — in small companies one person does both. The most practical skill is being able to answer business questions about <em>your own product</em>: retention, funnels, which feature is used. Interviews ask you to design a star schema for a scenario, write window-function SQL, explain ETL vs ELT and batch vs streaming, and sketch a pipeline in a system-design round.</p>',
      roadmap: true,
      studyPlan: [
        'Path: PostgreSQL + Python → this course → (optional) Machine Learning, or Apache Spark & Lakehouse for data beyond one machine.',
        'One dataset all the way: the course uses learning data shaped like cuongthai.com’s (courses, lessons, progress, quizzes, payments). Each chapter adds a layer to the same platform.',
        'Run everything in the Docker lab; break things on purpose (rename a column, stop a container) and watch how the pipeline reacts.',
        'For every model you build, write down the business question it answers. A table nobody asks about is a cost, not an asset.',
      ],
      related: [
        { href: '/courses/statistics-data-science', title: 'Statistics & Data Science', why: 'After or alongside: drawing defensible conclusions from the data you deliver.' },
        { href: '/courses/spark-lakehouse', title: 'Apache Spark & Lakehouse', why: 'After: Spark, Delta Lake, Iceberg and Airflow in depth for data beyond one machine.' },
        { href: '/courses/kafka', title: 'Apache Kafka', why: 'Alongside: the event stream behind CDC and streaming analytics.' },
        { href: '/courses/object-storage', title: 'Object Storage (Cloudflare R2)', why: 'Alongside: the storage layer under the lake.' },
        { href: '/courses/machine-learning', title: 'Machine Learning Fundamentals', why: 'After: models trained on the data your pipelines produce.' },
      ],
      projects: [
        'Learning analytics for cuongthai.com: completion rates, drop-off lessons, quiz difficulty and the Pro funnel (the capstone).',
        'A CDC pipeline from PostgreSQL to ClickHouse with Debezium, plus a freshness alert when it lags.',
        'An e-commerce star schema with a slowly changing customer dimension, built and tested in dbt.',
        'A daily ingestion of a public API (weather, exchange rates) into Parquet on R2, orchestrated with Dagster.',
        'A cost comparison: the same queries on PostgreSQL, DuckDB and ClickHouse, with a recommendation by data size.',
      ],
      summary: [
        'Without data engineering: reports slow production, metrics disagree, and pipelines fail silently.',
        'Small data does not need the full stack; the platform pays off when reporting hurts production or many sources must be combined.',
        'Learn PostgreSQL, Python and Docker first; study with one dataset that grows through every chapter.',
      ],
      next: 'Lesson 0.1 — the lab: PostgreSQL, ClickHouse, DuckDB, dbt, Dagster/Airflow and Metabase in Docker.',
    },
    vi: {
      lead: 'Phần 1 giải thích data engineering là gì. Phần này nói về bạn: một sản phẩm thiếu nó thì hỏng gì, khi nào chưa cần, nó dẫn tới nghề nào, và học thế nào cho nhớ lâu.',
      withoutIt: [
        { title: 'Bản báo cáo làm chậm cả website.', body: 'Một câu truy vấn của dashboard JOIN năm bảng lớn trên PostgreSQL production cứ vài phút một lần. Người dùng thấy trang chậm đúng vào giờ quản lý mở báo cáo. Bài 0.2 nói riêng về chuyện vì sao không làm báo cáo trên production.' },
        { title: 'Ba con số cho "người dùng hoạt động".', body: 'Marketing đếm lượt đăng nhập, sản phẩm đếm lượt xem bài, tài chính đếm lượt thanh toán — tất cả đều gọi là "người dùng hoạt động". Họp hành thành cãi nhau xem số ai đúng. Một kho dữ liệu đã mô hình hoá với một định nghĩa duy nhất có test (dbt, Chương 6) chấm dứt chuyện đó.' },
        { title: 'Pipeline hỏng mà không ai biết.', body: 'Một script cron chép dữ liệu mỗi đêm. Một đêm có cột bị đổi tên, script ghi toàn số 0, và dashboard hiện một "cú sụt" mà cả tuần không ai nghi ngờ. Điều phối có cảnh báo (Chương 7) và test chất lượng dữ liệu (Chương 8) bắt được ngay sáng hôm đó.' },
      ],
      whenNot: '<p>Một ứng dụng nhỏ vài nghìn dòng dữ liệu không cần ClickHouse, Airflow và dbt. Một <strong>bản sao chỉ đọc (read replica)</strong> hoặc bản chép mỗi đêm, vài view SQL và Metabase phía trên thường là đủ — và khoá nói thẳng điều này ở Chương 11 khi so sánh chi phí. Nền tảng đầy đủ đáng tiền khi báo cáo bắt đầu làm đau production, khi phải gộp nhiều nguồn, hoặc khi doanh nghiệp cần con số tin được mỗi sáng.</p>',
      prereq: [
        { href: '/courses/postgresql', title: 'PostgreSQL', why: 'SQL vững: JOIN, GROUP BY và window function dùng ở mọi chương.' },
        { href: '/courses/python', title: 'Python for Backend & AI', why: 'Python cơ bản cho script nạp dữ liệu và code điều phối.' },
        { href: '/courses/docker', title: 'Docker', why: 'Toàn bộ lab (PostgreSQL, ClickHouse, dbt, Airflow/Dagster, Metabase) chạy bằng Docker Compose.' },
        { href: '/courses/kafka', title: 'Apache Kafka', why: 'Không bắt buộc: có ích trước các chương streaming (3 và 10).' },
      ],
      jobs: '<p>Khoá này dẫn tới <strong>data engineer</strong> (pipeline và nền tảng), <strong>analytics engineer</strong> (model sạch, có test bằng dbt cho analyst truy vấn) và vị trí rất phổ biến <strong>lập trình viên backend kiêm luôn dữ liệu</strong> — ở công ty nhỏ, một người làm cả hai. Kỹ năng thực tế nhất là trả lời được câu hỏi kinh doanh về <em>chính sản phẩm của mình</em>: giữ chân người dùng, phễu chuyển đổi, tính năng nào được dùng. Phỏng vấn thường bắt bạn thiết kế star schema cho một tình huống, viết SQL có window function, giải thích ETL khác ELT và batch khác streaming, và phác một pipeline trong vòng System Design.</p>',
      roadmap: true,
      studyPlan: [
        'Lộ trình: PostgreSQL + Python → khoá này → (tuỳ chọn) Machine Learning, hoặc Apache Spark & Lakehouse cho dữ liệu vượt quá một máy.',
        'Một bộ dữ liệu xuyên suốt: khoá dùng dữ liệu học tập có hình dạng giống cuongthai.com (khoá học, bài học, tiến độ, quiz, thanh toán). Mỗi chương thêm một tầng vào cùng một nền tảng.',
        'Chạy mọi thứ trong lab Docker; cố ý làm hỏng (đổi tên một cột, tắt một container) và xem pipeline phản ứng thế nào.',
        'Với mỗi model bạn dựng, ghi lại câu hỏi kinh doanh nó trả lời. Một bảng không ai hỏi tới là chi phí, không phải tài sản.',
      ],
      related: [
        { href: '/courses/statistics-data-science', title: 'Statistics & Data Science', why: 'Học sau hoặc học kèm: rút kết luận có căn cứ từ dữ liệu bạn cung cấp.' },
        { href: '/courses/spark-lakehouse', title: 'Apache Spark & Lakehouse', why: 'Học sau: Spark, Delta Lake, Iceberg và Airflow chuyên sâu cho dữ liệu vượt một máy.' },
        { href: '/courses/kafka', title: 'Apache Kafka', why: 'Học kèm: dòng sự kiện phía sau CDC và phân tích luồng.' },
        { href: '/courses/object-storage', title: 'Object Storage (Cloudflare R2)', why: 'Học kèm: tầng lưu trữ bên dưới data lake.' },
        { href: '/courses/machine-learning', title: 'Machine Learning Fundamentals', why: 'Học sau: mô hình huấn luyện trên dữ liệu mà pipeline của bạn tạo ra.' },
      ],
      projects: [
        'Phân tích dữ liệu học tập cho cuongthai.com: tỉ lệ học xong, bài hay bị bỏ dở, độ khó của quiz và phễu Pro (dự án cuối khoá).',
        'Pipeline CDC từ PostgreSQL sang ClickHouse bằng Debezium, kèm cảnh báo khi dữ liệu bị trễ.',
        'Star schema cho thương mại điện tử có dimension khách hàng thay đổi chậm, dựng và test bằng dbt.',
        'Nạp hằng ngày một API công khai (thời tiết, tỉ giá) thành Parquet trên R2, điều phối bằng Dagster.',
        'So sánh chi phí: cùng bộ truy vấn trên PostgreSQL, DuckDB và ClickHouse, kèm khuyến nghị theo cỡ dữ liệu.',
      ],
      summary: [
        'Thiếu data engineering: báo cáo làm chậm production, các chỉ số vênh nhau, và pipeline hỏng âm thầm.',
        'Dữ liệu nhỏ chưa cần cả bộ công cụ; nền tảng đáng tiền khi báo cáo làm đau production hoặc phải gộp nhiều nguồn.',
        'Học trước PostgreSQL, Python và Docker; học với một bộ dữ liệu lớn dần qua từng chương.',
      ],
      next: 'Bài 0.1 — phòng lab: PostgreSQL, ClickHouse, DuckDB, dbt, Dagster/Airflow và Metabase bằng Docker.',
    },
  },
};
