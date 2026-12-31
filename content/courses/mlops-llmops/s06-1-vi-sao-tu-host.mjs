import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai61 = bai({
  lead: ["A LabFlow developer wants to move the booking assistant onto a dedicated machine after seeing a busy afternoon on the API invoice. The operations team has a different question. Can the assistant handle a private booking without sending its contents outside the building? You’ll turn both concerns into a decision that can survive a cost review.", "Thấy hoá đơn API tăng sau một buổi chiều đông khách, một bạn trong đội LabFlow đề nghị chuyển trợ lý đặt phòng sang máy riêng. Đội vận hành lại muốn biết liệu trợ lý có xử lý được một lượt đặt riêng tư mà không gửi nội dung ra ngoài hay không. Bài này giúp bạn trả lời cả hai câu hỏi bằng một phương án có thể đem ra duyệt ngân sách."],
  noiDung: [
    h("Which requests are even eligible?",
      "Lời gọi nào được phép đi ra ngoài?"),
    p("A visitor asks when the lab closes. The assistant needs a public timetable and a short instruction to quote the right day. Another visitor asks why their booking was rejected, and the app adds a private note from the operator. Both people type into the same box, yet the second request carries information the first one never needed.",
      "Một khách hỏi phòng lab đóng cửa lúc mấy giờ. Trợ lý chỉ cần lịch công khai và lời dặn ngắn để đọc đúng ngày. Khách khác hỏi vì sao lượt đặt bị từ chối, ứng dụng bèn thêm ghi chú riêng của người trực phòng. Cả hai cùng gõ vào một ô nhưng lời gọi thứ hai mang theo thông tin mà câu đầu chẳng cần đến."),
    p("Suppose LabFlow requires the operator’s note to stay on its own servers. When the application calls an external service through its programming interface (API), the provider receives the entire assembled prompt, even if the visitor typed just five words. That is why the application checks the finished prompt before choosing a destination and repeats the check before trying a backup.",
      "Giả sử LabFlow quy định ghi chú của người trực phải ở lại trên máy chủ của nhóm. Khi ứng dụng gọi dịch vụ bên ngoài qua giao diện lập trình (API), nhà cung cấp nhận cả prompt đã ghép dù khách chỉ gõ năm chữ. Vì vậy ứng dụng phải kiểm tra nội dung sau khi ghép xong mới chọn nơi gửi, rồi kiểm lại nếu định chuyển sang tuyến dự phòng."),
    soDo("Q[Assembled request] --> P{May it leave?}; P -- yes --> A[Compare eligible services]; P -- no --> B[Local model or staff]",
      "Q[Lời gọi đã ghép] --> P{Được gửi đi?}; P -- có --> A[So các dịch vụ đủ điều kiện]; P -- không --> B[Model nội bộ hoặc người trực]"),
    p("Self-hosting means your team runs the model process and decides where it can send data. That gives you a place to enforce the rule. It also leaves you responsible for the copies made by an error reporter, a backup job or a support dashboard. Try a synthetic private note and follow it all the way to the logs before approving the route.",
      "Tự host nghĩa là nhóm bạn chạy tiến trình model và quyết định tiến trình được gửi dữ liệu tới đâu. Nhờ vậy bạn có chỗ để thực thi quy định. Bạn cũng chịu trách nhiệm về các bản sao do trình báo lỗi, tác vụ sao lưu hay bảng hỗ trợ tạo ra. Trước khi duyệt đường đi, thử một ghi chú giả lập rồi lần theo tới tận log."),
    h("What exactly are we paying for?",
      "Mỗi bên tính tiền theo thứ gì?"),
    p("If the visitor types “Can I cancel?”, the model may read several paragraphs of policy before it can answer. Each service counts the pieces of text it reads and writes as tokens, and two models can split the same Vietnamese word differently. To estimate the bill, take the counts reported for a sample of actual calls, including the instructions and the passages the application added.",
      "Khách chỉ gõ “Tôi huỷ được không?” nhưng model có thể phải đọc vài đoạn quy định mới trả lời được. Dịch vụ đếm từng mẩu văn bản model đọc và viết, gọi là token. Hai model có thể tách cùng một từ tiếng Việt theo hai cách khác nhau nên khi tính tiền, bạn lấy số đếm trên một mẫu lời gọi thực tế, gồm cả chỉ dẫn và tài liệu ứng dụng thêm vào."),
    p("For the public route, imagine 600 input tokens and 225 output tokens per call. All figures here are synthetic, in an invented accounting unit. The API charges two units per million input tokens and eight per million output tokens. The local machine costs 24 units per day even when idle, and the team sets aside six more for operating it.",
      "Với tuyến công khai, giả sử mỗi lượt có 600 token vào và 225 token ra. Các số ở đây đều giả lập, tính bằng đơn vị quy ước. API thu hai đơn vị cho mỗi triệu token vào và tám cho mỗi triệu token ra. Máy riêng tốn 24 đơn vị mỗi ngày kể cả khi rảnh, nhóm dành thêm sáu đơn vị để vận hành."),
    bang([["Cost item", "Khoản tính"], ["At 10,000 calls", "Với 10.000 lượt"], ["What changes it?", "Điều gì làm nó đổi?"]],
      [["Input", "Đầu vào"], "6 × 2 = 12", ["Conversation history", "Lịch sử trò chuyện"]],
      [["Output", "Đầu ra"], "2.25 × 8 = 18", ["Answer length", "Độ dài câu trả lời"]],
      [["Local capacity", "Năng lực máy riêng"], "24 + 6 = 30", ["Number of machines", "Số máy"]]),
    p("The first two lines add up to thirty. That happens to match the fixed daily bill, so this is the break-even point under these assumptions. It corresponds to 8.25 million tokens per day, with the stated mix. If a colleague quotes just that token count, ask how many of those tokens the model generated.",
      "Hai dòng đầu cộng lại thành ba mươi, vừa bằng tiền máy mỗi ngày. Đó là điểm hoà vốn theo các giả định này, tương ứng 8,25 triệu token mỗi ngày với tỷ lệ vào ra như trên. Nếu đồng nghiệp chỉ báo con số token, bạn cần hỏi trong đó có bao nhiêu token do model sinh ra."),
    h("Read the invoice with Python",
      "Đọc hoá đơn bằng Python"),
    p("Save this as <code>cost.py</code> and run <code>python cost.py</code>. The numbers in each row are calls, total tokens, API bill, local bill and API cost per million combined tokens. Decimal arithmetic keeps the accounting exact until the print statement rounds for display.",
      "Lưu đoạn này thành <code>cost.py</code> rồi chạy <code>python cost.py</code>. Mỗi dòng lần lượt có số lượt, tổng token, tiền API, tiền máy riêng và giá API cho một triệu token gộp. Kiểu Decimal giữ phép tính tiền chính xác đến lúc lệnh in làm tròn để hiển thị."),
    chay(`from decimal import Decimal as D

def compare(calls, reply):
    incoming = calls * 600
    outgoing = calls * reply
    api = (incoming * 2 + outgoing * 8) / D(1_000_000)
    local = D(24) + D(6)
    total = incoming + outgoing
    print(calls, total, f"{api:.2f}", f"{local:.2f}",
          f"{api * 1_000_000 / total:.2f}")

for calls in (5000, 10000, 15000):
    compare(calls, 225)`, `5000 4125000 15.00 30.00 3.64
10000 8250000 30.00 30.00 3.64
15000 12375000 45.00 30.00 3.64`, 'python'),
    p("Follow the first call to <code>compare</code> with 5,000 requests. Multiplying by 600 and 225 gives the two token counts that the API line prices separately before dividing by a million. The local line adds 24 and six regardless of traffic. The last column spreads the API bill over all tokens, so its rate stays flat as long as the input and output lengths grow in the same proportion.",
      "Bạn thử lần theo lượt gọi <code>compare</code> đầu tiên với 5.000 yêu cầu. Nhân số lượt với 600 và 225 cho ta hai số đếm để dòng tính tiền API nhân với giá từng chiều rồi chia cho một triệu. Dòng tính tiền máy cộng 24 với sáu bất kể có bao nhiêu khách. Cột cuối chia tiền API cho tổng token rồi quy về một triệu, nên giá bình quân giữ nguyên khi tỷ lệ vào ra không đổi."),
    p("At 15,000 calls, the apparent saving is fifteen units. What if those calls come in a rush? The local bill assumes one machine can handle the busiest period while meeting the response target. A second machine at the same daily cost would erase that saving, even if the first one sat idle all night.",
      "Ở mức 15.000 lượt, nhìn qua ta tiết kiệm được mười lăm đơn vị. Chuyện gì xảy ra nếu các lượt đó dồn vào một lúc? Giá máy riêng giả định một máy đủ sức phục vụ giờ cao điểm đúng hạn. Thêm máy thứ hai với cùng chi phí ngày sẽ xoá khoản tiết kiệm này, dù máy đầu tiên rảnh suốt đêm."),
    p("The estimate also assumes every call finishes successfully. If the app retries after a timeout, both attempts can consume tokens even though the visitor sees just one answer. Compare the bill to completed conversations to catch that difference.",
      "Phép tính còn giả định lượt nào cũng thành công. Khi ứng dụng thử lại sau khi quá hạn, hai lần gọi đều có thể tốn token dù khách chỉ thấy một câu trả lời. So hoá đơn với số hội thoại hoàn tất để phát hiện chênh lệch này."),
    h("Buying control also buys responsibility",
      "Đổi lấy quyền kiểm soát, bạn nhận thêm việc gì?"),
    p("What if most of the day’s questions arrive just before the lab closes? An API can absorb that rush only within its quota, the amount of work it accepts in a given period. Ask how many calls and tokens the provider allows per minute, then time the first visible text from the application itself. A service with plenty of daily capacity can still turn visitors away during that minute.",
      "Nếu khách dồn hỏi ngay trước giờ đóng phòng thì sao? API chỉ nhận được đợt khách ấy trong hạn mức (quota), tức lượng việc dịch vụ cho phép trong một khoảng thời gian. Hỏi nhà cung cấp nhận bao nhiêu lượt và bao nhiêu token mỗi phút rồi đo từ ứng dụng đến lúc hiện chữ đầu tiên. Dịch vụ đủ sức gánh cả ngày vẫn có thể từ chối khách trong phút đông nhất."),
    p("Local serving removes one network trip and lets you pin the exact weights, the numbers the model learned. It can still feel slower if every request waits behind a long answer. Compare the slowest few percent of requests under the same arrival pattern, and check the answers against the same booking rules.",
      "Phục vụ nội bộ bớt một chặng mạng và cho phép bạn cố định bộ trọng số, tức các con số model đã học. Người dùng vẫn có thể thấy chậm hơn nếu mọi lượt phải xếp sau một câu trả lời dài. Hãy so nhóm vài phần trăm lượt chậm nhất dưới cùng nhịp khách đến, rồi đối chiếu câu trả lời với cùng bộ quy định đặt phòng."),
    p("Llama, Qwen, Mistral and Gemma are families worth investigating when you need downloadable weights. Check the specific release for permitted use, supported languages and the right to redistribute a modified copy. The local inference lesson in Deep Learning gets a model answering on one computer. Here you also need to know who restores service when that computer fails.",
      "Llama, Qwen, Mistral và Gemma là những họ model đáng tìm hiểu khi bạn cần tải trọng số. Kiểm tra từng bản phát hành về phạm vi sử dụng, ngôn ngữ hỗ trợ và quyền phân phối bản đã sửa. Bài chạy cục bộ ở khoá Deep Learning giúp bạn cho model trả lời trên một máy. Đến đây bạn còn cần biết ai khôi phục dịch vụ khi máy đó hỏng."),
    loi("The team compares a discounted API invoice with a full local month and assumes the discount will continue. When the trial ends, the public route suddenly costs twice as much. Keep the temporary credit on its own line so the decision can be rerun without it.",
      "Nhóm lấy hoá đơn API đang được giảm giá so với tiền máy cả tháng vì nghĩ ưu đãi sẽ kéo dài. Hết thời gian thử, tuyến công khai bỗng tốn gấp đôi. Ghi phần ưu đãi tạm thời thành dòng riêng để tính lại được khi hết ưu đãi."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Use the simulated LabFlow traffic above. Keep input at 600 tokens and find the daily break-even call count for replies of 75, 225 and 450 tokens.", "Dùng lưu lượng LabFlow giả lập ở trên. Giữ đầu vào ở 600 token và tìm số lượt hoà vốn mỗi ngày khi câu trả lời dài 75, 225 và 450 token."],
    ["Convert each threshold to combined tokens. Then assume 40 percent of 15,000 calls arrive in half an hour and calculate the required average admission rate for that interval.", "Đổi từng ngưỡng ra tổng token. Sau đó giả sử 40% trong 15.000 lượt đến trong nửa giờ và tính tốc độ nhận trung bình cần có trong khoảng đó."],
    ["Write a short decision for a team whose single machine accepts 150 calls per minute at the required quality. Include a route for private notes if the machine is full.", "Viết quyết định ngắn cho nhóm có một máy nhận được 150 lượt mỗi phút ở mức chất lượng yêu cầu. Nêu cách xử lý ghi chú riêng khi máy đã đầy."],
  ],
  giai: [
    chay(`from decimal import Decimal as D

for reply in (75, 225, 450):
    per_call = D(600 * 2 + reply * 8) / 1_000_000
    threshold = D(30) / per_call
    print(reply, f"{threshold:.0f}", f"{threshold * (600 + reply):.0f}")
print("peak calls per minute", 15000 * 0.4 / 30)`, `75 16667 11250000
225 10000 8250000
450 6250 6562500
peak calls per minute 200.0`, 'python'),
    p("The loop starts with the price of one call, adding the cost of reading 600 tokens to the cost of writing the reply. Dividing the daily machine bill by that price gives the break-even call count, which the last expression converts to tokens. A longer answer reaches the threshold sooner because each output token costs four times as much as an input token.",
      "Vòng lặp tính tiền một lượt bằng cách cộng tiền đọc 600 token với tiền viết câu trả lời. Lấy tiền máy mỗi ngày chia cho số đó ta được số lượt hoà vốn, rồi biểu thức cuối đổi sang tổng token. Câu trả lời dài hơn khiến ta chạm ngưỡng sớm hơn vì mỗi token ra đắt gấp bốn lần token vào."),
    p("The rush requires 200 calls per minute on average, so one machine falls short by at least 1,500 calls over that half hour. I would reserve local slots for private requests, send eligible public traffic to the API and let staff handle private overflow. Before buying another machine I would measure the private share during that exact window.",
      "Giờ cao điểm cần trung bình 200 lượt mỗi phút nên một máy thiếu sức xử lý ít nhất 1.500 lượt trong nửa giờ. Tôi sẽ giữ chỗ trên máy riêng cho câu hỏi riêng tư, gửi phần công khai đủ điều kiện tới API và chuyển phần riêng tư quá tải cho người trực. Trước khi mua thêm máy, tôi sẽ đo tỷ lệ lượt riêng tư trong đúng khung giờ đó."),
  ],
  tuKiem: [
    [["Why count the retrieved timetable?", "Vì sao tính cả lịch phòng tìm về?"], ["The model reads it as part of the input. Leaving it out understates the bill whenever a short question brings in a long document.", "Model đọc lịch như một phần đầu vào. Bỏ qua nó sẽ khiến bạn tính thiếu tiền mỗi khi câu hỏi ngắn kéo theo tài liệu dài."]],
    [["Does breaking even settle the decision?", "Hoà vốn rồi thì quyết định được chưa?"], ["It settles one cost comparison at one traffic mix. The route still has to pass the privacy, quality and peak capacity checks.", "Bạn mới so được chi phí ở một tỷ lệ lưu lượng cụ thể. Tuyến đó còn phải qua kiểm tra riêng tư, chất lượng và sức tải giờ cao điểm."]],
    [["Why might two services report different token totals?", "Vì sao hai dịch vụ báo tổng token khác nhau?"], ["They can use different rules for splitting text into tokens. Their conversation formats can also add different amounts of hidden framing text.", "Mỗi bên có thể tách văn bản thành token theo quy tắc riêng. Định dạng hội thoại cũng có thể thêm lượng văn bản bao quanh khác nhau."]],
    [["Can a private request use the public backup when the local model times out?", "Lượt riêng tư có được dùng tuyến dự phòng công khai khi model nội bộ quá hạn?"], ["The restriction follows the data through every attempt. A timeout changes availability but leaves the permission unchanged.", "Quy định đi theo dữ liệu qua mọi lần thử. Hết thời gian chờ chỉ làm thay đổi khả năng phục vụ, quyền gửi vẫn như cũ."]],
  ],
  phongVan: [
    [["How would you defend paying for an idle machine?", "Bạn giải thích thế nào khi phải trả tiền cho máy đang rảnh?"], ["“I’d show how much private traffic needs an immediate answer and what happens if we have to wake the machine first. If staff can cover the first few minutes, I’d test a scheduled shutdown before committing to round-the-clock capacity.”", "“Em sẽ đưa số lượt riêng tư cần trả lời ngay và cho thấy chuyện gì xảy ra nếu phải bật máy trước. Nếu người trực gánh được vài phút đầu, em sẽ thử tắt máy theo lịch trước khi thuê cả ngày.”"]],
    [["What would you measure before moving from an API?", "Bạn đo gì trước khi rời API?"], ["“I’d replay a cleaned sample with the original arrival times. I want to see the first text, the completed answer and the rate of correct booking advice together, because a faster wrong answer still creates work for the support team.”", "“Em sẽ phát lại mẫu đã làm sạch theo đúng nhịp khách đến. Em muốn xem cùng lúc thời điểm có chữ đầu, lúc trả lời xong và tỷ lệ tư vấn đúng, vì trả lời sai nhanh hơn vẫn làm đội hỗ trợ thêm việc.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-6-2-vllm", "6.2 — vLLM: PagedAttention, continuous batching and the OpenAI-compatible server", "6.2 — vLLM: PagedAttention, continuous batching và server tương thích OpenAI"),
  lien: [
    link("deep-learning", "dl-9-2-inference-cuc-bo", "9.2 — Local inference without a cloud API", "9.2 — Suy luận cục bộ không cần API cloud"),
    link("llm-apps", "llm-6-2-uoc-luong-chi-phi", "6.2 — Estimating and capping cost", "6.2 — Ước lượng và đặt trần chi phí"),
  ],
});
