import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai105 = bai({
  lead: ["The team removes the question text from LabFlow traces. A week later, a support engineer finds a student’s name in a tool argument and the same name in an exception message. You’ll follow a record from the first write to the last copy, decide what can be kept and test whether a reader can see more than their job requires.", "Đội đã bỏ văn bản câu hỏi khỏi trace LabFlow. Một tuần sau, kỹ sư hỗ trợ thấy tên sinh viên trong tham số công cụ và cả trong thông báo ngoại lệ. Bạn sẽ lần theo bản ghi từ lần ghi đầu đến bản sao cuối, quyết định giữ gì và thử xem người đọc có thấy nhiều hơn nhu cầu công việc không."],
  noiDung: [
    h("The first write is earlier than you think", "Lần ghi đầu đến sớm hơn bạn tưởng"),
    p("A student asks the assistant to find a booking and includes a contact address. The retrieval step brings back a reservation, and the model repeats part of it in the answer. Even if the application hides the question in its own dashboard, an automatic integration may have recorded the input before the application got a chance to filter it.", "Một sinh viên nhờ trợ lý tìm lượt đặt và kèm địa chỉ liên hệ. Bước truy xuất lấy về thông tin đặt phòng, model lặp một phần trong câu trả lời. Dù ứng dụng đã ẩn câu hỏi trên bảng theo dõi, tích hợp tự động có thể ghi đầu vào trước khi ứng dụng kịp lọc."),
    soDo(`Q[Request in memory] --> F[Select safe fields] --> L[Write event] --> S[Restricted store] --> X[Expire copies]`, `Q[Yêu cầu trong bộ nhớ] --> F[Chọn trường an toàn] --> L[Ghi sự kiện] --> S[Kho giới hạn quyền] --> X[Xoá bản sao hết hạn]`),
    p("Redaction means removing or obscuring a sensitive value before the record is written. Start by disabling automatic content capture and deciding which fields the investigation actually needs. A duration, a status, a template version and an opaque request reference can often explain a failure without any message text.", "Che dữ liệu (redaction) nghĩa là bỏ hoặc che giá trị nhạy cảm trước khi ghi bản ghi. Bạn bắt đầu bằng tắt thu thập nội dung tự động và xác định trường thực sự cần điều tra. Thời gian, trạng thái, phiên bản mẫu và mã tham chiếu không tiết lộ nội dung thường đủ giải thích lỗi mà không cần văn bản tin nhắn."),
    h("Choose what may enter the record", "Chọn thứ được phép vào bản ghi"),
    p("An allowlist names the only fields that may be written. Check the type and allowed values as well as the field name, because a free-form error string could contain a whole request. For example, map a known timeout to a fixed code and map any unexpected failure to a generic code.", "Danh sách cho phép (allowlist) nêu những trường duy nhất được ghi. Bạn kiểm kiểu và giá trị cho phép cùng với tên trường vì chuỗi lỗi tự do có thể chứa cả yêu cầu. Chẳng hạn ánh xạ lỗi hết giờ chờ đã biết thành mã cố định và mọi lỗi bất ngờ thành mã chung."),
    bang(
      [["Source", "Nguồn"],["Keep for diagnosis", "Giữ để điều tra"],["Leave out", "Bỏ ra"]],
      [["Prompt builder", "Ghép prompt"],["Template revision", "Phiên bản mẫu"],["Rendered text", "Văn bản đã điền"]],
      [["Retrieval", "Truy xuất"],["Hit count and result status", "Số kết quả và trạng thái"],["Document contents", "Nội dung tài liệu"]],
      [["Tool client", "Máy khách công cụ"],["Operation and outcome", "Thao tác và kết quả"],["Arguments and returned records", "Tham số và bản ghi trả về"]],
      [["Exception handler", "Xử lý ngoại lệ"],["Approved error code", "Mã lỗi được duyệt"],["Raw exception text", "Văn bản lỗi thô"]],
      [["Feedback", "Phản hồi"],["Decision and case reference", "Quyết định và mã ca"],["Unreviewed comment", "Bình luận chưa duyệt"]],
    ),
    p("Pattern matching can help hide a familiar address format in a field that must remain readable. It can miss a name, a differently formatted number or a private fact expressed in ordinary language. For a debugging event, leaving the entire free-text field out is often the simpler design.", "So khớp mẫu có thể giúp che định dạng địa chỉ quen thuộc trong trường cần đọc. Nó có thể bỏ sót tên, số viết kiểu khác hoặc chuyện riêng diễn đạt bằng lời thường. Với sự kiện gỡ lỗi, bỏ hẳn trường văn bản tự do thường là thiết kế đơn giản hơn."),
    p("An opaque identifier can still be linked to a person through another table. Treat that link as sensitive and keep the lookup under separate access control. Replacing names with stable identifiers can reduce exposure while still allowing the team to connect a person’s activity across days.", "Mã khó đoán vẫn có thể nối về một người qua bảng khác. Bạn coi liên kết ấy là nhạy cảm và đặt việc tra cứu dưới quyền riêng. Thay tên bằng mã ổn định có thể giảm lộ thông tin nhưng vẫn cho phép nối hoạt động của một người qua nhiều ngày."),
    loi("A team stores everything for a day and runs a cleanup job overnight because it wants a complete debugging history. During the day the raw records can already reach a search index, backup or export. Move filtering before the first write and verify every logging path with fictional data.", "Đội lưu mọi thứ trong ngày rồi chạy dọn ban đêm vì muốn có lịch sử gỡ lỗi đầy đủ. Trong ngày bản ghi thô đã có thể tới chỉ mục tìm kiếm, sao lưu hoặc bản xuất. Bạn chuyển lọc lên trước lần ghi đầu rồi xác minh từng đường ghi bằng dữ liệu giả lập."),
    h("How long does a record need to live?", "Bản ghi cần tồn tại bao lâu?"),
    p("Retention is the period for which a record is kept. For this fictional exercise, support needs seven days to investigate a request, while the team keeps aggregate counts for thirty days to see weekly patterns. Those are design assumptions for the exercise, and the applicable requirements need separate review.", "Thời hạn lưu (retention) là khoảng thời gian giữ bản ghi. Trong bài giả lập, hỗ trợ cần bảy ngày để điều tra yêu cầu, còn đội giữ số đếm tổng hợp ba mươi ngày để xem quy luật theo tuần. Đây là giả định thiết kế cho bài tập, yêu cầu áp dụng thực tế cần rà soát riêng."),
    p("If LabFlow uses Langfuse, setting a seven-day policy on paper changes nothing by itself. Langfuse keeps data indefinitely by default. Automatic deletion by age requires Pro or higher, or Enterprise for self-hosting. With the open-source edition you need your own deletion job covering ClickHouse and object storage.", "Nếu LabFlow dùng Langfuse, viết chính sách bảy ngày trên giấy thì dữ liệu vẫn còn nguyên. Mặc định Langfuse giữ dữ liệu vô thời hạn. Tự xoá theo tuổi bản ghi cần gói Pro trở lên hoặc bản Enterprise khi tự host. Dùng bản mã mở thì bạn phải tự viết tác vụ xoá cả ở ClickHouse lẫn kho đối tượng."),
    p("A reviewer may have copied a trace into an evaluation dataset before it expired. Deleting the trace leaves that copy behind. Include the dataset in your expiry test and check the current retention options on the Langfuse documentation page before choosing an edition.", "Người duyệt có thể đã chép trace vào bộ dữ liệu kiểm trước lúc hết hạn. Xoá trace vẫn còn bản sao ấy. Bạn đưa cả bộ dữ liệu vào phép thử hết hạn rồi xem các lựa chọn lưu giữ hiện tại trên trang tài liệu Langfuse trước khi chọn bản dùng."),
    p("Define the starting timestamp and the exact boundary. If records expire at seven days of age, a record created at noon on Monday becomes unavailable at noon the following Monday. A cleanup job that runs only at midnight needs a read-time check if the policy requires the earlier cutoff.", "Bạn xác định mốc bắt đầu và ranh giới chính xác. Nếu bản ghi hết hạn khi đủ bảy ngày, bản tạo trưa thứ Hai phải ngừng truy cập vào trưa thứ Hai kế tiếp. Tác vụ dọn chỉ chạy nửa đêm cần thêm kiểm lúc đọc nếu chính sách yêu cầu mốc sớm hơn."),
    p("Track expiry in the primary store, search index, export location and backups. Test a restoration in isolation to confirm that expired records do not become searchable again. The privacy and data law lesson below explains how to approach the wider lifecycle review.", "Bạn theo dõi hết hạn trong kho chính, chỉ mục tìm kiếm, nơi xuất và sao lưu. Thử khôi phục cô lập để xác nhận bản hết hạn không trở lại tìm kiếm được. Bài pháp luật dữ liệu cá nhân bên dưới hướng dẫn rà soát vòng đời rộng hơn."),
    h("Who needs to read the event?", "Ai cần đọc sự kiện?"),
    p("Support can look up an assigned case, while an engineer investigating a slowdown may only need aggregate timings. Limit the search scope at the service boundary and record who accessed an individual case and why. Test list, search and export operations as well as direct lookup, because each is a separate way to reach the data.", "Hỗ trợ có thể tra ca được giao, còn kỹ sư điều tra chậm có thể chỉ cần thời gian tổng hợp. Bạn giới hạn phạm vi tìm ngay tại dịch vụ và ghi ai đã xem ca riêng cùng lý do. Hãy kiểm cả liệt kê, tìm kiếm và xuất bên cạnh tra trực tiếp vì mỗi thao tác là một đường tới dữ liệu."),
    h("A safe way to test the error path", "Cách thử đường lỗi an toàn"),
    p("In a local copy of the application, give a fictional booking a distinctive marker that you can search for later. Run one successful lookup and one lookup that stops at a simulated timeout. Inspect the files written by the application and the records emitted by each integration, including any buffered events that arrive after the request ends.", "Trong bản ứng dụng cục bộ, bạn gán dấu dễ tìm cho một lượt đặt giả lập. Chạy một lượt tra thành công và một lượt dừng vì hết thời gian chờ mô phỏng. Xem các tệp ứng dụng ghi và bản ghi từng tích hợp phát ra, gồm cả sự kiện đệm tới sau khi yêu cầu kết thúc."),
    p("Finding the marker tells you exactly which destination needs attention. Failing to find it is useful evidence only if you can also show that the expected diagnostic event arrived. Otherwise a broken recorder could make every privacy test appear to pass.", "Tìm thấy dấu cho bạn biết chính xác nơi cần xử lý. Không tìm thấy chỉ là bằng chứng hữu ích khi bạn cũng chứng minh được sự kiện chẩn đoán mong đợi đã đến. Nếu thiếu điều đó, bộ ghi bị hỏng có thể khiến mọi phép kiểm riêng tư trông như đều đạt."),
    p("Give the reviewer the event count, the expected safe fields and a list of destinations inspected. Repeat the exercise after upgrading a library that automatically records model calls, because an upgrade can introduce a new capture path without any edit to the application’s logging code.", "Bạn đưa người duyệt số sự kiện, trường an toàn mong đợi và danh sách nơi đã kiểm. Lặp lại sau khi nâng cấp thư viện tự ghi lời gọi model vì bản mới có thể mở thêm đường thu thập dù mã ghi log ứng dụng không đổi."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Create two simulated events with a request number, age in days, status, prompt and nested tool argument. Put the fictional marker PRIVATE in both content fields and in one unexpected status string. Use ages six and seven days.", "Tạo hai sự kiện giả lập có số yêu cầu, tuổi tính theo ngày, trạng thái, prompt và tham số công cụ lồng nhau. Đặt dấu giả lập PRIVATE trong cả hai trường nội dung và một chuỗi trạng thái bất ngờ. Dùng tuổi sáu và bảy ngày."],
    ["Project each event onto an approved set of fields before writing it to an in-memory list. Accept only the statuses ok and timeout, replacing all others with unknown. Check the serialized records for the private marker.", "Rút từng sự kiện còn tập trường được duyệt trước khi ghi vào danh sách trong bộ nhớ. Chỉ nhận trạng thái ok và timeout, thay mọi giá trị khác bằng unknown. Kiểm bản ghi đã tuần tự hoá xem có dấu riêng tư không."],
    ["Simulate a support reader assigned to request 1 and an engineer with access only to totals. Apply the seven-day expiry rule and print what each reader can retrieve. Try changing the assignment to the expired request.", "Mô phỏng người hỗ trợ được giao yêu cầu 1 và kỹ sư chỉ có quyền xem tổng. Áp luật hết hạn bảy ngày rồi in thứ từng người lấy được. Thử đổi phân công sang yêu cầu đã hết hạn."],
  ],
  giai: [
    chay(`import json

saved = []
for number, age, status in [(1, 6, "ok"), (2, 7, "PRIVATE")]:
    raw = dict(number=number, age=age, status=status,
               prompt="PRIVATE", tool={"argument": "PRIVATE"})
    safe = raw["status"] if raw["status"] in ("ok", "timeout") else "unknown"
    saved.append(dict(number=raw["number"], age=raw["age"], status=safe))
print("marker", "PRIVATE" in json.dumps(saved))
live = [row for row in saved if row["age"] < 7]
for assigned in (1, 2):
    print("support", [r for r in live if r["number"] == assigned])
print("engineer", len(live))`, `marker False
support [{'number': 1, 'age': 6, 'status': 'ok'}]
support []
engineer 1`, 'python'),
    p("The loop builds two fictional raw events. It accepts only two known status values before copying the number, age and safe status into a fresh record. The JSON search then checks whether the marker survived anywhere, including the nested argument or the unexpected status.", "Vòng lặp dựng hai sự kiện thô giả lập. Nó chỉ chấp nhận hai trạng thái đã biết rồi chép số yêu cầu, tuổi và trạng thái an toàn vào bản ghi mới. Phép tìm trong JSON sau đó kiểm dấu riêng tư còn sót ở đâu không, kể cả tham số lồng nhau hay trạng thái bất ngờ."),
    p("The next line keeps only records younger than seven days. The support lookup then tries both assignments and finds only request 1, while the engineer gets a count of one. This checks visibility in memory. To verify deletion, inspect each persistent copy after the cleanup job runs.", "Dòng kế chỉ giữ bản ghi chưa đủ bảy ngày. Bên hỗ trợ thử cả hai phân công và chỉ thấy yêu cầu 1, còn kỹ sư nhận số đếm một. Đây là phép kiểm quyền xem trong bộ nhớ. Muốn xác minh việc xoá, bạn xem từng bản sao lưu bền vững sau khi tác vụ dọn chạy."),
  ],
  tuKiem: [
    [
      ["Why filter before the first write?", "Vì sao lọc trước lần ghi đầu?"],
      ["Copies can leave the original service immediately. Later cleanup may miss an index or an exported record.", "Bản sao có thể rời dịch vụ gốc ngay lập tức. Dọn sau có thể bỏ sót chỉ mục hoặc bản đã xuất."],
    ],
    [
      ["Can an allowed field still leak information?", "Trường được phép vẫn có thể làm lộ thông tin không?"],
      ["An unrestricted string can include a private message. Validate values against the field’s intended meaning.", "Chuỗi không giới hạn có thể chứa tin riêng. Bạn kiểm giá trị theo ý nghĩa dự kiến của trường."],
    ],
    [
      ["What happens at exactly seven days in this exercise?", "Đúng bảy ngày thì sao trong bài này?"],
      ["The record expires at that instant. A strict age comparison keeps only younger records.", "Bản ghi hết hạn ngay lúc đó. So sánh tuổi nhỏ hơn nghiêm ngặt chỉ giữ bản trẻ hơn."],
    ],
    [
      ["Why test exports separately?", "Vì sao kiểm riêng chức năng xuất?"],
      ["An export can use a different permission path from the dashboard. A direct test verifies the scope of the resulting file.", "Xuất dữ liệu có thể dùng đường kiểm quyền khác bảng theo dõi. Thử trực tiếp giúp xác minh phạm vi tệp sinh ra."],
    ],
  ],
  phongVan: [
    [
      ["How would you investigate a leak in a logging library?", "Bạn điều tra lộ dữ liệu trong thư viện ghi log thế nào?"],
      ["“I’d stop the capture, restrict access and tell the data owner immediately. I’d record when we discovered the leak and which copies were affected. Vietnam’s introductory guidance describes a deadline of 72 hours from discovery for notifying the specialized authority when a breach could harm someone’s life, health, honor or property. I’d ask the responsible reviewer to check the original provision and decide whether notification is required.”", "“Em dừng thu thập, hạn chế truy cập rồi báo ngay người phụ trách dữ liệu. Em ghi mốc phát hiện và các bản sao bị ảnh hưởng. Tài liệu giới thiệu luật Việt Nam nêu hạn báo cơ quan chuyên trách chậm nhất 72 giờ từ khi phát hiện nếu vi phạm có thể gây hại đến tính mạng, sức khoẻ, danh dự hoặc tài sản của chủ thể. Em nhờ người phụ trách đối chiếu điều khoản gốc và quyết định có phải báo hay không.”"],
    ],
    [
      ["How can you debug without storing prompts?", "Bạn gỡ lỗi thế nào khi không lưu prompt?"],
      ["“I’d start with the template version, retrieval outcome and error code. If that leaves a gap, I’d reconstruct the behavior with a synthetic case and use the approved review process for any further evidence.”", "“Em bắt đầu bằng phiên bản mẫu, kết quả truy xuất và mã lỗi. Nếu vẫn thiếu, em dựng lại hành vi bằng ca giả lập và dùng quy trình duyệt đã được phép để lấy thêm bằng chứng.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-11-1-build-vs-buy', ["11.1 — Build vs buy: SageMaker, Vertex AI, Databricks, Azure ML vs open source", "11.1 — Tự dựng hay thuê: SageMaker, Vertex AI, Databricks, Azure ML so với mã nguồn mở"]),
  lien: [
    link('privacy-data-law', 'pdl-1-4-vong-doi', ["1.4 — The data lifecycle: collect, use, share, store, delete", "1.4 — Vòng đời dữ liệu: thu thập, sử dụng, chia sẻ, lưu trữ, xoá"]),
    link('llm-apps', 'llm-7-4-du-lieu-nguoi-dung', ["7.4 — Handling user data and privacy", "7.4 — Xử lý dữ liệu người dùng và quyền riêng tư"]),
  ],
});
