import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["During a Friday drill, LabFlow cuts off the primary endpoint in Tokyo. The authoritative DNS answer switches to Singapore after ninety seconds. Some customers still get errors nearly an hour later. You’ll diagnose the delay, design a health signal that reflects booking availability and calculate how much of a three-minute recovery budget DNS can consume.", "Trong diễn tập thứ Sáu, LabFlow ngắt điểm cuối chính ở Tokyo. Câu trả lời DNS có thẩm quyền chuyển sang Singapore sau chín mươi giây. Một số khách vẫn lỗi gần một giờ sau. Bạn sẽ tìm nguyên nhân, thiết kế tín hiệu sức khoẻ phản ánh khả năng đặt chỗ và tính DNS dùng hết bao nhiêu trong ba phút phục hồi."],
  noiDung: [
    h("A change to the record and a reply to a query", "Sửa bản ghi và trả lời truy vấn"),
    p("Route 53 provides authoritative DNS, the service that answers for names in a hosted zone. A client typically asks a recursive resolver to find the answer and cache it. The resolver might be operated by the client’s internet provider. Two clients can therefore see different answers at the same moment.",
      "Route 53 cung cấp DNS có thẩm quyền, dịch vụ trả lời cho tên trong vùng quản lý (hosted zone). Máy khách thường hỏi bộ phân giải đệ quy (recursive resolver) để tìm câu trả lời và lưu tạm. Nhà mạng có thể vận hành bộ phân giải đó. Vì vậy hai máy khách có thể thấy hai câu trả lời khác nhau cùng lúc."),
    p("The control plane accepts changes to configuration. The data plane serves queries and carries out the routing decisions already configured. Design the recovery so it can proceed even if the team cannot update records during the incident. Test that assumption with a drill where changing DNS manually is off limits.",
      "Mặt phẳng điều khiển (control plane) nhận thay đổi cấu hình. Mặt phẳng dữ liệu (data plane) phục vụ truy vấn và thực hiện quyết định định tuyến đã cấu hình. Đội thiết kế để phục hồi được ngay cả khi không thể sửa bản ghi lúc sự cố. Bạn thử giả định ấy bằng diễn tập cấm sửa DNS thủ công."),
    soDo(`Q[New DNS query] --> H[Primary healthy]
  H -- Yes --> T[Tokyo]
  H -- No --> S[Check Singapore]
  S -- Healthy --> B[Singapore]
  S -- Unhealthy --> T`,
      `Q[Truy vấn DNS mới] --> H[Điểm chính khoẻ]
  H -- Có --> T[Tokyo]
  H -- Không --> S[Kiểm Singapore]
  S -- Khoẻ --> B[Singapore]
  S -- Lỗi --> T`),
    h("Three ways to check health", "Ba cách kiểm sức khoẻ"),
    p("An endpoint health check sends probes from multiple locations to a reachable service. For a public booking API, the team can use an HTTPS readiness path and check the response. Choose a regional name that always reaches the intended endpoint. Checking the shared failover name can accidentally test the backup while trying to assess the primary.",
      "Kiểm điểm cuối (endpoint health check) gửi yêu cầu từ nhiều nơi tới dịch vụ có thể truy cập. Với API đặt chỗ công khai, đội có thể dùng đường kiểm sẵn sàng qua HTTPS và xét phản hồi. Bạn chọn tên riêng của vùng luôn tới đúng điểm cuối. Kiểm tên chuyển dự phòng chung có thể vô tình thử điểm phụ khi đang đánh giá điểm chính."),
    loi("The developer returns HTTP 200 whenever the web process is alive. The database connection breaks, yet the primary continues receiving bookings because every probe still succeeds. Make the readiness check reflect critical dependencies, with bounded timeouts and a small, safe operation.",
      "Lập trình viên trả HTTP 200 mỗi khi tiến trình web còn sống. Kết nối cơ sở dữ liệu hỏng nhưng điểm chính vẫn nhận lượt đặt vì mọi phép thử vẫn thành công. Đội cho bước kiểm sẵn sàng phản ánh phụ thuộc quan trọng, có giới hạn thời gian chờ và thao tác nhỏ an toàn."),
    p("The reverse mistake is a false failure. A firewall can block the checkers while customers still reach the service. Compare probe results with application logs and review the current checker address ranges. Avoid exposing internal details or making the health path a costly query that anyone can repeat.",
      "Lỗi ngược lại là báo hỏng giả. Tường lửa có thể chặn trạm kiểm trong khi khách vẫn tới được dịch vụ. Bạn so kết quả thử với nhật ký ứng dụng và rà dải địa chỉ trạm kiểm hiện hành. Đội tránh lộ chi tiết nội bộ hoặc biến đường kiểm thành truy vấn tốn tài nguyên ai cũng gọi lặp được."),
    p("For a private database, publish an internal metric and configure a supported CloudWatch alarm. An alarm-based health check follows the metric data and alarm criteria. Decide how to handle missing data and test that case. If a publisher stops sending samples, the routing decision should reflect the risk of losing visibility.",
      "Với cơ sở dữ liệu riêng, đội phát chỉ số nội bộ và cấu hình cảnh báo CloudWatch được hỗ trợ. Kiểm dựa trên cảnh báo theo dữ liệu chỉ số và tiêu chí cảnh báo. Bạn quyết định cách xử lý khi thiếu dữ liệu rồi thử trường hợp đó. Nếu bên phát ngừng gửi mẫu, quyết định định tuyến cần phản ánh rủi ro mất khả năng quan sát."),
    p("A calculated health check combines child checks. Suppose three independent application pools can serve bookings and two are enough for expected traffic. Require two healthy children. If the database is essential to all three, include its health as a separate requirement instead of letting two healthy web pools outvote a failed database.",
      "Kiểm tổng hợp (calculated health check) kết hợp các phép kiểm con. Giả sử ba nhóm ứng dụng độc lập có thể nhận đặt chỗ và hai nhóm đủ tải dự kiến. Đội yêu cầu hai nhóm khoẻ. Nếu cơ sở dữ liệu thiết yếu với cả ba, bạn đặt sức khoẻ của nó thành điều kiện riêng để hai nhóm web khoẻ không lấn át lỗi dữ liệu."),
    h("Read the failover pair", "Đọc cặp bản ghi dự phòng"),
    p("Before creating a hosted zone, health checks or a second application stack, estimate recurring DNS and infrastructure costs. For a temporary drill, remove test records and checks, then delete the unused test zone and temporary stack. The examples here are for local inspection only.",
      "Trước khi tạo hosted zone, phép kiểm sức khoẻ hay stack ứng dụng thứ hai, đội ước tính phí DNS và hạ tầng định kỳ. Với diễn tập tạm, đội gỡ bản ghi và phép kiểm thử rồi xoá vùng quản lý thử không dùng cùng stack tạm. Ví dụ ở đây chỉ để xem cục bộ."),
    mau("json", `{"Type":"HTTPS","FullyQualifiedDomainName":"tokyo.labflow.example",
 "ResourcePath":"/ready","RequestInterval":10,"FailureThreshold":3}`),
    p("The type selects HTTPS and the hostname identifies the regional endpoint. The path points to readiness. The interval and threshold provide inputs for a rough detection estimate. The actual decision depends on probe timing, failures and aggregation across checkers.",
      "Type chọn HTTPS và tên máy xác định điểm cuối vùng. Đường dẫn trỏ tới bước kiểm sẵn sàng. Khoảng cách và ngưỡng là đầu vào để ước tính thời gian phát hiện. Quyết định thực tế phụ thuộc thời điểm thử, lỗi và cách tổng hợp giữa các trạm."),
    mau("json", `[{"Name":"api.labflow.example","Type":"A","SetIdentifier":"Tokyo",
  "Failover":"PRIMARY","TTL":60,"HealthCheckId":"PRIMARY_CHECK",
  "ResourceRecords":[{"Value":"192.0.2.10"}]},
 {"Name":"api.labflow.example","Type":"A","SetIdentifier":"Singapore",
  "Failover":"SECONDARY","TTL":60,"HealthCheckId":"SECONDARY_CHECK",
  "ResourceRecords":[{"Value":"192.0.2.20"}]}]`),
    p("These are record fragments with documentation addresses and placeholder check identifiers. Both records share a name and type. Distinct identifiers distinguish the branches, and Failover assigns their priority. Each record names its own check and address. With both checks unhealthy, this pair can return the primary as a last resort.",
      "Đây là hai đoạn bản ghi dùng địa chỉ dành cho tài liệu và mã kiểm giữ chỗ. Hai bản ghi chung tên và loại. Mã riêng phân biệt nhánh, Failover đặt ưu tiên. Mỗi bản ghi nêu phép kiểm và địa chỉ riêng. Khi cả hai đều lỗi, cặp này có thể trả điểm chính làm phương án cuối."),
    p("For an alias to an Application Load Balancer, use AliasTarget with the target DNS name, hosted zone identifier and EvaluateTargetHealth enabled. Omit the explicit TTL and ordinary address list. Verify target group health and test the full booking path before assuming the load balancer’s view is sufficient.",
      "Với bản ghi bí danh (alias) trỏ tới Application Load Balancer, đội dùng AliasTarget chứa tên DNS đích, mã hosted zone và bật EvaluateTargetHealth. Bạn bỏ TTL khai báo riêng và danh sách địa chỉ thường. Đội xác minh sức khoẻ nhóm đích và thử cả đường đặt chỗ trước khi tin góc nhìn của bộ cân bằng tải."),
    p("For the Friday drill, collect three independent observations. First record when the health check changed state. Next record the answer returned by an authoritative server and the answers returned by the resolvers used by affected clients. Finally, record which endpoint actually handled each test request. Include timestamps and the remaining cache lifetime when available.",
      "Trong diễn tập thứ Sáu, đội thu ba quan sát độc lập. Bạn ghi lúc phép kiểm đổi trạng thái, câu trả lời từ máy chủ có thẩm quyền và từ bộ phân giải của khách bị ảnh hưởng. Cuối cùng, bạn ghi điểm cuối thực tế xử lý từng yêu cầu thử. Biên bản có mốc giờ và thời gian lưu tạm còn lại khi lấy được."),
    p("Suppose an authoritative answer points to Singapore and the resolver returns Tokyo with forty minutes left. You have evidence of an old cached answer. If both return Singapore but the application still calls Tokyo, inspect its connection pool and any addresses saved in configuration. If the request reaches Singapore and fails, investigate the application and database there.",
      "Giả sử máy chủ có thẩm quyền trả Singapore, còn bộ phân giải trả Tokyo với bốn mươi phút còn lại. Bạn đã có bằng chứng về câu trả lời cũ trong bộ đệm. Nếu cả hai trả Singapore mà ứng dụng vẫn gọi Tokyo, bạn xem nhóm kết nối và địa chỉ lưu trong cấu hình. Nếu yêu cầu tới Singapore rồi lỗi, bạn điều tra ứng dụng và cơ sở dữ liệu tại đó."),
    p("Protect the ability to edit the hosted zone. An unexpected record change can redirect traffic while both applications remain healthy. Restrict modification rights and alert on changes in CloudTrail so the operator can distinguish a routing decision from an unauthorized edit.",
      "Đội bảo vệ quyền sửa hosted zone. Thay đổi bản ghi bất ngờ có thể chuyển lưu lượng dù hai ứng dụng đều khoẻ. Bạn giới hạn quyền sửa và cảnh báo thay đổi qua CloudTrail để người trực phân biệt quyết định định tuyến với lần sửa trái phép."),
    h("What the clock measures", "Đồng hồ đo gì?"),
    p("Time to live (TTL) tells a resolver how long it may cache an answer. A resolver that refreshes just before the health decision can retain the old address for almost another full TTL. A client with an existing connection may keep using it even longer. Check resolver, operating system, browser and application behavior separately.",
      "Thời gian sống (time to live, TTL) cho bộ phân giải biết được giữ câu trả lời bao lâu. Bộ phân giải vừa làm mới trước quyết định sức khoẻ có thể giữ địa chỉ cũ thêm gần trọn TTL. Máy khách có kết nối sẵn có thể dùng lâu hơn nữa. Bạn kiểm riêng hành vi bộ phân giải, hệ điều hành, trình duyệt và ứng dụng."),
    p("For a controlled cutover, lower the TTL early enough for prior cached answers to expire. For a service that requires a deliberate decision, consider Amazon Application Recovery Controller (ARC) routing controls. They let operators change routing state through a prepared path. Rehearse authorization and safety rules before relying on that path.",
      "Với chuyển đổi có kế hoạch, đội hạ TTL đủ sớm để câu trả lời cũ hết hạn. Khi dịch vụ cần quyết định có chủ đích, đội cân nhắc điều khiển định tuyến của Amazon Application Recovery Controller (ARC). Người vận hành có thể đổi trạng thái qua đường đã chuẩn bị. Bạn diễn tập quyền và luật an toàn trước khi dựa vào đường đó."),
    p("A drill can also test the case where the backup is available for reads but still refuses writes. Ask the operator to verify a test reservation before marking the backup ready. If both regions depend on the same failed payment provider, redirecting traffic alone will not restore checkout. Record that dependency in the incident timeline and give the payment team its own recovery check.",
      "Diễn tập cũng có thể thử tình huống điểm phụ đọc được nhưng vẫn từ chối ghi. Người trực xác minh lượt đặt thử trước khi đánh dấu điểm phụ sẵn sàng. Nếu hai vùng cùng phụ thuộc bên thanh toán đang hỏng, chỉ chuyển lưu lượng chưa khôi phục được bước trả tiền. Đội ghi phụ thuộc đó vào dòng thời gian sự cố và giao đội thanh toán phép kiểm riêng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Calculate the timing for the three scenarios below and compare them with a three-minute target. Draw the last cache refresh just before the health decision.", "Tính thời gian cho ba tình huống dưới đây và so với mục tiêu ba phút. Vẽ lần làm mới bộ đệm cuối ngay trước quyết định sức khoẻ."],
    ["Rewrite the pair as aliases on paper. Design a readiness response for a working database and for a failed connection. Explain how you would detect a blocked checker.", "Viết lại cặp bản ghi thành alias trên giấy. Thiết kế phản hồi sẵn sàng khi cơ sở dữ liệu chạy và khi mất kết nối. Giải thích cách phát hiện trạm kiểm bị chặn."],
  ],
  giai: [
    chay(`for (const [interval, failures, ttl] of [[30, 3, 300], [10, 3, 60], [30, 3, 3600]]) {
  const estimate = interval * failures + ttl;
  console.log(estimate, "seconds", "within target:", estimate < 180);
}`, `390 seconds within target: false
90 seconds within target: true
3690 seconds within target: false`),
    p("The model adds a full cache lifetime to a simple interval estimate. Only the second case leaves room for application recovery within three minutes. These figures are planning examples, not guaranteed upper bounds. Measure the first successful booking separately from the first new DNS answer.",
      "Mô hình cộng cả thời gian lưu tạm vào ước tính đơn giản theo khoảng kiểm. Chỉ trường hợp hai còn dư thời gian phục hồi ứng dụng trong ba phút. Các số này là ví dụ lập kế hoạch, không phải giới hạn bảo đảm. Đội đo lượt đặt thành công đầu tiên riêng với câu trả lời DNS mới đầu tiên."),
    mau("json", `{"Name":"api.labflow.example","Type":"A","SetIdentifier":"Tokyo",
 "Failover":"PRIMARY","AliasTarget":{
   "DNSName":"TOKYO_ALB_NAME","HostedZoneId":"TOKYO_ALB_ZONE",
   "EvaluateTargetHealth":true}}`),
    p("Keep both identifiers and priorities. For Singapore, change the identifier and priority to Singapore and SECONDARY. Substitute the real load balancer name and its hosted zone identifier in each branch. The placeholders above are for local review. Return 200 for a successful dependency check and 503 for failure. If external probes fail while ordinary requests succeed, inspect firewall logs for rejected probes.",
      "Bạn giữ hai mã và thứ tự ưu tiên. Với Singapore, bạn đổi mã và ưu tiên thành Singapore và SECONDARY. Đội thay tên bộ cân bằng tải và mã hosted zone của nó ở từng nhánh. Giá trị giữ chỗ phía trên chỉ dùng để đọc cục bộ. Trả 200 khi kiểm phụ thuộc thành công và 503 khi lỗi. Nếu trạm ngoài lỗi còn yêu cầu thường vẫn chạy, bạn xem log tường lửa tìm lượt thử bị từ chối."),
  ],
  tuKiem: [
    [["Can a private database receive public probes?", "Cơ sở dữ liệu riêng nhận thử công khai được không?"],
      ["Use a supported internal metric and alarm path. That lets the database remain private.", "Đội dùng chỉ số nội bộ và đường cảnh báo được hỗ trợ. Cơ sở dữ liệu vẫn nằm kín."]],
    [["Why can the primary reappear when both sites fail?", "Vì sao điểm chính lại hiện khi cả hai nơi lỗi?"],
      ["The failover pair has a fallback answer. An address in DNS does not establish service availability.", "Cặp dự phòng có câu trả lời cuối. Có địa chỉ DNS chưa chứng minh dịch vụ chạy."]],
    [["Does lowering TTL now fix old caches?", "Hạ TTL ngay có sửa bộ đệm cũ không?"],
      ["Existing answers retain their earlier lifetime. Plan changes ahead of a scheduled migration.", "Câu trả lời đang giữ vẫn có thời hạn cũ. Đội tính trước khi chuyển theo lịch."]],
    [["Why check regional names?", "Vì sao kiểm tên riêng từng vùng?"],
      ["The shared name may switch destinations. A regional name keeps the probe focused on one site.", "Tên chung có thể đổi đích. Tên riêng giữ phép thử ở một nơi."]],
  ],
  phongVan: [
    [["What would you check after a slow failover?", "Em kiểm gì sau lần chuyển chậm?"],
      ["“I’d compare the health decision time with resolver answers and the first successful booking. If DNS changed quickly, I’d check connection reuse and whether the backup could accept writes.”", "“Em so thời điểm quyết định sức khoẻ với câu trả lời bộ phân giải và lượt đặt thành công đầu tiên. Nếu DNS đổi nhanh, em kiểm kết nối dùng lại và khả năng nhận ghi ở điểm phụ.”"]],
    [["How do you avoid an accidental switch?", "Em tránh chuyển nhầm thế nào?"],
      ["“I’d test the checker’s network path and compare it with customer traffic. For a risky promotion I’d require a deliberate routing decision after verifying the new writer.”", "“Em thử đường mạng của trạm kiểm và so với lưu lượng khách. Với lần nâng cấp nhiều rủi ro, em yêu cầu quyết định chuyển tuyến sau khi xác minh máy ghi mới.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-9-4-du-lieu-da-vung", "Prepare the data and application capacity behind the new address.", "Chuẩn bị dữ liệu và năng lực ứng dụng sau địa chỉ mới."),
  lien: [
    link("cloud-architecture", "cloudarch-7-5-dien-tap", "Cloud Architecture · Drills", "Cloud Architecture · Diễn tập"),
    link("aws-devops-pro", "adp-9-1-rto-rpo", "DR · Timing a drill", "DR · Bấm giờ diễn tập"),
  ],
});
