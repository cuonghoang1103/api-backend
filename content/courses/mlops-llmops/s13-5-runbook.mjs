import { bai, h, p, loi, bang, link, soDo } from './_chung.mjs';

export const bai135 = bai({
  lead: ["The new anomaly model has passed the release checks, yet the operator now receives a stream of warnings from a room that appears normal. Your team has one shift to decide whether to roll back and to show that the previous version is serving again. Your final submission is the set of instructions and evidence another engineer could use to repeat that decision.", "Model bất thường mới đã qua phép kiểm phát hành nhưng nhân viên liên tục nhận cảnh báo từ phòng có vẻ bình thường. Đội có một ca trực để quyết định quay lui hay không và chứng minh phiên bản trước đã phục vụ trở lại. Sản phẩm cuối là bộ hướng dẫn và bằng chứng giúp kỹ sư khác lặp lại quyết định ấy."],
  noiDung: [
    h("Write for the engineer who gets the call", "Viết cho kỹ sư nhận cuộc gọi"),
    p("A runbook is a set of operating instructions for a specific situation. Your reader has an alert reference and access to the approved tools, but may have missed the release meeting. Begin with what the reader can observe and the conditions under which they should contact someone with authority to intervene.", "Runbook là bộ hướng dẫn vận hành cho một tình huống cụ thể. Người đọc có mã cảnh báo và quyền dùng công cụ đã duyệt nhưng có thể đã vắng buổi họp phát hành. Bạn bắt đầu bằng điều họ quan sát được và điều kiện cần liên hệ người có quyền can thiệp."),
    p("Use the monitoring evidence from lesson 13.4 to define the trigger. A rising count of warnings can reflect an increase in traffic, a change in sensor units or a genuinely abnormal room. State which evidence would support rolling back the model and which would make you investigate the data source first.", "Bạn dùng bằng chứng giám sát từ bài 13.4 để xác định điều kiện kích hoạt. Số cảnh báo tăng có thể do nhiều lượt đo hơn, đơn vị cảm biến đổi hoặc phòng thật sự bất thường. Hãy nêu bằng chứng nào ủng hộ quay lui model và bằng chứng nào khiến bạn điều tra nguồn dữ liệu trước."),
    soDo(`R[Receive alert] --> V[Verify impact] --> D[Decide with owner] --> A[Act] --> C[Check live version] --> H[Hand over]`, `R[Nhận cảnh báo] --> V[Xác minh tác động] --> D[Quyết định cùng người phụ trách] --> A[Hành động] --> C[Kiểm bản đang chạy] --> H[Bàn giao]`),
    bang(
      [["Runbook step", "Bước vận hành"],["Who acts", "Ai làm"],["Evidence required", "Bằng chứng cần có"],["Stop or continue", "Dừng hay tiếp"]],
      [["Confirm impact", "Xác nhận tác động"],["…", "…"],["…", "…"],["…", "…"]],
      [["Check compatibility", "Kiểm tương thích"],["…", "…"],["…", "…"],["…", "…"]],
      [["Authorize change", "Duyệt thay đổi"],["…", "…"],["…", "…"],["…", "…"]],
      [["Verify service", "Xác minh dịch vụ"],["…", "…"],["…", "…"],["…", "…"]],
      [["Close or escalate", "Đóng hoặc chuyển cấp"],["…", "…"],["…", "…"],["…", "…"]],
    ),
    h("Rehearse the decision and its consequences", "Diễn tập quyết định và hậu quả"),
    p("A registry alias is a movable name that points to a model version. In the exercise, the approved alias initially points to the new model, which performs worse on a fixed collection of fictional readings. Identify the previously approved version and check that it can consume the features now supplied by the service.", "Bí danh trong kho đăng ký là tên có thể chuyển sang trỏ phiên bản model khác. Trong bài tập, bí danh đã duyệt ban đầu trỏ model mới có kết quả tệ hơn trên tập số đo giả lập cố định. Bạn xác định phiên bản được duyệt trước đó rồi kiểm nó dùng được đặc trưng dịch vụ đang cấp."),
    p("Changing the alias can alter which version a future lookup resolves. A worker that loaded the model earlier may continue serving its copy. Design a check that distinguishes the registry state from the version that produced each new prediction.", "Đổi bí danh có thể làm thay đổi phiên bản mà lượt tra sau sẽ nhận. Tiến trình đã nạp model trước đó có thể tiếp tục phục vụ bản đang giữ. Bạn thiết kế phép kiểm phân biệt trạng thái kho đăng ký với phiên bản tạo ra từng dự đoán mới."),
    loi("An engineer sees the old version in the registry and closes the incident immediately. One worker is still serving the new version and continues to generate warnings. Include a case with a worker that keeps its earlier copy and show how the runbook handles incomplete recovery.", "Kỹ sư thấy phiên bản cũ trong kho đăng ký rồi đóng sự cố ngay. Một tiến trình vẫn phục vụ bản mới và tiếp tục sinh cảnh báo. Bạn đưa vào ca có tiến trình giữ bản đã nạp và chỉ cách runbook xử lý phục hồi chưa hoàn tất."),
    h("Make two model cards", "Làm hai model card"),
    p("A model card describes what a model is intended to do, how it was evaluated and where it can fail. Prepare one card for the anomaly model and one for the assistant. A reader should be able to tell which version the card describes and which evidence supports the limitations you report.", "Model card là hồ sơ mô tả mục đích model, cách đánh giá và chỗ có thể hỏng. Bạn làm một hồ sơ cho model bất thường và một cho trợ lý. Người đọc cần biết hồ sơ nói về phiên bản nào và bằng chứng nào hỗ trợ giới hạn bạn nêu."),
    bang(
      [["Field", "Trường"],["Anomaly model", "Model bất thường"],["Assistant", "Trợ lý"]],
      [["Version and owner", "Phiên bản và người phụ trách"],["…", "…"],["…", "…"]],
      [["Intended use and excluded decisions", "Mục đích và quyết định ngoài phạm vi"],["…", "…"],["…", "…"]],
      [["Data or evidence sources", "Nguồn dữ liệu hoặc bằng chứng"],["…", "…"],["…", "…"]],
      [["Evaluation and coverage", "Đánh giá và độ phủ"],["…", "…"],["…", "…"]],
      [["Known limitations", "Giới hạn đã biết"],["…", "…"],["…", "…"]],
      [["Monitoring and recovery reference", "Tham chiếu giám sát và phục hồi"],["…", "…"],["…", "…"]],
    ),
    p("For the assistant, consider whether a change of prompt, tool or model route would alter the behavior described in the card. For the sensor model, consider whether a shift in the physical environment would change the meaning of its score. Record which changes require another review.", "Với trợ lý, bạn xem việc đổi prompt, công cụ hoặc tuyến model có làm đổi hành vi mô tả trong hồ sơ không. Với model cảm biến, xem thay đổi môi trường vật lý có làm đổi ý nghĩa điểm không. Ghi thay đổi nào cần duyệt lại."),
    h("Prepare the story for an interview", "Chuẩn bị câu chuyện phỏng vấn"),
    p("Start with what the operator and student needed, then show the data sources, the serving choices and the monitoring evidence. Pick one tradeoff you made and explain the alternative you considered. Finish with the incident, your decision and the observation that would make you change your mind.", "Bạn bắt đầu từ nhu cầu nhân viên và sinh viên rồi trình bày nguồn dữ liệu, lựa chọn phục vụ và bằng chứng giám sát. Chọn một đánh đổi đã thực hiện rồi giải thích phương án từng cân nhắc. Kết thúc bằng sự cố, quyết định và quan sát có thể khiến bạn đổi ý."),
    h("Ask a second engineer to run the drill", "Nhờ kỹ sư thứ hai làm buổi diễn tập"),
    p("Give a colleague the alert and your written instructions, then observe without directing the exercise. Note the first point at which they have to ask what a field means or where to find the approved version. An instruction that depends on the author being present will be difficult to follow during a real shift change.", "Bạn đưa đồng nghiệp cảnh báo và hướng dẫn đã viết rồi quan sát mà không điều khiển buổi tập. Ghi điểm đầu tiên họ phải hỏi ý nghĩa một trường hoặc nơi tìm phiên bản đã duyệt. Hướng dẫn phụ thuộc vào sự có mặt của tác giả sẽ khó làm theo khi đổi ca thật."),
    p("Ask the colleague to record the time of each decision and the evidence available at that moment. Compare their account with yours, especially if the two of you chose different actions. Decide whether the instructions need to specify a clearer threshold or whether the difference reflects a judgment that requires escalation.", "Bạn nhờ đồng nghiệp ghi thời điểm mỗi quyết định và bằng chứng có lúc đó. So với phần ghi của bạn, nhất là khi hai người chọn hành động khác nhau. Hãy quyết định hướng dẫn cần ngưỡng rõ hơn hay sự khác biệt phản ánh nhận định cần chuyển cấp."),
    p("Finally, ask what the operator should hear while recovery is underway. Draft a short status update that gives the affected function, the current limitation and the time of the next update. Save the message with your incident record and check that it makes no claim about recovery before the serving evidence is available.", "Cuối cùng, bạn hỏi nhân viên vận hành cần nghe gì trong lúc phục hồi. Soạn tin ngắn nêu chức năng bị ảnh hưởng, giới hạn hiện tại và thời gian cập nhật tiếp. Lưu tin cùng hồ sơ sự cố rồi kiểm tin chưa khẳng định phục hồi khi còn thiếu bằng chứng từ dịch vụ."),
  ],
  phut: 40,
  may: true,
  duAn: true,
  viec: [
    ["Spend ten minutes preparing the runbook and selecting a fictional incident with a measurable difference between two model versions. Use the local artifacts from lesson 13.2 or simulated scores and document which source you chose.", "Bạn dành mười phút chuẩn bị runbook rồi chọn sự cố giả lập có chênh lệch đo được giữa hai phiên bản model. Dùng tệp cục bộ ở bài 13.2 hoặc điểm mô phỏng và ghi rõ nguồn đã chọn."],
    ["Spend fifteen minutes rehearsing the rollback with a local registry or a simulated alias in Python. Record the version used by each worker before and after the change. Include a stale worker and repeat the drill until you can explain the remaining discrepancy.", "Bạn dành mười lăm phút diễn tập quay lui với kho cục bộ hoặc bí danh mô phỏng bằng Python. Ghi phiên bản từng tiến trình dùng trước và sau thay đổi. Thêm một tiến trình giữ bản cũ rồi lặp diễn tập đến khi giải thích được chênh lệch còn lại."],
    ["Use the final fifteen minutes to fill in both model cards from your earlier submissions. Record a two-minute explanation of the project and ask a colleague to identify one claim for which you have insufficient evidence. Revise the claim or add a check.", "Bạn dùng mười lăm phút cuối điền hai model card từ bài nộp trước. Ghi phần trình bày dự án dài hai phút rồi nhờ đồng nghiệp tìm một khẳng định thiếu bằng chứng. Sửa khẳng định hoặc thêm phép kiểm."],
  ],
  giai: [
    h("Final handover checklist", "Danh sách bàn giao cuối khoá"),
    p("Check that the architecture identifies the owners of both services, that the training record leads to a retrievable artifact and that a simulated home outage has a documented outcome. Verify that a monitoring alert leads to an operating instruction and that each model card points to its own evaluation evidence.", "Bạn kiểm kiến trúc chỉ rõ người phụ trách hai dịch vụ, hồ sơ huấn luyện dẫn tới tệp truy xuất được và sự cố máy nhà giả lập có kết quả ghi lại. Xác minh cảnh báo giám sát dẫn đến hướng dẫn vận hành và từng model card trỏ tới bằng chứng đánh giá riêng."),
    p("The live rollback is a design exercise and has not been run here. Keep your local drill evidence separate from any claims about the intended deployment. Include a list of remaining hardware or service checks with the role responsible for each.", "Quay lui trên hệ thống thật là phần đọc hiểu thiết kế, chưa chạy ở đây. Bạn giữ bằng chứng diễn tập cục bộ riêng với khẳng định về triển khai dự kiến. Kèm danh sách phép kiểm phần cứng hoặc dịch vụ còn cần làm cùng vai trò phụ trách từng mục."),
    bang(
      [["Criterion", "Tiêu chí"],["Evidence to submit", "Bằng chứng nộp"],["Points", "Điểm"]],
      [["Runbook", "Runbook"],["Trigger and decision authority", "Điều kiện kích hoạt và quyền quyết định"],["4", "4"]],
      [["Rollback drill", "Diễn tập quay lui"],["Observed versions and recovery", "Phiên bản quan sát và phục hồi"],["4", "4"]],
      [["Anomaly card", "Hồ sơ bất thường"],["Scope and evaluation", "Phạm vi và đánh giá"],["4", "4"]],
      [["Assistant card", "Hồ sơ trợ lý"],["Route and limitations", "Tuyến và giới hạn"],["4", "4"]],
      [["Handover", "Bàn giao"],["Project checklist and interview story", "Danh sách dự án và câu chuyện phỏng vấn"],["4", "4"]],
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
      ["What would make you pause a rollback?", "Điều gì khiến bạn tạm dừng quay lui?"],
      ["Identify the conditions in your runbook. Explain which evidence you would need before resuming the change.", "Bạn xác định điều kiện trong runbook. Giải thích cần bằng chứng nào trước khi tiếp tục thay đổi."],
    ],
    [
      ["How can you tell the service recovered?", "Bạn biết dịch vụ đã phục hồi thế nào?"],
      ["Show the observed prediction versions and the behavior on reference inputs. Compare them with your recovery criteria.", "Bạn chỉ phiên bản dự đoán quan sát được và hành vi trên đầu vào tham chiếu. Đối chiếu với tiêu chí phục hồi."],
    ],
    [
      ["Which limitations belong on the assistant card?", "Giới hạn nào cần ghi trên hồ sơ trợ lý?"],
      ["Identify the tasks and routes you actually evaluated. Describe what remains uncertain outside that scope.", "Bạn xác định tác vụ và tuyến thực sự đã đánh giá. Mô tả điều còn chưa chắc ngoài phạm vi ấy."],
    ],
    [
      ["Can another engineer repeat your decision?", "Kỹ sư khác có thể lặp quyết định của bạn không?"],
      ["Give them the alert and the runbook without extra explanation. Record the first point where they need information you omitted.", "Bạn đưa cảnh báo và runbook mà không giải thích thêm. Ghi điểm đầu tiên họ cần thông tin bạn bỏ sót."],
    ],
  ],
  phongVan: [
    [
      ["Tell me about an incident you handled.", "Bạn kể về một sự cố mình đã xử lý được không?"],
      ["“In my LabFlow drill, I had to decide whether a model change explained the warnings. I’d show you the comparison I used, the action I took and the check that told me whether recovery was complete.”", "“Trong đợt diễn tập LabFlow, em phải xác định việc đổi model có giải thích được cảnh báo không. Em sẽ trình bày phép so đã dùng, hành động đã thực hiện và phép kiểm cho biết phục hồi đã xong chưa.”"],
    ],
    [
      ["What would you improve before a real launch?", "Bạn sẽ cải thiện gì trước khi mở thật?"],
      ["“I’d start with the assumption that carries the greatest risk for the operator. I’d describe the test I still need to run and the result that would cause me to delay the launch.”", "“Em bắt đầu từ giả định gây rủi ro lớn nhất cho nhân viên vận hành. Em sẽ mô tả phép thử còn cần chạy và kết quả nào khiến em hoãn mở dịch vụ.”"],
    ],
  ],
  tiep: null,
  lien: [
    link('mlops-llmops', 'mlops-4-4-model-card', ["4.4 — Model cards, datasheets and the information that must travel with a model", "4.4 — Model card, datasheet và thông tin phải đi kèm model"]),
    link('mlops-llmops', 'mlops-12-1-ml-system-design', ["12.1 — ML system design interviews: recommendation, search ranking, fraud detection, an LLM assistant", "12.1 — Phỏng vấn thiết kế hệ thống ML: gợi ý, xếp hạng tìm kiếm, phát hiện gian lận, trợ lý LLM"]),
    link('mlops-llmops', 'mlops-12-2-su-co-kinh-dien', ["12.2 — Classic MLOps incidents and how to tell them in an interview", "12.2 — Sự cố MLOps kinh điển và cách kể khi phỏng vấn"]),
  ],
});
