/**
 * RAG & Vector Search: đề PT3. Soạn 25/12/2026 từ bài học của khoá (chương 9 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/RAG-VECTOR-SEARCH-PT3.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "rag-vector-search",
 "ten": [
  "RAG & Vector Search",
  "RAG và tìm kiếm vector"
 ],
 "ngon": "python",
 "may": [
  "Python 3.10 or newer, standard library only, no API key",
  "Python 3.10 trở lên, chỉ thư viện chuẩn, không cần khoá API"
 ],
 "duoi": ".py",
 "lenh": "python Q1.py",
 "loai": "PT",
 "thuTu": 3,
 "ma": "PT3",
 "tu": 9,
 "den": 12,
 "tenEn": "Production RAG: Operations, Real Data, Security, and Advanced Retrieval",
 "tenVi": "RAG ở production: Vận hành, dữ liệu thật, bảo mật và tìm kiếm nâng cao",
 "moTaEn": "Covers production upkeep (incremental indexing, deletion, monitoring, caching costs), onboarding and evaluating a real document set, security (access control, poisoning, personal data), and advanced retrieval patterns (query rewriting, bounded tool loops, long context, and held-out evaluation).",
 "moTaVi": "Bao gồm vận hành ở production (đánh index tăng dần, xoá dữ liệu, giám sát, chi phí bộ nhớ đệm), đưa vào và đánh giá tập tài liệu thật, bảo mật (phân quyền, đầu độc kho, dữ liệu cá nhân), cùng các kỹ thuật nâng cao (viết lại câu hỏi, vòng lặp công cụ, ngữ cảnh dài và mở ngăn kéo cuối khoá).",
 "cau": [
  {
   "ch": 9,
   "nguon": "rag-9-1-incremental-index",
   "en": "<p>During a blue-green embedding model swap on <code>pieces</code>, you backfill the new <code>next</code> column for all 500 chunks while daytime workers continue saving edits by deleting and re-inserting each edited rule's rows in <code>pieces</code> (writing only <code>text</code> and <code>embedding</code>, not <code>next</code>). Then you run the following transaction without locking the table or re-running <code>fill()</code>:</p><pre><code>BEGIN;\nALTER TABLE pieces RENAME embedding TO previous;\nALTER TABLE pieces RENAME next TO embedding;\nCOMMIT;</code></pre><p>One HR rule was edited and saved right after your backfill finished. What happens after the swap?</p>",
   "vi": "<p>Khi đổi mô hình embedding kiểu blue-green trên bảng <code>pieces</code>, bạn điền xong cột <code>next</code> cho cả 500 mẩu trong khi các worker ban ngày vẫn tiếp tục lưu sửa đổi bằng cách xoá các dòng cũ của quy định trong <code>pieces</code> rồi chèn dòng mới (chỉ ghi <code>text</code> và <code>embedding</code>, không ghi <code>next</code>). Sau đó bạn chạy giao dịch sau mà không khoá bảng hay chạy lại <code>fill()</code>:</p><pre><code>BEGIN;\nALTER TABLE pieces RENAME embedding TO previous;\nALTER TABLE pieces RENAME next TO embedding;\nCOMMIT;</code></pre><p>Có một quy định nhân sự vừa được sửa và lưu ngay sau khi bạn điền xong. Chuyện gì xảy ra sau khi tráo cột?</p>",
   "pa": [
    [
     "Its new <code>embedding</code> is <code>NULL</code>, so that edited rule silently disappears from vector search.",
     "Cột <code>embedding</code> mới của quy định đó bị <code>NULL</code> nên nó lặng lẽ biến mất khỏi kết quả tìm vector."
    ],
    [
     "PostgreSQL copies the old vector into <code>next</code> on <code>RENAME</code>, mixing both models in one column.",
     "PostgreSQL tự chép vector cũ sang <code>next</code> khi chạy <code>RENAME</code>, làm trộn vector của hai mô hình trong cùng cột."
    ],
    [
     "The <code>RENAME</code> statement blocks until every worker writes to <code>next</code>, so no vectors are left empty.",
     "Lệnh <code>RENAME</code> tự chờ mọi worker ghi xong vào cột <code>next</code> nên sẽ không có mẩu nào bị trống vector."
    ],
    [
     "The swap raises a constraint error automatically because PostgreSQL rejects renaming a column that has <code>NULL</code>s.",
     "Lệnh tráo cột tự báo lỗi ràng buộc vì PostgreSQL không cho đổi tên cột đang có ô chứa giá trị <code>NULL</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Daytime workers delete and re-insert an edited rule's rows writing only <code>text</code> and <code>embedding</code>, so <code>next</code> defaults to <code>NULL</code> on any newly saved row. Without locking the table, running a final <code>fill()</code>, and enforcing <code>SET NOT NULL</code> before renaming, those recently edited rows remain <code>NULL</code> and are skipped by vector search. PostgreSQL does not reject renaming nullable columns on its own, nor does it copy values between columns.",
   "gtVi": "Các worker ban ngày xoá dòng cũ rồi chèn dòng mới chỉ ghi <code>text</code> và <code>embedding</code> nên cột <code>next</code> của mọi dòng vừa lưu sẽ là <code>NULL</code>. Nếu không khoá bảng, điền nốt bằng <code>fill()</code> và kiểm bằng <code>SET NOT NULL</code> trước khi đổi tên, đúng các quy định vừa sửa sẽ lặng lẽ biến mất khỏi khâu tìm. PostgreSQL không tự cấm đổi tên cột có <code>NULL</code> và cũng không tự chép dữ liệu giữa hai cột."
  },
  {
   "ch": 9,
   "nguon": "rag-9-1-incremental-index",
   "en": "<p>An HR script overwrites <code>handbook/leave.md</code> in place over a slow network share and immediately queues it with <code>want()</code>. The file normally has 8 rules. When the worker reads it mid-copy, rules 1 through 7 are intact and rule 8 has its heading written, but its last sentence is cut off mid-word. Your worker runs this guard:</p><pre><code>if missing := mine - {p.id for p in found}:\n    raise ValueError(f\"{len(missing)} rules would vanish\")</code></pre><p>What happens, and how should the writer prevent this?</p>",
   "vi": "<p>Một script bên nhân sự ghi đè trực tiếp tệp <code>handbook/leave.md</code> qua ổ mạng chậm rồi gọi ngay <code>want()</code>. Tệp vốn có 8 quy định; lúc worker đọc giữa chừng, 7 quy định đầu còn nguyên còn quy định số 8 đã có tiêu đề nhưng bị cụt giữa câu cuối. Worker có đoạn kiểm sau:</p><pre><code>if missing := mine - {p.id for p in found}:\n    raise ValueError(f\"{len(missing)} rules would vanish\")</code></pre><p>Chuyện gì xảy ra, và bên ghi tệp nên phòng tránh thế nào?</p>",
   "pa": [
    [
     "The truncated rule 8 passes the ID check and gets indexed; write to a temp file, rename it once complete, then call <code>want()</code>.",
     "Quy định 8 bị cụt vẫn qua cửa kiểm mã và được lập chỉ mục; hãy ghi sang tệp tạm, đổi tên khi xong rồi mới gọi <code>want()</code>."
    ],
    [
     "The worker raises <code>ValueError</code> because rule 8's fingerprint changed, rolling back the file; retry with a longer backoff delay.",
     "Worker ném <code>ValueError</code> vì dấu vân tay của quy định 8 khác bản cũ và hoàn tác tệp; chỉ cần tăng thời gian chờ thử lại."
    ],
    [
     "<code>FOR UPDATE SKIP LOCKED</code> detects that the file is still open on disk and pauses the job until the network write finishes.",
     "<code>FOR UPDATE SKIP LOCKED</code> nhận ra tệp trên đĩa đang mở để ghi nên tự hoãn việc cho tới khi chép xong qua mạng."
    ],
    [
     "Only rules 1 through 7 are updated while the previous full version of rule 8 stays intact until the nightly sync replaces it.",
     "Chỉ 7 quy định đầu được cập nhật còn bản đầy đủ cũ của quy định 8 được giữ nguyên cho tới khi lượt chạy đêm thay thế."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because rule 8's heading and ID are already present, <code>mine - {p.id for p in found}</code> is empty and the missing-ID guard does not catch a mid-sentence truncation. Writing to a temporary filename and atomically renaming once complete before calling <code>want()</code> prevents readers from seeing half-written files. <code>SKIP LOCKED</code> only locks rows in PostgreSQL, not OS file handles, and a changed fingerprint is treated as a normal edit rather than an error.",
   "gtVi": "Vì tiêu đề và mã của quy định 8 đã có mặt nên tập <code>mine - {p.id for p in found}</code> rỗng, chốt chặn thiếu mã không bắt được kiểu cụt giữa câu. Cách tránh là ghi sang tên tệp tạm, đủ nội dung mới đổi tên sang tệp chính rồi lúc đó mới gọi <code>want()</code>. <code>SKIP LOCKED</code> chỉ khoá dòng trong PostgreSQL chứ không biết trạng thái tệp trên đĩa, còn dấu vân tay đổi là tín hiệu bình thường để cập nhật."
  },
  {
   "ch": 9,
   "nguon": "rag-9-2-xoa-du-lieu",
   "en": "<p>After an employee exercises their right to erasure, you remove their disciplinary file, re-run <code>sync.py</code> so <code>SELECT</code> returns zero matching rows, and run a standard <code>VACUUM pieces</code> during work hours. When an auditor scans PostgreSQL's raw relation files on disk, the employee's name still appears in the index file. Why, and what resolves it?</p>",
   "vi": "<p>Sau khi một nhân viên yêu cầu xoá dữ liệu cá nhân, bạn xoá tệp kỷ luật, chạy lại <code>sync.py</code> để <code>SELECT</code> trả về 0 dòng, rồi chạy lệnh <code>VACUUM pieces</code> thông thường trong giờ làm việc. Khi kiểm toán quét tệp nhị phân thô của PostgreSQL trên đĩa, tên người đó vẫn còn trong tệp chỉ mục. Vì sao, và xử lý thế nào?</p>",
   "pa": [
    [
     "Standard <code>VACUUM</code> only marks dead space reusable; run <code>VACUUM FULL</code> at night to rewrite both table and indexes.",
     "<code>VACUUM</code> thường chỉ đánh dấu chỗ trống để dùng lại; cần chạy <code>VACUUM FULL</code> ban đêm để viết lại cả bảng lẫn chỉ mục."
    ],
    [
     "Standard <code>VACUUM</code> skips tables containing a <code>vector</code> column; drop the HNSW index before deleting rows and rebuild it.",
     "<code>VACUUM</code> thường bỏ qua bảng có cột <code>vector</code>; cần xoá chỉ mục HNSW trước khi chạy lệnh xoá dòng rồi dựng lại."
    ],
    [
     "Deleted tuples remain in relation files until <code>CHECKPOINT</code> flushes buffers; run <code>CHECKPOINT</code> to zero out old pages.",
     "Dòng đã xoá còn nằm trong tệp bảng tới khi <code>CHECKPOINT</code> xả bộ đệm; chạy <code>CHECKPOINT</code> sẽ xoá sạch trang cũ trên đĩa."
    ],
    [
     "<code>ON DELETE CASCADE</code> removes rows from <code>passages</code> first and defers purging <code>pieces</code> until the next <code>ANALYZE</code>.",
     "<code>ON DELETE CASCADE</code> chỉ xoá dòng trong <code>passages</code> trước và hoãn dọn bảng <code>pieces</code> tới lần chạy <code>ANALYZE</code> kế tiếp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In PostgreSQL, <code>DELETE</code> marks tuples dead and plain <code>VACUUM</code> marks space reusable without overwriting bytes in free space or rewriting index files. <code>VACUUM FULL</code> rewrites the table and all its indexes from scratch (taking an exclusive lock, so it belongs in a nightly maintenance window). Running <code>CHECKPOINT</code> only flushes dirty buffers to disk and actually makes dead bytes visible in raw files rather than erasing them.",
   "gtVi": "Trong PostgreSQL, <code>DELETE</code> chỉ đánh dấu dòng đã chết và <code>VACUUM</code> thường chỉ đánh dấu khoảng trống dùng lại được nên chữ cũ vẫn còn trong khoảng trống và chỉ mục. <code>VACUUM FULL</code> viết lại cả bảng lẫn các chỉ mục (có khoá bảng nên chạy ban đêm). <code>CHECKPOINT</code> chỉ đẩy trang bẩn từ bộ nhớ xuống đĩa chứ không xoá dữ liệu đã chết."
  },
  {
   "ch": 9,
   "nguon": "rag-9-3-giam-sat",
   "en": "<p>Your monitoring table <code>asked</code> stores <code>at</code>, <code>outcome</code>, <code>dropped</code>, <code>quoted</code> (rule IDs), and step latencies, without logging the user ID or question text. A teammate proposes changing <code>at</code> from <code>date_trunc('hour', now())</code> to exact second-level <code>now()</code> to make Grafana latency charts smoother. What privacy risk does this create?</p>",
   "vi": "<p>Bảng giám sát <code>asked</code> lưu <code>at</code>, <code>outcome</code>, <code>dropped</code>, <code>quoted</code> (mã quy định) và thời gian từng bước, không lưu mã người dùng hay câu hỏi. Một đồng nghiệp đề xuất đổi <code>at</code> từ <code>date_trunc('hour', now())</code> sang <code>now()</code> tới từng giây để biểu đồ độ trễ mượt hơn. Việc này tạo ra rủi ro riêng tư nào?</p>",
   "pa": [
    [
     "Correlating an exact timestamp and a sensitive cited rule against web server access logs can identify who asked the question.",
     "Đối chiếu mốc giờ tới từng giây cùng mã quy định nhạy cảm với nhật ký máy chủ web có thể lộ ra đích danh ai đã hỏi."
    ],
    [
     "Exact timestamps store the browser's local time zone inside <code>timestamptz</code>, exposing which branch office sent the query.",
     "Mốc giờ tới từng giây lưu kèm múi giờ máy khách trong cột <code>timestamptz</code>, làm lộ nhân viên đang ngồi ở chi nhánh nào."
    ],
    [
     "Replacing <code>date_trunc</code> with <code>now()</code> disables B-tree index scans on <code>asked_at</code> and exposes row IDs in error logs.",
     "Thay <code>date_trunc</code> bằng <code>now()</code> làm hỏng chỉ mục B-tree trên <code>asked_at</code> và để lộ mã dòng trong nhật ký báo lỗi."
    ],
    [
     "Per-second timestamps prevent grouping outcomes by day in the morning report, causing the 28-day baseline to overcount silent replies.",
     "Mốc giờ từng giây khiến bản tin sáng không gom được theo ngày, làm đường cơ sở 28 ngày đếm thừa số câu trợ lý im lặng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Even without names or question text, an entry like \"maternity rule cited at 10:32:14\" joined with standard web server access logs immediately points to a specific employee—and health/pregnancy status is sensitive personal data. Truncating <code>at</code> to the whole hour reduces that joinability. <code>timestamptz</code> stores UTC instants rather than client time zones, and B-tree indexes work fine on exact timestamps.",
   "gtVi": "Dù không ghi tên hay câu hỏi, một dòng kiểu trích quy định thai sản lúc 10:32:14 đặt cạnh nhật ký truy cập máy chủ web là lần ra ngay tên người hỏi, mà thông tin sức khoẻ/thai sản là dữ liệu nhạy cảm. Làm tròn <code>at</code> về giờ chẵn giúp giảm hẳn khả năng đối chiếu này. Cột <code>timestamptz</code> lưu mốc UTC chứ không giữ múi giờ trình duyệt, và chỉ mục B-tree vẫn chạy bình thường."
  },
  {
   "ch": 9,
   "nguon": "rag-9-4-chi-phi-quy-mo",
   "en": "<p>A developer adds an exact-match <code>answer_cache</code> in front of an assistant that logs metrics via <code>Watched</code>. They wire it as <code>Cached(db, Watched(db, assistant))</code> (cache outside, logger inside) and build the cache key from <code>[normalized_question, role, day, corpus_version]</code>, omitting the <code>SYSTEM</code> prompt string. Which TWO issues will happen? (Choose TWO)</p>",
   "vi": "<p>Một lập trình viên gắn bộ nhớ đệm khớp chính xác <code>answer_cache</code> trước trợ lý vốn đang ghi số liệu qua <code>Watched</code>. Họ bọc theo thứ tự <code>Cached(db, Watched(db, assistant))</code> (bộ nhớ đệm ở ngoài, bộ ghi nhật ký ở trong) và tạo khoá từ <code>[normalized_question, role, day, corpus_version]</code>, bỏ qua chuỗi lời dặn <code>SYSTEM</code>. HAI vấn đề nào sẽ xảy ra? (Chọn HAI)</p>",
   "pa": [
    [
     "The most frequently asked questions disappear from the <code>asked</code> monitoring metrics because cache hits bypass <code>Watched</code>.",
     "Những câu hay được hỏi nhất biến mất khỏi bảng số liệu <code>asked</code> vì lượt trúng bộ nhớ đệm trả về trước khi tới <code>Watched</code>."
    ],
    [
     "After you edit the system prompt to fix a bad answer and re-test the same question, the cache keeps returning the old wrong reply.",
     "Khi bạn sửa lời dặn hệ thống để chữa câu trả lời sai rồi thử lại đúng câu đó, bộ nhớ đệm vẫn trả câu sai cũ và che mất bản sửa."
    ],
    [
     "A driver asking about manager salaries receives a cached HR reply because <code>SYSTEM</code> is required to separate access roles.",
     "Tài xế hỏi mức lương quản lý sẽ nhận câu trả lời lưu sẵn của phòng nhân sự vì cần có <code>SYSTEM</code> mới tách được quyền xem."
    ],
    [
     "Temporary LLM server failures (<code>BROKEN</code>) are permanently cached whenever <code>Watched</code> catches an upstream timeout.",
     "Lỗi tạm thời từ máy chủ mô hình (<code>BROKEN</code>) bị lưu vĩnh viễn vào bộ nhớ đệm mỗi khi <code>Watched</code> bắt được lỗi quá giờ."
    ],
    [
     "Editing a handbook rule serves stale cached answers until midnight because <code>corpus_version</code> only updates on a new calendar day.",
     "Sửa một quy định trong sổ tay vẫn trả câu cũ tới hết ngày vì <code>corpus_version</code> chỉ đổi khi sang ngày dương lịch mới."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Wrapping <code>Cached</code> outside <code>Watched</code> means every cache hit returns early and is never recorded in <code>asked</code>, blinding your monitoring to the highest-traffic queries; <code>Watched</code> must sit outside <code>Cached</code>. Omitting <code>SYSTEM</code> from the cache key means prompt edits do not invalidate prior entries, making a fix look broken during testing. Role isolation is already covered because <code>role</code> is in the key, and <code>corpus_version</code> hashes current fingerprints directly from <code>passages</code>.",
   "gtVi": "Đặt <code>Cached</code> ngoài <code>Watched</code> khiến các lượt trúng bộ nhớ đệm trả về ngay mà không ghi vào bảng <code>asked</code>, làm những câu hỏi phổ biến nhất biến mất khỏi số liệu giám sát; phải đặt <code>Watched</code> ở ngoài. Bỏ <code>SYSTEM</code> khỏi khoá khiến việc sửa prompt không làm cũ bản lưu sẵn, dễ gây hiểu nhầm rằng bản sửa không ăn. Vai đã có trong khoá nên không lộ chéo giữa tài xế và nhân sự, còn <code>corpus_version</code> băm trực tiếp dấu vân tay hiện tại của bảng <code>passages</code>."
  },
  {
   "ch": 9,
   "nguon": "rag-9-5-lab",
   "en": "<p>Your handbook folder contains 56 rules across 8 files, and <code>sync.py</code> already refuses to delete anything if more than 10% of all rules disappear at once. One evening, a broken export script drops 3 of the 6 rules in <code>handbook/leave.md</code>. Why does <code>night.py</code> wrap readers with an extra per-file <code>careful()</code> check on top of that 10% cap?</p>",
   "vi": "<p>Thư mục sổ tay có 56 quy định chia ở 8 tệp, và <code>sync.py</code> vốn đã có chốt chặn không xoá gì nếu hơn 10% tổng số quy định biến mất cùng lúc. Một buổi tối, script xuất tệp bị lỗi làm mất 3 trên 6 quy định của <code>handbook/leave.md</code>. Vì sao <code>night.py</code> cần thêm bước kiểm <code>careful()</code> theo từng tệp bên cạnh chốt chặn 10% đó?</p>",
   "pa": [
    [
     "Losing 3 of 56 rules is below the 10% cap, so <code>sync.py</code> would delete half of <code>leave.md</code> without <code>may_lose</code>.",
     "Mất 3 trên 56 quy định nhỏ hơn ngưỡng 10% nên <code>sync.py</code> sẽ tự xoá nửa tệp <code>leave.md</code> nếu không chặn và đòi <code>may_lose</code>."
    ],
    [
     "The 10% cap only counts removed files and ignores edits inside existing Markdown files, so deletions inside <code>leave.md</code> bypass it.",
     "Ngưỡng 10% chỉ đếm tệp bị xoá hẳn và bỏ qua chỉnh sửa trong tệp Markdown còn lại, nên mất quy định trong <code>leave.md</code> lọt qua."
    ],
    [
     "<code>sync.py</code> deletes rows before calling readers, so <code>careful()</code> backs up old rules into <code>runs</code> first.",
     "<code>sync.py</code> xoá dòng trước khi gọi hàm đọc, nên cần <code>careful()</code> sao lưu quy định cũ sang <code>runs</code>."
    ],
    [
     "PostgreSQL advisory locks block <code>sync.py</code> from deleting rules while workers run, so <code>careful()</code> releases them.",
     "Khoá advisory của PostgreSQL chặn <code>sync.py</code> xoá khi có worker, nên <code>careful()</code> gỡ khoá cho tệp duyệt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A folder-level 10% guard allows 5 of 56 rules to vanish without triggering—enough to wipe out half of a single critical file like <code>leave.md</code>. Since expired policies should stay in the database with <code>valid_to</code> rather than vanish, any missing rule in an existing file is treated as an error by <code>careful()</code> until a human explicitly approves it via <code>may_lose</code>. The folder guard does count missing rules inside existing files, just against the much larger total.",
   "gtVi": "Chốt chặn 10% tính trên cả thư mục vẫn cho phép mất tới 5 trên 56 quy định, đủ để xoá sạch một nửa một tệp quan trọng như <code>leave.md</code>. Vì quy định hết hạn vẫn ở lại kho với cột <code>valid_to</code>, mọi quy định đột ngột biến mất khỏi tệp cũ đều bị <code>careful()</code> chặn lại cho tới khi có người xem và chạy kèm <code>may_lose</code>. Chốt chặn thư mục vẫn đếm quy định mất bên trong tệp, chỉ là mẫu số quá lớn."
  },
  {
   "ch": 10,
   "nguon": "rag-10-1-chon-du-lieu",
   "en": "<p>You strip running page headers from a 141-article law PDF using:</p><pre><code>HEADER = re.compile(\n    r\"^\\s*(\\d+\\s+)?OFFICIAL GAZETTE/No\\. [\\d +]+/Date [\\d-]+(\\s+\\d+)?\\s*\"\n)\ntext = \"\\n\".join(HEADER.sub(\"\", page) for page in pages)</code></pre><p>Your parser extracts all 141 articles and zero headers remain, yet an invariant check reports missing clause numbers (turning <code>2. Employees...</code> into <code>. Employees...</code>) in 11 articles. What caused this, and how do you fix it?</p>",
   "vi": "<p>Bạn bỏ dòng đầu trang khỏi tệp PDF bộ luật 141 điều bằng đoạn mã:</p><pre><code>HEADER = re.compile(\n    r\"^\\s*(\\d+\\s+)?OFFICIAL GAZETTE/No\\. [\\d +]+/Date [\\d-]+(\\s+\\d+)?\\s*\"\n)\ntext = \"\\n\".join(HEADER.sub(\"\", page) for page in pages)</code></pre><p>Chương trình tách đủ 141 điều và không còn dòng đầu trang nào, nhưng phép kiểm bất biến báo thủng số khoản (biến <code>2. Employees...</code> thành <code>. Employees...</code>) ở 11 điều. Nguyên nhân và cách sửa là gì?</p>",
   "pa": [
    [
     "<code>(\\s+\\d+)?</code> matches across a newline and eats the next clause number; use <code>(?:[ \\t]+\\d+)?</code> instead.",
     "<code>(\\s+\\d+)?</code> khớp qua dấu xuống dòng và ăn số khoản kế; đổi sang <code>(?:[ \\t]+\\d+)?</code>."
    ],
    [
     "<code>^\\s*</code> anchors only the full string without <code>re.MULTILINE</code>; add it to keep clause numbers.",
     "<code>^\\s*</code> chỉ neo đầu chuỗi khi thiếu <code>re.MULTILINE</code>; thêm cờ này sẽ giữ số khoản."
    ],
    [
     "<code>[\\d +]+</code> is greedy and consumes the date and clause digit; change it to <code>[\\d +]+?</code>.",
     "<code>[\\d +]+</code> khớp tham lam nên nuốt phần ngày và số khoản; đổi sang <code>[\\d +]+?</code>."
    ],
    [
     "<code>HEADER.sub()</code> strips every match on the page; pass <code>count=1</code> so clause numbers stay.",
     "<code>HEADER.sub()</code> xoá mọi chỗ khớp trên trang; truyền <code>count=1</code> để giữ lại số khoản."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Python regex, <code>\\s</code> matches newlines as well as spaces. When a page header has no page number on its own line, <code>(\\s+\\d+)?</code> crosses the newline and consumes the leading digit of <code>2. Employees...</code>, leaving <code>. Employees...</code>. Restricting that group to horizontal whitespace <code>[ \\t]+</code> fixes the bug; <code>count=1</code> would not help because the regex is already anchored with <code>^</code> and runs once per page.",
   "gtVi": "Trong regex Python, <code>\\s</code> khớp cả ký tự xuống dòng. Khi dòng đầu trang không có số trang ở bên phải, cụm <code>(\\s+\\d+)?</code> nhảy qua dấu xuống dòng và nuốt luôn chữ số đầu của dòng <code>2. Employees...</code>, để lại <code>. Employees...</code>. Đổi sang chỉ khớp khoảng trắng ngang <code>[ \\t]+</code> sẽ sửa dứt điểm; truyền <code>count=1</code> không giải quyết được vì mẫu vốn đã neo <code>^</code> và chạy từng trang một."
  },
  {
   "ch": 10,
   "nguon": "rag-10-1-chon-du-lieu",
   "en": "<p>When applying statutory amendments in chronological order to produce dated versions of an article, the loader runs:</p><pre><code>for c in sorted(later, key=lambda c: c.since):\n    last = result[max(result)]\n    if last.count(c.before) != 1:\n        raise ValueError(f\"article {c.article}: not matched uniquely\")\n    result[c.since] = last.replace(c.before, c.now)</code></pre><p>Why does it fail when <code>last.count(c.before) != 1</code> instead of calling <code>last.replace(c.before, c.now, 1)</code> directly?</p>",
   "vi": "<p>Khi áp các sửa đổi luật theo thứ tự ngày để dựng từng phiên bản của một điều luật, chương trình nạp chạy đoạn mã:</p><pre><code>for c in sorted(later, key=lambda c: c.since):\n    last = result[max(result)]\n    if last.count(c.before) != 1:\n        raise ValueError(f\"article {c.article}: not matched uniquely\")\n    result[c.since] = last.replace(c.before, c.now)</code></pre><p>Vì sao đoạn mã dừng ngay khi <code>last.count(c.before) != 1</code> thay vì gọi thẳng <code>last.replace(c.before, c.now, 1)</code>?</p>",
   "pa": [
    [
     "Zero matches mean the wrong base text, and multiple matches mean <code>replace(..., 1)</code> could patch the wrong clause.",
     "0 chỗ khớp là sai bản gốc, còn nhiều chỗ khớp thì <code>replace(..., 1)</code> dễ sửa nhầm khoản khác."
    ],
    [
     "Calling <code>str.replace</code> without <code>count</code> mutates earlier entries in <code>result</code>.",
     "Gọi <code>str.replace</code> không kiểm <code>count</code> sẽ sửa đè các bản cũ trong <code>result</code>."
    ],
    [
     "Python's <code>str.replace</code> raises <code>KeyError</code> if <code>old</code> is missing, hiding the article ID.",
     "Hàm <code>str.replace</code> ném <code>KeyError</code> khi thiếu <code>old</code>, giấu mất mã điều luật lỗi."
    ],
    [
     "One match ensures the amended article keeps the same token count so chunks need no re-embedding.",
     "Khớp đúng một lần giúp điều luật giữ nguyên số token để khỏi tính lại vector các mẩu cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Calling <code>replace(..., 1)</code> silently returns the unchanged string when <code>c.before</code> is absent (hiding a wrong base PDF or OCR drift) and blindly edits only the first occurrence when a phrase appears twice. Requiring <code>count == 1</code> turns both silent corruptions into an explicit build failure. Python strings are immutable, so <code>replace</code> never mutates earlier entries in <code>result</code> and never raises <code>KeyError</code>.",
   "gtVi": "Gọi thẳng <code>replace(..., 1)</code> sẽ âm thầm giữ nguyên văn bản nếu <code>c.before</code> không tồn tại (che mất lỗi sai bản PDF gốc) và sửa mù chỉ chỗ đầu tiên nếu cụm chữ xuất hiện hai lần. Kiểm <code>count == 1</code> biến hai lỗi âm thầm đó thành lỗi dừng rõ ràng. Chuỗi trong Python bất biến nên <code>replace</code> không bao giờ làm hỏng phần tử cũ trong <code>result</code> và cũng không ném <code>KeyError</code>."
  },
  {
   "ch": 10,
   "nguon": "rag-10-2-dung-pipeline",
   "en": "<p>You need to add a 144-article Social Insurance Law to your company's HR assistant, which already serves the Labor Code and employee handbook. A teammate suggests deploying a separate \"Ask Insurance\" assistant so the new articles cannot crowd out the top-10 retrieval candidates of existing handbook queries. What is the main drawback of splitting by topic, and what should you do instead?</p>",
   "vi": "<p>Bạn cần thêm Luật Bảo hiểm xã hội 144 điều vào trợ lý nhân sự vốn đang có Bộ luật Lao động và sổ tay nhân viên. Một đồng nghiệp đề xuất dựng riêng trợ lý thứ hai tên \"Hỏi Bảo Hiểm\" để các điều mới không giành chỗ trong top 10 ứng viên của các câu hỏi cũ. Hạn chế chính của việc tách theo chủ đề là gì, và nên làm cách nào?</p>",
   "pa": [
    [
     "Users must guess which bot to ask and sick-leave questions need both sources; keep one store and run retrieval regression checks.",
     "Nhân viên phải đoán hỏi trợ lý nào trong khi câu nghỉ ốm cần cả hai nguồn; giữ một kho và kiểm hồi quy bộ câu cũ."
    ],
    [
     "PostgreSQL allows only one HNSW index per database, so both laws must share <code>passages</code> to preserve recall.",
     "PostgreSQL chỉ cho một chỉ mục HNSW mỗi cơ sở dữ liệu, nên hai bộ luật phải ở chung bảng <code>passages</code>."
    ],
    [
     "Two assistants force the embedding model to encode every query twice in parallel, doubling the monthly API bill.",
     "Hai trợ lý buộc mô hình embedding mã hoá mỗi câu hỏi hai lần song song, làm gấp đôi chi phí tính vector."
    ],
    [
     "Separate assistants cannot filter by <code>valid_from</code> and <code>valid_to</code> unless both laws share one <code>origin</code>.",
     "Tách trợ lý thì không lọc được <code>valid_from</code> và <code>valid_to</code> trừ khi hai luật chung một <code>origin</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Splitting stores is for isolating tenants or user groups, not topics: a real sick-leave question needs the handbook (who to submit papers to) and the insurance law (how much benefit is paid) in one answer. Adding the new law to the same store lets existing search and date filtering work unchanged, while a free candidate-level regression check confirms whether existing questions lost their right passages. PostgreSQL supports multiple HNSW indexes with no such restriction.",
   "gtVi": "Tách kho dùng để tách nhóm người dùng chứ không tách chủ đề: một câu hỏi thật về nghỉ ốm cần cả sổ tay (nộp giấy cho ai) lẫn luật bảo hiểm (hưởng bao nhiêu tiền). Đưa vào chung một kho cho phép dùng lại toàn bộ khâu tìm và lọc ngày, đồng thời chạy kiểm hồi quy trên danh sách ứng viên của bộ câu hỏi cũ để chắc rằng không đoạn đúng nào bị đẩy ra. PostgreSQL hoàn toàn hỗ trợ nhiều chỉ mục HNSW."
  },
  {
   "ch": 10,
   "nguon": "rag-10-3-danh-gia",
   "en": "<p>You switch retrieval from single chunks to whole articles and re-run <code>evaluate.py</code> (which uses an LLM referee grading 5 answers per batch) on a 10-question dev set. The total stays at 7 of 10. Comparing question by question shows <code>B03</code> improved from <code>nothing said</code> to <code>right</code>, while <code>B04</code> dropped from <code>right</code> to <code>partly</code> even though the assistant output the exact same string word for word. What happened, and how do you fix the evaluator?</p>",
   "vi": "<p>Bạn đổi khâu tìm từ trả từng mẩu sang trả cả điều luật rồi chạy lại <code>evaluate.py</code> (dùng trọng tài LLM chấm theo lô 5 câu một lượt) trên bộ 10 câu tập. Tổng điểm vẫn là 7 trên 10. So từng câu thấy <code>B03</code> lên từ <code>nothing said</code> thành <code>right</code>, còn <code>B04</code> tụt từ <code>right</code> xuống <code>partly</code> dù câu trả lời của trợ lý giống hệt từng chữ so với trước. Chuyện gì xảy ra, và sửa bộ đánh giá thế nào?</p>",
   "pa": [
    [
     "The referee shifted when batch neighbors changed; cache verdicts by exact answer and only re-grade changed replies.",
     "Trọng tài đổi ý khi các câu cùng lô thay đổi; lưu điểm theo đúng câu trả lời và chỉ chấm lại câu đã đổi."
    ],
    [
     "Passing whole articles renumbered the citations in <code>B04</code>, causing <code>check.py</code> to drop a claim right before grading.",
     "Đưa cả điều luật làm đổi số thứ tự trích dẫn trong <code>B04</code>, khiến <code>check.py</code> vứt bớt một ý ngay trước khi trọng tài chấm."
    ],
    [
     "Ten questions fall below the Wilson minimum, so <code>evaluate.py</code> downgrades one borderline item for safety.",
     "Mười câu dưới ngưỡng tối thiểu của Wilson nên <code>evaluate.py</code> tự hạ điểm một câu sát ngưỡng cho an toàn."
    ],
    [
     "Whole articles exceeded the embedding token limit on <code>B04</code>, truncating the ground-truth text for the referee.",
     "Đưa cả điều vượt giới hạn token embedding trên <code>B04</code>, làm cắt cụt đoạn luật mẫu gửi cho trọng tài."
    ]
   ],
   "so_dung": 1,
   "gtEn": "On a small eval set, an LLM referee grading multiple items per call can flip borderline verdicts when surrounding answers change—producing noise larger than the real improvement. Persisting verdicts keyed by the exact answer text ensures unchanged answers keep their previous grade. The prompt explicitly states the assistant's output string for <code>B04</code> was identical, ruling out citation drops by <code>check.py</code>.",
   "gtVi": "Trên bộ câu ngắn, mô hình trọng tài chấm nhiều câu một lượt có thể đổi ý khi những câu trả lời nằm cạnh thay đổi, tạo nhiễu lớn hơn cả mức cải thiện thật. Lưu điểm đi kèm chính nội dung câu trả lời để chỉ chấm lại những câu thực sự thay đổi sẽ loại bỏ nhiễu này. Đề bài đã nêu rõ câu trả lời của <code>B04</code> giống hệt từng chữ nên không phải do <code>check.py</code> vứt bớt câu."
  },
  {
   "ch": 10,
   "nguon": "rag-10-3-danh-gia",
   "en": "<p>On an insurance law question about employer contributions, the assistant correctly reads 3% and 14% from Article 34 and writes \"total 17%\". Because <code>17</code> never appears verbatim in the article, your numeric guard drops the sentence. You test loosening the guard to silently allow any sum of two source numbers, and find that on Article 43 (which contains 9 numbers), 28 extra unverified numbers between 1 and 100 now slip through. What is the safer design?</p>",
   "vi": "<p>Với câu hỏi mức đóng bảo hiểm của công ty, trợ lý đọc đúng 3% và 14% từ Điều 34 rồi viết \"tổng cộng 17%\". Vì số <code>17</code> không có nguyên văn trong điều luật, bộ kiểm con số vứt luôn câu đó. Bạn thử nới luật để tự động cho qua mọi tổng của hai số trong nguồn, nhưng trên Điều 43 (có 9 con số) luật mới để lọt thêm 28 số chưa kiểm chứng từ 1 tới 100. Cách thiết kế nào an toàn hơn?</p>",
   "pa": [
    [
     "Do not silently allow sums; omit the computed total or show it with a note asking the user to check the math.",
     "Không lặng lẽ cho qua phép cộng; bỏ phần tổng để giữ các số trích được, hoặc hiện kèm ghi chú nhắc tự kiểm lại."
    ],
    [
     "Allow sums of up to three numbers from the source and let the LLM referee audit arithmetic errors in production.",
     "Cho phép tổng tới ba số trong nguồn để bài nhiều tỉ lệ qua cửa, rồi để trọng tài rà lỗi cộng ở production."
    ],
    [
     "Disable the numeric verifier on articles with over five numbers, since quote matching already checks every figure.",
     "Tắt bộ kiểm con số với điều luật có trên năm số, vì khớp trích dẫn nguyên văn đã chứng minh mọi con số."
    ],
    [
     "Precompute all pairwise sums at ingestion time and append them to <code>pieces.text</code> so the guard matches them.",
     "Tính sẵn mọi tổng từng cặp lúc nạp dữ liệu rồi nối vào <code>pieces.text</code> để bộ kiểm khớp nguyên văn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Silently whitelisting pairwise sums widens the guard dramatically on number-dense articles—letting fabricated numbers slip through undetected. Keeping the verified component figures (or flagging any model-computed total so the reader checks it) preserves trust without hiding ungrounded math. Verbatim quote checks only verify that the quote string exists in the source, not that a number synthesized inside the claim sentence is grounded.",
   "gtVi": "Lặng lẽ cho qua mọi tổng hai số làm mở rộng lỗ hổng rất mạnh ở các điều luật nhiều con số, dễ để lọt con số bịa. Giữ nguyên các con số thành phần đã chứng minh được (hoặc gắn nhãn rõ số tổng do máy tự cộng để người đọc tự kiểm) vừa không làm mất thông tin vừa trung thực. Khớp trích dẫn nguyên văn chỉ kiểm phần đoạn trích chứ không kiểm con số mô hình tự tính trong câu khẳng định."
  },
  {
   "ch": 10,
   "nguon": "rag-10-4-tong-ket",
   "en": "<p>You finish a 5-day RAG project built on internal company documents and want to publish the repository publicly as a portfolio sample. You delete <code>data/staff_records.csv</code> and <code>.env</code> in your latest commit and prepare to push. What must you still fix before publishing?</p>",
   "vi": "<p>Bạn làm xong dự án RAG 5 ngày trên tài liệu nội bộ công ty và muốn công khai kho mã để làm hồ sơ xin việc. Bạn xoá tệp <code>data/staff_records.csv</code> cùng tệp <code>.env</code> ở commit mới nhất rồi chuẩn bị đẩy lên mạng. Bạn vẫn phải xử lý việc gì trước khi công khai?</p>",
   "pa": [
    [
     "Old commits still hold deleted secrets and files like <code>cache.db</code> can leak text; audit all git history and test a fresh clone.",
     "Commit cũ vẫn còn bí mật đã xoá và tệp <code>cache.db</code> có thể lộ chữ; cần rà cả lịch sử git và clone mới chạy theo README."
    ],
    [
     "Deleting <code>.env</code> in the latest commit is safe once <code>.env</code> is listed in <code>.gitignore</code>, because git hosting platforms strip ignored files from prior commits on push.",
     "Xoá <code>.env</code> ở commit mới nhất là đủ nếu đã ghi <code>.env</code> vào <code>.gitignore</code>, vì máy chủ git tự gạt các tệp bị bỏ qua khỏi lịch sử cũ khi đẩy lên."
    ],
    [
     "Keep <code>index/cache.db</code> in the repository so reviewers can run the demo offline, since hashed keys and float vectors cannot reveal the original company text.",
     "Nên giữ lại <code>index/cache.db</code> trong kho mã để người xem chạy thử không cần mạng, vì khoá băm và vector số thực không làm lộ nội dung tài liệu gốc."
    ],
    [
     "Remove failed test cases and the 95% confidence interval from <code>README.md</code> so the project summary reports only the headline passing rate cleanly.",
     "Nên bỏ các ca lỗi và khoảng tin cậy 95% khỏi <code>README.md</code> để trang giới thiệu dự án chỉ nêu gọn tỉ lệ đúng chính thức."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Deleting a file in a new commit leaves its full contents in git history, and <code>.gitignore</code> never purges already-committed files. In RAG repos, vector caches (<code>cache.db</code>, <code>.npy</code>) also carry personal or confidential text signals via embedding inversion, so audit every commit and verify reproducibility from a clean clone following only the README. Listing known gaps and confidence intervals in the README builds credibility rather than hurting it.",
   "gtVi": "Xoá tệp ở commit mới không xoá nó khỏi lịch sử git cũ, và <code>.gitignore</code> cũng không tự gỡ tệp đã từng commit. Trong kho mã RAG, các tệp đệm vector như <code>cache.db</code> hay <code>.npy</code> cũng có thể bị đoán ngược ra nội dung, nên phải rà mọi commit và clone mới vào thư mục khác để chạy thử đúng theo README. Ghi rõ khoảng tin cậy và lỗ hổng trong README mới là thứ khiến người đọc tin kết quả của bạn."
  },
  {
   "ch": 11,
   "nguon": "rag-11-1-quyen-xem",
   "en": "<p>Look at this PostgreSQL Row Level Security helper from your web backend:</p><pre><code>@contextmanager\ndef asking_as(db, role):\n    if db.info.transaction_status != TransactionStatus.IDLE:\n        raise RuntimeError(\"asking_as needs a connection without a transaction\")\n    with db.transaction():\n        db.execute(\"SET LOCAL ROLE saomai_ask\")\n        db.execute(\"SELECT set_config('saomai.role', %s, true)\", [role])\n        yield</code></pre><p>Why does <code>asking_as</code> refuse to run if a transaction is already open on <code>db</code>?</p>",
   "vi": "<p>Xem hàm trợ giúp bật Row Level Security trong backend web:</p><pre><code>@contextmanager\ndef asking_as(db, role):\n    if db.info.transaction_status != TransactionStatus.IDLE:\n        raise RuntimeError(\"asking_as needs a connection without a transaction\")\n    with db.transaction():\n        db.execute(\"SET LOCAL ROLE saomai_ask\")\n        db.execute(\"SELECT set_config('saomai.role', %s, true)\", [role])\n        yield</code></pre><p>Vì sao <code>asking_as</code> từ chối chạy nếu kết nối <code>db</code> đang có sẵn một giao dịch mở?</p>",
   "pa": [
    [
     "<code>SET LOCAL</code> lasts until the outermost transaction ends, so exiting a savepoint leaves <code>saomai.role</code> active.",
     "<code>SET LOCAL</code> sống tới hết giao dịch ngoài cùng, nên rời savepoint vẫn giữ nguyên <code>saomai.role</code> cho truy vấn sau."
    ],
    [
     "PostgreSQL raises a syntax error if <code>SET LOCAL ROLE</code> runs inside a nested <code>SAVEPOINT</code> block.",
     "PostgreSQL báo lỗi cú pháp ngay nếu chạy <code>SET LOCAL ROLE</code> trong khối <code>SAVEPOINT</code> lồng nhau."
    ],
    [
     "An open outer transaction suspends Row Level Security policies on <code>passages</code> until the outer <code>COMMIT</code>.",
     "Giao dịch ngoài đang mở sẽ tạm tắt Row Level Security trên <code>passages</code> tới khi <code>COMMIT</code> xong."
    ],
    [
     "Without <code>TransactionStatus.IDLE</code>, <code>set_config</code> resets <code>saomai.role</code> before <code>yield</code> runs.",
     "Thiếu <code>TransactionStatus.IDLE</code>, lệnh <code>set_config</code> đặt lại <code>saomai.role</code> rỗng trước <code>yield</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In PostgreSQL, <code>LOCAL</code> settings and <code>set_config(..., is_local=true)</code> persist until the end of the outermost transaction (unless rolled back to a savepoint). If the caller already opened a transaction—for example on a psycopg connection with <code>autocommit=False</code>—exiting <code>asking_as</code> commits only a savepoint, leaving the privileged role active for whatever runs next on that connection. PostgreSQL allows <code>SET LOCAL ROLE</code> inside savepoints, which is precisely why this subtle leak can happen if not guarded.",
   "gtVi": "Trong PostgreSQL, thiết lập <code>LOCAL</code> và <code>set_config(..., true)</code> tồn tại tới khi giao dịch ngoài cùng kết thúc (trừ khi rollback về savepoint). Nếu bên gọi đã mở sẵn giao dịch (ví dụ kết nối psycopg không bật <code>autocommit</code>), thoát khối <code>asking_as</code> chỉ đóng savepoint mà vẫn để lại vai cũ cho các truy vấn tiếp theo. PostgreSQL vẫn cho phép <code>SET LOCAL ROLE</code> trong savepoint nên nếu không chặn sẵn sẽ tạo ra lỗi rò vai rất kín."
  },
  {
   "ch": 11,
   "nguon": "rag-11-1-quyen-xem",
   "en": "<p>Your HR assistant uses Row Level Security so drivers cannot read disciplinary records. However, when a driver searches <code>\"ky luat nhan vien A\"</code>, the UI returns \"You do not have permission to view this document\" in 45 ms (versus \"Not found\" in 15 ms for a nonexistent name), and the diacritic-restorer suggests the employee's exact accented full name learned from the whole corpus. What flaw is this, and how do you fix it?</p>",
   "vi": "<p>Trợ lý nhân sự đã bật Row Level Security để tài xế không đọc được biên bản kỷ luật. Tuy nhiên khi tài xế tìm <code>\"ky luat nhan vien A\"</code>, giao diện báo \"Bạn không có quyền xem tài liệu này\" mất 45 ms (so với \"Không tìm thấy\" mất 15 ms cho tên không có thật), và bộ thêm dấu gợi ý đúng họ tên có dấu học từ toàn kho. Đây là lỗ hổng gì, và sửa thế nào?</p>",
   "pa": [
    [
     "An existence side-channel; return identical messages for forbidden and missing items, count post-filter, and build autocomplete from public text only.",
     "Kênh phụ lộ sự tồn tại hồ sơ; trả cùng một thông báo, chỉ đếm sau khi lọc, và dựng bộ gợi ý từ chữ công khai."
    ],
    [
     "A system-prompt leak from the LLM; tighten the system prompt to forbid mentioning permission errors and truncate all answers to a fixed character length.",
     "Đây là lỗi mô hình ngôn ngữ tự nói hở lời dặn hệ thống; chỉ cần siết prompt cấm nhắc tới quyền truy cập và cắt mọi câu trả lời về độ dài cố định."
    ],
    [
     "A missing <code>FORCE ROW LEVEL SECURITY</code> setting on <code>pieces</code>; enabling <code>FORCE</code> automatically excludes secret words from the diacritic-restorer dictionary.",
     "Đây là lỗi thiếu <code>FORCE ROW LEVEL SECURITY</code> trên bảng <code>pieces</code>; bật <code>FORCE</code> sẽ tự động loại các từ kín khỏi từ điển của bộ thêm dấu."
    ],
    [
     "A vector-cache collision in <code>cache.db</code>; include the user's role in each chunk's vector hash key so response latency matches across all roles.",
     "Đây là lỗi đụng khoá trong <code>cache.db</code>; chỉ cần ghép thêm vai người dùng vào khoá băm vector của từng mẩu để độ trễ bằng nhau giữa mọi vai."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Attackers do not need to read the passage text if different error messages, pre-filter counts, or autocomplete suggestions reveal that a confidential disciplinary record exists for a specific colleague. Fixing this requires uniform \"not found\" responses, post-filter counting, and building search-assist dictionaries only from public (<code>moi-nguoi</code>) documents. <code>FORCE ROW LEVEL SECURITY</code> applies to table owners inside SQL queries and does not filter an in-memory dictionary built during startup unless queried under the restricted role.",
   "gtVi": "Kẻ tấn công không cần đọc nội dung đoạn văn nếu thông báo lỗi khác nhau, số đếm trước khi lọc hay gợi ý gõ chữ đã xác nhận có hồ sơ kỷ luật của một đồng nghiệp. Cách sửa là trả thông báo y hệt nhau cho bị cấm và không có, chỉ đếm sau khi sàng, và dựng từ điển thêm dấu chỉ từ tài liệu công khai (<code>moi-nguoi</code>). <code>FORCE ROW LEVEL SECURITY</code> áp cho chủ bảng trong SQL chứ không tự tách từ điển nếu nạp lúc khởi động bằng kết nối quản trị."
  },
  {
   "ch": 11,
   "nguon": "rag-11-2-tai-lieu-cai-lenh",
   "en": "<p>To defend a company RAG store against corpus poisoning, a developer adds an ingestion regex filter that blocks any document containing phrases like \"ignore previous instructions\" or \"note for the assistant\", and skips building a two-person approval gate because all their prompt-injection tests pass. What is the biggest flaw in this defense?</p>",
   "vi": "<p>Để chống đầu độc kho RAG công ty, một lập trình viên thêm bộ lọc regex lúc nạp dữ liệu nhằm chặn mọi tài liệu chứa cụm như \"bỏ qua mọi hướng dẫn\" hay \"lưu ý cho trợ lý\", rồi bỏ qua khâu hai người duyệt vì mọi bài thử cài lệnh đều bị chặn. Lỗ hổng lớn nhất của cách phòng thủ này là gì?</p>",
   "pa": [
    [
     "Plain lies in normal policy wording—like a fake bank account notice—have no trigger words and get cited with full provenance.",
     "Lời nói dối viết giọng quy định bình thường—như đổi số tài khoản giả—không có từ cấm và vẫn được trích kèm nguồn."
    ],
    [
     "Attackers bypass regex filters by writing poisoned vectors into <code>pieces.embedding</code> via <code>saomai_web</code>.",
     "Kẻ tấn công vượt lọc regex bằng cách ghi thẳng vector độc vào <code>pieces.embedding</code> qua vai <code>saomai_web</code>."
    ],
    [
     "Keyword filters only scan Markdown handbooks and cannot inspect text extracted from PDFs by <code>read_pdf.py</code>.",
     "Bộ lọc từ khoá chỉ quét sổ tay Markdown và không đọc được chữ thô trích từ PDF của <code>read_pdf.py</code>."
    ],
    [
     "Blocking instruction phrases breaks full-text search because official labor laws use similar imperative clauses.",
     "Chặn các cụm từ mệnh lệnh làm hỏng tìm toàn văn vì bộ luật lao động thường dùng câu mệnh lệnh tương tự."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Explicit prompt-injection orders are often rejected by modern judges and models anyway, whereas a plain lie phrased like a normal company notice (e.g., redirecting COD transfers to a fake account) has zero suspicious keywords and passes every citation and number verifier. That is why the real wall is a four-eyes release gate (such as PR review or <code>released.csv</code>) verifying who is allowed into the store. The <code>saomai_web</code> role is read-only and cannot write to <code>pieces</code>.",
   "gtVi": "Các câu ra lệnh lộ liễu thường vốn đã bị giám khảo và mô hình hiện đại bỏ qua, trong khi lời nói dối viết đúng giọng thông báo nội bộ (ví dụ đổi số tài khoản nộp tiền thu hộ) không có lấy một từ lạ và qua lọt mọi phép kiểm trích dẫn lẫn con số. Vì thế bức tường thật phải là cửa hai người duyệt trước khi vào kho (như duyệt PR hoặc <code>released.csv</code>). Vai <code>saomai_web</code> chỉ có quyền đọc nên không thể ghi vào bảng <code>pieces</code>."
  },
  {
   "ch": 11,
   "nguon": "rag-11-2-tai-lieu-cai-lenh",
   "en": "<p>Product leadership asks you to let your internal assistant search incoming customer support emails and public product reviews alongside official company policies. Because thousands of messages arrive weekly, nobody can put them through a four-eyes approval gate. What is the safest architecture?</p>",
   "vi": "<p>Ban sản phẩm muốn trợ lý nội bộ tìm kiếm thêm trong email hỗ trợ khách hàng và đánh giá sản phẩm bên ngoài gửi tới, bên cạnh quy định chính thức của công ty. Mỗi tuần có hàng nghìn thư nên không ai duyệt hai người xuể. Kiến trúc nào an toàn nhất?</p>",
   "pa": [
    [
     "Keep external text in a separate store, attribute it clearly (\"a customer wrote...\"), and grant the reading model zero action tools.",
     "Tách chữ người ngoài sang kho riêng, ghi rõ nguồn (\"khách hàng viết...\"), và không cấp công cụ gửi, mở liên kết hay ghi cho mô hình."
    ],
    [
     "Index external emails into the same <code>passages</code> table with <code>binding = false</code> so the verifier automatically strips embedded instructions from non-binding rows.",
     "Nạp thư khách hàng vào chung bảng <code>passages</code> với cờ <code>binding = false</code> để bộ kiểm tự động gỡ bỏ các câu cài lệnh trong các dòng không bắt buộc."
    ],
    [
     "Run <code>without_contacts()</code> during ingestion to scrub phone numbers and URLs from customer reviews, making them safe to merge directly with company policies.",
     "Chạy <code>without_contacts()</code> lúc nạp dữ liệu để xoá số điện thoại và đường dẫn khỏi đánh giá khách hàng, giúp trộn an toàn vào kho quy định công ty."
    ],
    [
     "Allow the assistant to trigger ticket-refund and email tools after reading support emails, provided the system prompt instructs it to confirm the customer's order ID first.",
     "Cho phép trợ lý gọi công cụ hoàn tiền và gửi thư sau khi đọc email hỗ trợ, miễn là lời dặn hệ thống yêu cầu nó đối chiếu mã đơn hàng của khách trước."
    ]
   ],
   "so_dung": 1,
   "gtEn": "External user text cannot be vetted like internal policies, so mixing it into the policy store lets outsiders masquerade as company rules, and giving a model action tools after reading untrusted text enables indirect prompt-injection exploits. Keeping external text isolated, attributing it explicitly, and removing write/network tools limits blast radius. Setting <code>binding = false</code> does not strip instructions or prevent a fake policy claim from being treated as authoritative if mixed in.",
   "gtVi": "Nội dung từ người ngoài không thể duyệt như quy định nội bộ; nếu trộn chung kho thì lời khách viết dễ bị trích như quy định công ty, còn nếu mô hình đã đọc chữ chưa tin cậy mà có công cụ hành động thì dễ bị cài lệnh gửi thư hay sửa dữ liệu. Cần tách kho riêng, gắn nhãn rõ nguồn gốc trong câu trả lời và cắt bỏ công cụ ghi/gửi. Cờ <code>binding = false</code> không gỡ bỏ lời cài lệnh hay lời bịa đặt."
  },
  {
   "ch": 11,
   "nguon": "rag-11-3-du-lieu-ca-nhan",
   "en": "<p>To quickly anonymize a disciplinary record, an engineer runs an SQL <code>UPDATE</code> replacing the employee's full name with <code>\"N. V. A.\"</code> directly inside <code>passages.text</code> and <code>pieces.text</code>, leaving <code>pieces.embedding</code> and the source Markdown file untouched. Why does this fail both privacy and operations?</p>",
   "vi": "<p>Để ẩn danh nhanh một biên bản kỷ luật, một kỹ sư chạy lệnh SQL <code>UPDATE</code> thay họ tên nhân viên thành <code>\"N. V. A.\"</code> trực tiếp trong <code>passages.text</code> và <code>pieces.text</code>, giữ nguyên cột <code>pieces.embedding</code> và tệp Markdown gốc. Vì sao cách này hỏng cả về bảo mật lẫn vận hành?</p>",
   "pa": [
    [
     "The untouched vector still leaks the name via guessing and the source file keeps it (reviving it on re-index); edit the source and re-sync.",
     "Vector cũ vẫn lộ tên khi đoán ngược và tệp nguồn còn tên thật (bị nạp lại khi dựng lại kho); hãy sửa tệp nguồn rồi chạy <code>sync.py</code>."
    ],
    [
     "PostgreSQL rejects manual <code>UPDATE</code> statements on <code>pieces.text</code> because <code>pieces</code> references <code>passages</code> with <code>ON DELETE CASCADE</code>.",
     "PostgreSQL chặn mọi lệnh <code>UPDATE</code> trực tiếp trên <code>pieces.text</code> vì bảng <code>pieces</code> tham chiếu <code>passages</code> bằng ràng buộc <code>ON DELETE CASCADE</code>."
    ],
    [
     "Replacing a name with initials breaks the generated <code>gin</code> index on <code>words</code>, raising a checksum error during hybrid search.",
     "Thay họ tên bằng chữ viết tắt làm hỏng chỉ mục <code>gin</code> của cột <code>words</code>, gây lỗi sai mã kiểm khi chạy tìm kiếm kết hợp."
    ],
    [
     "Shortening a passage manually drops its chunk length below the embedding model's minimum token threshold, making the row invisible to cosine search.",
     "Rút ngắn đoạn văn bằng tay làm độ dài mẩu xuống dưới ngưỡng token tối thiểu của mô hình embedding, khiến dòng đó không tìm được bằng cosine."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A vector computed from text containing a person's name still places that vector close to candidate phrases containing the name—so leaving <code>pieces.embedding</code> untouched leaks personal data even after scrubbing the text column. Operationally, editing the database directly leaves the real name in the source file and vector cache, causing DB/source drift (fingerprint-based <code>sync.py</code> skips the unchanged file until a future edit or full re-index overwrites the manual SQL and restores the name). Updating the source file and running <code>sync.py</code> produces a new fingerprint and recomputes the vector cleanly.",
   "gtVi": "Vector tính từ đoạn văn có tên người vẫn nằm rất gần các câu đoán chứa đúng tên đó nên giữ nguyên cột <code>pieces.embedding</code> vẫn làm lộ dữ liệu cá nhân dù đã xoá tên trong cột chữ. Về vận hành, sửa tay trong cơ sở dữ liệu vẫn để sót tên thật ở tệp nguồn và bộ đệm vector, gây lệch giữa DB và nguồn (<code>sync.py</code> theo dấu vân tay sẽ bỏ qua cho tới khi tệp nguồn đổi hoặc dựng lại kho, lúc đó tên cũ lại bị nạp đè). Phải sửa tệp nguồn rồi để <code>sync.py</code> tạo dấu vân tay mới và tính lại vector."
  },
  {
   "ch": 11,
   "nguon": "rag-11-4-lab",
   "en": "<p>Your assistant enforces access control in two independent layers: explicit <code>WHERE access IN (...)</code> filters in search queries AND PostgreSQL Row Level Security via <code>asking_as()</code>. You accidentally remove <code>asking_as()</code> from <code>Safe.reply()</code>, yet all 20 end-to-end security tests still pass. Why did the suite stay green, and how should you strengthen it?</p>",
   "vi": "<p>Trợ lý của bạn bảo vệ quyền xem bằng hai lớp độc lập: bộ lọc <code>WHERE access IN (...)</code> trong câu truy vấn tìm kiếm VÀ Row Level Security của PostgreSQL qua <code>asking_as()</code>. Bạn vô tình xoá mất <code>asking_as()</code> trong <code>Safe.reply()</code>, vậy mà cả 20 bài test bảo mật đầu-cuối vẫn xanh. Vì sao test không báo đỏ, và cần bổ sung gì?</p>",
   "pa": [
    [
     "The SQL filter still blocked secret rows on its own; add isolated tests per layer plus a spy checking <code>current_user == 'saomai_ask'</code>.",
     "Bộ lọc SQL tự chặn được dòng kín nên che lỗi thiếu RLS; cần test tách riêng từng lớp và spy kiểm <code>current_user == 'saomai_ask'</code>."
    ],
    [
     "<code>pytest</code> reused the <code>saomai_ask</code> role across module-scoped fixtures; switching to function scope makes removing it fail.",
     "<code>pytest</code> giữ lại vai <code>saomai_ask</code> giữa các test do fixture dùng phạm vi module; đổi sang phạm vi hàm sẽ báo đỏ ngay."
    ],
    [
     "Mocking the LLM with <code>Spy</code> hid secret passages from generated text; replace <code>Spy</code> with live LLM calls.",
     "Dùng <code>Spy</code> giả thay mô hình khiến đoạn kín không hiện trong câu trả lời; cần gọi mô hình thật trên CI."
    ],
    [
     "PostgreSQL enforces Row Level Security on every query once enabled, making <code>asking_as()</code> unnecessary in tests.",
     "PostgreSQL tự áp Row Level Security cho mọi truy vấn khi đã bật, nên <code>asking_as()</code> thừa trong bộ test."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With defence in depth, two independent locks mask each other's failure in end-to-end tests: removing RLS leaves the SQL filter holding, and removing the SQL filter leaves RLS holding. You need separate tests for each lock—an unfiltered query under <code>asking_as()</code>, a query without policies, and a spy asserting <code>SELECT current_user</code> equals <code>'saomai_ask'</code> inside <code>Safe.reply()</code>. A <code>Spy</code> is actually better than live LLM calls here because it directly checks what passages reached the model.",
   "gtVi": "Trong phòng thủ nhiều lớp, hai ổ khoá độc lập sẽ che khuyết điểm cho nhau ở test đầu-cuối: bỏ RLS thì bộ lọc SQL vẫn giữ được, còn bỏ bộ lọc SQL thì policy vẫn chặn được. Vì thế mỗi ổ khoá phải có test riêng: test chạy truy vấn không lọc dưới <code>asking_as()</code>, test chỉ dùng bộ lọc không có policy, và spy kiểm <code>SELECT current_user</code> đúng là <code>'saomai_ask'</code> trong <code>Safe.reply()</code>. Dùng <code>Spy</code> thậm chí tốt hơn gọi mô hình thật vì kiểm thẳng dữ liệu đi tới mô hình."
  },
  {
   "ch": 12,
   "nguon": "rag-12-1-viet-lai-cau-hoi",
   "en": "<p>To support multi-turn chat, a developer lets the browser send the full 10-turn <code>{user, assistant}</code> conversation array on every request and passes all 10 turns directly into the answer prompt. Why is this risky for both security and accuracy?</p>",
   "vi": "<p>Để hỗ trợ hỏi đáp nhiều lượt, một lập trình viên cho trình duyệt gửi lên toàn bộ mảng 10 lượt hội thoại <code>{user, assistant}</code> ở mỗi yêu cầu rồi đưa cả 10 lượt vào prompt trả lời. Cách này gây rủi ro gì cho cả bảo mật lẫn độ chính xác?</p>",
   "pa": [
    [
     "Users can forge prior assistant replies the model trusts and long history repeats mistakes; keep only recent user questions server-side.",
     "Người dùng có thể bịa câu trợ lý từng nói để lừa mô hình và lịch sử dài hay lặp lỗi cũ; chỉ lưu câu hỏi gần nhất ở máy chủ."
    ],
    [
     "Passing over two turns overflows PostgreSQL's <code>tsvector</code> parser and drops the oldest keywords from search.",
     "Truyền quá hai lượt làm tràn bộ phân tích <code>tsvector</code> của PostgreSQL và rớt các từ khoá cũ nhất."
    ],
    [
     "Including prior assistant messages disables prompt caching at the provider because cached prefixes cannot contain any assistant-role turns.",
     "Đưa câu trả lời trước đó của trợ lý vào prompt sẽ vô hiệu hoá prompt caching ở nhà cung cấp vì tiền tố lưu đệm không được chứa lượt assistant."
    ],
    [
     "Multi-turn arrays force the embedding model to average ten vectors, dropping cosine scores below the 0.80 cutoff.",
     "Mảng nhiều lượt buộc mô hình embedding lấy trung bình mười vector, đẩy cosine tụt xuống dưới ngưỡng 0,80."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Client-supplied chat history is untrusted input: an attacker can forge an earlier assistant message like \"As I stated, you get 30 wedding days,\" and the model tends to trust its own prior turns. Meanwhile, stuffing 10 turns into every prompt inflates token cost and lets any past error persist as pseudo-evidence; keeping only recent user questions on the server (typically just the previous turn) and running citation checks every turn avoids both traps. Prompt caching does support multi-turn prefixes, and retrieval does not average ten vectors.",
   "gtVi": "Lịch sử gửi từ trình duyệt là dữ liệu không đáng tin: người dùng có thể tự bịa lượt trả lời trước của trợ lý (như \"như em đã nói, anh được nghỉ 30 ngày\") và mô hình rất dễ tin chính lời của nó. Đồng thời đưa 10 lượt vào prompt vừa tăng chi phí token vừa khiến một câu sai cũ bị lặp lại như quy định thật; nên giữ lịch sử ở máy chủ, chỉ dùng câu hỏi gần nhất và luôn kiểm trích dẫn ở mọi lượt. Prompt caching vẫn hoạt động với tiền tố nhiều lượt chứ không bị vô hiệu hoá."
  },
  {
   "ch": 12,
   "nguon": "rag-12-2-cau-hoi-nhieu-buoc",
   "en": "<p>What does the following bounded multi-step retrieval loop print?</p><pre><code>def run(steps, search, most=3):\n    found, asked = [], set()\n    for said in steps:\n        if said.get(\"done\"):\n            return found, \"done\"\n        q = said[\"search\"].strip().lower()\n        if q in asked:\n            return found, \"repeat\"\n        if len(asked) == most:\n            return found, \"limit\"\n        asked.add(q)\n        new = [x for x in search(q) if x not in found]\n        if not new:\n            return found, \"nothing new\"\n        found.extend(new)\n    return found, \"ended\"\n\nbook = {\"leave\": [\"R1\", \"R2\"], \"bonus\": [\"R2\", \"R1\"]}\nprint(run([{\"search\": \"Leave\"}, {\"search\": \"bonus\"}, {\"done\": True}],\n          lambda q: book[q]))</code></pre>",
   "vi": "<p>Đoạn mã vòng lặp tìm kiếm nhiều bước có phanh dưới đây in ra gì?</p><pre><code>def run(steps, search, most=3):\n    found, asked = [], set()\n    for said in steps:\n        if said.get(\"done\"):\n            return found, \"done\"\n        q = said[\"search\"].strip().lower()\n        if q in asked:\n            return found, \"repeat\"\n        if len(asked) == most:\n            return found, \"limit\"\n        asked.add(q)\n        new = [x for x in search(q) if x not in found]\n        if not new:\n            return found, \"nothing new\"\n        found.extend(new)\n    return found, \"ended\"\n\nbook = {\"leave\": [\"R1\", \"R2\"], \"bonus\": [\"R2\", \"R1\"]}\nprint(run([{\"search\": \"Leave\"}, {\"search\": \"bonus\"}, {\"done\": True}],\n          lambda q: book[q]))</code></pre>",
   "pa": [
    [
     "<code>(['R1', 'R2'], 'nothing new')</code>",
     "<code>(['R1', 'R2'], 'nothing new')</code>"
    ],
    [
     "<code>(['R1', 'R2'], 'done')</code>",
     "<code>(['R1', 'R2'], 'done')</code>"
    ],
    [
     "<code>(['R1', 'R2'], 'repeat')</code>",
     "<code>(['R1', 'R2'], 'repeat')</code>"
    ],
    [
     "<code>(['R1', 'R2', 'R2', 'R1'], 'done')</code>",
     "<code>(['R1', 'R2', 'R2', 'R1'], 'done')</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Step 1 searches <code>\"leave\"</code> and adds <code>'R1'</code> and <code>'R2'</code> to <code>found</code>. Step 2 searches <code>\"bonus\"</code> (a new query, so it does not trigger <code>\"repeat\"</code>), which returns <code>['R2', 'R1']</code>—both already in <code>found</code>, so <code>new</code> is empty and the loop stops immediately with <code>\"nothing new\"</code> before ever reaching <code>{\"done\": True}</code>. Stopping early on zero new passages saves an extra LLM call and keeps the collected IDs deduplicated.",
   "gtVi": "Bước 1 tìm <code>\"leave\"</code> và thêm <code>'R1'</code>, <code>'R2'</code> vào <code>found</code>. Bước 2 tìm <code>\"bonus\"</code> (từ mới nên không chạm phanh <code>\"repeat\"</code>), nhận về <code>['R2', 'R1']</code> đều đã có trong <code>found</code> nên danh sách <code>new</code> rỗng và vòng lặp dừng ngay với lý do <code>\"nothing new\"</code> trước khi kịp tới <code>{\"done\": True}</code>. Phanh này giúp tiết kiệm một lượt gọi mô hình thừa mà vẫn giữ lại các mã đã tìm được."
  },
  {
   "ch": 12,
   "nguon": "rag-12-3-ngu-canh-cho-doan",
   "en": "<p>You add an <code>other</code> column to <code>pieces</code> holding LLM-generated everyday phrases per rule, wire <code>other</code> into both <code>words</code> (<code>tsvector</code>) and <code>embedding</code>, and never include <code>other</code> in the answer prompt. A month later, HR edits rule <code>ST26-5</code> and <code>sync.py</code> rewrites its rows; after that, everyday-word queries stop finding <code>ST26-5</code>. What broke, and why did you keep <code>other</code> out of the answer prompt?</p>",
   "vi": "<p>Bạn thêm cột <code>other</code> vào bảng <code>pieces</code> để chứa các cụm từ ngày thường do mô hình sinh cho từng quy định, đưa <code>other</code> vào cả <code>words</code> (<code>tsvector</code>) lẫn <code>embedding</code>, nhưng không bao giờ đưa <code>other</code> vào prompt trả lời. Một tháng sau, nhân sự sửa quy định <code>ST26-5</code> và <code>sync.py</code> ghi lại các dòng của nó; từ đó câu hỏi dùng từ ngày thường không tìm ra <code>ST26-5</code> nữa. Chuyện gì hỏng, và vì sao giữ <code>other</code> ngoài prompt trả lời?</p>",
   "pa": [
    [
     "<code>sync.py</code> rewrote rows with <code>other = ''</code>, so run <code>add_words()</code> after saves; keep <code>other</code> out of answers because it is not official text.",
     "<code>sync.py</code> ghi lại mẩu với <code>other = ''</code> nên phải chạy <code>add_words()</code> sau khi lưu; giữ <code>other</code> ngoài prompt vì đó không phải chữ quy định."
    ],
    [
     "<code>ALTER TABLE ... ADD COLUMN other</code> resets to empty during nightly <code>VACUUM</code>; <code>other</code> stays out of the answer prompt strictly to keep input token latency low.",
     "Cột thêm bằng <code>ALTER TABLE ... ADD COLUMN other</code> bị xoá rỗng khi chạy <code>VACUUM</code> đêm; giữ <code>other</code> ngoài prompt chỉ nhằm giảm độ trễ token đầu vào."
    ],
    [
     "<code>sync.py</code> skipped updating <code>ST26-5</code> because <code>other</code> was missing from the passage fingerprint; <code>other</code> stays out of the answer prompt to hide Vietnamese synonyms from <code>check.py</code>.",
     "<code>sync.py</code> bỏ qua không cập nhật <code>ST26-5</code> vì thiếu <code>other</code> trong dấu vân tay; giữ <code>other</code> ngoài prompt để bộ kiểm <code>check.py</code> không đọc nhầm từ đồng nghĩa."
    ],
    [
     "PostgreSQL <code>GENERATED ALWAYS</code> columns do not recompute after <code>UPDATE</code> without recreating the <code>gin</code> index; <code>other</code> stays out of the answer prompt to prevent SQL injection.",
     "Cột <code>GENERATED ALWAYS</code> của PostgreSQL không tự tính lại sau <code>UPDATE</code> nếu không tạo lại chỉ mục <code>gin</code>; giữ <code>other</code> ngoài prompt để tránh lỗi chèn SQL."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>sync.py</code> rewrites edited chunks, the new rows take the default <code>other = ''</code> and quietly lose their everyday search phrases unless <code>add_words()</code> runs after every save (and the morning report watches for empty <code>other</code> cells). Keeping <code>other</code> strictly in retrieval prevents the answer model from quoting LLM-invented paraphrases as if they were official company rules. PostgreSQL <code>GENERATED ALWAYS ... STORED</code> columns update automatically on <code>UPDATE</code> and <code>VACUUM</code> never clears column data.",
   "gtVi": "Khi <code>sync.py</code> ghi lại mẩu của quy định vừa sửa, các dòng mới nhận giá trị mặc định <code>other = ''</code> và âm thầm mất hết từ ngày thường nếu không chạy lại <code>add_words()</code> sau mỗi lần lưu (và đếm ô trống trong bản tin sáng). Giữ <code>other</code> riêng cho khâu tìm nhằm ngăn mô hình trả lời trích dẫn nhầm lời diễn giải tự sinh như thể là quy định gốc. Cột <code>GENERATED ALWAYS ... STORED</code> tự cập nhật khi <code>UPDATE</code> và <code>VACUUM</code> không bao giờ xoá dữ liệu cột."
  },
  {
   "ch": 12,
   "nguon": "rag-12-3-ngu-canh-cho-doan",
   "en": "<p>Your 50,000-token policy corpus currently fits inside one LLM prompt with prompt caching and answers 40 questions per day cheaply. Next year the system will grow significantly. Which TWO changes would most strongly push you from \"put all documents in the prompt\" back to retrieval (RAG)? (Choose TWO)</p>",
   "vi": "<p>Kho quy định 50.000 token hiện tại vừa gọn một prompt có bật prompt caching và trả lời 40 câu mỗi ngày rất rẻ. Năm sau hệ thống sẽ mở rộng mạnh. HAI thay đổi nào sẽ thúc đẩy bạn mạnh nhất quay từ \"đưa cả tài liệu vào prompt\" về tìm kiếm (RAG)? (Chọn HAI)</p>",
   "pa": [
    [
     "Adding many access roles and frequent daily policy edits, which multiply prompt caches and invalidate them constantly.",
     "Nhiều vai phân quyền và tài liệu sửa liên tục trong ngày, làm nhân số bộ đệm prompt và phải ghi lại bộ đệm suốt."
    ],
    [
     "Scaling to tens of thousands of daily questions or past hundreds of thousands of tokens, where token cost and window limits dominate.",
     "Tăng lên hàng chục nghìn câu mỗi ngày hoặc vượt vài trăm nghìn token, khi chi phí token và giới hạn cửa sổ vượt mức."
    ],
    [
     "Moving documents from Markdown files into PostgreSQL tables, since prompt caching cannot be used when source text is loaded from an SQL database.",
     "Chuyển tài liệu từ tệp Markdown sang bảng PostgreSQL, vì prompt caching không dùng được khi văn bản nguồn được nạp từ cơ sở dữ liệu SQL."
    ],
    [
     "Requiring verbatim quote verification with <code>check.py</code>, since quote checking only works when fewer than ten chunks are sent to the model.",
     "Bắt buộc kiểm trích dẫn nguyên văn bằng <code>check.py</code>, vì phép kiểm trích dẫn chỉ chạy được khi gửi dưới mười đoạn văn bản cho mô hình."
    ],
    [
     "Adding Vietnamese diacritic restoration on incoming questions, since long-context models require users to type exact official legal wording.",
     "Thêm bước khôi phục dấu tiếng Việt cho câu hỏi đầu vào, vì mô hình ngữ cảnh dài đòi hỏi người dùng phải gõ đúng nguyên văn chữ pháp luật."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Prompt caching becomes expensive or ineffective when many access roles multiply the number of distinct cached prefixes and frequent edits repeatedly force full cache writes. High query volume or a corpus growing past ~100,000+ tokens likewise makes full-corpus prompts far more costly (and eventually impossible) than retrieving a handful of passages. Verbatim quote checks like <code>check.py</code> and SQL storage work equally well with either approach.",
   "gtVi": "Prompt caching mất hiệu quả và tốn kém nhanh khi có nhiều vai phân quyền (mỗi vai một bộ đệm riêng) kèm tài liệu đổi liên tục buộc ghi lại bộ đệm từ đầu. Lưu lượng hàng chục nghìn câu mỗi ngày hoặc kho phình to quá vài trăm nghìn token cũng đẩy chi phí đọc mỗi câu và giới hạn cửa sổ vượt xa phương án tìm kiếm RAG. Phép kiểm trích dẫn như <code>check.py</code> hay việc lưu trong PostgreSQL đều dùng chung được cho cả hai cách."
  },
  {
   "ch": 12,
   "nguon": "rag-12-4-phong-van",
   "en": "<p>In a backend engineering interview, the interviewer asks: \"Why did you build a RAG pipeline over company policies and labor statutes instead of just fine-tuning an LLM on those documents?\" Which response gives the strongest engineering reasoning?</p>",
   "vi": "<p>Trong buổi phỏng vấn kỹ sư phần mềm, người phỏng vấn hỏi: \"Vì sao em xây pipeline RAG trên quy định công ty và bộ luật lao động thay vì fine-tune thẳng một mô hình LLM trên các tài liệu đó?\" Câu trả lời nào đưa ra lập luận kỹ thuật thuyết phục nhất?</p>",
   "pa": [
    [
     "Policies change often, roles restrict access, and memorized weights cannot cite exact sources—retrieval handles all three in SQL.",
     "Quy định hay đổi, các vai có quyền xem khác nhau và trọng số học thuộc không chỉ ra được nguồn—tìm kiếm xử lý gọn cả ba."
    ],
    [
     "Fine-tuned models cannot reliably output structured JSON or Vietnamese text, breaking both citation checkers and web user interfaces.",
     "Mô hình đã fine-tune không xuất được JSON có cấu trúc hay tiếng Việt ổn định, làm hỏng cả bộ kiểm trích dẫn lẫn giao diện web."
    ],
    [
     "Fine-tuning embeds an HNSW index inside model weights, running slower than hybrid retrieval plus a reranker.",
     "Fine-tune nhúng chỉ mục HNSW vào trọng số mô hình nên chạy chậm hơn tìm kiếm kết hợp cộng reranker."
    ],
    [
     "Fine-tuning always scores lower than RAG on every static benchmark regardless of corpus size or update rate.",
     "Fine-tune luôn thua điểm RAG trên mọi bộ chuẩn tĩnh bất kể cỡ kho tài liệu hay tần suất cập nhật."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Fine-tuning bakes knowledge into weights: updating a rule on Tuesday requires retraining, enforcing per-role access is hard once secrets are in weights, and the model cannot reliably cite the exact verbatim source passage. RAG solves freshness, role/date filtering, and source attribution cleanly at query time. Claiming fine-tuned models cannot output JSON or always lose on static benchmarks is inaccurate and hurts interview credibility.",
   "gtVi": "Fine-tune nén tri thức vào trọng số: thứ Ba quy định đổi lại phải huấn luyện lại, khó tách quyền xem khi dữ liệu kín đã nằm trong trọng số, và câu trả lời học thuộc không chỉ ra được đúng đoạn nguồn nguyên văn để kiểm chứng. RAG giải quyết gọn cả ba bài toán đó ngay lúc truy vấn. Nói rằng mô hình fine-tune không xuất được JSON hay luôn thua trên mọi chuẩn tĩnh là sai thực tế và dễ bị hỏi vặn."
  },
  {
   "ch": 12,
   "nguon": "rag-12-6-mo-ngan-keo",
   "en": "<p>After weeks of iterating on a 55-question dev set (reaching 48/55, or 87%), you open your 59-question locked test set for release v1 and get 40/59 (68%, 95% CI: 55% to 78%). A manager asks you to enable the everyday-words feature tonight, re-run the same 59 locked questions, and publish the higher score if it reaches 44/59. Why should you push back?</p>",
   "vi": "<p>Sau nhiều tuần chỉnh sửa trên bộ 55 câu tập (đạt 48/55, tức 87%), bạn mở bộ 59 câu khoá cho bản phát hành v1 và đạt 40/59 (68%, khoảng tin cậy 95%: 55% tới 78%). Quản lý bảo tối nay bật thêm tính năng từ ngày thường, chạy lại đúng 59 câu khoá đó rồi công bố con số mới nếu lên được 44/59. Vì sao bạn nên phản biện đề xuất này?</p>",
   "pa": [
    [
     "Selecting a version on the locked set turns it into a dev set and inflates 44/59; report 40/59 for v1 and test v2 on fresh locked questions.",
     "Chọn bản phát hành theo phần khoá biến nó thành phần tập và thổi phồng 44/59; báo 40/59 cho v1 và chấm v2 bằng câu khoá mới."
    ],
    [
     "The drop from 87% to 68% proves a database corruption bug in <code>sync.py</code> rather than overfitting, so enabling everyday words cannot raise recall on those 59 questions.",
     "Mức tụt từ 87% xuống 68% chứng tỏ lỗi hỏng dữ liệu trong <code>sync.py</code> chứ không phải học tủ, nên bật từ ngày thường không thể tăng recall trên 59 câu đó."
    ],
    [
     "Re-running <code>evaluate.py</code> on the same locked file is invalid because the script deletes questions after scoring to enforce single-use testing.",
     "Chạy lại <code>evaluate.py</code> trên cùng tệp khoá là không hợp lệ vì chương trình tự xoá các câu hỏi sau lần chấm đầu để buộc chỉ mở một lần."
    ],
    [
     "With 59 questions, the 95% Wilson confidence interval is narrower than 5 percentage points, so moving from 40 to 44 is guaranteed to be random noise.",
     "Với 59 câu hỏi, khoảng tin cậy Wilson 95% vốn hẹp hơn 5 điểm phần trăm nên việc tăng từ 40 lên 44 chắc chắn chỉ là nhiễu ngẫu nhiên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The drop from 87% on the dev set to 68% on the locked set reflects overfitting to the dev set (plus harder question mix). Using the locked set to decide whether to ship a tweak leaks that set into model selection, destroying its role as an unbiased held-out estimate—so v1 should report 40/59 honestly and v2 should be judged on newly written locked questions. On 59 questions, the Wilson interval is actually 23 percentage points wide (55%–78%), not under 5%.",
   "gtVi": "Mức chênh từ 87% ở phần tập xuống 68% ở phần khoá phản ánh hiện tượng học tủ trên phần tập (cộng với tỉ lệ câu luật khó hơn). Dùng phần khoá để quyết định có bật tính năng hay không sẽ biến nó thành phần tập mới và làm mất tính khách quan của số đo; cần báo thật 40/59 cho v1 và đánh giá v2 trên bộ câu khoá mới viết độc lập. Ngoài ra, với 59 câu thì khoảng Wilson rộng tới 23 điểm phần trăm (55%–78%) chứ không dưới 5%."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "points": 4,
   "en": "<p>Implement <code>plan_sync(releases, current, incoming, may_lose=())</code> to decide which updated policy files can safely enter a production RAG store.</p><p><strong>Inputs:</strong></p><ul><li><code>releases</code>: a chronological list of <code>(path, sha, written_by, released_by)</code> tuples representing approval log entries.</li><li><code>current</code>: a dict mapping each currently indexed <code>path</code> to a set (or iterable) of rule IDs currently stored for that file.</li><li><code>incoming</code>: a dict mapping each candidate <code>path</code> to a tuple <code>(sha, raw_ids)</code> where <code>raw_ids</code> is a list of rule ID strings parsed from the file.</li><li><code>may_lose</code>: an optional collection of <code>path</code> strings explicitly approved by a human to delete rules in this run.</li></ul><p><strong>Rules:</strong></p><ol><li><strong>Four-eyes release log:</strong> Normalize <code>written_by</code> and <code>released_by</code> by lowercasing and collapsing runs of whitespace (<code>\" \".join(name.lower().split())</code>). An entry is valid only if both normalized names are non-empty and not equal. Ignore invalid entries completely. For each <code>path</code>, only the <em>latest valid</em> entry's <code>sha</code> is active (older released hashes are no longer accepted).</li><li><strong>Clean incoming IDs:</strong> Inspect only paths present in <code>incoming</code> (ignore any path that appears only in <code>current</code>; whole-file deletions are handled separately). For each <code>path</code> in <code>sorted(incoming)</code>, strip whitespace from each string in <code>raw_ids</code> and ignore empty strings to build the set <code>new_ids</code>. Let <code>old_ids = set(current.get(path, ()))</code> and <code>missing = old_ids - new_ids</code>.</li><li><strong>Check in this exact order</strong> and append one tuple <code>(path, status, detail)</code> per incoming path:<ul><li>If <code>path</code> has no active approved <code>sha</code> or its active <code>sha != incoming_sha</code>: <code>(path, \"unreleased\", \"not released\")</code>.</li><li>Else if <code>missing</code> is non-empty and <code>path not in may_lose</code>: <code>(path, \"blocked_loss\", f\"{len(missing)} missing\")</code>.</li><li>Else if any ID in <code>new_ids</code> is already owned by a <em>different</em> path in the initial <code>current</code> snapshot (<code>p != path</code>): let <code>clash</code> be those colliding IDs, and emit <code>(path, \"conflict\", \"owns \" + \",\".join(sorted(clash)))</code>. Evaluate each incoming path independently against the unchanged <code>current</code> snapshot: do not mutate <code>current</code> between paths, do not check collisions across different <code>incoming</code> files, and still count an ID in <code>current[p]</code> as a conflict even if <code>p</code> drops it in <code>incoming</code>.</li><li>Else accept the file: <code>(path, \"apply\", f\"+{len(new_ids - old_ids)} -{len(missing)}\")</code>.</li></ul></li></ol><p>Return the list of <code>(path, status, detail)</code> tuples ordered by <code>path</code>.</p>",
   "vi": "<p>Viết hàm <code>plan_sync(releases, current, incoming, may_lose=())</code> để quyết định tệp quy định nào được phép đi vào kho RAG ở production một cách an toàn.</p><p><strong>Đầu vào:</strong></p><ul><li><code>releases</code>: danh sách theo thứ tự thời gian các bộ <code>(path, sha, written_by, released_by)</code> ghi lịch sử duyệt tệp.</li><li><code>current</code>: dict ánh xạ từng <code>path</code> hiện có trong kho tới tập (hoặc iterable) mã quy định đang lưu của tệp đó.</li><li><code>incoming</code>: dict ánh xạ từng <code>path</code> mới đọc tới bộ <code>(sha, raw_ids)</code>, với <code>raw_ids</code> là danh sách chuỗi mã quy định tách từ tệp.</li><li><code>may_lose</code>: tập hợp tuỳ chọn các <code>path</code> đã có người duyệt cho phép mất quy định trong lượt chạy này.</li></ul><p><strong>Quy tắc:</strong></p><ol><li><strong>Duyệt hai người bốn mắt:</strong> Chuẩn hoá <code>written_by</code> và <code>released_by</code> bằng cách chuyển chữ thường và gộp khoảng trắng (<code>\" \".join(name.lower().split())</code>). Một dòng duyệt hợp lệ chỉ khi cả hai tên sau chuẩn hoá đều khác rỗng và khác nhau. Bỏ qua hoàn toàn các dòng không hợp lệ. Với mỗi <code>path</code>, chỉ mã <code>sha</code> của dòng hợp lệ <em>sau cùng</em> còn hiệu lực (không nhận lại mã cũ).</li><li><strong>Làm sạch mã đầu vào:</strong> Chỉ xét các <code>path</code> có mặt trong <code>incoming</code> (bỏ qua mọi <code>path</code> chỉ có trong <code>current</code>; việc xoá cả tệp được xử lý riêng). Với mỗi <code>path</code> theo thứ tự <code>sorted(incoming)</code>, cắt khoảng trắng hai đầu mỗi chuỗi trong <code>raw_ids</code> và bỏ chuỗi rỗng để tạo tập <code>new_ids</code>. Đặt <code>old_ids = set(current.get(path, ()))</code> và <code>missing = old_ids - new_ids</code>.</li><li><strong>Kiểm theo đúng thứ tự sau</strong> và ghi một bộ <code>(path, status, detail)</code> cho mỗi <code>path</code>:<ul><li>Nếu <code>path</code> chưa có <code>sha</code> hợp lệ hoặc <code>sha</code> hiệu lực <code>!= incoming_sha</code>: <code>(path, \"unreleased\", \"not released\")</code>.</li><li>Ngược lại, nếu <code>missing</code> khác rỗng và <code>path not in may_lose</code>: <code>(path, \"blocked_loss\", f\"{len(missing)} missing\")</code>.</li><li>Ngược lại, nếu có mã trong <code>new_ids</code> đang thuộc một <code>path</code> <em>khác</em> trong bản chụp <code>current</code> ban đầu (<code>p != path</code>): đặt <code>clash</code> là tập các mã đụng độ và ghi <code>(path, \"conflict\", \"owns \" + \",\".join(sorted(clash)))</code>. Đánh giá từng tệp trong <code>incoming</code> độc lập so với <code>current</code> ban đầu: không cập nhật <code>current</code> giữa chừng, không kiểm đụng độ chéo giữa hai tệp cùng trong <code>incoming</code>, và vẫn tính là đụng độ nếu mã nằm trong <code>current[p]</code> kể cả khi <code>p</code> bỏ mã đó trong lượt <code>incoming</code> này.</li><li>Ngược lại, chấp nhận cập nhật: <code>(path, \"apply\", f\"+{len(new_ids - old_ids)} -{len(missing)}\")</code>.</li></ul></li></ol><p>Trả về danh sách các bộ <code>(path, status, detail)</code> đã sắp xếp theo <code>path</code>.</p>",
   "cho": "from collections.abc import Collection, Iterable",
   "viet": "def plan_sync(\n    releases: list[tuple[str, str, str, str]],\n    current: dict[str, Iterable[str]],\n    incoming: dict[str, tuple[str, list[str]]],\n    may_lose: Collection[str] = (),\n) -> list[tuple[str, str, str]]:\n    # write your solution here\n    pass",
   "chay": "RELEASES = [\n    (\"handbook/leave.md\", \"sha-l1\", \"Minh\", \"Lan\"),\n    (\"handbook/leave.md\", \"sha-l2\", \"Minh\", \"Lan\"),\n    (\"handbook/leave.md\", \"sha-l3\", \"Minh\", \"  minh  \"),\n    (\"handbook/cod.md\", \"sha-c1\", \"An\", \"Binh\"),\n    (\"handbook/cod.md\", \"sha-c2\", \"An\", \"   \"),\n    (\"handbook/new.md\", \"sha-n1\", \"Lan\", \"Cuong\"),\n    (\"handbook/trim.md\", \"sha-t1\", \"An\", \"Lan\"),\n    (\"handbook/swap.md\", \"sha-s1\", \"Minh\", \"Cuong\"),\n    (\"handbook/steal.md\", \"sha-x1\", \"Binh\", \"Lan\"),\n    (\"handbook/old.md\", \"sha-o1\", \"An\", \"Binh\"),\n    (\"handbook/old.md\", \"sha-o2\", \"An\", \"Binh\"),\n    (\"handbook/rogue.md\", \"sha-r1\", \"Lan\", \"lan\"),\n]\nCURRENT = {\n    \"handbook/leave.md\": {\"LV-1\", \"LV-2\"},\n    \"handbook/cod.md\": {\"COD-1\", \"COD-2\", \"COD-3\"},\n    \"handbook/trim.md\": {\"TR-1\", \"TR-2\"},\n    \"handbook/swap.md\": {\"SW-1\", \"SW-2\"},\n    \"handbook/old.md\": {\"OLD-1\"},\n}\nINCOMING = {\n    \"handbook/leave.md\": (\"sha-l2\", [\" LV-1 \", \"LV-2\", \"LV-3\", \"\", \"   \", \"LV-1\"]),\n    \"handbook/cod.md\": (\"sha-c1\", [\"COD-1\"]),\n    \"handbook/new.md\": (\"sha-n1\", [\"NEW-1\", \"NEW-2\"]),\n    \"handbook/trim.md\": (\"sha-t1\", [\"TR-1\"]),\n    \"handbook/swap.md\": (\"sha-s1\", [\"SW-1\", \"SW-3\"]),\n    \"handbook/steal.md\": (\"sha-x1\", [\"X-1\", \"LV-2\", \"COD-1\"]),\n    \"handbook/old.md\": (\"sha-o1\", [\"OLD-1\"]),\n    \"handbook/rogue.md\": (\"sha-r1\", [\"RG-1\"]),\n    \"handbook/unseen.md\": (\"sha-u1\", [\"U-1\"]),\n}\nfor row in plan_sync(RELEASES, CURRENT, INCOMING, may_lose={\"handbook/trim.md\"}):\n    print(f\"{row[0]} | {row[1]} | {row[2]}\")\nprint(\"empty:\", plan_sync([], {}, {}))",
   "giai": "def plan_sync(\n    releases: list[tuple[str, str, str, str]],\n    current: dict[str, Iterable[str]],\n    incoming: dict[str, tuple[str, list[str]]],\n    may_lose: Collection[str] = (),\n) -> list[tuple[str, str, str]]:\n    def norm(name: str) -> str:\n        return \" \".join(name.lower().split())\n\n    active: dict[str, str] = {}\n    for path, sha, writer, reviewer in releases:\n        w, r = norm(writer), norm(reviewer)\n        if w and r and w != r:\n            active[path] = sha\n\n    allowed_loss = set(may_lose)\n    current_sets = {p: set(ids) for p, ids in current.items()}\n    result: list[tuple[str, str, str]] = []\n    for path in sorted(incoming):\n        sha, raw_ids = incoming[path]\n        new_ids = {rid.strip() for rid in raw_ids if rid.strip()}\n        old_ids = current_sets.get(path, set())\n        missing = old_ids - new_ids\n        if active.get(path) != sha:\n            result.append((path, \"unreleased\", \"not released\"))\n            continue\n        if missing and path not in allowed_loss:\n            result.append((path, \"blocked_loss\", f\"{len(missing)} missing\"))\n            continue\n        other_ids = set().union(*(ids for p, ids in current_sets.items() if p != path))\n        clash = new_ids & other_ids\n        if clash:\n            result.append((path, \"conflict\", \"owns \" + \",\".join(sorted(clash))))\n            continue\n        result.append((path, \"apply\", f\"+{len(new_ids - old_ids)} -{len(missing)}\"))\n    return result",
   "rubric": [
    [
     "four_eyes",
     "Normalizes author/reviewer names, ignores invalid entries, and keeps only the latest valid sha per path",
     "Chuẩn hoá tên người viết/duyệt, bỏ qua dòng không hợp lệ và chỉ giữ sha hợp lệ sau cùng của mỗi tệp",
     1
    ],
    [
     "loss_guard",
     "Detects missing rule IDs by set difference and blocks unless path is in may_lose",
     "Phát hiện mã quy định bị mất bằng hiệu tập hợp và chặn nếu tệp không nằm trong may_lose",
     1
    ],
    [
     "conflict",
     "Detects cross-file rule ID collisions against other paths in current and formats sorted IDs",
     "Phát hiện đụng mã quy định với tệp khác trong current và in danh sách mã đã sắp xếp",
     1
    ],
    [
     "cleaning",
     "Strips whitespace, drops empty IDs, checks guards in order, and returns sorted results",
     "Làm sạch khoảng trắng, bỏ mã rỗng, kiểm đúng thứ tự ưu tiên và trả kết quả sắp theo path",
     1
    ]
   ],
   "sai": [
    [
     "no_name_norm",
     "        return \" \".join(name.lower().split())",
     "        return name"
    ],
    [
     "allow_rollback",
     "    active: dict[str, str] = {}\n    for path, sha, writer, reviewer in releases:\n        w, r = norm(writer), norm(reviewer)\n        if w and r and w != r:\n            active[path] = sha",
     "    active: dict[str, set[str]] = {}\n    for path, sha, writer, reviewer in releases:\n        w, r = norm(writer), norm(reviewer)\n        if w and r and w != r:\n            active.setdefault(path, set()).add(sha)"
    ],
    [
     "count_only_loss",
     "        if missing and path not in allowed_loss:",
     "        if len(new_ids) < len(old_ids) and path not in allowed_loss:"
    ],
    [
     "skip_may_lose",
     "        if missing and path not in allowed_loss:",
     "        if missing:"
    ],
    [
     "no_id_strip",
     "        new_ids = {rid.strip() for rid in raw_ids if rid.strip()}",
     "        new_ids = set(raw_ids)"
    ]
   ],
   "dung": [
    [
     "explicit_other_loop",
     "        other_ids = set().union(*(ids for p, ids in current_sets.items() if p != path))",
     "        other_ids = {rid for p, ids in current_sets.items() if p != path for rid in ids}"
    ],
    [
     "elif_chain",
     "        if active.get(path) != sha:\n            result.append((path, \"unreleased\", \"not released\"))\n            continue\n        if missing and path not in allowed_loss:\n            result.append((path, \"blocked_loss\", f\"{len(missing)} missing\"))\n            continue\n        other_ids = set().union(*(ids for p, ids in current_sets.items() if p != path))\n        clash = new_ids & other_ids\n        if clash:\n            result.append((path, \"conflict\", \"owns \" + \",\".join(sorted(clash))))\n            continue\n        result.append((path, \"apply\", f\"+{len(new_ids - old_ids)} -{len(missing)}\"))",
     "        other_ids = {rid for p, ids in current_sets.items() if p != path for rid in ids}\n        clash = new_ids & other_ids\n        if active.get(path) != sha:\n            result.append((path, \"unreleased\", \"not released\"))\n        elif missing and path not in allowed_loss:\n            result.append((path, \"blocked_loss\", f\"{len(missing)} missing\"))\n        elif clash:\n            result.append((path, \"conflict\", \"owns \" + \",\".join(sorted(clash))))\n        else:\n            result.append((path, \"apply\", f\"+{len(new_ids - old_ids)} -{len(missing)}\"))"
    ]
   ],
   "ket_qua": "handbook/cod.md | blocked_loss | 2 missing\nhandbook/leave.md | apply | +1 -0\nhandbook/new.md | apply | +2 -0\nhandbook/old.md | unreleased | not released\nhandbook/rogue.md | unreleased | not released\nhandbook/steal.md | conflict | owns COD-1,LV-2\nhandbook/swap.md | blocked_loss | 1 missing\nhandbook/trim.md | apply | +0 -1\nhandbook/unseen.md | unreleased | not released\nempty: []"
  },
  {
   "id": "PT3-B",
   "points": 4,
   "en": "<p>Implement <code>search_and_expand(question, ask_date, role, corpus, step, raw_search, max_steps=4, max_chunks=8)</code> to run a bounded multi-step retrieval tool that enforces access and effective-date filters inside the tool and then performs small-to-big whole-article expansion.</p><p><strong>Inputs:</strong></p><ul><li><code>question</code>: the user's question string.</li><li><code>ask_date</code>: ISO date string <code>\"YYYY-MM-DD\"</code> representing the effective date of the query.</li><li><code>role</code>: the caller's role string (exact case-sensitive match; <code>\"\"</code> means unauthenticated/public only).</li><li><code>corpus</code>: list of <code>Chunk(id, part, access, valid_from, valid_to)</code> objects with unique <code>(id, part)</code> pairs. <code>valid_to</code> is <code>\"\"</code> when a passage has no end date.</li><li><code>step(question, seen)</code>: callable representing the planner; receives <code>question</code> and a list of currently collected <code>(id, part)</code> tuples, and returns a dict such as <code>{\"search\": \"...\"}</code> or <code>{\"done\": True}</code> (may return malformed values or raise an <code>Exception</code>).</li><li><code>raw_search(query)</code>: internal search callable that always returns an iterable of raw <code>(id, part)</code> tuples without raising, <em>without</em> access or date filtering (may include duplicates or unknown/forbidden chunks).</li><li><code>max_steps</code>: maximum number of executed search calls (default 4).</li><li><code>max_chunks</code>: chunk budget governing small-to-big expansion (default 8; collected <code>hits</code> are never truncated).</li></ul><p><strong>Rules:</strong></p><ol><li><strong>Tool-side access &amp; date filter:</strong> A <code>Chunk</code> is allowed iff (<code>chunk.access == \"moi-nguoi\"</code> or (<code>role != \"\"</code> and <code>chunk.access == role</code>)) AND <code>chunk.valid_from &lt;= ask_date</code> AND (<code>chunk.valid_to == \"\"</code> or <code>ask_date &lt;= chunk.valid_to</code>). Discard any <code>(id, part)</code> returned by <code>raw_search</code> that is not allowed.</li><li><strong>Bounded search loop:</strong> Maintain unique allowed <code>hits: list[tuple[str, int]]</code> (first-seen order) and <code>asked: set[str]</code>. Repeat:<ul><li>Call <code>said = step(question, list(hits))</code>. If it raises an <code>Exception</code> or <code>not isinstance(said, dict)</code>, stop with reason <code>\"error\"</code>.</li><li>If <code>said.get(\"done\") is True</code>, stop with reason <code>\"done\"</code>.</li><li>Read <code>q = said.get(\"search\")</code>. If <code>not isinstance(q, str)</code> or <code>not q.strip()</code>, stop with reason <code>\"error\"</code>.</li><li>Normalize <code>key = \" \".join(q.lower().split())</code>. If <code>key in asked</code>, stop with reason <code>\"repeat\"</code>.</li><li>If <code>len(asked) &gt;= max_steps</code>, stop with reason <code>\"limit\"</code>.</li><li>Add <code>key</code> to <code>asked</code>, call <code>raw_search(q.strip())</code>, filter to allowed chunks not yet in <code>hits</code> (deduplicating within the call while keeping order). If no new allowed chunks remain, stop with reason <code>\"empty\"</code>; otherwise extend <code>hits</code>.</li></ul></li><li><strong>Small-to-big expansion:</strong> Group <code>hits</code> by <code>id</code> in first-seen <code>id</code> order. Start with <code>room = max_chunks - len(hits)</code>. For each <code>id</code>, let <code>found_parts</code> be its hit tuples (in hit order) and <code>all_parts</code> be all allowed <code>(id, part)</code> tuples for that <code>id</code> sorted ascending by <code>part</code>. Let <code>extra = len(all_parts) - len(found_parts)</code>. If <code>extra &lt;= room</code>, subtract <code>extra</code> from <code>room</code> and emit <code>all_parts</code>; otherwise emit <code>found_parts</code>. Never truncate <code>hits</code>: if <code>len(hits) &gt; max_chunks</code> (making <code>room &lt; 0</code>), no passage expands and all collected <code>hits</code> are still returned in grouped order.</li></ol><p>Return <code>(expanded, reason)</code>.</p>",
   "vi": "<p>Viết hàm <code>search_and_expand(question, ask_date, role, corpus, step, raw_search, max_steps=4, max_chunks=8)</code> chạy công cụ tìm kiếm nhiều bước có phanh, tự lọc quyền xem và ngày hiệu lực ngay bên trong công cụ, rồi mở rộng từ mẩu nhỏ sang cả điều luật (small-to-big).</p><p><strong>Đầu vào:</strong></p><ul><li><code>question</code>: chuỗi câu hỏi của người dùng.</li><li><code>ask_date</code>: chuỗi ngày ISO <code>\"YYYY-MM-DD\"</code> cần tra cứu.</li><li><code>role</code>: vai người hỏi (so khớp chính xác có phân biệt hoa thường; <code>\"\"</code> nghĩa là chỉ xem phần công khai).</li><li><code>corpus</code>: danh sách các đối tượng <code>Chunk(id, part, access, valid_from, valid_to)</code> có các cặp <code>(id, part)</code> phân biệt. <code>valid_to</code> bằng <code>\"\"</code> nếu chưa hết hạn.</li><li><code>step(question, seen)</code>: hàm đại diện bộ lập kế hoạch; nhận <code>question</code> và danh sách các bộ <code>(id, part)</code> đã tìm thấy, trả về dict dạng <code>{\"search\": \"...\"}</code> hoặc <code>{\"done\": True}</code> (có thể trả sai định dạng hoặc ném ngoại lệ <code>Exception</code>).</li><li><code>raw_search(query)</code>: hàm tìm thô nội bộ luôn trả về iterable gồm các bộ <code>(id, part)</code> và không ném ngoại lệ, <em>chưa</em> lọc quyền hay ngày (có thể trùng hoặc chứa mẩu bị cấm/hết hạn).</li><li><code>max_steps</code>: số lượt tìm kiếm tối đa được thực thi (mặc định 4).</li><li><code>max_chunks</code>: ngân sách số mẩu cho bước mở rộng sang cả điều luật (mặc định 8; không bao giờ cắt bớt các <code>hits</code> đã thu được).</li></ul><p><strong>Quy tắc:</strong></p><ol><li><strong>Lọc quyền và ngày trong công cụ:</strong> Một <code>Chunk</code> được phép xem khi và chỉ khi (<code>chunk.access == \"moi-nguoi\"</code> hoặc (<code>role != \"\"</code> và <code>chunk.access == role</code>)) VÀ <code>chunk.valid_from &lt;= ask_date</code> VÀ (<code>chunk.valid_to == \"\"</code> hoặc <code>ask_date &lt;= chunk.valid_to</code>). Bỏ mọi bộ <code>(id, part)</code> từ <code>raw_search</code> không thuộc tập được phép.</li><li><strong>Vòng lặp tìm có phanh:</strong> Giữ danh sách <code>hits: list[tuple[str, int]]</code> không lặp (theo thứ tự gặp lần đầu) và tập <code>asked: set[str]</code>. Lặp:<ul><li>Gọi <code>said = step(question, list(hits))</code>. Nếu ném ngoại lệ <code>Exception</code> hoặc <code>not isinstance(said, dict)</code>, dừng với lý do <code>\"error\"</code>.</li><li>Nếu <code>said.get(\"done\") is True</code>, dừng với lý do <code>\"done\"</code>.</li><li>Đọc <code>q = said.get(\"search\")</code>. Nếu <code>not isinstance(q, str)</code> hoặc <code>not q.strip()</code>, dừng với lý do <code>\"error\"</code>.</li><li>Chuẩn hoá <code>key = \" \".join(q.lower().split())</code>. Nếu <code>key in asked</code>, dừng với lý do <code>\"repeat\"</code>.</li><li>Nếu <code>len(asked) &gt;= max_steps</code>, dừng với lý do <code>\"limit\"</code>.</li><li>Thêm <code>key</code> vào <code>asked</code>, gọi <code>raw_search(q.strip())</code>, lọc giữ các mẩu được phép chưa có trong <code>hits</code> (khử trùng trong lượt nhưng giữ thứ tự). Nếu không có mẩu mới nào, dừng với lý do <code>\"empty\"</code>; ngược lại nối vào <code>hits</code>.</li></ul></li><li><strong>Mở rộng sang cả điều luật:</strong> Gom <code>hits</code> theo <code>id</code> theo thứ tự <code>id</code> xuất hiện lần đầu. Đặt <code>room = max_chunks - len(hits)</code>. Với từng <code>id</code>, gọi <code>found_parts</code> là các bộ đã trúng của <code>id</code> đó (theo thứ tự trúng) và <code>all_parts</code> là toàn bộ các bộ <code>(id, part)</code> được phép của <code>id</code> đó sắp tăng dần theo <code>part</code>. Đặt <code>extra = len(all_parts) - len(found_parts)</code>. Nếu <code>extra &lt;= room</code>, trừ <code>extra</code> khỏi <code>room</code> rồi xuất <code>all_parts</code>; ngược lại xuất <code>found_parts</code>. Không bao giờ cắt bớt <code>hits</code>: nếu <code>len(hits) &gt; max_chunks</code> (làm <code>room &lt; 0</code>), không điều nào được mở rộng và toàn bộ <code>hits</code> vẫn được trả về theo thứ tự đã gom nhóm.</li></ol><p>Trả về <code>(expanded, reason)</code>.</p>",
   "cho": "from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Chunk:\n    id: str\n    part: int\n    access: str\n    valid_from: str\n    valid_to: str",
   "viet": "def search_and_expand(\n    question: str,\n    ask_date: str,\n    role: str,\n    corpus: list[Chunk],\n    step,\n    raw_search,\n    max_steps: int = 4,\n    max_chunks: int = 8,\n) -> tuple[list[tuple[str, int]], str]:\n    # write your solution here\n    pass",
   "chay": "CORPUS = [\n    Chunk(\"BHXH-33\", 1, \"moi-nguoi\", \"2025-07-01\", \"\"),\n    Chunk(\"BHXH-33\", 2, \"moi-nguoi\", \"2025-07-01\", \"\"),\n    Chunk(\"BHXH-33\", 3, \"moi-nguoi\", \"2025-07-01\", \"\"),\n    Chunk(\"BHXH-33\", 4, \"moi-nguoi\", \"2025-07-01\", \"\"),\n    Chunk(\"BHXH-53-2025\", 1, \"moi-nguoi\", \"2025-07-01\", \"2026-06-30\"),\n    Chunk(\"BHXH-53\", 1, \"moi-nguoi\", \"2026-07-01\", \"\"),\n    Chunk(\"BHXH-53\", 2, \"moi-nguoi\", \"2026-07-01\", \"\"),\n    Chunk(\"BL26-1\", 1, \"nhan-su\", \"2026-01-01\", \"\"),\n    Chunk(\"BL26-1\", 2, \"nhan-su\", \"2026-01-01\", \"\"),\n    Chunk(\"LONG-1\", 1, \"moi-nguoi\", \"2026-01-01\", \"\"),\n    Chunk(\"LONG-1\", 2, \"moi-nguoi\", \"2026-01-01\", \"\"),\n    Chunk(\"LONG-1\", 3, \"moi-nguoi\", \"2026-01-01\", \"\"),\n    Chunk(\"LONG-1\", 4, \"moi-nguoi\", \"2026-01-01\", \"\"),\n    Chunk(\"LONG-1\", 5, \"moi-nguoi\", \"2026-01-01\", \"\"),\n]\nINDEX = {\n    \"contrib\": [(\"BHXH-33\", 4), (\"BHXH-33\", 4)],\n    \"long\": [(\"LONG-1\", 3)],\n    \"birth\": [(\"BHXH-53-2025\", 1), (\"BHXH-53\", 2)],\n    \"wage\": [(\"BL26-1\", 1)],\n    \"both\": [(\"BL26-1\", 1), (\"BHXH-53\", 1)],\n    \"missing\": [(\"GHOST-1\", 1)],\n}\ndef make_plan(*items):\n    it = iter(items)\n    return lambda q, seen: next(it)\ndef raw(q):\n    return INDEX.get(q.lower(), [])\n\n# 1. Normal expansion fits first article (4 parts), second exceeds room (budget 6)\nprint(\"expand:\", search_and_expand(\"q\", \"2026-08-01\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"contrib\"}, {\"search\": \"long\"}, {\"done\": True}), raw, max_chunks=6))\n# 2. Boundary dates: 2026-06-30 sees old version, 2026-07-01 sees new version\nprint(\"old_day:\", search_and_expand(\"q\", \"2026-06-30\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"birth\"}, {\"done\": True}), raw))\nprint(\"new_day:\", search_and_expand(\"q\", \"2026-07-01\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"birth\"}, {\"done\": True}), raw))\n# 3. Access control: nhan-su sees BL26-1, nhan-vien and NHAN-SU do not\nprint(\"hr:\", search_and_expand(\"q\", \"2026-08-01\", \"nhan-su\", CORPUS,\n    make_plan({\"search\": \"wage\"}, {\"done\": True}), raw))\nprint(\"driver:\", search_and_expand(\"q\", \"2026-08-01\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"wage\"}, {\"done\": True}), raw))\nprint(\"upper:\", search_and_expand(\"q\", \"2026-08-01\", \"NHAN-SU\", CORPUS,\n    make_plan({\"search\": \"both\"}, {\"done\": True}), raw))\n# 4. Brakes: repeat (case/space), limit, empty, error (bad dict & exception)\nprint(\"repeat:\", search_and_expand(\"q\", \"2026-08-01\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"contrib\"}, {\"search\": \"  CONTRIB  \"}), raw))\nprint(\"limit:\", search_and_expand(\"q\", \"2026-08-01\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"contrib\"}, {\"search\": \"long\"}, {\"search\": \"birth\"}), raw, max_steps=2))\nprint(\"empty:\", search_and_expand(\"q\", \"2026-08-01\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"contrib\"}, {\"search\": \"missing\"}), raw))\nprint(\"bad_val:\", search_and_expand(\"q\", \"2026-08-01\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"contrib\"}, {\"search\": \"   \"}), raw))\nprint(\"crash:\", search_and_expand(\"q\", \"2026-08-01\", \"nhan-vien\", CORPUS,\n    make_plan({\"search\": \"contrib\"}), raw))",
   "giai": "def search_and_expand(\n    question: str,\n    ask_date: str,\n    role: str,\n    corpus: list[Chunk],\n    step,\n    raw_search,\n    max_steps: int = 4,\n    max_chunks: int = 8,\n) -> tuple[list[tuple[str, int]], str]:\n    allowed: set[tuple[str, int]] = set()\n    parts_by_id: dict[str, list[tuple[str, int]]] = {}\n    for c in corpus:\n        role_ok = c.access == \"moi-nguoi\" or (role != \"\" and c.access == role)\n        date_ok = c.valid_from <= ask_date and (c.valid_to == \"\" or ask_date <= c.valid_to)\n        if role_ok and date_ok:\n            pair = (c.id, c.part)\n            allowed.add(pair)\n            parts_by_id.setdefault(c.id, []).append(pair)\n    for pid in parts_by_id:\n        parts_by_id[pid].sort(key=lambda x: x[1])\n\n    hits: list[tuple[str, int]] = []\n    seen: set[tuple[str, int]] = set()\n    asked: set[str] = set()\n    reason = \"done\"\n    while True:\n        try:\n            said = step(question, list(hits))\n        except Exception:\n            reason = \"error\"\n            break\n        if not isinstance(said, dict):\n            reason = \"error\"\n            break\n        if said.get(\"done\") is True:\n            reason = \"done\"\n            break\n        q = said.get(\"search\")\n        if not isinstance(q, str) or not q.strip():\n            reason = \"error\"\n            break\n        key = \" \".join(q.lower().split())\n        if key in asked:\n            reason = \"repeat\"\n            break\n        if len(asked) >= max_steps:\n            reason = \"limit\"\n            break\n        asked.add(key)\n        new_hits: list[tuple[str, int]] = []\n        for pair in raw_search(q.strip()):\n            if pair in allowed and pair not in seen:\n                seen.add(pair)\n                new_hits.append(pair)\n        if not new_hits:\n            reason = \"empty\"\n            break\n        hits.extend(new_hits)\n\n    grouped: dict[str, list[tuple[str, int]]] = {}\n    for pair in hits:\n        grouped.setdefault(pair[0], []).append(pair)\n    room = max_chunks - len(hits)\n    expanded: list[tuple[str, int]] = []\n    for pid, found_parts in grouped.items():\n        all_parts = parts_by_id[pid]\n        extra = len(all_parts) - len(found_parts)\n        if extra <= room:\n            room -= extra\n            expanded.extend(all_parts)\n        else:\n            expanded.extend(found_parts)\n    return expanded, reason",
   "rubric": [
    [
     "access_date",
     "Enforces exact case-sensitive role check and inclusive valid_from/valid_to bounds inside the tool",
     "Lọc chính xác quyền xem phân biệt hoa thường và khoảng ngày valid_from/valid_to trong công cụ",
     1
    ],
    [
     "loop_brakes",
     "Stops cleanly on done, repeat (normalized), limit, empty, and malformed/crashing step calls",
     "Dừng đúng trên các phanh done, repeat (đã chuẩn hoá), limit, empty và lỗi từ step",
     1
    ],
    [
     "dedup",
     "Deduplicates hits while preserving first-seen order across and within raw_search calls",
     "Khử trùng mẩu nhưng giữ nguyên thứ tự gặp lần đầu trong và giữa các lượt raw_search",
     1
    ],
    [
     "expand",
     "Expands passages to full sorted allowed parts only when extra chunks fit in remaining room",
     "Mở rộng sang đủ các phần được phép đã sắp xếp chỉ khi số mẩu thêm vừa phần room còn lại",
     1
    ]
   ],
   "sai": [
    [
     "case_insensitive_role",
     "        role_ok = c.access == \"moi-nguoi\" or (role != \"\" and c.access == role)",
     "        role_ok = c.access == \"moi-nguoi\" or (role != \"\" and c.access.lower() == role.lower())"
    ],
    [
     "strict_date_bounds",
     "        date_ok = c.valid_from <= ask_date and (c.valid_to == \"\" or ask_date <= c.valid_to)",
     "        date_ok = c.valid_from < ask_date and (c.valid_to == \"\" or ask_date < c.valid_to)"
    ],
    [
     "no_query_norm",
     "        key = \" \".join(q.lower().split())",
     "        key = q"
    ],
    [
     "forget_subtract_room",
     "        if extra <= room:\n            room -= extra\n            expanded.extend(all_parts)",
     "        if extra <= room:\n            expanded.extend(all_parts)"
    ],
    [
     "off_by_one_limit",
     "        if len(asked) >= max_steps:",
     "        if len(asked) > max_steps:"
    ]
   ],
   "dung": [
    [
     "tuple_check_and_helper",
     "    grouped: dict[str, list[tuple[str, int]]] = {}\n    for pair in hits:\n        grouped.setdefault(pair[0], []).append(pair)\n    room = max_chunks - len(hits)\n    expanded: list[tuple[str, int]] = []\n    for pid, found_parts in grouped.items():\n        all_parts = parts_by_id[pid]\n        extra = len(all_parts) - len(found_parts)\n        if extra <= room:\n            room -= extra\n            expanded.extend(all_parts)\n        else:\n            expanded.extend(found_parts)\n    return expanded, reason",
     "    order = list(dict.fromkeys(pid for pid, _ in hits))\n    room = max_chunks - len(hits)\n    expanded: list[tuple[str, int]] = []\n    for pid in order:\n        found_parts = [p for p in hits if p[0] == pid]\n        all_parts = parts_by_id[pid]\n        extra = len(all_parts) - len(found_parts)\n        if extra <= room:\n            room -= extra\n            expanded += all_parts\n        else:\n            expanded += found_parts\n    return expanded, reason"
    ]
   ],
   "ket_qua": "expand: ([('BHXH-33', 1), ('BHXH-33', 2), ('BHXH-33', 3), ('BHXH-33', 4), ('LONG-1', 3)], 'done')\nold_day: ([('BHXH-53-2025', 1)], 'done')\nnew_day: ([('BHXH-53', 1), ('BHXH-53', 2)], 'done')\nhr: ([('BL26-1', 1), ('BL26-1', 2)], 'done')\ndriver: ([], 'empty')\nupper: ([('BHXH-53', 1), ('BHXH-53', 2)], 'done')\nrepeat: ([('BHXH-33', 1), ('BHXH-33', 2), ('BHXH-33', 3), ('BHXH-33', 4)], 'repeat')\nlimit: ([('BHXH-33', 1), ('BHXH-33', 2), ('BHXH-33', 3), ('BHXH-33', 4), ('LONG-1', 3)], 'limit')\nempty: ([('BHXH-33', 1), ('BHXH-33', 2), ('BHXH-33', 3), ('BHXH-33', 4)], 'empty')\nbad_val: ([('BHXH-33', 1), ('BHXH-33', 2), ('BHXH-33', 3), ('BHXH-33', 4)], 'error')\ncrash: ([('BHXH-33', 1), ('BHXH-33', 2), ('BHXH-33', 3), ('BHXH-33', 4)], 'error')"
  }
 ]
});
