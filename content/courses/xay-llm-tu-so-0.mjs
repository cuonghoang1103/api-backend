/**
 * Tự xây một mô hình ngôn ngữ nhỏ từ số 0 — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 08/12/2026 (đợt AI Engineer).
 * Mục đích: cho người học THẤY các phòng lab làm ra một LLM thế nào (tokenizer → pretraining → SFT → RLHF/DPO → đánh giá → an toàn),
 * ở quy mô học được trên CPU/MPS của Mac hoặc GPU Colab. Soạn chi tiết SAU bằng làn ~/Documents/claude-scratch-ae6/agy-a-xay-llm-tu-so-0.
 * Không trùng: deep-learning (tensor, autograd, vòng huấn luyện, Ch5 attention, Ch6 Transformer ở mức kiến trúc, Ch8 fine-tune bằng Hugging Face)
 * ⇒ ở đây chỉ "↪ đã học ở" rồi TỰ VIẾT từng mảnh và huấn luyện từ đầu; mlops-llmops (Ch6 phục vụ LLM, Ch7 pipeline LoRA/SFT/DPO cho
 * production) ⇒ ở đây chỉ phần "bên trong" thuật toán, không vận hành; llm-apps (gọi API LLM) ⇒ chỉ nhắc khi so "dùng model" vs "làm model".
 * Ảnh bìa: người điều phối dựng.
 */
import { khung } from './_chung/khung.mjs';

export default {
  category: { slug: 'ai', name: 'AI & Tự động hoá', icon: 'Sparkles', sortOrder: 6 },
  course: {
    slug: 'xay-llm-tu-so-0',
    title: 'Build a Small Language Model from Scratch',
    level: 'ADVANCED',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/xay-llm-tu-so-0.png?v=1',
    shortDescription: 'See how labs build models like the ones you use every day, at a scale you can run: write a BPE tokenizer, embeddings and a decoder-only transformer in PyTorch, pretrain it on a small Vietnamese corpus, sample from it, then supervised fine-tuning, preference tuning (RLHF/DPO), evaluation, safety, scaling laws, distributed training and the real cost of frontier training — only with sourced numbers.|||Thấy các phòng lab làm ra những mô hình bạn dùng hằng ngày thế nào, ở quy mô bạn chạy được: tự viết tokenizer BPE, embedding và transformer decoder bằng PyTorch, pretrain trên một tập tiếng Việt nhỏ, sinh chữ, rồi fine-tune có giám sát, tinh chỉnh theo sở thích (RLHF/DPO), đánh giá, an toàn, quy luật mở rộng, huấn luyện phân tán và chi phí thật của huấn luyện mô hình lớn — chỉ với số liệu có nguồn.',
    description: 'Nhiều người nghĩ "kỹ sư AI" là người tạo ra mô hình kiểu ChatGPT hay Claude. Khoá này cho thấy công việc đó thật sự gồm những gì — bằng cách tự làm một mô hình ngôn ngữ NHỎ từ con số 0, chạy được trên CPU/Apple Silicon của máy Mac hoặc GPU miễn phí của Google Colab. Đi từ văn bản thô tới tokenizer BPE tự viết, embedding và vị trí, self-attention có mặt nạ nhân quả, khối transformer decoder hoàn chỉnh tự code bằng PyTorch; pretrain trên một tập tiếng Việt nhỏ đã làm sạch, đo loss và perplexity, sinh chữ bằng temperature/top-k/top-p; hiểu quy luật mở rộng (scaling laws) và vì sao các lab cần hàng nghìn GPU; dữ liệu ở quy mô lớn (lọc, khử trùng lặp, dữ liệu cá nhân, bản quyền); huấn luyện phân tán (DDP, FSDP, mixed precision, checkpoint) ở mức khái niệm kèm chạy thử nhỏ; biến mô hình nền thành trợ lý bằng fine-tune có giám sát (SFT), rồi tinh chỉnh theo sở thích (RLHF, DPO); đánh giá bằng benchmark và bộ eval tự viết, chống nhiễm dữ liệu thi; an toàn và alignment ở mức khái niệm; chi phí thật của huấn luyện mô hình lớn (chỉ con số có nguồn chính thức); và nghề research engineer khác AI engineer ứng dụng ở đâu. Không lặp khoá Deep Learning (kiến trúc Transformer, fine-tune bằng Hugging Face) hay MLOps & LLMOps (vận hành pipeline fine-tune) — trỏ sang khi cần.',
    whatYouLearn: 'Giải thích được một LLM làm ra thế nào từ dữ liệu tới trợ lý; tự viết tokenizer BPE và đo nó trên tiếng Việt; tự code self-attention, khối transformer decoder và vòng pretraining bằng PyTorch; huấn luyện một mô hình nhỏ sinh được câu tiếng Việt có nghĩa, đo loss/perplexity; điều khiển cách sinh chữ; đọc hiểu scaling laws và ước lượng FLOPs/bộ nhớ/thời gian cho một lần huấn luyện; làm sạch và khử trùng lặp một tập dữ liệu; chạy thử huấn luyện nhiều tiến trình và mixed precision ở quy mô nhỏ; làm SFT và DPO trên mô hình của mình; đánh giá trung thực và nhận ra nhiễm dữ liệu thi; trình bày khoảng cách giữa mô hình của bạn và mô hình của các lab lớn bằng con số có nguồn.',
    requirements: 'Đã học Python, Toán cho ML (đặc biệt vector, ma trận, đạo hàm, xác suất, softmax/cross-entropy), Machine Learning và Deep Learning trên trang này (ít nhất vòng huấn luyện PyTorch và Chương 5–6 attention/Transformer). Máy Mac Apple Silicon (PyTorch dùng MPS) hoặc bất kỳ máy nào + Google Colab GPU miễn phí; không cần GPU riêng.',
    documentsNote: 'Tài liệu chính: bài báo "Attention Is All You Need" (arXiv 1706.03762), GPT-2 (OpenAI, 2019), GPT-3 (arXiv 2005.14165), Scaling laws (arXiv 2001.08361), Chinchilla (arXiv 2203.15556), InstructGPT/RLHF (arXiv 2203.02155), DPO (arXiv 2305.18290), BPE cho dịch máy (arXiv 1508.07909), FlashAttention (arXiv 2205.14135), RoPE (arXiv 2104.09864) • pytorch.org (tài liệu, DDP/FSDP, mixed precision, MPS) • github.com/karpathy/nanoGPT, minbpe và loạt video "Neural Networks: Zero to Hero" • huggingface.co/docs (tokenizers, datasets, TRL) • Khoá Deep Learning, MLOps & LLMOps, LLM Apps trên trang này.',
  },
  sections: khung('xllm', [
    ['Section 0 — What it really takes to make a language model', 'Mục 0 — Làm ra một mô hình ngôn ngữ thật ra cần gì', 'Dùng model, tinh chỉnh model và làm model là ba nghề khác nhau.', [
      ['bat-dau-tai-day', 'Start here (1/2) — How labs build models like ChatGPT and Claude, and what you will build here', 'Bắt đầu tại đây (1/2) — Các phòng lab làm ra mô hình kiểu ChatGPT, Claude thế nào, và bạn sẽ tự làm gì trong khoá này', 'Ba giai đoạn: pretraining → hậu huấn luyện (SFT, tinh chỉnh theo sở thích) → đánh giá và an toàn · Mốc có nguồn: Transformer 2017, GPT-2 2019, GPT-3 2020, InstructGPT 2022 · AI engineer ứng dụng vs research engineer vs research scientist · Mô hình của bạn sẽ nhỏ hơn hàng nghìn lần — và vẫn dạy được đúng nguyên lý'],
      ['bat-dau-khi-khong-co', 'Start here (2/2) — Misconceptions, honest expectations, and how to study this course', 'Bắt đầu tại đây (2/2) — Những hiểu lầm, kỳ vọng trung thực, và cách học khoá này', '"Kỹ sư AI là người tạo model" — đúng một phần · Vì sao bạn không thể (và không cần) tự train một model cỡ lab · Lộ trình: văn bản → tokenizer → transformer → pretrain → trợ lý → đánh giá · Dự án xuyên suốt: "Gấu nhỏ" — mô hình tiếng Việt tí hon của bạn'],
      ['cai-dat', 'Setting up: PyTorch on Apple Silicon (MPS) or CPU, Google Colab GPU, a reproducible project', 'Cài đặt: PyTorch trên Apple Silicon (MPS) hoặc CPU, GPU của Google Colab, một dự án tái lập được', 'Kiểm thiết bị MPS/CUDA/CPU · Seed và tính tất định · Theo dõi loss đơn giản · Chọn quy mô vừa máy'],
    ]],
    ['Chapter 1 — From text to numbers: tokenization', 'Chương 1 — Từ chữ thành số: tokenizer', 'Mô hình không đọc chữ — nó đọc mã số của từng mảnh chữ.', [
      ['ky-tu-byte', 'Characters, Unicode and bytes: why Vietnamese is harder than English', 'Ký tự, Unicode và byte: vì sao tiếng Việt khó hơn tiếng Anh', 'Mã điểm Unicode và UTF-8 · Dấu tổ hợp NFC/NFD · Tokenizer mức ký tự và mức byte · Đếm thật trên câu tiếng Việt'],
      ['bpe', 'Byte-pair encoding from scratch: training merges on your own corpus', 'BPE từ số 0: học các phép ghép trên tập văn bản của chính bạn', 'Thuật toán ghép cặp phổ biến nhất · Mã hoá và giải mã · Kích thước từ vựng đổi điều gì · So với tokenizer có sẵn'],
      ['tokenizer-thuc-te', 'Tokenizers in practice: special tokens, pre-tokenization, chat templates, and their bugs', 'Tokenizer trong thực tế: token đặc biệt, tách sơ bộ, chat template, và các lỗi kinh điển', 'BOS/EOS/PAD · Vì sao model đếm chữ cái kém · Số và khoảng trắng · Tiếng Việt tốn nhiều token hơn — hệ quả chi phí'],
    ]],
    ['Chapter 2 — The simplest language models', 'Chương 2 — Những mô hình ngôn ngữ đơn giản nhất', 'Đoán chữ tiếp theo, từ đếm tần suất tới mạng nơ-ron.', [
      ['bigram', 'Bigram models: counting, probabilities, sampling and negative log-likelihood', 'Mô hình bigram: đếm, xác suất, lấy mẫu và negative log-likelihood', 'Bảng đếm cặp chữ · Chuẩn hoá thành xác suất · Sinh chữ ngẫu nhiên · Loss là gì và vì sao dùng log'],
      ['mlp-lm', 'A neural language model: embeddings and a small MLP over a context window', 'Mô hình ngôn ngữ nơ-ron: embedding và MLP nhỏ trên một cửa sổ ngữ cảnh', 'Bảng embedding học được · Cửa sổ ngữ cảnh cố định · Train/val split và overfitting · Giới hạn của ngữ cảnh cố định'],
      ['perplexity', 'Measuring a language model: loss, perplexity, bits per byte', 'Đo một mô hình ngôn ngữ: loss, perplexity, bit trên byte', 'Perplexity bằng trực giác "số lựa chọn phân vân" · So sánh công bằng giữa tokenizer khác nhau · Mức loss của đoán ngẫu nhiên'],
    ]],
    ['Chapter 3 — Attention and the transformer decoder, by hand', 'Chương 3 — Attention và transformer decoder, tự tay viết', 'Từng mảnh của kiến trúc đứng sau các LLM hiện nay.', [
      ['neu-da-hoc-dl', 'If you took Deep Learning: attention and transformers recapped — what you will now write yourself', 'Nếu đã học Deep Learning: nhắc lại attention và transformer — phần bạn sẽ tự viết', 'Link deep-learning Chương 5–6 · Khoá này: tự code, tự debug shape, tự huấn luyện · Decoder-only khác encoder-decoder'],
      ['self-attention', 'Self-attention with a causal mask, step by step, with shapes', 'Self-attention có mặt nạ nhân quả, từng bước, kèm kích thước tensor', 'Query/key/value · Chia √d · Mặt nạ tam giác để không nhìn tương lai · Kiểm bằng ví dụ 4 token'],
      ['multi-head-block', 'Multi-head attention, MLP, residual connections and layer norm: one transformer block', 'Multi-head attention, MLP, kết nối tắt và layer norm: một khối transformer', 'Vì sao nhiều đầu · Pre-norm vs post-norm · Kết nối tắt giúp gradient · Đếm tham số của một khối'],
      ['vi-tri', 'Position: learned embeddings, sinusoidal, and RoPE', 'Vị trí: embedding học được, hình sin, và RoPE', 'Attention không biết thứ tự · Ba cách đưa vị trí vào · Độ dài ngữ cảnh và kéo dài ngữ cảnh ở mức khái niệm'],
      ['mini-gpt', 'Assembling a mini GPT: the full model in about two hundred lines', 'Ráp một mini GPT: cả mô hình trong khoảng hai trăm dòng', 'Embedding → N khối → layer norm → đầu ra · Chia sẻ trọng số embedding · Khởi tạo · Chạy thử forward và đếm tham số'],
    ]],
    ['Chapter 4 — Pretraining your model', 'Chương 4 — Pretrain mô hình của bạn', 'Huấn luyện từ đầu trên một tập tiếng Việt nhỏ.', [
      ['du-lieu-nho', 'Building a small clean Vietnamese corpus: sources, licenses, cleaning, splits', 'Dựng một tập tiếng Việt nhỏ và sạch: nguồn, giấy phép, làm sạch, chia tập', 'Chỉ dùng văn bản được phép · Chuẩn hoá Unicode · Bỏ trùng lặp · Tách train/val không rò'],
      ['vong-pretrain', 'The pretraining loop: batches of sequences, AdamW, learning-rate warmup and decay, gradient clipping', 'Vòng pretrain: lô chuỗi, AdamW, khởi động và giảm learning rate, cắt gradient', 'Lấy đoạn ngẫu nhiên từ tập token · Lịch learning rate · Theo dõi loss train/val · Lưu checkpoint'],
      ['debug-train', 'When training goes wrong: loss spikes, NaN, overfitting a tiny corpus, silent bugs', 'Khi huấn luyện hỏng: loss vọt, NaN, học thuộc tập nhỏ, lỗi câm', 'Overfit một batch để kiểm mã · Kiểm mặt nạ nhân quả bị rò · Learning rate quá cao · Đọc đường cong loss'],
      ['hieu-nang', 'Making it faster on a laptop: MPS/CPU, batch size, gradient accumulation, compile, flash attention at a glance', 'Chạy nhanh hơn trên laptop: MPS/CPU, cỡ batch, cộng dồn gradient, compile, flash attention nhìn tổng thể', 'Đo token mỗi giây · Đánh đổi bộ nhớ và tốc độ · Khi nào chuyển sang Colab GPU'],
    ]],
    ['Chapter 5 — Generating text', 'Chương 5 — Sinh văn bản', 'Từ xác suất token tới câu chữ.', [
      ['sampling', 'Greedy, temperature, top-k and top-p sampling, and repetition', 'Tham lam, temperature, top-k và top-p, và chuyện lặp lại', 'Cùng một mô hình, nhiều tính cách · Vì sao tham lam hay lặp · Thử trên mô hình của bạn'],
      ['kv-cache', 'Inference efficiency: the KV cache, context length and memory', 'Hiệu quả suy luận: KV cache, độ dài ngữ cảnh và bộ nhớ', 'Không tính lại cái đã tính · Bộ nhớ tăng theo ngữ cảnh · Liên hệ phục vụ LLM ở khoá mlops-llmops'],
      ['luong-tu-hoa', 'Making it small: quantization basics and running your model on CPU', 'Làm nhỏ lại: lượng tử hoá cơ bản và chạy mô hình trên CPU', 'Số thực 32/16/8/4 bit · Mất chất lượng đo bằng perplexity · Xuất trọng số'],
    ]],
    ['Chapter 6 — Scale: why labs need thousands of GPUs', 'Chương 6 — Quy mô: vì sao các lab cần hàng nghìn GPU', 'Quy luật mở rộng và phép tính chi phí.', [
      ['scaling-laws', 'Scaling laws: loss vs parameters, data and compute; the Chinchilla result', 'Quy luật mở rộng: loss theo số tham số, dữ liệu và tính toán; kết quả Chinchilla', 'Đọc hai bài báo gốc · Cân bằng tham số và token · Tự vẽ đường mở rộng bằng vài mô hình nhỏ của bạn'],
      ['flops-bo-nho', 'Back-of-the-envelope: FLOPs, memory and time for a training run', 'Ước lượng trên giấy: FLOPs, bộ nhớ và thời gian cho một lần huấn luyện', 'Quy tắc xấp xỉ 6 × tham số × token · Bộ nhớ cho trọng số, gradient, trạng thái optimizer, activation · Chỉ dùng giả định ghi rõ'],
      ['chi-phi-that', 'The real cost of frontier training: only numbers with official sources', 'Chi phí thật của huấn luyện mô hình lớn: chỉ con số có nguồn chính thức', 'Đọc báo cáo kỹ thuật của các lab · Phần công bố và phần không công bố · Vì sao ước tính trên báo chí chênh nhau nhiều'],
    ]],
    ['Chapter 7 — Data at scale', 'Chương 7 — Dữ liệu ở quy mô lớn', 'Dữ liệu quyết định chất lượng nhiều không kém kiến trúc.', [
      ['nguon-du-lieu', 'Where pretraining data comes from: web crawls, books, code, and the legal and ethical questions', 'Dữ liệu pretrain đến từ đâu: thu thập web, sách, mã nguồn, và câu hỏi pháp lý, đạo đức', 'Common Crawl ở mức khái niệm · Giấy phép và bản quyền · Robots.txt và quyền từ chối · Dữ liệu tiếng Việt ít hơn tiếng Anh'],
      ['loc-khu-trung', 'Filtering and deduplication: quality heuristics, near-duplicates with MinHash, removing personal data', 'Lọc và khử trùng lặp: luật chất lượng, gần trùng bằng MinHash, gỡ dữ liệu cá nhân', 'Tự viết bộ lọc chất lượng · MinHash trực giác và chạy thử · Che email/số điện thoại · Đo ảnh hưởng lên mô hình nhỏ'],
      ['tron-du-lieu', 'Data mixtures and curriculum: how much code, math, Vietnamese', 'Trộn dữ liệu và thứ tự học: bao nhiêu mã nguồn, toán, tiếng Việt', 'Tỉ lệ trộn ảnh hưởng năng lực · Dữ liệu tổng hợp do model sinh · Rủi ro khi học lại chính output của model'],
    ]],
    ['Chapter 8 — Distributed and efficient training', 'Chương 8 — Huấn luyện phân tán và hiệu quả', 'Từ một máy tới một cụm — khái niệm và chạy thử nhỏ.', [
      ['mixed-precision', 'Mixed precision: fp16, bf16, loss scaling', 'Độ chính xác hỗn hợp: fp16, bf16, loss scaling', 'Vì sao nhanh và nhẹ hơn · Tràn số và cách tránh · Chạy thử trên thiết bị bạn có'],
      ['ddp', 'Data parallel training with DDP: the idea, then a two-process run on CPU', 'Huấn luyện song song dữ liệu với DDP: ý tưởng, rồi chạy thử hai tiến trình trên CPU', 'Mỗi tiến trình một bản mô hình · All-reduce gradient · Khởi chạy bằng torchrun · Kiểm kết quả giống một tiến trình'],
      ['fsdp-3d', 'Sharding and model parallelism: FSDP/ZeRO, tensor and pipeline parallelism at a glance', 'Chia nhỏ mô hình: FSDP/ZeRO, song song tensor và pipeline nhìn tổng thể', 'Khi mô hình không vừa một GPU · Chia trọng số, gradient, trạng thái optimizer · Giao tiếp là nút thắt · Link khoá mlops-llmops'],
      ['checkpoint-su-co', 'Checkpointing, restarts and failures in long training runs', 'Checkpoint, khởi động lại và sự cố trong lần huấn luyện dài', 'Lưu và nạp lại đúng trạng thái · Máy hỏng giữa chừng · Ghi nhật ký huấn luyện · Đọc nhật ký huấn luyện công khai của các dự án mở'],
    ]],
    ['Chapter 9 — From base model to assistant', 'Chương 9 — Từ mô hình nền thành trợ lý', 'Hậu huấn luyện: SFT, RLHF, DPO.', [
      ['sft', 'Supervised fine-tuning: instruction data, chat format, loss masking — on your own model', 'Fine-tune có giám sát: dữ liệu hướng dẫn, định dạng hội thoại, che loss — trên mô hình của bạn', 'Mô hình nền chỉ nối chữ · Dữ liệu hỏi–đáp mẫu · Chỉ tính loss phần trả lời · Link deep-learning Chương 8 cho bản Hugging Face'],
      ['reward-rlhf', 'Preference data, reward models and RLHF with PPO at a conceptual level', 'Dữ liệu sở thích, mô hình phần thưởng và RLHF với PPO ở mức khái niệm', 'So sánh cặp câu trả lời · Mô hình chấm điểm · Vì sao RLHF tốn kém và khó · Theo bài InstructGPT'],
      ['dpo', 'Direct Preference Optimization: the math made simple, and a small run', 'Direct Preference Optimization: toán giải thích đơn giản, và một lần chạy nhỏ', 'Bỏ mô hình phần thưởng riêng · Công thức loss DPO từng ký hiệu · Chạy trên mô hình nhỏ và so trước/sau'],
      ['ky-thuat-khac', 'Beyond: reasoning training, distillation, model merging — what is public and what is not', 'Xa hơn: huấn luyện suy luận, chưng cất, gộp mô hình — phần công khai và phần chưa', 'Chưng cất từ mô hình lớn sang nhỏ · Tự sinh dữ liệu suy luận · Chỉ nói điều có trong báo cáo công khai'],
    ]],
    ['Chapter 10 — Evaluation', 'Chương 10 — Đánh giá', 'Biết mô hình giỏi tới đâu mà không tự lừa mình.', [
      ['benchmark', 'Benchmarks: what they measure, how they are scored, and their limits', 'Benchmark: đo gì, chấm thế nào, và giới hạn của chúng', 'Câu hỏi trắc nghiệm, sinh mã, suy luận · Chấm chính xác vs chấm bằng model · Điểm cao không có nghĩa là hữu ích'],
      ['eval-tu-viet', 'Writing your own eval set for Vietnamese and for your use case', 'Tự viết bộ đánh giá tiếng Việt và cho bài toán của bạn', 'Câu hỏi có đáp án kiểm được · Chấm tự động và người chấm · Theo dõi qua các checkpoint'],
      ['nhiem-du-lieu', 'Contamination and overfitting to benchmarks', 'Nhiễm dữ liệu thi và học tủ benchmark', 'Đề thi lọt vào dữ liệu huấn luyện · Kiểm trùng n-gram · Vì sao các lab công bố cách khử nhiễm'],
    ]],
    ['Chapter 11 — Safety and alignment, conceptually', 'Chương 11 — An toàn và alignment ở mức khái niệm', 'Mô hình làm đúng điều con người muốn — và những gì còn chưa giải được.', [
      ['alignment', 'What alignment means: helpful, honest, harmless — and how post-training shapes it', 'Alignment nghĩa là gì: hữu ích, trung thực, vô hại — và hậu huấn luyện định hình nó ra sao', 'Mô hình nền không có "ý định" · Dữ liệu sở thích mã hoá giá trị · Đánh đổi giữa hữu ích và an toàn'],
      ['red-team', 'Red teaming, jailbreaks and refusals: testing your own model responsibly', 'Red team, jailbreak và từ chối: thử mô hình của chính bạn một cách có trách nhiệm', 'Thử chủ động trước khi phát hành · Những kiểu tấn công phổ biến ở mức khái niệm · Chỉ thử trên mô hình của bạn'],
      ['minh-bach', 'Model cards, documentation and responsible release', 'Model card, tài liệu và phát hành có trách nhiệm', 'Viết model card cho mô hình của bạn · Nêu giới hạn và dữ liệu · Giấy phép trọng số mở'],
    ]],
    ['Chapter 12 — Careers and interviews', 'Chương 12 — Nghề nghiệp và phỏng vấn', 'Research engineer, AI engineer ứng dụng — và đường đi thực tế.', [
      ['nghe', 'Research engineer vs research scientist vs applied AI engineer: what each does all day', 'Research engineer vs research scientist vs AI engineer ứng dụng: mỗi người làm gì cả ngày', 'Kỹ năng từng vai · Vai nào hợp sinh viên Việt Nam hiện nay · Con đường từ ứng dụng sang nghiên cứu'],
      ['doc-paper', 'Reading papers and reproducing results: a practical method', 'Đọc bài báo và tái hiện kết quả: phương pháp thực tế', 'Đọc ba lượt · Tái hiện trên quy mô nhỏ · Ghi chép và chia sẻ'],
      ['cau-hoi', 'Interview questions: attention complexity, tokenization, scaling, RLHF vs DPO, KV cache', 'Câu hỏi phỏng vấn: độ phức tạp attention, tokenizer, quy mô, RLHF vs DPO, KV cache', 'Trả lời bằng ví dụ từ mô hình bạn đã làm · Câu hỏi đào sâu · Lỗi trả lời hay gặp'],
    ]],
    ['Chapter 13 — Capstone: your small Vietnamese assistant, end to end', 'Chương 13 — Dự án cuối khoá: trợ lý tiếng Việt tí hon của bạn, từ đầu tới cuối', 'Từ tập văn bản tới một mô hình trò chuyện được, có đánh giá và model card.', [
      ['pretrain', 'Data and pretraining: corpus, tokenizer, model size chosen by a compute budget', 'Dữ liệu và pretrain: tập văn bản, tokenizer, cỡ mô hình chọn theo ngân sách tính toán', 'Ước lượng trước rồi mới chạy · Nhật ký huấn luyện · Checkpoint tốt nhất theo loss val'],
      ['hau-huan-luyen', 'Post-training: SFT then DPO, with before/after comparisons', 'Hậu huấn luyện: SFT rồi DPO, có so sánh trước/sau', 'Bộ dữ liệu hội thoại nhỏ tự soạn · Cặp sở thích · Bảng ví dụ trước/sau'],
      ['danh-gia-bao-cao', 'Evaluation, model card and a demo — plus an honest comparison with frontier models', 'Đánh giá, model card và bản demo — kèm so sánh trung thực với mô hình lớn', 'Bộ eval tự viết · Model card · Giao diện chat đơn giản · Trình bày năm phút'],
    ]],
  ]),
};
