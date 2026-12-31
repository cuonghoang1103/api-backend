import { bai, h, p, loi, bang, link, soDo } from './_chung.mjs';

export const bai131 = bai({
  lead: ["The lab manager wants a warning when a sensor behaves unusually and an assistant that can explain what to do next. The booking team already has a Spring Boot application and will give you one integration meeting before the pilot. Bring a deployment drawing and a local demonstration that shows what happens when the machine at home disappears.", "Người quản lý lab muốn có cảnh báo khi cảm biến hoạt động bất thường và trợ lý giải thích nên làm gì tiếp. Đội đặt phòng đã có ứng dụng Spring Boot và dành cho bạn một buổi trao đổi tích hợp trước đợt thử. Bạn cần mang sơ đồ triển khai cùng bản chạy cục bộ cho thấy chuyện gì xảy ra khi máy nhà mất kết nối."],
  noiDung: [
    h("The two jobs you are taking over", "Hai công việc bạn tiếp quản"),
    p("Imagine the same warning reaching two people. The operator wants to know how far the sensor reading is from the readings used to train the model. A student standing outside the room wants to know whether the class can go ahead. Trace both questions through your design and mark where the evidence for each answer comes from.", "Bạn hình dung cùng một cảnh báo đến tay hai người. Nhân viên vận hành muốn biết số đo cảm biến khác những số đo dùng để huấn luyện model đến đâu. Sinh viên đứng ngoài cửa lại muốn biết lớp có học được không. Bạn lần theo cả hai câu hỏi trên sơ đồ rồi đánh dấu nơi cung cấp bằng chứng cho từng câu trả lời."),
    p("The manager wants the assistant to explain an approved notice in ordinary language. Authority to close a room remains with the operator, and the timetable belongs to the booking service. Decide how the two AI services can contribute evidence without taking over either decision.", "Người quản lý muốn trợ lý giải thích thông báo đã duyệt bằng lời thường. Quyền đóng phòng thuộc nhân viên vận hành và lịch thuộc dịch vụ đặt phòng. Bạn quyết định cách hai dịch vụ AI cung cấp bằng chứng mà vẫn giữ quyền quyết định ở đúng nơi."),
    p("When the operator asks what the sensor normally reports, you need a history of readings. The lakehouse keeps that history available for analysis, and the Spark & Lakehouse project below covers how it gets there. Ask the upstream team to identify the snapshot and tell you when each reading became available, since a late reading could otherwise appear in a prediction made hours earlier.", "Khi nhân viên hỏi cảm biến thường báo bao nhiêu, bạn cần lịch sử số đo. Lakehouse giữ lịch sử ấy để phân tích, còn dự án Spark & Lakehouse bên dưới kể cách dữ liệu tới đó. Bạn hỏi đội đầu nguồn mã bản dữ liệu và lúc từng số đo đến nơi, vì nếu thiếu mốc này thì số đo đến muộn có thể lọt vào dự đoán đã thực hiện trước đó hàng giờ."),
    p("The statistics team supplies a definition of each feature, meaning a value the model uses to make its prediction. Use the linked project to review how a measurement becomes a usable variable. Agree on units, missing values and the time window before drawing the serving path.", "Đội thống kê cung cấp định nghĩa từng đặc trưng, tức giá trị model dùng để dự đoán. Bạn xem dự án được liên kết để ôn cách biến số đo thành biến có thể dùng. Hãy thống nhất đơn vị, giá trị thiếu và cửa sổ thời gian trước khi vẽ đường phục vụ."),
    h("A deployment drawing with decisions left open", "Sơ đồ triển khai còn chỗ để quyết định"),
    p("The VPS is a virtual server that can remain online when the home machine is switched off. The home machine has the capacity for heavy work, but the network connection can drop during a request. Label the drawing with the processes you intend to place on each host and the direction in which each connection begins.", "VPS là máy chủ ảo có thể trực tuyến khi máy nhà tắt. Máy nhà đủ sức làm việc nặng nhưng đường mạng có thể đứt giữa yêu cầu. Bạn ghi lên sơ đồ tiến trình định đặt trên từng máy và hướng khởi tạo từng kết nối."),
    soDo(`V[VPS] --> B[Spring Boot caller]
  V --> G[Gateway placement to decide]
  H[Home machine] --> W[Heavy work to assign]
  D[Lakehouse] --> F[Feature contract]
  B --> P[Python AI services to place]`, `V[VPS] --> B[Spring Boot gọi dịch vụ]
  V --> G[Vị trí gateway cần chốt]
  H[Máy nhà] --> W[Việc nặng cần phân]
  D[Lakehouse] --> F[Hợp đồng đặc trưng]
  B --> P[Dịch vụ AI Python cần đặt]`),
    p("This is a planning sketch. Replace the placeholder boxes with actual responsibilities and mark the boundary where a request changes trust level. Show which component checks the caller’s identity, which one checks the room scope and which one can return a useful result during a partial outage.", "Đây là bản phác để lập kế hoạch. Bạn thay ô giữ chỗ bằng trách nhiệm thực và đánh dấu ranh giới nơi mức tin cậy của yêu cầu thay đổi. Hãy chỉ rõ thành phần nào kiểm danh tính bên gọi, nơi nào kiểm phạm vi phòng và nơi nào còn trả kết quả hữu ích khi một phần hệ thống hỏng."),
    bang(
      [["Operation", "Thao tác"],["Caller and destination", "Bên gọi và đích"],["Deadline", "Hạn chờ"],["Failure visible to caller", "Lỗi bên gọi thấy"]],
      [["Read sensor score", "Đọc điểm cảm biến"],["…", "…"],["…", "…"],["…", "…"]],
      [["Ask about a room", "Hỏi về phòng"],["…", "…"],["…", "…"],["…", "…"]],
      [["Fetch current notice", "Lấy thông báo hiện tại"],["…", "…"],["…", "…"],["…", "…"]],
      [["Refresh feature snapshot", "Làm mới bản đặc trưng"],["…", "…"],["…", "…"],["…", "…"]],
    ),
    h("A contract the booking team can test", "Hợp đồng đội đặt phòng kiểm được"),
    p("Suppose the sensor stops reporting just before a class. If the Python service returns an empty value, how will the Spring Boot caller know whether the room is normal or the reading is missing? Give the booking team a request and response example for each operation, with field meanings and a contract version, then see whether they can implement the caller without asking you for clarification.", "Giả sử cảm biến ngừng báo ngay trước giờ học. Nếu dịch vụ Python trả về giá trị rỗng thì bên gọi Spring Boot làm sao biết phòng bình thường hay đang thiếu số đo? Bạn đưa đội đặt phòng ví dụ yêu cầu và phản hồi cho từng thao tác, giải thích các trường và ghi phiên bản hợp đồng rồi xem họ có viết được bên gọi mà không cần hỏi thêm không."),
    p("A response can be technically successful and still be too old to use. Give the operator a way to recognize the observation time and the age of the result. Explain what happens when the application receives an answer after its own deadline and the student has already moved to another room.", "Phản hồi có thể thành công về kỹ thuật mà đã quá cũ để dùng. Bạn cho nhân viên cách nhận biết thời điểm quan sát và tuổi kết quả. Giải thích chuyện gì xảy ra khi ứng dụng nhận câu trả lời sau hạn chờ và sinh viên đã chuyển sang phòng khác."),
    p("Use fictional sensor data for this project. The booking dataset from lesson 0.1 can supply examples of booking dates and room demand, but its absence labels describe attendance. Use it to check the booking side and document the boundary between those records and the separate sensor fixtures.", "Bạn dùng dữ liệu cảm biến giả lập cho dự án. Bộ dữ liệu ở bài 0.1 có thể cung cấp ví dụ về ngày đặt và nhu cầu phòng, nhưng nhãn vắng mặt mô tả việc có đến hay không. Bạn dùng nó để thử phía đặt phòng rồi ghi ranh giới giữa các bản ghi ấy với ca mẫu cảm biến riêng."),
    loi("A team sees the home machine answer every test on the local network and assumes the VPS can always reach it. The first disconnect then leaves the booking application waiting indefinitely. Include a failed connection in the demonstration and make the caller’s waiting time measurable.", "Có đội thấy máy nhà trả lời mọi phép thử trong mạng cục bộ nên nghĩ VPS luôn tới được. Lần đứt kết nối đầu khiến ứng dụng đặt phòng đợi vô hạn. Bạn đưa một lần kết nối thất bại vào bản trình diễn và làm cho thời gian chờ của bên gọi đo được."),
    h("One question for the operator", "Một câu dành cho người vận hành"),
    p("The operator has a short window to inspect a warning before the next group arrives. Ask what they need to see in that window and write a measurable response target. Your diagram should make it possible to identify the slowest dependency that could prevent the operator from meeting that target.", "Nhân viên vận hành có ít thời gian xem cảnh báo trước khi nhóm tiếp theo đến. Bạn hỏi họ cần thấy gì trong khoảng đó rồi viết mục tiêu phản hồi đo được. Sơ đồ cần giúp tìm phụ thuộc chậm nhất có thể khiến nhân viên không đạt mục tiêu."),
  ],
  phut: 40,
  may: true,
  duAn: true,
  viec: [
    ["Spend the first ten minutes on the booking count and on drawing the two hosts and the data sources. Label every arrow with the data it carries and the service that initiates the request. Mark the paths that must still work when the home machine is unavailable.", "Bạn dành mười phút đầu đếm lượt đặt và vẽ hai máy và các nguồn dữ liệu. Ghi trên từng mũi tên dữ liệu mang theo và dịch vụ khởi tạo yêu cầu. Đánh dấu đường phải còn chạy khi máy nhà không sẵn sàng."],
    ["For the booking side, read the CSV from lesson 0.1 and count requests by the month in which the booking was made. Pick one month for your fictional workload and record the count as a scale reference. Explain why that count does not tell you how many questions will reach the assistant.", "Với phía đặt phòng, bạn đọc CSV ở bài 0.1 rồi đếm lượt theo tháng tạo đặt phòng. Chọn một tháng cho tải giả lập rồi ghi số đếm làm mốc quy mô. Giải thích vì sao số đó chưa cho biết có bao nhiêu câu hỏi sẽ tới trợ lý."],
    ["Use fifteen minutes to draft two small interface contracts and create fictional requests in Python. Simulate the Spring Boot caller with a local function or test client and implement only enough of each Python service to exercise the contract. Record which components are simulated.", "Trong mười lăm phút, bạn phác hai hợp đồng giao diện nhỏ và tạo yêu cầu giả lập bằng Python. Mô phỏng bên gọi Spring Boot bằng hàm cục bộ hoặc máy khách kiểm thử, chỉ dựng đủ từng dịch vụ Python để thử hợp đồng. Ghi rõ thành phần nào được mô phỏng."],
    ["Use the remaining time to run the same requests twice with a fixed clock. Repeat with a missing sensor reading, an unavailable home machine and a caller without permission for the requested room. Save the observed outcomes in your table and note any difference from your acceptance criteria.", "Bạn dùng thời gian còn lại chạy cùng yêu cầu hai lần với đồng hồ cố định. Lặp lại khi thiếu số đo, máy nhà mất kết nối và bên gọi không có quyền với phòng yêu cầu. Lưu kết quả quan sát vào bảng rồi ghi điểm khác tiêu chí nghiệm thu."],
  ],
  giai: [
    h("Hints for the integration meeting", "Gợi ý cho buổi trao đổi tích hợp"),
    p("Place a finger on the booking application in your drawing and follow one request until a user sees the result. Whenever the path crosses a host, ask what happens if the connection ends immediately after the receiving service starts work. Your answer should make it possible to distinguish a retry from a new request.", "Bạn đặt ngón tay lên ứng dụng đặt phòng trong sơ đồ rồi lần theo một yêu cầu đến khi người dùng thấy kết quả. Mỗi khi qua máy khác, hãy hỏi điều gì xảy ra nếu kết nối đứt ngay sau khi bên nhận bắt đầu làm. Câu trả lời cần giúp phân biệt thử lại với yêu cầu mới."),
    p("The real two-host deployment is a design exercise and has not been run here. For local evidence, keep the caller and the service under your control and vary the simulated availability of the remote host. Record the limitations of that simulation when presenting the result.", "Triển khai hai máy thật là phần đọc hiểu thiết kế, chưa chạy ở đây. Để lấy bằng chứng cục bộ, bạn kiểm soát bên gọi và dịch vụ rồi thay đổi trạng thái sẵn sàng giả lập của máy xa. Ghi giới hạn mô phỏng khi trình bày kết quả."),
    bang(
      [["Criterion", "Tiêu chí"],["Evidence to submit", "Bằng chứng nộp"],["Points", "Điểm"]],
      [["Placement and trust boundaries", "Vị trí và ranh giới tin cậy"],["Annotated drawing", "Sơ đồ có chú thích"],["4", "4"]],
      [["Data contract", "Hợp đồng dữ liệu"],["Units and versioned inputs", "Đơn vị và đầu vào có phiên bản"],["4", "4"]],
      [["Integration", "Tích hợp"],["Two reproducible calls", "Hai lời gọi tái hiện được"],["4", "4"]],
      [["Outage handling", "Xử lý gián đoạn"],["Observed degraded behavior", "Hành vi khi suy giảm đã quan sát"],["4", "4"]],
      [["Access control", "Kiểm quyền"],["Denied request and evidence", "Yêu cầu bị từ chối và bằng chứng"],["4", "4"]],
    ),
    h("Score your own work out of 20", "Tự chấm trên thang 20 điểm"),
    p("For each row, award one point for a stated requirement, one for an artifact that addresses it, one for a reproducible check and one for a recorded result with its limitations. A design-only component can earn the check point through a documented local simulation, provided the evidence clearly identifies what was simulated.", "Với mỗi dòng, bạn cho một điểm khi nêu yêu cầu, một điểm khi có sản phẩm đáp ứng, một điểm khi có phép kiểm tái hiện được và một điểm khi ghi kết quả kèm giới hạn. Thành phần chỉ thiết kế có thể nhận điểm kiểm qua mô phỏng cục bộ có tài liệu, miễn bằng chứng chỉ rõ phần nào được mô phỏng."),
    bang(
      [["Test", "Phép kiểm"],["Expected", "Mong đợi"],["Observed", "Quan sát"],["Evidence location", "Nơi giữ bằng chứng"]],
      [["Normal case", "Ca bình thường"],["…", "…"],["…", "…"],["…", "…"]],
      [["Failure case", "Ca lỗi"],["…", "…"],["…", "…"],["…", "…"]],
      [["Repeat after change", "Lặp sau thay đổi"],["…", "…"],["…", "…"],["…", "…"]],
    ),
  ],
  tuKiem: [
    [
      ["Which team owns the meaning of a missing reading?", "Đội nào chịu trách nhiệm về ý nghĩa số đo thiếu?"],
      ["Identify the producing and consuming teams in your contract. Explain how they will agree on a representation and verify it at both ends.", "Bạn xác định đội tạo và đội dùng trong hợp đồng. Giải thích cách họ thống nhất biểu diễn và kiểm ở cả hai đầu."],
    ],
    [
      ["What can a student learn from an anomaly score?", "Sinh viên có thể biết gì từ điểm bất thường?"],
      ["State what the score measures in your design. Identify the separate evidence needed before the assistant can describe an operational decision.", "Bạn nêu điểm đo điều gì trong thiết kế. Xác định bằng chứng riêng cần có trước khi trợ lý mô tả quyết định vận hành."],
    ],
    [
      ["How do you recognize a stale response?", "Bạn nhận ra phản hồi cũ bằng cách nào?"],
      ["Find the relevant timestamps in your contract. Explain which clock and freshness rule the caller uses to interpret them.", "Bạn tìm mốc thời gian liên quan trong hợp đồng. Giải thích đồng hồ và quy tắc độ mới mà bên gọi dùng để diễn giải."],
    ],
    [
      ["Which connection can fail without losing bookings?", "Kết nối nào có thể hỏng mà vẫn đặt phòng được?"],
      ["Trace the dependency from the booking interface to each host. Show the outcome of disconnecting the chosen link in your local demonstration.", "Bạn lần quan hệ phụ thuộc từ giao diện đặt phòng tới từng máy. Chỉ kết quả khi ngắt đường đã chọn trong bản trình diễn cục bộ."],
    ],
  ],
  phongVan: [
    [
      ["Why did you put the gateway there?", "Vì sao bạn đặt gateway ở đó?"],
      ["“I chose that location because the caller needs a particular guarantee during an outage. I can show you the test where I removed a dependency and checked that guarantee.”", "“Em chọn vị trí đó vì bên gọi cần một đảm bảo cụ thể khi có sự cố. Em có thể cho anh chị xem phép thử em ngắt một phụ thuộc rồi kiểm đảm bảo ấy.”"],
    ],
    [
      ["How would you hand this over to the booking team?", "Bạn bàn giao cho đội đặt phòng thế nào?"],
      ["“I’d start with the two contracts and let the team try the failure cases. I’d use their questions to find any assumptions I left out of the documentation.”", "“Em bắt đầu từ hai hợp đồng rồi để đội thử các ca lỗi. Em dùng câu hỏi của họ để tìm giả định mình còn bỏ sót trong tài liệu.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-13-2-pipeline-registry', ["13.2 — Training pipeline and registry for the anomaly model", "13.2 — Pipeline huấn luyện và registry cho model phát hiện bất thường"]),
  lien: [
    link('spark-lakehouse', 'spark-lh-12-1-thiet-ke', ["12.1 — Design: sources, tables, layers and the data contract with downstream teams", "12.1 — Thiết kế: nguồn, bảng, các tầng và hợp đồng dữ liệu với nhóm phía sau"]),
    link('statistics-data-science', 'stats-ds-13-1-cau-hoi', ["13.1 — Business questions and the data: bookings, equipment, sensors", "13.1 — Câu hỏi nghiệp vụ và dữ liệu: lượt đặt, thiết bị, cảm biến"]),
    link('mlops-llmops', 'mlops-0-1-cai-dat', ["0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có"]),
  ],
});
