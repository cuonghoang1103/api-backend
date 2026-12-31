import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai63 = bai({
  lead: ["The LabFlow assistant runs smoothly on a developer’s laptop. At the service desk, twenty people ask about the same cancellation policy within a minute and the first reply takes too long. You’ll choose which inference engines to test and work out whether the repeated policy gives the server a useful shortcut.", "Trợ lý LabFlow chạy trơn tru trên laptop của người phát triển. Đến quầy hỗ trợ, hai mươi người cùng hỏi về một quy định huỷ phòng trong vòng một phút và phải đợi khá lâu mới thấy chữ đầu tiên. Bạn sẽ chọn engine suy luận để thử và tính xem phần quy định lặp lại giúp máy tiết kiệm được bao nhiêu việc."],
  noiDung: [
    h("What a laptop demo leaves unanswered",
      "Bản chạy thử trên laptop còn bỏ ngỏ điều gì?"),
    p("An inference engine loads model weights, turns input tokens into computations and schedules those computations on available hardware. A wrapper can also give you a convenient way to download a model and chat with it. That convenience is useful during development, but an operator still needs to know what happens when several requests compete for the same memory.",
      "Engine suy luận nạp trọng số model, biến token đầu vào thành phép tính và xếp lịch chạy trên phần cứng có sẵn. Một công cụ bao ngoài còn có thể giúp bạn tải model và trò chuyện với nó dễ dàng. Cách này tiện lúc phát triển nhưng người vận hành vẫn cần biết chuyện gì xảy ra khi nhiều lời gọi tranh nhau bộ nhớ."),
    p("Start with a constraint you can test. Suppose the service desk can tolerate a delay of two seconds before text appears and needs a correct answer about the current policy. A candidate that needs a different model format introduces another variable. Save the original model version, conversion settings and chat template so you can trace an unexpected change in the answer.",
      "Bắt đầu từ một yêu cầu đo được. Giả sử quầy hỗ trợ chấp nhận đợi hai giây trước khi chữ hiện ra và cần câu trả lời đúng với quy định hiện hành. Một ứng viên đòi định dạng model khác sẽ đưa thêm biến số vào phép so sánh. Bạn nên lưu phiên bản gốc, thiết lập chuyển đổi và mẫu hội thoại để truy nguyên khi câu trả lời bất ngờ thay đổi."),
    h("A shortlist for three different machines",
      "Danh sách thử cho ba kiểu máy"),
    p("The following deployment choices are for reading only, untested here. They describe reasons to investigate an engine, since support for a given model, device or optimisation depends on the release. A model format such as GGUF packages weights and related information for a runtime to read.",
      "Các lựa chọn triển khai sau chỉ để đọc hiểu, chưa chạy ở đây. Bảng nêu lý do để tìm hiểu từng engine vì khả năng hỗ trợ model, thiết bị hay cách tối ưu tuỳ bản phát hành. Định dạng như GGUF đóng gói trọng số cùng thông tin liên quan để chương trình chạy model đọc được."),
    bang([["Candidate", "Ứng viên"], ["Where to try it", "Nơi nên thử"], ["First question", "Câu hỏi đầu tiên"]],
      ["llama.cpp", ["Personal CPU or supported accelerator", "CPU cá nhân hoặc bộ tăng tốc được hỗ trợ"], ["Does the GGUF fit?", "Bản GGUF có vừa bộ nhớ?"]],
      ["Ollama", ["Local development and demos", "Phát triển và trình diễn cục bộ"], ["Can we pin the exact model?", "Có ghim đúng bản model được không?"]],
      ["TGI", ["Existing shared GPU service", "Dịch vụ GPU dùng chung đã có"], ["Is this release maintained for our needs?", "Bản này còn được bảo trì cho nhu cầu của ta?"]],
      ["SGLang", ["GPU service with repeated prompts", "Dịch vụ GPU có prompt lặp lại"], ["How much of the prefix is shared?", "Dùng chung được bao nhiêu phần đầu?"]],
      ["TensorRT-LLM", ["NVIDIA GPU fleet", "Cụm GPU NVIDIA"], ["What must be built for this target?", "Cần dựng gì cho đích này?"]],
      ["vLLM", ["Concurrent GPU requests", "Nhiều lời gọi đồng thời trên GPU"], ["How much cache survives peak load?", "Giờ cao điểm còn giữ được bao nhiêu cache?"]]),
    p("For an offline demonstration I would start with llama.cpp and a compatible GGUF file. If the team needs a simple local model manager, I would also try Ollama. The local inference lesson in Deep Learning covers that workflow. Record the model actually loaded, because a convenient name can hide different weights on two laptops.",
      "Để trình diễn ngoại tuyến, tôi sẽ bắt đầu với llama.cpp và tệp GGUF tương thích. Nếu nhóm cần quản lý model cục bộ đơn giản, tôi sẽ thử thêm Ollama. Bài suy luận cục bộ của khoá Deep Learning hướng dẫn quy trình đó. Ghi lại model thực sự đã nạp vì cùng một tên tiện dùng có thể che hai bộ trọng số khác nhau trên hai laptop."),
    p("For a shared service already using Text Generation Inference (TGI), the team has an existing operational baseline. Measure what migrating would save before replacing working clients and dashboards. On an NVIDIA fleet, TensorRT-LLM is worth testing when the team can maintain the optimised builds and verify that deployment targets match them.",
      "Với dịch vụ dùng chung đã chạy Text Generation Inference (TGI), nhóm có sẵn số liệu vận hành làm mốc. Đo xem chuyển hệ thống tiết kiệm được gì trước khi thay các ứng dụng gọi và bảng giám sát đang hoạt động. Trên cụm NVIDIA, TensorRT-LLM đáng thử khi nhóm có thể duy trì các bản dựng tối ưu và kiểm tra máy đích có phù hợp."),
    p("For LabFlow the interesting comparison is between two engines that can reuse earlier computation, such as SGLang and vLLM. Run the same requests with both cold and warm caches. A cold cache starts empty, while a warm one already holds material from earlier requests. If your benchmark always starts warm, the first visitor after a restart disappears from the results.",
      "Với LabFlow, phép so đáng làm là giữa hai engine có thể dùng lại kết quả tính trước đó, chẳng hạn SGLang và vLLM. Chạy cùng bộ yêu cầu khi bộ đệm nguội và khi đã nóng. Bộ đệm nguội bắt đầu trống, còn bộ đệm nóng đã giữ thông tin từ lượt trước. Nếu phép đo luôn bắt đầu khi đệm nóng, bạn sẽ bỏ sót trải nghiệm của khách đầu tiên sau khi khởi động lại."),
    h("Why the order of the prompt matters",
      "Vì sao thứ tự trong prompt quan trọng?"),
    p("To answer a question, LabFlow prepends the current rules to the visitor’s message. The shared beginning is a prefix. Prefix caching saves the attention keys and values for that exact beginning, so the next request can skip part of the initial reading stage. The model still generates a fresh answer for the new question.",
      "Để trả lời, LabFlow đặt quy định hiện hành trước tin nhắn của khách. Phần đầu chung này gọi là tiền tố (prefix). Bộ đệm tiền tố (prefix caching) giữ khoá và giá trị của phép chú ý cho đúng phần đầu ấy để lượt sau bỏ qua một phần việc đọc ban đầu. Model vẫn sinh câu trả lời mới cho câu hỏi mới."),
    soDo("A[Rules then Monday] --> C[Save rules]; B[Rules then Friday] --> C; C --> D[Read different suffixes]",
      "A[Quy định rồi thứ Hai] --> C[Giữ phần quy định]; B[Quy định rồi thứ Sáu] --> C; C --> D[Đọc phần sau khác nhau]"),
    p("Here each word stands for a whole block of tokens. We count only the work of reading inputs, assume unlimited space and start with an empty cache. Save the example as <code>prefix.py</code> and run it with Python to see how many blocks each request needs to process.",
      "Ở đây mỗi từ đại diện cho cả khối token. Ta chỉ đếm việc đọc đầu vào, giả sử bộ nhớ đủ rộng và ban đầu đệm trống. Lưu ví dụ thành <code>prefix.py</code> rồi chạy bằng Python để xem mỗi yêu cầu cần xử lý bao nhiêu khối."),
    chay(`def replay(prompts, cached):
    seen = set()
    work = 0
    for prompt in prompts:
        blocks = prompt.split()
        prefixes = [tuple(blocks[:i]) for i in range(1, len(blocks) + 1)]
        fresh = sum(p not in seen for p in prefixes)
        work += fresh if cached else len(blocks)
        print(prompt, fresh if cached else len(blocks))
        seen.update(prefixes)
    print("total", work)

traffic = ["rules hours monday", "rules hours friday", "rules cancel friday"]
replay(traffic, False)
replay(traffic, True)`, `rules hours monday 3
rules hours friday 3
rules cancel friday 3
total 9
rules hours monday 3
rules hours friday 1
rules cancel friday 2
total 6`, 'python'),
    p("The list builds every prefix ending at a block boundary. The set remembers those prefixes, and the sum counts the ones missing before this request. The last request ends in Friday like the second one, but the preceding word changed. Its final block depends on that earlier context, so only the first block can be reused.",
      "Danh sách tạo mọi tiền tố kết thúc ở ranh giới khối. Tập hợp ghi nhớ các tiền tố ấy, phép cộng đếm những phần còn thiếu trước lượt này. Lượt cuối cũng kết thúc bằng Friday như lượt thứ hai nhưng từ đứng trước đã đổi. Khối cuối phụ thuộc ngữ cảnh trước đó nên chỉ khối đầu được dùng lại."),
    p("Now imagine adding a unique request identifier before the rules. Each starting block would differ and the server would read all nine blocks again. Keep operational identifiers in request metadata where possible, and separate caches by access scope so reuse respects the boundaries between customers.",
      "Bây giờ thử đặt mã riêng của từng lời gọi trước phần quy định. Mỗi khối đầu sẽ khác nhau và máy phải đọc lại đủ chín khối. Khi có thể, giữ mã vận hành trong thông tin đi kèm lời gọi và tách bộ đệm theo phạm vi truy cập để việc dùng lại tôn trọng ranh giới giữa khách hàng."),
    p("For a fair test, keep the policy revision stable within a run and change it deliberately between runs. Ask the same question before and after the change. The answer should use the new rule even when the old prefix is still in memory, because the changed tokens lead to a different lookup. If the reply still mentions the old rule, inspect the text sent by the application before blaming the engine.",
      "Để so công bằng, giữ bản quy định ổn định trong một lượt đo rồi chủ động đổi giữa hai lượt. Đặt cùng câu hỏi trước và sau khi đổi. Câu trả lời phải dùng quy định mới dù tiền tố cũ còn trong bộ nhớ vì token đã đổi dẫn tới phép tra khác. Nếu vẫn thấy quy định cũ, kiểm tra văn bản ứng dụng gửi đi trước khi quy lỗi cho engine."),
    p("Measure reuse in blocks or tokens as well as requests. A hit on one short block and a hit on a long policy count equally as requests, yet they save very different amounts of work.",
      "Đo mức dùng lại theo khối hoặc token bên cạnh số lời gọi. Tìm thấy một khối ngắn và tìm thấy cả quy định dài đều tính là một lượt nhưng tiết kiệm lượng công việc rất khác nhau."),
    h("Can we speed up the answer itself?",
      "Có cách nào tăng tốc lúc sinh câu trả lời?"),
    p("Speculative decoding lets a cheaper draft process propose several next tokens. The target model checks the proposal together and accepts a prefix of it, then handles the first disagreement. With the appropriate verification and sampling procedure, the target distribution can be preserved. Simply trusting the draft would change the behaviour you tested.",
      "Giải mã suy đoán (speculative decoding) cho phép một tiến trình nháp ít tốn tài nguyên đề xuất vài token tiếp theo. Model đích kiểm tra cả đề xuất cùng lúc, nhận phần đầu phù hợp rồi xử lý điểm bất đồng đầu tiên. Với quy trình kiểm tra và lấy mẫu phù hợp, ta có thể giữ phân phối của model đích. Cứ tin bản nháp thì hành vi đã kiểm thử sẽ thay đổi."),
    p("A predictable phrase such as “Please select a different room” might be easy to propose. A list of unusual room names may lead to frequent rejection. Compare accepted tokens per proposal and end-to-end latency with the feature off and on, because drafting and verification both cost time.",
      "Cụm dễ đoán như “Vui lòng chọn phòng khác” có thể dễ đề xuất. Danh sách tên phòng lạ dễ khiến đề xuất bị bác nhiều lần. So số token được nhận mỗi lần đề xuất và độ trễ từ đầu đến cuối khi tắt rồi bật tính năng vì cả việc viết nháp lẫn kiểm tra đều tốn thời gian."),
    loi("A benchmark repeats one identical prompt because the team wants reproducible results. The cache stays hot and makes the service look fast even though most visitors bring different documents. Replay a fixed mix of common and rare prefixes instead.",
      "Nhóm lặp đúng một prompt trong phép đo vì muốn lặp lại được kết quả. Bộ đệm luôn nóng làm dịch vụ có vẻ nhanh dù phần lớn khách mang tài liệu khác nhau. Bạn có thể phát lại một hỗn hợp cố định gồm cả tiền tố thường gặp và hiếm gặp."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Model three synthetic LabFlow policies A, B and C, each two blocks long. Each request has a unique final question. Replay ABACAB with room for one, two and three complete policies.", "Mô phỏng ba quy định LabFlow giả lập A, B và C, mỗi quy định dài hai khối. Mỗi lượt có câu hỏi cuối riêng. Phát lại ABACAB với chỗ chứa một, hai rồi ba quy định trọn vẹn."],
    ["When space runs out, evict the least recently used policy. Print the cache after each request and calculate how many blocks you avoid reading.", "Khi thiếu chỗ, bỏ quy định lâu nhất chưa được dùng. In bộ đệm sau mỗi lượt và tính số khối tránh phải đọc."],
    ["Decide whether doubling the cache from one to two policies saves half the work. Explain what the count leaves out.", "Xem việc tăng gấp đôi bộ đệm từ một lên hai quy định có tiết kiệm được nửa công việc không. Giải thích phép đếm còn bỏ qua gì."],
  ],
  giai: [
    chay(`from collections import OrderedDict

def replay(capacity):
    cache = OrderedDict()
    hits = 0
    for key in "ABACAB":
        hits += key in cache
        cache[key] = None
        cache.move_to_end(key)
        if len(cache) > capacity:
            cache.popitem(last=False)
        print(key, "".join(cache))
    print("saved blocks", 2 * hits)

for capacity in (1, 2, 3):
    replay(capacity)`, `A A
B B
A A
C C
A A
B B
saved blocks 0
A A
B AB
A BA
C AC
A CA
B AB
saved blocks 4
A A
B AB
A BA
C BAC
A BCA
B CAB
saved blocks 6`, 'python'),
    p("The ordered dictionary moves every touched policy to the end. Removing the first one therefore evicts the oldest access. At capacity two, C evicts B and the final B misses, even though B appeared near the start.",
      "Từ điển có thứ tự đưa mỗi quy định vừa dùng xuống cuối. Xoá mục đầu sẽ loại mục lâu nhất chưa được truy cập. Với sức chứa hai, C đẩy B ra nên lượt B cuối phải đọc lại dù B đã xuất hiện gần đầu."),
    p("Two hits save four blocks out of eighteen including the six unique questions. That is about 22 percent of the reading work under this model. We still have to generate the answers and pay for cache lookups, so the reduction in total latency needs a separate measurement.",
      "Hai lượt tìm thấy giúp tiết kiệm bốn trong mười tám khối, tính cả sáu câu hỏi riêng. Đó là khoảng 22% công việc đọc theo mô hình này. Ta vẫn phải sinh câu trả lời và tra bộ đệm nên cần đo riêng mức giảm độ trễ toàn lượt."),
  ],
  tuKiem: [
    [["Can two questions reuse the same policy?", "Hai câu hỏi có thể dùng chung một quy định không?"], ["Yes, if their token sequences begin with exactly the same policy under compatible settings. The subsequent questions can differ.", "Có, nếu chuỗi token bắt đầu bằng đúng cùng quy định dưới các thiết lập tương thích. Phần câu hỏi phía sau có thể khác nhau."]],
    [["Why does a timestamp at the front hurt reuse?", "Vì sao đặt giờ ở đầu làm giảm khả năng dùng lại?"], ["It changes the prefix for each request. Later blocks depend on what came before them even when their text matches.", "Nó làm tiền tố mỗi lần khác nhau. Các khối sau còn phụ thuộc phần đứng trước dù văn bản giống hệt."]],
    [["When does drafting become expensive?", "Khi nào việc viết nháp trở nên tốn kém?"], ["Frequent disagreement means little of the proposed text survives verification. The service still pays for generating and checking those proposals.", "Bất đồng thường xuyên khiến ít chữ nháp qua được bước kiểm tra. Dịch vụ vẫn tốn công sinh và kiểm tra các đề xuất ấy."]],
    [["Why keep a cold run?", "Vì sao cần đo khi đệm nguội?"], ["A restart can empty the cache. The cold run shows how the first requests behave while it fills again.", "Khởi động lại có thể làm trống bộ đệm. Lượt đo nguội cho biết các yêu cầu đầu tiên chạy ra sao khi đệm đang đầy dần."]],
  ],
  phongVan: [
    [["Which engine would you choose for LabFlow?", "Bạn chọn engine nào cho LabFlow?"], ["“I’d start with the two that support our approved model and hardware. I’d replay the repeated policy traffic and a second set of unique questions, then choose the one that meets both latency targets with the simpler deployment.”", "“Em bắt đầu với hai engine hỗ trợ model đã duyệt và phần cứng của nhóm. Em phát lại lượt hỏi quy định lặp lại rồi thử bộ câu hỏi riêng biệt, sau đó chọn bản đạt cả hai mục tiêu độ trễ mà dễ triển khai hơn.”"]],
    [["What if a faster engine changes the answer?", "Nếu engine nhanh hơn lại đổi câu trả lời thì sao?"], ["“I’d check the conversion, chat template and decoding settings first. I’d rerun the same booking cases with those differences controlled before calling the speed gain a win.”", "“Em kiểm tra bước chuyển đổi, mẫu chat và thiết lập giải mã trước. Em sẽ chạy lại các tình huống đặt phòng khi đã kiểm soát những khác biệt ấy rồi mới kết luận tốc độ tăng có ích.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-6-4-luong-tu-hoa-phuc-vu", "6.4 — Choosing a quantized format", "6.4 — Chọn định dạng lượng tử hoá"),
  lien: [
    link("deep-learning", "dl-9-3-ggml-gioi-thieu", "Local model formats", "Định dạng model cục bộ"),
    link("llm-apps", "llm-0-1-goi-api-dau-tien", "Calling an LLM", "Gọi LLM"),
  ],
});
