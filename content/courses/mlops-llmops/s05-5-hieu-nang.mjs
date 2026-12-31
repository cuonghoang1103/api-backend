import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["LabFlow promises a quick response on the booking screen. The model takes only a few microseconds in a local test, yet some callers wait hundreds of milliseconds. You’ll divide the deadline into measurable parts, time an ONNX session and check what happens when you reduce the precision of the weights.", "LabFlow hứa trả lời nhanh trên màn hình đặt phòng. Model chỉ mất vài micro giây trong phép thử cục bộ nhưng có người chờ hàng trăm mili giây. Bạn sẽ chia thời hạn thành các phần đo được, bấm giờ phiên ONNX rồi kiểm chuyện gì xảy ra khi giảm độ chính xác của trọng số."],
  noiDung: [
    h("Which clock should you read?",
      "Nên nhìn đồng hồ nào?"),
    p("Latency is the elapsed time between two chosen points. For a user it begins when the application sends a request and ends when the response is usable. A timer around the classifier measures only one stage of that journey.",
      "Độ trễ (latency) là thời gian giữa hai mốc đã chọn. Với người dùng, nó bắt đầu khi ứng dụng gửi yêu cầu và kết thúc khi dùng được phản hồi. Đồng hồ bọc quanh bộ phân loại chỉ đo một chặng trong hành trình ấy."),
    p("A latency budget assigns parts of the total deadline to stages that teams can investigate. Suppose LabFlow wants most requests to finish within 150 milliseconds. The table gives an illustrative allocation for a request that reads its features from another service.",
      "Ngân sách độ trễ (latency budget) chia thời hạn chung cho các chặng mà từng đội có thể điều tra. Giả sử LabFlow muốn đa số yêu cầu xong trong 150 mili giây. Bảng dưới minh hoạ cách chia cho một yêu cầu đọc đặc trưng từ dịch vụ khác."),
    bang([["Stage", "Chặng"], ["Budget in milliseconds", "Ngân sách tính bằng mili giây"]],
      [["Network and gateway", "Mạng và cổng nhận"], ["30", "30"]],
      [["Feature lookup", "Tra đặc trưng"], ["45", "45"]],
      [["Waiting for a worker", "Chờ tiến trình"], ["25", "25"]],
      [["Inference", "Suy luận"], ["20", "20"]],
      [["Encoding and response", "Mã hoá và trả lời"], ["20", "20"]],
      [["Reserve", "Dự phòng"], ["10", "10"]]),
    soDo("A[Client timer] --> B[Feature lookup] --> C[Queue] --> D[Model timer] --> E[Return response]", "A[Đồng hồ bên gọi] --> B[Tra đặc trưng] --> C[Chờ hàng đợi] --> D[Đồng hồ model] --> E[Trả phản hồi]"),
    p("Keep a timer for the complete request even when you measure every stage. A slow feature lookup and a slow model call may happen on different requests. Adding the slowest values from separate charts can describe a request nobody experienced.",
      "Bạn giữ đồng hồ cho cả yêu cầu dù đã đo từng chặng. Lần tra đặc trưng chậm và lần gọi model chậm có thể thuộc hai yêu cầu khác nhau. Cộng các giá trị chậm nhất trên các biểu đồ riêng có thể tạo ra một yêu cầu chẳng ai từng gặp."),
    h("What does p95 mean?",
      "p95 nghĩa là gì?"),
    p("A percentile is a boundary in the ordered list of measurements. The median or p50 divides the observations in half, while p95 leaves roughly five percent above it. With a thousand requests, that upper group contains about fifty cases that a typical response time might hide.",
      "Phân vị (percentile) là ranh giới trong danh sách số đo đã sắp thứ tự. Trung vị hay p50 chia quan sát làm đôi, còn p95 để khoảng năm phần trăm phía trên. Với nghìn yêu cầu, nhóm trên có khoảng năm mươi trường hợp mà thời gian điển hình có thể che mất."),
    p("The p99 focuses on the slowest one percent. With only twenty requests it is almost entirely determined by the largest value, so collect enough observations and record the sample size. Tools may use different interpolation rules between observations, which matters when results sit close to a threshold.",
      "p99 tập trung vào một phần trăm chậm nhất. Với hai mươi yêu cầu, nó gần như do giá trị lớn nhất quyết định, nên bạn thu đủ quan sát và ghi cỡ mẫu. Công cụ có thể nội suy giữa các quan sát theo nhiều cách, điều này quan trọng khi kết quả sát ngưỡng."),
    p("Measure failures and timeouts alongside latency. If the slowest requests time out and disappear from the data, the reported p95 may improve just as the service gets worse. Report the fraction of requests that finished successfully within the deadline as well.",
      "Bạn đo lỗi và hết hạn chờ cùng độ trễ. Nếu yêu cầu chậm nhất hết hạn rồi biến mất khỏi dữ liệu, p95 báo cáo có thể đẹp lên đúng lúc dịch vụ tệ đi. Bạn báo thêm tỷ lệ yêu cầu thành công trong thời hạn."),
    h("Make the test resemble the traffic",
      "Thử sao cho giống lưu lượng thật"),
    p("A load test sends requests according to a planned pattern and records what the service can sustain. In k6 you can choose how arrivals are scheduled, then compare several rates using the same mix of booking types. The scheduling choices in <a href=\"/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor\">4.1 — Scenarios and executors: constant-vus, ramping-vus, constant-arrival-rate, ramping-arrival-rate</a> explain why a test with a fixed number of clients can slow its own arrivals when the service slows down.",
      "Kiểm tải (load test) gửi yêu cầu theo mẫu định trước rồi ghi mức dịch vụ duy trì được. Trong k6 bạn chọn cách lập lịch lượt tới rồi so vài tốc độ với cùng tỷ lệ các kiểu đặt. Phần lập lịch ở <a href=\"/courses/performance-load-testing/learn?lessonSlug=perf-4-1-executor\">4.1 — Scenario và executor: constant-vus, ramping-vus, constant-arrival-rate, ramping-arrival-rate</a> giải thích vì sao phép thử có số khách cố định có thể tự giảm tốc độ gửi khi dịch vụ chậm."),
    p("Run a warm period first, then test steady traffic and sudden bursts separately. Record offered requests per second, completed requests per second and the queue length. If arrivals continue to exceed completions, a pleasant average response time early in the run will not last.",
      "Bạn cho hệ thống chạy nóng trước rồi thử riêng lưu lượng đều và đợt dồn dập. Ghi số yêu cầu gửi mỗi giây, số hoàn thành mỗi giây và độ dài hàng đợi. Nếu lượng tới liên tục vượt lượng xong thì thời gian trung bình đẹp lúc đầu sẽ chẳng giữ được lâu."),
    h("Reducing CPU work",
      "Giảm việc cho CPU"),
    p("ONNX Runtime normally sizes its thread pool using the machine’s physical cores. If the container gets only a fraction of that CPU capacity, competing threads can push p99 up even though the model is tiny. Set intra_op_num_threads with the container limit in mind and compare worker counts under the same traffic.",
      "ONNX Runtime mặc định chọn số luồng theo số lõi vật lý của máy. Nếu container chỉ được cấp một phần công suất ấy, các luồng tranh nhau chạy có thể kéo p99 lên dù model rất nhỏ. Bạn đặt intra_op_num_threads theo giới hạn CPU của container rồi so các mức tiến trình dưới cùng lưu lượng."),

    p("Quantization represents weights with fewer possible values. ONNX Runtime’s quantize_dynamic targets operations such as MatMul in neural networks, and in the lab it left this logistic graph’s Scaler and LinearClassifier untouched. That is why the exercise rounds coefficients separately to show the numerical error without claiming a speed gain.",
      "Lượng tử hoá (quantization) biểu diễn trọng số bằng ít giá trị hơn. Công cụ quantize_dynamic của ONNX Runtime nhắm vào phép như MatMul trong mạng nơ-ron, còn trong lab nó giữ nguyên Scaler và LinearClassifier của đồ thị logistic này. Vì thế bài tập làm tròn riêng hệ số để bạn thấy sai số mà chưa kết luận về tốc độ."),

    p("Trying quantize_dynamic on the exported file can raise “ValueError: Failed to find proper ai.onnx domain” because skl2onnx 1.21 declares the default domain twice here. The reviewer removed the duplicate before testing with ONNX Runtime 1.32.0. The timing script uses the original graph directly.",
      "Khi thử quantize_dynamic trên tệp đã xuất, bạn có thể gặp “ValueError: Failed to find proper ai.onnx domain” vì skl2onnx 1.21 khai miền mặc định hai lần. Người duyệt đã bỏ khai báo trùng trước khi thử với ONNX Runtime 1.32.0. Script đo thời gian dùng trực tiếp đồ thị gốc."),
    p("A prediction cache stores an earlier result for reuse. Include the model version and every input that affects the prediction in the key, and expire entries when the underlying facts can change. Test the hit rate before assuming that the saved computation justifies the extra lookup.",
      "Bộ nhớ đệm dự đoán (cache) giữ kết quả cũ để dùng lại. Bạn đưa phiên bản model và mọi đầu vào ảnh hưởng tới dự đoán vào khoá rồi cho mục hết hạn khi dữ kiện bên dưới có thể đổi. Bạn đo tỷ lệ tìm thấy trước khi kết luận công tính toán tiết kiệm được đáng với lần tra thêm."),
    p("A good comparison also keeps the input distribution fixed. If one run uses only short bookings and the next includes feature lookups for unfamiliar users, the cache behavior can change with the workload. Replay the same sequence against both releases and report cold and warm cache results separately.",
      "Muốn so công bằng còn phải giữ phân bố đầu vào cố định. Nếu lượt đầu chỉ có đặt gần còn lượt sau phải tra đặc trưng cho người lạ thì hành vi bộ nhớ đệm có thể đổi theo tải. Bạn phát lại cùng chuỗi cho cả hai bản rồi báo riêng kết quả khi bộ nhớ đệm trống và đã có dữ liệu."),
    p("Keep the test environment isolated from real notifications. The booking endpoint can use a test sender that records decisions without contacting anyone. This lets you repeat a burst and compare error counts without accidentally turning a performance test into a reminder campaign.",
      "Bạn cách ly môi trường thử khỏi thông báo thật. Điểm cuối đặt phòng có thể dùng bộ gửi thử ghi quyết định mà không liên hệ ai. Nhờ vậy bạn lặp lại đợt dồn dập rồi so số lỗi mà không vô tình biến phép kiểm hiệu năng thành chiến dịch nhắc lịch."),
    loi("An engineer caches by booking identifier alone because a booking has only one current score. The user edits the reminder flag and the old prediction survives the edit. Include the booking revision and model release or use a key derived from the complete validated input.",
      "Kỹ sư chỉ dùng mã lượt đặt làm khoá vì mỗi lượt chỉ có một điểm hiện tại. Người dùng sửa cờ đã nhắc mà dự đoán cũ vẫn còn. Bạn đưa số lần sửa và bản phát hành model vào khoá hoặc tạo khoá từ toàn bộ đầu vào đã kiểm."),
    p("The k6 scenario is reading material here and has not been run. The exercise times a single process on a CPU, with no concurrent clients. Use it to establish what the runtime costs in isolation before interpreting a service test.",
      "Kịch bản k6 ở đây là phần đọc hiểu, chưa chạy. Bài tập đo một tiến trình trên CPU, không có khách gọi đồng thời. Bạn dùng phép đo này để biết riêng bộ thực thi tốn bao lâu trước khi đọc kết quả kiểm dịch vụ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> with <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> and the ONNX packages from lesson 4.2. Save the solution as timing.py and run python timing.py twice.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> và các gói ONNX ở bài 4.2. Lưu lời giải thành timing.py rồi chạy python timing.py hai lần."],
    ["Compare the three percentiles across runs and note the unit printed beside them. Explain which stages of the 150 millisecond budget are missing from this measurement.", "So ba phân vị giữa hai lượt và ghi đơn vị in cạnh chúng. Giải thích phép đo đang thiếu chặng nào trong ngân sách 150 mili giây."],
    ["Check how many decisions change after rounding the coefficients. Consider the bookings closest to the threshold and decide what extra evidence would justify an integer runtime.", "Kiểm số quyết định đổi sau khi làm tròn hệ số. Xem xét các lượt gần ngưỡng nhất rồi xác định cần thêm bằng chứng gì để chọn bộ thực thi số nguyên."],
  ],
  giai: [
    chay(`from time import perf_counter_ns
import numpy as np
import onnxruntime as ort
from skl2onnx import to_onnx
from lab import fit, sep, features

model = fit()[0]
rows = sep[features].to_numpy(dtype=np.float32)
graph = to_onnx(model, rows[:1], options={id(model[-1]): {"zipmap": False}})
options = ort.SessionOptions()
options.intra_op_num_threads = 1
session = ort.InferenceSession(graph.SerializeToString(), options,
                               providers=["CPUExecutionProvider"])
name = session.get_inputs()[0].name
def predict(row):
    return session.run(None, {name: row})[1][0, 1]

for row in rows[:50]:
    predict(row[None, :])
times = []
for row in rows[:2000]:
    start = perf_counter_ns()
    predict(row[None, :])
    times.append((perf_counter_ns() - start) / 1000)
print("samples", len(times))
print("p50 p95 p99 (us)", *np.round(np.percentile(times, [50, 95, 99]), 1))

scaler, classifier = model
weights = classifier.coef_[0]
scale = np.abs(weights).max() / 127
packed = np.rint(weights / scale).astype(np.int8)
logits = scaler.transform(sep[features]) @ (packed * scale) + classifier.intercept_[0]
original = model.predict_proba(sep[features])[:, 1]
print("int8 flips", ((logits >= 0) != (original >= .5)).sum())`,
      `samples 2000
p50 p95 p99 (us) 5.2 5.5 5.8
int8 flips 1`, 'python'),
    p("The script fits the first pipeline, converts the September rows to float32 and uses one row to describe the input to the ONNX exporter. Disabling zipmap gives us a matrix so predict can select class one directly. Before opening the CPU session we limit each operation to one thread, which keeps the comparison focused on a single small request.",
      "Script huấn luyện bộ xử lý đầu tiên, chuyển các dòng tháng 9 sang float32 rồi dùng một hàng mô tả đầu vào cho bộ xuất ONNX. Tắt zipmap để nhận ma trận giúp hàm predict lấy trực tiếp xác suất lớp một. Trước khi mở phiên CPU ta giới hạn mỗi phép toán ở một luồng để đo một yêu cầu nhỏ."),

    p("The first fifty calls warm the session so initialization does not dominate the timing. For each of the next two thousand rows the monotonic clock starts just before predict and stops when the result returns. Dividing nanoseconds by a thousand gives microseconds, and the percentiles below describe one machine on one run.",
      "Năm mươi lần gọi đầu làm nóng phiên để thời gian khởi tạo khỏi lấn át số đo. Với mỗi dòng trong hai nghìn dòng tiếp theo, đồng hồ đơn điệu bắt đầu ngay trước predict rồi dừng khi có kết quả. Chia nano giây cho một nghìn ta được micro giây, còn các phân vị dưới đây là số đo của một lượt trên một máy."),

    p("The final block scales the largest absolute coefficient to 127 and rounds the others onto the same grid. Multiplying the stored integers by the scale restores approximate weights for the floating point calculation. The resulting linear score crosses zero at probability 0.5, and one September decision changes in this test.",
      "Khối cuối đưa hệ số có trị tuyệt đối lớn nhất về 127 rồi làm tròn các hệ số khác trên cùng thang. Nhân số nguyên đã lưu với thang đo khôi phục trọng số xấp xỉ để tính bằng số thực. Điểm tuyến tính qua mốc không tại xác suất 0,5, trong phép thử này một quyết định tháng 9 đổi."),
  ],
  tuKiem: [
    [["Why measure p95 alongside p50?", "Sao đo p95 cùng p50?"], ["The median describes a typical observation and can stay low while a minority waits much longer. The higher percentile helps reveal that slow group.", "Trung vị mô tả quan sát điển hình và vẫn có thể thấp khi một nhóm nhỏ chờ lâu hơn nhiều. Phân vị cao giúp phát hiện nhóm chậm ấy."]],
    [["Does the measured session time include the network?", "Thời gian đo phiên có gồm mạng không?"], ["The clock starts inside the local loop and stops after one runtime call. Feature retrieval, HTTP handling and network transfer require separate end-to-end measurements.", "Đồng hồ bắt đầu trong vòng lặp cục bộ rồi dừng sau một lần gọi bộ thực thi. Lấy đặc trưng, xử lý HTTP và truyền mạng cần phép đo toàn đường riêng."]],
    [["Does packing weights into int8 demonstrate faster inference?", "Đóng gói trọng số int8 đã chứng minh suy luận nhanh hơn chưa?"], ["The exercise converts them back to floating point before multiplication. Test an engine that actually executes integer operations and compare both speed and quality.", "Bài tập đổi lại sang số thực trước khi nhân. Bạn thử bộ thực thi thật sự tính bằng số nguyên rồi so cả tốc độ và chất lượng."]],
    [["Why include a model version in the cache key?", "Sao đưa phiên bản model vào khoá bộ nhớ đệm?"], ["A new release may give different predictions for identical input. A versioned key prevents a result produced by the old release from being served as a new one.", "Bản mới có thể dự đoán khác với cùng đầu vào. Khoá có phiên bản ngăn kết quả của bản cũ được trả như kết quả mới."]],
  ],
  phongVan: [
    [["What would you investigate first if p99 doubled?", "Nếu p99 tăng gấp đôi, bạn kiểm gì đầu tiên?"], ["“I’d check how many requests timed out and compare the full request trace with the model timer. If the difference comes from waiting for a worker, I’d look at arrivals and queue depth before changing the model.”", "“Em xem bao nhiêu yêu cầu hết hạn rồi so thời gian cả đường với đồng hồ model. Nếu chênh lệch do chờ tiến trình, em kiểm lượng tới và độ dài hàng trước khi đổi model.”"]],
    [["How would you decide whether quantization is worth shipping?", "Bạn quyết định có phát hành bản lượng tử hoá thế nào?"], ["“I’d compare the original and integer runtimes at the same load and check the decisions near our threshold. I’d want a measurable improvement in the service deadline without unacceptable changes to who gets a reminder.”", "“Em so bộ thực thi gốc với bản số nguyên dưới cùng tải rồi kiểm quyết định gần ngưỡng. Em cần thấy tỷ lệ kịp hạn cải thiện mà không làm thay đổi quá mức nhóm được nhắc.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-5-6-phuc-vu-bien", "5.6 — Serving at the edge: models on phones, browsers and devices", "5.6 — Phục vụ ở biên: mô hình trên điện thoại, trình duyệt và thiết bị"),
  lien: [link("performance-load-testing", "perf-4-1-executor", "4.1 — Scenarios and executors: constant-vus, ramping-vus, constant-arrival-rate, ramping-arrival-rate", "4.1 — Scenario và executor: constant-vus, ramping-vus, constant-arrival-rate, ramping-arrival-rate"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
