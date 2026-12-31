import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team hands over its model on Friday evening. On Monday morning the recipient runs the same two sample bookings and the second visitor’s estimated risk jumps from 19% to over 92%. We’ll find out what got left behind during the handoff and practice a safe round trip with a file we’ve just created ourselves.", "Đội LabFlow bàn giao mô hình tối thứ Sáu. Sáng thứ 2, người nhận đưa đúng hai phiếu mẫu vào chương trình mà xác suất vắng của phiếu thứ hai nhảy từ 19% lên hơn 92%. Ta sẽ tìm xem phần nào đã bị bỏ quên khi lưu, rồi tập nạp lại an toàn trên chính tệp mình vừa tạo."],
  noiDung: [
    h("One number at two desks",
      "Một con số đi qua 2 bàn làm việc"),
    p("Suppose reservations in the training ledger are made six days ahead on average, with a standard deviation of three days. That deviation measures the spread around the average. For a booking made nine days ahead, the scaler subtracts six and divides by three, so the model receives a one. If your teammate saves only the last estimator, the new program may feed a nine into that same slot.",
      "Giả sử sổ học có số ngày đặt trước trung bình là 6, còn độ lệch chuẩn, tức mức phân tán quanh trung bình, là 3 ngày. Với phiếu đặt trước 9 ngày, bộ chuẩn hoá trừ 6 rồi chia 3, nên mô hình nhận số 1. Nếu đồng đội chỉ lưu mô hình cuối, chương trình mới có thể đưa thẳng số 9 vào đúng vị trí ấy."),
    p("Follow the arrows from the same nine-day booking. The endpoints on the right show what the estimator actually receives in each case.",
      "Nhìn hai mũi tên dưới đây, hãy để ý cả hai đều bắt đầu ở phiếu 9 ngày. Đầu bên phải cho biết con số mà mô hình thực sự nhận được."),
    hinh({x:[0,4],y:[0,11],truc:["stage","bước","value","giá trị"],ve:[{mui:[[1,9],[3,1]],chu:["scaled","đã đổi"]},{mui:[[1,9],[3,9]],mau:"cam",chu:["raw","gốc"]}]},"The scaler converts nine days to one unit of spread.","Bộ chuẩn hoá đổi 9 ngày thành một đơn vị độ lệch chuẩn."),
    p("How would you spot a problem if the program runs without complaint? To the fitted model, 1 means a booking made 3 days earlier than average, while 9 means 27 days earlier. The recipient has used the right column but effectively described a customer booking 33 days ahead. To preserve the meaning of the input, save the entire pipeline from the original slip to the prediction, including any vocabulary and column positions learned by a text branch.",
      "Nếu chương trình vẫn chạy êm thì làm sao biết đã có chuyện? Với mô hình cũ, số 1 có nghĩa là khách đặt sớm hơn trung bình 3 ngày, còn số 9 lại có nghĩa là sớm hơn tới 27 ngày. Người nhận đã đưa vào đúng cột nhưng vô tình kể cho máy nghe chuyện của một khách đặt trước 33 ngày. Để tránh nhầm như vậy, ta lưu cả pipeline, tức chuỗi bước từ phiếu gốc tới dự đoán cuối, kể cả danh sách tên và vị trí các ô đã học ở nhánh chữ."),
    h("What can a file do when opened?",
      "Tệp có thể làm gì khi được mở?"),
    p("Saving a Python object requires a way to reconstruct its parts in memory. The pickle format can include instructions to call functions during reconstruction, allowing arbitrary code to run when the file is loaded. Joblib relies on that mechanism for Python objects. Changing the extension or choosing joblib over pickle gives an unfamiliar file no extra protection.",
      "Khi ghi đối tượng Python ra tệp, ta cần cách dựng lại các phần của nó trong bộ nhớ. Định dạng pickle có thể lưu cả chỉ dẫn gọi hàm để dựng đối tượng, nên lúc nạp, Python có thể thực thi mã tuỳ ý. Joblib cũng dựa vào cơ chế ấy khi lưu đối tượng, vì vậy đổi đuôi tệp hay dùng joblib thay pickle không làm tệp lạ an toàn hơn."),
    p("Imagine receiving an attachment with a list of library versions. The sender could have written both, so a perfect match with your environment tells you little about who created the file. Before loading, verify the release source through a trusted channel and check that the received artifact matches the approved copy. For example, compare its checksum with one supplied separately by the publisher.",
      "Hình dung có người gửi tệp đính kèm cùng một bảng ghi phiên bản. Người ấy có thể tự viết cả 2, nên bảng khớp với máy mình vẫn chưa cho biết ai tạo tệp. Trước khi nạp, đội cần xác nhận nguồn phát hành qua kênh tin cậy và kiểm tra tệp nhận được đúng bản đã duyệt, chẳng hạn đối chiếu dấu kiểm tra nội dung do nơi phát hành cung cấp riêng."),
    p("Using the dataset from lesson 0.1, we’ll train logistic regression to estimate absence probabilities from lead time and reminder choice. This experiment loads a file created moments earlier by the same script in a temporary directory. Notice the order: the prediction comparison comes after loading, while the version check comes before it.",
      "Với bộ dữ liệu ở bài 0.1, ta dạy mô hình hồi quy logistic đoán xác suất vắng từ số ngày đặt trước và lựa chọn nhắc lịch. Thử nghiệm này chỉ nạp lại tệp do chính đoạn mã tạo trong thư mục tạm. Nhìn kỹ thứ tự các dòng để thấy phép so dự đoán xảy ra sau khi nạp, còn kiểm tra thông tin phiên bản xảy ra trước."),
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
    p("After reading the ledger, we put lead time and reminder choice into <code>cols</code> and take the first 4,800 bookings. The <code>make_pipeline</code> call connects scaling to logistic regression so <code>fit</code> learns the conversion before learning to estimate absence probabilities. Before writing any file we need a reference answer. We take the next two slips as <code>probe</code> and keep both probability columns in <code>expected</code>.",
      "Đọc sổ xong, ta chọn số ngày đặt trước và lựa chọn nhắc lịch trong <code>cols</code>, rồi lấy 4.800 lượt đầu. <code>make_pipeline</code> nối bộ chuẩn hoá với hồi quy logistic để khi gọi <code>fit</code>, máy học cách đổi số trước khi học cách tính xác suất vắng. Đến đây ta chưa ghi tệp ngay, vì lát nữa còn cần biết bản gốc trả lời thế nào. Ta lấy hai phiếu tiếp theo làm <code>probe</code> rồi giữ cả hai cột xác suất trong <code>expected</code>."),
    p("The <code>with</code> block gives this run its own temporary directory. We name the model file and use <code>dump</code> to save the complete chain. A companion JSON file records the scikit-learn version, column order and target. A mismatch on reading it back stops the script before loading. Here we know the source because our own code just created the file. For a real handoff, compare against an independently approved record that also covers Python, dependencies and data preparation.",
      "Khối <code>with</code> tạo thư mục tạm để lần thử này có chỗ ghi riêng. Ta đặt tên tệp rồi dùng <code>dump</code> lưu cả chuỗi, sau đó ghi phiên bản scikit-learn, thứ tự cột và nhãn vào tệp JSON cùng tên. Đọc lại thấy khác thì chương trình dừng trước khi nạp. Ở đây ta biết nguồn vì chính đoạn mã vừa tạo tệp, còn khi bàn giao thật, người nhận cần đối chiếu với bản đã duyệt qua kênh riêng, có cả phiên bản Python và cách tạo dữ liệu."),
    p("After <code>load</code> we query the same two bookings and print the absence probabilities. The value <code>True</code> means every element matched before rounding in this run. Leaving the block cleans up the temporary directory, so you can repeat the exercise without looking for an old file.",
      "Sau <code>load</code>, ta hỏi lại hai phiếu và in cột xác suất vắng. Chữ <code>True</code> cho biết mọi phần tử đều bằng nhau trước khi làm tròn trong lần chạy này. Ra khỏi khối, thư mục tạm được dọn đi, nên người học có thể chạy lại mà không cần tìm tệp cũ."),
    h("When the recipient uses different tools",
      "Khi người nhận dùng công cụ khác"),
    p("Suppose a teammate needs the Python model to inspect individual steps but wants to review unfamiliar types before loading. With skops they can list those types using <code>skops.io.get_untrusted_types</code> and pass only reviewed entries to <code>trusted</code>. For a recipient who only needs predictions, ONNX can describe the computation for another runtime, but it cannot reconstruct the original Python object. Check the scikit-learn model persistence guide for conversion support at each step, then compare results on reference bookings.",
      "Giả sử đồng đội cần mở lại mô hình Python để xem từng bước, nhưng muốn biết có kiểu dữ liệu nào lạ trước khi nạp. Với skops, họ có thể xem danh sách ấy qua <code>skops.io.get_untrusted_types</code> rồi chỉ đưa những kiểu đã xem xét vào <code>trusted</code>. Nếu bên nhận chỉ cần tính dự đoán, ONNX có thể mô tả phép tính cho chương trình khác thực hiện, nhưng không dựng lại được đối tượng Python. Trước khi chọn, hãy mở tài liệu lưu mô hình của scikit-learn để kiểm tra từng bước có chuyển được không rồi so đầu ra trên phiếu mẫu."),
    p("What if you only need to repeat a small experiment on your own laptop? With a ledger like LabFlow’s, rerunning the training code may be simpler than keeping a separate model file. Saving the complete chain and its reference bookings pays off when a teammate needs the exact version that answered a visitor yesterday.",
      "Còn nếu chỉ cần thử lại trên máy của mình thì sao? Với một sổ nhỏ như LabFlow, đôi khi chạy lại đoạn mã huấn luyện còn dễ hơn giữ thêm tệp mô hình. Khi đồng đội cần đúng bản đã dùng để trả lời khách hôm qua, ta mới thấy giá trị của việc lưu cả chuỗi cùng các phiếu mẫu."),
    p("How would you choose better probes for the next release? Two bookings made six days ahead might both sit near the training average, making them poor tests for a scaling error in that column. I’d add a last-minute booking and one made several weeks ahead. For each of those cases I’d try both reminder settings to exercise the second input as well.",
      "Làm sao chọn phiếu mẫu để lần bàn giao sau dễ bắt lỗi hơn? Hai phiếu cùng đặt trước 6 ngày sẽ khó phát hiện việc đổi sai độ lớn của cột này nếu cả hai đều nằm gần mốc trung bình. Tôi sẽ lấy thêm một phiếu đặt sát giờ và một phiếu đặt trước nhiều tuần, rồi cho mỗi trường hợp đi kèm cả lựa chọn có nhắc và không nhắc."),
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
    p("The first print statement sends <code>probe</code> through the full chain. The next takes just the estimator at index −1 and uses <code>to_numpy</code> to feed it the two raw columns, bypassing the scaler. Look at the pair on the right to see why the desk noticed the problem on the second booking first.",
      "Dòng in đầu gửi bảng <code>probe</code> qua cả chuỗi. Dòng sau lấy riêng mô hình ở vị trí −1 rồi dùng <code>to_numpy</code> để đưa hai cột số gốc thẳng vào đó, bỏ qua bộ chuẩn hoá. Nhìn cặp bên phải, bạn sẽ thấy vì sao ở quầy người ta phát hiện lỗi trên phiếu thứ hai trước."),
    hinh({x:[0,7],y:[0,1.2],tenX:[[1,["full","đủ bước"]],[2,["raw","thô"]],[4,["full","đủ bước"]],[5,["raw","thô"]]],ve:[{cot:[[1,.1043],[4,.1906]],chu:["full","đủ bước"]},{cot:[[2,.1763],[5,.9273]],mau:"cam",chu:["raw","thô"]}]},"Each pair compares probabilities for one booking.","Mỗi cặp so hai xác suất trên cùng một phiếu."),
    p("The second probability jumps from 0.1906 to 0.9273. My handoff would ask the recipient to verify provenance before loading, then run the complete pipeline on both bookings and compare with the first line of the sample output.",
      "Phiếu thứ 2 tăng từ 0,1906 lên 0,9273. Trong bản bàn giao tôi sẽ yêu cầu xác nhận nguồn trước khi nạp, rồi chạy cả chuỗi trên hai phiếu và so với dòng đầu của kết quả mẫu."),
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
