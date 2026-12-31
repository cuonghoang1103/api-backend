import { bai, h, p, loi, chay, link, hinh, bang, soDo } from './_chung.mjs';

export default bai({
  lead: ["LabFlow adds a scanner to its equipment list this morning. The attendance service expects four input fields, yet the team’s prototype complains about an extra column as soon as someone books the scanner. We’ll package the handling of numbers, text and missing entries with the model so that every new booking goes through the same steps as the training examples.", "Sáng nay quầy LabFlow thêm máy quét vào danh sách thiết bị. Chương trình dự đoán vắng mặt đang chờ đúng bốn cột đầu vào, vậy mà bản thử của đội lại báo thừa một cột khi gặp khách đầu tiên chọn máy quét. Ta sẽ gói cách xử lý số, chữ và ô trống cùng mô hình để một phiếu mới luôn đi qua đúng các bước đã dùng lúc học."],
  noiDung: [
    h("How many numbers does a name need?",
      "Một cái tên thành mấy con số?"),
    p("Suppose we assign lecturers the number 1, staff 2 and students 3. A model that multiplies this code by a coefficient would treat the step from lecturer to staff as identical to the step from staff to student. The desk simply wants to distinguish three roles. Give each role its own box and tick exactly one box for every known role.",
      "Thử ghi giảng viên là 1, nhân viên là 2 và sinh viên là 3. Nếu mô hình tính điểm bằng cách nhân mã vai trò với một hệ số, nó sẽ coi bước từ giảng viên sang nhân viên giống hệt bước từ nhân viên sang sinh viên. Quầy chỉ muốn phân biệt ba vai trò, nên ta dành cho mỗi vai trò một ô riêng, có đúng một ô được đánh dấu trên mỗi phiếu đã biết."),
    p("This is called one-hot encoding. A tick becomes a 1 and the other boxes become zeros. Look at the highlighted row to see how the encoder represents a staff member.",
      "Cách ghi ấy gọi là mã hoá one-hot, trong đó ô được đánh dấu mang số 1, các ô còn lại mang số 0. Nhìn hàng in đậm để xem một khách là nhân viên sẽ được ghi như thế nào."),
    bang([["Role","Vai trò"],"lecturer","staff","student"],["lecturer","1","0","0"],["staff","0","<strong>1</strong>","0"],["student","0","0","1"],["visitor","0","0","0"]),
    p("The last row contains three zeros because we’ve chosen to ignore names unseen during training. If the receptionist needs to distinguish a visitor from a booking with no role entered, we need a separate convention for blanks. In the equipment branch below, we use the word <code>missing</code> to preserve that information.",
      "Hàng cuối có ba số không vì ta chọn bỏ qua tên chưa gặp khi học. Nếu nhân viên trực quầy cần phân biệt khách vãng lai với trường hợp quên nhập vai trò, ta phải có cách ghi riêng cho ô trống. Ở nhánh thiết bị dưới đây, ta dùng chữ <code>missing</code> để giữ lại thông tin ấy."),
    p("Imagine three bookings for a scanner, a microscope and an unspecified device, in that order. The scanner is new to the ledger, while the other two cases have appeared before. Compare the three bars, each counting the ticks in the equipment section of one booking.",
      "Giả sử có ba khách lần lượt chọn máy quét, kính hiển vi và bỏ trống. Máy quét chưa có trong sổ học, còn hai trường hợp sau đều đã gặp. Nhìn độ cao của ba cột biểu thị số ô được đánh dấu trong phần thiết bị của từng phiếu."),
    hinh({x:[0,4],y:[0,2],truc:["booking","phiếu","ticks","dấu"],ve:[{cot:[[1,0],[2,1],[3,1]]},{diem:[[1,0],[2,1],[3,1]],chu:["count","số dấu"]}]},"The first booking has no recognized device, the other two have one tick each.","Phiếu đầu có thiết bị lạ, hai phiếu sau mỗi phiếu có một dấu."),
    p("The last two bars are equally tall, but the ticks sit in different boxes. Keeping only the total would erase the device name, so we use the sum here as a diagnostic. With the whole row of boxes, the model can learn whether leaving the device unspecified tends to coincide with missing the appointment.",
      "Hai cột cao bằng nhau nhưng dấu nằm ở hai ô khác nhau. Nếu chỉ giữ tổng, ta sẽ mất tên thiết bị, nên tổng ở đây chỉ dùng để kiểm tra. Còn khi dùng cả dãy ô, mô hình có thể học riêng xem trường hợp không khai thiết bị có thường đi kèm với việc vắng mặt hay không."),
    h("Where the two branches meet",
      "Hai nhánh gặp nhau ở đâu?"),
    p("Lead time and group size need standardization, which expresses each value in standard deviations from its average. Roles and devices need blanks filled before names can be turned into numbers. A <code>ColumnTransformer</code> takes column names for each branch, runs the appropriate transformations and joins the results side by side so each visitor still has one booking row.",
      "Cột số ngày đặt trước và cỡ nhóm cần chuẩn hoá, tức đổi về đơn vị độ lệch chuẩn quanh mức trung bình. Cột vai trò và thiết bị lại cần điền ô trống rồi đổi chữ thành số. Một <code>ColumnTransformer</code> nhận tên cột cho từng nhánh, gọi đúng bộ biến đổi rồi ghép kết quả theo hàng để mỗi người vẫn có một phiếu."),
    p("Trace the two routes from the booking to the numeric table. The text branch fills blanks before encoding, and both branches must finish before the model receives the table.",
      "Nhìn hai đường đi từ phiếu tới bảng số trong sơ đồ. Nhánh chữ phải đi qua bước điền trước khi mã hoá, còn cả hai nhánh đều phải xong thì mô hình mới nhận được bảng."),
    soDo("A[Booking] --> B[Numbers]; A --> C[Names]; B --> D[Scale]; C --> E[Fill blanks]; E --> F[Encode]; D --> G[Numeric table]; F --> G; G --> H[Model]",
      "A[Phiếu] --> B[Cột số]; A --> C[Cột chữ]; B --> D[Chuẩn hoá]; C --> E[Điền trống]; E --> F[Mã hoá]; D --> G[Bảng số]; F --> G; G --> H[Mô hình]"),
    p("A sequence of steps like the text branch is called a <strong>pipeline</strong>. We use another pipeline around the whole process to connect the numeric table to the model. That gives us a single <code>fit</code> call on the training set. Prediction follows the same route, with the preparation steps applying the rules already learned.",
      "Một chuỗi bước nối tiếp như nhánh chữ gọi là <strong>pipeline</strong>. Ta dùng thêm một pipeline bên ngoài để nối bảng số với mô hình, thành ra chỉ cần gọi <code>fit</code> một lần trên tập học. Khi dự đoán, đường đi vẫn vậy nhưng các bước chuẩn bị chỉ áp dụng những gì đã học."),
    p("Using the dataset from the setup lesson (0.3 in study order, 0.1 in the course menu), we’ll estimate the probability of an absence with logistic regression, a model that learns to convert a score from the input columns into a probability. Before running the script, predict the width of the numeric table given three roles, four devices and some missing entries in training.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), thử tính xác suất vắng bằng hồi quy logistic, một mô hình học cách đổi điểm từ các cột đầu vào thành xác suất. Trước khi chạy, hãy đoán xem bảng số có bao nhiêu cột nếu sổ học có ba vai trò, bốn loại thiết bị và cả ô trống."),
    chay(`import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("bookings.csv")
num = ["lead_days", "group_size"]
cat = ["role", "device"]
a = d.iloc[:4800]
prep = ColumnTransformer([
    ("num", StandardScaler(), num),
    ("cat", Pipeline([
        ("fill", SimpleImputer(strategy="constant", fill_value="missing")),
        ("encode", OneHotEncoder(handle_unknown="ignore", sparse_output=False))
    ]), cat)
]).set_output(transform="pandas")
pipe = Pipeline([("prep", prep), ("model", LogisticRegression())])
pipe.fit(a[num + cat], a.no_show)
new = d.iloc[4800:4802][num + cat].copy()
new.loc[4800, "device"] = "scanner"
z = pipe.named_steps["prep"].transform(new)
print(z.columns.tolist())
print(z.filter(like="device").sum(axis=1).tolist())
print(pipe.predict_proba(new)[:, 1].round(3))`, `['num__lead_days', 'num__group_size', 'cat__role_lecturer', 'cat__role_staff', 'cat__role_student', 'cat__device_3d_printer', 'cat__device_laser', 'cat__device_microscope', 'cat__device_missing', 'cat__device_workstation']
[0.0, 1.0]
[0.181 0.293]`, "python"),
    p("The two lists select columns and <code>iloc</code> takes the first 4,800 bookings. In the text branch, <code>SimpleImputer</code> supplies a constant replacement and <code>OneHotEncoder</code> learns the names and builds the boxes. We request pandas output to inspect column names. That requires <code>sparse_output=False</code> so the encoder gives us a dense table that includes all the zeros.",
      "Hai danh sách đầu chọn cột, còn <code>iloc</code> lấy 4.800 lượt đầu. Trong nhánh chữ, <code>SimpleImputer</code> điền một giá trị cố định rồi <code>OneHotEncoder</code> học danh sách tên và tạo các ô. Ta yêu cầu đầu ra dạng bảng pandas để xem tên cột, nên phải đặt <code>sparse_output=False</code> để bộ mã hoá trả về bảng đầy đủ cả những số không."),
    p("After training, we copy two fresh bookings and change the first device to a scanner. The <code>named_steps</code> attribute lets us inspect preparation separately, and <code>filter</code> selects equipment columns for a row-wise count. We get ten columns: two numeric fields, three roles and five equipment boxes. The first booking has no equipment tick.",
      "Sau khi học, ta sao chép hai phiếu mới và đổi thiết bị trên phiếu đầu thành máy quét. <code>named_steps</code> cho phép nhìn riêng bước chuẩn bị, còn <code>filter</code> chọn các cột thiết bị để đếm dấu theo hàng. Kết quả có mười cột, gồm hai cột số, ba vai trò và năm ô thiết bị, trong đó phiếu đầu không có dấu thiết bị nào."),
    p("The final line sends raw bookings through the entire pipeline and selects the probability column for class 1, absence. The scores of 0.181 and 0.293 belong to different people, so they tell us little about what changing the device does. To isolate the model’s response to a device change, keep the other fields of a single booking fixed.",
      "Dòng cuối gửi phiếu gốc cho cả pipeline, lấy cột xác suất ứng với nhãn 1 là vắng. Hai số 0,181 và 0,293 thuộc hai người khác nhau, nên chưa thể nói máy quét làm giảm nguy cơ vắng. Để kiểm tra riêng việc đổi thiết bị, ta cần giữ nguyên các thông tin khác của cùng một phiếu."),
    h("When the equipment list grows",
      "Khi danh sách thiết bị dài ra"),
    p("With a thousand possible devices and one tick per booking, storing all thousand entries for every visitor takes memory. A sparse representation records positions and nonzero values. For a large vocabulary, you can keep the encoder’s default and drop the request for pandas output. Check the combined output type, since the numeric branch also affects whether the final table stays sparse.",
      "Nếu mỗi phiếu chỉ đánh dấu một trong 1.000 thiết bị, lưu đủ 1.000 ô cho từng phiếu sẽ tốn bộ nhớ. Kiểu lưu thưa chỉ ghi vị trí và giá trị khác không, nên khi làm việc với nhiều tên ta có thể giữ mặc định của bộ mã hoá và bỏ yêu cầu pandas. Trước khi đổi, hãy kiểm tra kiểu đầu ra của cả phép ghép vì nhánh số cũng góp phần quyết định bảng cuối có thưa hay không."),
    p("During a code review someone may ask whether a pipeline prevents every kind of data leakage. Suppose a colleague calculates absence rates by role across the entire ledger and adds the result as a numeric feature. A pipeline will happily accept that column if instructed to do so. Check where every input came from before letting the pipeline learn its references and category lists.",
      "Trong một lần duyệt mã, bạn có thể gặp câu hỏi liệu pipeline có tự ngăn mọi lỗi lộ dữ liệu hay không. Nếu ai đó tính tỷ lệ vắng của từng vai trò trên cả sổ rồi đưa cột ấy vào bảng đầu vào, pipeline vẫn nhận nó như một cột số bình thường nếu được yêu cầu. Vì thế ta kiểm tra nguồn từng cột trước, rồi mới giao việc học mốc và danh sách tên cho pipeline."),
    p("To test the column mapping, submit the same two bookings with their named columns in a different order. Our selectors use names, so the predictions should stay the same. Reverse the order of the rows instead and the two probabilities should trade places.",
      "Để kiểm thử việc ghép cột, hãy gửi lại đúng hai phiếu nhưng đảo thứ tự các cột có tên. Trong ví dụ này bộ chọn dùng tên nên dự đoán phải giữ nguyên, còn nếu đảo thứ tự hai hàng thì hai xác suất cũng phải đổi chỗ theo."),
    p("Follow the line from one device type to four to see how the table grows. We keep two numeric columns, three roles and one box for missing equipment throughout.",
      "Để thấy số ô tăng nhanh thế nào, nhìn đường đi từ một tới bốn loại thiết bị trong hình. Ta giữ nguyên hai cột số, ba vai trò và một ô dành cho trường hợp thiếu thiết bị."),
    hinh({x:[0,5],y:[0,12],truc:["devices","thiết bị","columns","số cột"],ve:[{gay:[[1,7],[2,8],[3,9],[4,10]]},{diem:[[1,7],[2,8],[3,9],[4,10]],chu:["width","độ rộng"]}]},"Each additional device type adds a column.","Mỗi loại thiết bị mới thêm một cột."),
    p("With four types we’re back to the ten columns in the printout. This line describes separate training runs with different vocabularies. During prediction alone, the new scanner leaves the width unchanged.",
      "Với bốn loại, ta trở lại đúng mười cột như bản in. Đường này mô tả các lần học lại với danh sách khác nhau, vì khi chỉ dự đoán thì máy quét mới vẫn không làm bảng rộng thêm."),
    loi("A team generates columns independently for every batch, assuming the same function will always produce the same table. A batch containing only students loses two role columns and breaks the expected layout. The pipeline preserves the learned vocabulary, and operations staff can count unfamiliar names to decide when that vocabulary needs review.",
      "Có đội tạo cột bằng tay trên từng đợt vì nghĩ cùng một hàm thì sẽ ra cùng một bảng. Khi đợt mới chỉ có sinh viên, hai cột vai trò còn lại biến mất và mô hình nhận sai cấu trúc. Pipeline giữ danh sách cột đã học, còn đội vận hành có thể đếm tên lạ để biết lúc nào cần xem lại danh sách ấy."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Rebuild the pipeline using only lead time and role. Keep the encoder’s default storage format and retrieve feature names from the preparation step.", "Dựng lại pipeline chỉ dùng số ngày đặt trước và vai trò. Để bộ mã hoá giữ cách lưu mặc định rồi lấy tên cột bằng phương thức của bước chuẩn bị."], ["Create two visitor bookings made one and fifteen days ahead. Compare absence probabilities and explain how the model can respond despite both roles being unfamiliar.", "Tạo hai phiếu khách vãng lai đặt trước một và mười lăm ngày. So sánh xác suất vắng và giải thích vì sao máy vẫn trả lời được khi cả hai vai trò đều lạ."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("bookings.csv")
a = d.iloc[:4800]
prep = ColumnTransformer([
    ("num", StandardScaler(), ["lead_days"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["role"])
])
pipe = make_pipeline(prep, LogisticRegression())
pipe.fit(a[["lead_days", "role"]], a.no_show)
new = pd.DataFrame({"lead_days": [1, 15], "role": ["visitor", "visitor"]})
print(pipe[0].get_feature_names_out().tolist())
print(pipe.predict_proba(new)[:, 1].round(3))`, `['num__lead_days', 'cat__role_lecturer', 'cat__role_staff', 'cat__role_student']
[0.19  0.347]`, "python"),
    p("The <code>make_pipeline</code> helper names the steps automatically, so index 0 retrieves the first step. Both bookings have three zero role entries. Their lead times differ, giving probabilities of 0.190 and 0.347. This illustrates how the fitted model responds to lead time for this particular pair.",
      "Hàm <code>make_pipeline</code> tự đặt tên bước nên ta lấy bước đầu bằng chỉ số 0. Cả hai phiếu đều có ba ô vai trò bằng không, nhưng cột số ngày khác nhau nên xác suất lần lượt là 0,190 và 0,347. Đây là phản ứng của mô hình với thời gian đặt trước trong ví dụ này."),
  ],
  tuKiem: [
    [["Why avoid numbering roles from one to three?", "Vì sao không đánh số vai trò từ một tới ba?"],
      ["Numeric codes impose distances the desk never specified. Separate boxes allow the model to learn a distinct contribution for each name.", "Mã số tạo ra khoảng cách mà quầy chưa hề quy định. Mỗi vai trò một ô giúp mô hình học tác động riêng của từng tên."]],
    [["Do a scanner and a blank get the same encoding?", "Máy quét và ô trống có cùng cách ghi không?"],
      ["The unfamiliar scanner gets all zeros under our ignore policy. A blank becomes a known category and gets a tick in its own column.", "Máy quét mới có cả dãy bằng không vì ta bỏ qua tên lạ. Ô trống được điền bằng tên đã học nên có một dấu ở cột riêng."]],
    [["Why use two pipelines?", "Vì sao cần hai pipeline?"],
      ["The text branch fills blanks before encoding. The outer chain connects all preparation to the model, coordinating a different sequence of steps.", "Nhánh chữ cần điền rồi mới mã hoá, còn chuỗi ngoài nối toàn bộ phần chuẩn bị với mô hình. Hai chuỗi giải quyết hai thứ tự khác nhau."]],
    [["What matters when switching to pandas output?", "Đổi đầu ra sang pandas cần chú ý gì?"],
      ["The encoder must produce dense output, so disable sparse output. For a large vocabulary, estimate the memory requirement first.", "Bộ mã hoá cần trả về bảng đầy đủ nên ta tắt đầu ra thưa. Với nhiều tên, hãy tính lượng bộ nhớ trước khi làm vậy."]],
  ],
  phongVan: [
    [["How would you handle a newly introduced device?", "Anh xử lý thiết bị mới thế nào?"],
      ["“I’d let the pipeline ignore unfamiliar names so the desk can still get an answer. I’d track their frequency because a growing number might mean the model is missing important information.”", "“Tôi cho pipeline bỏ qua tên lạ để quầy vẫn nhận được câu trả lời. Tôi cũng theo dõi số lượt như vậy vì khi chúng tăng nhiều, mô hình có thể đang bỏ sót thông tin quan trọng.”"]],
    [["How would you pass sample weights into a pipeline?", "Anh truyền trọng số mẫu vào pipeline ra sao?"],
      ["“With default parameter routing and a final step called model, I’d pass <code>model__sample_weight</code> to fit. I’d check that the estimator accepts weights and that each weight matches the correct booking.”", "“Với cách chuyển tham số mặc định và bước cuối tên model, tôi dùng <code>model__sample_weight</code> khi gọi fit. Tôi sẽ kiểm tra bước đó có nhận trọng số và dãy trọng số có đi đúng thứ tự phiếu hay không.”"]],
  ],
  tiep: link("machine-learning", "ml-5-4-data-leakage", "5.4 — Data leakage: the mistake that inflates every metric", "5.4 — Rò rỉ dữ liệu: lỗi làm mọi chỉ số bị thổi phồng"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-11-1-feature-engineering", "11.1 — Feature engineering techniques", "11.1 — Kỹ thuật feature engineering"), link("machine-learning", "ml-7-1-logistic-regression", "7.1 — Logistic regression", "7.1 — Hồi quy logistic")],
});
