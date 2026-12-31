import { bai, h, p, loi, soDo, chay, link, mau } from './_chung.mjs';

const data = link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, MinIO, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, MinIO, PostgreSQL, Prometheus/Grafana — và GPU nếu có");

export default bai({
  lead: ["A colleague restores the correct CSV and checks out the right code. September AUC still differs in the last decimal place, and some booking scores moved enough to change the call list. You will separate environment changes from random choices and decide what counts as a successful reproduction.","Đồng nghiệp khôi phục đúng CSV và lấy đúng mã. AUC tháng 9 vẫn lệch ở chữ số cuối, vài điểm lượt đặt đổi đủ để xáo trộn danh sách gọi. Bạn sẽ tách thay đổi môi trường khỏi lựa chọn ngẫu nhiên và quyết định thế nào là tái lập thành công."],
  noiDung: [
    h("Which result must match?", "Kết quả nào phải khớp?"),
    p("The desk cares about who receives a call. An engineer debugging a failed release may need every predicted probability to match, while a scientist comparing approaches may only need a metric within a stated tolerance. Agree on the comparison before running the experiment, since each standard leads to a different investigation.", "Quầy quan tâm ai nhận cuộc gọi. Kỹ sư tìm lỗi phát hành có thể cần từng xác suất khớp nhau, còn người so phương pháp có thể chỉ cần chỉ số nằm trong dung sai xác định. Bạn thống nhất cách so trước khi chạy vì mỗi tiêu chuẩn dẫn đến một hướng điều tra khác."),
    p("A small probability difference can matter at a threshold. Suppose the desk calls at 0.3 and the same booking receives 0.2999 and 0.3001 on two machines. Both numbers round to 0.300, but the decision changes. Keep unrounded scores for comparisons and round only the printed report.", "Chênh lệch xác suất nhỏ có thể quan trọng ngay ngưỡng. Giả sử quầy gọi ở mức 0,3 và một lượt nhận điểm 0,2999 và 0,3001 trên hai máy. Cả hai làm tròn thành 0,300 nhưng quyết định đổi. Bạn giữ điểm chưa làm tròn để so rồi chỉ làm tròn báo cáo in ra."),
    soDo("A[Source revision] --> B[Locked dependencies] --> C[Training image] --> D[Seeded run] --> E[Score comparison]", "A[Bản mã nguồn] --> B[Thư viện đã khoá] --> C[Ảnh huấn luyện] --> D[Lượt có seed] --> E[So điểm]"),
    h("Pin what the interpreter loads", "Cố định thứ trình thông dịch nạp"),
    p("A project can ask for a range of scikit-learn versions and still resolve different packages a month later. A lockfile records the selected dependency versions, including libraries brought in by other libraries. That lets another engineer recreate the dependency graph even after a new release appears.", "Dự án có thể yêu cầu một khoảng phiên bản scikit-learn rồi một tháng sau nhận các gói khác. Tệp khoá (lockfile) ghi các phiên bản đã chọn, kể cả thư viện do thư viện khác kéo vào. Nhờ đó kỹ sư khác dựng lại được cây phụ thuộc ngay cả khi có bản mới."),
    p("With uv, the usual workflow is to declare requirements in pyproject.toml, run uv lock and review uv.lock alongside the code change. A colleague can then use a locked synchronization to install that selection. This tooling example is for reading and was not run here. The Docker lesson linked below covers the mechanics of building an image.", "Với uv, quy trình thường dùng là khai báo yêu cầu trong pyproject.toml, chạy uv lock rồi duyệt uv.lock cùng thay đổi mã. Đồng nghiệp có thể đồng bộ theo bản đã khoá để cài đúng lựa chọn ấy. Ví dụ công cụ này để đọc hiểu, chưa chạy ở đây. Bài Docker bên dưới hướng dẫn cách dựng ảnh."),
    p("A container image also captures the interpreter and system libraries. A tag such as training-current can point somewhere else tomorrow. Record the image digest, the content identifier of the image actually used, so the next operator can retrieve the same build. Keep the host driver details when the job depends on a GPU.", "Ảnh container còn giữ trình thông dịch và thư viện hệ thống. Nhãn như training-current có thể trỏ nơi khác vào ngày mai. Bạn ghi digest của ảnh, tức mã nhận diện nội dung ảnh thật sự đã dùng, để người vận hành kế tiếp lấy lại đúng bản dựng. Giữ cả thông tin trình điều khiển máy chủ khi công việc phụ thuộc GPU."),
    h("What a seed controls", "Seed kiểm soát điều gì?"),
    p("A seed initializes a pseudorandom sequence. In this exercise the tree learner uses it when selecting a validation subset for early stopping. Early stopping ends training when additional rounds stop helping on that subset. A different subset can change the number of rounds and hence the final scores.", "Seed khởi tạo chuỗi giả ngẫu nhiên. Trong bài này thuật toán cây dùng nó khi chọn tập kiểm để dừng sớm. Dừng sớm (early stopping) kết thúc việc học khi các vòng thêm không còn cải thiện trên tập ấy. Tập khác có thể đổi số vòng và vì thế đổi điểm cuối."),
    h("A local record you can reopen", "Hồ sơ cục bộ có thể mở lại"),
    p("Use an isolated lab directory with MLflow installed. In a POSIX shell, set the tracking address before starting Python. The three slashes mark a SQLite database, and the absolute working directory supplies the fourth slash on Unix. This keeps the database in the same place even when you inspect it from a different directory.", "Bạn dùng thư mục lab riêng có MLflow. Trong shell POSIX, đặt địa chỉ theo dõi trước khi mở Python. Ba dấu gạch chéo chỉ cơ sở dữ liệu SQLite, đường dẫn tuyệt đối của thư mục làm việc thêm dấu thứ tư trên Unix. Nhờ vậy cơ sở dữ liệu vẫn ở nguyên chỗ khi bạn xem từ thư mục khác."),
    mau('bash', 'export MLFLOW_TRACKING_URI="sqlite:///$PWD/lab.db"\nexport MLFLOW_DISABLE_TELEMETRY=true\nexport MLFLOW_DISABLE_AGENT_HINT=1'),
    p("The first run can print database initialization messages. Compare the printed results of the experiment and keep the database and artifact directory together. Each run gets its own identifier, so two repetitions can agree on the metric while still appearing as two records.", "Lần chạy đầu có thể in thông báo khởi tạo cơ sở dữ liệu. Bạn đối chiếu kết quả thí nghiệm được in ra rồi giữ cơ sở dữ liệu và thư mục artifact cùng nhau. Mỗi lượt có mã riêng nên hai lần lặp có thể khớp chỉ số mà vẫn hiện thành hai bản ghi."),
    p("The script records the Python and scikit-learn versions and a fingerprint of train.py. In a shared repository you would also record the actual Git commit and whether the working directory had local edits. The source hash here covers just one file, and the tag makes that local mode visible.", "Script ghi phiên bản Python và scikit-learn cùng dấu nhận dạng train.py. Trong kho dùng chung, bạn còn ghi commit Git thực sự và thư mục làm việc có sửa cục bộ không. Mã băm nguồn ở đây chỉ bao phủ một tệp và thẻ giúp nhận ra chế độ chạy cục bộ này."),
    p("Use the dataset from "+data[0]+". Keep train.py and noshow.csv in the working directory. Save the example as check.py and run python check.py. The output below is standard output, with warnings and library logs on the error stream.", "Dùng bộ dữ liệu ở "+data[1]+". Đặt train.py và noshow.csv trong thư mục làm việc. Lưu ví dụ thành check.py rồi chạy python check.py. Phần kết quả dưới đây là đầu ra chuẩn, cảnh báo và nhật ký thư viện đi qua luồng lỗi."),
    chay(`import mlflow, sklearn, sys
from train import *
from pathlib import Path
import hashlib

for seed in (0, 0, 1):
    with mlflow.start_run():
        mlflow.log_params({"python": sys.version.split()[0], "sklearn": sklearn.__version__,
                       "seed": seed, "source": hashlib.sha256(Path("train.py").read_bytes()).hexdigest()})
        mlflow.set_tag("source_mode", "local-files")
        model = fit(HistGradientBoostingClassifier(max_depth=3, random_state=seed,
                                                    early_stopping=True))
        report(model, sep)`, `2880 0.778 0.177 0.169
2880 0.778 0.177 0.169
2880 0.775 0.170 0.169`, 'python'),
    p("The first two reports match at printed precision. The third changes with the seed. Each fit has its own run, so the chosen seed can be retrieved even when the printed reports are identical.", "Hai báo cáo đầu khớp ở độ chính xác khi in. Báo cáo thứ ba đổi theo seed. Mỗi lần khớp có lượt riêng nên bạn vẫn tra được seed đã chọn ngay cả khi báo cáo in ra giống nhau."),
    loi("An engineer sets one random seed and assumes every operation is now deterministic. A separate library can still draw from its own generator, and parallel arithmetic may combine values in a different order. The same seed then produces different final weights.", "Kỹ sư đặt một seed rồi cho rằng mọi thao tác đã tất định. Thư viện khác vẫn có thể lấy số từ bộ sinh riêng, phép tính song song có thể cộng theo thứ tự khác. Cùng seed khi ấy cho trọng số cuối khác nhau."),
    h("Why GPUs complicate the comparison", "Vì sao GPU khiến phép so phức tạp hơn?"),
    p("Floating-point arithmetic rounds intermediate results. Adding a small number to a large one can lose part of the small number, and adding several small values together first may preserve more of them. In parallel training, the order of those additions can depend on how work is split across devices.", "Phép tính dấu phẩy động làm tròn kết quả trung gian. Cộng số nhỏ vào số lớn có thể mất một phần số nhỏ, còn cộng nhiều số nhỏ với nhau trước có thể giữ được nhiều hơn. Khi học song song, thứ tự cộng có thể phụ thuộc cách chia việc giữa các thiết bị."),
    p("Some cuDNN algorithms can produce different results across runs. Frameworks may offer deterministic alternatives for supported operations, with possible costs in speed or memory. This GPU portion is for reading and was not run. Record the framework, driver, device type and chosen settings before comparing two GPU runs.", "Một số thuật toán cuDNN có thể cho kết quả khác nhau qua các lượt. Framework có thể cung cấp lựa chọn tất định cho thao tác được hỗ trợ, đổi lại tốc độ hoặc bộ nhớ. Phần GPU này để đọc hiểu, chưa chạy. Bạn ghi framework, trình điều khiển, loại thiết bị và thiết lập đã chọn trước khi so hai lượt GPU."),
    p("If exact agreement is unavailable, measure the variation across repeated runs and set a tolerance tied to the decision. A release that preserves the average score but changes a large fraction of the call list deserves a closer look. This is where a per-booking comparison is useful.", "Nếu chưa thể khớp tuyệt đối, bạn đo biến thiên qua nhiều lượt rồi đặt dung sai gắn với quyết định. Bản phát hành giữ nguyên điểm trung bình mà thay phần lớn danh sách gọi đáng được xem kỹ. Phép so từng lượt đặt hữu ích ở đây."),
    h("A record that explains the difference", "Hồ sơ giúp giải thích chênh lệch"),
    p("Picture two reports that both say seed zero. The first was produced with early stopping enabled and the second used a fixed number of rounds. Even if the data and environment were identical, these runs answer different questions. Save the complete settings and the number of rounds actually used, since the two together explain where training ended.", "Hình dung hai báo cáo đều ghi seed bằng không. Báo cáo đầu bật dừng sớm, báo cáo thứ hai dùng số vòng cố định. Dù dữ liệu và môi trường giống hệt, hai lượt ấy trả lời hai câu hỏi khác nhau. Bạn lưu đủ thiết lập và số vòng thực sự chạy vì hai thông tin ấy cùng giải thích việc học dừng ở đâu."),
    p("For a team using version control, the training job can receive the commit identifier from the build system and log it as a tag on the run. If the job also reads a local configuration file outside the repository, record its contents separately. The commit alone cannot describe an input that was never part of the repository.", "Với nhóm dùng quản lý phiên bản, công việc huấn luyện có thể nhận mã commit từ hệ thống dựng rồi ghi thành thẻ của lượt. Nếu công việc còn đọc tệp cấu hình cục bộ ngoài kho mã, bạn ghi riêng nội dung ấy. Chỉ commit thì không thể mô tả đầu vào chưa từng thuộc kho."),
    p("Finally, ask your teammate to start with the saved record and identify the exact command that produced the report. If they need a message from you to fill in the missing arguments, add those arguments to the record. This simple handoff catches gaps that another run on your own machine would leave hidden.", "Cuối cùng bạn nhờ đồng đội bắt đầu từ hồ sơ đã lưu rồi xác định đúng lệnh tạo báo cáo. Nếu họ cần bạn nhắn thêm đối số còn thiếu, bạn bổ sung chúng vào hồ sơ. Lần bàn giao đơn giản này bắt được những chỗ hổng mà chạy lại trên máy mình vẫn dễ bỏ sót.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["Keep a reference array of September probabilities, then fit the same model twice with seeds zero and one. Count differences larger than one hundred millionth and report the largest absolute difference.","Giữ mảng xác suất tháng 9 làm tham chiếu rồi khớp cùng model hai lần với seed không và một. Đếm chênh lệch lớn hơn một phần trăm triệu rồi báo chênh lệch tuyệt đối lớn nhất."],
    ["Write a short reproduction record for a teammate. Include the input identity, code revision, package versions, seed and the criterion you used to decide whether two runs agree.","Viết hồ sơ tái lập ngắn cho đồng đội. Ghi mã đầu vào, bản mã, phiên bản gói, seed và tiêu chí bạn dùng để quyết định hai lượt có khớp không."]
  ],
  giai: [
    chay(`from train import *
import numpy as np

def predict(seed):
    model = fit(HistGradientBoostingClassifier(max_depth=3, random_state=seed,
                                                early_stopping=True))
    return model.predict_proba(sep[cols])[:, 1]

a = predict(0)
for seed in (0, 1):
    diff = np.abs(a - predict(seed))
    print(seed, (diff > 1e-8).sum(), f"{diff.max():.5f}")`, `0 0 0.00000
1 2880 0.20432`, 'python'),
    p("On this environment, the repeated seed gives zero differences above the tolerance. With seed one every September probability differs above that tolerance, and the largest gap exceeds 0.2. The three-place AUC report alone would have hidden how widespread the change was.", "Trong môi trường này, lặp seed cho số chênh lệch vượt dung sai bằng không. Với seed một, mọi xác suất tháng 9 đều lệch quá dung sai và chênh lớn nhất vượt 0,2. Chỉ nhìn AUC ba chữ số thập phân sẽ che mất mức độ lan rộng của thay đổi.")
  ],
  tuKiem: [
    [["Why keep a lockfile with the source?","Vì sao giữ tệp khoá cạnh mã nguồn?"],["It records the resolved dependencies. A broad requirement can otherwise select newer packages during reproduction.","Nó ghi các phụ thuộc đã được chọn. Yêu cầu rộng có thể khiến lần tái lập lấy gói mới hơn."]],
    [["Can an image tag identify a build forever?","Nhãn ảnh có nhận diện mãi một bản dựng không?"],["A tag can move to a new image. Record the digest so you know which content the run used.","Nhãn có thể chuyển sang ảnh mới. Ghi digest để biết lượt chạy dùng nội dung nào."]],
    [["Why record a dirty working directory?","Vì sao ghi trạng thái thư mục có sửa cục bộ?"],["The commit describes saved source. An uncommitted edit can change training while the recorded commit stays the same.","Commit mô tả mã đã lưu. Chỉnh sửa chưa commit có thể đổi việc học trong khi commit ghi lại vẫn vậy."]],
    [["What would you compare after the AUC?","Sau AUC bạn so gì?"],["I would compare individual probabilities and threshold decisions. A stable ranking can hide changes in how many people receive calls.","Tôi so xác suất từng lượt và quyết định theo ngưỡng. Thứ hạng ổn định vẫn có thể che thay đổi số người nhận cuộc gọi."]]
  ],
  phongVan: [
    [["Does setting a seed guarantee reproducibility?","Đặt seed có đảm bảo tái lập không?"],["“I would also pin the environment and record the data and code. I tested the same seed twice on CPU, and I would repeat that check on the actual target hardware.”","“Em còn khoá môi trường, ghi dữ liệu và mã. Em đã thử cùng seed hai lần trên CPU và sẽ lặp phép kiểm trên phần cứng đích.”"]],
    [["How did you detect a small but widespread change?","Bạn phát hiện thay đổi nhỏ nhưng lan rộng thế nào?"],["“I compared the raw predictions by booking. The AUC moved only a little, yet changing the seed affected all 2,880 scores above my chosen tolerance.”","“Em so dự đoán gốc theo lượt đặt. AUC chỉ dịch chút ít nhưng đổi seed khiến cả 2.880 điểm lệch quá dung sai em chọn.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-2-4-cau-hinh", "2.4 — Configuration management with Hydra and sweeps", "2.4 — Quản lý cấu hình với Hydra và quét siêu tham số"),
  lien: [
    link("docker", "dk-14-4-gpu-ai", "GPU containers", "GPU trong container"),
    link("mlops-llmops", "mlops-2-1-phien-ban-du-lieu", "2.1 — Versioning data with DVC or lakeFS", "2.1 — Quản lý phiên bản dữ liệu với DVC hoặc lakeFS")
  ],
});
