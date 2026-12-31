import { bai, h, p, loi, soDo, chay, link } from './_chung.mjs';

const data = link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có");

export default bai({
  lead: ["Every Monday the LabFlow team runs the same notebook. This week the last cell fails after hours of preparation, and the operator starts again from the first cell. You will turn the job into named steps, reuse safe intermediate results and make a change that forces the right steps to run again.","Thứ Hai nào đội LabFlow cũng chạy cùng notebook. Tuần này ô cuối lỗi sau nhiều giờ chuẩn bị, người vận hành phải quay lại ô đầu. Bạn sẽ tách công việc thành các bước có tên, dùng lại kết quả trung gian an toàn rồi tạo thay đổi buộc đúng bước cần thiết chạy lại."],
  noiDung: [
    h("Where should the notebook be cut?", "Nên cắt notebook ở đâu?"),
    p("Start with the result somebody else needs. The desk wants a scored list, and the model owner wants a report that explains which model produced it. Work backward from those outputs. To evaluate a model you need a fitted estimator and an evaluation sample, and to fit the estimator you need a training table and a configuration.", "Bạn bắt đầu từ kết quả người khác cần. Quầy muốn danh sách đã chấm điểm, người phụ trách model muốn báo cáo giải thích bản nào tạo nó. Từ hai đầu ra ấy lần ngược lại. Để đánh giá model cần bộ ước lượng đã học và mẫu kiểm, còn để khớp bộ ước lượng cần bảng học và cấu hình."),
    p("A pipeline expresses these dependencies as a sequence of steps. Each step is a function with named inputs and an output another step can consume. An orchestrator is the software that decides when a step can run, records its status and handles failures according to a policy.", "Pipeline diễn đạt các phụ thuộc này thành chuỗi bước. Mỗi bước là hàm có đầu vào rõ tên và đầu ra để bước khác dùng. Bộ điều phối (orchestrator) là phần mềm quyết định khi nào bước được chạy, ghi trạng thái và xử lý lỗi theo chính sách."),
    soDo("A[Snapshot] --> B[Prepare features] --> C[Fit candidate] --> D[Evaluate] --> E[Publish report]", "A[Ảnh chụp] --> B[Chuẩn bị đặc trưng] --> C[Khớp ứng viên] --> D[Đánh giá] --> E[Công bố báo cáo]"),
    h("What can be reused?", "Tái sử dụng được gì?"),
    p("Suppose you change only tree depth. Preparing the table again would give the same result, so keep the prepared table and run the fit again. This reuse is called caching. A cache key identifies everything that could affect a step's result. If any of those inputs change, the previous entry may no longer apply.", "Giả sử bạn chỉ đổi độ sâu cây. Chuẩn bị lại bảng sẽ cho cùng kết quả nên cứ giữ bảng đã chuẩn bị và chạy lại bước khớp. Cách dùng lại này gọi là lưu đệm (caching). Khoá bộ nhớ đệm nhận diện mọi thứ có thể ảnh hưởng kết quả bước. Nếu một đầu vào đổi, mục trước có thể không còn dùng được."),
    p("For preparation, the key should include the dataset identity, ordered feature list and transformation revision. For training, include the prepared table identity, model settings, code and relevant environment. If the task reads a live database, a query string alone is insufficient because the same query can return a different table tomorrow.", "Với bước chuẩn bị, khoá cần chứa mã bộ dữ liệu, danh sách đặc trưng theo thứ tự và bản biến đổi. Với huấn luyện, bạn thêm mã bảng đã chuẩn bị, thiết lập model, mã và môi trường liên quan. Nếu công việc đọc cơ sở dữ liệu trực tiếp, chỉ câu truy vấn là chưa đủ vì ngày mai cùng câu ấy có thể trả bảng khác."),
    h("Watch the work happen", "Quan sát công việc diễn ra"),
    p("The Python example uses lru_cache, a decorator that remembers returned values for particular arguments in the current process. The preparation function takes a file fingerprint and a tuple of columns. A tuple works as a cache key because its contents are fixed here. The assertion checks that the file being used for a new preparation still matches the expected snapshot.", "Ví dụ Python dùng lru_cache, bộ trang trí nhớ giá trị trả về theo từng bộ đối số trong tiến trình hiện tại. Hàm chuẩn bị nhận dấu nhận dạng tệp và tuple các cột. Tuple dùng làm khoá được vì nội dung ở đây cố định. Lệnh assert kiểm tệp dùng cho lần chuẩn bị mới còn khớp ảnh chụp mong đợi."),
    p("A cache hit returns the very same object. If a later step edits the prepared table in place, the next fit will silently inherit that edit. Treat the returned table as read-only and make a copy for changes. A shared pipeline can instead store an immutable output under its own version.", "Khi trúng bộ đệm, hàm trả lại đúng đối tượng cũ. Nếu bước sau sửa bảng đã chuẩn bị tại chỗ, lượt học tiếp theo âm thầm nhận cả sửa đổi ấy. Bạn chỉ đọc bảng trả về và tạo bản sao để sửa. Pipeline dùng chung có thể lưu đầu ra bất biến dưới phiên bản riêng."),
    p("The learning function adds depth to its arguments because a different depth needs a new fit. At the bottom, version identifies the CSV and tuple(cols) fixes the ordered feature list. The loop requests depths two, two and three. Each request goes through report, even when the fitted model comes straight from memory, so you can distinguish a reused model from a reused report.", "Hàm học thêm độ sâu vào đối số vì đổi độ sâu cần khớp lại. Cuối tệp, version nhận diện CSV còn tuple(cols) cố định danh sách đặc trưng theo thứ tự. Vòng lặp yêu cầu độ sâu hai, hai rồi ba. Lần nào cũng đi qua report, kể cả khi model đã học được lấy thẳng từ bộ nhớ, nên bạn phân biệt được dùng lại model với dùng lại báo cáo."),
    p("Use the dataset from "+data[0]+". Keep train.py and noshow.csv in the working directory. Save the example as check.py and run python check.py. The output below is standard output, with warnings and library logs on the error stream.", "Dùng bộ dữ liệu ở "+data[1]+". Đặt train.py và noshow.csv trong thư mục làm việc. Lưu ví dụ thành check.py rồi chạy python check.py. Phần kết quả dưới đây là đầu ra chuẩn, cảnh báo và nhật ký thư viện đi qua luồng lỗi."),
    chay(`from functools import lru_cache
from hashlib import sha256
from pathlib import Path
from train import *

@lru_cache
def prepare(snapshot, fields):
    print("prepare")
    assert snapshot == sha256(Path("noshow.csv").read_bytes()).hexdigest()
    return train[list(fields)]

@lru_cache
def learn(snapshot, fields, depth):
    print("learn", depth)
    return HistGradientBoostingClassifier(max_depth=depth, random_state=0).fit(
        prepare(snapshot, fields), train.no_show)

version = sha256(Path("noshow.csv").read_bytes()).hexdigest()
for depth in (2, 2, 3):
    report(learn(version, tuple(cols), depth), sep)`, `learn 2
prepare
2880 0.778 0.176 0.169
2880 0.778 0.176 0.169
learn 3
2880 0.774 0.174 0.169`, 'python'),
    p("The second report appears without another learn or prepare message. The third call prints learn 3 and uses the existing table. Notice that learn prints before prepare because the function announces itself before requesting its input. The model still receives the prepared table before fitting begins.", "Báo cáo thứ hai xuất hiện mà không có thông báo learn hay prepare mới. Lần gọi thứ ba in learn 3 rồi dùng bảng sẵn có. Lưu ý learn in trước prepare vì hàm tự thông báo trước khi yêu cầu đầu vào. Model vẫn nhận bảng đã chuẩn bị trước khi bắt đầu học."),
    loi("A team uses the filename as the cache key because the file is always called noshow.csv. Monday's refresh then returns last week's prepared features, and staff spend the afternoon trying to explain why performance never changes.", "Đội dùng tên tệp làm khoá vì tệp lúc nào cũng tên noshow.csv. Lần làm mới thứ Hai khi ấy trả đặc trưng tuần trước, nhân viên mất cả chiều tìm hiểu sao chất lượng chẳng bao giờ đổi."),
    h("Where this demonstration stops", "Giới hạn của minh hoạ"),
    p("The example assumes one fixed input file and one imported training table. A new Python process starts with an empty cache, and editing the file while the process is alive would leave the imported table stale. A weekly job should load from the immutable snapshot named by the key and store outputs durably so another worker can resume.", "Ví dụ giả định một tệp đầu vào cố định và một bảng học đã import. Tiến trình Python mới bắt đầu với bộ đệm trống, sửa tệp lúc tiến trình còn sống sẽ khiến bảng đã nạp bị cũ. Công việc hằng tuần cần đọc từ ảnh chụp bất biến mà khoá chỉ tới và lưu đầu ra bền vững để tiến trình khác tiếp tục."),
    p("Imagine that the fit succeeds and publication fails. Retrying the calculation is safe if the inputs are frozen. Retrying an email to the desk might send the same list twice. Use a stable publication identifier for the week and release, and check whether that exact report has already been delivered.", "Giả sử học xong mà công bố thất bại. Thử lại phép tính an toàn nếu đầu vào đã chốt. Thử gửi thư cho quầy có thể gửi cùng danh sách hai lần. Bạn dùng mã công bố ổn định cho tuần và bản phát hành rồi kiểm đúng báo cáo ấy đã được chuyển chưa."),
    h("Choosing a runner", "Chọn công cụ chạy"),
    p("Prefect, ZenML and Kubeflow Pipelines are options for running these ideas beyond the local example. Their integration here is for reading and has not been run. A Python team that wants scheduled jobs with observable task failures can explore Prefect. A team that wants to connect ML steps to interchangeable infrastructure and artifact storage can explore ZenML.", "Prefect, ZenML và Kubeflow Pipelines là lựa chọn để đưa các ý tưởng này ra ngoài ví dụ cục bộ. Phần tích hợp ở đây để đọc hiểu, chưa chạy. Đội Python muốn chạy theo lịch và quan sát lỗi từng công việc có thể tìm hiểu Prefect. Đội muốn nối bước ML với hạ tầng và kho artifact có thể thay thế thì tìm hiểu ZenML."),
    p("A group already operating Kubernetes might prefer Kubeflow Pipelines for containerized steps on that cluster. If a data team already produces the weekly snapshot through Airflow, agree on how the training workflow learns that the snapshot is complete. The linked lakehouse lesson covers Airflow's own scheduling model.", "Nhóm đã vận hành Kubernetes có thể chọn Kubeflow Pipelines để chạy từng bước đóng gói container trên cụm. Nếu đội dữ liệu đã tạo ảnh chụp tuần qua Airflow, hai bên cần thống nhất cách báo luồng huấn luyện biết ảnh đã hoàn tất. Bài lakehouse bên dưới giải thích mô hình lập lịch của Airflow."),
    h("A Monday handover", "Bàn giao sáng thứ Hai"),
    p("The next operator opens the run history and sees a green preparation step, a green fit and a red evaluation. The error says the evaluation sample has no positive labels. AUC needs both classes because it compares pairs of bookings, so retrying the experiment on the same sample will not help.", "Người vận hành kế tiếp mở lịch sử lượt chạy và thấy bước chuẩn bị xanh, bước khớp xanh, đánh giá đỏ. Thông báo lỗi nói mẫu kiểm không có nhãn dương. AUC cần cả hai lớp vì so từng cặp lượt đặt, nên thử lại thí nghiệm trên cùng mẫu chẳng ích gì."),
    p("The operator can inspect the saved evaluation input and discover that the attendance feed has not finished. The right response is to wait for a complete snapshot and start evaluation with that new identity. The fitted estimator is still useful because its training table came from a different, complete period.", "Người vận hành xem được đầu vào đánh giá đã lưu và phát hiện nguồn điểm danh chưa hoàn tất. Cách xử lý là đợi ảnh chụp đầy đủ rồi bắt đầu đánh giá với mã mới ấy. Bộ ước lượng đã khớp vẫn hữu ích vì bảng học đến từ giai đoạn khác đã hoàn tất."),
    p("A transient storage error calls for a different response. A limited retry with a delay can give the store time to recover. Put the attempted input key and the error in the log so the next person knows whether the retry reused the same evidence.", "Lỗi lưu trữ nhất thời cần cách xử lý khác. Thử lại có giới hạn với khoảng chờ giúp kho có thời gian phục hồi. Bạn đưa khoá đầu vào đã thử và lỗi vào nhật ký để người sau biết lần thử lại có dùng cùng bằng chứng không."),
    p("When the pipeline reaches publication, the report should link back to both the training run and the evaluation snapshot. The desk can then ask a precise question about a decision, and the operator can answer it without reopening the original notebook.", "Khi pipeline tới bước công bố, báo cáo cần liên kết về cả lượt học lẫn ảnh chụp đánh giá. Quầy khi ấy hỏi được câu cụ thể về quyết định, người vận hành trả lời được mà khỏi mở lại notebook gốc.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["Keep the depth at two and alternate between all seven features, the first six and all seven again. Pass the same list into the evaluation helper so that the model sees matching columns.","Giữ độ sâu hai rồi lần lượt dùng đủ bảy đặc trưng, sáu đặc trưng đầu và lại đủ bảy. Truyền cùng danh sách vào hàm đánh giá để model nhận đúng cột."],
    ["Before running the script, predict the number of preparation and training calls. Explain whether a fresh process would remember the last result.","Trước khi chạy, dự đoán số lần gọi chuẩn bị và học. Giải thích tiến trình mới có nhớ kết quả cuối không."]
  ],
  giai: [
    chay(`from functools import lru_cache
from hashlib import sha256
from pathlib import Path
from train import *

@lru_cache
def prepare(snapshot, fields):
    print("prepare")
    assert snapshot == sha256(Path("noshow.csv").read_bytes()).hexdigest()
    return train[list(fields)]

@lru_cache
def learn(snapshot, fields, depth):
    print("learn", depth)
    return HistGradientBoostingClassifier(max_depth=depth, random_state=0).fit(
        prepare(snapshot, fields), train.no_show)

version = sha256(Path("noshow.csv").read_bytes()).hexdigest()
for fields in (cols, cols[:-1], cols):
    report(learn(version, tuple(fields), 2), sep, fields)`, `learn 2
prepare
2880 0.778 0.176 0.169
learn 2
prepare
2880 0.624 0.168 0.169
2880 0.778 0.176 0.169`, 'python'),
    p("Both steps run twice. Returning to the original tuple retrieves the first model, and the AUC returns to 0.778. Removing the past absence rate lowers the score to 0.624 in this experiment. A new process would need persistent artifacts and a shared index to obtain the same reuse.", "Cả hai bước chạy hai lần. Quay về tuple ban đầu lấy lại model đầu và AUC trở về 0,778. Bỏ riêng tỷ lệ vắng trong quá khứ làm điểm giảm còn 0,624 trong thí nghiệm này. Tiến trình mới cần artifact lưu bền vững và chỉ mục chung để dùng lại tương tự.")
  ],
  tuKiem: [
    [["Why does depth belong in the training key?","Vì sao độ sâu nằm trong khoá huấn luyện?"],["It changes the fitted estimator. The preparation step can reuse its table because depth does not affect the input values.","Nó đổi bộ ước lượng đã học. Bước chuẩn bị dùng lại bảng vì độ sâu không ảnh hưởng giá trị đầu vào."]],
    [["Why use a tuple for column names?","Vì sao dùng tuple cho tên cột?"],["The cache needs hashable arguments. A tuple of strings preserves order and can serve as a key.","Bộ đệm cần đối số băm được. Tuple chuỗi giữ thứ tự và dùng làm khoá được."]],
    [["Can an evaluation report be reused after the test set changes?","Đổi tập kiểm còn dùng lại báo cáo được không?"],["The report describes the earlier sample. Keep the fitted model and run evaluation on the new sample.","Báo cáo mô tả mẫu trước. Bạn giữ model đã học rồi đánh giá trên mẫu mới."]],
    [["Why treat publishing differently from training?","Vì sao xử lý công bố khác huấn luyện?"],["Publication has effects outside the process. Repeating it without checking the earlier attempt can duplicate a notification.","Công bố có tác động ra ngoài tiến trình. Lặp mà không kiểm lần trước có thể gửi trùng thông báo."]]
  ],
  phongVan: [
    [["How would you make a failed pipeline resumable?","Bạn giúp pipeline lỗi chạy tiếp thế nào?"],["“I would save completed outputs under keys derived from their inputs. Then a retry could reuse a verified table and fitted model while repeating only the failed evaluation.”","“Em lưu đầu ra hoàn tất dưới khoá tính từ đầu vào. Khi thử lại có thể dùng bảng và model đã xác minh rồi chỉ lặp bước đánh giá lỗi.”"]],
    [["What did you learn from removing a feature?","Bạn học gì khi bỏ đặc trưng?"],["“Both preparation and fitting had to run again. When I restored the original list, both results were reusable and the original score returned.”","“Cả chuẩn bị lẫn khớp phải chạy lại. Khi em khôi phục danh sách gốc, cả hai kết quả đều dùng lại được và điểm trở về mức ban đầu.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-3-4-huan-luyen-phan-tan", "3.4 — Distributed training at a glance: DDP, FSDP, DeepSpeed and Ray Train", "3.4 — Lướt qua huấn luyện phân tán: DDP, FSDP, DeepSpeed và Ray Train"),
  lien: [
    link("spark-lakehouse", "spark-lh-8-1-kien-truc-airflow", "8.1 — Airflow architecture: scheduler, executors (Local, Celery, Kubernetes), metadata DB, and what changed in Airflow 3", "8.1 — Kiến trúc Airflow: scheduler, executor (Local, Celery, Kubernetes), CSDL metadata, và những gì thay đổi ở Airflow 3"),
    link("kubernetes", "k8s-6-2-tai-nguyen", "6.2 — Requests, limits and OOMKilled", "6.2 — Request, limit và OOMKilled")
  ],
});
