import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["A colleague sends LabFlow a model that supposedly fixes missed reminders. The file has the expected name and a checksum in the same message. Before anyone opens it, you need to establish who built it, what was approved and whether the bytes that arrived are the ones the team reviewed.", "Một đồng nghiệp gửi LabFlow bản model được cho là sẽ giảm số lần bỏ sót lời nhắc. Tệp mang đúng tên dự kiến, trong tin nhắn còn có mã kiểm tra. Trước khi ai mở tệp, bạn cần xác định ai tạo ra nó, bản nào đã được duyệt và dãy byte nhận được có đúng là bản đã xem hay không."],
  noiDung: [
    h("Why opening a model can be a security decision",
      "Vì sao mở model cũng là quyết định về an toàn?"),
    p("A Python object can depend on functions that reconstruct it when it is loaded. Pickle records instructions for that reconstruction, so loading a malicious pickle can run somebody else’s code with the permissions of the loading process. A preview tool that loads the object to list its features can expose the reviewer before the model ever reaches production.",
      "Đối tượng Python có thể cần tới các hàm dựng lại nó khi nạp. Pickle ghi chỉ dẫn cho việc dựng lại ấy, nên nạp một pickle độc có thể chạy mã của người khác với quyền của tiến trình đang đọc. Công cụ xem trước mà nạp đối tượng để liệt kê đặc trưng có thể gây hại ngay cho người duyệt trước khi model tới production."),
    p("This matters even for a familiar repository. An account might be compromised, a build job might fetch an unexpected dependency or a previously approved path might now point elsewhere. Treat the artifact as untrusted until you can connect it to a release you recognize.",
      "Ngay cả với kho quen thuộc, tài khoản vẫn có thể bị chiếm, công việc dựng bản phát hành có thể lấy nhầm thư viện hoặc đường dẫn từng được duyệt nay trỏ sang nơi khác. Bạn coi sản phẩm nhận được là chưa đáng tin cho tới khi nối được nó với một đợt phát hành đã biết."),
    p("Hugging Face introduced safetensors in 2022, and the project joined the PyTorch Foundation in April 2026. For a neural network, this format lets the loader find each array by its byte range without reconstructing arbitrary Python objects. You still need to review the code that builds the network and interprets those weights.",
      "Hugging Face đưa ra safetensors năm 2022, đến tháng 4/2026 dự án gia nhập PyTorch Foundation. Với mạng nơ-ron, bộ nạp đọc khoảng byte của từng mảng mà không cần dựng lại đối tượng Python tuỳ ý. Bạn vẫn phải xem mã dựng mạng và cách nó dùng những trọng số ấy."),

    p("An ONNX graph also needs a compatible parser and runtime. A model can consume excessive memory or give deliberately misleading answers even when it uses a plain data format. Set limits on file size, input dimensions and resource use, and test behavior in an isolated environment with minimal permissions.",
      "Đồ thị ONNX cũng cần bộ đọc và bộ thực thi tương thích. Model vẫn có thể chiếm quá nhiều bộ nhớ hoặc cố ý trả kết quả sai dù lưu bằng định dạng dữ liệu thuần. Bạn giới hạn kích thước tệp, chiều đầu vào và tài nguyên rồi thử hành vi trong môi trường cách ly chỉ có quyền tối thiểu."),
    h("Three pieces of evidence",
      "Ba loại bằng chứng"),
    p("A digest is a short fingerprint calculated over the bytes of a file. SHA-256 lets us compare the delivered file with a previously approved fingerprint. If an attacker can replace the file and the fingerprint together, both will still agree, so the expected value needs an independent source of trust.",
      "Mã băm (digest) là dấu nhận dạng ngắn tính từ các byte của tệp. SHA-256 giúp ta so tệp nhận được với dấu đã duyệt từ trước. Nếu kẻ xấu thay được cả tệp lẫn dấu thì hai thứ vẫn khớp, nên giá trị mong đợi phải đến từ nguồn tin cậy độc lập."),
    p("A digital signature lets a verifier check that a particular identity signed the release statement. In a Sigstore workflow, the verifier checks the signature and the identity allowed by policy, such as the expected build workflow and identity issuer. A valid signature from an unrelated account gives LabFlow no reason to accept the release.",
      "Chữ ký số (digital signature) giúp bên kiểm xác nhận danh tính đã ký bản xác nhận phát hành. Với Sigstore, bên kiểm tra chữ ký và danh tính được chính sách cho phép, chẳng hạn đúng quy trình dựng bản và tổ chức cấp danh tính dự kiến. Chữ ký hợp lệ của tài khoản xa lạ chẳng cho LabFlow căn cứ để nhận bản ấy."),
    p("Provenance describes how the artifact was produced. It links the output digest to the source revision, training inputs, builder and relevant settings. If the team later discovers a faulty feature generator, those links help identify every release that needs another review.",
      "Hồ sơ nguồn gốc (provenance) mô tả quá trình tạo sản phẩm. Nó nối mã băm đầu ra với phiên bản mã nguồn, dữ liệu huấn luyện, hệ thống dựng và các thiết lập liên quan. Nếu sau này phát hiện bộ tạo đặc trưng bị lỗi, các liên kết ấy giúp tìm mọi bản cần duyệt lại."),
    soDo("A[Build] --> B[Scan] --> C[Review provenance] --> D[Sign release] --> E[Verify before loading]", "A[Dựng bản] --> B[Quét] --> C[Kiểm nguồn gốc] --> D[Ký phát hành] --> E[Xác minh trước khi nạp]"),
    bang([["Evidence", "Bằng chứng"], ["What to check", "Thứ cần kiểm"]],
      [["Model digest", "Mã băm model"], ["Exact bytes including external files", "Đúng từng byte kể cả tệp ngoài"]],
      [["Feature contract", "Quy ước đặc trưng"], ["Order, types and units", "Thứ tự, kiểu và đơn vị"]],
      [["Provenance", "Nguồn gốc"], ["Training data, source and builder", "Dữ liệu, mã nguồn và nơi dựng"]],
      [["Signature", "Chữ ký"], ["Expected identity and approved statement", "Đúng danh tính và nội dung đã duyệt"]]),
    h("Where the checks belong",
      "Kiểm ở đâu trong quy trình?"),
    p("The training job writes a release manifest, a list of the files and facts that must travel together. Include the feature schema, the evaluation report and the runtime requirements, and bind them to the model digest. A separate review checks the results before the release workflow signs the statement.",
      "Công việc huấn luyện ghi bản kê phát hành (manifest), tức danh sách tệp và thông tin phải đi cùng nhau. Bạn đưa quy ước đặc trưng, báo cáo đánh giá và yêu cầu môi trường vào đó rồi gắn chúng với mã băm model. Một bước duyệt riêng kiểm kết quả trước khi quy trình phát hành ký xác nhận."),
    p("The model-signing tool from OpenSSF and Sigstore can sign the whole file list with its digests. When verifying a serving image with cosign, specify both --certificate-identity and --certificate-oidc-issuer so the verifier checks the expected builder and issuer. These tools are reading material here and have not been run.",
      "Công cụ model-signing của OpenSSF và Sigstore ký được cả danh sách tệp kèm mã băm. Khi kiểm ảnh phục vụ bằng cosign, bạn chỉ rõ --certificate-identity và --certificate-oidc-issuer để kiểm đúng danh tính bên dựng và tổ chức cấp danh tính. Đây là phần đọc hiểu, chưa chạy."),
    p("A pickle scanner can look for known dangerous patterns without opening the file as a live model. Blocklists can miss cases, as the three critical vulnerabilities disclosed by picklescan on March 2, 2026 illustrate. A clean report cannot make an unfamiliar pickle safe, so ask outside teams for a format that does not execute code on loading.",
      "Bộ quét pickle có thể tìm mẫu nguy hiểm đã biết mà không cần nạp model. Danh sách chặn vẫn có thể bỏ sót, như ba lỗ hổng nghiêm trọng mà picklescan công bố ngày 02/03/2026 cho thấy. Báo cáo sạch không biến pickle lạ thành an toàn, nên với tệp ngoài đội bạn yêu cầu định dạng không chạy mã khi nạp."),

    p("At deployment, verify the signed statement against the expected identity and compare each file with its recorded digest. Load the verified bytes directly or protect the verified location against replacement between checking and loading. A container image signature covers the image, so a separately downloaded model needs its own verification.",
      "Lúc triển khai, bạn xác minh bản đã ký theo danh tính dự kiến rồi so từng tệp với mã băm đã ghi. Bạn nạp trực tiếp dãy byte vừa kiểm hoặc bảo vệ nơi lưu để tệp khỏi bị thay giữa lúc kiểm và lúc nạp. Chữ ký ảnh container bảo vệ ảnh, nên model tải riêng cần được xác minh riêng."),
    p("Consider a release that stores weights in a separate file. The graph itself might be unchanged while the numbers it reads have been replaced. List both files in the manifest, restrict their paths to the release directory and reject unexpected references before the runtime opens them.",
      "Giả sử bản phát hành lưu trọng số ở tệp riêng. Đồ thị có thể giữ nguyên trong khi các con số nó đọc đã bị thay. Bạn liệt kê cả hai tệp trong bản kê, giới hạn đường dẫn trong thư mục phát hành và từ chối tham chiếu lạ trước khi bộ thực thi mở tệp."),
    loi("A team accepts the checksum sent beside the model because the two match. A substituted package can carry a matching new checksum and pass that test. Fetch the approved statement through a trusted channel and verify its signature before using the digest.",
      "Có đội nhận mã băm gửi kèm model vì hai thứ khớp nhau. Gói bị tráo vẫn có thể đi cùng mã băm mới khớp hoàn toàn và qua phép kiểm đó. Bạn lấy bản xác nhận đã duyệt qua kênh tin cậy rồi kiểm chữ ký trước khi dùng mã băm."),
    p("The general supply-chain controls in <a href=\"/courses/devsecops/learn?lessonSlug=dso-7-4-slsa\">7.4 — SLSA levels and build provenance</a> explain how to reason about build evidence. For a model, the dataset and feature code are part of that history because either can change predictions even when the serving code is identical.",
      "Các biện pháp chung cho chuỗi cung ứng ở <a href=\"/courses/devsecops/learn?lessonSlug=dso-7-4-slsa\">7.4 — Các mức SLSA và chứng nhận nguồn gốc build</a> giúp bạn đọc bằng chứng về quá trình dựng bản. Với model, bộ dữ liệu và mã tính đặc trưng cũng thuộc lịch sử ấy vì mỗi thứ đều có thể làm dự đoán thay đổi dù mã phục vụ giữ nguyên."),
  ],
  may: true, phut: 30,
  viec: [
    ["With lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> and <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a>, create an ONNX export in memory. Record its digest and the ordered names of the expected columns in a local reference.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a>, xuất ONNX trong bộ nhớ. Ghi mã băm và danh sách tên cột theo đúng thứ tự vào bản tham chiếu cục bộ."],
    ["Save the solution as review.py and run python review.py. Try the original bytes, an extra byte, reversed field names and an unfamiliar source, without loading any changed file.", "Lưu lời giải thành review.py rồi chạy python review.py. Thử bản gốc, bản thêm một byte, tên cột đảo ngược và nguồn lạ mà không nạp tệp đã sửa."],
    ["Explain which part of this exercise would need a real signature in production. Write down the identity and build information you would require before enabling an automatic release.", "Chỉ ra phần cần chữ ký thật khi lên production. Viết danh tính và thông tin về lần dựng mà bạn yêu cầu trước khi cho phép phát hành tự động."],
  ],
  giai: [
    chay(`from hashlib import sha256
from lab import fit, features, sep
from skl2onnx import to_onnx
import numpy as np

model, _ = fit()
example = sep[features].head(1).to_numpy(dtype=np.float32)
payload = to_onnx(model, example, options={id(model[-1]): {"zipmap": False}}).SerializeToString()
approved = {"digest": sha256(payload).hexdigest(), "run": "july-august",
            "columns": tuple(features)}

def review(content, columns, source):
    if source != approved["run"]:
        return "source mismatch"
    if sha256(content).hexdigest() != approved["digest"]:
        return "digest mismatch"
    if tuple(columns) != approved["columns"]:
        return "schema mismatch"
    return "matched"

for case in [(payload, features, "july-august"),
             (payload + b"!", features, "july-august"),
             (payload, features[::-1], "july-august"),
             (payload, features, "unknown")]:
    print(review(*case))`,
      `matched
digest mismatch
schema mismatch
source mismatch`, 'python'),
    p("The script fits the first pipeline and converts one example booking to the float32 format expected by the exporter. After serialization, the local reference records the digest, the training period and a tuple of column names. Keeping those names in order lets the next check detect a change in meaning even when every byte of the graph matches.",
      "Script huấn luyện bộ xử lý đầu tiên rồi đổi một lượt đặt mẫu sang float32 để xuất đồ thị. Sau khi có dãy byte, bản tham chiếu cục bộ ghi mã băm, giai đoạn huấn luyện và bộ tên cột có thứ tự. Nhờ giữ thứ tự, phép kiểm sau phát hiện được ý nghĩa đầu vào đã đổi ngay cả khi từng byte đồ thị đều khớp."),

    p("The function returns at the first mismatch, checking source, bytes and then schema. Appending one byte changes the digest, while reversing the names leaves the graph untouched and fails the contract check. The final case shows that a matching file alone cannot satisfy a source policy.",
      "Hàm trả kết quả ngay khi gặp sai khác đầu tiên, lần lượt kiểm nguồn, byte và quy ước cột. Thêm một byte làm mã băm đổi, còn đảo tên giữ nguyên đồ thị nhưng trượt phép kiểm quy ước. Trường hợp cuối cho thấy tệp khớp vẫn chưa đủ để đạt yêu cầu về nguồn."),
    p("This exercise compares local values only. The Sigstore workflow and an external scanner are reading material here and have not been run. In a release system, verify a signed manifest before trusting any of its fields and record the verification result with the deployment.",
      "Bài tập chỉ đối chiếu giá trị tại máy. Quy trình Sigstore và bộ quét bên ngoài là phần đọc hiểu, chưa chạy. Trong hệ thống phát hành, bạn kiểm bản kê đã ký trước khi tin bất kỳ trường nào rồi lưu kết quả xác minh cùng đợt triển khai."),
  ],
  tuKiem: [
    [["Why avoid loading a pickle to inspect it?", "Vì sao tránh nạp pickle để xem bên trong?"], ["Reconstruction can execute code before the inspection starts. Use a static inspection tool and keep untrusted files away from the serving process.", "Việc dựng lại có thể thực thi mã trước khi bắt đầu xem. Bạn dùng công cụ kiểm tĩnh và giữ tệp chưa tin cậy xa tiến trình phục vụ."]],
    [["What does a matching digest establish?", "Mã băm khớp chứng minh điều gì?"], ["It establishes that the bytes match the trusted reference to a very high degree of assurance. It says nothing about the quality of the training data or who approved the release.", "Ta có căn cứ rất chắc rằng dãy byte khớp bản tham chiếu tin cậy. Kết quả ấy chưa cho biết chất lượng dữ liệu huấn luyện hay ai duyệt bản phát hành."]],
    [["Why sign the schema too?", "Sao phải ký cả quy ước cột?"], ["Changing the feature order can change predictions while the model bytes stay identical. The signature must bind the model to the contract that gives each input meaning.", "Đổi thứ tự đặc trưng có thể làm dự đoán đổi dù byte của model y hệt. Chữ ký cần gắn model với quy ước cho biết ý nghĩa từng đầu vào."]],
    [["Can a signed model still fail review?", "Model đã ký vẫn có thể trượt duyệt chứ?"], ["The signer may have produced a model with poor results or an unsupported runtime. Check approval criteria and test the behavior separately from identity verification.", "Người ký có thể tạo model có kết quả kém hoặc cần môi trường chưa được hỗ trợ. Bạn kiểm tiêu chí duyệt và thử hành vi riêng với việc xác minh danh tính."]],
  ],
  phongVan: [
    [["What would you do with a model sent over chat?", "Bạn xử lý model gửi qua chat thế nào?"], ["“I’d keep it out of the serving environment and ask for its release record. I’d verify the signed manifest against our allowed builder, check the bytes and review the results before letting a controlled test process load it.”", "“Em giữ tệp ngoài môi trường phục vụ rồi xin hồ sơ phát hành. Em kiểm bản kê đã ký theo danh tính được phép dựng, so các byte và đọc kết quả trước khi cho tiến trình thử nghiệm có kiểm soát nạp tệp.”"]],
    [["How would you trace a bad training dataset across releases?", "Bạn tìm các bản dùng chung bộ dữ liệu lỗi thế nào?"], ["“I’d look up its snapshot identifier in the build records and list the model digests that used it. Then I’d compare those with live deployments, pause further promotion and prioritize a known good version for recovery.”", "“Em tra mã bản chụp dữ liệu trong hồ sơ dựng rồi liệt kê các mã băm model đã dùng nó. Sau đó em đối chiếu với bản đang chạy, tạm dừng thăng cấp và ưu tiên phục hồi bằng bản đã biết là tốt.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-4-4-model-card", "4.4 — Model cards, datasheets and the information that must travel with a model", "4.4 — Model card, datasheet và thông tin phải đi kèm model"),
  lien: [link("devsecops", "dso-7-4-slsa", "7.4 — SLSA levels and build provenance", "7.4 — Các mức SLSA và chứng nhận nguồn gốc build"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
