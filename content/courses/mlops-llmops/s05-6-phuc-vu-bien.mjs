import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["A technician opens LabFlow on a tablet in a room with no signal. The booking list is available offline, but the risk indicator is missing. You’ll decide whether to move inference onto the device and test a compatibility problem that only appears after the booking window changes.", "Nhân viên mở LabFlow trên máy tính bảng trong phòng mất sóng. Danh sách đặt phòng vẫn xem được ngoại tuyến nhưng chỉ báo rủi ro biến mất. Bạn sẽ quyết định có chuyển suy luận sang thiết bị không rồi thử lỗi tương thích chỉ lộ ra sau khi thời hạn đặt trước thay đổi."],
  noiDung: [
    h("What can the device know?",
      "Thiết bị biết được gì?"),
    p("Edge inference runs the predictor close to where data is collected or used, such as a phone, browser or sensor gateway. The application can answer without a network round trip when the model and all required features are already present. If one feature needs a server lookup, the offline design has to address that dependency first.",
      "Suy luận ở biên (edge inference) chạy bộ dự đoán gần nơi dữ liệu được thu thập hoặc sử dụng, chẳng hạn điện thoại, trình duyệt hay cổng cảm biến. Ứng dụng có thể trả lời mà không cần đi qua mạng khi model và mọi đặc trưng đều đã có. Nếu một đặc trưng cần tra máy chủ, thiết kế ngoại tuyến phải giải quyết phụ thuộc ấy trước."),
    p("For LabFlow, the tablet can keep the time of the appointment and the reminder status with the booking. The historical absence rate is trickier because another device might have recorded a new outcome. Store a timestamp with the local snapshot and decide how old that information may be before the indicator should disappear.",
      "Với LabFlow, máy tính bảng có thể giữ giờ hẹn và trạng thái nhắc cùng lượt đặt. Tỷ lệ vắng trong lịch sử khó hơn vì thiết bị khác có thể vừa ghi kết quả mới. Bạn lưu thời điểm cùng bản chụp cục bộ rồi quyết định thông tin cũ tới mức nào thì cần ẩn chỉ báo."),
    p("A local score can help staff plan their next check while the device is disconnected. A reminder that affects another person should wait for the authoritative booking state or be reconciled when the connection returns. Otherwise two tablets could act on the same outdated information.",
      "Điểm cục bộ giúp nhân viên lên kế hoạch kiểm tra tiếp khi thiết bị mất kết nối. Lời nhắc ảnh hưởng người khác cần chờ trạng thái đặt phòng chính thức hoặc đối chiếu lại khi có mạng. Nếu không, hai máy có thể cùng hành động theo thông tin đã cũ."),
    soDo("A[Local booking] --> B[Check snapshot age] --> C[Prepare features] --> D[Run local model] --> E[Display score]", "A[Lượt đặt cục bộ] --> B[Kiểm tuổi dữ liệu] --> C[Chuẩn bị đặc trưng] --> D[Chạy model] --> E[Hiển thị điểm]"),
    h("Choosing the runtime",
      "Chọn bộ thực thi"),
    bang([["Target", "Đích"], ["Possible runtime", "Bộ thực thi có thể dùng"], ["Test on the target", "Thử trên đích"]],
      [["Android or embedded device", "Android hoặc thiết bị nhúng"], ["LiteRT", "LiteRT"], ["Supported operations and memory use", "Phép tính hỗ trợ và bộ nhớ"]],
      [["Apple device", "Thiết bị Apple"], ["Core ML", "Core ML"], ["Conversion and device compatibility", "Chuyển đổi và tương thích thiết bị"]],
      [["Browser CPU", "CPU trình duyệt"], ["ONNX Runtime Web via WebAssembly", "ONNX Runtime Web qua WebAssembly"], ["Download size and startup delay", "Kích thước tải và độ trễ khởi động"]],
      [["Browser GPU", "GPU trình duyệt"], ["ONNX Runtime Web via WebGPU", "ONNX Runtime Web qua WebGPU"], ["Device support and transfer overhead", "Hỗ trợ thiết bị và chi phí truyền"]],
      [["Multiple platforms", "Nhiều nền tảng"], ["ONNX Runtime", "ONNX Runtime"], ["Available execution providers", "Nhà cung cấp thực thi (execution provider) có sẵn"]]),
    p("LiteRT is the name TensorFlow Lite has used since September 2024, so older projects still mention TFLite and store models in .tflite files. Its conversion guide covers PyTorch, TensorFlow and JAX. Since LabFlow trained its predictor in scikit-learn, check the conversion path before choosing LiteRT for this particular model.",
      "Từ tháng 9/2024, TensorFlow Lite đổi tên thành LiteRT nên trong dự án cũ bạn vẫn gặp chữ TFLite và tệp .tflite. Hướng dẫn chuyển đổi của LiteRT có PyTorch, TensorFlow và JAX. LabFlow huấn luyện bằng scikit-learn nên bạn cần kiểm đường chuyển đổi trước khi chọn LiteRT cho model này."),

    p("On Apple devices, Core AI arrived with iOS 27 and macOS 27 for neural networks, while Apple directs users with trees and tabular data to Core ML. Even there, coremltools dropped ONNX conversion in version 6.0 and supports scikit-learn only through 1.5.1, below the lab’s 1.10. For LabFlow’s tiny logistic model, implementing the arithmetic directly or using mobile ONNX Runtime may be simpler.",
      "Trên thiết bị Apple, Core AI xuất hiện từ iOS 27 và macOS 27 cho mạng nơ-ron, còn với cây quyết định và dữ liệu bảng Apple hướng người dùng sang Core ML. Ngay cả ở đó, coremltools đã bỏ bộ chuyển ONNX từ bản 6.0 và chỉ hỗ trợ scikit-learn tới 1.5.1, thấp hơn bản 1.10 trong lab. Với model logistic nhỏ của LabFlow, tự viết phép cộng nhân hoặc dùng ONNX Runtime bản di động có thể đơn giản hơn."),
    p("In a browser the runtime, such as ONNX Runtime Web or LiteRT.js, chooses a backend to perform the computation. WebAssembly or WASM runs compiled code on the CPU, while WebGPU lets the browser use a GPU. ONNX Runtime Web supports all ONNX operators on WASM and only a subset on WebGPU, which MDN still lists outside Baseline, so keep a WASM fallback.",
      "Trong trình duyệt, bộ thực thi như ONNX Runtime Web hoặc LiteRT.js chọn nơi tính (backend). WebAssembly hay WASM chạy mã đã biên dịch trên CPU, còn WebGPU cho trình duyệt dùng GPU. ONNX Runtime Web hỗ trợ mọi phép ONNX trên WASM nhưng chỉ một phần trên WebGPU, tính năng mà MDN vẫn xếp ngoài Baseline, nên bạn giữ đường lùi WASM."),

    p("A GPU may be useful for a large model, but transferring a single row of seven numbers can cost more than the calculation. Test a CPU path first for this booking example. Keep a fallback for unsupported devices and measure the delay before the first usable prediction as well as later calls.",
      "GPU có thể hữu ích cho model lớn nhưng truyền một hàng bảy số có khi tốn hơn phép tính. Bạn thử đường CPU trước cho ví dụ đặt phòng này. Bạn giữ phương án dự phòng cho thiết bị thiếu hỗ trợ rồi đo độ trễ tới dự đoán đầu tiên dùng được cùng những lần gọi sau."),
    h("Privacy and ownership",
      "Riêng tư và quyền kiểm soát"),
    p("Keeping inputs on the device can reduce the amount of personal data sent over the network. Check what the application stores locally and what it includes in diagnostic reports. An offline model can still expose private history through a shared tablet or a later upload.",
      "Giữ đầu vào trên thiết bị có thể giảm lượng dữ liệu cá nhân gửi qua mạng. Bạn kiểm ứng dụng lưu gì cục bộ và đưa gì vào báo cáo chẩn đoán. Model ngoại tuyến vẫn có thể làm lộ lịch sử riêng tư qua máy tính bảng dùng chung hoặc lần tải lên sau đó."),
    p("A model distributed to clients can be copied and examined. Treat the executable and its weights as available to the device owner, and keep sensitive authorization decisions on a trusted server. A signed update helps the application verify the release but cannot make a user-controlled device trustworthy.",
      "Model phân phối tới máy khách có thể bị sao chép và xem xét. Bạn coi mã chạy và trọng số là thứ chủ thiết bị truy cập được rồi giữ quyết định phân quyền nhạy cảm trên máy chủ tin cậy. Bản cập nhật có chữ ký giúp ứng dụng xác minh bản phát hành nhưng không biến thiết bị do người dùng kiểm soát thành nơi tin cậy."),
    h("Updating an installed model",
      "Cập nhật model đã cài"),
    p("Ship a versioned package that identifies the model, the input schema and the compatible application versions. Download the new package in the background, verify its signature and digest, and run known examples before switching the active version. Keep the previous compatible package until the new one has passed the check.",
      "Bạn phát hành gói có phiên bản, ghi rõ model, lược đồ đầu vào và các bản ứng dụng tương thích. Ứng dụng tải gói mới ở nền, kiểm chữ ký và mã băm rồi chạy ví dụ đã biết trước khi chuyển bản đang dùng. Bạn giữ gói tương thích trước đó tới khi bản mới qua phép kiểm."),
    p("The application should be able to restart after an interrupted update without choosing a partial file. Write the candidate to a separate location and switch a small reference only after verification succeeds. Record which version produced each offline result so later synchronization can explain any disagreement.",
      "Ứng dụng cần khởi động lại được sau lần cập nhật gián đoạn mà không chọn nhầm tệp dở. Bạn ghi ứng viên vào chỗ riêng rồi chỉ đổi con trỏ nhỏ sau khi xác minh thành công. Bạn ghi phiên bản sinh từng kết quả ngoại tuyến để lần đồng bộ sau giải thích được chênh lệch."),
    p("For a browser release, check whether the application cache can still serve an older script after the model changes. A new model paired with old preprocessing can fail even if both files are individually valid. Publish a compatible set together and test a returning visitor as well as a first visit.",
      "Với bản chạy trên trình duyệt, bạn kiểm bộ nhớ đệm ứng dụng có còn trả script cũ sau khi đổi model không. Model mới đi cùng bước xử lý cũ có thể thất bại dù từng tệp đều hợp lệ. Bạn công bố cả bộ tương thích rồi thử với người quay lại lẫn người truy cập lần đầu."),
    loi("A developer caps lead time at seven days because that was the maximum when the application shipped. The server later accepts thirty days and the tablet silently changes valid inputs before scoring. Test the preprocessing contract on values beyond the original training range.",
      "Lập trình viên chặn thời gian đặt trước ở bảy ngày vì đó là mức tối đa khi phát hành ứng dụng. Sau này máy chủ cho phép ba mươi ngày nhưng máy tính bảng âm thầm sửa đầu vào hợp lệ trước khi chấm. Bạn kiểm quy ước xử lý đầu vào trên giá trị vượt phạm vi huấn luyện ban đầu."),
    p("The API example in <a href=\"/courses/deep-learning/learn?lessonSlug=dl-10-3-dua-ra-api\">10.3 — Serving the fine-tuned model as an API</a> shows how an application can use a central predictor. Moving the calculation onto the device also moves responsibility for updating inputs and checking compatibility. The device runtimes described here are reading material and have not been run.",
      "Ví dụ API ở <a href=\"/courses/deep-learning/learn?lessonSlug=dl-10-3-dua-ra-api\">10.3 — Đưa model đã fine-tune ra thành một API</a> cho thấy cách ứng dụng dùng bộ dự đoán tập trung. Đưa phép tính sang thiết bị cũng chuyển trách nhiệm cập nhật đầu vào và kiểm tương thích. Các bộ thực thi trên thiết bị ở đây là phần đọc hiểu, chưa chạy."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> with <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> to compare the original inputs with a simulated older client. Save the solution as edge.py and run python edge.py.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> để so đầu vào gốc với máy khách cũ mô phỏng. Lưu lời giải thành edge.py rồi chạy python edge.py."],
    ["Count the rows changed by the seven-day cap in September and October. Compare the number of changed rows with the number of decisions that cross 0.5.", "Đếm số dòng bị giới hạn bảy ngày sửa trong tháng 9 và tháng 10. So số dòng đổi với số quyết định vượt qua mốc 0,5."],
    ["Set limit to 720 hours and rerun. Explain why the result tests input compatibility and what you would still need to measure on a physical device.", "Đặt limit bằng 720 giờ rồi chạy lại. Giải thích vì sao kết quả kiểm được tương thích đầu vào và bạn còn phải đo gì trên thiết bị thật."],
  ],
  giai: [
    chay(`from lab import fit, sep, oct_data, features
import numpy as np

model = fit()[0]
limit = 168

def check(frame):
    rows = frame[features]
    original = model.predict_proba(rows)[:, 1]
    changed = rows.copy()
    changed["lead_hours"] = changed.lead_hours.clip(upper=limit)
    offline = model.predict_proba(changed)[:, 1]
    print(len(rows), "clipped", (rows.lead_hours > limit).sum(),
          "flips", ((offline >= .5) != (original >= .5)).sum(),
          "max gap", f"{np.abs(offline - original).max():.3f}")

check(sep)
check(oct_data)`,
      `2880 clipped 0 flips 0 max gap 0.000
2976 clipped 2252 flips 1516 max gap 0.748`, 'python'),
    p("The script fits the logistic pipeline and sets the old client’s limit to 168 hours. For each month it scores the original rows first, then copies them before clipping lead_hours so we can still compare against the original. The same limit controls the count of clipped rows, while the next two calculations count threshold crossings and find the largest absolute score gap.",
      "Script huấn luyện bộ logistic rồi đặt giới hạn máy khách cũ ở 168 giờ. Với mỗi tháng, hàm chấm dòng gốc trước rồi chép ra mới cắt lead_hours để còn đối chiếu. Cùng giới hạn ấy dùng để đếm dòng bị cắt, còn hai phép tính tiếp theo đếm lượt vượt qua ngưỡng và tìm chênh lệch điểm tuyệt đối lớn nhất."),

    p("September contains no booking above the old limit, so that month alone would let the outdated client pass. October has 2252 affected rows and 1516 threshold changes. The largest probability gap is 0.748, large enough to change how staff prioritize a booking.",
      "Tháng 9 không có lượt vượt giới hạn cũ nên nếu chỉ thử tháng ấy thì máy khách cũ vẫn qua. Tháng 10 có 2252 dòng chịu ảnh hưởng và 1516 quyết định đổi. Chênh lệch xác suất lớn nhất là 0,748, đủ để đổi cách nhân viên ưu tiên một lượt đặt."),
    p("With a limit of 720, both months have zero clipped rows and zero decision changes. This checks a Python simulation of preprocessing rather than a mobile conversion. Device tests still need to cover resource use, offline startup and the actual runtime’s numerical behavior.",
      "Với giới hạn 720, cả hai tháng đều không có dòng bị cắt hay quyết định đổi. Phép thử kiểm mô phỏng Python của bước xử lý đầu vào. Trên thiết bị vẫn cần thử mức dùng tài nguyên, khởi động ngoại tuyến và hành vi số học của bộ thực thi thật."),
  ],
  tuKiem: [
    [["When can a device answer completely offline?", "Khi nào thiết bị trả lời được hoàn toàn ngoại tuyến?"], ["It needs a compatible model and every required feature in local storage. The application also needs a rule for handling information that has become too old.", "Nó cần model tương thích và mọi đặc trưng cần thiết trong kho cục bộ. Ứng dụng còn cần luật xử lý thông tin đã quá cũ."]],
    [["Why test the first prediction separately?", "Sao thử riêng dự đoán đầu tiên?"], ["The application may need to download, verify and initialize the model before the first call. Later calls can reuse the initialized runtime and hide that delay.", "Ứng dụng có thể phải tải, kiểm và khởi tạo model trước lần gọi đầu. Những lần sau dùng lại bộ thực thi đã khởi tạo nên che mất độ trễ ấy."]],
    [["Can a signed update prevent a user from seeing the weights?", "Bản cập nhật có chữ ký ngăn người dùng xem trọng số được không?"], ["A signature lets the application verify the origin and integrity of the package. The device still needs access to the weights to run the model.", "Chữ ký giúp ứng dụng xác minh nguồn và tính toàn vẹn của gói. Thiết bị vẫn cần truy cập trọng số để chạy model."]],
    [["Why keep a previous package?", "Sao giữ gói trước đó?"], ["A failed update should leave the application able to serve a known compatible version. Keeping the old files until activation succeeds also simplifies recovery after interruption.", "Cập nhật thất bại vẫn cần để ứng dụng phục vụ bằng bản đã biết là tương thích. Giữ tệp cũ tới khi kích hoạt thành công cũng giúp phục hồi sau gián đoạn."]],
  ],
  phongVan: [
    [["Would you move all of LabFlow inference to the tablet?", "Bạn chuyển hết suy luận LabFlow lên máy tính bảng chứ?"], ["“I’d start with the offline indicator because it can tolerate a clearly dated snapshot. I’d keep final reminder decisions on the server, where we can check the latest booking and prevent duplicate actions.”", "“Em bắt đầu từ chỉ báo ngoại tuyến vì nó dùng được bản chụp có thời điểm rõ ràng. Em giữ quyết định nhắc cuối ở máy chủ để kiểm lượt đặt mới nhất và tránh hành động trùng.”"]],
    [["How would you roll out a new model to older clients?", "Bạn phát hành model mới cho máy khách cũ thế nào?"], ["“I’d publish a compatibility list and test each supported app version with boundary cases. If a client still clips valid bookings, I’d withhold the new package until its preprocessing is fixed.”", "“Em công bố danh sách tương thích rồi thử từng bản ứng dụng được hỗ trợ với các trường hợp sát biên. Nếu máy khách vẫn cắt lượt đặt hợp lệ, em giữ lại gói mới tới khi sửa xong bước xử lý đầu vào.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-6-1-vi-sao-tu-host", "6.1 — API vs self-hosting an LLM: cost, privacy, latency and control", "6.1 — Gọi API hay tự host LLM: chi phí, quyền riêng tư, độ trễ và quyền kiểm soát"),
  lien: [link("deep-learning", "dl-10-3-dua-ra-api", "10.3 — Serving the fine-tuned model as an API", "10.3 — Đưa model đã fine-tune ra thành một API"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
