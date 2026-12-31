import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai66 = bai({
  lead: ["The LabFlow assistant loses its primary model halfway through an answer. A developer proposes retrying on a second provider, but the visitor has already read a cancellation deadline and the request contains a private note. You’ll design a gateway that knows when to switch, when to stop and what it may reuse.", "Trợ lý LabFlow mất kết nối với model chính khi đang trả lời dở. Một bạn đề nghị thử lại ở nhà cung cấp thứ hai, nhưng khách đã đọc thấy hạn huỷ phòng và lời gọi có ghi chú riêng. Bạn sẽ thiết kế gateway biết khi nào được chuyển tuyến, khi nào phải dừng và có thể dùng lại thông tin nào."],
  noiDung: [
    h("One address for several services",
      "Một địa chỉ cho nhiều dịch vụ"),
    p("A gateway is the entry point that receives a request, checks who may make it and chooses a destination. The application can ask for the booking assistant by a stable name while operators change the actual model behind that name. This gives the team one place to enforce a rule that would otherwise have to be copied into every client.",
      "Gateway là đầu mối nhận lời gọi, kiểm tra ai được phép gọi và chọn đích đến. Ứng dụng có thể gọi trợ lý đặt phòng bằng một tên ổn định trong khi người vận hành đổi model thật phía sau. Nhóm nhờ đó có một chỗ thực thi quy định vốn phải chép vào từng ứng dụng gọi."),
    p("LiteLLM is an example of a gateway that can present a common API across providers and self-hosted models. The deployment described here is for reading only, untested. Define a route for the private assistant and a separate route for public questions. For each destination check the conversation format, streaming behaviour and whether it can honour the required output structure.",
      "LiteLLM là ví dụ gateway có thể đưa ra một API chung cho nhiều nhà cung cấp và model tự host. Phần triển khai ở đây chỉ để đọc hiểu, chưa chạy. Bạn cần định nghĩa tuyến riêng cho trợ lý xử lý dữ liệu kín và tuyến cho câu hỏi công khai. Với mỗi đích, kiểm tra định dạng hội thoại, cách gửi dần và khả năng giữ cấu trúc đầu ra bắt buộc."),
    soDo("A[Authenticated request] --> B[Check permitted routes]; B --> C[Look for reusable answer]; C --> D[Reserve budget]; D --> E[Call primary]; E --> F[Retry only if eligible]",
      "A[Lời gọi đã xác thực] --> B[Kiểm tuyến được phép]; B --> C[Tìm câu trả lời dùng lại được]; C --> D[Giữ ngân sách]; D --> E[Gọi tuyến chính]; E --> F[Chỉ thử lại khi đủ điều kiện]"),
    p("A route is a decision made for the entire assembled request. If the application adds a private note, the gateway needs a trustworthy classification from the service that assembled it. A value supplied by the browser alone could let a visitor label a private conversation public. Keep the classification with the request through every attempt.",
      "Tuyến được quyết định cho toàn bộ lời gọi sau khi ghép. Nếu ứng dụng thêm ghi chú riêng, gateway cần phân loại đáng tin cậy từ dịch vụ đã ghép nội dung. Chỉ dựa vào giá trị trình duyệt gửi lên có thể cho phép khách gắn nhãn công khai cho cuộc trò chuyện riêng. Giữ phân loại đi cùng yêu cầu qua mọi lần thử."),
    h("What counts as a recoverable failure?",
      "Lỗi nào có thể thử lại?"),
    p("Fallback means using a different eligible destination when the first one fails. A temporary outage before any text arrives is a plausible reason. An invalid message needs correction, and a refusal to disclose a booking should remain a refusal. Otherwise a chain of providers can become a way to bypass the original access decision.",
      "Dự phòng (fallback) nghĩa là dùng đích khác đủ điều kiện khi đích đầu thất bại. Sự cố tạm thời trước khi có chữ đầu tiên là lý do hợp lý. Tin nhắn sai định dạng cần được sửa, còn quyết định từ chối tiết lộ lượt đặt phòng phải được giữ. Nếu không, chuỗi nhà cung cấp có thể trở thành cách lách quyết định truy cập ban đầu."),
    bang([["Observed event", "Sự kiện"], ["Action", "Cách xử lý"], ["Reason", "Lý do"]],
      [["Temporary outage before output", "Sự cố trước đầu ra"], ["Try approved backup", "Thử tuyến dự phòng đã duyệt"], ["No text was delivered", "Chưa gửi chữ nào"]],
      [["Stream interrupted", "Luồng bị ngắt"], ["Mark incomplete", "Báo chưa hoàn tất"], ["Avoid mixing two answers", "Tránh trộn hai câu trả lời"]],
      [["Booking action uncertain", "Chưa rõ thao tác đặt phòng"], ["Check booking state", "Tra trạng thái lượt đặt"], ["Avoid duplicate work", "Tránh làm việc hai lần"]]),
    p("If the model already called a booking service, the response can disappear after the booking succeeds. Give the operation a stable identifier that the booking service recognises on repeated calls. That property is called idempotency. A second attempt can then return the original result without creating a second reservation.",
      "Nếu model đã gọi dịch vụ đặt phòng, phản hồi có thể mất sau khi đặt thành công. Gán cho thao tác một mã ổn định để dịch vụ đặt phòng nhận ra khi được gọi lại. Tính chất ấy gọi là tính luỹ đẳng (idempotency). Lần thử thứ hai khi đó có thể trả kết quả gốc mà không tạo thêm lượt đặt."),
    h("Two limits with different jobs",
      "Hai giới hạn cho hai việc khác nhau"),
    p("A rate limit controls how fast a user can send work. Ten requests in a minute might be fine for short questions and expensive for long document summaries. A spending cap therefore needs a separate check. Estimate the maximum cost using the selected route, the known input and a bounded output length.",
      "Giới hạn tần suất (rate limit) kiểm soát tốc độ người dùng gửi việc. Mười lời gọi một phút có thể ổn với câu hỏi ngắn nhưng tốn kém khi tóm tắt tài liệu dài. Vì vậy trần chi phí cần phép kiểm riêng. Ước tính chi phí tối đa từ tuyến đã chọn, đầu vào đã biết và giới hạn độ dài đầu ra."),
    p("Reserve that amount before calling the provider, then reconcile the reservation against reported usage. If two requests read the same balance at once, both can believe enough money remains. Make checking and reserving a single indivisible operation in shared storage so concurrent gateway workers see the same decision.",
      "Giữ trước số tiền ấy trước khi gọi nhà cung cấp, sau đó đối soát khoản giữ với mức dùng được báo về. Nếu hai lời gọi cùng đọc một số dư, cả hai có thể nghĩ còn đủ tiền. Gộp kiểm tra và giữ tiền thành một thao tác không thể chia nhỏ trong kho chung để các tiến trình gateway đồng thời thấy cùng quyết định."),
    p("The following simulation assumes a temporary failure and an approved public backup. The amounts are synthetic integer units. The first attempt has already spent three units and the backup needs a reservation of eight. The second output column is the amount still available after the decision.",
      "Mô phỏng sau giả định có sự cố tạm thời và tuyến công khai dự phòng đã được duyệt. Các khoản là đơn vị nguyên giả lập. Lượt đầu đã tiêu ba đơn vị và tuyến dự phòng cần giữ tám. Cột thứ hai trong kết quả là số còn dùng được sau quyết định."),
    chay(`def route(private, emitted, balance, spent, reserve):
    remaining = balance - spent
    if emitted:
        return "stop stream", remaining
    if private:
        return "staff", remaining
    if remaining < reserve:
        return "budget stop", remaining
    return "backup", remaining - reserve

for case in [(False, False, 12, 3, 8), (True, False, 12, 3, 8),
             (False, True, 12, 3, 8), (False, False, 10, 3, 8)]:
    print(*route(*case))`, `backup 1
staff 9
stop stream 9
budget stop 7`, 'python'),
    p("The function deducts the first attempt even if it failed. It checks whether text has appeared before checking privacy and the remaining budget. Only the first row reaches the backup. In the last row the remaining seven units cannot cover the reservation, so the gateway stops without spending them.",
      "Hàm trừ tiền lần đầu kể cả khi lần đó thất bại. Nó kiểm tra đã hiện chữ chưa trước khi xét quyền riêng tư và ngân sách còn lại. Chỉ dòng đầu tới được tuyến dự phòng. Ở dòng cuối, bảy đơn vị còn lại không đủ để giữ chỗ nên gateway dừng mà chưa tiêu khoản ấy."),
    p("A timeout makes the accounting less certain. If the provider has yet to report usage, keep the reservation pending and settle it when the record arrives. Releasing it immediately can give the user a second budget for work that has already been billed. A separate deadline for the whole request also keeps two slow attempts from doubling the wait a visitor agreed to tolerate.",
      "Khi quá hạn, việc tính tiền khó chắc chắn hơn. Nếu nhà cung cấp chưa báo mức dùng, giữ khoản dự phòng ở trạng thái chờ và quyết toán khi có bản ghi. Trả lại ngay có thể cấp thêm ngân sách cho công việc đã tính tiền. Một hạn chót chung cho cả lời gọi cũng giúp hai lần thử chậm không làm khách đợi gấp đôi thời gian đã thoả thuận."),
    h("When two similar questions need different answers",
      "Khi hai câu hỏi giống nhau cần hai đáp án khác nhau"),
    p("A semantic cache looks for a previously answered question with similar meaning. It can represent questions as numerical vectors and compare their directions to find likely matches. “Can I cancel room R1?” and “Can I cancel room R2?” may score very highly even when one room has a different deadline.",
      "Bộ đệm ngữ nghĩa (semantic cache) tìm câu hỏi đã được trả lời có ý nghĩa gần giống. Nó có thể biểu diễn câu hỏi bằng vector số rồi so hướng để tìm các câu có khả năng trùng ý. “Tôi huỷ phòng R1 được không?” và “Tôi huỷ phòng R2 được không?” có thể rất giống nhau dù hạn huỷ của hai phòng khác nhau."),
    p("First limit the search to the same customer, permission scope, policy revision and task. Then confirm the entities, such as room and date, before returning an answer. A short lifetime limits how long an entry can survive, while a policy revision lets you invalidate old answers immediately. For live availability I would query the booking service every time.",
      "Trước hết giới hạn tìm kiếm trong cùng khách hàng, phạm vi quyền, bản quy định và tác vụ. Sau đó xác nhận các đối tượng như phòng và ngày trước khi trả lời. Thời hạn ngắn giới hạn tuổi mục đệm, còn đổi bản quy định giúp loại đáp án cũ ngay. Với trạng thái còn phòng theo thời gian thực, tôi sẽ hỏi dịch vụ đặt phòng mỗi lần."),
    p("For every attempt, record the route, elapsed time, reason for switching and final disposition. These fields let an operator distinguish an outage from a budget stop without storing the private note itself.",
      "Với mỗi lần thử, ghi tuyến, thời gian đã qua, lý do chuyển và kết quả cuối. Các trường này giúp người vận hành phân biệt sự cố với việc chạm trần mà không cần lưu ghi chú riêng."),
    loi("The team increases the cache hit rate by lowering the similarity threshold. The dashboard improves while visitors start getting answers for another date. Review a sample of actual hits against current facts and count incorrect reuse alongside the savings.",
      "Nhóm hạ ngưỡng tương đồng để tăng tỷ lệ tìm thấy trong đệm. Bảng giám sát đẹp hơn nhưng khách bắt đầu nhận câu trả lời dành cho ngày khác. Lấy mẫu các lượt dùng lại thật để so với dữ kiện hiện hành rồi đếm cả lỗi dùng nhầm bên cạnh khoản tiết kiệm."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Build a small in-memory cache for synthetic LabFlow policy answers. Use the tuple of customer, policy revision, role, intent and room as a key. Treat the intent as an already classified question so the exercise requires no external model.", "Dựng bộ đệm trong RAM cho câu trả lời quy định LabFlow giả lập. Dùng bộ gồm khách hàng, bản quy định, vai trò, ý định và phòng làm khoá. Coi ý định là câu hỏi đã phân loại để bài tập không cần model ngoài."],
    ["Ask twice about cancellation for customer A, revision one, staff role and room R1. Then change the customer, revision, role and room one by one as in the sample below.", "Hỏi hai lần về huỷ phòng cho khách A, bản một, vai trò nhân viên và phòng R1. Sau đó lần lượt đổi khách hàng, bản quy định, vai trò và phòng như mẫu dưới đây."],
    ["Print whether each request hits the cache. Identify which of the fields would have to change for a live availability question and decide whether to cache it at all.", "In xem từng lượt có tìm được trong bộ đệm không. Xác định thông tin nào sẽ phải đổi với câu hỏi còn phòng theo thời gian thực rồi quyết định có nên lưu câu trả lời ấy không."],
  ],
  giai: [
    chay(`cache = {}
def answer(customer, revision, role, intent, room):
    key = (customer, revision, role, intent, room)
    if key in cache:
        return "hit", cache[key]
    text = f"{customer} {room} {revision} {role}"
    cache[key] = text
    return "miss", text

for request in [
    ("A", 1, "staff", "cancel", "R1"),
    ("A", 1, "staff", "cancel", "R1"),
    ("B", 1, "staff", "cancel", "R1"),
    ("A", 2, "staff", "cancel", "R1"),
    ("A", 2, "guest", "cancel", "R1"),
    ("A", 2, "guest", "cancel", "R2"),
]:
    print(*answer(*request))`, `miss A R1 1 staff
hit A R1 1 staff
miss B R1 1 staff
miss A R1 2 staff
miss A R1 2 guest
miss A R2 2 guest`, 'python'),
    p("The dictionary matches the complete tuple. Only the second call can reuse the earlier answer, and the stored text is just a marker for the demonstration. A production semantic lookup could compare different phrasings inside a permitted group, with the same checks on scope and room.",
      "Từ điển so cả bộ giá trị. Chỉ lượt thứ hai dùng lại được câu trước, phần văn bản lưu chỉ là dấu hiệu để minh hoạ. Khi chạy thật, phép tìm theo nghĩa có thể so cách diễn đạt khác nhau trong nhóm được phép với cùng kiểm tra phạm vi và phòng."),
    p("Availability would also depend on the time slot and the latest booking state. A new reservation could arrive between lookup and display. I would keep the stable explanation of the rules in the cache and ask the authoritative booking service for current availability.",
      "Thông tin còn phòng còn phụ thuộc khung giờ và trạng thái đặt mới nhất. Có thể có lượt đặt mới giữa lúc tra và lúc hiển thị. Tôi sẽ lưu lời giải thích quy định ổn định trong đệm rồi hỏi dịch vụ quản lý đặt phòng về tình trạng hiện tại."),
  ],
  tuKiem: [
    [["Why check permission before looking in the cache?", "Vì sao xét quyền trước khi tra đệm?"], ["A cached reply may contain information from an earlier authorised request. The current visitor needs permission to see it too.", "Câu trả lời lưu sẵn có thể chứa thông tin từ lượt trước đã được cấp quyền. Khách hiện tại cũng phải có quyền xem."]],
    [["Why charge a failed attempt?", "Vì sao tính tiền lần gọi thất bại?"], ["A provider may have processed the prompt before the connection failed. Reconcile against usage records instead of assuming the attempt was free.", "Nhà cung cấp có thể đã xử lý prompt trước khi mất kết nối. Cần đối soát bản ghi sử dụng thay vì mặc định lần đó miễn phí."]],
    [["Can a rate limit enforce a spending cap?", "Giới hạn tần suất có giữ được trần chi phí không?"], ["A request count alone ignores length and provider rates. A separate reservation covers the expected cost of each attempt.", "Chỉ đếm lượt sẽ bỏ qua độ dài và giá từng nơi. Khoản giữ riêng bao quát chi phí dự kiến cho từng lần gọi."]],
    [["Why stop an interrupted stream?", "Vì sao dừng luồng bị ngắt?"], ["The visitor has already seen part of an answer. A new model might start over or contradict that text, so mark the interruption explicitly.", "Khách đã thấy một phần câu trả lời. Model mới có thể bắt đầu lại hoặc nói trái phần trước nên cần báo rõ luồng đã ngắt."]],
  ],
  phongVan: [
    [["How would you handle a provider outage?", "Bạn xử lý sự cố nhà cung cấp thế nào?"], ["“I’d check whether any text or booking action had already gone out. For a public question with budget left I’d try one approved backup within the original deadline. For private data I’d keep the request inside the permitted network.”", "“Em xem đã gửi chữ hoặc thực hiện thao tác đặt phòng chưa. Với câu công khai còn ngân sách, em thử một tuyến dự phòng đã duyệt trong thời hạn ban đầu. Với dữ liệu riêng, em giữ lời gọi trong mạng được phép.”"]],
    [["How would you evaluate a semantic cache?", "Bạn đánh giá bộ đệm ngữ nghĩa thế nào?"], ["“I’d replay similar questions that differ in room, role or date and inspect the hits. I want to know how often reuse gives a wrong answer as well as how much work it saves.”", "“Em phát lại các câu giống nhau nhưng khác phòng, vai trò hoặc ngày rồi xem các lượt dùng lại. Em muốn biết dùng lại gây sai thường xuyên thế nào bên cạnh lượng việc tiết kiệm được.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-7-1-khi-nao-fine-tune", "7.1 — When to fine-tune", "7.1 — Khi nào nên fine-tune"),
  lien: [
    link("llm-apps", "llm-6-3-rate-limit", "Rate limits", "Giới hạn tần suất"),
    link("llm-apps", "llm-7-2-phong-thu", "Application safeguards", "Phòng thủ ở ứng dụng"),
  ],
});
