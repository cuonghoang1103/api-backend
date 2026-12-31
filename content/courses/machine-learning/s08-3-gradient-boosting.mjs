import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow’s forest gave each tree its own sample of the ledger and averaged their opinions. A colleague wonders whether a second tree could help more if it knew where the first had fallen short. We’ll try that sequential approach on room usage first, then move to absence prediction to see why the next tree needs more than a right-or-wrong flag.", "Ở LabFlow, rừng cây đã cho mỗi cây một bản sổ riêng rồi lấy trung bình các ý kiến. Một đồng đội hỏi nếu cây thứ hai được xem cây thứ nhất đoán hụt ở đâu, nó có thể giúp được nhiều hơn không. Ta sẽ thử cách học nối tiếp ấy trên số phút dùng phòng trước, rồi chuyển sang bài toán vắng mặt để hiểu vì sao cây sau cần biết nhiều hơn 1 dấu đúng hay sai."],
  noiDung: [
    h("A prediction can be revised more than once",
      "Một dự đoán có thể được sửa nhiều lần"),
    p("Suppose four groups use the room for 40, 50, 70 and 80 minutes. Knowing nothing else about them, we start with the average of 60 minutes. Subtracting each prediction from the observation gives minus 20, minus 10, plus 10 and plus 20 minutes. These differences are called residuals.",
      "Giả sử 4 nhóm dùng phòng lần lượt 40, 50, 70 và 80 phút. Chưa biết gì về họ thì ta lấy trung bình 60 phút làm dự đoán ban đầu. Lấy số thật trừ số đoán, ta được lần lượt âm 20, âm 10, dương 10 và dương 20 phút. Những phần chênh lệch này gọi là phần dư."),
    p("The first two groups booked one hour and the other two booked two hours. A tree asking only whether the booking exceeds one hour learns an average correction for each group. The first pair’s residuals average minus 15 and the second pair’s average plus 15. Applying half of each correction gives new predictions of 52.5 and 67.5 minutes.",
      "Hai nhóm đầu đặt 1 giờ, hai nhóm sau đặt 2 giờ. Một cây chỉ hỏi thời lượng đặt có quá 1 giờ không sẽ học cách sửa trung bình cho từng nhóm. Với nhóm đầu, trung bình hai phần dư là âm 15, còn với nhóm sau là dương 15. Nếu chỉ lấy 1/2 mức sửa, ta sẽ có hai dự đoán mới là 52,5 và 67,5 phút."),
    p("Follow the lines from the common starting value of 60 to the two revised predictions. The four orange dots are observations. The remaining distances show what work the next tree has to do.",
      "Nhìn các đoạn thẳng đi từ mốc 60 tới 2 mức mới. 4 chấm màu cam là thời gian thật, nên khoảng cách còn lại cho biết cây tiếp theo sẽ có việc gì để làm."),
    hinh({x:[0,5],y:[30,90],truc:["booking","phiếu","minutes","phút"],ve:[{doan:[[0,60],[5,60]],net:"dut",chu:["start","ban đầu"]},{diem:[[1,40],[2,50],[3,70],[4,80]],mau:"cam",chu:["actual","thật"]},{diem:[[1,52.5],[2,52.5],[3,67.5],[4,67.5]],chu:["revised","đã sửa"]},...[1,2,3,4].map(i=>({mui:[[i,60],[i,i<=2?52.5:67.5]]}))]},"The first tree moves both groups halfway toward their averages.","Cây đầu đưa hai nhóm đi nửa đường tới trung bình của mỗi nhóm."),
    p("The first booking now has a residual of minus 12.5, while the last has plus 12.5. The next tree learns from the new residuals of all four bookings. If it asks the same question, the average correction is now half as large. It might instead find a different question, such as whether the group has more than three members.",
      "Với phiếu đầu, phần dư mới là âm 12,5, còn phiếu cuối là dương 12,5. Cây kế tiếp học từ phần dư mới của cả 4 phiếu, nên nếu nó vẫn hỏi cùng câu thì mức sửa trung bình đã nhỏ đi 1/2. Cũng có thể nó tìm ra câu hỏi khác, chẳng hạn nhóm có hơn ba người hay không."),
    h("Which direction reduces the error?",
      "Hướng nào làm lỗi giảm?"),
    p("We need a way to score how bad each prediction is, called a loss function. For the first visit of 40 minutes, predicting 60 gives a squared error of 400. Lower the prediction to 50 and the error falls to 100. Look at the curve below. On its right-hand side, moving left takes us downhill.",
      "Ta cần một cách chấm cho máy biết mỗi dự đoán đang tệ đến đâu, gọi là hàm mất mát. Với phiếu đầu dùng 40 phút, đoán 60 thì bình phương lỗi là 400, giảm dự đoán xuống 50 thì lỗi còn 100. Nhìn đường cong bên dưới, bạn sẽ thấy ở phía bên phải, đi sang trái là đi xuống dốc."),
    hinh({x:[20,65],y:[0,700],truc:["prediction","dự đoán","squared error","lỗi bình phương"],ve:[{ham:x=>(x-40)**2,chu:["loss","mất mát"]},{diem:[[40,0],[50,100],[60,400]],mau:"cam"},{mui:[[60,400],[50,100]],mau:"la",chu:["downhill","xuống dốc"]}]},"Moving from 60 to 50 lowers squared error from 400 to 100.","Từ 60 xuống 50, lỗi bình phương giảm từ 400 xuống 100."),
    p("Put your finger on the point at 60. Move right and the curve rises. Go back toward 40 and it falls. The local slope tells us how fast the loss rises, so to reduce it we move in the opposite direction. Collect the four slopes for the four bookings into a list called the gradient. Reverse each sign to get the negative gradient. Gradient boosting asks the next tree to fit that list so it learns which way to adjust the predictions.",
      "Hãy đặt ngón tay lên chấm 60. Nếu nhích sang phải, bạn thấy đường đi lên, còn nếu lùi về phía 40 thì đường đi xuống. Độ dốc tại chỗ cho ta biết lỗi tăng nhanh tới đâu, nên muốn giảm lỗi ta đi ngược chiều dốc. Với 4 phiếu, ta gom 4 độ dốc thành một danh sách gọi là gradient, rồi đổi dấu từng số để có gradient âm. Gradient boosting cho cây sau học danh sách đã đổi dấu ấy để biết cần sửa dự đoán theo hướng nào."),
    p("If we use half the squared error as our loss, the first slip calls for a correction of −20, exactly the residual 40 − 60. What happens when we predict absences? Suppose both visitors attend, giving them absence labels of 0, but the model assigns probabilities of 0.1 and 0.4. Both labels are correct at a cutoff of 0.5. The next tree still receives 0 − 0.1 = −0.1 and 0 − 0.4 = −0.4 as targets. Its output helps lower the internal risk score, which the model then converts into a new probability.",
      "Nếu lấy 1/2 bình phương lỗi làm mức phạt, ở phiếu đầu ta phải sửa theo hướng −20, đúng bằng phần dư 40 − 60. Nhưng nếu đang đoán khách vắng thì sửa thế nào? Giả sử hai khách đều tới, tức nhãn vắng của cả hai là 0, mà máy cho xác suất vắng 0,1 và 0,4. Dù cả hai đều đúng nhãn ở mốc 0,5, cây sau vẫn nhận 0 − 0,1 = −0,1 và 0 − 0,4 = −0,4 để học. Máy dùng kết quả của cây để hạ điểm rủi ro bên trong rồi mới đổi điểm ấy thành xác suất mới."),
    h("Watching each stage on the LabFlow ledger",
      "Xem từng chặng trên sổ LabFlow"),
    p("Using the dataset from lesson 0.1, we keep the six features from the forest lesson. The <code>edge</code> flag marks early or late hours, <code>lecturer</code> identifies lecturers and <code>history</code> divides previous absences by previous bookings plus two. We score with AUC, which measures how often absences rank above arrivals, giving half credit for ties.",
      "Với bộ dữ liệu ở bài 0.1, ta dùng 6 cột như bài rừng cây. Dấu <code>edge</code> ghi giờ đầu hoặc cuối ngày, dấu <code>lecturer</code> ghi vai trò giảng viên, còn <code>history</code> lấy số lần vắng chia cho số lượt trước cộng 2. Ta chấm bằng AUC, tức khả năng xếp lượt vắng cao hơn lượt tới, tính nửa điểm khi bằng nhau."),
    chay(`import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, roc_auc_score

d = pd.read_csv("bookings.csv")
d["edge"] = d.start_hour.isin([7, 19]).astype(int)
d["lecturer"] = d.role.eq("lecturer").astype(int)
d["history"] = d.past_no_shows / (d.past_bookings + 2)
cols = ["lead_days", "reminder", "group_size", "edge", "lecturer", "history"]
X, y = d[cols], d.no_show
a, b = X.iloc[:4800], X.iloc[4800:]
u, v = y.iloc[:4800], y.iloc[4800:]
m = GradientBoostingClassifier(n_estimators=80, learning_rate=0.05, max_depth=2, random_state=42)
m.fit(a, u)
for k, p in enumerate(m.staged_predict_proba(b), 1):
    if k in (1, 10, 40, 80):
        print(k, round(roc_auc_score(v, p[:, 1]), 3))
z = d.dropna(subset=["minutes_used"])
train, test = z[z.booking_id <= 4800], z[z.booking_id > 4800]
names = ["minutes_booked", "group_size"]
reg = GradientBoostingRegressor(max_depth=2, random_state=42)
reg.fit(train[names], train.minutes_used)
print(round(mean_absolute_error(test.minutes_used, reg.predict(test[names])), 3))`, `1 0.607
10 0.64
40 0.668
80 0.671
9.489`, "python"),
    p("After creating the six features and splitting at booking 4,800, we specify 80 trees with depth at most 2. The <code>learning_rate</code> of 0.05 applies just 5% of each correction. One call to <code>fit</code> trains the sequence, and <code>staged_predict_proba</code> lets us inspect each stage on b without refitting. We print four checkpoints from 0.607 to 0.671. The final 40 trees add only 0.003. To choose the tree count, inspect these checkpoints on validation data within training, since we’ve already opened the test set here.",
      "Sau khi tạo 6 cột và chia sổ ở lượt 4.800, ta đặt 80 cây, mỗi cây sâu tối đa hai tầng. Mức học <code>learning_rate</code> bằng 0,05 nghĩa là mỗi bước chỉ lấy 5% mức sửa. Dòng <code>fit</code> học cả chuỗi, còn <code>staged_predict_proba</code> cho ta xem từng chặng trên b mà không phải học lại. Vòng lặp chỉ in 4 mốc, từ 0,607 tới 0,671, trong đó 40 cây cuối chỉ thêm 0,003. Nếu cần chọn số cây, hãy xem các mốc ấy trên phần xác nhận trong sổ học, vì ở đây ta đã mở tập kiểm tra."),
    p("For usage time, we remove absences and split by booking ID to keep the same boundary. <code>GradientBoostingRegressor</code> learns from duration and group size. The last line gives a mean absolute error of 9.489 minutes for attendees. Remember the 9.498 minutes from linear regression in lesson 6.2? The entire sequence of trees saves about half a second per booking. I’d run the simple model first to see whether training more trees is worth the effort.",
      "Đến phần đoán số phút dùng, ta bỏ khách vắng rồi chia theo mã lượt để giữ nguyên mốc. <code>GradientBoostingRegressor</code> học từ thời lượng đặt và cỡ nhóm, sau đó dòng cuối tính độ lệch tuyệt đối trung bình trên khách tới, được 9,489 phút. Bạn còn nhớ hồi quy tuyến tính ở bài 6.2 sai 9,498 phút không? Cả chuỗi cây chỉ giúp giảm khoảng 1/2 giây mỗi lượt. Vì thế tôi sẽ chạy mô hình đơn giản trước để biết công sức dạy thêm cây có đáng hay không."),
    h("When the table still contains blanks",
      "Khi bảng còn ô trống"),
    p("Neither of the two estimators above accepts missing values. The <code>HistGradientBoostingClassifier</code> variant groups numeric values into bins before finding split points, handles missing entries and recognizes columns of dtype <code>category</code>. With 4,800 training bookings, automatic early stopping stays off because the default activates it above 10,000 samples.",
      "Hai lớp vừa dùng không nhận giá trị thiếu. Biến thể <code>HistGradientBoostingClassifier</code> gom giá trị số vào các khoảng trước khi tìm mốc chia, nhận ô trống và tự nhận cột kiểu <code>category</code>. Với 4.800 lượt học, chế độ dừng sớm tự động không bật vì mặc định chỉ bật khi có hơn 10.000 mẫu."),
    p("If LabFlow’s ledger grows large enough to make training slow, the team could try XGBoost or LightGBM and compare time, memory and scores on the same data. Both use boosting. Before switching from scikit-learn, consult each project’s documentation for categorical inputs and parameter settings. Neither library is installed in the lab, so this is a reading note.",
      "Nếu bảng của LabFlow lớn tới mức mỗi lần học phải đợi lâu, đội có thể thử XGBoost hoặc LightGBM rồi đo thời gian, bộ nhớ và điểm trên cùng dữ liệu. Cả hai đều dùng boosting, nhưng khi chuyển từ scikit-learn sang, ta cần mở tài liệu gốc của từng thư viện để xem cách khai báo cột chữ và tham số. Phòng lab thiếu cả hai nên đoạn này chỉ để đọc."),
    p("A detail that often gets lost in comparisons is the waiting time between stages. Imagine the team has four idle machines and needs to train four trees. For a forest we can assign one tree to each machine once the samples are ready. For boosting, the second machine needs the updated predictions from the first tree before it knows which direction to learn.",
      "Có 1 điểm dễ bỏ qua khi so hai cách gộp cây là thời gian chờ giữa các bước. Giả sử đội có 4 máy cùng rảnh và cần dạy 4 cây. Với rừng, ta có thể giao mỗi máy một cây ngay khi đã chuẩn bị xong các mẫu. Với boosting, máy thứ 2 cần đợi dự đoán cập nhật từ cây thứ nhất trước khi biết phải học hướng nào."),
    p("That dependency still leaves plenty of work that can happen in parallel. While searching for a split within a single tree, a program can process several features or chunks of the table simultaneously. When timing experiments, record the tree count, depth and allocation of computing resources. Two runs can differ simply because the work was distributed differently.",
      "Điều đó không có nghĩa là toàn bộ công việc của boosting phải chạy lần lượt từng phép tính. Trong lúc tìm câu hỏi cho một cây, chương trình có thể xử lý nhiều cột hoặc nhiều phần của bảng cùng lúc. Khi đo thời gian, hãy ghi cả số cây, độ sâu và cách chia việc, vì hai lần chạy có thể khác nhau chỉ do cách dùng tài nguyên."),
    loi("Someone passes only misclassified bookings to the next tree, assuming its job is to fix mistakes. That discards correct labels with poorly estimated probabilities and changes the distribution of examples. Let the algorithm calculate corrections across the training sample.",
      "Có người chỉ đưa những phiếu đoán sai cho cây sau vì nghĩ cây ấy chịu trách nhiệm sửa lỗi. Làm vậy bỏ mất các phiếu đoán đúng nhãn nhưng xác suất còn lệch, đồng thời đổi cả phân bố dữ liệu. Hãy để thuật toán tính hướng sửa trên toàn bộ mẫu học."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Try histogram boosting with lead time, reminder choice, role and device. Keep the missing entries, convert the two text fields to categorical dtype and train for forty iterations.", "Thử biến thể chia khoảng trên số ngày đặt trước, lựa chọn nhắc lịch, vai trò và thiết bị. Giữ nguyên ô trống, đổi hai cột chữ sang kiểu phân loại rồi học 40 vòng."], ["Print the number of blanks, completed iterations and AUC. Explain why this experiment cannot establish that the variant is worse.", "In số ô trống, số vòng đã học và AUC. Nêu lý do chưa thể kết luận biến thể này kém hơn bản đầu."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score

d = pd.read_csv("bookings.csv")
X = d[["lead_days", "reminder", "role", "device"]].copy()
for col in ["role", "device"]:
    X[col] = X[col].astype("category")
m = HistGradientBoostingClassifier(max_iter=40, max_leaf_nodes=7, random_state=42)
m.fit(X.iloc[:4800], d.no_show.iloc[:4800])
p = m.predict_proba(X.iloc[4800:])[:, 1]
print(X.device.isna().sum(), m.n_iter_)
print(round(roc_auc_score(d.no_show.iloc[4800:], p), 3))`, `245 40
0.648`, "python"),
    p("After selecting four columns, the loop uses <code>astype</code> to turn role and device into categorical inputs. We limit each tree to seven leaves, fit on the first 4,800 bookings and retrieve absence probabilities for the rest. The first output shows 245 missing devices across the ledger and all 40 iterations completed. AUC reaches 0.648, but we changed both the input columns and the iteration count, so we cannot attribute the difference to binning alone.",
      "Sau khi lấy 4 cột, vòng lặp dùng <code>astype</code> đổi vai trò và thiết bị sang kiểu <code>category</code> để máy nhận ra từng nhóm. Ta giới hạn mỗi cây ở 7 lá, học trên 4.800 lượt đầu rồi lấy xác suất vắng ở phần sau. Dòng in đầu cho biết cả sổ có 245 ô thiết bị trống và máy đã học đủ 40 vòng. AUC đạt 0,648, nhưng vì ta đã đổi cả số vòng lẫn cột đầu vào, chưa thể quy chênh lệch cho cách chia khoảng."),
  ],
  tuKiem: [
    [["What does the next tree learn under squared error?", "Cây sau học gì khi dùng lỗi bình phương?"],
      ["It learns the difference between observations and current predictions. Those differences must be recomputed after each update.", "Nó học phần chênh giữa số thật và dự đoán hiện tại. Khi dự đoán đổi, phần chênh cũng phải tính lại."]],
    [["Why include correctly classified bookings?", "Vì sao cần cả phiếu đoán đúng?"],
      ["A correct label can still come with a poor probability estimate. The loss also reflects how confident the prediction is.", "Đúng nhãn vẫn có thể đi kèm xác suất chưa tốt. Mất mát còn đo mức độ tự tin của dự đoán."]],
    [["What does reducing the learning rate do?", "Giảm mức học có tác dụng gì?"],
      ["Each tree changes the prediction less. More rounds may be needed to achieve a similar improvement.", "Mỗi cây sẽ thay đổi dự đoán ít hơn. Ta có thể cần nhiều vòng hơn để đạt cùng mức cải thiện."]],
    [["Why avoid choosing the tree count on test data?", "Vì sao không chọn số cây theo tập kiểm tra?"],
      ["That lets test answers influence model selection. The final score can become optimistic because it already guided a decision.", "Làm vậy cho phép đáp án kiểm tra tham gia chọn mô hình. Điểm cuối dễ lạc quan vì đã được dùng để ra quyết định."]],
  ],
  phongVan: [
    [["How would you distinguish a forest from boosting?", "Anh phân biệt rừng và boosting thế nào?"],
      ["“I’d train forest trees separately and average their outputs. In boosting, each new tree needs the current prediction from the whole sequence to learn the next correction.”", "“Tôi cho các cây trong rừng học riêng rồi lấy trung bình. Với boosting, cây mới phải biết dự đoán hiện tại của cả chuỗi để học hướng điều chỉnh tiếp theo.”"]],
    [["How would you choose the number of boosting rounds?", "Anh chọn số vòng học ra sao?"],
      ["“I’d monitor validation performance by stage and weigh each improvement against extra prediction work. I’d settle on the iteration count before evaluating the final holdout.”", "“Tôi theo dõi điểm xác nhận qua từng chặng và xem mức cải thiện có đáng với thời gian xử lý tăng thêm hay không. Tôi chốt số vòng trước khi chấm trên tập cuối.”"]],
  ],
  tiep: link("machine-learning", "ml-8-4-so-sanh-mo-hinh", "8.4 — Comparing models fairly", "8.4 — So sánh các mô hình một cách công bằng"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("math-for-ml", "math-ml-6-1-dao-ham-rieng", "6.1 — Partial derivatives and the gradient vector", "6.1 — Đạo hàm riêng và vector gradient"), link("machine-learning", "ml-10-3-hyperparameter", "10.3 — Hyperparameter tuning", "10.3 — Tinh chỉnh siêu tham số")],
});
