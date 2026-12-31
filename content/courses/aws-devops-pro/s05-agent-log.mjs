import { bai, p, h, loi, soDo, chay, link, mau } from './_chung.mjs';

export default bai({
  lead: ["At two in the morning LabFlow stops taking bookings. The CPU reading is 18 percent and network traffic looks normal. The log volume is full. You need to detect the next shortage early, count slow requests at lunchtime and send selected records to another team. This lesson walks through the collection settings and the two different filters you need.","Hai giờ sáng, LabFlow ngừng nhận đặt chỗ. CPU chỉ 18%, mạng vẫn bình thường, còn ổ chứa log đã đầy. Bạn cần phát hiện sớm lần thiếu chỗ tiếp theo, đếm yêu cầu chậm vào giờ trưa và chuyển vài bản ghi cho đội khác. Bài này hướng dẫn cách cấu hình bộ thu và phân biệt hai loại bộ lọc cần dùng."],
  noiDung: [
    h("Inside the operating system",
      "Bên trong hệ điều hành"),
    p("Imagine a guard at the entrance to an office building. The guard sees cars coming and going and can read the electricity meter, but cannot tell which office has a broken air conditioner. The virtualisation layer outside an EC2 guest has a similar view. It can report network traffic and CPU use, while free filesystem space and memory pressure call for measurements from inside.",
      "Hình dung bác bảo vệ đứng ở cổng toà nhà. Bác thấy xe ra vào và đọc được đồng hồ điện, nhưng chẳng biết phòng nào hỏng máy lạnh. Lớp ảo hoá bên ngoài máy khách EC2 cũng có tầm nhìn tương tự. Nó báo được lưu lượng mạng và CPU, còn chỗ trống trên hệ thống tệp và áp lực bộ nhớ cần đo từ bên trong."),
    p("The unified CloudWatch agent runs inside the machine. It can read operating system counters and follow an application file as new lines appear. On EC2, give the instance a role through an instance profile so the agent can obtain temporary credentials. Scope permissions to publishing the intended metrics and writing the intended streams, with access to the configuration parameter if needed.",
      "CloudWatch agent hợp nhất (unified agent) chạy bên trong máy. Nó đọc được bộ đếm hệ điều hành và theo dõi tệp ứng dụng khi có dòng mới. Trên EC2, gắn vai trò qua instance profile để agent lấy thông tin xác thực tạm. Giới hạn quyền vào việc gửi đúng chỉ số, ghi đúng luồng và đọc tham số cấu hình nếu cần."),
    mau("json", "{\n  \"agent\": {\n    \"metrics_collection_interval\": 60\n  },\n  \"metrics\": {\n    \"metrics_collected\": {\n      \"mem\": {\n        \"measurement\": [\n          \"mem_used_percent\"\n        ]\n      },\n      \"disk\": {\n        \"measurement\": [\n          \"used_percent\"\n        ],\n        \"resources\": [\n          \"/\"\n        ]\n      }\n    }\n  },\n  \"logs\": {\n    \"logs_collected\": {\n      \"files\": {\n        \"collect_list\": [\n          {\n            \"file_path\": \"/var/log/labflow/booking.log\",\n            \"log_group_name\": \"labflow/booking\",\n            \"log_stream_name\": \"{instance_id}\",\n            \"retention_in_days\": 30\n          }\n        ]\n      }\n    }\n  }\n}"),
    p("This Linux example assumes the log lives on the root filesystem. The JSON configuration has three sections. The agent section sets metrics_collection_interval to 60 seconds in our example. Under metrics, metrics_collected contains mem with measurement set to an array containing mem_used_percent. The disk entry requests used_percent and selects the mount containing the booking log in its resources array.",
      "Ví dụ Linux này giả định log nằm trên hệ thống tệp gốc. Cấu hình JSON gồm ba khối. Khối agent đặt metrics_collection_interval là 60 giây trong ví dụ. Dưới metrics, metrics_collected chứa mem với trường measurement là mảng có mem_used_percent. Mục disk yêu cầu used_percent và chọn điểm gắn ổ chứa log đặt chỗ trong mảng resources."),
    p("Under logs, the files collection list specifies file_path for the application file, log_group_name for the production service and log_stream_name using the instance identifier. A retention setting of 30 days is one possible team policy. If the group already exists, coordinate that setting centrally because changing it affects every stream in the group.",
      "Dưới logs, danh sách thu tệp chỉ định file_path cho tệp ứng dụng, log_group_name cho dịch vụ sản xuất và log_stream_name dùng mã máy. Giữ 30 ngày là một chính sách đội có thể chọn. Nếu nhóm đã tồn tại, nên quản lý thiết lập này tập trung vì thay đổi ảnh hưởng mọi luồng trong nhóm."),
    p("Store the configuration in Systems Manager Parameter Store and use Run Command on a small batch first. The agent control utility can fetch the configuration from the parameter and start the service. Check its status and diagnostic log, then confirm a new data point and a test record at the destination. This is a reading exercise, with no AWS commands executed here.",
      "Lưu cấu hình trong Systems Manager Parameter Store rồi dùng Run Command trên một nhóm nhỏ trước. Tiện ích điều khiển agent có thể lấy cấu hình từ tham số và khởi động dịch vụ. Kiểm tra trạng thái và log chẩn đoán, sau đó xác nhận có điểm đo mới và bản ghi thử ở đích. Phần AWS này để đọc hiểu, chưa chạy lệnh."),
    h("Counting slow bookings",
      "Đếm lượt đặt chỗ chậm"),
    p("At noon a developer asks how often a booking takes more than a second. A metric filter tests incoming log events against a pattern and publishes a numeric value when they match. For JSON records, the pattern { $.durationMs &gt; 1000 } selects a duration above one thousand milliseconds. A request taking exactly one second falls outside that definition.",
      "Đến trưa, lập trình viên hỏi có bao nhiêu lượt đặt chỗ mất hơn một giây. Bộ lọc chỉ số (metric filter) so sự kiện log mới với mẫu và gửi giá trị số khi khớp. Với bản ghi JSON, mẫu { $.durationMs &gt; 1000 } chọn thời gian trên một nghìn mili giây. Yêu cầu mất đúng một giây nằm ngoài định nghĩa ấy."),
    p("Publish one for each match and use Sum to count slow requests over the chosen period. Alternatively, extract the duration itself and use a statistic appropriate to the question. The metric namespace and name identify the measurement, while dimensions distinguish series such as production and staging. A unique request identifier belongs in the log because each distinct dimension combination can create another billable series.",
      "Gửi giá trị một cho mỗi lần khớp rồi dùng Sum để đếm lượt chậm trong khoảng chọn. Bạn cũng có thể trích thời gian thực rồi chọn thống kê phù hợp câu hỏi. Không gian tên và tên chỉ số xác định số đo, còn chiều (dimension) phân biệt chuỗi như sản xuất và kiểm thử. Mã yêu cầu riêng nên nằm trong log vì mỗi tổ hợp chiều khác nhau có thể tạo thêm chuỗi tính phí."),
    p("A filter starts with newly ingested data. For last night’s incident, use Logs Insights to search the existing records. When the application controls the log format, Embedded Metric Format can include metric definitions and values alongside diagnostic fields. That lets the team plan the series at the source instead of extracting every number from free text.",
      "Bộ lọc bắt đầu từ dữ liệu mới nạp. Với sự cố đêm qua, dùng Logs Insights tìm trong bản ghi đã có. Khi ứng dụng quyết định định dạng log, định dạng chỉ số nhúng (Embedded Metric Format) có thể đặt định nghĩa và giá trị chỉ số cạnh các trường chẩn đoán. Đội nhờ vậy thiết kế chuỗi ngay tại nguồn thay vì trích từng con số từ văn bản tự do."),
    soDo("A[Agent] --> B[Log group]\n  B --> C[Metric filter] --> D[Count]\n  B --> E[Subscription] --> F[Records]",
      "A[Agent] --> B[Nhóm log]\n  B --> C[Lọc chỉ số] --> D[Số lượt]\n  B --> E[Đăng ký] --> F[Bản ghi]"),
    h("Sending the original event",
      "Chuyển sự kiện gốc"),
    p("A subscription filter forwards matching events for near real-time processing. A Lambda function can redact fields, a Kinesis stream can feed several consumers and Amazon Data Firehose can batch deliveries to storage. For full-text search, an integration can send events onward to OpenSearch. Check the delivery path and permissions for the chosen destination rather than assuming every service accepts the same payload.",
      "Bộ lọc đăng ký (subscription filter) chuyển sự kiện khớp đi xử lý gần thời gian thực. Hàm Lambda có thể che trường nhạy cảm, luồng Kinesis cấp dữ liệu cho nhiều bên đọc, còn Amazon Data Firehose gom lô gửi tới kho. Muốn tìm toàn văn, bạn có thể dùng tích hợp chuyển sự kiện tiếp tới OpenSearch. Kiểm tra đường gửi và quyền của đích đã chọn vì mỗi dịch vụ có cách nhận dữ liệu riêng."),
    p("For a central account, a logical destination can wrap a delivery resource and allow selected source accounts to send events. Consumers should handle repeated deliveries and report failures separately. Test with a harmless marker and follow it through the pipeline before relying on the route for an investigation.",
      "Với tài khoản trung tâm, đích logic (logical destination) có thể bọc tài nguyên nhận dữ liệu và cho phép các tài khoản nguồn được chọn gửi sự kiện. Bên nhận cần xử lý lượt gửi lặp và báo lỗi qua đường riêng. Thử bằng dấu hiệu vô hại rồi lần theo cả đường ống trước khi dựa vào đó để điều tra."),
    loi("A developer writes the Lambda processing result back to the subscribed group because keeping everything together seems convenient. That line can trigger the function again, multiplying invocations and log volume. Separate the processing logs and exclude them from the forwarding rule.",
      "Lập trình viên ghi kết quả xử lý của Lambda vào nhóm đang đăng ký vì nghĩ gom chung tiện hơn. Dòng ấy có thể gọi lại hàm, làm số lượt chạy và lượng log nhân lên. Tách log xử lý và loại chúng khỏi luật chuyển tiếp."),
    h("Choose the class before creating the group",
      "Chọn lớp trước khi tạo nhóm"),
    p("For live filters, plan a Standard group. Infrequent Access is intended for less frequently accessed logs and has a narrower feature set. Check support for the exact query and forwarding features before choosing it. If you need another class, plan a new group and a cutover that preserves access to older evidence.",
      "Với bộ lọc trực tiếp, dự kiến dùng nhóm Standard. Infrequent Access dành cho log ít đọc hơn và có tập tính năng hẹp hơn. Kiểm tra hỗ trợ đúng tính năng truy vấn và chuyển tiếp trước khi chọn. Nếu cần lớp khác, lên kế hoạch tạo nhóm mới và chuyển nguồn ghi sao cho vẫn đọc được bằng chứng cũ."),
    p("Ingestion, storage, queries and downstream processing can all contribute to cost. A team might keep test logs for seven days and production logs for thirty, subject to audit requirements. Remove unnecessary debug messages and keep deletion rights away from the application role. Check for groups with no expiry so old data does not accumulate unnoticed.",
      "Nạp, lưu, truy vấn và xử lý phía sau đều có thể phát sinh phí. Đội có thể giữ log thử bảy ngày và log thật ba mươi ngày tuỳ yêu cầu kiểm toán. Bỏ dòng debug thừa và tách quyền xoá khỏi vai trò ứng dụng. Kiểm tra nhóm chưa đặt hạn để dữ liệu cũ khỏi âm thầm tích luỹ."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use a local Node file to model four booking records with durationMs and level fields. Mark one record as already present when the filter is created.","Dùng tệp Node cục bộ mô phỏng bốn bản ghi đặt chỗ có trường durationMs và level. Đánh dấu một bản ghi đã có trước khi tạo bộ lọc."],
    ["Count new requests over one second and forward only new error events. Include a boundary case at exactly one second and a slow request that succeeds.","Đếm yêu cầu mới trên một giây và chỉ chuyển sự kiện lỗi mới. Thêm trường hợp đúng một giây và một yêu cầu chậm nhưng thành công."],
    ["Run the script twice and explain which records you would still find with a historical query. Change the comparison to include the boundary and predict the difference.","Chạy mã hai lần rồi giải thích truy vấn lịch sử còn tìm được bản ghi nào. Đổi phép so sánh để tính cả điểm biên rồi dự đoán chênh lệch."],
  ],
  giai: [
    chay(`const records = [
  { id: "A", durationMs: 1300, level: "ERROR" },
  { id: "B", durationMs: 1000, level: "INFO" },
  { id: "C", durationMs: 1400, level: "INFO" },
  { id: "D", durationMs: 80, level: "ERROR" }
]
const incoming = records.slice(1)
const slow = row => row.durationMs > 1000
console.log("New slow", incoming.filter(slow).length)
console.log("Forward", incoming.filter(r => r.level === "ERROR").map(r => r.id).join(","))
console.log("Historical slow", records.filter(slow).length)`, `New slow 1
Forward D
Historical slow 2`),
    p("The array represents the log group in ingestion order. Slice skips the old record, filter selects durations and map extracts identifiers for the receiving team. The final count searches the whole array. The script simulates selection only, without publishing metrics or sending records.",
      "Mảng tượng trưng nhóm log theo thứ tự nạp. Slice bỏ qua bản ghi cũ, filter chọn thời gian và map lấy mã cho đội nhận. Phép đếm cuối tìm trên cả mảng. Mã chỉ mô phỏng chọn dữ liệu, không gửi chỉ số hay bản ghi."),
    p("Booking C is slow but succeeds, while D fails quickly. The old error A explains why the historical count is higher. Including the boundary would add B to both counts and leave forwarding unchanged.",
      "Lượt C chậm nhưng thành công, còn D lỗi nhanh. Lỗi cũ A giải thích vì sao số đếm lịch sử cao hơn. Tính cả điểm biên sẽ thêm B vào cả hai số đếm và giữ nguyên luồng chuyển tiếp."),
  ],
  tuKiem: [
    [["Why is last night absent from the new metric?","Vì sao chỉ số mới thiếu dữ liệu đêm qua?"],
      ["The filter processes new arrivals. Search the retained records with Logs Insights to reconstruct the earlier period.","Bộ lọc xử lý dữ liệu mới đến. Dùng Logs Insights tìm bản ghi còn lưu để dựng lại khoảng trước đó."]],
    [["Why avoid a request ID dimension?","Vì sao tránh dùng mã yêu cầu làm chiều?"],
      ["Each unique combination can form a separate series. Keep the ID in logs for investigation and use stable dimensions for aggregation.","Mỗi tổ hợp riêng có thể tạo chuỗi khác. Giữ mã trong log để điều tra và dùng chiều ổn định để tổng hợp."]],
    [["Can a working agent still miss the log?","Agent chạy rồi vẫn có thể hụt log không?"],
      ["Yes, the process may lack file access or permission to write to the group. Confirm delivery with a known test line.","Có, tiến trình có thể thiếu quyền đọc tệp hoặc ghi vào nhóm. Xác nhận gửi thành công bằng dòng thử đã biết."]],
    [["Why review retention before onboarding another service?","Sao cần xem hạn giữ trước khi thêm dịch vụ?"],
      ["A shared group applies its policy across streams. A shorter period could remove evidence the other service needs.","Nhóm chung áp dụng chính sách cho mọi luồng. Hạn ngắn hơn có thể làm mất bằng chứng dịch vụ kia cần."]],
  ],
  phongVan: [
    [["How would you investigate a full volume with normal CPU?","Em điều tra ổ đầy khi CPU bình thường thế nào?"],
      ["“I’d verify the mount that holds the logs and inspect its usage over time. Then I’d check file growth and rotation. I’d put the agent configuration in the launch process and test the next replacement.”","“Em xác nhận điểm gắn chứa log rồi xem mức dùng theo thời gian. Sau đó em kiểm tra tệp tăng thế nào và cách xoay log. Em đưa cấu hình agent vào quy trình dựng máy rồi thử trên máy thay thế.”"]],
    [["Which filter would you use for a search team?","Em chọn bộ lọc nào cho đội tìm kiếm?"],
      ["“I’d forward the selected records with a subscription because they need the original fields. For an alarm I’d publish a count separately. I’d also test that the consumer’s own logs stay outside the route.”","“Em dùng đăng ký để chuyển bản ghi đã chọn vì đội cần trường gốc. Em gửi số đếm riêng cho cảnh báo. Em cũng thử xem log của bên nhận có nằm ngoài đường chuyển tiếp không.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-5-3-alarm-nang-cao", "Combine alarm states and calculate an error rate.", "Gộp trạng thái cảnh báo và tính tỷ lệ lỗi."),
  lien: [link("aws-devops-pro", "adp-4-3-run-command-automation", "Run Command · Batch rollout", "Run Command · Triển khai theo lô"),
    link("observability-monitoring", "obs-1-4-chi-phi-that", "Observability · Log costs", "Observability · Chi phí log")],
});
