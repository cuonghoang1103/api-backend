import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team hands over its model on Friday evening. On Monday morning the recipient runs the same two sample bookings and the second visitor’s estimated risk jumps from 19% to over 92%. We’ll find out what got left behind during the handoff and practice a safe round trip with a file we’ve just created ourselves.", "Đội LabFlow bàn giao mô hình tối thứ Sáu. Sáng thứ Hai, người nhận đưa đúng hai phiếu mẫu vào chương trình mà xác suất vắng của phiếu thứ hai nhảy từ 19% lên hơn 92%. Ta sẽ tìm xem phần nào đã bị bỏ quên khi lưu, rồi tập nạp lại an toàn trên chính tệp mình vừa tạo."],
  noiDung: [
    h("One number at two desks",
      "Một con số đi qua hai bàn làm việc"),
    p("Suppose reservations in the training ledger are made six days ahead on average, with a standard deviation of three days. That deviation measures the spread around the average. For a booking made nine days ahead, the scaler subtracts six and divides by three, so the model receives a one. If your teammate saves only the last estimator, the new program may feed a nine into that same slot.",
      "Giả sử sổ học có số ngày đặt trước trung bình là sáu, còn độ lệch chuẩn, tức mức phân tán quanh trung bình, là ba ngày. Với phiếu đặt trước chín ngày, bộ chuẩn hoá trừ sáu rồi chia ba, nên mô hình nhận số một. Nếu đồng đội chỉ lưu mô hình cuối, chương trình mới có thể đưa thẳng số chín vào đúng vị trí ấy."),
    p("Follow the arrows from the same nine-day booking. The endpoints on the right show what the estimator actually receives in each case.",
      "Nhìn hai mũi tên dưới đây, hãy để ý cả hai đều bắt đầu ở phiếu chín ngày. Đầu bên phải cho biết con số mà mô hình thực sự nhận được."),
    hinh({x:[0,4],y:[0,11],truc:["stage","bước","value","giá trị"],ve:[{mui:[[1,9],[3,1]],chu:["scaled","đã đổi"]},{mui:[[1,9],[3,9]],mau:"cam",chu:["raw","gốc"]}]},"The scaler converts nine days to one unit of spread.","Bộ chuẩn hoá đổi chín ngày thành một đơn vị độ lệch chuẩn."),
    p("The estimator still gets a number in the expected column, so the program may run perfectly well while the meaning changes. Save the whole pipeline, the sequence from the original slip to the final prediction, to preserve that meaning. For text inputs this also preserves the learned vocabulary and the position assigned to each category.",
      "Máy vẫn nhận một con số ở đúng cột nên có thể chạy bình thường, chỉ có nghĩa của con số đã đổi. Cách giữ nguyên nghĩa là lưu cả pipeline, tức chuỗi bước từ phiếu ban đầu tới dự đoán cuối. Với nhánh xử lý chữ, làm vậy còn giữ được danh sách tên và vị trí từng ô đã học."),
    h("What can a file do when opened?",
      "Tệp có thể làm gì khi được mở?"),
    p("Saving a Python object requires a way to reconstruct its parts in memory. The pickle format can include instructions to call functions during reconstruction, allowing arbitrary code to run when the file is loaded. Joblib relies on that mechanism for Python objects. Changing the extension or choosing joblib over pickle gives an unfamiliar file no extra protection.",
      "Khi ghi đối tượng Python ra tệp, ta cần cách dựng lại các phần của nó trong bộ nhớ. Định dạng pickle có thể lưu cả chỉ dẫn gọi hàm để dựng đối tượng, nên lúc nạp, Python có thể thực thi mã tuỳ ý. Joblib cũng dựa vào cơ chế ấy khi lưu đối tượng, vì vậy đổi đuôi tệp hay dùng joblib thay pickle không làm tệp lạ an toàn hơn."),
    p("Imagine receiving an attachment with a list of library versions. The sender could have written both, so a perfect match with your environment tells you little about who created the file. Before loading, verify the release source through a trusted channel and check that the received artifact matches the approved copy. For example, compare its checksum with one supplied separately by the publisher.",
      "Hình dung có người gửi tệp đính kèm kèm một bảng ghi phiên bản. Người ấy có thể tự viết cả hai, nên bảng khớp với máy mình vẫn chưa cho biết ai tạo tệp. Trước khi nạp, đội cần xác nhận nguồn phát hành qua kênh tin cậy và kiểm tra tệp nhận được đúng bản đã duyệt, chẳng hạn đối chiếu dấu kiểm tra nội dung do nơi phát hành cung cấp riêng."),
    p("Using the dataset from the setup lesson (0.3 in study order, 0.1 in the course menu), we’ll train logistic regression to estimate absence probabilities from lead time and reminder choice. This experiment loads a file created moments earlier by the same script in a temporary directory. Notice the order: the prediction comparison comes after loading, while the version check comes before it.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), ta dạy mô hình hồi quy logistic đoán xác suất vắng từ số ngày đặt trước và lựa chọn nhắc lịch. Thử nghiệm này chỉ nạp lại tệp do chính đoạn mã tạo trong thư mục tạm. Nhìn kỹ thứ tự các dòng để thấy phép so dự đoán xảy ra sau khi nạp, còn kiểm tra thông tin phiên bản xảy ra trước."),
    chay(`import json
import tempfile
from pathlib import Path
import joblib
import pandas as pd
import sklearn
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("bookings.csv")
cols = ["lead_days", "reminder"]
a = d.iloc[:4800]
pipe = make_pipeline(StandardScaler(), LogisticRegression())
pipe.fit(a[cols], a.no_show)
probe = d.iloc[4800:4802][cols]
expected = pipe.predict_proba(probe)
with tempfile.TemporaryDirectory() as folder:
    path = Path(folder) / "model.joblib"
    joblib.dump(pipe, path)
    meta = {"sklearn": sklearn.__version__, "columns": cols, "target": "no_show"}
    note = path.with_suffix(".json")
    note.write_text(json.dumps(meta), encoding="utf-8")
    saved = json.loads(note.read_text(encoding="utf-8"))
    if saved != meta:
        raise ValueError("metadata mismatch")
    restored = joblib.load(path)
    actual = restored.predict_proba(probe)
    print(saved)
    print(actual[:, 1].round(4), (expected == actual).all())`, `{'sklearn': '1.10.0', 'columns': ['lead_days', 'reminder'], 'target': 'no_show'}
[0.1043 0.1906] True`, "python"),
    p("After reading the ledger, we choose the input columns and the first 4,800 bookings. The <code>make_pipeline</code> call connects scaling to the estimator and <code>fit</code> trains both. We keep the next two bookings as probes and compute both probability columns in advance for comparison.",
      "Hai dòng đầu sau khi đọc sổ chọn cột và 4.800 lượt học. <code>make_pipeline</code> nối bước chuẩn hoá với mô hình, rồi <code>fit</code> dạy cả hai. Ta giữ hai lượt tiếp theo làm phiếu mẫu và tính trước cả hai cột xác suất để lát nữa so lại."),
    p("Inside the <code>with</code> block, <code>dump</code> writes the entire chain. A companion JSON file records the scikit-learn version, the column order and the target name. We read it back and stop if it differs from what we just wrote. For a real handoff the recipient needs an independently approved record covering Python, relevant dependencies and the data preparation procedure as well.",
      "Trong khối <code>with</code>, <code>dump</code> ghi cả chuỗi, còn tệp JSON bên cạnh ghi phiên bản scikit-learn, thứ tự cột và tên nhãn. Ta đọc lại JSON rồi dừng nếu nội dung khác với thứ vừa ghi. Với bản bàn giao thật, phía nhận cần đối chiếu với thông tin đã duyệt độc lập và ghi thêm phiên bản Python, các thư viện liên quan cùng cách tạo dữ liệu."),
    p("After <code>load</code> we query the same two bookings and print the absence probabilities. The value <code>True</code> means every element matched before rounding in this run. Leaving the block cleans up the temporary directory, so you can repeat the exercise without looking for an old file.",
      "Sau <code>load</code>, ta hỏi lại hai phiếu và in cột xác suất vắng. Chữ <code>True</code> cho biết mọi phần tử đều bằng nhau trước khi làm tròn trong lần chạy này. Ra khỏi khối, thư mục tạm được dọn đi, nên người học có thể chạy lại mà không cần tìm tệp cũ."),
    h("When the recipient uses different tools",
      "Khi người nhận dùng công cụ khác"),
    p("For exchanging Python objects, skops lets you inspect untrusted types with <code>skops.io.get_untrusted_types</code> and pass only reviewed types through the <code>trusted</code> argument when loading. If the recipient only needs predictions, ONNX represents the computation for a compatible runtime. It cannot recreate the original Python object. Check that every step can be converted and that the resulting predictions agree closely enough on reference bookings.",
      "Nếu cần trao đổi đối tượng Python, skops cho phép xem những kiểu chưa được tin cậy bằng <code>skops.io.get_untrusted_types</code> rồi chỉ chấp nhận các kiểu đã xem xét qua tham số <code>trusted</code> khi nạp. Nếu bên nhận chỉ cần tính dự đoán, ONNX biểu diễn phép tính để một chương trình tương thích thực hiện. Cách này không khôi phục đối tượng Python ban đầu, nên phải kiểm tra từng bước có chuyển đổi được và kết quả có đủ gần trên phiếu mẫu hay không."),
    p("How would you choose better probes for the next release? Two bookings made six days ahead might both sit near the training average, making them poor tests for a scaling error in that column. I’d add a last-minute booking and one made several weeks ahead. For each of those cases I’d try both reminder settings to exercise the second input as well.",
      "Làm sao chọn phiếu mẫu để lần bàn giao sau dễ bắt lỗi hơn? Hai phiếu cùng đặt trước sáu ngày sẽ khó phát hiện việc đổi sai độ lớn của cột này nếu cả hai đều nằm gần mốc trung bình. Tôi sẽ lấy thêm một phiếu đặt sát giờ và một phiếu đặt trước nhiều tuần, rồi cho mỗi trường hợp đi kèm cả lựa chọn có nhắc và không nhắc."),
    p("Suppose the receiving program returns both probability columns correctly, but the desk application reads the first one by mistake. A visitor with a 0.2 probability of absence gets flagged at 0.8 because that’s the probability of attendance. Document the class associated with each column and carry the final check all the way through to the number the receptionist sees.",
      "Giả sử bên nhận trả về hai cột xác suất đúng nhưng chương trình quầy lấy nhầm cột đầu. Một khách có xác suất vắng 0,2 sẽ bị ghi thành 0,8 vì đó là xác suất đến. Để tránh nhầm, bản bàn giao ghi rõ nhãn nào ứng với từng cột và phép thử cuối cùng phải đi tới con số mà nhân viên nhìn thấy."),
    p("For repeated releases, the team can maintain a registry recording which version passed which checks and who approved it. When someone reports an unexpected prediction, the registry gives you both the exact model and the set of probes originally used to verify it. That makes the first step of reproducing the report much easier.",
      "Khi bàn giao nhiều bản, đội có thể giữ một danh mục ghi bản nào đã qua phép thử nào và ai đã duyệt. Nhờ vậy, nếu có người báo kết quả khác thường, ta tìm được cả bản mô hình và bộ phiếu đã dùng để kiểm tra nó trước khi thử lại."),
    loi("A team opens an old file after upgrading and assumes that successful loading guarantees correct predictions. Scikit-learn does not support loading models saved with a different version. An <code>InconsistentVersionWarning</code> is a reason to stop and inspect the environment. For an upgrade, rebuild from recorded code and data and evaluate again.",
      "Có đội thấy tệp cũ vẫn mở được sau khi nâng phiên bản nên cho rằng mô hình vẫn dùng được. Scikit-learn không hỗ trợ nạp mô hình đã lưu bằng phiên bản khác, và cảnh báo <code>InconsistentVersionWarning</code> là lý do để dừng kiểm tra môi trường. Nếu cần nâng cấp, hãy dựng lại từ mã và dữ liệu đã ghi nhận rồi chấm lại."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Compare the full chain with the final estimator receiving raw numbers for the same two probes. Record both results and identify the booking most affected.", "Dùng hai phiếu mẫu để so cả chuỗi với bước cuối nhận số thô. Hãy ghi lại kết quả và tìm phiếu chịu ảnh hưởng nhiều nhất."], ["Draw two pairs of bars from your results and write a short handoff note. Include one output check and one check that must happen before the file is opened.", "Vẽ hai cặp cột theo kết quả, rồi viết hướng dẫn bàn giao ngắn cho đồng đội. Nêu một phép thử xác nhận đầu ra và một điều phải kiểm trước khi mở tệp."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("bookings.csv")
cols = ["lead_days", "reminder"]
a = d.iloc[:4800]
pipe = make_pipeline(StandardScaler(), LogisticRegression()).fit(a[cols], a.no_show)
probe = d.iloc[4800:4802][cols]
print(pipe.predict_proba(probe)[:, 1].round(4))
print(pipe[-1].predict_proba(probe.to_numpy())[:, 1].round(4))`, `[0.1043 0.1906]
[0.1763 0.9273]`, "python"),
    p("Index minus one selects the last step, and <code>to_numpy</code> supplies the right number of columns while bypassing scaling. Look at the pair on the right to see why the receptionist noticed the second booking first.",
      "Chỉ số âm một lấy bước cuối, còn <code>to_numpy</code> đưa vào đúng số cột nhưng bỏ qua phép đổi số. Nhìn cặp bên phải để thấy vì sao người trực quầy phát hiện lỗi ở phiếu thứ hai trước."),
    hinh({x:[0,7],y:[0,1.2],ve:[{cot:[[1,.1043],[4,.1906]],chu:["full","đủ bước"]},{cot:[[2,.1763],[5,.9273]],mau:"cam",chu:["raw","thô"]}]},"Each pair compares probabilities for one booking.","Mỗi cặp so hai xác suất trên cùng một phiếu."),
    p("The second probability jumps from 0.1906 to 0.9273. My handoff would ask the recipient to verify provenance before loading, then run the complete pipeline on both bookings and compare with the first line of the sample output.",
      "Phiếu thứ hai tăng từ 0,1906 lên 0,9273. Trong bản bàn giao tôi sẽ yêu cầu xác nhận nguồn trước khi nạp, rồi chạy cả chuỗi trên hai phiếu và so với dòng đầu của kết quả mẫu."),
  ],
  tuKiem: [
    [["Why is saving the final step insufficient?", "Vì sao lưu bước cuối là chưa đủ?"],
      ["The model trained on values converted using the training ledger’s references. Without the scaler it interprets raw days as if they had already been converted.", "Mô hình đã học trên số được đổi theo mốc của sổ học. Bỏ bộ chuẩn hoá khiến nó đọc số ngày thô như thể số ấy đã được đổi."]],
    [["Does matching JSON make a joblib file trustworthy?", "Tệp JSON khớp có đủ để tin tệp joblib không?"],
      ["A sender can create both files. Verify the source and the approved artifact before allowing anything to load.", "Người gửi có thể tự tạo cả hai tệp. Ta cần xác minh nguồn và đúng bản đã duyệt trước khi cho phép nạp."]],
    [["Do two matching probes prove every prediction matches?", "Hai phiếu khớp có chứng minh mọi dự đoán đều khớp không?"],
      ["They exercise just two cases. Add boundary cases such as missing values and unfamiliar equipment names.", "Chúng chỉ kiểm tra hai đường đi cụ thể. Ta cần thêm phiếu ở các trường hợp biên như ô trống và tên thiết bị lạ."]],
    [["Why might you choose ONNX?", "Vì sao có thể chọn ONNX?"],
      ["A recipient may only need to run predictions in a compatible environment. ONNX cannot reconstruct the Python object for direct editing.", "Đội nhận có thể chỉ cần thực hiện phép tính dự đoán trên môi trường tương thích. Nếu cần sửa trực tiếp đối tượng Python thì định dạng này không dựng lại được nó."]],
  ],
  phongVan: [
    [["How would you handle an unfamiliar model attached to an email?", "Anh xử lý tệp mô hình lạ gửi qua thư thế nào?"],
      ["“I’d leave it unopened until I could verify the publisher and match it to an approved release through a separate channel. Loading can execute code before I get to inspect the model.”", "“Tôi sẽ chưa nạp tệp ấy. Tôi cần biết ai phát hành và đối chiếu với bản được duyệt qua kênh riêng, vì lệnh nạp có thể chạy mã ngay trước khi tôi xem được mô hình.”"]],
    [["What would you save so a teammate can reproduce the result?", "Anh lưu gì để đồng đội tái lập kết quả?"],
      ["“I’d save the entire pipeline, environment versions, training code and data snapshot. I’d also supply reference bookings with expected outputs so my teammate can check the path from raw input to prediction.”", "“Tôi lưu cả pipeline, phiên bản môi trường, mã và mốc dữ liệu dùng để học. Tôi gửi thêm vài phiếu mẫu cùng đầu ra để đồng đội kiểm tra đường đi từ dữ liệu gốc tới dự đoán.”"]],
  ],
  tiep: link("machine-learning", "ml-6-1-linear-regression", "6.1 — Linear regression", "6.1 — Hồi quy tuyến tính"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("mlops-llmops", "mlops-4-1-registry", "4.1 — MLflow Model Registry: versions, aliases and promotion", "4.1 — MLflow Model Registry: phiên bản, alias và thăng cấp"), link("mlops-llmops", "mlops-3-3-pipeline", "3.3 — Training pipelines as code: Prefect, ZenML or Kubeflow Pipelines", "3.3 — Pipeline huấn luyện dưới dạng code: Prefect, ZenML hoặc Kubeflow Pipelines")],
});
