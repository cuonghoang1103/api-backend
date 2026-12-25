/**
 * RAG & Vector Search: đề PT1. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 4), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/RAG-VECTOR-SEARCH-PT1.mjs --apply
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
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "PT1: Embeddings, Chunking, pgvector, and Ingestion Pipelines",
 "tenVi": "PT1: Embedding, Chia đoạn, pgvector và Pipeline nạp dữ liệu",
 "moTaEn": "Assesses practical RAG fundamentals from Chapters 0 to 4: embeddings, evaluation discipline, chunking with metadata, pgvector indexing and querying, and idempotent ingestion pipelines. Combines real engineering troubleshooting scenarios with two standard-library Python implementation tasks.",
 "moTaVi": "Đánh giá nền tảng làm RAG thực tế từ Chương 0 tới Chương 4: embedding, kỷ luật đo lường, chia đoạn kèm metadata, index và truy vấn pgvector, cùng pipeline nạp dữ liệu luỹ đẳng. Đề kết hợp các tình huống xử lý sự cố đi làm với hai bài lập trình Python dùng thư viện chuẩn.",
 "cau": [
  {
   "ch": 0,
   "nguon": "rag-0-9-bat-dau-khi-khong-co",
   "en": "A SaaS support team wants their assistant to always reply in a formal tone with a fixed JSON ticket summary, while quoting pricing tiers and SLA clauses that finance updates every month. A teammate proposes fine-tuning one model on last quarter's pricing PDFs to solve both requirements together. What should the team do instead?",
   "vi": "Một đội hỗ trợ SaaS muốn trợ lý luôn trả lời giọng trang trọng kèm tóm tắt ticket đúng định dạng JSON, đồng thời trích bảng giá và điều khoản SLA mà bộ phận tài chính đổi hằng tháng. Một đồng nghiệp đề xuất fine-tune một mô hình bằng bộ PDF bảng giá quý trước để giải quyết cả hai việc. Đội nên làm thế nào?",
   "pa": [
    [
     "Use prompting or fine-tuning for tone and JSON format, and put monthly pricing and SLA rules in RAG.",
     "Dùng prompt hoặc fine-tune cho giọng văn và JSON, còn bảng giá và SLA đưa vào RAG để cập nhật ngay."
    ],
    [
     "Fine-tune the model monthly on the new PDFs, since RAG cannot enforce fixed JSON output.",
     "Fine-tune lại mô hình hằng tháng với PDF mới, vì RAG không ép được đầu ra JSON cố định."
    ],
    [
     "Use RAG alone for both goals, since fine-tuned models cannot read passages added to the prompt.",
     "Chỉ dùng RAG cho cả hai, vì mô hình đã fine-tune không đọc được đoạn chữ chèn vào prompt."
    ],
    [
     "Paste all old and new pricing PDFs into the system prompt, since long prompts beat RAG on cost.",
     "Dán hết PDF bảng giá cũ lẫn mới vào system prompt, vì prompt dài luôn rẻ hơn làm RAG."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Fine-tuning shapes behavior, style, and output format, whereas RAG keeps fast-changing facts outside model weights so they can be updated, deleted, and cited immediately. The two also work together cleanly, so the distractor claiming fine-tuned models cannot read retrieved passages is false.",
   "gtVi": "Fine-tune phù hợp để dạy hành vi, giọng văn và định dạng đầu ra, còn RAG giữ sự kiện hay thay đổi bên ngoài trọng số để sửa, xoá và trích nguồn ngay. Hai cách cũng kết hợp được với nhau, nên phương án nói mô hình fine-tune không đọc được ngữ cảnh truy xuất là sai."
  },
  {
   "ch": 0,
   "nguon": "rag-0-1-embedding-la-gi",
   "en": "An internal knowledge base indexes both Vietnamese and English policies together using a multilingual embedding model. When an employee asks a Vietnamese question about a travel rule that only exists in English, unrelated Vietnamese policies about cash handling keep ranking above the exact English travel policy. Why does this happen?",
   "vi": "Một kho tài liệu nội bộ đánh index chung các quy định tiếng Việt và tiếng Anh bằng mô hình embedding đa ngôn ngữ. Khi nhân viên hỏi bằng tiếng Việt về quy định công tác vốn chỉ có bản tiếng Anh, các quy định tiếng Việt không liên quan về tiền mặt lại liên tục xếp trên đúng quy định tiếng Anh đó. Vì sao xảy ra chuyện này?",
   "pa": [
    [
     "Each language clusters in its own region of vector space, so off-topic same-language passages can outrank cross-language matches.",
     "Mỗi ngôn ngữ nằm ở một khu riêng trong không gian vector nên đoạn cùng ngôn ngữ nhưng lệch chủ đề vẫn đứng trên đoạn khác ngôn ngữ."
    ],
    [
     "Cosine similarity divides by character count, which automatically penalizes English policies whenever they use more letters than Vietnamese policies.",
     "Độ đo cosine chia cho tổng số ký tự của đoạn văn, nên các quy định tiếng Anh luôn bị trừ điểm nặng mỗi khi dài chữ cái hơn bản tiếng Việt."
    ],
    [
     "Multilingual embedding models ignore ASCII words when a query contains Vietnamese diacritics, assigning random vectors to every English passage.",
     "Mô hình embedding đa ngôn ngữ sẽ bỏ qua từ ASCII mỗi khi câu hỏi có dấu tiếng Việt, khiến mọi đoạn tiếng Anh nhận vector ngẫu nhiên."
    ],
    [
     "The query prefix only works for English prompts, so Vietnamese questions can never match English passages inside the same vector index.",
     "Tiền tố câu hỏi chỉ hoạt động cho lời hỏi tiếng Anh, nên câu hỏi tiếng Việt không bao giờ khớp được với đoạn tiếng Anh trong cùng chỉ mục."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Multilingual models place related topics near each other across languages, yet each language still forms its own cluster in the vector space; as a result, an unrelated Vietnamese passage can sit closer to a Vietnamese query than an on-topic English passage. Cosine similarity depends only on vector direction, not raw character count, so the character-length explanation is wrong.",
   "gtVi": "Mô hình đa ngôn ngữ xếp các câu cùng chủ đề gần nhau giữa các thứ tiếng, nhưng mỗi ngôn ngữ vẫn nằm ở một khu riêng trong không gian vector nên đoạn tiếng Việt lạc đề có thể gần câu hỏi tiếng Việt hơn đoạn tiếng Anh đúng chủ đề. Cosine chỉ đo góc hướng chứ không chia theo số ký tự, nên lời giải thích về độ dài chữ cái là sai."
  },
  {
   "ch": 0,
   "nguon": "rag-0-2-kien-truc-rag",
   "en": "A developer writes this helper to pack ranked passages into a character budget before calling an LLM:<pre><code>def build_context(passages, limit):\n    parts, seen, used = [], set(), 0\n    for p in passages:\n        if p[\"id\"] in seen:\n            continue\n        if used + len(p[\"text\"]) &gt; limit:\n            break\n        seen.add(p[\"id\"])\n        used += len(p[\"text\"])\n        parts.append(p[\"id\"])\n    return parts</code></pre>Given <code>limit = 40</code> and <code>passages = [{\"id\": \"P1\", \"text\": \"a\" * 20}, {\"id\": \"P2\", \"text\": \"a\" * 50}, {\"id\": \"P1\", \"text\": \"a\" * 20}, {\"id\": \"P3\", \"text\": \"a\" * 15}]</code>, what does it return, and how should it be fixed?",
   "vi": "Một lập trình viên viết hàm sau để nhét các đoạn đã xếp hạng vào ngân sách ký tự trước khi gọi LLM:<pre><code>def build_context(passages, limit):\n    parts, seen, used = [], set(), 0\n    for p in passages:\n        if p[\"id\"] in seen:\n            continue\n        if used + len(p[\"text\"]) &gt; limit:\n            break\n        seen.add(p[\"id\"])\n        used += len(p[\"text\"])\n        parts.append(p[\"id\"])\n    return parts</code></pre>Với <code>limit = 40</code> và <code>passages = [{\"id\": \"P1\", \"text\": \"a\" * 20}, {\"id\": \"P2\", \"text\": \"a\" * 50}, {\"id\": \"P1\", \"text\": \"a\" * 20}, {\"id\": \"P3\", \"text\": \"a\" * 15}]</code>, hàm trả về gì và nên sửa thế nào?",
   "pa": [
    [
     "It returns <code>['P1']</code>; replace <code>break</code> with <code>continue</code> so oversized <code>P2</code> is skipped whole while smaller <code>P3</code> still fits.",
     "Hàm trả về <code>['P1']</code>; đổi <code>break</code> thành <code>continue</code> để bỏ nguyên đoạn <code>P2</code> quá dài mà vẫn lấy được <code>P3</code> ngắn hơn phía sau."
    ],
    [
     "It returns <code>['P1']</code>; slice <code>p[\"text\"][:limit - used]</code> on <code>P2</code> so the remaining 20 characters of budget are filled instead of skipped.",
     "Hàm trả về <code>['P1']</code>; cắt <code>p[\"text\"][:limit - used]</code> trên <code>P2</code> để tận dụng nốt 20 ký tự ngân sách còn trống thay vì bỏ qua."
    ],
    [
     "It returns <code>['P1', 'P3']</code>; remove the <code>seen</code> check so duplicate passages can reinforce important rules in the prompt.",
     "Hàm trả về <code>['P1', 'P3']</code>; bỏ kiểm tra <code>seen</code> để các đoạn xuất hiện lặp lại giúp nhấn mạnh quy định quan trọng trong prompt."
    ],
    [
     "It returns <code>['P1', 'P2']</code>; move <code>used += len(p[\"text\"])</code> before the length check so <code>P2</code> is rejected cleanly.",
     "Hàm trả về <code>['P1', 'P2']</code>; dời dòng <code>used += len(p[\"text\"])</code> lên trước lệnh kiểm tra độ dài để loại bỏ <code>P2</code> đúng cách."
    ]
   ],
   "so_dung": 1,
   "gtEn": "After taking P1 (20 chars), P2 needs 50 chars (20 + 50 &gt; 40), so <code>break</code> exits the loop immediately and returns <code>['P1']</code> without ever reaching P3. Changing <code>break</code> to <code>continue</code> keeps P3 without truncating P2; slicing P2 mid-passage is dangerous because it can cut off an exception clause at the end of a rule.",
   "gtVi": "Sau khi lấy P1 (20 ký tự), P2 cần 50 ký tự (20 + 50 &gt; 40) nên <code>break</code> thoát vòng lặp ngay và trả về <code>['P1']</code>, bỏ lỡ P3. Đổi <code>break</code> thành <code>continue</code> giúp lấy được P3 mà vẫn bỏ trọn P2; cắt ngang P2 rất nguy hiểm vì dễ làm mất phần ngoại lệ nằm cuối quy định."
  },
  {
   "ch": 0,
   "nguon": "rag-0-4-thuoc-do",
   "en": "An engineer evaluates their retriever on 44 real questions (28 cleanly typed desktop queries and 16 unaccented mobile queries) and reports \"overall hit@5 is 57%\" to management, proposing to swap in a much larger embedding model. What is the main flaw in this diagnosis?",
   "vi": "Một kỹ sư đo bộ tìm kiếm trên 44 câu hỏi thật (28 câu gõ đầy đủ trên máy tính và 16 câu gõ không dấu trên điện thoại), rồi báo cáo \"hit@5 tổng đạt 57%\" và đề xuất đổi sang mô hình embedding lớn hơn nhiều. Chẩn đoán này hỏng ở đâu?",
   "pa": [
    [
     "A blended average hides category failure: clean queries may score high while unaccented queries fail near 0%.",
     "Con số gộp giấu mất nhóm hỏng: câu thường có thể đạt cao còn câu không dấu gần 0%."
    ],
    [
     "Unaccented mobile messages should be dropped from the eval set, since retrievers only target clean Vietnamese.",
     "Nên bỏ tin nhắn không dấu khỏi bộ đo, vì bộ tìm kiếm chỉ cần chấm trên câu tiếng Việt gõ đủ dấu."
    ],
    [
     "Reporting hit@5 on 44 questions is invalid because Wilson confidence intervals require at least 100 queries.",
     "Báo hit@5 trên 44 câu là sai vì công thức khoảng tin cậy Wilson chỉ tính được từ 100 câu trở lên."
    ],
    [
     "An overall score of 57% proves BM25 keyword search is dragging down vector search and should be turned off.",
     "Mức tổng 57% chứng tỏ tìm từ khoá BM25 đang kéo tụt bộ tìm vector và nên tắt đi trước khi đo tiếp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Always report metrics broken down by query category alongside sample counts and confidence intervals. Mixing 28 clean queries (~86% hit@5) with 16 unaccented mobile queries (~6% hit@5) yields ~57% and points you at the wrong fix, while dropping mobile queries would only hide real users' failures.",
   "gtVi": "Luôn phải báo cáo tách theo từng loại câu hỏi kèm số câu và khoảng tin cậy. Gộp 28 câu thường (~86% hit@5) với 16 câu không dấu (~6% hit@5) ra ~57% sẽ dẫn tới cách sửa sai chỗ, còn việc bỏ nhóm câu gõ điện thoại chỉ che giấu đúng lỗi người dùng thật đang gặp."
  },
  {
   "ch": 1,
   "nguon": "rag-1-1-chon-model-embedding",
   "en": "A fintech team indexes confidential Vietnamese credit memos (~350 tokens each) and expects 2 million chunks on a single database server with 8 GB of RAM. They are shortlisting top models from the MTEB leaderboard. Choose TWO issues that could disqualify a top-ranked MTEB model for this deployment.",
   "vi": "Một đội fintech đánh index các biên bản tín dụng tiếng Việt dạng mật (mỗi biên bản khoảng 350 token) và dự kiến có 2 triệu chunk trên một máy chủ cơ sở dữ liệu 8 GB RAM. Họ đang lọc ứng viên đầu bảng MTEB. Chọn HAI vấn đề có thể loại một mô hình đứng đầu MTEB khỏi hệ thống này.",
   "pa": [
    [
     "Using a hosted embedding API sends confidential credit memos outside the company's infrastructure unless data-handling agreements permit it.",
     "Gọi API embedding bên ngoài sẽ đưa nội dung biên bản tín dụng mật ra khỏi hạ tầng công ty nếu không có thoả thuận xử lý dữ liệu phù hợp."
    ],
    [
     "A 3,072-dimension float32 model needs about 24.6 GB just for the raw vectors of 2 million chunks, far exceeding the server's 8 GB RAM.",
     "Một mô hình 3.072 chiều dạng float32 tốn khoảng 24,6 GB chỉ riêng phần vector cho 2 triệu chunk, vượt xa 8 GB RAM của máy chủ."
    ],
    [
     "Any embedding model with fewer than 1,024 dimensions cannot distinguish Vietnamese diacritics accurately enough for document search.",
     "Mọi mô hình embedding có dưới 1.024 chiều đều không phân biệt đủ dấu tiếng Việt để dùng cho bài toán tìm tài liệu."
    ],
    [
     "Open-weight embedding models published under the MIT license are restricted to academic research and cannot be deployed in commercial fintech apps.",
     "Các mô hình mở phát hành theo giấy phép MIT chỉ được dùng cho nghiên cứu học thuật và bị cấm triển khai trong ứng dụng fintech thương mại."
    ],
    [
     "A model with a 512-token input limit cannot process 350-token credit memos without silently dropping the second half of every memo.",
     "Mô hình có giới hạn đầu vào 512 token không đọc hết được biên bản 350 token và sẽ lặng lẽ cắt bỏ nửa sau của mỗi biên bản."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Data residency (sending private memos to an external API) and vector memory footprint (2,000,000 × 3,072 × 4 bytes ≈ 24.6 GB before index overhead) are real architectural blockers. MIT-licensed models are fine for commercial use, 384-dimension multilingual models handle Vietnamese well, and 350 tokens comfortably fit inside a 512-token window.",
   "gtVi": "Rủi ro đưa dữ liệu mật ra ngoài qua API và dung lượng vector (2.000.000 × 3.072 × 4 byte ≈ 24,6 GB chưa tính index) là hai rào cản hạ tầng thật sự. Giấy phép MIT dùng thương mại bình thường, mô hình đa ngôn ngữ 384 chiều xử lý tốt tiếng Việt, và 350 token nằm gọn trong giới hạn 512 token."
  },
  {
   "ch": 1,
   "nguon": "rag-1-2-sinh-embedding",
   "en": "To speed up indexing, a developer groups 500 passages (ranging from 20 to 500 tokens) into batches of 32 in their original document order before sending them through an embedding model. Profiling shows the model computes more than twice the total token positions of the corpus. What causes this waste, and how do you reduce it?",
   "vi": "Để nạp nhanh hơn, một lập trình viên gom 500 đoạn văn (dài từ 20 tới 500 token) thành từng lô 32 đoạn theo đúng thứ tự tài liệu rồi đưa vào mô hình embedding. Khi đo hiệu năng, mô hình phải tính hơn gấp đôi tổng số vị trí token của cả kho. Nguyên nhân là gì và giảm bớt bằng cách nào?",
   "pa": [
    [
     "Short passages are padded to the longest passage in each batch; sorting by token length before batching cuts most padding.",
     "Đoạn ngắn bị đệm bằng đoạn dài nhất trong lô; sắp theo độ dài token trước khi chia lô sẽ bỏ phần lớn đệm."
    ],
    [
     "The tokenizer encodes every passage twice when batch size exceeds 16; lowering batch size to 16 stops it.",
     "Bộ tách token tự mã hoá mỗi đoạn hai lần khi lô quá 16; hạ cỡ lô xuống 16 là hết tính lặp."
    ],
    [
     "Adding <code>\"passage: \"</code> doubles Vietnamese token counts; removing the prefix cuts compute in half.",
     "Thêm <code>\"passage: \"</code> làm tăng đôi số token tiếng Việt; bỏ tiền tố sẽ giảm nửa công tính."
    ],
    [
     "The embedding server duplicates work when responses arrive out of order; sorting JSON by <code>index</code> fixes it.",
     "Máy chủ embedding tính trùng khi gửi lệch thứ tự; sắp JSON trả về theo <code>index</code> sẽ hết thừa."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A batched tensor must be rectangular, so every short passage gets padded up to the longest passage in its batch; sorting by token length first groups similar lengths together and cuts padding dramatically. Sorting the API response by <code>index</code> prevents misaligned vectors, not padded compute.",
   "gtVi": "Ma trận đầu vào của một lô phải có chiều rộng bằng nhau nên mọi đoạn ngắn đều bị đệm tới bằng đoạn dài nhất trong lô; sắp theo độ dài token trước giúp gom các đoạn cỡ tương đương và giảm mạnh phần đệm. Sắp JSON theo <code>index</code> là để tránh gán nhầm vector chứ không giảm tính toán đệm."
  },
  {
   "ch": 1,
   "nguon": "rag-1-3-do-tuong-dong",
   "en": "A team switches from an embedding model whose top query scores ranged from 0.31 to 0.79 to a new model whose top scores cluster tightly between 0.78 and 0.92. They keep their existing cutoff of <code>score &gt;= 0.75</code> to decide whether the knowledge base can answer a question. What happens in production?",
   "vi": "Một đội đổi từ mô hình embedding cũ (điểm cao nhất trải từ 0,31 tới 0,79) sang mô hình mới có điểm chen nhau từ 0,78 tới 0,92. Họ vẫn giữ nguyên ngưỡng <code>score &gt;= 0.75</code> để quyết định câu hỏi có đáp án trong kho hay không. Chuyện gì xảy ra trên production?",
   "pa": [
    [
     "Almost every out-of-scope question scores above 0.75 and passes, because cosine ranges are model-specific rather than universal percentages.",
     "Hầu hết câu ngoài kho đều đạt trên 0,75 và lọt qua, vì dải điểm cosine riêng từng mô hình chứ không phải tỉ lệ phần trăm chung."
    ],
    [
     "Almost every valid question gets rejected as unanswerable, because the tighter score range lowers average cosine similarity below 0.75.",
     "Hầu hết câu hỏi hợp lệ bị từ chối vì dải điểm hẹp hơn làm điểm cosine trung bình của mọi tài liệu đều tụt xuống dưới 0,75."
    ],
    [
     "The 0.75 threshold keeps behaving identically as long as both embedding models normalize their output vectors to unit length 1.",
     "Ngưỡng 0,75 vẫn hoạt động y như cũ trên mô hình mới miễn là cả hai mô hình embedding đều chuẩn hoá vector đầu ra về độ dài 1."
    ],
    [
     "PostgreSQL rejects queries against the new vectors until the threshold is rewritten as a Euclidean distance cutoff instead of cosine.",
     "PostgreSQL sẽ từ chối truy vấn trên các vector mới cho tới khi ngưỡng được viết lại theo khoảng cách Euclid thay vì điểm cosine."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Different embedding models produce completely different similarity distributions even when all vectors have unit length, so a cutoff tuned on one model (0.75) lets unanswerable questions flood through on a model whose baseline floor is ~0.78. Never copy a threshold across models or treat cosine scores as percentages; let a reader or reranker verify whether a passage actually answers the question.",
   "gtVi": "Mỗi mô hình embedding cho một dải phân bố điểm khác hẳn nhau dù vector đều dài 1, nên ngưỡng 0,75 của mô hình cũ sẽ để lọt gần như toàn bộ câu ngoài kho trên mô hình có đáy khoảng 0,78. Đừng chép ngưỡng sang mô hình khác hay coi điểm cosine là phần trăm; việc đoạn đó có trả lời được không phải do bước đọc cả câu hỏi lẫn đoạn quyết định."
  },
  {
   "ch": 1,
   "nguon": "rag-1-4-chi-phi-embedding",
   "en": "A multi-tenant SaaS platform shares one embedding cache across all customer companies, keyed by <code>sha256(model + prefix + text)</code>, to save API calls. A security reviewer flags a cross-tenant leak even though customers can never read each other's database rows. What is the risk, and how do you fix it?",
   "vi": "Một nền tảng SaaS nhiều khách hàng dùng chung một bộ nhớ đệm embedding cho mọi công ty, khoá là <code>sha256(model + prefix + text)</code>, để tiết kiệm tiền gọi API. Chuyên gia bảo mật báo nguy cơ rò rỉ giữa các khách dù không khách nào đọc được dòng cơ sở dữ liệu của nhau. Rủi ro đó là gì và sửa ra sao?",
   "pa": [
    [
     "A tenant can probe guessed text and time latency (hit vs. miss) to detect another tenant's data; add tenant ID to the key.",
     "Khách xấu gửi câu đoán thử rồi đo độ trễ (hit hay miss) để dò dữ liệu khách khác; cần đưa mã khách vào khoá cache."
    ],
    [
     "SHA-256 hashes often collide on short business sentences, returning another tenant's vector; switch the key to MD5 plus length.",
     "Mã băm SHA-256 hay trùng trên câu doanh nghiệp ngắn khiến trả nhầm vector khách khác; hãy đổi khoá sang MD5 kèm độ dài."
    ],
    [
     "A shared SQLite cache grants every tenant SQL access to the text column; encrypt float vectors with AES before storing.",
     "Cache SQLite dùng chung tự mở quyền đọc SQL cột văn bản cho mọi khách; cần mã hoá vector bằng AES trước khi lưu."
    ],
    [
     "Shared cached embeddings mix quantization stats across tenants and skew rankings; recompute every tenant's vectors nightly.",
     "Dùng chung cache làm trộn thống kê lượng tử hoá và lệch thứ hạng; cần tính lại toàn bộ vector của mọi khách mỗi đêm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A shared cache creates a timing side-channel: probing a guessed sentence like a layoff announcement returns in ~2 ms on a cache hit versus ~30 ms on a cache miss, revealing another tenant's private content. Scoping the cache key by tenant ID closes the leak at minimal extra compute cost, whereas SHA-256 collisions are not the issue.",
   "gtVi": "Dùng chung cache tạo ra lỗ hổng đo thời gian: khách xấu thử tải lên câu đoán (như thông báo sa thải) và thấy phản hồi 2 ms thay vì 30 ms là biết câu đó đã tồn tại trong tài liệu của khách khác. Đưa mã khách hàng vào khoá cache sẽ bịt lỗ hổng này với chi phí rất nhỏ, còn chuyện trùng băm SHA-256 không phải nguyên nhân."
  },
  {
   "ch": 1,
   "nguon": "rag-1-5-lab",
   "en": "Last month your team recorded only the summary line <code>model_A: 22/28 (79%)</code> in a spreadsheet. Today you run <code>model_B</code> on the same 28 questions and get <code>25/28 (89%)</code>, and your tech lead asks for a paired sign test (wins, losses, chance) before approving the switch. Why can't you compute it yet, and what should your eval script save?",
   "vi": "Tháng trước đội bạn chỉ ghi lại một dòng tóm tắt <code>model_A: 22/28 (79%)</code> trong bảng tính. Hôm nay bạn chạy <code>model_B</code> trên đúng 28 câu đó và đạt <code>25/28 (89%)</code>, tech lead yêu cầu chạy phép thử dấu theo cặp (thắng, thua, xác suất tình cờ) trước khi duyệt chuyển mô hình. Vì sao bạn chưa tính được và script đo nên lưu thứ gì?",
   "pa": [
    [
     "Totals hide which individual questions flipped from miss to hit or back; save each run's per-question ranks.",
     "Số tổng giấu mất từng câu nào đổi từ trượt sang trúng hay ngược lại; cần lưu hạng từng câu sau mỗi lần đo."
    ],
    [
     "A paired sign test needs at least 100 questions before its probability can drop below 5%; expand the question set first.",
     "Phép thử dấu theo cặp cần ít nhất 100 câu mới có thể đạt xác suất dưới 5%; cần viết thêm đủ 100 câu trước."
    ],
    [
     "Rounded whole-number percentages lose too much precision; record each model's overall hit@5 to four decimal places instead.",
     "Làm tròn phần trăm số nguyên mất nhiều độ chính xác; chỉ cần lưu hit@5 tổng tới bốn chữ số thập phân là đủ."
    ],
    [
     "Two models can only be compared inside one Python process; re-index the whole corpus without caching on each eval run.",
     "Chỉ so được hai mô hình trong cùng tiến trình Python; cần tính lại cả kho không dùng cache mỗi lần chạy đo."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Going from 22/28 to 25/28 could mean 3 wins and 0 losses, or 6 wins and 3 losses — completely different sign-test outcomes that require knowing each question's rank in both runs. Saving per-question ranks (such as <code>runs/model_A.json</code>) makes every past run directly comparable, and note that 28 questions can already yield p &lt; 5% (e.g., 6 wins and 0 losses gives 3.1%).",
   "gtVi": "Tăng từ 22/28 lên 25/28 có thể là 3 thắng 0 thua hoặc 6 thắng 3 thua — kết quả phép thử dấu khác hẳn nhau và bắt buộc phải biết hạng từng câu ở cả hai lần chạy. Lưu hạng từng câu (như <code>runs/model_A.json</code>) giúp đối chiếu mọi lần đo sau này, còn 28 câu vẫn có thể cho xác suất dưới 5% (ví dụ 6 thắng 0 thua là 3,1%)."
  },
  {
   "ch": 2,
   "nguon": "rag-2-1-vi-sao-chunk",
   "en": "An engineering team upgrades to an 8,192-token embedding model so that entire 15-page company handbooks fit without truncation, and decides to stop chunking documents altogether. Which two problems still hurt retrieval and answers even though nothing is truncated?",
   "vi": "Một đội kỹ thuật nâng cấp lên mô hình embedding đọc được 8.192 token để nhúng trọn cuốn sổ tay công ty 15 trang mà không bị cắt cụt, nên quyết định bỏ luôn bước chia đoạn. Hai vấn đề nào vẫn làm hỏng khâu tìm kiếm và câu trả lời dù không chữ nào bị cắt mất?",
   "pa": [
    [
     "One vector dilutes unrelated topics together, and returning a whole handbook floods the prompt with irrelevant text.",
     "Một vector bị loãng khi gộp nhiều chủ đề, còn trả nguyên sổ tay sẽ nhồi đầy chữ thừa vào ngữ cảnh LLM."
    ],
    [
     "Models above 512 tokens ignore SQL metadata filters, and cosine scores exceed 1.0 when a document has over ten headings.",
     "Mô hình trên 512 token bỏ qua lọc metadata trong SQL, và điểm cosine vượt quá 1,0 khi tài liệu có trên mười đề mục."
    ],
    [
     "Whole-document vectors do not fit PostgreSQL's <code>vector</code> column type, and BM25 stops working above 1,500 tokens.",
     "Vector của cả tài liệu không lưu được vào cột <code>vector</code> của PostgreSQL, và BM25 ngừng chạy khi quá 1.500 token."
    ],
    [
     "Long-context models drop Vietnamese diacritics after token 512, and every handbook edit forces a table schema migration.",
     "Mô hình ngữ cảnh dài bỏ dấu tiếng Việt sau token 512, và mỗi lần sửa sổ tay lại phải chạy migration đổi lược đồ bảng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A longer embedding window fixes truncation, not topic dilution or context bloat: a single point in vector space representing leave rules, dress code, and medical exams sits far from specific questions, and returning a 15-page handbook wastes prompt budget. Database vector columns only care about vector dimensions, not input document length.",
   "gtVi": "Giới hạn token dài chỉ chữa được lỗi cắt cụt chứ không chữa được lỗi loãng nghĩa và phình ngữ cảnh: một chấm duy nhất đại diện cả nghỉ phép, đồng phục lẫn khám sức khoẻ sẽ đứng xa câu hỏi cụ thể, còn nhồi 15 trang vào prompt thì lãng phí ngân sách chữ. Cột vector của cơ sở dữ liệu chỉ quan tâm số chiều chứ không phụ thuộc độ dài văn bản đầu vào."
  },
  {
   "ch": 2,
   "nguon": "rag-2-2-fixed-size",
   "en": "A developer configures a chunking library with <code>chunk_size=500</code> and <code>overlap=50</code>, expecting chunks to nearly fill a 512-token model and keep every policy intact. After inspecting Vietnamese contracts, they find chunks average only ~130 tokens and a two-sentence exception located 70 characters past a boundary is still detached from its main rule. What explains both observations?",
   "vi": "Một lập trình viên cấu hình thư viện cắt đoạn với <code>chunk_size=500</code> và <code>overlap=50</code>, nghĩ rằng mỗi đoạn gần đầy giới hạn 512 token của mô hình và giữ trọn quy định. Khi kiểm tra trên hợp đồng tiếng Việt, các đoạn chỉ dài trung bình ~130 token và một ngoại lệ hai câu nằm cách đường cắt 70 ký tự vẫn bị tách khỏi quy định chính. Điều gì giải thích cả hai hiện tượng này?",
   "pa": [
    [
     "The library counts characters instead of tokens (~500 Vietnamese chars ≈ 130 tokens), and fixed overlap only saves spans shorter than the overlap.",
     "Thư viện đếm ký tự thay vì token (~500 ký tự ≈ 130 token), còn chồng lấn cố định chỉ giữ trọn cụm ngắn hơn mức chồng."
    ],
    [
     "Setting <code>overlap=50</code> means 50% overlap, which automatically halves the target chunk size and discards trailing exception sentences to avoid duplicate text.",
     "Đặt <code>overlap=50</code> nghĩa là chồng lấn 50%, nên thư viện tự giảm nửa cỡ đoạn mục tiêu và bỏ bớt câu ngoại lệ cuối đoạn để tránh lặp chữ."
    ],
    [
     "The multilingual tokenizer merges four Vietnamese words into one token, and overlap only protects text when <code>chunk_size</code> is an exact power of two.",
     "Bộ tách token đa ngôn ngữ gộp bốn từ tiếng Việt thành một token, và chồng lấn chỉ có tác dụng khi <code>chunk_size</code> là luỹ thừa đúng của hai."
    ],
    [
     "NFC normalization compresses Vietnamese contracts to a quarter of their token count, and fixed-size chunkers skip sentences that contain legal exception keywords.",
     "Chuẩn hoá NFC nén hợp đồng tiếng Việt xuống còn một phần tư số token, còn bộ cắt cố định tự bỏ qua các câu chứa từ khoá ngoại lệ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Always verify the unit a chunker counts: 500 characters of Vietnamese is roughly 130 tokens, not 500 tokens. Meanwhile, fixed-size overlap of N units only guarantees phrases up to ~N units survive a split; keeping a rule together with a longer exception requires structure-aware chunking. The 50% distractor confuses absolute unit counts with percentages.",
   "gtVi": "Luôn phải kiểm tra đơn vị đếm của thư viện: 500 ký tự tiếng Việt chỉ khoảng 130 token chứ không phải 500 token. Trong khi đó, chồng lấn cố định dài N chỉ cứu được cụm ngắn hơn tầm N chứ không giữ được ngoại lệ dài đi cùng quy định chính — muốn vậy phải cắt theo cấu trúc. Phương án 50% nhầm giữa số đơn vị tuyệt đối với phần trăm."
  },
  {
   "ch": 2,
   "nguon": "rag-2-3-semantic-chunk",
   "en": "Your structure-aware chunker splits long articles using clause numbers (<code>size()</code> counts tokens, and your embedding model has a 512-token input limit):<pre><code>ITEM = re.compile(r\"\\d+[a-zđ]?\\. \")\n\ndef split_items(text, pattern):\n    out = []\n    for line in text.split(\"\\n\"):\n        if pattern.match(line) or not out:\n            out.append(line)\n        else:\n            out[-1] += \"\\n\" + line\n    return out\n\ndef pieces(title, text, most=300):\n    if size(f\"{title}\\n{text}\") &lt;= most:\n        return [f\"{title}\\n{text}\"]\n    result = []\n    for item in split_items(text, ITEM):\n        if result and size(f\"{result[-1]}\\n{item}\") &lt;= most:\n            result[-1] += \"\\n\" + item\n        else:\n            result.append(f\"{title}\\n{item}\")\n    return result</code></pre>Next month you ingest a new regulation whose clauses start with <code>(1) </code>, <code>(2) </code>, including a 1,800-token article. No error is raised. What happens, and what check catches it immediately?",
   "vi": "Bộ cắt theo cấu trúc của bạn tách các điều luật dài theo số khoản (<code>size()</code> đếm số token, và mô hình embedding của bạn có giới hạn đầu vào 512 token):<pre><code>ITEM = re.compile(r\"\\d+[a-zđ]?\\. \")\n\ndef split_items(text, pattern):\n    out = []\n    for line in text.split(\"\\n\"):\n        if pattern.match(line) or not out:\n            out.append(line)\n        else:\n            out[-1] += \"\\n\" + line\n    return out\n\ndef pieces(title, text, most=300):\n    if size(f\"{title}\\n{text}\") &lt;= most:\n        return [f\"{title}\\n{text}\"]\n    result = []\n    for item in split_items(text, ITEM):\n        if result and size(f\"{result[-1]}\\n{item}\") &lt;= most:\n            result[-1] += \"\\n\" + item\n        else:\n            result.append(f\"{title}\\n{item}\")\n    return result</code></pre>Tháng sau bạn nạp một văn bản mới đánh số khoản kiểu <code>(1) </code>, <code>(2) </code>, trong đó có một điều dài 1.800 token. Chương trình không báo lỗi. Chuyện gì xảy ra và phép kiểm nào bắt ngay lỗi này?",
   "pa": [
    [
     "<code>ITEM</code> matches nothing, leaving one 1,800-token chunk truncated at 512 tokens; assert chunk count and max token length after cutting.",
     "<code>ITEM</code> không khớp gì nên cả điều thành một đoạn 1.800 token bị cắt cụt ở 512; kiểm số đoạn và độ dài token tối đa."
    ],
    [
     "<code>split_items</code> drops unmatched lines and returns an empty list, erasing the article; check every file yields at least one chunk.",
     "<code>split_items</code> bỏ dòng không khớp và trả danh sách rỗng làm mất điều luật; kiểm mỗi tệp ra ít nhất một đoạn."
    ],
    [
     "<code>pieces</code> falls back to fixed 300-token splitting and omits titles on later chunks; check every chunk starts with a heading.",
     "<code>pieces</code> tự chuyển sang cắt 300 token cố định và mất tiêu đề ở đoạn sau; kiểm mọi đoạn bắt đầu bằng tiêu đề."
    ],
    [
     "PostgreSQL rejects the 1,800-token chunk with a <code>vector(384)</code> dimension error; check every embedding has length 384 first.",
     "PostgreSQL báo lỗi sai chiều <code>vector(384)</code> với đoạn 1.800 token; kiểm mọi vector dài 384 trước khi nạp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a custom regex misses a new document's formatting, <code>split_items</code> still appends the first line (<code>or not out</code>) and attaches every remaining line to it, emitting a single 1,800-token chunk; the 512-token embedding model then silently truncates everything past 512 tokens while still outputting a valid 384-dimension vector. Checking chunk count and max token length after chunking catches format drift right away.",
   "gtVi": "Khi mẫu regex không khớp kiểu đánh số của văn bản mới, <code>split_items</code> vẫn thêm dòng đầu tiên (nhờ <code>or not out</code>) và nối hết các dòng sau vào đó, tạo ra một đoạn duy nhất dài 1.800 token; mô hình embedding giới hạn 512 token vẫn sinh đủ vector 384 chiều nhưng lặng lẽ cắt bỏ mọi chữ sau token 512. Kiểm số đoạn và độ dài token lớn nhất ngay sau bước cắt sẽ phát hiện ngay lỗi lệch định dạng."
  },
  {
   "ch": 2,
   "nguon": "rag-2-4-metadata-chunk",
   "en": "A developer writes this metadata filter for an internal policy RAG service:<pre><code>def allowed(p, as_of: str, role: str) -&gt; bool:\n    in_force = (not p.valid_from or p.valid_from &lt;= as_of) and (\n        not p.valid_to or as_of &lt;= p.valid_to\n    )\n    return in_force and p.access in (\"everyone\", role) and p.binding</code></pre>Why is the <code>not p.valid_from</code> condition risky in production, and how should missing start dates be handled?",
   "vi": "Một lập trình viên viết hàm lọc metadata sau cho hệ thống RAG tra cứu nội quy:<pre><code>def allowed(p, as_of: str, role: str) -&gt; bool:\n    in_force = (not p.valid_from or p.valid_from &lt;= as_of) and (\n        not p.valid_to or as_of &lt;= p.valid_to\n    )\n    return in_force and p.access in (\"everyone\", role) and p.binding</code></pre>Vì sao điều kiện <code>not p.valid_from</code> nguy hiểm trên production và nên xử lý tài liệu thiếu ngày bắt đầu thế nào?",
   "pa": [
    [
     "Undated drafts or forgotten memos pass the date check forever; reject documents missing a valid <code>valid_from</code> at ingestion.",
     "Bản nháp hay tài liệu thiếu ngày sẽ lọt qua bộ lọc mãi mãi; phải chặn mọi tài liệu thiếu <code>valid_from</code> hợp lệ ngay lúc nạp."
    ],
    [
     "Comparing ISO date strings like <code>\"2026-12-23\"</code> with <code>&lt;=</code> gives wrong chronological order across years; convert both dates to Unix timestamps before filtering.",
     "So sánh chuỗi ngày ISO kiểu <code>\"2026-12-23\"</code> bằng <code>&lt;=</code> bị sai thứ tự khi qua năm mới; cần đổi cả hai ngày sang Unix timestamp trước khi lọc."
    ],
    [
     "Allowing an empty <code>valid_to</code> is the real danger, because active policies must always store a fixed expiration date in the metadata table.",
     "Cho phép <code>valid_to</code> trống mới là chỗ nguy hiểm thật sự, vì quy định đang có hiệu lực bắt buộc phải ghi sẵn một ngày hết hạn cố định trong bảng metadata."
    ],
    [
     "Checking <code>p.binding</code> inside the filter accidentally drops valid laws whenever an older article and a newer amendment are both in force on <code>as_of</code>.",
     "Kiểm tra <code>p.binding</code> trong bộ lọc sẽ vô tình loại mất điều luật hợp lệ mỗi khi điều cũ và luật sửa đổi mới cùng có hiệu lực vào ngày <code>as_of</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Treating a missing <code>valid_from</code> as always active lets undated drafts or obsolete memos leak into every query indefinitely; ingestion should fail fast when a start date is absent or invalid. Empty <code>valid_to</code> is normal for policies still in force, and ISO <code>YYYY-MM-DD</code> strings compare chronologically in plain string order.",
   "gtVi": "Coi <code>valid_from</code> trống là luôn có hiệu lực sẽ để các bản nháp hay văn bản cũ quên ghi ngày lọt vào mọi câu hỏi mãi mãi; chương trình nạp phải dừng và báo lỗi ngay khi thiếu ngày bắt đầu. Ngược lại, <code>valid_to</code> trống là chuyện bình thường với quy định đang còn hiệu lực, còn chuỗi ISO <code>YYYY-MM-DD</code> so sánh theo thứ tự chữ cái vẫn đúng thứ tự ngày."
  },
  {
   "ch": 2,
   "nguon": "rag-2-5-tai-lieu-ban",
   "en": "Your PDF cleaning script removes running headers and footnotes with regex rules, and a validation check confirms all 220 articles were extracted with normal character counts. In production, however, one short article has 1,600 characters of unrelated statutes glued onto its start, and a two-column appendix interleaves left-column and right-column lines. Why did your checks miss both bugs?",
   "vi": "Script dọn PDF của bạn xoá đầu trang và chú thích cuối trang bằng regex, rồi bước kiểm tra xác nhận đã tách đủ 220 điều luật với số ký tự bình thường. Nhưng khi chạy thật, một điều ngắn bị dính thêm 1.600 ký tự của luật khác ở đầu, còn phụ lục hai cột bị đọc trộn dòng cột trái với cột phải. Vì sao phép kiểm của bạn bỏ lọt cả hai lỗi này?",
   "pa": [
    [
     "Counts only verify text exists, not footnote leftovers or reading order; add an independent residual check and inspect sample pages against the PDF.",
     "Đếm chỉ biết có chữ chứ không thấy chú thích sót hay trộn cột; cần thêm phép kiểm sót độc lập và tự soi vài trang cạnh bản PDF gốc."
    ],
    [
     "<code>pypdf</code> drops Vietnamese diacritics on multi-column pages, shifting regex offsets; normalizing extracted text to NFC fixes both stray footnotes and column interleaving.",
     "<code>pypdf</code> làm rơi dấu tiếng Việt ở trang nhiều cột khiến regex lệch vị trí; chỉ cần chuẩn hoá chữ trích ra về NFC là hết cả chú thích sót lẫn lỗi trộn cột."
    ],
    [
     "Running OCR on every PDF page instead of extracting the text layer always preserves two-column reading order and strips footnotes without any errors.",
     "Chạy OCR trên mọi trang PDF thay vì đọc lớp chữ có sẵn luôn giữ đúng thứ tự hai cột và tự loại sạch chú thích mà không mắc lỗi."
    ],
    [
     "Switching from fixed-size chunking to structure-aware chunking automatically detects interleaved columns and drops unmatched legal footnotes during indexing.",
     "Chuyển từ cắt cố định sang cắt theo cấu trúc sẽ tự nhận diện các trang bị trộn cột và bỏ hết các chú thích luật không khớp mẫu trong lúc đánh index."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Simple counts stay green even when an unexpected footnote wording slips past the cleaner or when two columns are read horizontally across lines. You need independent post-clean residual checks (looking for leftover footnote phrases or merged mark numbers) plus manual side-by-side review of tricky pages; OCR introduces its own digit and diacritic errors rather than magically solving layout.",
   "gtVi": "Các phép đếm đơn giản vẫn báo xanh ngay cả khi một kiểu chú thích mới lọt qua regex hay khi trang hai cột bị đọc ngang dòng. Cần có chương trình kiểm sót độc lập tìm các dấu vết còn lại (như cụm chữ chú thích hoặc số bị dính) kèm đọc đối chiếu vài trang mẫu cạnh bản gốc; chạy OCR lên PDF đã có chữ không giải quyết triệt để mà còn phát sinh lỗi nhận sai dấu và số."
  },
  {
   "ch": 3,
   "nguon": "rag-3-1-cai-dat-pgvector",
   "en": "After opening a <code>psycopg</code> connection with <code>register_vector(db)</code>, a developer runs:<pre><code>q = model.questions([\"Mất thẻ thì sao?\"])[0]\nrows = db.execute(\n    \"SELECT id FROM chunks ORDER BY embedding &lt;=&gt; %s LIMIT 5\",\n    [q.tolist()],\n).fetchall()</code></pre>The query crashes with <code>operator does not exist: vector &lt;=&gt; double precision[]</code>. Why does this happen, and how do you fix it?",
   "vi": "Sau khi mở kết nối <code>psycopg</code> có gọi <code>register_vector(db)</code>, một lập trình viên chạy đoạn sau:<pre><code>q = model.questions([\"Mất thẻ thì sao?\"])[0]\nrows = db.execute(\n    \"SELECT id FROM chunks ORDER BY embedding &lt;=&gt; %s LIMIT 5\",\n    [q.tolist()],\n).fetchall()</code></pre>Truy vấn báo lỗi <code>operator does not exist: vector &lt;=&gt; double precision[]</code>. Vì sao lỗi này xảy ra và sửa thế nào?",
   "pa": [
    [
     "<code>psycopg</code> binds a Python <code>list</code> as <code>double precision[]</code>; pass the NumPy array <code>q</code> directly or cast with <code>%s::vector</code>.",
     "<code>psycopg</code> gửi <code>list</code> thành mảng <code>double precision[]</code>; hãy truyền thẳng mảng NumPy <code>q</code> hoặc ép kiểu <code>%s::vector</code>."
    ],
    [
     "<code>register_vector(db)</code> only works inside an explicit transaction block and stops working when <code>autocommit=True</code>.",
     "<code>register_vector(db)</code> chỉ hoạt động trong khối transaction tường minh và mất tác dụng khi bật <code>autocommit=True</code>."
    ],
    [
     "The cosine operator <code>&lt;=&gt;</code> only supports <code>halfvec</code> columns, so <code>vector(384)</code> requires using <code>&lt;-&gt;</code> instead.",
     "Toán tử cosine <code>&lt;=&gt;</code> chỉ hỗ trợ cột <code>halfvec</code>, nên cột <code>vector(384)</code> phải truy vấn bằng <code>&lt;-&gt;</code>."
    ],
    [
     "Calling <code>q.tolist()</code> turns 32-bit floats into text strings, which PostgreSQL rejects as invalid vector literal syntax.",
     "Gọi <code>q.tolist()</code> đổi số thực 32 bit thành chuỗi văn bản nên PostgreSQL từ chối vì sai cú pháp vector."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>register_vector(db)</code> adapts NumPy arrays (and pgvector's <code>Vector</code> wrapper) to PostgreSQL's <code>vector</code> type, whereas a plain Python <code>list</code> is sent as <code>double precision[]</code>, which has no <code>&lt;=&gt;</code> operator with <code>vector</code>. Passing <code>q</code> directly or casting with <code>%s::vector</code> fixes it immediately, regardless of <code>autocommit</code>.",
   "gtVi": "<code>register_vector(db)</code> chỉ chuyển mảng NumPy (hoặc đối tượng <code>Vector</code>) sang kiểu <code>vector</code> của PostgreSQL, còn <code>list</code> Python thường được gửi thành mảng <code>double precision[]</code> không có toán tử <code>&lt;=&gt;</code> với <code>vector</code>. Truyền thẳng <code>q</code> hoặc ép kiểu <code>%s::vector</code> sẽ sửa được ngay, không liên quan tới <code>autocommit</code>."
  },
  {
   "ch": 3,
   "nguon": "rag-3-2-index-hnsw-ivfflat",
   "en": "A team creates a fresh empty <code>chunks</code> table and immediately adds <code>CREATE INDEX ON chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100)</code> in their initial migration before loading any data. Over the next month, departments continuously insert new documents. What goes wrong, and what is the better design?",
   "vi": "Một đội tạo bảng <code>chunks</code> mới tinh còn trống rồi chạy ngay <code>CREATE INDEX ON chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100)</code> trong migration khởi tạo trước khi nạp dữ liệu. Suốt tháng sau đó, các phòng ban liên tục chèn thêm tài liệu mới. Điều gì bị hỏng và thiết kế nào tốt hơn?",
   "pa": [
    [
     "IVFFlat clusters from existing rows, so building it empty hurts recall on live inserts; use HNSW or load data first and rebuild IVFFlat.",
     "IVFFlat chia khu theo dữ liệu có sẵn nên dựng lúc bảng trống làm tụt recall; hãy dùng HNSW hoặc nạp dữ liệu trước rồi mới dựng IVFFlat."
    ],
    [
     "PostgreSQL throws an error whenever you create any vector index on an empty table, including both IVFFlat and HNSW, until at least 1,000 rows exist.",
     "PostgreSQL báo lỗi mỗi khi tạo bất kỳ index vector nào trên bảng trống, kể cả IVFFlat lẫn HNSW, cho tới khi bảng có ít nhất 1.000 dòng."
    ],
    [
     "IVFFlat consumes far more RAM and build time than HNSW, so the empty migration will exhaust <code>maintenance_work_mem</code> and lock the database.",
     "IVFFlat tốn nhiều RAM và thời gian dựng hơn hẳn HNSW, nên migration khởi tạo sẽ làm tràn <code>maintenance_work_mem</code> và khoá cơ sở dữ liệu."
    ],
    [
     "IVFFlat does not support <code>vector_cosine_ops</code> and only indexes Euclidean distance, so every cosine query silently falls back to a sequential scan.",
     "IVFFlat không hỗ trợ <code>vector_cosine_ops</code> mà chỉ đánh index cho khoảng cách Euclid, nên mọi truy vấn cosine sẽ lặng lẽ quét toàn bảng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "IVFFlat learns cluster centroids from the rows present when the index is built; on an empty table there is nothing to cluster, and later inserts keep landing in stale regions. Unlike IVFFlat, HNSW can be created on an empty table and connects new rows into its graph as they arrive (though bulk-loading first is still faster). IVFFlat actually builds faster and uses less memory than HNSW and supports cosine.",
   "gtVi": "IVFFlat chia các khu dựa trên dữ liệu có sẵn lúc tạo index; trên bảng trống thì không có phân bố để chia, và các dòng chèn thêm về sau bị đẩy vào cách chia cũ làm tụt recall. HNSW tạo được ngay khi bảng trống và tự nối đường cho dòng mới (dù nạp hàng loạt trước vẫn nhanh hơn), còn IVFFlat thật ra dựng nhanh và tốn ít RAM hơn HNSW chứ không ngược lại."
  },
  {
   "ch": 3,
   "nguon": "rag-3-3-truy-van-vector",
   "en": "A table of 100,000 chunks has an HNSW index built with <code>vector_cosine_ops</code>. A developer runs:<pre><code>SELECT id, 1 - (embedding &lt;=&gt; %s) AS cosine\nFROM chunks\nORDER BY 1 - (embedding &lt;=&gt; %s) DESC\nLIMIT 5;</code></pre>The query returns the exact 5 nearest rows, yet <code>EXPLAIN</code> reports <code>Parallel Seq Scan on chunks</code> instead of using the index. Why, and how do you fix it?",
   "vi": "Một bảng có 100.000 đoạn đã dựng index HNSW với <code>vector_cosine_ops</code>. Lập trình viên chạy truy vấn:<pre><code>SELECT id, 1 - (embedding &lt;=&gt; %s) AS cosine\nFROM chunks\nORDER BY 1 - (embedding &lt;=&gt; %s) DESC\nLIMIT 5;</code></pre>Truy vấn trả đúng 5 dòng gần nhất, nhưng <code>EXPLAIN</code> lại báo <code>Parallel Seq Scan on chunks</code> thay vì dùng index. Vì sao và sửa thế nào?",
   "pa": [
    [
     "HNSW only accelerates ascending <code>ORDER BY embedding &lt;=&gt; %s LIMIT k</code>; sort ascending by distance and keep <code>1 - (...)</code> in <code>SELECT</code>.",
     "HNSW chỉ tăng tốc <code>ORDER BY embedding &lt;=&gt; %s LIMIT k</code> tăng dần; hãy sắp tăng dần theo khoảng cách và giữ <code>1 - (...)</code> ở <code>SELECT</code>."
    ],
    [
     "Computing <code>1 - (embedding &lt;=&gt; %s)</code> inside the <code>SELECT</code> list forces PostgreSQL to evaluate the expression on every row before consulting the index.",
     "Tính <code>1 - (embedding &lt;=&gt; %s)</code> trong danh sách <code>SELECT</code> buộc PostgreSQL phải tính biểu thức trên mọi dòng trước khi xem xét dùng index."
    ],
    [
     "<code>LIMIT 5</code> is smaller than HNSW's default <code>hnsw.ef_search = 40</code>, so the planner assumes an index scan would do extra work and picks a sequential scan.",
     "<code>LIMIT 5</code> nhỏ hơn mặc định <code>hnsw.ef_search = 40</code> của HNSW nên bộ lập kế hoạch cho rằng quét index bị thừa công và chọn quét tuần tự."
    ],
    [
     "PostgreSQL ignores HNSW indexes unless <code>SET hnsw.iterative_scan = relaxed_order</code> is enabled in the same session before running the query.",
     "PostgreSQL bỏ qua index HNSW trừ khi phiên làm việc bật sẵn <code>SET hnsw.iterative_scan = relaxed_order</code> trước khi chạy truy vấn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Wrapping the distance expression in <code>1 - (...)</code> and sorting <code>DESC</code> hides the indexed operator pattern from PostgreSQL's planner, causing a silent fallback to <code>Seq Scan</code>. Ordering ascending by <code>embedding &lt;=&gt; %s</code> with <code>LIMIT</code> lets PostgreSQL use the HNSW index while computing <code>1 - (embedding &lt;=&gt; %s) AS cosine</code> in <code>SELECT</code> only for the 5 returned rows.",
   "gtVi": "Bọc toán tử khoảng cách trong <code>1 - (...)</code> rồi sắp <code>DESC</code> khiến bộ lập kế hoạch không nhận ra dạng toán tử mà index hỗ trợ, nên lặng lẽ quay về quét toàn bảng. Sắp tăng dần theo <code>embedding &lt;=&gt; %s</code> kèm <code>LIMIT</code> giúp PostgreSQL dùng index HNSW, còn <code>1 - (...)</code> trong <code>SELECT</code> chỉ tính trên 5 dòng trả về."
  },
  {
   "ch": 3,
   "nguon": "rag-3-4-quy-mo",
   "en": "A team plans to store 500,000 chunks using a 3,072-dimension embedding model in PostgreSQL with pgvector, and frequently re-embeds modified rows using <code>UPDATE</code> statements. Choose TWO operational issues they will run into and must plan for.",
   "vi": "Một đội dự định lưu 500.000 đoạn bằng mô hình embedding 3.072 chiều trong PostgreSQL với pgvector, và thường xuyên nhúng lại các dòng thay đổi bằng lệnh <code>UPDATE</code>. Chọn HAI vấn đề vận hành họ sẽ gặp phải và cần tính trước.",
   "pa": [
    [
     "<code>vector</code> indexes cap at 2,000 dimensions, so 3,072 fails unless you use <code>halfvec(3072)</code>, shorter vectors, or binary quantization.",
     "Index trên <code>vector</code> giới hạn 2.000 chiều nên 3.072 bị lỗi; phải đổi sang <code>halfvec(3072)</code>, xin vector ngắn hơn, hoặc lượng tử 1 bit."
    ],
    [
     "Repeated <code>UPDATE</code>s leave dead rows that bloat disk usage; cache unchanged texts and run <code>VACUUM</code> after large re-embedding runs.",
     "Các lệnh <code>UPDATE</code> lặp lại tạo dòng chết làm phình bảng; cần dùng cache tránh cập nhật thừa và chạy <code>VACUUM</code> sau đợt nhúng lại lớn."
    ],
    [
     "Switching from 4-byte <code>vector</code> to 2-byte <code>halfvec</code> cuts recall by at least 40% on every embedding model, making it unusable without mean subtraction.",
     "Đổi từ <code>vector</code> 4 byte sang <code>halfvec</code> 2 byte làm tụt ít nhất 40% recall trên mọi mô hình embedding nên không dùng được nếu không trừ trung bình."
    ],
    [
     "Building the HNSW index before bulk-loading the 500,000 rows is significantly faster than loading all rows first and creating the index afterward.",
     "Tạo sẵn index HNSW trước khi nạp hàng loạt 500.000 dòng chạy nhanh hơn đáng kể so với nạp dữ liệu trước rồi mới dựng index sau."
    ],
    [
     "PostgreSQL refuses to run exact sequential vector search once a table passes 100,000 rows until an HNSW or IVFFlat index is created on the column.",
     "PostgreSQL từ chối chạy tìm kiếm vector chính xác (quét tuần tự) khi bảng vượt quá 100.000 dòng cho tới khi cột đó có index HNSW hoặc IVFFlat."
    ]
   ],
   "so_dung": 2,
   "gtEn": "pgvector's index dimension limit is 2,000 for <code>vector</code> and 4,000 for <code>halfvec</code>, so 3,072-dimension embeddings need <code>halfvec</code>, shorter vectors, or binary quantization + re-ranking; meanwhile PostgreSQL MVCC <code>UPDATE</code>s accumulate dead tuples that require <code>VACUUM</code>. In practice <code>halfvec</code> loses almost zero recall (unlike raw 1-bit quantization), and bulk-loading before index creation is much faster.",
   "gtVi": "Index trong pgvector giới hạn 2.000 chiều cho <code>vector</code> và 4.000 chiều cho <code>halfvec</code> nên vector 3.072 chiều cần <code>halfvec</code>, vector ngắn hơn hoặc 1 bit kèm sắp lại; đồng thời <code>UPDATE</code> trong PostgreSQL sinh dòng chết làm phình bảng nên cần cache và <code>VACUUM</code>. Thực tế <code>halfvec</code> gần như không mất recall (chỉ 1 bit mới dễ tụt nếu không trừ trung bình), còn nạp dữ liệu trước rồi tạo index sau nhanh hơn nhiều."
  },
  {
   "ch": 3,
   "nguon": "rag-3-6-lab",
   "en": "Your integration test suite runs <code>TRUNCATE chunks</code> before loading fixtures, relying on the <code>PGOPTIONS</code> environment variable to point tests at a separate <code>test_rag</code> schema. A teammate runs <code>pytest</code> with a <code>DATABASE_URL</code> that already includes <code>?options=-csearch_path%3Dpublic</code>, and all tests pass green while silently wiping the real development table. What is the safest safeguard before destructive test commands?",
   "vi": "Bộ test tích hợp chạy <code>TRUNCATE chunks</code> trước khi nạp dữ liệu mẫu và dựa vào biến môi trường <code>PGOPTIONS</code> để trỏ sang schema riêng <code>test_rag</code>. Một đồng nghiệp chạy <code>pytest</code> khi <code>DATABASE_URL</code> đã có sẵn <code>?options=-csearch_path%3Dpublic</code>, mọi test đều xanh trong khi bảng phát triển thật bị xoá sạch mà không ai biết. Cách phòng vệ chắc chắn nhất trước các lệnh xoá trong test là gì?",
   "pa": [
    [
     "Connect to a dedicated <code>*_test</code> database (stripping <code>options</code>) and verify <code>SELECT current_database(), current_schema()</code> before truncating.",
     "Dùng cơ sở dữ liệu <code>*_test</code> riêng (gỡ <code>options</code>) và hỏi máy chủ <code>SELECT current_database(), current_schema()</code> trước khi xoá."
    ],
    [
     "Check that <code>\"test\"</code> appears anywhere inside <code>os.environ[\"DATABASE_URL\"]</code> before running <code>TRUNCATE</code>, without executing any extra check query against PostgreSQL.",
     "Kiểm tra chuỗi <code>\"test\"</code> có nằm trong <code>os.environ[\"DATABASE_URL\"]</code> trước khi chạy <code>TRUNCATE</code> mà không cần gửi thêm truy vấn kiểm tra lên PostgreSQL."
    ],
    [
     "Replace <code>TRUNCATE chunks</code> with <code>DELETE FROM chunks</code> inside the fixture, because PostgreSQL automatically blocks <code>DELETE</code> when <code>search_path</code> resolves to <code>public</code>.",
     "Thay <code>TRUNCATE chunks</code> bằng <code>DELETE FROM chunks</code> trong fixture, vì PostgreSQL tự chặn lệnh <code>DELETE</code> khi <code>search_path</code> trỏ về <code>public</code>."
    ],
    [
     "Wrap <code>TRUNCATE chunks</code> in a <code>try/except</code> block so PostgreSQL raises an error whenever <code>DATABASE_URL</code> overrides <code>PGOPTIONS</code>.",
     "Bọc lệnh <code>TRUNCATE chunks</code> trong khối <code>try/except</code> để PostgreSQL ném lỗi mỗi khi tham số trong <code>DATABASE_URL</code> ghi đè lên <code>PGOPTIONS</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Client-side environment checks can still be fooled by URL query parameters or <code>PGOPTIONS</code> overrides. Connecting to a separate <code>*_test</code> database and asking the PostgreSQL server directly via <code>SELECT current_database(), current_schema()</code> guarantees the session is actually where you think it is before any <code>DROP</code> or <code>TRUNCATE</code> runs.",
   "gtVi": "Chỉ kiểm tra biến môi trường ở phía client vẫn có thể bị đánh lừa bởi tham số trong URL hay <code>PGOPTIONS</code>. Tách hẳn sang cơ sở dữ liệu <code>*_test</code> và hỏi trực tiếp máy chủ bằng <code>SELECT current_database(), current_schema()</code> bảo đảm phiên kết nối đang ở đúng nơi dự kiến trước mọi lệnh <code>DROP</code> hay <code>TRUNCATE</code>."
  },
  {
   "ch": 4,
   "nguon": "rag-4-1-schema-vector",
   "en": "After running <code>npx prisma db pull</code> against a PostgreSQL database whose <code>pieces.embedding</code> column is defined as <code>vector(384)</code>, Prisma generates <code>embedding Unsupported(\"vector\")</code> in <code>schema.prisma</code>. If the team leaves that line unchanged and provisions a brand-new staging database using migrations generated from that <code>schema.prisma</code>, what goes wrong?",
   "vi": "Sau khi chạy <code>npx prisma db pull</code> từ cơ sở dữ liệu PostgreSQL có cột <code>pieces.embedding</code> kiểu <code>vector(384)</code>, Prisma sinh ra dòng <code>embedding Unsupported(\"vector\")</code> trong <code>schema.prisma</code>. Nếu đội giữ nguyên dòng đó rồi dựng một cơ sở dữ liệu staging mới bằng migration sinh ra từ tệp <code>schema.prisma</code> đó, chuyện gì sẽ sai?",
   "pa": [
    [
     "The 384-dimension constraint is lost in staging, allowing wrong-sized vectors; edit the schema to <code>Unsupported(\"vector(384)\")</code>.",
     "Ràng buộc 384 chiều bị mất ở staging nên nhận cả vector lệch chiều; cần tự sửa thành <code>Unsupported(\"vector(384)\")</code>."
    ],
    [
     "<code>npx prisma generate</code> refuses to compile the TypeScript client until every <code>Unsupported</code> field is deleted from <code>schema.prisma</code>.",
     "<code>npx prisma generate</code> sẽ báo lỗi không sinh được client TypeScript cho tới khi xoá toàn bộ các trường <code>Unsupported</code> khỏi <code>schema.prisma</code>."
    ],
    [
     "Prisma converts <code>Unsupported(\"vector\")</code> into a PostgreSQL <code>text</code> column on the new staging database, disabling all pgvector operators.",
     "Prisma đổi <code>Unsupported(\"vector\")</code> thành cột <code>text</code> trên cơ sở dữ liệu staging mới khiến mọi toán tử của pgvector không chạy được."
    ],
    [
     "Omitting <code>(384)</code> causes PostgreSQL to store the column as 16-bit <code>halfvec</code> instead of 32-bit <code>vector</code>, halving storage accuracy.",
     "Bỏ mất <code>(384)</code> làm PostgreSQL lưu cột dưới dạng <code>halfvec</code> 16 bit thay vì <code>vector</code> 32 bit, làm giảm một nửa độ chính xác lưu trữ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Introspection strips the dimension modifier from <code>vector(384)</code>, so migrations generated from that <code>schema.prisma</code> create an unconstrained <code>vector</code> column in staging; restoring <code>Unsupported(\"vector(384)\")</code> preserves dimension safety without breaking <code>prisma generate</code>. Prisma still compiles cleanly with <code>Unsupported</code> fields — it simply omits them from typed CRUD methods.",
   "gtVi": "Lệnh đọc ngược lược đồ làm rơi mất số chiều của <code>vector(384)</code>, nên migration sinh ra từ <code>schema.prisma</code> sẽ tạo cột <code>vector</code> không giới hạn chiều ở staging; sửa lại thành <code>Unsupported(\"vector(384)\")</code> sẽ giữ được chốt an toàn số chiều. <code>prisma generate</code> vẫn chạy bình thường với trường <code>Unsupported</code>, chỉ không đưa trường đó vào các hàm CRUD có kiểu."
  },
  {
   "ch": 4,
   "nguon": "rag-4-2-raw-query",
   "en": "A TypeScript API endpoint caps the query parameter <code>k</code> before calling Prisma:<pre><code>const k = Math.min(Number(req.query.k), 20);\nconst rows = await prisma.$queryRaw&lt;Hit[]&gt;`\n  SELECT id, title FROM pieces\n  ORDER BY embedding &lt;=&gt; ${q}::vector\n  LIMIT ${k}`;</code></pre>An attacker calls the endpoint with <code>?k=abc</code>. Even though <code>$queryRaw</code> uses parameterized values and <code>Math.min(..., 20)</code> is present, what happens?",
   "vi": "Một endpoint API viết bằng TypeScript chặn trần tham số <code>k</code> trước khi gọi Prisma:<pre><code>const k = Math.min(Number(req.query.k), 20);\nconst rows = await prisma.$queryRaw&lt;Hit[]&gt;`\n  SELECT id, title FROM pieces\n  ORDER BY embedding &lt;=&gt; ${q}::vector\n  LIMIT ${k}`;</code></pre>Kẻ tấn công gửi yêu cầu với <code>?k=abc</code>. Dù đã dùng <code>$queryRaw</code> tham số hoá và có <code>Math.min(..., 20)</code>, chuyện gì xảy ra?",
   "pa": [
    [
     "<code>Math.min(NaN, 20)</code> stays <code>NaN</code>, Prisma sends <code>NULL</code>, and PostgreSQL runs <code>LIMIT NULL</code> — returning every row.",
     "<code>Math.min(NaN, 20)</code> vẫn là <code>NaN</code>, Prisma gửi <code>NULL</code> và PostgreSQL chạy <code>LIMIT NULL</code> — trả về cả bảng."
    ],
    [
     "<code>Math.min(NaN, 20)</code> returns <code>20</code> in JavaScript, so the query safely caps output at 20 rows.",
     "<code>Math.min(NaN, 20)</code> trả về <code>20</code> trong JavaScript nên truy vấn vẫn an toàn ở mức 20 dòng."
    ],
    [
     "PostgreSQL rejects <code>LIMIT NaN</code> with a type error and returns HTTP 500 with zero leaked rows.",
     "PostgreSQL từ chối <code>LIMIT NaN</code> bằng lỗi sai kiểu và trả HTTP 500, không lộ dòng nào."
    ],
    [
     "Prisma's tagged template coerces non-numeric values in <code>LIMIT</code> to <code>0</code>, returning an empty list.",
     "Nhãn mẫu của Prisma ép giá trị không phải số ở <code>LIMIT</code> về <code>0</code> và trả về mảng rỗng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In JavaScript, <code>Math.min(NaN, 20)</code> returns <code>NaN</code>, not <code>20</code>; Prisma serializes <code>NaN</code> as <code>NULL</code>, and in PostgreSQL <code>LIMIT NULL</code> means \"no limit\", dumping every accessible row. Always validate with <code>Number.isInteger(k) &amp;&amp; k &gt; 0</code> before applying <code>Math.min(k, 20)</code>.",
   "gtVi": "Trong JavaScript, <code>Math.min(NaN, 20)</code> trả về <code>NaN</code> chứ không phải <code>20</code>; Prisma gửi giá trị đó thành <code>NULL</code>, và trong PostgreSQL thì <code>LIMIT NULL</code> nghĩa là không giới hạn nên toàn bộ bảng bị trả ra ngoài. Luôn kiểm <code>Number.isInteger(k) &amp;&amp; k &gt; 0</code> trước khi lấy <code>Math.min(k, 20)</code>."
  },
  {
   "ch": 4,
   "nguon": "rag-4-3-upsert-chunk",
   "en": "Your nightly sync script includes a safety guardrail that cancels deletions if more than 10% of all rows in <code>passages</code> would be deleted. The table holds 600 national law articles and 56 internal handbook rules. One night, someone accidentally deletes the entire handbook folder. What happens?",
   "vi": "Script đồng bộ ban đêm của bạn có chốt an toàn sẽ huỷ thao tác xoá nếu quá 10% tổng số dòng trong bảng <code>passages</code> sắp bị mất. Bảng hiện có 600 điều luật và 56 quy định trong sổ tay nội bộ. Một đêm, có người lỡ xoá sạch thư mục sổ tay. Chuyện gì xảy ra?",
   "pa": [
    [
     "56 of 656 is 8.5% (below 10%), so all handbook rules are silently deleted; enforce the deletion cap separately per source.",
     "56 trên 656 là 8,5% (dưới 10%) nên toàn bộ sổ tay bị xoá sạch mà vẫn báo xanh; cần đặt chốt riêng cho từng nguồn."
    ],
    [
     "Because 100% of the handbook files are missing, PostgreSQL's <code>ON DELETE CASCADE</code> constraint aborts the <code>DELETE</code> and keeps all 56 handbook rows.",
     "Vì 100% tệp sổ tay biến mất, ràng buộc <code>ON DELETE CASCADE</code> của PostgreSQL sẽ ngắt lệnh <code>DELETE</code> và giữ lại toàn bộ 56 dòng sổ tay."
    ],
    [
     "The sync script treats missing files as parse errors rather than deletions, so it preserves the old handbook rows and exits with a non-zero status.",
     "Script đồng bộ coi tệp bị xoá là lỗi đọc tệp chứ không phải xoá dữ liệu, nên vẫn giữ nguyên các dòng sổ tay cũ và thoát với mã lỗi."
    ],
    [
     "<code>pg_try_advisory_lock</code> detects that an entire source prefix is missing from the incoming batch and rolls back the deletion automatically.",
     "<code>pg_try_advisory_lock</code> phát hiện cả một tiền tố nguồn bị thiếu trong lượt nạp và tự động cuộn lại lệnh xoá."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A percentage guardrail only works when measured against the smallest unit that can fail independently. Against a large legal corpus (600 rows), losing all 56 handbook rules is only 8.5%, slipping right past a global 10% cap; checking deletion ratios per source (such as <code>handbook</code> vs. <code>law</code>) catches a 56/56 loss immediately. <code>ON DELETE CASCADE</code> deletes child <code>pieces</code> rather than blocking deletes.",
   "gtVi": "Chốt tỉ lệ phần trăm chỉ có ích khi tính trên đơn vị nhỏ nhất có thể hỏng độc lập. Đứng cạnh bộ luật 600 điều, mất sạch 56 quy định sổ tay chỉ là 8,5% nên lọt qua trần 10% chung; tính tỉ lệ mất riêng cho từng nguồn (như <code>handbook</code> riêng, <code>law</code> riêng) sẽ chặn ngay ca mất 56/56. <code>ON DELETE CASCADE</code> chỉ xoá theo các mẩu con chứ không chặn lệnh xoá."
  },
  {
   "ch": 4,
   "nguon": "rag-4-4-loc-metadata",
   "en": "Your multi-tenant RAG stores metadata in <code>passages</code> and text plus embeddings in <code>pieces</code>. One large tenant now has 2 million pieces and needs its own partial HNSW index (<code>CREATE INDEX ... ON pieces USING hnsw (embedding vector_cosine_ops) WHERE customer_id = 7</code>). Why can't you build that index with <code>customer_id</code> stored only on <code>passages</code>, and when is copying it onto <code>pieces</code> acceptable?",
   "vi": "Hệ RAG nhiều khách hàng của bạn lưu metadata ở bảng <code>passages</code> còn chữ và vector ở bảng <code>pieces</code>. Một khách lớn nay có 2 triệu mẩu và cần index HNSW một phần riêng (<code>CREATE INDEX ... ON pieces USING hnsw (embedding vector_cosine_ops) WHERE customer_id = 7</code>). Vì sao không tạo được index đó khi <code>customer_id</code> chỉ nằm ở <code>passages</code>, và khi nào thì chấp nhận chép cột này sang <code>pieces</code>?",
   "pa": [
    [
     "An index only sees columns on its own table; copying <code>customer_id</code> works only because tenant rarely changes.",
     "Index chỉ nhìn thấy cột trên chính bảng đó; chép <code>customer_id</code> ổn chỉ vì cột này hiếm khi thay đổi."
    ],
    [
     "PostgreSQL allows joins in partial indexes, but HNSW disables them; switch to IVFFlat to filter through <code>passages</code>.",
     "PostgreSQL cho phép <code>JOIN</code> trong index một phần nhưng HNSW tắt nó; đổi sang IVFFlat sẽ lọc được qua <code>passages</code>."
    ],
    [
     "Copying <code>valid_to</code> and <code>access</code> onto <code>pieces</code> is equally safe because foreign keys sync duplicated columns automatically.",
     "Chép cả <code>valid_to</code> và <code>access</code> sang <code>pieces</code> cũng an toàn vì khoá ngoại tự đồng bộ mọi cột chép trùng."
    ],
    [
     "Keep <code>customer_id</code> on <code>passages</code> and build the HNSW index on <code>passages</code> referencing <code>pieces.embedding</code> via a subquery.",
     "Giữ <code>customer_id</code> trên <code>passages</code> rồi dựng index HNSW trên <code>passages</code> trỏ tới <code>pieces.embedding</code> bằng truy vấn con."
    ]
   ],
   "so_dung": 1,
   "gtEn": "PostgreSQL indexes — including partial indexes — can only inspect columns belonging to the indexed table itself. Controlled denormalization of <code>customer_id</code> onto <code>pieces</code> works because a document almost never moves between tenants and a single pipeline owns writes, whereas duplicating mutable fields like <code>valid_to</code> or <code>access</code> risks drift because foreign keys do not copy column updates.",
   "gtVi": "Index của PostgreSQL — kể cả index một phần — chỉ đọc được cột trên chính bảng được đánh index. Chép có kiểm soát <code>customer_id</code> sang <code>pieces</code> chấp nhận được vì một tài liệu hầu như không đổi khách hàng và chỉ có một pipeline ghi, còn chép các cột hay đổi như <code>valid_to</code> hay <code>access</code> rất dễ lệch vì khoá ngoại không tự sao chép giá trị khi cập nhật."
  },
  {
   "ch": 4,
   "nguon": "rag-4-5-lab",
   "en": "Your <code>sync()</code> function acquires <code>pg_try_advisory_lock(20261223)</code> at startup and calls <code>pg_advisory_unlock(20261223)</code> in a <code>finally</code> block. During mutation testing, you delete the unlock call, yet your concurrency test still passes when each test opens and closes its own database connection. Why did the test miss this bug, and what breaks in production?",
   "vi": "Hàm <code>sync()</code> lấy khoá <code>pg_try_advisory_lock(20261223)</code> lúc bắt đầu và gọi <code>pg_advisory_unlock(20261223)</code> trong khối <code>finally</code>. Khi phá thử (mutation testing), bạn xoá dòng mở khoá nhưng test chạy song song vẫn xanh vì mỗi test tự mở rồi đóng kết nối cơ sở dữ liệu. Vì sao test bỏ lọt lỗi này và production sẽ hỏng gì?",
   "pa": [
    [
     "Closing a test connection auto-releases session locks; a long-lived worker keeps it held, blocking syncs on other sessions.",
     "Đóng kết nối test tự nhả khoá cấp phiên; tiến trình giữ kết nối lâu sẽ giữ chặt khoá, chặn sync ở kết nối khác."
    ],
    [
     "<code>pg_try_advisory_lock</code> releases automatically on transaction commit, so unlock is only needed after an exception.",
     "<code>pg_try_advisory_lock</code> tự nhả lúc giao dịch commit, nên chỉ cần gọi mở khoá khi có ngoại lệ xảy ra."
    ],
    [
     "<code>pytest</code> clears PostgreSQL advisory locks between assertions in the same test, so missing unlocks cannot be tested.",
     "<code>pytest</code> tự xoá advisory lock giữa các lệnh <code>assert</code> trong cùng test nên không thể bắt lỗi thiếu mở khoá."
    ],
    [
     "PostgreSQL ignores <code>pg_advisory_unlock</code> under <code>autocommit=True</code>, so deleting it only affects manual-commit sessions.",
     "PostgreSQL bỏ qua <code>pg_advisory_unlock</code> khi bật <code>autocommit=True</code> nên chỉ ảnh hưởng các phiên commit thủ công."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>pg_try_advisory_lock</code> is a session-level lock (unlike <code>pg_try_advisory_xact_lock</code>, which ends at commit): closing the connection at the end of a test silently frees it, whereas a long-lived worker keeps holding the lock and blocks sync runs on other sessions (the same session is reentrant). To catch a missing unlock, keep the first connection open after <code>sync()</code> finishes and verify that a second connection can acquire the lock.",
   "gtVi": "<code>pg_try_advisory_lock</code> là khoá cấp phiên kết nối (khác với khoá cấp giao dịch kết thúc lúc commit): khi test đóng kết nối thì PostgreSQL tự nhả khoá nên test vẫn xanh, còn tiến trình giữ kết nối lâu sẽ giữ chặt khoá và chặn các lượt sync từ kết nối khác (cùng phiên thì có tính tái nhập). Muốn bắt lỗi thiếu mở khoá, phải giữ kết nối đầu vẫn mở sau khi <code>sync()</code> chạy xong rồi kiểm xem kết nối thứ hai có lấy được khoá hay không."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "points": 4,
   "en": "<p>Implement a filtered vector retriever with a context character budget using only the Python standard library.</p><p>Write two functions:</p><ol><li><code>cosine(a: list[float], b: list[float]) -&gt; float</code>:<ul><li>If <code>len(a) != len(b)</code>, raise <code>ValueError(\"dimension mismatch\")</code>.</li><li>If any element in <code>a</code> or <code>b</code> is not finite (<code>NaN</code> or <code>Inf</code>), raise <code>ValueError(\"non-finite value\")</code>.</li><li>Compute cosine similarity <code>dot(a, b) / (norm(a) * norm(b))</code> (assume finite inputs have ordinary magnitudes so intermediate squares and products neither overflow nor underflow). If either vector has norm <code>0</code> (or both are empty), return <code>0.0</code>.</li></ul></li><li><code>retrieve_context(query_vec, chunks, as_of, role, k, char_budget) -&gt; list[tuple[str, int, float]]</code>:<ul><li>Each item in <code>chunks</code> is a dict with keys <code>passage_id</code> (str), <code>part</code> (int), <code>text</code> (str), <code>valid_from</code> (str, ISO <code>YYYY-MM-DD</code> or <code>\"\"</code>), <code>valid_to</code> (str, ISO <code>YYYY-MM-DD</code> or <code>\"\"</code>), <code>access</code> (str), <code>binding</code> (bool), and <code>vector</code> (list[float]).</li><li>If <code>k &lt;= 0</code> or <code>char_budget &lt;= 0</code>, return <code>[]</code>.</li><li><b>Pre-filter</b> eligible chunks BEFORE ranking and taking top <code>k</code>. A chunk is eligible only if ALL hold: <code>binding</code> is <code>True</code>; <code>access</code> is <code>\"everyone\"</code> or equals <code>role</code> (exact match); <code>valid_from</code> is non-empty and <code>valid_from &lt;= as_of</code>; if <code>valid_to</code> is non-empty, <code>as_of &lt;= valid_to</code> (both boundary dates are inclusive).</li><li>Score each eligible chunk with <code>cosine(query_vec, chunk[\"vector\"])</code> and sort directly by the unrounded float <code>(-score, chunk[\"passage_id\"], chunk[\"part\"])</code> (test inputs avoid floating-point near-ties between rescaled collinear vectors; apply <code>round(score, 4)</code> only when emitting output tuples).</li><li>Walk the sorted eligible chunks: skip if <code>(passage_id, part)</code> was already selected; skip the chunk whole (do NOT truncate and do NOT stop scanning) if adding <code>len(chunk[\"text\"])</code> would exceed <code>char_budget</code>. Otherwise append <code>(passage_id, part, round(score, 4))</code>, record <code>(passage_id, part)</code> as selected, add <code>len(chunk[\"text\"])</code> to used characters, and stop once <code>k</code> chunks are selected.</li></ul></li></ol>",
   "vi": "<p>Cài đặt bộ truy xuất vector có lọc metadata và giới hạn ngân sách ký tự, chỉ dùng thư viện chuẩn Python.</p><p>Viết hai hàm:</p><ol><li><code>cosine(a: list[float], b: list[float]) -&gt; float</code>:<ul><li>Nếu <code>len(a) != len(b)</code>, ném <code>ValueError(\"dimension mismatch\")</code>.</li><li>Nếu có phần tử nào trong <code>a</code> hoặc <code>b</code> không hữu hạn (<code>NaN</code> hoặc <code>Inf</code>), ném <code>ValueError(\"non-finite value\")</code>.</li><li>Tính độ tương đồng cosine <code>dot(a, b) / (norm(a) * norm(b))</code> (giả định các phần tử hữu hạn có độ lớn thông thường để tổng bình phương và tích trung gian không tràn về vô cực hay tụt về 0). Nếu một trong hai vector có độ dài bằng <code>0</code> (hoặc cả hai rỗng), trả về <code>0.0</code>.</li></ul></li><li><code>retrieve_context(query_vec, chunks, as_of, role, k, char_budget) -&gt; list[tuple[str, int, float]]</code>:<ul><li>Mỗi phần tử trong <code>chunks</code> là một dict có các khoá: <code>passage_id</code> (str), <code>part</code> (int), <code>text</code> (str), <code>valid_from</code> (str, dạng ISO <code>YYYY-MM-DD</code> hoặc <code>\"\"</code>), <code>valid_to</code> (str, dạng ISO <code>YYYY-MM-DD</code> hoặc <code>\"\"</code>), <code>access</code> (str), <code>binding</code> (bool) và <code>vector</code> (list[float]).</li><li>Nếu <code>k &lt;= 0</code> hoặc <code>char_budget &lt;= 0</code>, trả về <code>[]</code>.</li><li><b>Lọc trước</b> các đoạn hợp lệ TRƯỚC khi xếp hạng và lấy <code>k</code> đoạn đầu. Một đoạn hợp lệ chỉ khi thoả TẤT CẢ: <code>binding</code> là <code>True</code>; <code>access</code> là <code>\"everyone\"</code> hoặc bằng đúng <code>role</code> (phân biệt hoa thường); <code>valid_from</code> không rỗng và <code>valid_from &lt;= as_of</code>; nếu <code>valid_to</code> không rỗng thì <code>as_of &lt;= valid_to</code> (tính cả hai ngày biên).</li><li>Chấm điểm từng đoạn hợp lệ bằng <code>cosine(query_vec, chunk[\"vector\"])</code> và sắp xếp trực tiếp theo số thực chưa làm tròn <code>(-score, chunk[\"passage_id\"], chunk[\"part\"])</code> (bộ kiểm thử không có trường hợp suýt hoà do sai số dấu phẩy động giữa hai vector cùng hướng khác độ dài; chỉ dùng <code>round(score, 4)</code> khi tạo tuple kết quả).</li><li>Duyệt danh sách đã sắp: bỏ qua nếu cặp <code>(passage_id, part)</code> đã được chọn trước đó; nếu cộng <code>len(chunk[\"text\"])</code> vượt quá <code>char_budget</code> thì bỏ nguyên đoạn đó (KHÔNG cắt cụt và KHÔNG dừng vòng lặp để các đoạn ngắn hơn phía sau vẫn vào được). Ngược lại, thêm <code>(passage_id, part, round(score, 4))</code> vào kết quả, đánh dấu đã chọn, cộng độ dài vào tổng đã dùng, và dừng khi đủ <code>k</code> đoạn.</li></ul></li></ol>",
   "cho": "import math\n",
   "viet": "def cosine(a: list[float], b: list[float]) -> float:\n    # write your solution here\n    pass\n\n\ndef retrieve_context(\n    query_vec: list[float],\n    chunks: list[dict],\n    as_of: str,\n    role: str,\n    k: int,\n    char_budget: int,\n) -> list[tuple[str, int, float]]:\n    # write your solution here\n    pass\n",
   "chay": "# Test cosine edge cases and validation\nprint(\"cos unit:\", round(cosine([1.0, 0.0], [5.0, 0.0]), 4))\nprint(\"cos zero:\", cosine([0.0, 0.0], [1.0, 2.0]))\nprint(\"cos opp:\", round(cosine([1.0, 1.0], [-2.0, -2.0]), 4))\nfor label, fn in (\n    (\"mismatch\", lambda: cosine([1.0, 0.0], [1.0])),\n    (\"nan\", lambda: cosine([1.0, math.nan], [1.0, 0.0])),\n    (\"inf\", lambda: cosine([1.0, 0.0], [math.inf, 0.0])),\n):\n    try:\n        fn()\n        print(label, \"no error\")\n    except ValueError as err:\n        print(label, type(err).__name__)\n\nchunks = [\n    # Unnormalized long vector: high dot product, worse angle than POL-26\n    {\"passage_id\": \"LOUD-1\", \"part\": 1, \"text\": \"Loud rule.\", \"valid_from\": \"2026-01-01\", \"valid_to\": \"\", \"access\": \"everyone\", \"binding\": True, \"vector\": [8.0, 6.0]},\n    # Active 2026 rule (exact match angle)\n    {\"passage_id\": \"POL-26\", \"part\": 1, \"text\": \"Five paid days.\", \"valid_from\": \"2026-01-01\", \"valid_to\": \"\", \"access\": \"everyone\", \"binding\": True, \"vector\": [1.0, 0.0]},\n    # Duplicate entry for POL-26 part 1\n    {\"passage_id\": \"POL-26\", \"part\": 1, \"text\": \"Five paid days.\", \"valid_from\": \"2026-01-01\", \"valid_to\": \"\", \"access\": \"everyone\", \"binding\": True, \"vector\": [1.0, 0.0]},\n    # Oversized active rule (high score, does not fit tight budget)\n    {\"passage_id\": \"BIG-1\", \"part\": 1, \"text\": \"x\" * 50, \"valid_from\": \"2026-01-01\", \"valid_to\": \"\", \"access\": \"everyone\", \"binding\": True, \"vector\": [0.99, 0.14]},\n    # Small active rule behind BIG-1\n    {\"passage_id\": \"SMALL-1\", \"part\": 1, \"text\": \"Notify HR.\", \"valid_from\": \"2026-01-01\", \"valid_to\": \"\", \"access\": \"everyone\", \"binding\": True, \"vector\": [0.7, 0.71]},\n    # 2025 rule ending 2025-12-31\n    {\"passage_id\": \"POL-25\", \"part\": 1, \"text\": \"Three paid days.\", \"valid_from\": \"2024-01-01\", \"valid_to\": \"2025-12-31\", \"access\": \"everyone\", \"binding\": True, \"vector\": [1.0, 0.0]},\n    # HR-only secret rule\n    {\"passage_id\": \"HR-1\", \"part\": 1, \"text\": \"Salary bands.\", \"valid_from\": \"2026-01-01\", \"valid_to\": \"\", \"access\": \"hr\", \"binding\": True, \"vector\": [1.0, 0.0]},\n    # Non-binding chat message\n    {\"passage_id\": \"CHAT-1\", \"part\": 1, \"text\": \"Take 7 days!\", \"valid_from\": \"2026-01-01\", \"valid_to\": \"\", \"access\": \"everyone\", \"binding\": False, \"vector\": [1.0, 0.0]},\n    # Dirty: missing valid_from\n    {\"passage_id\": \"NODATE-1\", \"part\": 1, \"text\": \"Draft rule.\", \"valid_from\": \"\", \"valid_to\": \"\", \"access\": \"everyone\", \"binding\": True, \"vector\": [1.0, 0.0]},\n    # Dirty: backwards valid_to < valid_from\n    {\"passage_id\": \"BACK-1\", \"part\": 1, \"text\": \"Broken range.\", \"valid_from\": \"2026-06-01\", \"valid_to\": \"2026-01-01\", \"access\": \"everyone\", \"binding\": True, \"vector\": [1.0, 0.0]},\n    # Dirty: zero vector\n    {\"passage_id\": \"ZERO-1\", \"part\": 1, \"text\": \"Zero vec.\", \"valid_from\": \"2026-01-01\", \"valid_to\": \"\", \"access\": \"everyone\", \"binding\": True, \"vector\": [0.0, 0.0]},\n]\n\nq = [1.0, 0.0]\nprint(\"emp 2026 tight:\", retrieve_context(q, chunks, \"2026-12-23\", \"employee\", 3, 35))\nprint(\"hr 2026 wide:\", retrieve_context(q, chunks, \"2026-12-23\", \"hr\", 3, 100))\nprint(\"case role:\", retrieve_context(q, chunks, \"2026-12-23\", \"HR\", 2, 100))\nprint(\"last day 2025:\", retrieve_context(q, chunks, \"2025-12-31\", \"employee\", 2, 100))\nprint(\"first day 2026:\", retrieve_context(q, chunks, \"2026-01-01\", \"employee\", 2, 35))\nprint(\"zero k/budget:\", retrieve_context(q, chunks, \"2026-12-23\", \"employee\", 0, 100), retrieve_context(q, chunks, \"2026-12-23\", \"employee\", 3, 0))\nprint(\"include zero vec:\", retrieve_context(q, chunks, \"2026-12-23\", \"employee\", 5, 200))\n",
   "giai": "def cosine(a: list[float], b: list[float]) -> float:\n    if len(a) != len(b):\n        raise ValueError(\"dimension mismatch\")\n    if not all(math.isfinite(x) for x in a) or not all(math.isfinite(y) for y in b):\n        raise ValueError(\"non-finite value\")\n    norm_a = math.sqrt(sum(x * x for x in a))\n    norm_b = math.sqrt(sum(y * y for y in b))\n    if norm_a == 0.0 or norm_b == 0.0:\n        return 0.0\n    dot = sum(x * y for x, y in zip(a, b))\n    return dot / (norm_a * norm_b)\n\n\ndef _eligible(chunk: dict, as_of: str, role: str) -> bool:\n    if not chunk[\"binding\"]:\n        return False\n    if chunk[\"access\"] not in (\"everyone\", role):\n        return False\n    start = chunk[\"valid_from\"]\n    end = chunk[\"valid_to\"]\n    if not start:\n        return False\n    if start > as_of:\n        return False\n    if end and as_of > end:\n        return False\n    return True\n\n\ndef retrieve_context(\n    query_vec: list[float],\n    chunks: list[dict],\n    as_of: str,\n    role: str,\n    k: int,\n    char_budget: int,\n) -> list[tuple[str, int, float]]:\n    if k <= 0 or char_budget <= 0:\n        return []\n    scored = [\n        (cosine(query_vec, c[\"vector\"]), c)\n        for c in chunks\n        if _eligible(c, as_of, role)\n    ]\n    scored.sort(key=lambda item: (-item[0], item[1][\"passage_id\"], item[1][\"part\"]))\n    selected: list[tuple[str, int, float]] = []\n    seen: set[tuple[str, int]] = set()\n    used = 0\n    for score, chunk in scored:\n        key = (chunk[\"passage_id\"], chunk[\"part\"])\n        if key in seen:\n            continue\n        size = len(chunk[\"text\"])\n        if used + size > char_budget:\n            continue\n        seen.add(key)\n        used += size\n        selected.append((chunk[\"passage_id\"], chunk[\"part\"], round(score, 4)))\n        if len(selected) == k:\n            break\n    return selected\n",
   "rubric": [
    [
     "cosine",
     "Validates lengths and finiteness, handles zero vectors, and computes cosine accurately",
     "Kiểm tra kích thước và số hữu hạn, xử lý vector 0 và tính đúng cosine",
     1
    ],
    [
     "prefilter",
     "Pre-filters by binding, exact access role, non-empty valid_from, and inclusive date boundaries before top-k",
     "Lọc trước theo binding, quyền đọc khớp chính xác, valid_from không rỗng và tính cả hai ngày biên trước khi lấy top-k",
     2
    ],
    [
     "budget",
     "Sorts deterministically, skips duplicate (passage_id, part), and skips oversized chunks without stopping or truncating",
     "Sắp xếp tất định, bỏ trùng (passage_id, part) và bỏ qua đoạn quá ngân sách mà không cắt cụt hay dừng sớm",
     1
    ]
   ],
   "sai": [
    [
     "raw dot product instead of cosine",
     "return dot / (norm_a * norm_b)",
     "return dot"
    ],
    [
     "break instead of continue on oversized chunk",
     "        if used + size > char_budget:\n            continue",
     "        if used + size > char_budget:\n            break"
    ],
    [
     "exclusive valid_to boundary",
     "    if end and as_of > end:",
     "    if end and as_of >= end:"
    ],
    [
     "allow missing valid_from",
     "    if not start:\n        return False",
     "    if not start:\n        return True"
    ],
    [
     "ignore binding flag",
     "    if not chunk[\"binding\"]:\n        return False",
     "    pass"
    ],
    [
     "post-filter after slicing top-k",
     "    scored = [\n        (cosine(query_vec, c[\"vector\"]), c)\n        for c in chunks\n        if _eligible(c, as_of, role)\n    ]\n    scored.sort(key=lambda item: (-item[0], item[1][\"passage_id\"], item[1][\"part\"]))",
     "    scored = [(cosine(query_vec, c[\"vector\"]), c) for c in chunks]\n    scored.sort(key=lambda item: (-item[0], item[1][\"passage_id\"], item[1][\"part\"]))\n    scored = [(s, c) for s, c in scored[:k] if _eligible(c, as_of, role)]"
    ]
   ],
   "dung": [
    [
     "use math.hypot for norms",
     "    norm_a = math.sqrt(sum(x * x for x in a))\n    norm_b = math.sqrt(sum(y * y for y in b))",
     "    norm_a = math.hypot(*a)\n    norm_b = math.hypot(*b)"
    ],
    [
     "unit-normalize vectors then take dot product",
     "    dot = sum(x * y for x, y in zip(a, b))\n    return dot / (norm_a * norm_b)",
     "    ua = [x / norm_a for x in a]\n    ub = [y / norm_b for y in b]\n    return sum(x * y for x, y in zip(ua, ub))"
    ]
   ],
   "ket_qua": "cos unit: 1.0\ncos zero: 0.0\ncos opp: -1.0\nmismatch ValueError\nnan ValueError\ninf ValueError\nemp 2026 tight: [('POL-26', 1, 1.0), ('LOUD-1', 1, 0.8), ('SMALL-1', 1, 0.7021)]\nhr 2026 wide: [('HR-1', 1, 1.0), ('POL-26', 1, 1.0), ('BIG-1', 1, 0.9901)]\ncase role: [('POL-26', 1, 1.0), ('BIG-1', 1, 0.9901)]\nlast day 2025: [('POL-25', 1, 1.0)]\nfirst day 2026: [('POL-26', 1, 1.0), ('LOUD-1', 1, 0.8)]\nzero k/budget: [] []\ninclude zero vec: [('POL-26', 1, 1.0), ('BIG-1', 1, 0.9901), ('LOUD-1', 1, 0.8), ('SMALL-1', 1, 0.7021), ('ZERO-1', 1, 0.0)]"
  },
  {
   "id": "PT1-B",
   "points": 4,
   "en": "<p>Implement an idempotent document ingestion sync planner with NFC fingerprinting, duplicate-ID protection, and per-source deletion guardrails, using only the Python standard library.</p><p>Starter code provides <code>hash_parts(parts: list) -&gt; str</code> which returns a 16-character SHA-256 hex digest of a JSON list.</p><p>Write two functions:</p><ol><li><code>doc_fingerprint(recipe: str, doc: dict) -&gt; str</code>:<ul><li>Normalize <code>doc[\"title\"]</code> and <code>doc[\"text\"]</code> to Unicode <code>NFC</code> (<code>unicodedata.normalize(\"NFC\", ...)</code>).</li><li>Return <code>hash_parts([recipe, nfc_title, nfc_text, doc[\"valid_from\"], doc[\"valid_to\"], doc[\"access\"], doc[\"binding\"]])</code>.</li></ul></li><li><code>plan_sync(existing, incoming, broken_origins, recipe, most_lost=0.1) -&gt; dict</code>:<ul><li><code>existing</code> maps <code>passage_id -&gt; {\"origin\": str, \"fingerprint\": str}</code> (current rows in the database).</li><li><code>incoming</code> is a list of document dicts, each with keys <code>origin</code>, <code>id</code>, <code>title</code>, <code>text</code>, <code>valid_from</code>, <code>valid_to</code>, <code>access</code>, <code>binding</code>.</li><li><code>broken_origins</code> is a <code>set[str]</code> of origin paths that failed to parse on this run (a failed file produces no records in <code>incoming</code>, so its origin is disjoint from <code>incoming</code>; if an <code>incoming</code> record still claims an <code>id</code> held by a broken origin, it counts as a duplicate claim).</li><li><b>Validate <code>most_lost</code></b>: if not finite or not <code>0.0 &lt;= most_lost &lt;= 1.0</code>, raise <code>ValueError(\"invalid most_lost\")</code>.</li><li><b>Duplicate-ID ownership check</b>: collect every owner claiming each <code>id</code>: (a) for every <code>pid, info</code> in <code>existing</code>, if <code>info[\"origin\"] in broken_origins</code>, that broken origin STILL owns <code>pid</code>; (b) every record in <code>incoming</code> claims its <code>id</code> under its <code>origin</code>. If any <code>id</code> has more than one claim (even from the same origin twice), raise <code>ValueError(f\"duplicate id: {pid}\")</code> for the smallest such <code>pid</code> in alphabetical order.</li><li><b>Classify incoming</b>: for each doc in <code>incoming</code>, compute <code>fp = doc_fingerprint(recipe, doc)</code>. If <code>doc[\"id\"]</code> is not in <code>existing</code>, classify as <code>\"new\"</code>. Else if both <code>existing[id][\"origin\"] == doc[\"origin\"]</code> and <code>existing[id][\"fingerprint\"] == fp</code>, classify as <code>\"same\"</code>. Otherwise classify as <code>\"changed\"</code>.</li><li><b>Deletions and per-source guardrail</b>: candidate deletions <code>gone</code> are all <code>pid</code> in <code>existing</code> that are not in incoming IDs AND whose <code>existing[pid][\"origin\"]</code> is NOT in <code>broken_origins</code>. Define the <b>source group</b> of an origin as the prefix before the first <code>\"/\"</code> (<code>origin.split(\"/\", 1)[0]</code>). Count total existing rows <code>before[src]</code> across all of <code>existing</code> and candidate deletions <code>lost[src]</code> across <code>gone</code>. Find all source groups (sorted alphabetically) where <code>lost[src] &gt; most_lost * before[src]</code> using standard floating-point comparison (no custom epsilon tolerance is required; test inputs avoid boundary rounding ambiguities such as <code>29/100</code> against <code>0.29</code>). If any source group exceeds the limit, set <code>deleted = []</code> and <code>blocked = [f\"{src}:{lost[src]}/{before[src]}\", ...]</code>. Otherwise set <code>deleted = sorted(gone)</code> and <code>blocked = []</code>.</li><li>Return <code>{\"new\": sorted(new), \"changed\": sorted(changed), \"same\": sorted(same), \"deleted\": deleted, \"blocked\": blocked}</code>.</li></ul></li></ol>",
   "vi": "<p>Cài đặt bộ lập kế hoạch đồng bộ nạp tài liệu luỹ đẳng (idempotent) có chuẩn hoá NFC khi tạo dấu vân tay, chặn trùng mã giữa các nguồn và chốt giới hạn xoá theo từng nguồn, chỉ dùng thư viện chuẩn Python.</p><p>Mã cho sẵn cung cấp hàm <code>hash_parts(parts: list) -&gt; str</code> trả về 16 ký tự hex đầu của mã băm SHA-256 trên danh sách JSON.</p><p>Viết hai hàm:</p><ol><li><code>doc_fingerprint(recipe: str, doc: dict) -&gt; str</code>:<ul><li>Chuẩn hoá <code>doc[\"title\"]</code> và <code>doc[\"text\"]</code> về dạng Unicode <code>NFC</code> (<code>unicodedata.normalize(\"NFC\", ...)</code>).</li><li>Trả về <code>hash_parts([recipe, nfc_title, nfc_text, doc[\"valid_from\"], doc[\"valid_to\"], doc[\"access\"], doc[\"binding\"]])</code>.</li></ul></li><li><code>plan_sync(existing, incoming, broken_origins, recipe, most_lost=0.1) -&gt; dict</code>:<ul><li><code>existing</code> ánh xạ <code>passage_id -&gt; {\"origin\": str, \"fingerprint\": str}</code> (trạng thái hiện tại trong cơ sở dữ liệu).</li><li><code>incoming</code> là danh sách dict tài liệu mới đọc được, mỗi mục có các khoá <code>origin</code>, <code>id</code>, <code>title</code>, <code>text</code>, <code>valid_from</code>, <code>valid_to</code>, <code>access</code>, <code>binding</code>.</li><li><code>broken_origins</code> là <code>set[str]</code> chứa các đường dẫn tệp bị lỗi đọc trong lượt chạy này (tệp lỗi không sinh bản ghi nào trong <code>incoming</code>, nên tập đường dẫn này tách rời với <code>incoming</code>; nếu một bản ghi trong <code>incoming</code> vẫn nhận <code>id</code> thuộc tệp hỏng thì vẫn tính là trùng mã).</li><li><b>Kiểm tra <code>most_lost</code></b>: nếu không hữu hạn hoặc không thoả <code>0.0 &lt;= most_lost &lt;= 1.0</code>, ném <code>ValueError(\"invalid most_lost\")</code>.</li><li><b>Kiểm tra chủ sở hữu tránh trùng mã</b>: gom mọi lượt nhận chủ cho từng <code>id</code>: (a) với mọi <code>pid, info</code> trong <code>existing</code>, nếu <code>info[\"origin\"] in broken_origins</code> thì tệp hỏng đó VẪN giữ quyền sở hữu <code>pid</code>; (b) mỗi bản ghi trong <code>incoming</code> nhận chủ cho <code>id</code> theo <code>origin</code> của nó. Nếu bất kỳ <code>id</code> nào có nhiều hơn một lượt nhận chủ (kể cả trùng hai lần trong cùng một tệp), ném <code>ValueError(f\"duplicate id: {pid}\")</code> cho <code>pid</code> nhỏ nhất theo thứ tự bảng chữ cái.</li><li><b>Phân loại <code>incoming</code></b>: với từng tài liệu, tính <code>fp = doc_fingerprint(recipe, doc)</code>. Nếu <code>id</code> chưa có trong <code>existing</code> thì đưa vào <code>\"new\"</code>. Nếu đã có và cả <code>origin</code> lẫn <code>fingerprint</code> đều khớp thì đưa vào <code>\"same\"</code>. Còn lại đưa vào <code>\"changed\"</code>.</li><li><b>Xoá và chốt theo từng nguồn</b>: tập ứng viên bị xoá <code>gone</code> gồm các <code>pid</code> đang có trong <code>existing</code> nhưng không có trong <code>incoming</code> VÀ có <code>origin</code> KHÔNG nằm trong <code>broken_origins</code>. Quy ước <b>nhóm nguồn</b> của một origin là phần trước dấu <code>\"/\"</code> đầu tiên (<code>origin.split(\"/\", 1)[0]</code>). Đếm tổng số dòng hiện có <code>before[src]</code> trên toàn bộ <code>existing</code> và số dòng sắp mất <code>lost[src]</code> trên <code>gone</code>. Tìm mọi nhóm nguồn (sắp theo bảng chữ cái) thoả <code>lost[src] &gt; most_lost * before[src]</code> theo phép so sánh số thực chuẩn (không cần đặt sai số epsilon riêng; bộ kiểm thử không dùng các ca biên nhạy sai số dấu phẩy động như <code>29/100</code> với <code>0.29</code>). Nếu có ít nhất một nhóm vượt ngưỡng, đặt <code>deleted = []</code> và <code>blocked = [f\"{src}:{lost[src]}/{before[src]}\", ...]</code>. Ngược lại đặt <code>deleted = sorted(gone)</code> và <code>blocked = []</code>.</li><li>Trả về <code>{\"new\": sorted(new), \"changed\": sorted(changed), \"same\": sorted(same), \"deleted\": deleted, \"blocked\": blocked}</code>.</li></ul></li></ol>",
   "cho": "import hashlib\nimport json\nimport math\nimport unicodedata\nfrom collections import Counter, defaultdict\n\n\ndef hash_parts(parts: list) -> str:\n    raw = json.dumps(parts, ensure_ascii=False).encode(\"utf-8\")\n    return hashlib.sha256(raw).hexdigest()[:16]\n",
   "viet": "def doc_fingerprint(recipe: str, doc: dict) -> str:\n    # write your solution here\n    pass\n\n\ndef plan_sync(\n    existing: dict[str, dict],\n    incoming: list[dict],\n    broken_origins: set[str],\n    recipe: str,\n    most_lost: float = 0.1,\n) -> dict:\n    # write your solution here\n    pass\n",
   "chay": "RECIPE = \"e5-small@614241f|passage: |512\"\n\ndef make_doc(origin, pid, title, text, valid_from=\"2026-01-01\", valid_to=\"\", access=\"everyone\", binding=True):\n    return {\n        \"origin\": origin, \"id\": pid, \"title\": title, \"text\": text,\n        \"valid_from\": valid_from, \"valid_to\": valid_to, \"access\": access, \"binding\": binding,\n    }\n\ndef seed_existing(docs, recipe=RECIPE):\n    return {\n        d[\"id\"]: {\"origin\": d[\"origin\"], \"fingerprint\": doc_fingerprint(recipe, d)}\n        for d in docs\n    }\n\n# 1. NFC vs NFD fingerprint equality\nd_nfc = make_doc(\"handbook/leave.md\", \"HB-1\", \"Nghỉ cưới\", \"Được nghỉ 5 ngày.\")\nd_nfd = make_doc(\"handbook/leave.md\", \"HB-1\", unicodedata.normalize(\"NFD\", \"Nghỉ cưới\"), unicodedata.normalize(\"NFD\", \"Được nghỉ 5 ngày.\"))\nprint(\"nfc equal:\", doc_fingerprint(RECIPE, d_nfc) == doc_fingerprint(RECIPE, d_nfd))\n\n# 2. Normal sync: same (via NFD), label change, file rename, new doc, broken file preserved\nbase = [\n    d_nfc,\n    make_doc(\"handbook/salary.md\", \"HB-2\", \"Salary\", \"Bands.\", access=\"hr\"),\n    make_doc(\"handbook/old-name.md\", \"HB-3\", \"Card\", \"50k.\"),\n    make_doc(\"handbook/broken.md\", \"HB-4\", \"Safety\", \"Wear helmet.\"),\n    *[make_doc(\"law/code.pdf\", f\"L-{i:02d}\", f\"Art {i}\", f\"Body {i}\") for i in range(1, 21)],\n]\nexisting = seed_existing(base)\nincoming = [\n    d_nfd,\n    make_doc(\"handbook/salary.md\", \"HB-2\", \"Salary\", \"Bands.\", access=\"everyone\"),\n    make_doc(\"handbook/new-name.md\", \"HB-3\", \"Card\", \"50k.\"),\n    make_doc(\"handbook/new.md\", \"HB-5\", \"Remote\", \"Two days.\"),\n    *[make_doc(\"law/code.pdf\", f\"L-{i:02d}\", f\"Art {i}\", f\"Body {i}\") for i in range(1, 20)],\n]\nprint(\"mixed sync:\", plan_sync(existing, incoming, {\"handbook/broken.md\"}, RECIPE, most_lost=0.1))\n\n# 3. Recipe change marks all unchanged docs as changed\nprint(\"recipe swap:\", plan_sync(seed_existing([d_nfc]), [d_nfc], set(), \"new-model@v2|passage: |512\"))\n\n# 4. Small source deleted behind large source: 2/22 = 9.1% globally, but 2/2 = 100% for handbook\nlaw_only = [make_doc(\"law/code.pdf\", f\"L-{i:02d}\", f\"Art {i}\", f\"Body {i}\") for i in range(1, 21)]\nsmall_hb = [\n    make_doc(\"handbook/a.md\", \"HB-1\", \"Leave\", \"5 days.\"),\n    make_doc(\"handbook/b.md\", \"HB-2\", \"Card\", \"50k.\"),\n]\nex_guard = seed_existing(law_only + small_hb)\nprint(\"guard block:\", plan_sync(ex_guard, law_only, set(), RECIPE, most_lost=0.1))\nprint(\"guard allow:\", plan_sync(ex_guard, law_only, set(), RECIPE, most_lost=1.0))\n\n# 5. Error cases: invalid most_lost, duplicate ID in incoming, hijack of broken file ID\nfor label, fn in (\n    (\"most_lost 50\", lambda: plan_sync(ex_guard, law_only, set(), RECIPE, most_lost=50)),\n    (\"most_lost nan\", lambda: plan_sync(ex_guard, law_only, set(), RECIPE, most_lost=float(\"nan\"))),\n    (\"most_lost neg\", lambda: plan_sync(ex_guard, law_only, set(), RECIPE, most_lost=-0.1)),\n    (\"dup incoming\", lambda: plan_sync({}, [d_nfc, make_doc(\"handbook/evil.md\", \"HB-1\", \"Fake\", \"30 days.\")], set(), RECIPE)),\n    (\"hijack broken\", lambda: plan_sync(existing, [make_doc(\"handbook/evil.md\", \"HB-4\", \"Fake\", \"No helmet.\")], {\"handbook/broken.md\"}, RECIPE)),\n):\n    try:\n        fn()\n        print(label, \"no error\")\n    except ValueError as err:\n        print(label, err)\n",
   "giai": "def doc_fingerprint(recipe: str, doc: dict) -> str:\n    nfc_title = unicodedata.normalize(\"NFC\", doc[\"title\"])\n    nfc_text = unicodedata.normalize(\"NFC\", doc[\"text\"])\n    return hash_parts([\n        recipe,\n        nfc_title,\n        nfc_text,\n        doc[\"valid_from\"],\n        doc[\"valid_to\"],\n        doc[\"access\"],\n        doc[\"binding\"],\n    ])\n\n\ndef plan_sync(\n    existing: dict[str, dict],\n    incoming: list[dict],\n    broken_origins: set[str],\n    recipe: str,\n    most_lost: float = 0.1,\n) -> dict:\n    if not math.isfinite(most_lost) or not (0.0 <= most_lost <= 1.0):\n        raise ValueError(\"invalid most_lost\")\n\n    owners: defaultdict[str, list[str]] = defaultdict(list)\n    for pid, info in existing.items():\n        if info[\"origin\"] in broken_origins:\n            owners[pid].append(info[\"origin\"])\n    for doc in incoming:\n        owners[doc[\"id\"]].append(doc[\"origin\"])\n    for pid in sorted(owners):\n        if len(owners[pid]) > 1:\n            raise ValueError(f\"duplicate id: {pid}\")\n\n    new_ids: list[str] = []\n    changed_ids: list[str] = []\n    same_ids: list[str] = []\n    incoming_ids: set[str] = set()\n\n    for doc in incoming:\n        pid = doc[\"id\"]\n        incoming_ids.add(pid)\n        fp = doc_fingerprint(recipe, doc)\n        if pid not in existing:\n            new_ids.append(pid)\n        elif existing[pid][\"origin\"] == doc[\"origin\"] and existing[pid][\"fingerprint\"] == fp:\n            same_ids.append(pid)\n        else:\n            changed_ids.append(pid)\n\n    gone = [\n        pid\n        for pid, info in existing.items()\n        if pid not in incoming_ids and info[\"origin\"] not in broken_origins\n    ]\n\n    before = Counter(info[\"origin\"].split(\"/\", 1)[0] for info in existing.values())\n    lost = Counter(existing[pid][\"origin\"].split(\"/\", 1)[0] for pid in gone)\n    blocked = [\n        f\"{src}:{lost[src]}/{before[src]}\"\n        for src in sorted(lost)\n        if lost[src] > most_lost * before[src]\n    ]\n\n    return {\n        \"new\": sorted(new_ids),\n        \"changed\": sorted(changed_ids),\n        \"same\": sorted(same_ids),\n        \"deleted\": [] if blocked else sorted(gone),\n        \"blocked\": blocked,\n    }\n",
   "rubric": [
    [
     "fingerprint",
     "Normalizes title and text to NFC and hashes recipe plus all metadata fields",
     "Chuẩn hoá title và text về NFC và đưa cả recipe lẫn mọi trường metadata vào dấu vân tay",
     1
    ],
    [
     "ownership",
     "Validates most_lost (including NaN) and rejects duplicate IDs including hijacks of broken origins",
     "Kiểm tra most_lost (kể cả NaN) và chặn trùng mã kể cả khi tệp thật bị hỏng",
     1
    ],
    [
     "classify",
     "Accurately classifies new, same, and changed (including metadata changes and file renames) while preserving broken files",
     "Phân loại đúng new, same, changed (gồm đổi nhãn và đổi tên tệp) và giữ nguyên tệp bị hỏng",
     1
    ],
    [
     "guardrail",
     "Computes deletion threshold per source group and cancels all deletions when any source exceeds most_lost",
     "Tính chốt tỉ lệ xoá riêng cho từng nhóm nguồn và huỷ xoá khi có nguồn vượt most_lost",
     1
    ]
   ],
   "sai": [
    [
     "global deletion cap instead of per-source",
     "    before = Counter(info[\"origin\"].split(\"/\", 1)[0] for info in existing.values())\n    lost = Counter(existing[pid][\"origin\"].split(\"/\", 1)[0] for pid in gone)",
     "    before = Counter(\"all\" for _ in existing.values())\n    lost = Counter(\"all\" for _ in gone)"
    ],
    [
     "delete rows of broken files",
     "        if pid not in incoming_ids and info[\"origin\"] not in broken_origins",
     "        if pid not in incoming_ids"
    ],
    [
     "ignore broken file ownership during duplicate check",
     "    for pid, info in existing.items():\n        if info[\"origin\"] in broken_origins:\n            owners[pid].append(info[\"origin\"])",
     "    pass"
    ],
    [
     "forget NFC normalization",
     "    nfc_title = unicodedata.normalize(\"NFC\", doc[\"title\"])\n    nfc_text = unicodedata.normalize(\"NFC\", doc[\"text\"])",
     "    nfc_title = doc[\"title\"]\n    nfc_text = doc[\"text\"]"
    ],
    [
     "omit recipe and metadata from fingerprint",
     "    return hash_parts([\n        recipe,\n        nfc_title,\n        nfc_text,\n        doc[\"valid_from\"],\n        doc[\"valid_to\"],\n        doc[\"access\"],\n        doc[\"binding\"],\n    ])",
     "    return hash_parts([nfc_title, nfc_text])"
    ],
    [
     "skip most_lost range validation",
     "    if not math.isfinite(most_lost) or not (0.0 <= most_lost <= 1.0):\n        raise ValueError(\"invalid most_lost\")",
     "    pass"
    ]
   ],
   "dung": [
    [
     "check most_lost using chained comparison only",
     "    if not math.isfinite(most_lost) or not (0.0 <= most_lost <= 1.0):",
     "    if not (0.0 <= most_lost <= 1.0):"
    ],
    [
     "count source groups with plain dicts instead of Counter",
     "    before = Counter(info[\"origin\"].split(\"/\", 1)[0] for info in existing.values())\n    lost = Counter(existing[pid][\"origin\"].split(\"/\", 1)[0] for pid in gone)",
     "    before: dict[str, int] = {}\n    for info in existing.values():\n        s = info[\"origin\"].partition(\"/\")[0]\n        before[s] = before.get(s, 0) + 1\n    lost: dict[str, int] = {}\n    for pid in gone:\n        s = existing[pid][\"origin\"].partition(\"/\")[0]\n        lost[s] = lost.get(s, 0) + 1"
    ]
   ],
   "ket_qua": "nfc equal: True\nmixed sync: {'new': ['HB-5'], 'changed': ['HB-2', 'HB-3'], 'same': ['HB-1', 'L-01', 'L-02', 'L-03', 'L-04', 'L-05', 'L-06', 'L-07', 'L-08', 'L-09', 'L-10', 'L-11', 'L-12', 'L-13', 'L-14', 'L-15', 'L-16', 'L-17', 'L-18', 'L-19'], 'deleted': ['L-20'], 'blocked': []}\nrecipe swap: {'new': [], 'changed': ['HB-1'], 'same': [], 'deleted': [], 'blocked': []}\nguard block: {'new': [], 'changed': [], 'same': ['L-01', 'L-02', 'L-03', 'L-04', 'L-05', 'L-06', 'L-07', 'L-08', 'L-09', 'L-10', 'L-11', 'L-12', 'L-13', 'L-14', 'L-15', 'L-16', 'L-17', 'L-18', 'L-19', 'L-20'], 'deleted': [], 'blocked': ['handbook:2/2']}\nguard allow: {'new': [], 'changed': [], 'same': ['L-01', 'L-02', 'L-03', 'L-04', 'L-05', 'L-06', 'L-07', 'L-08', 'L-09', 'L-10', 'L-11', 'L-12', 'L-13', 'L-14', 'L-15', 'L-16', 'L-17', 'L-18', 'L-19', 'L-20'], 'deleted': ['HB-1', 'HB-2'], 'blocked': []}\nmost_lost 50 invalid most_lost\nmost_lost nan invalid most_lost\nmost_lost neg invalid most_lost\ndup incoming duplicate id: HB-1\nhijack broken duplicate id: HB-4"
  }
 ]
});
