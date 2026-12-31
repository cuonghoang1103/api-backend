import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["Thirty room diaries have arrived at LabFlow and the desk has time to read just four closely before the shift changes. Each room needs a suggested roster and the attendants need a shortlist of cases worth checking. We will combine scaling, PCA and k-means and find a room the two-dimensional map almost hides.",
      "Có ba mươi sổ phòng mới chuyển tới LabFlow và trước giờ đổi ca chỉ đọc kỹ được bốn sổ. Quầy cần một lịch gợi ý cho từng phòng và một danh sách ngắn những chỗ nên xem lại. Ta sẽ ghép chuẩn hoá, PCA và k-means rồi tìm một phòng suýt bị bản đồ hai chiều che mất."],
  noiDung: [
    h("Nearest can still be far away",
      "Gần nhất chưa chắc đã gần"),
    p("Suppose two schedule templates sit at (1,1) and (7,1) on a map. Room A lies at (2,1), just one step from the first. Room B at (4,5) lies three across and four up from that template, a straight-line distance of five. It also lies five steps from the other template. Follow the two segments ending at B.",
      "Giả sử trên sơ đồ có hai lịch mẫu đặt tại (1,1) và (7,1). Phòng A ở (2,1), chỉ cách mẫu đầu một bước. Phòng B ở (4,5), sang ngang ba bước rồi lên bốn bước từ mẫu đầu nên đường chim bay dài năm. Từ mẫu sau đến B cũng dài năm. Hãy nhìn hai đoạn cùng kết thúc ở B."),
    hinh({x:[0,8],y:[0,6],vuong:true,ve:[{diem:[[1,1],[7,1]],kieu:'x',r:8},{doan:[[1,1],[2,1]],mau:'la'},{doan:[[1,1],[4,5]],net:'dut',chu:'5'},{doan:[[7,1],[4,5]],net:'dut',chu:'5'},{diem:[[2,1]],chu:'A',mau:'la'},{diem:[[4,5]],chu:'B',mau:'cam'}]}, 'B is five units from either cross. A is one unit from its nearest cross.', 'B cách cả hai dấu nhân năm đơn vị. A chỉ cách tâm gần nhất một đơn vị.'),
    p("If forced to pick a schedule the model still assigns B to one side even though neither is nearby. Keep the <strong>distance to the nearest centre</strong> alongside the cluster number. For A the smaller of one and five is one. For B the smaller of five and five remains five. Reading B first is a review suggestion, not evidence that the room is faulty.",
      "Nếu buộc chọn một lịch, máy vẫn gán B cho một bên dù chẳng bên nào thật gần. Vì vậy ngoài số hiệu cụm, ta giữ thêm <strong>khoảng cách tới tâm gần nhất</strong>. Với A lấy số nhỏ hơn giữa một và năm được một, với B lấy số nhỏ hơn giữa năm và năm vẫn là năm. Đọc B trước là một đề nghị kiểm tra, chưa phải kết luận phòng có vấn đề."),
    p("Put C at (4,1). It is just as undecided between schedules because both are three steps away, yet it is less unusual than B. Choosing between options and finding any adequate option are distinct questions. Inspect the gap between the two smallest distances for the former and the smallest distance itself for the latter.",
      "Thử đặt C ở (4,1). C cũng phân vân giữa hai lịch vì cả hai cùng cách ba bước, nhưng ít xa lạ hơn B. Một câu hỏi là có dễ chọn giữa hai lịch không, câu kia là có lịch nào hợp không. Muốn trả lời câu đầu, hãy xem hai khoảng cách nhỏ nhất chênh nhau bao nhiêu. Muốn trả lời câu sau, xem khoảng cách nhỏ nhất."),
    h("From room schedules to customer segments",
      "Từ lịch phòng sang phân khúc khách"),
    p("Imagine the desk also prepares guidance for visitors. Someone with eight reservations this month, most recently yesterday, might appreciate a shortcut to a familiar schedule. Somebody who booked once three weeks ago might need help choosing equipment again. Grouping people by behaviour to offer different assistance is customer segmentation.",
      "Hình dung quầy cũng phải soạn hướng dẫn cho khách. Một người đặt tám lần trong tháng, lần cuối hôm qua, có thể cần đường tắt tới lịch quen. Người khác chỉ đặt một lần cách đây ba tuần có thể cần xem lại cách chọn thiết bị. Chia người dùng theo hành vi để phục vụ khác nhau như vậy là phân khúc khách hàng."),
    p("Each row must now represent one visitor. Pick a common cutoff date, count bookings over the preceding thirty days and record days since the latest visit. Someone who never booked has no latest date. Entering zero would make that person look active today, so a separate first-visit rule is easier to defend.",
      "Mỗi dòng lúc này phải đại diện cho một khách. Chọn cùng ngày chốt, đếm lượt trong ba mươi ngày trước đó và ghi số ngày từ lần gần nhất. Người chưa đặt lần nào không có ngày gần nhất, điền số không sẽ biến họ thành người vừa đặt hôm nay. Để nhóm này nhận hướng dẫn lần đầu bằng một luật riêng dễ giải thích hơn."),
    p("After grouping, inspect visitors near each centre and near its edges to verify the descriptions. “Frequent bookers” describes something observed. “About to leave” predicts a future outcome that needs later evidence. If everyone ends up receiving identical instructions, there is little reason to maintain the segmentation.",
      "Sau khi chia, hãy lấy vài người sát tâm và vài người ở rìa để kiểm mô tả nhóm có đúng không. Tên “đặt thường xuyên” tả được điều đã quan sát. Tên “sắp rời bỏ” lại dự đoán tương lai, cần kết cục về sau để kiểm. Nếu các nhóm đều nhận cùng một hướng dẫn, chưa cần duy trì bộ phân khúc."),
    h("Keep the three operations together for new diaries",
      "Đóng gói ba bước cho sổ mới"),
    p("Return to labs.csv from the setup lesson. Pretend the first 120 rooms were already on file and the last thirty have just arrived. This row split rehearses processing unfamiliar rooms. Room IDs carry no date information, and earlier lessons already explored the table, so use this as a handover exercise without claiming independent evidence of future performance.",
      "Quay lại labs.csv từ bài cài đặt. Ta giả làm đã nhận 120 phòng đầu, còn 30 phòng cuối vừa chuyển tới. Đây là cách chia theo dòng để tập xử lý phòng chưa gặp, mã phòng không phải ngày tháng. Bài trước đã xem cả bảng nên đợt này chỉ minh hoạ cách bàn giao, không dùng để tuyên bố hiệu quả trên dữ liệu hoàn toàn mới."),
    p("First learn means and standard deviations for the four fields. Next find two projection directions and finally place three centres in that learned plane. A <strong>pipeline</strong> feeds each operation’s output to the next. Keeping them together ensures that new diaries always pass through the rulers learned from the earlier ones.",
      "Bước đầu học trung bình và độ lệch chuẩn của bốn cột. Bước hai tìm hai hướng chiếu, bước ba đặt ba tâm ngay trên mặt phẳng vừa học. Gói ba bước thành một <strong>pipeline</strong>, tức chuỗi xử lý dùng đầu ra bước trước làm đầu vào bước sau, giúp sổ mới luôn đi qua đúng bộ thước cũ."),
    chay(`import pandas as pd
from sklearn.preprocessing import StandardScaler
d = pd.read_csv("labs.csv")
X = d[["bookings_per_day", "morning_share", "avg_minutes", "avg_group"]]
from sklearn.pipeline import make_pipeline
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
pipe = make_pipeline(StandardScaler(), PCA(2, svd_solver="full"),
                     KMeans(n_clusters=3, n_init=20, random_state=42))
pipe.fit(X[:120])
print(X[:120].groupby(pipe.predict(X[:120])).mean().round(2).to_numpy())
review = d.iloc[120:][["lab_id"]].copy()
review["cluster"] = pipe.predict(X[120:])
review["distance"] = pipe.transform(X[120:]).min(axis=1)
print(review.nlargest(4, "distance").round(3).to_string(index=False))`,
`[[ 14.05   0.35  57.     2.05]
 [  3.57   0.55 206.6    3.1 ]
 [  9.28   0.85 100.65  24.86]]
 lab_id  cluster  distance
    130        2     0.812
    127        2     0.769
    128        1     0.744
    123        0     0.733`, 'python'),
    p("Fitting receives just 120 rows and never sees style. To interpret each cluster we use the predicted IDs to group the original records and take averages. This gives actual average party sizes in the group without trying to infer them from the compressed coordinates.",
      "Lệnh <code>fit</code> chỉ nhận 120 hàng và không có cột style. Để đọc ý nghĩa từng cụm, ta dùng <code>predict</code> lấy số hiệu rồi gom các dòng gốc theo số ấy để tính trung bình. Làm vậy cho biết nhóm thực sự đón bao nhiêu người, tránh phải đoán từ toạ độ sau khi nén."),
    p("The first row suggests fast turnover at about fourteen bookings per day and 57 minutes per session. The second has just 3.57 bookings averaging over three hours. The final group averages nearly twenty-five people and a morning share of 0.85. Store these descriptions because after another fit the same numeric ID could refer to a different group.",
      "Hàng đầu cho lịch đổi khách nhanh, khoảng 14 lượt mỗi ngày và 57 phút mỗi lượt. Hàng thứ hai chỉ 3,57 lượt nhưng thường kéo dài hơn ba giờ. Hàng cuối có gần 25 người một nhóm, tỷ phần sáng 0,85. Ghi kèm ba mô tả này vì sau khi học lại, cùng một số hiệu có thể chỉ một nhóm khác."),
    p("With k-means at the end, transforming a room returns three distances, one column per centre. Take the minimum across each row and retain the four largest minima together with room IDs. Read the four bars from left to right and pay attention to the final pair.",
      "Cuối chuỗi là k-means nên <code>transform</code> trả ba khoảng cách mỗi phòng, mỗi cột ứng với một tâm. Lấy số nhỏ nhất theo chiều ngang từng hàng rồi giữ bốn hàng cao nhất cùng mã phòng. Nhìn độ cao bốn cột từ trái qua phải và chú ý hai cột cuối."),
    hinh({x:[0,5],y:[0,1],truc:['rank','hạng','distance','khoảng cách'],ve:[{cot:[[1,0.812],[2,0.769],[3,0.744],[4,0.733]],be:0.6},...[130,127,128,123].map((id,i)=>({chu:String(id),tai:[i+1,[0.812,0.769,0.744,0.733][i]+0.06]}))]}, 'Room IDs above the bars. The last two distances differ by 0.011 at displayed precision.', 'Mã phòng nằm trên cột. Hai cột cuối chênh 0,011 theo số đã làm tròn.'),
    p("Rooms 128 and 123 differ by just 0.011 at the precision shown. Stopping at three on a busy day would inspect one and defer the other despite the tiny gap. Four comes from available staff time. A top-four query still supplies four names on a day when every diary is ordinary.",
      "Phòng 128 và 123 chỉ cách nhau 0,011 theo số in ra. Cắt danh sách ở ba vì quầy bận sẽ làm một phòng được xem còn phòng kia phải chờ, dù khác biệt nhỏ. Con số bốn xuất phát từ thời gian của người trực, nên cả khi sổ nào cũng bình thường, cách lấy bốn dòng vẫn trả đủ bốn."),
    h("Which unusual cases fall outside the page?",
      "Điểm lạ nào nằm ngoài mặt giấy?"),
    p("Imagine two rooms next to each other on the map, one hosting unusually large parties for its session length. If that combination lies in a direction PCA discarded, distance on paper cannot reveal it. Reconstruct each room in the original four standardised fields and measure the length of the gap to the actual record. We call this length the reconstruction residual.",
      "Tưởng tượng hai phòng giống nhau trên hình nhưng một phòng luôn nhận nhóm đông bất thường so với thời lượng. Nếu sự kết hợp ấy nằm ở hướng PCA bỏ đi, khoảng cách tới tâm trên giấy không nhìn ra được. Hãy dựng ngược mỗi phòng về bốn cột chuẩn hoá rồi đo độ dài đoạn từ bản dựng đến bản gốc, gọi là phần dư tái tạo ở đây."),
    p("For differences of three units in one field and four in another with two fields exact, that length is five just like the route to B. This score asks how much the map lost. Centre distance asks how unusual the visible location is within the partition. A room can lead one list while missing the other entirely.",
      "Nếu lệch ba đơn vị ở một cột, bốn ở cột khác và hai cột còn lại khớp hẳn, phần dư dài năm giống đường đi tới B. Điểm này hỏi bản đồ bỏ sót bao nhiêu, còn khoảng cách tới tâm hỏi vị trí đã vẽ khác nhóm tới đâu. Một phòng có thể đứng đầu một danh sách và vắng hẳn trong danh sách kia."),
    loi("Seeing many distant rooms in one group can make staff suspect a batch of input errors. A naturally broad cluster will often contribute more names to a common list. Compare with peers in that cluster and record review outcomes, including correct diaries assigned an unsuitable template.",
      "Thấy một cụm có nhiều phòng xa tâm, người trực nghi cả cụm nhập sai. Một cụm vốn trải rộng sẽ thường góp nhiều tên hơn vào danh sách chung. Hãy so thêm với những phòng cùng cụm và ghi kết quả đọc sổ, kể cả khi sổ đúng nhưng lịch đề xuất không hợp."),
  ],
  may: true, phut: 30,
  viec: [
    ["Keep the fitted pipeline unchanged. Use its first two steps to compute residuals for thirty rooms and print the three highest alongside centre distances. Compare against the earlier four IDs.",
      "Giữ nguyên chuỗi đã học. Lấy hai bước đầu để tính phần dư cho ba mươi phòng, in ba phòng cao nhất kèm khoảng cách tới tâm và đối chiếu bốn mã lúc trước."],
    ["Inspect the four original fields for the two rooms farthest from their centres and match IDs. Reserve one of four review slots for the largest reconstruction loss. Write the revised list and identify the deferred room.",
      "Mở bốn cột gốc của hai phòng xa tâm nhất, ghép đúng mã. Nếu dành một trong bốn lượt đọc cho phòng mất nhiều thông tin nhất, hãy viết danh sách mới và nêu phòng phải chờ."],
  ],
  giai: [
    chay(`import numpy as np
z = pipe[0].transform(X[120:])
pc = pipe[1]
back = pc.inverse_transform(pc.transform(z))
review["residual"] = np.linalg.norm(z - back, axis=1)
print(review.nlargest(3, "residual").round(3).to_string(index=False))
print(d.loc[d.lab_id.isin(review.nlargest(2, "distance").lab_id), X.columns].to_numpy())`,
` lab_id  cluster  distance  residual
    139        2     0.456     1.204
    123        0     0.733     0.682
    128        1     0.744     0.667
[[13.26  0.93 92.   27.1 ]
 [10.98  0.95 87.   30.8 ]]`, 'python'),
    p("The last rows follow the original order, 127 then 130. Room 130 averages 30.8 people with 95% morning visits, worth checking against the large-group roster. Room 139 lies only 0.456 from its centre but leads on residual at 1.204. Keep 130, 127 and 128 and add 139, deferring 123.",
      "Hai hàng cuối theo thứ tự sổ gốc, phòng 127 rồi 130. Phòng 130 đón trung bình 30,8 người với 95% lượt buổi sáng, đáng kiểm lịch đón nhóm đông. Phòng 139 chỉ cách tâm 0,456 nhưng phần dư 1,204 cao nhất. Giữ 130, 127, 128 rồi thêm 139 thì 123 phải chờ."),
    p("Try drafting a concrete handover note for the next shift. “Room 130 has larger groups than our usual morning template. Check seating before assigning staff.” That gives the reader a field to open and a question to settle. A note saying only “high score” would leave the attendant guessing whether it refers to the absence forecast from the previous chapter or a distance on this map.",
      "Thử viết phiếu bàn giao cho ca sau bằng một câu cụ thể. “Phòng 130 có nhóm đông hơn mức quen thuộc của lịch sáng, cần kiểm số ghế trước khi xếp ca.” Câu đó cho người đọc biết nên mở cột nào và kiểm điều gì. Nếu chỉ ghi “điểm cao”, người trực phải tự đoán đó là điểm vắng của chương trước hay khoảng cách của chương này."),
  ],
  tuKiem: [
    [["Why take the minimum within each row?",
      "Vì sao dùng min theo hàng?"],
      ["Each row contains three options for one room. Taking minima down columns would instead find the closest room for each centre.",
      "Mỗi hàng chứa ba lựa chọn cho cùng một phòng. Lấy nhỏ nhất theo cột dọc sẽ tìm phòng gần mỗi tâm nhất, sai câu hỏi."]],
    [["Does distance prove a data error?",
      "Phòng xa tâm có sai dữ liệu không?"],
      ["An unusual room may be recorded accurately. Check its diary or ask an operator before changing anything.",
      "Một phòng đặc thù vẫn có thể ghi đúng. Cần mở sổ hoặc hỏi người vận hành trước khi sửa."]],
    [["Why avoid refitting on the thirty rooms?",
      "Vì sao không học lại trên 30 phòng?"],
      ["Both rulers and centres could change. The roster descriptions may no longer match the new IDs.",
      "Thước đo và tâm có thể cùng thay đổi. Khi đó lịch đặt tên từ trước không còn gắn chắc với số hiệu mới."]],
    [["Must coincident dots have equal residuals?",
      "Hai phòng cùng vị trí có cùng phần dư không?"],
      ["The discarded directions may differ. The original records can therefore lie different distances from their reconstructions.",
      "Các hướng bị bỏ có thể khác nhau. Vì vậy hai bản gốc có thể cách bản dựng những đoạn khác nhau."]],
  ],
  phongVan: [
    [["How would you evaluate the review list?",
      "Đánh giá danh sách kiểm tra thế nào?"],
      ["“I would count how many of the four need roster changes or data corrections. Occasionally I would also sample outside the list to learn what we miss.”",
      "“Tôi ghi trong bốn sổ có bao nhiêu sổ cần đổi lịch hoặc sửa dữ liệu. Thỉnh thoảng tôi lấy thêm mẫu ngoài danh sách để xem mình bỏ sót gì.”"]],
    [["Why avoid automatic schedule changes?",
      "Vì sao chưa tự sửa lịch?"],
      ["“Distance only tells me how far a room is from a learned pattern. I would verify the reason and whether a schedule change helps before automating the decision.”",
      "“Khoảng cách chỉ cho biết khác với nhóm đã học. Tôi cần xác nhận lý do và xem đổi lịch có giúp người trực trước khi cho máy quyết.”"]],
  ],
  tiep: link("machine-learning", "ml-9-5-goi-y-co-ban", "9.5 — Recommender systems (1): popularity, content-based and collaborative filtering", "9.5 — Hệ gợi ý (1): theo độ phổ biến, theo nội dung và lọc cộng tác"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-13-2-pca-gaussian", "13.2 — PCA plus a multivariate Gaussian: an anomaly score from first principles", "13.2 — PCA cộng Gaussian nhiều chiều: điểm bất thường từ nguyên lý gốc"),
    link("machine-learning", "ml-9-8-isolation-forest", "9.8 — Anomaly detection with Isolation Forest and Local Outlier Factor", "9.8 — Phát hiện bất thường với Isolation Forest và Local Outlier Factor"),
  ],
});
