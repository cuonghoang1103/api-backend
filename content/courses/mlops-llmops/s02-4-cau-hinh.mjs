import { bai, h, p, loi, soDo, chay, link, mau } from './_chung.mjs';

const data = link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có");

export default bai({
  lead: ["The person reviewing a LabFlow experiment finds three slightly different copies of train.py. Each has a different tree depth, and one also changes the learning rate. You will move those choices into a configuration file, run a controlled sweep and keep the winning settings traceable.","Người duyệt thí nghiệm LabFlow thấy ba bản train.py hơi khác nhau. Mỗi bản có độ sâu cây khác, một bản còn đổi tốc độ học. Bạn sẽ chuyển các lựa chọn ấy vào tệp cấu hình, quét có kiểm soát và giữ dấu vết bộ thông số thắng."],
  noiDung: [
    h("Separate a choice from the algorithm", "Tách lựa chọn khỏi thuật toán"),
    p("A hyperparameter is a value chosen before fitting, such as how deep a tree may grow. A learned parameter comes from the data, such as the threshold at a particular split. When you edit the implementation to try a new depth, a reviewer has to read code to discover a change that could have been a single configuration entry.", "Siêu tham số (hyperparameter) là giá trị chọn trước khi học, chẳng hạn cây được mọc sâu đến đâu. Tham số học được đến từ dữ liệu, như ngưỡng tại một chỗ chia cụ thể. Khi sửa phần triển khai để thử độ sâu mới, người duyệt phải đọc mã để tìm thay đổi vốn chỉ cần một mục cấu hình."),
    p("LabFlow has a default training recipe, a data selection and an evaluation policy. Keeping them in separate groups lets the team change the model without quietly moving the validation window. A run should save the final resolved configuration, meaning the actual values after all defaults and overrides have been applied.", "LabFlow có công thức học mặc định, cách chọn dữ liệu và chính sách đánh giá. Tách thành nhóm giúp đội đổi model mà không âm thầm dời khoảng kiểm. Mỗi lượt cần lưu cấu hình đã giải quyết xong, tức giá trị thật sau khi áp mọi mặc định và ghi đè."),
    soDo("A[Defaults] --> B[Experiment overrides] --> C[Resolved settings] --> D[Run record] --> E[Comparison]", "A[Mặc định] --> B[Ghi đè cho thí nghiệm] --> C[Cấu hình cuối] --> D[Hồ sơ lượt] --> E[So sánh]"),
    h("Read one small file before scaling up", "Đọc một tệp nhỏ trước khi mở rộng"),
    p("Save the following JSON as settings.json. The random state fixes the learner's random choices and the learning rate controls how much each additional tree contributes. We will keep both fixed while testing three depth limits.", "Lưu JSON sau thành settings.json. Trạng thái ngẫu nhiên cố định lựa chọn ngẫu nhiên của thuật toán, tốc độ học kiểm soát mức đóng góp của mỗi cây thêm vào. Ta giữ cả hai trong khi thử ba giới hạn độ sâu."),
    mau('json', `{"random_state": 0, "learning_rate": 0.1}`),
    h("A local record you can reopen", "Hồ sơ cục bộ có thể mở lại"),
    p("Use an isolated lab directory with MLflow installed. In a POSIX shell, set the tracking address before starting Python. The three slashes mark a SQLite database, and the absolute working directory supplies the fourth slash on Unix. This keeps the database in the same place even when you inspect it from a different directory.", "Bạn dùng thư mục lab riêng có MLflow. Trong shell POSIX, đặt địa chỉ theo dõi trước khi mở Python. Ba dấu gạch chéo chỉ cơ sở dữ liệu SQLite, đường dẫn tuyệt đối của thư mục làm việc thêm dấu thứ tư trên Unix. Nhờ vậy cơ sở dữ liệu vẫn ở nguyên chỗ khi bạn xem từ thư mục khác."),
    mau('bash', 'export MLFLOW_TRACKING_URI="sqlite:///$PWD/lab.db"\nexport MLFLOW_DISABLE_TELEMETRY=true\nexport MLFLOW_DISABLE_AGENT_HINT=1'),
    p("The first run can print database initialization messages. Compare the printed results of the experiment and keep the database and artifact directory together. Each run gets its own identifier, so two repetitions can agree on the metric while still appearing as two records.", "Lần chạy đầu có thể in thông báo khởi tạo cơ sở dữ liệu. Bạn đối chiếu kết quả thí nghiệm được in ra rồi giữ cơ sở dữ liệu và thư mục artifact cùng nhau. Mỗi lượt có mã riêng nên hai lần lặp có thể khớp chỉ số mà vẫn hiện thành hai bản ghi."),
    p("The script reads settings.json once so each trial starts from the same defaults. Inside the loop the dictionary expression copies those values and adds the current depth. Each new MLflow run records the resulting dictionary before the two stars pass it to the classifier as named arguments. The final lines measure AUC on September bookings, save it under sep_auc and print the depth beside the score.", "Script đọc settings.json một lần để mọi lần thử bắt đầu từ cùng mặc định. Trong vòng lặp, biểu thức từ điển sao chép các giá trị ấy rồi thêm độ sâu hiện tại. Mỗi lượt MLflow mới ghi từ điển kết quả trước khi hai dấu sao truyền nó vào bộ phân loại dưới dạng đối số có tên. Các dòng cuối đo AUC trên lượt đặt tháng 9, lưu dưới tên sep_auc rồi in độ sâu cạnh điểm."),
    p("Use the dataset from "+data[0]+". Keep train.py and noshow.csv in the working directory. Save the example as check.py and run python check.py. The output below is standard output, with warnings and library logs on the error stream.", "Dùng bộ dữ liệu ở "+data[1]+". Đặt train.py và noshow.csv trong thư mục làm việc. Lưu ví dụ thành check.py rồi chạy python check.py. Phần kết quả dưới đây là đầu ra chuẩn, cảnh báo và nhật ký thư viện đi qua luồng lỗi."),
    chay(`import json, mlflow
from train import *
from pathlib import Path

base = json.loads(Path("settings.json").read_text())
for depth in (1, 2, 3):
    params = {**base, "max_depth": depth}
    with mlflow.start_run():
        mlflow.log_params(params)
        model = fit(HistGradientBoostingClassifier(**params))
        auc = roc_auc_score(sep.no_show, model.predict_proba(sep[cols])[:, 1])
        mlflow.log_metric("sep_auc", auc)
        print(depth, f"{auc:.4f}")`, `1 0.7794
2 0.7780
3 0.7742`, 'python'),
    p("The loop is a sweep, a sequence of trials over a defined set of choices. Every trial uses the same training and validation rows. Depth one has the best September AUC in this grid, with depth two close behind. A larger tree can fit more combinations of features, but that extra flexibility may fit accidents in the training sample.", "Vòng lặp là một lượt quét (sweep), tức chuỗi lần thử trên tập lựa chọn xác định. Mọi lần dùng cùng dòng học và kiểm. Độ sâu một có AUC tháng 9 tốt nhất trong lưới này, độ sâu hai bám sát. Cây lớn khớp được nhiều tổ hợp đặc trưng hơn nhưng độ linh hoạt thêm ấy có thể khớp cả những ngẫu nhiên trong mẫu học."),
    h("What Hydra adds", "Hydra bổ sung gì?"),
    p("In a larger project the defaults might live in groups named data, model and evaluation. Hydra composes a configuration from those groups. A command-line override such as model.max_depth=2 changes a value in the model group for one invocation. The actual key depends on how the project defines its configuration.", "Trong dự án lớn, mặc định có thể nằm trong các nhóm data, model và evaluation. Hydra ghép cấu hình từ các nhóm ấy. Ghi đè từ dòng lệnh như model.max_depth=2 đổi giá trị trong nhóm model cho một lần gọi. Tên khoá thật phụ thuộc cách dự án định nghĩa cấu hình."),
    p("Imagine the source file says depth three but the operator passes depth two on the command line. Saving the source file alone would make the experiment look like a depth-three run. Save the composed settings and the overrides with the run, excluding any credentials or other private values.", "Giả sử tệp nguồn ghi độ sâu ba nhưng người vận hành truyền hai trên dòng lệnh. Chỉ lưu tệp nguồn sẽ khiến thí nghiệm trông như lượt chạy độ sâu ba. Bạn lưu cấu hình đã ghép và phần ghi đè cùng lượt, loại thông tin đăng nhập và giá trị riêng tư."),
    p("Hydra and Optuna are for reading here and have not been run. Hydra can launch multiple configurations, while Optuna can propose settings for successive trials based on earlier outcomes. A study groups those trials around an objective such as maximizing validation AUC. You define the search space, the number of trials and the rule for judging each one.", "Hydra và Optuna ở đây để đọc hiểu, chưa chạy. Hydra có thể khởi động nhiều cấu hình, còn Optuna đề xuất thông số cho lần thử tiếp theo dựa vào kết quả trước. Một nghiên cứu (study) gom các lần thử quanh mục tiêu như tối đa AUC kiểm định. Bạn định nghĩa không gian tìm kiếm, số lần thử và quy tắc chấm từng lần."),
    p("To connect the two, the hydra-optuna-sweeper plugin selects Optuna with hydra/sweeper=optuna. The --multirun flag, abbreviated -m, asks Hydra to launch several trials. Check the version selector before copying examples because the current Hydra 1.4 guide describes a release candidate while 1.3.8 is the stable version in this comparison.", "Để nối hai công cụ, plugin hydra-optuna-sweeper chọn Optuna qua hydra/sweeper=optuna. Cờ --multirun, viết tắt -m, yêu cầu Hydra mở nhiều lần thử. Bạn xem bộ chọn phiên bản trước khi chép ví dụ vì hướng dẫn Hydra 1.4 hiện mô tả bản ứng viên còn 1.3.8 là bản ổn định trong lần đối chiếu này."),
    loi("A scientist keeps adding trials until September looks excellent. The search has now adapted to peculiarities of September, and the best recorded score gives an optimistic picture of future performance.", "Người làm khoa học dữ liệu cứ thêm lần thử tới khi tháng 9 trông thật đẹp. Phép tìm kiếm đã thích nghi với nét riêng của tháng 9 và điểm tốt nhất ghi được cho hình dung lạc quan về chất lượng sau này."),
    h("Spend the next trial wisely", "Dùng lần thử tiếp theo cho đáng"),
    p("A grid with three depths, two learning rates and four seeds requires twenty-four fits. If the team has time for only six, it can first compare the depth and rate combinations with one seed. Then it can reserve a later experiment for the variability of the most promising settings.", "Lưới có ba độ sâu, hai tốc độ học và bốn seed cần hai mươi bốn lần khớp. Nếu đội chỉ có thời gian cho sáu lần, trước hết có thể so tổ hợp độ sâu và tốc độ với một seed. Sau đó dành thí nghiệm riêng để xem mức dao động của các cấu hình triển vọng nhất."),
    p("Before selecting a release, evaluate the chosen configuration on data that did not guide the search. In LabFlow the change in October makes that check especially revealing. If you repeatedly use October results to adjust the settings, reserve another later window for an independent comparison.", "Trước khi chọn bản phát hành, đánh giá cấu hình đã chọn trên dữ liệu chưa dùng để dẫn đường tìm kiếm. Ở LabFlow, thay đổi tháng 10 khiến phép kiểm ấy đặc biệt có ích. Nếu liên tục dùng kết quả tháng 10 để chỉnh thông số, bạn dành giai đoạn muộn hơn nữa để so độc lập."),
    h("What the reviewer needs to see", "Người duyệt cần thấy gì?"),
    p("Suppose a colleague proposes a new default of depth three. The file change is tiny, but the experiment history shows that this setting lost to depth one on September bookings. The reviewer can now ask whether the proposal was intended to improve another outcome, such as performance on early morning reservations.", "Giả sử đồng nghiệp đề xuất mặc định mới là độ sâu ba. Thay đổi tệp rất nhỏ nhưng lịch sử thí nghiệm cho thấy thiết lập này thua độ sâu một trên lượt đặt tháng 9. Người duyệt giờ có thể hỏi đề xuất nhằm cải thiện kết quả nào khác, chẳng hạn chất lượng với lượt đặt sáng sớm."),
    p("Give each trial a stable reference to the data and a short description of its purpose. A run that changes the depth and the training month at the same time can still be useful, provided the team understands that the two changes are now mixed together. To isolate the effect of depth, repeat both settings on the same month.", "Bạn cho mỗi lần thử một tham chiếu ổn định tới dữ liệu và mô tả ngắn mục đích. Lượt đổi cả độ sâu lẫn tháng học có thể vẫn hữu ích, miễn đội hiểu hai thay đổi đã trộn vào nhau. Muốn tách tác động của độ sâu, bạn lặp cả hai thiết lập trên cùng tháng."),
    p("Configuration should also fail clearly when someone types an invalid value. For example, a negative learning rate should be rejected before the job reserves resources. A misspelled option should produce a message naming the unknown key, because silently using the default would give the operator a plausible report for an experiment they never meant to run.", "Cấu hình cũng cần báo lỗi rõ khi người dùng nhập giá trị không hợp lệ. Chẳng hạn tốc độ học âm phải bị từ chối trước khi công việc xin tài nguyên. Tuỳ chọn sai chính tả cần có thông báo chỉ tên khoá lạ vì âm thầm dùng mặc định sẽ cho người vận hành báo cáo có vẻ hợp lý về thí nghiệm mà họ chẳng định chạy."),
    p("For the exercise, keep the original file and the two sets of run records side by side. Check the depth and learning rate in each record before reading the scores. If the same pair appears twice, ask whether the repeat was planned to test reproducibility or whether the sweep accidentally launched a duplicate trial.", "Khi làm bài, bạn đặt tệp gốc cạnh hai nhóm hồ sơ lượt chạy. Kiểm độ sâu và tốc độ học trong từng hồ sơ trước khi đọc điểm. Nếu cùng cặp xuất hiện hai lần, bạn hỏi liệu lần lặp được lên kế hoạch để kiểm tái lập hay lượt quét đã vô tình khởi động thí nghiệm trùng.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["Keep the default file unchanged. Override the learning rate to 0.05 for depths one and three, recording the final settings for each run.","Giữ tệp mặc định nguyên vẹn. Ghi đè tốc độ học thành 0,05 cho độ sâu một và ba, ghi cấu hình cuối cho từng lượt."],
    ["Compare each result with the corresponding depth in the original sweep. Explain why the pair of changes tells you more than a single overall winner.","So từng kết quả với cùng độ sâu trong lượt quét gốc. Giải thích vì sao hai thay đổi cho biết nhiều hơn một bản thắng chung cuộc."]
  ],
  giai: [
    chay(`import json, mlflow
from train import *
from pathlib import Path

base = json.loads(Path("settings.json").read_text())
for depth in (1, 3):
    params = {**base, "max_depth": depth, "learning_rate": 0.05}
    with mlflow.start_run():
        mlflow.log_params(params)
        model = fit(HistGradientBoostingClassifier(**params))
        auc = roc_auc_score(sep.no_show, model.predict_proba(sep[cols])[:, 1])
        mlflow.log_metric("sep_auc", auc)
        print(depth, f"{auc:.4f}")`, `1 0.7786
3 0.7773`, 'python'),
    p("The slower rate slightly reduces the score at depth one and improves it at depth three. The effect of a setting can depend on another setting. Keeping both entries in the run record makes that interaction visible.", "Tốc độ chậm hơn làm giảm nhẹ điểm ở độ sâu một và cải thiện ở độ sâu ba. Tác dụng của một thông số có thể phụ thuộc thông số khác. Giữ cả hai mục trong hồ sơ lượt chạy giúp thấy tương tác ấy.")
  ],
  tuKiem: [
    [["Why log the resolved settings?","Vì sao ghi cấu hình cuối?"],["The defaults may have been overridden. The resolved values describe what the classifier actually received.","Mặc định có thể đã bị ghi đè. Giá trị cuối mô tả thứ bộ phân loại thật sự nhận."]],
    [["What is fixed during a depth sweep?","Khi quét độ sâu thì giữ cố định gì?"],["Keep the sample, random state and other model settings fixed. This makes the depth comparison interpretable.","Giữ mẫu, trạng thái ngẫu nhiên và các thiết lập model khác cố định. Nhờ vậy phép so độ sâu có thể diễn giải được."]],
    [["Why limit the trial count?","Vì sao giới hạn số lần thử?"],["Every trial consumes resources and another look at validation data. A budget keeps the search manageable and makes comparisons easier to plan.","Mỗi lần thử tốn tài nguyên và thêm một lần nhìn dữ liệu kiểm. Hạn mức giúp quản lý tìm kiếm và lên kế hoạch so sánh dễ hơn."]],
    [["What does a study need from you?","Study cần bạn cung cấp gì?"],["It needs a search space and an objective. The optimizer can then compare trial outcomes using a consistent rule.","Nó cần không gian tìm kiếm và mục tiêu. Bộ tối ưu khi ấy so được kết quả các lần thử theo quy tắc thống nhất."]]
  ],
  phongVan: [
    [["How would you explain your search to a reviewer?","Bạn giải thích phép tìm cho người duyệt thế nào?"],["“I kept the time split fixed and tried three depths. I then changed the learning rate for two of them and logged every final setting, so the reviewer can see which change helped.”","“Em giữ cách chia theo thời gian và thử ba độ sâu. Sau đó em đổi tốc độ học cho hai độ sâu rồi ghi từng cấu hình cuối để người duyệt thấy thay đổi nào có ích.”"]],
    [["Would you release the highest scoring trial immediately?","Bạn phát hành ngay lần thử có điểm cao nhất chứ?"],["“I would first check it on a separate window and inspect the decisions it changes. The search has already used the September results to select that trial.”","“Em kiểm trên khoảng riêng trước rồi xem nó đổi quyết định nào. Phép tìm đã dùng kết quả tháng 9 để chọn lần thử đó.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-3-1-feature-store", "3.1 — Feature stores: why they exist, and how Feast works", "3.1 — Feature store: vì sao tồn tại, và Feast hoạt động thế nào"),
  lien: [
    link("machine-learning", "ml-7-2-metric-phan-loai", "7.2 — Classification metrics: accuracy is not enough", "7.2 — Chỉ số cho phân loại: accuracy chưa đủ"),
    link("mlops-llmops", "mlops-2-2-mlflow-tracking", "2.2 — Experiment tracking with MLflow: params, metrics, artifacts", "2.2 — Theo dõi thí nghiệm với MLflow: tham số, chỉ số, artifact")
  ],
});
