import { bai, h, p, loi, bang, link, soDo } from './_chung.mjs';

export const bai132 = bai({
  lead: ["The operator sees a warning at 10:15 and asks which training data made that reading look unusual. Your notebook has a working NumPy model, but the file on the server is simply called latest. Your assignment is to produce a repeatable training run and a registry entry that can answer the operator’s question a month later.", "Nhân viên vận hành thấy cảnh báo lúc 10:15 và hỏi dữ liệu huấn luyện nào khiến số đo đó trông bất thường. Notebook có model NumPy chạy được nhưng tệp trên máy chủ chỉ tên latest. Nhiệm vụ của bạn là tạo lượt huấn luyện lặp lại được cùng mục đăng ký có thể trả lời câu hỏi ấy một tháng sau."],
  noiDung: [
    h("Bring the notebook into the project", "Đưa notebook vào dự án"),
    p("Start with the anomaly exercise from Math for ML linked below or your own NumPy implementation of the same task. Write down the feature order, the fitted parameters and the rule that converts a score into an alert. Keep a copy of a known input and its score so you can check the packaged model against the notebook.", "Bạn bắt đầu từ bài bất thường của Math for ML bên dưới hoặc bản NumPy tự viết cho cùng tác vụ. Ghi thứ tự đặc trưng, tham số đã học và luật chuyển điểm thành cảnh báo. Giữ một đầu vào đã biết cùng điểm để đối chiếu model đóng gói với notebook."),
    p("Use the sensor contract from the architecture exercise. If the upstream data is unavailable, create a fictional sequence with timestamps, a few known anomalies and a period of ordinary operation. Record the generator settings and keep the evaluation period separate from the examples used to fit any parameters.", "Bạn dùng hợp đồng cảm biến ở bài kiến trúc. Nếu thiếu dữ liệu đầu nguồn, hãy tạo chuỗi giả lập có mốc thời gian, vài bất thường đã biết và một khoảng hoạt động bình thường. Ghi cấu hình bộ sinh và tách giai đoạn đánh giá khỏi ví dụ dùng để khớp tham số."),
    p("The shared booking dataset from lesson 0.1 describes a different prediction target. Its no-show label cannot tell you whether a sensor was faulty. Keep the sensor data source explicit so a future maintainer can trace a warning to the right experiment.", "Bộ dữ liệu đặt phòng ở bài 0.1 mô tả mục tiêu dự đoán khác. Nhãn vắng mặt không cho biết cảm biến có hỏng không. Bạn ghi rõ nguồn dữ liệu cảm biến để người bảo trì sau này lần cảnh báo về đúng thí nghiệm."),
    h("Make each step independently inspectable", "Để từng bước có thể kiểm tra riêng"),
    p("The notebook can tell you what happened at 10:15 only if you still have the inputs and the fitted model from that run. A training pipeline makes those dependencies visible by giving each step named inputs and outputs. Draw the steps so a colleague can repeat the evaluation without fitting again and locate the exact file that passed the quality gate.", "Notebook chỉ giúp bạn giải thích chuyện lúc 10:15 nếu còn giữ đầu vào và model đã khớp của lượt ấy. Pipeline huấn luyện làm rõ các phụ thuộc bằng cách đặt tên đầu vào và đầu ra từng bước. Bạn vẽ sao cho đồng nghiệp có thể chạy lại đánh giá mà không cần khớp lại và tìm đúng tệp đã qua cổng chất lượng."),
    soDo(`D[Versioned data] --> F[Feature preparation] --> T[Fit] --> E[Evaluate] --> G[Quality gate] --> R[Registry]`, `D[Dữ liệu có phiên bản] --> F[Chuẩn bị đặc trưng] --> T[Khớp model] --> E[Đánh giá] --> G[Cổng chất lượng] --> R[Kho đăng ký]`),
    bang(
      [["Stage", "Bước"],["Input reference", "Tham chiếu đầu vào"],["Output reference", "Tham chiếu đầu ra"],["Check to run", "Phép kiểm"]],
      [["Selection", "Chọn dữ liệu"],["…", "…"],["…", "…"],["…", "…"]],
      [["Feature preparation", "Chuẩn bị đặc trưng"],["…", "…"],["…", "…"],["…", "…"]],
      [["Training", "Huấn luyện"],["…", "…"],["…", "…"],["…", "…"]],
      [["Evaluation", "Đánh giá"],["…", "…"],["…", "…"],["…", "…"]],
      [["Registration", "Đăng ký"],["…", "…"],["…", "…"],["…", "…"]],
    ),
    p("A useful failure case is a sensor that starts reporting a different unit under the same column name. Decide how your pipeline recognizes the mismatch before fitting. Document the behavior when the input contains no usable rows or when the feature order disagrees with the serving contract.", "Một ca lỗi hữu ích là cảm biến bắt đầu báo đơn vị khác dưới cùng tên cột. Bạn quyết định pipeline nhận ra lệch đơn vị thế nào trước khi khớp model. Ghi hành vi khi đầu vào không có dòng dùng được hoặc thứ tự đặc trưng khác hợp đồng phục vụ."),
    h("What the registry must remember", "Kho đăng ký phải nhớ gì?"),
    p("If you rerun the notebook tomorrow, how will you find today’s fitted arrays? MLflow Tracking ties parameters, measurements and files to a run. The registry gives the model version a lasting identity even when an alias moves. The S3-compatible object store, SeaweedFS in the lesson 0.1 lab, holds files such as the fitted arrays and feature contract.", "Nếu mai chạy lại notebook, bạn tìm mảng đã khớp hôm nay ở đâu? MLflow Tracking nối tham số, số đo và tệp với từng lượt chạy. Kho đăng ký cho phiên bản model một mã lâu dài dù bí danh có đổi chỗ. Kho đối tượng tương thích S3, cụ thể là SeaweedFS trong phòng lab bài 0.1, giữ các tệp như mảng đã khớp và hợp đồng đặc trưng."),
    p("Design the mapping from a registry entry back to the run, the storage location and the data snapshot. In the laptop exercise you may use a local directory and a small manifest to represent these relationships. If you already have a local tracking server, you may record the run there and document how you retrieved it.", "Bạn thiết kế cách lần từ mục đăng ký về lượt chạy, nơi lưu và bản dữ liệu. Trong bài laptop có thể dùng thư mục cục bộ và bản kê nhỏ để biểu diễn quan hệ. Nếu đã có tracking server cục bộ, bạn có thể ghi lượt chạy ở đó rồi mô tả cách truy xuất."),
    p("The combined MLflow and SeaweedFS setup is for design review and has not been run here. Note which parts you exercised locally. If the serving process runs under another identity, what test would establish that it can read the object you registered?", "Phần kết hợp MLflow với SeaweedFS chỉ để đọc hiểu thiết kế, chưa chạy ở đây. Bạn ghi phần nào đã thử cục bộ. Nếu tiến trình phục vụ chạy dưới danh tính khác, phép thử nào sẽ chứng minh nó đọc được đối tượng bạn vừa đăng ký?"),
    h("Set a gate before looking at the candidate", "Đặt cổng trước khi xem ứng viên"),
    p("The operator can investigate only a limited number of alarms in a shift. Choose a measure of missed anomalies and a measure of unnecessary alerts, then state how each influences the release decision. Include the number of labeled examples so the reviewer can interpret a percentage based on a very small sample.", "Nhân viên chỉ điều tra được số cảnh báo giới hạn mỗi ca. Bạn chọn chỉ số bất thường bị bỏ sót và chỉ số cảnh báo thừa rồi nêu mỗi số ảnh hưởng quyết định phát hành thế nào. Ghi số ví dụ có nhãn để người duyệt hiểu tỷ lệ tính trên mẫu rất nhỏ."),
    loi("A developer tunes the threshold against the final evaluation period because the first report looks disappointing. The next report appears better partly because the model was adjusted to those examples. Reserve independent evidence and explain which data influenced your threshold.", "Có bạn chỉnh ngưỡng theo giai đoạn đánh giá cuối vì báo cáo đầu trông đáng thất vọng. Báo cáo sau đẹp hơn một phần vì model đã được điều chỉnh theo những ví dụ ấy. Bạn dành bằng chứng độc lập và giải thích dữ liệu nào ảnh hưởng ngưỡng."),
    h("A second run with one intentional change", "Lượt chạy thứ hai chỉ đổi một điều"),
    p("A teammate adds one new day of readings to the historical snapshot and asks whether the fitted parameters should change. Before running the pipeline, predict which steps will see different inputs. Write down the expected effect on the run identifier, the evaluation period and the artifact stored for the previous version.", "Đồng đội thêm một ngày số đo vào bản dữ liệu lịch sử rồi hỏi liệu tham số đã khớp có nên đổi không. Trước khi chạy pipeline, bạn dự đoán bước nào sẽ thấy đầu vào khác. Ghi tác động dự kiến lên mã lượt chạy, giai đoạn đánh giá và tệp lưu cho phiên bản trước."),
    p("After the run, ask the operator to retrieve the original score using the original record. If you can recover the new score but lose the old one, explain which part of the versioning scheme failed to meet the original requirement. Keep both predictions and the corresponding input references for the rollback exercise.", "Sau lượt chạy, bạn nhờ nhân viên lấy điểm ban đầu từ hồ sơ ban đầu. Nếu lấy được điểm mới nhưng mất điểm cũ, hãy giải thích phần nào của cách đánh phiên bản không đáp ứng yêu cầu gốc. Giữ cả hai dự đoán và tham chiếu đầu vào tương ứng cho bài quay lui."),
    p("A colleague may also ask whether the same reading would be scored differently in the live service. Include a fixture that goes through the serving interface from the architecture exercise. Record the values received by the model after feature preparation and compare their order and units with the training contract.", "Đồng nghiệp cũng có thể hỏi liệu cùng số đo có nhận điểm khác trong dịch vụ thật không. Bạn thêm ca mẫu đi qua giao diện phục vụ từ bài kiến trúc. Ghi giá trị model nhận sau khi chuẩn bị đặc trưng rồi đối chiếu thứ tự và đơn vị với hợp đồng huấn luyện."),
  ],
  phut: 40,
  may: true,
  duAn: true,
  viec: [
    ["Use the first ten minutes to inventory the notebook inputs, fit settings and output files. Choose a data version and a time split, then fill in the stage table. Specify which changes should force a fresh fit.", "Bạn dùng mười phút đầu liệt kê đầu vào notebook, cấu hình khớp và tệp đầu ra. Chọn phiên bản dữ liệu và mốc chia theo thời gian rồi điền bảng các bước. Nêu thay đổi nào phải khớp lại."],
    ["Spend fifteen minutes extracting the fit and evaluation into a script that runs locally. Save the chosen settings and fitted parameters, then reload them in a fresh process and compare the score on the reference input. State your numerical tolerance before comparing.", "Bạn dành mười lăm phút tách việc khớp và đánh giá thành script chạy cục bộ. Lưu cấu hình đã chọn cùng tham số đã khớp rồi nạp lại ở tiến trình mới và so điểm trên đầu vào tham chiếu. Nêu sai số số học chấp nhận được trước khi so."],
    ["Use the final fifteen minutes to implement a local quality check suitable for continuous integration. Run one passing and one deliberately failing fixture, record the exit status and demonstrate that the failed candidate cannot replace the approved version. Leave the deployment decision for a human reviewer.", "Bạn dùng mười lăm phút cuối dựng phép kiểm chất lượng cục bộ phù hợp tích hợp liên tục. Chạy một ca đạt và một ca cố ý trượt, ghi mã thoát rồi chứng minh ứng viên trượt không thể thay bản đã duyệt. Quyết định triển khai dành cho người duyệt."],
  ],
  giai: [
    h("Hints for a reproducibility review", "Gợi ý khi duyệt khả năng tái lập"),
    p("Hand the run reference to a colleague without telling them which notebook cells you executed. Ask them to locate the fitted artifact and explain what would happen if they ran the training step again with the same input. Record any missing information they discover.", "Bạn đưa mã lượt chạy cho đồng nghiệp mà không nói đã chạy ô notebook nào. Nhờ họ tìm tệp đã khớp và giải thích chuyện gì xảy ra nếu chạy lại bước huấn luyện với cùng đầu vào. Ghi thông tin còn thiếu họ phát hiện."),
    p("How will you store NumPy parameters so that loading them does not require executing unfamiliar code? Revisit lesson 4.3 and consider <code>numpy.load(..., allow_pickle=False)</code> for numeric arrays. Decide where the reader will find the column names, units and threshold that give those numbers meaning.", "Bạn lưu tham số NumPy ở định dạng nào để người nạp khỏi phải chạy mã lạ? Xem lại bài 4.3 rồi cân nhắc <code>numpy.load(..., allow_pickle=False)</code> cho mảng số. Bạn chọn nơi lưu tên cột, đơn vị và ngưỡng để người đọc hiểu các con số ấy."),
    bang(
      [["Criterion", "Tiêu chí"],["Evidence to submit", "Bằng chứng nộp"],["Points", "Điểm"]],
      [["Data lineage", "Nguồn gốc dữ liệu"],["Snapshot and feature definition", "Bản dữ liệu và định nghĩa đặc trưng"],["4", "4"]],
      [["Repeatable training", "Huấn luyện lặp lại"],["Settings and rerun evidence", "Cấu hình và bằng chứng chạy lại"],["4", "4"]],
      [["Artifact integrity", "Tính toàn vẹn tệp"],["Reload comparison", "Đối chiếu khi nạp lại"],["4", "4"]],
      [["Quality gate", "Cổng chất lượng"],["Passing and failing runs", "Lượt đạt và trượt"],["4", "4"]],
      [["Registry", "Kho đăng ký"],["Run and version lookup", "Tra lượt chạy và phiên bản"],["4", "4"]],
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
      ["What should invalidate a cached training result?", "Điều gì khiến kết quả huấn luyện lưu đệm hết hiệu lực?"],
      ["List the dependencies your fit step reads. Show how a change in one of them reaches the cache decision.", "Bạn liệt kê phụ thuộc bước khớp đọc. Chỉ cách thay đổi một phụ thuộc đi tới quyết định dùng cache."],
    ],
    [
      ["How can a reviewer check your threshold?", "Người duyệt kiểm ngưỡng của bạn thế nào?"],
      ["Point to the data used to select it and the separate evaluation results. Explain how the operator’s capacity enters the decision.", "Bạn chỉ dữ liệu dùng chọn ngưỡng và kết quả đánh giá riêng. Giải thích khả năng xử lý của nhân viên đi vào quyết định thế nào."],
    ],
    [
      ["Which version produced the warning?", "Phiên bản nào tạo cảnh báo?"],
      ["Trace the warning reference back to your registry entry. Show where you record the resolved version when an alias can move.", "Bạn lần mã cảnh báo về mục đăng ký. Chỉ nơi ghi phiên bản đã phân giải khi bí danh có thể đổi."],
    ],
    [
      ["What happens if the gate cannot read the report?", "Nếu cổng không đọc được báo cáo thì sao?"],
      ["Describe the release state in that case. Include a missing report in your local failure tests.", "Bạn mô tả trạng thái phát hành trong tình huống đó. Đưa báo cáo thiếu vào phép thử lỗi cục bộ."],
    ],
  ],
  phongVan: [
    [
      ["How did you turn a notebook into a pipeline?", "Bạn biến notebook thành pipeline thế nào?"],
      ["“I started with one reference prediction and used it to check the packaged model. I’d show you the run record and the evidence that somebody else could repeat the comparison.”", "“Em bắt đầu bằng một dự đoán tham chiếu rồi dùng nó kiểm model đóng gói. Em sẽ cho anh chị xem hồ sơ lượt chạy và bằng chứng người khác có thể lặp phép so.”"],
    ],
    [
      ["What prevents a bad model from reaching users?", "Điều gì ngăn model tệ tới người dùng?"],
      ["“I’d walk you through the failure fixture and the decision recorded by the gate. Then I’d show which version the serving process actually used after that failure.”", "“Em sẽ trình bày ca lỗi và quyết định cổng ghi lại. Sau đó em chỉ phiên bản tiến trình phục vụ thực sự dùng sau lần trượt ấy.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-13-3-phuc-vu-llm', ["13.3 — Serving a small open LLM with vLLM behind a gateway with fallback", "13.3 — Phục vụ một LLM mở cỡ nhỏ bằng vLLM sau gateway có dự phòng"]),
  lien: [
    link('mlops-llmops', 'mlops-4-3-chuoi-cung-ung-model', ["4.3 — Model supply-chain security", "4.3 — An toàn chuỗi cung ứng model"]),
    link('math-for-ml', 'math-ml-13-2-pca-gaussian', ["13.2 — PCA plus a multivariate Gaussian: an anomaly score from first principles", "13.2 — PCA cộng Gaussian nhiều chiều: điểm bất thường từ nguyên lý gốc"]),
    link('mlops-llmops', 'mlops-4-1-registry', ["4.1 — MLflow Model Registry: versions, aliases and promotion", "4.1 — MLflow Model Registry: phiên bản, alias và thăng cấp"]),
    link('mlops-llmops', 'mlops-0-1-cai-dat', ["0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có"]),
  ],
});
