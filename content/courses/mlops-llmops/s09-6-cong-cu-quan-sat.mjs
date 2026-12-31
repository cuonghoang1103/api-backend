import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

const lesson96 = bai({
  lead: ["LabFlow’s on-call engineer can find a slow model call in one dashboard, while the reviewer needs another system to see which answer failed. A third system holds the provider bill. Before buying another tool, you’ll follow a single question through three ways of collecting evidence and test what survives a change of backend.", "Người trực LabFlow tìm thấy lời gọi model chậm trên một bảng theo dõi, còn người duyệt phải mở hệ thống khác để xem câu nào sai. Hoá đơn nhà cung cấp lại nằm ở nơi thứ ba. Trước khi mua thêm công cụ, bạn sẽ lần theo một câu hỏi qua ba cách thu thập bằng chứng và kiểm dữ liệu nào còn nguyên khi đổi nơi lưu."],
  noiDung: [
    h("Where can a recorder see the question?", "Bộ ghi nhìn thấy câu hỏi ở đâu?"),
    p("Suppose the team wants to know how often the model provider made LabFlow wait. A proxy can answer that question by timing each call as it passes from the application to the provider. If the assistant answers from its local cache, the proxy sees nothing, so it cannot tell you how long every student waited.", "Giả sử đội muốn biết bao nhiêu lần nhà cung cấp model khiến LabFlow phải đợi. Proxy nằm giữa ứng dụng và nhà cung cấp nên đo được từng lượt gọi đi qua. Nếu trợ lý trả lời từ cache cục bộ thì proxy chẳng thấy gì, vì vậy bạn không thể dùng nó để tính thời gian chờ của mọi sinh viên."),
    p("To catch that missing request, put a recording library, or SDK, inside the application. It can also tell you when the search returned no room rules and the assistant stopped before calling a model. For a team that only needs provider usage, maintaining an integration in every service may be more work than the report warrants.", "Muốn thấy yêu cầu còn thiếu ấy, bạn đặt thư viện ghi đo (SDK) ngay trong ứng dụng. Nó còn cho biết lúc tìm không ra quy định phòng và trợ lý dừng trước khi gọi model. Nếu đội chỉ cần mức dùng phía nhà cung cấp thì duy trì tích hợp trong từng dịch vụ có thể tốn công hơn giá trị báo cáo mang lại."),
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
      [["Candidate", "Ứng viên"],["Starting point", "Điểm bắt đầu"],["Trial task", "Bài thử"], ["Ownership or license", "Chủ sở hữu hoặc giấy phép"]],
      [["Langfuse", "Langfuse"],["Trace review and prompt versions", "Duyệt trace và phiên bản prompt"],["Find a failed answer and the template used", "Tìm câu lỗi và mẫu đã dùng"], ["ClickHouse, MIT except ee", "ClickHouse, MIT trừ ee"]],
      [["Phoenix", "Phoenix"],["Trace inspection and evaluation", "Xem trace và đánh giá"],["Compare retrieval failures across two runs", "So lỗi truy xuất qua hai lượt"], ["Elastic License 2.0", "Elastic License 2.0"]],
      [["LiteLLM", "LiteLLM"],["Gateway and request analytics", "Gateway và phân tích yêu cầu"],["Find the route with the largest retry bill", "Tìm tuyến có phí thử lại cao nhất"], ["Check the chosen edition", "Kiểm bản định dùng"]],
      [["OpenTelemetry GenAI", "OpenTelemetry GenAI"],["Shared instrumentation vocabulary", "Từ vựng chung cho đo đạc"],["Export a model span and preserve its parent", "Xuất span model và giữ quan hệ cha"], ["OpenTelemetry project", "Dự án OpenTelemetry"]],
    ),
    p("Ask the person who will use the tool to perform the trial. A reviewer might need to attach a human verdict to an answer, whereas the platform engineer needs to search by deployment revision. A polished trace tree can save little time if neither person can find the right request from the reference available to them.", "Bạn nhờ chính người sẽ dùng công cụ thực hiện bài thử. Người duyệt có thể cần gắn kết luận của người vào câu trả lời, còn kỹ sư nền tảng cần tìm theo phiên bản triển khai. Cây trace đẹp có thể tiết kiệm rất ít thời gian nếu cả hai đều không tìm được yêu cầu từ mã mình đang có."),
    p("Helicone illustrates the proxy approach, but I would leave it off a new project’s shortlist. Mintlify acquired it on March 3, 2026 and put it into maintenance mode, fixing bugs and helping customers migrate. Its homepage now names Experiential Labs as the owner after a second change in 2026. Check the homepage for any new plans before relying on a roadmap.", "Helicone minh hoạ cách dùng proxy nhưng với dự án mới mình sẽ bỏ nó khỏi danh sách chọn. Mintlify mua công cụ này ngày 03/03/2026 rồi chuyển sang chế độ bảo trì, chỉ vá lỗi và giúp khách chuyển đi. Sau lần đổi chủ thứ hai trong năm 2026, trang chủ ghi chủ sở hữu là Experiential Labs. Bạn mở trang chủ xem kế hoạch mới đã được công bố chưa trước khi dựa vào lộ trình sản phẩm."),
    p("If LabFlow wants to run the tool for other organizations, the license matters as much as the installation cost. Langfuse has belonged to ClickHouse since January 2026 and uses MIT outside its <code>ee</code> directory. Phoenix uses Elastic License 2.0, which permits free self-hosting but restricts resale as a managed service. That license falls outside the OSI definition of open source.", "Nếu LabFlow muốn vận hành công cụ cho tổ chức khác, giấy phép quan trọng chẳng kém chi phí cài đặt. Langfuse thuộc ClickHouse từ tháng 1/2026 và dùng MIT ngoài thư mục <code>ee</code>. Phoenix dùng Elastic License 2.0, cho tự host miễn phí nhưng hạn chế bán lại dưới dạng dịch vụ được quản lý. Giấy phép này nằm ngoài định nghĩa mã nguồn mở của OSI."),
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
    p("Read each row as a span ID followed by a request ID, a parent and a verdict. The three roots represent questions, and the three children represent provider calls. Selecting only children gives the proxy three rows but just two distinct requests because the first answer came from cache.", "Bạn đọc mỗi dòng theo thứ tự mã span, mã yêu cầu, cha rồi kết luận. Ba gốc là ba câu hỏi, ba span con là ba lời gọi nhà cung cấp. Chỉ lấy span con thì proxy có ba dòng nhưng chỉ hai yêu cầu riêng biệt vì câu đầu lấy từ cache."),
    p("The last loop exports the same six spans twice, first keeping only the first three fields and then keeping the entire row. Looking up each reviewed span by ID reveals that the first export lost the verdict for r3. This is a test of a fictional export format, so repeat it with the actual product before relying on a migration.", "Vòng cuối xuất cùng sáu span hai lần, ban đầu chỉ giữ ba trường đầu rồi giữ cả dòng. Tra từng span đã duyệt theo mã cho thấy lần xuất đầu làm mất kết luận của r3. Đây là định dạng giả lập nên bạn cần lặp phép kiểm với sản phẩm thật trước khi chuyển kho."),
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

export const bai96 = (lesson) => lesson96({
   ...lesson,
   title: lesson.title.replaceAll('Helicone', 'LiteLLM'),
 });
