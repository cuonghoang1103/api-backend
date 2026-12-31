import { bai, h, p, loi, bang, chay, link, soDo, mau } from './_chung.mjs';

export default bai({
  lead: ["The reminder service returns almost the same number of errors as yesterday, yet the booking screen feels slower after a canary release. The team’s dashboard combines both versions, so it hides the difference. You’ll design a Prometheus and Grafana view that distinguishes waiting, inference and resource pressure for each release.", "Dịch vụ nhắc lịch trả gần bằng số lỗi hôm qua nhưng màn hình đặt phòng chậm đi sau đợt canary. Bảng theo dõi gộp hai phiên bản nên che mất khác biệt. Bạn sẽ thiết kế bảng Prometheus và Grafana để phân biệt thời gian chờ, suy luận và áp lực tài nguyên của từng bản."],
  noiDung: [
    h("Where to put the timers",
      "Đặt đồng hồ ở đâu?"),
    p("Prometheus collects numerical observations exposed by the service and stores their values over time. Grafana can query those observations and display panels for the operator. To understand a model service, decide first which stages a single prediction passes through and which version handles it.",
      "Prometheus thu thập số đo do dịch vụ cung cấp rồi lưu giá trị theo thời gian. Grafana có thể truy vấn các số ấy và hiển thị từng ô biểu đồ cho người vận hành. Muốn hiểu dịch vụ model, bạn xác định trước một dự đoán đi qua chặng nào và phiên bản nào xử lý nó."),
    soDo("A[Request received] --> B[Queue wait] --> C[Prepare features] --> D[Run model] --> E[Encode response]", "A[Nhận yêu cầu] --> B[Chờ trong hàng] --> C[Chuẩn bị đặc trưng] --> D[Chạy model] --> E[Mã hoá phản hồi]"),
    p("Measure total request duration at the service boundary and start a separate timer around the runtime call. Record queue time from admission until a worker starts the job. If the total rises while inference stays flat, you can investigate waiting and feature retrieval before changing the model.",
      "Bạn đo tổng thời gian tại ranh giới dịch vụ rồi đặt đồng hồ riêng quanh lần gọi bộ thực thi. Thời gian xếp hàng tính từ khi nhận việc đến lúc tiến trình bắt đầu làm. Nếu tổng tăng còn suy luận giữ nguyên, bạn có thể điều tra thời gian chờ và lấy đặc trưng trước khi đổi model."),
    p("Suppose the operator wants to know how many predictions ended in failure. A counter accumulates completed requests by outcome, so the service increments it when the result is known. A gauge can rise or fall with queue depth, while a histogram records how durations are distributed so we can estimate percentiles and count deadline misses.",
      "Giả sử người trực muốn biết bao nhiêu lần dự đoán kết thúc bằng lỗi. Bộ đếm (counter) cộng dồn số yêu cầu đã xong theo kết quả, nên dịch vụ tăng nó khi đã biết kết quả. Thước đo tức thời (gauge) tăng giảm theo độ dài hàng đợi, còn biểu đồ tần số (histogram) ghi phân bố thời gian để ta ước lượng phân vị và đếm lượt trễ."),

    bang([["Example metric", "Chỉ số ví dụ"], ["Kind", "Loại"], ["Meaning", "Ý nghĩa"]],
      [["prediction_requests_total", "prediction_requests_total"], ["Counter", "Bộ đếm"], ["Completed attempts by outcome", "Lần xử lý đã xong theo kết quả"]],
      [["prediction_duration_seconds", "prediction_duration_seconds"], ["Histogram", "Biểu đồ tần số"], ["Elapsed time at the service boundary", "Thời gian tại ranh giới dịch vụ"]],
      [["prediction_queue_seconds", "prediction_queue_seconds"], ["Histogram", "Biểu đồ tần số"], ["Waiting time before work begins", "Thời gian chờ trước khi làm"]],
      [["prediction_queue_depth", "prediction_queue_depth"], ["Gauge", "Thước đo tức thời"], ["Pending requests at collection time", "Yêu cầu đang đợi lúc thu thập"]],
      [["prediction_batch_size", "prediction_batch_size"], ["Histogram", "Biểu đồ tần số"], ["Rows in each runtime call", "Số hàng mỗi lần gọi bộ thực thi"]]),
    h("Make the dashboard answer an incident question",
      "Cho bảng theo dõi trả lời câu hỏi khi có sự cố"),
    p("Use a short set of labels, such as service, deployed version and outcome, to select related measurements. A label is a name and value attached to a time series, and every distinct combination can create another series. Keep booking identifiers in a controlled diagnostic record instead of attaching one to every observation.",
      "Bạn dùng ít nhãn như dịch vụ, phiên bản triển khai và kết quả để chọn số đo liên quan. Nhãn (label) là tên và giá trị gắn vào chuỗi thời gian, mỗi tổ hợp khác nhau có thể tạo thêm chuỗi. Bạn giữ mã lượt đặt trong bản ghi chẩn đoán có kiểm soát thay vì gắn vào từng số đo."),
    p("For the top row of the dashboard, show traffic, error fraction and p95 by version. The p95 is the value below which about ninety-five percent of measurements fall. Show volume next to it because a percentile calculated from a handful of canary requests can be unstable.",
      "Hàng đầu bảng hiển thị lưu lượng, tỷ lệ lỗi và p95 theo phiên bản. p95 là giá trị mà khoảng chín mươi lăm phần trăm số đo nằm bên dưới. Bạn đặt lượng yêu cầu cạnh đó vì phân vị tính từ vài yêu cầu canary có thể dao động nhiều."),
    p("For the next row, display queue depth, the age of the oldest waiting request and time spent in the runtime. A queue may empty between collection intervals, leaving a depth graph that looks quiet. The waiting-time histogram still captures what completed requests experienced.",
      "Hàng tiếp theo hiển thị độ dài hàng đợi, tuổi yêu cầu chờ lâu nhất và thời gian trong bộ thực thi. Hàng đợi có thể rỗng giữa các lần thu thập khiến biểu đồ độ dài trông yên ắng. Biểu đồ tần số thời gian chờ vẫn ghi lại điều các yêu cầu đã hoàn tất trải qua."),
    p("On a GPU service, nvidia-smi reports GPU-Util as the fraction of time at least one kernel was running. Even 100 percent can mean that a small computation was active throughout the interval. To see how much of the device was actually working, inspect a DCGM measurement such as SM Activity, which tracks activity across the GPU’s streaming multiprocessors.",
      "Với dịch vụ GPU, GPU-Util trong nvidia-smi cho biết tỷ lệ thời gian có ít nhất một chương trình tính toán nhỏ (kernel) đang chạy. Ngay cả mức 100% cũng có thể chỉ vì một phép tính nhỏ chạy suốt khoảng đo. Muốn biết bao nhiêu phần của thiết bị thực sự hoạt động, bạn xem chỉ số DCGM như SM Activity theo dõi hoạt động trên các cụm nhân tính toán của GPU."),

    p("Memory on the accelerator, or VRAM, answers a different question. For the LabFlow assistant, vLLM can reserve most of it for the KV cache, which keeps intermediate results so the model can reuse them while generating text. A nearly full device is therefore normal here, so watch waiting requests and actual cache use before alerting.",
      "Bộ nhớ trên bộ tăng tốc (VRAM) trả lời câu hỏi khác. Với trợ lý LabFlow, vLLM có thể dành sẵn phần lớn bộ nhớ cho KV cache, nơi giữ kết quả trung gian để model dùng lại khi sinh văn bản. Vì thế VRAM gần đầy là chuyện bình thường, bạn theo dõi hàng chờ và mức dùng KV cache thực tế trước khi báo động."),
    h("Reading a histogram",
      "Đọc biểu đồ tần số"),
    p("Classic Prometheus histogram buckets are cumulative. A boundary of 0.05 seconds counts every observation up to and including fifty milliseconds, and the infinite boundary counts all observations. Subtracting the first count from the second gives the number beyond the deadline when those two buckets describe the same population.",
      "Các khoảng (bucket) trong histogram cổ điển của Prometheus tính cộng dồn. Ranh giới 0,05 giây đếm mọi quan sát tới cả mốc năm mươi mili giây, ranh giới vô hạn đếm tất cả. Lấy số thứ hai trừ số thứ nhất cho ta số yêu cầu quá hạn khi cả hai cùng mô tả một tập."),
    p("Prometheus also offers native histograms, stable since 3.8 and recommended where supported. They adapt bucket boundaries without requiring a fixed list in advance, and collection needs scrape_native_histograms enabled. The example below uses the classic format because its le label lets us count requests at an explicit deadline.",
      "Prometheus còn có native histogram, ổn định từ bản 3.8 và được khuyên dùng khi hệ thống hỗ trợ. Loại này tự chia khoảng mà bạn không cần chọn trước danh sách ranh giới, khi thu thập phải bật scrape_native_histograms. Ví dụ dưới dùng dạng cổ điển vì nhãn le cho phép đếm yêu cầu tại đúng hạn đã đặt."),
    p("For live traffic, use changes in the bucket counters over the same time window and group by version. In PromQL, the query language of Prometheus, a rate calculation accounts for counter resets and converts increments into a per-second rate. Preserve the bucket boundary label when combining replicas so the percentile calculation can still see the distribution.",
      "Với lưu lượng thật, bạn dùng mức thay đổi của các bộ đếm trong cùng cửa sổ thời gian rồi nhóm theo phiên bản. Trong PromQL, ngôn ngữ truy vấn của Prometheus, phép tính tốc độ tính tới lần bộ đếm về không rồi đổi mức tăng thành tốc độ mỗi giây. Bạn giữ nhãn ranh giới khoảng khi gộp các bản sao để phép tính phân vị còn thấy phân phối."),
    p("The histogram material in <a href=\"/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram\">4.3 — Histograms: a percentile for 104 bytes</a> covers aggregation in detail. Here the important choice is to put a boundary exactly at the service deadline and keep the bucket definitions consistent across replicas. This lets operators measure deadline misses even when the estimated percentile falls between two boundaries.",
      "Phần histogram ở <a href=\"/courses/observability-monitoring/learn?lessonSlug=obs-4-3-histogram\">4.3 — Histogram: một phân vị với giá 104 byte</a> giải thích kỹ cách gộp. Ở đây lựa chọn quan trọng là đặt ranh giới đúng tại hạn dịch vụ và giữ định nghĩa khoảng nhất quán giữa các bản sao. Nhờ vậy người vận hành đo được số lượt trễ dù phân vị ước lượng nằm giữa hai ranh giới."),
    p("For example, suppose the service records durations in seconds with a bucket at 0.05 and labels each observation with version. The following PromQL example is for reading only and has not been run. It estimates the fraction of requests that finish within fifty milliseconds for each version over the last five minutes.",
      "Giả sử dịch vụ ghi thời gian bằng giây với khoảng tại 0,05 và gắn nhãn version cho từng quan sát. Ví dụ PromQL sau dành cho đọc hiểu, chưa chạy. Nó ước lượng tỷ lệ yêu cầu xong trong năm mươi mili giây theo phiên bản trong năm phút gần nhất."),
    mau("text", "sum by (version) (rate(prediction_duration_seconds_bucket{le=\"0.05\"}[5m]))\n/\nsum by (version) (rate(prediction_duration_seconds_count[5m]))"),
    p("The numerator adds the rates of observations within the deadline across replicas. The denominator adds the rates of all observations using the count series for the same histogram. A version that received no traffic needs a separate empty-data state on the panel because a zero denominator gives no meaningful fraction.",
      "Tử số cộng tốc độ quan sát kịp hạn trên các bản sao. Mẫu số cộng tốc độ của mọi quan sát qua chuỗi số đếm của cùng histogram. Phiên bản không có lưu lượng cần trạng thái thiếu dữ liệu riêng trên biểu đồ vì mẫu số bằng không thì tỷ lệ không có ý nghĩa."),
    loi("A team averages the p95 values of two replicas because both expose a latency chart. A quiet replica then gets the same influence as a busy one, and the result does not represent a percentile of the combined traffic. Aggregate compatible bucket counts first and calculate the percentile from that distribution.",
      "Có đội lấy trung bình p95 của hai bản sao vì cả hai đều có biểu đồ độ trễ. Bản vắng khách khi đó có ảnh hưởng ngang bản đông và kết quả chẳng đại diện cho phân vị của lưu lượng gộp. Bạn cộng số đếm ở các khoảng tương thích trước rồi tính phân vị từ phân phối ấy."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> with <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> and save the solution as panels.py. Run python panels.py to build two simulated sets of service measurements from the first two groups of one hundred September bookings.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> rồi lưu lời giải thành panels.py. Chạy python panels.py để dựng hai tập số đo giả lập từ hai nhóm một trăm lượt đầu tháng 9."],
    ["Read the bucket counts at 0.05 seconds and infinity. Calculate the fraction of requests beyond the deadline for each version and compare it with the fraction marked as errors.", "Đọc số đếm tại mốc 0,05 giây và vô hạn. Tính tỷ lệ yêu cầu quá hạn mỗi phiên bản rồi so với tỷ lệ được đánh dấu lỗi."],
    ["Change the extra delay on version two to 0.010 seconds and repeat the calculation. Explain which panel would first tell you whether the change improved the user experience.", "Đổi độ trễ cộng thêm của phiên bản hai thành 0,010 giây rồi tính lại. Giải thích ô biểu đồ nào sẽ báo trước cho bạn trải nghiệm người dùng có cải thiện không."],
  ],
  giai: [
    chay(`from lab import sep
import numpy as np

bounds = np.array([.01, .025, .05, .1, .25, np.inf])
for name, rows in [("v1", sep.head(100)), ("v2", sep.iloc[100:200])]:
    seconds = np.where(rows.lead_hours > 120, .035, .009)
    if name == "v2":
        seconds = seconds + .045
    failed = rows.minutes == 180
    print(name, "total", len(rows), "errors", failed.sum())
    print("buckets", [(seconds <= b).sum().item() for b in bounds])
    print("p95", f"{np.percentile(seconds, 95):.3f}")
    print("over 50ms", (seconds > .05).sum())`,
      `v1 total 100 errors 26
buckets [67, 67, 100, 100, 100, 100]
p95 0.035
over 50ms 0
v2 total 100 errors 25
buckets [0, 0, 0, 100, 100, 100]
p95 0.080
over 50ms 100`, 'python'),
    p("The script defines six boundaries in seconds, ending with infinity so every duration is counted. It takes two groups of one hundred September bookings and assigns nine or thirty-five milliseconds according to lead time. Adding forty-five milliseconds to the second group and marking three-hour bookings as failures gives us a controlled example where the two panels can tell different stories.",
      "Script đặt sáu ranh giới tính bằng giây, cuối cùng là vô hạn để đếm mọi thời gian. Nó lấy hai nhóm một trăm lượt tháng 9 rồi gán chín hoặc ba mươi lăm mili giây theo thời gian đặt trước. Cộng thêm bốn mươi lăm mili giây cho nhóm hai và đánh dấu lượt dài ba giờ là lỗi giúp ta tạo ví dụ có kiểm soát để thấy hai biểu đồ có thể kể chuyện khác nhau."),

    p("For each version the loop counts observations at every upper boundary and computes p95 from the original durations. The exact p95 values are 0.035 and 0.080 seconds. A dashboard built only from buckets would have to estimate those percentiles within the relevant intervals.",
      "Với mỗi phiên bản, vòng lặp đếm quan sát ở từng ranh giới trên rồi tính p95 từ thời gian gốc. Hai giá trị p95 là 0,035 và 0,080 giây. Bảng chỉ dùng số đếm từng khoảng sẽ phải ước lượng phân vị trong các khoảng tương ứng."),
    p("Both groups contain one hundred requests, with 26 and 25 simulated errors. The fifty-millisecond bucket contains all of version one and none of version two, so the deadline miss fractions are zero and one. With ten extra milliseconds every request fits the deadline, while the error flags remain as before.",
      "Hai nhóm đều có một trăm yêu cầu với 26 và 25 lỗi giả lập. Khoảng năm mươi mili giây chứa toàn bộ bản một và không chứa yêu cầu nào của bản hai nên tỷ lệ quá hạn là không và một. Nếu chỉ cộng mười mili giây thì mọi yêu cầu kịp hạn còn cờ lỗi giữ nguyên."),
    p("Prometheus, Grafana and the GPU measurements are reading material here and have not been run. The simulation uses one duration per completed request, including errors. In a real deployment, document that population and show successful requests separately when failures can finish unusually quickly.",
      "Prometheus, Grafana và phép đo GPU là phần đọc hiểu, chưa chạy. Mô phỏng dùng một thời gian cho mỗi yêu cầu đã xong, kể cả lỗi. Khi triển khai, bạn ghi rõ tập ấy và hiện riêng yêu cầu thành công vì lỗi có thể kết thúc nhanh bất thường."),
  ],
  tuKiem: [
    [["Why show queue time next to model time?", "Vì sao hiện thời gian xếp hàng cạnh thời gian model?"], ["A worker can run the model quickly even after a request has waited a long time. Separate timers tell you whether to investigate capacity or computation.", "Tiến trình có thể chạy model rất nhanh dù yêu cầu đã đợi lâu. Đồng hồ riêng giúp bạn biết cần điều tra công suất hay phép tính."]],
    [["Why keep booking identifiers out of metric labels?", "Sao tránh đưa mã lượt đặt vào nhãn chỉ số?"], ["Every unique value can create additional time series. A busy service would spend resources storing and querying identifiers that rarely help an aggregate chart.", "Mỗi giá trị riêng có thể tạo thêm chuỗi thời gian. Dịch vụ đông khách sẽ tốn tài nguyên lưu và truy vấn mã ít giúp ích cho biểu đồ tổng hợp."]],
    [["Does high VRAM usage imply high GPU utilization?", "VRAM dùng nhiều có nghĩa GPU bận không?"], ["A loaded model can occupy memory while the device is idle. Compare memory with active computation and queue depth before deciding to add capacity.", "Model đã nạp có thể chiếm bộ nhớ khi thiết bị đang rảnh. Bạn so bộ nhớ với hoạt động tính toán và độ dài hàng trước khi quyết định thêm công suất."]],
    [["What does the infinite bucket count?", "Khoảng vô hạn đếm gì?"], ["It includes all observations recorded in that histogram. Subtracting the deadline bucket gives the number above the deadline for the same interval and labels.", "Nó gồm mọi quan sát ghi trong biểu đồ ấy. Trừ đi khoảng tại hạn cho số lượt vượt hạn với cùng cửa sổ và nhãn."]],
  ],
  phongVan: [
    [["What would you put on the first screen for an on-call engineer?", "Bạn đưa gì lên màn hình đầu cho người trực?"], ["“I’d show traffic, failures and deadline misses by release, then queue time and inference time below them. That lets me see whether the canary changed the experience and which stage needs attention.”", "“Em hiện lưu lượng, lỗi và lượt quá hạn theo bản phát hành rồi đặt thời gian xếp hàng và suy luận bên dưới. Nhờ vậy em thấy canary có đổi trải nghiệm không và chặng nào cần chú ý.”"]],
    [["How would you debug a slow service with an idle GPU?", "Bạn điều tra dịch vụ chậm trong khi GPU rảnh thế nào?"], ["“I’d check whether requests are waiting for features or sitting in the batching queue. If the accelerator is idle because inputs arrive late, adding another GPU would leave the same delay in place.”", "“Em kiểm yêu cầu có đang chờ đặc trưng hay nằm trong hàng gom lô không. Nếu bộ tăng tốc rảnh vì đầu vào đến muộn, thêm GPU vẫn để nguyên độ trễ ấy.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-8-5-huan-luyen-lai", "8.5 — Retraining triggers: schedule, drift threshold, or performance drop", "8.5 — Kích hoạt huấn luyện lại: theo lịch, theo ngưỡng drift, hay theo hiệu năng giảm"),
  lien: [link("observability-monitoring", "obs-4-3-histogram", "4.3 — Histograms: a percentile for 104 bytes", "4.3 — Histogram: một phân vị với giá 104 byte"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
