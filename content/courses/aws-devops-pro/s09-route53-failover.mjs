import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["During a Friday drill, LabFlow cuts off the primary endpoint in Tokyo. The authoritative DNS answer switches to Singapore after ninety seconds. Some customers still get errors nearly an hour later. You’ll diagnose the delay, design a health signal that reflects booking availability and calculate how much of a three-minute recovery budget DNS can consume.", "Trong diễn tập thứ Sáu, LabFlow ngắt điểm cuối chính ở Tokyo. Câu trả lời DNS có thẩm quyền chuyển sang Singapore sau chín mươi giây. Một số khách vẫn lỗi gần một giờ sau. Bạn sẽ tìm nguyên nhân, thiết kế tín hiệu sức khoẻ phản ánh khả năng đặt chỗ và tính DNS dùng hết bao nhiêu trong ba phút phục hồi."],
  noiDung: [
    h("A change to the record and a reply to a query", "Sửa bản ghi và trả lời truy vấn"),
    p("When a customer opens the booking page, the browser usually asks a recursive resolver to find the address. That resolver may belong to the internet provider and may already have an answer saved. Route 53 supplies authoritative DNS for the names in the hosted zone, but two customers can get different results if their resolvers last asked at different times.",
      "Khi khách mở trang đặt vé, trình duyệt thường nhờ bộ phân giải đệ quy (recursive resolver) tìm địa chỉ. Bộ phân giải của nhà mạng có thể đã lưu sẵn câu trả lời. Route 53 cung cấp DNS có thẩm quyền cho các tên trong vùng quản lý (hosted zone), nhưng hai khách có thể nhận kết quả khác nhau nếu bộ phân giải của họ hỏi lần cuối vào hai thời điểm khác nhau."),
    p("Suppose the team cannot edit DNS while the incident is unfolding. The control plane accepts configuration changes, while the data plane answers queries using the routing rules already in place. That is why LabFlow prepares both branches ahead of time and rehearses the switch without editing a record.",
      "Giả sử đội không sửa được DNS lúc sự cố đang diễn ra. Mặt phẳng điều khiển (control plane) nhận thay đổi cấu hình, còn mặt phẳng dữ liệu (data plane) trả lời truy vấn theo luật định tuyến đã có. Vì vậy LabFlow chuẩn bị cả hai nhánh từ trước rồi tập chuyển vùng mà không sửa bản ghi."),
    p("What if an operator must change a record anyway? For a public hosted zone, enabling accelerated recovery in advance can restore the ability to edit DNS within about sixty minutes during a us-east-1 outage. You cannot enable it once the incident starts, and private hosted zones do not get this option.",
      "Nếu người trực vẫn phải sửa bản ghi thì sao? Với hosted zone công khai, bật trước tính năng phục hồi nhanh (accelerated recovery) có thể giúp đội sửa lại DNS trong khoảng sáu mươi phút khi us-east-1 hỏng. Bạn không bật được sau khi sự cố bắt đầu, còn hosted zone riêng không có lựa chọn này."),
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
    p("To check Tokyo, Route 53 sends probes from multiple locations to a public endpoint. LabFlow uses a regional name that always reaches Tokyo. If the team checked the shared failover name instead, the probe could reach Singapore and report success while Tokyo was still down.",
      "Để kiểm Tokyo, Route 53 gửi yêu cầu thử từ nhiều nơi tới điểm cuối công khai. LabFlow dùng tên riêng của vùng luôn dẫn tới Tokyo. Nếu đội kiểm tên chuyển dự phòng chung, lượt thử có thể tới Singapore rồi báo thành công trong khi Tokyo vẫn hỏng."),
    p("For a private endpoint, set EndpointType to PRIVATE and use a health check source inside the VPC. That source can probe over HTTP, HTTPS or TCP, so LabFlow can check a private listener without opening it to the internet. A TCP connection alone still leaves the team wondering whether a booking can succeed.",
      "Với điểm cuối riêng, đội đặt EndpointType thành PRIVATE và dùng nguồn kiểm sức khoẻ nằm trong VPC. Nguồn này có thể thử qua HTTP, HTTPS hoặc TCP nên LabFlow kiểm được dịch vụ nội bộ mà khỏi mở ra Internet. Chỉ nối được TCP thì đội vẫn chưa biết khách đặt vé được hay không."),
    loi("The developer returns HTTP 200 whenever the web process is alive. The database connection breaks, yet the primary continues receiving bookings because every probe still succeeds. Make the readiness check reflect critical dependencies, with bounded timeouts and a small, safe operation.",
      "Lập trình viên trả HTTP 200 mỗi khi tiến trình web còn sống. Kết nối cơ sở dữ liệu hỏng nhưng điểm chính vẫn nhận lượt đặt vì mọi phép thử vẫn thành công. Đội cho bước kiểm sẵn sàng phản ánh phụ thuộc quan trọng, có giới hạn thời gian chờ và thao tác nhỏ an toàn."),
    p("The reverse mistake is a false failure. A firewall can block the checkers while customers still reach the service. Compare probe results with application logs and review the current checker address ranges. Avoid exposing internal details or making the health path a costly query that anyone can repeat.",
      "Lỗi ngược lại là báo hỏng giả. Tường lửa có thể chặn trạm kiểm trong khi khách vẫn tới được dịch vụ. Bạn so kết quả thử với nhật ký ứng dụng và rà dải địa chỉ trạm kiểm hiện hành. Đội tránh lộ chi tiết nội bộ hoặc biến đường kiểm thành truy vấn tốn tài nguyên ai cũng gọi lặp được."),
    p("A second approach is to publish an internal metric and configure a CloudWatch alarm. Route 53 evaluates the data stream against the alarm criteria, so forcing the alarm state with SetAlarmState will not simulate a failure. When samples stop arriving, InsufficientDataHealthStatus determines how the check treats the missing data.",
      "Cách thứ hai là phát chỉ số nội bộ rồi cấu hình cảnh báo CloudWatch. Route 53 xét luồng dữ liệu theo tiêu chí cảnh báo nên ép trạng thái bằng SetAlarmState không mô phỏng được sự cố. Khi mẫu ngừng tới, InsufficientDataHealthStatus quyết định cách phép kiểm xử lý dữ liệu thiếu."),
    p("If the monitoring team already has an alarm, check its definition before reusing it. Route 53 does not support high-resolution metrics, M-out-of-N alarms, metric math or alarms in another account. LabFlow can publish a simple metric in the same account for this decision.",
      "Nếu đội giám sát đã có cảnh báo, bạn xem định nghĩa trước khi dùng lại. Route 53 không hỗ trợ chỉ số phân giải cao, cảnh báo kiểu M trên N, cảnh báo dùng phép tính trên chỉ số (metric math) hay cảnh báo ở tài khoản khác. LabFlow có thể phát một chỉ số đơn giản ngay trong tài khoản để ra quyết định."),
    p("A calculated health check combines results from several child checks. LabFlow has three web pools and can serve the expected traffic with two. Each pool’s /ready path returns failure if the shared database is unavailable, then a single calculated check requires two healthy pools out of three. Route 53 cannot nest one calculated check inside another.",
      "Kiểm tổng hợp (calculated health check) kết hợp kết quả của nhiều phép kiểm con. LabFlow có ba nhóm web và chỉ cần hai nhóm để gánh tải dự kiến. Đường /ready của từng nhóm báo lỗi nếu cơ sở dữ liệu chung hỏng, rồi một phép kiểm tổng hợp duy nhất yêu cầu hai trong ba nhóm khoẻ. Route 53 không cho lồng kiểm tổng hợp vào kiểm tổng hợp khác."),
    h("Read the failover pair", "Đọc cặp bản ghi dự phòng"),
    p("Before creating a hosted zone, health checks or a second application stack, estimate recurring DNS and infrastructure costs. For a temporary drill, remove test records and checks, then delete the unused test zone and temporary stack. The examples here are for local inspection only.",
      "Trước khi tạo hosted zone, phép kiểm sức khoẻ hay stack ứng dụng thứ hai, đội ước tính phí DNS và hạ tầng định kỳ. Với diễn tập tạm, đội gỡ bản ghi và phép kiểm thử rồi xoá vùng quản lý thử không dùng cùng stack tạm. Ví dụ ở đây chỉ để xem cục bộ."),
    mau("json", `{"Type":"HTTPS","FullyQualifiedDomainName":"tokyo.labflow.example",
 "ResourcePath":"/ready","RequestInterval":10,"FailureThreshold":3}`),
    p("The first line tells the checker to use HTTPS with Tokyo’s regional hostname. The second selects /ready, a ten-second interval and a threshold of three consecutive failures. That gives you a rough estimate of thirty seconds for a checker. The decision also depends on when probes start and how the results from different locations combine.",
      "Dòng đầu cho trạm kiểm dùng HTTPS với tên riêng của Tokyo. Dòng hai chọn /ready, khoảng cách mười giây và ngưỡng ba lần lỗi liên tiếp. Bạn có thể ước tính sơ bộ ba mươi giây cho một trạm. Quyết định còn phụ thuộc lúc trạm bắt đầu thử và cách tổng hợp kết quả từ nhiều nơi."),
    p("Route 53 considers the endpoint healthy when more than 18 percent of checkers report it healthy. An HTTPS check can also stay green after a certificate expires because it does not validate the certificate. LabFlow monitors certificate expiry separately so customers do not discover the problem first.",
      "Route 53 coi điểm cuối là khoẻ khi hơn 18% trạm báo khoẻ. Phép kiểm HTTPS còn có thể xanh khi chứng chỉ hết hạn vì nó không xác thực chứng chỉ. LabFlow đặt cảnh báo hạn chứng chỉ riêng để khách khỏi là người phát hiện lỗi đầu tiên."),
    mau("json", `[{"Name":"api.labflow.example","Type":"A","SetIdentifier":"Tokyo",
  "Failover":"PRIMARY","TTL":60,"HealthCheckId":"PRIMARY_CHECK",
  "ResourceRecords":[{"Value":"192.0.2.10"}]},
 {"Name":"api.labflow.example","Type":"A","SetIdentifier":"Singapore",
  "Failover":"SECONDARY","TTL":60,"HealthCheckId":"SECONDARY_CHECK",
  "ResourceRecords":[{"Value":"192.0.2.20"}]}]`),
    p("Both records answer for api.labflow.example with type A. SetIdentifier distinguishes Tokyo from Singapore, and Failover makes Tokyo the primary. Each branch gives a sixty-second cache lifetime, its own health check ID and a documentation address. If both checks report failure, Route 53 returns the primary as a last resort.",
      "Hai bản ghi cùng trả lời cho api.labflow.example với loại A. SetIdentifier phân biệt Tokyo với Singapore, còn Failover chọn Tokyo làm điểm chính. Mỗi nhánh nêu thời hạn lưu tạm sáu mươi giây, mã kiểm riêng và địa chỉ dành cho tài liệu. Nếu cả hai phép kiểm đều báo lỗi, Route 53 trả về điểm chính làm phương án cuối."),
    p("What if Tokyo uses an Application Load Balancer whose addresses can change? Use an alias with AliasTarget instead of listing the addresses and setting a TTL. The target supplies its DNS name and hosted zone ID. With EvaluateTargetHealth enabled, Route 53 considers the load balancer’s target health, so compare that signal with a real booking test.",
      "Nếu Tokyo dùng Application Load Balancer có địa chỉ thay đổi thì sao? Đội dùng bản ghi bí danh (alias) với AliasTarget thay cho danh sách địa chỉ và TTL tự đặt. Đích cung cấp tên DNS và mã hosted zone. Khi bật EvaluateTargetHealth, Route 53 xét sức khoẻ các đích sau bộ cân bằng tải, nên bạn đối chiếu tín hiệu ấy với lượt đặt thử thật."),
    p("For the Friday drill, collect three independent observations. First record when the health check changed state. Next record the answer returned by an authoritative server and the answers returned by the resolvers used by affected clients. Finally, record which endpoint actually handled each test request. Include timestamps and the remaining cache lifetime when available.",
      "Trong diễn tập thứ Sáu, đội thu ba quan sát độc lập. Bạn ghi lúc phép kiểm đổi trạng thái, câu trả lời từ máy chủ có thẩm quyền và từ bộ phân giải của khách bị ảnh hưởng. Cuối cùng, bạn ghi điểm cuối thực tế xử lý từng yêu cầu thử. Biên bản có mốc giờ và thời gian lưu tạm còn lại khi lấy được."),
    p("Suppose an authoritative answer points to Singapore and the resolver returns Tokyo with forty minutes left. You have evidence of an old cached answer. If both return Singapore but the application still calls Tokyo, inspect its connection pool and any addresses saved in configuration. If the request reaches Singapore and fails, investigate the application and database there.",
      "Giả sử máy chủ có thẩm quyền trả Singapore, còn bộ phân giải trả Tokyo với bốn mươi phút còn lại. Bạn đã có bằng chứng về câu trả lời cũ trong bộ đệm. Nếu cả hai trả Singapore mà ứng dụng vẫn gọi Tokyo, bạn xem nhóm kết nối và địa chỉ lưu trong cấu hình. Nếu yêu cầu tới Singapore rồi lỗi, bạn điều tra ứng dụng và cơ sở dữ liệu tại đó."),
    p("A record edit can redirect traffic while both applications remain healthy. LabFlow restricts editing and watches CloudTrail for Route 53 API calls in us-east-1. A rule listening only in Singapore would miss those events, leaving the duty engineer unable to distinguish a manual edit from automatic failover.",
      "Một lần sửa bản ghi có thể chuyển lưu lượng khi cả hai ứng dụng vẫn khoẻ. LabFlow giới hạn quyền sửa rồi theo dõi lời gọi API Route 53 trong CloudTrail ở us-east-1. Luật chỉ nghe ở Singapore sẽ bỏ sót các sự kiện ấy, khiến người trực khó phân biệt lần sửa thủ công với chuyển vùng tự động."),
    h("What the clock measures", "Đồng hồ đo gì?"),
    p("Time to live (TTL) tells a resolver how long to keep an answer. Imagine it asks for Tokyo just before the health decision changes. It can then keep that address for almost another full TTL, and a client reusing a connection may stay there even longer. Check the resolver first, then the operating system, browser and application.",
      "Thời gian sống (time to live, TTL) cho bộ phân giải biết được giữ câu trả lời bao lâu. Hình dung nó hỏi ngay trước lúc quyết định sức khoẻ đổi và nhận về Tokyo. Nó có thể giữ địa chỉ ấy thêm gần trọn TTL, còn máy khách dùng lại kết nối có thể ở đó lâu hơn nữa. Bạn kiểm bộ phân giải trước, rồi tới hệ điều hành, trình duyệt và ứng dụng."),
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
    p("The first estimate adds 300 seconds of caching to three thirty-second checks, giving 390 seconds. With ten-second checks and a sixty-second TTL, the second estimate falls to ninety seconds. The final case explains the hour-long delay in the opening story. Only the second leaves time within three minutes for the application to recover, and none is a guaranteed upper bound.",
      "Phép tính đầu cộng 300 giây lưu tạm với ba lần kiểm cách nhau ba mươi giây, được 390 giây. Với khoảng kiểm mười giây và TTL sáu mươi giây, kết quả thứ hai còn chín mươi giây. Trường hợp cuối giải thích vì sao khách đầu bài chờ gần một giờ. Chỉ trường hợp hai còn dư thời gian cho ứng dụng phục hồi trong ba phút, và cả ba đều là ước tính."),
    mau("json", `{"Name":"api.labflow.example","Type":"A","SetIdentifier":"Tokyo",
 "Failover":"PRIMARY","AliasTarget":{
   "DNSName":"TOKYO_ALB_NAME","HostedZoneId":"TOKYO_ALB_ZONE",
   "EvaluateTargetHealth":true}}`),
    p("Keep both identifiers and priorities. For Singapore, change the identifier and priority to Singapore and SECONDARY. Substitute the real load balancer name and its hosted zone identifier in each branch. The placeholders above are for local review. Return 200 for a successful dependency check and 503 for failure. If external probes fail while ordinary requests succeed, inspect firewall logs for rejected probes.",
      "Bạn giữ hai mã và thứ tự ưu tiên. Với Singapore, bạn đổi mã và ưu tiên thành Singapore và SECONDARY. Đội thay tên bộ cân bằng tải và mã hosted zone của nó ở từng nhánh. Giá trị giữ chỗ phía trên chỉ dùng để đọc cục bộ. Trả 200 khi kiểm phụ thuộc thành công và 503 khi lỗi. Nếu trạm ngoài lỗi còn yêu cầu thường vẫn chạy, bạn xem log tường lửa tìm lượt thử bị từ chối."),
  ],
  tuKiem: [
    [["How can Route 53 check a private database?", "Route 53 kiểm cơ sở dữ liệu riêng bằng cách nào?"],
      ["Use a private endpoint check from a source inside the VPC, or an internal metric with a supported alarm. Either way, the database stays private.", "Đội dùng kiểm điểm cuối riêng qua nguồn kiểm trong VPC, hoặc chỉ số nội bộ kèm cảnh báo được hỗ trợ. Cơ sở dữ liệu vẫn nằm kín."]],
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
