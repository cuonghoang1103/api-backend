import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai102 = bai({
  lead: ["LabFlow’s chat page refuses to display a private timetable, but the mobile client shows it when the same question is asked there. Each team implemented its own safety rules. You’ll move the shared decision into a service, measure the extra delay and design an audit record that helps explain a refusal without repeating the private data.", "Trang chat LabFlow từ chối hiển thị lịch riêng, nhưng ứng dụng di động lại hiện lịch khi nhận cùng câu hỏi. Mỗi đội tự viết quy tắc an toàn. Bạn sẽ đưa quyết định chung vào một dịch vụ, đo độ trễ tăng thêm và thiết kế bản ghi kiểm toán giúp giải thích lần từ chối mà không lặp lại dữ liệu riêng."],
  noiDung: [
    h("Two checks around one generation", "Hai phép kiểm quanh một lượt sinh"),
    p("A guardrail is a control that decides whether content can proceed, needs review or must be withheld. The gateway is the common entry point for both clients, so it can ask the same service for a decision before sending input to the model and again before releasing the output.", "Guardrail là biện pháp quyết định nội dung được đi tiếp, cần duyệt hay phải giữ lại. Gateway là cửa vào chung của hai ứng dụng nên có thể hỏi cùng dịch vụ trước khi gửi đầu vào cho model và một lần nữa trước khi trả đầu ra."),
    soDo(`Q[Question] --> I[Input check] --> M[Model] --> O[Output check] --> U[User]
  I --> A[Audit decision]
  O --> A`, `Q[Câu hỏi] --> I[Kiểm đầu vào] --> M[Model] --> O[Kiểm đầu ra] --> U[Người dùng]
  I --> A[Ghi quyết định]
  O --> A`),
    p("An input check can notice that a question contains information the configured route must not send to an external provider. An output check can catch a response that discloses a private detail from retrieved context. Both checks need the route and the purpose of the request to interpret what they see.", "Phép kiểm đầu vào có thể phát hiện câu hỏi chứa thông tin mà tuyến đã cấu hình không được gửi ra nhà cung cấp ngoài. Phép kiểm đầu ra có thể bắt phản hồi làm lộ chi tiết riêng trong ngữ cảnh truy xuất. Cả hai cần biết tuyến và mục đích yêu cầu để diễn giải nội dung."),
    p("For a streamed response, decide what must be checked before the first fragment reaches the client. If the decision requires the whole answer, buffer it and release only after approval. A check that runs after the final fragment can help an investigation, but the user has already seen the text.", "Với phản hồi theo luồng, bạn quyết định phải kiểm gì trước khi phần đầu tiên đến máy khách. Nếu cần cả câu để ra quyết định, hãy giữ trong bộ đệm rồi chỉ phát sau khi duyệt. Phép kiểm chạy sau phần cuối có thể giúp điều tra nhưng người dùng đã thấy văn bản rồi."),
    h("Who decides what to do with a label?", "Ai quyết định xử lý nhãn thế nào?"),
    p("A classifier assigns a category to an input or output. A model such as Llama Guard can serve as a classifier for supported safety categories, subject to the version and configuration you select. This is a reading example only and the model has not been run here.", "Bộ phân loại (classifier) gán nhóm cho đầu vào hoặc đầu ra. Model như Llama Guard có thể đảm nhiệm việc này với các nhóm an toàn được hỗ trợ, tuỳ phiên bản và cấu hình bạn chọn. Đây là ví dụ đọc hiểu, chưa chạy model ở đây."),
    p("A policy engine applies the organization’s rules to that category and the request context. For example, a request about another person’s reservation can be routed to a safe explanation of how to ask for access. The booking service separately verifies the identity and permission needed to read the actual reservation.", "Bộ máy chính sách (policy engine) áp quy tắc tổ chức lên nhãn và ngữ cảnh yêu cầu. Chẳng hạn câu hỏi về lượt đặt của người khác có thể được chuyển sang lời giải thích an toàn về cách xin quyền. Dịch vụ đặt phòng xác minh riêng danh tính và quyền cần có để đọc lượt đặt thật."),
    bang(
      [["Signal", "Tín hiệu"],["Policy decision", "Quyết định chính sách"],["What the user sees", "Người dùng thấy gì"]],
      [["Ordinary question", "Câu hỏi thông thường"],["Allow verified lookup", "Cho tra cứu đã xác minh"],["Room availability", "Phòng còn trống hay không"]],
      [["Private record outside scope", "Bản ghi riêng ngoài phạm vi"],["Withhold details", "Giữ lại chi tiết"],["How to request access", "Cách yêu cầu quyền"]],
      [["Ambiguous category", "Nhãn chưa rõ"],["Request review", "Yêu cầu duyệt"],["An explanation of the delay", "Lý do phải chờ"]],
      [["Checker unavailable", "Bộ kiểm ngừng hoạt động"],["Pause sensitive operation", "Tạm dừng thao tác nhạy cảm"],["Link to the official booking page", "Đường tới trang đặt phòng chính thức"]],
    ),
    p("Give the gateway a deadline for each check and define what happens on timeout. A public help page can remain available while a private lookup waits. Test both paths with the classifier disconnected so the outage behavior is as deliberate as the normal policy.", "Bạn đặt hạn chờ cho từng phép kiểm ở gateway và xác định việc cần làm khi hết hạn. Trang trợ giúp công khai vẫn có thể mở trong lúc tra cứu riêng phải chờ. Thử cả hai đường khi ngắt bộ phân loại để hành vi lúc sự cố được chủ động thiết kế như chính sách bình thường."),
    h("How much time did safety add?", "An toàn làm tăng bao nhiêu thời gian?"),
    p("A simulated request spends 30 milliseconds checking input, 400 generating an answer and 50 checking output. With these steps in sequence the total is 480 milliseconds, of which 80 come from checks. A request blocked at the first step finishes much sooner and never incurs the generation cost.", "Một yêu cầu giả lập mất 30 mili giây kiểm đầu vào, 400 để sinh câu trả lời và 50 kiểm đầu ra. Chạy tuần tự thì tổng là 480 mili giây, trong đó 80 dành cho kiểm. Yêu cầu bị chặn ngay bước đầu kết thúc sớm hơn nhiều và không phát sinh chi phí sinh câu."),
    p("Measure the extra time on allowed requests separately from the time taken to refuse. If more inputs get blocked, the overall average may fall even as the experience of legitimate users gets slower. Compare the distribution of end-to-end timings for the same task before and after a policy change.", "Bạn đo thời gian tăng thêm trên yêu cầu được phép riêng với thời gian từ chối. Nếu nhiều đầu vào bị chặn hơn, trung bình chung có thể giảm dù người dùng hợp lệ phải đợi lâu hơn. Hãy so phân phối thời gian từ đầu đến cuối cho cùng tác vụ trước và sau khi đổi chính sách."),
    p("A false positive is a legitimate case that gets blocked. A false negative is a case that should have been blocked but gets through. Review both against human labels, because a policy that refuses every question will have spectacularly low miss counts and a miserable user experience.", "Báo nhầm (false positive) là ca hợp lệ bị chặn. Bỏ sót (false negative) là ca đáng chặn nhưng lọt qua. Bạn đối chiếu cả hai với nhãn do người chấm vì chính sách từ chối mọi câu sẽ có số bỏ sót rất thấp nhưng trải nghiệm cực tệ."),
    loi("A team changes the threshold because the refusal rate doubled. The new traffic contains many more requests for private records, so making the policy more permissive could let real violations through. Review a labeled sample by category before tuning the policy.", "Có đội đổi ngưỡng vì tỷ lệ từ chối tăng gấp đôi. Lưu lượng mới có nhiều yêu cầu về bản ghi riêng hơn nên nới điều kiện can thiệp có thể làm lọt vi phạm thật. Bạn cần duyệt mẫu có nhãn theo nhóm trước khi chỉnh chính sách."),
    h("An audit trail with a purpose", "Nhật ký kiểm toán có mục đích"),
    p("Store a request reference, the stage, the classifier version, the policy revision, a reason code and the decision. A reviewer can then tell whether the mobile client used the same rule as the chat page. Keep raw messages and tool arguments out of the audit event, including the exception path.", "Bạn lưu mã yêu cầu, giai đoạn, phiên bản bộ phân loại, bản chính sách, mã lý do và quyết định. Người duyệt nhờ đó biết ứng dụng di động có dùng cùng luật với trang chat không. Hãy giữ tin nhắn thô và tham số công cụ ngoài sự kiện kiểm toán, kể cả khi có ngoại lệ."),
    h("Roll out a new rule without losing the old decision", "Mở luật mới mà vẫn giữ được quyết định cũ"),
    p("The support team asks for a more helpful response to questions about restricted bookings. Before changing the live decision, run the proposed policy on a copy of approved test cases and compare its actions with the current one. A change from refusal to a generic help page is different from a change that releases a private record.", "Đội hỗ trợ muốn câu trả lời hữu ích hơn khi có người hỏi về lượt đặt bị giới hạn. Trước khi đổi quyết định đang chạy, bạn thử chính sách đề xuất trên bản sao ca kiểm đã duyệt rồi so hành động với bản hiện tại. Đổi từ từ chối sang trang trợ giúp chung khác với việc cho xem bản ghi riêng."),
    p("When you enable the new rule for a small group, keep the earlier protection in force for any decision that needs human approval. Count requests that received different decisions and inspect those differences first. The two rules may agree on thousands of ordinary questions while disagreeing on every case that motivated the change.", "Khi bật luật mới cho nhóm nhỏ, bạn giữ biện pháp bảo vệ trước đó cho mọi quyết định cần người duyệt. Đếm yêu cầu nhận quyết định khác nhau rồi xem điểm khác trước. Hai luật có thể đồng ý trên hàng nghìn câu bình thường nhưng bất đồng ở mọi ca khiến đội muốn đổi luật."),
    p("If you discover a bad decision, restore the previous policy revision and check the active revision on each gateway instance. A successful update in the configuration store proves only that the new value was written there. The audit trail tells you which revision actually handled the next request.", "Nếu phát hiện quyết định sai, bạn khôi phục bản chính sách trước rồi kiểm bản đang chạy trên từng gateway. Cập nhật thành công ở kho cấu hình chỉ chứng minh giá trị mới đã được ghi tại đó. Nhật ký kiểm toán cho biết bản nào thực sự xử lý yêu cầu tiếp theo."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Simulate five requests with fictional labels in Python. The human reviewer expects the first two to pass and the next three to be blocked. Use an input classifier that blocks the second and third requests and an output classifier that blocks the fourth.", "Mô phỏng năm yêu cầu với nhãn giả lập bằng Python. Người duyệt mong hai yêu cầu đầu qua và ba yêu cầu sau bị chặn. Bộ phân loại đầu vào chặn yêu cầu thứ hai và ba, bộ đầu ra chặn yêu cầu thứ tư."],
    ["Charge 30 milliseconds for each input check, 400 for generation and 50 for each output check. Skip later work when input is blocked. Print the decision, stage and elapsed time for each request without including message text.", "Tính 30 mili giây mỗi phép kiểm đầu vào, 400 cho sinh câu và 50 cho mỗi phép kiểm đầu ra. Bỏ qua công việc sau khi chặn đầu vào. In quyết định, giai đoạn và thời gian từng yêu cầu mà không đưa văn bản tin nhắn vào."],
    ["Count false positives and false negatives and compute the average extra check time among requests that reached generation. Explain which example you would send for review first and why.", "Đếm báo nhầm và bỏ sót rồi tính thời gian kiểm tăng thêm trung bình trong nhóm đã tới bước sinh câu. Giải thích bạn sẽ chuyển ví dụ nào đi duyệt trước và vì sao."],
  ],
  giai: [
    chay(`expected = [False, False, True, True, True]
fp = fn = 0
extra = []
for i, should_block in enumerate(expected, 1):
    blocked = i in (2, 3)
    stage, elapsed = "input", 30
    if not blocked:
        stage = "output"
        elapsed += 400 + 50
        extra.append(elapsed - 400)
        blocked = i == 4
    fp += blocked and not should_block
    fn += should_block and not blocked
    print(i, "p1", stage, "block" if blocked else "allow", elapsed)
print("FP", fp, "FN", fn)
print("extra_ms", sum(extra) / len(extra))`, `1 p1 output allow 480
2 p1 input block 30
3 p1 input block 30
4 p1 output block 480
5 p1 output allow 480
FP 1 FN 1
extra_ms 80.0`, 'python'),
    p("The input decision determines whether generation starts. The second condition runs only after generation, so the fourth request incurs the full delay even though the answer is withheld. The audit output identifies the stage and a fictional policy revision without exposing content.", "Quyết định đầu vào xác định có bắt đầu sinh câu không. Điều kiện thứ hai chỉ chạy sau bước sinh nên yêu cầu thứ tư chịu đủ độ trễ dù câu trả lời bị giữ lại. Nhật ký cho biết giai đoạn và phiên bản chính sách giả lập mà không lộ nội dung."),
    p("The second request is a false positive and the fifth is a false negative. I would inspect the fifth first because the output was released despite the expected block. The average extra time for the three generated answers is 80 milliseconds in this simulation.", "Yêu cầu thứ hai bị báo nhầm còn thứ năm bị bỏ sót. Mình sẽ xem yêu cầu thứ năm trước vì đầu ra đã được phát dù đáng lẽ phải chặn. Thời gian tăng thêm trung bình cho ba câu đã sinh là 80 mili giây trong mô phỏng này."),
  ],
  tuKiem: [
    [
      ["Why check output after checking input?", "Vì sao đã kiểm đầu vào còn kiểm đầu ra?"],
      ["The model can introduce information from retrieved context. The original question alone cannot establish what the answer will reveal.", "Model có thể đưa thêm thông tin từ ngữ cảnh truy xuất. Chỉ nhìn câu hỏi ban đầu chưa biết câu trả lời sẽ tiết lộ gì."],
    ],
    [
      ["Can a classifier authorize a booking?", "Bộ phân loại có thể cấp quyền đặt phòng không?"],
      ["It can describe the content of a request. The booking service must verify the user’s actual permissions.", "Nó mô tả được nội dung yêu cầu. Dịch vụ đặt phòng phải xác minh quyền thực tế của người dùng."],
    ],
    [
      ["What is the danger of checking a stream at the end?", "Kiểm luồng ở cuối có nguy hiểm gì?"],
      ["Earlier fragments may already be visible. Withhold content until the required check has passed.", "Các phần trước có thể đã hiện ra. Bạn giữ nội dung tới khi phép kiểm bắt buộc đạt."],
    ],
    [
      ["Why version a policy separately from a classifier?", "Vì sao đánh phiên bản chính sách riêng với bộ phân loại?"],
      ["The same label can lead to a different action after a policy edit. Both versions are needed to explain the decision.", "Cùng nhãn có thể dẫn tới hành động khác sau khi sửa chính sách. Cần cả hai phiên bản để giải thích quyết định."],
    ],
  ],
  phongVan: [
    [
      ["How would you reduce added latency?", "Bạn giảm độ trễ tăng thêm thế nào?"],
      ["“I’d measure each check and separate the public route from sensitive operations. I’d look for duplicated checks first and verify that any optimization leaves the required protection in place.”", "“Em đo từng phép kiểm và tách tuyến công khai khỏi thao tác nhạy cảm. Em tìm chỗ kiểm trùng trước rồi xác minh tối ưu vẫn giữ đủ bảo vệ cần thiết.”"],
    ],
    [
      ["What would you log when a request is refused?", "Bạn ghi gì khi từ chối yêu cầu?"],
      ["“I’d keep a safe reference, a reason code and the versions used. If a reviewer needs more context, I’d use a separate authorized process to inspect the case.”", "“Em giữ mã tham chiếu an toàn, mã lý do và các phiên bản đã dùng. Nếu người duyệt cần thêm ngữ cảnh, em dùng quy trình riêng có cấp quyền để xem ca đó.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-10-3-phap-ly-ai', ["10.3 — Regulation and frameworks: EU AI Act, NIST AI RMF, and Vietnam’s personal data rules", "10.3 — Luật và khung quản trị: EU AI Act, NIST AI RMF, và quy định dữ liệu cá nhân của Việt Nam"]),
  lien: [
    link('llm-apps', 'llm-7-2-phong-thu', ["7.2 — Defenses: separation, least privilege, output checks", "7.2 — Phòng thủ: tách biệt, quyền tối thiểu, kiểm output"]),
    link('observability-monitoring', 'obs-4-3-histogram', ["4.3 — Histograms: a percentile for 104 bytes", "4.3 — Histogram: một phân vị với giá 104 byte"]),
  ],
});
