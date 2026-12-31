import { bai, h, p, loi, bang, chay, link, soDo, mau } from './_chung.mjs';

export const bai65 = bai({
  lead: ["The LabFlow assistant streams a short reply quickly in a demo. During a booking rush, visitors watch an empty box while the dashboard reports excellent throughput. You’ll reconstruct the delay from timestamps, then estimate how many conversations can fit on a GPU before arranging a load test.", "Trong buổi trình diễn, trợ lý LabFlow gửi dần câu trả lời ngắn khá nhanh. Đến giờ cao điểm đặt phòng, khách nhìn ô trống trong khi bảng giám sát báo thông lượng rất tốt. Bạn sẽ dựng lại độ trễ từ các mốc thời gian rồi ước lượng GPU chứa được bao nhiêu hội thoại trước khi tổ chức kiểm tải."],
  noiDung: [
    h("Three clocks for one answer",
      "Ba cách tính giờ cho một câu trả lời"),
    p("A request arrives at the client at time zero. The first visible token appears after 120 milliseconds and the next two arrive at 180 and 240. The visitor has two different experiences here. They wait 120 milliseconds for evidence that anything is happening, then read a steady stream of text.",
      "Lời gọi bắt đầu ở phía ứng dụng lúc không giờ theo đồng hồ đo. Token đầu tiên hiện ra sau 120 mili giây, hai token tiếp theo đến ở mốc 180 và 240. Khách trải qua hai cảm giác khác nhau. Họ đợi 120 mili giây mới thấy hệ thống bắt đầu làm việc rồi đọc được dòng chữ hiện đều."),
    p("Time to first token (TTFT) measures the first wait. At the client it includes network travel, waiting in the queue and reading the prompt before generation. Time per output token (TPOT) here measures the average gap after that first token. We divide the remaining time by the number of remaining tokens, so a one-token reply has no TPOT under this definition.",
      "Thời gian tới token đầu (TTFT) đo quãng chờ đầu tiên. Đo từ ứng dụng thì nó gồm thời gian đi qua mạng, xếp hàng và đọc prompt trước khi sinh chữ. Thời gian mỗi token ra (TPOT) ở đây đo khoảng cách trung bình sau token đầu. Ta chia thời gian còn lại cho số token còn lại nên câu trả lời một token không có TPOT theo định nghĩa này."),
    p("Throughput measures completed work per unit of time. For streaming output, count all generated tokens in a common interval and divide by its duration. A server can increase this number by keeping the GPU busy with many requests while each individual visitor waits longer. That is how both reports can be true.",
      "Thông lượng (throughput) đo lượng việc hoàn thành trên một đơn vị thời gian. Với đầu ra gửi dần, đếm mọi token sinh trong cùng khoảng đo rồi chia cho thời lượng. Máy chủ có thể nâng con số này bằng cách cho GPU xử lý nhiều lời gọi trong khi từng khách phải đợi lâu hơn. Vì vậy cả hai báo cáo đều có thể đúng."),
    soDo("A[Client starts] --> B[Queue and read prompt]; B --> C[First token]; C --> D[Remaining tokens]; D --> E[Finish]",
      "A[Ứng dụng bắt đầu] --> B[Đợi và đọc prompt]; B --> C[Token đầu]; C --> D[Token còn lại]; D --> E[Kết thúc]"),
    h("Read a trace by hand and with NumPy",
      "Đọc dấu thời gian bằng tay và NumPy"),
    p("These synthetic timestamps all use the same clock in milliseconds. Each row contains an arrival and a list of token times. In real streaming, a chunk may contain several tokens, so either collect token timestamps at the engine or explicitly label the client measurement as time between chunks.",
      "Các mốc giả lập dùng chung một đồng hồ tính bằng mili giây. Mỗi dòng chứa thời điểm bắt đầu và danh sách giờ nhận token. Khi gửi dần thật, một gói có thể chứa nhiều token nên bạn cần lấy mốc từng token ở engine hoặc ghi rõ phép đo ở ứng dụng là thời gian giữa các gói."),
    chay(`import numpy as np

# arrival, visible token timestamps in milliseconds
rows = [(0, [120, 180, 240]), (50, [250, 300]),
        (100, [500]), (200, [300, 340, 420, 500])]
first = [tokens[0] - start for start, tokens in rows]
gaps = [(t[-1] - t[0]) / (len(t) - 1) for _, t in rows if len(t) > 1]
elapsed = max(t[-1] for _, t in rows) - min(s for s, _ in rows)
print("TTFT", first, "p95", np.percentile(first, 95, method="higher"))
print("TPOT", np.round(gaps, 2).tolist())
print("tokens/s", sum(len(t) for _, t in rows) * 1000 / elapsed)`, `TTFT [120, 200, 400, 100] p95 400
TPOT [60.0, 50.0, 66.67]
tokens/s 20.0`, 'python'),
    p("Start with the first row. The script subtracts the arrival time from the first token timestamp to get 120 milliseconds, then divides the remaining 120 milliseconds by two gaps. It skips the one-token reply when calculating gaps. For throughput it uses the entire interval from the first arrival to the last finish, so overlapping requests contribute ten tokens in half a second.",
      "Bạn thử tính dòng đầu. Script lấy mốc token đầu trừ giờ bắt đầu được 120 mili giây rồi chia 120 mili giây còn lại cho hai khoảng. Khi tính khoảng cách, nó bỏ qua câu chỉ có một token. Để tính thông lượng, script lấy cả quãng từ lượt đầu đến lúc lượt cuối xong nên các lời gọi chồng nhau đóng góp mười token trong nửa giây."),
    p("A percentile describes a position in sorted observations. With the higher convention used here, the 95th percentile, or p95, selects the upper neighbour when the position falls between observations. In this small sample it selects 400 milliseconds. Record the convention when comparing tools, and collect many more requests before treating the tail as stable.",
      "Phân vị cho biết một vị trí trong dãy quan sát đã sắp xếp. Với quy ước higher ở đây, phân vị 95 hay p95 chọn giá trị phía trên khi vị trí nằm giữa hai quan sát. Mẫu nhỏ này cho ra 400 mili giây. Ghi lại quy ước khi so công cụ và thu nhiều lượt hơn trước khi coi nhóm chậm nhất đã ổn định."),
    h("What should a benchmark reproduce?",
      "Phép đo tải cần tái hiện điều gì?"),
    p("The following vLLM 0.36.0 command is for reading only, untested. It sends synthetic requests to an already running server. Substitute the served model name and use this controlled workload to establish a baseline before replaying the actual mix of LabFlow question lengths.",
      "Lệnh vLLM 0.36.0 dưới đây chỉ để đọc hiểu, chưa chạy. Nó gửi yêu cầu giả lập đến máy chủ đang hoạt động. Bạn thay tên model đang phục vụ rồi dùng tải có kiểm soát này làm mốc trước khi phát lại các độ dài câu hỏi thường gặp ở LabFlow."),
    mau('bash', `vllm bench serve --model <tên-model> --dataset-name random \\
  --random-input-len 1024 --random-output-len 128 \\
  --request-rate 4 --num-prompts 400`),
    p("The first line selects the serving benchmark and random dataset. The second sets input and output lengths to 1,024 and 128 tokens. The last schedules 400 prompts at four requests per second. If you repeat the test on the same server, cached prefixes can make the second run look faster. Restart or clear the cache between cold runs, and measure warm runs separately.",
      "Dòng đầu chọn phép đo phục vụ và tập dữ liệu ngẫu nhiên. Dòng hai đặt độ dài vào và ra là 1.024 và 128 token. Dòng cuối lên lịch 400 prompt với nhịp bốn lượt mỗi giây. Nếu đo lại trên cùng máy, tiền tố lưu sẵn có thể làm lượt sau có vẻ nhanh hơn. Khởi động lại hoặc xoá đệm giữa các lượt đo nguội rồi đo riêng khi đệm đã nóng."),
    p("At each rate, compare p95 TTFT, typical TPOT, completed requests and failed or timed-out calls. If you drop failures before computing the percentiles, the server can appear faster simply by rejecting slow work. Keep a separate count of requests that met both the quality and time targets.",
      "Ở mỗi mức tải, so p95 TTFT, TPOT điển hình, số lượt hoàn tất và số lượt lỗi hoặc quá hạn. Nếu bỏ lượt lỗi trước khi tính phân vị, máy có thể trông nhanh hơn chỉ vì từ chối việc chậm. Đếm riêng số lời gọi đạt cả mục tiêu chất lượng và thời gian."),
    p("Consider a report that shows 30 completed answers per second at one rate and 32 at the next. If the second run also leaves a growing queue, the extra two completions per second cannot cover the extra arrivals. Watch the queue at the start and end of the measurement window. A steady service should eventually finish work as quickly as new work arrives, apart from bursts that it can drain within the agreed wait.",
      "Xét báo cáo có 30 câu hoàn tất mỗi giây ở mức tải này và 32 ở mức kế tiếp. Nếu lần thứ hai hàng đợi cứ dài thêm thì hai câu hoàn tất thêm mỗi giây chưa bù đủ số lượt mới. Quan sát hàng đợi đầu và cuối khoảng đo. Dịch vụ ổn định cần theo kịp tốc độ việc đến, trừ những đợt dồn khách mà nó xử lý hết trong thời gian chờ đã thoả thuận."),
    h("How much memory is available?",
      "Còn bao nhiêu bộ nhớ để phục vụ?"),
    p("Video memory (VRAM) holds weights, the attention cache and temporary working space. Use bytes for the calculation. A billion parameters means a billion numbers, while one GiB is 1,073,741,824 bytes. Check the actual capacity reported by the device rather than assuming the number printed on a product label has the same unit.",
      "Bộ nhớ trên GPU (VRAM) chứa trọng số, bộ đệm chú ý và vùng làm việc tạm. Bạn nên tính theo byte. Một tỷ tham số nghĩa là một tỷ số, còn một GiB bằng 1.073.741.824 byte. Kiểm tra dung lượng thiết bị báo về vì con số trên nhãn sản phẩm có thể dùng đơn vị khác."),
    bang([["Nominal class", "Hạng danh nghĩa"], ["Illustrative capacity", "Dung lượng giả định"], ["What to test first", "Thứ nên thử trước"]],
      ["24 GB", "24 GiB", ["7B at two bytes per weight", "7B với hai byte mỗi trọng số"]],
      ["48 GB", "48 GiB", ["13B with longer contexts", "13B với ngữ cảnh dài hơn"]],
      ["80 GB", "80 GiB", ["70B with smaller weight codes", "70B với mã trọng số nhỏ hơn"]]),
    p("The table gives candidates for testing. A 70B model at two bytes per weight needs about 130.4 GiB just for weights. Even with a smaller representation you must check overhead and actual cache needs. Splitting work across devices also introduces communication, so a memory fit alone cannot establish the response time.",
      "Bảng nêu các ứng viên để thử. Model 70B với hai byte mỗi trọng số cần khoảng 130,4 GiB chỉ cho trọng số. Dù dùng biểu diễn nhỏ hơn, bạn vẫn cần kiểm phần phụ và nhu cầu bộ đệm thật. Chia việc qua nhiều thiết bị còn phát sinh trao đổi dữ liệu nên vừa bộ nhớ chưa đủ để kết luận về thời gian trả lời."),
    p("The same GPU can show quite different results after a change to the reply limit. A shorter limit may free slots sooner, but a visitor who receives half a cancellation instruction may have to ask again. Count completed tasks as well as generated tokens when comparing those limits.",
      "Cùng GPU có thể cho kết quả rất khác sau khi đổi giới hạn độ dài trả lời. Giới hạn ngắn hơn có thể giải phóng chỗ sớm nhưng khách nhận nửa hướng dẫn huỷ phòng có thể phải hỏi lại. Khi so các giới hạn, đếm cả tác vụ hoàn thành bên cạnh số token sinh ra."),
    loi("The team sizes for average input length because most questions are short. A handful of long conversations occupy the remaining cache and new requests queue up. Budget for simultaneous long requests and test the admission rule that keeps the service within that budget.",
      "Nhóm chọn cỡ theo đầu vào trung bình vì đa số câu hỏi ngắn. Vài hội thoại dài chiếm hết phần đệm còn lại khiến khách mới phải xếp hàng. Cần tính chỗ cho các lượt dài đồng thời rồi thử quy tắc nhận khách để giữ tải trong giới hạn đó."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use the capacity assumptions in the table and reserve four GiB for working space. For 7B, 13B and 70B weights at two bytes each, compute the remaining memory for each device.", "Dùng dung lượng giả định trong bảng và dành bốn GiB cho vùng làm việc. Với bộ trọng số 7B, 13B và 70B ở mức hai byte mỗi số, tính bộ nhớ còn lại trên từng thiết bị."],
    ["For this exercise only, give every model the same synthetic cache cost of 131,072 bytes per token. Find the maximum whole number of 4,096-token conversations and report zero when weights cannot fit.", "Riêng bài tập này, giả sử mọi model đều cần 131.072 byte bộ đệm cho một token. Tìm số nguyên lớn nhất hội thoại 4.096 token chứa được và báo không khi trọng số không vừa."],
    ["Explain why the result is an upper bound under these assumptions and what you need to measure before accepting that many visitors.", "Giải thích vì sao đây là cận trên với các giả định trên và cần đo gì trước khi nhận chừng ấy khách."],
  ],
  giai: [
    chay(`from math import floor

for capacity in (24, 48, 80):
    for billions in (7, 13, 70):
        spare = capacity - 4 - billions * 2e9 / 2**30
        slots = max(0, floor(spare * 2**30 / (4096 * 131072)))
        print(capacity, billions, round(spare, 2), slots)`, `24 7 6.96 13
24 13 -4.21 0
24 70 -110.39 0
48 7 30.96 61
48 13 19.79 39
48 70 -86.39 0
80 7 62.96 125
80 13 51.79 103
80 70 -54.39 0`, 'python'),
    p("For each capacity the inner loop converts billions of weights to bytes and then to GiB. Subtracting that amount and the four GiB reserve leaves space for the cache. The next line converts the remainder back to bytes, divides by the cost of 4,096 tokens and rounds down. If the weights already exceed the budget, the result is zero slots.",
      "Với từng dung lượng, vòng lặp trong đổi số tỷ trọng số sang byte rồi sang GiB. Trừ khoản ấy và bốn GiB dành riêng sẽ ra chỗ còn cho bộ đệm. Dòng tiếp theo đổi phần dư về byte, chia cho dung lượng của 4.096 token rồi làm tròn xuống. Nếu trọng số đã vượt ngân sách thì kết quả là không còn chỗ."),
    p("The 24 GiB example fits thirteen full conversations for 7B under this budget. Block rounding and extra workspace can reduce that number, and a real model may have different numbers of layers and KV heads. I would test the longest expected prompts with simultaneous arrivals and stop increasing concurrency when the response target fails.",
      "Ví dụ 24 GiB chứa được mười ba hội thoại trọn vẹn với 7B theo ngân sách này. Làm tròn khối và vùng làm việc bổ sung có thể làm số đó giảm, model thật cũng có thể khác số tầng và số đầu KV. Tôi sẽ cho các prompt dài nhất dự kiến đến cùng lúc rồi ngừng tăng số lượt đồng thời khi không đạt mục tiêu trả lời."),
  ],
  tuKiem: [
    [["Why exclude a one-token reply from TPOT?", "Vì sao bỏ câu một token khỏi TPOT?"], ["There is no interval after the first token. Assigning a zero would incorrectly suggest an instantaneous second token.", "Sau token đầu không có khoảng nào nữa. Gán số không sẽ khiến ta tưởng token thứ hai xuất hiện ngay lập tức."]],
    [["Can high throughput coexist with poor TTFT?", "Thông lượng cao có thể đi cùng TTFT kém không?"], ["Yes, a busy server may complete a lot of work while new arrivals queue. The two measurements answer different questions about that service.", "Có, máy bận có thể hoàn thành nhiều việc trong lúc khách mới xếp hàng. Hai phép đo trả lời hai câu hỏi khác nhau về dịch vụ."]],
    [["Why report failures alongside p95?", "Vì sao báo lỗi cùng p95?"], ["A percentile of successful calls excludes visitors who received no reply. Counting failures reveals how much traffic the latency statistic actually covers.", "Phân vị của lượt thành công bỏ qua khách không nhận được trả lời. Đếm lỗi cho biết chỉ số độ trễ thực sự bao phủ bao nhiêu lưu lượng."]],
    [["Why does a larger context change capacity?", "Vì sao ngữ cảnh dài hơn làm đổi sức chứa?"], ["Each live token takes cache space. Growing each conversation leaves less room for simultaneous conversations.", "Mỗi token đang giữ chiếm chỗ trong bộ đệm. Hội thoại dài thêm khiến số hội thoại có thể phục vụ đồng thời giảm đi."]],
  ],
  phongVan: [
    [["What would you do if the first token is slow but later tokens are fast?", "Bạn làm gì nếu token đầu chậm nhưng các token sau nhanh?"], ["“I’d separate queue time from prompt processing and compare short inputs with long ones. If a long policy is being read repeatedly, I’d test prefix reuse before paying for another GPU.”", "“Em tách thời gian xếp hàng khỏi thời gian đọc prompt rồi so đầu vào ngắn với dài. Nếu máy đọc lại cùng quy định dài nhiều lần, em sẽ thử dùng lại tiền tố trước khi thuê thêm GPU.”"]],
    [["How do you choose the number of replicas?", "Bạn chọn số bản phục vụ thế nào?"], ["“I’d find the highest sustainable rate for one replica at the agreed latency and error targets. Then I’d replay the peak across several replicas, including a run with one unavailable to see whether we can still serve the important requests.”", "“Em tìm mức tải cao nhất một bản duy trì được theo mục tiêu độ trễ và lỗi. Sau đó em phát lại giờ cao điểm trên nhiều bản, có cả lượt thử khi một bản ngừng hoạt động để xem còn phục vụ được yêu cầu quan trọng không.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-6-6-gateway", "6.6 — LLM gateways: LiteLLM, routing, fallbacks, rate limits and semantic caching", "6.6 — Gateway LLM: LiteLLM, định tuyến, dự phòng, giới hạn tần suất và cache ngữ nghĩa"),
  lien: [
    ["<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/benchmarking/cli.md\">vLLM · Benchmarking</a>", "<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/benchmarking/cli.md\">vLLM · Benchmarking</a>"],

    link("observability-monitoring", "obs-9-1-loi-hua-danh-thuc", "9.1 — An alert is a promise to wake someone", "9.1 — Một cảnh báo là lời hứa sẽ đánh thức ai đó"),
    link("deep-learning", "dl-7-1-device-management", "7.1 — Moving models and data to the GPU", "7.1 — Chuyển model và dữ liệu lên GPU"),
  ],
});
