import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["A new replica takes minutes to become available during the morning rush. The team has packaged a tiny booking model in the same container image as a full training environment. You’ll decide what belongs in the serving image, how to deliver weights and what a new process must prove before accepting traffic.", "Bản sao dịch vụ mới mất vài phút mới nhận được khách vào giờ cao điểm buổi sáng. Đội đã đóng gói model đặt phòng rất nhỏ chung ảnh container với cả môi trường huấn luyện. Bạn sẽ chọn thứ cần mang theo, cách chuyển trọng số và điều tiến trình phải chứng minh trước khi nhận lưu lượng."],
  noiDung: [
    h("Start with the work the container does",
      "Bắt đầu từ việc container phải làm"),
    p("An image is the packaged filesystem and startup configuration from which a container runs. Training needs data tools, experiments and often a compiler. A CPU serving process that reads an exported graph needs the runtime, the request handler and the files that describe the input and output.",
      "Ảnh (image) là hệ thống tệp và cấu hình khởi động đã đóng gói để chạy container. Huấn luyện cần công cụ dữ liệu, thí nghiệm và thường cả trình biên dịch. Tiến trình phục vụ CPU đọc đồ thị đã xuất cần bộ thực thi, mã xử lý yêu cầu và tệp mô tả đầu vào cùng đầu ra."),
    p("For LabFlow the fitted scaler is already inside the exported graph. The production process can build a numeric row from validated fields and call ONNX Runtime without importing the training pipeline. Keep the training and export jobs in their own environment and test the published graph in the serving environment.",
      "Với LabFlow, bộ chuẩn hoá đã học nằm sẵn trong đồ thị. Tiến trình production có thể dựng hàng số từ các trường đã kiểm rồi gọi ONNX Runtime mà không nhập bộ huấn luyện. Bạn giữ việc huấn luyện và xuất tệp ở môi trường riêng rồi thử đồ thị đã công bố trong môi trường phục vụ."),
    p("A multi-stage build uses one stage to prepare files and a later stage to assemble the final image. Copy the required runtime files into the final stage and leave build dependencies behind. Deleting a large file in a later image layer can hide it from the running process while the earlier layer still has to be downloaded.",
      "Cách dựng nhiều giai đoạn (multi-stage build) dùng một giai đoạn chuẩn bị tệp rồi giai đoạn sau ráp ảnh cuối. Bạn chép các tệp cần khi chạy vào giai đoạn cuối và để lại thư viện chỉ cần lúc dựng. Xoá tệp lớn ở lớp ảnh sau có thể làm nó biến mất khỏi tiến trình đang chạy nhưng máy vẫn phải tải lớp trước."),
    h("Four ways to ship a model",
      "Bốn cách đưa model tới nơi chạy"),
    bang([["Delivery", "Cách chuyển"], ["Benefit", "Lợi ích"], ["Cost", "Đánh đổi"]],
      [["Embed in the image", "Nhúng vào ảnh"], ["One immutable release to pull and revert", "Kéo và quay lui một bản cố định"], ["Every model change creates a new image", "Mỗi lần đổi model cần ảnh mới"]],
      [["Fetch at startup", "Tải lúc khởi động"], ["Reuse the same service image across versions", "Dùng lại ảnh dịch vụ cho nhiều phiên bản"], ["Startup needs storage access and verification", "Cần truy cập kho và kiểm tệp lúc khởi động"]],
      [["Mount a local copy", "Gắn bản cục bộ"], ["Reuse a verified file on the host", "Dùng lại tệp đã kiểm trên máy"], ["Coordinate cache lifetime and version selection", "Phải quản lý thời hạn lưu và chọn đúng bản"]],
      [["Mount an OCI image", "Gắn ảnh OCI"], ["Update the model separately", "Cập nhật model riêng"], ["Requires platform support", "Cần nền tảng hỗ trợ"]]),
    p("For a small model with infrequent changes, embedding keeps deployment simple. A registry entry can point to the exact image digest and the model digest inside it. If the team retrains daily, compare the time spent publishing images with the time spent fetching a separate artifact on every new host.",
      "Với model nhỏ ít đổi, nhúng vào ảnh giúp triển khai đơn giản. Mục trong kho đăng ký có thể trỏ tới đúng mã băm ảnh và mã băm model bên trong. Nếu đội huấn luyện lại mỗi ngày, bạn so thời gian công bố ảnh với thời gian tải riêng sản phẩm trên mỗi máy mới."),
    p("For a separate download, pass an immutable version and expected digest to the process. Download into a temporary location, verify the bytes and publish the file atomically so another worker never sees half a download. A cache keyed by digest can serve identical replicas without confusing the latest file with the approved one.",
      "Khi tải riêng, bạn truyền phiên bản cố định và mã băm dự kiến cho tiến trình. Tệp được tải vào chỗ tạm, kiểm byte rồi đưa ra dùng bằng một thao tác nguyên tử để tiến trình khác không bao giờ thấy tệp mới tải nửa chừng. Bộ nhớ đệm lấy mã băm làm khoá giúp các bản sao dùng chung tệp mà không nhầm bản mới nhất với bản đã duyệt."),
    p("A fourth option is to package the model as a separate OCI image and mount it in the pod through an image volume, stable since Kubernetes 1.36. KServe offers a similar feature called Modelcars with oci://, disabled by default. Once enabled, the team can change weights without rebuilding the service image.",
      "Cách thứ tư là đóng model thành ảnh OCI riêng rồi gắn vào pod qua image volume, ổn định từ Kubernetes 1.36. KServe có tính năng tương tự tên Modelcars dùng oci://, mặc định tắt. Khi bật, đội đổi được trọng số mà không phải dựng lại ảnh dịch vụ."),
    p("A GPU image can grow to several gigabytes because it carries CUDA libraries. The NVIDIA driver lives on the host, so a successful build tells you little about whether that machine has a sufficiently recent driver for the bundled CUDA version. Test on the destination host and measure download size, disk use and time to readiness separately.",
      "Ảnh GPU có thể nặng nhiều GB vì mang theo thư viện CUDA. Driver NVIDIA lại nằm trên máy chủ, nên dựng ảnh thành công vẫn chưa cho biết driver ở đó có đủ mới để chạy bản CUDA trong ảnh hay không. Bạn thử trên máy đích rồi đo riêng dung lượng tải, chỗ chiếm trên đĩa và thời gian tới lúc sẵn sàng."),

    h("When can the process receive requests?",
      "Khi nào tiến trình được nhận yêu cầu?"),
    p("A readiness probe is a check that tells the traffic manager whether this instance can serve work. A liveness check asks whether the process needs restarting, and a startup check can give slow initialization time to finish. A process can be alive while it is still downloading a file.",
      "Phép kiểm sẵn sàng (readiness probe) báo cho bộ điều phối lưu lượng biết bản sao này đã phục vụ được chưa. Phép kiểm sống (liveness) hỏi tiến trình có cần khởi động lại không, còn phép kiểm khởi động (startup) có thể cho việc khởi tạo chậm thêm thời gian. Tiến trình vẫn sống trong lúc đang tải tệp."),
    soDo("A[Start process] --> B[Verify model] --> C[Load session] --> D[Check known input] --> E[Ready for traffic]", "A[Khởi động] --> B[Xác minh model] --> C[Nạp phiên chạy] --> D[Kiểm đầu vào đã biết] --> E[Nhận lưu lượng]"),
    p("The process should return a negative readiness result while loading. Once the runtime is available, run a small known input and check the result within a tolerance chosen for that export. Set readiness only after the test passes and keep a failure reason for the operator.",
      "Tiến trình cần báo chưa sẵn sàng trong lúc nạp. Khi có bộ thực thi, bạn chạy một đầu vào nhỏ đã biết rồi kiểm kết quả trong mức sai khác cho phép của lần xuất ấy. Chỉ báo sẵn sàng khi phép thử đạt và giữ lý do lỗi cho người vận hành."),
    p("The readiness endpoint can then report the current state without running inference on each check. Otherwise a busy service spends capacity computing probe predictions just as traffic peaks. If a shared storage service goes down after loading, a healthy process can continue using the verified model in memory.",
      "Sau đó điểm kiểm sẵn sàng có thể trả trạng thái hiện tại mà không suy luận lại mỗi lần kiểm. Nếu cứ tính dự đoán cho từng lần hỏi, dịch vụ bận sẽ mất thêm tài nguyên đúng lúc đông khách. Nếu kho chung ngừng hoạt động sau lúc nạp, tiến trình khoẻ vẫn có thể dùng model đã kiểm trong bộ nhớ."),
    p("A warm test should run in the actual process that will handle traffic. If a supervisor launches four workers, each may allocate a private copy of the model and its work buffers. Measure memory with all four active and under concurrent requests before raising the worker count to reduce waiting time.",
      "Phép thử làm nóng cần chạy trong chính tiến trình sẽ nhận lưu lượng. Nếu chương trình quản lý khởi động bốn tiến trình con, mỗi tiến trình có thể cấp phát riêng một bản model và vùng nhớ tạm. Bạn đo bộ nhớ khi cả bốn cùng hoạt động và có yêu cầu đồng thời trước khi tăng số tiến trình để giảm thời gian chờ."),
    loi("An engineer marks the container ready when the web server binds its port because that is when the process starts answering HTTP. The first booking arrives before the graph is available and fails. Make the traffic check wait for a usable inference session.",
      "Kỹ sư báo container sẵn sàng ngay lúc máy chủ web mở cổng vì đó là lúc tiến trình trả lời HTTP được. Lượt đặt đầu tiên tới trước khi có đồ thị nên thất bại. Bạn cho phép kiểm lưu lượng chờ tới lúc có phiên suy luận dùng được."),
    p("The layer techniques in <a href=\"/courses/docker/learn?lessonSlug=dk-6-3-cat-kich-thuoc\">6.3 — Finding and removing the megabytes</a> show how to reduce transfer size. Here the extra question is whether the artifact that survives the build can actually answer the request the team approved.",
      "Kỹ thuật xử lý lớp ảnh ở <a href=\"/courses/docker/learn?lessonSlug=dk-6-3-cat-kich-thuoc\">6.3 — Tìm ra và cắt đi những megabyte</a> giúp bạn giảm dung lượng truyền. Ở đây còn một câu hỏi nữa là sản phẩm cuối cùng sau khi dựng có thực sự trả lời được yêu cầu đội đã duyệt hay không."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> and <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> with the ONNX packages from lesson 4.2. Save the solution as startup.py and run python startup.py to inspect the serialized model size and two readiness outcomes.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> và các gói ONNX ở bài 4.2. Lưu lời giải thành startup.py rồi chạy python startup.py để xem dung lượng model đã xuất và hai kết quả kiểm sẵn sàng."],
    ["Trace the failure path for a truncated download. Predict whether the runtime will see the damaged payload and identify the statement that prevents it from doing so.", "Lần theo đường báo lỗi khi tệp tải thiếu. Đoán bộ thực thi có thấy tệp hỏng không rồi tìm lệnh chặn trước khi nạp."],
    ["Change the expected score by 0.1 and run again. Explain why a matching digest now fails readiness and which release information you would inspect first.", "Đổi điểm mong đợi thêm 0,1 rồi chạy lại. Giải thích vì sao mã băm khớp mà vẫn chưa sẵn sàng và bạn sẽ kiểm thông tin phát hành nào trước."],
  ],
  giai: [
    chay(`from hashlib import sha256
import numpy as np
from lab import features, fit, sep
from skl2onnx import to_onnx
import onnxruntime as ort

model, _ = fit()
probe = sep[features].head(1).to_numpy(dtype=np.float32)
graph = to_onnx(model, probe, options={id(model[-1]): {"zipmap": False}})
artifact = graph.SerializeToString()
digest = sha256(artifact).hexdigest()
expected = model.predict_proba(sep[features].head(1))[0, 1]

def start(payload):
    if sha256(payload).hexdigest() != digest:
        return "not ready: digest"
    session = ort.InferenceSession(payload, providers=["CPUExecutionProvider"])
    name = session.get_inputs()[0].name
    actual = session.run(None, {name: probe})[1][0, 1]
    if abs(actual - expected) >= 1e-5:
        return "not ready: smoke test"
    return "ready"

print("model bytes", len(artifact))
print(start(artifact[:-1]))
print(start(artifact))`,
      `model bytes 565
not ready: digest
ready`, 'python'),
    p("The exercise builds both sides of the handoff on one laptop. First we fit the logistic model, take one booking as a float32 probe and export the graph with a probability matrix. Then we record the graph digest and the original pipeline’s answer for that booking, two values a real deployment would receive from the approved release.",
      "Trong bài tập, ta tự làm cả hai phía bàn giao trên laptop. Trước hết ta huấn luyện model logistic, lấy một lượt đặt dạng float32 để thử rồi xuất đồ thị trả ma trận xác suất. Sau đó ta ghi mã băm đồ thị và câu trả lời của bộ xử lý gốc cho lượt ấy, hai giá trị mà khi triển khai thật sẽ lấy từ bản đã duyệt."),

    p("When start receives a payload, the digest comparison comes before session creation so the truncated file never reaches the parser. For an intact file the CPU session supplies the input name and returns the absence probability in the second output, first row and second column. Only a difference below 0.00001 lets the process report readiness.",
      "Khi hàm start nhận tệp, phép so mã băm chạy trước bước tạo phiên nên tệp bị cắt không tới được bộ đọc. Với tệp nguyên vẹn, phiên CPU cho biết tên đầu vào rồi trả xác suất vắng ở đầu ra thứ hai, hàng đầu, cột thứ hai. Chỉ khi sai khác dưới 0,00001 thì tiến trình mới báo sẵn sàng."),

    p("Changing the reference score makes the intact file fail the smoke test, a quick check of basic behavior. Compare the saved example, feature order and expected score with the release record before blaming the runtime. This simulation ran locally, while container builds and GPU deployment are reading material here and have not been run.",
      "Đổi điểm tham chiếu khiến tệp nguyên vẹn trượt phép thử nhanh (smoke test) kiểm hành vi cơ bản. Bạn so ví dụ đã lưu, thứ tự cột và điểm dự kiến với hồ sơ phát hành trước khi kết luận bộ thực thi có lỗi. Mô phỏng này đã chạy cục bộ, còn dựng container và triển khai GPU là phần đọc hiểu, chưa chạy."),
  ],
  tuKiem: [
    [["Why keep training libraries outside the serving image?", "Sao để thư viện huấn luyện ngoài ảnh phục vụ?"], ["They increase the material a host must pull and the dependencies the team must maintain. Once the graph contains the fitted transformations, the serving runtime can execute them directly.", "Chúng tăng lượng cần tải và số thư viện đội phải bảo trì. Khi đồ thị đã chứa phép biến đổi học được, bộ thực thi phục vụ có thể chạy trực tiếp."]],
    [["Does a smaller image guarantee a faster startup?", "Ảnh nhỏ hơn chắc chắn khởi động nhanh hơn chứ?"], ["Loading the weights or warming a runtime may dominate the delay. Measure the time from a new instance request to the first successful prediction.", "Nạp trọng số hoặc làm nóng bộ thực thi có thể chiếm phần lớn thời gian. Bạn đo từ lúc yêu cầu bản sao mới đến khi có dự đoán đầu tiên thành công."]],
    [["What should happen when a download fails?", "Tải tệp thất bại thì xử lý thế nào?"], ["Keep the new instance out of traffic and report the stage that failed. Existing healthy replicas can continue serving while the deployment retries within a defined limit.", "Bạn giữ bản mới ngoài luồng khách và báo bước gặp lỗi. Các bản khoẻ vẫn phục vụ trong khi quy trình thử lại trong giới hạn đã định."]],
    [["Why use a known input after verifying the digest?", "Sao phải thử đầu vào đã biết sau khi kiểm mã băm?"], ["The digest checks the file, while the example exercises the runtime and input contract. A wrong column order can produce a plausible score from the correct file.", "Mã băm kiểm tệp còn ví dụ kiểm cả bộ thực thi và quy ước đầu vào. Đảo thứ tự cột vẫn có thể cho điểm trông hợp lý từ đúng tệp."]],
  ],
  phongVan: [
    [["Would you embed the model in the image?", "Bạn có nhúng model vào ảnh không?"], ["“For this small graph I’d embed it and deploy by image digest. If models grow or change more often than the service, I’d consider verified downloads and measure cold starts on empty hosts.”", "“Với đồ thị nhỏ này em nhúng rồi triển khai theo mã băm ảnh. Nếu model lớn lên hoặc đổi thường xuyên hơn dịch vụ, em cân nhắc tải có xác minh rồi đo khởi động lạnh trên máy trống.”"]],
    [["How would you investigate a slow rollout?", "Bạn điều tra đợt triển khai chậm thế nào?"], ["“I’d time the image pull, artifact download, session load and first prediction separately. Then I’d fix the stage that actually delays readiness and test it on a host without a warm cache.”", "“Em đo riêng thời gian kéo ảnh, tải sản phẩm, nạp phiên và dự đoán đầu tiên. Sau đó em sửa bước thực sự làm chậm trạng thái sẵn sàng rồi thử lại trên máy chưa có sẵn bộ nhớ đệm.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-5-1-kieu-suy-luan", "5.1 — Online, batch and streaming inference: choosing the pattern", "5.1 — Suy luận trực tuyến, theo lô và theo luồng: chọn mẫu"),
  lien: [link("docker", "dk-6-3-cat-kich-thuoc", "6.3 — Finding and removing the megabytes", "6.3 — Tìm ra và cắt đi những megabyte"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
