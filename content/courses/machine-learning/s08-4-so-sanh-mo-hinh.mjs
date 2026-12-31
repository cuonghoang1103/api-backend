import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow has enough staff to make reminder calls for 100 bookings. Three teammates submit different lists, each with a score to defend their choice. We’ll agree on an evaluation procedure, run all three models on the same ledger and write a decision the manager can understand even when scores differ by just a few thousandths.", "Quầy LabFlow có đủ người gọi nhắc cho 100 lượt đặt. Ba đồng đội gửi ba danh sách, ai cũng có một con số để chứng minh danh sách mình tốt nhất. Ta sẽ thống nhất cách chấm, chạy ba mô hình trên đúng cùng một sổ và viết quyết định mà người quản lý có thể hiểu ngay cả khi các điểm chỉ cách nhau vài phần nghìn."],
  noiDung: [
    h("Whom should the desk call?",
      "Quầy muốn gọi cho ai?"),
    p("Imagine five bookings with two actual absences. Always predicting attendance gets three right, or 60%, but gives the receptionist no reason to prioritize one visitor over another. Accuracy is the fraction of correct decisions. It’s useful when every correct decision has the same value. Here we need an ordering to allocate a limited number of calls.",
      "Giả sử có năm phiếu, hai người thực sự vắng. Nếu cứ nói ai cũng tới, ta đoán đúng ba lượt, tức 60%, nhưng chẳng có lý do gì để ưu tiên người này hơn người kia. Tỷ lệ đoán đúng gọi là accuracy, có ích khi mọi quyết định đúng đều đáng giá như nhau. Còn ở đây ta cần một thứ tự để dùng hết số cuộc gọi có hạn."),
    p("Suppose the two absences receive scores of 0.8 and 0.3, while the arrivals receive 0.6, 0.2 and 0.1. Read the five points from left to right, from highest to lowest score. The two points in the upper row represent actual absences.",
      "Giả sử máy cho hai người vắng điểm 0,8 và 0,3, còn ba người tới được 0,6, 0,2 và 0,1. Hãy nhìn năm chấm theo chiều từ trái sang phải, tức từ điểm cao xuống thấp. Hai chấm ở hàng trên là những lượt thực sự vắng."),
    hinh({x:[0,6],y:[-.5,1.6],truc:["rank","thứ hạng","absence","vắng"],ve:[{diem:[[1,1],[3,1]],mau:"cam",chu:["absent","vắng"]},{diem:[[2,0],[4,0],[5,0]],chu:["present","đến"]},{doan:[[2.5,-.5],[2.5,1.6]],net:"dut",chu:["two calls","hai cuộc"]}]},"The first two calls cover one of the two absences.","Hai cuộc gọi đầu bao phủ một trong hai lượt vắng."),
    p("The first absence ranks ahead of all three arrivals. The second ranks ahead of two. That gives five correct pairs out of six, or about 0.833. This measure is AUC, with half credit for tied pairs. Yet if the desk can make only two calls, the list reaches just one of the two absences.",
      "Người vắng đầu tiên đứng trước cả ba người tới, còn người vắng thứ hai đứng trước hai người tới. Ta xếp đúng năm trong sáu cặp, được khoảng 0,833. Cách chấm này gọi là AUC, trong đó cặp bằng điểm được tính một nửa. Nếu quầy chỉ gọi hai cuộc, danh sách vẫn chỉ tìm được một trong hai người vắng."),
    p("Swap the second absence with the arrival in second place and the desk reaches both absences. One small change near the top can matter more to the receptionist than many changes near the bottom. We’ll report both AUC for the overall ranking and the number of absences among the first 100 bookings.",
      "Đổi chỗ người vắng thứ hai với người tới ở vị trí thứ hai thì quầy tìm được cả hai lượt vắng. Thay đổi nhỏ ở đầu danh sách có thể đáng giá với quầy hơn nhiều thay đổi ở cuối. Bởi vậy ta sẽ báo cả AUC cho toàn bộ thứ tự lẫn số lượt vắng trong 100 phiếu đầu."),
    h("One exam for all three teams",
      "Ba đội dùng chung một đề"),
    p("With the dataset from the setup lesson (0.3 in study order, 0.1 in the course menu), reserve the first 4,800 bookings for training and the last 1,200 for evaluation. Each team gets the same six features, absence labels and row order. Anyone tuning a model uses a portion of the first 4,800 bookings for validation and settles on a procedure before opening the final portion.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), ta giữ 4.800 lượt đầu để học và 1.200 lượt sau để chấm. Mỗi đội nhận cùng sáu cột, cùng nhãn vắng và cùng thứ tự dòng. Đội nào muốn chỉnh tham số thì dùng một phần trong 4.800 lượt đầu để xác nhận, chốt cách làm rồi mới mở phần cuối."),
    p("Start with logistic regression, which adds contributions from the inputs and converts the result into an absence probability. The second contender is a random forest that averages probabilities from separately trained trees. The third uses boosting, where each new tree learns how to adjust current predictions. All three must beat the always-attend rule before we can claim an improvement in accuracy.",
      "Ta bắt đầu với hồi quy logistic, mô hình cộng điểm từ các cột rồi đổi thành xác suất vắng. Đối thủ thứ hai là rừng ngẫu nhiên, lấy trung bình xác suất của nhiều cây học riêng. Đối thủ thứ ba dùng boosting, trong đó mỗi cây mới học hướng sửa dự đoán hiện tại. Cả ba đều phải vượt qua mốc đơn giản là đoán mọi người đều tới nếu muốn được khen về tỷ lệ đúng."),
    p("The first three features are lead time, reminder choice and group size. We flag bookings at seven in the morning or seven in the evening and identify lecturers. We divide previous absences by previous bookings plus two to temper extreme rates for customers with little history. These features are computed independently for each booking. Logistic regression’s scaling references must come from training data.",
      "Ba cột đầu là số ngày đặt trước, lựa chọn nhắc lịch và cỡ nhóm. Ta đánh dấu giờ 7 hoặc 19, đánh dấu vai trò giảng viên, rồi lấy số lần vắng trước đây chia cho số lượt trước cộng hai để có một tỷ lệ bớt cực đoan khi khách mới đặt vài lần. Các cột này được tính riêng trên từng phiếu, còn mốc chuẩn hoá của logistic phải học từ tập học."),
    chay(`import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score, accuracy_score

d = pd.read_csv("bookings.csv")
d["edge"] = d.start_hour.isin([7, 19]).astype(int)
d["lecturer"] = d.role.eq("lecturer").astype(int)
d["history"] = d.past_no_shows / (d.past_bookings + 2)
cols = ["lead_days", "reminder", "group_size", "edge", "lecturer", "history"]
X, y = d[cols], d.no_show
a, b = X.iloc[:4800], X.iloc[4800:]
u, v = y.iloc[:4800], y.iloc[4800:]
models = [
    ("logistic", make_pipeline(StandardScaler(), LogisticRegression())),
    ("forest", RandomForestClassifier(min_samples_leaf=20, random_state=42)),
    ("boost", GradientBoostingClassifier(n_estimators=80, learning_rate=0.05,
                                        max_depth=2, random_state=42))
]
print("always present", round(1 - v.mean(), 3))
for name, m in models:
    m.fit(a, u)
    p = m.predict_proba(b)[:, 1]
    top = pd.Series(p, index=b.index).nlargest(100).index
    print(name, round(roc_auc_score(v, p), 3),
          round(accuracy_score(v, m.predict(b)), 3), v.loc[top].sum())`, `always present 0.808
logistic 0.676 0.812 53
forest 0.675 0.807 49
boost 0.671 0.811 45`, "python"),
    p("The <code>models</code> list records each team’s name and configuration. Logistic regression gets a scaling step while both tree methods use the numeric inputs directly. The first print statement gives the attendance rate in the test portion. The loop fits each model on a and u and ranks the same table b using absence probabilities.",
      "Danh sách <code>models</code> giữ tên và cấu hình từng đội, trong đó logistic có thêm bước chuẩn hoá còn hai loại cây dùng trực tiếp các cột số. Dòng in đầu tính tỷ lệ khách tới trong phần kiểm tra. Vòng lặp dạy từng mô hình trên a và u, rồi lấy xác suất vắng của cùng bảng b để xếp hạng."),
    p("The <code>nlargest</code> call retrieves indices of the hundred highest scores, keeping the original order for ties. We use those indices to select the corresponding outcomes from v and sum the absence flags. Each output row reports AUC, accuracy and the count of absences near the top.",
      "Dòng <code>nlargest</code> lấy chỉ số của 100 điểm cao nhất, giữ thứ tự xuất hiện khi bằng điểm. Ta dùng các chỉ số ấy để lấy đáp án tương ứng trong v rồi cộng các dấu vắng. Mỗi dòng kết quả lần lượt ghi AUC, accuracy và số lượt vắng ở đầu danh sách."),
    h("What are a few thousandths worth?",
      "Chênh vài phần nghìn đáng giá bao nhiêu?"),
    p("Read the three AUC bars in order: logistic regression, forest and boosting. The vertical axis starts at zero so you can see how small the differences are relative to the full scale.",
      "Nhìn ba cột AUC theo thứ tự logistic, rừng và boosting. Trục đứng bắt đầu từ không để ta thấy độ lớn thật của khoảng cách giữa ba điểm so với toàn bộ thang đo."),
    hinh({x:[0,4],y:[0,1],truc:["model","mô hình","AUC","AUC"],ve:[{cot:[[1,.676]],chu:["logistic","logistic"]},{cot:[[2,.675]],mau:"cam",chu:["forest","rừng"]},{cot:[[3,.671]],mau:"la",chu:["boost","boost"]}]},"All three AUC scores lie between 0.671 and 0.676.","Cả ba điểm AUC nằm trong khoảng 0,671 tới 0,676."),
    p("The models are close in ranking ability, and their accuracies hover around the always-attend baseline of 0.808. Across the ledger, 18.73% of bookings are missed, so that simple rule gets roughly 81% right without training. The available signal is limited because the generator includes a personal tendency that the model sees only indirectly through booking history.",
      "Ba mô hình gần như ngang nhau về khả năng xếp hạng, còn accuracy cũng chỉ quanh mốc 0,808 của luật đoán tất cả đều tới. Trên cả sổ có 18,73% lượt vắng, nên luật ấy đã đúng khoảng 81% mà chẳng cần học. Tín hiệu để phân biệt từng khách có hạn, vì bộ sinh còn dùng thói quen riêng mà mô hình chỉ nhìn thấy gián tiếp qua lịch sử."),
    p("Now compare absences among the first hundred bookings. Logistic regression finds 53, the forest finds 49 and boosting finds 45. Would the same team lead if we evaluated a different period?",
      "Nhìn tiếp số lượt vắng trong 100 phiếu đầu. Lần này logistic tìm được 53 lượt, rừng tìm được 49 và boosting tìm được 45. Nếu ta đổi giai đoạn chấm, liệu đội đầu bảng có còn giữ được vị trí ấy không?"),
    hinh({x:[0,4],y:[0,100],truc:["model","mô hình","absences","lượt vắng"],ve:[{cot:[[1,53]],chu:["logistic","logistic"]},{cot:[[2,49]],mau:"cam",chu:["forest","rừng"]},{cot:[[3,45]],mau:"la",chu:["boost","boost"]}]},"The same call budget reaches different numbers of absences.","Cùng số cuộc gọi nhưng ba danh sách chứa số lượt vắng khác nhau."),
    p("I’d start with logistic regression because the team can inspect individual coefficients and each prediction takes relatively little work. Before expanding the service, I’d measure training time, single-booking latency and memory on the same machine with the same number of repetitions. Until we have measurements, we can discuss the computation itself, such as the forest’s need to traverse many trees per booking.",
      "Tôi sẽ chọn logistic làm bản đầu để đội dễ kiểm tra từng hệ số và ít phải tính toán khi nhận phiếu. Trước khi mở rộng, tôi sẽ đo thời gian học, thời gian xử lý một phiếu và bộ nhớ trên cùng máy, cùng số lần lặp. Chưa có số đo ấy thì ta chỉ có thể nói về độ phức tạp của cách tính, chẳng hạn rừng phải đi qua nhiều cây cho mỗi phiếu."),
    p("One detail of the hundred-call example deserves attention. We ranked all 1,200 bookings together for illustration, but reservations arrive over many days. If the desk can make ten calls each morning, reconstruct the list available on each morning, select ten bookings and total the outcomes across days. That tells us whether the model helps the shift that will actually use it.",
      "Còn một chi tiết trong ví dụ gọi 100 lượt. Ta đã xếp cả 1.200 phiếu cùng lúc để minh hoạ, trong khi ở quầy thật khách đặt rải rác qua nhiều ngày. Nếu nhân viên có mười cuộc gọi mỗi sáng, ta phải dựng lại danh sách có sẵn từng sáng, chọn mười phiếu rồi cộng kết quả qua các ngày. Làm vậy mới biết mô hình có giúp đúng ca trực hay không."),
    loi("A team treats the 53 absences on the list as 53 visits it can rescue, assuming a well-targeted call will bring someone in. The ledger tells us those visitors missed their bookings. The effect of calling requires a separate study. The linked lesson on statistical testing helps frame that question.",
      "Có đội coi 53 lượt vắng trong danh sách là 53 lượt có thể cứu được vì nghĩ gọi đúng người sẽ khiến họ tới. Sổ chỉ cho biết họ đã vắng, còn tác dụng của cuộc gọi cần một phép thử riêng. Bài liên quan về kiểm định giúp bạn đặt câu hỏi ấy rõ hơn."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Train on the first 3,600 bookings and validate on the next 1,200. Keep the six features and model settings fixed, then count absences in lists of 50, 100 and 200 bookings.", "Dùng 3.600 lượt đầu để học và 1.200 lượt kế để xác nhận. Giữ nguyên sáu cột và cấu hình, rồi đếm lượt vắng trong danh sách dài 50, 100 và 200 phiếu."], ["Compare the rankings with those from the final ledger and write a short note to the manager about how confident you are in the choice.", "So thứ tự các đội với sổ cuối và viết một đoạn ngắn cho quản lý về mức độ chắc chắn của lựa chọn."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score

d = pd.read_csv("bookings.csv")
d["edge"] = d.start_hour.isin([7, 19]).astype(int)
d["lecturer"] = d.role.eq("lecturer").astype(int)
d["history"] = d.past_no_shows / (d.past_bookings + 2)
cols = ["lead_days", "reminder", "group_size", "edge", "lecturer", "history"]
X, y = d[cols], d.no_show
a, b = X.iloc[:3600], X.iloc[3600:4800]
u, v = y.iloc[:3600], y.iloc[3600:4800]
models = [
    ("logistic", make_pipeline(StandardScaler(), LogisticRegression())),
    ("forest", RandomForestClassifier(min_samples_leaf=20, random_state=42)),
    ("boost", GradientBoostingClassifier(n_estimators=80, learning_rate=0.05,
                                        max_depth=2, random_state=42))
]
for name, m in models:
    m.fit(a, u)
    p = m.predict_proba(b)[:, 1]
    order = pd.Series(p, index=b.index).sort_values(ascending=False, kind="stable")
    print(name, round(roc_auc_score(v, p), 3))
    print([int(v.loc[order.index[:n]].sum()) for n in (50, 100, 200)])`, `logistic 0.684
[23, 35, 70]
forest 0.673
[19, 41, 68]
boost 0.674
[18, 42, 67]`, "python"),
    p("The stable sort preserves the original order for ties. The loop then takes successively longer prefixes of the same list. At 100 calls, boosting leads with 42 absences, followed by the forest with 41 and logistic regression with 35. At 200, logistic regression leads with 70. I’d report that the choice depends on both the period and the call budget, so we lack evidence of a consistent winner.",
      "Hàm sắp xếp giữ thứ tự gốc khi bằng điểm, rồi vòng lặp lấy từng đoạn đầu của cùng danh sách. Ở mốc 100, boosting dẫn với 42 lượt, rừng có 41 và logistic có 35. Tới mốc 200 thì logistic lại dẫn với 70. Tôi sẽ ghi rằng lựa chọn phụ thuộc cả giai đoạn lẫn số cuộc gọi, nên chưa có đủ bằng chứng để khẳng định một đội luôn thắng."),
  ],
  tuKiem: [
    [["Why use the same evaluation sample?", "Vì sao dùng cùng tập chấm?"],
      ["Each team should encounter the same easy and difficult bookings. Changing visitors could make the score difference a property of the exam itself.", "Mỗi đội cần gặp đúng những phiếu khó và dễ như nhau. Nếu đổi cả khách thì chênh lệch điểm có thể do đề khác nhau."]],
    [["Does higher AUC guarantee a better shortlist?", "AUC cao hơn có bảo đảm danh sách đầu tốt hơn không?"],
      ["AUC considers every pair while staff call only a small fraction. Rankings near the top can differ even with similar overall scores.", "AUC tính trên mọi cặp, còn quầy chỉ gọi một phần nhỏ. Thứ tự ở đầu có thể khác dù điểm chung gần bằng nhau."]],
    [["Why set the budget of 100 before evaluating?", "Vì sao chọn mốc 100 trước khi chấm?"],
      ["The number comes from staff capacity. Picking it after seeing results makes it easy to report the budget most favorable to your own model.", "Con số này đến từ năng lực của quầy. Chọn sau khi xem điểm dễ khiến ta báo đúng mốc có lợi cho đội mình."]],
    [["Can we conclude logistic regression is always best?", "Có thể kết luận logistic luôn tốt nhất không?"],
      ["No, the ranking already changed in validation. We have grounds for selecting a simple starting point for the current need.", "Không, vì thứ tự đã đổi ngay ở giai đoạn xác nhận. Ta chỉ có lý do chọn bản đơn giản cho nhu cầu hiện tại."]],
  ],
  phongVan: [
    [["Which model would you choose when AUC differs by just 0.005?", "Anh chọn mô hình nào khi AUC chỉ lệch 0,005?"],
      ["“I’d check how many absences fall within the call budget and how stable that is across periods. If the advantage remains unclear, I’d choose the easier model to operate and measure latency before deployment.”", "“Tôi xem số lượt vắng trong phạm vi quầy gọi được và kiểm tra độ ổn định qua các giai đoạn. Nếu lợi ích chưa rõ, tôi chọn bản dễ vận hành rồi đo thời gian xử lý trước khi triển khai.”"]],
    [["How would you report the effect of calling visitors?", "Anh báo cáo tác dụng của cuộc gọi thế nào?"],
      ["“I’d distinguish detected absences from preventable ones. To estimate how much calling helps, I’d need a suitable study comparing groups with and without calls.”", "“Tôi tách số lượt vắng được tìm thấy khỏi số lượt vắng có thể tránh. Muốn biết cuộc gọi giúp được bao nhiêu, tôi cần so các nhóm có và không có cuộc gọi theo một thiết kế phù hợp.”"]],
  ],
  tiep: link("machine-learning", "ml-9-1-unsupervised-vs-supervised", "9.1 — Unsupervised vs supervised learning", "9.1 — Học không giám sát so với học có giám sát"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-4-bao-cao-ket-qua", "10.4 — Reporting results honestly", "10.4 — Báo cáo kết quả trung thực"), link("statistics-data-science", "stats-ds-5-1-logic-kiem-dinh", "5.1 — The logic of a test: null hypothesis, test statistic, p-value", "5.1 — Logic của kiểm định: giả thuyết không, thống kê kiểm định, p-value")],
});
