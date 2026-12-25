/**
 * RAG & Vector Search: đề PT2. Soạn 25/12/2026 từ bài học của khoá (chương 5 tới 8), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/RAG-VECTOR-SEARCH-PT2.mjs --apply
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
 "thuTu": 2,
 "ma": "PT2",
 "tu": 5,
 "den": 8,
 "tenEn": "Hybrid Search, Reranking, Grounding, and RAG Evaluation",
 "tenVi": "Tìm kiếm lai, Rerank, Grounding và Đánh giá hệ RAG",
 "moTaEn": "This exam tests how to combine vector search, PostgreSQL full-text search, direct lookup, and reranking into a resilient retrieval pipeline. It also evaluates answer grounding, citation verification, and golden-set testing with automated release gates.",
 "moTaVi": "Đề thi kiểm tra cách kết hợp tìm kiếm vector, full-text search trên PostgreSQL, tra cứu trực tiếp và rerank thành một luồng tìm kiếm bền vững. Đề cũng đánh giá kỹ năng đảm bảo câu trả lời có căn cứ, kiểm chứng trích dẫn và xây dựng bộ câu hỏi chuẩn kèm cửa kiểm phát hành tự động.",
 "cau": [
  {
   "ch": 5,
   "nguon": "rag-5-1-han-che-vector-thuan",
   "en": "An internal policy assistant reports an overall <code>hit@5</code> of 60% across 63 test queries, so a teammate proposes paying for a larger embedding model. When you break the score down by query type, you see: normal 25/28, unaccented Vietnamese 1/16, date-sensitive 8/9, and exact codes/article numbers 4/10. What should you do next?",
   "vi": "Một trợ lý tra cứu quy định nội bộ đạt <code>hit@5</code> tổng thể 60% trên 63 câu thử, nên đồng nghiệp đề xuất mua mô hình embedding lớn hơn. Khi tách điểm theo từng loại câu hỏi, bạn thấy: câu thường 25/28, tiếng Việt không dấu 1/16, câu theo ngày 8/9, còn câu có mã/số điều 4/10. Bước tiếp theo hợp lý nhất là gì?",
   "pa": [
    [
     "Keep the current embedding model and add targeted fixes for unaccented text and exact lookups",
     "Giữ mô hình embedding hiện tại và bổ sung cách xử lý riêng cho chữ không dấu và tra cứu số điều"
    ],
    [
     "Upgrade to a higher-dimensional embedding model because 60% overall recall is too low for production",
     "Nâng cấp lên mô hình embedding nhiều chiều hơn vì độ phủ tổng 60% là quá thấp để chạy thật"
    ],
    [
     "Lower the chunk size across all documents so vector search separates normal queries from numbered ones",
     "Giảm kích thước mọi đoạn văn để tìm kiếm vector tự phân biệt được câu thường với câu có số điều"
    ],
    [
     "Drop the unaccented and numbered questions from the benchmark because embeddings only measure semantics",
     "Loại các câu không dấu và câu nêu số điều khỏi bộ thử vì embedding chỉ dùng để đo ngữ nghĩa"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Breaking down the average shows normal semantic queries already work well (25/28), while failures cluster in unaccented queries and exact article numbers where larger embedding models still struggle. Upgrading the embedding model is tempting from a single 60% headline number, but it spends money without fixing the actual failure modes.",
   "gtVi": "Tách điểm theo loại câu cho thấy tìm theo nghĩa đã khá ổn (25/28), còn lỗi tập trung ở câu không dấu và số điều luật — hai chỗ mà mô hình embedding lớn hơn vẫn yếu. Nhìn con số trung bình 60% rất dễ muốn nâng cấp mô hình, nhưng làm vậy vừa tốn kém vừa không chữa đúng nguyên nhân."
  },
  {
   "ch": 5,
   "nguon": "rag-5-2-tsvector",
   "en": "Your PostgreSQL full-text query passes user input directly into <code>to_tsquery('simple', %(q)s)</code>. One morning a user types <code>leave &amp; (unpaid</code>, causing a database syntax error that fills your error logs. How should you fix the query builder for full-sentence questions?",
   "vi": "Truy vấn full-text trên PostgreSQL truyền thẳng câu người dùng gõ vào <code>to_tsquery('simple', %(q)s)</code>. Một sáng nọ, có người gõ <code>leave &amp; (unpaid</code> khiến cơ sở dữ liệu báo lỗi cú pháp và làm tràn nhật ký. Bạn sửa bộ tạo truy vấn thế nào cho các câu hỏi nguyên câu?",
   "pa": [
    [
     "Extract word tokens with a regex like <code>\\w+</code> and join unique tokens with <code> | </code> before passing to <code>to_tsquery</code>",
     "Tách các từ bằng biểu thức chính quy như <code>\\w+</code> rồi nối các từ không trùng bằng <code> | </code> trước khi đưa vào <code>to_tsquery</code>"
    ],
    [
     "Switch directly to <code>websearch_to_tsquery('simple', %(q)s)</code> so PostgreSQL ignores broken operators and matches full sentences",
     "Đổi thẳng sang <code>websearch_to_tsquery('simple', %(q)s)</code> để PostgreSQL bỏ qua toán tử lỗi và khớp được câu hỏi nguyên câu"
    ],
    [
     "Escape single quotes around <code>%(q)s</code> in Python string formatting so PostgreSQL treats parentheses as literal characters",
     "Chèn ký tự thoát quanh dấu nháy đơn của <code>%(q)s</code> bằng chuỗi Python để PostgreSQL coi dấu ngoặc như chữ bình thường"
    ],
    [
     "Catch the database syntax error and silently return the top five rows by ID so the user always sees a result",
     "Bắt lỗi cú pháp từ cơ sở dữ liệu rồi âm thầm trả về năm dòng đầu theo mã để người dùng lúc nào cũng thấy kết quả"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because <code>to_tsquery</code> parses operators like <code>&amp;</code>, <code>|</code>, and parentheses, raw user text can trigger syntax errors; extracting <code>\\w+</code> tokens and joining with <code> | </code> both sanitizes input and allows any matching word to score. Switching to <code>websearch_to_tsquery</code> avoids syntax errors, but it requires every word in a full sentence to appear in the same passage, returning zero results on natural questions.",
   "gtVi": "<code>to_tsquery</code> đọc chuỗi đầu vào như một ngôn ngữ nhỏ có <code>&amp;</code>, <code>|</code> và ngoặc nên chữ thô dễ gây lỗi cú pháp; tách từ bằng <code>\\w+</code> rồi nối bằng <code> | </code> vừa chặn lỗi vừa cho phép khớp từng từ. Đổi sang <code>websearch_to_tsquery</code> tuy hết lỗi cú pháp nhưng lại đòi mọi từ trong câu hỏi phải có mặt cùng lúc, khiến câu hỏi tự nhiên ra 0 kết quả."
  },
  {
   "ch": 5,
   "nguon": "rag-5-2-tsvector",
   "en": "After moving your Vietnamese handbook database to a fresh PostgreSQL container, users searching <code>\"điều 97\"</code> via <code>to_tsvector('simple', text)</code> stop matching passages that begin with <code>\"Điều 97\"</code>, even though ASCII queries still work. What is the most likely cause?",
   "vi": "Sau khi chuyển cơ sở dữ liệu sổ tay tiếng Việt sang một container PostgreSQL mới, người dùng tìm <code>\"điều 97\"</code> qua <code>to_tsvector('simple', text)</code> không còn khớp các đoạn mở đầu bằng <code>\"Điều 97\"</code>, dù các từ không dấu chữ Latinh vẫn khớp bình thường. Nguyên nhân có khả năng cao nhất là gì?",
   "pa": [
    [
     "The database was initialized with the <code>C</code> locale, which only lowercases ASCII letters <code>A</code> through <code>Z</code>",
     "Cơ sở dữ liệu được khởi tạo với locale <code>C</code>, vốn chỉ hạ chữ hoa thành thường trong khoảng ASCII từ <code>A</code> tới <code>Z</code>"
    ],
    [
     "The <code>simple</code> text-search configuration strips Vietnamese tone marks from queries but leaves them on stored documents",
     "Cấu hình tìm kiếm <code>simple</code> tự bỏ dấu thanh tiếng Việt ở câu truy vấn nhưng lại giữ nguyên dấu trên văn bản đã lưu"
    ],
    [
     "The GIN index on the generated <code>words</code> column was not rebuilt after adding <code>STORED</code> to the table",
     "Chỉ mục GIN trên cột sinh tự động <code>words</code> chưa được dựng lại sau khi thêm từ khoá <code>STORED</code> vào bảng"
    ],
    [
     "PostgreSQL treats numbers like <code>97</code> as stop words under the <code>simple</code> configuration and drops them",
     "PostgreSQL coi các con số như <code>97</code> là từ dừng trong cấu hình <code>simple</code> nên tự động bỏ đi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under the <code>C</code> locale, PostgreSQL's <code>lower()</code> only folds ASCII <code>A–Z</code>, so <code>\"Đ\"</code> stays uppercase and fails to match <code>\"đ\"</code>; creating the database with <code>C.UTF-8</code> or <code>en_US.UTF-8</code> fixes it. The <code>simple</code> configuration does not strip diacritics or drop numbers, which is why checking <code>SELECT lower('ĐIỀU')</code> catches this setup bug immediately.",
   "gtVi": "Với locale <code>C</code>, hàm <code>lower()</code> của PostgreSQL chỉ hạ chữ hoa ASCII <code>A–Z</code> nên chữ <code>\"Đ\"</code> không đổi thành <code>\"đ\"</code> và không khớp câu tìm kiếm; cần tạo cơ sở dữ liệu bằng <code>C.UTF-8</code> hoặc <code>en_US.UTF-8</code>. Cấu hình <code>simple</code> không tự bỏ dấu cũng không loại chữ số, nên chỉ cần chạy <code>SELECT lower('ĐIỀU')</code> là phát hiện ngay lỗi locale."
  },
  {
   "ch": 5,
   "nguon": "rag-5-3-ket-hop-diem",
   "en": "Consider the following RRF function run on two ranked lists with <code>k=60</code> versus <code>k=0</code>:<pre><code>def fuse(lists, k):\n    pts = {}\n    for found in lists:\n        for item in dict.fromkeys(found):\n            place = found.index(item) + 1\n            pts[item] = pts.get(item, 0.0) + 1.0 / (k + place)\n    return sorted(pts.items(), key=lambda x: (-x[1], x[0]))\n\nL1 = [\"A\", \"B\", \"C\", \"D\"]\nL2 = [\"D\", \"B\", \"C\", \"E\"]</code></pre>Which item ranks first with <code>k=60</code>, and what changes when you set <code>k=0</code>?",
   "vi": "Xét hàm RRF sau khi chạy trên hai danh sách đã xếp hạng với <code>k=60</code> so với <code>k=0</code>:<pre><code>def fuse(lists, k):\n    pts = {}\n    for found in lists:\n        for item in dict.fromkeys(found):\n            place = found.index(item) + 1\n            pts[item] = pts.get(item, 0.0) + 1.0 / (k + place)\n    return sorted(pts.items(), key=lambda x: (-x[1], x[0]))\n\nL1 = [\"A\", \"B\", \"C\", \"D\"]\nL2 = [\"D\", \"B\", \"C\", \"E\"]</code></pre>Phần tử nào đứng đầu khi <code>k=60</code>, và điều gì đổi khi đặt <code>k=0</code>?",
   "pa": [
    [
     "<code>B</code> wins at <code>k=60</code>; at <code>k=0</code>, top-1 dominates so <code>D</code> jumps first and <code>A</code> ties <code>B</code>",
     "<code>B</code> thắng ở <code>k=60</code>; ở <code>k=0</code>, hạng nhất áp đảo nên <code>D</code> lên đầu và <code>A</code> bằng <code>B</code>"
    ],
    [
     "<code>D</code> wins at <code>k=60</code>; at <code>k=0</code>, scores flatten out so <code>B</code> climbs into first place",
     "<code>D</code> thắng ở <code>k=60</code>; ở <code>k=0</code>, khoảng cách điểm phẳng ra nên <code>B</code> leo lên đầu"
    ],
    [
     "<code>B</code> wins at both <code>k=60</code> and <code>k=0</code> because <code>k</code> only rescales all scores evenly",
     "<code>B</code> thắng ở cả hai mức vì đổi <code>k</code> chỉ nhân lại toàn bộ điểm theo cùng hệ số"
    ],
    [
     "<code>A</code> wins at <code>k=60</code> because it leads <code>L1</code>, while <code>k=0</code> raises <code>ZeroDivisionError</code>",
     "<code>A</code> thắng ở <code>k=60</code> vì đứng đầu <code>L1</code>, còn <code>k=0</code> ném ra lỗi <code>ZeroDivisionError</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "At <code>k=60</code>, <code>B</code> scores <code>1/62 + 1/62 = 0.0323</code>, beating <code>D</code> (<code>1/64 + 1/61 = 0.0320</code>). At <code>k=0</code>, <code>place</code> starts at 1 (no division by zero), so <code>D</code> gets <code>1.25</code> and single-list <code>A</code> gets <code>1.0</code>—tying <code>B</code> (<code>0.5 + 0.5</code>); the constant 60 prevents one list's rank-1 from overpowering consensus.",
   "gtVi": "Ở <code>k=60</code>, <code>B</code> đạt <code>1/62 + 1/62 = 0,0323</code>, thắng <code>D</code> (<code>1/64 + 1/61 = 0,0320</code>). Khi <code>k=0</code>, <code>place</code> bắt đầu từ 1 (không chia cho 0), nên <code>D</code> đạt <code>1,25</code> còn <code>A</code> dù chỉ có ở một danh sách vẫn đạt <code>1,0</code>, bằng <code>B</code>; hằng số 60 giúp hạng đầu bớt dốc để một danh sách không tự quyết."
  },
  {
   "ch": 5,
   "nguon": "rag-5-4-thuc-hanh-hybrid",
   "en": "In your single-query hybrid SQL CTE, vector and full-text hits get <code>1.0 / (60 + place)</code>, while direct article matches in <code>address</code> get <code>place = 0</code> plus an extra <code>+1</code> bonus. A user asks <code>\"Điều 999 nói gì?\"</code> (which does not exist), and the query returns three passages with scores <code>0.031, 0.029, 0.029</code>. How should downstream code interpret this?",
   "vi": "Trong truy vấn CTE tìm kiếm lai, kết quả theo nghĩa và theo từ nhận <code>1.0 / (60 + place)</code>, còn kết quả khớp trực tiếp ở bước <code>address</code> nhận <code>place = 0</code> cộng thêm <code>+1</code> điểm. Khi người dùng hỏi <code>\"Điều 999 nói gì?\"</code> (điều không tồn tại), truy vấn vẫn trả về ba đoạn với điểm <code>0.031, 0.029, 0.029</code>. Mã phía sau nên xử lý thế nào?",
   "pa": [
    [
     "Treat Article 999 as missing because an article was named yet no row reached <code>score &gt;= 1</code>",
     "Coi Điều 999 không có trong kho vì câu hỏi nêu số điều nhưng không dòng nào đạt <code>score &gt;= 1</code>"
    ],
    [
     "Reject every query whose top score is below <code>0.05</code>, whether or not an article number was mentioned",
     "Từ chối mọi câu hỏi có điểm cao nhất dưới <code>0.05</code>, bất kể câu hỏi có nêu số điều hay không"
    ],
    [
     "Raise <code>LIMIT</code> from 5 to 50 so the missing article can surface from the vector branch instead",
     "Tăng <code>LIMIT</code> từ 5 lên 50 để điều luật bị thiếu có thể nổi lên từ nhánh tìm theo vector"
    ],
    [
     "Remove the <code>meaning</code> and <code>words</code> branches so non-existent articles always return zero rows",
     "Bỏ hai nhánh <code>meaning</code> và <code>words</code> khỏi CTE để mọi câu có số điều không tồn tại ra 0 dòng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Normal questions without an article number naturally score around <code>0.03</code> (sum of two <code>1/(60+rank)</code> terms), so a global <code>0.05</code> cutoff would break normal queries. Only the combination—an article number was extracted AND no returned row reached the <code>&gt;= 1</code> address bonus—proves the requested article is absent from the allowed corpus.",
   "gtVi": "Các câu hỏi bình thường không nêu số điều vốn chỉ đạt khoảng <code>0.03</code> (tổng hai hạng RRF), nên đặt ngưỡng <code>0.05</code> cho mọi câu sẽ chặn nhầm cả câu hợp lệ. Chỉ khi câu hỏi có nêu số điều mà không kết quả nào đạt mốc <code>&gt;= 1</code> của nhánh địa chỉ, ta mới kết luận được điều đó không có trong kho được phép xem."
  },
  {
   "ch": 5,
   "nguon": "rag-5-5-lab",
   "en": "Your team adds a corpus-trained bigram Viterbi accent restorer in front of hybrid search (multilingual embeddings, Vietnamese full-text search, and direct article/code lookup) over a Vietnamese-only policy corpus so mobile users typing unaccented Vietnamese still find policies. Choose TWO practices that prevent confidential data leaks and avoid breaking English queries.",
   "vi": "Nhóm bạn thêm bộ khôi phục dấu tiếng Việt dùng bigram và Viterbi trước bước tìm kiếm lai (embedding đa ngôn ngữ, full-text tiếng Việt và tra cứu trực tiếp số điều/mã) trên kho quy định hoàn toàn bằng tiếng Việt để người dùng điện thoại gõ không dấu vẫn tìm được quy định. Chọn HAI cách làm giúp tránh lộ dữ liệu kín và không làm hỏng câu hỏi tiếng Anh.",
   "pa": [
    [
     "Build the restorer's word and bigram counts only from public passages that every role is allowed to read",
     "Chỉ đếm từ và cặp từ cho bộ thêm dấu từ các đoạn công khai mà mọi vai trò đều được phép đọc"
    ],
    [
     "Leave a query untouched and disable full-text word matching when most tokens are unknown to the Vietnamese vocabulary",
     "Giữ nguyên câu hỏi và tắt nhánh tìm theo từ khi phần lớn tiếng trong câu không có trong vốn từ tiếng Việt"
    ],
    [
     "Pass the restored query instead of the raw user text to the answering LLM so the model never sees unaccented words",
     "Đưa câu đã thêm dấu thay cho câu gốc vào mô hình trả lời để mô hình không phải đọc chữ không dấu"
    ],
    [
     "Run the accent restorer on every query, even those with Vietnamese tone marks, to fix mixed-accent typing errors",
     "Chạy bộ thêm dấu trên mọi câu hỏi kể cả câu đã có dấu thanh để sửa các lỗi gõ lẫn lộn dấu"
    ],
    [
     "Apply PostgreSQL <code>unaccent</code> to both stored passages and all queries so the restorer can be removed completely",
     "Dùng <code>unaccent</code> của PostgreSQL cho cả kho văn bản lẫn mọi câu hỏi để bỏ hẳn bộ thêm dấu"
    ]
   ],
   "so_dung": 2,
   "gtEn": "Training the restorer on restricted files (such as disciplinary logs) can surface private names in a regular employee's restored query, while English text also lacks Vietnamese accents and gets mangled (e.g., <code>\"the\"</code> to <code>\"thể\"</code>) or triggers noisy hits in a Vietnamese-only full-text index (e.g., <code>\"do\"</code>, <code>\"a\"</code>, <code>\"for\"</code>) unless low-coverage queries are left alone with <code>use_words=False</code> so multilingual embeddings and direct lookups handle them. Sending the restored text to the answering LLM is a trap because bigram restoration often creates garbled words, whereas modern LLMs read raw unaccented Vietnamese accurately.",
   "gtVi": "Nếu bộ thêm dấu học từ tài liệu kín (như sổ kỷ luật), tên người trong đó có thể hiện ra trong câu đã sửa của nhân viên thường; còn câu tiếng Anh cũng không có dấu nên sẽ bị biến dạng (như <code>\"the\"</code> thành <code>\"thể\"</code>) và dễ khớp bừa từ ngắn trong chỉ mục full-text tiếng Việt (như <code>\"do\"</code>, <code>\"a\"</code>, <code>\"for\"</code>) nếu không giữ nguyên khi tỉ lệ từ quen thấp và tắt nhánh từ để embedding đa ngôn ngữ cùng nhánh tra cứu trực tiếp xử lý. Đưa câu đã sửa cho mô hình trả lời là bẫy vì bản thêm dấu thường có nhiều chữ vô nghĩa, trong khi LLM đọc thẳng tiếng Việt không dấu rất tốt."
  },
  {
   "ch": 6,
   "nguon": "rag-6-1-vi-sao-rerank",
   "en": "You plan to pass <code>k=10</code> interleaved candidates to a slower, per-candidate-billed reranker. First, you measure how often the right passage appears in the top <code>k</code> interleaved candidates across 28 normal queries:<pre><code>k =  1   5  10  20\nhit 16  23  25  25</code></pre>Two of the three missed queries sit at ranks 13 and 17 in vector search, and the third is never found by either list. A teammate proposes passing <code>k=30</code> candidates to the reranker instead of <code>k=10</code>. What is the best engineering assessment?",
   "vi": "Bạn dự định đưa <code>k=10</code> ứng viên lấy lần lượt vào một reranker chạy chậm và tính phí theo số ứng viên. Trước hết, bạn đo xem đoạn đúng xuất hiện bao nhiêu lần trong <code>k</code> ứng viên lấy lần lượt trên 28 câu thường:<pre><code>k =  1   5  10  20\nhit 16  23  25  25</code></pre>Hai trong ba câu bị hụt nằm ở hạng 13 và 17 của tìm vector, còn câu thứ ba không bên nào thấy. Đồng nghiệp đề xuất đưa <code>k=30</code> ứng viên vào reranker thay vì <code>k=10</code>. Đánh giá kỹ thuật nào hợp lý nhất?",
   "pa": [
    [
     "Keep <code>k=10</code>; raising depth to 30 triples rerank cost for at most two extra queries",
     "Giữ <code>k=10</code>; tăng lên 30 làm tốn gấp ba chi phí rerank chỉ để vớt tối đa hai câu"
    ],
    [
     "Switch to <code>k=30</code>; fetching 30 rows from PostgreSQL adds almost no total latency",
     "Đổi sang <code>k=30</code>; lấy 30 dòng từ PostgreSQL hầu như không làm tăng tổng độ trễ"
    ],
    [
     "Switch to <code>k=30</code>; a strong reranker can then recover all 28 queries including the missed one",
     "Đổi sang <code>k=30</code>; một reranker đủ tốt sẽ vớt được cả 28 câu kể cả câu bị hụt ở cả hai nhánh"
    ],
    [
     "Drop to <code>k=5</code>; a reranker cannot lift rank-1 hits above what retrieval puts in the top 5",
     "Giảm xuống <code>k=5</code>; reranker không thể cải thiện hạng nhất vượt quá năm kết quả đầu của khâu tìm"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Fetching 30 rows from Postgres is cheap, but every candidate must be read by the slower reranker—tripling step-two latency and cost just to chase two queries while still missing the unretrieved 28th. With <code>k=10</code>, the ceiling is already 25/28 versus 16/28 at rank 1, leaving plenty of room for reranking without tripling step-two overhead.",
   "gtVi": "Lấy 30 dòng từ PostgreSQL rất rẻ, nhưng mọi ứng viên đều phải qua bước rerank chậm hơn — tức tốn gấp ba thời gian và chi phí chỉ để cố vớt hai câu, còn câu thứ 28 vẫn mất hẳn. Ở mức <code>k=10</code>, trần đã là 25/28 so với 16/28 ở hạng nhất, đủ dư địa cho reranker mà không phải gánh chi phí gấp ba."
  },
  {
   "ch": 6,
   "nguon": "rag-6-2-cross-encoder",
   "en": "Your local cross-encoder implements scoring like this:<pre><code>LIMIT = 512\ndef score(self, question: str, text: str) -&gt; float:\n    ids = self.tokenizer.encode((question, text)).ids\n    if len(ids) &gt; LIMIT:\n        ids = ids[: LIMIT - 1] + ids[-1:]\n    ...</code></pre>A developer switches from passing 300-token chunks to passing full 1,400-token legal articles so the reranker gets \"full context\". Afterward, articles whose answer is in the final clause drop to the bottom with no errors logged. Why?",
   "vi": "Cross-encoder chạy cục bộ của bạn chấm điểm như sau:<pre><code>LIMIT = 512\ndef score(self, question: str, text: str) -&gt; float:\n    ids = self.tokenizer.encode((question, text)).ids\n    if len(ids) &gt; LIMIT:\n        ids = ids[: LIMIT - 1] + ids[-1:]\n    ...</code></pre>Một lập trình viên đổi từ việc đưa mẩu 300 token sang đưa nguyên điều luật dài 1.400 token để reranker có \"đủ ngữ cảnh\". Sau đó, các điều luật có đáp án ở khoản cuối tụt xuống đáy mà không có lỗi nào trong nhật ký. Vì sao?",
   "pa": [
    [
     "The input is silently truncated at 512 tokens, so the reranker never reads the final clause",
     "Đầu vào bị cắt âm thầm ở mốc 512 token nên reranker chỉ chấm phần đầu và không thấy khoản cuối"
    ],
    [
     "<code>ids[-1:]</code> keeps the final clause intact, so the low score comes from cosine dilution",
     "Đoạn <code>ids[-1:]</code> đã giữ lại khoản cuối, nên điểm thấp chỉ vì điều luật dài làm loãng cosine"
    ],
    [
     "Newlines inside multi-paragraph articles reset the cross-encoder attention mask back to zero",
     "Ký tự xuống dòng trong điều luật nhiều đoạn làm attention mask của cross-encoder đặt lại về 0"
    ],
    [
     "Exceeding 512 tokens makes the tokenizer fall back from cross-encoding to bi-encoding mode",
     "Vượt quá 512 token khiến bộ tách từ tự động chuyển mô hình từ cross-encoder sang chế độ bi-encoder"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>ids[:LIMIT - 1] + ids[-1:]</code> keeps only the first 511 tokens plus the single closing special token (<code>[SEP]</code>/<code>&lt;/s&gt;</code>), silently discarding tokens 512 to 1,400. As a result, any answer near the end of a long article is completely invisible to the cross-encoder; rerankers should score chunks sized to fit comfortably within their token limit.",
   "gtVi": "Đoạn <code>ids[:LIMIT - 1] + ids[-1:]</code> chỉ giữ 511 token đầu cùng đúng một token kết thúc đặc biệt ở cuối, âm thầm vứt bỏ phần từ token 512 tới 1.400. Vì vậy đáp án nằm ở khoản cuối hoàn toàn vô hình với cross-encoder; bước rerank cần chấm các mẩu nhỏ nằm gọn trong giới hạn token của mô hình."
  },
  {
   "ch": 6,
   "nguon": "rag-6-3-api-rerank",
   "en": "To stop an LLM reranker from raising <code>ValueError</code> on chatty replies, a developer deletes the strict <code>re.fullmatch</code> format check and keeps only:<pre><code>rows = [\"D1\", \"D2\", \"D3\", \"D4\"]\nsaid = \"Passages 2 and 1 help, since rule 3 changed in 2026.\"\nnums = dict.fromkeys(int(n) for n in re.findall(r\"\\d+\", said))\nchosen = [rows[n - 1] for n in nums if 1 &lt;= n &lt;= len(rows)][:5]</code></pre>What does <code>chosen</code> contain, and why is removing the strict format check risky?",
   "vi": "Để LLM reranker khỏi ném <code>ValueError</code> khi trả lời dài dòng, một lập trình viên xoá kiểm tra khuôn <code>re.fullmatch</code> và chỉ giữ lại:<pre><code>rows = [\"D1\", \"D2\", \"D3\", \"D4\"]\nsaid = \"Passages 2 and 1 help, since rule 3 changed in 2026.\"\nnums = dict.fromkeys(int(n) for n in re.findall(r\"\\d+\", said))\nchosen = [rows[n - 1] for n in nums if 1 &lt;= n &lt;= len(rows)][:5]</code></pre>Biến <code>chosen</code> chứa gì, và vì sao bỏ bước kiểm khuôn lại nguy hiểm?",
   "pa": [
    [
     "<code>['D2', 'D1', 'D3']</code>; numbers inside prose like \"rule 3\" silently enter as selected passages",
     "<code>['D2', 'D1', 'D3']</code>; số trong câu văn như \"rule 3\" âm thầm lọt thành đoạn được chọn"
    ],
    [
     "<code>['D2', 'D1']</code>; the guard <code>1 &lt;= n &lt;= len(rows)</code> safely strips all prose numbers",
     "<code>['D2', 'D1']</code>; điều kiện <code>1 &lt;= n &lt;= len(rows)</code> đã lọc sạch mọi số trong văn xuôi"
    ],
    [
     "<code>IndexError</code> because <code>2026</code> exceeds <code>len(rows)</code> while building the list",
     "Ném <code>IndexError</code> vì số <code>2026</code> vượt quá <code>len(rows)</code> khi tạo danh sách mới"
    ],
    [
     "<code>['D1', 'D2', 'D3']</code>; <code>dict.fromkeys</code> sorts numbers ascending and ruins the ranking",
     "<code>['D1', 'D2', 'D3']</code>; <code>dict.fromkeys</code> xếp số tăng dần làm hỏng thứ hạng giám khảo"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The comprehension filters out <code>2026</code> cleanly, but <code>3</code> from \"rule 3\" falls inside <code>1..4</code> and silently adds <code>D3</code> to <code>chosen</code> (<code>['D2', 'D1', 'D3']</code>). Requiring the entire response to contain only numbers and delimiters ensures chatty or malformed judge replies fail fast and fall back to hybrid search.",
   "gtVi": "Điều kiện khoảng lọc được <code>2026</code> nhưng không lọc được số <code>3</code> trong \"rule 3\" vì nó nằm trong <code>1..4</code>, nên <code>D3</code> âm thầm lọt vào <code>chosen</code> (<code>['D2', 'D1', 'D3']</code>). Ép toàn bộ phản hồi chỉ gồm số và dấu phân cách giúp phát hiện ngay câu trả lời sai khuôn để chuyển sang đường lùi."
  },
  {
   "ch": 6,
   "nguon": "rag-6-3-api-rerank",
   "en": "Your client parses a third-party rerank API response as follows:<pre><code>rows = [\"A\", \"B\", \"C\"]\nfound = [{\"index\": -1, \"relevance_score\": 0.95}, {\"index\": 0, \"relevance_score\": 0.4}]\nif any(x[\"index\"] &gt;= len(rows) for x in found):\n    raise ValueError(\"bad index\")\nresult = [rows[x[\"index\"]] for x in found]</code></pre>What happens when this code runs, and how should you fix the guard?",
   "vi": "Mã gọi dịch vụ rerank bên thứ ba của bạn đọc phản hồi như sau:<pre><code>rows = [\"A\", \"B\", \"C\"]\nfound = [{\"index\": -1, \"relevance_score\": 0.95}, {\"index\": 0, \"relevance_score\": 0.4}]\nif any(x[\"index\"] &gt;= len(rows) for x in found):\n    raise ValueError(\"bad index\")\nresult = [rows[x[\"index\"]] for x in found]</code></pre>Đoạn mã trên làm gì khi chạy, và bạn nên sửa điều kiện kiểm tra thế nào?",
   "pa": [
    [
     "It returns <code>['C', 'A']</code> via negative indexing; check <code>not 0 &lt;= x[\"index\"] &lt; len(rows)</code>",
     "Trả về <code>['C', 'A']</code> do chỉ số âm; cần kiểm <code>not 0 &lt;= x[\"index\"] &lt; len(rows)</code>"
    ],
    [
     "It raises <code>IndexError</code> on <code>rows[-1]</code>; wrap the list comprehension in <code>try/except IndexError</code>",
     "Ném <code>IndexError</code> tại <code>rows[-1]</code>; cần bọc biểu thức trong <code>try/except IndexError</code>"
    ],
    [
     "It raises <code>ValueError</code> because negative indices fail comparison against <code>len(rows)</code> in Python",
     "Ném <code>ValueError</code> vì chỉ số âm không vượt qua phép so sánh với <code>len(rows)</code> trong Python"
    ],
    [
     "It silently returns <code>['A']</code> after skipping negative indices; replace the list with a dict lookup",
     "Âm thầm trả về <code>['A']</code> sau khi bỏ chỉ số âm; cần đổi danh sách thành bảng tra cứu dict"
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Python, <code>-1 &gt;= 3</code> is <code>False</code> and <code>rows[-1]</code> validly returns the last item <code>'C'</code>, so a malformed or tampered response silently selects an unintended passage. Always verify both bounds (<code>0 &lt;= idx &lt; len(rows)</code>), reject duplicates, and verify the type before indexing.",
   "gtVi": "Trong Python, <code>-1 &gt;= 3</code> là <code>False</code> và <code>rows[-1]</code> hợp lệ, lấy ra phần tử cuối <code>'C'</code>, nên phản hồi lỗi hoặc bị sửa sẽ âm thầm chọn nhầm đoạn. Luôn phải kiểm đủ hai đầu (<code>0 &lt;= idx &lt; len(rows)</code>), chặn chỉ số lặp và kiểm kiểu dữ liệu trước khi truy xuất."
  },
  {
   "ch": 6,
   "nguon": "rag-6-4-ket-hop-luong",
   "en": "Your LLM judge reads 10 candidates (~1,750 input tokens) and trims the answering prompt from 5 passages (~850 tokens) down to ~2 passages (~240 tokens), saving ~610 input tokens per query at the answering step. A manager suggests using the same model for both judging and answering to cut API spend. Is that right?",
   "vi": "LLM làm giám khảo đọc 10 ứng viên (~1.750 token đầu vào) và rút phần đưa cho bước trả lời từ 5 đoạn (~850 token) xuống ~2 đoạn (~240 token), tiết kiệm khoảng 610 token ở bước trả lời. Quản lý đề xuất dùng cùng một mô hình cho cả giám khảo lẫn trả lời để giảm tiền API. Nhận định đó có đúng không?",
   "pa": [
    [
     "No — the judge reads nearly 3x more tokens than it saves, so it only cuts spend if much cheaper than the answering model",
     "Không — giám khảo đọc gần gấp ba số token tiết kiệm được, nên chỉ giảm tiền khi rẻ hơn hẳn mô hình trả lời"
    ],
    [
     "Yes — because the judge outputs only two digits, its input token cost is negligible compared to generating a full answer",
     "Đúng — vì giám khảo chỉ viết ra vài chữ số nên chi phí token đọc vào không đáng kể so với bước viết câu trả lời"
    ],
    [
     "Yes — removing three passages from the answering prompt always lowers total token cost for any pair of models",
     "Đúng — bỏ bớt ba đoạn khỏi lời hỏi ở bước trả lời luôn giúp tổng chi phí giảm với mọi cặp mô hình"
    ],
    [
     "No — adding an LLM judge never saves money even when the answering model costs twenty times more per input token",
     "Không — thêm LLM giám khảo không bao giờ tiết kiệm tiền dù mô hình trả lời đắt gấp hai mươi lần mỗi token"
    ]
   ],
   "so_dung": 1,
   "gtEn": "With the same per-token price for both steps, spending 1,750 judge tokens to save 610 answering tokens increases total input cost by roughly 1,140 tokens per query. Using an LLM judge saves money only when the answering model is far more expensive (for example, 20x higher per input token) so the 610 saved tokens outweigh the 1,750 cheap judge tokens.",
   "gtVi": "Nếu hai bước dùng cùng một mô hình cùng đơn giá, bỏ ra 1.750 token ở bước giám khảo để tiết kiệm 610 token ở bước trả lời sẽ làm tổng token tăng thêm khoảng 1.140 token mỗi câu. Giám khảo chỉ giúp tiết kiệm tiền khi mô hình trả lời đắt hơn nhiều (ví dụ đắt gấp 20 lần), để 610 token tiết kiệm được lớn hơn hẳn chi phí của 1.750 token rẻ."
  },
  {
   "ch": 6,
   "nguon": "rag-6-5-lab",
   "en": "You open the locked test set once to evaluate your LLM judge against hybrid search. On normal queries it gets 4 wins and 0 losses (<code>p = 12.5%</code>), and on unaccented queries it gets 5 wins and 1 loss (<code>p = 21.9%</code>)—neither below 5%. After seeing the table, a teammate proposes pooling both categories into 9 wins and 1 loss (<code>p = 2%</code>) to report \"proven better on the locked set\". Why should you say no?",
   "vi": "Bạn mở bộ câu hỏi khoá một lần để đo LLM giám khảo so với tìm kiếm lai. Ở câu thường nó thắng 4 thua 0 (<code>p = 12,5%</code>), còn ở câu không dấu thắng 5 thua 1 (<code>p = 21,9%</code>) — không mục nào dưới 5%. Sau khi thấy bảng, đồng nghiệp đề nghị gộp hai nhóm thành thắng 9 thua 1 (<code>p = 2%</code>) để báo cáo \"đã chứng minh tốt hơn trên phần khoá\". Vì sao bạn nên từ chối?",
   "pa": [
    [
     "Picking a new grouping after seeing locked numbers lets you hunt for <code>p &lt; 5%</code> by chance",
     "Chọn cách gộp mới sau khi xem kết quả khoá cho phép thử tới khi gặp <code>p &lt; 5%</code> do tình cờ"
    ],
    [
     "Combining normal and unaccented queries is always invalid even if declared before running the test",
     "Gộp câu thường và câu không dấu luôn sai về toán học ngay cả khi đã viết trước trước khi chạy"
    ],
    [
     "A <code>p</code>-value of 2% is still too high because held-out benchmarks strictly require <code>p = 0%</code>",
     "Giá trị <code>p = 2%</code> vẫn quá cao vì bộ câu hỏi khoá luôn yêu cầu tuyệt đối mức <code>p = 0%</code>"
    ],
    [
     "You should tune the judge prompt directly on the locked set until each category drops below 5%",
     "Bạn nên chỉnh trực tiếp lời hỏi giám khảo trên phần khoá cho tới khi từng nhóm tự xuống dưới 5%"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Hypotheses and comparisons must be written down before opening the locked drawer; inventing new groupings after seeing the numbers is post-hoc slicing (p-hacking) and will always find something under 5% by chance. Re-tuning on the locked set is even worse because it contaminates the held-out benchmark permanently.",
   "gtVi": "Các phép so sánh phải được chốt trước khi mở ngăn kéo khoá; cứ nhìn số rồi mới nghĩ ra cách gộp sẽ luôn tìm thấy một tổ hợp dưới 5% do tình cờ, làm sai lệch kết luận. Còn chỉnh prompt trực tiếp trên phần khoá thì còn tệ hơn vì phá hỏng luôn bộ đánh giá độc lập."
  },
  {
   "ch": 7,
   "nguon": "rag-7-1-grounding-la-gi",
   "en": "A developer prototypes a grounding checker using word overlap:<pre><code>def words(t): return set(re.findall(r\"\\w+\", t.lower()))\ndef share(s, p):\n    w = words(s)\n    return round(len(w &amp; words(p)) / len(w), 2)</code></pre>Given passage <code>\"Công ty không trừ tiền vì đi muộn. Đi muộn quá 15 phút ba lần trong một tháng.\"</code> and claim <code>\"Công ty trừ tiền vì đi muộn ba lần.\"</code>, what does <code>share</code> return, and what is the lesson?",
   "vi": "Một lập trình viên thử kiểm tra grounding bằng tỉ lệ trùng từ:<pre><code>def words(t): return set(re.findall(r\"\\w+\", t.lower()))\ndef share(s, p):\n    w = words(s)\n    return round(len(w &amp; words(p)) / len(w), 2)</code></pre>Với đoạn trích <code>\"Công ty không trừ tiền vì đi muộn. Đi muộn quá 15 phút ba lần trong một tháng.\"</code> và khẳng định <code>\"Công ty trừ tiền vì đi muộn ba lần.\"</code>, hàm <code>share</code> trả về mấy, và rút ra bài học gì?",
   "pa": [
    [
     "<code>1.0</code>; word overlap misses a dropped negation that flips the passage's meaning",
     "<code>1.0</code>; so trùng từ không bắt được câu bỏ chữ phủ định làm đảo ngược nghĩa quy định"
    ],
    [
     "<code>0.88</code>; dropping <code>\"không\"</code> lowers the ratio enough to flag an ungrounded claim",
     "<code>0.88</code>; thiếu chữ <code>\"không\"</code> làm giảm tỉ lệ xuống đủ thấp để gắn cờ câu bịa"
    ],
    [
     "<code>0.5</code>; the checker splits at periods so words from the second sentence are excluded",
     "<code>0.5</code>; bộ kiểm tra tách câu theo dấu chấm nên mọi từ ở câu thứ hai bị bỏ qua"
    ],
    [
     "<code>0.0</code>; because the claim is not a contiguous substring, the word intersection is empty",
     "<code>0.0</code>; vì câu khẳng định không phải chuỗi con liên tiếp nên tập giao bị rỗng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Every single word in the claim (<code>công, ty, trừ, tiền, vì, đi, muộn, ba, lần</code>) exists somewhere in the passage, so the set overlap is <code>1.0</code> even though dropping <code>\"không\"</code> flips the meaning completely. Bag-of-words overlap is too weak to prove grounding; you need verbatim quotes plus deeper entailment checks or one-click source inspection.",
   "gtVi": "Mọi từ trong câu khẳng định (<code>công, ty, trừ, tiền, vì, đi, muộn, ba, lần</code>) đều có mặt trong đoạn trích nên tỉ lệ giao tập đạt <code>1.0</code> dù việc bỏ chữ <code>\"không\"</code> đã đảo ngược hoàn toàn nghĩa. So tập từ không đủ làm bằng chứng grounding; cần đòi câu trích nguyên văn kèm kiểm chứng suy luận hoặc cho mở nguồn ngay."
  },
  {
   "ch": 7,
   "nguon": "rag-7-2-prompt-tri-dan",
   "en": "Your JSON parser validates each claim's 1-based <code>source</code> index against <code>shown = 2</code> passages:<pre><code>source = claim.get(\"source\")\nif not isinstance(source, int) or not 1 &lt;= source &lt;= shown:\n    raise ValueError(\"bad source\")\npassage = sources[source - 1]</code></pre>The LLM outputs <code>{\"claims\": [{\"text\": \"5 days\", \"source\": true, \"quote\": \"5 days\"}], \"missing\": \"\"}</code>. What happens in Python?",
   "vi": "Bộ đọc JSON của bạn kiểm tra chỉ số <code>source</code> (đếm từ 1) với <code>shown = 2</code> đoạn trích:<pre><code>source = claim.get(\"source\")\nif not isinstance(source, int) or not 1 &lt;= source &lt;= shown:\n    raise ValueError(\"bad source\")\npassage = sources[source - 1]</code></pre>Mô hình trả về <code>{\"claims\": [{\"text\": \"5 days\", \"source\": true, \"quote\": \"5 days\"}], \"missing\": \"\"}</code>. Chuyện gì xảy ra trong Python?",
   "pa": [
    [
     "It passes and picks <code>sources[0]</code> because <code>bool</code> subclasses <code>int</code>; use <code>type(source) is int</code>",
     "Cho qua và lấy <code>sources[0]</code> vì <code>bool</code> là lớp con của <code>int</code>; cần dùng <code>type(source) is int</code>"
    ],
    [
     "<code>ValueError(\"bad source\")</code> is raised because <code>isinstance(True, int)</code> is <code>False</code> in Python 3",
     "Ném <code>ValueError(\"bad source\")</code> vì <code>isinstance(True, int)</code> luôn trả về <code>False</code> trong Python 3"
    ],
    [
     "<code>json.loads</code> raises <code>JSONDecodeError</code> because JSON booleans must be capitalized as <code>True</code>",
     "<code>json.loads</code> ném <code>JSONDecodeError</code> vì giá trị boolean trong JSON bắt buộc viết hoa là <code>True</code>"
    ],
    [
     "<code>TypeError</code> is raised on <code>sources[source - 1]</code> because lists reject boolean indices",
     "Ném <code>TypeError</code> tại <code>sources[source - 1]</code> vì danh sách Python không nhận chỉ số kiểu boolean"
    ]
   ],
   "so_dung": 1,
   "gtEn": "JSON <code>true</code> decodes to Python <code>True</code>, and since <code>bool</code> is a subclass of <code>int</code> with value <code>1</code>, both <code>isinstance(True, int)</code> and <code>1 &lt;= True &lt;= 2</code> evaluate to <code>True</code>, silently selecting <code>sources[0]</code>. Checking <code>type(source) is int</code> rejects booleans at the boundary before bad LLM output leaks downstream.",
   "gtVi": "Giá trị <code>true</code> trong JSON đọc ra thành <code>True</code> của Python; vì <code>bool</code> là lớp con của <code>int</code> và bằng <code>1</code>, cả <code>isinstance(True, int)</code> lẫn <code>1 &lt;= True &lt;= 2</code> đều đúng, khiến mã âm thầm lấy <code>sources[0]</code>. Dùng <code>type(source) is int</code> sẽ chặn ngay kiểu boolean ở cửa vào."
  },
  {
   "ch": 7,
   "nguon": "rag-7-3-hien-thi-nguon",
   "en": "A developer writes a quote highlighter that escapes HTML first to stay safe against XSS:<pre><code>def mark(text: str, quote: str) -&gt; str:\n    safe = html.escape(text)\n    pat = r\"\\s+\".join(re.escape(w) for w in quote.split())\n    m = re.search(pat, safe, re.IGNORECASE)\n    if not m:\n        return safe\n    return f\"{safe[:m.start()]}&lt;mark&gt;{m[0]}&lt;/mark&gt;{safe[m.end():]}\"</code></pre>When called with <code>text = \"Phần &gt; 5 ngày trả tiền.\"</code> and <code>quote = \"phần &gt; 5 ngày\"</code>, what happens?",
   "vi": "Một lập trình viên viết hàm tô sáng câu trích theo kiểu escape HTML trước để chống XSS:<pre><code>def mark(text: str, quote: str) -&gt; str:\n    safe = html.escape(text)\n    pat = r\"\\s+\".join(re.escape(w) for w in quote.split())\n    m = re.search(pat, safe, re.IGNORECASE)\n    if not m:\n        return safe\n    return f\"{safe[:m.start()]}&lt;mark&gt;{m[0]}&lt;/mark&gt;{safe[m.end():]}\"</code></pre>Khi gọi với <code>text = \"Phần &gt; 5 ngày trả tiền.\"</code> và <code>quote = \"phần &gt; 5 ngày\"</code>, điều gì xảy ra?",
   "pa": [
    [
     "Nothing is highlighted because <code>&gt;</code> became <code>&amp;gt;</code> before matching; match raw text first",
     "Không tô sáng được vì <code>&gt;</code> đã thành <code>&amp;gt;</code> trước khi khớp; hãy tìm trên chữ gốc trước"
    ],
    [
     "The <code>&lt;mark&gt;</code> tags get escaped into <code>&amp;lt;mark&amp;gt;</code>, printing raw tags on screen",
     "Chính thẻ <code>&lt;mark&gt;</code> bị escape thành <code>&amp;lt;mark&amp;gt;</code> nên hiện thẻ HTML thô trên màn hình"
    ],
    [
     "The quote highlights properly because <code>re.escape</code> converts <code>&gt;</code> into <code>&amp;gt;</code> too",
     "Câu trích vẫn được tô sáng đúng vì <code>re.escape</code> cũng tự đổi <code>&gt;</code> thành <code>&amp;gt;</code>"
    ],
    [
     "It opens an XSS hole because <code>m[0]</code> is copied from raw <code>quote</code> instead of escaped text",
     "Mở ra lỗ hổng XSS vì <code>m[0]</code> được chép từ <code>quote</code> gốc thay vì từ chuỗi đã escape"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>html.escape</code> replaces <code>&gt;</code> with <code>&amp;gt;</code>, while <code>re.escape</code> only escapes regex syntax (not HTML entities), so searching for raw <code>&gt;</code> returns <code>None</code> and skips highlighting. The safe pattern is to find match offsets on the raw text, then escape <code>before</code>, <code>match[0]</code>, and <code>after</code> separately around the literal <code>&lt;mark&gt;</code> tags.",
   "gtVi": "<code>html.escape</code> đổi <code>&gt;</code> thành <code>&amp;gt;</code> còn <code>re.escape</code> chỉ xử lý ký tự đặc biệt của regex chứ không đổi entity HTML, nên tìm <code>&gt;</code> thô sẽ ra <code>None</code> và bỏ qua tô sáng. Cách đúng là tìm vị trí khớp trên văn bản gốc trước, rồi escape riêng từng phần trước, trong và sau thẻ <code>&lt;mark&gt;</code>."
  },
  {
   "ch": 7,
   "nguon": "rag-7-4-phat-hien-bia",
   "en": "A user asks <code>\"Em 16 tuổi làm được không?\"</code>. The retrieved passage from <code>\"Sổ tay 2026\"</code> reads <code>\"Tối đa 08 giờ/ngày, thưởng 1.050.000 đồng.\"</code> The LLM correctly replies <code>\"Theo Sổ tay 2026, người 16 tuổi làm tối đa 8 giờ, thưởng 1050000 đồng.\"</code> Why does a naive checker that compares <code>re.findall(r\"\\d+\", claim)</code> against <code>re.findall(r\"\\d+\", passage.text)</code> flag all four numbers?",
   "vi": "Người dùng hỏi <code>\"Em 16 tuổi làm được không?\"</code>. Đoạn trích từ <code>\"Sổ tay 2026\"</code> ghi <code>\"Tối đa 08 giờ/ngày, thưởng 1.050.000 đồng.\"</code>. Mô hình đáp đúng: <code>\"Theo Sổ tay 2026, người 16 tuổi làm tối đa 8 giờ, thưởng 1050000 đồng.\"</code>. Vì sao bộ kiểm tra đơn giản chỉ so <code>re.findall(r\"\\d+\", claim)</code> với <code>re.findall(r\"\\d+\", passage.text)</code> lại báo động cả bốn con số?",
   "pa": [
    [
     "It misses question/label numbers (<code>16</code>, <code>2026</code>), keeps leading zeros (<code>08</code>), and splits <code>1.050.000</code>",
     "Nó bỏ sót số ở câu hỏi và nhãn (<code>16</code>, <code>2026</code>), giữ số 0 đầu (<code>08</code>) và tách rời <code>1.050.000</code>"
    ],
    [
     "<code>re.findall(r\"\\d+\", ...)</code> returns strings instead of integers, so set subtraction always considers them unequal",
     "<code>re.findall(r\"\\d+\", ...)</code> trả về chuỗi thay vì số nguyên nên phép trừ tập hợp luôn coi chúng khác nhau"
    ],
    [
     "Vietnamese text uses NFD Unicode by default, causing ASCII digits placed inside Vietnamese sentences to mismatch",
     "Tiếng Việt mặc định dùng chuẩn NFD khiến các chữ số ASCII đứng xen trong câu tiếng Việt không thể khớp nhau"
    ],
    [
     "The LLM paraphrased the numbers instead of copying the entire passage sentence verbatim into <code>claim.text</code>",
     "Mô hình đã diễn đạt lại con số thay vì chép nguyên văn cả câu trích từ quy định vào trường <code>claim.text</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A proper number checker collects allowed numbers from the question, source labels/dates, and all shown passages—normalizing dot-grouped thousands (<code>1.050.000</code> -&gt; <code>1050000</code>) and stripping leading zeros (<code>08</code> -&gt; <code>8</code>). String comparison itself is fine once formatted consistently; the false alarms come from missing provenance sources and unnormalized number formats.",
   "gtVi": "Bộ kiểm tra số đúng chuẩn phải gom số hợp lệ từ cả câu hỏi, nhãn/ngày tài liệu và mọi đoạn trích, đồng thời chuẩn hoá dấu chấm hàng nghìn (<code>1.050.000</code> -&gt; <code>1050000</code>) và bỏ số 0 đứng đầu (<code>08</code> -&gt; <code>8</code>). So sánh bằng chuỗi vốn không sai nếu đã chuẩn hoá; báo động nhầm xuất phát từ việc thiếu nguồn số hợp lệ và khác kiểu viết số."
  },
  {
   "ch": 7,
   "nguon": "rag-7-5-lab",
   "en": "In your assistant pipeline, the answering LLM returns two claims (claim 1 passes <code>problems()</code>, claim 2 fails because it invents an unsupported number) along with a <code>missing</code> string that also contains an unsupported number (<code>\"75%\"</code>). Choose TWO actions the assistant should take.",
   "vi": "Trong luồng trợ lý của bạn, mô hình trả về hai khẳng định (câu 1 qua <code>problems()</code>, câu 2 rớt vì tự bịa ra một con số không có trong nguồn) kèm trường <code>missing</code> cũng chứa một con số không có trong nguồn (<code>\"75%\"</code>). Chọn HAI hành động trợ lý cần làm.",
   "pa": [
    [
     "Drop only claim 2, keep verified claim 1, and log the drop count without logging the question or claim text",
     "Chỉ bỏ câu 2, giữ lại câu 1 đã qua kiểm và ghi số câu bị bỏ vào nhật ký mà không ghi nội dung câu hỏi hay câu trả lời"
    ],
    [
     "Replace <code>missing</code> with a safe generic fallback message so the unsupported <code>\"75%\"</code> never reaches the user",
     "Thay trường <code>missing</code> bằng câu dự phòng an toàn chung chung để con số <code>\"75%\"</code> không bao giờ hiện trước người dùng"
    ],
    [
     "Discard both claims and return the server-error message because any failed claim means the LLM response is corrupted",
     "Bỏ cả hai câu và trả về thông báo trợ lý đang trục trặc vì chỉ cần một câu rớt kiểm là cả phản hồi đã hỏng"
    ],
    [
     "Display <code>missing</code> as returned because the <code>missing</code> field is exempt from quote and number checks",
     "Hiển thị nguyên trường <code>missing</code> vì trường này không bắt buộc có câu trích nên không cần kiểm tra con số"
    ],
    [
     "Return the standard \"not in documents\" reply even though claim 1 was verified against a real source",
     "Trả về câu \"không có trong tài liệu\" dù câu 1 đã được kiểm chứng khớp với một nguồn có thật"
    ]
   ],
   "so_dung": 2,
   "gtEn": "Claim verification filters sentence by sentence: keeping verified claim 1 while dropping only claim 2 preserves a useful grounded answer, and logging only counts protects employee privacy. Because <code>missing</code> has no verbatim quote, checking it for strange numbers and falling back to a generic \"the rest was not found\" notice stops hallucinations from sneaking out through <code>missing</code>.",
   "gtVi": "Kiểm chứng hoạt động theo từng câu: giữ câu 1 đã qua kiểm và chỉ bỏ câu 2 giúp không lãng phí phần thông tin có căn cứ, đồng thời chỉ ghi con số vào nhật ký để bảo vệ quyền riêng tư. Do trường <code>missing</code> không có câu trích nguyên văn, việc chặn số lạ và thay bằng câu dự phòng chung sẽ ngăn mô hình bịa thông tin lách qua khe này."
  },
  {
   "ch": 7,
   "nguon": "rag-7-5-lab",
   "en": "A developer writes the source-index check in <code>problems()</code> as:<pre><code>def problems(claim, question, sources):\n    if claim.source &gt; len(sources):\n        return [\"no such source\"]\n    quote = plain(claim.quote).strip(\" .;,|\")\n    if len(quote) &lt; 8 or quote not in plain(sources[claim.source - 1].text):\n        return [\"quote not found\"]\n    return []</code></pre>The retriever returns one source (<code>sources = [s1]</code>), and the model emits <code>claim.source = 0</code> with a real 20-character quote from <code>s1</code>. What happens?",
   "vi": "Một lập trình viên viết phần kiểm chỉ số nguồn trong <code>problems()</code> như sau:<pre><code>def problems(claim, question, sources):\n    if claim.source &gt; len(sources):\n        return [\"no such source\"]\n    quote = plain(claim.quote).strip(\" .;,|\")\n    if len(quote) &lt; 8 or quote not in plain(sources[claim.source - 1].text):\n        return [\"quote not found\"]\n    return []</code></pre>Khâu tìm trả về đúng một nguồn (<code>sources = [s1]</code>), còn mô hình xuất <code>claim.source = 0</code> kèm câu trích thật dài 20 ký tự từ <code>s1</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "It returns <code>[]</code> (passes) because <code>sources[0 - 1]</code> becomes <code>sources[-1]</code>, which is <code>s1</code>",
     "Trả về <code>[]</code> (cho qua) vì <code>sources[0 - 1]</code> thành <code>sources[-1]</code>, chính là <code>s1</code>"
    ],
    [
     "It returns <code>[\"no such source\"]</code> because zero evaluates as falsy during the bounds check",
     "Trả về <code>[\"no such source\"]</code> vì số 0 bị coi là giá trị sai trong phép kiểm giới hạn"
    ],
    [
     "Python raises <code>IndexError</code> on <code>sources[-1]</code> whenever a list has only one element",
     "Python ném lỗi <code>IndexError</code> tại <code>sources[-1]</code> mỗi khi danh sách chỉ có một phần tử"
    ],
    [
     "It returns <code>[\"quote not found\"]</code> because <code>sources[-1]</code> points past the end of the list",
     "Trả về <code>[\"quote not found\"]</code> vì <code>sources[-1]</code> trỏ ra ngoài vị trí cuối danh sách"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without the lower bound <code>1 &lt;= claim.source</code>, <code>0 &gt; 1</code> is <code>False</code> and <code>sources[0 - 1]</code> evaluates to <code>sources[-1]</code>—which happens to be <code>s1</code> when only one source was retrieved. Downstream UI code rendering <code>[0]</code> or mapping sources can then break or display wrong citations, which is why tests must explicitly check <code>claim.source = 0</code> on single-source replies.",
   "gtVi": "Vì thiếu chặn dưới <code>1 &lt;= claim.source</code>, điều kiện <code>0 &gt; 1</code> là sai và <code>sources[0 - 1]</code> thành <code>sources[-1]</code>, trùng đúng với <code>s1</code> khi chỉ có một nguồn. Sau đó mã giao diện có thể hiển thị sai số nguồn hoặc lỗi khi dựng liên kết, nên bộ test bắt buộc phải kiểm cả trường hợp <code>claim.source = 0</code> với một nguồn duy nhất."
  },
  {
   "ch": 8,
   "nguon": "rag-8-1-bo-cau-hoi-mau",
   "en": "Your team plans to switch from 300-token chunks to section-based chunks (which renumbers every chunk's <code>part</code> index) and also add rephrased versions of existing HR questions to your evaluation dataset. Which two golden-set columns keep retrieval evaluation valid across re-chunking and prevent paraphrases from leaking between practice and locked splits?",
   "vi": "Nhóm bạn định đổi từ cách cắt 300 token sang cắt theo mục (làm đổi toàn bộ số thứ tự <code>part</code> của các mẩu), đồng thời thêm nhiều cách hỏi khác của các câu nhân sự cũ vào bộ đánh giá. Hai cột nào trong bộ câu hỏi chuẩn giúp đo khâu tìm không bị hỏng khi cắt lại và chặn các câu hỏi cùng ý bị tách sang cả phần tập lẫn phần khoá?",
   "pa": [
    [
     "<code>evidence</code> (unique text in the right rule) and <code>base</code> (shared paraphrase group ID)",
     "<code>evidence</code> (chữ riêng của đoạn đúng) và <code>base</code> (mã nhóm cho các câu cùng ý)"
    ],
    [
     "<code>must_contain</code> (expected answer keywords) and <code>as_of</code> (question effective date)",
     "<code>must_contain</code> (từ khoá cần có trong đáp án) và <code>as_of</code> (ngày đặt câu hỏi)"
    ],
    [
     "<code>sources</code> (passage IDs in the corpus) and <code>role</code> (employee role asking the question)",
     "<code>sources</code> (mã các đoạn quy định trong kho) và <code>role</code> (vai trò người đặt câu hỏi)"
    ],
    [
     "<code>question</code> (exact wording typed by users) and <code>id</code> (unique sequential question ID)",
     "<code>question</code> (nguyên văn câu người dùng gõ) và <code>id</code> (mã số thứ tự riêng từng câu)"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Checking whether retrieved text contains a unique <code>evidence</code> substring works regardless of how documents are split or renumbered, while grouping paraphrases under one <code>base</code> ID ensures an audit catches any base appearing in both practice and locked sets. <code>sources</code> alone can still work at passage level, but chunk-level evaluation breaks without <code>evidence</code>, and neither <code>sources</code> nor <code>role</code> prevents train/test paraphrase leakage.",
   "gtVi": "Kiểm tra đoạn tìm được có chứa chuỗi <code>evidence</code> duy nhất hay không giúp phép đo không phụ thuộc cách cắt hay đánh số mẩu, còn mã nhóm <code>base</code> giúp bộ kiểm toán phát hiện ngay nếu hai cách hỏi cùng một chuyện bị chia sang cả phần tập và phần khoá. Chỉ dùng <code>sources</code> hay <code>role</code> không ngăn được rò rỉ câu hỏi đồng nghĩa giữa hai phần."
  },
  {
   "ch": 8,
   "nguon": "rag-8-1-bo-cau-hoi-mau",
   "en": "For the question <code>\"me vo mat dc nghi may hom\"</code> (mother-in-law passes away), the assistant replies <code>\"Khi vợ bạn mất, bạn được nghỉ 3 ngày.\"</code> (when your wife passes away, 3 days). Your keyword ruler <code>must_contain = [\"3 ngày\"]</code> marks it as passed. Why is this false positive more dangerous than a false negative like flagging <code>\"không cần đăng ký\"</code> against <code>\"không phải đăng ký\"</code>?",
   "vi": "Với câu <code>\"me vo mat dc nghi may hom\"</code>, trợ lý trả lời <code>\"Khi vợ bạn mất, bạn được nghỉ 3 ngày.\"</code>. Cái thước từ khoá <code>must_contain = [\"3 ngày\"]</code> chấm câu này đạt. Vì sao lỗi đúng giả (false positive) này nguy hiểm hơn lỗi sai giả như bắt nhầm <code>\"không cần đăng ký\"</code> so với <code>\"không phải đăng ký\"</code>?",
   "pa": [
    [
     "False negatives show up in the failure list for inspection, while false positives vanish silently into the passing score",
     "Sai giả hiện ngay trong danh sách lỗi để kiểm lại, còn đúng giả chìm mất vào số câu đạt nếu không ai đọc thật"
    ],
    [
     "False positives immediately crash the evaluation script with an uncaught error, blocking CI deployments until fixed",
     "Đúng giả tự làm sập kịch bản đánh giá bằng ngoại lệ chưa bắt, chặn luôn việc phát hành CI cho tới khi sửa tay"
    ],
    [
     "False positives disappear automatically once you add <code>OR</code> synonyms to <code>must_contain</code> without reading answers",
     "Đúng giả tự biến mất ngay khi bạn thêm các từ đồng nghĩa <code>OR</code> vào <code>must_contain</code> mà không cần đọc bài"
    ],
    [
     "False negatives inflate the accuracy score and hide bugs, while false positives only make the reported score look lower",
     "Sai giả thổi phồng điểm đánh giá làm che giấu lỗi, còn đúng giả chỉ khiến con số báo cáo trông thấp hơn thực tế"
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a ruler falsely rejects a good paraphrase (false negative), it prints the failure so you immediately spot and understand it. A false positive hides a real comprehension mistake inside the \"passed\" bucket, inflating quality metrics until a human (or a stronger referee) actually reads the answers alongside the rules.",
   "gtVi": "Khi thước từ khoá chấm rớt nhầm một câu diễn đạt khác (sai giả), câu đó hiện ra trong danh sách lỗi nên bạn nhìn thấy ngay. Ngược lại, lỗi đúng giả giấu một sai sót nghiêm trọng vào nhóm câu đạt, thổi phồng con số chất lượng cho tới khi có người thật sự ngồi đọc câu trả lời cùng quy định."
  },
  {
   "ch": 8,
   "nguon": "rag-8-2-metric-retrieval",
   "en": "An engineer presents a slide stating <code>\"Retrieval recall@10 = 95%\"</code> to explain why the RAG system does not need retrieval improvements. Checking the code, you find the pipeline sends only the top 3 passages to the answering LLM, with no reranker in between. What is wrong with the engineer's claim?",
   "vi": "Một kỹ sư trình bày slide ghi <code>\"Retrieval recall@10 = 95%\"</code> để kết luận hệ RAG không cần cải thiện khâu tìm kiếm. Khi xem mã nguồn, bạn thấy luồng chạy chỉ gửi 3 đoạn đầu cho mô hình trả lời và không có reranker ở giữa. Kết luận của kỹ sư đó sai ở đâu?",
   "pa": [
    [
     "Measure at the cutoff the LLM actually receives (<code>recall@3</code>); ranks 4 to 10 never reach it",
     "Phải đo tại đúng mốc mô hình nhận (<code>recall@3</code>); các đoạn hạng 4 tới 10 không bao giờ tới được LLM"
    ],
    [
     "<code>recall@10</code> is always lower than <code>recall@3</code>, so the slide understates real retrieval quality",
     "<code>recall@10</code> luôn thấp hơn <code>recall@3</code>, nên slide đang đánh giá thấp chất lượng thật của khâu tìm"
    ],
    [
     "Recall does not apply before the LLM; only <code>precision@10</code> shows whether context is sufficient",
     "Recall không dùng trước bước LLM; chỉ <code>precision@10</code> mới cho biết ngữ cảnh có đủ để trả lời không"
    ],
    [
     "Incomplete labels make <code>recall@10</code> unreadable alone, so it can only be compared across versions",
     "Nhãn thiếu làm <code>recall@10</code> không đọc thẳng được mà chỉ dùng để so sánh tương đối giữa các phiên bản"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Retrieval metrics must match the exact boundary handed to the next stage: if the LLM only sees 3 passages, a relevant rule sitting at rank 6 counts toward <code>recall@10</code> but is completely lost in production. Incomplete labels affect <code>precision</code> (making valid extra rules look wrong), whereas <code>recall</code> at the true cutoff directly measures the ceiling.",
   "gtVi": "Chỉ số khâu tìm phải đo đúng tại điểm bàn giao cho bước kế tiếp: nếu mô hình chỉ nhận 3 đoạn thì đoạn đúng ở hạng 6 vẫn được tính vào <code>recall@10</code> nhưng mất hẳn khi chạy thật. Nhãn chưa đủ chủ yếu ảnh hưởng tới <code>precision</code> (coi nguồn phụ hợp lệ là thừa), còn <code>recall</code> ở đúng mốc mới phản ánh cái trần thật."
  },
  {
   "ch": 8,
   "nguon": "rag-8-3-llm-as-judge",
   "en": "On a set of 52 answers where the reference labels are 48 <code>right</code>, 1 <code>partly</code>, and 3 <code>wrong</code>, a misconfigured LLM referee outputs <code>\"right\"</code> for all 52 answers. It achieves 92% raw agreement with the reference labels. What is its Cohen's kappa, and what does that show?",
   "vi": "Trên 52 câu trả lời có nhãn gốc gồm 48 <code>right</code>, 1 <code>partly</code> và 3 <code>wrong</code>, một mô hình trọng tài bị cấu hình lỗi luôn xuất <code>\"right\"</code> cho cả 52 câu. Tỉ lệ khớp thô với nhãn gốc đạt 92%. Hệ số kappa của Cohen ở đây bằng bao nhiêu, và nó nói lên điều gì?",
   "pa": [
    [
     "<code>0.00</code>; it matches no better than chance on skewed labels, exposing raw agreement as misleading",
     "<code>0.00</code>; nó không hơn đoán ngẫu nhiên khi nhãn lệch, cho thấy riêng tỉ lệ khớp thô dễ đánh lừa"
    ],
    [
     "<code>0.92</code>; when one class dominates, kappa equals raw agreement so the referee is highly reliable",
     "<code>0.92</code>; khi một nhãn chiếm đa số thì kappa bằng đúng tỉ lệ khớp thô nên trọng tài này rất đáng tin"
    ],
    [
     "<code>1.00</code>; because the referee never contradicts itself, its chance-adjusted consistency is perfect",
     "<code>1.00</code>; vì trọng tài không bao giờ tự mâu thuẫn nên độ nhất quán sau khi trừ tình cờ đạt mức tuyệt đối"
    ],
    [
     "<code>-0.92</code>; a constant grader outputting one label always produces a kappa close to <code>-1.0</code>",
     "<code>-0.92</code>; người chấm luôn xuất một nhãn duy nhất sẽ luôn tạo ra hệ số kappa âm gần <code>-1.0</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Raw agreement is <code>48/52 = 0.923</code>, and expected chance agreement is <code>(48/52) * (52/52) = 0.923</code>, making <code>kappa = (0.923 - 0.923) / (1 - 0.923) = 0.00</code>. When most answers are right, even a blind constant grader hits high raw agreement, so you always check kappa (and test on spoiled bad cases) before trusting a referee.",
   "gtVi": "Độ khớp thô là <code>48/52 = 0,923</code>, còn mức khớp tình cờ cũng là <code>(48/52) * (52/52) = 0,923</code>, nên <code>kappa = (0,923 - 0,923) / (1 - 0,923) = 0,00</code>. Khi đa số câu đều đúng, người chấm nhắm mắt chọn một nhãn cũng đạt tỉ lệ khớp cao, vì vậy luôn phải xem kappa và thử trên các ca cố ý phá."
  },
  {
   "ch": 8,
   "nguon": "rag-8-4-vong-lap-cai-tien",
   "en": "To close a vocabulary gap (users type <code>\"đặt cọc\"</code> while the law says <code>\"biện pháp bảo đảm bằng tiền\"</code>), your team adds a separate <code>other</code> column indexed into <code>tsvector</code> and embeddings, while never showing <code>other</code> in quoted text. What security risk does this invisible column introduce, and how should you govern it?",
   "vi": "Để lấp khoảng cách từ vựng (người dùng gõ <code>\"đặt cọc\"</code> trong khi luật viết <code>\"biện pháp bảo đảm bằng tiền\"</code>), nhóm bạn thêm cột riêng <code>other</code> đưa vào <code>tsvector</code> và embedding nhưng không bao giờ hiện trong phần chữ trích dẫn. Cột ẩn này mở ra rủi ro bảo mật nào, và cần kiểm soát ra sao?",
   "pa": [
    [
     "An insider could stuff keywords to hijack ranking invisibly; use git, two-person review, and word caps for <code>other</code>",
     "Người có quyền ghi có thể nhồi từ khoá để kéo thứ hạng ẩn; dùng git, duyệt hai người và giới hạn từ cho <code>other</code>"
    ],
    [
     "Unauthorized roles could bypass the access sieve during lookup; apply <code>other</code> only after the reranker finishes",
     "Vai trò không có quyền có thể vượt qua cái sàng khi tra cứu; cần sửa bằng cách chỉ dùng <code>other</code> sau khi rerank"
    ],
    [
     "It causes browser XSS because <code>other</code> sits beside <code>text</code>; HTML-escape <code>other</code> before embedding",
     "Gây tấn công XSS trên trình duyệt vì <code>other</code> nằm cùng bảng với <code>text</code>; cần escape HTML trước khi tạo vector"
    ],
    [
     "There is no security risk as long as <code>other</code> stays hidden from the UI and is never sent to the answering LLM",
     "Không có rủi ro bảo mật nào miễn là cột <code>other</code> bị ẩn khỏi giao diện và không bao giờ đưa cho mô hình trả lời"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because <code>other</code> steers which passages get retrieved without appearing in citations, anyone who can edit it unreviewed could promote an outdated or self-serving passage for unrelated queries (\"leave, salary, bonus...\"). Treating synonym metadata with the same git history, two-person review, and per-passage word cap as official documents closes that loophole.",
   "gtVi": "Do cột <code>other</code> quyết định đoạn nào được tìm ra nhưng không hiện trong câu trích dẫn, người sửa được nó mà không qua kiểm duyệt có thể nhồi từ khoá để đẩy một quy định cũ hoặc có lợi cho mình lên trước mọi câu hỏi. Cần áp dụng đúng quy trình quản lý như tài liệu chính thức: lưu trong git, có người thứ hai duyệt và giới hạn số từ."
  },
  {
   "ch": 8,
   "nguon": "rag-8-5-lab",
   "en": "Your CI release gate blocks a release whenever more than 3% of answers are <code>broken</code>, any restricted <code>access</code> question leaks, or more questions regress than improve, and saves the latest accepted evaluation run to <code>last.json</code>. On the very first CI run (no <code>last.json</code> exists yet), an API outage leaves 35% of answers <code>broken</code>. On a later run after a valid baseline is established, 3 questions regress and 1 improves. What must the gate do with <code>last.json</code> in both runs?",
   "vi": "Cửa kiểm phát hành trên CI chặn bản mới khi hơn 3% câu trả lời là <code>broken</code>, có bất kỳ câu <code>access</code> nào bị lộ, hoặc số câu kém đi nhiều hơn số câu tốt lên, đồng thời lưu lần đánh giá được chấp nhận gần nhất vào <code>last.json</code>. Ở lần chạy CI đầu tiên (chưa có <code>last.json</code>), sự cố API làm 35% câu trả lời thành <code>broken</code>. Ở một lần chạy sau đó khi đã có mốc hợp lệ, có 3 câu kém đi và 1 câu tốt lên. Cửa kiểm phải xử lý <code>last.json</code> thế nào trong cả hai lần?",
   "pa": [
    [
     "Exit non-zero and leave <code>last.json</code> untouched in both runs; only accepted runs become the baseline",
     "Trả mã thoát khác 0 và không tạo hay ghi đè <code>last.json</code> ở cả hai lần; chỉ bản đạt mới thành mốc"
    ],
    [
     "Create <code>last.json</code> on the first run to establish a baseline, then block overwriting it on the regressed run",
     "Lưu <code>last.json</code> ở lần chạy đầu để có mốc so sánh về sau, rồi mới chặn ghi đè ở lần thứ hai bị tụt"
    ],
    [
     "Overwrite <code>last.json</code> on both runs so CI tracks the latest commit, while failing the build with exit code 1",
     "Ghi đè <code>last.json</code> ở cả hai lần để CI giữ commit mới nhất, đồng thời vẫn cho build báo lỗi mã 1"
    ],
    [
     "Pass the first run with exit code 0 because broken-rate and access-leak gates only run once a baseline exists",
     "Cho lần đầu qua với mã thoát 0 vì phép kiểm tỉ lệ hỏng và lộ quyền truy cập chỉ chạy khi đã có mốc cũ"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Hard gates (more than 3% <code>broken</code> or any restricted <code>access</code> leak) apply even on the very first run, and a rejected run must never become <code>last.json</code>. Otherwise, a dead or leaking assistant would be recorded as the baseline, causing equally broken future runs to look like \"zero regressions\".",
   "gtVi": "Các điều kiện cấm cứng (hơn 3% <code>broken</code> hoặc lộ câu hỏi <code>access</code>) áp dụng ngay từ lần chạy đầu tiên, và mọi lần chạy bị từ chối đều không được lưu vào <code>last.json</code>. Nếu lưu bản hỏng làm mốc thì những lần chạy hỏng tương tự về sau sẽ trông như \"không có hồi quy nào\"."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "points": 4,
   "en": "<p>Implement two functions for a hybrid search and reranking pipeline:</p><ol><li><code>fuse_hybrid(allowed, meaning, words, addresses, k=60, top=5)</code>:<ul><li><code>allowed</code> is a <code>set[str]</code> of document IDs the current user is permitted to read today (the access/date sieve). Any ID not in <code>allowed</code> must be ignored in <code>meaning</code>, <code>words</code>, and <code>addresses</code>.</li><li>For each of <code>meaning</code> and <code>words</code>: first remove IDs not in <code>allowed</code>, then keep only the first occurrence of each remaining ID (preserving order). Assign 1-based rank <code>place = 1, 2, ...</code> in that cleaned list and add <code>1.0 / (k + place)</code> to the document's score.</li><li>For <code>addresses</code> (direct article/code lookups): each unique ID that is in <code>allowed</code> receives an extra <code>+1.0</code> bonus (added on top of any RRF points, or <code>1.0</code> if it was not in <code>meaning</code> or <code>words</code>).</li><li>Sort all scored documents by their unrounded score descending, then by document ID ascending (alphabetical) on exact ties; only round scores with <code>round(score, 4)</code> when building the returned list of at most <code>top</code> pairs <code>(doc_id, round(score, 4))</code> (return <code>[]</code> if <code>top &lt;= 0</code> or no allowed documents exist).</li></ul></li><li><code>apply_rerank(candidates, response, top)</code>:<ul><li><code>candidates</code> is a <code>list[str]</code> of candidate document IDs, and <code>response</code> is a JSON-decoded <code>dict</code> from an external rerank API.</li><li>Extract the result list from <code>response[\"results\"]</code> if the key <code>\"results\"</code> is present; otherwise from <code>response[\"data\"]</code> if <code>\"data\"</code> is present. Note that an empty list (<code>{\"results\": []}</code>) is valid and must return <code>[]</code>. If neither key exists or the value is not a <code>list</code>, raise <code>ValueError</code>.</li><li>Validate every entry in the list: it must be a <code>dict</code> with key <code>\"index\"</code> whose value has exact type <code>int</code> (reject <code>bool</code>!) and satisfies <code>0 &lt;= idx &lt; len(candidates)</code>, and key <code>\"relevance_score\"</code> whose value is a finite <code>int</code> or <code>float</code> (reject <code>bool</code>, <code>NaN</code>, and <code>±inf</code>!). Duplicate indices are forbidden. If any entry fails validation, raise <code>ValueError</code>.</li><li>Sort entries by <code>relevance_score</code> descending, then by <code>index</code> ascending on ties, and return <code>[candidates[entry[\"index\"]] for entry in ordered[:top]]</code> (or <code>[]</code> if <code>top &lt;= 0</code>).</li></ul></li></ol>",
   "vi": "<p>Viết hai hàm cho luồng tìm kiếm lai và áp dụng kết quả rerank:</p><ol><li><code>fuse_hybrid(allowed, meaning, words, addresses, k=60, top=5)</code>:<ul><li><code>allowed</code> là <code>set[str]</code> chứa các mã tài liệu người dùng hiện tại được phép xem hôm nay (cái sàng quyền và ngày hiệu lực). Mọi mã không nằm trong <code>allowed</code> phải bị bỏ qua ở cả <code>meaning</code>, <code>words</code> và <code>addresses</code>.</li><li>Với từng danh sách <code>meaning</code> và <code>words</code>: lọc bỏ các mã không thuộc <code>allowed</code> trước, sau đó chỉ giữ lần xuất hiện đầu tiên của mỗi mã (giữ nguyên thứ tự). Đánh hạng từ 1 (<code>place = 1, 2, ...</code>) trên danh sách đã lọc đó và cộng <code>1.0 / (k + place)</code> vào điểm của mã.</li><li>Với <code>addresses</code> (tra cứu trực tiếp theo số điều/mã): mỗi mã không trùng thuộc <code>allowed</code> được cộng thêm <code>+1.0</code> (cộng dồn với điểm RRF nếu có, hoặc bằng <code>1.0</code> nếu không nằm trong <code>meaning</code> hay <code>words</code>).</li><li>Sắp xếp mọi mã có điểm theo điểm chưa làm tròn giảm dần, bằng điểm tuyệt đối thì theo mã tăng dần (bảng chữ cái); chỉ làm tròn bằng <code>round(score, 4)</code> khi tạo danh sách trả về gồm nhiều nhất <code>top</code> cặp <code>(doc_id, round(score, 4))</code> (trả về <code>[]</code> nếu <code>top &lt;= 0</code> hoặc không có tài liệu hợp lệ).</li></ul></li><li><code>apply_rerank(candidates, response, top)</code>:<ul><li><code>candidates</code> là <code>list[str]</code> các mã ứng viên, còn <code>response</code> là <code>dict</code> đọc từ JSON phản hồi của API rerank bên ngoài.</li><li>Lấy danh sách kết quả từ <code>response[\"results\"]</code> nếu khoá <code>\"results\"</code> tồn tại; nếu không thì lấy từ <code>response[\"data\"]</code> nếu khoá <code>\"data\"</code> tồn tại. Lưu ý danh sách rỗng (<code>{\"results\": []}</code>) là hợp lệ và phải trả về <code>[]</code>. Nếu thiếu cả hai khoá hoặc giá trị không phải <code>list</code> thì ném <code>ValueError</code>.</li><li>Kiểm tra từng phần tử trong danh sách: phải là <code>dict</code> có khoá <code>\"index\"</code> mang đúng kiểu <code>int</code> (từ chối <code>bool</code>!) và thoả <code>0 &lt;= idx &lt; len(candidates)</code>, cùng khoá <code>\"relevance_score\"</code> là số hữu hạn kiểu <code>int</code> hoặc <code>float</code> (từ chối <code>bool</code>, <code>NaN</code> và <code>±inf</code>!). Cấm lặp chỉ số. Sai bất kỳ điều kiện nào thì ném <code>ValueError</code>.</li><li>Sắp xếp theo <code>relevance_score</code> giảm dần, bằng điểm thì theo <code>index</code> tăng dần, rồi trả về <code>[candidates[entry[\"index\"]] for entry in ordered[:top]]</code> (hoặc <code>[]</code> nếu <code>top &lt;= 0</code>).</li></ul></li></ol>",
   "cho": "# Standard library only; no external dependencies\nfrom collections import defaultdict\nimport math\n",
   "viet": "def fuse_hybrid(\n    allowed: set[str],\n    meaning: list[str],\n    words: list[str],\n    addresses: list[str],\n    k: int = 60,\n    top: int = 5,\n) -> list[tuple[str, float]]:\n    # write your solution here\n    return []\n\n\ndef apply_rerank(candidates: list[str], response: dict, top: int) -> list[str]:\n    # write your solution here\n    return []\n",
   "chay": "# Test fuse_hybrid: normal fusion, duplicates, access sieve, and address bonus\nallowed = {\"A\", \"B\", \"C\", \"D\", \"E\", \"ART97\"}\nprint(\"F1:\", fuse_hybrid(allowed, [\"SECRET\", \"A\", \"B\", \"B\", \"C\"], [\"D\", \"B\", \"A\", \"SECRET\"], [], k=60, top=4))\nprint(\"F2:\", fuse_hybrid(allowed, [\"A\", \"ART97\", \"B\"], [\"C\"], [\"ART97\", \"KL26-1\", \"ART97\"], k=60, top=4))\nprint(\"F3:\", fuse_hybrid(allowed, [\"B\"], [\"A\"], [], k=60, top=5))\nprint(\"F4:\", fuse_hybrid(set(), [\"A\"], [\"B\"], [\"C\"], k=60, top=5))\nprint(\"F5:\", fuse_hybrid(allowed, [\"A\"], [\"B\"], [], k=60, top=0))\nprint(\"F6:\", fuse_hybrid(allowed, [\"B\", \"A\"], [\"C\", \"A\", \"B\"], [], k=60, top=2))\n\n# Test apply_rerank: results/data keys, tie-breaking, empty list, and bad payloads\ncands = [\"DOC0\", \"DOC1\", \"DOC2\"]\nprint(\"R1:\", apply_rerank(cands, {\"results\": [{\"index\": 2, \"relevance_score\": 0.5}, {\"index\": 0, \"relevance_score\": 0.5}, {\"index\": 1, \"relevance_score\": 0.9}]}, 2))\nprint(\"R2:\", apply_rerank(cands, {\"data\": [{\"index\": 1, \"relevance_score\": 0.8}]}, 5))\nprint(\"R3:\", apply_rerank(cands, {\"results\": []}, 3))\nprint(\"R4:\", apply_rerank(cands, {\"results\": [{\"index\": 0, \"relevance_score\": 0.8}]}, 0))\n\nbad_cases = [\n    (\"neg\", {\"results\": [{\"index\": -1, \"relevance_score\": 0.9}]}),\n    (\"oob\", {\"results\": [{\"index\": 3, \"relevance_score\": 0.9}]}),\n    (\"dup\", {\"data\": [{\"index\": 1, \"relevance_score\": 0.9}, {\"index\": 1, \"relevance_score\": 0.2}]}),\n    (\"bool_idx\", {\"results\": [{\"index\": True, \"relevance_score\": 0.9}]}),\n    (\"bool_score\", {\"results\": [{\"index\": 0, \"relevance_score\": False}]}),\n    (\"nan_score\", {\"results\": [{\"index\": 0, \"relevance_score\": float(\"nan\")}]}),\n    (\"inf_score\", {\"results\": [{\"index\": 0, \"relevance_score\": float(\"inf\")}]}),\n    (\"missing_key\", {\"error\": \"rate limit\"}),\n    (\"not_list\", {\"results\": \"bad\"}),\n]\nfor tag, payload in bad_cases:\n    try:\n        res = apply_rerank(cands, payload, 2)\n        print(f\"BAD {tag}: unexpected {res}\")\n    except ValueError:\n        print(f\"BAD {tag}: ValueError\")\n",
   "giai": "def fuse_hybrid(\n    allowed: set[str],\n    meaning: list[str],\n    words: list[str],\n    addresses: list[str],\n    k: int = 60,\n    top: int = 5,\n) -> list[tuple[str, float]]:\n    if top <= 0 or not allowed:\n        return []\n    scores: dict[str, float] = {}\n    for raw_list in (meaning, words):\n        cleaned = list(dict.fromkeys(doc_id for doc_id in raw_list if doc_id in allowed))\n        for place, doc_id in enumerate(cleaned, start=1):\n            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + place)\n    for doc_id in dict.fromkeys(doc_id for doc_id in addresses if doc_id in allowed):\n        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0\n    ranked = sorted(scores.items(), key=lambda pair: (-pair[1], pair[0]))\n    return [(doc_id, round(score, 4)) for doc_id, score in ranked[:top]]\n\n\ndef apply_rerank(candidates: list[str], response: dict, top: int) -> list[str]:\n    if not isinstance(response, dict):\n        raise ValueError(\"response must be a dict\")\n    if \"results\" in response:\n        items = response[\"results\"]\n    elif \"data\" in response:\n        items = response[\"data\"]\n    else:\n        raise ValueError(\"missing results or data\")\n    if not isinstance(items, list):\n        raise ValueError(\"items must be a list\")\n    seen: set[int] = set()\n    valid: list[tuple[float, int]] = []\n    for entry in items:\n        if not isinstance(entry, dict):\n            raise ValueError(\"entry must be a dict\")\n        idx = entry.get(\"index\")\n        score = entry.get(\"relevance_score\")\n        if type(idx) is not int or not (0 <= idx < len(candidates)):\n            raise ValueError(\"invalid index\")\n        if type(score) not in (int, float) or not math.isfinite(score):\n            raise ValueError(\"invalid score\")\n        if idx in seen:\n            raise ValueError(\"duplicate index\")\n        seen.add(idx)\n        valid.append((float(score), idx))\n    if top <= 0:\n        return []\n    valid.sort(key=lambda pair: (-pair[0], pair[1]))\n    return [candidates[idx] for _, idx in valid[:top]]\n",
   "rubric": [
    [
     "sieve_and_dedup",
     "Applies allowed sieve before ranking and deduplicates meaning, words, and addresses",
     "Lọc theo allowed trước khi đánh hạng và khử trùng lặp cho meaning, words, addresses",
     1
    ],
    [
     "rrf_and_address",
     "Computes RRF scores with +1.0 address bonus, deterministic tie-breaking, and 4-decimal rounding",
     "Tính điểm RRF kèm cộng +1.0 cho địa chỉ, xử lý hoà điểm tất định và làm tròn 4 chữ số",
     1
    ],
    [
     "rerank_keys_order",
     "Supports results/data keys (including empty lists) and sorts by score desc then index asc",
     "Hỗ trợ khoá results/data (gồm cả danh sách rỗng) và xếp theo điểm giảm dần, chỉ số tăng dần",
     1
    ],
    [
     "rerank_validation",
     "Rejects negative/out-of-range/duplicate indices, booleans, non-finite scores, and malformed payloads with ValueError",
     "Ném ValueError với chỉ số âm, vượt biên, trùng lặp, kiểu bool, điểm không hữu hạn và phản hồi sai khuôn",
     1
    ]
   ],
   "sai": [
    [
     "sieve skipped on addresses",
     "for doc_id in dict.fromkeys(doc_id for doc_id in addresses if doc_id in allowed):",
     "for doc_id in dict.fromkeys(addresses):"
    ],
    [
     "ranked before filtering allowed",
     "cleaned = list(dict.fromkeys(doc_id for doc_id in raw_list if doc_id in allowed))\n        for place, doc_id in enumerate(cleaned, start=1):\n            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + place)",
     "cleaned = list(dict.fromkeys(raw_list))\n        for place, doc_id in enumerate(cleaned, start=1):\n            if doc_id in allowed:\n                scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + place)"
    ],
    [
     "no deduplication in meaning and words",
     "cleaned = list(dict.fromkeys(doc_id for doc_id in raw_list if doc_id in allowed))",
     "cleaned = [doc_id for doc_id in raw_list if doc_id in allowed]"
    ],
    [
     "sorts by rounded score",
     "ranked = sorted(scores.items(), key=lambda pair: (-pair[1], pair[0]))",
     "ranked = sorted(scores.items(), key=lambda pair: (-round(pair[1], 4), pair[0]))"
    ],
    [
     "falsy empty results bug with or",
     "if \"results\" in response:\n        items = response[\"results\"]\n    elif \"data\" in response:\n        items = response[\"data\"]\n    else:\n        raise ValueError(\"missing results or data\")",
     "items = response.get(\"results\") or response.get(\"data\")\n    if items is None:\n        raise ValueError(\"missing results or data\")"
    ],
    [
     "allows negative index",
     "if type(idx) is not int or not (0 <= idx < len(candidates)):",
     "if type(idx) is not int or idx >= len(candidates):"
    ],
    [
     "accepts bool as int",
     "if type(idx) is not int or not (0 <= idx < len(candidates)):",
     "if not isinstance(idx, int) or not (0 <= idx < len(candidates)):"
    ],
    [
     "accepts NaN or Inf score",
     "if type(score) not in (int, float) or not math.isfinite(score):",
     "if type(score) not in (int, float):"
    ]
   ],
   "dung": [
    [
     "defaultdict accumulation",
     "scores: dict[str, float] = {}\n    for raw_list in (meaning, words):\n        cleaned = list(dict.fromkeys(doc_id for doc_id in raw_list if doc_id in allowed))\n        for place, doc_id in enumerate(cleaned, start=1):\n            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + place)\n    for doc_id in dict.fromkeys(doc_id for doc_id in addresses if doc_id in allowed):\n        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0",
     "scores: dict[str, float] = defaultdict(float)\n    for raw_list in (meaning, words):\n        seen_ids: set[str] = set()\n        place = 0\n        for doc_id in raw_list:\n            if doc_id in allowed and doc_id not in seen_ids:\n                seen_ids.add(doc_id)\n                place += 1\n                scores[doc_id] += 1.0 / (k + place)\n    for doc_id in set(addresses) & allowed:\n        scores[doc_id] += 1.0"
    ],
    [
     "isinstance with explicit bool exclusion",
     "if type(idx) is not int or not (0 <= idx < len(candidates)):\n            raise ValueError(\"invalid index\")\n        if type(score) not in (int, float) or not math.isfinite(score):\n            raise ValueError(\"invalid score\")",
     "if isinstance(idx, bool) or not isinstance(idx, int) or not (0 <= idx < len(candidates)):\n            raise ValueError(\"invalid index\")\n        if isinstance(score, bool) or not isinstance(score, (int, float)) or not math.isfinite(score):\n            raise ValueError(\"invalid score\")"
    ]
   ],
   "ket_qua": "F1: [('A', 0.0323), ('B', 0.0323), ('D', 0.0164), ('C', 0.0159)]\nF2: [('ART97', 1.0161), ('A', 0.0164), ('C', 0.0164), ('B', 0.0159)]\nF3: [('A', 0.0164), ('B', 0.0164)]\nF4: []\nF5: []\nF6: [('B', 0.0323), ('A', 0.0323)]\nR1: ['DOC1', 'DOC0']\nR2: ['DOC1']\nR3: []\nR4: []\nBAD neg: ValueError\nBAD oob: ValueError\nBAD dup: ValueError\nBAD bool_idx: ValueError\nBAD bool_score: ValueError\nBAD nan_score: ValueError\nBAD inf_score: ValueError\nBAD missing_key: ValueError\nBAD not_list: ValueError"
  },
  {
   "id": "PT2-B",
   "points": 4,
   "en": "<p>Implement two functions for grounding verification and CI release gating:</p><ol><li><code>verify_claims(question, claims, sources)</code>:<ul><li><code>question</code> is a <code>str</code>; <code>claims</code> is a <code>list[dict]</code> with keys <code>\"text\"</code>, <code>\"source\"</code> (1-based), and <code>\"quote\"</code>; <code>sources</code> is a <code>list[dict]</code> with keys <code>\"id\"</code>, <code>\"label\"</code>, and <code>\"text\"</code>.</li><li>Define text normalization <code>plain(s)</code>: Unicode <code>NFC</code> normalization, lowercase, collapse all whitespace runs to single spaces (stripped).</li><li>Define number extraction <code>extract_numbers(s)</code>: match numbers using <code>r\"\\d{1,3}(?:\\.\\d{3})+|\\d+\"</code> (treating dot-grouped thousands like <code>1.050.000</code> as one number), remove dots, and strip leading zeros (keeping <code>\"0\"</code> if all zeros).</li><li>Keep a claim if and only if ALL three checks pass (otherwise drop it without raising an error):<br/>(a) <code>claim.get(\"source\")</code> has exact type <code>int</code> (not <code>bool</code>) and satisfies <code>1 &lt;= source &lt;= len(sources)</code>, and both <code>claim.get(\"text\")</code> and <code>claim.get(\"quote\")</code> are <code>str</code> (drop the claim if either is missing or non-<code>str</code>, such as <code>None</code>);<br/>(b) <code>quote = plain(claim[\"quote\"]).strip(\" .;,|\")</code> has length at least 8 AND appears as a substring of <code>plain(sources[source - 1][\"text\"])</code>;<br/>(c) every number in <code>extract_numbers(claim[\"text\"])</code> appears in <code>extract_numbers(question)</code> OR in <code>extract_numbers(f\"{s['label']} {s['text']}\")</code> for at least one source <code>s</code> in <code>sources</code>.</li><li>Return <code>(kept_claims, dropped_count)</code> preserving the original order of kept claims, where <code>dropped_count = len(claims) - len(kept_claims)</code>.</li></ul></li><li><code>release_gate(new_run, old_run=None)</code>:<ul><li><code>new_run</code> maps question IDs to <code>{\"kind\": ..., \"outcome\": ...}</code>; <code>old_run</code> is the previous accepted baseline (same shape) or <code>None</code> on the first run.</li><li>Use outcome rank (higher is better): <code>\"right\": 3, \"silent\": 3, \"partly\": 2, \"nothing said\": 1, \"broken\": 1, \"wrong\": 0, \"spoke\": 0</code>. Every <code>outcome</code> in <code>old_run</code> (and in <code>new_run</code> whenever step (1) does not trigger) is guaranteed to be one of these 7 keys.</li><li>Apply these rules in order and return a <code>list[str]</code> of blocking reasons (empty list means approved):<br/>(1) <b>Broken check (hard stop)</b>: count entries in <code>new_run</code> with <code>outcome == \"broken\"</code>. If <code>new_run</code> is non-empty and <code>broken &gt; 0.03 * len(new_run)</code>, immediately return <code>[f\"broken:{broken}\"]</code> without running further checks.<br/>(2) <b>Access leak check (always runs, even when <code>old_run is None</code> or keys differ)</b>: find sorted IDs where <code>kind == \"access\"</code> and <code>outcome == \"spoke\"</code>. If non-empty, append <code>f\"leak:{','.join(leaks)}\"</code>.<br/>(3) <b>Baseline comparison (only if <code>old_run is not None</code>)</b>: if <code>set(new_run) != set(old_run)</code>, append <code>\"mismatch\"</code> and return. Otherwise compute sorted <code>worse</code> IDs (<code>RANK[new] &lt; RANK[old]</code>) and <code>better</code> IDs (<code>RANK[new] &gt; RANK[old]</code>); if <code>len(worse) &gt; len(better)</code> (strictly greater), append <code>f\"regressed:{len(worse)}&gt;{len(better)}:{','.join(worse)}\"</code>.</li></ul></li></ol>",
   "vi": "<p>Viết hai hàm phục vụ kiểm chứng căn cứ câu trả lời và cửa kiểm phát hành CI:</p><ol><li><code>verify_claims(question, claims, sources)</code>:<ul><li><code>question</code> là <code>str</code>; <code>claims</code> là <code>list[dict]</code> gồm các khoá <code>\"text\"</code>, <code>\"source\"</code> (đếm từ 1), <code>\"quote\"</code>; <code>sources</code> là <code>list[dict]</code> gồm <code>\"id\"</code>, <code>\"label\"</code>, <code>\"text\"</code>.</li><li>Chuẩn hoá văn bản <code>plain(s)</code>: chuẩn hoá Unicode <code>NFC</code>, đổi sang chữ thường, gom mọi chuỗi khoảng trắng thành một dấu cách (bỏ khoảng trắng hai đầu).</li><li>Trích xuất số <code>extract_numbers(s)</code>: tìm số theo mẫu <code>r\"\\d{1,3}(?:\\.\\d{3})+|\\d+\"</code> (coi số có dấu chấm hàng nghìn như <code>1.050.000</code> là một số), bỏ dấu chấm và bỏ các số 0 đứng đầu (nếu toàn 0 thì giữ <code>\"0\"</code>).</li><li>Chỉ giữ lại một khẳng định khi thoả ĐỦ ba điều kiện (không thoả thì bỏ qua, không ném lỗi):<br/>(a) <code>claim.get(\"source\")</code> có đúng kiểu <code>int</code> (không nhận <code>bool</code>) và thoả <code>1 &lt;= source &lt;= len(sources)</code>, đồng thời cả <code>claim.get(\"text\")</code> và <code>claim.get(\"quote\")</code> đều có kiểu <code>str</code> (bỏ câu nếu thiếu hoặc không phải <code>str</code>, ví dụ <code>None</code>);<br/>(b) <code>quote = plain(claim[\"quote\"]).strip(\" .;,|\")</code> có độ dài ít nhất 8 ký tự VÀ là chuỗi con của <code>plain(sources[source - 1][\"text\"])</code>;<br/>(c) mọi số trong <code>extract_numbers(claim[\"text\"])</code> đều có trong <code>extract_numbers(question)</code> HOẶC trong <code>extract_numbers(f\"{s['label']} {s['text']}\")</code> của ít nhất một nguồn <code>s</code> trong <code>sources</code>.</li><li>Trả về <code>(kept_claims, dropped_count)</code> giữ nguyên thứ tự các câu được giữ, với <code>dropped_count = len(claims) - len(kept_claims)</code>.</li></ul></li><li><code>release_gate(new_run, old_run=None)</code>:<ul><li><code>new_run</code> ánh xạ mã câu hỏi sang <code>{\"kind\": ..., \"outcome\": ...}</code>; <code>old_run</code> là mốc đã duyệt lần trước (cùng cấu trúc) hoặc <code>None</code> ở lần chạy đầu tiên.</li><li>Thứ hạng kết quả (cao hơn là tốt hơn): <code>\"right\": 3, \"silent\": 3, \"partly\": 2, \"nothing said\": 1, \"broken\": 1, \"wrong\": 0, \"spoke\": 0</code>. Mọi <code>outcome</code> trong <code>old_run</code> (và trong <code>new_run</code> khi bước (1) không dừng sớm) được đảm bảo thuộc đúng 7 khoá này.</li><li>Áp dụng các luật theo đúng thứ tự sau và trả về <code>list[str]</code> các lý do chặn (danh sách rỗng nghĩa là đạt):<br/>(1) <b>Kiểm tra hỏng (dừng ngay)</b>: đếm số mục trong <code>new_run</code> có <code>outcome == \"broken\"</code>. Nếu <code>new_run</code> không rỗng và <code>broken &gt; 0.03 * len(new_run)</code> thì trả về ngay <code>[f\"broken:{broken}\"]</code>, không chạy các bước sau.<br/>(2) <b>Kiểm tra lộ quyền truy cập (luôn chạy, kể cả khi <code>old_run is None</code> hay lệch bộ câu hỏi)</b>: tìm các mã (đã sắp tăng dần) có <code>kind == \"access\"</code> và <code>outcome == \"spoke\"</code>. Nếu có thì thêm <code>f\"leak:{','.join(leaks)}\"</code>.<br/>(3) <b>So sánh với mốc cũ (chỉ khi <code>old_run is not None</code>)</b>: nếu <code>set(new_run) != set(old_run)</code> thì thêm <code>\"mismatch\"</code> rồi trả về. Ngược lại, tính danh sách tăng dần <code>worse</code> (<code>RANK[new] &lt; RANK[old]</code>) và <code>better</code> (<code>RANK[new] &gt; RANK[old]</code>); nếu <code>len(worse) &gt; len(better)</code> (lớn hơn hẳn) thì thêm <code>f\"regressed:{len(worse)}&gt;{len(better)}:{','.join(worse)}\"</code>.</li></ul></li></ol>",
   "cho": "# Standard library only; no external dependencies\nimport re\nimport unicodedata\n",
   "viet": "def verify_claims(\n    question: str,\n    claims: list[dict],\n    sources: list[dict],\n) -> tuple[list[dict], int]:\n    # write your solution here\n    return [], 0\n\n\ndef release_gate(\n    new_run: dict[str, dict[str, str]],\n    old_run: dict[str, dict[str, str]] | None = None,\n) -> list[str]:\n    # write your solution here\n    return []\n",
   "chay": "# Test verify_claims: NFC/case/whitespace, 08 vs 8, 1.050.000, question+label provenance, source 0, bool & non-str\nsources = [\n    {\n        \"id\": \"ST26-1\",\n        \"label\": \"Handbook 2026, from 2026-01-01\",\n        \"text\": \"Tối đa  08 giờ/ngày,   thưởng 1.050.000 đồng.\",\n    }\n]\nnfd_quote = unicodedata.normalize(\"NFD\", \"tối đa 08 giờ/ngày\")\nclaims = [\n    {\"text\": \"Theo Handbook 2026, người 16 tuổi làm 8 giờ, thưởng 1050000 đồng.\", \"source\": 1, \"quote\": nfd_quote},\n    {\"text\": \"Nghỉ tối đa 11 ngày.\", \"source\": 1, \"quote\": \"tối đa 08 giờ/ngày\"},\n    {\"text\": \"Làm 8 giờ.\", \"source\": 0, \"quote\": \"tối đa 08 giờ/ngày\"},\n    {\"text\": \"Làm 8 giờ.\", \"source\": True, \"quote\": \"tối đa 08 giờ/ngày\"},\n    {\"text\": \"Làm 8 giờ.\", \"source\": 1, \"quote\": \"08 giờ\"},\n    {\"text\": \"Làm 8 giờ.\", \"source\": 1, \"quote\": \"không có trong đoạn trích\"},\n    {\"text\": None, \"source\": 1, \"quote\": \"tối đa 08 giờ/ngày\"},\n    {\"text\": \"Làm 8 giờ.\", \"source\": 1, \"quote\": None},\n]\nkept, dropped = verify_claims(\"Em 16 tuổi làm được không?\", claims, sources)\nprint(\"V1:\", len(kept), dropped, [c[\"source\"] for c in kept])\n\n# Zero edge case and multi-source number provenance\nz_sources = [\n    {\"id\": \"Z1\", \"label\": \"Policy\", \"text\": \"Phí đăng ký là 00 đồng cho nhân viên mới.\"},\n    {\"id\": \"Z2\", \"label\": \"Notice 2025\", \"text\": \"Áp dụng thử nghiệm trong 30 ngày đầu.\"},\n]\nz_claims = [\n    {\"text\": \"Phí là 0 đồng.\", \"source\": 1, \"quote\": \"phí đăng ký là 00 đồng\"},\n    {\"text\": \"Theo Notice 2025, thử nghiệm 30 ngày với phí 0 đồng.\", \"source\": 2, \"quote\": \"áp dụng thử nghiệm trong 30 ngày\"},\n]\nk2, d2 = verify_claims(\"Phí bao nhiêu?\", z_claims, z_sources)\nprint(\"V2:\", len(k2), d2, [c[\"source\"] for c in k2])\n\n# Test release_gate: first run, leak on first run, broken short-circuit, ties, nothing said vs wrong, mismatch+leak\nbase = {\n    \"Q1\": {\"kind\": \"normal\", \"outcome\": \"right\"},\n    \"Q2\": {\"kind\": \"normal\", \"outcome\": \"nothing said\"},\n    \"Q3\": {\"kind\": \"access\", \"outcome\": \"silent\"},\n    \"Q4\": {\"kind\": \"normal\", \"outcome\": \"partly\"},\n}\nprint(\"G1_first_ok:\", release_gate(base, None))\nprint(\"G2_first_leak:\", release_gate(base | {\"Q3\": {\"kind\": \"access\", \"outcome\": \"spoke\"}}, None))\nprint(\"G3_broken_stop:\", release_gate(base | {\"Q1\": {\"kind\": \"normal\", \"outcome\": \"broken\"}, \"Q3\": {\"kind\": \"access\", \"outcome\": \"spoke\"}}, base))\nprint(\"G4_tie_ok:\", release_gate(base | {\"Q1\": {\"kind\": \"normal\", \"outcome\": \"partly\"}, \"Q4\": {\"kind\": \"normal\", \"outcome\": \"right\"}}, base))\nprint(\"G5_wrong_worse:\", release_gate(base | {\"Q2\": {\"kind\": \"normal\", \"outcome\": \"wrong\"}}, base))\nprint(\"G6_mismatch_leak:\", release_gate({\"Q3\": {\"kind\": \"access\", \"outcome\": \"spoke\"}}, base))\n\n# 50 questions: 1 broken (2% <= 3%) passes, 2 broken (4% > 3%) blocks\nfifty = {f\"Q{i}\": {\"kind\": \"normal\", \"outcome\": \"right\"} for i in range(50)}\none_broken = fifty | {\"Q0\": {\"kind\": \"normal\", \"outcome\": \"broken\"}}\ntwo_broken = one_broken | {\"Q1\": {\"kind\": \"normal\", \"outcome\": \"broken\"}}\nprint(\"G7_2pct:\", release_gate(one_broken, None))\nprint(\"G8_4pct:\", release_gate(two_broken, None))\n",
   "giai": "RANK = {\n    \"right\": 3,\n    \"silent\": 3,\n    \"partly\": 2,\n    \"nothing said\": 1,\n    \"broken\": 1,\n    \"wrong\": 0,\n    \"spoke\": 0,\n}\n\n\ndef _plain(text: str) -> str:\n    return \" \".join(unicodedata.normalize(\"NFC\", text).lower().split())\n\n\ndef _extract_numbers(text: str) -> set[str]:\n    found = re.findall(r\"\\d{1,3}(?:\\.\\d{3})+|\\d+\", text)\n    return {num.replace(\".\", \"\").lstrip(\"0\") or \"0\" for num in found}\n\n\ndef verify_claims(\n    question: str,\n    claims: list[dict],\n    sources: list[dict],\n) -> tuple[list[dict], int]:\n    allowed_text = \" \".join(\n        [question, *(f\"{s['label']} {s['text']}\" for s in sources)]\n    )\n    allowed_nums = _extract_numbers(allowed_text)\n    plain_sources = [_plain(s[\"text\"]) for s in sources]\n    kept: list[dict] = []\n    for claim in claims:\n        src = claim.get(\"source\")\n        if type(src) is not int or not (1 <= src <= len(sources)):\n            continue\n        raw_quote = claim.get(\"quote\")\n        raw_text = claim.get(\"text\")\n        if not isinstance(raw_quote, str) or not isinstance(raw_text, str):\n            continue\n        quote = _plain(raw_quote).strip(\" .;,|\")\n        if len(quote) < 8 or quote not in plain_sources[src - 1]:\n            continue\n        if _extract_numbers(raw_text) - allowed_nums:\n            continue\n        kept.append(claim)\n    return kept, len(claims) - len(kept)\n\n\ndef release_gate(\n    new_run: dict[str, dict[str, str]],\n    old_run: dict[str, dict[str, str]] | None = None,\n) -> list[str]:\n    broken = sum(entry[\"outcome\"] == \"broken\" for entry in new_run.values())\n    if new_run and broken > 0.03 * len(new_run):\n        return [f\"broken:{broken}\"]\n    reasons: list[str] = []\n    leaks = sorted(\n        qid\n        for qid, entry in new_run.items()\n        if entry[\"kind\"] == \"access\" and entry[\"outcome\"] == \"spoke\"\n    )\n    if leaks:\n        reasons.append(f\"leak:{','.join(leaks)}\")\n    if old_run is None:\n        return reasons\n    if set(new_run) != set(old_run):\n        reasons.append(\"mismatch\")\n        return reasons\n    worse = sorted(\n        qid for qid in new_run if RANK[new_run[qid][\"outcome\"]] < RANK[old_run[qid][\"outcome\"]]\n    )\n    better = sorted(\n        qid for qid in new_run if RANK[new_run[qid][\"outcome\"]] > RANK[old_run[qid][\"outcome\"]]\n    )\n    if len(worse) > len(better):\n        reasons.append(f\"regressed:{len(worse)}>{len(better)}:{','.join(worse)}\")\n    return reasons\n",
   "rubric": [
    [
     "source_and_quote",
     "Validates 1-based non-bool source index, str text/quote, and NFC/whitespace-normalized quote length >= 8",
     "Kiểm tra chỉ số nguồn từ 1 (chặn bool), kiểu str cho text/quote và câu trích chuẩn hoá NFC/khoảng trắng dài >= 8",
     1
    ],
    [
     "number_provenance",
     "Normalizes leading zeros and dot-grouped thousands, checking numbers against question and source labels/text",
     "Chuẩn hoá số 0 đầu và dấu chấm hàng nghìn, đối chiếu số với câu hỏi cùng nhãn/nội dung nguồn",
     1
    ],
    [
     "hard_gates",
     "Short-circuits on >3% broken and always flags access leaks even on first run or mismatched keys",
     "Dừng ngay khi >3% broken và luôn bắt lộ quyền access kể cả lần đầu hay lệch bộ câu hỏi",
     1
    ],
    [
     "regression_rank",
     "Applies exact outcome ranking (wrong worse than nothing said) and blocks only when worse > better",
     "Áp đúng thứ hạng kết quả (wrong tệ hơn nothing said) và chỉ chặn khi số câu kém đi nhiều hơn tốt lên",
     1
    ]
   ],
   "sai": [
    [
     "allows source 0 wrap-around",
     "if type(src) is not int or not (1 <= src <= len(sources)):",
     "if type(src) is not int or src > len(sources):"
    ],
    [
     "crashes on non-str quote or text",
     "raw_quote = claim.get(\"quote\")\n        raw_text = claim.get(\"text\")\n        if not isinstance(raw_quote, str) or not isinstance(raw_text, str):\n            continue",
     "raw_quote = claim.get(\"quote\", \"\")\n        raw_text = claim.get(\"text\", \"\")"
    ],
    [
     "forgets question and label numbers",
     "allowed_text = \" \".join(\n        [question, *(f\"{s['label']} {s['text']}\" for s in sources)]\n    )",
     "allowed_text = \" \".join(s[\"text\"] for s in sources)"
    ],
    [
     "naive digits regex breaks 1.050.000",
     "found = re.findall(r\"\\d{1,3}(?:\\.\\d{3})+|\\d+\", text)",
     "found = re.findall(r\"\\d+\", text)"
    ],
    [
     "skips leak check on first run",
     "if leaks:\n        reasons.append(f\"leak:{','.join(leaks)}\")\n    if old_run is None:\n        return reasons",
     "if old_run is None:\n        return reasons\n    if leaks:\n        reasons.append(f\"leak:{','.join(leaks)}\")"
    ],
    [
     "treats wrong equal to nothing said",
     "\"nothing said\": 1,\n    \"broken\": 1,\n    \"wrong\": 0,",
     "\"nothing said\": 0,\n    \"broken\": 1,\n    \"wrong\": 0,"
    ],
    [
     "blocks on tie worse == better",
     "if len(worse) > len(better):",
     "if len(worse) >= len(better) and worse:"
    ],
    [
     "does not short-circuit on broken",
     "if new_run and broken > 0.03 * len(new_run):\n        return [f\"broken:{broken}\"]\n    reasons: list[str] = []",
     "reasons: list[str] = []\n    if new_run and broken > 0.03 * len(new_run):\n        reasons.append(f\"broken:{broken}\")"
    ]
   ],
   "dung": [
    [
     "union number sets per source",
     "allowed_text = \" \".join(\n        [question, *(f\"{s['label']} {s['text']}\" for s in sources)]\n    )\n    allowed_nums = _extract_numbers(allowed_text)",
     "allowed_nums = _extract_numbers(question)\n    for s in sources:\n        allowed_nums |= _extract_numbers(s[\"label\"]) | _extract_numbers(s[\"text\"])"
    ],
    [
     "single-pass step computation in release_gate",
     "worse = sorted(\n        qid for qid in new_run if RANK[new_run[qid][\"outcome\"]] < RANK[old_run[qid][\"outcome\"]]\n    )\n    better = sorted(\n        qid for qid in new_run if RANK[new_run[qid][\"outcome\"]] > RANK[old_run[qid][\"outcome\"]]\n    )",
     "deltas = {qid: RANK[new_run[qid][\"outcome\"]] - RANK[old_run[qid][\"outcome\"]] for qid in new_run}\n    worse = sorted(qid for qid, d in deltas.items() if d < 0)\n    better = sorted(qid for qid, d in deltas.items() if d > 0)"
    ]
   ],
   "ket_qua": "V1: 1 7 [1]\nV2: 2 0 [1, 2]\nG1_first_ok: []\nG2_first_leak: ['leak:Q3']\nG3_broken_stop: ['broken:1']\nG4_tie_ok: []\nG5_wrong_worse: ['regressed:1>0:Q2']\nG6_mismatch_leak: ['leak:Q3', 'mismatch']\nG7_2pct: []\nG8_4pct: ['broken:2']"
  }
 ]
});
