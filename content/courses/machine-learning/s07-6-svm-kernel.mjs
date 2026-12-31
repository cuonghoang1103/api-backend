import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["Two groups booked the same slot, one at short notice and one far ahead. The LabFlow attendant suspects that advance notice and group size only tell a useful story together. We will see how an SVM can draw a more intricate boundary and how to check whether the extra flexibility earns its keep.",
      "Hai nhóm đặt cùng giờ, một nhóm đặt sát ngày còn nhóm kia đặt từ rất sớm. Người trực LabFlow nghi rằng phải xét cả cỡ nhóm lẫn ngày đặt mới thấy chỗ dễ vắng. Ta sẽ tìm hiểu chiếc thước nào cho phép SVM vẽ biên phức tạp và cách kiểm xem có đáng dùng nó không."],
  noiDung: [
    h("Two perfect lines, which one stays?",
      "Hai vạch đều đúng, giữ vạch nào?"),
    p("Lay four slips on graph paper with advance notice across and group size up, both expressed in comparable units. Arrivals sit at (1,1) and (1,3), absences at (5,1) and (5,3). Vertical lines at two and three each separate all four correctly. What if a slip on the left moves just over one square right?",
      "Tạm trải phiếu trên giấy ô vuông, chiều ngang là mức đặt sớm, chiều dọc là cỡ nhóm, cả hai đã đổi ra đơn vị chung. Người tới nằm ở (1,1) và (1,3), người vắng ở (5,1) và (5,3). Kẻ vạch dọc tại hai hay ba đều chia đúng bốn người. Điều gì xảy ra nếu phiếu bên trái dịch sang phải hơn một ô?"),
    p("The line at two is crossed first. The line at three leaves two squares on either side, making a corridor four squares wide. We will use <strong>margin</strong> for the one-sided distance from the decision line to the supporting edge. Look at the dashed lines to distinguish the full corridor width from the one-sided margin.",
      "Vạch ở hai sẽ bị vượt trước. Vạch ở ba còn cách mỗi bên hai ô, tạo lối đi rộng bốn ô. Khoảng cách từ đường quyết định đến mép gần nhất của lớp gọi là <strong>lề</strong> theo cách đo một phía. Nhìn hai đường đứt nét để phân biệt bề rộng cả lối đi với lề một bên."),
    hinh({x:[0,6],y:[0,4],vuong:true,truc:['notice','đặt sớm','size','cỡ nhóm'],ve:[{vung:[[1,0],[5,0],[5,4],[1,4]]},...[1,5].map(x=>({doan:[[x,0],[x,4]],net:'dut'})),{doan:[[3,0],[3,4]],mau:'tim'},{diem:[[1,1],[1,3]]},{diem:[[5,1],[5,3]],mau:'cam'},{mui:[[3,2],[5,2]],chu:'2'}]}, 'The central decision line has a two-unit margin on each side.', 'Biên quyết định ở giữa có lề hai đơn vị mỗi bên.'),
    p("Slide the line away from the centre and at least one side narrows. Tilting does little good either because one end comes closer to a slip. A hard-margin SVM finds the widest margin that admits no intrusion. The training examples that actively determine the boundary are called <strong>support vectors</strong>, each vector simply being the coordinates of one slip.",
      "Dời vạch khỏi giữa thì ít nhất một bên hẹp đi. Xoay nghiêng cũng chẳng giúp vì một đầu sẽ đến gần một phiếu hơn. SVM lề cứng chọn lề rộng nhất mà không để ai lấn vào. Các phiếu thực sự góp sức giữ biên được gọi là <strong>vector hỗ trợ</strong>, mỗi vector chỉ là dãy toạ độ của một phiếu."),
    p("Add an arrival at exactly (5,1), on top of an absence. No clever line can put one position on opposite sides at once. This situation is quite plausible when we record only a handful of fields and miss the personal reasons why somebody changes plans.",
      "Thêm một người tới ở ngay (5,1), trùng hẳn một người vắng. Dù kẻ khéo đến đâu cũng không thể cho cùng một điểm nằm ở hai phía. Đây là chuyện dễ gặp khi ta chỉ lưu vài cột mà bỏ qua lý do riêng khiến một người đổi lịch."),
    h("Put a price on intrusions",
      "Cho phép lấn vạch có giá của nó"),
    p("Imagine having to narrow the whole corridor to accommodate one awkward example. A <strong>soft margin</strong> lets us keep a wide corridor and pay a penalty for intrusion. A small step inside already costs something even on the correct side, and crossing the middle costs more. Counting wrong labels alone therefore misses part of what the SVM is trying to improve.",
      "Hình dung kẻ lại biên chỉ để cứu một phiếu sẽ làm lối đi hẹp hẳn. <strong>Lề mềm</strong> cho phép giữ đường rộng và trả điểm phạt cho phiếu lấn vào. Đi quá mép một ít đã bị phạt dù còn ở đúng phía, đi qua cả đường giữa thì phạt thêm. Vì thế chỉ đếm nhãn sai sẽ bỏ qua một phần điều SVM cố cải thiện."),
    p("Suppose one solution accumulates three units of violation on the model’s penalty scale. At two points per unit the bill is six. In <code>SVC</code>, C multiplies that violation cost. A large C makes intrusions expensive and can encourage a narrower corridor. A small C allows more violations in exchange for keeping the boundary simpler.",
      "Nếu một phương án lấn tổng cộng ba đơn vị theo thang phạt của máy, giá mỗi đơn vị là hai thì mất sáu. Trong <code>SVC</code>, C là giá nhân với phần vi phạm ấy. C lớn khiến việc lấn đắt hơn, máy có thể chấp nhận đường hẹp để giảm vi phạm. C nhỏ cho phép bỏ qua nhiều chỗ vướng để giữ biên đơn giản hơn."),
    h("When opposite corners share a label",
      "Khi hai góc đối diện cùng vắng"),
    p("Set each axis origin at its mean. In a fresh example small groups booking late and large groups booking early both miss, while the other two combinations attend. Each coordinate is either minus one or one. Imagine joining each same-label pair diagonally. Both diagonals pass through the centre, preventing any single straight line from separating the pairs.",
      "Lấy mức trung bình làm mốc không trên mỗi trục. Trong một ví dụ mới, nhóm nhỏ đặt sát và nhóm lớn đặt sớm đều vắng, hai kiểu còn lại thì tới. Mỗi toạ độ chỉ là âm một hoặc một. Nhìn hai đường chéo tưởng tượng nối các cặp cùng nhãn, cả hai đều đi qua tâm nên một vạch thẳng không thể tách hai cặp."),
    hinh({x:[-2,2],y:[-2,2],vuong:true,truc:['notice','đặt sớm','size','cỡ nhóm'],ve:[{vung:[[-2,-2],[0,-2],[0,0],[-2,0]]},{vung:[[0,0],[2,0],[2,2],[0,2]]},{doan:[[-2,0],[2,0]],mau:'tim'},{doan:[[0,-2],[0,2]],mau:'tim'},{diem:[[-1,-1],[1,1]],mau:'cam'},{diem:[[-1,1],[1,-1]]},{chu:['absent','vắng'],tai:[1,1.5]},{chu:['present','tới'],tai:[-1,1.5]}]}, 'For the symmetric four corners both axes form the boundary. Shaded corners mean absence.', 'Ở bốn góc đối xứng, hai trục hợp thành biên. Vùng tô là phía vắng.'),
    p("Try multiplying the two coordinates. Matching signs give one and opposite signs give minus one, so cutting at zero recovers the shaded regions. We have invented a feature describing a joint effect, an interaction. Along that new column the split is as simple as drawing the middle line again.",
      "Nhân hai toạ độ thử xem. Hai số cùng dấu cho một, trái dấu cho âm một, chỉ cần cắt ở không là ra đúng vùng tô. Ta vừa thêm một đặc trưng mô tả sự kết hợp, gọi là tương tác. Trên cột mới, việc phân chia lại đơn giản như vạch ở giữa lối đi."),
    p("We rarely know in advance which columns to multiply. The SVM can work with pairwise dot products, sums of products of matching coordinates. A <strong>kernel</strong> computes a comparison equivalent to such a dot product in an expanded representation without making us write down the extra columns. This shortcut is the kernel trick.",
      "Không phải lúc nào ta cũng đoán được nên nhân những cột nào. SVM cần so từng cặp phiếu bằng tích vô hướng, tức nhân các toạ độ tương ứng rồi cộng lại. Một <strong>kernel</strong> tính trực tiếp kết quả so ấy như thể ta đã mở rộng phiếu sang nhiều cột mới, không cần viết ra từng cột. Đó là thủ thuật kernel."),
    h("How far does one slip reach?",
      "Một phiếu ảnh hưởng xa đến đâu?"),
    p("The radial basis function kernel, or RBF, gives identical slips a similarity of one. One step apart with the decay setting at one, they retain about 0.368. Two steps give a squared distance of four and just 0.018 similarity. Compare the two curves at that second step.",
      "Kernel RBF cho hai phiếu trùng nhau độ giống bằng một. Nếu cách một bước và chọn mức co bằng một, độ giống còn khoảng 0,368. Cách hai bước thì bình phương khoảng cách thành bốn, độ giống chỉ còn 0,018. Hãy so hai đường ngay tại bước thứ hai."),
    hinh({x:[0,4],y:[0,1.1],truc:['distance','khoảng cách','similarity','độ giống'],ve:[{ham:x=>Math.exp(-x*x),tu:0,den:4,mau:'cam'},{ham:x=>Math.exp(-x*x/4),tu:0,den:4},{chu:'γ = 1',tai:[0.55,0.34],mau:'cam'},{chu:'γ = 0.25',tai:[2.6,0.5]},{diem:[[2,Math.exp(-1)],[2,Math.exp(-4)]]}]}, 'Larger gamma shortens the reach of each example.', 'Gamma càng lớn thì ảnh hưởng của từng phiếu càng hẹp.'),
    p("The higher curve has the smaller decay setting. In <strong>K = e<sup>−γd²</sup></strong>, similarity K is the number e, about 2.718, raised to a power obtained by squaring distance d, multiplying by gamma γ and changing the sign. Larger gamma confines strong similarity to closer neighbours. This also explains why scaling before comparing distances matters.",
      "Đường còn cao ứng với mức co nhỏ hơn. Viết <strong>K = e<sup>−γd²</sup></strong> nghĩa là độ giống K bằng số e khoảng 2,718 nâng lên số mũ tính bằng cách bình phương khoảng cách d, nhân với gamma γ rồi đổi dấu. Gamma càng lớn, chỉ hàng xóm gần mới còn giống nhiều. Vì thế cũng phải chuẩn hoá trước khi so khoảng cách."),
    p("The model combines similarities to support vectors with weights and class signs, then adds an intercept. Where that total changes sign we get a boundary that can curve around groups. In the symmetric four-corner example, points on either axis are equally far from opposite-label partners. Their effects cancel with symmetric weights and zero intercept.",
      "Máy cộng các độ giống với phiếu hỗ trợ, có trọng số và dấu theo lớp, rồi cộng hệ số chặn. Nơi tổng đổi dấu là biên, có thể uốn quanh từng nhóm. Riêng bốn góc đối xứng ở trên, ngay trên mỗi trục luôn có các cặp trái nhãn cách đều, ảnh hưởng triệt tiêu nhau khi trọng số đối xứng và hệ số chặn bằng không."),
    p("Consider classifying equipment faults from vibration and temperature measurements. If normal readings cluster around a familiar level while faults appear at both temperature extremes, one straight cut may struggle to enclose the normal region. Before learning a curved boundary, check whether the equipment already has a specified operating range. Where a mandatory limit exists, enforce it directly and keep historical examples from overriding that rule.",
      "Một ứng dụng đáng thử là phân loại lỗi thiết bị theo hai số đo rung và nhiệt. Nếu máy bình thường tập trung quanh một mức quen thuộc còn hỏng hóc xuất hiện cả khi quá nóng lẫn quá lạnh, một đường thẳng khó bao quanh vùng bình thường. Trước khi học biên cong, hãy hỏi xem tài liệu thiết bị đã cho sẵn khoảng vận hành hay chưa. Nếu có giới hạn bắt buộc thì cứ kiểm bằng luật, đừng để phiếu cũ ghi đè giới hạn ấy."),
    h("Try the desk without booking histories",
      "Thử trên quầy chưa có lịch sử"),
    p("Use the setup lesson’s bookings.csv and the same five features as in lesson 7.4. Hold gamma at 0.2 and vary the penalty. Along with AUC on the 800 bookings after training, count the support examples the model still needs to score a new booking.",
      "Dùng bookings.csv của bài cài đặt và đúng năm cột như bài 7.4. Ta giữ gamma ở 0,2 rồi thay giá vi phạm. Ngoài AUC trên 800 phiếu sau tập học, hãy đếm xem máy còn cần bao nhiêu phiếu hỗ trợ để chấm phiếu mới."),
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
    m = make_pipeline(StandardScaler(), SVC(C=c, gamma=gamma))
    m.fit(X[:4000], y[:4000])
    s = m.decision_function(X[4000:4800])
    print(c, gamma, len(m[-1].support_), round(roc_auc_score(y[4000:4800], s), 4))
for c in [0.1, 10]:
    fit(c, 0.2)`,
`0.1 0.2 1617 0.4883
10 0.2 1720 0.5304`, 'python'),
    p("The final pipeline step is an SVC with its default RBF kernel. The support attribute stores indices of support vectors and the decision function supplies signed ranking scores. Both runs trail the 0.6913 logistic reference in lesson 7.4. We have little reason to switch this desk to either candidate.",
      "Bước cuối của chuỗi là SVC dùng RBF mặc định. Thuộc tính <code>support_</code> lưu vị trí các phiếu hỗ trợ, còn <code>decision_function</code> cho điểm có dấu để xếp hạng. Cả hai lượt đều kém mốc logistic 0,6913 ở bài 7.4. Chưa có lý do đổi mô hình cho quầy này."),
    p("When AUC is close to a half, check the score direction on several known visits and absences. Accidentally ranking by the arrival score would send the queue in the wrong direction. Here the labels run from zero to one so positive values favour absence. Once the direction is verified, keep even the disappointing scores in the report so the next person can see which configurations were tried.",
      "Một phép kiểm hữu ích khi AUC sát một nửa là nhìn dấu điểm trên vài lượt vắng và tới đã biết. Nếu vô tình lấy điểm của lớp tới để xếp người vắng lên đầu, cả hàng đợi sẽ chạy ngược. Ở đây thứ tự nhãn là không rồi một nên điểm dương nghiêng về vắng. Sau khi kiểm chiều, hãy giữ cả kết quả kém trong báo cáo để lần sau biết những cách nào đã thử."),
    loi("Reading a decision score of 0.8 as 80% gives staff a false impression of risk. If probabilities matter, learn a mapping from scores to rates on separate data as in the calibration lesson below. Avoid the deprecated probability option on SVC.",
      "Thấy điểm 0,8 rồi đọc thành 80% khiến người trực tin nhầm mức rủi ro. Nếu cần xác suất, hãy học cách đổi điểm sang tỷ lệ trên dữ liệu tách riêng như bài hiệu chỉnh bên dưới. Tránh tuỳ chọn probability cũ của SVC đang được loại bỏ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Keep C at ten and add gamma values of 0.01 and 2. Record both AUC and support counts and rank the four trials by AUC.",
      "Giữ C bằng 10 và thử thêm gamma 0,01 và 2. Ghi cả AUC lẫn số phiếu hỗ trợ, xếp bốn phương án theo AUC."],
    ["Advise the desk assuming every query compares against each support example. Give one reason to leave the final batch untouched.",
      "Viết lời khuyên cho quầy nếu mỗi lần chấm đều phải so với từng phiếu hỗ trợ. Nêu một lý do để chưa mở tập cuối."],
  ],
  giai: [
    chay(`for gamma in [0.01, 2]:
    fit(10, gamma)`,
`10 0.01 1660 0.4755
10 2 1747 0.4948`, 'python'),
    p("The descending order is 0.5304, 0.4948, 0.4883 and 0.4755. Even the leader needs 1,720 comparisons and trails the simple reference. Selection is ongoing so reserve the final batch for a locked plan.",
      "Thứ tự giảm dần là 0,5304, 0,4948, 0,4883 rồi 0,4755. Phương án đầu vẫn cần so với 1.720 phiếu và không thắng mốc đơn giản. Ta còn đang chọn cách làm nên giữ tập cuối cho phương án đã chốt."),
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
      "Hai phiếu trùng nhau vẫn được một. Với khoảng cách dương, độ giống giảm."]],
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
      ["“I would keep logistic regression as the reference because it ranked better in the same window. I would revisit SVM with a specific hypothesis about missed cases.”",
      "“Tôi giữ logistic làm mốc vì xếp hạng tốt hơn trên cùng đợt. Tôi chỉ thử tiếp nếu có giả thuyết cụ thể về nhóm phiếu bị bỏ sót.”"]],
  ],
  tiep: link("machine-learning", "ml-8-1-decision-tree", "8.1 — Decision trees", "8.1 — Cây quyết định"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
    link("machine-learning", "ml-10-6-calibration", "10.6 — Probability calibration: when 0.8 should mean 80%", "10.6 — Hiệu chỉnh xác suất: khi 0,8 phải có nghĩa là 80%"),
  ],
});
