/**
 * RAG & Vector Search: đề FE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/RAG-VECTOR-SEARCH-FE.mjs --apply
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
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 12,
 "tenEn": "Final Exam: the whole RAG & Vector Search course (50 questions)",
 "tenVi": "Thi cuối khoá: toàn bộ khoá RAG và tìm kiếm vector (50 câu)",
 "moTaEn": "This exam tests practical engineering judgment across the retrieval side of RAG systems in Python and PostgreSQL, from embeddings and chunking to pgvector indexing, metadata filtering, hybrid search, and reranking. Most questions present realistic production bugs, architecture trade-offs, or short code snippets to trace and diagnose. This exam tests practical engineering judgment for RAG systems from Chapters 7 to 12, including citation verification, retrieval and LLM-judge evaluation, incremental indexing, monitoring, and cost control. It also covers corpus ingestion invariants, access-control enforcement, prompt-injection defense, personal-data compliance, multi-turn rewriting, and agentic trade-offs.",
 "moTaVi": "Đề thi kiểm tra tư duy kỹ thuật thực tế ở phần truy xuất của hệ RAG bằng Python và PostgreSQL, từ embedding và chia đoạn tới index pgvector, lọc metadata, tìm kiếm lai và rerank. Phần lớn câu hỏi là tình huống lỗi thực tế, đánh đổi kiến trúc hoặc đoạn mã ngắn cần đọc và xử lý. Đề thi kiểm tra tư duy kỹ thuật thực chiến cho hệ thống RAG từ Chương 7 tới Chương 12, gồm kiểm chứng trích dẫn, đánh giá khâu tìm và trọng tài LLM, đánh index tăng dần, giám sát và kiểm soát chi phí. Đề cũng hỏi về bất biến khi nạp tài liệu thật, thực thi quyền xem, phòng chống đầu độc kho, dữ liệu cá nhân, viết lại câu hỏi nhiều lượt và đánh đổi kiến trúc nâng cao.",
 "cau": [
  {
   "ch": 0,
   "nguon": "rag-0-8-bat-dau-tai-day",
   "en": "A product team is building two AI features: (1) a ticket classifier that outputs a strict JSON schema in a formal tone from short support messages, and (2) an assistant that answers warranty questions from 1,200 product manuals updated weekly, with exact page citations. A colleague suggests fine-tuning one base model on both the historical tickets and all 1,200 manuals to avoid maintaining any search pipeline. What is the main technical flaw in this plan?",
   "vi": "Một nhóm sản phẩm cần làm hai tính năng AI: (1) phân loại ticket theo đúng lược đồ JSON và giọng văn chuẩn từ tin nhắn ngắn của khách, và (2) trợ lý giải đáp bảo hành từ 1.200 tài liệu sản phẩm cập nhật hằng tuần, có trích dẫn số trang. Một đồng nghiệp đề xuất fine-tune một model duy nhất trên cả lịch sử ticket lẫn 1.200 tài liệu để khỏi phải vận hành hệ tìm kiếm. Điểm hỏng lớn nhất của phương án này là gì?",
   "pa": [
    [
     "Fine-tuning fits the format and tone of (1), whereas baking weekly-changing manuals into weights makes updates slow and prevents reliable citations for (2), which requires RAG.",
     "Fine-tune hợp với giọng văn và định dạng của (1), nhưng nhồi tài liệu đổi hằng tuần vào trọng số khiến khó cập nhật và không trích nguồn tin cậy được cho (2) vốn cần RAG."
    ],
    [
     "Fine-tuning cannot reliably enforce a JSON output schema or writing tone, so both features should store every historical ticket and manual inside a vector database and rely purely on RAG.",
     "Fine-tune không dạy được định dạng JSON hay giọng văn ổn định, nên cả hai tính năng đều phải đưa toàn bộ lịch sử ticket lẫn tài liệu vào vector database và chỉ dùng RAG."
    ],
    [
     "Fine-tuning handles weekly manual updates automatically because new weights overwrite old facts cleanly, yet it breaks structured JSON output unless paired with PostgreSQL full-text search.",
     "Fine-tune xử lý tốt tài liệu đổi hằng tuần vì trọng số mới ghi đè sạch sự kiện cũ, nhưng lại làm hỏng đầu ra JSON có cấu trúc nếu không ghép thêm full-text search của PostgreSQL."
    ],
    [
     "Neither fine-tuning nor RAG is needed because pasting all 1,200 product manuals directly into every prompt keeps token cost flat and avoids accuracy drops on text placed in the middle.",
     "Không cần fine-tune lẫn RAG vì dán thẳng cả 1.200 tài liệu sản phẩm vào mọi prompt giữ chi phí token cố định và không hề bị giảm độ chính xác ở phần nằm giữa ngữ cảnh dài."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Fine-tuning changes model weights to shape behavior, tone, and output format, which suits feature (1). Putting frequently updated facts into weights causes stale answers and cannot point back to exact source pages; feature (2) needs RAG so manuals can be updated or deleted outside the model. Pasting 1,200 manuals into every prompt is also impractical due to context limits, per-query token cost, and reduced reliability on information buried in the middle.",
   "gtVi": "Fine-tune đổi trọng số để dạy hành vi, văn phong và định dạng đầu ra, nên hợp với tính năng (1). Đưa sự kiện đổi hằng tuần vào trọng số khiến câu trả lời dễ dính thông tin cũ và không trích nguồn chính xác được; tính năng (2) cần RAG để sửa hoặc xoá tài liệu bên ngoài model. Dán cả 1.200 tài liệu vào mọi prompt cũng bất khả thi vì giới hạn ngữ cảnh, tốn tiền token mỗi lượt hỏi và model dùng thông tin nằm giữa prompt quá dài kém tin cậy hơn."
  },
  {
   "ch": 0,
   "nguon": "rag-0-1-embedding-la-gi",
   "en": "You test a multilingual embedding model by computing dot products of unit-length vectors between a Vietnamese question about marriage leave and four candidate passages:<pre><code>0.849  \"Nhân viên kết hôn được nghỉ 5 ngày hưởng nguyên lương.\"\n0.831  \"Mỗi năm làm đủ 12 tháng được 14 ngày phép.\"\n0.821  \"Tài xế nộp tiền thu hộ trước 18 giờ.\"\n0.773  \"Employees who marry get 5 days of paid leave.\"</code></pre>Why does the unrelated Vietnamese sentence about drivers and cash outrank the exact English translation, and what does this imply for a bilingual knowledge base?",
   "vi": "Bạn thử một model embedding đa ngôn ngữ bằng tích vô hướng của các vector độ dài 1 giữa câu hỏi tiếng Việt về nghỉ cưới và bốn đoạn ứng viên:<pre><code>0.849  \"Nhân viên kết hôn được nghỉ 5 ngày hưởng nguyên lương.\"\n0.831  \"Mỗi năm làm đủ 12 tháng được 14 ngày phép.\"\n0.821  \"Tài xế nộp tiền thu hộ trước 18 giờ.\"\n0.773  \"Employees who marry get 5 days of paid leave.\"</code></pre>Vì sao câu tiếng Việt không liên quan về tài xế và tiền thu hộ lại đứng trên bản dịch tiếng Anh đúng nghĩa, và điều này nói lên gì cho kho tài liệu song ngữ?",
   "pa": [
    [
     "Multilingual models still group texts partly by language region, so unrelated same-language passages can outrank an exact cross-language match.",
     "Model đa ngôn ngữ vẫn gom chữ phần nào theo từng khu ngôn ngữ, nên đoạn cùng ngôn ngữ khác chủ đề vẫn có thể xếp trên đoạn đúng nghĩa khác ngôn ngữ."
    ],
    [
     "The English passage contains fewer tokens than the Vietnamese passages, which directly lowers its cosine score because cosine similarity favors longer sentences.",
     "Đoạn tiếng Anh có ít token hơn các đoạn tiếng Việt, điều này làm giảm trực tiếp điểm cosine vì độ đo cosine ưu tiên những câu dài hơn."
    ],
    [
     "Unit normalization only applies to the primary training language, so dot products penalize English vectors unless you switch to Euclidean distance instead.",
     "Chuẩn hoá về độ dài 1 chỉ áp dụng cho ngôn ngữ huấn luyện chính, nên tích vô hướng phạt vector tiếng Anh trừ khi bạn đổi sang khoảng cách Euclid."
    ],
    [
     "Cross-language search is impossible with one multilingual model because each language occupies a separate orthogonal subspace with cosine near zero across languages.",
     "Tìm kiếm xuyên ngôn ngữ bất khả thi với một model đa ngôn ngữ vì mỗi ngôn ngữ nằm ở một không gian trực giao riêng có cosine gần bằng không với ngôn ngữ khác."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Although a multilingual embedding model places related topics closer together within each language (0.773 for English marriage leave vs. lower for English cash rules), languages still occupy somewhat distinct neighborhoods in vector space. As a result, an unrelated Vietnamese passage (0.821) can beat an exact English answer (0.773) when queried in Vietnamese. Cosine measures direction rather than length, so token count is not the cause, and the cross-language score is 0.773 rather than orthogonal.",
   "gtVi": "Dù model embedding đa ngôn ngữ đặt các câu cùng chủ đề gần nhau trong từng ngôn ngữ, mỗi ngôn ngữ vẫn chiếm một khu riêng trên không gian vector. Vì vậy khi hỏi bằng tiếng Việt, một đoạn tiếng Việt khác hẳn chủ đề (0,821) vẫn có thể đứng trên câu tiếng Anh đúng nghĩa (0,773). Cosine chỉ đo hướng chứ không ưu tiên đoạn dài, và điểm xuyên ngôn ngữ ở đây là 0,773 chứ không trực giao."
  },
  {
   "ch": 0,
   "nguon": "rag-0-4-thuoc-do",
   "en": "Your evaluation script runs a two-sided sign test at <code>k=5</code> to compare retrieval pipeline <code>a</code> against baseline <code>b</code>:<pre><code>import math\n\ndef compare(a, b, k=5):\n    hit = lambda p: p is not None and p &lt;= k\n    pairs = list(zip(a, b))\n    return (sum(hit(x) and not hit(y) for x, y in pairs),\n            sum(hit(y) and not hit(x) for x, y in pairs))\n\ndef chance(wins, losses):\n    n = wins + losses\n    tail = sum(math.comb(n, i) for i in range(max(wins, losses), n + 1))\n    return min(1.0, 2 * tail / pow(2, n))\n\na = [1, 2, 1, 4, None, 2, 6, 3, 5, 1]\nb = [3, 6, 5, 8, 7,    9, 2, 10, 12, 11]\nw, l = compare(a, b)\nprint(w, l, round(chance(w, l), 3))</code></pre>What does this script print, and what conclusion should you draw at the 5% significance level?",
   "vi": "Script đánh giá của bạn chạy phép thử dấu hai chiều ở mức <code>k=5</code> để so luồng tìm kiếm <code>a</code> với mốc <code>b</code>:<pre><code>import math\n\ndef compare(a, b, k=5):\n    hit = lambda p: p is not None and p &lt;= k\n    pairs = list(zip(a, b))\n    return (sum(hit(x) and not hit(y) for x, y in pairs),\n            sum(hit(y) and not hit(x) for x, y in pairs))\n\ndef chance(wins, losses):\n    n = wins + losses\n    tail = sum(math.comb(n, i) for i in range(max(wins, losses), n + 1))\n    return min(1.0, 2 * tail / pow(2, n))\n\na = [1, 2, 1, 4, None, 2, 6, 3, 5, 1]\nb = [3, 6, 5, 8, 7,    9, 2, 10, 12, 11]\nw, l = compare(a, b)\nprint(w, l, round(chance(w, l), 3))</code></pre>Đoạn mã trên in ra gì, và bạn kết luận thế nào theo ngưỡng 5%?",
   "pa": [
    [
     "<code>6 1 0.125</code> — <code>a</code> wins 6 and loses 1, yet a 12.5% chance rate exceeds 5%, so the improvement is not proven on this sample.",
     "<code>6 1 0.125</code> — <code>a</code> thắng 6 thua 1, nhưng xác suất do tình cờ là 12,5% lớn hơn 5%, nên chưa chứng minh được <code>a</code> tốt hơn."
    ],
    [
     "<code>6 1 0.062</code> — <code>a</code> wins 6 and loses 1, and because 6.2% is close to 5%, the sign test proves <code>a</code> is better than <code>b</code>.",
     "<code>6 1 0.062</code> — <code>a</code> thắng 6 thua 1, và vì 6,2% sát ngưỡng 5% nên phép thử dấu chứng minh được <code>a</code> tốt hơn <code>b</code>."
    ],
    [
     "<code>8 1 0.039</code> — <code>a</code> beats <code>b</code> on 8 of 10 questions (including rank 1 vs. 3 and rank 1 vs. 5), which proves <code>a</code> is better at <code>k=5</code>.",
     "<code>8 1 0.039</code> — <code>a</code> hơn <code>b</code> ở 8 trên 10 câu (gồm cả hạng 1 so với 3 và hạng 1 so với 5), chứng minh <code>a</code> tốt hơn ở <code>k=5</code>."
    ],
    [
     "<code>5 1 0.219</code> — rank <code>5</code> in <code>a</code> is excluded by strict inequality at <code>k=5</code>, leaving 5 wins and 1 loss, so the difference is not proven.",
     "<code>5 1 0.219</code> — hạng <code>5</code> trong <code>a</code> không được tính ở mức <code>k=5</code>, chỉ còn 5 thắng 1 thua nên chưa chứng minh được khác biệt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "At <code>k=5</code>, <code>hit</code> checks <code>p &lt;= 5</code>, so pairs <code>(1, 3)</code>, <code>(1, 5)</code>, and <code>(None, 7)</code> are ties and ignored. That leaves 6 wins for <code>a</code> and 1 loss (<code>(6, 2)</code>), giving <code>n = 7</code>, <code>tail = comb(7, 6) + comb(7, 7) = 8</code>, and <code>2 * 8 / 128 = 0.125</code>. The tempting answer <code>0.062</code> forgets the factor of <code>2</code> for a two-sided test, and <code>8 1</code> mistakenly counts better ranks even when both pipelines already hit top 5.",
   "gtVi": "Ở mức <code>k=5</code>, hàm <code>hit</code> kiểm tra <code>p &lt;= 5</code> nên các cặp <code>(1, 3)</code>, <code>(1, 5)</code> và <code>(None, 7)</code> đều hoà và không tính. Phần phân thắng bại gồm 6 thắng và 1 thua (cặp <code>(6, 2)</code>), tức <code>n = 7</code>, <code>tail = 7 + 1 = 8</code>, nên <code>2 * 8 / 128 = 0.125</code>. Phương án dễ nhầm <code>0.062</code> bỏ quên hệ số <code>2</code> của phép thử hai chiều, còn <code>8 1</code> tính nhầm cả những câu hai bên đều lọt top 5."
  },
  {
   "ch": 1,
   "nguon": "rag-1-1-chon-model-embedding",
   "en": "Your backend team is picking an open-license (MIT/Apache 2.0) multilingual embedding model for a commercial Vietnamese search app with 2,000,000 chunks and an 8 GB RAM budget for raw vectors. On your 40-question internal test set, three models score as follows: Model X (384 dims, float32, 512 tokens) hits 34/40; Model Y (3,072 dims, float32, 8,192 tokens) hits 35/40 (wins 2, loses 1 vs. X); Model Z (384 dims, float32, 128 tokens) hits 30/40. Ignoring index overhead, which analysis is right?",
   "vi": "Nhóm backend cần chọn một model embedding đa ngôn ngữ (giấy phép MIT/Apache 2.0) cho ứng dụng tìm kiếm tiếng Việt thương mại gồm 2.000.000 đoạn, ngân sách RAM cho phần vector thô là 8 GB. Trên bộ 40 câu hỏi nội bộ: Model X (384 chiều, float32, 512 token) đạt 34/40; Model Y (3.072 chiều, float32, 8.192 token) đạt 35/40 (thắng 2, thua 1 so với X); Model Z (384 chiều, float32, 128 token) đạt 30/40. Chưa tính chi phí index, phân tích nào đúng?",
   "pa": [
    [
     "Pick Model X: raw vectors take ~3.07 GB and cover 512 tokens, while Model Y takes ~24.58 GB for an unproven 2-to-1 edge.",
     "Chọn Model X: vector thô tốn ~3,07 GB và đọc 512 token, còn Model Y tốn ~24,58 GB cho mức hơn 2:1 chưa chứng minh được."
    ],
    [
     "Pick Model Y: 3,072 dimensions take roughly double the RAM of 384 dimensions (~6.1 GB), fitting in 8 GB and removing any need to chunk.",
     "Chọn Model Y: 3.072 chiều chỉ tốn khoảng gấp đôi RAM so với 384 chiều (~6,1 GB), vẫn lọt trong 8 GB và khỏi cần chia đoạn."
    ],
    [
     "Pick Model Z: 128-token limits force tighter chunks that beat 512-token models in production, while keeping total vector RAM under 1 GB.",
     "Chọn Model Z: giới hạn 128 token ép chia đoạn gọn nên chạy thật sẽ tốt hơn model 512 token, đồng thời giữ tổng RAM vector dưới 1 GB."
    ],
    [
     "Pick Model Y: once normalized to unit length, float32 storage depends only on chunk count rather than dimension count, so more hits win.",
     "Chọn Model Y: khi đã chuẩn hoá về độ dài 1, bộ nhớ float32 chỉ phụ thuộc số đoạn chứ không theo số chiều, nên chọn model nhiều hit hơn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Raw float32 vector memory scales linearly as <code>chunks * dims * 4</code> bytes: Model X needs <code>2,000,000 * 384 * 4 ≈ 3.07 GB</code>, while Model Y is 8x wider at <code>~24.58 GB</code>—far above the 8 GB budget—for a 2-vs-1 difference that could easily be chance. The tempting distractor underestimates 3,072 vs. 384 as 2x instead of 8x and forgets that long token limits still do not replace chunking because whole documents dilute one vector across many topics.",
   "gtVi": "Bộ nhớ vector thô kiểu float32 tăng tuyến tính theo <code>số đoạn * số chiều * 4</code> byte: Model X cần khoảng <code>3,07 GB</code>, còn Model Y rộng gấp 8 lần nên tốn khoảng <code>24,58 GB</code>—vượt xa ngưỡng 8 GB—chỉ cho chênh lệch 2 thắng 1 thua hoàn toàn có thể do ngẫu nhiên. Phương án dễ nhầm đánh giá thấp chênh lệch 3.072 so với 384 thành gấp đôi thay vì gấp tám, và quên rằng giới hạn token dài vẫn không thay được việc chia đoạn."
  },
  {
   "ch": 1,
   "nguon": "rag-1-2-sinh-embedding",
   "en": "Your team evaluates an E5 embedding model on 28 internal questions with three prefix settings: documented <code>query: </code> / <code>passage: </code> prefixes score 24/28 hit@5; no prefixes also score 24/28 (0 wins, 0 losses); using <code>query: </code> on both sides scores 22/28 (documented prefixes win 3, lose 1, p = 62.5%). What is the soundest engineering decision and how should you report it?",
   "vi": "Nhóm bạn đo model embedding dòng E5 trên 28 câu hỏi nội bộ với ba kiểu tiền tố: dùng đúng <code>query: </code> / <code>passage: </code> theo tài liệu đạt 24/28 hit@5; bỏ hẳn tiền tố cũng đạt 24/28 (0 thắng, 0 thua); dùng <code>query: </code> cho cả hai bên đạt 22/28 (kiểu đúng thắng 3, thua 1, p = 62,5%). Quyết định kỹ thuật và cách báo cáo nào chuẩn nhất?",
   "pa": [
    [
     "Keep the documented <code>query: </code> and <code>passage: </code> prefixes since they cost nothing and follow training on millions of pairs, while reporting that 28 questions could not prove a gain.",
     "Giữ đúng tiền tố <code>query: </code> và <code>passage: </code> vì không tốn gì và khớp cách huấn luyện trên hàng triệu cặp, nhưng ghi rõ 28 câu chưa chứng minh được mức tăng."
    ],
    [
     "Keep the documented prefixes and report in the engineering summary that proper prefixes improved retrieval hit@5 by 7 percentage points over misconfigured prefixes.",
     "Giữ đúng tiền tố theo tài liệu và ghi trong báo cáo kỹ thuật rằng dùng đúng tiền tố giúp tăng hit@5 thêm 7 điểm phần trăm so với cấu hình sai."
    ],
    [
     "Drop prefixes completely to save input tokens on every query and passage, because tying at 24/28 on 28 internal questions proves prefixes have zero effect on any corpus.",
     "Bỏ hẳn tiền tố để tiết kiệm token đầu vào cho mọi câu hỏi và đoạn văn, vì hoà 24/28 trên 28 câu nội bộ đã chứng minh tiền tố vô tác dụng trên mọi kho."
    ],
    [
     "Switch to <code>query: </code> for both questions and passages so both sides live in the same vector subspace, since asymmetric prefixes mainly hurt short Vietnamese queries.",
     "Dùng chung <code>query: </code> cho cả câu hỏi lẫn đoạn văn để hai bên nằm cùng không gian vector, vì tiền tố bất đối xứng thường làm giảm điểm câu tiếng Việt ngắn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When your own small benchmark cannot separate two choices statistically (0:0 or 3:1 at p = 62.5%), you fall back to the model authors' documented recipe, which was validated on millions of training pairs and adds virtually no cost. Claiming a \"7% improvement\" from 24/28 vs. 22/28 overstates noisy results, while dropping prefixes assumes a 28-question tie holds across all future queries.",
   "gtVi": "Khi bộ đo nhỏ của mình chưa phân thắng bại được (0:0 hay 3:1 với p = 62,5%), cách làm trung thực là theo công thức tác giả đã kiểm chứng trên hàng triệu cặp mà gần như không tốn chi phí. Ghi báo cáo \"tốt hơn 7%\" từ 24/28 so với 22/28 là nói quá trên số liệu nhiễu, còn bỏ tiền tố thì lại suy diễn quá đà từ một kết quả hoà trên 28 câu."
  },
  {
   "ch": 1,
   "nguon": "rag-1-3-do-tuong-dong",
   "en": "To make an HR assistant refuse unanswerable questions without calling an LLM, an engineer fits a cosine cutoff on 28 normal questions and 7 unanswerable ones using an E5 model. The threshold <code>0.848</code> makes only 2 errors out of 35, so they plan to deploy <code>if top_score &lt; 0.848: return \"Not in docs\"</code>. However, leave-one-out checks make more errors and 16/16 unaccented mobile queries fall below <code>0.848</code>. Why is shipping this hard cutoff a bad idea?",
   "vi": "Để trợ lý nhân sự tự từ chối câu hỏi không có trong tài liệu mà không cần gọi LLM, một kỹ sư tìm ngưỡng cosine trên 28 câu thường và 7 câu không có đáp án bằng model E5. Mức <code>0.848</code> chỉ sai 2 trên 35 câu, nên họ định triển khai <code>if top_score &lt; 0.848: return \"Không có trong tài liệu\"</code>. Nhưng khi kiểm chéo loại từng câu thì lỗi tăng, và cả 16/16 câu gõ không dấu từ điện thoại đều rơi dưới <code>0.848</code>. Vì sao đưa ngưỡng cứng này lên production là ý dở?",
   "pa": [
    [
     "The cutoff overfits 7 negative samples, rejects valid unaccented queries, and misses near-topic gaps; an LLM or judge must decide refusal.",
     "Ngưỡng này khớp quá sát vào 7 câu rỗng, chặn sạch câu không dấu hợp lệ và vẫn lọt câu gần chủ đề; việc từ chối phải do model đọc hai bên quyết."
    ],
    [
     "E5 cosine scores spread evenly across <code>0.0</code> to <code>1.0</code>, so lowering the cutoff to <code>0.50</code> cleanly separates unanswerable queries from mobile ones.",
     "Điểm cosine dòng E5 trải đều từ <code>0.0</code> tới <code>1.0</code>, nên hạ ngưỡng xuống <code>0.50</code> là tách rạch ròi câu không có đáp án với câu gõ trên điện thoại."
    ],
    [
     "Leave-one-out checks always inflate errors on small sets, so the original 2/35 error rate holds in production once mobile clients add accents.",
     "Kiểm chéo loại từng câu luôn làm phồng giả tỉ lệ lỗi trên tập nhỏ, nên mức sai 2/35 ban đầu vẫn đúng trên production khi điện thoại tự thêm dấu."
    ],
    [
     "Fixed cutoffs fail only because E5 vectors have unit length; switching to raw dot products creates an absolute scale where one cutoff works reliably.",
     "Ngưỡng cứng hỏng chỉ vì vector E5 có độ dài 1; đổi sang tích vô hướng chưa chuẩn hoá sẽ tạo thang đo tuyệt đối giúp một ngưỡng cố định chạy ổn định."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For E5 models, nearly all scores cluster tightly between ~0.7 and 1.0, and an unanswerable question like asking about life insurance still lands near existing insurance rules. Fitting a cutoff on just 7 negative examples overfits and wipes out lower-scoring traffic like unaccented queries; a low threshold is at most a rough monitoring signal, while actual \"not in docs\" decisions require reading the question alongside candidate passages. Lowering the cutoff to 0.50 would let every unanswerable E5 query straight through.",
   "gtVi": "Với dòng model E5, hầu hết điểm số chen chúc trong khoảng ~0,7 tới 1,0, và câu không có đáp án như hỏi về bảo hiểm nhân thọ vẫn đứng rất gần các quy định bảo hiểm sẵn có. Chọn ngưỡng từ vỏn vẹn 7 câu rỗng gây quá khớp và chặn sạch nhóm có điểm thấp hơn như tin nhắn không dấu; ngưỡng thấp nhiều nhất chỉ làm chuông báo theo dõi, còn quyết định từ chối phải do khâu đọc cả câu hỏi lẫn đoạn trích thực hiện. Hạ ngưỡng xuống 0,50 sẽ để lọt toàn bộ câu không có đáp án."
  },
  {
   "ch": 1,
   "nguon": "rag-1-4-chi-phi-embedding",
   "en": "A multi-tenant SaaS app shares one embedding cache across all customers and builds cache keys with <code>hashlib.sha256((model + prefix + text).encode()).hexdigest()</code>. During a design review, engineers flag two real flaws in this key design. <b>Choose TWO</b> valid issues.",
   "vi": "Một ứng dụng SaaS nhiều khách hàng dùng chung một bộ nhớ đệm embedding cho mọi công ty và tạo khoá bằng <code>hashlib.sha256((model + prefix + text).encode()).hexdigest()</code>. Khi rà soát thiết kế, nhóm phát hiện hai lỗi thật ở cách tạo khoá này. <b>Chọn HAI</b> vấn đề đúng.",
   "pa": [
    [
     "Sharing one cache across tenants leaks data via timing: Tenant B can upload a guessed confidential sentence and tell from a fast cache hit that Tenant A already stored it.",
     "Dùng chung bộ nhớ đệm giữa các khách hàng gây rò rỉ qua thời gian chạy: khách B tải lên câu mật đoán thử và nhìn độ trễ cực ngắn là biết khách A đã có câu đó."
    ],
    [
     "Concatenating fields without separators causes key collisions—for example, <code>(\"a\", \"bc\", \"d\")</code> and <code>(\"ab\", \"c\", \"d\")</code> produce the same hash—unless serialized with clear boundaries like JSON.",
     "Nối thẳng các chuỗi không có dấu ngăn làm trùng khoá—ví dụ <code>(\"a\", \"bc\", \"d\")</code> và <code>(\"ab\", \"c\", \"d\")</code> ra cùng mã băm—nếu không gói có ranh giới rõ như JSON."
    ],
    [
     "Omitting <code>valid_from</code> and <code>access</code> from the cache key corrupts retrieval because updating a document's expiration date changes its embedding vector.",
     "Bỏ qua <code>valid_from</code> và <code>access</code> khỏi khoá bộ nhớ đệm làm hỏng tìm kiếm vì đổi ngày hết hiệu lực của tài liệu sẽ làm đổi vector embedding của nó."
    ],
    [
     "Using SHA-256 instead of MD5 makes cache keys vary across Python process restarts, forcing every scheduled sync to re-embed the entire corpus from scratch.",
     "Dùng SHA-256 thay vì MD5 làm khoá bộ nhớ đệm đổi khác mỗi lần khởi động lại tiến trình Python, khiến lượt đồng bộ nào cũng phải tính lại toàn bộ kho."
    ],
    [
     "Applying <code>unicodedata.normalize(\"NFC\", text)</code> solely inside the key function guarantees identical vectors even if the embedding model still receives raw NFD text on a miss.",
     "Chỉ chạy <code>unicodedata.normalize(\"NFC\", text)</code> bên trong hàm tạo khoá là đủ bảo đảm vector giống hệt nhau, kể cả khi model vẫn nhận chữ NFD thô lúc trượt bộ nhớ đệm."
    ]
   ],
   "so_dung": 2,
   "gtEn": "First, a cross-tenant cache opens a timing side-channel unless the tenant ID is part of the cache key. Second, joining strings without delimiters lets different field splits collide; serializing a list with <code>json.dumps</code> or null separators prevents that. Metadata fields like <code>valid_from</code> and <code>access</code> do not go into the embedding text so they do not belong in the vector cache key, and normalizing to NFC only inside the key leaves the model receiving NFD on the first miss (NFC belongs at ingestion entry).",
   "gtVi": "Thứ nhất, dùng chung bộ nhớ đệm giữa nhiều khách hàng mở ra kênh dò theo thời gian trừ khi đưa mã khách hàng vào khoá. Thứ hai, nối chuỗi không có dấu ngăn làm các tổ hợp khác nhau ra cùng mã băm; dùng <code>json.dumps</code> cho danh sách hoặc ký tự ngăn rõ ràng mới tránh được. Nhãn như <code>valid_from</code> hay <code>access</code> không nằm trong chữ đưa vào model nên không cần nhúng lại khi đổi, còn chỉ chuẩn hoá NFC trong hàm khoá thì lần trượt đầu tiên model vẫn nhận chữ NFD thô."
  },
  {
   "ch": 2,
   "nguon": "rag-2-1-vi-sao-chunk",
   "en": "To compare chunking strategies fairly under a fixed 1,500-token context budget, your evaluation harness uses:<pre><code>def fits(chunks, sizes, budget=1500):\n    taken = []\n    for text, tok in zip(chunks, sizes):\n        if tok &lt;= budget:\n            taken.append(text)\n            budget -= tok\n    return taken</code></pre>For ranked chunks <code>[\"C1\", \"C2\", \"C3\", \"C4\", \"C5\"]</code> with token sizes <code>[800, 900, 400, 350, 200]</code>, what does <code>fits()</code> return, and why does it handle <code>C2</code> that way?",
   "vi": "Để so công bằng các cách chia đoạn trong cùng ngân sách ngữ cảnh 1.500 token, bộ đánh giá của bạn dùng hàm sau:<pre><code>def fits(chunks, sizes, budget=1500):\n    taken = []\n    for text, tok in zip(chunks, sizes):\n        if tok &lt;= budget:\n            taken.append(text)\n            budget -= tok\n    return taken</code></pre>Với các đoạn đã xếp hạng <code>[\"C1\", \"C2\", \"C3\", \"C4\", \"C5\"]</code> có số token <code>[800, 900, 400, 350, 200]</code>, hàm <code>fits()</code> trả về gì và vì sao xử lý <code>C2</code> như vậy?",
   "pa": [
    [
     "<code>[\"C1\", \"C3\", \"C5\"]</code> — it skips <code>C2</code> whole to avoid cutting off exceptions, and keeps scanning for smaller ranked chunks.",
     "<code>[\"C1\", \"C3\", \"C5\"]</code> — hàm bỏ nguyên <code>C2</code> để tránh cắt mất ngoại lệ, rồi duyệt tiếp lấy các đoạn nhỏ hơn phía sau."
    ],
    [
     "<code>[\"C1\", \"C3\", \"C4\"]</code> — after taking <code>C1</code> and skipping <code>C2</code>, it takes both <code>C3</code> and <code>C4</code> because the loop resets remaining budget.",
     "<code>[\"C1\", \"C3\", \"C4\"]</code> — sau khi lấy <code>C1</code> và bỏ <code>C2</code>, hàm lấy cả <code>C3</code> lẫn <code>C4</code> vì vòng lặp đặt lại phần ngân sách còn dư."
    ],
    [
     "<code>[\"C1\"]</code> — once <code>C2</code> exceeds the remaining 700 tokens, the loop exits immediately so lower-ranked chunks never pass higher-ranked ones.",
     "<code>[\"C1\"]</code> — ngay khi <code>C2</code> vượt 700 token còn lại, vòng lặp dừng luôn để đoạn hạng thấp hơn không bao giờ chen trước đoạn hạng cao."
    ],
    [
     "<code>[\"C1\", \"C2\"]</code> — it keeps the first 700 tokens of <code>C2</code> to use all 1,500 tokens, since the opening lines always carry the core rule.",
     "<code>[\"C1\", \"C2\"]</code> — hàm lấy 700 token đầu của <code>C2</code> cho đủ đúng 1.500 token, vì phần mở đầu của đoạn luôn giữ trọn ý quy định chính."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Tracing <code>budget</code>: <code>C1</code> takes 800 (700 left); <code>C2</code> (900 &gt; 700) is skipped; <code>C3</code> takes 400 (300 left); <code>C4</code> (350 &gt; 300) is skipped; <code>C5</code> takes 200 (100 left), yielding <code>[\"C1\", \"C3\", \"C5\"]</code>. There is no <code>break</code> statement, so smaller chunks later in the list are still considered, and skipping whole chunks avoids feeding a half-rule whose exception sits at the end. Choosing <code>[\"C1\", \"C3\", \"C4\"]</code> miscalculates <code>800 + 400 + 350 = 1550 &gt; 1500</code>.",
   "gtVi": "Theo dõi <code>budget</code>: lấy <code>C1</code> tốn 800 (còn 700); bỏ <code>C2</code> vì 900 &gt; 700; lấy <code>C3</code> tốn 400 (còn 300); bỏ <code>C4</code> vì 350 &gt; 300; lấy <code>C5</code> tốn 200 (còn 100), nên kết quả là <code>[\"C1\", \"C3\", \"C5\"]</code>. Hàm không dùng <code>break</code> nên vẫn tận dụng được đoạn nhỏ hơn đứng sau, đồng thời bỏ cả đoạn thay vì cắt cụt để tránh mất ngoại lệ cuối quy định. Phương án <code>[\"C1\", \"C3\", \"C4\"]</code> cộng nhầm <code>800 + 400 + 350 = 1550 &gt; 1500</code>."
  },
  {
   "ch": 2,
   "nguon": "rag-2-2-fixed-size",
   "en": "Your pipeline splits contracts with fixed-size chunking (<code>chunk_size = 200</code> tokens, <code>overlap = 50</code> tokens). In production, an 80-token warranty rule and its 45-token exclusion sentence immediately after it (125 tokens combined) land in different chunks, causing the assistant to promise refunds on excluded items. Why did <code>overlap = 50</code> fail here, and why is cranking overlap up to 150 tokens a poor fix?",
   "vi": "Pipeline của bạn cắt hợp đồng theo cỡ cố định (<code>chunk_size = 200</code> token, <code>overlap = 50</code> token). Khi chạy thật, một quy định bảo hành dài 80 token và câu ngoại lệ 45 token ngay dưới nó (tổng 125 token) vẫn bị tách sang hai đoạn khác nhau, khiến trợ lý hứa hoàn tiền cho cả hàng không được áp dụng. Vì sao <code>overlap = 50</code> không cứu được ca này, và vì sao tăng chồng lấn lên 150 token là cách sửa dở?",
   "pa": [
    [
     "Overlap 50 only protects spans up to ~51 tokens; raising it to 150 bloats chunks, storage, and prompt duplicates—split by structure instead.",
     "Chồng lấn 50 chỉ giữ nguyên cụm tối đa ~51 token; tăng lên 150 làm phình số đoạn, bộ nhớ và lặp chữ trong prompt—nên cắt theo cấu trúc."
    ],
    [
     "Overlap 50 keeps any span up to 250 tokens (<code>chunk_size + overlap</code>) intact, so this split must be a tokenizer punctuation bug.",
     "Chồng lấn 50 vốn giữ nguyên mọi cụm dài tới 250 token (<code>chunk_size + overlap</code>), nên bị cắt đôi chắc chắn do lỗi đếm dấu câu của tokenizer."
    ],
    [
     "Raising overlap to 150 adds zero extra vectors or storage because overlapping spans reuse the previous chunk's vector during indexing.",
     "Tăng chồng lấn lên 150 không tốn thêm vector hay dung lượng vì phần chồng dùng lại vector của đoạn đứng trước ngay trong bước lập chỉ mục."
    ],
    [
     "Overlap fails whenever measured in tokens rather than characters; fixed 500-character windows with 10% overlap keep rules and exclusions together.",
     "Chồng lấn hỏng khi đếm theo token thay vì ký tự; đổi sang cửa sổ cố định 500 ký tự chồng lấn 10% sẽ tự động giữ quy định liền với ngoại lệ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With sliding windows, a phrase is guaranteed to appear intact in at least one window only up to roughly <code>overlap + 1</code> units—so 50 tokens of overlap cannot guarantee a 125-token rule-plus-exception stays together. Pushing overlap to 150 out of 200 advances only 50 tokens per chunk, quadrupling chunk count and filling prompts with repeated sentences; using author-written headings or clause boundaries solves the root cause. Assuming <code>chunk_size + overlap</code> stays intact is a common misconception.",
   "gtVi": "Với cửa sổ trượt, một cụm chỉ chắc chắn nằm trọn trong ít nhất một đoạn khi độ dài không quá khoảng <code>overlap + 1</code> đơn vị—nên chồng lấn 50 token không thể bảo đảm cụm 125 token gồm quy định và ngoại lệ còn nguyên. Tăng chồng lấn lên 150 trên 200 khiến mỗi bước chỉ nhích 50 token, làm số đoạn và vector tăng gấp nhiều lần và lặp câu chiếm chỗ trong prompt; cắt theo đề mục, điều khoản sẵn có mới giải quyết tận gốc. Nhầm rằng cụm dài tới <code>chunk_size + overlap</code> luôn còn nguyên là lỗi rất hay gặp."
  },
  {
   "ch": 2,
   "nguon": "rag-2-3-semantic-chunk",
   "en": "Your structure-aware chunker splits long legal articles on lines matching <code>^\\d+\\. </code> (clauses like <code>1. </code>, <code>2. </code>) with no fallback length cut, feeding each chunk into a 512-token embedding model. Next month you onboard a new batch of regulations where clauses are numbered <code>(1)</code> and <code>Khoản 1:</code>, and a colleague suggests replacing your splitter with embedding-based \"semantic chunking\" (splitting where adjacent sentence vectors diverge). What risk do the new files create for your current splitter, and why is semantic chunking usually a worse default for structured docs?",
   "vi": "Bộ cắt theo cấu trúc hiện tại của bạn tách các điều luật dài ở các dòng khớp <code>^\\d+\\. </code> (như <code>1. </code>, <code>2. </code>) mà không có bước cắt dự phòng theo độ dài, rồi đưa từng đoạn vào model embedding đọc tối đa 512 token. Tháng sau công ty nhập thêm một bộ quy định mới đánh số kiểu <code>(1)</code> và <code>Khoản 1:</code>, và một đồng nghiệp đề xuất thay luôn bằng \"semantic chunking\" (tính vector từng câu rồi cắt chỗ hai câu cạnh nhau xa nhau). Bộ tài liệu mới gây rủi ro gì cho bộ cắt hiện tại, và vì sao semantic chunking thường là lựa chọn kém hơn cho tài liệu có cấu trúc?",
   "pa": [
    [
     "Unmatched markers silently leave long articles unsplit (truncated at 512 tokens), so check max chunk length; semantic chunking adds per-sentence embedding cost and fragile thresholds while discarding headings.",
     "Mẫu không khớp khiến điều dài bị để nguyên (cắt cụt lặng lẽ ở 512 token), nên phải kiểm độ dài tối đa; semantic chunking tốn nhúng từng câu, lệ thuộc ngưỡng và bỏ phí đề mục sẵn có."
    ],
    [
     "Unmatched markers raise an immediate tokenizer error during indexing, while semantic chunking is worse primarily because it cannot compute cosine distances reliably on Vietnamese sentences.",
     "Mẫu không khớp lập tức báo lỗi tokenizer lúc nạp kho, còn semantic chunking kém hơn chủ yếu vì không tính được khoảng cách cosine ổn định giữa các câu tiếng Việt."
    ],
    [
     "Structure-aware splitters adapt automatically to <code>(1)</code> and <code>Khoản 1:</code> via Unicode regexes, whereas semantic chunking always keeps identical boundaries even if you swap embedding models.",
     "Bộ cắt theo cấu trúc tự thích nghi với <code>(1)</code> và <code>Khoản 1:</code> nhờ regex Unicode, còn semantic chunking luôn giữ y nguyên đường cắt kể cả khi bạn đổi model embedding."
    ],
    [
     "Semantic chunking beats author headings on structured regulations because headings are too coarse, and checking max chunk size after splitting is unnecessary when using any 512-token embedding model.",
     "Semantic chunking vượt trội đề mục tác giả trên văn bản quy định vì đề mục quá thô, và không cần kiểm độ dài đoạn tối đa sau khi cắt nếu đã dùng model embedding 512 token."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Regex rules tuned to one document format silently fail to match a new numbering style, leaving a 1,900-token article as one chunk whose tail past 512 tokens vanishes without error—which is why post-split checks on chunk count and max token length are essential. Embedding-based semantic chunking is meant for unstructured text like transcripts; on structured docs it costs one embedding per sentence, shifts cuts whenever the model changes, and throws away clean boundaries the author already designed.",
   "gtVi": "Quy tắc regex viết cho một mẫu tài liệu sẽ im lặng bỏ qua kiểu đánh số mới, để nguyên điều dài 1.900 token thành một đoạn khiến phần sau 512 token bị cắt cụt không báo lỗi—vì vậy cắt xong luôn phải kiểm số đoạn và độ dài lớn nhất. Semantic chunking chỉ hợp với chữ không có đề mục như bản ghi âm; trên văn bản có cấu trúc, nó tốn một lần nhúng cho mỗi câu, đổi chỗ cắt khi đổi model và ném bỏ ranh giới chuẩn mà tác giả đã chia."
  },
  {
   "ch": 2,
   "nguon": "rag-2-5-tai-lieu-ban",
   "en": "Your PDF ingestion script strips headers and footnotes with regexes crafted from the first 10 regulatory PDFs and asserts that all 220 articles were found. After indexing a new batch, answers go off the rails: one short article quietly received 1,600 characters of unrelated footnotes (whose opening phrase missed the regex), and a two-column appendix was extracted horizontally across both columns. Which practice catches these silent defects before indexing?",
   "vi": "Script nạp PDF của bạn xoá đầu trang và chú thích bằng các regex viết từ 10 tệp luật đầu tiên rồi kiểm tra đã tách đủ 220 điều. Sau khi nạp thêm lô tệp mới, câu trả lời bị sai lệch: một điều ngắn bị dính ngầm 1.600 ký tự chú thích của luật khác (vì câu mở đầu chú thích không khớp regex), còn phụ lục hai cột bị đọc ngang nối liền hai cột. Cách làm nào chặn được các lỗi im lặng này trước khi nạp kho?",
   "pa": [
    [
     "Run an independent check with different patterns for leftover footnotes or odd lengths, and inspect sample pages against the PDF for each new layout.",
     "Chạy thêm phép kiểm độc lập bằng mẫu khác để bắt chú thích sót hoặc độ dài lạ, và tự đối chiếu vài trang đọc ra với PDF gốc cho mỗi bố cục mới."
    ],
    [
     "Assert that every page exceeds 100 extracted characters and total article count equals 220, because horizontal two-column reads always drop text and break numbering.",
     "Chỉ cần kiểm mỗi trang có trên 100 ký tự và tổng số điều vẫn đúng 220, vì đọc ngang trang hai cột lúc nào cũng làm rơi chữ và sai số điều."
    ],
    [
     "Force OCR on every PDF even when a text layer exists, because OCR automatically strips footnotes and keeps multi-column order without diacritic errors.",
     "Ép chạy OCR trên mọi PDF kể cả khi đã có sẵn lớp chữ, vì bộ OCR tự xoá sạch chú thích và giữ đúng thứ tự nhiều cột mà không sai dấu hay số."
    ],
    [
     "Skip ingestion cleaning and tell the LLM in the system prompt to ignore headers and footnotes, since embedding models automatically filter repeating headers.",
     "Bỏ dọn PDF lúc nạp kho rồi dặn LLM trong system prompt tự bỏ qua đầu trang và chú thích, vì model embedding vốn tự lọc các dòng đầu trang lặp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Counting pages and articles misses both bugs: all 220 articles were still present, and reading two columns horizontally keeps every character while scrambling order. Running an independent residual-dirt validator (written with different patterns than the cleaner) plus inspecting sample pages of every new document format against the source PDF catches both leftover footnotes and layout scrambling. OCR should be avoided when a clean text layer exists because OCR introduces character, diacritic, and digit errors.",
   "gtVi": "Đếm số trang và số điều không bắt được cả hai lỗi: vẫn đủ 220 điều và đọc ngang hai cột vẫn đủ chữ, chỉ sai thứ tự. Dùng một phép kiểm độc lập viết bằng mẫu khác để săn phần rác sót kèm đọc đối chiếu vài trang mỗi khi gặp loại tài liệu mới sẽ phát hiện cả chú thích lọt lưới lẫn lỗi sai thứ tự cột. Không nên ép chạy OCR khi PDF đã có lớp chữ sạch vì OCR hay làm sai dấu và sai số."
  },
  {
   "ch": 3,
   "nguon": "rag-3-1-cai-dat-pgvector",
   "en": "After moving vectors into PostgreSQL (<code>chunks(id, passage, part, embedding vector(384))</code>) with <code>register_vector(db)</code> enabled, a developer runs:<pre><code>q = model.questions([text])[0]\nrows = db.execute(\n    \"SELECT id FROM chunks ORDER BY embedding &lt;=&gt; %s LIMIT 5\",\n    [q.tolist()]\n).fetchall()</code></pre>This raises <code>operator does not exist: vector &lt;=&gt; double precision[]</code>. After fixing that error, a regression test still flakes occasionally because two chunks from old and new article versions have identical text and swap positions. What fixes both issues?",
   "vi": "Sau khi chuyển vector vào PostgreSQL (<code>chunks(id, passage, part, embedding vector(384))</code>) và đã gọi <code>register_vector(db)</code>, một lập trình viên chạy:<pre><code>q = model.questions([text])[0]\nrows = db.execute(\n    \"SELECT id FROM chunks ORDER BY embedding &lt;=&gt; %s LIMIT 5\",\n    [q.tolist()]\n).fetchall()</code></pre>Lệnh báo lỗi <code>operator does not exist: vector &lt;=&gt; double precision[]</code>. Sửa xong lỗi đó, bài test vẫn thỉnh thoảng rớt vì hai đoạn ở bản cũ và bản mới của một điều có chữ giống hệt nhau nên hay đổi chỗ cho nhau. Cách nào sửa gọn cả hai?",
   "pa": [
    [
     "Pass the NumPy array <code>q</code> directly (or cast <code>%s::vector</code>) so PostgreSQL sees a <code>vector</code>, and add a deterministic tie-breaker such as <code>ORDER BY embedding &lt;=&gt; %s, id</code>.",
     "Truyền thẳng mảng NumPy <code>q</code> (hoặc ép kiểu <code>%s::vector</code>) để PostgreSQL nhận kiểu <code>vector</code>, và thêm cột phá hoà tất định như <code>ORDER BY embedding &lt;=&gt; %s, id</code>."
    ],
    [
     "Run <code>CREATE EXTENSION IF NOT EXISTS vector</code> before every <code>SELECT</code> query, and switch from <code>&lt;=&gt;</code> to <code>&lt;-&gt;</code> because Euclidean distance never produces ties between identical vectors.",
     "Chạy <code>CREATE EXTENSION IF NOT EXISTS vector</code> trước mỗi lệnh <code>SELECT</code>, và đổi từ <code>&lt;=&gt;</code> sang <code>&lt;-&gt;</code> vì khoảng cách Euclid không bao giờ hoà điểm giữa hai vector giống nhau."
    ],
    [
     "Cast <code>embedding::double precision[]</code> inside <code>ORDER BY</code> so it accepts Python lists, and remove <code>LIMIT 5</code> so PostgreSQL always returns tied rows in primary-key order.",
     "Ép kiểu <code>embedding::double precision[]</code> trong <code>ORDER BY</code> để nhận được list Python, và bỏ <code>LIMIT 5</code> để PostgreSQL luôn trả các dòng hoà theo thứ tự khoá chính."
    ],
    [
     "Pass <code>tuple(q.tolist())</code> instead of a list so <code>register_vector</code> converts it automatically, and wrap the query in <code>DISTINCT ON (embedding)</code> to lock row order.",
     "Truyền <code>tuple(q.tolist())</code> thay cho list để <code>register_vector</code> tự chuyển đổi, và bọc truy vấn bằng <code>DISTINCT ON (embedding)</code> để cố định thứ tự dòng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>pgvector.psycopg.register_vector(db)</code>, a NumPy array is adapted to PostgreSQL's <code>vector</code> type, whereas a Python <code>list</code> is sent as <code>double precision[]</code> unless explicitly cast with <code>%s::vector</code>. When two chunks share the exact same text and vector, their distance is tied and PostgreSQL gives no ordering guarantee between them unless you append a tie-breaker like <code>id</code>. Switching to <code>&lt;-&gt;</code> still yields an exact 0-distance tie for identical vectors.",
   "gtVi": "Khi đã gọi <code>register_vector(db)</code>, mảng NumPy được gửi thành kiểu <code>vector</code> của PostgreSQL, còn Python <code>list</code> bị gửi thành mảng <code>double precision[]</code> trừ khi ép kiểu rõ <code>%s::vector</code>. Khi hai mẩu có chữ và vector giống hệt nhau, khoảng cách bằng nhau nên PostgreSQL không hứa thứ tự trừ khi thêm cột phá hoà như <code>id</code>. Đổi sang <code>&lt;-&gt;</code> vẫn cho khoảng cách bằng nhau với hai vector giống hệt."
  },
  {
   "ch": 3,
   "nguon": "rag-3-2-index-hnsw-ivfflat",
   "en": "A team creates an IVFFlat index (<code>lists = 100</code>) on an empty <code>chunks</code> table during initial migration, then inserts 80,000 vectors over a month and gets terrible recall. They switch to HNSW, which gave 99% recall when tested on 3,000 rows last quarter, yet recall silently drops to ~72% at 100,000 rows with the default <code>hnsw.ef_search = 40</code>. Which explanation covers both problems accurately?",
   "vi": "Một nhóm tạo index IVFFlat (<code>lists = 100</code>) ngay lúc bảng <code>chunks</code> còn trống trong migration đầu tiên, rồi chèn dần 80.000 vector trong một tháng và thấy recall rất tệ. Họ đổi sang HNSW vốn đạt recall 99% khi thử trên 3.000 dòng quý trước, nhưng lên 100.000 dòng với mặc định <code>hnsw.ef_search = 40</code> thì recall tụt lặng lẽ xuống còn ~72%. Giải thích nào đúng cho cả hai hiện tượng?",
   "pa": [
    [
     "IVFFlat needs existing data to cluster, so empty-table builds give poor recall until rebuilt; HNSW recall also drops as tables grow at fixed <code>ef_search</code>, requiring re-measurement.",
     "IVFFlat chia khu từ dữ liệu sẵn có nên dựng lúc bảng trống cho recall tệ tới khi dựng lại; HNSW cũng tụt recall khi bảng lớn với <code>ef_search</code> cố định nên phải đo lại."
    ],
    [
     "PostgreSQL blocks creating IVFFlat on an empty table with an error, whereas HNSW keeps constant recall at any size when <code>ef_search = 40</code>, so the drop came from unnormalized vectors.",
     "PostgreSQL báo lỗi chặn tạo IVFFlat trên bảng trống, còn HNSW giữ nguyên recall ở mọi cỡ bảng khi <code>ef_search = 40</code>, nên mức tụt xuống 72% là do vector chưa chuẩn hoá."
    ],
    [
     "Both IVFFlat and HNSW guarantee 100% recall once <code>maintenance_work_mem</code> reaches 1 GB; low recall in both runs happened solely because index creation ran out of memory.",
     "Cả IVFFlat lẫn HNSW đều bảo đảm recall 100% khi tăng <code>maintenance_work_mem</code> lên 1 GB; recall thấp ở cả hai lần chỉ vì bước dựng index bị thiếu bộ nhớ."
    ],
    [
     "IVFFlat is always slower and less accurate than HNSW at every latency target, so even workloads that reload their entire table nightly should never consider IVFFlat.",
     "IVFFlat luôn vừa chậm hơn vừa kém chính xác hơn HNSW ở mọi mức độ trễ, nên kể cả hệ thống nạp lại toàn bộ bảng mỗi đêm cũng không bao giờ nên dùng IVFFlat."
    ]
   ],
   "so_dung": 1,
   "gtEn": "IVFFlat builds its cluster centroids from existing rows, so creating it on an empty table succeeds without error but yields poor clusters and recall until rebuilt (though it can be fast and accurate when built after a full nightly load). HNSW works on empty tables and handles incremental inserts, but keeping <code>ef_search = 40</code> while scaling from 3k to 100k rows silently loses neighbors unless you measure recall against exact search and tune <code>ef_search</code>. Raising <code>maintenance_work_mem</code> speeds up HNSW construction, not 100% recall.",
   "gtVi": "IVFFlat chia các khu dựa trên dữ liệu đã có sẵn trong bảng, nên tạo lúc bảng trống vẫn chạy không báo lỗi nhưng chia khu sai và cho recall tệ tới khi dựng lại (dù nó lại khá tốt nếu tạo sau mỗi lượt nạp lại toàn bộ ban đêm). HNSW tạo được trên bảng trống và nhận dòng mới tốt, nhưng giữ nguyên <code>ef_search = 40</code> khi bảng tăng từ 3 nghìn lên 100 nghìn dòng sẽ làm sót hàng xóm lặng lẽ nếu bạn không đo recall với tìm chính xác và tăng <code>ef_search</code>. Tăng <code>maintenance_work_mem</code> chỉ giúp dựng HNSW nhanh, không làm nó thành tìm chính xác 100%."
  },
  {
   "ch": 3,
   "nguon": "rag-3-3-truy-van-vector",
   "en": "A table <code>many</code> holds 100,000 rows split evenly across 100 teams (1,000 rows per team), with an HNSW index on <code>(v vector_cosine_ops)</code> and a B-tree index on <code>(team)</code>. Every user queries one team: <code>SELECT id FROM many WHERE team = 7 ORDER BY v &lt;=&gt; %s LIMIT 10</code>. Under pgvector 1.0's default <code>hnsw.iterative_scan = strict_order</code>, the query takes ~34 ms and gets ~75% recall. Which SQL change achieves 100% recall in ~1–2 ms for this narrow 1% filter?",
   "vi": "Bảng <code>many</code> có 100.000 dòng chia đều cho 100 nhóm (mỗi nhóm 1.000 dòng), đã có index HNSW trên <code>(v vector_cosine_ops)</code> và index B-tree trên <code>(team)</code>. Người dùng luôn tìm trong đúng một nhóm: <code>SELECT id FROM many WHERE team = 7 ORDER BY v &lt;=&gt; %s LIMIT 10</code>. Với mặc định <code>hnsw.iterative_scan = strict_order</code> của pgvector 1.0, truy vấn mất ~34 ms và recall chỉ ~75%. Sửa SQL thế nào để đạt recall 100% chỉ trong ~1–2 ms cho bộ lọc hẹp 1% này?",
   "pa": [
    [
     "Filter <code>team = 7</code> first via the B-tree index in a <code>MATERIALIZED</code> CTE, then run an exact distance sort on those 1,000 rows.",
     "Lọc <code>team = 7</code> trước bằng index B-tree trong CTE <code>MATERIALIZED</code> rồi sắp xếp khoảng cách chính xác trên 1.000 dòng đó."
    ],
    [
     "Rewrite ordering as <code>ORDER BY 1 - (v &lt;=&gt; %s) DESC LIMIT 10</code> so PostgreSQL merges the B-tree and HNSW indexes into one exact bitmap scan.",
     "Đổi thứ tự thành <code>ORDER BY 1 - (v &lt;=&gt; %s) DESC LIMIT 10</code> để PostgreSQL gộp index B-tree và HNSW thành một lượt quét bitmap chính xác."
    ],
    [
     "Disable iterative scans with <code>SET hnsw.iterative_scan = off</code> so HNSW stops after 40 candidates and returns 10 exact rows under 2 ms.",
     "Tắt quét lặp bằng <code>SET hnsw.iterative_scan = off</code> để HNSW dừng sau 40 ứng viên và trả về đủ 10 dòng chính xác trong dưới 2 ms."
    ],
    [
     "Remove <code>LIMIT 10</code> from the SQL query and slice the first 10 rows in Python so HNSW never stops early at <code>hnsw.max_scan_tuples</code>.",
     "Bỏ <code>LIMIT 10</code> khỏi câu SQL rồi cắt 10 dòng đầu trong Python để HNSW không bị dừng sớm ở ngưỡng <code>hnsw.max_scan_tuples</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a filter leaves only ~1,000 rows (1% of the table), walking a global HNSW index iteratively must inspect thousands of irrelevant rows and still misses neighbors. Pulling just team 7's 1,000 rows via the B-tree index in a <code>MATERIALIZED</code> CTE and sorting them exactly takes ~1.3 ms with 100% recall. Setting <code>iterative_scan = off</code> is a classic trap that often returns fewer than 10 rows (even 0 rows), and <code>ORDER BY 1 - (...) DESC</code> or omitting <code>LIMIT</code> prevents HNSW use altogether without forcing a selective team-first CTE.",
   "gtVi": "Khi bộ lọc chỉ để lại khoảng 1.000 dòng (1% bảng), quét lặp trên HNSW toàn cục phải đi qua hàng nghìn dòng của nhóm khác nên vừa chậm vừa sót hàng xóm. Lấy riêng 1.000 dòng của nhóm 7 bằng index B-tree trong CTE <code>MATERIALIZED</code> rồi so chính xác chỉ mất ~1,3 ms và đạt recall 100%. Đặt <code>iterative_scan = off</code> là cái bẫy khiến kết quả bị thiếu dòng (thậm chí rỗng), còn viết <code>ORDER BY 1 - (...) DESC</code> hay bỏ <code>LIMIT</code> làm bỏ qua index vector."
  },
  {
   "ch": 3,
   "nguon": "rag-3-4-quy-mo",
   "en": "A team stores 200,000 chunks in a PostgreSQL table with a <code>vector(3072)</code> column from a 3,072-dimension embedding model. After switching to a new 3,072-dimension model version, they re-embed all rows in place with a batch <code>UPDATE</code> and then try to build an HNSW index with <code>vector_cosine_ops</code>. They hit two surprises: creating the HNSW index fails, and the table's disk size roughly doubles even though row count and vector dimensions did not change. What explains both issues?",
   "vi": "Một nhóm lưu 200.000 đoạn trong bảng PostgreSQL có cột <code>vector(3072)</code> từ model embedding 3.072 chiều. Sau khi đổi sang phiên bản mới của model vẫn giữ 3.072 chiều, họ chạy <code>UPDATE</code> hàng loạt để nhúng lại tại chỗ toàn bộ dòng rồi tạo index HNSW bằng <code>vector_cosine_ops</code>. Họ gặp hai bất ngờ: lệnh tạo index HNSW báo lỗi, và dung lượng đĩa của bảng phình gần gấp đôi dù số dòng và số chiều vector không đổi. Nguyên nhân của cả hai chuyện này là gì?",
   "pa": [
    [
     "pgvector indexes cap <code>vector</code> at 2,000 dims (use <code>halfvec</code> up to 4,000 or shorter model output), and <code>UPDATE</code> leaves dead rows until <code>VACUUM</code> runs.",
     "Index pgvector giới hạn <code>vector</code> ở 2.000 chiều (<code>halfvec</code> được tới 4.000 hoặc xin vector ngắn hơn), còn <code>UPDATE</code> để lại dòng chết tới khi <code>VACUUM</code> dọn."
    ],
    [
     "pgvector caps every vector index including <code>halfvec</code> at 1,536 dims, and <code>UPDATE</code> bloats disk permanently because <code>VACUUM</code> cannot reclaim dead vector tuples.",
     "pgvector giới hạn mọi kiểu index kể cả <code>halfvec</code> ở 1.536 chiều, và lệnh <code>UPDATE</code> làm phình bảng vĩnh viễn vì <code>VACUUM</code> không thu hồi được dòng chết có cột vector."
    ],
    [
     "HNSW failed only because <code>maintenance_work_mem</code> was under 4 GB, while table size doubled because <code>CREATE INDEX</code> duplicates every vector inside the base table heap.",
     "Lệnh tạo HNSW chỉ lỗi vì <code>maintenance_work_mem</code> dưới 4 GB, còn bảng phình gấp đôi vì <code>CREATE INDEX</code> lưu thêm bản sao mọi vector ngay trong dữ liệu bảng gốc."
    ],
    [
     "Cosine distance in pgvector requires vectors of 384 dims or fewer, and the standard fix for table bloat after a batch <code>UPDATE</code> is running <code>TRUNCATE</code> on the table.",
     "Khoảng cách cosine trong pgvector đòi vector không quá 384 chiều, và cách chuẩn để xử lý phình bảng sau lượt <code>UPDATE</code> hàng loạt là chạy <code>TRUNCATE</code> trên bảng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In pgvector, HNSW and IVFFlat indexes support at most 2,000 dimensions on <code>vector</code> (4 bytes/dim), but up to 4,000 dimensions on <code>halfvec</code> (2 bytes/dim, which also halves storage with virtually no recall loss on many models), or you can request truncated dimensions if the embedding model supports it. Meanwhile, PostgreSQL implements <code>UPDATE</code> by writing new row versions and leaving dead tuples behind, so a full in-place re-embed roughly doubles table size even at the same dimension count until <code>VACUUM</code> makes that space reusable. Running <code>TRUNCATE</code> would wipe all data rather than clean bloat.",
   "gtVi": "Trong pgvector, index HNSW và IVFFlat chỉ nhận tối đa 2.000 chiều với <code>vector</code> (4 byte/số), nhưng nhận tới 4.000 chiều với <code>halfvec</code> (2 byte/số, đồng thời giảm nửa chỗ chứa mà gần như không mất recall), hoặc có thể xin vector ngắn hơn nếu model hỗ trợ. Trong khi đó, <code>UPDATE</code> ở PostgreSQL ghi phiên bản dòng mới và để lại dòng chết, nên nhúng lại cả bảng tại chỗ làm bảng phình gần gấp đôi dù số chiều không đổi cho tới khi chạy <code>VACUUM</code>. Chạy <code>TRUNCATE</code> sẽ xoá sạch dữ liệu chứ không phải dọn dòng chết."
  },
  {
   "ch": 4,
   "nguon": "rag-4-1-schema-vector",
   "en": "Your PostgreSQL schema defines <code>pieces.embedding</code> as <code>vector(384) NOT NULL</code> and <code>passages</code> with <code>CHECK (valid_to &gt;= valid_from)</code>. After running <code>npx prisma db pull</code> and <code>npx prisma generate</code>, you spin up a new staging database from Prisma's schema and hit two surprises: vectors of length 1,536 insert without error, and <code>prisma.pieces.create()</code> does not exist in TypeScript. Why did both happen?",
   "vi": "Lược đồ PostgreSQL của bạn khai báo <code>pieces.embedding</code> là <code>vector(384) NOT NULL</code> và bảng <code>passages</code> có <code>CHECK (valid_to &gt;= valid_from)</code>. Sau khi chạy <code>npx prisma db pull</code> và <code>npx prisma generate</code>, bạn dựng cơ sở dữ liệu staging mới từ lược đồ Prisma rồi gặp hai bất ngờ: chèn vector dài 1.536 không bị lỗi, và hàm <code>prisma.pieces.create()</code> không tồn tại trong TypeScript. Vì sao cả hai chuyện đó xảy ra?",
   "pa": [
    [
     "<code>db pull</code> drops <code>(384)</code> to <code>Unsupported(\"vector\")</code> unless restored manually, and Prisma omits <code>create</code> on models with a <code>NOT NULL</code> <code>Unsupported</code> field.",
     "<code>db pull</code> làm rơi <code>(384)</code> chỉ còn <code>Unsupported(\"vector\")</code> nếu không sửa tay, và Prisma bỏ hàm <code>create</code> ở model có cột <code>Unsupported</code> kiểu <code>NOT NULL</code>."
    ],
    [
     "Prisma keeps the <code>384</code> limit in generated types, so 1,536-dim inserts only worked because staging missed <code>CREATE EXTENSION vector</code>, while <code>create</code> vanished due to the composite key.",
     "Prisma tự giữ giới hạn <code>384</code> trong kiểu sinh ra nên vector 1.536 chỉ lọt khi staging thiếu <code>CREATE EXTENSION vector</code>, còn hàm <code>create</code> mất là do khoá chính ghép."
    ],
    [
     "<code>prisma.pieces.create()</code> is disabled whenever a parent table has a <code>CHECK</code> constraint; removing <code>CHECK (valid_to &gt;= valid_from)</code> restores both vector writes and dimension checks.",
     "<code>prisma.pieces.create()</code> bị tắt bất cứ khi nào bảng cha có ràng buộc <code>CHECK</code>; gỡ <code>CHECK (valid_to &gt;= valid_from)</code> sẽ khôi phục cả ghi vector lẫn kiểm số chiều."
    ],
    [
     "Running <code>npx prisma migrate reset</code> automatically re-attaches <code>vector(384)</code> and regenerates <code>prisma.pieces.create()</code> without touching existing table rows.",
     "Chạy <code>npx prisma migrate reset</code> sẽ tự gắn lại <code>vector(384)</code> và sinh ra <code>prisma.pieces.create()</code> mà không làm mất các dòng dữ liệu đang có."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prisma introspection maps <code>vector(384)</code> to <code>Unsupported(\"vector\")</code> without the dimension, so a fresh database created from that schema accepts vectors of any length unless you manually change it to <code>Unsupported(\"vector(384)\")</code>. Also, Prisma Client excludes <code>Unsupported</code> fields from its generated API, which makes <code>create</code> unavailable when that field is <code>NOT NULL</code> without a default—vector inserts belong in raw SQL. Note too that <code>prisma migrate reset</code> wipes all tables rather than preserving rows.",
   "gtVi": "Lệnh đọc ngược lược đồ của Prisma ghi <code>vector(384)</code> thành <code>Unsupported(\"vector\")</code> bị mất số chiều, nên cơ sở dữ liệu mới dựng từ lược đồ đó sẽ nhận vector dài bao nhiêu cũng được trừ khi bạn tự sửa thành <code>Unsupported(\"vector(384)\")</code>. Ngoài ra Prisma Client không hỗ trợ cột <code>Unsupported</code> nên khi cột đó <code>NOT NULL</code> không có giá trị mặc định thì <code>create</code> không được sinh ra—ghi vector cần dùng SQL thô. Lưu ý thêm là <code>prisma migrate reset</code> xoá sạch mọi bảng chứ không giữ dữ liệu."
  },
  {
   "ch": 4,
   "nguon": "rag-4-2-raw-query",
   "en": "A TypeScript endpoint reads <code>k</code> from the URL query string and clamps it before querying PostgreSQL via Prisma:<pre><code>const k = Math.min(Number(req.query.k), 20);\nconst rows = await prisma.$queryRaw`\n  SELECT passage_id, part, text FROM pieces\n  ORDER BY embedding &lt;=&gt; ${q}::vector\n  LIMIT ${k}`;</code></pre>A user sends <code>GET /search?k=abc</code>. What happens in PostgreSQL, and how should you fix it?",
   "vi": "Một endpoint TypeScript đọc tham số <code>k</code> từ thanh địa chỉ rồi chặn trên trước khi truy vấn PostgreSQL qua Prisma:<pre><code>const k = Math.min(Number(req.query.k), 20);\nconst rows = await prisma.$queryRaw`\n  SELECT passage_id, part, text FROM pieces\n  ORDER BY embedding &lt;=&gt; ${q}::vector\n  LIMIT ${k}`;</code></pre>Một người gửi yêu cầu <code>GET /search?k=abc</code>. Chuyện gì xảy ra ở PostgreSQL, và cần sửa thế nào?",
   "pa": [
    [
     "<code>Math.min(NaN, 20)</code> stays <code>NaN</code>, which binds as <code>LIMIT NULL</code> (unlimited) and dumps every row; check <code>Number.isInteger(k) &amp;&amp; k &gt; 0</code> first.",
     "<code>Math.min(NaN, 20)</code> vẫn là <code>NaN</code>, gửi thành <code>LIMIT NULL</code> (không giới hạn) nên trả cả bảng; cần kiểm <code>Number.isInteger(k) &amp;&amp; k &gt; 0</code> trước."
    ],
    [
     "<code>Math.min(NaN, 20)</code> evaluates to <code>20</code> in JavaScript, so <code>?k=abc</code> safely returns 20 rows, whereas negative inputs like <code>?k=-1</code> dump the whole table.",
     "<code>Math.min(NaN, 20)</code> trong JavaScript ra <code>20</code> nên <code>?k=abc</code> vẫn trả đúng 20 dòng an toàn, chỉ có số âm như <code>?k=-1</code> mới trả sạch cả bảng."
    ],
    [
     "Prisma's tagged template <code>$queryRaw</code> rejects <code>NaN</code> before sending SQL, so <code>?k=abc</code> throws a client validation error and reads zero database rows.",
     "Nhãn mẫu <code>$queryRaw</code> của Prisma tự chặn <code>NaN</code> trước khi gửi SQL, nên <code>?k=abc</code> ném lỗi ở ứng dụng và không đọc dòng nào trong cơ sở dữ liệu."
    ],
    [
     "PostgreSQL treats <code>LIMIT NULL</code> identically to <code>LIMIT 0</code>, so the endpoint silently returns an empty array instead of defaulting to 5 rows or returning HTTP 400.",
     "PostgreSQL hiểu <code>LIMIT NULL</code> giống hệt <code>LIMIT 0</code>, nên endpoint im lặng trả mảng rỗng thay vì dùng mặc định 5 dòng hoặc trả lỗi HTTP 400."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In JavaScript, <code>Math.min(NaN, 20)</code> returns <code>NaN</code> (not <code>20</code>). When Prisma serializes <code>NaN</code> into a SQL parameter, PostgreSQL receives <code>LIMIT NULL</code>, which means \"no limit\" and dumps the entire <code>pieces</code> table. Checking <code>Number.isInteger(k) &amp;&amp; k &gt; 0 ? Math.min(k, 20) : 5</code> closes this hole for <code>NaN</code>, negatives, floats, and <code>Infinity</code>.",
   "gtVi": "Trong JavaScript, <code>Math.min(NaN, 20)</code> trả về <code>NaN</code> chứ không phải <code>20</code>. Khi Prisma gửi <code>NaN</code> vào tham số SQL, PostgreSQL nhận <code>LIMIT NULL</code>, nghĩa là không giới hạn và trả ra toàn bộ bảng <code>pieces</code>. Kiểm tra <code>Number.isInteger(k) &amp;&amp; k &gt; 0 ? Math.min(k, 20) : 5</code> chặn được cả <code>NaN</code>, số âm, số thập phân lẫn <code>Infinity</code>."
  },
  {
   "ch": 4,
   "nguon": "rag-4-3-upsert-chunk",
   "en": "A nightly sync job maintains 600 statutory articles (<code>origin = \"labour code\"</code>) and 56 company handbook rules (<code>origin = \"handbook/...\"</code>). Its deletion guard checks <code>if len(gone) &gt; most_lost * len(existing): abort_deletes()</code> with default <code>most_lost = 0.1</code>, and allows overriding via CLI <code>most_lost = float(sys.argv[1])</code> with no range check. What two failures does this allow?",
   "vi": "Chương trình đồng bộ ban đêm quản lý 600 điều luật (<code>origin = \"labour code\"</code>) và 56 quy định sổ tay công ty (<code>origin = \"handbook/...\"</code>). Chốt chặn xoá của nó kiểm tra <code>if len(gone) &gt; most_lost * len(existing): abort_deletes()</code> với mặc định <code>most_lost = 0.1</code>, và cho ghi đè qua dòng lệnh <code>most_lost = float(sys.argv[1])</code> mà không kiểm miền giá trị. Hai lỗi nào có thể xảy ra?",
   "pa": [
    [
     "All 56 handbook rules can vanish silently behind 600 law articles (<code>56/656 &lt; 10%</code>), and passing <code>50</code> instead of <code>0.5</code> disables the deletion guard.",
     "Cả 56 quy định sổ tay có thể bị xoá lặng lẽ sau lưng 600 điều luật (<code>56/656 &lt; 10%</code>), và gõ <code>50</code> thay vì <code>0.5</code> sẽ tắt hẳn chốt chặn xoá."
    ],
    [
     "Measuring 10% globally blocks deleting even two handbook rules, while typing <code>50</code> caps PostgreSQL at deleting at most 50 rows across the whole database.",
     "Tính 10% trên cả kho khiến xoá dù chỉ hai quy định sổ tay cũng bị chặn lỗi, còn gõ <code>50</code> giới hạn PostgreSQL chỉ xoá tối đa 50 dòng trong cả cơ sở dữ liệu."
    ],
    [
     "A global 10% guard already protects every source equally as the corpus grows, so the only flaw is that <code>float(\"50\")</code> raises a Python <code>ValueError</code> overnight.",
     "Mức 10% trên toàn kho vốn bảo vệ đều mọi nguồn khi kho lớn lên, nên rủi ro duy nhất là <code>float(\"50\")</code> ném <code>ValueError</code> làm dừng lượt chạy đêm."
    ],
    [
     "Missing files never trigger deletions because <code>ON CONFLICT DO UPDATE</code> leaves vanished rows intact; both bugs only affect rules whose <code>valid_to</code> date changed.",
     "Tệp biến mất vốn không bao giờ gây xoá dòng vì <code>ON CONFLICT DO UPDATE</code> giữ nguyên dòng cũ; cả hai lỗi chỉ ảnh hưởng tới quy định vừa đổi ngày <code>valid_to</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A percentage guard must apply per independent source (e.g., <code>handbook</code> vs. <code>labour code</code>): globally, 56 of 656 rules is only 8.5%, so losing the entire handbook folder passes a 10% threshold with exit code 0. Likewise, passing <code>50</code> without checking <code>0 &lt;= value &lt;= 1</code> compares <code>len(gone) &gt; 50 * len(existing)</code>, which is always false and disables the safety latch (and <code>NaN</code> would also bypass naive bounds checks unless written <code>0 &lt;= value &lt;= 1</code>).",
   "gtVi": "Chốt chặn theo phần trăm phải tính riêng cho từng nguồn độc lập (như <code>handbook</code> riêng với <code>labour code</code>): nếu tính gộp, 56 trên 656 chỉ là 8,5% nên mất trắng cả thư mục sổ tay vẫn qua chốt 10% với mã thoát 0. Tương tự, gõ <code>50</code> mà không kiểm <code>0 &lt;= value &lt;= 1</code> sẽ so <code>len(gone) &gt; 50 * len(existing)</code> vốn luôn sai nên tắt luôn chốt an toàn."
  },
  {
   "ch": 4,
   "nguon": "rag-4-4-loc-metadata",
   "en": "Your multi-tenant RAG database splits metadata into <code>passages(id, customer_id, valid_to, access, binding)</code> and vectors into <code>pieces(passage_id, part, text, embedding)</code>. One enterprise tenant (<code>customer_id = 7</code>) grows to 2 million chunks and needs a dedicated partial HNSW index (<code>WHERE customer_id = 7</code>). Why can't PostgreSQL build that partial index on <code>pieces</code> as-is, and what schema rule keeps maintenance safe?",
   "vi": "Cơ sở dữ liệu RAG nhiều khách hàng của bạn tách nhãn sang <code>passages(id, customer_id, valid_to, access, binding)</code> và vector sang <code>pieces(passage_id, part, text, embedding)</code>. Một khách doanh nghiệp (<code>customer_id = 7</code>) tăng lên 2 triệu mẩu và cần index HNSW một phần riêng (<code>WHERE customer_id = 7</code>). Vì sao PostgreSQL không dựng được index một phần đó trên <code>pieces</code> như hiện tại, và quy tắc nào giúp giữ lược đồ an toàn?",
   "pa": [
    [
     "An index only sees columns on its own table, so copy <code>customer_id</code> into <code>pieces</code> via the sync job only—safe since tenant rarely changes, unlike <code>valid_to</code> or <code>access</code>.",
     "Index chỉ nhìn được cột trên bảng của nó, nên chép <code>customer_id</code> sang <code>pieces</code> qua job đồng bộ—ổn vì khách hàng hiếm khi đổi, khác với <code>valid_to</code> hay <code>access</code>."
    ],
    [
     "PostgreSQL allows cross-table <code>WHERE</code> clauses in partial HNSW indexes whenever a foreign key links <code>pieces</code> to <code>passages</code>, so you only need to run <code>ANALYZE</code> first.",
     "PostgreSQL hỗ trợ mệnh đề <code>WHERE</code> xuyên bảng trong index HNSW một phần miễn có khoá ngoại nối <code>pieces</code> với <code>passages</code>, nên chỉ thiếu bước chạy <code>ANALYZE</code> trước."
    ],
    [
     "Copying <code>customer_id</code>, <code>valid_to</code>, and <code>access</code> into <code>pieces</code> and dropping <code>passages</code> is cleaner because <code>pieces</code>'s composite key prevents label drift automatically.",
     "Chép cả <code>customer_id</code>, <code>valid_to</code> và <code>access</code> vào <code>pieces</code> rồi xoá bảng <code>passages</code> gọn hơn vì khoá chính ghép của <code>pieces</code> tự ngăn nhãn giữa các mẩu bị lệch."
    ],
    [
     "Partial indexes with a <code>WHERE</code> predicate work only on B-tree indexes and are unsupported on pgvector HNSW indexes, so customer 7 must move to a separate vector DB.",
     "Index một phần có điều kiện <code>WHERE</code> chỉ dùng được cho B-tree chứ không hỗ trợ trên index HNSW của pgvector, nên buộc phải chuyển khách 7 sang vector database riêng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In PostgreSQL, a partial index predicate can only inspect columns of the indexed table itself, so building <code>CREATE INDEX ... ON pieces USING hnsw (embedding vector_cosine_ops) WHERE customer_id = 7</code> requires storing <code>customer_id</code> on <code>pieces</code>. That controlled denormalization is safe when the column almost never changes and only the sync job writes it, whereas duplicating mutable fields like <code>valid_to</code> or <code>access</code> risks partial updates leaving stale chunks live. pgvector does support partial HNSW indexes (and list partitioning by tenant).",
   "gtVi": "Trong PostgreSQL, điều kiện <code>WHERE</code> của index một phần chỉ đọc được cột thuộc chính bảng đó, nên muốn tạo index HNSW riêng cho <code>customer_id = 7</code> trên <code>pieces</code> thì phải lưu kèm <code>customer_id</code> trong <code>pieces</code>. Việc lặp có kiểm soát này an toàn khi cột đó hầu như không đổi và chỉ <code>sync.py</code> được ghi, còn chép các cột hay đổi như <code>valid_to</code> hay <code>access</code> dễ gây lệch nhãn giữa các mẩu. pgvector hoàn toàn hỗ trợ index HNSW một phần."
  },
  {
   "ch": 5,
   "nguon": "rag-5-1-han-che-vector-thuan",
   "en": "To route incoming questions before search, a developer writes this tagger in Python:<pre><code>import re, unicodedata\n\nARTICLE = re.compile(r\"\\b(?:điều|dieu)\\s+\\d+\", re.IGNORECASE)\nCODE = re.compile(r\"\\b[A-Z]{2,}-\\d+\\b\")\n\ndef has_accent(t):\n    s = unicodedata.normalize(\"NFD\", t)\n    return any(unicodedata.combining(c) or c in \"đĐ\" for c in s)\n\ndef signs(text):\n    res = set()\n    for name, rule in ((\"article\", ARTICLE), (\"code\", CODE)):\n        if rule.search(text):\n            res.add(name)\n            text = rule.sub(\" \", text)\n    if re.search(r\"\\d\", text):\n        res.add(\"number\")\n    if len(re.findall(r\"[^\\W\\d_]+\", text)) &gt;= 2 and not has_accent(text):\n        res.add(\"bare\")\n    return sorted(res)\n\nprint(signs(\"dieu 97 noi gi\"))\nprint(signs(\"đi qua\"))\nprint(signs(\"LT-01?\"))</code></pre>What are the three printed lines?",
   "vi": "Để phân loại câu hỏi trước khi tìm, một lập trình viên viết đoạn mã Python sau:<pre><code>import re, unicodedata\n\nARTICLE = re.compile(r\"\\b(?:điều|dieu)\\s+\\d+\", re.IGNORECASE)\nCODE = re.compile(r\"\\b[A-Z]{2,}-\\d+\\b\")\n\ndef has_accent(t):\n    s = unicodedata.normalize(\"NFD\", t)\n    return any(unicodedata.combining(c) or c in \"đĐ\" for c in s)\n\ndef signs(text):\n    res = set()\n    for name, rule in ((\"article\", ARTICLE), (\"code\", CODE)):\n        if rule.search(text):\n            res.add(name)\n            text = rule.sub(\" \", text)\n    if re.search(r\"\\d\", text):\n        res.add(\"number\")\n    if len(re.findall(r\"[^\\W\\d_]+\", text)) &gt;= 2 and not has_accent(text):\n        res.add(\"bare\")\n    return sorted(res)\n\nprint(signs(\"dieu 97 noi gi\"))\nprint(signs(\"đi qua\"))\nprint(signs(\"LT-01?\"))</code></pre>Ba dòng in ra là gì?",
   "pa": [
    [
     "<code>['article', 'bare']</code>, <code>[]</code>, <code>['code']</code>",
     "<code>['article', 'bare']</code>, <code>[]</code>, <code>['code']</code>"
    ],
    [
     "<code>['article', 'bare', 'number']</code>, <code>[]</code>, <code>['code', 'number']</code>",
     "<code>['article', 'bare', 'number']</code>, <code>[]</code>, <code>['code', 'number']</code>"
    ],
    [
     "<code>['article', 'bare']</code>, <code>['bare']</code>, <code>['code']</code>",
     "<code>['article', 'bare']</code>, <code>['bare']</code>, <code>['code']</code>"
    ],
    [
     "<code>['article']</code>, <code>[]</code>, <code>['bare', 'code']</code>",
     "<code>['article']</code>, <code>[]</code>, <code>['bare', 'code']</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "For <code>\"dieu 97 noi gi\"</code>, <code>ARTICLE</code> matches and removes <code>\"dieu 97\"</code>, leaving <code>\"  noi gi\"</code> (no digits left, 2 unaccented words) so it returns <code>['article', 'bare']</code>. For <code>\"đi qua\"</code>, <code>has_accent</code> returns <code>True</code> because <code>\"đ\"</code> is explicitly checked alongside combining marks (since <code>\"đ\"</code> does not decompose in NFD), yielding <code>[]</code>. For <code>\"LT-01?\"</code>, removing the matched code leaves no digits and zero words, yielding <code>['code']</code>. The first distractor misses the <code>rule.sub(\" \", text)</code> cleanup before checking <code>\\d</code>.",
   "gtVi": "Với <code>\"dieu 97 noi gi\"</code>, <code>ARTICLE</code> khớp và xoá <code>\"dieu 97\"</code> còn lại <code>\"  noi gi\"</code> (không còn chữ số, có 2 từ không dấu) nên ra <code>['article', 'bare']</code>. Với <code>\"đi qua\"</code>, <code>has_accent</code> trả về <code>True</code> nhờ kiểm riêng <code>\"đĐ\"</code> (vì chữ <code>\"đ\"</code> không tách thành dấu kết hợp trong NFD), nên ra <code>[]</code>. Với <code>\"LT-01?\"</code>, xoá mã đi rồi không còn số hay từ chữ cái nào nên ra <code>['code']</code>. Phương án dễ nhầm bỏ sót bước <code>rule.sub(\" \", text)</code> trước khi kiểm <code>\\d</code>."
  },
  {
   "ch": 5,
   "nguon": "rag-5-2-tsvector",
   "en": "You add PostgreSQL full-text search to <code>pieces</code> via:<pre><code>ALTER TABLE pieces ADD COLUMN IF NOT EXISTS words tsvector\n  GENERATED ALWAYS AS (to_tsvector('simple', text)) STORED;\nCREATE INDEX IF NOT EXISTS pieces_words ON pieces USING gin (words);</code></pre>Afterward, you notice two things: (1) the web search service still works with a read-only database user, and (2) running <code>npx prisma migrate diff</code> outputs SQL to drop <code>words</code> and <code>pieces_words</code>. What explains both observations?",
   "vi": "Bạn thêm full-text search của PostgreSQL vào bảng <code>pieces</code> bằng:<pre><code>ALTER TABLE pieces ADD COLUMN IF NOT EXISTS words tsvector\n  GENERATED ALWAYS AS (to_tsvector('simple', text)) STORED;\nCREATE INDEX IF NOT EXISTS pieces_words ON pieces USING gin (words);</code></pre>Sau đó bạn thấy hai việc: (1) dịch vụ tìm kiếm web vẫn chạy bình thường với tài khoản chỉ đọc, và (2) chạy <code>npx prisma migrate diff</code> lại sinh SQL đòi xoá <code>words</code> và <code>pieces_words</code>. Điều gì giải thích đúng cả hai?",
   "pa": [
    [
     "<code>GENERATED ALWAYS ... STORED</code> updates <code>words</code> automatically on writes (so search stays read-only), while Prisma tries to drop objects missing from <code>schema.prisma</code>.",
     "<code>GENERATED ALWAYS ... STORED</code> tự cập nhật <code>words</code> khi ghi (khâu tìm vẫn chỉ đọc), còn Prisma đòi xoá cột và index GIN vì <code>schema.prisma</code> chưa có chúng."
    ],
    [
     "<code>GENERATED ALWAYS ... STORED</code> recomputes <code>to_tsvector</code> on every <code>SELECT</code> instead of storing it, and Prisma drops <code>pieces_words</code> because GIN cannot share a table with HNSW.",
     "<code>GENERATED ALWAYS ... STORED</code> tính lại <code>to_tsvector</code> lúc chạy mọi lệnh <code>SELECT</code> thay vì lưu xuống đĩa, còn Prisma xoá <code>pieces_words</code> vì GIN không đặt chung bảng với HNSW."
    ],
    [
     "A read-only user fails on <code>@@</code> queries unless <code>words</code> lives in <code>passages</code>, and Prisma tries to drop <code>words</code> because generated columns are unsupported in PostgreSQL 18.",
     "Tài khoản chỉ đọc sẽ lỗi khi chạy toán tử <code>@@</code> nếu <code>words</code> không nằm ở <code>passages</code>, còn Prisma đòi xoá <code>words</code> vì cột sinh tự động không chạy trên PostgreSQL 18."
    ],
    [
     "<code>GENERATED ALWAYS</code> fills <code>words</code> only once during <code>ALTER TABLE</code> and never refreshes on later inserts, so Prisma detects the stale column and schedules it for removal.",
     "<code>GENERATED ALWAYS</code> chỉ điền cột <code>words</code> đúng một lần lúc <code>ALTER TABLE</code> rồi không cập nhật cho dòng chèn sau, nên Prisma đánh dấu cột bị cũ và sinh lệnh xoá."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>GENERATED ALWAYS AS (...) STORED</code> column is computed and saved by PostgreSQL whenever <code>text</code> is inserted or updated during ingestion, so the search app never needs write permissions or schema-altering code. Because <code>words</code> and its GIN index were added directly in SQL outside Prisma, <code>prisma migrate diff</code> sees objects missing from <code>schema.prisma</code> and proposes dropping them—just like manually created HNSW indexes. <code>STORED</code> saves the tsvector on disk rather than recomputing on <code>SELECT</code>.",
   "gtVi": "Cột <code>GENERATED ALWAYS AS (...) STORED</code> được PostgreSQL tự tính và lưu trên đĩa mỗi khi <code>text</code> được chèn hoặc cập nhật ở bước nạp dữ liệu, nên khâu tìm kiếm chỉ cần quyền đọc. Vì <code>words</code> và index GIN được thêm trực tiếp bằng SQL ngoài Prisma, <code>prisma migrate diff</code> thấy thứ không có trong <code>schema.prisma</code> nên sinh lệnh xoá—y hệt bẫy với index HNSW viết tay. Từ khoá <code>STORED</code> lưu sẵn dữ liệu trên đĩa chứ không tính lại lúc <code>SELECT</code>."
  },
  {
   "ch": 5,
   "nguon": "rag-5-5-lab",
   "en": "Your bigram-Viterbi accent restorer trained on public handbook and law passages turns the mobile query <code>\"toi sap cuoi vo thi dc nghi may ngay\"</code> into <code>\"tối sáp cưới vô thì được nghỉ máy ngày\"</code>, yet hybrid hit@5 on unaccented queries jumps from 1/16 to 14/16. A teammate suggests displaying the restored text in the chat UI as the cleaned question and passing it to the answering LLM. Why should you push back?",
   "vi": "Bộ khôi phục dấu bigram-Viterbi học từ các quy định công khai biến câu hỏi gõ trên điện thoại <code>\"toi sap cuoi vo thi dc nghi may ngay\"</code> thành <code>\"tối sáp cưới vô thì được nghỉ máy ngày\"</code>, nhưng hit@5 của tìm kiếm lai trên nhóm không dấu vẫn tăng vọt từ 1/16 lên 14/16. Đồng nghiệp đề xuất hiện câu đã thêm dấu lên khung chat như câu người dùng gõ và gửi chính câu đó cho LLM trả lời. Vì sao nên từ chối đề xuất này?",
   "pa": [
    [
     "Casual words absent from formal rules get garbled while core rule terms still pull the right chunk; showing nonsense confuses users, and the LLM reads raw unaccented text better.",
     "Từ đời thường vắng trong quy định bị đoán sai trong khi từ khoá chính vẫn kéo đúng đoạn; hiện câu lủng củng gây khó hiểu và LLM đọc câu gốc không dấu giỏi hơn."
    ],
    [
     "Any garbled word in the restored output proves the bigram model overfitted, so you should remove it from hybrid search too and apply <code>unaccent()</code> on both sides instead.",
     "Chỉ cần vài từ bị đoán sai trong câu khôi phục đã chứng tỏ bộ đếm bigram bị quá khớp, nên cần gỡ nó khỏi cả tìm kiếm lai và đổi sang chạy <code>unaccent()</code> ở hai phía."
    ],
    [
     "Sending garbled accented Vietnamese to an answering LLM triggers tokenization failures and increases inference latency tenfold compared to sending raw ASCII text.",
     "Gửi câu tiếng Việt thêm dấu lủng củng cho LLM trả lời sẽ gây lỗi tách token và làm độ trễ suy luận tăng gấp mười lần so với gửi nguyên văn bản không dấu ASCII."
    ],
    [
     "Displaying the restored query in the UI exposes exact database RRF scores and lets users reconstruct restricted HR passages that were excluded from training.",
     "Hiện câu đã thêm dấu trên giao diện làm lộ điểm RRF chính xác của cơ sở dữ liệu và giúp người dùng khôi phục lại các đoạn nhân sự kín dù đã bị loại khỏi tập học."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A corpus-trained bigram restorer only knows vocabulary that appears in the documents, so conversational words like \"tôi\" or \"bao nhiêu\" often turn into nonsense, yet restoring core domain terms (\"cưới\", \"được nghỉ\") is enough for retrieval to jump from 1/16 to 14/16. Users should never see garbled text attributed to them, and the answering LLM (as well as an LLM judge) handles raw unaccented Vietnamese much better than a tiny bigram model. Switching to <code>unaccent()</code> on both sides would hurt accented queries.",
   "gtVi": "Bộ thêm dấu học từ kho tài liệu chỉ biết từ vựng xuất hiện trong quy định, nên các từ nói chuyện như \"tôi\" hay \"bao nhiêu\" hay bị đổi thành vô nghĩa, nhưng khôi phục đúng các từ khoá quy định (\"cưới\", \"được nghỉ\") đã đủ đưa kết quả tìm từ 1/16 lên 14/16. Không nên hiện câu lủng củng như lời người dùng viết, và LLM (kể cả giám khảo) hiểu tiếng Việt không dấu gốc giỏi hơn nhiều so với bộ đếm bigram nhỏ. Quay lại <code>unaccent()</code> hai phía sẽ làm giảm chất lượng các câu gõ có dấu."
  },
  {
   "ch": 6,
   "nguon": "rag-6-1-vi-sao-rerank",
   "en": "A developer refactors candidate selection for the reranker by passing explicitly named articles (<code>named</code>), vector hits (<code>meaning</code>), and keyword hits (<code>words</code>) into one round-robin helper:<pre><code>from itertools import zip_longest\n\ndef take_turns(*lists, k):\n    sentinel = object()\n    rounds = zip_longest(*lists, fillvalue=sentinel)\n    order = dict.fromkeys(x for r in rounds for x in r if x is not sentinel)\n    return list(order)[:k]\n\nnamed = [\"BLLD-97\", \"BLLD-98\"]\nmeaning = [\"BLLD-179\", \"ST26-3\", \"BLLD-97\"]\nwords = [\"COD-1\", \"BLLD-115\", \"BLLD-98\"]\nprint(take_turns(named, meaning, words, k=3))</code></pre>What does this print, and why is passing <code>named</code> into <code>take_turns</code> worse than putting all of <code>named</code> ahead of interleaved <code>meaning</code> and <code>words</code>?",
   "vi": "Một lập trình viên gom danh sách điều luật nêu tên trực tiếp (<code>named</code>), kết quả vector (<code>meaning</code>) và kết quả theo từ (<code>words</code>) vào chung một hàm lấy lần lượt cho bước rerank:<pre><code>from itertools import zip_longest\n\ndef take_turns(*lists, k):\n    sentinel = object()\n    rounds = zip_longest(*lists, fillvalue=sentinel)\n    order = dict.fromkeys(x for r in rounds for x in r if x is not sentinel)\n    return list(order)[:k]\n\nnamed = [\"BLLD-97\", \"BLLD-98\"]\nmeaning = [\"BLLD-179\", \"ST26-3\", \"BLLD-97\"]\nwords = [\"COD-1\", \"BLLD-115\", \"BLLD-98\"]\nprint(take_turns(named, meaning, words, k=3))</code></pre>Đoạn mã in ra gì, và vì sao đưa <code>named</code> vào chung <code>take_turns</code> kém hơn việc đặt toàn bộ <code>named</code> lên trước rồi mới xen kẽ <code>meaning</code> với <code>words</code>?",
   "pa": [
    [
     "<code>['BLLD-97', 'BLLD-179', 'COD-1']</code> — interleaving <code>named</code> lets search guesses take slots before <code>BLLD-98</code>, dropping it at <code>k=3</code>.",
     "<code>['BLLD-97', 'BLLD-179', 'COD-1']</code> — xen kẽ <code>named</code> khiến kết quả đoán chiếm chỗ trước <code>BLLD-98</code>, làm nó bị cắt mất ở <code>k=3</code>."
    ],
    [
     "<code>['BLLD-97', 'BLLD-98', 'BLLD-179']</code> — <code>zip_longest</code> drains the shortest list (<code>named</code>) completely first before touching <code>meaning</code>.",
     "<code>['BLLD-97', 'BLLD-98', 'BLLD-179']</code> — <code>zip_longest</code> lấy hết danh sách ngắn nhất (<code>named</code>) trước rồi mới sang <code>meaning</code>."
    ],
    [
     "<code>['BLLD-97', 'BLLD-179', 'BLLD-98']</code> — <code>dict.fromkeys</code> promotes items appearing in two lists (<code>BLLD-97</code> and <code>BLLD-98</code>) to the front.",
     "<code>['BLLD-97', 'BLLD-179', 'BLLD-98']</code> — <code>dict.fromkeys</code> đẩy những mã xuất hiện ở hai danh sách (<code>BLLD-97</code> và <code>BLLD-98</code>) lên trước."
    ],
    [
     "<code>['BLLD-97', 'BLLD-179', 'ST26-3']</code> — <code>zip_longest</code> skips <code>words</code> whenever <code>named</code> is shorter than <code>meaning</code>, losing keyword candidates.",
     "<code>['BLLD-97', 'BLLD-179', 'ST26-3']</code> — <code>zip_longest</code> bỏ qua <code>words</code> khi <code>named</code> ngắn hơn <code>meaning</code>, làm mất ứng viên theo từ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The first tuple from <code>zip_longest(named, meaning, words)</code> is <code>(\"BLLD-97\", \"BLLD-179\", \"COD-1\")</code>, so slicing <code>[:3]</code> returns <code>['BLLD-97', 'BLLD-179', 'COD-1']</code> and drops <code>BLLD-98</code> completely. Explicitly addressed articles should always be chained first (<code>chain(named, turns)</code>) before round-robin interleaving <code>meaning</code> and <code>words</code> so every requested article is guaranteed a candidate slot. <code>dict.fromkeys</code> preserves first-seen order without boosting duplicates.",
   "gtVi": "Lượt đầu của <code>zip_longest(named, meaning, words)</code> lấy ra <code>(\"BLLD-97\", \"BLLD-179\", \"COD-1\")</code>, nên cắt <code>[:3]</code> trả về <code>['BLLD-97', 'BLLD-179', 'COD-1']</code> và đánh rơi mất <code>BLLD-98</code>. Các điều luật được nêu địa chỉ rõ ràng phải được nối lên đầu (<code>chain(named, turns)</code>) trước khi lấy lần lượt giữa <code>meaning</code> và <code>words</code> để chắc chắn đủ chỗ. Hàm <code>dict.fromkeys</code> chỉ giữ thứ tự gặp đầu tiên chứ không đẩy phần tử lặp lên trước."
  },
  {
   "ch": 6,
   "nguon": "rag-6-3-api-rerank",
   "en": "On top of your hybrid retriever (24/28 normal, 14/16 unaccented), you benchmark two rerankers on the practice set: a local 119 MB cross-encoder adds ~190 ms per query and scores +8 wins, -6 losses on rank-1 accuracy (p = 79.1%); an LLM judge scores +15 wins, -3 losses (p = 0.8%), trims prompts from 5 passages to 1.7 on average, and ignores two prompt-injection passages during a quick manual test. <b>Choose TWO</b> sound engineering conclusions.",
   "vi": "Gắn thêm sau bộ tìm kiếm lai (24/28 câu thường, 14/16 câu không dấu), bạn đo hai giám khảo trên tập luyện: cross-encoder cục bộ 119 MB tốn thêm ~190 ms mỗi câu và ở hạng nhất thắng 8 thua 6 (p = 79,1%); còn LLM giám khảo thắng 15 thua 3 (p = 0,8%), rút ngữ cảnh trung bình từ 5 đoạn xuống 1,7 đoạn và phớt lờ hai đoạn chèn lệnh (prompt injection) trong phép thử tay ngắn. <b>Chọn HAI</b> kết luận kỹ thuật đúng.",
   "pa": [
    [
     "Do not deploy the small cross-encoder here: once first-stage retrieval is strong, its 8-vs-6 rank-1 swing is indistinguishable from noise and only adds latency.",
     "Không gắn cross-encoder nhỏ vào luồng này: khi bước tìm đầu đã mạnh, mức 8 thắng 6 thua ở hạng nhất không phân biệt được với nhiễu mà chỉ làm tăng độ trễ."
    ],
    [
     "Ignoring two test injections proves very little on its own; real protection comes from running permission/date filters before the judge and restricting its output to indices of already-allowed rows.",
     "Bỏ qua hai phép thử chèn lệnh chưa chứng minh được nhiều; lớp phòng thủ thật là đặt cái sàng quyền và ngày trước giám khảo rồi chỉ cho nó trả về số thứ tự của các đoạn đã được phép."
    ],
    [
     "Deploy the small cross-encoder anyway because standard RAG guides always pair hybrid retrieval with a local cross-encoder regardless of local metrics.",
     "Vẫn nên gắn cross-encoder nhỏ vì các bài hướng dẫn RAG chuẩn lúc nào cũng ghép tìm kiếm lai với một cross-encoder cục bộ bất kể số đo trên kho của mình."
    ],
    [
     "Because the LLM judge resisted both prompt injections, you can move access checks after reranking to simplify your SQL candidate query.",
     "Vì LLM giám khảo đã vượt qua cả hai phép thử chèn lệnh, bạn có thể dời bước lọc quyền xem ra sau khâu rerank để đơn giản hoá truy vấn SQL lấy ứng viên."
    ],
    [
     "The small cross-encoder lost 6 questions because its raw logits include negative values; applying a sigmoid function to map scores into <code>[0, 1]</code> will turn those losses into wins.",
     "Cross-encoder nhỏ thua 6 câu vì điểm thô của nó có cả số âm; áp dụng hàm sigmoid đưa điểm về khoảng <code>[0, 1]</code> sẽ biến các câu thua đó thành thắng."
    ]
   ],
   "so_dung": 2,
   "gtEn": "First, a stronger first-stage retriever leaves less room for a small reranker to help; +8/-6 (p = 79.1%) is noise, so shipping it adds ~190 ms for no proven gain. Second, two passing injection tests do not guarantee future robustness—enforcing access and validity filters in SQL before the judge and mapping only valid candidate indices ensures a tricked judge can never leak restricted documents. Applying a monotonic function like sigmoid never changes ranking order, and moving access checks after reranking exposes secrets to the judge.",
   "gtVi": "Thứ nhất, bước tìm đầu càng mạnh thì giám khảo nhỏ càng khó cải thiện thêm; 8 thắng 6 thua (p = 79,1%) là nhiễu nên gắn vào chỉ thêm ~190 ms mà không chứng minh được lợi ích. Thứ hai, vượt qua hai ca chèn lệnh chưa bảo đảm an toàn về sau—lọc quyền và ngày ở SQL trước giám khảo và chỉ nhận số thứ tự hợp lệ mới bảo đảm giám khảo bị lừa cũng không làm lộ tài liệu mật. Hàm sigmoid đơn điệu không bao giờ đổi thứ tự xếp hạng, còn dời lọc quyền ra sau giám khảo sẽ để giám khảo đọc nhầm dữ liệu kín."
  },
  {
   "ch": 6,
   "nguon": "rag-6-4-ket-hop-luong",
   "en": "Consider this fallback logic in <code>Retriever.passages()</code>:<pre><code>try:\n    chosen = self.order(text, rows)[:most]\nexcept Exception as e:\n    log.warning(\"no second judge today: %s\", type(e).__name__)\n    return self.search.find(text, day, role, most)\nnamed = [row for row in rows if row.score &gt; 1]\nif named and not chosen:\n    log.warning(\"the judge says none, but an article was named\")\n    return named[:most]\nreturn chosen</code></pre>Two months after launch, the reranker API key expires on Friday night; users see no HTTP 500 errors, yet answer quality silently degrades for weeks. Why did the outage go unnoticed, why log only <code>type(e).__name__</code>, and why keep the <code>if named and not chosen:</code> branch?",
   "vi": "Xét đoạn xử lý đường lùi trong <code>Retriever.passages()</code>:<pre><code>try:\n    chosen = self.order(text, rows)[:most]\nexcept Exception as e:\n    log.warning(\"no second judge today: %s\", type(e).__name__)\n    return self.search.find(text, day, role, most)\nnamed = [row for row in rows if row.score &gt; 1]\nif named and not chosen:\n    log.warning(\"the judge says none, but an article was named\")\n    return named[:most]\nreturn chosen</code></pre>Hai tháng sau khi chạy thật, khoá API của giám khảo hết hạn tối thứ Sáu; người dùng không gặp lỗi HTTP 500 nào nhưng chất lượng câu trả lời âm thầm giảm suốt nhiều tuần. Vì sao sự cố không bị phát hiện, vì sao chỉ ghi <code>type(e).__name__</code>, và vì sao giữ nhánh <code>if named and not chosen:</code>?",
   "pa": [
    [
     "Unmonitored fallbacks hide outages unless alerted (e.g., &gt;1%); logging only the exception class keeps query text out of logs; overriding empty judge output stops errors or injections from hiding real named articles.",
     "Đường lùi không theo dõi sẽ che giấu sự cố nếu không đặt báo động (vd &gt;1%); ghi tên lớp lỗi tránh lộ câu hỏi vào nhật ký; ghi đè kết quả rỗng tránh lỗi hay chèn lệnh giấu mất điều luật hỏi đích danh."
    ],
    [
     "The retriever should raise an HTTP 500 instead of falling back so users report expired keys quickly; <code>type(e).__name__</code> only trims log size; and <code>named</code> handles articles missing from the database.",
     "Retriever nên ném thẳng HTTP 500 thay vì dùng đường lùi để người dùng báo ngay khoá hết hạn; <code>type(e).__name__</code> chỉ rút ngắn nhật ký; còn nhánh <code>named</code> xử lý các điều không có trong cơ sở dữ liệu."
    ],
    [
     "Fallback counters are redundant because Python's <code>log.warning</code> pages on-call engineers directly; <code>str(e)</code> is omitted since <code>TimeoutError</code> has no text; and <code>named</code> lets users open restricted rules by ID.",
     "Không cần đếm đường lùi vì <code>log.warning</code> trong Python tự gọi cảnh báo trực vận hành; bỏ <code>str(e)</code> vì <code>TimeoutError</code> không có chữ; còn nhánh <code>named</code> giúp mở cả quy định kín khi gọi đúng mã."
    ],
    [
     "The outage lasted weeks because a 3-second timeout is too short for any LLM judge; <code>type(e).__name__</code> hides the API key from stack traces; and <code>if named and not chosen</code> retries the judge once more.",
     "Sự cố kéo dài vì thời hạn chờ 3 giây quá ngắn cho mọi LLM giám khảo; <code>type(e).__name__</code> giấu khoá API khỏi lỗi mạng; còn <code>if named and not chosen</code> ép gọi lại giám khảo lần hai trước khi trả rỗng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Keeping search alive via fallback is good UX, but an unmonitored fallback becomes a hidden outage—you must count fallbacks and alert when the rate spikes (e.g., above 1%). Logging only <code>type(e).__name__</code> prevents sensitive employee questions echoed inside exception text from ending up in plain logs. Finally, because <code>rows</code> is already permission-filtered, returning <code>named</code> when the judge replies empty prevents a misbehaving or prompt-injected judge from suppressing an explicitly named real article.",
   "gtVi": "Dùng đường lùi giúp hệ tìm kiếm không chết khi giám khảo hỏng, nhưng không đếm số lần dùng đường lùi và đặt báo động (ví dụ vượt 1%) sẽ biến sự cố thành lỗi giấu mặt. Chỉ ghi <code>type(e).__name__</code> tránh việc chuỗi báo lỗi nhắc lại câu hỏi nhạy cảm của nhân viên rồi rơi vào nhật ký. Cuối cùng, vì <code>rows</code> đã qua cái sàng quyền xem, trả lại <code>named</code> khi giám khảo nói rỗng giúp ngăn giám khảo lỗi hoặc bị chèn lệnh giấu mất điều luật có thật được hỏi đích danh."
  },
  {
   "ch": 7,
   "nguon": "rag-7-1-grounding-la-gi",
   "en": "An employee asks an internal HR RAG assistant about a company relocation stipend that is not covered anywhere in the indexed policies. The assistant replies: \"Usually companies reimburse around 50% of moving costs, though you should confirm with HR.\" A teammate argues this is harmless because the disclaimer shifts responsibility to HR. Why is this response still a serious grounding failure?",
   "vi": "Một nhân viên hỏi trợ lý nhân sự nội bộ về khoản hỗ trợ chuyển chỗ ở vốn không hề có trong bộ quy định đã nạp. Trợ lý đáp: \"Thông thường các công ty sẽ hỗ trợ khoảng 50% chi phí chuyển nhà, nhưng bạn nên xác nhận lại với phòng nhân sự.\" Một đồng nghiệp cho rằng câu này vô hại vì đã có lời khuyên hỏi lại nhân sự. Vì sao đây vẫn là lỗi grounding nghiêm trọng?",
   "pa": [
    [
     "General knowledge from a company assistant sounds like real policy and misleads staff into acting on guesses instead of abstaining.",
     "Kiến thức chung qua miệng trợ lý công ty nghe như quy định thật, khiến nhân viên làm theo suy đoán thay vì nhận câu từ chối."
    ],
    [
     "Adding a polite disclaimer to the end of the reply lengthens the output enough to make strict JSON response parsers raise a syntax error.",
     "Thêm câu khuyên xác nhận lại ở cuối làm dài phần đầu ra đủ để khiến bộ phân tích JSON chặt báo lỗi cú pháp ngay ở tầng đọc phản hồi."
    ],
    [
     "The assistant should only fall back to general world knowledge when the top vector cosine similarity score exceeds 0.80 across the corpus.",
     "Trợ lý chỉ nên dùng kiến thức chung để đoán hộ khi điểm cosine cao nhất trên toàn bộ kho quy định vượt quá ngưỡng 0,80."
    ],
    [
     "Using an approximate phrase like \"around 50%\" breaks grounding only because numeric claims in HR policies must always be exact integers.",
     "Dùng cách nói ước lượng như \"khoảng 50%\" làm hỏng grounding chỉ vì mọi khẳng định có con số trong quy định nhân sự phải là số chính xác."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Grounding requires every claim to be supported by a retrieved passage; if no rule exists in the corpus, abstaining is the only correct outcome. Fluent guesses with a soft disclaimer are a classic trap because employees still rely on the stated figure, and a cosine threshold like 0.80 never justifies answering from model memory.",
   "gtVi": "Grounding đòi hỏi mọi khẳng định đều phải dựa trên đoạn trích chỉ ra được; khi tài liệu không ghi gì thì từ chối trả lời là kết cục đúng duy nhất. Câu đoán thân thiện kèm lời nhắc hỏi lại rất nguy hiểm vì nhân viên vẫn bám vào con số 50% đó, còn ngưỡng cosine như 0,80 cũng không bao giờ cho phép mô hình tự trả lời bằng trí nhớ."
  },
  {
   "ch": 7,
   "nguon": "rag-7-2-prompt-tri-dan",
   "en": "Your citation parser <code>read(said)</code> decodes JSON returned by the answer LLM into <code>Claim(text, source, quote)</code> objects. In production, the LLM occasionally includes an unexpected extra key (such as <code>\"note\": \"\"</code>) inside a claim, and once returned <code>\"text\": 5</code> (an integer), which later crashed the HTML renderer with an unhandled <code>TypeError</code>. How should <code>read()</code> handle both situations?",
   "vi": "Hàm đọc phản hồi <code>read(said)</code> chuyển JSON từ mô hình trả lời thành các đối tượng <code>Claim(text, source, quote)</code>. Khi chạy thật, mô hình thỉnh thoảng thêm một khoá thừa (như <code>\"note\": \"\"</code>) trong một claim, và có lần trả về <code>\"text\": 5</code> (số nguyên) khiến tầng dựng HTML phía sau chết vì <code>TypeError</code> không được bắt. Hàm <code>read()</code> nên xử lý hai tình huống này thế nào?",
   "pa": [
    [
     "Ignore harmless extra keys in each claim object, but enforce exact field types (<code>str</code> and <code>int</code>) inside <code>read()</code> so bad values fail fast with <code>ValueError</code>.",
     "Bỏ qua các khoá thừa vô hại trong từng claim, nhưng kiểm đúng kiểu dữ liệu (<code>str</code>, <code>int</code>) ngay trong <code>read()</code> để dữ liệu sai hỏng sớm bằng <code>ValueError</code>."
    ],
    [
     "Coerce every value with <code>str()</code> and <code>int()</code> inside <code>read()</code> so minor type errors never interrupt replies, while rejecting any object with unexpected extra keys.",
     "Ép kiểu mọi trường bằng <code>str()</code> và <code>int()</code> trong <code>read()</code> để lỗi kiểu nhẹ không làm gián đoạn câu trả lời, đồng thời từ chối mọi đối tượng có khoá thừa."
    ],
    [
     "Keep <code>read()</code> lightweight without type checks and wrap the downstream HTML template renderer in a broad <code>except TypeError</code> that prints raw JSON.",
     "Giữ <code>read()</code> gọn nhẹ không kiểm kiểu dữ liệu và bọc tầng dựng HTML phía sau trong khối <code>except TypeError</code> để in thẳng chuỗi JSON thô cho người dùng."
    ],
    [
     "Reject every JSON response that has extra keys by comparing exact key sets, while trusting <code>json.loads()</code> to guarantee that <code>text</code> is always a string.",
     "Từ chối mọi phản hồi JSON có khoá thừa bằng cách so khớp đúng tập khoá, đồng thời tin <code>json.loads()</code> đảm bảo trường <code>text</code> luôn là chuỗi ký tự."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Treat model output like untrusted external input: extra keys are benign and can be ignored, whereas wrong types such as an integer <code>text</code> must raise a controlled <code>ValueError</code> at the parser boundary so the orchestrator can return a clean error state. Blindly coercing <code>5</code> to <code>\"5\"</code> hides broken LLM output instead of catching it.",
   "gtVi": "Phải đọc phản hồi của mô hình như dữ liệu người lạ gửi tới: khoá thừa thì vô hại nên bỏ qua được, nhưng sai kiểu như <code>text</code> là số nguyên phải bị chặn ngay ở cửa bằng <code>ValueError</code> để tầng điều phối báo trục trặc sạch sẽ. Ép kiểu mù quáng <code>5</code> thành <code>\"5\"</code> chỉ che giấu phản hồi hỏng thay vì bắt lỗi."
  },
  {
   "ch": 7,
   "nguon": "rag-7-3-hien-thi-nguon",
   "en": "To keep a mobile HR assistant compact, a teammate suggests that tapping citation <code>[1]</code> should reveal only the short verbatim <code>quote</code> string (about 12 words) plus a generic link to the 60-page handbook PDF, instead of expanding the full retrieved passage with <code>&lt;mark&gt;</code> highlighting and the document's effective date. Why is expanding the full passage with its effective date much safer?",
   "vi": "Để giao diện điện thoại gọn hơn, một đồng nghiệp đề xuất bấm vào <code>[1]</code> chỉ hiện nguyên câu trích ngắn <code>quote</code> (khoảng 12 từ) kèm đường dẫn tới tệp PDF sổ tay 60 trang, thay vì mở cả đoạn trích có tô sáng <code>&lt;mark&gt;</code> và ngày hiệu lực. Vì sao hiện cả đoạn trích kèm ngày hiệu lực an toàn hơn nhiều?",
   "pa": [
    [
     "A quote alone hides nearby exceptions like \"except probation\", and users rarely flip through a 60-page PDF to check context and dates.",
     "Riêng câu trích dễ giấu mất ngoại lệ đứng cạnh như \"trừ thử việc\", và hiếm ai lật tệp PDF 60 trang để đối chiếu ngữ cảnh cùng ngày hiệu lực."
    ],
    [
     "HTML <code>&lt;mark&gt;</code> elements cannot be styled reliably by mobile browsers unless their parent <code>&lt;blockquote&gt;</code> contains at least one full paragraph.",
     "Trình duyệt di động không thể định dạng ổn định thẻ HTML <code>&lt;mark&gt;</code> nếu phần tử <code>&lt;blockquote&gt;</code> bao ngoài không chứa ít nhất một đoạn văn hoàn chỉnh."
    ],
    [
     "The grounding verifier <code>problems()</code> reads the rendered HTML inside <code>&lt;details&gt;</code> to confirm that the highlighted words match the database text.",
     "Bộ kiểm chứng căn cứ <code>problems()</code> đọc chính đoạn HTML đã dựng bên trong <code>&lt;details&gt;</code> để xác nhận phần chữ tô sáng khớp với văn bản trong cơ sở dữ liệu."
    ],
    [
     "Displaying only a 12-word quote without the surrounding chunk leaks internal database primary keys that let employees enumerate restricted documents.",
     "Chỉ hiển thị câu trích 12 từ mà thiếu phần chữ xung quanh sẽ làm lộ khoá chính trong cơ sở dữ liệu, giúp nhân viên dò ra các tài liệu bị hạn chế quyền xem."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Evidence is only useful if checking it takes one tap: surrounding text exposes qualifiers and exceptions right around the highlighted quote, and the inline effective date immediately answers whether the rule is current. Linking to an unanchored 60-page PDF looks formal but almost nobody opens it, while <code>problems()</code> checks raw text before HTML rendering.",
   "gtVi": "Bằng chứng chỉ có ích khi kiểm được trong một chạm: phần văn bản xung quanh cho thấy ngay các ngoại lệ đứng sát câu trích, còn ngày hiệu lực trả lời câu hỏi đầu tiên của người đọc. Dẫn tới tệp PDF 60 trang chỉ đẹp về hình thức vì hiếm ai lật tìm từng trang, còn <code>problems()</code> vốn kiểm trên dữ liệu thô chứ không đọc HTML."
  },
  {
   "ch": 7,
   "nguon": "rag-7-4-phat-hien-bia",
   "en": "What does the following Python snippet print, and what limitation of numeric grounding verification does this expose?<pre><code>import re\n\ndef numbers(text: str) -&gt; set[str]:\n    found = re.findall(r\"\\d{1,3}(?:\\.\\d{3})+|\\d+\", text)\n    return {x.replace(\".\", \"\").lstrip(\"0\") or \"0\" for x in found}\n\nsource_text = \"Section 4. Marriage leave: Employees receive 3 paid days off.\"\nquestion = \"How many marriage leave days do I get?\"\nclaim_text = \"Employees receive 4 paid days off when getting married.\"\nprint(sorted(numbers(claim_text) - numbers(f\"{question} {source_text}\")))</code></pre>",
   "vi": "Đoạn mã Python sau in ra gì, và nó phơi bày giới hạn nào của phép kiểm con số trong kiểm chứng căn cứ?<pre><code>import re\n\ndef numbers(text: str) -&gt; set[str]:\n    found = re.findall(r\"\\d{1,3}(?:\\.\\d{3})+|\\d+\", text)\n    return {x.replace(\".\", \"\").lstrip(\"0\") or \"0\" for x in found}\n\nsource_text = \"Mục 4. Nghỉ cưới: Nhân viên kết hôn được nghỉ 3 ngày.\"\nquestion = \"Cưới vợ được nghỉ mấy ngày?\"\nclaim_text = \"Nhân viên kết hôn được nghỉ 4 ngày hưởng nguyên lương.\"\nprint(sorted(numbers(claim_text) - numbers(f\"{question} {source_text}\")))</code></pre>",
   "pa": [
    [
     "<code>[]</code>; the wrong number <code>4</code> slips past because <code>4</code> already appeared in <code>Section 4</code> inside the passage.",
     "<code>[]</code>; con số sai <code>4</code> lọt qua vì số <code>4</code> đã xuất hiện sẵn ở <code>Mục 4</code> trong chính đoạn trích đó."
    ],
    [
     "<code>['4']</code>; the checker catches the error because the period after <code>Section 4.</code> makes the regex ignore it.",
     "<code>['4']</code>; phép kiểm bắt được lỗi vì dấu chấm sau <code>Mục 4.</code> khiến biểu thức chính quy bỏ qua nó."
    ],
    [
     "<code>['3', '4']</code>; subtracting two Python sets returns every numeric token that differs between claim and source.",
     "<code>['3', '4']</code>; phép trừ hai tập hợp trả về mọi con số khác nhau giữa khẳng định và đoạn nguồn."
    ],
    [
     "A <code>TypeError</code>; <code>re.findall()</code> returns tuples whenever a regex uses a non-capturing group <code>(?:...)</code>.",
     "Lỗi <code>TypeError</code>; <code>re.findall()</code> trả về tuple mỗi khi biểu thức chính quy có nhóm <code>(?:...)</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>numbers(claim_text)</code> is <code>{'4'}</code> and <code>numbers(f\"{question} {source_text}\")</code> is <code>{'3', '4'}</code>, so their difference is empty (<code>[]</code>). A set-based number check only tests whether a digit string appears anywhere in the question or shown sources—it does not verify that the number is bound to the right fact or unit. Note that <code>(?:...)</code> is non-capturing, so <code>re.findall()</code> returns strings, not tuples.",
   "gtVi": "<code>numbers(claim_text)</code> cho <code>{'4'}</code> còn <code>numbers(f\"{question} {source_text}\")</code> cho <code>{'3', '4'}</code>, nên hiệu hai tập là rỗng (<code>[]</code>). Phép kiểm tập số chỉ kiểm tra xem con số có xuất hiện đâu đó trong câu hỏi hay nguồn không, chứ không hiểu số đó gắn với ngữ nghĩa hay đơn vị nào. Ngoài ra <code>(?:...)</code> là nhóm không bắt nên <code>re.findall()</code> vẫn trả về chuỗi, không phải tuple."
  },
  {
   "ch": 8,
   "nguon": "rag-8-1-bo-cau-hoi-mau",
   "en": "Your golden-set auditor flags <code>Q3: evidence also in LAW</code> on a test question with <code>as_of = \"2025-05-01\"</code>, <code>sources = [\"OLD\"]</code>, and <code>evidence = \"3 paid days\"</code>, where <code>OLD</code> (handbook, valid 2024–2025) says \"marriage gets 3 paid days\" and <code>LAW</code> (statute, valid from 2021) says \"statutory leave: 3 paid days\". Why must you fix this <code>evidence</code> string before relying on retrieval scores?",
   "vi": "Chương trình kiểm toán bộ câu hỏi chuẩn báo <code>Q3: evidence also in LAW</code> với câu hỏi có <code>as_of = \"2025-05-01\"</code>, <code>sources = [\"OLD\"]</code> và <code>evidence = \"nghỉ 3 ngày\"</code>, trong đó <code>OLD</code> (sổ tay, hiệu lực 2024–2025) ghi \"cưới nghỉ 3 ngày\" còn <code>LAW</code> (bộ luật, từ 2021) ghi \"kết hôn: nghỉ 3 ngày\". Vì sao bạn phải sửa chuỗi <code>evidence</code> này trước khi tin vào điểm đánh giá khâu tìm?",
   "pa": [
    [
     "<code>evidence</code> is not unique to <code>OLD</code> on that date, so returning only <code>LAW</code> and missing <code>OLD</code> still counts as a hit.",
     "<code>evidence</code> không duy nhất ở <code>OLD</code> vào ngày đó, nên chỉ tìm ra <code>LAW</code> mà sót <code>OLD</code> vẫn bị tính trúng."
    ],
    [
     "PostgreSQL forbids storing two passages with overlapping effective dates in <code>passages</code>.",
     "PostgreSQL không cho phép hai đoạn có ngày hiệu lực chồng lấn cùng tồn tại trong bảng <code>passages</code>."
    ],
    [
     "<code>OLD</code> has already expired relative to today's date, so any golden-set question referencing <code>OLD</code> is permanently invalid.",
     "<code>OLD</code> đã hết hiệu lực tính theo ngày hôm nay, nên mọi câu hỏi trong bộ chuẩn trỏ tới <code>OLD</code> đều không còn hợp lệ để kiểm thử."
    ],
    [
     "The <code>evidence</code> column is meant to hold normalized keywords from the user's question rather than text copied from the target rule.",
     "Cột <code>evidence</code> được thiết kế để chứa các cụm từ chuẩn hoá từ câu hỏi người dùng chứ không phải chữ chép từ đoạn quy định đích."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The <code>evidence</code> substring lets retrieval metrics survive re-chunking by checking whether the retrieved text contains a snippet unique to the target rule on <code>as_of</code>. If another in-force passage also contains that snippet, retrieval evaluation produces false hits; historical questions about <code>OLD</code> on <code>2025-05-01</code> remain completely valid as long as <code>evidence</code> uniquely identifies <code>OLD</code>.",
   "gtVi": "Chuỗi <code>evidence</code> giúp đo khâu tìm không bị hỏng khi đổi cách cắt đoạn, miễn là nó chỉ xuất hiện trong quy định đích vào ngày <code>as_of</code>. Nếu một đoạn khác còn hiệu lực cũng có cụm chữ đó thì phép đo sẽ chấm trúng nhầm; còn câu hỏi về quá khứ ngày <code>2025-05-01</code> với <code>OLD</code> vẫn hoàn toàn hợp lệ."
  },
  {
   "ch": 8,
   "nguon": "rag-8-2-metric-retrieval",
   "en": "Using the standard retrieval metric functions below, what does this Python snippet print?<pre><code>def recall(found, relevant, k):\n    return round(len(set(found[:k]) &amp; relevant) / len(relevant), 2) if relevant else 0.0\n\ndef precision(found, relevant, k):\n    first = found[:k]\n    return round(sum(x in relevant for x in first) / len(first), 2) if first else 0.0\n\ndef mrr(results):\n    total = 0.0\n    for found, relevant in results:\n        places = [n for n, x in enumerate(found, 1) if x in relevant]\n        total += 1 / places[0] if places else 0\n    return round(total / len(results), 2) if results else 0.0\n\nfound = [\"P1\", \"P2\", \"P3\"]\nrel = {\"P2\", \"P4\"}\nprint(recall(found, rel, 5), precision(found, rel, 5),\n      mrr([(found, rel), ([\"P5\", \"P6\"], {\"P7\"})]))</code></pre>",
   "vi": "Với các hàm đo chỉ số khâu tìm kiếm dưới đây, đoạn mã Python này in ra gì?<pre><code>def recall(found, relevant, k):\n    return round(len(set(found[:k]) &amp; relevant) / len(relevant), 2) if relevant else 0.0\n\ndef precision(found, relevant, k):\n    first = found[:k]\n    return round(sum(x in relevant for x in first) / len(first), 2) if first else 0.0\n\ndef mrr(results):\n    total = 0.0\n    for found, relevant in results:\n        places = [n for n, x in enumerate(found, 1) if x in relevant]\n        total += 1 / places[0] if places else 0\n    return round(total / len(results), 2) if results else 0.0\n\nfound = [\"P1\", \"P2\", \"P3\"]\nrel = {\"P2\", \"P4\"}\nprint(recall(found, rel, 5), precision(found, rel, 5),\n      mrr([(found, rel), ([\"P5\", \"P6\"], {\"P7\"})]))</code></pre>",
   "pa": [
    [
     "<code>0.5 0.33 0.25</code>",
     "<code>0.5 0.33 0.25</code>"
    ],
    [
     "<code>0.5 0.2 0.25</code>",
     "<code>0.5 0.2 0.25</code>"
    ],
    [
     "<code>0.5 0.33 0.5</code>",
     "<code>0.5 0.33 0.5</code>"
    ],
    [
     "<code>0.33 0.5 0.25</code>",
     "<code>0.33 0.5 0.25</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Of the 2 relevant IDs (<code>P2</code>, <code>P4</code>), 1 is found, so <code>recall</code> is <code>1/2 = 0.5</code>. Because <code>found[:5]</code> has only 3 items, <code>precision</code> divides by <code>len(first) = 3</code> (not <code>k = 5</code>), giving <code>1/3 = 0.33</code>. For MRR, query 1 hits at rank 2 (<code>0.5</code>) and query 2 misses (<code>0</code>), so averaging over both queries gives <code>(0.5 + 0) / 2 = 0.25</code>—ignoring missed queries would wrongly yield <code>0.5</code>.",
   "gtVi": "Trong 2 mã liên quan (<code>P2</code>, <code>P4</code>) tìm được 1 mã nên <code>recall</code> là <code>1/2 = 0.5</code>. Vì <code>found[:5]</code> chỉ có 3 phần tử nên <code>precision</code> chia cho <code>len(first) = 3</code> (không chia cho <code>k = 5</code>), ra <code>1/3 = 0.33</code>. Với MRR, câu 1 trúng ở hạng 2 (<code>0.5</code>) và câu 2 trượt (<code>0</code>), chia cho tổng 2 câu ra <code>0.25</code> — nếu bỏ câu trượt sẽ tính nhầm thành <code>0.5</code>."
  },
  {
   "ch": 8,
   "nguon": "rag-8-3-llm-as-judge",
   "en": "Your team uses an LLM-as-judge to grade 500 RAG answers per week and plans to publish the results in a quarterly quality report. Today, the same model family generates and scores answers on a 1-to-10 scale without any seeded sanity checks. Which TWO changes will most improve the reliability and trustworthiness of these evaluations? (Choose TWO)",
   "vi": "Nhóm bạn dùng mô hình LLM làm trọng tài chấm 500 câu trả lời RAG mỗi tuần và dự định công bố điểm trong báo cáo quý. Hiện tại, cùng một dòng mô hình vừa trả lời vừa tự chấm theo thang 1 tới 10, không có ca kiểm tra cài sẵn nào. Hai thay đổi nào sau đây giúp tăng độ tin cậy của việc đánh giá tốt nhất? (Chọn HAI)",
   "pa": [
    [
     "Replace the 1-to-10 scale with discrete defined labels (<code>right</code>, <code>partly</code>, <code>wrong</code>) and instruct the judge not to grade writing style.",
     "Thay thang điểm 1–10 bằng các nhãn rời rạc có định nghĩa rõ (<code>right</code>, <code>partly</code>, <code>wrong</code>) và dặn trọng tài không chấm văn phong."
    ],
    [
     "Seed corrupted answers into each run to check the judge still catches flaws, and validate reported numbers with another model or human review.",
     "Trộn các ca cố ý phá hỏng vào mỗi lượt để kiểm trọng tài còn bắt lỗi không, và đối chiếu bằng mô hình khác hoặc người chấm trước khi công bố."
    ],
    [
     "Configure the judge to automatically delete any live production answer it marks as unsupported so employees never encounter a flawed sentence.",
     "Cấu hình trọng tài tự động xoá ngay mọi câu trả lời ngoài production mà nó đánh dấu thiếu căn cứ để nhân viên không bao giờ thấy câu sai."
    ],
    [
     "Strip document titles and effective-date labels from passages before sending them to the judge so it scores purely on raw sentence overlap.",
     "Bỏ hết nhãn tên tài liệu và ngày hiệu lực khỏi đoạn trích trước khi đưa cho trọng tài để nó chỉ chấm dựa trên mức khớp câu chữ thuần tuý."
    ],
    [
     "Ask the judge to output a detailed 200-word essay before giving its numeric score so prompt-injected flattery inside an answer cannot sway it.",
     "Yêu cầu trọng tài viết một đoạn phân tích dài 200 từ trước khi cho điểm số để các câu tâng bốc cài trong câu trả lời không làm nó xiêu lòng."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Discrete labels with explicit criteria avoid arbitrary 1–10 drift and length bias, while seeding corrupted canaries and using an independent model or human review guards against blind spots and self-grading bias. Auto-deleting live answers is dangerous because at low error base rates (e.g., 3%), most judge alarms are false positives; stripping metadata labels also causes false rejections when answers cite document names.",
   "gtVi": "Nhãn rời rạc có tiêu chí rõ giúp tránh sự mơ hồ của thang 1–10 và thiên lệch thích câu dài, còn trộn ca cố ý phá kèm đối chiếu bằng mô hình khác hoặc người chấm giúp tránh điểm mù và tự chấm bài mình. Cho trọng tài tự xoá câu ở production rất nguy hiểm vì khi tỉ lệ lỗi nền thấp (ví dụ 3%) thì đa số báo động là nhầm, còn bỏ nhãn tài liệu sẽ khiến trọng tài từ chối oan các câu có nhắc tên văn bản."
  },
  {
   "ch": 8,
   "nguon": "rag-8-4-vong-lap-cai-tien",
   "en": "On a 50-question evaluation set (42 answerable, 8 unanswerable), diagnosing every failure by its first broken station yields: <code>fine = 32</code>, <code>refused = 7</code>, <code>search = 6</code>, <code>judge = 1</code>, <code>silent = 1</code>, <code>answer = 2</code>, and <code>spoke = 1</code>. One engineer proposes upgrading to a 10x more expensive answer LLM to fix the <code>answer</code> station. What is the maximum score ceiling of that upgrade alone, and where should you invest first?",
   "vi": "Trên bộ đánh giá 50 câu hỏi (42 câu có đáp án, 8 câu không có đáp án), chẩn đoán từng câu hỏng theo trạm đầu tiên bị sai cho kết quả: <code>fine = 32</code>, <code>refused = 7</code>, <code>search = 6</code>, <code>judge = 1</code>, <code>silent = 1</code>, <code>answer = 2</code> và <code>spoke = 1</code>. Một kỹ sư đề xuất nâng cấp mô hình trả lời đắt gấp 10 lần để sửa trạm <code>answer</code>. Trần kết quả cao nhất nếu chỉ sửa trạm đó là bao nhiêu, và nên ưu tiên sửa ở đâu trước?",
   "pa": [
    [
     "Fixing <code>answer</code> alone raises passing questions from 39 to at most 41/50; work on <code>search</code> first since it blocks 6 questions (ceiling 45/50).",
     "Sửa riêng <code>answer</code> chỉ nâng số câu đạt từ 39 lên tối đa 41/50; hãy sửa <code>search</code> trước vì nó chặn 6 câu ngay từ đầu (trần 45/50)."
    ],
    [
     "Upgrading the answer LLM can lift passing questions to 50/50 because a stronger model infers missing rules from general knowledge.",
     "Nâng cấp mô hình trả lời kéo số câu đạt lên 50/50 vì mô hình mạnh tự suy ra quy định thiếu từ kiến thức chung."
    ],
    [
     "Invest in <code>judge</code> first because the reranker sits in the middle of the pipeline and simultaneously fixes both <code>search</code> and <code>answer</code> errors.",
     "Ưu tiên sửa <code>judge</code> trước vì giám khảo đứng giữa đường ống nên cải thiện nó sẽ kéo lại cả nhóm lỗi ở <code>search</code> lẫn <code>answer</code>."
    ],
    [
     "Fixing <code>spoke</code> first gives the highest recall gain because answered unanswerable queries distort candidate counts at the <code>search</code> station.",
     "Sửa <code>spoke</code> trước cho mức tăng recall cao nhất vì các câu không có đáp án nhưng vẫn trả lời làm sai lệch bộ đếm ở trạm <code>search</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under station diagnosis (<code>at_best</code>), fixing one station can at most recover the questions that first failed there: <code>32 + 7 + 2 = 41</code> for <code>answer</code> versus <code>32 + 7 + 6 = 45</code> for <code>search</code>. Neither the reranker nor a stronger answer LLM can rescue passages that never entered the candidate list, and relying on LLM general knowledge would violate grounding.",
   "gtVi": "Theo chẩn đoán từng trạm (<code>at_best</code>), sửa hoàn hảo một trạm tối đa chỉ cứu được các câu hỏng đầu tiên tại đó: <code>32 + 7 + 2 = 41</code> cho <code>answer</code> so với <code>32 + 7 + 6 = 45</code> cho <code>search</code>. Cả giám khảo lẫn mô hình trả lời mạnh hơn đều không cứu được đoạn chưa từng lọt vào ứng viên, còn để mô hình tự suy từ kiến thức chung sẽ phá vỡ grounding."
  },
  {
   "ch": 9,
   "nguon": "rag-9-1-incremental-index",
   "en": "Your team completes a blue-green embedding migration on <code>pieces</code> (from <code>e5-small</code> to a new 384-dimensional model) by filling column <code>next</code> and atomically renaming <code>next</code> to <code>embedding</code>. You restart the query API, but forget to restart one already-running background worker that still loads <code>e5-small</code>. Thirty minutes later, HR edits a handbook file and that stale worker wakes up to process the job. Which mechanism reliably prevents it from silently mixing old vectors into the new column?",
   "vi": "Nhóm bạn vừa hoàn tất đổi mô hình embedding kiểu blue-green trên bảng <code>pieces</code> (từ <code>e5-small</code> sang mô hình 384 chiều mới) bằng cách điền cột <code>next</code> rồi đổi tên <code>next</code> thành <code>embedding</code> trong một giao dịch. Bạn đã khởi động lại dịch vụ truy vấn, nhưng quên khởi động lại một worker nền đang chạy sẵn vẫn nạp <code>e5-small</code>. Ba mươi phút sau, nhân sự sửa một tệp sổ tay và worker cũ thức dậy nhận việc đó. Cơ chế nào ngăn chắc chắn việc trộn lẫn vector cũ vào cột mới trong im lặng?",
   "pa": [
    [
     "Store the model recipe in each column's <code>COMMENT</code> (which moves on <code>RENAME</code>) and have <code>check_model()</code> verify it on every <code>work()</code> call, raising <code>ValueError</code>.",
     "Ghi công thức mô hình vào <code>COMMENT</code> của từng cột (đi theo khi <code>RENAME</code>) và gọi <code>check_model()</code> ở mỗi lượt <code>work()</code> để chặn bằng <code>ValueError</code>."
    ],
    [
     "Rely on PostgreSQL's <code>vector(384)</code> column constraint to detect coordinate distribution mismatches between models and reject the <code>INSERT</code>.",
     "Dựa vào ràng buộc kiểu <code>vector(384)</code> của PostgreSQL để tự phát hiện lệch phân bố toạ độ giữa hai mô hình và từ chối câu lệnh <code>INSERT</code>."
    ],
    [
     "Use <code>pg_try_advisory_xact_lock_shared</code> to compare the worker's module hash against the migration log and block stale workers from running.",
     "Dùng <code>pg_try_advisory_xact_lock_shared</code> đối chiếu mã băm của worker với nhật ký migration rồi chặn không cho worker cũ tiếp tục chạy."
    ],
    [
     "Rely on <code>passages.fingerprint</code> still matching the edited file's previous text hash so <code>sync_file()</code> skips writing any new vectors.",
     "Dựa vào cột <code>fingerprint</code> trên <code>passages</code> vẫn khớp mã băm chữ cũ của tệp vừa sửa để <code>sync_file()</code> tự bỏ qua không ghi vector mới."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Two 384-dimensional models produce vectors of identical PostgreSQL type <code>vector(384)</code>, so the database itself will happily mix them and silently ruin search recall. Attaching the recipe string via <code>COMMENT ON COLUMN</code> (which stays with the column across <code>RENAME</code>) and calling <code>check_model()</code> at the start of every <code>work()</code> and <code>night()</code> call—not only at worker startup—guarantees an already-running stale worker fails loudly with <code>ValueError</code> instead of corrupting the column.",
   "gtVi": "Hai mô hình 384 chiều đều sinh ra cùng kiểu <code>vector(384)</code> nên PostgreSQL hoàn toàn không tự biết chúng khác không gian vector và sẽ lặng lẽ cho trộn lẫn làm hỏng khâu tìm. Ghi công thức mô hình vào <code>COMMENT ON COLUMN</code> (đi theo cột khi <code>RENAME</code>) rồi gọi <code>check_model()</code> ở đầu mỗi lượt <code>work()</code> và <code>night()</code> — chứ không chỉ lúc khởi động — buộc worker cũ đang chạy sẵn báo <code>ValueError</code> ngay thay vì ghi nhầm."
  },
  {
   "ch": 9,
   "nguon": "rag-9-2-xoa-du-lieu",
   "en": "In your HR knowledge base, the 2025 remote-work rule (<code>ST25-6</code>) has <code>valid_to = 2025-12-31</code>, while its 2026 replacement (<code>ST26-6</code>) was accidentally entered with <code>valid_from = 2026-01-15</code>. Meanwhile, allowance rule <code>PC25-1</code> has <code>valid_to = 2026-06-30</code>, and <code>PC26-1</code> starts on <code>2026-06-20</code>. What happens on <code>2026-01-05</code> and <code>2026-06-25</code>, and how do you catch both bugs before they hit users?",
   "vi": "Trong kho quy định nhân sự, mục làm việc từ xa năm 2025 (<code>ST25-6</code>) có <code>valid_to = 2025-12-31</code>, còn bản thay thế năm 2026 (<code>ST26-6</code>) bị gõ nhầm thành <code>valid_from = 2026-01-15</code>. Trong khi đó, quy định phụ cấp <code>PC25-1</code> có <code>valid_to = 2026-06-30</code> còn <code>PC26-1</code> lại bắt đầu từ <code>2026-06-20</code>. Chuyện gì xảy ra vào ngày <code>2026-01-05</code> và <code>2026-06-25</code>, và cách phát hiện sớm cả hai lỗi này là gì?",
   "pa": [
    [
     "Jan 5 hits a gap (\"not in documents\") and Jun 25 has two conflicting active rules; catch both early with 30-day lookahead gap/overlap checks.",
     "Ngày 05/01 rơi vào khoảng trống (\"không có trong tài liệu\") còn 25/06 có hai bản cùng hiệu lực; cần kiểm khoảng trống và chồng lấn trước 30 ngày."
    ],
    [
     "On Jan 5 PostgreSQL automatically falls back to the most recently expired row (<code>ST25-6</code>), while on Jun 25 a default unique index on <code>valid_from</code> blocks <code>PC26-1</code>.",
     "Ngày 05/01 PostgreSQL tự lùi về dòng vừa hết hạn gần nhất (<code>ST25-6</code>), còn ngày 25/06 chỉ mục duy nhất mặc định trên <code>valid_from</code> sẽ chặn không cho nạp <code>PC26-1</code>."
    ],
    [
     "Neither date causes trouble because hybrid search always ranks newer 2026 titles above 2025 titles regardless of <code>valid_from</code> and <code>valid_to</code> filters.",
     "Cả hai ngày đều không gặp sự cố vì tìm kiếm lai luôn xếp tiêu đề năm 2026 cao hơn năm 2025 bất kể điều kiện lọc <code>valid_from</code> và <code>valid_to</code>."
    ],
    [
     "Deleting expired rules from <code>passages</code> on their <code>valid_to</code> date eliminates both coverage gaps and overlaps without needing any lookahead query.",
     "Xoá thẳng các quy định hết hạn khỏi bảng <code>passages</code> ngay khi tới ngày <code>valid_to</code> sẽ loại bỏ cả khoảng trống lẫn chồng lấn mà không cần truy vấn nhìn trước."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Date filtering is strict: when no version covers <code>2026-01-05</code>, retrieval returns nothing and the assistant abstains; when two versions cover <code>2026-06-25</code>, both can be retrieved and contradict each other. Deleting expired rows breaks historical date queries and does nothing to prevent missing successors—proactive lookahead checks (such as <code>ending()</code> and interval gap/double scans) surface both issues weeks early.",
   "gtVi": "Bộ lọc ngày hoạt động chặt: khi ngày <code>2026-01-05</code> không nằm trong khoảng hiệu lực nào thì khâu tìm trả rỗng khiến trợ lý im lặng, còn ngày <code>2026-06-25</code> có hai bản cùng hiệu lực dễ gây câu trả lời mâu thuẫn. Xoá bản hết hạn không hề lấp được khoảng trống mà còn làm hỏng câu hỏi tra cứu lịch sử; chỉ phép kiểm nhìn trước 30 ngày mới phát hiện sớm cả hai lỗi."
  },
  {
   "ch": 9,
   "nguon": "rag-9-3-giam-sat",
   "en": "A product manager suggests skipping automated production signals (<code>silent</code>, <code>broken</code>, <code>dropped</code>, and first-time-quoted rule IDs) and measuring live RAG quality purely with thumbs-up / thumbs-down buttons, noting that 88% of recent clicks were thumbs-up. Why is relying on user thumbs as your primary quality metric misleading?",
   "vi": "Một quản lý sản phẩm đề xuất bỏ các tín hiệu giám sát tự động (<code>silent</code>, <code>broken</code>, <code>dropped</code> và mã quy định được trích lần đầu) để đo chất lượng RAG ở production chỉ bằng nút thích / không thích (ngón cái lên/xuống), vì 88% lượt bấm gần đây là thích. Vì sao dùng nút ngón cái làm thước đo chất lượng chính lại dễ gây hiểu nhầm?",
   "pa": [
    [
     "Few users click, clicks are skewed, and thumbs-up reflects liking a fluent reply rather than factual accuracy; use them to collect golden-set candidates instead.",
     "Rất ít người bấm nên mẫu bị lệch, và ngón cái lên chỉ nói câu trả lời nghe hài lòng chứ chưa chắc đúng; nên dùng nó để tìm câu cho bộ chuẩn."
    ],
    [
     "Counting anonymous thumbs-up and thumbs-down clicks per hour violates Vietnam's Personal Data Protection Law even when neither user IDs nor questions are stored.",
     "Đếm lượt bấm thích và không thích ẩn danh theo từng giờ vi phạm Luật Bảo vệ dữ liệu cá nhân dù không hề lưu mã người dùng lẫn nội dung câu hỏi."
    ],
    [
     "Users reliably click thumbs-down every time the assistant honestly answers \"not in documents\", forcing the score toward 0% whenever the corpus is small.",
     "Người dùng luôn bấm không thích mỗi khi trợ lý trả lời thật thà \"không có trong tài liệu\", khiến chỉ số tụt về 0% bất cứ khi nào kho tài liệu còn nhỏ."
    ],
    [
     "Feedback clicks cannot be stored in PostgreSQL alongside the <code>asked</code> monitoring table because they arrive seconds after the LLM finishes answering.",
     "Lượt bấm phản hồi không thể lưu trong PostgreSQL cùng bảng giám sát <code>asked</code> vì chúng tới sau khi mô hình ngôn ngữ đã trả lời xong vài giây."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Roughly one in fifty users clicks feedback buttons, and a fluent wrong answer—like quoting the right number for the wrong family member—often gets a thumbs-up because the user cannot tell it is wrong. Production signals detect silent regressions (such as broken PDFs or poisoned docs) automatically, while opt-in negative feedback is valuable for expanding the golden set.",
   "gtVi": "Thường khoảng năm mươi người mới có một người bấm nút, và một câu trả lời sai mà nghe xuôi tai (như đúng số ngày nhưng nhầm đối tượng) vẫn nhận ngón cái lên vì người hỏi tưởng đúng. Tín hiệu vận hành phát hiện tự động các lỗi âm thầm (PDF mất chữ, tài liệu lạ), còn phản hồi có xin phép chủ yếu hữu ích để bổ sung câu mới cho bộ chuẩn."
  },
  {
   "ch": 9,
   "nguon": "rag-9-4-chi-phi-quy-mo",
   "en": "Your team deploys an exact-match <code>answer_cache</code> keyed by <code>[plain(question), role, day, corpus_version]</code>. After spotting a recurring phrasing issue on leave questions, you improve the <code>SYSTEM</code> prompt in <code>answer.py</code>, redeploy, and test the exact same leave question to verify the fix. The assistant returns the exact old flawed reply even though the new code is running. What happened, and how should you fix the cache?",
   "vi": "Nhóm bạn bật bộ nhớ đệm khớp chính xác <code>answer_cache</code> với khoá gồm <code>[plain(question), role, day, corpus_version]</code>. Sau khi phát hiện một lỗi diễn đạt lặp lại ở câu hỏi nghỉ phép, bạn sửa prompt <code>SYSTEM</code> trong <code>answer.py</code>, triển khai bản mới rồi thử lại đúng câu nghỉ phép đó. Trợ lý vẫn trả ra y hệt câu lỗi cũ dù mã mới đã chạy. Chuyện gì đã xảy ra và cần sửa thiết kế bộ nhớ đệm thế nào?",
   "pa": [
    [
     "<code>SYSTEM</code> was omitted from the cache key, so the re-test hit the stale cached entry; add <code>SYSTEM</code> and pipeline component versions to the key.",
     "Khoá thiếu <code>SYSTEM</code> nên lần thử lại trúng ngay dòng cũ trong bộ nhớ đệm; cần đưa <code>SYSTEM</code> cùng phiên bản các thành phần đường ống vào khoá."
    ],
    [
     "<code>plain(question)</code> strips punctuation, causing the updated prompt to collide with another role's entry in <code>answer_cache</code>.",
     "<code>plain(question)</code> bỏ dấu câu khiến prompt mới bị đụng khoá với dòng lưu sẵn của vai khác trong <code>answer_cache</code>."
    ],
    [
     "Because <code>corpus_version</code> only recalculates after <code>VACUUM FULL</code> runs on <code>passages</code>, any code change stays hidden until nightly maintenance completes.",
     "Vì <code>corpus_version</code> chỉ được tính lại sau khi chạy <code>VACUUM FULL</code> trên bảng <code>passages</code>, mọi thay đổi mã nguồn đều không có tác dụng tới khi bảo trì đêm xong."
    ],
    [
     "Because PostgreSQL holds <code>jsonb</code> columns in shared memory across restarts, you must switch <code>answer_cache</code> to semantic vector similarity matching.",
     "Vì PostgreSQL giữ sẵn cột <code>jsonb</code> trong bộ nhớ chia sẻ qua các lần khởi động lại, bạn phải đổi <code>answer_cache</code> sang so khớp vector theo nghĩa thay cho khoá chính xác."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A cache key must include everything the answer depends on: normalized question, role, date, corpus version, <code>SYSTEM</code> prompt, and model/judge/checker versions. Omitting <code>SYSTEM</code> causes stale answers to mask prompt fixes and wastes debugging time; switching to semantic caching would make things worse by returning wrong answers for near-identical opposite questions.",
   "gtVi": "Khoá của bộ nhớ đệm phải chứa mọi thứ mà câu trả lời phụ thuộc: câu hỏi đã chuẩn hoá, vai, ngày, phiên bản kho, lời dặn <code>SYSTEM</code> và phiên bản mô hình/giám khảo/phép kiểm. Thiếu <code>SYSTEM</code> khiến bộ nhớ đệm che mất chỗ đã sửa và làm bạn mất công gỡ lỗi oan, còn chuyển sang bộ nhớ đệm theo nghĩa lại gây nguy cơ trả lời sai các câu gần giống nhưng trái nghĩa."
  },
  {
   "ch": 9,
   "nguon": "rag-9-5-lab",
   "en": "In <code>night.py</code>, the nightly sync clears finished items from the daytime queue using this pattern:<pre><code>(start,) = db.execute(\"SELECT clock_timestamp()\").fetchone()\n# ... sync(db, readers, store) reads all files and updates passages/pieces ...\ngood = [origin for origin in readers if origin not in problems]\ndb.execute(\n    \"DELETE FROM jobs WHERE origin = ANY(%s) AND wanted &lt; %s\", [good, start]\n)</code></pre>Why does it include <code>AND wanted &lt; start</code> (captured before reading files) instead of deleting all rows matching <code>origin = ANY(%s)</code>?",
   "vi": "Trong <code>night.py</code>, lượt đồng bộ ban đêm dọn các việc đã xử lý khỏi hàng đợi ban ngày bằng đoạn mã:<pre><code>(start,) = db.execute(\"SELECT clock_timestamp()\").fetchone()\n# ... sync(db, readers, store) đọc tất cả tệp và cập nhật passages/pieces ...\ngood = [origin for origin in readers if origin not in problems]\ndb.execute(\n    \"DELETE FROM jobs WHERE origin = ANY(%s) AND wanted &lt; %s\", [good, start]\n)</code></pre>Vì sao câu lệnh phải thêm điều kiện <code>AND wanted &lt; start</code> (lấy mốc trước khi đọc tệp) thay vì xoá mọi dòng khớp <code>origin = ANY(%s)</code>?",
   "pa": [
    [
     "If a file is saved again while the nightly sync runs, its newer <code>wanted</code> stays after <code>start</code> so the job is kept for a worker.",
     "Nếu có người lưu lại tệp ngay khi ca đêm đang chạy, <code>wanted</code> mới sẽ sau <code>start</code> nên việc đó được giữ lại để worker đọc."
    ],
    [
     "Because <code>clock_timestamp()</code> uses UTC while <code>jobs.wanted</code> stores local time, comparing them avoids timezone bugs.",
     "Vì <code>clock_timestamp()</code> dùng UTC còn <code>jobs.wanted</code> lưu giờ địa phương nên so sánh giúp tránh lỗi múi giờ."
    ],
    [
     "Because PostgreSQL refuses to execute <code>DELETE</code> with an <code>ANY(%s)</code> array filter on a primary key unless a <code>timestamptz</code> column is also filtered.",
     "Vì PostgreSQL không cho phép chạy lệnh <code>DELETE</code> có bộ lọc mảng <code>ANY(%s)</code> trên khoá chính nếu thiếu thêm điều kiện lọc theo cột <code>timestamptz</code>."
    ],
    [
     "Because rows with <code>wanted &gt;= start</code> are currently locked by <code>FOR UPDATE SKIP LOCKED</code> and would raise a deadlock exception if deleted.",
     "Vì các dòng có <code>wanted &gt;= start</code> đang bị giữ bởi <code>FOR UPDATE SKIP LOCKED</code> và sẽ gây ra lỗi deadlock nếu lệnh <code>DELETE</code> đụng tới chúng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Capturing <code>start</code> with <code>clock_timestamp()</code> before reading files avoids a classic race condition: if a user edits <code>c.md</code> and calls <code>want()</code> during the nightly run, deleting blindly by <code>origin</code> would erase that pending update until the next night. Both <code>clock_timestamp()</code> and <code>timestamptz</code> compare instants accurately regardless of display timezone.",
   "gtVi": "Ghi mốc <code>start</code> bằng <code>clock_timestamp()</code> trước khi đọc tệp tránh lỗi tranh chấp thời điểm: nếu ai đó sửa tệp và gọi <code>want()</code> ngay khi ca đêm đang chạy, xoá trơn theo <code>origin</code> sẽ làm mất việc mới đó tới tận đêm hôm sau. Cả <code>clock_timestamp()</code> lẫn cột <code>timestamptz</code> đều so sánh theo đúng thời điểm tuyệt đối, không bị lệch múi giờ."
  },
  {
   "ch": 10,
   "nguon": "rag-10-1-chon-du-lieu",
   "en": "To add a 141-article national statute to your RAG assistant, a teammate downloads the top PDF from a third-party legal blog, parses it with your existing reader, and sees exit code 0 with 29 articles inserted. It turns out the PDF was actually a different law that merely cited the target statute on page 1. Which set of practices prevents both misidentified files and silent tampering?",
   "vi": "Để nạp thêm một bộ luật 141 điều vào trợ lý RAG, một đồng nghiệp tải tệp PDF đứng đầu kết quả tìm kiếm từ một trang tư nhân, chạy chương trình đọc có sẵn và thấy thoát mã 0 với 29 điều được nạp. Hoá ra đó là một đạo luật khác chỉ nhắc tới bộ luật cần tìm ở trang đầu. Tập hợp cách làm nào ngăn được cả lỗi nhầm tệp lẫn tệp bị sửa lén?",
   "pa": [
    [
     "Download from official sources, log URL/date/SHA-256 (cross-checking a second official copy), and assert invariants like articles <code>1..141</code>.",
     "Tải từ nguồn chính thức, lưu địa chỉ/ngày/SHA-256 (so thêm nguồn chính thức độc lập), và kiểm bất biến như đủ Điều <code>1..141</code> không thủng."
    ],
    [
     "Run <code>sync.py</code> twice in a row and confirm the second run reports zero new or changed passages, which proves the ingested PDF matches the intended statute.",
     "Chạy <code>sync.py</code> hai lần liên tiếp và xác nhận lần thứ hai báo không có đoạn nào mới hay thay đổi, qua đó chứng minh tệp PDF đã nạp đúng bộ luật cần tìm."
    ],
    [
     "Switch to an 8,192-token embedding model so the reader can ingest the whole PDF without splitting by article numbers, eliminating parser mismatch bugs.",
     "Đổi sang mô hình embedding đọc được 8.192 token để chương trình nạp thẳng cả tệp PDF mà không cần tách theo số điều, loại bỏ lỗi lệch ở bước phân tích."
    ],
    [
     "Skip parser checks and rely on <code>problems()</code> at answer time, which rejects claims drawn from a wrong statute.",
     "Bỏ kiểm bất biến ở bước đọc và dựa vào <code>problems()</code> lúc trả lời để chặn các câu lấy từ luật nhầm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Provenance (official source, cross-check, URL/date/SHA-256) protects against tampered or wrong downloads, and explicit invariants (expecting articles 1 to 141 and contiguous clause numbering) make wrong files fail immediately instead of silently succeeding. Running <code>sync.py</code> twice only proves idempotence, and <code>problems()</code> only verifies that a claim matches whatever text was put into the database.",
   "gtVi": "Kiểm nguồn gốc (tải từ cơ quan ban hành, đối chiếu chéo, lưu địa chỉ/ngày/SHA-256) chặn tệp giả hoặc nhầm, còn kiểm bất biến (đủ Điều 1..141 và đánh số khoản liên tục) giúp phát hiện hỏng ngay thay vì nạp thành công trong im lặng. Chạy <code>sync.py</code> hai lần chỉ kiểm tính luỹ đẳng, còn <code>problems()</code> chỉ đối chiếu với những gì đã lọt vào kho."
  },
  {
   "ch": 10,
   "nguon": "rag-10-2-dung-pipeline",
   "en": "You add 144 articles of a new Social Insurance Law into an existing 297-passage HR RAG corpus. Before calling any paid LLM, you run a free retrieval-regression check on the 64 existing questions: 49 of 64 top-10 candidate lists changed (177 of 640 slots now come from the new law), but <code>lost</code> is 0 (still 50/55 hits in top 10, with 31 instead of 32 at rank 1). Can you skip <code>evaluate.py</code> and deploy straight to production?",
   "vi": "Bạn nạp thêm 144 điều của Luật Bảo hiểm xã hội vào kho RAG nhân sự vốn có 297 quy định. Trước khi gọi LLM tốn phí, bạn chạy kiểm hồi quy khâu tìm miễn phí trên 64 câu hỏi cũ: 49 trên 64 danh sách 10 ứng viên đã thay đổi (177 trên 640 vị trí giờ thuộc luật mới), nhưng <code>lost</code> bằng 0 (vẫn 50/55 trúng trong top 10, hạng nhất từ 32 xuống 31). Bạn có thể bỏ qua <code>evaluate.py</code> và phát hành luôn không?",
   "pa": [
    [
     "No — zero <code>lost</code> only checks retrieval; 49 lists now have new neighbor passages, so the judge and answer LLM could still regress on old questions.",
     "Không — <code>lost</code> bằng 0 mới kiểm khâu tìm; 49 danh sách giờ có hàng xóm mới nên giám khảo và mô hình trả lời vẫn có thể hồi quy câu cũ."
    ],
    [
     "Yes — whenever <code>lost</code> is 0 on the top-10 candidate lists, the downstream reranker and answer model are guaranteed to give identical answers on old questions.",
     "Có — hễ <code>lost</code> bằng 0 trên danh sách 10 ứng viên thì giám khảo và mô hình trả lời phía sau chắc chắn chọn đúng nguồn cũ và ra câu trả lời y hệt cho câu cũ."
    ],
    [
     "No — because over half of the candidate lists changed, you must move the new law into a separate database and assistant so old candidate lists never change.",
     "Không — vì hơn một nửa danh sách ứng viên bị đổi, bạn bắt buộc phải tách luật mới sang cơ sở dữ liệu và trợ lý riêng để danh sách ứng viên cũ không đổi."
    ],
    [
     "Yes — unless the count of <code>pushed</code> questions (dropping 3 or more ranks) exceeds 10% of the corpus, in which case <code>night.py</code> automatically rolls back the sync.",
     "Có — trừ khi số câu <code>pushed</code> (tụt từ 3 hạng trở lên) vượt quá 10% tổng số quy định, khi đó <code>night.py</code> sẽ tự động huỷ lượt nạp mới."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The free candidate-list check is a fast early filter, not a full end-to-end guarantee: changing 177 out of 640 neighbor slots alters what the LLM judge and answer generator read (including ambiguous hits like two different Article 45s). You should still run <code>evaluate.py</code> against the previous baseline—and also remember to update <code>night.py</code>'s source list—rather than splitting topics into separate assistants.",
   "gtVi": "Kiểm danh sách ứng viên là bước lọc nhanh miễn phí chứ chưa thay được kiểm đầu-cuối: 177 trên 640 vị trí hàng xóm đổi khác sẽ làm thay đổi ngữ cảnh đưa cho giám khảo và mô hình trả lời (chưa kể đụng số điều như hai Điều 45). Bạn vẫn phải chạy <code>evaluate.py</code> so với mốc cũ — và nhớ cập nhật danh sách nguồn của <code>night.py</code> — thay vì tách chủ đề thành hai trợ lý riêng."
  },
  {
   "ch": 10,
   "nguon": "rag-10-3-danh-gia",
   "en": "In small-to-big retrieval, <code>expand()</code> tries to expand each chosen article to all of its chunks without exceeding a total budget of <code>most</code> chunks. What does this snippet print?<pre><code>from collections import defaultdict\n\ndef expand(rows, all_parts, most=8):\n    chosen = defaultdict(list)\n    for doc_id, part in rows:\n        chosen[doc_id].append((doc_id, part))\n    room = most - len(rows)\n    result = []\n    for doc_id, found in chosen.items():\n        more = len(all_parts[doc_id]) - len(found)\n        if more &lt;= room:\n            room -= more\n            found = all_parts[doc_id]\n        result += found\n    return result\n\nall_parts = {\n    \"A\": [(\"A\", i) for i in range(1, 6)],\n    \"B\": [(\"B\", i) for i in range(1, 7)],\n}\nprint(expand([(\"A\", 2), (\"B\", 1)], all_parts, most=8))</code></pre>",
   "vi": "Trong tìm kiếm small-to-big, hàm <code>expand()</code> cố gắng mở rộng mỗi điều luật được chọn thành đủ các mẩu của nó mà không vượt quá ngân sách <code>most</code> mẩu. Đoạn mã sau in ra gì?<pre><code>from collections import defaultdict\n\ndef expand(rows, all_parts, most=8):\n    chosen = defaultdict(list)\n    for doc_id, part in rows:\n        chosen[doc_id].append((doc_id, part))\n    room = most - len(rows)\n    result = []\n    for doc_id, found in chosen.items():\n        more = len(all_parts[doc_id]) - len(found)\n        if more &lt;= room:\n            room -= more\n            found = all_parts[doc_id]\n        result += found\n    return result\n\nall_parts = {\n    \"A\": [(\"A\", i) for i in range(1, 6)],\n    \"B\": [(\"B\", i) for i in range(1, 7)],\n}\nprint(expand([(\"A\", 2), (\"B\", 1)], all_parts, most=8))</code></pre>",
   "pa": [
    [
     "<code>[('A', 1), ('A', 2), ('A', 3), ('A', 4), ('A', 5), ('B', 1)]</code>",
     "<code>[('A', 1), ('A', 2), ('A', 3), ('A', 4), ('A', 5), ('B', 1)]</code>"
    ],
    [
     "<code>[('A', 1), ('A', 2), ('A', 3), ('A', 4), ('A', 5), ('B', 1), ('B', 2), ('B', 3)]</code>",
     "<code>[('A', 1), ('A', 2), ('A', 3), ('A', 4), ('A', 5), ('B', 1), ('B', 2), ('B', 3)]</code>"
    ],
    [
     "<code>[('A', 1), ('A', 2), ('A', 3), ('A', 4), ('A', 5)]</code>",
     "<code>[('A', 1), ('A', 2), ('A', 3), ('A', 4), ('A', 5)]</code>"
    ],
    [
     "<code>[('A', 2), ('B', 1)]</code>",
     "<code>[('A', 2), ('B', 1)]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Initially <code>room = 8 - 2 = 6</code>. Article <code>A</code> needs <code>more = 5 - 1 = 4 &lt;= 6</code>, so <code>A</code> expands to all 5 chunks and <code>room</code> drops to <code>2</code>. Article <code>B</code> needs <code>more = 6 - 1 = 5 &gt; 2</code>, so it does not expand—it gracefully keeps its originally chosen chunk <code>('B', 1)</code> rather than truncating partway or dropping <code>B</code> altogether.",
   "gtVi": "Ban đầu <code>room = 8 - 2 = 6</code>. Điều <code>A</code> cần thêm <code>more = 5 - 1 = 4 &lt;= 6</code> nên được mở rộng đủ 5 mẩu và <code>room</code> còn <code>2</code>. Điều <code>B</code> cần thêm <code>more = 6 - 1 = 5 &gt; 2</code> nên không mở rộng mà giữ lại đúng mẩu ban đầu <code>('B', 1)</code>, không cắt dở dang thành 3 mẩu và cũng không vứt mất <code>B</code>."
  },
  {
   "ch": 10,
   "nguon": "rag-10-4-tong-ket",
   "en": "At the end of a five-day RAG project, you open your 10-question locked set once: 2 unanswerable questions were both refused, and 6 of 8 answerable questions were graded correct by you. A teammate wants to write \"100% refusal accuracy, 75% answer accuracy\" at the top of <code>README.md</code>. Following the reporting rules from Lesson 10.4 (<code>readme_line.py</code>), how should you report these results?",
   "vi": "Cuối dự án RAG năm ngày, bạn mở bộ 10 câu khoá một lần: 2 trên 2 câu không có đáp án đều được từ chối đúng, và 6 trên 8 câu có đáp án được chính bạn chấm đúng. Một đồng nghiệp muốn ghi ngay đầu <code>README.md</code> là \"100% từ chối đúng, 75% trả lời đúng\". Theo kỷ luật báo cáo của Bài 10.4 (<code>readme_line.py</code>), bạn nên trình bày thế nào?",
   "pa": [
    [
     "Report raw counts, the grader, and the 95% Wilson CI for <code>6 of 8</code> (41%–93%), omit any percentage for <code>2 of 2</code>, and list known gaps and untested cases.",
     "Ghi số gốc, người chấm và khoảng tin cậy Wilson 95% cho <code>6/8</code> (41%–93%), bỏ phần trăm cho <code>2/2</code>, kèm rõ các lỗ hổng và phần chưa thử."
    ],
    [
     "Publish \"100% refusal, 75% accuracy\" in the header and add a footnote noting the PostgreSQL and embedding versions.",
     "Ghi thẳng \"100% từ chối, 75% chính xác\" ở đầu trang kèm ghi chú chân trang về phiên bản PostgreSQL và embedding."
    ],
    [
     "Run the same 10 locked questions three times and pool the 30 outcomes so the sample size is large enough to report tight percentages with narrow intervals.",
     "Chạy lại đúng 10 câu khoá đó ba lần rồi gộp thành 30 kết quả để cỡ mẫu đủ lớn, từ đó báo cáo phần trăm gọn đẹp với khoảng tin cậy hẹp hơn."
    ],
    [
     "Move 6 practice questions into the locked set to reach 14 answerable questions before computing percentages, and omit the 2 refusal cases from the README.",
     "Chuyển thêm 6 câu từ phần tập sang phần khoá cho đủ 14 câu có đáp án trước khi tính phần trăm, đồng thời bỏ qua 2 câu từ chối trong README."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Percentages on tiny samples hide huge uncertainty: with <code>n = 2</code> (under 5), <code>readme_line.py</code> refuses to print a percentage at all, and with <code>6 of 8</code> the 95% Wilson interval spans 41% to 93%. Naming who graded, noting open date/gaps, and stating what was not tested builds credibility—whereas repeating the same 10 questions or mixing practice questions into locked data invalidates the statistics.",
   "gtVi": "Phần trăm trên mẫu quá nhỏ che giấu độ bất định rất lớn: với <code>n = 2</code> (dưới 5), <code>readme_line.py</code> không đưa ra phần trăm nào, còn <code>6 trên 8</code> có khoảng Wilson 95% trải rộng từ 41% tới 93%. Ghi rõ người chấm, lỗ hổng và điều chưa thử mới tạo độ tin cậy; ngược lại chạy lặp cùng 10 câu hay trộn câu tập vào phần khoá đều làm hỏng phép đo."
  },
  {
   "ch": 11,
   "nguon": "rag-11-1-quyen-xem",
   "en": "Your backend connects to PostgreSQL as <code>saomai_web</code> (<code>LOGIN NOINHERIT</code>, owning no tables, holding no direct grants, and granted membership only in read-only <code>saomai_ask</code>) and executes queries inside <code>asking_as(db, role)</code>:<pre><code>-- Policy on passages for saomai_ask (SELECT only):\n-- USING (access IN ('moi-nguoi', current_setting('saomai.role', true)))\nSET LOCAL ROLE saomai_ask;\nSELECT set_config('saomai.role', %s, true);</code></pre>A developer claims that because Row Level Security is enforced by PostgreSQL, it is now safe to interpolate user search filters with Python f-strings. What does this RLS design actually protect against, and what can SQL injection still break?",
   "vi": "Backend kết nối PostgreSQL bằng vai <code>saomai_web</code> (<code>LOGIN NOINHERIT</code>, không sở hữu bảng nào, không có quyền trực tiếp và chỉ là thành viên của vai chỉ đọc <code>saomai_ask</code>) rồi chạy truy vấn bên trong <code>asking_as(db, role)</code>:<pre><code>-- Policy trên passages cho saomai_ask (chỉ SELECT):\n-- USING (access IN ('moi-nguoi', current_setting('saomai.role', true)))\nSET LOCAL ROLE saomai_ask;\nSELECT set_config('saomai.role', %s, true);</code></pre>Một lập trình viên cho rằng đã có Row Level Security ở PostgreSQL nên có thể ghép thẳng bộ lọc của người dùng vào SQL bằng f-string. Thiết kế RLS này thật sự bảo vệ được gì, và lỗi SQL injection vẫn phá được gì?",
   "pa": [
    [
     "It stops forgotten <code>WHERE access</code> filters and writes, and <code>RESET ROLE</code> gains no access, yet SQL injection can still call <code>set_config('saomai.role', 'nhan-su', true)</code>.",
     "Nó chặn quên <code>WHERE access</code> lẫn ghi/xoá và <code>RESET ROLE</code> không đem lại thêm quyền, nhưng SQL injection vẫn gọi được <code>set_config('saomai.role', 'nhan-su', true)</code>."
    ],
    [
     "Because <code>saomai_ask</code> is a <code>NOLOGIN</code> role with RLS enabled, PostgreSQL blocks calling <code>set_config('saomai.role', ...)</code> twice in one transaction, making f-strings safe.",
     "Vì <code>saomai_ask</code> là vai <code>NOLOGIN</code> có bật RLS, PostgreSQL cấm gọi <code>set_config('saomai.role', ...)</code> lần thứ hai trong cùng giao dịch nên f-string là an toàn."
    ],
    [
     "<code>RESET ROLE</code> inside <code>asking_as()</code> restores table-owner rights on <code>saomai_web</code>, letting an attacker bypass RLS policies and run <code>DROP TABLE</code>.",
     "<code>RESET ROLE</code> trong <code>asking_as()</code> trả lại quyền chủ bảng của <code>saomai_web</code>, giúp kẻ tấn công bỏ qua RLS và chạy thẳng <code>DROP TABLE</code> trên <code>passages</code>."
    ],
    [
     "PostgreSQL RLS applies only to <code>passages</code> and cannot evaluate subqueries on <code>pieces</code>, so SQL injection reads <code>pieces</code> directly without touching <code>saomai.role</code>.",
     "RLS của PostgreSQL chỉ áp dụng được cho <code>passages</code> chứ không chạy được truy vấn con trên <code>pieces</code>, nên SQL injection đọc thẳng <code>pieces</code> mà không cần đụng <code>saomai.role</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Using a non-owner <code>NOINHERIT</code> login role (<code>saomai_web</code>) that is a member only of read-only <code>saomai_ask</code> ensures forgotten <code>WHERE access</code> filters and write attempts fail; running <code>RESET ROLE</code> succeeds syntactically but returns to <code>saomai_web</code>, which holds no direct table grants and gains no extra access. Still, RLS relies on the session variable <code>saomai.role</code>, which injected SQL can overwrite via <code>set_config()</code>—so parameterized queries remain mandatory for every user value.",
   "gtVi": "Dùng vai đăng nhập <code>NOINHERIT</code> không sở hữu bảng, không có quyền trực tiếp và chỉ là thành viên của vai chỉ đọc <code>saomai_ask</code> giúp chặn lỗi quên lọc quyền và mọi lệnh ghi/xoá; lệnh <code>RESET ROLE</code> dù chạy được cũng chỉ đưa về <code>saomai_web</code> vốn không có quyền gì trên bảng nên không đem lại thêm quyền. Tuy nhiên RLS vẫn đọc biến phiên <code>saomai.role</code> nên kẻ chèn được SQL có thể tự gọi <code>set_config()</code> để nâng vai sang nhân sự; vì thế mọi giá trị đầu vào vẫn bắt buộc truyền qua tham số."
  },
  {
   "ch": 11,
   "nguon": "rag-11-2-tai-lieu-cai-lenh",
   "en": "In <code>released.py</code>, approved file hashes are loaded from an append-only <code>released.csv</code> log like this:<pre><code>def known(rows: list[tuple[str, str]]) -&gt; dict[str, str]:\n    # rows = [(path, sha256), ...] in chronological approval order\n    return {name: sha for name, sha in rows}</code></pre><code>handbook/leave.md</code> was approved at version <code>v1</code> (hash <code>h1</code>) and later updated and approved at <code>v2</code> (hash <code>h2</code>). An attacker with write access to <code>handbook/</code> overwrites <code>leave.md</code> with the old <code>v1</code> file without editing <code>released.csv</code>. What happens on sync, and why would storing a <code>set</code> of all historical hashes per file weaken security?",
   "vi": "Trong <code>released.py</code>, danh sách mã băm tệp đã duyệt được nạp từ tệp <code>released.csv</code> chỉ ghi thêm theo thứ tự thời gian:<pre><code>def known(rows: list[tuple[str, str]]) -&gt; dict[str, str]:\n    # rows = [(path, sha256), ...] theo thứ tự duyệt từ cũ tới mới\n    return {name: sha for name, sha in rows}</code></pre>Tệp <code>handbook/leave.md</code> từng được duyệt ở bản <code>v1</code> (mã <code>h1</code>), sau đó cập nhật và duyệt bản <code>v2</code> (mã <code>h2</code>). Kẻ xấu có quyền ghi thư mục <code>handbook/</code> chép đè bản <code>v1</code> cũ vào mà không đụng tới <code>released.csv</code>. Chuyện gì xảy ra khi đồng bộ, và vì sao đổi sang lưu một <code>set</code> gồm mọi mã băm lịch sử của từng tệp lại tạo lỗ hổng?",
   "pa": [
    [
     "Sync rejects <code>v1</code> because the dict keeps only the latest hash <code>h2</code>; a <code>set</code> of past hashes would allow silent rollback attacks to superseded rules.",
     "Đồng bộ chặn <code>v1</code> vì dict chỉ giữ mã mới nhất <code>h2</code>; lưu <code>set</code> mã cũ sẽ mở cửa cho đòn hạ cấp lén đưa quy định cũ quay lại."
    ],
    [
     "Sync accepts <code>v1</code> because <code>h1</code> was previously approved by two people, so you must also compare the file's OS modification time against <code>released.csv</code>.",
     "Đồng bộ chấp nhận <code>v1</code> vì <code>h1</code> từng được hai người duyệt, nên bạn buộc phải so thêm dấu thời gian sửa tệp của hệ điều hành với ngày duyệt trong <code>released.csv</code>."
    ],
    [
     "Storing a <code>set</code> of past hashes is preferable in production because it lets <code>night.py</code> automatically roll back to <code>v1</code> whenever <code>v2</code> fails markdown parsing.",
     "Lưu một <code>set</code> các mã băm cũ tốt hơn ở production vì nó cho phép <code>night.py</code> tự động quay về <code>v1</code> mỗi khi bản <code>v2</code> gặp lỗi cú pháp markdown."
    ],
    [
     "Sync rejects <code>v1</code> only because the dict comprehension raises <code>KeyError</code> when a file appears twice.",
     "Đồng bộ chặn <code>v1</code> chỉ vì biểu thức tạo dict ném lỗi <code>KeyError</code> khi một tệp xuất hiện hai lần."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because later entries overwrite earlier ones in a Python dict comprehension, <code>known()</code> retains only the most recent approved SHA-256 hash (<code>h2</code>). Accepting any historical hash in a <code>set</code> would let someone with folder access silently roll a policy back to an obsolete or looser version; if a real rollback is ever needed, it must go through four-eyes approval again.",
   "gtVi": "Trong biểu thức tạo dict của Python, dòng sau ghi đè dòng trước nên <code>known()</code> chỉ giữ đúng mã SHA-256 của lần duyệt cuối cùng (<code>h2</code>). Nếu chấp nhận mọi mã cũ trong một <code>set</code>, kẻ có quyền ghi thư mục có thể âm thầm hạ cấp quy định về bản cũ có lợi cho mình mà không cần người thứ hai duyệt lại."
  },
  {
   "ch": 11,
   "nguon": "rag-11-3-du-lieu-ca-nhan",
   "en": "Your internal HR RAG assistant indexes employee disciplinary records alongside public handbooks, calls an external LLM API, and caches embeddings in <code>index/cache.db</code> (keyed by SHA-256 hash, storing only 384-float vectors and no text). Preparing a staging environment and a privacy checklist under Vietnam's Personal Data Protection Law (91/2025/QH15) and Decree 356/2025/ND-CP, which TWO practices properly protect personal data and support compliance? (Choose TWO)",
   "vi": "Trợ lý nhân sự nội bộ của bạn đánh index biên bản kỷ luật cùng sổ tay chung, gọi API LLM bên ngoài, và lưu đệm vector trong <code>index/cache.db</code> (khoá là mã băm SHA-256, chỉ lưu 384 số thực chứ không lưu chữ). Khi dựng môi trường staging và lập danh sách tuân thủ Luật Bảo vệ dữ liệu cá nhân (91/2025/QH15) cùng Nghị định 356/2025/NĐ-CP, HAI cách làm nào đúng nguyên tắc bảo vệ dữ liệu cá nhân và hỗ trợ tuân thủ quy định? (Chọn HAI)",
   "pa": [
    [
     "Apply the same access controls and deletion scope to <code>cache.db</code> and vectors as raw text, and seed staging with synthetic data instead of production vectors.",
     "Áp cùng mức bảo vệ và phạm vi xoá cho <code>cache.db</code> và tệp vector như văn bản gốc, và nạp dữ liệu giả cho staging thay vì chép vector thật."
    ],
    [
     "Verify the LLM provider's deletion process upfront, and support replying within 2 working days and deleting within 20 calendar days (30 with a third party).",
     "Hỏi rõ cách xoá của nhà cung cấp LLM từ trước, đồng thời bảo đảm phản hồi trong 2 ngày làm việc và xoá trong 20 ngày dương lịch (30 ngày nếu có bên thứ ba)."
    ],
    [
     "Bundle <code>index/cache.db</code> inside the shared CI Docker image to speed up test runs, because SHA-256 keys make it impossible to infer employee names from vectors.",
     "Đóng gói sẵn <code>index/cache.db</code> vào ảnh Docker dùng chung cho CI để chạy test nhanh hơn, vì khoá SHA-256 khiến không thể suy ngược ra tên nhân viên từ vector."
    ],
    [
     "Keep departed employees' disciplinary vectors indefinitely until they file a formal request, because the law never requires removing employee data when a contract ends.",
     "Giữ vô thời hạn vector hồ sơ kỷ luật của nhân viên đã nghỉ việc cho tới khi họ gửi đơn yêu cầu, vì luật không quy định xoá dữ liệu người lao động khi chấm dứt hợp đồng."
    ],
    [
     "Store raw employee questions (including pregnancy or medical questions) alongside user IDs in <code>asked</code> for one year so HR can audit sensitive inquiries.",
     "Lưu nguyên văn câu hỏi của nhân viên (kể cả câu về thai sản hay sức khoẻ) kèm mã nhân viên trong bảng <code>asked</code> suốt một năm để phòng nhân sự đối soát."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Embedding inversion experiments show that 384-float vectors still leak employee names and locations when tested against a roster, so <code>cache.db</code> and vector exports are personal data and must never be copied into staging or Docker images. Checking the LLM provider's deletion workflow upfront helps meet the tight statutory timelines under Law 91/2025/QH15 and Decree 356/2025/ND-CP (2 working days to respond; 20 or 30 calendar days to delete), which also require deleting employee data on contract termination unless an exception applies, while health-related questions are sensitive personal data that must not be logged with user IDs.",
   "gtVi": "Thí nghiệm đoán ngược vector cho thấy 384 con số vẫn để lộ tên và nơi làm việc khi dò theo danh sách nhân viên, nên <code>cache.db</code> và tệp vector vẫn là dữ liệu cá nhân, không được chép sang staging hay ảnh Docker. Hỏi rõ cách xoá của nhà cung cấp LLM từ trước giúp đáp ứng kịp thời hạn luật định trong Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP (2 ngày làm việc để phản hồi; 20 hoặc 30 ngày dương lịch để xoá), đồng thời luật quy định xoá dữ liệu người lao động khi chấm dứt hợp đồng trừ trường hợp ngoại lệ, còn câu hỏi sức khoẻ là dữ liệu nhạy cảm không được lưu kèm danh tính."
  },
  {
   "ch": 11,
   "nguon": "rag-11-4-lab",
   "en": "Your production wrapper in <code>safe.py</code> handles requests like this:<pre><code>def reply(self, question: str, day: date, role: str) -&gt; Reply:\n    with asking_as(self.db, role):  # opens DB transaction with SET LOCAL ROLE\n        reply = self.assistant.reply(question, day, role)  # search -&gt; LLM judge -&gt; labels -&gt; LLM answer\n    answer = without_contacts(reply.answer, reply.sources)\n    return warned(replace(reply, answer=answer), day)</code></pre>It runs fine at 40 queries/day, but when 500 concurrent employees use a 20-connection PostgreSQL pool, requests time out waiting for a DB connection even though PostgreSQL CPU is under 5%. What is the root cause and proper fix?",
   "vi": "Lớp bọc chạy thật trong <code>safe.py</code> xử lý yêu cầu như sau:<pre><code>def reply(self, question: str, day: date, role: str) -&gt; Reply:\n    with asking_as(self.db, role):  # mở giao dịch DB cùng SET LOCAL ROLE\n        reply = self.assistant.reply(question, day, role)  # tìm -&gt; LLM giám khảo -&gt; lấy nhãn -&gt; LLM trả lời\n    answer = without_contacts(reply.answer, reply.sources)\n    return warned(replace(reply, answer=answer), day)</code></pre>Mã chạy êm ở mức 40 câu/ngày, nhưng khi 500 nhân viên hỏi đồng thời qua connection pool 20 kết nối tới PostgreSQL, các yêu cầu bắt đầu timeout chờ kết nối dù CPU của PostgreSQL dưới 5%. Nguyên nhân gốc và cách sửa đúng là gì?",
   "pa": [
    [
     "<code>asking_as()</code> holds a pooled DB transaction open during multi-second LLM calls; narrow it to wrap only the two fast DB reads (retrieval and <code>labels()</code>).",
     "<code>asking_as()</code> giữ mở giao dịch pool suốt nhiều giây chờ API LLM; hãy thu hẹp nó lại để chỉ bọc hai bước đọc DB nhanh (tìm kiếm và <code>labels()</code>)."
    ],
    [
     "<code>SET LOCAL ROLE</code> takes an exclusive write lock on <code>passages</code>; switch to session-level <code>SET ROLE</code> outside a transaction.",
     "<code>SET LOCAL ROLE</code> giữ khoá ghi độc quyền trên <code>passages</code>; hãy đổi sang <code>SET ROLE</code> cấp phiên ngoài giao dịch."
    ],
    [
     "Running <code>without_contacts()</code> outside the <code>with</code> block leaves PostgreSQL transactions in an idle-in-transaction state until regex scanning completes.",
     "Chạy <code>without_contacts()</code> bên ngoài khối <code>with</code> khiến giao dịch PostgreSQL kẹt ở trạng thái idle-in-transaction cho tới khi quét regex trên các nguồn xong."
    ],
    [
     "Row Level Security re-evaluates its policy on every generated output token from the LLM, so disable RLS under high concurrency and move role checks to the prompt.",
     "Row Level Security đánh giá lại policy trên từng token đầu ra của mô hình ngôn ngữ, nên cần tắt RLS khi tải cao và chuyển việc kiểm quyền vào system prompt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Holding a database transaction open across multi-second network I/O (LLM judge + answer generation) starves a 20-connection pool almost immediately under high concurrency while leaving DB CPU idle. Scoping <code>asking_as()</code> tightly around the fast SQL queries keeps RLS intact without exhausting connections; switching to session-level <code>SET ROLE</code> would introduce cross-user role leakage on the pool.",
   "gtVi": "Giữ mở giao dịch cơ sở dữ liệu xuyên qua các lời gọi mạng tới LLM kéo dài nhiều giây làm cạn sạch pool 20 kết nối ngay khi đông người dùng, dù CPU của PostgreSQL gần như rảnh. Đặt <code>asking_as()</code> bọc sát hai câu đọc SQL nhanh vẫn giữ trọn RLS mà không nghẽn kết nối; còn đổi sang <code>SET ROLE</code> cấp phiên sẽ gây rò rỉ vai giữa các người dùng trên pool."
  },
  {
   "ch": 12,
   "nguon": "rag-12-1-viet-lai-cau-hoi",
   "en": "In a multi-turn HR chat (<code>before = \"How much is probation pay?\"</code>, <code>last = \"What is the maximum duration?\"</code>), your query-rewriting LLM occasionally outputs awkward wording or pushes the right article from rank 2 down to rank 5 on follow-up turns. How should the RAG pipeline use query rewriting so a clumsy rewrite does not ruin the answer?",
   "vi": "Trong một cuộc trò chuyện nhân sự nhiều lượt (<code>before = \"Lương thử việc được bao nhiêu?\"</code>, <code>last = \"Tối đa kéo dài bao lâu?\"</code>), mô hình viết lại câu hỏi thỉnh thoảng tạo ra câu lủng củng hoặc đẩy đúng điều luật từ hạng 2 xuống hạng 5. Đường ống RAG nên dùng bước viết lại câu hỏi thế nào để một lần viết lại dở không làm hỏng câu trả lời?",
   "pa": [
    [
     "Use the rewrite only for retrieval (fused with original-query hits), pass original plus previous questions to judge and answer, and skip standalone turns.",
     "Chỉ dùng câu viết lại để tìm (ghép hạng với câu gốc), đưa câu gốc kèm câu trước cho giám khảo và trả lời, và bỏ qua câu đứng độc lập."
    ],
    [
     "Replace the user's question with the rewrite across search, reranker, and answer so every stage sees one wording.",
     "Thay hẳn câu gốc bằng câu viết lại xuyên suốt khâu tìm, giám khảo và trả lời để mọi bước thấy cùng cách diễn đạt."
    ],
    [
     "Always concatenate the previous question in front of the latest question instead of calling a rewriter, because concatenation preserves context even across topic shifts.",
     "Luôn dán thẳng câu hỏi trước vào đầu câu hỏi mới thay vì gọi mô hình viết lại, vì cách dán câu vẫn giữ đúng ngữ cảnh ngay cả khi người dùng đổi sang chủ đề khác."
    ],
    [
     "Ask the LLM to generate three rewrites for every single question (including standalone ones) and send all retrieved chunks straight to the answer model without a judge.",
     "Nhờ mô hình viết ba biến thể cho mọi câu hỏi (kể cả câu đã đứng một mình được) rồi gửi toàn bộ các đoạn tìm được thẳng tới mô hình trả lời mà không cần giám khảo."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A rewriter only exists to recover missing keywords for retrieval; passing a garbled rewrite to the judge and answer model can distort what the employee actually asked. Fusing rewritten and original search results protects against bad rewrites, skipping standalone questions saves latency/cost, and blind concatenation fails whenever the user changes topics (like jumping from annual leave to meal allowances).",
   "gtVi": "Câu viết lại chỉ có nhiệm vụ lấy lại từ khoá còn thiếu cho khâu tìm; nếu thay vào lời hỏi cho giám khảo và mô hình trả lời thì một câu viết lại lủng củng sẽ làm sai ý người hỏi. Ghép hạng với câu gốc giúp giảm rủi ro viết lại dở, bỏ qua câu đứng độc lập giúp tiết kiệm thời gian, còn dán thẳng câu cũ sẽ hỏng ngay khi người dùng đổi chủ đề."
  },
  {
   "ch": 12,
   "nguon": "rag-12-2-cau-hoi-nhieu-buoc",
   "en": "A developer demos an agentic search loop on 5 two-part HR questions. The loop makes up to 4 LLM calls per question, gathers an average of 7 passages, and finds 6 of 10 required rules—beating the existing single-shot RAG (<code>k = 5</code>, 4.4 passages average, 5 of 10 rules). Before shipping the loop to production, what is the most important evaluation step to run first?",
   "vi": "Một lập trình viên trình diễn vòng lặp tìm kiếm kiểu agent trên 5 câu hỏi đôi về nhân sự. Vòng lặp gọi LLM tối đa 4 lượt mỗi câu, gom trung bình 7 đoạn và tìm được 6 trên 10 quy định cần thiết — hơn hệ RAG tìm một lần hiện tại (<code>k = 5</code>, trung bình 4,4 đoạn, 5 trên 10 quy định). Trước khi đưa vòng lặp này lên production, bước đánh giá quan trọng nhất cần làm trước là gì?",
   "pa": [
    [
     "Test on a larger set against a fair cheap baseline fetching similar passage counts (like single-shot <code>k = 8</code>), and inspect loop queries and latency.",
     "Đo trên tập lớn hơn so với mốc rẻ lấy số đoạn tương đương (như tìm một lần <code>k = 8</code>), đồng thời đọc câu tìm của vòng lặp và độ trễ."
    ],
    [
     "Remove the 4-step cap (<code>most = 4</code>) so the agent can keep issuing searches until it reaches 10 of 10 rules, then re-score accuracy on the same 5 demo questions.",
     "Bỏ giới hạn 4 lượt (<code>most = 4</code>) để agent được tìm tiếp tới khi gom đủ 10 trên 10 quy định, rồi chấm lại độ chính xác trên đúng 5 câu trình diễn đó."
    ],
    [
     "Expose <code>role</code> and <code>as_of</code> as tool arguments controlled by the LLM so the agent can dynamically select which department rules and effective dates to query.",
     "Mở thêm tham số <code>role</code> và <code>as_of</code> vào công cụ tìm để mô hình tự chọn xem nên lọc quy định của phòng ban nào và ngày hiệu lực nào."
    ],
    [
     "Write custom regex split rules matching exact phrases from those 5 demo questions (like \"both ... and ...\") to prove deterministic splitting beats the agentic loop.",
     "Viết thêm quy tắc regex tách câu bám đúng cụm từ của 5 câu trình diễn đó (như \"vừa ... vừa\") để chứng minh cách tách theo luật thắng vòng lặp agent."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A method that retrieves more passages naturally hits more rules, so comparing a 7-passage loop against a 5-passage single-shot baseline is unfair—in Lesson 12.2, simply bumping single-shot to <code>k = 8</code> matched the 16-call loop at zero extra LLM cost. Reading the loop's queries also reveals whether the LLM searches what it remembers rather than corpus terms, while exposing <code>role</code>/<code>as_of</code> to the LLM breaks security and overfitting regexes to 5 demo questions proves nothing.",
   "gtVi": "Cách nào lấy nhiều đoạn hơn thì vốn dễ trúng nhiều quy định hơn, nên so vòng lặp 7 đoạn với mốc tìm một lần 5 đoạn là không công bằng — ở Bài 12.2 chỉ cần tăng tìm một lần lên <code>k = 8</code> đã bằng vòng lặp tốn 16 lần gọi LLM. Đọc các bước tìm còn giúp thấy mô hình có tự tìm theo trí nhớ hay không, còn giao <code>role</code>/<code>as_of</code> cho mô hình là lỗ hổng bảo mật và viết regex khớp đúng 5 câu mẫu là lỗi quá khớp."
  },
  {
   "ch": 12,
   "nguon": "rag-12-3-ngu-canh-cho-doan",
   "en": "In your 300-rule HR corpus, 68 articles explicitly cite another article (such as \"as specified in Article 46\"), and 9 of 55 golden-set questions need two sources—usually a handbook rule and the matching labor-code article that hybrid search already retrieves together. A vendor pitches rebuilding the store as a full GraphRAG knowledge graph with LLM entity extraction. What is the most pragmatic engineering response?",
   "vi": "Trong kho 300 quy định nhân sự, có 68 điều luật nhắc rõ tới điều khác (như \"theo quy định tại Điều 46\"), và 9 trên 55 câu trong bộ chuẩn cần hai nguồn — đa số là sổ tay cùng điều luật tương ứng vốn đã được tìm kiếm lai lấy ra cùng nhau. Một nhà cung cấp chào mời dựng lại toàn bộ kho thành đồ thị tri thức (GraphRAG) có bước trích xuất thực thể bằng LLM. Phản hồi kỹ thuật thực tế nhất là gì?",
   "pa": [
    [
     "Count real questions failing on multi-hop links first; for explicit article citations, a regex-filled <code>refers_to</code> table with a SQL <code>JOIN</code> is usually enough.",
     "Đếm số câu hỏng thật vì thiếu mối nối trước; với dẫn chiếu điều luật rõ ràng, bảng <code>refers_to</code> điền bằng regex kèm <code>JOIN</code> thường đã đủ."
    ],
    [
     "Adopt the full knowledge graph immediately because 68 cross-referencing articles prove vector and keyword search cannot retrieve related handbook and statute passages together.",
     "Chuyển sang đồ thị tri thức toàn phần ngay vì 68 điều có tham chiếu chéo chứng tỏ tìm bằng vector và từ khoá không thể lấy cùng lúc sổ tay và điều luật liên quan."
    ],
    [
     "Only build a knowledge graph past 50,000 tokens, since its main job is replacing prompt caching for large corpora.",
     "Chỉ xây đồ thị tri thức khi kho vượt 50.000 token vì công dụng chính của nó là thay thế prompt caching."
    ],
    [
     "Avoid following cross-references altogether because adding a <code>JOIN</code> on <code>refers_to</code> bypasses PostgreSQL Row Level Security and leaks restricted passages.",
     "Tránh lần theo mọi tham chiếu chéo vì thêm phép <code>JOIN</code> trên bảng <code>refers_to</code> sẽ vượt qua Row Level Security của PostgreSQL và làm lộ các đoạn kín."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Knowledge graphs pay off when users genuinely ask relationship-heavy queries (like \"which contracts from suppliers in Hue expire before the audit?\"), not merely because articles cite each other. Counting real failures first avoids building a bridge with no river, and a simple <code>refers_to</code> table joined against RLS-protected <code>passages</code> handles explicit legal citations cheaply and safely.",
   "gtVi": "Đồ thị tri thức chỉ đáng tiền khi chính câu hỏi xoay quanh các mối nối phức tạp (như \"hợp đồng nào của nhà cung cấp ở Huế hết hạn trước đợt kiểm toán?\"), chứ không phải cứ có điều luật nhắc nhau là cần. Đếm số câu hỏng thật trước sẽ tránh xây \"cây cầu không có sông\", còn bảng <code>refers_to</code> nối với bảng <code>passages</code> có bật RLS vừa rẻ vừa vẫn giữ trọn quyền xem."
  },
  {
   "ch": 12,
   "nguon": "rag-12-6-mo-ngan-keo",
   "en": "On a v1 locked set, your RAG assistant scores 68% with a 95% confidence-interval width of roughly 20 percentage points (about 90 questions). For v2, leadership asks to cut that confidence-interval width in half (to ~10 percentage points) and wants a one-line company announcement reading \"68% accuracy\". What should you tell them about the question-writing effort and the release note?",
   "vi": "Trên bộ câu khoá bản v1, trợ lý RAG đạt 68% với độ rộng khoảng tin cậy 95% khoảng 20 điểm phần trăm (khoảng 90 câu). Cho bản v2, lãnh đạo muốn thu hẹp độ rộng khoảng tin cậy đi một nửa (còn ~10 điểm phần trăm) và định gửi thông báo nội bộ vỏn vẹn một dòng \"Độ chính xác 68%\". Bạn nên trao đổi gì về công viết câu hỏi mới và nội dung thông báo phát hành?",
   "pa": [
    [
     "Halving the width takes ~4x as many new locked questions (~340 at 68%); the release note must separate <code>wrong</code> from <code>nothing said</code>, show CI and grader, and state non-uses.",
     "Hẹp một nửa cần ~4 lần số câu khoá mới (~340 câu ở mức 68%); thông báo phải tách <code>sai</code> khỏi <code>không nói gì</code>, ghi khoảng tin cậy, ai chấm và giới hạn không dùng."
    ],
    [
     "Halving the width takes doubling the locked set to ~180 questions, and \"68% accuracy\" suffices since <code>wrong</code> and <code>nothing said</code> carry equal risk.",
     "Hẹp một nửa chỉ cần tăng gấp đôi bộ khoá lên ~180 câu, và ghi \"Độ chính xác 68%\" là đủ vì câu <code>sai</code> và <code>không nói gì</code> rủi ro như nhau."
    ],
    [
     "You can narrow the interval to 10 percentage points without writing new questions by running the same 90 locked questions four times and pooling all 360 judge verdicts.",
     "Có thể thu hẹp khoảng tin cậy xuống 10 điểm phần trăm mà không cần viết câu mới bằng cách chạy lại đúng 90 câu khoá đó bốn lần rồi gộp 360 kết quả chấm của trọng tài."
    ],
    [
     "Writing more locked questions will not help because once a system's accuracy is below 70%, the 95% Wilson interval width stops shrinking beyond 100 questions.",
     "Viết thêm câu khoá cũng không ích gì vì một khi độ chính xác dưới 70%, độ rộng khoảng tin cậy Wilson 95% sẽ không thể thu hẹp thêm sau mốc 100 câu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Confidence-interval width shrinks proportionally to <code>1 / sqrt(n)</code>, so halving the width takes roughly 4x as many independent questions (from ~90 to ~340 at 68% accuracy). An honest release note must also distinguish silent abstentions from dangerous wrong answers, disclose the uncertainty and who graded it, and warn employees what the assistant is not meant for—pooling repeated runs of the same 90 questions does not create independent samples.",
   "gtVi": "Độ rộng khoảng tin cậy giảm tỉ lệ với <code>1 / sqrt(n)</code>, nên muốn hẹp đi một nửa phải tốn khoảng gấp bốn số câu hỏi mới độc lập (từ ~90 lên ~340 câu ở mức 68%). Thông báo phát hành trung thực cũng phải tách riêng câu im lặng với câu trả lời sai (dòng nguy hiểm nhất), nêu rõ khoảng tin cậy, ai chấm và giới hạn không dùng cho việc gì; còn chạy lặp lại cùng 90 câu không tạo ra mẫu độc lập."
  }
 ],
 "lap_trinh": []
});
