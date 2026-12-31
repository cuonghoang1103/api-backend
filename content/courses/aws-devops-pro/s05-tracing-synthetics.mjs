import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow customer waits six seconds after pressing Pay. CPU is around 30 percent and server errors are rare. Later, at two in the morning, a DNS problem prevents anyone from reaching the site. You’ll trace the first delay through the application and design a scheduled check that can catch the second failure before the support team hears about it.","Khách LabFlow bấm Thanh toán rồi chờ sáu giây. CPU quanh mức 30%, lỗi máy chủ hiếm gặp. Đến hai giờ sáng, lỗi DNS khiến chẳng ai vào được trang. Bạn sẽ lần theo độ trễ đầu tiên trong ứng dụng rồi thiết kế lượt kiểm tra theo lịch để bắt lỗi thứ hai trước khi đội hỗ trợ nhận cuộc gọi."],
  noiDung: [
    h("Following one request",
      "Theo dấu một yêu cầu"),
    p("A trace is the record of one operation as it crosses service boundaries. A span describes a timed piece of that operation, such as a call from checkout to inventory. Each span has its own identifier and can refer to a parent. The shared trace identifier lets the receiving service attach its work to the same story.",
      "Dấu vết (trace) ghi lại một thao tác khi đi qua ranh giới dịch vụ. Một đoạn (span) mô tả phần việc có thời gian cụ thể như lời gọi từ thanh toán sang kho. Mỗi đoạn có mã riêng và có thể trỏ tới đoạn cha. Mã dấu vết chung giúp dịch vụ nhận nối phần việc của mình vào cùng câu chuyện."),
    p("OpenTelemetry is an open standard and toolset for collecting traces, metrics and logs. Instrumentation means adding the code or libraries that produce these signals. The software development kit, or SDK, records the spans and can send them using the OpenTelemetry Protocol (OTLP). A collector receives the data, processes it and exports it to a chosen destination.",
      "OpenTelemetry là chuẩn mở và bộ công cụ thu dấu vết, chỉ số và log. Gắn đo đạc (instrumentation) nghĩa là thêm mã hoặc thư viện tạo các tín hiệu ấy. Bộ phát triển phần mềm (SDK) ghi đoạn và có thể gửi qua giao thức OpenTelemetry (OTLP). Bộ thu (collector) nhận dữ liệu, xử lý rồi xuất tới đích đã chọn."),
    p("The application must pass trace context along with the outgoing request. If checkout starts a trace and inventory creates an unrelated one, both services can appear healthy while the connection between them is invisible. Check the request headers and the receiving library together. A collector cannot reliably guess a missing parent from timestamps alone.",
      "Ứng dụng phải truyền ngữ cảnh dấu vết cùng yêu cầu đi ra. Nếu thanh toán bắt đầu một dấu vết còn kho tạo dấu vết riêng thì hai dịch vụ có thể trông khoẻ mà mối nối giữa chúng lại vô hình. Kiểm tra cả tiêu đề yêu cầu lẫn thư viện nhận. Bộ thu khó đoán chính xác đoạn cha còn thiếu chỉ từ mốc thời gian."),
    h("Reading the same request in X-Ray",
      "Đọc cùng yêu cầu trong X-Ray"),
    p("AWS X-Ray uses the term segment for work recorded by a service and subsegment for details such as an outgoing database call. An annotation is a searchable key and value, for example the operation name or release label. Metadata can hold extra context for inspection without the same indexing. Keep sensitive values out of both.",
      "AWS X-Ray gọi phần việc dịch vụ ghi lại là segment và chi tiết như lượt gọi cơ sở dữ liệu là subsegment. Chú thích (annotation) là cặp khoá và giá trị tìm kiếm được, chẳng hạn tên thao tác hay nhãn bản phát hành. Siêu dữ liệu (metadata) có thể chứa ngữ cảnh để xem thêm mà không lập chỉ mục như vậy. Loại giá trị nhạy cảm khỏi cả hai."),
    p("Sampling selects a subset of requests to record, reducing the volume of data. The lecture illustrates a rule that reserves a small number of requests and samples a fraction of the rest. The effective rate depends on the instrumentation and sampling configuration. When a rare failure has no trace, check that configuration before assuming the request never reached the service.",
      "Lấy mẫu (sampling) chọn một phần yêu cầu để ghi, giúp giảm lượng dữ liệu. Lời giảng minh hoạ luật dành sẵn một số ít yêu cầu rồi lấy một tỷ lệ trong phần còn lại. Tỷ lệ thực phụ thuộc cách gắn đo và cấu hình lấy mẫu. Khi lỗi hiếm không có dấu vết, kiểm tra cấu hình ấy trước khi kết luận yêu cầu chưa đến dịch vụ."),
    p("On the service map, look for the link from checkout to inventory. Open a slow trace and read the timeline from the parent down to its children. A synchronous inventory call that takes five seconds can explain most of a six-second wait. Two calls running in parallel may overlap, so adding all their durations can exaggerate the delay.",
      "Trên bản đồ dịch vụ, tìm đường nối từ thanh toán tới kho. Mở dấu vết chậm rồi đọc dòng thời gian từ cha xuống con. Lời gọi đồng bộ sang kho mất năm giây có thể giải thích phần lớn sáu giây chờ. Hai lượt gọi song song có thể chồng thời gian nên cộng hết thời lượng dễ phóng đại độ trễ."),
    h("Where to run the collector",
      "Đặt bộ thu ở đâu?"),
    p("Older deployments may use an X-Ray SDK in the application and a separate X-Ray daemon to relay data. For new instrumentation, consider an OpenTelemetry SDK with AWS Distro for OpenTelemetry (ADOT), an AWS distribution of the tooling. Changing the collector alone leaves any old application SDK in place. Check the migration guidance for the language and the support schedule for each component before planning the transition.",
      "Hệ thống cũ có thể dùng X-Ray SDK trong ứng dụng và tiến trình X-Ray daemon riêng để chuyển dữ liệu. Khi gắn đo mới, cân nhắc SDK OpenTelemetry cùng AWS Distro for OpenTelemetry (ADOT), bản phân phối công cụ của AWS. Chỉ đổi bộ thu thì SDK cũ trong ứng dụng vẫn còn. Kiểm tra hướng dẫn chuyển đổi theo ngôn ngữ và lịch hỗ trợ từng thành phần trước khi lập kế hoạch."),
    soDo("A[Checkout SDK] --> B[OTLP]\n  B --> C[ADOT collector]\n  C --> D[X-Ray traces]\n  C --> E[CloudWatch metrics]",
      "A[SDK thanh toán] --> B[OTLP]\n  B --> C[Bộ thu ADOT]\n  C --> D[Dấu vết X-Ray]\n  C --> E[Chỉ số CloudWatch]"),
    p("On ECS with Fargate, a sidecar is an extra container in the same task as the application. The application sends data locally to the collector. In the task definition, distinguish the execution role used for tasks such as pulling images from the task role used by running containers. The latter needs permissions for the configured exporters, including trace publishing to X-Ray.",
      "Trên ECS với Fargate, sidecar là container phụ trong cùng task với ứng dụng. Ứng dụng gửi dữ liệu cục bộ tới bộ thu. Trong định nghĩa task, phân biệt vai trò thực thi (execution role) dùng cho việc như kéo ảnh với vai trò task (task role) dùng cho container đang chạy. Vai trò sau cần quyền cho các bộ xuất đã cấu hình, gồm gửi dấu vết tới X-Ray."),
    p("On EKS, an operator can manage collector instances through Kubernetes resources. Check the ADOT add-on and its prerequisites for the cluster version. A DaemonSet runs a collector on each eligible node, a Deployment can provide a shared service and a sidecar keeps collection beside the application. Compare resource overhead, isolation and the effect of losing one collector.",
      "Trên EKS, operator có thể quản lý bộ thu qua tài nguyên Kubernetes. Kiểm tra tiện ích ADOT và điều kiện tiên quyết theo phiên bản cụm. DaemonSet chạy bộ thu trên từng nút đủ điều kiện, Deployment có thể cấp dịch vụ chung, còn sidecar đặt bộ thu cạnh ứng dụng. So chi phí tài nguyên, mức cô lập và ảnh hưởng khi mất một bộ thu."),
    p("Read a collector configuration from the receivers section through processors to exporters. An OTLP receiver accepts data, a batch processor groups records and an exporter sends them onward. The service pipelines connect these pieces separately for traces and metrics. Check that a processor removing sensitive attributes runs before export and that the pipeline actually references it.",
      "Đọc cấu hình bộ thu từ receivers qua processors tới exporters. Bộ nhận OTLP nhận dữ liệu, bộ xử lý batch gom bản ghi và bộ xuất chuyển đi. Các đường ống trong service nối những phần này riêng cho dấu vết và chỉ số. Kiểm tra bộ xử lý xoá thuộc tính nhạy cảm chạy trước khi xuất và đường ống thật sự gọi nó."),
    h("Testing from outside",
      "Thử từ bên ngoài"),
    p("CloudWatch Synthetics runs scheduled scripts called canaries. A browser script can open the shop, add a test item to a basket and check that the checkout page displays the expected message. Choose a supported runtime whose libraries match the script and test upgrades against a safe environment. Runtime names and browser versions change, so use the current compatibility table when implementing it.",
      "CloudWatch Synthetics chạy kịch bản theo lịch gọi là canary. Kịch bản trình duyệt có thể mở cửa hàng, thêm món thử vào giỏ rồi kiểm tra trang thanh toán hiện đúng thông báo. Chọn môi trường chạy (runtime) còn hỗ trợ với thư viện phù hợp kịch bản và thử nâng cấp ở môi trường an toàn. Tên runtime và phiên bản trình duyệt thay đổi nên khi triển khai cần tra bảng tương thích hiện hành."),
    p("A public probe exercises DNS, the encrypted connection and the load balancer before it reaches the application. This outside view is called black-box testing. The inside view, or white-box monitoring, can show the slow inventory call. If DNS fails first, the application may see no traffic and produce no error at all.",
      "Lượt thử công khai đi qua DNS, kết nối mã hoá và bộ cân bằng tải trước khi tới ứng dụng. Góc nhìn ngoài gọi là kiểm tra hộp đen (black-box testing). Góc nhìn trong, hay giám sát hộp trắng (white-box monitoring), có thể chỉ ra lượt gọi kho chậm. Nếu DNS hỏng trước, ứng dụng có thể chẳng nhận lưu lượng và không ghi lỗi nào."),
    p("If the script checks only an HTTP success code, it can pass on a page that displays an error message. Assert a visible business result, such as a basket containing exactly one test item. Record the step name and elapsed time so the person on duty can tell a slow page from a failed assertion.",
      "Nếu kịch bản chỉ kiểm tra mã HTTP thành công, nó có thể qua dù trang hiện thông báo lỗi. Kiểm tra kết quả nghiệp vụ nhìn thấy được như giỏ chứa đúng một món thử. Ghi tên bước và thời gian để người trực phân biệt trang chậm với điều kiện kiểm tra thất bại."),
    loi("The team checks only the internal health endpoint because it is easy to reach. That check passes while the public name fails to resolve. Keep both checks and compare the first failing step before restarting any service.",
      "Đội chỉ kiểm tra điểm sức khoẻ nội bộ vì dễ truy cập. Lượt ấy vẫn qua trong khi tên công khai không phân giải được. Giữ cả hai lượt kiểm tra và so bước lỗi đầu tiên trước khi khởi động lại dịch vụ."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Model three spans and two probe runs locally in Node. Give checkout six seconds, inventory five and a parallel lookup two. Record start times as well as durations.","Mô phỏng ba đoạn và hai lượt thăm dò bằng Node cục bộ. Cho thanh toán sáu giây, kho năm giây và lượt tra song song hai giây. Ghi cả thời điểm bắt đầu lẫn thời lượng."],
    ["Print the total duration and the sum of child durations. For each probe, report the first failed step and whether the application received the request.","In tổng thời gian và tổng thời lượng các đoạn con. Với mỗi lượt thăm dò, báo bước lỗi đầu tiên và ứng dụng có nhận yêu cầu không."],
    ["Sketch an ADOT pipeline and mark where you would remove sensitive attributes. Explain how to avoid placing real orders or capturing passwords in test screenshots.","Phác đường ống ADOT và đánh dấu nơi xoá thuộc tính nhạy cảm. Giải thích cách tránh tạo đơn thật hay chụp mật khẩu trong ảnh thử."],
  ],
  giai: [
    chay(`const spans = [["checkout", 0, 6000], ["stock", 400, 5400], ["lookup", 600, 2600]]
let sum = 0
for (const [, start, end] of spans.slice(1)) sum += end - start
console.log("Elapsed", spans[0][2] - spans[0][1], "Children", sum)
const steps = ["DNS", "TLS", "checkout"]
for (const run of [[false, false, false], [true, true, false]]) {
  const failed = run.indexOf(false)
  console.log(steps[failed], "Reached app:", failed >= 2)
}`, `Elapsed 6000 Children 7000
DNS Reached app: false
checkout Reached app: true`),
    p("The first array records start and end times in milliseconds. The loop adds child durations and the subtraction measures elapsed time at checkout. Inventory and the lookup overlap, which explains the difference. The probe loop stops at the first false value and reports whether DNS and TLS both passed.",
      "Mảng đầu ghi thời điểm đầu cuối theo mili giây. Vòng lặp cộng thời lượng con còn phép trừ đo thời gian trôi qua ở thanh toán. Kho và lượt tra chồng nhau nên có chênh lệch. Vòng thăm dò dừng ở giá trị false đầu tiên và báo DNS cùng TLS đã qua chưa."),
    p("Use a dedicated low-privilege test identity and stop before committing a purchase. Keep credentials in a managed secret store and avoid screenshots on sensitive steps. In the collector, remove private fields before sending the batch to X-Ray.",
      "Dùng danh tính thử riêng có quyền thấp và dừng trước khi chốt mua. Giữ thông tin xác thực trong kho bí mật và tránh chụp ảnh ở bước nhạy cảm. Trong bộ thu, xoá trường riêng tư trước khi gửi lô tới X-Ray."),
  ],
  tuKiem: [
    [["Why can a slow request return success?","Sao yêu cầu chậm vẫn thành công?"],
      ["The dependency may eventually answer within its timeout. Duration reveals a problem that a count of server errors misses.","Thành phần phụ thuộc có thể trả lời trước hạn. Thời lượng cho thấy vấn đề mà bộ đếm lỗi máy chủ bỏ sót."]],
    [["Why check trace context?","Vì sao kiểm tra ngữ cảnh dấu vết?"],
      ["It joins work across services. Losing it can split one request into unrelated traces.","Nó nối công việc qua dịch vụ. Mất ngữ cảnh có thể chia một yêu cầu thành các dấu vết rời."]],
    [["Which role publishes ECS traces?","Vai trò nào gửi dấu vết ECS?"],
      ["The running collector uses the task role in this design. Image pull permissions on the execution role serve a different purpose.","Bộ thu đang chạy dùng vai trò task trong thiết kế này. Quyền kéo ảnh trên vai trò thực thi phục vụ việc khác."]],
    [["Why check the runtime before upgrading?","Sao kiểm tra runtime trước khi nâng cấp?"],
      ["Browser APIs and packaged libraries can change. A broken test could page the team even when the site works.","API trình duyệt và thư viện đi kèm có thể đổi. Bài thử hỏng có thể gọi đội trực dù trang vẫn chạy."]],
  ],
  phongVan: [
    [["What would you check first during a DNS outage?","Em kiểm tra gì trước khi DNS lỗi?"],
      ["“I’d compare the public probe with an internal check and inspect name resolution from the affected path. If the request never reached checkout, I’d investigate DNS before touching the application.”","“Em so lượt thử công khai với kiểm tra nội bộ và xem phân giải tên trên đường bị ảnh hưởng. Nếu yêu cầu chưa tới thanh toán, em điều tra DNS trước khi đụng ứng dụng.”"]],
    [["Why move to OpenTelemetry?","Vì sao chuyển sang OpenTelemetry?"],
      ["“I can use common instrumentation and choose where the collector exports each signal. I’d migrate one service first and verify trace continuity, sampling and access controls before moving the rest.”","“Em dùng chung cách gắn đo và chọn đích xuất từng tín hiệu. Em chuyển một dịch vụ trước rồi kiểm tra dấu vết liền mạch, lấy mẫu và quyền truy cập trước khi chuyển phần còn lại.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-5-5-nhieu-tai-khoan", "Connect monitoring across accounts and preserve audit evidence.", "Nối giám sát qua tài khoản và giữ bằng chứng kiểm toán."),
  lien: [link("observability-monitoring", "obs-6-2-otel-trong-node", "OpenTelemetry in Node", "OpenTelemetry trong Node"),
    link("observability-monitoring", "obs-8-5-kiem-tu-ben-ngoai", "External checks", "Kiểm tra từ bên ngoài")],
});
