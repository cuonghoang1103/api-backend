import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The reminder team has a Python pipeline that works on a laptop. The service team wants to run the same predictor on a CPU without importing the training stack, and a mobile team is asking for a copy too. You’ll choose a format by looking at the runtime and test whether the exported model still makes the same decisions.", "Đội nhắc lịch có bộ dự đoán Python chạy tốt trên laptop. Đội dịch vụ muốn chạy cùng bản ấy trên CPU mà khỏi mang theo cả bộ thư viện huấn luyện, còn đội di động cũng xin một bản. Bạn sẽ chọn định dạng theo nơi chạy và kiểm xem model xuất ra có còn đưa ra cùng quyết định hay không."],
  noiDung: [
    h("What does the receiving process need?",
      "Tiến trình nhận tệp cần những gì?"),
    p("Saving a model sounds like saving a spreadsheet until you ask how the next process will use it. A set of coefficients needs the feature order and the transformations that produced those features. A tree needs its split rules, and a neural network needs the operations that tell the runtime how to combine its weights.",
      "Lưu model nghe giống lưu bảng tính cho tới khi bạn hỏi tiến trình sau sẽ dùng nó thế nào. Một bộ hệ số cần thứ tự đặc trưng và các phép biến đổi đã tạo ra chúng. Cây cần quy tắc chia nhánh, còn mạng nơ-ron cần các phép tính chỉ cho bộ thực thi cách phối hợp trọng số."),
    p("Serialization turns an object into bytes that can be stored or transported. A format that recreates a Python object is convenient when you own both environments and can reproduce the same dependencies. Another option is to describe the computation in a form that a separate execution engine can read.",
      "Tuần tự hoá (serialization) biến đối tượng thành dãy byte để lưu hay chuyển đi. Định dạng dựng lại đối tượng Python tiện khi bạn quản lý cả hai môi trường và tái tạo được đúng các thư viện. Cách khác là mô tả phép tính dưới dạng một bộ thực thi độc lập đọc được."),
    bang([["Format", "Định dạng"], ["What travels", "Thứ đi theo tệp"], ["Typical destination", "Nơi thường dùng"]],
      [["pickle", "pickle"], ["Python object representation", "Biểu diễn đối tượng Python"], ["Trusted matching Python environment", "Môi trường Python tin cậy cùng phiên bản"]],
      [["TorchScript", "TorchScript"], ["Scripted or traced computation and parameters", "Phép tính đã viết hoặc ghi lại cùng tham số"], ["PyTorch before 2.16 or C++ with libtorch", "PyTorch trước 2.16 hoặc C++ với libtorch"]],
      [["torch.export", "torch.export"], ["Exported program (.pt2)", "Chương trình đã xuất (.pt2)"], ["Compatible PyTorch tools", "Công cụ PyTorch tương thích"]],
      [["skops", "skops"], ["Python objects", "Đối tượng Python"], ["Review unfamiliar types before loading", "Duyệt kiểu lạ trước khi nạp"]],
      [["safetensors", "safetensors"], ["Named arrays of weights", "Mảng trọng số có tên"], ["Code that builds the architecture", "Mã dựng kiến trúc"]],
      [["ONNX", "ONNX"], ["Computation graph and parameters", "Đồ thị phép tính và tham số"], ["ONNX Runtime on CPU here, other accelerators via execution providers", "ONNX Runtime trên CPU trong bài, GPU và bộ tăng tốc khác qua nhà cung cấp thực thi"]],
      [["GGUF", "GGUF"], ["Weights and model metadata", "Trọng số và thông tin model"], ["Compatible llama.cpp build", "Bản llama.cpp tương thích"]]),
    p("Pickle relies on Python to reconstruct objects and can execute code while loading. That makes a file from an unknown source dangerous even if its name looks familiar. A change in the library that defines a class can also break loading, so record the versions used to create the file.",
      "Pickle dựa vào Python để dựng lại đối tượng và có thể thực thi mã trong lúc nạp. Vì thế tệp từ nguồn lạ rất nguy hiểm dù tên có vẻ quen thuộc. Thư viện định nghĩa lớp thay đổi cũng có thể khiến việc nạp thất bại, nên bạn ghi lại phiên bản đã dùng lúc tạo tệp."),
    p("For a Python team that needs to inspect the fitted object, skops lets reviewers approve unfamiliar types before loading. Joblib shares pickle’s code execution risk, so for serving alone scikit-learn ranks ONNX as the safest option.",
      "Nếu đội Python cần xem lại đối tượng đã huấn luyện, skops cho phép duyệt kiểu lạ trước khi nạp. Joblib có cùng nguy cơ chạy mã như pickle, nên khi chỉ cần phục vụ, tài liệu scikit-learn xếp ONNX là lựa chọn an toàn nhất."),
    p("TorchScript is a legacy format. PyTorch 2.16 removed the Python APIs for creating and loading it, and torch.load rejects TorchScript files too. You can still encounter it in systems pinned to older releases or using torch::jit::load in C++, but for new work consider torch.export, ONNX or ExecuTorch on mobile.",
      "TorchScript là định dạng cũ. Từ PyTorch 2.16, các hàm Python để tạo và nạp tệp ấy đã bị gỡ, ngay cả torch.load cũng từ chối tệp TorchScript. Bạn vẫn gặp nó ở hệ thống ghim bản cũ hoặc dùng torch::jit::load trong C++, còn với dự án mới bạn có thể chọn torch.export, ONNX hoặc ExecuTorch trên di động."),

    p("With safetensors you store arrays with names, shapes and types in a format designed for loading tensor data. The application still needs the network definition and the rules for preparing its inputs. For a language model that includes the tokenizer, which converts text to numbered units the model understands.",
      "Với safetensors, bạn lưu mảng cùng tên, kích thước và kiểu dữ liệu trong định dạng dành cho việc đọc dữ liệu tensor. Ứng dụng vẫn cần định nghĩa mạng và cách chuẩn bị đầu vào. Với model ngôn ngữ, phần ấy gồm cả bộ tách từ (tokenizer) chuyển văn bản thành các đơn vị đánh số mà model hiểu."),
    p("For a local assistant running through llama.cpp, GGUF can carry weights and standardized metadata in one file. This differs from safetensors, where the tensor data needs accompanying configuration and a tokenizer for a language model. Some GGUF files use quantized weights, which approximate the original numbers with fewer possible values, so check that the installed engine supports both the architecture and that representation.",
      "Với trợ lý chạy cục bộ qua llama.cpp, GGUF có thể mang cả trọng số lẫn thông tin mô tả chuẩn hoá trong một tệp. Còn safetensors chứa dữ liệu tensor nên với model ngôn ngữ bạn phải mang theo cấu hình và bộ tách từ. Một số tệp GGUF dùng trọng số lượng tử hoá, tức xấp xỉ số gốc bằng ít giá trị hơn, nên bạn kiểm bản đang cài có hiểu cả kiến trúc lẫn cách biểu diễn ấy không."),

    h("Following a booking through a graph",
      "Theo một lượt đặt qua đồ thị"),
    p("ONNX describes computation as a graph whose nodes perform operations and whose connections carry arrays called tensors. For LabFlow the first operations center and scale the seven features, then the classifier produces a probability for each class. ONNX Runtime executes that graph and can optimize groups of operations for the selected hardware.",
      "ONNX mô tả phép tính dưới dạng đồ thị, mỗi nút làm một phép và các đường nối mang mảng dữ liệu gọi là tensor. Với LabFlow, các phép đầu đưa bảy đặc trưng về cùng thang đo, sau đó bộ phân loại sinh xác suất cho từng lớp. ONNX Runtime thực thi đồ thị ấy và có thể tối ưu nhóm phép tính cho phần cứng đã chọn."),
    soDo("A[Ordered features] --> B[Scaling] --> C[Classifier] --> D[Class probabilities] --> E[Reminder rule]", "A[Đặc trưng đúng thứ tự] --> B[Chuẩn hoá] --> C[Phân loại] --> D[Xác suất từng lớp] --> E[Luật nhắc lịch]"),
    p("An operator set, or opset, identifies the definitions of operations used by the graph. A converter may understand your model while the target runtime lacks an operation it needs. Test the actual exported bytes on the intended runtime before promising portability.",
      "Bộ toán tử (opset) xác định phiên bản định nghĩa các phép tính trong đồ thị. Bộ chuyển đổi có thể hiểu model của bạn nhưng nơi chạy lại thiếu một phép cần thiết. Bạn thử chính dãy byte vừa xuất trên bộ thực thi dự kiến trước khi hứa tệp dùng được ở nhiều nơi."),
    p("The service also needs a contract for the tensor. Our example uses one row per booking, seven columns in a fixed order and 32-bit floating point numbers. The runtime can check shape and type, but a vector in reverse order still satisfies those checks.",
      "Dịch vụ còn cần thoả thuận về tensor đầu vào. Ví dụ này dùng mỗi lượt đặt một hàng, bảy cột theo thứ tự cố định và số thực 32 bit. Bộ thực thi kiểm được kích thước và kiểu, nhưng một hàng đảo ngược thứ tự vẫn qua được hai phép kiểm ấy."),
    h("What counts as the same answer?",
      "Thế nào là cùng câu trả lời?"),
    p("Imagine a booking with a predicted risk just below 0.5. Rounding during conversion can move it across the reminder threshold even if the absolute difference is tiny. Check both the largest numerical difference and the number of decisions that change on real examples.",
      "Giả sử một lượt đặt có điểm rủi ro ngay dưới 0,5. Làm tròn khi chuyển định dạng có thể đẩy nó qua ngưỡng nhắc lịch dù chênh lệch tuyệt đối rất nhỏ. Bạn kiểm cả sai khác lớn nhất lẫn số quyết định đổi trên dữ liệu thực tế."),
    p("For a ranking service you would also compare the bookings selected under the daily contact limit. A pair of almost identical scores near the cutoff can switch places without changing any decisions at 0.5. Agree on the acceptance rule with the people using the predictions.",
      "Với dịch vụ xếp hạng, bạn còn so danh sách được chọn theo giới hạn liên hệ mỗi ngày. Hai điểm gần bằng nhau ngay chỗ cắt có thể đổi vị trí dù quyết định ở ngưỡng 0,5 vẫn giữ nguyên. Bạn thống nhất tiêu chí chấp nhận với người dùng dự đoán trước khi thử."),
    loi("A developer benchmarks a single call and assumes that exporting to ONNX automatically makes the service faster. The call includes session initialization, and the next thousand requests reuse that session. Measure warm inference and full request latency separately before selecting a runtime.",
      "Một kỹ sư đo đúng một lần gọi rồi cho rằng xuất ONNX tự động làm dịch vụ nhanh hơn. Lần gọi ấy tính cả khởi tạo phiên chạy, còn nghìn yêu cầu sau dùng lại phiên đó. Bạn đo riêng suy luận sau khi khởi động và độ trễ cả yêu cầu trước khi chọn bộ thực thi."),
    p("The deployment example in <a href=\"/courses/deep-learning/learn?lessonSlug=dl-10-3-dua-ra-api\">10.3 — Serving the fine-tuned model as an API</a> shows where inference fits into an application. Here the handoff is a file plus an explicit input contract, so another team can reproduce the check without relying on the original notebook.",
      "Ví dụ triển khai ở <a href=\"/courses/deep-learning/learn?lessonSlug=dl-10-3-dua-ra-api\">10.3 — Đưa model đã fine-tune ra thành một API</a> cho bạn thấy suy luận nằm đâu trong ứng dụng. Ở đây thứ bàn giao gồm tệp và quy ước đầu vào rõ ràng để đội khác tự kiểm lại được mà không cần notebook gốc."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> with <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> and save the solution as compare.py. Run python compare.py with numpy, skl2onnx and onnxruntime available.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> rồi lưu lời giải thành compare.py. Chạy python compare.py trong môi trường có numpy, skl2onnx và onnxruntime."],
    ["Predict how many decisions will change in September and October at a threshold of 0.5. Write down what you would accept as a numerical tolerance and why.", "Đoán số quyết định sẽ đổi ở tháng 9 và tháng 10 với ngưỡng 0,5. Viết mức sai khác số học bạn chấp nhận và lý do chọn mức ấy."],
    ["Reverse the feature order while preserving the tensor shape, then count predictions that move by more than one percentage point. Explain why this experiment needs a contract test as well as a runtime check.", "Đảo thứ tự đặc trưng mà giữ nguyên kích thước tensor, rồi đếm dự đoán lệch hơn một điểm phần trăm. Giải thích vì sao cần kiểm quy ước đầu vào bên cạnh phép kiểm của bộ thực thi."],
  ],
  giai: [
    chay(`import numpy as np
from lab import fit, features, sep, oct_data
from skl2onnx import to_onnx
import onnxruntime as ort

model, _ = fit()
x = sep[features].to_numpy(dtype=np.float32)
graph = to_onnx(model, x[:1], options={id(model[-1]): {"zipmap": False}})
payload = graph.SerializeToString()
session = ort.InferenceSession(payload, providers=["CPUExecutionProvider"])
name = session.get_inputs()[0].name
print("classes", model.classes_.tolist())
for window in [sep, oct_data]:
    rows = window[features]
    reference = model.predict_proba(rows)[:, 1]
    tensor = rows.to_numpy(dtype=np.float32)
    _, probabilities = session.run(None, {name: tensor})
    scores = probabilities[:, 1]
    delta = np.abs(reference - scores)
    print(len(rows), "max", f"{delta.max():.8f}",
          "flips", ((scores >= .5) != (reference >= .5)).sum())
    assert delta.max() < 1e-5
    wrong = session.run(None, {name: tensor[:, ::-1]})[1][:, 1]
    print("reversed", (np.abs(wrong - reference) > .01).sum())`,
      `classes [0, 1]
2880 max 0.00000010 flips 0
reversed 2878
2976 max 0.00000017 flips 0
reversed 2974`, 'python'),
    p("The script takes the first fitted model and converts September’s seven columns to float32. One row tells the converter what a booking looks like, while disabling zipmap gives us a probability matrix we can index by column. Once the graph is serialized, the CPU session supplies its input name so the scoring loop need not guess it.",
      "Script lấy model đầu tiên rồi đổi bảy cột tháng 9 sang float32. Một hàng mẫu cho bộ chuyển đổi biết hình dạng của lượt đặt, còn việc tắt zipmap giúp ta tra xác suất theo cột trong ma trận. Khi đồ thị đã thành dãy byte, phiên CPU cho biết tên đầu vào để vòng chấm điểm khỏi phải đoán."),

    p("The class order printed by scikit-learn puts absence in column one when counting from zero. We take that column from both predictors, then compare absolute differences and threshold decisions for each month. The largest difference stays below the chosen tolerance of 0.00001 and no booking crosses the threshold.",
      "Thứ tự lớp do scikit-learn in ra cho biết lớp vắng nằm ở cột một nếu đếm từ không. Ta lấy cột ấy ở cả hai bản rồi so sai khác tuyệt đối và quyết định theo ngưỡng từng tháng. Chênh lệch lớn nhất thấp hơn mức 0,00001 đã chọn và không có lượt nào vượt qua ngưỡng do chuyển đổi."),
    p("The reversed tensor uses the same numbers and dimensions, yet almost every score moves by more than a percentage point. Store the ordered feature list alongside the model and build vectors from names at the service boundary. A known booking with an expected score makes a useful check when a new image starts.",
      "Tensor đảo ngược dùng đúng các số cũ và cùng kích thước, vậy mà gần như mọi điểm đều lệch hơn một điểm phần trăm. Bạn lưu danh sách đặc trưng có thứ tự cạnh model và dựng hàng từ tên cột ngay khi dịch vụ nhận yêu cầu. Một lượt đặt đã biết điểm rất tiện để kiểm lúc ảnh mới khởi động."),
  ],
  tuKiem: [
    [["Why export the whole pipeline?", "Vì sao xuất cả bộ xử lý?"], ["The fitted scaler supplies the values the classifier expects. Exporting just the classifier would force a second implementation to reproduce that transformation exactly.", "Bộ chuẩn hoá đã học cung cấp giá trị mà bộ phân loại cần. Nếu chỉ xuất bộ phân loại thì bạn phải viết lại phép biến đổi sao cho khớp hoàn toàn."]],
    [["Can the runtime detect swapped columns?", "Bộ thực thi phát hiện cột đổi chỗ được không?"], ["It sees a tensor with the expected shape and type. It cannot recover the meaning of each position, so the caller must enforce the feature order.", "Nó thấy tensor đúng kiểu và kích thước. Nó không biết ý nghĩa từng vị trí nên bên gọi phải giữ đúng thứ tự đặc trưng."]],
    [["Does a small maximum difference guarantee identical reminders?", "Sai khác tối đa nhỏ có đảm bảo lời nhắc giống nhau không?"], ["A score close to the threshold can cross it after rounding. Count changed decisions and inspect the bookings near the boundary.", "Điểm sát ngưỡng có thể vượt qua ngưỡng sau khi làm tròn. Bạn đếm quyết định đổi và kiểm các lượt ngay sát ranh giới."]],
    [["Why keep the tokenizer with a language model?", "Vì sao giữ tokenizer cùng model ngôn ngữ?"], ["It determines which numbers represent the input text. A different mapping can give the same weights a completely different sequence to process.", "Nó quyết định số nào biểu diễn đoạn văn bản đầu vào. Đổi cách ánh xạ có thể khiến cùng bộ trọng số phải xử lý một chuỗi hoàn toàn khác."]],
  ],
  phongVan: [
    [["How would you choose a format for an internal service?", "Bạn chọn định dạng cho dịch vụ nội bộ thế nào?"], ["“I’d start with the runtime we can operate and the transformations we need to reproduce. For this CPU service I’d try ONNX, check every score on a held-out month and benchmark the complete request before committing to it.”", "“Em bắt đầu từ bộ thực thi đội vận hành được và các phép biến đổi cần tái tạo. Với dịch vụ CPU này em thử ONNX, so từng điểm trên tháng giữ lại rồi đo cả yêu cầu trước khi chốt.”"]],
    [["What if the conversion fails on a custom step?", "Nếu không chuyển được một bước tự viết thì sao?"], ["“I’d identify the unsupported operation and see whether we can express it using supported operations. If we have to run that step separately, I’d version it with the model and test the combined path against the original pipeline.”", "“Em tìm phép chưa được hỗ trợ rồi xem có diễn đạt nó bằng các phép có sẵn được không. Nếu phải chạy riêng, em quản lý phiên bản bước ấy cùng model rồi so cả đường chạy với bộ xử lý gốc.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-4-3-chuoi-cung-ung-model", "4.3 — Model supply-chain security: unsafe pickles, signing and provenance", "4.3 — An toàn chuỗi cung ứng model: pickle độc, ký số và nguồn gốc"),
  lien: [link("deep-learning", "dl-10-3-dua-ra-api", "10.3 — Serving the fine-tuned model as an API", "10.3 — Đưa model đã fine-tune ra thành một API"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
