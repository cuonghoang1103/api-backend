import { bai, h, p, loi, bang, link, soDo } from './_chung.mjs';

export const bai134 = bai({
  lead: ["An operator sees twice as many sensor warnings this morning. At the same time students report that the assistant takes longer to explain what is happening. Your assignment is to build a monitoring plan that lets the next shift investigate both changes without assuming that they have a common cause.", "Sáng nay nhân viên thấy số cảnh báo cảm biến tăng gấp đôi. Cùng lúc, sinh viên báo trợ lý giải thích tình hình chậm hơn. Nhiệm vụ của bạn là dựng kế hoạch giám sát giúp ca sau điều tra cả hai thay đổi mà không mặc định chúng có chung nguyên nhân."],
  noiDung: [
    h("Start with two timelines", "Bắt đầu bằng hai dòng thời gian"),
    p("The sensor model from lesson 13.2 produces a score for each reading. The assistant from lesson 13.3 produces an answer after a sequence of operations. Record the observation time for a reading and the request time for a question so that you can compare the two histories in a common window.", "Model cảm biến ở bài 13.2 sinh điểm cho từng số đo. Trợ lý ở bài 13.3 sinh câu trả lời sau một chuỗi thao tác. Bạn ghi thời điểm quan sát số đo và thời điểm nhận câu hỏi để so hai lịch sử trong cùng cửa sổ."),
    p("A higher warning count can come from a larger number of readings. A slower answer can come from a change in the route used by the gateway. Decide which denominators and version labels you need before proposing an explanation to the operator.", "Số cảnh báo tăng có thể do có nhiều số đo hơn. Câu trả lời chậm có thể do tuyến gateway dùng đã đổi. Bạn quyết định cần mẫu số và nhãn phiên bản nào trước khi đề xuất cách giải thích cho nhân viên."),
    soDo(`S[Sensor windows] --> D[Drift report] --> R[Review]
  Q[Questions] --> T[Traces] --> E[Online evaluation] --> R
  G[Service metrics] --> R
  R --> A[Alert decision]`, `S[Cửa sổ cảm biến] --> D[Báo cáo drift] --> R[Rà soát]
  Q[Câu hỏi] --> T[Trace] --> E[Đánh giá trực tuyến] --> R
  G[Chỉ số dịch vụ] --> R
  R --> A[Quyết định cảnh báo]`),
    h("What should the scheduled report compare?", "Báo cáo theo lịch nên so sánh gì?"),
    p("Drift describes a change in the distribution of observations over time. Choose a reference period when the operator considered the sensor stable and a current period that reflects the question you are investigating. Compare the same units and record how many readings were missing in each window.", "Drift mô tả thay đổi phân phối quan sát theo thời gian. Bạn chọn giai đoạn tham chiếu khi nhân viên coi cảm biến ổn định và giai đoạn hiện tại phản ánh câu hỏi đang điều tra. So cùng đơn vị và ghi số đo thiếu ở mỗi cửa sổ."),
    p("Suppose the operator expects a report at eight every morning. Who starts the job? The open-source edition of Evidently has no built-in scheduler, so plan a cron job or an orchestrator to call it and save the report. You also need to connect the alert path yourself. Decide what the job will do if the upstream data has not arrived by eight.", "Giả sử nhân viên đợi báo cáo lúc tám giờ mỗi sáng. Ai khởi động tác vụ? Bản mã mở của Evidently không có bộ đặt lịch nên bạn cần dùng cron hoặc công cụ điều phối để gọi nó rồi lưu báo cáo. Bạn cũng phải tự nối đường cảnh báo. Hãy quyết định tác vụ sẽ làm gì nếu đến tám giờ mà dữ liệu đầu nguồn chưa về."),
    p("In the lab, Evidently 0.7.23 failed to import with pandas 3.1.2. Pin <code>pandas&lt;3.1</code> for that setup and check compatibility again before upgrading. For this laptop exercise you can use the SciPy calculations from lesson 8.2 and save your own report.", "Trong lab, Evidently 0.7.23 bị lỗi khi import với pandas 3.1.2. Với môi trường ấy, bạn ghim <code>pandas&lt;3.1</code> rồi kiểm lại tương thích trước khi nâng cấp. Trong bài laptop này, bạn có thể dùng phép tính SciPy ở bài 8.2 rồi lưu báo cáo của mình."),
    p("A change in input distribution can justify an investigation before any labels arrive. Choose a separate way to check the quality of the alerts once the operator has reviewed them. Record the delay between the reading and the review so that recent cases with no verdict stay visible.", "Thay đổi phân phối đầu vào có thể đủ lý do điều tra trước khi có nhãn. Bạn chọn cách riêng để kiểm chất lượng cảnh báo khi nhân viên đã duyệt. Ghi độ trễ giữa số đo và lúc duyệt để các ca gần đây chưa có kết luận vẫn hiện rõ."),
    h("What should the next shift see?", "Ca tiếp theo cần thấy gì?"),
    p("A flat line at zero on the GPU chart might mean the home machine is idle while the backup serves every student. It might also mean the machine has stopped reporting. Design a Grafana view that lets the next shift distinguish those situations by comparing the age of the last measurement with queue length and response times by route.", "Đường GPU nằm ngang ở số không có thể nghĩa là máy nhà đang nghỉ trong lúc tuyến dự phòng phục vụ mọi sinh viên. Cũng có thể máy đã ngừng gửi số đo. Bạn thiết kế màn hình Grafana giúp ca sau phân biệt hai tình huống bằng cách so tuổi số đo cuối với độ dài hàng đợi và thời gian phản hồi theo tuyến."),
    p("For the assistant, design a Langfuse trace that identifies the retrieval and model steps and links the answer to its review. Specify a sampling rule for online evaluation and decide how to represent an answer that cannot be scored because the relevant notice is missing.", "Với trợ lý, bạn thiết kế trace Langfuse nhận diện bước truy xuất và model, nối câu trả lời với lượt duyệt. Nêu luật lấy mẫu đánh giá trực tuyến và quyết định cách biểu diễn câu không chấm được do thiếu thông báo liên quan."),
    bang(
      [["Signal", "Tín hiệu"],["Window and source", "Cửa sổ và nguồn"],["Decision rule", "Luật quyết định"],["Owner and destination", "Người phụ trách và nơi nhận"]],
      [["Sensor drift", "Drift cảm biến"],["…", "…"],["…", "…"],["…", "…"]],
      [["Missing readings", "Thiếu số đo"],["…", "…"],["…", "…"],["…", "…"]],
      [["Assistant latency", "Độ trễ trợ lý"],["…", "…"],["…", "…"],["…", "…"]],
      [["GPU activity", "Hoạt động GPU"],["…", "…"],["…", "…"],["…", "…"]],
      [["Wrong answers", "Câu trả lời sai"],["…", "…"],["…", "…"],["…", "…"]],
    ),
    h("Write the message the operator will receive", "Viết thông báo nhân viên sẽ nhận"),
    p("Choose which findings belong in a periodic report and which require an immediate notification by Telegram or email. Draft the message with a safe reference to supporting evidence and a first action. Specify how a second occurrence of the same condition will be handled while the first is still under investigation.", "Bạn chọn phát hiện nào vào báo cáo định kỳ và phát hiện nào cần thông báo ngay qua Telegram hoặc email. Soạn tin có tham chiếu an toàn tới bằng chứng và hành động đầu tiên. Nêu cách xử lý khi cùng điều kiện lại xuất hiện trong lúc lần đầu còn đang điều tra."),
    loi("A team triggers a notification on every high score because it expects each one to represent a new incident. A single sensor then generates hundreds of messages during one faulty period. Rehearse a sustained problem and document how many notifications a person actually receives.", "Đội gửi thông báo cho từng điểm cao vì nghĩ mỗi điểm là một sự cố mới. Một cảm biến sinh hàng trăm tin trong một giai đoạn lỗi. Bạn diễn tập vấn đề kéo dài rồi ghi số thông báo một người thực nhận."),
    h("Make the evidence useful after a delay", "Giữ bằng chứng hữu ích khi kết quả đến muộn"),
    p("Imagine that a sensor reports at ten, the ingestion job receives the observation at eleven and the operator labels it at noon. A report generated at half past ten may reasonably show no record of the event. Decide how a later report should handle that observation and how readers will recognize that the earlier result was provisional.", "Bạn hình dung cảm biến báo lúc mười giờ, tác vụ nạp nhận số đo lúc mười một giờ và nhân viên gán nhãn lúc trưa. Báo cáo tạo lúc mười giờ rưỡi có thể chưa có sự kiện ấy. Bạn quyết định báo cáo sau xử lý số đo thế nào và người đọc nhận biết kết quả trước chỉ là tạm tính ra sao."),
    p("Add a late reading to your fixture and preserve the report from each run. A reviewer should be able to compare the two without guessing which data the earlier report saw. Include a way to recognize repeated delivery of the same reading so that a correction does not accidentally double the warning count.", "Bạn thêm số đo đến muộn vào ca mẫu rồi giữ báo cáo mỗi lượt. Người duyệt cần so được hai bản mà không phải đoán báo cáo trước đã thấy dữ liệu nào. Thêm cách nhận biết cùng số đo được gửi lại để lần điều chỉnh không vô tình nhân đôi số cảnh báo."),
    h("An answer can arrive on time and still fail", "Câu trả lời đến đúng giờ vẫn có thể sai"),
    p("Prepare a small set of fictional answers about a room with a temporary closure. Include at least one answer that correctly states the regular opening hours but ignores the temporary notice. Decide how the reviewer should score this case and what source they need to see to justify the decision.", "Bạn chuẩn bị tập nhỏ câu trả lời giả lập về phòng tạm đóng. Thêm ít nhất một câu nêu đúng giờ mở cửa thường lệ nhưng bỏ qua thông báo tạm đóng. Quyết định người duyệt nên chấm ca này thế nào và cần xem nguồn gì để giải thích."),
    p("Give the operator a way to connect that example to the route and prompt used at the time. Then imagine the review arrives after the prompt has been updated. Explain which version receives the error in your report and what would happen if the application had recorded only the current label.", "Bạn cho nhân viên cách nối ví dụ với tuyến và prompt lúc đó. Sau đó giả sử kết quả duyệt đến khi prompt đã cập nhật. Giải thích phiên bản nào nhận lỗi trong báo cáo và chuyện gì xảy ra nếu ứng dụng chỉ ghi nhãn hiện tại."),
  ],
  phut: 40,
  may: true,
  duAn: true,
  viec: [
    ["Spend ten minutes preparing two fictional sensor windows and a sequence of assistant requests. Include a change in sensor readings, a missing telemetry interval and a switch to the backup route. Label the intended event times and use a fixed seed if you generate values.", "Bạn dành mười phút chuẩn bị hai cửa sổ cảm biến giả lập và chuỗi yêu cầu trợ lý. Đưa vào thay đổi số đo, khoảng thiếu dữ liệu giám sát và lần chuyển tuyến dự phòng. Gắn thời điểm sự kiện dự kiến và dùng seed cố định nếu sinh giá trị."],
    ["Use fifteen minutes to produce a local drift report and a table of service timings. Sample a subset of answers, review them against your fictional room notices and record how many were eligible, selected and scored. Keep the request references so the failed cases can be inspected.", "Bạn dùng mười lăm phút tạo báo cáo drift cục bộ và bảng thời gian dịch vụ. Lấy mẫu một phần câu trả lời, duyệt theo thông báo phòng giả lập rồi ghi bao nhiêu câu đủ điều kiện, được chọn và chấm được. Giữ mã yêu cầu để xem lại ca lỗi."],
    ["Use the final fifteen minutes to replay the windows through your alert rules. Write notifications to a local file only. Include one quiet period and one sustained incident, then check whether the same input generates the same decisions on a second run.", "Bạn dùng mười lăm phút cuối phát lại cửa sổ qua luật cảnh báo. Chỉ ghi thông báo ra tệp cục bộ. Đưa vào một giai đoạn yên ổn và một sự cố kéo dài rồi kiểm cùng đầu vào có sinh cùng quyết định ở lượt hai không."],
  ],
  giai: [
    h("Hints for the handover", "Gợi ý bàn giao"),
    p("The scheduled Evidently job, Grafana dashboard, Langfuse service and external notifications are design items and have not been run here. You can use local tables and simulated records to demonstrate the decisions. Keep the distinction visible in your handover notes.", "Tác vụ Evidently theo lịch, bảng Grafana, dịch vụ Langfuse và thông báo ngoài là phần đọc hiểu thiết kế, chưa chạy ở đây. Bạn có thể dùng bảng cục bộ và bản ghi giả lập để trình diễn quyết định. Ghi rõ khác biệt ấy trong hồ sơ bàn giao."),
    bang(
      [["Criterion", "Tiêu chí"],["Evidence to submit", "Bằng chứng nộp"],["Points", "Điểm"]],
      [["Drift report", "Báo cáo drift"],["Reference and current windows", "Cửa sổ tham chiếu và hiện tại"],["4", "4"]],
      [["Service health", "Sức khoẻ dịch vụ"],["Route timings and missing interval", "Thời gian theo tuyến và khoảng thiếu"],["4", "4"]],
      [["Tracing", "Tracing"],["Request linked to operations", "Yêu cầu nối với thao tác"],["4", "4"]],
      [["Evaluation", "Đánh giá"],["Sampling and reviewed outcomes", "Lấy mẫu và kết quả duyệt"],["4", "4"]],
      [["Alerts", "Cảnh báo"],["Local notification replay", "Phát lại thông báo cục bộ"],["4", "4"]],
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
      ["Why might twice as many warnings be ordinary?", "Vì sao cảnh báo gấp đôi vẫn có thể bình thường?"],
      ["Compare the warning count with the number of readings in each window. Explain what changed in the rate and what evidence you still need.", "Bạn so số cảnh báo với số đo trong từng cửa sổ. Giải thích tỷ lệ đổi thế nào và còn cần bằng chứng gì."],
    ],
    [
      ["What if the report has no fresh data?", "Báo cáo không có dữ liệu mới thì sao?"],
      ["Identify the last successful input in your plan. Show how the reader will recognize an incomplete window.", "Bạn xác định đầu vào thành công cuối trong kế hoạch. Chỉ cách người xem nhận ra cửa sổ chưa đủ."],
    ],
    [
      ["Which traces can enter your evaluation sample?", "Trace nào được vào mẫu đánh giá?"],
      ["Describe the eligible population and your selection rule. State how missing evidence affects the reported score.", "Bạn mô tả tập đủ điều kiện và luật chọn. Nêu bằng chứng thiếu ảnh hưởng điểm báo cáo thế nào."],
    ],
    [
      ["How does someone act on your alert?", "Người nhận làm gì với cảnh báo của bạn?"],
      ["Read the message as the next person on duty. Find the supporting evidence and identify the first action it asks them to take.", "Bạn đọc tin như người trực tiếp theo. Tìm bằng chứng đi kèm và xác định hành động đầu tiên tin yêu cầu."],
    ],
  ],
  phongVan: [
    [
      ["How did you choose which incidents should wake someone up?", "Bạn chọn sự cố nào cần đánh thức người trực thế nào?"],
      ["“I’d explain the user impact and the time available to intervene. I’d show a replay where the rule caught a sustained problem and stayed quiet during normal operation.”", "“Em giải thích tác động đến người dùng và thời gian còn để can thiệp. Em đưa lượt phát lại cho thấy luật bắt được vấn đề kéo dài và giữ yên khi hoạt động bình thường.”"],
    ],
    [
      ["How would you investigate two simultaneous changes?", "Bạn điều tra hai thay đổi đồng thời thế nào?"],
      ["“I’d line up the timelines and check each service independently first. Then I’d look for a shared dependency and test whether it can explain both observations.”", "“Em đặt hai dòng thời gian cạnh nhau rồi kiểm riêng từng dịch vụ trước. Sau đó em tìm phụ thuộc chung và thử xem nó giải thích được cả hai quan sát không.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-13-5-runbook', ["13.5 — Runbook, rollback drill, model card — and the interview story", "13.5 — Runbook, diễn tập quay lui, model card — và câu chuyện phỏng vấn"]),
  lien: [
    link('mlops-llmops', 'mlops-8-2-do-drift', ["8.2 — Measuring drift: PSI, KS test, Wasserstein — with Evidently", "8.2 — Đo trôi dạt: PSI, kiểm định KS, Wasserstein — bằng Evidently"]),
    link('mlops-llmops', 'mlops-9-2-eval-truc-tuyen', ["9.2 — Online evaluation: sampling production traffic, LLM judges and user feedback", "9.2 — Đánh giá trực tuyến: lấy mẫu lưu lượng thật, giám khảo LLM và phản hồi người dùng"]),
    link('observability-monitoring', 'obs-9-2-nguong-suy-ra', ["9.2 — Thresholds you derive instead of guess", "9.2 — Ngưỡng suy ra được thay vì đoán mò"]),
  ],
});
