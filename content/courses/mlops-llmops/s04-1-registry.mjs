import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The team approved a new predictor yesterday. This morning the reminder service picked up a different file because an overnight experiment had also written to model.pkl. You’ll give each candidate a permanent identity in MLflow, record the evidence behind a decision and practice switching back without training anything again.", "Hôm qua cả đội duyệt một model mới. Sáng nay dịch vụ nhắc lịch lại lấy nhầm bản do một lượt thử ban đêm cũng ghi vào model.pkl. Bạn sẽ dùng MLflow để mỗi ứng viên có danh tính riêng, lưu căn cứ duyệt và thử quay lui mà không phải huấn luyện lại."],
  noiDung: [
    h("What exactly did we approve?",
      "Hôm qua mình đã duyệt thứ gì?"),
    p("When the reminder team asks which model it approved, the first place to look is the training run. That record holds the settings and measurements, and its artifacts include files such as charts and reports. Since MLflow 3, log_model creates a separate LoggedModel with its own identifier under models/&lt;model_id&gt;, so follow the link from the run and use the returned URI instead of guessing an artifact path.",
      "Khi đội nhắc lịch hỏi hôm qua đã duyệt model nào, bạn bắt đầu từ hồ sơ lần huấn luyện (run). Trong đó có thiết lập, số đo và các tệp kết quả (artifact) như biểu đồ, báo cáo. Từ MLflow 3, log_model tạo đối tượng LoggedModel riêng có mã riêng ở models/&lt;model_id&gt;, nên bạn lần theo liên kết từ run rồi dùng URI hàm trả về thay vì tự ghép đường dẫn tới artifact."),

    p("The model registry gives the team a shared name for a particular job. Under labflow-noshow, registering a fitted pipeline creates a numbered version with a reference to the model and its origin. Treat the bytes behind that reference as immutable, and protect the artifact store accordingly, since a version number cannot prevent someone with write access from replacing a file.",
      "Kho đăng ký model (model registry) cho cả đội một cái tên chung cho một công việc. Dưới tên labflow-noshow, mỗi lần đăng ký bộ dự đoán đã huấn luyện sẽ tạo một phiên bản có số riêng, trỏ về model và nguồn gốc của nó. Bạn cần giữ nguyên nội dung ở nơi đó và giới hạn quyền ghi, vì đánh số phiên bản vẫn chẳng ngăn được người có quyền thay tệp."),
    p("Suppose the reviewer approves version two today but wants to keep version one available overnight. The deployment job needs a name it can look up tomorrow without knowing which number won the review. An alias gives the team that movable name, so it can point champion at version two while leaving both files exactly where they are.",
      "Giả sử hôm nay người duyệt chọn bản hai nhưng vẫn muốn giữ bản một để dùng qua đêm. Công việc triển khai ngày mai cần một cái tên tra được mà không phải biết trước bản nào đã thắng vòng duyệt. Bí danh (alias) cho đội cái tên ấy, nên họ có thể chuyển champion sang bản hai mà vẫn giữ nguyên vị trí cả hai tệp."),

    soDo("A[Training run] --> B[Registered version] --> C[Review] --> D[Champion alias] --> E[Deployment]", "A[Lượt huấn luyện] --> B[Phiên bản đăng ký] --> C[Duyệt] --> D[Bí danh champion] --> E[Triển khai]"),
    bang([["Record", "Bản ghi"], ["Question it answers", "Câu hỏi cần trả lời"]],
      [["Run metric", "Chỉ số của run"], ["How well did the experiment score?", "Lần thử đạt kết quả nào?"]],
      [["Version tag", "Thẻ phiên bản"], ["Which review result belongs to this version?", "Bản này đã được duyệt ra sao?"]],
      [["Alias", "Bí danh"], ["Which version is currently selected?", "Đang chọn phiên bản nào?"]],
      [["Deployment log", "Nhật ký triển khai"], ["Which version actually answered?", "Phiên bản nào đã trả lời?"]]),
    h("Two candidates on the same exam",
      "Hai ứng viên cùng làm một đề"),
    p("LabFlow ranks bookings so the team can prioritize reminders. We measure ranking with ROC AUC, the chance that a randomly chosen absence scores higher than a randomly chosen attendance, counting ties as half. A score near one means excellent ordering, but it says little about whether a prediction of 70 percent really corresponds to seven absences in ten.",
      "LabFlow xếp hạng lượt đặt để ưu tiên nhắc lịch. Ta đo khả năng xếp hạng bằng ROC AUC, tức xác suất một lượt vắng chọn ngẫu nhiên được chấm cao hơn một lượt có mặt chọn ngẫu nhiên, nếu bằng điểm thì tính nửa. Điểm gần một cho thấy model xếp thứ tự tốt, nhưng chưa nói được trong mười lượt dự đoán vắng 70 phần trăm có đúng bảy lượt vắng hay không."),
    p("We train on bookings made in July and August and hold September back for comparison. That order matters because a random split could let the model learn from a later booking before predicting an earlier one. The seven input columns describe the booking and the history available up to it, while no_show records the outcome we want to predict.",
      "Ta huấn luyện trên lượt đặt tháng 7 và 8, giữ tháng 9 để so sánh. Thứ tự này quan trọng vì chia ngẫu nhiên có thể cho model học từ một lượt đặt sau khi nó đã phải dự đoán lượt đặt trước. Bảy cột đầu vào mô tả lượt đặt cùng lịch sử có sẵn tới lúc ấy, còn no_show ghi kết quả cần dự đoán."),
    p("Save the following as lab.py beside noshow.csv from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> and run python lab.py. Keep this file for the later exercises, which import the same split and fitting function. The last group contains October alone, so a report covering everything from October onward needs to include November as well.",
      "Bạn lưu đoạn sau thành lab.py bên cạnh noshow.csv từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> rồi chạy python lab.py. Giữ tệp này cho các bài sau vì ta sẽ dùng lại cách chia dữ liệu và hàm huấn luyện. Nhóm cuối chỉ chứa tháng 10, nên nếu báo cáo tính từ đầu tháng 10 trở đi thì còn phải cộng cả tháng 11."),
    chay(`import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import HistGradientBoostingClassifier

features = ["lead_hours", "start_hour", "weekday", "minutes",
            "reminded", "past_bookings", "past_no_show_rate"]
data = pd.read_csv("noshow.csv", parse_dates=["booked_at"])
month = data.booked_at.dt.month
train = data[month.isin([7, 8])]
sep, oct_data = data[month == 9], data[month == 10]

def fit():
    models = [make_pipeline(StandardScaler(), LogisticRegression(random_state=0)),
              HistGradientBoostingClassifier(max_depth=3, random_state=0)]
    return [m.fit(train[features], train.no_show) for m in models]

if __name__ == "__main__":
    print(len(train), len(sep), len(oct_data))`,
      `5951 2880 2976`, 'python'),
    p("The first block lists the inputs in the order the service must use. The date parser lets us select by booking month even when the appointment itself falls later. The two models share the same rows, and the first combines scaling with logistic regression so the transformation travels with the fitted coefficients.",
      "Khối đầu liệt kê đầu vào theo đúng thứ tự dịch vụ cần dùng. Bộ đọc ngày giúp ta chọn theo tháng đặt dù hôm tới phòng có thể muộn hơn. Hai model dùng chung các dòng, trong đó bản đầu ghép bước chuẩn hoá với hồi quy logistic để phép biến đổi đi cùng hệ số đã học."),
    p("The second candidate learns a sequence of small decision trees that correct earlier mistakes. Both receive a fixed random seed, and fit returns them in the order we plan to register them. The final condition prints counts only when you run this file directly, keeping imports quiet.",
      "Ứng viên thứ hai học một chuỗi cây quyết định nhỏ, cây sau sửa sai cho các cây trước. Cả hai đều có hạt giống ngẫu nhiên cố định, hàm fit trả về đúng thứ tự ta định đăng ký. Điều kiện cuối chỉ in số dòng khi chạy trực tiếp tệp này, nên lúc nhập hàm ở bài sau bạn sẽ không thấy dòng in phụ."),
    p("The split follows the synthetic booking dates. In a live pipeline, also check that the outcome of each training appointment was available before the training cutoff. A booking made late in August might still be pending when the September evaluation starts.",
      "Cách chia này theo ngày đặt trong dữ liệu giả lập. Trong pipeline thật, bạn còn kiểm kết quả từng buổi dùng để huấn luyện đã có trước mốc chốt dữ liệu. Lượt đặt cuối tháng 8 có thể vẫn đang chờ khi đợt đánh giá tháng 9 bắt đầu."),
    h("How a decision reaches production",
      "Quyết định đi tới dịch vụ thế nào?"),
    p("The reviewer first checks the experiment against the agreed population and metric definition. A version tag is a short key and value attached to a version, useful for displaying the September result beside the candidate. Keep the full evaluation and its data identifier with the run, because a tag can be edited and a rounded value can hide a close call.",
      "Người duyệt trước hết đối chiếu nhóm dữ liệu và cách tính chỉ số với thoả thuận ban đầu. Thẻ phiên bản (version tag) là cặp tên và giá trị ngắn gắn vào phiên bản, tiện để xem điểm tháng 9 ngay cạnh ứng viên. Bạn giữ báo cáo đầy đủ cùng mã bộ dữ liệu trong run, vì thẻ sửa được và điểm làm tròn có thể che mất một chênh lệch nhỏ."),
    p("Suppose the team requires AUC of at least 0.76 and a manual review of the reminder policy. Both models qualify for review, but a better score alone cannot authorize a switch. The reviewer checks how many people will be contacted, signs off on the selected version and records the previous version for recovery.",
      "Giả sử đội yêu cầu AUC ít nhất 0,76 và có người kiểm chính sách nhắc lịch. Cả hai bản đều đủ điều kiện vào vòng duyệt, nhưng điểm cao hơn chưa đủ để cho phép đổi. Người duyệt kiểm số người sẽ được liên hệ, xác nhận phiên bản chọn và ghi lại bản cũ để phục hồi."),
    p("In a shared registry, reserve alias writes for the release process and keep a separate audit record of who changed what. If two releases read version one and both try to replace it, the last writer can overwrite the first decision. Serialize releases and recheck the current target before proceeding.",
      "Với kho dùng chung, bạn dành quyền đổi bí danh cho quy trình phát hành và lưu riêng nhật ký ai đã đổi gì. Nếu hai đợt cùng đọc phiên bản một rồi đều muốn thay nó, người ghi sau có thể đè quyết định của người trước. Bạn cho các đợt chạy lần lượt và kiểm lại đích hiện tại trước khi đổi."),
    p("The deployment process resolves champion once and pins the resulting number for every replica. It then loads the artifact, checks a known input and records the version in the response metadata. If a later rollback moves the alias, the deployment process must also switch traffic or reload workers that still hold the previous object.",
      "Quy trình triển khai tra champion một lần rồi cố định số vừa tìm được cho mọi bản sao dịch vụ. Sau đó nó nạp artifact, kiểm một đầu vào đã biết và ghi phiên bản vào thông tin kèm phản hồi. Nếu đổi bí danh để quay lui, quy trình còn phải chuyển lưu lượng hoặc nạp lại những tiến trình đang giữ model cũ trong bộ nhớ."),
    loi("An engineer reads champion on every request because that seems like the quickest way to roll back. Now a registry outage can take down predictions, and a request retried during a switch may get a different score. Resolve the alias at release time and keep the last healthy deployment available.",
      "Một kỹ sư tra champion mỗi lần nhận yêu cầu vì nghĩ như thế quay lui nhanh nhất. Bây giờ kho đăng ký mất kết nối thì cả dịch vụ dự đoán có thể ngừng, còn yêu cầu gửi lại đúng lúc đổi bản có thể nhận điểm khác. Bạn tra bí danh lúc phát hành và giữ sẵn bản triển khai gần nhất còn chạy tốt."),
    h("Where the experiment ends",
      "Tìm bằng chứng ở đâu?"),
    p("The run supplies the evidence and the registry supplies the selection. If you need to reconstruct why the July training job used those particular settings, start with <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-2-2-mlflow-tracking\">2.2 — Experiment tracking with MLflow: params, metrics, artifacts</a>. For a production incident, start instead with the version recorded by the serving process and follow its reference back to the run.",
      "Run giữ bằng chứng còn kho đăng ký giữ lựa chọn. Muốn tìm lại lý do lượt huấn luyện tháng 7 dùng các thiết lập ấy, bạn bắt đầu từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-2-2-mlflow-tracking\">2.2 — Theo dõi thí nghiệm với MLflow: tham số, chỉ số, artifact</a>. Khi xử lý sự cố trên dịch vụ, bạn bắt đầu từ phiên bản tiến trình đã ghi nhận rồi lần ngược về lượt chạy."),
    p("The registry exercise uses MLflow 3.19 with a temporary local database. The review threshold is an example for this lab, and the exercise uses a rounded tag to make the comparison visible. In a release gate, compare the full metric from the linked run against the threshold.",
      "Bài tập kho đăng ký dùng MLflow 3.19 với cơ sở dữ liệu cục bộ tạm thời. Ngưỡng duyệt là ví dụ cho bài này, ta dùng thẻ đã làm tròn để dễ nhìn phép so. Khi kiểm trước phát hành, bạn so chỉ số đầy đủ từ run liên kết với ngưỡng."),
    p("MLflow 3.19 uses skops by default for scikit-learn, but loading older pickles can still execute code. Test your service before setting MLFLOW_ALLOW_MODEL_CODE_EXECUTION=false because it blocks models carrying code and all pyfunc loads. The older MLFLOW_ALLOW_PICKLE_DESERIALIZATION setting is deprecated.",
      "MLflow 3.19 mặc định dùng skops cho scikit-learn, nhưng nạp pickle cũ vẫn có thể chạy mã. Bạn thử dịch vụ trước khi đặt MLFLOW_ALLOW_MODEL_CODE_EXECUTION=false vì biến này chặn model mang mã chạy kèm và mọi lần nạp qua pyfunc. Biến cũ MLFLOW_ALLOW_PICKLE_DESERIALIZATION đã ngừng được khuyến nghị."),
  ],
  may: true, phut: 30,
  viec: [
    ["Prepare lab.py and <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a>, then predict which candidate will clear the review threshold. Write down the three champion values you expect when promoting and reverting the second candidate.", "Chuẩn bị lab.py và <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a>, rồi đoán ứng viên nào qua ngưỡng xét duyệt. Viết ra ba giá trị champion bạn chờ thấy khi đưa bản thứ hai lên rồi quay lui."],
    ["Run python registry.py with MLflow and scikit-learn available. Inspect the run metric, version tag and alias separately, and identify which one you would use to investigate a disputed decision.", "Chạy python registry.py với MLflow và scikit-learn. Tìm riêng chỉ số trong run, thẻ phiên bản và bí danh, rồi chọn nơi bạn sẽ tra khi có người thắc mắc về quyết định duyệt."],
    ["Raise the threshold to 0.78 and rerun in a fresh temporary registry. Explain why the second version stays registered and which line now represents a redundant rollback.", "Nâng ngưỡng lên 0,78 và chạy lại trong kho tạm mới. Giải thích vì sao phiên bản thứ hai vẫn có trong kho và dòng nào giờ trở thành thao tác quay lui thừa."],
  ],
  giai: [
    chay(`from pathlib import Path
from tempfile import TemporaryDirectory
from sklearn.metrics import roc_auc_score
import mlflow
from mlflow import MlflowClient
from lab import fit, sep, features

with TemporaryDirectory() as folder:
    root = Path(folder)
    mlflow.set_tracking_uri(f"sqlite:///{root}/tracking.db")
    mlflow.set_registry_uri(mlflow.get_tracking_uri())
    client = MlflowClient()
    name = "labflow-noshow"
    exp = client.create_experiment("review", (root / "artifacts").as_uri())
    client.create_registered_model(name)
    for model in fit():
        with mlflow.start_run(experiment_id=exp) as run:
            scores = model.predict_proba(sep[features])[:, 1]
            auc = roc_auc_score(sep.no_show, scores)
            mlflow.log_metric("sep_auc", auc)
            logged = mlflow.sklearn.log_model(model, name="predictor",
                skops_trusted_types=["sklearn.ensemble._hist_gradient_boosting.predictor.TreePredictor"],
                input_example=sep[features].head(2))
            uri = logged.model_uri
            version = mlflow.register_model(uri, name)
            v = version.version
            client.set_model_version_tag(name, v, "sep_auc", f"{auc:.4f}")
            client.set_model_version_tag(name, v, "review", "pending")
            print(v, client.get_model_version(name, v).tags["sep_auc"])

    def approve(v):
        client.set_model_version_tag(name, v, "review", "approved")
        client.set_registered_model_alias(name, "champion", v)
        print("champion", client.get_model_version_by_alias(name, "champion").version)

    approve("1")
    client.set_registered_model_alias(name, "challenger", "2")
    old = client.get_model_version_by_alias(name, "champion").version
    candidate = client.get_model_version_by_alias(name, "challenger").version
    record = client.get_model_version(name, candidate)
    if record.run_id and float(record.tags["sep_auc"]) >= 0.76:
        approve(candidate)
    approve(old)`,
      `1 0.7641
2 0.7742
champion 1
champion 2
champion 1`, 'python'),
    p("Read the registry script from the temporary directory down. Both clients point to the same SQLite database, and the experiment specifies where to keep files, so the next run starts clean. Inside the loop we score September first, log the full AUC, then save each fitted object with two example rows so MLflow can infer its input schema.",
      "Bạn đọc script từ chỗ tạo thư mục tạm. Cả hai địa chỉ đều trỏ vào cùng cơ sở dữ liệu SQLite, còn thí nghiệm chỉ rõ nơi cất tệp, nên chạy lại sẽ bắt đầu với kho trống. Trong vòng lặp, ta chấm tháng 9 trước, ghi AUC đầy đủ rồi lưu từng đối tượng đã huấn luyện cùng hai hàng mẫu để MLflow suy ra các cột đầu vào."),

    p("The explicit tree type tells skops which unfamiliar object to accept from our own training code. The next line takes the URI from the logged model and registers it under labflow-noshow, giving us a version number for the rounded score and pending review tags. Generated identifiers and library diagnostics may appear separately from the output below.",
      "Ta chỉ cho skops nhận kiểu cây lạ vì biết chính mã huấn luyện của mình đã tạo nó. Dòng tiếp theo lấy URI từ model vừa ghi rồi đăng ký dưới tên labflow-noshow, nhờ vậy có số phiên bản để gắn điểm làm tròn và trạng thái chờ duyệt. Mã sinh tự động và thông báo của thư viện có thể xuất hiện riêng ngoài kết quả chương trình."),

    p("The calls to approve stand in for an authorized reviewer in this exercise. The lookup of challenger identifies the candidate and the test checks its linked run and displayed score before switching. At 0.78 the middle switch disappears, leaving two prints of champion one because the final call still restores the saved target.",
      "Các lần gọi approve thay cho người có quyền duyệt trong bài tập. Ta tra challenger để biết ứng viên rồi kiểm run liên kết và điểm hiển thị trước khi đổi. Với ngưỡng 0,78, lần chuyển ở giữa biến mất, chỉ còn hai lần in champion một vì lệnh cuối vẫn khôi phục đích đã lưu."),
  ],
  tuKiem: [
    [["Why keep both a run and a version?", "Sao cần cả run lẫn phiên bản?"], ["The run explains the experiment and can contain several artifacts. The version identifies the particular model chosen for review and gives deployment a stable reference.", "Run giải thích thí nghiệm và có thể chứa nhiều artifact. Phiên bản chỉ rõ model được chọn để duyệt và cho đội triển khai một địa chỉ ổn định."]],
    [["Can a tag serve as an approval signature?", "Thẻ có thay chữ ký duyệt được không?"], ["A writer can edit a tag, so it only reports a status. Keep an authenticated decision tied to the exact artifact and reviewer.", "Người có quyền ghi có thể sửa thẻ nên nó chỉ cho biết trạng thái. Bạn lưu quyết định có xác thực, gắn với đúng artifact và người duyệt."]],
    [["What happens to the old version after promotion?", "Sau khi thăng cấp thì phiên bản cũ đi đâu?"], ["The alias moves and the old version remains addressable by number. This lets you restore it without repeating training or guessing which parameters were used.", "Bí danh chuyển đi còn phiên bản cũ vẫn tra được theo số. Nhờ vậy bạn khôi phục được mà không phải huấn luyện lại hay đoán tham số."]],
    [["Why might a rollback appear successful while scores stay unchanged?", "Vì sao quay lui báo thành công mà điểm chẳng đổi?"], ["The registry may show the earlier version while workers still serve the newer one from memory. Check the version on live responses and verify the traffic switch.", "Kho có thể đã trỏ về bản trước trong khi tiến trình vẫn phục vụ bản mới trong bộ nhớ. Bạn kiểm phiên bản ở phản hồi thật và xác nhận việc chuyển lưu lượng."]],
  ],
  phongVan: [
    [["How would you explain champion and challenger to an operations team?", "Bạn giải thích champion và challenger cho đội vận hành thế nào?"], ["“I use champion for the version we intend to serve and challenger for the candidate under review. I record both numbers before a release so a later alias change cannot rewrite the history of that decision.”", "“Em dùng champion cho bản định phục vụ và challenger cho ứng viên đang xét. Trước mỗi lần phát hành em ghi cả hai số, để sau này đổi bí danh thì lịch sử quyết định vẫn tra được.” "]],
    [["What would you do if the better model sent too many reminders?", "Model tốt hơn nhưng gửi quá nhiều lời nhắc thì sao?"], ["“I’d compare the two models at the actual contact limit and look at who gets selected. If the new ranking violates our policy, I’d keep it under review and leave the current deployment active.”", "“Em so hai bản ở đúng giới hạn liên hệ và xem ai được chọn. Nếu cách xếp hạng mới vi phạm chính sách, em giữ ứng viên ở vòng duyệt và tiếp tục chạy bản hiện tại.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-4-2-dinh-dang", "4.2 — Model formats: pickle, ONNX, safetensors, GGUF", "4.2 — Định dạng model: pickle, ONNX, safetensors, GGUF"),
  lien: [link("mlops-llmops", "mlops-2-2-mlflow-tracking", "2.2 — Experiment tracking with MLflow: params, metrics, artifacts", "2.2 — Theo dõi thí nghiệm với MLflow: tham số, chỉ số, artifact"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
