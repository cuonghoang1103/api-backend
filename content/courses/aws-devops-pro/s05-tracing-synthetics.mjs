import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow customer waits six seconds after pressing Pay. CPU is around 30 percent and server errors are rare. Later, at two in the morning, a DNS problem prevents anyone from reaching the site. You’ll trace the first delay through the application and design a scheduled check that can catch the second failure before the support team hears about it.","Khách LabFlow bấm Thanh toán rồi chờ sáu giây. CPU quanh mức 30%, lỗi máy chủ hiếm gặp. Đến hai giờ sáng, lỗi DNS khiến chẳng ai vào được trang. Bạn sẽ lần theo độ trễ đầu tiên trong ứng dụng rồi thiết kế lượt kiểm tra theo lịch để bắt lỗi thứ hai trước khi đội hỗ trợ nhận cuộc gọi."],
  noiDung: [
    h("Following one request",
      "Theo dấu một yêu cầu"),
    p("The customer’s six-second wait is one <strong>trace</strong>, a record that follows the booking from checkout to inventory and back. Within it, a <strong>span</strong> records the start and finish of one piece of work, such as waiting for the stock service. The checkout span is the parent of that call. By looking at when each child began and ended, you can see which work delayed the reply and which ran alongside it.",
      "Sáu giây khách chờ tạo thành một <strong>dấu vết</strong> (trace), theo lượt đặt chỗ từ thanh toán sang kho rồi quay về. Trong đó, mỗi <strong>đoạn</strong> (span) ghi lúc bắt đầu và kết thúc một phần việc, chẳng hạn thời gian chờ dịch vụ kho. Đoạn thanh toán là cha của lượt gọi ấy. Nhìn lúc từng đoạn con bắt đầu và kết thúc, bạn biết việc nào làm khách chờ lâu và việc nào chạy song song."),
    p("OpenTelemetry is an open standard and toolset for collecting traces, metrics and logs. Instrumentation means adding the code or libraries that produce these signals. The software development kit, or SDK, records the spans and can send them using the OpenTelemetry Protocol (OTLP). A collector receives the data, processes it and exports it to a chosen destination.",
      "OpenTelemetry là chuẩn mở và bộ công cụ thu dấu vết, chỉ số và log. Gắn đo đạc (instrumentation) nghĩa là thêm mã hoặc thư viện tạo các tín hiệu ấy. Bộ phát triển phần mềm (SDK) ghi đoạn và có thể gửi qua giao thức OpenTelemetry (OTLP). Bộ thu (collector) nhận dữ liệu, xử lý rồi xuất tới đích đã chọn."),
    p("The application must pass trace context along with the outgoing request. If checkout starts a trace and inventory creates an unrelated one, both services can appear healthy while the connection between them is invisible. Check the request headers and the receiving library together. A collector cannot reliably guess a missing parent from timestamps alone.",
      "Ứng dụng phải truyền ngữ cảnh dấu vết cùng yêu cầu đi ra. Nếu thanh toán bắt đầu một dấu vết còn kho tạo dấu vết riêng thì hai dịch vụ có thể trông khoẻ mà mối nối giữa chúng lại vô hình. Kiểm tra cả tiêu đề yêu cầu lẫn thư viện nhận. Bộ thu khó đoán chính xác đoạn cha còn thiếu chỉ từ mốc thời gian."),
    h("Reading the same request in X-Ray",
      "Đọc cùng yêu cầu trong X-Ray"),
    p("In X-Ray, the part recorded by one service is a <strong>segment</strong>, and a detail such as its database call can be a subsegment. Suppose you want to find every slow checkout on the latest release. Put the release label in an indexed <strong>annotation</strong> so you can search by it. A trace can have up to 50 annotations, so put context you only need after opening a trace in unindexed metadata and leave private values out of both.",
      "Trong X-Ray, phần một dịch vụ ghi lại gọi là <strong>segment</strong>, còn chi tiết như lượt gọi cơ sở dữ liệu có thể là subsegment. Giả sử bạn muốn tìm mọi lượt thanh toán chậm trên bản phát hành mới nhất. Bạn đặt nhãn bản phát hành vào <strong>chú thích</strong> (annotation) có chỉ mục để tìm theo nhãn ấy. Mỗi dấu vết có tối đa 50 chú thích, nên thông tin chỉ cần xem sau khi mở dấu vết có thể để trong metadata không lập chỉ mục, còn dữ liệu riêng tư thì bỏ khỏi cả hai."),
    p("Does every booking leave a trace? With the default X-Ray sampling rule, the first request each second is recorded along with five percent of the remaining requests. Check the rule your application actually uses before concluding that a missing trace means the request never arrived. If you need broader coverage, CloudWatch Transaction Search ingests all spans as logs in <code>aws/spans</code> and indexes a fraction of them.",
      "Có phải lượt đặt chỗ nào cũng để lại dấu vết? Theo luật lấy mẫu (sampling) mặc định của X-Ray, mỗi giây hệ thống ghi yêu cầu đầu tiên cùng 5% số yêu cầu còn lại. Bạn xem ứng dụng thực sự dùng luật nào trước khi kết luận rằng thiếu dấu vết nghĩa là yêu cầu chưa tới. Nếu cần thu rộng hơn, CloudWatch Transaction Search nạp toàn bộ span thành log trong nhóm <code>aws/spans</code> rồi lập chỉ mục cho một phần."),
    p("On the service map, look for the link from checkout to inventory. Open a slow trace and read the timeline from the parent down to its children. A synchronous inventory call that takes five seconds can explain most of a six-second wait. Two calls running in parallel may overlap, so adding all their durations can exaggerate the delay.",
      "Trên bản đồ dịch vụ, tìm đường nối từ thanh toán tới kho. Mở dấu vết chậm rồi đọc dòng thời gian từ cha xuống con. Lời gọi đồng bộ sang kho mất năm giây có thể giải thích phần lớn sáu giây chờ. Hai lượt gọi song song có thể chồng thời gian nên cộng hết thời lượng dễ phóng đại độ trễ."),
    h("Where to run the collector",
      "Đặt bộ thu ở đâu?"),
    p("The video shows an application using the X-Ray SDK and a daemon that relays its traces. Both entered maintenance mode on 25 February 2026 and now receive security fixes only. AWS recommends moving the instrumentation to OpenTelemetry. You can keep reading traces in X-Ray, but replacing the daemon alone leaves the old SDK inside LabFlow.",
      "Video minh hoạ ứng dụng dùng X-Ray SDK và tiến trình daemon chuyển dấu vết đi. Hai thành phần ấy vào chế độ bảo trì từ 25/02/2026 và giờ chỉ nhận bản vá bảo mật. AWS khuyên chuyển phần đo trong ứng dụng sang OpenTelemetry. Bạn vẫn có thể đọc dấu vết trong X-Ray, nhưng nếu chỉ thay daemon thì SDK cũ vẫn nằm trong LabFlow."),
    p("For new CloudWatch integrations, AWS recommends the CloudWatch agent or a collector that sends data to the OTLP endpoint. For traces, substitute the workload’s Region in <code>https://xray.&lt;region&gt;.amazonaws.com/v1/traces</code>. AWS Distro for OpenTelemetry (ADOT) still offers SDKs and automatic instrumentation, and its collector remains useful when LabFlow also needs to send data outside AWS.",
      "Với tích hợp CloudWatch mới, AWS khuyên dùng CloudWatch agent hoặc bộ thu gửi dữ liệu tới điểm nhận OTLP. Khi gửi dấu vết, bạn thay vùng chạy ứng dụng vào <code>https://xray.&lt;region&gt;.amazonaws.com/v1/traces</code>. AWS Distro for OpenTelemetry (ADOT) vẫn hỗ trợ SDK và cách tự động gắn đo, còn bộ thu ADOT hữu ích khi LabFlow cần chuyển dữ liệu cả ra ngoài AWS."),
    soDo("A[Checkout SDK] --> B[OTLP]\n  B --> C[ADOT collector]\n  C --> D[X-Ray traces]\n  C --> E[CloudWatch metrics]",
      "A[SDK thanh toán] --> B[OTLP]\n  B --> C[Bộ thu ADOT]\n  C --> D[Dấu vết X-Ray]\n  C --> E[Chỉ số CloudWatch]"),
    p("On ECS with Fargate, a sidecar is an extra container in the same task as the application. The application sends data locally to the collector. In the task definition, distinguish the execution role used for tasks such as pulling images from the task role used by running containers. The latter needs permissions for the configured exporters, including trace publishing to X-Ray.",
      "Trên ECS với Fargate, sidecar là container phụ trong cùng task với ứng dụng. Ứng dụng gửi dữ liệu cục bộ tới bộ thu. Trong định nghĩa task, phân biệt vai trò thực thi (execution role) dùng cho việc như kéo ảnh với vai trò task (task role) dùng cho container đang chạy. Vai trò sau cần quyền cho các bộ xuất đã cấu hình, gồm gửi dấu vết tới X-Ray."),
    p("On EKS, AWS now recommends the CloudWatch Observability add-on for this job. If LabFlow runs its own collectors, a DaemonSet puts one on each eligible node, so applications on that node can share it. A Deployment can serve several nodes, while a sidecar gives an application its own collector at the cost of another container per replica.",
      "Trên EKS, AWS hiện khuyên dùng tiện ích CloudWatch Observability cho việc này. Nếu LabFlow tự vận hành bộ thu, DaemonSet đặt một bộ trên mỗi nút đủ điều kiện để các ứng dụng cùng nút dùng chung. Deployment có thể phục vụ nhiều nút, còn sidecar cho ứng dụng bộ thu riêng nhưng mỗi bản sao phải chạy thêm một container."),
    p("Read a collector configuration from the receivers section through processors to exporters. An OTLP receiver accepts data, a batch processor groups records and an exporter sends them onward. The service pipelines connect these pieces separately for traces and metrics. Check that a processor removing sensitive attributes runs before export and that the pipeline actually references it.",
      "Đọc cấu hình bộ thu từ receivers qua processors tới exporters. Bộ nhận OTLP nhận dữ liệu, bộ xử lý batch gom bản ghi và bộ xuất chuyển đi. Các đường ống trong service nối những phần này riêng cho dấu vết và chỉ số. Kiểm tra bộ xử lý xoá thuộc tính nhạy cảm chạy trước khi xuất và đường ống thật sự gọi nó."),
    h("Testing from outside",
      "Thử từ bên ngoài"),
    p("What if the site fails before any request reaches checkout? A CloudWatch Synthetics <strong>canary</strong> runs a script on a schedule, as often as once a minute. In Node.js, Python or Java, you can write a test that opens LabFlow, adds a test item and checks the basket. If it runs inside a VPC, give it a path to CloudWatch and S3 so it can report the result.",
      "Nếu trang hỏng trước khi yêu cầu đến được thanh toán thì sao? <strong>Canary</strong> của CloudWatch Synthetics chạy kịch bản theo lịch, nhanh nhất mỗi phút một lần. Bạn có thể dùng Node.js, Python hoặc Java viết bài thử mở LabFlow, thêm món thử rồi kiểm tra giỏ. Nếu chạy trong VPC, canary cần đường ra CloudWatch và S3 để gửi kết quả."),
    p("To follow the canary’s own request in X-Ray, choose active tracing on a <code>syn-nodejs-puppeteer-*</code> or <code>syn-java-*</code> runtime. The tracing guide does not list Playwright or Selenium for this feature, and Firefox is unsupported. On 31 December 2026 the latest versions seen were <code>syn-nodejs-puppeteer-19.0</code> and <code>syn-nodejs-playwright-9.0</code>. An expired runtime can keep running an existing canary but cannot create a new one.",
      "Muốn lần theo chính yêu cầu của canary trong X-Ray, bạn bật truy vết chủ động (active tracing) với runtime <code>syn-nodejs-puppeteer-*</code> hoặc <code>syn-java-*</code>. Hướng dẫn truy vết không liệt kê Playwright hay Selenium cho tính năng này và Firefox không được hỗ trợ. Ngày 31/12/2026, hai bản mới nhất đã thấy là <code>syn-nodejs-puppeteer-19.0</code> và <code>syn-nodejs-playwright-9.0</code>. Runtime hết hạn vẫn chạy canary cũ nhưng không dùng để tạo mới được."),
    p("Check the bill before scheduling checks in several places. The price checked was USD 0.0012 per run with 100 free runs per month. A multilocation canary can use up to 50 secondary Regions, so start with the locations customers actually use. After a trial, stop and delete the canary and remove its test artifacts from S3 when you no longer need them.",
      "Trước khi đặt lịch ở nhiều nơi, bạn tính tiền theo số lượt chạy. Giá đã kiểm là 0,0012 USD mỗi lượt, miễn phí 100 lượt mỗi tháng. Canary đa địa điểm có thể dùng tới 50 vùng phụ, nên bắt đầu từ nơi khách thực sự truy cập. Thử xong, bạn dừng và xoá canary rồi dọn tệp kết quả trên S3 khi không còn cần."),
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
    p("The first row runs from zero to 6,000 milliseconds. The next two run from 400 to 5,400 and from 600 to 2,600, so the loop adds 5,000 and 2,000 even though the shorter call fits inside the longer one. The second array lists the checks in order. Finding the first false tells you where each run stopped, and only the second got as far as checkout.",
      "Hàng đầu chạy từ 0 đến 6.000 mili giây. Hai hàng sau chạy từ 400 đến 5.400 và từ 600 đến 2.600, nên vòng lặp cộng 5.000 với 2.000 dù lượt ngắn nằm trọn trong lượt dài. Mảng sau liệt kê các bước kiểm tra theo thứ tự. Vị trí false đầu tiên cho biết từng lượt dừng ở đâu, và chỉ lượt thứ hai tới được thanh toán."),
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
