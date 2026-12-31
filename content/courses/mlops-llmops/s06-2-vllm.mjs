import { bai, h, p, loi, bang, chay, link, soDo, mau } from './_chung.mjs';

export const bai62 = bai({
  lead: ["Three people ask the LabFlow assistant about opening hours while a fourth asks for a detailed explanation of a booking rejection. The short answers finish quickly, yet the next visitor waits for the long one. You’ll use a memory calculation and a scheduling trace to see what vLLM can change about that wait.", "Ba người hỏi trợ lý LabFlow về giờ mở cửa, người thứ tư muốn nghe giải thích chi tiết vì sao lượt đặt bị từ chối. Ba câu ngắn xong nhanh nhưng khách tiếp theo vẫn phải đợi câu dài. Bạn sẽ tính bộ nhớ và lần theo lịch xử lý để thấy vLLM có thể rút ngắn quãng chờ ấy ở đâu."],
  noiDung: [
    h("What stays on the GPU between words?",
      "Giữa hai lần sinh chữ, GPU giữ lại gì?"),
    p("When someone asks about tomorrow’s opening hours, the server first reads the question and the timetable. This first pass, called prefill, prepares information the model will need again. During decoding the model adds one token at a time to the answer, giving the server a chance to let another visitor in between steps.",
      "Khi khách hỏi giờ mở cửa ngày mai, máy chủ đọc cả câu hỏi lẫn lịch phòng trước. Lượt đọc đầu này gọi là prefill vì nó chuẩn bị thông tin model sẽ cần dùng lại. Đến lúc giải mã (decode), model thêm từng token vào câu trả lời nên giữa hai bước máy chủ có thể cho một khách khác vào xử lý cùng."),
    p("Think of the word “there” in “Can I go there tomorrow?” To resolve it, the model needs to look back at the earlier mention of a room. Attention is the operation that weighs earlier positions when building a representation for the current one. Each layer prepares a key for matching and a value for carrying information from each position.",
      "Thử đọc chữ “đó” trong câu “Ngày mai tôi đến đó được không?”. Muốn hiểu chữ này, model phải nhìn lại chỗ trước đó có nhắc đến phòng nào. Cơ chế chú ý (attention) tính mức đóng góp của các vị trí trước khi tạo biểu diễn cho vị trí hiện tại. Mỗi tầng chuẩn bị một khoá (key) để so khớp và một giá trị (value) mang thông tin từ mỗi vị trí."),
    p("Recalculating all those keys and values for every new token would repeat much of the work. The server keeps them in a key-value cache, usually shortened to KV cache. The model weights serve everyone, but this cache grows with the number of live tokens across conversations. A long input starts consuming space before the first answer appears.",
      "Nếu cứ sinh một token mới lại tính hết các khoá và giá trị ấy thì máy phải lặp lại nhiều việc. Máy chủ giữ chúng trong bộ đệm khoá và giá trị (KV cache). Trọng số model dùng chung cho mọi người, còn bộ đệm tăng theo số token đang được giữ trong các hội thoại. Đầu vào dài đã chiếm chỗ từ trước khi câu trả lời đầu tiên xuất hiện."),
    h("How much space does one token take?",
      "Một token chiếm bao nhiêu chỗ?"),
    p("How many numbers must LabFlow keep for one token? In our example each of 32 layers stores keys and values for eight attention heads, each with 128 coordinates of two bytes apiece. With grouped-query attention, several query heads share one set of keys and values, so count the KV heads. Using the query count would overstate the memory bill.",
      "LabFlow phải giữ bao nhiêu số cho một token? Trong ví dụ này, mỗi tầng trong 32 tầng lưu khoá và giá trị cho tám đầu chú ý, mỗi đầu có 128 toạ độ, mỗi toạ độ chiếm hai byte. Khi dùng chú ý theo nhóm truy vấn (grouped-query attention), nhiều đầu truy vấn dùng chung một bộ khoá và giá trị nên phải đếm đầu KV. Đếm đầu truy vấn sẽ tính dư bộ nhớ."),
    chay(`from math import ceil

layers, heads, width, bytes_per_value = 32, 8, 128, 2
per_token = 2 * layers * heads * width * bytes_per_value
print("KiB per token", per_token // 1024)
lengths = [17, 33, 64]
for block in (16, 32):
    slots = sum(ceil(n / block) * block for n in lengths)
    print(block, slots, slots - sum(lengths), slots * per_token // 1024**2)
print("static slots", len(lengths) * 128)`, `KiB per token 128
16 144 30 18
32 160 46 20
static slots 384`, 'python'),
    p("The first factor of two counts keys and values. Multiplying by layers, heads, coordinates and bytes gives 131,072 bytes per token, or 128 KiB. That makes a 4,096-token conversation half a GiB before any temporary workspace. The loop then rounds each of the three lengths up to whole blocks to find how many slots the server must reserve.",
      "Hệ số hai đầu tiên đếm khoá và giá trị. Nhân tiếp với số tầng, số đầu, số toạ độ và số byte ta được 131.072 byte mỗi token, tức 128 KiB. Vậy hội thoại 4.096 token chiếm nửa GiB chưa kể vùng nhớ tạm. Vòng lặp tiếp theo làm tròn từng độ dài lên số khối nguyên để tính số chỗ máy phải giữ."),
    h("How pages make room for the next visitor",
      "Chia trang để dành chỗ cho khách tiếp theo"),
    p("Imagine reserving a contiguous run of 128 slots for each of three conversations. The last line shows the resulting reservation of 384 slots, though the three conversations currently contain just 114 tokens. If the first one grows beyond its reservation, finding a larger uninterrupted space can mean moving data around.",
      "Giả sử bạn dành một dải liên tiếp 128 chỗ cho mỗi hội thoại trong ba hội thoại. Dòng cuối cho thấy tổng cộng phải giữ 384 chỗ dù ba hội thoại hiện chỉ có 114 token. Nếu hội thoại đầu vượt phần đã dành, việc tìm một dải liền lớn hơn có thể buộc máy phải chuyển dữ liệu."),
    p("The PagedAttention paper presented at SOSP 2023 describes the approach behind vLLM. Divide the cache into equal blocks and give each conversation a small table that maps its logical blocks to physical ones. The attention computation follows that table to find the data in order, even when the blocks sit far apart in memory.",
      "Bài báo PagedAttention tại SOSP 2023 mô tả cách làm đứng sau vLLM. Chia bộ đệm thành các khối bằng nhau rồi cấp cho mỗi hội thoại một bảng nhỏ ánh xạ khối theo thứ tự đọc sang khối thật trong bộ nhớ. Phép chú ý lần theo bảng để lấy dữ liệu đúng thứ tự dù các khối nằm cách xa nhau."),
    soDo("A[Conversation A] --> T[Table 5 then 2]; T --> B[Block 5 first 16]; T --> C[Block 2 next token]",
      "A[Hội thoại A] --> T[Bảng 5 rồi 2]; T --> B[Khối 5 chứa 16 token đầu]; T --> C[Khối 2 chứa token tiếp]"),
    p("With blocks of sixteen, the 17-token conversation needs two blocks. The code rounds each length up separately because the last block of one conversation cannot simply hold the beginning of another. The three allocations take 144 slots, wasting thirty. Doubling the block size raises the waste to 46 in this example.",
      "Với khối 16 chỗ, hội thoại 17 token cần hai khối. Mã làm tròn lên từng độ dài vì ta không thể cứ thế nhét phần đầu hội thoại khác vào khối cuối của hội thoại này. Ba lượt cấp phát chiếm 144 chỗ, dư ba mươi. Tăng gấp đôi cỡ khối khiến số chỗ dư lên 46 trong ví dụ này."),
    p("Smaller blocks can reduce unused space at the tail, but the server must keep track of more blocks. The example leaves out the table itself, temporary buffers and all the memory needed to run the model. Use it to explain the direction of the change, then check the actual configuration under load.",
      "Khối nhỏ hơn có thể giảm chỗ trống ở đuôi nhưng máy chủ phải quản lý nhiều khối hơn. Ví dụ bỏ qua chính bảng ánh xạ, các vùng nhớ tạm và phần bộ nhớ để chạy model. Bạn dùng nó để giải thích vì sao số chỗ dư tăng giảm rồi kiểm tra cấu hình thật dưới tải."),
    h("Who gets the next turn?",
      "Ai được nhận lượt tiếp theo?"),
    p("A batch groups multiple requests into one computation. With static batching, the server keeps the group together until its longest answer finishes. Continuous batching lets a new request join at a scheduling boundary when space opens up. Releasing finished conversations gives the scheduler both memory and room in the next batch.",
      "Một lô (batch) gom nhiều yêu cầu vào cùng phép tính. Khi ghép lô tĩnh (static batching), máy giữ nguyên nhóm đến khi câu dài nhất xong. Ghép lô liên tục (continuous batching) cho phép lượt mới vào ở ranh giới giữa các bước lập lịch khi có chỗ. Giải phóng hội thoại đã xong trả lại cả bộ nhớ lẫn chỗ trong lô tiếp theo."),
    bang([["Step", "Bước"], ["Static", "Tĩnh"], ["Continuous", "Liên tục"]],
      ["1", "A B", "A B"],
      ["2", "A", "A C"],
      ["3", "A", "A C"],
      ["4", "A", "A D"]),
    p("Follow C beyond the four rows in the table. In the static batch, A holds the group open for five steps, so C starts at step six. With continuous batching B frees a slot after step one and C starts at step two, four steps earlier. The simulation counts steps, while the real server must also find time to read C’s prompt.",
      "Bạn thử theo dõi C qua cả bốn dòng trong bảng. Với lô tĩnh, A giữ cả nhóm suốt năm bước nên C bắt đầu ở bước sáu. Khi ghép liên tục, B trả chỗ sau bước đầu và C bắt đầu ở bước hai, sớm hơn bốn bước. Mô phỏng chỉ đếm bước, còn máy thật phải dành thêm thời gian đọc prompt của C."),
    p("What happens if C brings a long timetable? By default vLLM 0.36.0 splits the initial reading into chunks and gives priority to requests already generating text. When the KV cache fills, it can suspend a request and recompute its context later. Track these interruptions, called preemptions, because the visitor may see a long pause without an error.",
      "Nếu C mang theo cả lịch phòng dài thì sao? Theo mặc định, vLLM 0.36.0 chia lượt đọc đầu thành nhiều đoạn (chunked prefill) và ưu tiên những lượt đang sinh chữ. Khi KV cache đầy, máy có thể tạm đẩy một lượt ra rồi tính lại ngữ cảnh của lượt ấy. Theo dõi số lần bị ngắt như vậy (preemption) vì khách có thể thấy máy khựng lâu mà không báo lỗi."),
    h("Where the server sits",
      "Đặt máy chủ ở đâu?"),
    p("The Docker example below is for reading only, untested. Replace the placeholder with an approved model name before using it on a GPU host. The Docker lesson below explains how to grant access to a device.",
      "Lệnh Docker dưới đây chỉ để đọc hiểu, chưa chạy. Trước khi thử trên máy có GPU, bạn thay phần giữ chỗ bằng tên model đã duyệt. Bài Docker bên dưới hướng dẫn cách cấp quyền dùng thiết bị."),
    mau('bash', `docker run --rm --gpus all --ipc=host \\
  -v ~/.cache/huggingface:/root/.cache/huggingface \\
  -p 127.0.0.1:8000:8000 \\
  vllm/vllm-openai:v0.36.0 \\
  --model <tên-model> --max-model-len 8192 --gpu-memory-utilization 0.90`),
    p("Docker removes the container on exit, exposes all GPUs and shares host interprocess memory. The next line mounts the download cache so a restart can reuse files. The port mapping listens only on 127.0.0.1, and the image tag pins a release instead of following the latest build. The last line selects the model, caps the context at 8,192 tokens and sets a GPU memory target of 90 percent.",
      "Docker xoá container khi thoát, cấp toàn bộ GPU và cho dùng chung vùng giao tiếp giữa các tiến trình trên máy. Dòng tiếp theo gắn thư mục đệm để lần bật sau dùng lại tệp đã tải. Cổng chỉ nghe trên 127.0.0.1, còn thẻ ảnh ghim một bản cụ thể thay vì chạy theo bản mới nhất. Dòng cuối chọn model, giới hạn ngữ cảnh ở 8.192 token và đặt mục tiêu dùng 90% bộ nhớ GPU."),
    p("An OpenAI-compatible client can send a familiar chat request to the new address. Keep vLLM on a private network behind a gateway that permits only the paths LabFlow uses. The server’s <code>--api-key</code> covers groups such as <code>/v1</code>, while <code>/invocations</code>, <code>/pooling</code> and <code>/adapters</code> can remain open.",
      "Ứng dụng tương thích OpenAI có thể gửi lời gọi chat quen thuộc tới địa chỉ mới. Bạn đặt vLLM trong mạng riêng sau gateway chỉ cho qua những đường LabFlow cần. Khoá <code>--api-key</code> của máy chủ bảo vệ các nhóm như <code>/v1</code>, còn <code>/invocations</code>, <code>/pooling</code> và <code>/adapters</code> vẫn có thể mở."),
    loi("A team sets the maximum context to the largest number the model supports because one long conversation worked. Several such conversations arrive together and exhaust the cache. Budget for simultaneous live tokens and bound the queue before raising the limit.",
      "Nhóm đặt giới hạn ngữ cảnh bằng mức lớn nhất model hỗ trợ vì thử một hội thoại dài thấy chạy được. Vài hội thoại như vậy đến cùng lúc làm cạn bộ đệm. Bạn cần tính chỗ cho các token đang tồn tại đồng thời và giới hạn hàng đợi trước khi nâng trần."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Save the scheduling simulation below as your own Python script. Use five synthetic LabFlow requests A through E with answer lengths 5, 1, 2, 1 and 3. Assume two slots and one token per active request per step.", "Tự viết script Python mô phỏng lịch cho năm yêu cầu LabFlow giả lập từ A đến E, dài lần lượt 5, 1, 2, 1 và 3 token. Giả sử có hai chỗ, mỗi lượt đang chạy sinh một token mỗi bước."],
    ["Print the active names at every step under both policies. Mark the first step for E and count how many slots go unused in each schedule.", "In tên các lượt đang chạy ở mỗi bước theo hai chính sách. Đánh dấu bước đầu tiên của E và đếm số chỗ bỏ trống trong mỗi lịch."],
    ["Explain why the trace alone cannot predict tokens per second on a particular GPU.", "Giải thích vì sao chỉ nhìn lịch này chưa thể dự báo số token mỗi giây trên một GPU cụ thể."],
  ],
  giai: [
    chay(`from collections import deque

def serve(continuous):
    queue = deque(zip("ABCDE", [5, 1, 2, 1, 3]))
    active = []
    step = 0
    while queue or active:
        if continuous or not active:
            while queue and len(active) < 2:
                active.append(queue.popleft())
        step += 1
        print(step, "".join(name for name, left in active))
        active = [(name, left - 1) for name, left in active if left > 1]
    print("steps", step)

serve(False)
serve(True)`, `1 AB
2 A
3 A
4 A
5 A
6 CD
7 C
8 E
9 E
10 E
steps 10
1 AB
2 AC
3 AC
4 AD
5 AE
6 E
7 E
steps 7`, 'python'),
    p("The queue keeps arrival order. The condition above the inner loop allows filling empty slots whenever continuous mode is on, while static mode waits for an empty group. The last line inside the loop removes completed jobs and subtracts one from the remaining lengths.",
      "Hàng đợi giữ thứ tự đến. Điều kiện phía trên vòng lặp trong cho phép lấp chỗ trống khi bật chế độ liên tục, còn chế độ tĩnh đợi cả nhóm trống. Dòng cuối trong vòng lặp bỏ việc đã xong và trừ một vào độ dài còn lại."),
    p("E starts at step eight or five. Both schedules generate twelve tokens, so the two-slot schedules waste eight and two slots respectively. The code measures turns and omits the cost of reading inputs, memory transfers and variations in the duration of a step.",
      "E bắt đầu ở bước tám hoặc năm. Cả hai lịch đều sinh mười hai token nên lịch hai chỗ lần lượt bỏ phí tám và hai chỗ. Mã đếm lượt xử lý, bỏ qua chi phí đọc đầu vào, chuyển dữ liệu và thời lượng khác nhau của từng bước."),
  ],
  tuKiem: [
    [["Why do long questions matter before decoding starts?", "Vì sao câu hỏi dài đã ảnh hưởng trước lúc giải mã?"], ["Prefill builds cache entries for the input. Those entries occupy space while the answer grows.", "Prefill tạo các mục bộ đệm cho đầu vào. Chúng tiếp tục chiếm chỗ khi câu trả lời dài thêm."]],
    [["What happens when a block fills up?", "Khối đầy rồi thì sao?"], ["The scheduler can assign another free block and extend the mapping. The earlier blocks can stay where they are.", "Bộ lập lịch có thể cấp thêm khối trống rồi nối dài bảng ánh xạ. Các khối trước vẫn nằm nguyên chỗ."]],
    [["Does continuous batching guarantee shorter answers?", "Ghép liên tục có đảm bảo câu trả lời ngắn hơn?"], ["It changes who runs together at each step. The model and stopping rules still determine when a reply ends.", "Nó thay đổi những lượt chạy cùng nhau ở mỗi bước. Model và quy tắc dừng vẫn quyết định khi nào câu trả lời kết thúc."]],
    [["What is missing from the memory estimate?", "Phép tính bộ nhớ còn thiếu gì?"], ["It covers only the KV cache. Weights, temporary workspace and the server itself also need space.", "Phép tính chỉ bao gồm KV cache. Trọng số, vùng làm việc tạm và chính máy chủ cũng cần bộ nhớ."]],
  ],
  phongVan: [
    [["How would you investigate a sudden queue buildup?", "Bạn tìm nguyên nhân hàng đợi tăng đột ngột thế nào?"], ["“I’d compare active token counts and input lengths with the previous hour. If a new document template doubled the input, I’d replay that change with the old template as a control before adding hardware.”", "“Em sẽ so số token đang giữ và độ dài đầu vào với giờ trước. Nếu mẫu tài liệu mới làm đầu vào dài gấp đôi, em sẽ phát lại tải với mẫu cũ làm đối chứng trước khi thêm máy.”"]],
    [["How do you check compatibility before migration?", "Bạn kiểm tra tương thích trước khi chuyển máy chủ thế nào?"], ["“I’d send the same short chat and a longer streamed reply to both services. I’d check where the response ends, what the client sees on cancellation and whether the booking facts survive the change.”", "“Em gửi cùng một đoạn chat ngắn và một câu trả lời dài dạng gửi dần tới cả hai dịch vụ. Em kiểm tra điểm kết thúc, thứ ứng dụng nhận khi huỷ và xem thông tin đặt phòng còn đúng sau khi đổi hay không.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-6-3-engine-khac", "6.3 — Other engines: SGLang, TensorRT-LLM, llama.cpp and Ollama, and migrating from TGI", "6.3 — Các engine khác: SGLang, TensorRT-LLM, llama.cpp, Ollama và cách chuyển khỏi TGI"),
  lien: [
    ["<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/configuration/optimization.md\">vLLM · Optimization</a>", "<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/configuration/optimization.md\">vLLM · Optimization</a>"],
    ["<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/deployment/docker.md\">vLLM · Docker</a>", "<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/deployment/docker.md\">vLLM · Docker</a>"],
    ["<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/usage/security.md\">vLLM · Security</a>", "<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/usage/security.md\">vLLM · Security</a>"],

    link("docker", "dk-14-4-gpu-ai", "14.4 — GPUs and local AI in containers", "14.4 — GPU và AI cục bộ trong container"),
    link("deep-learning", "dl-6-2-transformer-block", "6.2 — A transformer block: attention + feed-forward", "6.2 — Một khối transformer: attention + feed-forward"),
  ],
});
