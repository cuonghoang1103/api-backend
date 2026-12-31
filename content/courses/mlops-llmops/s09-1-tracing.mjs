import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai91 = bai({
  lead: ["At nine the LabFlow assistant says room B is free. A student walks upstairs and finds a class in progress. The booking API returned 200 and the model answered in under a second, so where would you look? You’ll reconstruct a request from the evidence each component can safely leave behind.", "Chín giờ sáng, trợ lý LabFlow báo phòng B còn trống. Một bạn đi lên lầu thì thấy cả lớp đang học. API đặt phòng trả 200, model trả lời chưa đầy một giây, vậy bạn sẽ tìm lỗi ở đâu? Bài này giúp bạn dựng lại đường đi của yêu cầu từ những dấu vết từng thành phần có thể ghi an toàn."],
  noiDung: [
    h("One question, several clocks", "Một câu hỏi qua nhiều đồng hồ"),
    p("The assistant takes a question about availability, looks up the rules for the room, prepares instructions for the model and asks it whether it needs live data. The model requests a timetable lookup. The application executes that tool and sends the result back for a second model call, which produces the answer the student sees.", "Trợ lý nhận câu hỏi về phòng trống, tìm quy định sử dụng phòng, soạn chỉ dẫn cho model rồi hỏi xem có cần dữ liệu mới nhất không. Model yêu cầu tra lịch. Ứng dụng chạy công cụ đó rồi gửi kết quả về cho model ở lượt gọi thứ hai để viết câu trả lời cho người dùng."),
    p("When the student calls support, the engineer needs to find five operations among thousands. Give them all the same trace ID and you can pull up the whole story as one <strong>trace</strong>. Each timed operation is a <strong>span</strong>, with its own ID and start and end times. The root span covers the request from arrival to response.", "Khi bạn sinh viên gọi hỗ trợ, kỹ sư phải tìm năm thao tác giữa hàng nghìn lượt khác. Nếu cả năm cùng mang một mã trace, bạn chỉ cần tra mã đó là thấy cả câu chuyện, gọi là một <strong>trace</strong>. Mỗi thao tác được đo thời gian là một <strong>span</strong>, có mã riêng, lúc bắt đầu và lúc kết thúc. Span gốc bao trùm từ khi nhận yêu cầu đến khi trả lời."),
    soDo(`R[Question] --> A[Retrieve rules] --> B[Build prompt] --> C[Model plans] --> D[Read timetable] --> E[Model answers]`, `R[Câu hỏi] --> A[Tìm quy định] --> B[Ghép prompt] --> C[Model chọn việc] --> D[Đọc lịch] --> E[Model trả lời]`),
    p("The arrows show the order of work. In the trace tree, all five operations can be children of the root because the assistant runs each one directly. If the timetable client retries, give each attempt its own child under the lookup so you can count the attempts without counting extra questions.", "Mũi tên cho biết thứ tự công việc. Trên cây trace, cả năm thao tác đều có thể là con của span gốc vì trợ lý trực tiếp điều phối từng việc. Nếu máy khách tra lịch thử lại, mỗi lần thử nên có một span con dưới bước tra cứu để bạn đếm được số lần gọi mà vẫn chỉ tính một câu hỏi."),
    h("What would settle the complaint?", "Bằng chứng nào giúp giải quyết khiếu nại?"),
    bang(
      [["Step", "Bước"],["Record", "Ghi gì"],["Question", "Cần hỏi"]],
      [["Retrieval", "Truy xuất"],["Document revision and hit count", "Bản tài liệu và số kết quả"],["Did we find the right rule?", "Có tìm đúng quy định?"]],
      [["Prompt", "Prompt"],["Template version and input names", "Phiên bản mẫu và tên đầu vào"],["Did the builder include the slot?", "Có đưa khung giờ vào?"]],
      [["Model", "Model"],["Actual model and usage", "Model thực chạy và mức dùng"],["Which version generated the answer?", "Bản nào viết câu trả lời?"]],
      [["Tool", "Công cụ"],["Status and snapshot age", "Trạng thái và tuổi dữ liệu"],["How old was the schedule?", "Lịch đã cũ bao lâu?"]],
      [["Response", "Phản hồi"],["Decision and source reference", "Quyết định và mã nguồn tham chiếu"],["Did the answer agree with the tool?", "Câu trả lời có khớp công cụ?"]],
    ),
    p("Suppose the lookup returned a snapshot from 08:40 and the new class was added at 08:50. You can now test the cache refresh path before changing the prompt. If the snapshot was current and said occupied, inspect how the result reached the final generation instead.", "Giả sử công cụ đọc bản lịch lúc 08:40 còn lớp mới được thêm lúc 08:50. Bạn có thể kiểm đường làm mới bộ nhớ đệm trước khi sửa prompt. Nếu lịch đã cập nhật và ghi phòng đang bận, hãy xem kết quả ấy đi vào lượt sinh câu trả lời cuối như thế nào."),
    p("A trace is a record of what happened, so capture the version actually used at the time. Looking up the current document after the complaint gives you an answer about today’s system. A safe revision identifier lets an authorized reviewer locate the historical fixture without putting a student’s schedule in the trace.", "Trace ghi lại chuyện đã xảy ra nên bạn cần lưu phiên bản thực sự được dùng lúc đó. Mở tài liệu hiện tại sau khi nhận khiếu nại chỉ cho bạn biết hệ thống hôm nay ra sao. Mã phiên bản an toàn giúp người có quyền tìm lại dữ liệu đối chiếu mà không phải đưa lịch học của sinh viên vào trace."),
    h("Across a service boundary", "Qua ranh giới dịch vụ"),
    p("OpenTelemetry provides a way for libraries to record and export spans. The caller passes trace context, which includes the trace identifier and the current span identifier, to the next trusted service. That service creates a new span using the incoming span as parent, so two machines can contribute to one tree.", "OpenTelemetry cung cấp cách để các thư viện ghi và xuất span. Bên gọi chuyển ngữ cảnh trace gồm mã trace và mã span hiện tại sang dịch vụ tin cậy tiếp theo. Dịch vụ đó tạo span mới, lấy span nhận được làm cha, nhờ vậy hai máy cùng góp dữ liệu vào một cây."),
    p("Suppose the gateway asks for a model by alias and the provider reports a specific version. Which name goes in the trace? The OpenTelemetry GenAI conventions give you two fields, <code>gen_ai.request.model</code> for the request and <code>gen_ai.response.model</code> for what came back. If the provider omits the latter, leave it unknown.", "Giả sử gateway gọi model bằng bí danh còn nhà cung cấp báo về một phiên bản cụ thể. Bạn ghi tên nào vào trace? Quy ước GenAI của OpenTelemetry dành hai trường riêng, <code>gen_ai.request.model</code> cho tên lúc gọi và <code>gen_ai.response.model</code> cho tên nhận về. Nếu nhà cung cấp không báo tên thứ hai thì cứ để là chưa biết."),
    p("When you open a span, start with <code>gen_ai.operation.name</code> to see what the client did. Look for <code>gen_ai.provider.name</code> to identify the provider and <code>gen_ai.prompt.name</code> to find the template. When usage arrives, put the input and output counts in <code>gen_ai.usage.input_tokens</code> and <code>gen_ai.usage.output_tokens</code> respectively, since the two directions can cost different amounts.", "Mở một span, bạn xem <code>gen_ai.operation.name</code> trước để biết máy khách đã làm gì. Trường <code>gen_ai.provider.name</code> cho biết nhà cung cấp, còn <code>gen_ai.prompt.name</code> giúp tìm mẫu prompt. Khi có báo cáo sử dụng, bạn ghi số token vào và ra lần lượt ở <code>gen_ai.usage.input_tokens</code> và <code>gen_ai.usage.output_tokens</code> vì hai chiều có thể tính giá khác nhau."),
    p("An older dashboard may still look for <code>gen_ai.system</code> and show a blank provider column. These conventions are in Development in the separate <a href=\"https://github.com/open-telemetry/semantic-conventions-genai\">semantic-conventions-genai repository</a>. Pin the revision your collector and dashboard expect, then check the field names together when upgrading.", "Bảng theo dõi cũ có thể vẫn tìm <code>gen_ai.system</code> nên cột nhà cung cấp trống trơn. Các quy ước này còn ở trạng thái Development trong <a href=\"https://github.com/open-telemetry/semantic-conventions-genai\">kho riêng semantic-conventions-genai</a>. Bạn ghim bản mà bộ thu và bảng theo dõi cùng dùng rồi kiểm lại tên trường ở cả hai nơi khi nâng cấp."),
    p("Record the pricing revision alongside any calculated cost. If a stream ends before the usage report arrives, mark its cost unknown and reconcile later. Otherwise a network failure can make a dashboard look cheaper precisely when retries are increasing.", "Khi tính chi phí, bạn ghi kèm phiên bản bảng giá. Nếu luồng trả lời kết thúc trước khi nhận báo cáo sử dụng, hãy đánh dấu chi phí chưa biết để đối soát sau. Nếu bỏ qua, lỗi mạng có thể khiến bảng theo dõi trông rẻ hơn đúng lúc số lần thử lại đang tăng."),
    h("Keeping the recorder running", "Giữ hệ thống ghi dấu vết hoạt động"),
    p("A reviewer opens the room B trace in Langfuse and attaches a verdict to the answer. If you host Langfuse yourself, the web and worker containers rely on four stores. PostgreSQL holds application data, ClickHouse serves trace queries, Redis or Valkey supports background work, and an S3-compatible store holds objects.", "Người duyệt mở trace phòng B trong Langfuse rồi gắn kết luận vào câu trả lời. Nếu tự host Langfuse, bạn có hai container web và worker cùng bốn kho. PostgreSQL giữ dữ liệu ứng dụng, ClickHouse phục vụ truy vấn trace, Redis hoặc Valkey hỗ trợ xử lý nền, còn kho tương thích S3 giữ các đối tượng."),
    p("Imagine restoring PostgreSQL alone after a disk failure. The reviewer can sign in but may have lost the very trace they came to inspect. Back up PostgreSQL, ClickHouse and the object store together and rehearse a restore. A small team with nobody to cover that work may prefer the managed service.", "Bạn hình dung sau sự cố đĩa, đội chỉ khôi phục PostgreSQL. Người duyệt đăng nhập được nhưng có thể mất đúng trace cần xem. Vì vậy bạn sao lưu cả PostgreSQL, ClickHouse và kho đối tượng rồi diễn tập khôi phục. Đội nhỏ thiếu người trực phần này thường chọn bản dịch vụ."),
    p("This deployment outline is for reading only and has not been run. Before enabling capture, disable raw content where possible and filter fields at the source. Bound the exporter queue, monitor dropped spans and keep an outage in the recording system from blocking the booking API.", "Phần triển khai này chỉ để đọc hiểu, chưa chạy. Trước khi bật thu thập, bạn tắt ghi nội dung thô ở nơi có thể và lọc trường ngay tại nguồn. Hàng đợi xuất dữ liệu cần có giới hạn, có số đếm span bị bỏ và sự cố ghi trace không được làm nghẽn API đặt phòng."),
    loi("A developer adds all span durations because each row looks like a separate bill for time. When two lookups overlap, this counts shared milliseconds twice. Read elapsed time from the root and inspect overlapping intervals to decide what could actually shorten the wait.", "Có bạn cộng thời gian mọi span vì thấy mỗi dòng như một khoản thời gian riêng. Khi hai lượt tra cứu chạy song song, cách này đếm hai lần phần trùng nhau. Bạn đọc thời gian chờ ở span gốc rồi xem các khoảng chồng lấn để biết tối ưu bước nào mới giúp người dùng đợi ít hơn."),
    p("The agent tracing lesson linked below follows the choices made by an agent. Here the on-call engineer needs a repeatable way to find a single request even after the original developer has gone home. A short reference shown to the user can point to a protected trace without granting access to it.", "Bài tracing của AI Agents bên dưới lần theo các lựa chọn của agent. Ở đây người trực ca cần tìm được một yêu cầu cụ thể ngay cả khi người viết tính năng đã về nhà. Mã tham chiếu ngắn hiển thị cho người dùng có thể trỏ tới trace được bảo vệ mà không cấp quyền xem trace."),
    h("A quick check before the first shift", "Kiểm nhanh trước ca trực đầu tiên"),
    p("Send two synthetic questions at the same time, one about room A and one about room B. Give each a different reference and deliberately delay the first lookup. If the second answer appears under the first trace, look for a shared variable holding the current request across asynchronous tasks.", "Bạn gửi cùng lúc hai câu hỏi giả lập về phòng A và phòng B, mỗi câu có mã riêng, rồi cố ý làm chậm lượt tra đầu tiên. Nếu câu trả lời thứ hai xuất hiện trong trace đầu, hãy tìm biến dùng chung đang giữ yêu cầu hiện tại giữa các tác vụ bất đồng bộ."),
    p("Repeat the check with a worker that receives jobs through a queue. The enqueue operation and the eventual worker may run in different processes, so passing context only through local variables will lose the connection. Verify that the worker can recover the intended relationship from the job metadata and that an unrelated job starts a fresh trace.", "Bạn lặp phép kiểm với tiến trình nhận việc qua hàng đợi. Bên xếp việc và bên xử lý có thể chạy ở hai tiến trình khác nhau nên chỉ truyền ngữ cảnh qua biến cục bộ sẽ làm mất liên kết. Hãy kiểm xem bên xử lý có khôi phục đúng quan hệ từ thông tin kèm theo công việc và bắt đầu trace mới cho việc độc lập hay không."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Use a simulated trace for one question. Write the rows as name, parent, start and end in milliseconds, input tokens and output tokens. The root lasts from 0 to 900, retrieval from 0 to 120 and prompt assembly from 120 to 150.", "Dùng trace giả lập cho một câu hỏi. Mỗi dòng gồm tên, cha, lúc bắt đầu và kết thúc tính bằng mili giây, token vào và ra. Span gốc chạy từ 0 đến 900, truy xuất từ 0 đến 120, ghép prompt từ 120 đến 150."],
    ["Add a planning call from 150 to 400 with 300 input and 20 output tokens, a lookup from 400 to 550 and a final call from 550 to 900 with 500 input and 60 output tokens. Use zero for non-model operations.", "Thêm lượt lập kế hoạch từ 150 đến 400 với 300 token vào và 20 token ra, tra lịch từ 400 đến 550 rồi gọi lần cuối từ 550 đến 900 với 500 token vào và 60 token ra. Các bước ngoài model dùng số 0."],
    ["Write a Python check for missing parents and intervals outside the parent. Calculate the cost using fictional rates of 2 and 5 credits per thousand tokens. Save as trace.py and run with <code>python trace.py</code>.", "Viết phép kiểm Python tìm cha bị thiếu và khoảng thời gian nằm ngoài cha. Tính chi phí theo giá giả lập 2 và 5 điểm mỗi nghìn token. Lưu thành trace.py rồi chạy <code>python trace.py</code>."],
    ["Change the lookup parent to a missing name and confirm that the trace fails validation. Restore it, then explain why you would need one additional field to investigate a stale timetable.", "Đổi cha của bước tra lịch thành tên không tồn tại rồi kiểm xem trace có bị báo lỗi không. Khôi phục tên cũ và giải thích vì sao cần thêm một trường để điều tra lịch cũ."],
  ],
  giai: [
    chay(`rows = [
    ("root", None, 0, 900, 0, 0),
    ("rules", "root", 0, 120, 0, 0),
    ("prompt", "root", 120, 150, 0, 0),
    ("plan", "root", 150, 400, 300, 20),
    ("lookup", "root", 400, 550, 0, 0),
    ("answer", "root", 550, 900, 500, 60),
]
bounds = {name: (start, end) for name, _, start, end, _, _ in rows}
incoming = outgoing = 0
for name, parent, start, end, sent, received in rows:
    if parent is not None:
        if parent not in bounds:
            raise ValueError(name)
        left, right = bounds[parent]
        if not left <= start <= end <= right:
            raise ValueError(name)
    incoming += sent
    outgoing += received
print("elapsed_ms", bounds["root"][1] - bounds["root"][0])
print("tokens", incoming, outgoing)
print("credits", (2 * incoming + 5 * outgoing) / 1000)`, `elapsed_ms 900
tokens 800 80
credits 2.0`, 'python'),
    p("Read the first row as the whole 900 milliseconds. Each later row names its parent, gives the start and end on the same clock and ends with two token counts. The dictionary lets the loop look up a parent even if it appears later in the file. Names work here because they are unique within this one trace.", "Bạn đọc dòng đầu là toàn bộ 900 mili giây. Mỗi dòng sau ghi tên cha, thời điểm bắt đầu và kết thúc trên cùng đồng hồ rồi tới hai số token. Từ điển giúp vòng lặp tìm được cha dù dòng cha nằm phía sau. Ở đây dùng tên được vì trong trace này mỗi tên chỉ xuất hiện một lần."),
    p("The loop skips the parent check for the root. For each child it first checks that the parent exists, then checks that the interval fits inside it. Only then does it add usage, so the two model calls contribute 800 input and 80 output tokens. The final three lines print the wait, the counts and the cost of two credits.", "Vòng lặp bỏ qua phép kiểm cha ở gốc. Với từng span con, nó tìm cha trước rồi kiểm khoảng thời gian con có nằm trong khoảng của cha không. Sau đó mới cộng mức dùng, nên hai lượt gọi model góp 800 token vào và 80 token ra. Ba dòng cuối in thời gian chờ, số token và chi phí hai điểm."),
  ],
  tuKiem: [
    [
      ["Does the parent identify the immediately preceding step?", "Cha có phải là bước vừa chạy trước đó?"],
      ["It identifies the operation that initiated the child. Two successive calls from the same controller can share a parent.", "Cha là thao tác khởi tạo span con. Hai lời gọi liên tiếp từ cùng một bộ điều phối có thể chung cha."],
    ],
    [
      ["Why record both model names?", "Vì sao ghi cả hai tên model?"],
      ["A routing rule can send traffic elsewhere. The returned name helps attribute an error to the actual model when the provider reports it.", "Luật định tuyến có thể chuyển yêu cầu sang nơi khác. Tên trả về giúp quy lỗi cho model thực chạy khi nhà cung cấp có báo."],
    ],
    [
      ["What does a missing child prove?", "Thiếu span con chứng minh được gì?"],
      ["It leaves a gap in the evidence. Check instrumentation and exporter losses before concluding the tool was skipped.", "Bạn chỉ biết bằng chứng đang thiếu. Hãy kiểm phần đo đạc và dữ liệu bị mất khi xuất trước khi kết luận công cụ bị bỏ qua."],
    ],
    [
      ["Where should a retry appear?", "Lần thử lại nên nằm ở đâu?"],
      ["Give it a separate attempt span under the logical operation. That preserves the original request count while exposing extra work.", "Bạn tạo span riêng dưới thao tác chung. Cách này giữ đúng số yêu cầu ban đầu và cho thấy việc phát sinh."],
    ],
  ],
  phongVan: [
    [
      ["How would you trace a streamed answer?", "Bạn đo câu trả lời phát theo luồng thế nào?"],
      ["“I’d mark the first visible chunk and close the span when the stream ends or the client disconnects. That lets me distinguish a long wait for the first word from slow generation after it.”", "“Em đánh dấu lúc người dùng nhận phần đầu tiên rồi đóng span khi luồng kết thúc hoặc máy khách ngắt. Nhờ vậy em biết người dùng đợi lâu từ đầu hay model sinh chậm về sau.”"],
    ],
    [
      ["What happens if your trace store goes down?", "Nếu kho trace ngừng hoạt động thì sao?"],
      ["“I’d keep serving bookings with a bounded queue for telemetry. I’d alert on dropped records and show the missing interval on the dashboard so the next shift knows how much evidence it has.”", "“Em vẫn phục vụ đặt phòng và giới hạn hàng đợi dữ liệu đo. Em cảnh báo khi mất bản ghi và đánh dấu khoảng trống trên bảng theo dõi để ca sau biết mình có bao nhiêu bằng chứng.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-9-2-eval-truc-tuyen', ["9.2 — Online evaluation: sampling production traffic, LLM judges and user feedback", "9.2 — Đánh giá trực tuyến: lấy mẫu lưu lượng thật, giám khảo LLM và phản hồi người dùng"]),
  lien: [
    link('ai-agents', 'agt-8-3-tracing', ["8.3 — Tracing a multi-step agent run", "8.3 — Trace một lượt chạy agent nhiều bước"]),
    link('observability-monitoring', 'obs-4-3-histogram', ["4.3 — Histograms: a percentile for 104 bytes", "4.3 — Histogram: một phân vị với giá 104 byte"]),
  ],
});
