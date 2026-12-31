import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

export default bai({
  lead: ["One evening, a zone loses power. Your team expects Auto Scaling to start replacements in the other two zones. Thousands of other teams are asking for machines at the same time, and the management service is overloaded. The surviving servers soon fail under the extra work. You’ll design LabFlow to keep accepting bookings while control operations and optional services are unavailable.",
    "Một buổi tối, một AZ mất điện. Đội chờ Auto Scaling mở máy thay thế ở hai AZ còn lại. Hàng nghìn đội khác cũng đang xin máy khiến dịch vụ quản trị quá tải. Các máy còn sống nhanh chóng sập theo vì phải gánh thêm việc. Bạn sẽ thiết kế LabFlow tiếp tục nhận đặt phòng khi thao tác quản trị và dịch vụ phụ không dùng được."],
  noiDung: [
    h("The badge office and the gate",
      "Phòng cấp thẻ và cổng ra vào"),
    p("A building needs fire extinguishers in the hallway before a fire starts. The same principle applies to capacity and configuration. Think of a badge office that issues and revokes cards. That office is the control plane. The gate at the entrance checks cards against a local list and lets people through. That is the data plane.",
      "Toà nhà phải treo sẵn bình cứu hoả ngoài hành lang trước khi có cháy. Năng lực phục vụ và cấu hình cũng vậy. Phòng nhân sự cấp và thu hồi thẻ giống mặt phẳng điều khiển (control plane). Cổng ra vào đối chiếu thẻ với danh sách có sẵn rồi cho người qua, giống mặt phẳng dữ liệu (data plane)."),
    p("The control plane provisions machines and distributes routing changes. The data plane handles ordinary requests. A load balancer can keep using a validated routing snapshot in memory while its configuration store is offline. Existing requests continue, although the team may have to wait before publishing a new route. This ability to operate with the last known good state is part of static stability.",
      "Mặt phẳng điều khiển cấp máy và phân phối thay đổi định tuyến. Mặt phẳng dữ liệu xử lý yêu cầu thường ngày. Bộ cân bằng tải có thể dùng bản chụp cấu hình đã kiểm tra trong RAM khi kho cấu hình tắt. Khách vẫn truy cập, còn đội có thể phải đợi mới phát hành được tuyến mới. Khả năng đứng vững với trạng thái tốt gần nhất là một phần của ổn định tĩnh (static stability)."),
    soDo("A[Control plane] --> B[Validated snapshot]\n  B --> C[Data plane]\n  D[Student] --> C\n  C --> E[Booking]",
      "A[Mặt phẳng điều khiển] --> B[Bản chụp đã kiểm tra]\n  B --> C[Mặt phẳng dữ liệu]\n  D[Học viên] --> C\n  C --> E[Đặt phòng]"),
    p("The age of that snapshot matters. A stale list of popular courses can carry a timestamp. A stale permission list can grant access that should have been revoked. Define a maximum age for each kind of data, alert when the limit approaches and decide which operations must stop if freshness cannot be established.",
      "Tuổi bản chụp rất quan trọng. Danh sách khoá phổ biến hơi cũ có thể hiện mốc cập nhật. Danh sách quyền cũ có thể cho qua người đã bị thu hồi quyền. Đội cần chốt tuổi tối đa từng loại dữ liệu, báo khi gần hạn và quyết định thao tác nào phải dừng nếu không xác nhận được độ mới."),
    h("What will you need during the outage?",
      "Lúc sự cố bạn cần những gì?"),
    p("A recovery procedure that switches to an unfamiliar mode under pressure exhibits bimodal behaviour. The team may have tested normal operation every day and never exercised the alternate path under load. Ask whether the incident console needs the same identity service that just failed. Keep an independently controlled emergency login, audit its use and rehearse the process.",
      "Quy trình phục hồi chuyển sang cách chạy khác hẳn khi có sự cố gọi là hành vi hai chế độ (bimodal behavior). Đội có thể thử đường bình thường mỗi ngày mà chưa từng thử đường thay thế dưới tải lớn. Bạn cần hỏi bảng điều khiển ứng cứu có cần chính dịch vụ đăng nhập vừa hỏng không. Đội giữ lối đăng nhập khẩn cấp độc lập, ghi nhật ký và diễn tập."),
    p("Before buying spare capacity, calculate both the ongoing bill and the cost of losing service. Suppose peak demand is 1,200 requests per second across three zones. If each can handle only 400, losing one leaves 800. To survive any single loss, provision 1,200 ÷ 2 = 600 per zone. That gives 1,800 in total, fifty percent above peak demand.",
      "Trước khi mua năng lực dự phòng, đội tính cả tiền duy trì và thiệt hại khi mất dịch vụ. Giả sử tải đỉnh là 1.200 yêu cầu mỗi giây trên ba AZ. Nếu mỗi nơi chỉ gánh 400 thì mất một nơi còn 800. Muốn chịu mất một AZ bất kỳ, đội cần 1.200 ÷ 2 = 600 mỗi nơi. Tổng là 1.800, cao hơn nhu cầu đỉnh 50%."),
    p("If only 800 requests can be served, decide in advance which 400 to shed. Load shedding means refusing or delaying lower-priority work before the entire service is overloaded. Pause exports and background refreshes first. Protect active bookings and give users a clear response when the system cannot accept a new job.",
      "Nếu chỉ phục vụ được 800 lượt, đội cần quyết định trước sẽ bỏ bớt 400 lượt nào. Xả tải (load shedding) là từ chối hoặc trì hoãn việc ít ưu tiên trước khi cả hệ thống quá tải. Đội có thể dừng xuất báo cáo và cập nhật nền trước, bảo vệ lượt đặt đang xử lý và báo rõ khi chưa nhận thêm việc được."),
    h("A bulkhead inside the application",
      "Vách ngăn trong ứng dụng"),
    p("A shopping site may call ten services, from recommendations to payment. If every call uses the same connection pool, a ten-second delay in recommendations can occupy every slot. Separate limits for each dependency create a bulkhead, like a watertight barrier in a ship. A full recommendation pool leaves the payment pool available.",
      "Sàn bán hàng có thể gọi tới mười dịch vụ từ gợi ý đến thanh toán. Nếu dùng chung nhóm kết nối, dịch vụ gợi ý chậm mười giây có thể chiếm hết chỗ. Giới hạn riêng cho từng phụ thuộc tạo vách ngăn (bulkhead) như trên tàu. Nhóm gợi ý đầy thì nhóm thanh toán vẫn còn chỗ."),
    p("A busy noodle shop can temporarily stop serving elaborate side dishes while keeping bowls of soup coming. Graceful degradation works the same way. LabFlow can show a saved list of popular courses and hide comments. It must still verify a room before confirming a booking. If the fallback cache is unavailable too, keep a minimal response in memory.",
      "Quán phở giờ cao điểm có thể tạm ngưng món phụ cầu kỳ để phở chính vẫn ra đều. Xuống cấp nhẹ nhàng (graceful degradation) cũng vậy. LabFlow có thể hiện danh sách khoá phổ biến đã lưu và ẩn bình luận. Đội vẫn phải xác nhận phòng còn trống trước khi chốt đặt. Nếu cả đệm dự phòng hỏng thì ứng dụng nên có phản hồi tối giản trong RAM."),
    h("A deadline for each call",
      "Mỗi lượt gọi có một hạn chờ"),
    p("A timeout limits how long the caller waits. In JavaScript a compatible HTTP client can use an AbortSignal to cancel local work. A remote service may still finish after the caller gives up. A retry makes sense for a transient error when the operation is safe to repeat or carries an idempotency key. Keep the same key across attempts.",
      "Timeout giới hạn thời gian bên gọi chờ. Trong JavaScript, thư viện HTTP tương thích có thể dùng AbortSignal để huỷ việc cục bộ. Dịch vụ ở xa vẫn có thể hoàn tất sau khi bên gọi bỏ cuộc. Thử lại (retry) hợp với lỗi thoáng qua khi thao tác lặp an toàn hoặc có khoá chống trùng. Đội dùng cùng khoá cho mọi lượt thử."),
    loi("The gateway and the application each retry three times because the team wants extra reliability. Each layer can make four attempts including the original. One customer action can therefore generate 4 × 4 = 16 calls to the partner. Choose one layer to retry and give it a shared budget.",
      "Cổng vào và ứng dụng đều thử lại ba lần vì đội muốn tăng độ tin cậy. Tính cả lượt đầu thì mỗi tầng gọi tối đa bốn lần. Một thao tác của khách có thể tạo 4 × 4 = 16 lượt tới đối tác. Đội nên chọn một tầng thử lại và cấp ngân sách chung."),
    p("Exponential backoff doubles the waiting limit after each failure, for example one, two and four seconds. If five thousand clients wait exactly two seconds, they still arrive together. Full jitter chooses a random delay between zero and the current limit. Keep a cap on attempts and a retry budget, such as ten extra attempts per hundred original calls.",
      "Lùi theo hàm mũ (exponential backoff) tăng gấp đôi giới hạn chờ sau mỗi lỗi, ví dụ một, hai rồi bốn giây. Nếu năm nghìn khách đều đợi đúng hai giây thì vẫn tới cùng lúc. Full jitter chọn ngẫu nhiên một khoảng từ không tới giới hạn hiện tại. Đội cần trần số lần thử và ngân sách chung, ví dụ mười lượt thêm trên một trăm lượt gốc."),
    h("The circuit breaker",
      "Cầu dao ngắt mạch"),
    p("A circuit breaker starts closed, passing calls and measuring failures. When a threshold is reached it opens and returns a fallback without calling the failing service. After a pause it becomes half-open and admits a small number of probes. A successful probe can close it again. A failed probe sends it back to the open state.",
      "Cầu dao ngắt mạch (circuit breaker) bắt đầu ở trạng thái đóng (Closed), cho lượt gọi qua và đo lỗi. Khi chạm ngưỡng, nó mở (Open) rồi trả phương án dự phòng mà không gọi dịch vụ đang hỏng. Sau thời gian nghỉ, cầu dao nửa mở (Half-Open) cho vài lượt thăm dò qua. Thăm dò đạt thì đóng lại, nếu lỗi thì mở tiếp."),
    p("For a shipping partner that sometimes stalls for thirty seconds, start with a measured deadline and return an explicitly labelled estimate if the quote is unavailable. Show the customer the final cost before payment. The S3 status dashboard incident and Meta’s network outage both illustrate why the team should test whether its own recovery tools survive the failure.",
      "Nếu đối tác vận chuyển đôi khi treo 30 giây, đội cần chọn hạn chờ theo số đo và ghi rõ giá ước tính khi chưa lấy được báo giá. Khách phải thấy tiền cuối cùng trước khi trả. Sự cố bảng trạng thái S3 và mạng Meta đều nhắc đội thử xem công cụ ứng cứu của mình có sống sót khi hệ thống hỏng không."),
  ],
  may: true, phut: 30,
  viec: [
    ["Calculate spare capacity for the three-zone example. Classify cart, payment, recommendations and comments. Give the shipping call a deadline and a retry policy.","Tính phần dự phòng cho ví dụ ba AZ. Phân loại giỏ hàng, thanh toán, gợi ý và bình luận. Đặt hạn chờ và chính sách thử lại cho cuộc gọi vận chuyển."],
    ["For 200 customers, compare two unrestricted retries with a ten percent retry budget. Save the script as retry.js and run node retry.js. Explain what happens after five consecutive failures.","Với 200 khách, so hai lượt thử lại không giới hạn chung với ngân sách 10%. Lưu mã thành retry.js rồi chạy node retry.js. Giải thích chuyện xảy ra sau năm lỗi liên tiếp."],
  ],
  giai: [
    p("Reserve 600 requests per second per zone. Protect cart and payment, and allow recommendations and comments to degrade. For quotes, try a 1.5-second per-call timeout and at most two retries with full jitter, subject to the overall deadline. Two retries can consume 4.5 seconds even before waiting, so a shorter customer deadline must cut the sequence short.",
      "Đội chừa 600 yêu cầu mỗi giây cho mỗi AZ. Giỏ hàng và thanh toán là cốt lõi, còn gợi ý và bình luận có thể giảm cấp. Với báo giá, thử hạn 1,5 giây mỗi lượt và tối đa hai lần thử lại có full jitter trong hạn tổng. Hai lần thử lại có thể tốn 4,5 giây chưa kể chờ, nên hạn tổng ngắn hơn phải cắt chuỗi sớm."),
    chay(`const clients = 200;
console.log("Unrestricted attempts:", clients * 3);
console.log("Budgeted attempts:", clients + Math.floor(clients * 0.1));
const failures = 5;
console.log("Open after:", failures, "Fallbacks:", clients - failures);
const probeSucceeded = true;
console.log("After 10s: Half-Open ->", probeSucceeded ? "Closed" : "Open");`, `Unrestricted attempts: 600
Budgeted attempts: 220
Open after: 5 Fallbacks: 195
After 10s: Half-Open -> Closed`),
    p("The script counts attempts and illustrates one shared breaker processing calls sequentially. The five failures open it, so 195 requests receive the fallback. A single probe after ten seconds succeeds in the model. In production, concurrent calls may already be in flight. Track actual attempts, fallback use and recovery time.",
      "Mã đếm lượt gọi và minh hoạ một cầu dao chung xử lý tuần tự. Năm lỗi làm cầu dao mở nên 195 yêu cầu nhận phương án thay thế. Sau mười giây, một lượt thăm dò thành công theo giả định. Ngoài thực tế có thể đã có nhiều lượt đang chạy, nên cần đo số gọi thật, số lượt dùng dự phòng và thời gian hồi phục."),
  ],
  tuKiem: [
    [["Why avoid relying on scaling during a failure?","Vì sao tránh trông chờ co giãn lúc sự cố?"],
      ["The management service may be overloaded at the same time. Enough running capacity lets the application survive without waiting for new machines.","Dịch vụ quản trị có thể cùng lúc quá tải. Đủ máy đang chạy giúp ứng dụng đứng vững khi chưa cấp được máy mới."]],
    [["What does jitter change?","Jitter thay đổi điều gì?"],
      ["It spreads attempts over time so clients do not all return at once. A separate retry budget limits how much extra work they send.","Jitter rải lượt thử để khách không quay lại cùng lúc. Ngân sách riêng giới hạn tổng việc phát sinh."]],
    [["Why use a half-open state?","Vì sao cần trạng thái nửa mở?"],
      ["A few probes can check recovery without releasing the entire backlog. If they fail, the breaker can reopen and protect the dependency.","Vài lượt thăm dò giúp kiểm tra hồi phục mà chưa xả cả hàng đợi. Nếu lỗi, cầu dao mở lại để bảo vệ phụ thuộc."]],
    [["Does a timeout cancel a payment?","Hết thời gian chờ có huỷ thanh toán không?"],
      ["The remote system may already have committed the charge. Check the transaction status and reuse the same idempotency key before retrying.","Hệ thống bên kia có thể đã trừ tiền. Đội cần tra trạng thái giao dịch và dùng lại khoá chống trùng trước khi thử lại."]],
  ],
  phongVan: [
    [["How would you protect checkout from a slow shipping service?","Bạn bảo vệ thanh toán khi đối tác vận chuyển chậm thế nào?"],
      ["I’d isolate the shipping pool and set a short deadline. I’d show an estimate if the quote is late, then require a confirmed price before charging the customer.","Em tách nhóm kết nối vận chuyển và đặt hạn ngắn. Nếu báo giá trễ, em hiện giá ước tính rồi yêu cầu xác nhận giá trước khi trừ tiền."]],
    [["What would you test about emergency access?","Bạn thử gì với truy cập khẩn cấp?"],
      ["I’d rehearse with the regular identity provider unavailable. I’d verify that an authorized operator can log in, perform the approved action and leave an audit trail without needing the failed service.","Em diễn tập lúc dịch vụ danh tính thường ngày không dùng được. Em kiểm tra người trực có quyền vẫn đăng nhập, làm việc đã duyệt và để lại nhật ký mà không cần dịch vụ đang hỏng."]],
  ],
  tiep: link('cloud-architecture', 'cloudarch-6-5-chaos', "Turn those assumptions into a controlled failure exercise.", "Biến các giả định thành buổi diễn tập lỗi có kiểm soát."),
  lien: [
    link("cloud-architecture", "cloudarch-6-2-multi-az", "Cloud Architecture · Multi-AZ", "Kiến trúc Cloud · Multi-AZ"),
    link("distributed-systems", "dist-1-1-mo-hinh-loi", "Distributed Systems · Partial failure", "Hệ thống Phân tán · Lỗi một phần"),
    link("nodejs", "nodejs-13-3-thu-lai-va-idempotent", "Node.js · Safe retries", "Node.js · Thử lại an toàn"),
  ],
});
