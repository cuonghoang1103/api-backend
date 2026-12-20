/**
 * Bài mở đầu khoá Apache Spark & Lakehouse — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ đề cương khung: chia bài thi cho nhiều người chấm · mốc MapReduce/GFS 2003–2004, Hadoop 2006, Spark AMPLab 2009 (RDD 2012),
 * Apache top-level 2014, Databricks 2013, Delta 2019, Iceberg Netflix 2017, Hudi Uber, paper Lakehouse CIDR 2021 · data swamp,
 * bảng Hive hỏng khi ghi đồng thời, liệt kê partition chậm, file nhỏ · vì sao gộp thành lakehouse | vị trí · lộ trình · chuỗi LabFlow ·
 * dưới vài trăm GB thì DuckDB/ClickHouse/PostgreSQL thường đủ. Chỉ dùng sự kiện kiểm được; không có số đo nào tự đặt ra.
 */
export default {
  'spark-lh-0-8-bat-dau-tai-day': {
    description: 'Spark và lakehouse bằng hình ảnh chia bài thi cho nhiều người chấm, lịch sử từ MapReduce của Google tới Spark, Delta Lake, Iceberg, Hudi và paper Lakehouse 2021, cùng những bài toán thật (data swamp, bảng Hive hỏng, file nhỏ) đã sinh ra chúng.',
    en: {
      lead: 'Welcome. You have finished Data Engineering: you can model data, write dbt and run ClickHouse on one machine. Now the data no longer fits on one machine. This lesson explains — before any code — what Spark and the lakehouse are, where they came from, and which real problems forced them into existence.',
      picture: { body: '<p>A national exam produces a million papers. One examiner would need years. So the papers are <strong>split into bundles</strong>, each examiner grades a bundle, and a head examiner collects the totals. If one examiner falls ill, their bundle is simply handed to someone else. The hard parts are not the grading — they are splitting fairly, moving bundles around, and making sure no paper is lost or counted twice.</p><p>Spark is that exam office for data: a <strong>driver</strong> splits the work into tasks, <strong>executors</strong> on many machines process their pieces in parallel, and results are combined. The <strong>lakehouse</strong> is the filing room: cheap shelves (object storage) holding open files, plus a strict register (a table format like Delta Lake or Iceberg) that records exactly which files make up each version of a table.</p>' },
      oneLine: 'Spark is an engine that processes data in parallel across many machines; a lakehouse stores data as open files on cheap object storage, with a table format that adds warehouse guarantees such as transactions, schema and time travel.',
      what: '<p><strong>The beginning.</strong> Google described its distributed file system <strong>GFS</strong> (2003) and the <strong>MapReduce</strong> programming model (Dean &amp; Ghemawat, OSDI 2004). Doug Cutting and Mike Cafarella built open-source versions, which became <strong>Hadoop</strong> — developed at scale at Yahoo from 2006. MapReduce was reliable but slow for anything iterative, because every step wrote to disk.</p><p><strong>Spark.</strong> At UC Berkeley’s <strong>AMPLab</strong>, Matei Zaharia started Spark in 2009 around keeping data in memory between steps; the RDD paper was published in 2012. Spark became an Apache top-level project in 2014, and its creators founded <strong>Databricks</strong> in 2013.</p><p><strong>From lake to swamp.</strong> Companies dumped everything into Hadoop or S3 "data lakes". Without structure they became <strong>data swamps</strong>: nobody knew which files were current. Hive tables made it worse at scale — a table was just a folder, so two jobs writing at once could leave it half-written, and listing thousands of partitions on object storage was slow. Streaming jobs produced <strong>millions of small files</strong> that made every query crawl.</p><p><strong>Table formats.</strong> Netflix started <strong>Apache Iceberg</strong> in 2017 to fix exactly the Hive problems it hit (later donated to Apache); Uber built <strong>Apache Hudi</strong> for incremental updates; Databricks open-sourced <strong>Delta Lake</strong> in 2019. All three keep a metadata log listing the exact files of each table version, giving atomic commits, snapshots and time travel on plain object storage. In 2021 the paper "Lakehouse" (Armbrust et al., CIDR 2021) argued that this lets one platform replace the old split between a data lake (cheap, flexible) and a data warehouse (reliable, fast SQL).</p>',
      neighbors: [
        { k: 'ClickHouse / warehouses', v: 'One engine owns both storage and compute, very fast SQL. A lakehouse keeps open files any engine can read (Spark, Trino, DuckDB).' },
        { k: 'Hadoop MapReduce', v: 'Spark’s predecessor: same idea of splitting work, but disk between every step. Spark keeps data in memory and has a much richer API.' },
        { k: 'DuckDB / Polars', v: 'Single-machine engines that are often faster than a cluster for data that fits one machine — Chapter 10 compares them honestly.' },
        { k: 'Flink / Kafka Streams', v: 'Built streaming-first. Spark Structured Streaming processes streams as micro-batches; good enough for most lakehouse ingestion.' },
      ],
      realWorld: [
        { name: 'Apache Spark', v: 'The open-source engine at the centre of this course: Spark SQL, DataFrames, Structured Streaming.', src: 'https://spark.apache.org/' },
        { name: 'Netflix — Apache Iceberg', v: 'Created at Netflix to replace Hive tables on S3, now an Apache project with a public table specification.', src: 'https://iceberg.apache.org/' },
        { name: 'Uber — Apache Hudi', v: 'Created at Uber for upserts and incremental processing on its data lake, now an Apache project.', src: 'https://hudi.apache.org/' },
        { name: 'Delta Lake', v: 'Open-source table format from Databricks with an openly documented transaction-log protocol.', src: 'https://delta.io/' },
      ],
      outcomes: [
        'Explain how a Spark job runs (driver, executors, DAG, stages, shuffle) and read the Spark UI to find the slow part.',
        'Write pipelines with PySpark DataFrames and Spark SQL; fix data skew, large shuffles and out-of-memory errors.',
        'Write Structured Streaming jobs from Kafka into lakehouse tables with exactly-once guarantees.',
        'Operate Delta Lake and Iceberg: MERGE, time travel, compaction, snapshot expiry, schema and partition evolution.',
        'Design a bronze/silver/gold lakehouse with CDC and SCD2, orchestrate it with idempotent Airflow DAGs, and run Spark on Kubernetes with S3/R2.',
      ],
      terms: [
        { k: 'Driver / executor', v: 'The process that plans the job vs the processes on worker machines that run its tasks.' },
        { k: 'Shuffle', v: 'Redistributing data across machines (for joins, group-bys) — usually the most expensive step.' },
        { k: 'Table format', v: 'Delta Lake, Iceberg or Hudi: a metadata layer that turns a folder of Parquet files into a transactional table.' },
        { k: 'Time travel', v: 'Querying a table as it was at an earlier snapshot or version.' },
        { k: 'Medallion (bronze/silver/gold)', v: 'Raw → cleaned → business-ready layers of a lakehouse.' },
      ],
      summary: [
        'Spark splits work across machines like exam papers across graders; the lakehouse is open files plus a strict register.',
        'GFS/MapReduce 2003–2004 → Hadoop 2006 → Spark 2009 (Apache TLP 2014) → Iceberg 2017, Delta 2019, Hudi → Lakehouse paper 2021.',
        'Table formats were born from real pain: data swamps, broken Hive tables under concurrent writes, slow listings and small files.',
      ],
      next: '"Start here" part 2 — the jobs, the Data Engineer roadmap, and when you do NOT need Spark.',
    },
    vi: {
      lead: 'Chào bạn. Bạn đã học xong Data Engineering: mô hình hoá dữ liệu, viết dbt và chạy ClickHouse trên một máy. Giờ dữ liệu không còn vừa một máy nữa. Bài này giải thích — trước khi có code — Spark và lakehouse là gì, từ đâu ra, và những bài toán thật nào đã buộc chúng phải ra đời.',
      picture: { body: '<p>Một kỳ thi quốc gia có một triệu bài thi. Một người chấm sẽ mất nhiều năm. Vì vậy bài thi được <strong>chia thành từng xấp</strong>, mỗi giám khảo chấm một xấp, rồi trưởng ban gom điểm lại. Giám khảo nào ốm thì xấp đó giao cho người khác. Phần khó không nằm ở việc chấm — mà ở chia cho đều, chuyển xấp qua lại, và bảo đảm không bài nào bị mất hay bị tính hai lần.</p><p>Spark chính là ban chấm thi đó cho dữ liệu: <strong>driver</strong> chia việc thành các task, <strong>executor</strong> trên nhiều máy xử lý phần của mình song song, rồi kết quả được gộp lại. <strong>Lakehouse</strong> là phòng lưu trữ: những kệ giá rẻ (object storage) chứa file mở, cộng một cuốn sổ đăng ký nghiêm ngặt (table format như Delta Lake hay Iceberg) ghi chính xác file nào tạo thành từng phiên bản của một bảng.</p>' },
      oneLine: 'Spark là engine xử lý dữ liệu song song trên nhiều máy; lakehouse lưu dữ liệu thành file mở trên object storage giá rẻ, kèm một table format bổ sung các bảo đảm của kho dữ liệu như giao dịch, schema và time travel.',
      what: '<p><strong>Khởi đầu.</strong> Google mô tả hệ thống file phân tán <strong>GFS</strong> (2003) và mô hình lập trình <strong>MapReduce</strong> (Dean &amp; Ghemawat, OSDI 2004). Doug Cutting và Mike Cafarella viết các bản mã nguồn mở, sau thành <strong>Hadoop</strong> — được phát triển ở quy mô lớn tại Yahoo từ 2006. MapReduce tin cậy nhưng chậm với mọi việc lặp nhiều bước, vì bước nào cũng ghi xuống đĩa.</p><p><strong>Spark.</strong> Ở <strong>AMPLab</strong> của UC Berkeley, Matei Zaharia bắt đầu Spark năm 2009 với ý tưởng giữ dữ liệu trong bộ nhớ giữa các bước; bài báo về RDD công bố năm 2012. Spark thành dự án cấp cao của Apache năm 2014, và nhóm tác giả lập công ty <strong>Databricks</strong> năm 2013.</p><p><strong>Từ hồ thành đầm lầy.</strong> Các công ty đổ mọi thứ vào "data lake" trên Hadoop hay S3. Không có cấu trúc, chúng thành <strong>data swamp</strong>: không ai biết file nào là bản hiện hành. Bảng Hive còn làm tệ hơn khi lớn lên — một bảng chỉ là một thư mục, nên hai job ghi cùng lúc có thể để bảng ở trạng thái ghi dở, và liệt kê hàng nghìn partition trên object storage thì chậm. Job streaming đẻ ra <strong>hàng triệu file nhỏ</strong> khiến truy vấn nào cũng bò.</p><p><strong>Table format.</strong> Netflix bắt đầu <strong>Apache Iceberg</strong> năm 2017 để sửa đúng những vấn đề Hive họ gặp (sau trao cho Apache); Uber dựng <strong>Apache Hudi</strong> cho cập nhật gia tăng; Databricks mở mã <strong>Delta Lake</strong> năm 2019. Cả ba giữ một log metadata liệt kê chính xác các file của từng phiên bản bảng, nhờ đó có commit nguyên tử, snapshot và time travel ngay trên object storage thường. Năm 2021 bài báo "Lakehouse" (Armbrust và cộng sự, CIDR 2021) lập luận rằng nhờ vậy một nền tảng có thể thay cho sự chia đôi cũ giữa data lake (rẻ, linh hoạt) và data warehouse (tin cậy, SQL nhanh).</p>',
      neighbors: [
        { k: 'ClickHouse / kho dữ liệu', v: 'Một engine sở hữu cả lưu trữ lẫn tính toán, SQL rất nhanh. Lakehouse giữ file mở mà engine nào cũng đọc được (Spark, Trino, DuckDB).' },
        { k: 'Hadoop MapReduce', v: 'Tiền thân của Spark: cùng ý tưởng chia việc, nhưng ghi đĩa sau mỗi bước. Spark giữ dữ liệu trong bộ nhớ và có API phong phú hơn nhiều.' },
        { k: 'DuckDB / Polars', v: 'Engine một máy, thường nhanh hơn cả cụm với dữ liệu vừa một máy — Chương 10 so sánh công bằng.' },
        { k: 'Flink / Kafka Streams', v: 'Sinh ra để làm streaming trước tiên. Spark Structured Streaming xử lý luồng theo micro-batch; đủ tốt cho phần lớn việc nạp vào lakehouse.' },
      ],
      realWorld: [
        { name: 'Apache Spark', v: 'Engine mã nguồn mở ở trung tâm khoá này: Spark SQL, DataFrame, Structured Streaming.', src: 'https://spark.apache.org/' },
        { name: 'Netflix — Apache Iceberg', v: 'Sinh ra ở Netflix để thay bảng Hive trên S3, nay là dự án Apache có đặc tả table format công khai.', src: 'https://iceberg.apache.org/' },
        { name: 'Uber — Apache Hudi', v: 'Sinh ra ở Uber cho upsert và xử lý gia tăng trên data lake, nay là dự án Apache.', src: 'https://hudi.apache.org/' },
        { name: 'Delta Lake', v: 'Table format mã nguồn mở của Databricks, giao thức transaction log được công bố công khai.', src: 'https://delta.io/' },
      ],
      outcomes: [
        'Giải thích một job Spark chạy thế nào (driver, executor, DAG, stage, shuffle) và đọc Spark UI để tìm chỗ chậm.',
        'Viết pipeline bằng PySpark DataFrame và Spark SQL; xử lý data skew, shuffle lớn và lỗi tràn bộ nhớ.',
        'Viết Structured Streaming đọc Kafka ghi vào bảng lakehouse với bảo đảm đúng một lần.',
        'Vận hành Delta Lake và Iceberg: MERGE, time travel, compaction, expire snapshot, tiến hoá schema và partition.',
        'Thiết kế lakehouse bronze/silver/gold có CDC và SCD2, điều phối bằng DAG Airflow idempotent, và chạy Spark trên Kubernetes với S3/R2.',
      ],
      terms: [
        { k: 'Driver / executor', v: 'Tiến trình lập kế hoạch cho job, so với các tiến trình trên máy worker chạy task của nó.' },
        { k: 'Shuffle', v: 'Phân phối lại dữ liệu giữa các máy (cho join, group by) — thường là bước tốn kém nhất.' },
        { k: 'Table format', v: 'Delta Lake, Iceberg hay Hudi: tầng metadata biến một thư mục file Parquet thành bảng có giao dịch.' },
        { k: 'Time travel', v: 'Truy vấn bảng như nó từng là ở một snapshot hay phiên bản trước.' },
        { k: 'Medallion (bronze/silver/gold)', v: 'Các tầng thô → đã làm sạch → sẵn sàng cho nghiệp vụ của một lakehouse.' },
      ],
      summary: [
        'Spark chia việc cho nhiều máy như chia bài thi cho nhiều giám khảo; lakehouse là file mở cộng một sổ đăng ký nghiêm ngặt.',
        'GFS/MapReduce 2003–2004 → Hadoop 2006 → Spark 2009 (Apache cấp cao 2014) → Iceberg 2017, Delta 2019, Hudi → paper Lakehouse 2021.',
        'Table format ra đời từ nỗi đau thật: data swamp, bảng Hive hỏng khi ghi đồng thời, liệt kê chậm và file nhỏ.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — nghề nghiệp, lộ trình Data Engineer, và khi nào KHÔNG cần Spark.',
    },
  },
  'spark-lh-0-9-bat-dau-hoc-xong': {
    description: 'Học xong làm được gì (data engineer, data platform engineer, analytics engineer làm dữ liệu lớn), lộ trình postgresql → data-engineering → kafka → spark-lakehouse → mlops-llmops, vị trí trong chuỗi LabFlow, và vì sao dưới vài trăm GB thì DuckDB/ClickHouse/PostgreSQL thường đủ.',
    en: {
      lead: 'Part 1 told the story. This part is about decisions: what breaks in big-data platforms, the honest answer to "do I even need Spark?", the jobs this course feeds, and how to study a course this deep without drowning.',
      withoutIt: [
        { title: 'Millions of small files.', body: 'A streaming job writes a tiny file every few seconds. Months later, every query spends most of its time just opening files. Compaction and file sizing (Chapters 5–6) are routine maintenance, not an optimisation trick.' },
        { title: 'The skewed join.', body: 'One customer has a hundred times more rows than the rest; one task runs for an hour while hundreds finish in seconds, or the executor dies out of memory. Reading the Spark UI and fixing skew (Chapter 3) is the most asked Spark interview topic.' },
        { title: 'A runaway backfill.', body: 'Someone re-runs a year of an Airflow DAG that is not idempotent. Data is duplicated, the cloud bill spikes, and the gold tables are wrong. Idempotent DAGs, backfill discipline and DAG tests (Chapter 8) prevent it; Chapter 11 walks through these classic incidents.' },
      ],
      whenNot: '<p>This course says it plainly: <strong>below a few hundred gigabytes, you usually do not need a Spark cluster.</strong> DuckDB or Polars on one machine, ClickHouse, or even a well-indexed PostgreSQL will often be simpler, cheaper and faster. Do not build a cluster for a student project because it sounds impressive — reviewers and interviewers notice. Spark earns its place when data or computation truly exceeds one machine, when many teams share one open lakehouse, or when you need streaming and batch on the same tables. Chapter 10 ends with a decision table for exactly this choice.</p>',
      prereq: [
        { href: '/courses/data-engineering', title: 'Data Engineering', why: 'Required: this course continues from its Chapters 5 (lakes) and 7 (orchestration).' },
        { href: '/courses/docker', title: 'Docker', why: 'The lab is one Docker Compose file: Spark, MinIO, an Iceberg REST catalog, Kafka, Airflow, Jupyter.' },
        { href: '/courses/kafka', title: 'Apache Kafka', why: 'Before Chapter 4 (Structured Streaming from Kafka).' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Before Chapter 9 (Spark on Kubernetes).' },
        { href: '/courses/object-storage', title: 'Object Storage (Cloudflare R2)', why: 'S3-compatible storage under every lakehouse table.' },
      ],
      jobs: '<p>Roles: <strong>data engineer</strong> at companies with large data, <strong>data platform engineer</strong> (running the lakehouse, catalog and orchestration for many teams), and <strong>analytics engineer</strong> working on big tables. Interviews go deep on shuffle, skew, partitioning, memory and join strategies, then a data-platform system design ("design a lakehouse for a ride-hailing or e-commerce company") — Chapter 11 rehearses both.</p><p><strong>Your place in the LabFlow chain:</strong> you build the data foundation — sensor and booking data flowing into bronze, silver and gold tables. A Data Scientist (Statistics &amp; Data Science course) analyses the gold tables, and an AI Engineer (MLOps &amp; LLMOps course) trains and serves models on them. If your tables are wrong, everything downstream is wrong.</p>',
      roadmap: true,
      studyPlan: [
        'Path: PostgreSQL → Data Engineering → Apache Kafka → this course → (MLOps & LLMOps for ML data).',
        'Make sure your machine has 16 GB RAM or more for the lab; close other heavy apps while Spark runs.',
        'Open the Spark UI for every exercise. Predict how many stages and shuffles a query will have, then check.',
        'Keep one lakehouse growing through the course — the LabFlow capstone reuses everything from Chapters 4–9.',
        'When a chapter feels heavy, re-read its "why" lesson first: every feature here exists because of a real failure.',
      ],
      related: [
        { href: '/courses/statistics-data-science', title: 'Statistics & Data Science', why: 'Alongside: the analyst who will query your gold tables.' },
        { href: '/courses/mlops-llmops', title: 'MLOps & LLMOps', why: 'After: feature pipelines and model training on lakehouse data.' },
        { href: '/courses/distributed-systems', title: 'Distributed Systems', why: 'Alongside: the theory behind partitions, failures and exactly-once.' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Alongside: where Spark and Airflow run in production.' },
      ],
      projects: [
        'A lakehouse for LabFlow AI: sensor stream from Kafka, booking CDC from PostgreSQL, bronze/silver/gold in Iceberg, dashboards on gold (the capstone).',
        'A skew lab: generate a skewed dataset, show the slow join in the Spark UI, fix it three ways and compare.',
        'SCD2 customer history with MERGE in Delta Lake, plus time-travel queries to audit changes.',
        'A benchmark report: the same queries on Spark, DuckDB and Trino at three data sizes, with a recommendation.',
        'An Airflow pipeline with backfill, data-quality checks and alerts, fully tested before deployment.',
      ],
      summary: [
        'Classic failures — small files, skew, runaway backfills — are what this course trains you to prevent and fix.',
        'Below a few hundred GB, DuckDB/ClickHouse/PostgreSQL usually beat a Spark cluster; do not over-build.',
        'Data Engineering is required first; you build the foundation that analysts and AI engineers in the LabFlow chain depend on.',
      ],
      next: 'Lesson 0.1 — the lab: Docker Compose with Spark, MinIO, an Iceberg REST catalog, Kafka, Airflow and Jupyter.',
    },
    vi: {
      lead: 'Phần 1 kể câu chuyện. Phần này nói về quyết định: nền tảng dữ liệu lớn hay hỏng ở đâu, câu trả lời thật lòng cho "mình có cần Spark không?", khoá này dẫn tới nghề nào, và học một khoá sâu thế này sao cho không bị ngợp.',
      withoutIt: [
        { title: 'Hàng triệu file nhỏ.', body: 'Một job streaming ghi một file tí hon mỗi vài giây. Vài tháng sau, truy vấn nào cũng tốn phần lớn thời gian chỉ để mở file. Compaction và chọn cỡ file (Chương 5–6) là việc bảo trì thường xuyên, không phải mẹo tối ưu.' },
        { title: 'Join bị lệch (skew).', body: 'Một khách hàng có số dòng gấp trăm lần những người khác; một task chạy cả tiếng trong khi hàng trăm task khác xong trong vài giây, hoặc executor chết vì tràn bộ nhớ. Đọc Spark UI và xử lý skew (Chương 3) là chủ đề phỏng vấn Spark bị hỏi nhiều nhất.' },
        { title: 'Backfill mất kiểm soát.', body: 'Ai đó chạy lại cả năm của một DAG Airflow không idempotent. Dữ liệu bị nhân đôi, hoá đơn cloud vọt lên, và bảng gold sai. DAG idempotent, kỷ luật backfill và test DAG (Chương 8) ngăn được chuyện này; Chương 11 đi qua các sự cố kinh điển đó.' },
      ],
      whenNot: '<p>Khoá nói thẳng: <strong>dưới vài trăm gigabyte, bạn thường không cần cụm Spark.</strong> DuckDB hay Polars trên một máy, ClickHouse, hay thậm chí PostgreSQL đánh index tốt thường đơn giản hơn, rẻ hơn và nhanh hơn. Đừng dựng cả cụm cho đồ án sinh viên chỉ vì nghe cho oai — người chấm và người phỏng vấn đều nhận ra. Spark xứng đáng khi dữ liệu hoặc khối tính toán thật sự vượt một máy, khi nhiều đội dùng chung một lakehouse mở, hoặc khi cần streaming và batch trên cùng các bảng. Chương 10 kết thúc bằng một bảng quyết định cho đúng lựa chọn này.</p>',
      prereq: [
        { href: '/courses/data-engineering', title: 'Data Engineering', why: 'Bắt buộc: khoá này đi tiếp từ Chương 5 (data lake) và Chương 7 (điều phối) của nó.' },
        { href: '/courses/docker', title: 'Docker', why: 'Lab là một file Docker Compose: Spark, MinIO, Iceberg REST catalog, Kafka, Airflow, Jupyter.' },
        { href: '/courses/kafka', title: 'Apache Kafka', why: 'Trước Chương 4 (Structured Streaming đọc từ Kafka).' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Trước Chương 9 (Spark trên Kubernetes).' },
        { href: '/courses/object-storage', title: 'Object Storage (Cloudflare R2)', why: 'Lưu trữ tương thích S3 nằm dưới mọi bảng lakehouse.' },
      ],
      jobs: '<p>Vị trí: <strong>data engineer</strong> ở công ty có dữ liệu lớn, <strong>data platform engineer</strong> (vận hành lakehouse, catalog và điều phối cho nhiều đội), và <strong>analytics engineer</strong> làm việc với bảng lớn. Phỏng vấn đào sâu shuffle, skew, partition, bộ nhớ và chiến lược join, rồi tới System Design cho nền tảng dữ liệu ("thiết kế lakehouse cho công ty gọi xe hay thương mại điện tử") — Chương 11 luyện cả hai.</p><p><strong>Vị trí của bạn trong chuỗi LabFlow:</strong> bạn dựng nền dữ liệu — dữ liệu cảm biến và đặt thiết bị chảy vào các bảng bronze, silver, gold. Data Scientist (khoá Statistics &amp; Data Science) phân tích bảng gold, và AI Engineer (khoá MLOps &amp; LLMOps) huấn luyện và phục vụ mô hình trên đó. Bảng của bạn sai thì mọi thứ phía sau đều sai.</p>',
      roadmap: true,
      studyPlan: [
        'Lộ trình: PostgreSQL → Data Engineering → Apache Kafka → khoá này → (MLOps & LLMOps cho dữ liệu ML).',
        'Bảo đảm máy có từ 16 GB RAM để chạy lab; tắt các ứng dụng nặng khác khi Spark chạy.',
        'Mở Spark UI ở mọi bài tập. Đoán trước câu truy vấn có bao nhiêu stage và shuffle, rồi kiểm lại.',
        'Nuôi một lakehouse lớn dần suốt khoá — dự án cuối LabFlow dùng lại mọi thứ từ Chương 4–9.',
        'Khi một chương thấy nặng, đọc lại bài "vì sao" của nó trước: tính năng nào ở đây cũng tồn tại vì một thất bại thật.',
      ],
      related: [
        { href: '/courses/statistics-data-science', title: 'Statistics & Data Science', why: 'Học kèm: người phân tích sẽ truy vấn bảng gold của bạn.' },
        { href: '/courses/mlops-llmops', title: 'MLOps & LLMOps', why: 'Học sau: pipeline đặc trưng và huấn luyện mô hình trên dữ liệu lakehouse.' },
        { href: '/courses/distributed-systems', title: 'Distributed Systems', why: 'Học kèm: lý thuyết đằng sau partition, lỗi và đúng-một-lần.' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Học kèm: nơi Spark và Airflow chạy trên production.' },
      ],
      projects: [
        'Lakehouse cho LabFlow AI: luồng cảm biến từ Kafka, CDC đặt thiết bị từ PostgreSQL, bronze/silver/gold bằng Iceberg, dashboard trên gold (dự án cuối khoá).',
        'Lab về skew: sinh bộ dữ liệu lệch, chỉ ra join chậm trong Spark UI, sửa theo ba cách và so sánh.',
        'Lịch sử khách hàng SCD2 bằng MERGE trong Delta Lake, kèm truy vấn time travel để kiểm toán thay đổi.',
        'Báo cáo benchmark: cùng bộ truy vấn trên Spark, DuckDB và Trino ở ba cỡ dữ liệu, kèm khuyến nghị.',
        'Pipeline Airflow có backfill, kiểm chất lượng dữ liệu và cảnh báo, test đầy đủ trước khi deploy.',
      ],
      summary: [
        'Các thất bại kinh điển — file nhỏ, skew, backfill mất kiểm soát — là thứ khoá này luyện bạn phòng và sửa.',
        'Dưới vài trăm GB, DuckDB/ClickHouse/PostgreSQL thường thắng cụm Spark; đừng dựng quá tay.',
        'Phải học Data Engineering trước; bạn dựng nền móng mà analyst và AI engineer trong chuỗi LabFlow phụ thuộc vào.',
      ],
      next: 'Bài 0.1 — phòng lab: Docker Compose gồm Spark, MinIO, Iceberg REST catalog, Kafka, Airflow và Jupyter.',
    },
  },
};
