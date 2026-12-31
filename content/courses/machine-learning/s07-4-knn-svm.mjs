import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["An experienced attendant opens a drawer and looks for past bookings that resemble a puzzling new request. A colleague would prefer a line on a chart so a glance settles which side a request falls on. Let’s try both approaches at LabFlow and see whose answer might change when we change units.",
      "Gặp một phiếu lạ, người trực lâu năm kéo ngăn bàn tìm vài phiếu giống nó nhất. Đồng nghiệp lại muốn kẻ một vạch để nhìn là biết phiếu mới thuộc bên nào. Ta sẽ thử cả hai cách ở LabFlow và tìm xem chỉ một lần đổi đơn vị có thể làm ai đổi ý."],
  noiDung: [
    h("A vote in the immediate neighbourhood",
      "Một cuộc bỏ phiếu quanh chỗ đang đứng"),
    p("Suppose the new booking is two days ahead for two people. Booking A was one day ahead for two people, B two days ahead for four and C five days ahead for two. A arrived while B and C stayed away. Taking only A’s advice leaves the booking alone, whereas listening to all three gives two votes for a call.",
      "Giả sử phiếu mới đặt trước hai ngày cho hai người. Trong ngăn có phiếu A đặt trước một ngày cho hai người, phiếu B đặt trước hai ngày cho bốn người và phiếu C đặt trước năm ngày cho hai người. Nhóm A tới, còn B và C vắng. Nếu chỉ nghe A ta sẽ để yên, nghe cả ba thì hai phiếu muốn gọi."),
    p("This rule of finding the k closest examples and taking a majority vote is called <strong>k-nearest neighbors</strong>, or k-NN. The letter k is the number of neighbours allowed to vote, a choice made before prediction. With equal votes two misses out of three give a score of two thirds. Such a small local fraction offers little assurance about the next three bookings.",
      "Cách tìm k phiếu gần nhất rồi lấy đa số gọi là <strong>k-nearest neighbors</strong>, viết tắt k-NN. Chữ k là số hàng xóm được bỏ phiếu, do người làm chọn trước. Nếu mỗi phiếu có một tiếng nói thì hai trên ba phiếu vắng cho điểm vắng hai phần ba. Đó là tỷ lệ trong một nhóm nhỏ, chưa đủ để hứa cứ ba ca tương tự sẽ vắng đúng hai."),
    p("For now give a day and a person one square each on graph paper. From the query it takes one horizontal square to reach A, two vertical squares to B and three horizontal squares to C. A trip three across and four up would measure five as the crow flies, the long side of a right triangle. Trace the three segments to verify the order.",
      "Tạm coi mỗi ngày và mỗi người đều dài một ô giấy. Từ phiếu mới đi ngang một ô gặp A, đi dọc hai ô gặp B, đi ngang ba ô gặp C. Nếu phải đi ngang ba và dọc bốn thì đường chim bay dài năm, như cạnh huyền tam giác vuông. Nhìn ba đoạn dưới đây để kiểm lại thứ tự."),
    hinh({x:[0,6],y:[0,5],vuong:true,truc:['days','ngày','people','người'],ve:[...[[1,2],[2,4],[5,2]].map(pt=>({doan:[[2,2],pt],net:'dut'})),...[[1,2],[2,4],[5,2],[2,2]].map((pt,i)=>({diem:[pt],chu:'ABCQ'[i],mau:['xanh','cam','cam','tim'][i]}))]}, 'Q is closest to A. B and C vote the other way.', 'Q gần A nhất. B và C cùng bỏ phiếu ngược lại.'),
    p("That straight-line length is called <strong>Euclidean distance</strong>. Merely expressing days in hours puts A twenty-four squares away while B remains two away, making B the closest. Nobody changed their plans and yet the recommendation flipped. We need to decide what constitutes a meaningful step along each axis.",
      "Độ dài đường chim bay ấy gọi là <strong>khoảng cách Euclid</strong>. Chỉ đổi ngày thành giờ, A lập tức cách 24 ô trong khi B vẫn cách hai, người gần nhất bỗng thành B. Không ai đổi lịch mà máy lại đổi lời khuyên. Ta phải quyết định trước thế nào là một bước đi đáng kể trên từng trục."),
    p("One option uses each training column’s standard deviation as a step, measuring differences relative to that column’s usual spread. Converting days to hours multiplies both the difference and the step length by twenty-four, leaving the number of steps intact. That fixes the unit problem. An irrelevant column can still push otherwise similar examples apart.",
      "Có thể lấy độ lệch chuẩn của từng cột trong tập học làm một bước, tức đo theo độ phân tán thường gặp của cột đó. Khi đổi ngày thành giờ, cả chênh lệch lẫn độ dài một bước đều gấp 24, số bước không đổi. Cách này giải quyết chuyện đơn vị nhưng một cột vô ích vẫn có thể đẩy hai phiếu đáng ra giống nhau ra xa."),
    h("How pairs of neighbours create a boundary",
      "Biên mọc ra từ từng cặp hàng xóm"),
    p("Switch to a drawer with just three slips on axes measured in comparable units. One arrival sits at (1,1) and two absences at (5,1) and (1,5). With one neighbour, walk right from the arrival and at 3 you are equally far from the bottom pair. Going straight up yields a similar tie. Notice where the two strokes meet.",
      "Đổi sang ngăn khác chỉ có ba phiếu, hai trục đã đo cùng thang. Một người tới nằm ở (1,1), hai người vắng nằm ở (5,1) và (1,5). Với một hàng xóm, đi ngang từ người tới sang phải thì đến 3 là cách đều hai phiếu dưới. Đi lên cũng vậy. Hãy nhìn chỗ hai vạch gặp nhau."),
    hinh({x:[0,6],y:[0,6],vuong:true,ve:[{vung:[[0,0],[3,0],[3,3],[0,3]]},{gay:[[0,3],[3,3],[3,0]],mau:'tim'},{diem:[[1,1]],chu:['present','tới']},{diem:[[5,1],[1,5]],mau:'cam'},{chu:['miss','vắng'],tai:[5,1.5]},{chu:['miss','vắng'],tai:[1,5.5]}]}, 'One-neighbour decision boundary. The arrival owns the lower left interior.', 'Biên một hàng xóm. Bên trong góc trái dưới gần phiếu tới nhất.'),
    p("Beyond the bend towards the upper right, the nearest example can change from one absence to another without changing the decision. Right on the boundary distances can tie and storage order may matter. Raise k to three in this drawer and every location predicts absence because every query consults the entire drawer.",
      "Qua khỏi góc gấp về phía trên bên phải, hai người gần nhất có thể đổi chỗ nhưng đều vắng, nên chẳng cần kéo dài vạch. Ngay trên biên có thể hoà khoảng cách, lúc đó thứ tự lưu phiếu có thể ảnh hưởng kết quả. Nếu tăng lên ba hàng xóm ở ngăn này, mọi nơi đều đoán vắng vì lần nào cũng hỏi đủ ba người."),
    h("Leave a corridor between the classes",
      "Kẻ một lối đi giữa hai phía"),
    p("Keep the same slips and draw a diagonal through the two absences. A parallel line through the arrival gives the opposite edge of an empty corridor. In the fully separable case with no mistakes allowed, a linear <strong>support vector machine</strong> or SVM places a middle line to maximise its smallest distance to either class. Compare that middle line with the previous bend.",
      "Vẫn ba phiếu ấy, thử nối hai người vắng bằng một đường chéo. Đường song song đi qua người tới và đường vừa nối tạo hai mép một lối đi trống. <strong>Support vector machine</strong>, gọi tắt SVM, ở dạng tuyến tính chọn đường giữa lối đi rộng nhất nếu ta tách được hai lớp và yêu cầu không sai phiếu nào. Hãy so đường giữa với góc gấp vừa thấy."),
    hinh({x:[0,6],y:[0,6],vuong:true,ve:[{doan:[[0,2],[2,0]],net:'dut'},{doan:[[0,6],[6,0]],net:'dut'},{doan:[[0,4],[4,0]],mau:'tim'},{diem:[[1,1]]},{diem:[[1,5],[5,1]],mau:'cam'},{diem:[[2.5,2.5]],chu:'P',mau:'la'}]}, 'The middle diagonal puts P on the absence side.', 'Đường chéo giữa xếp P về phía vắng.'),
    p("At P each coordinate is 2.5, still inside the shaded corner of the previous plot. Together they make five, already across the middle line where coordinates sum to four. The methods disagree on the very same data. The SVM uses the space between classes while one-neighbour prediction consults only the closest example.",
      "Ở P, mỗi toạ độ bằng 2,5 nên còn nằm trong góc tô của hình trước, nhưng cộng lại được năm, đã qua đường giữa có tổng bằng bốn. Hai cách học bất đồng ngay trên cùng dữ liệu. SVM dựa vào khoảng trống giữa hai phía, còn một hàng xóm chỉ cần phiếu gần nhất."),
    h("Test the same drawer",
      "Thử trên cùng một ngăn phiếu"),
    p("From the setup lesson’s bookings.csv omit both history fields to simulate a desk without access to older profiles. All three methods see just five booking details. Our reference must therefore be logistic regression fitted again here. Comparing against the seven-input result would mix the effect of data with the effect of the algorithm.",
      "Từ bookings.csv của bài cài đặt, lần này ta bỏ hai cột lịch sử để mô phỏng quầy chưa nối được hồ sơ cũ. Cả ba cách chỉ thấy năm dấu hiệu lúc đặt. Vì vậy mốc so sánh phải là logistic học lại ở đây. Dùng điểm bảy cột ở bài trước sẽ lẫn tác dụng của dữ liệu với tác dụng của thuật toán."),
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
for est in [LogisticRegression(), KNeighborsClassifier(15), SVC(kernel="linear")]:
    compare(est)`,
`LogisticRegression 0.6913
KNeighborsClassifier 0.6057
SVC 0.5799`, 'python'),
    p("The comparison function learns both the ruler and the classifier on 4,000 rows. Where available it uses a decision score whose sign indicates a side of the boundary. Otherwise it takes the neighbours’ absence fraction. ROC-AUC needs only an ordering, so scores in different units can be evaluated on the same next 800 rows.",
      "Hàm <code>compare</code> học cả thước đo và bộ phân loại trên 4.000 dòng. Nếu có <code>decision_function</code>, ta lấy điểm mà dấu cho biết phía của biên, nếu không thì lấy tỷ lệ phiếu vắng của hàng xóm. ROC-AUC chỉ cần thứ tự nên có thể chấm trên cùng 800 dòng kế dù đơn vị điểm khác nhau."),
    p("To see how fifteen neighbours can give two requests the same rank, imagine two searches each returning three misses among fifteen records. One search finds all fifteen just beside the query. The other travels a long way to fill its list. Uniform voting gives both a score of one fifth. Keeping the distance to the fifteenth neighbour as well would alert us to the second request where useful local examples are scarce.",
      "Nếu muốn xem vì sao 15 hàng xóm có thể xếp hai người bằng nhau, thử lấy hai ngăn cùng có ba phiếu vắng trong số 15. Một ngăn có cả 15 phiếu gần sát người hỏi, ngăn kia phải đi rất xa mới kiếm đủ. Cả hai vẫn nhận điểm 0,2 khi bỏ phiếu đều. Hãy giữ thêm khoảng cách tới người thứ mười lăm để nhận ra trường hợp thiếu ví dụ gần."),
    p("Logistic regression ranks pairs best in this rehearsal. Neighbours deserve a trial when patterns hold only in particular pockets and staff want comparable examples. A linear SVM is worth testing with many text features and reasonably separated classes. Both ideas need evidence on fresh examples from the intended task.",
      "Ở đợt này logistic xếp cặp tốt nhất. Nếu quan hệ chỉ đúng quanh vài nhóm nhỏ, hàng xóm có thể đáng thử, nhất là khi người trực cần xem phiếu tương tự. Với nhiều cột mô tả văn bản và hai phía khá tách biệt, SVM tuyến tính đáng đem ra so. Cả hai phỏng đoán đều cần kiểm bằng dữ liệu mới của chính bài toán ấy."),
    p("To see how one field can dominate a search, make three copies of the days column. Each horizontal step now contributes to the distance calculation three times even if every copy was standardised. If removing a copy turns the neighbour list upside down, you have a concrete reason to revisit the representation.",
      "Để thấy một cột có thể lấn át cả câu chuyện, thử chép cột số ngày thành ba bản. Mỗi bước ngang giờ góp vào phép đo ba lần, dù từng bản đã được chuẩn hoá. Nếu bỏ một bản mà danh sách gần nhất đảo lộn, ta vừa tìm được lý do để xem lại cách mã hoá phiếu."),
    p("Another useful check is to open the five nearest records for a wrong prediction. All five might be consecutive reservations from one visitor, turning five votes into repeated evidence about one habit. If the intended audience is new visitors, reserve a group of previously unseen users to test that particular situation.",
      "Một phép thử khác là mở năm phiếu gần nhất của một trường hợp bị đoán sai. Có khi cả năm đều thuộc cùng một người đặt liên tiếp, nên năm lá phiếu chỉ kể lại một thói quen. Muốn phục vụ người mới, hãy dành riêng một nhóm người chưa từng xuất hiện để kiểm tra tình huống ấy."),
    loi("A quick fit can make k-NN look cheap to query. It still has to locate neighbours for each new request. Measure query cost with the expected collection size, especially when many columns make distances difficult to distinguish.",
      "Thấy k-NN học nhanh, ta tưởng tra cứu cũng nhanh. Nó còn phải tìm hàng xóm mỗi khi có phiếu tới. Hãy đo cả lúc hỏi trên số phiếu dự kiến giữ, nhất là khi có nhiều cột làm khoảng cách khó phân biệt."),
  ],
  may: true, phut: 30,
  viec: [
    ["Convert the example with A to hours and recompute all three distances. Predict the absence score with one and three neighbours.",
      "Trên giấy, đổi đơn vị ví dụ A thành giờ rồi tính lại cả ba khoảng cách. Dự đoán điểm vắng khi hỏi một và ba người."],
    ["Continue with k equal to 1, 5 and 51. Rank the validation results and explain why larger cannot always be better.",
      "Viết tiếp vòng thử k bằng 1, 5 và 51. Ghi lại thứ tự trên tập chọn, giải thích vì sao chưa thể kết luận cứ tăng là tốt."],
  ],
  giai: [
    chay(`for k in [1, 5, 51]:
    compare(KNeighborsClassifier(k))`,
`KNeighborsClassifier 0.5343
KNeighborsClassifier 0.5759
KNeighborsClassifier 0.6663`, 'python'),
    p("The distances to A, B and C are 24, 2 and 72. One vote gives a score of one and three give two thirds. Among the trials 51 wins, but consulting all 4,000 neighbours would return a constant fraction and destroy the ranking.",
      "Khoảng cách tới A, B, C lần lượt là 24, 2 và 72. Hỏi một người cho điểm một, hỏi ba cho hai phần ba. Trong ba lượt chạy, 51 tốt nhất nhưng nếu hỏi cả 4.000 phiếu thì mọi câu hỏi nhận cùng tỷ lệ, mất khả năng xếp hạng."),
  ],
  tuKiem: [
    [["Does odd k eliminate ties?",
      "k lẻ có hết hoà không?"],
      ["An odd equal vote cannot tie between two classes. Distances at the last place can still tie.",
      "Hai lớp bỏ phiếu đều thì không hoà số phiếu. Khoảng cách tới người cuối vẫn có thể hoà."]],
    [["Why predict arrival for P in figure two?",
      "Vì sao P được đoán tới ở hình hai?"],
      ["Both coordinates fall below three. The arrival beats each absence on distance.",
      "Cả hai toạ độ đều dưới ba. Phiếu tới gần hơn từng phiếu vắng."]],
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
