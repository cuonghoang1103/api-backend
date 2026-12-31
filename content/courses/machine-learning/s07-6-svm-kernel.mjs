import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["Two groups booked the same slot, one at short notice and one far ahead. The LabFlow attendant suspects that advance notice and group size only tell a useful story together. We will see how an SVM can draw a more intricate boundary and how to check whether the extra flexibility earns its keep.",
      "Hai nhóm đặt cùng giờ, một nhóm đặt sát ngày còn nhóm kia đặt từ rất sớm. Người trực LabFlow nghi rằng phải xét cả cỡ nhóm lẫn ngày đặt mới thấy chỗ dễ vắng. Ta sẽ tìm hiểu chiếc thước nào cho phép SVM vẽ biên phức tạp và cách kiểm xem có đáng dùng nó không."],
  noiDung: [
    h("Two perfect lines, which one stays?",
      "Hai vạch đều đúng, giữ vạch nào?"),
    p("Lay four slips on graph paper with advance notice across and group size up, both expressed in comparable units. Arrivals sit at (1,1) and (1,3), absences at (5,1) and (5,3). Vertical lines at 2 and three each separate all four correctly. What if a slip on the left moves just over one square right?",
      "Tạm trải phiếu trên giấy ô vuông, chiều ngang là mức đặt sớm, chiều dọc là cỡ nhóm, cả hai đã đổi ra đơn vị chung. Người tới nằm ở (1,1) và (1,3), người vắng ở (5,1) và (5,3). Kẻ vạch dọc tại 2 hay 3 đều chia đúng 4 người. Điều gì xảy ra nếu phiếu bên trái dịch sang phải hơn một ô?"),
    p("The line at 2 is crossed first. The line at 3 leaves two squares on either side, making a corridor four squares wide. We will use <strong>margin</strong> for the one-sided distance from the decision line to the supporting edge. Look at the dashed lines to distinguish the full corridor width from the one-sided margin.",
      "Vạch ở 2 sẽ bị vượt trước. Vạch ở 3 còn cách mỗi bên hai ô, tạo lối đi rộng 4 ô. Khoảng cách từ đường quyết định đến mép gần nhất của lớp gọi là <strong>lề</strong> theo cách đo một phía. Nhìn hai đường đứt nét để phân biệt bề rộng cả lối đi với lề một bên."),
    hinh({x:[0,6],y:[0,4],vuong:true,truc:['notice','đặt sớm','size','cỡ nhóm'],ve:[{vung:[[1,0],[5,0],[5,4],[1,4]]},...[1,5].map(x=>({doan:[[x,0],[x,4]],net:'dut'})),{doan:[[3,0],[3,4]],mau:'tim'},{diem:[[1,1],[1,3]]},{diem:[[5,1],[5,3]],mau:'cam'},{mui:[[3,2],[5,2]],chu:'2'}]}, 'The central decision line has a two-unit margin on each side.', 'Biên quyết định ở giữa có lề hai đơn vị mỗi bên.'),
    p("Slide the line away from the centre and at least one side narrows. Tilting does little good either because one end comes closer to a slip. A hard-margin SVM finds the widest margin that admits no intrusion. The training examples that actively determine the boundary are called <strong>support vectors</strong>, each vector simply being the coordinates of 1 slip.",
      "Dời vạch khỏi giữa thì ít nhất một bên hẹp đi. Xoay nghiêng cũng chẳng giúp vì một đầu sẽ đến gần một phiếu hơn. SVM lề cứng chọn lề rộng nhất mà không để ai lấn vào. Các phiếu thực sự góp sức giữ biên được gọi là <strong>vector hỗ trợ</strong>, mỗi vector chỉ là dãy toạ độ của một phiếu."),
    p("Add an arrival at exactly (5,1), on top of an absence. No clever line can put one position on opposite sides at once. This situation is quite plausible when we record only a handful of fields and miss the personal reasons why somebody changes plans.",
      "Thêm một người tới ở ngay (5,1), trùng hẳn một người vắng. Dù kẻ khéo đến đâu cũng không thể cho cùng một điểm nằm ở hai phía. Đây là chuyện dễ gặp khi ta chỉ lưu vài cột mà bỏ qua lý do riêng khiến một người đổi lịch."),
    h("Put a price on intrusions",
      "Cho phép lấn vạch có giá của nó"),
    p("Imagine having to narrow the whole corridor to accommodate one awkward example. A <strong>soft margin</strong> lets us keep a wide corridor and pay a penalty for intrusion. A small step inside already costs something even on the correct side, and crossing the middle costs more. Counting wrong labels alone therefore misses part of what the SVM is trying to improve.",
      "Hình dung kẻ lại biên chỉ để cứu một phiếu sẽ làm lối đi hẹp hẳn. <strong>Lề mềm</strong> cho phép giữ đường rộng và trả điểm phạt cho phiếu lấn vào. Đi quá mép đôi chút đã bị phạt dù còn ở đúng phía, đi qua cả đường giữa thì phạt thêm. Vì thế chỉ đếm nhãn sai sẽ bỏ qua một phần điều SVM cố cải thiện."),
    p("Suppose one solution accumulates three units of violation on the model’s penalty scale. At two points per unit the bill is six. In <code>SVC</code>, C multiplies that violation cost. A large C makes intrusions expensive and can encourage a narrower corridor. A small C allows more violations in exchange for keeping the boundary simpler.",
      "Nếu một phương án lấn tổng cộng ba đơn vị theo thang phạt của máy, giá mỗi đơn vị là 2 thì mất 6. Trong <code>SVC</code>, C là giá nhân với phần vi phạm ấy. C lớn khiến việc lấn đắt hơn, máy có thể chấp nhận đường hẹp để giảm vi phạm. C nhỏ cho phép bỏ qua nhiều chỗ vướng để giữ biên đơn giản hơn."),
    h("When opposite corners share a label",
      "Khi hai góc đối diện cùng vắng"),
    p("Set each axis origin at its mean. In a fresh example small groups booking late and large groups booking early both miss, while the other two combinations attend. Each coordinate is either −1 or 1. Imagine joining each same-label pair diagonally. Both diagonals pass through the centre, preventing any single straight line from separating the pairs.",
      "Lấy mức trung bình làm mốc 0 trên mỗi trục. Trong một ví dụ mới, nhóm nhỏ đặt sát và nhóm lớn đặt sớm đều vắng, hai kiểu còn lại thì tới. Mỗi toạ độ chỉ là −1 hoặc 1. Nhìn hai đường chéo tưởng tượng nối các cặp cùng nhãn, cả hai đều đi qua tâm nên một vạch thẳng không thể tách hai cặp."),
    hinh({x:[-2,2],y:[-2,2],vuong:true,truc:['notice','đặt sớm','size','cỡ nhóm'],ve:[{vung:[[-2,-2],[0,-2],[0,0],[-2,0]]},{vung:[[0,0],[2,0],[2,2],[0,2]]},{doan:[[-2,0],[2,0]],mau:'tim'},{doan:[[0,-2],[0,2]],mau:'tim'},{diem:[[-1,-1],[1,1]],mau:'cam'},{diem:[[-1,1],[1,-1]]},{chu:['absent','vắng'],tai:[1,1.5]},{chu:['present','tới'],tai:[-1,1.5]}]}, 'For the symmetric four corners both axes form the boundary. Shaded corners mean absence.', 'Ở 4 góc đối xứng, hai trục hợp thành biên. Vùng tô là phía vắng.'),
    p("Try multiplying the two coordinates. Matching signs give 1 and opposite signs give −1, so cutting at 0 recovers the shaded regions. We have invented a feature describing a joint effect, an interaction. Along that new column the split is as simple as drawing the middle line again.",
      "Nhân 2 toạ độ thử xem. Hai số cùng dấu cho 1, trái dấu cho −1, chỉ cần cắt ở 0 là ra đúng vùng tô. Ta vừa thêm một đặc trưng mô tả sự kết hợp, gọi là tương tác. Trên cột mới, việc phân chia lại đơn giản như vạch ở giữa lối đi."),
    p("We rarely know in advance which columns to multiply. The SVM can work with pairwise dot products, sums of products of matching coordinates. A <strong>kernel</strong> computes a comparison equivalent to such a dot product in an expanded representation without making us write down the extra columns. This shortcut is the kernel trick.",
      "Không phải lúc nào ta cũng đoán được nên nhân những cột nào. SVM cần so từng cặp phiếu bằng tích vô hướng, tức nhân các toạ độ tương ứng rồi cộng lại. 1 <strong>kernel</strong> tính trực tiếp kết quả so ấy như thể ta đã mở rộng phiếu sang nhiều cột mới, không cần viết ra từng cột. Đó là thủ thuật kernel."),
    h("How far does one slip reach?",
      "Một phiếu ảnh hưởng xa đến đâu?"),
    p("The radial basis function kernel, or RBF, gives identical slips a similarity of 1. One step apart with the decay setting at 1, they retain about 0.368. Two steps give a squared distance of four and just 0.018 similarity. Compare the two curves at that second step.",
      "Kernel RBF cho hai phiếu trùng nhau độ giống bằng 1. Nếu cách một bước và chọn mức co bằng 1, độ giống còn khoảng 0,368. Cách hai bước thì bình phương khoảng cách thành 4, độ giống chỉ còn 0,018. Hãy so hai đường ngay tại bước thứ hai."),
    hinh({x:[0,4],y:[0,1.1],truc:['distance','khoảng cách','similarity','độ giống'],ve:[{ham:x=>Math.exp(-x*x),tu:0,den:4,mau:'cam'},{ham:x=>Math.exp(-x*x/4),tu:0,den:4},{chu:'γ = 1',tai:[0.55,0.34],mau:'cam'},{chu:'γ = 0.25',tai:[2.6,0.5]},{diem:[[2,Math.exp(-1)],[2,Math.exp(-4)]]}]}, 'Larger gamma shortens the reach of each example.', 'Gamma càng lớn thì ảnh hưởng của từng phiếu càng hẹp.'),
    p("The higher curve has the smaller decay setting. In <strong>K = e<sup>−γd²</sup></strong>, similarity K is the number e, about 2.718, raised to a power obtained by squaring distance d, multiplying by gamma γ and changing the sign. Larger gamma confines strong similarity to closer neighbours. This also explains why scaling before comparing distances matters.",
      "Đường còn cao ứng với mức co nhỏ hơn. Viết <strong>K = e<sup>−γd²</sup></strong> nghĩa là độ giống K bằng số e khoảng 2,718 nâng lên số mũ tính bằng cách bình phương khoảng cách d, nhân với gamma γ rồi đổi dấu. Gamma càng lớn, chỉ hàng xóm gần mới còn giống nhiều. Vì thế cũng phải chuẩn hoá trước khi so khoảng cách."),
    p("Place a new booking halfway between the upper corners at (0,1). It is 1 step from either corner, so both give the same similarity. With equally weighted support vectors, the absence adds exactly what the arrival subtracts. The lower pair is also equidistant and cancels in the same way.",
      "Giả sử phiếu mới nằm đúng giữa hai góc trên của hình, ở (0,1). Nó cách mỗi góc một bước, nên hai phiếu ấy cho cùng độ giống. Nếu hai phiếu hỗ trợ có trọng số ngang nhau, phiếu vắng cộng vào bao nhiêu thì phiếu tới trừ đi bấy nhiêu. Cặp góc dưới cũng cách đều nên lại triệt tiêu nhau."),
    p("The model adds these signed contributions from every support vector and then adds its starting score, the intercept. In this symmetric example the intercept is 0, so every point on either axis has total score 0. Move towards an absence corner and the nearest absence gains influence. On real data the places where this total changes sign can curve around a whole group.",
      "Máy làm phép cộng trừ ấy với từng phiếu hỗ trợ rồi cộng điểm khởi đầu, tức hệ số chặn. Trong ví dụ đối xứng, hệ số này bằng 0 nên mọi điểm trên hai trục đều có tổng bằng 0. Lệch khỏi trục về phía góc vắng, phiếu vắng gần hơn có tiếng nói lớn hơn. Với dữ liệu thật, chỗ tổng đổi dấu có thể uốn quanh cả 1 đám phiếu."),
    p("Consider classifying equipment faults from vibration and temperature measurements. If normal readings cluster around a familiar level while faults appear at both temperature extremes, one straight cut may struggle to enclose the normal region. Before learning a curved boundary, check whether the equipment already has a specified operating range. Where a mandatory limit exists, enforce it directly and keep historical examples from overriding that rule.",
      "1 ứng dụng đáng thử là phân loại lỗi thiết bị theo hai số đo rung và nhiệt. Nếu máy bình thường tập trung quanh 1 mức quen thuộc còn hỏng hóc xuất hiện cả khi quá nóng lẫn quá lạnh, một đường thẳng khó bao quanh vùng bình thường. Trước khi học biên cong, hãy hỏi xem tài liệu thiết bị đã cho sẵn khoảng vận hành hay chưa. Nếu có giới hạn bắt buộc thì cứ kiểm bằng luật, đừng để phiếu cũ ghi đè giới hạn ấy."),
    h("Try the desk without booking histories",
      "Thử trên quầy chưa có lịch sử"),
    p("Use the setup lesson’s bookings.csv and the same five features as in lesson 7.4. Hold gamma at 0.2 and vary the penalty. Along with AUC on the 800 bookings after training, count the support examples the model still needs to score a new booking.",
      "Dùng bookings.csv của bài 0.1 và đúng 5 cột như bài 7.4. Ta giữ gamma ở 0,2 rồi thay giá vi phạm. Ngoài AUC trên 800 phiếu sau tập học, hãy đếm xem máy còn cần bao nhiêu phiếu hỗ trợ để chấm phiếu mới."),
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
from sklearn.svm import SVC
def fit(c, gamma):
    m = make_pipeline(StandardScaler(), SVC(C=c, gamma=gamma, class_weight="balanced"))
    m.fit(X[:4000], y[:4000])
    s = m.decision_function(X[4000:4800])
    print(c, gamma, len(m[-1].support_), round(roc_auc_score(y[4000:4800], s), 4))
for c in [0.1, 10]:
    fit(c, 0.2)`,
`0.1 0.2 3311 0.6873
10 0.2 3118 0.6387`, 'python'),
    p("The fit function puts scaling before SVC, using the default RBF kernel and balanced class weights so absences carry enough influence as in lesson 7.4. After fitting on 4,000 rows it scores the next 800 with the decision function. The print statement counts indices in <code>support_</code> to report support vectors, then uses signed scores for AUC.",
      "Hàm <code>fit</code> đặt bộ chuẩn hoá trước SVC, dùng kernel RBF mặc định và cân lớp để lượt vắng có đủ sức nặng như ở bài 7.4. Sau khi học trên 4.000 dòng, máy chấm 800 dòng kế bằng <code>decision_function</code>. Dòng in lấy số vị trí trong <code>support_</code> để đếm phiếu hỗ trợ, rồi dùng điểm có dấu để tính AUC."),
    p("The loop holds gamma at 0.2. Raising C from 0.1 to 10 makes margin violations more expensive, yet validation AUC falls from 0.6873 to 0.6387. That suggests the boundary has started following old bookings too closely. To check for overfitting, compare training scores with those on the later batch.",
      "Vòng lặp giữ gamma ở 0,2. Khi C tăng từ 0,1 lên 10, máy chịu phạt nặng hơn vì những phiếu lấn lề, nhưng AUC trên đợt chọn lại giảm từ 0,6873 xuống 0,6387. Đây là dấu hiệu máy đã bám quá sát phiếu cũ. Muốn kiểm chuyện học quá khớp, hãy so thêm điểm trên tập học với điểm trên đợt sau."),
    p("When AUC hovers near 0.5, first count predicted absences. Without class weighting, three of the four configurations here flag 0 absences and the one with gamma 2 flags only 27 of 800. Almost everything falls into the majority class. Checking the score direction can catch a reversed ranking, but the sign here was already correct, with positive scores favouring absence.",
      "Nếu AUC quanh 0,5, việc đầu tiên là đếm số phiếu bị báo vắng. Khi bỏ trọng số lớp ở 4 cấu hình trong bài, 3 cấu hình báo vắng 0 lượt, còn gamma 2 chỉ báo 27 lượt trên 800. Máy đã dồn gần hết về lớp đông. Lúc ấy kiểm dấu điểm vẫn có ích để tránh xếp ngược, nhưng ở đây dấu đã đúng, điểm dương nghiêng về vắng."),
    p("Another obstacle appears as the ledger grows. The <a href=\"https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html\">SVC documentation</a> describes training time growing at least quadratically with sample count, so doubling the records can take at least 4 times as long. Beyond tens of thousands of rows, try LinearSVC or SGDClassifier and compare on the same validation batch to see whether the speed gain costs detections.",
      "Còn 1 trở ngại khác xuất hiện khi sổ lớn lên. Theo <a href=\"https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html\">tài liệu SVC</a>, thời gian học tăng ít nhất theo bình phương số dòng, nghĩa là gấp đôi số phiếu có thể tốn ít nhất 4 lần thời gian. Từ vài chục nghìn dòng trở lên, hãy thử LinearSVC hoặc SGDClassifier rồi đo lại trên cùng tập chọn để biết đổi lấy tốc độ có làm mất lượt phát hiện nào không."),
    loi("Reading a decision score of 0.8 as 80% gives staff a false impression of risk. If probabilities matter, learn a mapping from scores to rates on separate data as in the calibration lesson below. Avoid the deprecated probability option on SVC.",
      "Thấy điểm 0,8 rồi đọc thành 80% khiến người trực tin nhầm mức rủi ro. Nếu cần xác suất, hãy học cách đổi điểm sang tỷ lệ trên dữ liệu tách riêng như bài 10.6. Tránh tuỳ chọn probability cũ của SVC đang được loại bỏ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Keep C at 10 and add gamma values of 0.01 and 2. Record both AUC and support counts and rank the four trials by AUC.",
      "Giữ C bằng 10 và thử thêm gamma 0,01 và 2. Ghi cả AUC lẫn số phiếu hỗ trợ, xếp 4 phương án theo AUC."],
    ["Advise the desk assuming every query compares against each support example. Give one reason to leave the final batch untouched.",
      "Viết lời khuyên cho quầy nếu mỗi lần chấm đều phải so với từng phiếu hỗ trợ. Nêu một lý do để chưa mở tập cuối."],
  ],
  giai: [
    chay(`for gamma in [0.01, 2]:
    fit(10, gamma)`,
`10 0.01 3297 0.6643
10 2 3030 0.6122`, 'python'),
    p("The new loop holds C at 10 to isolate gamma. Increasing gamma from 0.01 to 2 narrows the reach of each example and lowers AUC from 0.6643 to 0.6122. Across all four runs the descending order is 0.6873, 0.6643, 0.6387 and 0.6122.",
      "Vòng lặp mới giữ C ở 10 để thấy riêng tác dụng của gamma. Tăng gamma từ 0,01 lên 2 làm vùng ảnh hưởng hẹp đi và AUC giảm từ 0,6643 xuống 0,6122. Xếp cả 4 lượt từ cao xuống thấp ta được 0,6873, 0,6643, 0,6387 rồi 0,6122."),
    p("The leader comes close to logistic regression at 0.6913 in lesson 7.4 but requires 3,311 comparisons for every query. For this desk I would keep logistic regression because it only needs a weighted sum of 5 inputs. The final batch remains reserved for the selected approach.",
      "Phương án dẫn đầu gần ngang logistic 0,6913 ở bài 7.4 nhưng phải so với 3.311 phiếu mỗi lần chấm. Với quầy này, tôi sẽ giữ logistic vì chỉ cần tính tổng có trọng số của 5 cột. Tập cuối vẫn để dành cho phương án đã chốt."),
  ],
  tuKiem: [
    [["Is every margin violation a mistake?",
      "Lấn lề có luôn sai nhãn?"],
      ["A slip can cross the edge without crossing the centre. It still has the right label but incurs a penalty.",
      "Phiếu có thể qua mép mà chưa qua giữa. Khi ấy vẫn đúng nhãn nhưng đã bị phạt."]],
    [["What does increasing C do?",
      "C lớn làm gì?"],
      ["It raises the price per violation. The model may accept a narrower margin to reduce those costs.",
      "Mỗi đơn vị vi phạm đắt hơn. Máy có thể đổi lấy lề hẹp hơn để giảm lỗi đó."]],
    [["Does larger gamma increase similarity everywhere?",
      "Gamma lớn có làm mọi phiếu giống nhau hơn?"],
      ["Identical slips still score one. Similarity falls at any positive distance.",
      "Hai phiếu trùng nhau vẫn được 1. Với khoảng cách dương, độ giống giảm."]],
    [["Does a kernel materialise the new columns?",
      "Kernel có cần in bảng cột mới không?"],
      ["It computes pairwise comparisons directly. Those comparisons still cost computation.",
      "Nó tính phép so cặp trực tiếp. Vẫn phải trả công tính các cặp ấy."]],
  ],
  phongVan: [
    [["What would you check before trying RBF?",
      "Kiểm gì trước khi thử RBF?"],
      ["“I would inspect the units and which fields dominate distance. Then I would try C and gamma jointly on a held-out window.”",
      "“Tôi kiểm đơn vị và cột nào đang chi phối khoảng cách. Sau đó tôi thử C cùng gamma trên một đợt giữ riêng.”"]],
    [["Would you keep this SVM?",
      "Có giữ SVM ở đây không?"],
      ["“I would keep logistic regression. Its AUC of 0.6913 is close to the RBF result of 0.6873 and it needs just five inputs per query. I would revisit SVM if missed cases shared a pattern a straight line struggled to separate.”",
      "“Tôi giữ logistic vì AUC 0,6913 gần ngang mức 0,6873 của RBF mà mỗi lần chấm chỉ cần 5 cột. Tôi sẽ thử lại SVM nếu thấy nhóm phiếu bị bỏ sót có đặc điểm mà đường thẳng khó tách.”"]],
  ],
  tiep: link("machine-learning", "ml-8-1-decision-tree", "8.1 — Decision trees", "8.1 — Cây quyết định"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
    link("machine-learning", "ml-10-6-calibration", "10.6 — Probability calibration: when 0.8 should mean 80%", "10.6 — Hiệu chỉnh xác suất: khi 0,8 phải có nghĩa là 80%"),
  ],
});
