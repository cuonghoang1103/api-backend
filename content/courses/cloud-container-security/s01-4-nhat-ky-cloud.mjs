import { bai, h, p, loi, soDo, mau, chay, link } from './_chung.mjs';

export const baiHoc = bai({
  lead: ["Students report that the LabFlow login page changed overnight. The application log shows no deployment, and the last successful request looks ordinary. A colleague asks whether somebody changed the domain’s destination instead. You’ll learn to reconstruct that sequence from cloud audit records, decide which events are worth retaining and protect the evidence from the people who operate the application.", "Học viên báo trang đăng nhập LabFlow đổi giao diện qua đêm. Nhật ký ứng dụng không thấy đợt triển khai nào, yêu cầu thành công cuối cùng cũng bình thường. Một đồng nghiệp hỏi liệu có ai đổi đích của tên miền không. Bạn sẽ học cách dựng lại diễn biến từ nhật ký kiểm toán cloud, chọn sự kiện cần giữ và bảo vệ bằng chứng trước cả người vận hành ứng dụng."],
  noiDung: [
    h("A different record of the same night", "Một bản ghi khác về cùng đêm ấy"),
    p("The application records what happens inside it. A change to a domain record can send visitors elsewhere before their requests ever reach the application. An <strong>audit log</strong> records administrative activity at the control plane, the set of interfaces used to configure the infrastructure. That is where you look for evidence of a changed destination or a newly issued credential.", "Ứng dụng ghi chuyện diễn ra bên trong nó. Thay đổi bản ghi tên miền có thể đưa khách đi nơi khác trước khi yêu cầu kịp tới ứng dụng. <strong>Nhật ký kiểm toán</strong> (audit log) ghi hoạt động quản trị ở mặt phẳng điều khiển (control plane), tức các giao diện dùng để cấu hình hạ tầng. Đây là nơi bạn tìm bằng chứng về việc đổi đích hoặc cấp thông tin xác thực mới."),
    p("On AWS, CloudTrail records supported API activity whether a request comes from the console, a command-line client or an application library. Start with the caller, the time and the action. Then look at the source, the client and the outcome before you decide what happened. The following shortened example describes a failed request to create an access key.", "Trên AWS, CloudTrail ghi hoạt động API được hỗ trợ dù yêu cầu đến từ giao diện web, trình dòng lệnh hay thư viện ứng dụng. Bạn bắt đầu từ người gọi, thời điểm và thao tác. Tiếp đó xem nguồn, trình khách và kết quả rồi mới kết luận. Ví dụ rút gọn dưới đây mô tả yêu cầu tạo khoá truy cập thất bại."),
    mau("json", "{\n  \"userIdentity\": {\"type\":\"AssumedRole\",\"arn\":\"session-example\"},\n  \"eventTime\":\"2026-01-12T02:00:00Z\",\n  \"eventSource\":\"iam.amazonaws.com\",\n  \"eventName\":\"CreateAccessKey\",\n  \"sourceIPAddress\":\"192.0.2.10\",\n  \"userAgent\":\"aws-cli\",\n  \"requestParameters\":{\"userName\":\"publisher\"},\n  \"errorCode\":\"AccessDenied\"\n}"),
    p("The first line identifies a role session, so you need the corresponding sign-in or role assumption record to trace it to a person or workload. The timestamp ends in Z, meaning UTC. The service and event name identify an IAM operation, and the parameters name the intended recipient. The source address is from a documentation range and the session label is abbreviated for this example.", "Dòng đầu nhận diện phiên dùng vai trò, nên bạn cần bản ghi đăng nhập hoặc nhận vai trò tương ứng để lần về người hay ứng dụng. Mốc thời gian kết thúc bằng Z, nghĩa là giờ UTC. Dịch vụ và tên sự kiện xác định thao tác IAM, còn tham số cho biết người dự kiến nhận khoá. Địa chỉ nguồn thuộc dải dành cho tài liệu và tên phiên được rút gọn trong ví dụ."),
    p("The client label suggests a command-line tool, but it does not establish who was at the keyboard. The error code tells you this attempt was denied. Search for nearby events from the same session before concluding that the account never obtained a new key. A subsequent successful request would change the response plan.", "Nhãn trình khách gợi ý công cụ dòng lệnh nhưng chưa xác định được ai ngồi trước bàn phím. Mã lỗi cho biết lần thử này bị từ chối. Bạn tìm sự kiện gần đó từ cùng phiên trước khi kết luận tài khoản chưa từng nhận khoá mới. Nếu lần gọi sau thành công thì kế hoạch ứng phó sẽ khác."),
    h("What changed at the edge?", "Ở biên đã thay đổi gì?"),
    p("Cloudflare audit records help investigate administrative changes to services such as DNS, web firewall rules and storage configuration. Find the actor, action, time and affected resource. Where the record contains both previous and new values, compare the two with the approved change request. If a value is missing, use a trusted configuration snapshot to fill the gap.", "Bản ghi kiểm toán Cloudflare giúp điều tra thay đổi quản trị ở các dịch vụ như DNS, luật tường lửa web và cấu hình kho lưu trữ. Bạn tìm người thực hiện, thao tác, thời điểm và tài nguyên bị tác động. Nếu bản ghi có cả giá trị trước và sau, bạn đối chiếu với yêu cầu thay đổi đã duyệt. Nếu thiếu giá trị, dùng bản chụp cấu hình đáng tin cậy để bổ sung."),
    p("Suppose a DNS record changed at 02:04 UTC and the application stopped receiving traffic four minutes later. Check the expected propagation time and the resolver observations before linking the two. A second event on AWS may share the time window without sharing the actor. Keep those facts separate until you can connect the identities through independent evidence.", "Giả sử bản ghi DNS đổi lúc 02:04 UTC và bốn phút sau ứng dụng ngừng nhận lưu lượng. Bạn kiểm tra thời gian lan truyền dự kiến và quan sát từ bộ phân giải trước khi nối hai sự kiện. Sự kiện trên AWS có thể xảy ra cùng khoảng giờ mà do người khác thực hiện. Bạn giữ hai dữ kiện riêng cho tới khi có bằng chứng độc lập nối được các danh tính."),
    h("Choose what you can afford to investigate", "Chọn dữ liệu phù hợp với chi phí điều tra"),
    p("<strong>Additional event collection, storage and analysis can cost money.</strong> Estimate volumes before enabling delivery and plan how to retire test resources and expire records under an approved retention policy. Start with management events, such as changing permissions or creating a machine. Capture both reads and writes because the investigation may start with an inspection of configuration.", "<strong>Thu thập thêm sự kiện, lưu trữ và phân tích có thể phát sinh phí.</strong> Bạn ước lượng khối lượng trước khi bật chuyển log, dự tính cách dọn tài nguyên thử và cho bản ghi hết hạn theo chính sách lưu giữ đã duyệt. Bắt đầu với sự kiện quản trị (management events) như đổi quyền hoặc tạo máy. Bạn ghi cả đọc lẫn ghi vì cuộc điều tra có thể bắt đầu từ việc xem cấu hình."),
    p("Data events cover operations such as reading an S3 object or invoking a Lambda function. If LabFlow serves 80,000 public illustrations and 200 private submissions per day, recording every read of both groups produces 401 times as many events as recording just the private reads. Choose the sensitive buckets first and measure the actual volume. Insights can also flag unusual API activity when configured for the relevant event types.", "Sự kiện dữ liệu (data events) bao gồm thao tác như đọc đối tượng S3 hoặc gọi hàm Lambda. Nếu mỗi ngày LabFlow phục vụ 80.000 lượt xem hình công khai và 200 lượt đọc bài nộp riêng tư, ghi cả hai nhóm tạo số sự kiện gấp 401 lần chỉ ghi lượt đọc riêng tư. Bạn chọn bucket nhạy cảm trước rồi đo khối lượng thật. Insights cũng có thể báo hoạt động API bất thường khi được cấu hình cho loại sự kiện phù hợp."),
    loi("A team relies on the default event history because it can see yesterday’s infrastructure changes. Months later it needs an old object read and finds neither the event type nor the time range covered. Arrange delivery from day one, cover the regions in use and test retrieval of an older record.", "Có đội dựa vào lịch sử mặc định vì thấy được thay đổi hạ tầng hôm qua. Vài tháng sau cần tìm lượt đọc đối tượng cũ thì cả loại sự kiện lẫn khoảng thời gian đều nằm ngoài phạm vi. Bạn bố trí chuyển log từ ngày đầu, bao phủ vùng đang dùng và thử lấy lại bản ghi cũ."),
    h("Protect the archive and watch delivery", "Bảo vệ kho và theo dõi việc chuyển log"),
    p("A trail is a CloudTrail configuration that delivers selected records to a destination. A multi-region trail can collect events across enabled regions. Give the delivery service the necessary bucket permissions in a separate archive account and verify that records arrive. Keep application administrators out of that account and restrict access to the encryption key if you use a managed key.", "Trail là cấu hình CloudTrail chuyển bản ghi đã chọn tới nơi lưu. Trail đa vùng có thể thu sự kiện trên các vùng đã bật. Bạn cấp quyền bucket cần thiết cho dịch vụ chuyển log ở tài khoản lưu trữ riêng rồi xác minh bản ghi đã tới. Quản trị viên ứng dụng không nên có quyền vào tài khoản ấy, và nếu dùng khoá mã hoá quản lý thì cần giới hạn quyền dùng khoá."),
    soDo("A[Cloud audit sources] --> B[Separate archive]\n  A --> C[Security analysis]\n  C --> D[Alert and investigation]", "A[Nguồn kiểm toán cloud] --> B[Kho riêng]\n  A --> C[Phân tích bảo mật]\n  C --> D[Cảnh báo và điều tra]"),
    p("For records that must survive deletion attempts, Object Lock can protect individual S3 versions for a retention period. Review the consequences before enabling it because some settings are irreversible and protected versions can keep incurring storage charges. CloudTrail integrity validation uses signed digest files to help detect missing or modified files. Schedule actual validation and check for gaps in delivery too.", "Với bản ghi cần tồn tại qua cả lần thử xoá, Object Lock có thể bảo vệ từng phiên bản S3 trong thời gian lưu giữ. Bạn xem kỹ hậu quả trước khi bật vì có cài đặt không đảo ngược được và phiên bản được bảo vệ vẫn có thể tính phí lưu trữ. Xác minh toàn vẹn CloudTrail dùng tệp tổng hợp có chữ ký để giúp phát hiện tệp thiếu hoặc bị sửa. Bạn lên lịch xác minh thật và kiểm tra cả khoảng trống khi chuyển log."),
    p("A useful handover includes the time of the last successful delivery from each source. Suppose the archive contains events through 02:10 and the monitoring dashboard shows activity through 02:30. The analyst can still investigate the first ten minutes, but needs to preserve the later records from the monitoring system while the delivery problem is being resolved.", "Biên bản bàn giao nên ghi thời điểm chuyển thành công gần nhất của từng nguồn. Giả sử kho có sự kiện tới 02:10 còn bảng giám sát có hoạt động tới 02:30. Người phân tích vẫn điều tra được mười phút đầu, nhưng cần giữ bản ghi muộn hơn ở hệ thống giám sát trong lúc xử lý lỗi chuyển log."),
    p("Check who can read those records as carefully as you check who can delete them. Request parameters can reveal internal resource names and user activity. Grant investigators access for the case and document the reason for keeping a copy beyond the ordinary retention period.", "Bạn rà người được đọc bản ghi kỹ như khi rà người được xoá. Tham số yêu cầu có thể lộ tên tài nguyên nội bộ và hoạt động người dùng. Bạn cấp quyền cho người điều tra theo vụ việc và ghi lý do giữ bản sao lâu hơn thời hạn thông thường."),
    p("A security information and event management system, or SIEM, brings records together, normalises their fields and alerts the team. Pay particular attention to attempts to stop logging, delete a trail, use root or change DNS outside an approved window. A separate check for missing arrivals matters because a silent source cannot send its own warning. The Blue Team SIEM course develops these rules further.", "Hệ thống quản lý thông tin và sự kiện bảo mật (SIEM) gom bản ghi, chuẩn hoá trường và báo cho đội. Bạn chú ý các lần thử dừng ghi log, xoá trail, dùng root hay đổi DNS ngoài khung giờ đã duyệt. Cần phép kiểm riêng khi bản ghi ngừng tới vì nguồn im lặng không thể tự gửi cảnh báo. Khoá Blue Team SIEM sẽ đi sâu vào các luật này."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run timeline.js with Node. These are normalised training records from one UTC day. Write down the earliest alert and the earliest confirmed change separately.", "Chạy timeline.js bằng Node. Đây là bản ghi luyện tập đã chuẩn hoá trong cùng ngày UTC. Bạn ghi riêng cảnh báo sớm nhất và thay đổi được xác nhận sớm nhất."],
    ["Add a successful key creation by a different actor. Extend the report to include the target account and flag a missing target for a change.", "Thêm một lần tạo khoá thành công bởi danh tính khác. Bạn mở rộng báo cáo để có tài khoản đích và đánh dấu thay đổi thiếu thông tin đích."],
    ["Draw the archive route and the alert route. Choose one way to detect that the archive stopped receiving events even if the alert service still works.", "Vẽ đường vào kho và đường cảnh báo. Bạn chọn cách phát hiện kho ngừng nhận sự kiện dù dịch vụ cảnh báo vẫn hoạt động."],
  ],
  giai: [
    chay(`const events = JSON.parse(
  '[' +
  '  {' +
  '    "time": "02:04",' +
  '    "actor": "edge",' +
  '    "action": "DNS change",' +
  '    "result": "ok"' +
  '  },' +
  '  {' +
  '    "time": "02:00",' +
  '    "actor": "release",' +
  '    "action": "CreateAccessKey",' +
  '    "result": "denied"' +
  '  },' +
  '  {' +
  '    "time": "02:06",' +
  '    "actor": "ops",' +
  '    "action": "StopLogging",' +
  '    "result": "ok"' +
  '  },' +
  '  {' +
  '    "time": "02:01",' +
  '    "actor": "release",' +
  '    "action": "ListUsers",' +
  '    "result": "ok"' +
  '  }' +
  ']'
);
const watch = ["StopLogging","DeleteTrail","CreateAccessKey","DNS change","RootLogin"];
events.sort((a,b) => a.time.localeCompare(b.time));
for (const event of events) {
  if (watch.includes(event.action)) {
    console.log(event.time, event.actor, event.action, event.result);
  }
}`, "02:00 release CreateAccessKey denied\n02:04 edge DNS change ok\n02:06 ops StopLogging ok"),
    p("The first alert is a denied attempt at 02:00. The first confirmed change in this sample is DNS at 02:04, followed by logging being stopped. Preserve the records and verify each action against its change approval before assigning blame. A scheduled test event with an expected arrival time can expose a broken archive path.", "Cảnh báo đầu là lần thử bị từ chối lúc 02:00. Thay đổi đầu tiên được xác nhận trong mẫu là DNS lúc 02:04, sau đó việc ghi log bị dừng. Bạn giữ bản ghi và đối chiếu từng thao tác với phê duyệt trước khi quy trách nhiệm. Sự kiện thử định kỳ có giờ đến dự kiến giúp phát hiện đường vào kho bị hỏng."),
  ],
  tuKiem: [
    [["Why use UTC?", "Vì sao dùng UTC?"], ["It gives different sources a shared time reference. You can then convert local timestamps before comparing the order of events.", "UTC cho nhiều nguồn cùng mốc giờ. Bạn có thể quy đổi giờ địa phương rồi so thứ tự sự kiện."]],
    [["Did the first key request succeed?", "Yêu cầu tạo khoá đầu thành công không?"], ["The recorded attempt was denied. A separate successful request would require its own evidence.", "Lần thử được ghi đã bị từ chối. Muốn kết luận lần khác thành công cần bằng chứng riêng."]],
    [["Which events show object reads?", "Loại sự kiện nào cho thấy lượt đọc đối tượng?"], ["Look for configured data events covering the bucket. Management history alone cannot establish who read a particular file.", "Bạn tìm sự kiện dữ liệu đã cấu hình cho bucket. Chỉ lịch sử quản trị chưa đủ xác định ai đọc tệp cụ thể."]],
    [["What does a digest check establish?", "Kiểm tra tệp tổng hợp chứng minh gì?"], ["It can reveal changes or missing files within the validated sequence. You still need evidence that the intended sources were logging.", "Nó có thể phát hiện thay đổi hoặc tệp thiếu trong chuỗi được xác minh. Bạn vẫn cần bằng chứng các nguồn dự kiến đã ghi log."]],
  ],
  phongVan: [
    [["How do you protect logs from an administrator?", "Bạn bảo vệ log trước quản trị viên thế nào?"], ["“I’d isolate the archive account and allow the service to deliver records there. I’d protect retained versions and alert on both logging changes and missing deliveries.”", "“Em tách tài khoản lưu trữ và cho dịch vụ chuyển bản ghi sang đó. Em bảo vệ phiên bản cần giữ và báo động cả khi đổi cấu hình ghi log lẫn khi bản ghi ngừng tới.”"]],
    [["Why add a SIEM?", "Vì sao thêm SIEM?"], ["“The archive lets me investigate later. A SIEM lets me correlate a DNS change with a nearby sign-in and ask the duty engineer to check the change while it’s fresh.”", "“Kho giúp em điều tra về sau. SIEM cho em ghép lần đổi DNS với lần đăng nhập gần đó và nhờ người trực kiểm tra thay đổi ngay khi còn mới.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-2-1-neu-da-hoc-aws", "2.1 — If you took the Cloud AWS course: the IAM core in ten minutes", "2.1 — Nếu đã học khoá Cloud AWS: cốt lõi IAM trong mười phút"),
  lien: [
    link("blue-team-siem", "siem-9-5-container-cloud", "Cloud and container events", "Sự kiện cloud và container"),
    link("incident-response", "ir-1-1-dinh-nghia", "Incident response", "Ứng cứu sự cố"),
  ],
});
