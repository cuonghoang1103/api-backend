import { bai, h, p, loi, soDo, chay, link, mau } from './_chung.mjs';

const data = link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có");

export default bai({
  lead: ["The team has two tree models and a screenshot of a promising score. Nobody remembers which depth produced it, and the screenshot says nothing about the feature list. You will build an experiment record in MLflow and retrieve the evidence that lets a colleague compare the runs.","Đội có hai model cây và ảnh chụp màn hình một điểm số triển vọng. Chẳng ai nhớ độ sâu nào tạo ra điểm ấy, ảnh cũng không cho biết danh sách đặc trưng. Bạn sẽ dựng hồ sơ thí nghiệm trong MLflow rồi lấy lại bằng chứng để đồng nghiệp so các lượt chạy."],
  noiDung: [
    h("What belongs in a run?", "Một lượt chạy cần ghi gì?"),
    p("An experiment groups attempts to answer the same question. Here the question is how much tree depth helps on September bookings. Each attempt is a run, with its own identifier, status and start time. Give the experiment a stable name and let the run name tell a reader what changed.", "Thí nghiệm (experiment) gom các lần thử trả lời cùng một câu hỏi. Ở đây ta hỏi độ sâu của cây giúp ích bao nhiêu với lượt đặt tháng 9. Mỗi lần thử là một lượt chạy (run) có mã, trạng thái và giờ bắt đầu riêng. Bạn đặt tên ổn định cho thí nghiệm rồi dùng tên lượt để người đọc biết thứ gì đổi."),
    p("A parameter describes a choice made before fitting, such as maximum depth. A metric measures a result, such as the September AUC. An artifact is a file you want to keep, such as a list of feature names or an evaluation report. These three categories let a colleague filter by a choice, sort by an outcome and inspect the supporting material.", "Tham số (parameter) mô tả lựa chọn trước lúc học như độ sâu tối đa. Chỉ số (metric) đo kết quả như AUC tháng 9. Artifact là tệp muốn giữ, chẳng hạn danh sách tên đặc trưng hoặc báo cáo đánh giá. Nhờ ba loại này, đồng nghiệp có thể lọc theo lựa chọn, sắp theo kết quả và xem tài liệu đi kèm."),
    soDo("A[Training script] --> B[MLflow run] --> C[Parameters and metrics] --> D[Comparison]", "A[Script huấn luyện] --> B[Lượt MLflow] --> C[Tham số và chỉ số] --> D[So sánh]"),
    h("A local record you can reopen", "Hồ sơ cục bộ có thể mở lại"),
    p("Use an isolated lab directory with MLflow installed. In a POSIX shell, set the tracking address before starting Python. The three slashes mark a SQLite database, and the absolute working directory supplies the fourth slash on Unix. This keeps the database in the same place even when you inspect it from a different directory.", "Bạn dùng thư mục lab riêng có MLflow. Trong shell POSIX, đặt địa chỉ theo dõi trước khi mở Python. Ba dấu gạch chéo chỉ cơ sở dữ liệu SQLite, đường dẫn tuyệt đối của thư mục làm việc thêm dấu thứ tư trên Unix. Nhờ vậy cơ sở dữ liệu vẫn ở nguyên chỗ khi bạn xem từ thư mục khác."),
    mau('bash', 'export MLFLOW_TRACKING_URI="sqlite:///$PWD/lab.db"\nexport MLFLOW_DISABLE_TELEMETRY=true\nexport MLFLOW_DISABLE_AGENT_HINT=1'),
    p("The first run can print database initialization messages. Compare the printed results of the experiment and keep the database and artifact directory together. Each run gets its own identifier, so two repetitions can agree on the metric while still appearing as two records.", "Lần chạy đầu có thể in thông báo khởi tạo cơ sở dữ liệu. Bạn đối chiếu kết quả thí nghiệm được in ra rồi giữ cơ sở dữ liệu và thư mục artifact cùng nhau. Mỗi lượt có mã riêng nên hai lần lặp có thể khớp chỉ số mà vẫn hiện thành hai bản ghi."),
    h("Record two attempts", "Ghi lại hai lần thử"),
    p("The script sets the experiment before entering the loop. Each with block opens a new run and closes it at the end. The depth is recorded as a parameter, and the fitted model produces the probabilities used to calculate the metric named sep_auc.", "Script đặt thí nghiệm trước khi vào vòng lặp. Mỗi khối with mở lượt mới rồi đóng khi kết thúc. Độ sâu được ghi thành tham số, model đã học sinh xác suất để tính chỉ số tên sep_auc."),
    p("The text artifact puts the seven columns on separate lines, preserving the input order. Finally the search retrieves the most recent two runs in the experiment and sorts them by depth for display. Use a fresh experiment or keep the run identifiers if several people are writing to the same experiment at once.", "Artifact văn bản đặt bảy cột trên từng dòng, giữ thứ tự đầu vào. Cuối cùng phép tìm lấy hai lượt gần nhất trong thí nghiệm rồi sắp theo độ sâu để hiển thị. Bạn dùng thí nghiệm mới hoặc giữ mã lượt nếu nhiều người đang ghi vào cùng thí nghiệm."),
    p("Why keep the feature file if you already have the code? A reviewer can open features.txt beside a particular run and see the exact order used that day. If a later change moves the reminder column, that file gives the reviewer a concrete difference to investigate before rerunning the experiment.", "Vì sao giữ tệp đặc trưng khi đã có mã? Người duyệt mở features.txt cạnh một lượt cụ thể là thấy thứ tự thật sự dùng hôm ấy. Nếu bản sau dời cột nhắc lịch, tệp ấy cho người duyệt một khác biệt cụ thể để điều tra trước khi chạy lại."),
    p("Use the dataset from "+data[0]+". Keep train.py and noshow.csv in the working directory. Save the example as check.py and run python check.py. The output below is standard output, with warnings and library logs on the error stream.", "Dùng bộ dữ liệu ở "+data[1]+". Đặt train.py và noshow.csv trong thư mục làm việc. Lưu ví dụ thành check.py rồi chạy python check.py. Phần kết quả dưới đây là đầu ra chuẩn, cảnh báo và nhật ký thư viện đi qua luồng lỗi."),
    chay(`import mlflow
from train import *

experiment = mlflow.set_experiment("LabFlow")

for depth in (1, 3):
    with mlflow.start_run(run_name=f"depth-{depth}") as run:
        mlflow.log_param("max_depth", depth)
        model = fit(HistGradientBoostingClassifier(max_depth=depth, random_state=0))
        score = model.predict_proba(sep[cols])[:, 1]
        mlflow.log_metric("sep_auc", roc_auc_score(sep.no_show, score))
        mlflow.log_text("\\n".join(cols), "features.txt")

runs = mlflow.search_runs(experiment_ids=[experiment.experiment_id], output_format="list", max_results=2)
for run in sorted(runs, key=lambda r: r.data.params["max_depth"]):
    print(run.data.params["max_depth"], round(run.data.metrics["sep_auc"], 3))`, `1 0.779
3 0.774`, 'python'),
    p("Depth one wins this particular comparison by about five thousandths. AUC measures how well scores rank absences above attendances. It says little about the accuracy of the probabilities, and such a small difference on one month deserves confirmation before a release.", "Độ sâu một thắng phép so này khoảng năm phần nghìn. AUC đo khả năng xếp lượt vắng trên lượt có mặt. Nó cho biết ít về độ chính xác xác suất, còn chênh lệch nhỏ trong một tháng cần được xác nhận trước lúc phát hành."),
    p("For local inspection, the usual command is mlflow ui with the tracking address set in the same shell. The interface is for reading here and was not started. Open the experiment, select the two runs and inspect the feature file next to the metrics. This example saves evidence only, so a deployment team would still need the fitted pipeline as a separate artifact.", "Để xem cục bộ, lệnh thường dùng là mlflow ui với địa chỉ theo dõi đặt trong cùng shell. Phần giao diện để đọc hiểu, chưa chạy ở đây. Bạn mở thí nghiệm, chọn hai lượt rồi xem tệp đặc trưng cạnh chỉ số. Ví dụ này chỉ lưu bằng chứng nên đội triển khai vẫn cần pipeline đã học dưới dạng artifact riêng."),
    h("Automatic capture and its limits", "Ghi tự động và giới hạn"),
    p("Call mlflow.sklearn.autolog() before fitting to record parameters, metrics and the model automatically. In LabFlow, a metric starting with training_ describes the rows the model learned from. That is why the example explicitly records sep_auc on September bookings. The two scores answer different questions.", "Bạn gọi mlflow.sklearn.autolog() trước khi khớp để tự ghi tham số, chỉ số và model. Ở LabFlow, chỉ số bắt đầu bằng training_ mô tả những dòng model đã học. Vì thế ví dụ chủ động ghi sep_auc trên lượt đặt tháng 9. Hai điểm trả lời hai câu hỏi khác nhau."),
    p("In MLflow 3.19 the automatic scikit-learn path uses cloudpickle by default, whereas mlflow.sklearn.log_model defaults to skops. If your team wants to avoid pickle, specify mlflow.sklearn.autolog(serialization_format=\"skops\") and inspect the serialization_format entry in MLmodel before handing the file to the serving team.", "Trong MLflow 3.19, đường ghi tự động cho scikit-learn mặc định dùng cloudpickle, còn mlflow.sklearn.log_model mặc định dùng skops. Nếu đội muốn tránh pickle, bạn chỉ rõ mlflow.sklearn.autolog(serialization_format=\"skops\") rồi xem mục serialization_format trong MLmodel trước khi giao tệp cho đội phục vụ."),
    loi("A team enables automatic capture and assumes it has recorded the validation window. The library can see a fit call but may have no idea why September was chosen. The next reviewer then compares two scores measured on different months.", "Có đội bật ghi tự động rồi cho rằng đã lưu khoảng đánh giá. Thư viện thấy lời gọi fit nhưng có thể chẳng biết vì sao chọn tháng 9. Người duyệt tiếp theo lại so hai điểm đo ở hai tháng khác nhau."),
    h("When another person needs access", "Khi người khác cần truy cập"),
    p("A shared MLflow server can keep searchable records in PostgreSQL and artifacts in the object store. The training client sends its records to the server address. With artifact transfers proxied through the server, the server needs access to the bucket and the client needs access to the tracking endpoint. This shared setup is for reading, untested here.", "Máy chủ MLflow dùng chung có thể giữ bản ghi tra cứu trong PostgreSQL và artifact trong kho đối tượng. Bên huấn luyện gửi hồ sơ tới địa chỉ máy chủ. Khi chuyển artifact qua máy chủ, máy chủ cần quyền tới bucket còn bên gọi cần quyền tới địa chỉ tracking. Cấu hình dùng chung này để đọc hiểu, chưa chạy ở đây."),
    p("A hosted service such as Weights &amp; Biases is another option when maintaining a tracking server would take time away from experiments. Compare the team's access requirements, where artifacts may be stored and how to export an experiment. Try recovering a run before committing the team to either arrangement.", "Dịch vụ quản lý sẵn như Weights &amp; Biases là lựa chọn khác khi bảo trì máy chủ theo dõi chiếm thời gian thí nghiệm. Bạn so yêu cầu truy cập của đội, nơi được phép lưu artifact và cách xuất thí nghiệm. Thử lấy lại một lượt trước khi chốt phương án cho cả đội."),
    h("How to read a misleading comparison", "Cách đọc một phép so dễ gây nhầm"),
    p("A month later a reviewer sorts every run by AUC and picks a new winner. The winning run used September for training and measured its score on those same rows. The chart is accurate, yet the conclusion is weak because the model was allowed to learn from the examples used to judge it.", "Một tháng sau, người duyệt sắp mọi lượt theo AUC rồi chọn bản thắng mới. Lượt thắng dùng tháng 9 để học và đo điểm trên chính các dòng ấy. Biểu đồ đúng nhưng kết luận thiếu cơ sở vì model được học từ những ví dụ dùng để chấm nó."),
    p("To make the comparison useful, record the snapshot identifier, training dates, validation dates and definition of the target. Add the training code revision and the feature list. A colleague can then filter the experiment to runs that share those conditions before sorting by score.", "Để phép so có ích, bạn ghi mã ảnh chụp dữ liệu, ngày học, ngày kiểm và định nghĩa đích dự đoán. Thêm phiên bản mã huấn luyện và danh sách đặc trưng. Đồng nghiệp khi ấy lọc được thí nghiệm để lấy lượt chung điều kiện trước khi sắp theo điểm."),
    p("There is another trap when a run logs the same metric at several training steps. A single displayed value may summarize the latest step while the best score came earlier. Save the step number with each observation and identify which checkpoint you intend to serve. A checkpoint is the saved state of training at one point in time.", "Còn một bẫy khi lượt chạy ghi cùng chỉ số ở nhiều bước học. Một giá trị hiển thị có thể tóm tắt bước gần nhất trong khi điểm tốt nhất đến sớm hơn. Bạn lưu số bước với từng lần đo và chỉ rõ muốn phục vụ điểm kiểm nào. Điểm kiểm (checkpoint) là trạng thái huấn luyện được lưu tại một thời điểm."),
    p("In the depth comparison each run logs a single value per window, so there is no ambiguity about the step. The next exercise changes the retrieval method so even a busy tracking server cannot quietly substitute a colleague's result for yours.", "Trong phép so độ sâu, mỗi lượt ghi một giá trị mỗi giai đoạn nên chẳng có nhập nhằng về bước. Bài tập sau đổi cách lấy dữ liệu để ngay cả máy chủ tracking bận rộn cũng khó âm thầm thay kết quả của bạn bằng kết quả đồng nghiệp.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["Create a separate experiment. Run depths three and one in that order, retain both identifiers, and log AUC separately for September and the later bookings.","Tạo thí nghiệm riêng. Chạy độ sâu ba rồi một, giữ cả hai mã và ghi AUC riêng cho tháng 9 và lượt đặt về sau."],
    ["Retrieve the two exact runs and sort them by September score. Decide whether the later data reverses the order and write down what else you would need before approving a model.","Lấy đúng hai lượt rồi sắp theo điểm tháng 9. Xem dữ liệu sau có đảo thứ tự không và ghi thêm điều cần có trước khi duyệt model."]
  ],
  giai: [
    chay(`import mlflow
from train import *

exp = mlflow.set_experiment("LabFlow-compare")
ids = []
for depth in (3, 1):
    with mlflow.start_run() as run:
        ids.append(run.info.run_id)
        mlflow.log_param("depth", depth)
        model = fit(HistGradientBoostingClassifier(max_depth=depth, random_state=0))
        for name, sample in (("sep", sep), ("later", later)):
            score = model.predict_proba(sample[cols])[:, 1]
            mlflow.log_metric(name, roc_auc_score(sample.no_show, score))
runs = [mlflow.get_run(key) for key in ids]
for run in sorted(runs, key=lambda r: -r.data.metrics["sep"]):
    print(run.data.params["depth"], *(round(run.data.metrics[k], 3) for k in ("sep", "later")))`, `1 0.779 0.728
3 0.774 0.724`, 'python'),
    p("The order stays the same, but both scores fall on the later sample. The run identifiers keep this comparison stable even after another experiment starts. Before approval, inspect average predicted probabilities and the actual absence rate in both periods.", "Thứ tự giữ nguyên nhưng cả hai điểm đều giảm trên mẫu sau. Mã lượt giúp phép so ổn định cả khi có thí nghiệm khác bắt đầu. Trước khi duyệt, bạn xem xác suất dự đoán trung bình và tỷ lệ vắng thật của cả hai giai đoạn.")
  ],
  tuKiem: [
    [["Why save depth as a parameter?","Vì sao lưu độ sâu thành tham số?"],["It is chosen before training. Filtering by that choice lets you examine the results of several comparable runs.","Độ sâu được chọn trước khi học. Lọc theo lựa chọn ấy giúp bạn xem kết quả nhiều lượt tương đương."]],
    [["What happens if you lose the artifact directory?","Mất thư mục artifact thì sao?"],["The database can still show the metrics. The files that explain those metrics may be unavailable even though their references remain.","Cơ sở dữ liệu vẫn có thể hiện chỉ số. Các tệp giải thích chỉ số có thể mất dù đường dẫn còn đó."]],
    [["Why give two evaluation windows distinct metric names?","Vì sao đặt tên chỉ số riêng cho hai khoảng đánh giá?"],["They answer different questions. Separate names make the comparison visible without asking the reader to reconstruct the evaluation order.","Hai khoảng trả lời hai câu hỏi khác nhau. Tên riêng giúp so trực tiếp mà người đọc khỏi dựng lại thứ tự đánh giá."]],
    [["What does a finished run guarantee?","Lượt hoàn tất đảm bảo gì?"],["It tells you the run ended successfully. Approval still depends on whether its evidence satisfies the release criteria.","Nó cho biết lượt đã kết thúc thành công. Duyệt hay không còn tuỳ bằng chứng có đạt tiêu chí phát hành."]]
  ],
  phongVan: [
    [["What did you log in your experiment?","Bạn đã ghi gì trong thí nghiệm?"],["“I logged depth, September AUC and the ordered feature list. Then I retrieved two exact runs to compare their results after the policy changed.”","“Em ghi độ sâu, AUC tháng 9 và danh sách đặc trưng theo thứ tự. Sau đó em lấy đúng hai lượt để so kết quả sau khi quy định đổi.”"]],
    [["When would you trust autologging?","Khi nào bạn tin ghi tự động?"],["“I would run a small trial and inspect the captured fields. I would still log the dataset identity and evaluation window explicitly, because those explain what the score means.”","“Em chạy thử nhỏ rồi xem các trường đã thu được. Em vẫn ghi rõ mã bộ dữ liệu và khoảng đánh giá vì chúng giải thích ý nghĩa điểm số.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-2-3-moi-truong-co-dinh", "2.3 — Pinning the environment: lockfiles, Docker images, seeds and determinism on GPU", "2.3 — Cố định môi trường: lockfile, ảnh Docker, seed và tính tất định trên GPU"),
  lien: [
    link("spark-lakehouse", "spark-lh-5-4-time-travel", "5.4 — Time travel, restore and auditing", "5.4 — Time travel, khôi phục và kiểm toán"),
    link("mlops-llmops", "mlops-4-2-dinh-dang", "4.2 — Model formats: pickle, ONNX, safetensors, GGUF", "4.2 — Định dạng model: pickle, ONNX, safetensors, GGUF"),
    link("mlops-llmops", "mlops-4-3-chuoi-cung-ung-model", "4.3 — Model supply-chain security: unsafe pickles, signing and provenance", "4.3 — An toàn chuỗi cung ứng model: pickle độc, ký số và nguồn gốc"),
    link("mlops-llmops", "mlops-4-1-registry", "4.1 — MLflow Model Registry: versions, aliases and promotion", "4.1 — MLflow Model Registry: phiên bản, alias và thăng cấp")
  ],
});
