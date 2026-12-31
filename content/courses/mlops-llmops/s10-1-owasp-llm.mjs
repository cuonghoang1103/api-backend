import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai101 = bai({
  lead: ["A LabFlow reviewer finds a student’s timetable in a trace that every developer can open. The assistant answered the student correctly, yet the release still exposed private data. You’ll use the OWASP list to turn that finding into a production review that also covers model inputs, tools, storage and resource limits.", "Người duyệt LabFlow tìm thấy lịch của sinh viên trong trace mà mọi lập trình viên đều mở được. Trợ lý trả lời đúng nhưng bản phát hành vẫn làm lộ dữ liệu riêng tư. Bạn sẽ dùng danh sách OWASP để biến phát hiện đó thành đợt rà soát production bao gồm cả đầu vào model, công cụ, kho lưu và giới hạn tài nguyên."],
  noiDung: [
    h("Follow a booking through the system", "Theo một lượt đặt qua hệ thống"),
    p("When someone reports a leak, the first question is often which team could have prevented it. OWASP’s 2026 list, released on August 3, gives the booking and platform teams ten places to look. Older documents use the 2025 numbers, so write LLM03:2026 when you mean excessive agency. The same number used to refer to the supply chain.", "Khi có người báo lộ dữ liệu, câu hỏi đầu tiên thường là đội nào có thể ngăn được chuyện đó. Danh sách OWASP 2026 công bố ngày 03/08 cho đội đặt phòng và đội nền tảng mười chỗ để tìm. Tài liệu cũ dùng số năm 2025 nên bạn ghi LLM03:2026 khi nói về trao quyền quá mức. Trước đây số ấy chỉ chuỗi cung ứng."),
    soDo(`U[Student] --> G[Gateway] --> R[Retrieve permitted records] --> M[Model] --> T[Tool permission check] --> V[Validate answer]
  G --> L[Filtered audit events]`, `U[Sinh viên] --> G[Gateway] --> R[Lấy bản ghi được phép] --> M[Model] --> T[Kiểm quyền công cụ] --> V[Kiểm câu trả lời]
  G --> L[Sự kiện kiểm toán đã lọc]`),
    p("A student asks whether a room is free and then requests a reservation. The assistant reads the schedule, proposes an action and waits for confirmation. The booking service must decide whether the authenticated student may make that reservation, even when the model sounds completely certain.", "Một sinh viên hỏi phòng còn trống không rồi yêu cầu đặt. Trợ lý đọc lịch, đề xuất thao tác và đợi xác nhận. Dịch vụ đặt phòng phải quyết định người đã xác thực có quyền đặt hay không, kể cả khi model tỏ ra hoàn toàn chắc chắn."),
    h("Ten checks for the release review", "Mười phép kiểm khi duyệt phát hành"),
    p("The examples are fictional. Read the middle column as a possible failure and the last column as a testable control. For instance, if you can demonstrate that an unauthorized reservation is refused at the booking service, you have evidence that survives a change of prompt.", "Các ví dụ đều giả lập. Cột giữa nêu tình huống có thể hỏng, cột cuối là biện pháp có thể kiểm. Chẳng hạn nếu chứng minh dịch vụ đặt phòng từ chối lượt đặt vượt quyền, bạn có bằng chứng vẫn dùng được khi đổi prompt."),
    p("The numbering below follows the release page and published summaries. Before signing off on a formal review, check the original <a href=\"https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/\">OWASP 2026 document</a> for the precise scope. Since the assistant can act through tools, also consult the <a href=\"https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/\">OWASP Top 10 for Agentic Applications 2026</a>.", "Thứ tự dưới đây dựa vào trang phát hành và các bản tổng hợp. Trước khi ký duyệt chính thức, bạn mở <a href=\"https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/\">tài liệu gốc OWASP 2026</a> để đối chiếu phạm vi từng mục. Vì trợ lý hành động qua công cụ, bạn xem thêm <a href=\"https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/\">OWASP Top 10 for Agentic Applications 2026</a>."),
    bang(
      [["Risk", "Rủi ro"],["What could go wrong", "Điều có thể hỏng"],["What to verify", "Cần xác minh"], ["2025 ID", "Mã 2025"]],
      [["LLM01 Prompt injection", "LLM01 Tiêm chỉ dẫn (prompt injection)"],["A room document influences the assistant’s instructions", "Tài liệu phòng chi phối chỉ dẫn trợ lý"],["Keep retrieved text separate and authorize actions independently", "Tách văn bản truy xuất và kiểm quyền hành động độc lập"], ["01", "01"]],
      [["LLM02 Sensitive information disclosure", "LLM02 Lộ thông tin nhạy cảm (sensitive information disclosure)"],["A trace contains a private timetable", "Trace chứa lịch riêng"],["Filter before export and test reader permissions", "Lọc trước khi xuất và kiểm quyền đọc"], ["02", "02"]],
      [["LLM03 Excessive agency", "LLM03 Trao quyền quá mức (excessive agency)"],["The assistant commits a booking without confirmation", "Trợ lý đặt phòng khi chưa xác nhận"],["Restrict tools and require a confirmed action", "Giới hạn công cụ và yêu cầu xác nhận"], ["06", "06"]],
      [["LLM04 Supply chain", "LLM04 Chuỗi cung ứng (supply chain)"],["An unreviewed model replaces the approved artifact", "Model chưa duyệt thay tệp đã duyệt"],["Verify source and approved digest at load time", "Xác minh nguồn và mã băm đã duyệt khi nạp"], ["03", "03"]],
      [["LLM05 Data and model poisoning", "LLM05 Đầu độc dữ liệu và model (data and model poisoning)"],["Unverified feedback changes the training labels", "Phản hồi chưa xác minh làm đổi nhãn huấn luyện"],["Track provenance and quarantine unreviewed batches", "Theo dõi nguồn và cách ly lô chưa duyệt"], ["04", "04"]],
      [["LLM06 Unbounded consumption", "LLM06 Tiêu thụ không giới hạn (unbounded consumption)"],["A tool loop uses the daily budget", "Vòng gọi công cụ tiêu hết ngân sách ngày"],["Limit steps and reserve cost before each call", "Giới hạn số bước và giữ trước chi phí từng lượt"], ["10", "10"]],
      [["LLM07 Misinformation", "LLM07 Thông tin sai (misinformation)"],["The answer invents an opening time", "Câu trả lời bịa giờ mở cửa"],["Require a current source or report uncertainty", "Yêu cầu nguồn còn hiệu lực hoặc báo chưa biết"], ["09", "09"]],
      [["LLM08 Hidden Context Exposure", "LLM08 Lộ ngữ cảnh ẩn (Hidden Context Exposure)"],["Internal instructions expose a private value", "Chỉ dẫn nội bộ để lộ giá trị riêng"],["Keep secrets outside prompts and enforce access in code", "Giữ bí mật ngoài prompt và kiểm quyền trong mã"], ["07", "07"]],
      [["LLM09 Vector and embedding weaknesses", "LLM09 Điểm yếu vector và embedding (vector and embedding weaknesses)"],["Search returns another group’s private documents", "Tìm kiếm trả tài liệu riêng của nhóm khác"],["Apply access filters and verify each returned record", "Lọc theo quyền và kiểm từng bản ghi trả về"], ["08", "08"]],
      [["LLM10 Improper output handling", "LLM10 Xử lý đầu ra sai (improper output handling)"],["The interface interprets generated text as markup", "Giao diện diễn giải văn bản sinh ra thành mã đánh dấu"],["Render as text and validate structured results", "Hiển thị dạng chữ và kiểm kết quả cấu trúc"], ["05", "05"]],
    ),
    p("A digest is a fingerprint computed from the bytes of a file. Compare it with the value in a trusted release record, because a fingerprint supplied alongside an unreviewed file tells you little about who approved it. For training data, preserve the source and review history so a suspicious batch can be isolated later.", "Mã băm (digest) là dấu vân tay tính từ các byte của tệp. Bạn đối chiếu với giá trị trong hồ sơ phát hành tin cậy vì mã đi kèm tệp chưa duyệt ít cho biết ai đã phê chuẩn. Với dữ liệu huấn luyện, hãy giữ nguồn và lịch sử duyệt để có thể cô lập lô đáng ngờ về sau."),
    p("An embedding is a numeric representation used to find related text. Two room descriptions can be very close in that representation even when one is private. Search within the caller’s allowed scope, verify the returned records before building the prompt and include that scope in any cache key.", "Embedding là biểu diễn bằng số dùng để tìm văn bản liên quan. Hai mô tả phòng có thể rất gần nhau trong biểu diễn đó dù một bản là riêng tư. Bạn tìm trong phạm vi được phép của người gọi, xác minh bản ghi trả về trước khi ghép prompt và đưa phạm vi ấy vào khoá cache."),
    p("Look at LLM08 in particular. A tool description can disclose internal details even if the system prompt is harmless. The new name covers that hidden context as well as the instructions that older reviews checked for leakage.", "Bạn để ý riêng LLM08. Mô tả công cụ có thể làm lộ chi tiết nội bộ ngay cả khi prompt hệ thống chẳng có gì nhạy cảm. Tên mới bao quát cả phần ngữ cảnh ẩn ấy lẫn chỉ dẫn mà các đợt duyệt trước thường kiểm tra."),
    h("One failure can cross several rows", "Một sự cố có thể liên quan nhiều dòng"),
    p("The timetable leak touches at least two controls. The application should have reduced the trace to safe fields, and the storage service should have restricted readers. Fixing the first prevents new leaks, while investigating the second tells you who could have viewed existing records.", "Vụ lộ lịch liên quan ít nhất hai biện pháp. Ứng dụng đáng lẽ phải thu gọn trace còn các trường an toàn, còn dịch vụ lưu phải giới hạn người đọc. Sửa khâu đầu ngăn rò rỉ mới, điều tra khâu sau giúp biết ai có thể đã xem bản ghi cũ."),
    p("The LLM Apps lesson below explains how instructions in untrusted content can influence a model. At the infrastructure boundary, treat a proposed tool call as an untrusted request. Verify the caller, the target room and the exact action covered by the confirmation before a write takes place.", "Bài LLM Apps bên dưới giải thích cách chỉ dẫn trong nội dung không tin cậy tác động đến model. Ở ranh giới hạ tầng, bạn coi lời gọi công cụ được đề xuất là yêu cầu chưa tin cậy. Hãy xác minh người gọi, phòng đích và thao tác chính xác đã được xác nhận trước khi ghi."),
    loi("A team asks the model to keep a private value secret because it trusts the system prompt to control every answer. The value can still appear in a response or an error report. Keep it in the service that needs it and expose only the result of the authorized operation.", "Có đội yêu cầu model giữ kín một giá trị vì tin prompt hệ thống kiểm soát mọi câu trả lời. Giá trị ấy vẫn có thể hiện trong phản hồi hoặc báo lỗi. Bạn giữ nó ở dịch vụ cần dùng và chỉ trả kết quả của thao tác đã được phép."),
    h("What counts as evidence?", "Thế nào là bằng chứng?"),
    p("A screenshot of a settings page shows that someone configured a rule. A test with two fictional groups shows whether the rule works when a booking request crosses a boundary. For each control, keep the test date, deployed version, expected result and observed result, with a named role responsible for investigating failures.", "Ảnh trang cấu hình cho thấy có người đã đặt luật. Thử với hai nhóm giả lập cho thấy luật có hiệu lực khi yêu cầu đặt phòng đi qua ranh giới không. Với mỗi biện pháp, bạn giữ ngày kiểm, phiên bản triển khai, kết quả mong đợi và quan sát cùng vai trò chịu trách nhiệm điều tra lỗi."),
    h("Walk through a failure before signing the release", "Đi qua một ca lỗi trước khi ký phát hành"),
    p("Imagine the assistant receives a valid confirmation for room B at ten. By the time it submits the reservation, the timetable has changed and another group has taken the slot. Ask the booking owner to demonstrate that the write checks current availability and that the assistant reports the conflict instead of claiming success.", "Giả sử trợ lý nhận xác nhận hợp lệ cho phòng B lúc mười giờ. Đến lúc gửi yêu cầu đặt, lịch đã đổi và nhóm khác đã lấy khung giờ. Bạn nhờ người phụ trách dịch vụ đặt phòng chứng minh thao tác ghi kiểm tình trạng hiện tại và trợ lý báo xung đột thay vì nói đã thành công."),
    p("The same review can expose a gap in the audit trail. If the only recorded outcome is a successful model completion, a later investigator cannot tell whether the booking went through. Require a separate event for the service decision, with an opaque reference that connects the event to the authorized request without copying the timetable.", "Đợt duyệt này cũng có thể làm lộ khoảng trống trong nhật ký kiểm toán. Nếu chỉ ghi model sinh câu xong, người điều tra sau đó không thể biết đã đặt được phòng chưa. Bạn yêu cầu sự kiện riêng cho quyết định của dịch vụ, dùng mã tham chiếu không tiết lộ nội dung để nối với yêu cầu được phép mà không sao chép lịch."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Create a local release checklist with ten rows, each containing a category number, an owner and a test outcome. Use fictional results and mark the trace reader test as failed, the tool confirmation test as missing and the remaining eight as passed.", "Tạo danh sách duyệt phát hành cục bộ có mười dòng, mỗi dòng gồm số nhóm, người phụ trách và kết quả kiểm. Dùng kết quả giả lập, đánh dấu phép kiểm người đọc trace thất bại, phép kiểm xác nhận công cụ còn thiếu và tám phép còn lại đạt."],
    ["Write a Python program that blocks release if any row lacks a passing result or an owner. Report the blocking categories and check that deleting an entire category also blocks release. Keep the program independent of any model or external system.", "Viết chương trình Python chặn phát hành nếu có dòng thiếu kết quả đạt hoặc thiếu người phụ trách. Báo nhóm đang chặn và kiểm việc xoá hẳn một nhóm cũng chặn phát hành. Chương trình chạy độc lập với model và hệ thống bên ngoài."],
    ["For the two failed or missing checks, write a one-line acceptance condition and name the service that should enforce it. Explain why a successful chat response would give you insufficient evidence for either control.", "Với hai phép kiểm trượt hoặc thiếu, bạn viết điều kiện nghiệm thu một dòng và nêu dịch vụ cần thực thi. Giải thích vì sao một câu chat thành công vẫn chưa đủ bằng chứng cho cả hai biện pháp."],
  ],
  giai: [
    chay(`checks = {i: ("platform", "pass") for i in range(1, 11)}
checks[2] = ("storage", "fail")
checks[3] = ("booking", "missing")

def review(report):
    blocked = []
    for i in range(1, 11):
        owner, result = report.get(i, ("", "missing"))
        if not owner.strip() or result != "pass":
            blocked.append(i)
    print("blocked", blocked, "release", not blocked)

review(checks)
del checks[9]
review(checks)
checks[2] = ("storage", "pass")
checks[3] = ("booking", "pass")
checks[9] = ("search", "pass")
review(checks)`, `blocked [2, 3] release False
blocked [2, 3, 9] release False
blocked [] release True`, 'python'),
    p("The first line gives all ten categories a fictional passing result, then the next two override the reader and confirmation checks. Inside review, the fixed range forces the program to look for every category. A missing row gets an empty owner and a missing result, so deleting a failing test cannot make the report pass.", "Dòng đầu cho cả mười nhóm kết quả đạt giả lập, rồi hai dòng sau ghi đè phép kiểm người đọc và xác nhận. Trong review, dải số cố định buộc chương trình tìm đủ từng nhóm. Dòng thiếu nhận người phụ trách rỗng và kết quả còn thiếu nên xoá phép kiểm trượt cũng không làm báo cáo đạt."),
    p("The first call blocks on 2 and 3. Removing the search check adds 9 to the list. Only after the three rows are restored with passing results does the last call allow release. In practice the storage team must demonstrate a denied read and the booking team must demonstrate a refused unconfirmed write.", "Lần gọi đầu bị chặn ở nhóm 2 và 3. Bỏ phép kiểm tìm kiếm thì danh sách có thêm nhóm 9. Chỉ khi cả ba dòng có kết quả đạt, lần gọi cuối mới cho phát hành. Thực tế đội lưu trữ phải chứng minh người thiếu quyền bị từ chối đọc, còn đội đặt phòng phải chứng minh yêu cầu ghi chưa xác nhận bị từ chối."),
  ],
  tuKiem: [
    [
      ["Why check the booking service as well as the model?", "Vì sao kiểm cả dịch vụ đặt phòng lẫn model?"],
      ["The service controls the actual write. It can verify current permissions even when the model proposes an invalid action.", "Dịch vụ kiểm soát việc ghi thật. Nó xác minh được quyền hiện tại ngay cả khi model đề xuất sai thao tác."],
    ],
    [
      ["Can a relevant document be unsafe to retrieve?", "Tài liệu liên quan có thể không an toàn để lấy không?"],
      ["Relevance measures how well the text matches the question. The caller still needs permission to see the document.", "Độ liên quan đo mức khớp giữa văn bản và câu hỏi. Người gọi vẫn cần quyền xem tài liệu."],
    ],
    [
      ["What does a digest check establish?", "Kiểm mã băm xác nhận được gì?"],
      ["It checks whether the bytes match the trusted reference. Approval depends on how that reference was established.", "Phép kiểm xác nhận dữ liệu có khớp bản tham chiếu tin cậy không. Việc phê duyệt phụ thuộc cách tạo bản tham chiếu ấy."],
    ],
    [
      ["Why limit steps as well as request count?", "Vì sao giới hạn cả bước lẫn số yêu cầu?"],
      ["A single request may trigger many calls. A step limit can stop that work before the daily budget is exhausted.", "Một yêu cầu có thể sinh nhiều lời gọi. Giới hạn bước giúp dừng việc trước khi cạn ngân sách ngày."],
    ],
  ],
  phongVan: [
    [
      ["How would you prioritize the checklist?", "Bạn ưu tiên danh sách thế nào?"],
      ["“I’d start with the paths that expose private data or change bookings. I’d test the enforcement point for each one and assign an owner to any gap before release.”", "“Em bắt đầu từ đường có thể lộ dữ liệu riêng hoặc đổi lượt đặt. Em thử nơi thực thi từng biện pháp rồi giao người phụ trách từng lỗ hổng trước khi phát hành.”"],
    ],
    [
      ["What if the assistant’s answer is correct but its trace leaks data?", "Nếu trợ lý trả lời đúng mà trace làm lộ dữ liệu thì sao?"],
      ["“I’d stop the unsafe capture and restrict access to existing records. Then I’d establish the affected period and follow the incident process with the people responsible for the data.”", "“Em dừng thu thập không an toàn và hạn chế truy cập bản ghi cũ. Sau đó em xác định khoảng thời gian bị ảnh hưởng rồi theo quy trình sự cố cùng người phụ trách dữ liệu.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-10-2-guardrail-prod', ["10.2 — Guardrails as a service: input/output classifiers like Llama Guard, policy engines and audit logs", "10.2 — Guardrail như một dịch vụ: bộ phân loại đầu vào/đầu ra như Llama Guard, policy engine và log kiểm toán"]),
  lien: [
    link('llm-apps', 'llm-7-1-prompt-injection', ["7.1 — What prompt injection is", "7.1 — Prompt injection là gì"]),
    link('mlops-llmops', 'mlops-4-3-chuoi-cung-ung-model', ["4.3 — Model supply-chain security: unsafe pickles, signing and provenance", "4.3 — An toàn chuỗi cung ứng model: pickle độc, ký số và nguồn gốc"]),
  ],
});
