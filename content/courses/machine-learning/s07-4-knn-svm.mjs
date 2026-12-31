import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["An experienced attendant opens a drawer and looks for past bookings that resemble a puzzling new request. A colleague would prefer a line on a chart so a glance settles which side a request falls on. Let’s try both approaches at LabFlow and see whose answer might change when we change units.",
      "Gặp một phiếu lạ, người trực lâu năm kéo ngăn bàn tìm vài phiếu giống nó nhất. Đồng nghiệp lại muốn kẻ một vạch để nhìn là biết phiếu mới thuộc bên nào. Ta sẽ thử cả hai cách ở LabFlow và tìm xem chỉ một lần đổi đơn vị có thể làm ai đổi ý."],
  noiDung: [
    h("A vote in the immediate neighbourhood",
      "Một cuộc bỏ phiếu quanh chỗ đang đứng"),
    p("Suppose the new booking is 2 days ahead for two people. Booking A was one day ahead for two people, B two days ahead for four and C five days ahead for two. A arrived while B and C stayed away. Taking only A’s advice leaves the booking alone, whereas listening to all three gives two votes for a call.",
      "Giả sử phiếu mới đặt trước 2 ngày cho hai người. Trong ngăn có phiếu A đặt trước 1 ngày cho hai người, phiếu B đặt trước 2 ngày cho 4 người và phiếu C đặt trước 5 ngày cho hai người. Nhóm A tới, còn B và C vắng. Nếu chỉ nghe A ta sẽ để yên, nghe cả ba thì hai phiếu muốn gọi."),
    p("This rule of finding the k closest examples and taking a majority vote is called <strong>k-nearest neighbors</strong>, or k-NN. The letter k is the number of neighbours allowed to vote, a choice made before prediction. With equal votes two misses out of three give a score of 2/3. Such a small local fraction offers little assurance about the next three bookings.",
      "Cách tìm k phiếu gần nhất rồi lấy đa số gọi là <strong>k-nearest neighbors</strong>, viết tắt k-NN. Chữ k là số hàng xóm được bỏ phiếu, do người làm chọn trước. Nếu mỗi phiếu có quyền bỏ một phiếu thì hai trên ba phiếu vắng cho điểm vắng 2/3. Đó là tỷ lệ trong nhóm nhỏ ấy, chưa đủ để hứa cứ ba ca tương tự sẽ vắng đúng 2."),
    p("For now give a day and a person one square each on graph paper. From the query it takes one horizontal square to reach A, two vertical squares to B and three horizontal squares to C. A trip three across and four up would measure five as the crow flies, the long side of a right triangle. Trace the three segments to verify the order.",
      "Tạm coi mỗi ngày và mỗi người đều dài một ô giấy. Từ phiếu mới đi ngang một ô gặp A, đi dọc hai ô gặp B, đi ngang ba ô gặp C. Nếu phải đi ngang 3 và dọc 4 thì đường chim bay dài 5, như cạnh huyền tam giác vuông. Nhìn ba đoạn dưới đây để kiểm lại thứ tự."),
    hinh({x:[0,6],y:[0,5],vuong:true,truc:['days','ngày','people','người'],ve:[...[[1,2],[2,4],[5,2]].map(pt=>({doan:[[2,2],pt],net:'dut'})),...[[1,2],[2,4],[5,2],[2,2]].map((pt,i)=>({diem:[pt],chu:'ABCQ'[i],mau:['xanh','cam','cam','tim'][i]}))]}, 'Q is closest to A. B and C vote the other way.', 'Q gần A nhất. B và C cùng bỏ phiếu ngược lại.'),
    p("That straight-line length is called <strong>Euclidean distance</strong>. Merely expressing days in hours puts A twenty-four squares away while B remains two away, making B the closest. Nobody changed their plans and yet the recommendation flipped. We need to decide what constitutes a meaningful step along each axis.",
      "Độ dài đường chim bay ấy gọi là <strong>khoảng cách Euclid</strong>. Chỉ đổi ngày thành giờ, A lập tức cách 24 ô trong khi B vẫn cách 2, người gần nhất bỗng thành B. Không ai đổi lịch mà máy lại đổi lời khuyên. Ta phải quyết định trước thế nào là một bước đi đáng kể trên từng trục."),
    p("One option uses each training column’s standard deviation as a step, measuring differences relative to that column’s usual spread. Converting days to hours multiplies both the difference and the step length by twenty-four, leaving the number of steps intact. That fixes the unit problem. An irrelevant column can still push otherwise similar examples apart.",
      "Có thể lấy độ lệch chuẩn của từng cột trong tập học làm một bước, tức đo theo độ phân tán thường gặp của cột đó. Khi đổi ngày thành giờ, cả chênh lệch lẫn độ dài một bước đều gấp 24, số bước không đổi. Cách này giải quyết chuyện đơn vị nhưng một cột vô ích vẫn có thể đẩy hai phiếu đáng ra giống nhau ra xa."),
    h("How pairs of neighbours create a boundary",
      "Biên mọc ra từ từng cặp hàng xóm"),
    p("Switch to a drawer with just three slips on axes measured in comparable units. One arrival sits at (1,1) and two absences at (5,1) and (1,5). With one neighbour, walk right from the arrival and at 3 you are equally far from the bottom pair. Going straight up yields a similar tie. Notice where the two strokes meet.",
      "Đổi sang ngăn khác chỉ có ba phiếu, hai trục đã đo cùng thang. Người tới nằm ở (1,1), hai người vắng nằm ở (5,1) và (1,5). Với một hàng xóm, đi ngang từ người tới sang phải thì đến 3 là cách đều hai phiếu dưới. Đi lên cũng vậy. Hãy nhìn chỗ hai vạch gặp nhau."),
    hinh({x:[0,6],y:[0,6],vuong:true,ve:[{vung:[[0,0],[3,0],[3,3],[0,3]]},{gay:[[0,3],[3,3],[3,0]],mau:'tim'},{diem:[[1,1]],chu:['present','tới']},{diem:[[5,1],[1,5]],mau:'cam'},{chu:['miss','vắng'],tai:[5,1.5]},{chu:['miss','vắng'],tai:[1,5.5]}]}, 'One-neighbour decision boundary. The arrival owns the lower left interior.', 'Biên một hàng xóm. Bên trong góc trái dưới gần phiếu tới nhất.'),
    p("Beyond the bend towards the upper right, the nearest example can change from one absence to another without changing the decision. Right on the boundary distances can tie and storage order may matter. Raise k to three in this drawer and every location predicts absence because every query consults the entire drawer.",
      "Qua khỏi góc gấp về phía trên bên phải, hai người gần nhất có thể đổi chỗ nhưng đều vắng, nên chẳng cần kéo dài vạch. Ngay trên biên có thể hoà khoảng cách, lúc đó thứ tự lưu phiếu có thể ảnh hưởng kết quả. Nếu tăng lên ba hàng xóm ở ngăn này, mọi nơi đều đoán vắng vì lần nào cũng hỏi đủ ba người."),
    h("Leave a corridor between the classes",
      "Kẻ một lối đi giữa hai phía"),
    p("Keep the same slips and draw a diagonal through the two absences. A parallel line through the arrival gives the opposite edge of an empty corridor. In the fully separable case with no mistakes allowed, a linear <strong>support vector machine</strong> or SVM places a middle line to maximise its smallest distance to either class. Compare that middle line with the previous bend.",
      "Vẫn ba phiếu ấy, thử nối hai người vắng bằng một đường chéo. Đường song song đi qua người tới và đường vừa nối tạo hai mép một lối đi trống. <strong>Support vector machine</strong>, gọi tắt SVM, ở dạng tuyến tính chọn đường giữa lối đi rộng nhất nếu ta tách được hai lớp và yêu cầu không sai phiếu nào. Hãy so đường giữa với góc gấp vừa thấy."),
    hinh({x:[0,6],y:[0,6],vuong:true,ve:[{doan:[[0,2],[2,0]],net:'dut'},{doan:[[0,6],[6,0]],net:'dut'},{doan:[[0,4],[4,0]],mau:'tim'},{diem:[[1,1]]},{diem:[[1,5],[5,1]],mau:'cam'},{diem:[[2.5,2.5]],chu:'P',mau:'la'}]}, 'The middle diagonal puts P on the absence side.', 'Đường chéo giữa xếp P về phía vắng.'),
    p("At P each coordinate is 2.5, still inside the shaded corner of the previous plot. Together they make five, already across the middle line where coordinates sum to four. The methods disagree on the very same data. The SVM uses the space between classes while one-neighbour prediction consults only the closest example.",
      "Ở P, mỗi toạ độ bằng 2,5 nên còn nằm trong góc tô của hình trước, nhưng cộng lại được 5, đã qua đường giữa có tổng bằng 4. Hai cách học bất đồng ngay trên cùng dữ liệu. SVM dựa vào khoảng trống giữa hai phía, còn một hàng xóm chỉ cần phiếu gần nhất."),
    h("Test the same drawer",
      "Thử trên cùng một ngăn phiếu"),
    p("From the setup lesson’s bookings.csv omit both history fields to simulate a desk without access to older profiles. All three methods see just five booking details. Our reference must therefore be logistic regression fitted again here. Comparing against the seven-input result would mix the effect of data with the effect of the algorithm.",
      "Từ bookings.csv của bài 0.1, lần này ta bỏ hai cột lịch sử để mô phỏng quầy chưa nối được hồ sơ cũ. Cả ba cách chỉ thấy 5 dấu hiệu lúc đặt. Vì vậy mốc so sánh phải là logistic học lại ở đây. Dùng điểm 7 cột ở bài 7.1 sẽ lẫn tác dụng của dữ liệu với tác dụng của thuật toán."),
    chay(`import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("bookings.csv")
X = d[["lead_days", "group_size", "reminder"]].assign(
    edge=d.start_hour.isin([7, 19]).astype(int),
    lecturer=(d.role == "lecturer").astype(int))
y = d.no_show
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
def compare(est):
    m = make_pipeline(StandardScaler(), est)
    m.fit(X[:4000], y[:4000])
    v = X[4000:4800]
    score = (m.decision_function(v) if hasattr(m, "decision_function")
             else m.predict_proba(v)[:, 1])
    print(type(est).__name__, round(roc_auc_score(y[4000:4800], score), 4))
for est in [LogisticRegression(), KNeighborsClassifier(15), SVC(kernel="linear", class_weight="balanced")]:
    compare(est)`,
`LogisticRegression 0.6913
KNeighborsClassifier 0.6057
SVC 0.6875`, 'python'),
    p("After reading the file we select advance notice, group size and reminders, then add indicators for a 7 or 19 o’clock slot and a lecturer. Inside <code>compare</code>, each model learns the scale and classifier on the same first 4,000 records. For the next 800 we use the decision function when available because higher scores favour absence. For k-NN we take the fraction of absent neighbours from the second probability column.",
      "Sau khi đọc tệp, ta lấy số ngày, cỡ nhóm và lịch nhắc, rồi thêm hai dấu hiệu cho ca lúc 7 hoặc 19 giờ và vai trò giảng viên. Trong <code>compare</code>, mỗi mô hình nhận cùng 4.000 phiếu đầu để học thước đo và cách phân loại. Đến 800 phiếu kế tiếp, ta dùng <code>decision_function</code> nếu có, vì điểm càng cao càng nghiêng về vắng. Riêng k-NN trả tỷ lệ hàng xóm vắng ở cột thứ hai của bảng xác suất."),
    p("ROC-AUC compares order, so the three models can use different scoring scales. The loop tries logistic regression, 15 neighbours and a class-balanced linear SVM. Why give the SVM that extra option? Consider what happened on the first run when all bookings carried equal penalties.",
      "Vì ROC-AUC chỉ so thứ tự, ta có thể đặt ba kết quả cạnh nhau dù thang điểm khác nhau. Vòng lặp thử logistic, 15 hàng xóm rồi SVM tuyến tính có cân lớp. Vì sao chỉ riêng SVM được thêm tham số ấy? Muốn thấy lý do, hãy hình dung lần chạy đầu tiên khi ta để mọi phiếu chịu mức phạt như nhau."),
    p("To see how fifteen neighbours can give two requests the same rank, imagine two searches each returning three misses among fifteen records. One search finds all fifteen just beside the query. The other travels a long way to fill its list. Uniform voting gives both a score of 0.2. Keeping the distance to the fifteenth neighbour as well would alert us to the second request where useful local examples are scarce.",
      "Nếu muốn xem vì sao 15 hàng xóm có thể xếp hai người bằng nhau, thử lấy hai ngăn cùng có ba phiếu vắng trong số 15. Ngăn đầu có cả 15 phiếu gần sát người hỏi, ngăn kia phải đi rất xa mới kiếm đủ. Cả hai vẫn nhận điểm 0,2 khi bỏ phiếu đều. Hãy giữ thêm khoảng cách tới người thứ 15 để nhận ra trường hợp thiếu ví dụ gần."),
    p("Only 18.5% of training bookings are absences, so predicting attendance for everyone minimises this SVM’s penalty here. Without <code>class_weight</code>, all five weights have magnitudes around 0.000001 to 0.00005 and the intercept is −1.00001. All 800 scores lie between −1.00012 and −0.99989, flagging 0 absences. The resulting AUC of 0.5799 reflects tiny numerical differences.",
      "Chỉ 18,5% lượt học là vắng, nên với cách tính phạt của SVM ở đây, đoán ai cũng tới lại rẻ nhất. Nếu bỏ <code>class_weight</code>, cả 5 trọng số chỉ cỡ 0,000001 đến 0,00005 về độ lớn, còn hệ số chặn là −1,00001. Cả 800 điểm nằm giữa −1,00012 và −0,99989, nên máy báo vắng 0 lượt. AUC 0,5799 khi ấy chỉ phản ánh sai số làm tròn rất nhỏ khi tính điểm."),
    p("With balanced class weights, each absence carries more influence as in lesson 7.3. The model flags 384 bookings and the five weights in column order are 0.378, −0.189, −0.581, 0.288 and −0.130. The SVM now scores 0.6875, close to logistic regression at 0.6913. Both beat the 15-neighbour result of 0.6057. A desk with time for only 40 calls still needs to rank the list.",
      "Khi dùng <code>class_weight=\"balanced\"</code>, mỗi phiếu vắng có sức nặng hơn như ở bài 7.3. Máy báo vắng 384 lượt và 5 trọng số theo thứ tự cột là 0,378, −0,189, −0,581, 0,288 và −0,130. Lúc này SVM đạt 0,6875, gần ngang logistic 0,6913, cả hai đều hơn mức 0,6057 của 15 hàng xóm. Nếu quầy chỉ gọi được 40 cuộc, vẫn phải xếp theo điểm để chọn người gọi."),
    p("Neighbours remain worth trying if staff need to open comparable bookings while talking to a visitor. For help desk messages with thousands of word counts and fairly distinct categories, a linear SVM may find a useful dividing line. To decide whether to switch from logistic regression, compare both on the same fresh batch and count missed urgent requests.",
      "Nếu người trực cần mở ngay những phiếu giống nhất để hỏi lại khách, k-NN vẫn đáng thử. Còn khi mỗi thư hỗ trợ có hàng nghìn cột đếm từ và hai loại thư khá dễ phân biệt, SVM tuyến tính có thể tìm một đường chia tốt. Để biết liệu có đáng đổi từ logistic, hãy so trên cùng đợt thư mới và đếm số thư khẩn bị bỏ sót."),
    p("To see how one field can dominate a search, make three copies of the days column. Each horizontal step now contributes to the distance calculation three times even if every copy was standardised. If removing a copy turns the neighbour list upside down, you have a concrete reason to revisit the representation.",
      "Để thấy một cột có thể lấn át cả câu chuyện, thử chép cột số ngày thành ba bản. Mỗi bước ngang lúc này góp vào phép đo ba lần, dù từng bản đã được chuẩn hoá. Nếu bỏ một bản mà danh sách gần nhất đảo lộn, ta vừa tìm được lý do để xem lại cách mã hoá phiếu."),
    p("Another useful check is to open the five nearest records for a wrong prediction. All five might be consecutive reservations from one visitor, turning five votes into repeated evidence about one habit. If the intended audience is new visitors, reserve a group of previously unseen users to test that particular situation.",
      "Còn một phép thử khác là mở 5 phiếu gần nhất của một trường hợp bị đoán sai. Có khi cả 5 đều thuộc cùng một người đặt liên tiếp, nên 5 lá phiếu chỉ kể lại 1 thói quen. Muốn phục vụ người mới, hãy dành riêng một nhóm người chưa từng xuất hiện để kiểm tra tình huống ấy."),
    loi("A quick fit can make k-NN look cheap to query. It still has to locate neighbours for each new request. Measure query cost with the expected collection size, especially when many columns make distances difficult to distinguish.",
      "Thấy k-NN học nhanh, ta tưởng tra cứu cũng nhanh. Nó còn phải tìm hàng xóm mỗi khi có phiếu tới. Hãy đo cả lúc hỏi trên số phiếu dự kiến giữ, nhất là khi có nhiều cột làm khoảng cách khó phân biệt."),
  ],
  may: true, phut: 30,
  viec: [
    ["Convert the example with A to hours and recompute all three distances. Predict the absence score with one and three neighbours.",
      "Trên giấy, đổi đơn vị ví dụ A thành giờ rồi tính lại cả ba khoảng cách. Dự đoán điểm vắng khi hỏi 1 và ba người."],
    ["Continue with k equal to 1, 5 and 51. Rank the validation results and explain why larger cannot always be better.",
      "Viết tiếp vòng thử k bằng 1, 5 và 51. Ghi lại thứ tự trên tập chọn, giải thích vì sao chưa thể kết luận cứ tăng là tốt."],
  ],
  giai: [
    chay(`for k in [1, 5, 51]:
    compare(KNeighborsClassifier(k))`,
`KNeighborsClassifier 0.5343
KNeighborsClassifier 0.5759
KNeighborsClassifier 0.6663`, 'python'),
    p("In hours, A, B and C lie 24, 2 and 72 squares from the query. Consulting B alone yields 1, while all three give 2/3. The loop calls <code>compare</code> again for each k, changing only the number of voters. Of the three extra trials, k of 51 scores 0.6663. Asking all 4,000 bookings would give every query the same fraction and erase the ranking.",
      "Khi đổi sang giờ, A, B, C cách phiếu mới lần lượt 24, 2 và 72 ô. Hỏi riêng B thì điểm vắng là 1, hỏi cả ba thì được 2/3. Vòng lặp gọi lại <code>compare</code> với từng giá trị k, nên chỉ có số người bỏ phiếu thay đổi. Trong 3 lượt thử thêm, k bằng 51 đạt 0,6663, nhưng nếu hỏi cả 4.000 phiếu thì mọi câu hỏi đều nhận cùng tỷ lệ, chẳng còn xếp hạng được nữa."),
  ],
  tuKiem: [
    [["Does odd k eliminate ties?",
      "k lẻ có hết hoà không?"],
      ["An odd equal vote cannot tie between two classes. Distances at the last place can still tie.",
      "Hai lớp bỏ phiếu đều thì không hoà số phiếu. Khoảng cách tới người cuối vẫn có thể hoà."]],
    [["Why predict arrival for P in figure two?",
      "Vì sao P được đoán tới ở hình 2?"],
      ["Both coordinates fall below three. The arrival beats each absence on distance.",
      "Cả hai toạ độ đều dưới 3. Phiếu tới gần hơn từng phiếu vắng."]],
    [["Where do scaling statistics come from?",
      "Chuẩn hoá học từ đâu?"],
      ["Use training rows only. Later rows would give the future a say in our ruler.",
      "Chỉ lấy các dòng học. Dùng cả đợt sau sẽ để tương lai tham gia chọn thước đo."]],
    [["For the booking classifier in this particular comparison, what does a negative SVM score tell us?",
      "Điểm SVM âm nghĩa là gì?"],
      ["The slip lies on the class zero side. The magnitude is no attendance probability.",
      "Phiếu ở phía lớp 0. Độ lớn của điểm chưa phải xác suất tới."]],
  ],
  phongVan: [
    [["When would you favour neighbours?",
      "Khi nào thích hàng xóm?"],
      ["“I would try neighbours when I have a sensible distance and need comparable examples. I would measure lookup time before committing.”",
      "“Tôi thử khi có thước đo hợp lý và cần ví dụ gần để đối chiếu. Tôi đo cả thời gian tra cứu trước khi chọn.”"]],
    [["Does SVM always beat logistic regression?",
      "SVM có luôn thắng logistic không?"],
      ["“Both can draw a straight line while optimising different objectives. I would compare them over the same time window using the desk’s metric.”",
      "“Hai bên có thể cùng kẻ đường thẳng mà tối ưu hai mục tiêu khác nhau. Tôi sẽ so trên cùng cửa sổ thời gian bằng chỉ số của quầy.”"]],
  ],
  tiep: link("machine-learning", "ml-7-5-naive-bayes", "7.5 — Naive Bayes: counting probabilities for text and categorical data", "7.5 — Naive Bayes: đếm xác suất cho văn bản và dữ liệu phân loại"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
  ],
});
