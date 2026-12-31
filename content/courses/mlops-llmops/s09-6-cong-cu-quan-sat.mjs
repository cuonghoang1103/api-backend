import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai96 = bai({
  lead: ["LabFlow’s on-call engineer can find a slow model call in one dashboard, while the reviewer needs another system to see which answer failed. A third system holds the provider bill. Before buying another tool, you’ll follow a single question through three ways of collecting evidence and test what survives a change of backend.", "Người trực LabFlow tìm thấy lời gọi model chậm trên một bảng theo dõi, còn người duyệt phải mở hệ thống khác để xem câu nào sai. Hoá đơn nhà cung cấp lại nằm ở nơi thứ ba. Trước khi mua thêm công cụ, bạn sẽ lần theo một câu hỏi qua ba cách thu thập bằng chứng và kiểm dữ liệu nào còn nguyên khi đổi nơi lưu."],
  noiDung: [
    h("Where can a recorder see the question?", "Bộ ghi nhìn thấy câu hỏi ở đâu?"),
    p("A proxy sits between the application and the model provider. If all calls pass through it, a team can observe usage and latency without changing each caller’s model library. A local answer served from cache never reaches the proxy, so a model traffic report can show fewer events than the application handled.", "Proxy nằm giữa ứng dụng và nhà cung cấp model. Nếu mọi lời gọi đi qua đó, đội có thể quan sát mức dùng và độ trễ mà không cần sửa thư viện model của từng bên gọi. Câu trả lời lấy từ cache cục bộ không tới proxy nên báo cáo lưu lượng model có thể ít sự kiện hơn số ứng dụng xử lý."),
    p("An SDK is a library the application uses to record its own operations. It can see that a search returned no matching rules and that the assistant chose to stop before calling a model. The cost is that each service needs an integration, and someone has to keep those integrations working across upgrades.", "SDK là thư viện ứng dụng dùng để ghi thao tác của chính mình. Nó có thể thấy lượt tìm không có quy định phù hợp và trợ lý quyết định dừng trước khi gọi model. Đổi lại, từng dịch vụ cần tích hợp và phải có người giữ các tích hợp hoạt động qua những lần nâng cấp."),
    p("OpenTelemetry gives those services a common way to represent and export spans. A collector can receive the records, apply a filtering policy and forward them to a backend that stores and displays them. The GenAI conventions help agree on model operation fields, while the team still needs its own definitions for feature names and evaluation outcomes.", "OpenTelemetry cho các dịch vụ cách chung để biểu diễn và xuất span. Bộ thu (collector) có thể nhận bản ghi, áp chính sách lọc rồi chuyển đến hệ thống lưu và hiển thị. Quy ước GenAI giúp thống nhất trường thao tác model, còn đội vẫn cần định nghĩa riêng cho tên tính năng và kết quả đánh giá."),
    soDo(`A[Application spans] --> C[Collector] --> B[Trace store]
  A --> P[Proxy] --> M[Model provider]
  P --> C`, `A[Span ứng dụng] --> C[Bộ thu] --> B[Kho trace]
  A --> P[Proxy] --> M[Nhà cung cấp model]
  P --> C`),
    p("The three approaches can work together. In this design the proxy measures the provider round trip and the application measures the whole question. Give both a shared request reference and designate one authority for usage so the same tokens do not enter the ledger twice.", "Ba cách có thể phối hợp. Trong thiết kế này proxy đo vòng gọi nhà cung cấp còn ứng dụng đo cả câu hỏi. Bạn cho hai bên dùng chung tham chiếu yêu cầu và chỉ định một nguồn mức dùng chính để cùng số token không vào sổ hai lần."),
    h("Choose by the work of the next shift", "Chọn theo công việc của ca sau"),
    p("The following comparison is a reading exercise. The products and hosted services have not been run here, and their supported integrations can change. Treat each row as a question to answer during a trial with synthetic LabFlow data.", "Bảng so sánh sau dùng để đọc hiểu, chưa chạy các sản phẩm hay dịch vụ lưu trữ ở đây. Những tích hợp được hỗ trợ có thể thay đổi. Bạn xem mỗi dòng là một câu hỏi cần trả lời khi thử bằng dữ liệu LabFlow giả lập."),
    bang(
      [["Candidate", "Ứng viên"],["Starting point", "Điểm bắt đầu"],["Trial task", "Bài thử"]],
      [["Langfuse", "Langfuse"],["Trace review and prompt versions", "Duyệt trace và phiên bản prompt"],["Find a failed answer and the template used", "Tìm câu lỗi và mẫu đã dùng"]],
      [["Phoenix", "Phoenix"],["Trace inspection and evaluation", "Xem trace và đánh giá"],["Compare retrieval failures across two runs", "So lỗi truy xuất qua hai lượt"]],
      [["Helicone", "Helicone"],["Gateway and request analytics", "Gateway và phân tích yêu cầu"],["Find the route with the largest retry bill", "Tìm tuyến có phí thử lại cao nhất"]],
      [["OpenTelemetry GenAI", "OpenTelemetry GenAI"],["Shared instrumentation vocabulary", "Từ vựng chung cho đo đạc"],["Export a model span and preserve its parent", "Xuất span model và giữ quan hệ cha"]],
    ),
    p("Ask the person who will use the tool to perform the trial. A reviewer might need to attach a human verdict to an answer, whereas the platform engineer needs to search by deployment revision. A polished trace tree can save little time if neither person can find the right request from the reference available to them.", "Bạn nhờ chính người sẽ dùng công cụ thực hiện bài thử. Người duyệt có thể cần gắn kết luận của người vào câu trả lời, còn kỹ sư nền tảng cần tìm theo phiên bản triển khai. Cây trace đẹp có thể tiết kiệm rất ít thời gian nếu cả hai đều không tìm được yêu cầu từ mã mình đang có."),
    h("Who looks after the storage?", "Ai chăm sóc kho lưu?"),
    p("Self-hosting gives the team control over where records live and how the network reaches them. It also leaves somebody responsible for upgrades, backups and restoring the service when the disk fills. A useful trial includes the time it takes the on-call engineer to recover one day of data from a backup.", "Tự host cho đội quyền kiểm soát nơi lưu bản ghi và đường mạng truy cập. Đồng thời phải có người phụ trách nâng cấp, sao lưu và khôi phục dịch vụ khi đầy đĩa. Một bài thử hữu ích đo cả thời gian người trực cần để phục hồi một ngày dữ liệu từ bản sao."),
    p("With a managed service, ask where records go, who can access them and how deletion works across exports and backups. Check whether the supported retention and access controls match the project’s requirements. A team can send only sanitized metadata if the review workflow can operate without raw text.", "Với dịch vụ được quản lý, bạn hỏi bản ghi đi đâu, ai truy cập được và việc xoá diễn ra thế nào trên bản xuất và sao lưu. Hãy kiểm thời hạn lưu và quyền truy cập có đáp ứng yêu cầu dự án không. Đội có thể chỉ gửi thông tin mô tả đã làm sạch nếu quy trình duyệt chạy được khi thiếu văn bản thô."),
    h("Can we leave with our evidence?", "Có thể chuyển đi cùng bằng chứng không?"),
    p("Keep an application-owned record of the request reference, the resolved versions, the outcome and any review decision. Define which fields must survive export and which may safely be dropped. A format that preserves span timing may still lose feedback attached through a vendor-specific interface.", "Bạn giữ bản ghi do ứng dụng quản lý gồm mã tham chiếu, phiên bản đã phân giải, kết quả và quyết định duyệt nếu có. Xác định trường nào phải còn sau khi xuất và trường nào bỏ được. Định dạng giữ được thời gian span vẫn có thể làm mất phản hồi gắn qua giao diện riêng của nhà cung cấp."),
    loi("The team adopts a common tracing standard and assumes every dashboard and evaluation will transfer automatically. On migration day the new store has all the spans but no reviewer decisions. Test a round trip with a scored answer before committing to the workflow.", "Đội dùng chuẩn tracing chung rồi nghĩ mọi bảng theo dõi và đánh giá sẽ tự chuyển được. Đến ngày đổi kho, nơi mới có đủ span nhưng mất quyết định người duyệt. Bạn thử xuất rồi nhập lại một câu đã chấm trước khi chốt quy trình."),
    p("Run the old and new views side by side for one controlled batch. Compare the number of unique requests with the application count, then match parent relationships and usage totals. A difference in counts can come from sampling, so agree on the same sampling rule for the trial.", "Bạn chạy hai góc nhìn cũ và mới cạnh nhau cho một lô có kiểm soát. So số yêu cầu riêng biệt với số ứng dụng ghi nhận, rồi đối chiếu quan hệ cha và tổng mức dùng. Số đếm có thể lệch do lấy mẫu nên cần thống nhất cùng quy tắc trong lần thử."),
    h("A test with the recording service disconnected", "Thử khi dịch vụ ghi mất kết nối"),
    p("In the trial environment, temporarily stop the receiver and send a small batch of fictional questions. Check that the assistant can still complete the approved operations and that the recording library has a bounded buffer. When the receiver comes back, count recovered records and report losses separately from the answers that failed.", "Trong môi trường thử, bạn tạm dừng bộ nhận rồi gửi lô nhỏ câu hỏi giả lập. Kiểm trợ lý còn hoàn tất được các thao tác được phép và thư viện ghi có bộ đệm giới hạn. Khi bộ nhận trở lại, đếm bản ghi phục hồi rồi báo phần mất riêng với câu trả lời lỗi."),
    p("This experiment also gives you a practical way to compare operational costs. One product might require less integration work but leave the team maintaining a large queue, while another may require more work at the application boundary. Include the time to diagnose one dropped batch in the decision alongside the ongoing storage cost.", "Thử nghiệm này còn cho bạn cách so chi phí vận hành thực tế. Một sản phẩm có thể ít việc tích hợp nhưng đội phải duy trì hàng đợi lớn, còn sản phẩm khác cần nhiều việc ở ranh giới ứng dụng. Bạn tính cả thời gian tìm nguyên nhân mất một lô dữ liệu cùng chi phí lưu trữ thường xuyên khi quyết định."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Create three simulated requests in Python. The first is served from cache, the second makes one provider call and the third makes two calls after one retry. Give each request a root span and each provider call its own child.", "Tạo ba yêu cầu giả lập bằng Python. Yêu cầu đầu lấy cache, yêu cầu thứ hai gọi nhà cung cấp một lần và yêu cầu thứ ba gọi hai lần do thử lại. Mỗi yêu cầu có span gốc, mỗi lời gọi có span con riêng."],
    ["Attach a human verdict of wrong to the third root. Simulate a proxy view containing only provider calls and an export that preserves every span but drops the verdict field. Print distinct request counts for the application and proxy.", "Gắn kết luận sai của người duyệt vào gốc thứ ba. Mô phỏng góc nhìn proxy chỉ chứa lời gọi nhà cung cấp và bản xuất giữ mọi span nhưng bỏ trường kết luận. In số yêu cầu riêng biệt ở ứng dụng và proxy."],
    ["Compare the source with the export by span identifier and report which verdicts were lost. Repeat after preserving the verdict field and decide whether your migration check would now accept the batch.", "So nguồn với bản xuất theo mã span và báo kết luận nào bị mất. Lặp lại sau khi giữ trường kết luận rồi quyết định phép kiểm chuyển kho có chấp nhận lô này không."],
  ],
  giai: [
    chay(`rows = [
    ("r1", "q1", None, None),
    ("r2", "q2", None, None),
    ("a", "q2", "r2", None),
    ("r3", "q3", None, "wrong"),
    ("b", "q3", "r3", None),
    ("c", "q3", "r3", None),
]
proxy = [row for row in rows if row[2] is not None]
for name, view in [("app", rows), ("proxy", proxy)]:
    print(name, len(view), len({row[1] for row in view}))
for keep in (False, True):
    exported = {r[0]: r if keep else r[:3] for r in rows}
    lost = [r[0] for r in rows if r[3] and exported[r[0]][3:] != r[3:]]
    print("export", len(exported), "lost", lost)`, `app 6 3
proxy 3 2
export 6 lost ['r3']
export 6 lost []`, 'python'),
    p("The rows carry a request reference and a parent identifier. The proxy selects children because only those operations reach the provider in this fixture. Counting distinct references reveals two questions behind the three calls, while the application saw three questions in total.", "Các dòng mang mã yêu cầu và mã cha. Proxy chọn span con vì trong ca mẫu này chỉ những thao tác ấy đến nhà cung cấp. Đếm mã riêng biệt cho thấy hai câu hỏi sau ba lời gọi, còn ứng dụng thấy tổng cộng ba câu."),
    p("The export loop removes just the verdict, so counting spans would miss the problem. The final comparison detects the missing review on the third root. This simulation tests the data contract and makes no claim about a particular product’s export format.", "Vòng xuất chỉ bỏ kết luận nên đếm span sẽ bỏ sót vấn đề. Phép so cuối phát hiện mất đánh giá ở gốc thứ ba. Mô phỏng này kiểm thoả thuận dữ liệu, còn định dạng xuất của từng sản phẩm cần được kiểm riêng."),
  ],
  tuKiem: [
    [
      ["Why can a proxy miss a successful request?", "Vì sao proxy có thể bỏ sót yêu cầu thành công?"],
      ["The application may answer locally from cache. That request never crosses the provider boundary.", "Ứng dụng có thể trả lời tại chỗ từ cache. Yêu cầu ấy không đi qua ranh giới nhà cung cấp."],
    ],
    [
      ["What does a collector contribute?", "Bộ thu đóng góp gì?"],
      ["It receives telemetry and can apply shared processing before export. This lets several services use the same routing policy.", "Nó nhận dữ liệu đo và có thể xử lý chung trước khi xuất. Nhiều dịch vụ nhờ vậy dùng được cùng chính sách định tuyến."],
    ],
    [
      ["Why keep a separate source of billing events?", "Vì sao giữ nguồn sự kiện tính phí riêng?"],
      ["Tracing may sample or drop records. A complete billing ledger needs reliable delivery and reconciliation.", "Tracing có thể lấy mẫu hoặc bỏ bản ghi. Sổ tính phí đầy đủ cần chuyển dữ liệu tin cậy và đối soát."],
    ],
    [
      ["What should a migration test preserve?", "Phép kiểm chuyển kho cần giữ gì?"],
      ["Check the relationships and decisions your team actually uses. A matching row count cannot establish that those fields survived.", "Bạn kiểm các quan hệ và quyết định đội thực dùng. Số dòng khớp chưa chứng minh các trường đó còn nguyên."],
    ],
  ],
  phongVan: [
    [
      ["Which tool would you start with?", "Bạn bắt đầu với công cụ nào?"],
      ["“I’d ask the on-call engineer to show me the last investigation that took too long. If it was a missing tool result, I’d start by instrumenting the application and testing a trace viewer on that exact case.”", "“Em nhờ người trực chỉ lần điều tra gần nhất mất quá nhiều thời gian. Nếu kẹt ở kết quả công cụ bị thiếu, em bắt đầu đo trong ứng dụng và thử trình xem trace đúng ca đó.”"],
    ],
    [
      ["How would you reduce vendor dependence?", "Bạn giảm lệ thuộc nhà cung cấp thế nào?"],
      ["“I’d own the identifiers and the review data, then test an export into a second store. I’d document any feature we can only recover by rebuilding it.”", "“Em giữ quyền quản lý mã định danh và dữ liệu duyệt rồi thử xuất sang kho thứ hai. Em ghi rõ tính năng nào phải dựng lại mới khôi phục được.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-10-1-owasp-llm', ["10.1 — OWASP Top 10 for LLM Applications as a production checklist", "10.1 — OWASP Top 10 cho ứng dụng LLM như checklist production"]),
  lien: [
    link('ai-agents', 'agt-8-3-tracing', ["8.3 — Tracing a multi-step agent run", "8.3 — Trace một lượt chạy agent nhiều bước"]),
    link('observability-monitoring', 'obs-4-3-histogram', ["4.3 — Histograms: a percentile for 104 bytes", "4.3 — Histogram: một phân vị với giá 104 byte"]),
  ],
});
