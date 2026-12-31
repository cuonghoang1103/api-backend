import { bai, h, p, loi, bang, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["The group-size rule separated fifty crowded rooms. Among the remaining hundred, some change occupants constantly while others host a single group for hours. LabFlow wants to know whether another staffing template is worth preparing. We will move two centres by hand and let k-means do the same job with all four columns.",
      "Chia theo cỡ nhóm đã tách được 50 phòng đông người. Trong 100 phòng còn lại có nơi đổi khách liên tục, nơi một nhóm ở suốt buổi. LabFlow muốn biết có đáng soạn thêm một mẫu lịch trực không. Ta sẽ tự dời hai tâm trên giấy rồi để k-means làm việc ấy với cả 4 cột."],
  noiDung: [
    h("Plant flags, assign rooms and move the flags",
      "Đặt cờ, chia phòng rồi dời cờ"),
    p("Imagine four rooms taking one, two, eight and nine bookings a day. We want two schedule templates, so we plant provisional flags at 1 and 8 visits. Room two is 1 step from the first flag and six from the second, putting it on the first team. Room nine is just one step from the second flag.",
      "Giả sử 4 phòng đón lần lượt 1, 2, 8 và 9 lượt mỗi ngày. Ta cần hai lịch mẫu nên cắm hai lá cờ tạm ở 1 và 8 lượt. Phòng hai cách cờ đầu 1 bước, cách cờ sau 6 bước nên về đội đầu. Phòng 9 thì chỉ cách cờ sau một bước."),
    p("Each team now moves its flag to the average of its assigned rooms. Adding 1 and 2 and dividing by 2 gives 1.5 for the first team. The second gets 8.5. Read from the lower row to the upper row and watch how each cross moves relative to the fixed round dots.",
      "Mỗi đội xin dời cờ đến mức trung bình của các phòng vừa nhận. Đội đầu cộng 1 với 2 rồi chia đôi được 1,5. Đội sau được 8,5. Hãy nhìn từ hàng dưới lên hàng trên xem mỗi dấu nhân dời bao xa so với các chấm tròn đứng yên."),
    hinh({x:[0,10],y:[0,3],truc:['visits','lượt','round','lượt tính'],ve:[{diem:[1,2,8,9].flatMap(x=>[[x,1],[x,2]])},{diem:[[1,1],[8,1],[1.5,2],[8.5,2]],kieu:'x',r:8,mau:'cam'},...[1,8].map(x=>({mui:[[x,1.13],[x+0.5,1.87]],mau:'tim'}))]}, 'Crosses move from 1 and 8 to 1.5 and 8.5. Dots are the rooms.', '2 dấu nhân dời từ 1 và 8 đến 1,5 và 8,5. Các chấm là phòng.'),
    p("Assign the rooms again and the teams stay the same, so the flags have nowhere else to go. That is a run of <strong>k-means</strong>. The k specifies how many clusters we request and the means are the averages used as centres. With four fields a flag carries four averages and need never coincide with any real room.",
      "Chia lại theo cờ mới thì vẫn hai đội cũ, dời thêm cũng chẳng đi đâu. Đó là một lần chạy <strong>k-means</strong>. Chữ k là số cụm ta yêu cầu, còn means là các giá trị trung bình dùng làm tâm. Với 4 cột thì mỗi cờ mang 4 số trung bình, nên có thể chẳng có phòng thật nào trùng đúng cờ."),
    h("Why move to the mean?",
      "Vì sao dời về trung bình?"),
    p("Initially two rooms sit on flags and the other two miss by one step. Squaring each distance and adding gives two. After moving, each of the four rooms misses by half a step and contributes a quarter, bringing the total to one. Compare the bars to see why even the rooms that started exactly at a centre give up a little ground.",
      "Lúc đầu 2 phòng nằm ngay dưới cờ, hai phòng còn lại lệch một bước. Bình phương từng độ lệch rồi cộng lại được 2. Sau khi dời, 4 phòng đều lệch nửa bước, mỗi phòng góp 1/4, tổng còn 1. Nhìn từng cột để thấy cả hai phòng vốn đang ở đúng tâm cũng chịu lùi ra đôi chút."),
    hinh({x:[0,5],y:[0,1.3],tenX:[[1,['Room 1','Phòng 1']],[2,['Room 2','Phòng 2']],[3,['Room 3','Phòng 3']],[4,['Room 4','Phòng 4']]],truc:['room order','thứ tự phòng','squared distance','khoảng cách bình phương'],ve:[{cot:[[0.8,0],[1.8,1],[2.8,0],[3.8,1]],be:0.32},{cot:[[1.2,0.25],[2.2,0.25],[3.2,0.25],[4.2,0.25]],be:0.32,mau:'cam'}]}, 'Before on the left of each pair, after on the right. Total falls from 2 to 1.', 'Mỗi cặp có cột trước bên trái, sau bên phải. Tổng giảm từ 2 xuống 1.'),
    p("The desk needs a single number to judge whether moving the flags helped the group as a whole. Scikit-learn calls it <strong>inertia</strong>, the sum of squared distances from rooms to their assigned centres. With flags fixed, sending each room to its nearest centre can only maintain or lower the total. With assignments fixed, moving each flag to the mean gives the smallest total. The algorithm alternates until the centres barely move or the iteration limit is reached.",
      "Quầy cần một con số để biết lần dời cờ vừa rồi có giúp cả đội gần tâm hơn không. Trong scikit-learn, số ấy gọi là <strong>inertia</strong>, tức tổng bình phương khoảng cách từ từng phòng đến tâm được giao. Khi chưa dời cờ, cho mỗi phòng về tâm gần nhất chỉ có thể giữ nguyên hoặc giảm tổng ấy. Đến lượt dời cờ, vị trí trung bình lại cho tổng nhỏ nhất với đội vừa nhận. Vì vậy máy cứ luân phiên chia phòng và dời cờ đến khi tâm gần như đứng yên hoặc hết số vòng cho phép."),
    p("One room ten steps away contributes a hundred, as much as a hundred rooms one step away. A single typing error can drag a centre far from its neighbours. Before blaming the algorithm, inspect the most distant records and check whether somebody put hours into the minutes field.",
      "Một phòng lệch 10 bước đóng góp 100, bằng 100 phòng lệch một bước. Chỉ một con số nhập nhầm cũng có thể kéo tâm ra xa. Trước khi trách thuật toán, hãy mở những dòng xa nhất và xem có ai nhập giờ vào cột phút không."),
    h("Try several starting arrangements",
      "Thử nhiều chỗ đặt cờ"),
    p("Two initial flags can land in the same crowd. After a few rounds both may share that crowd while another flag covers two distant groups. If moving a single flag no longer helps, the method can settle on a partition worse than one reached from another start. That is why we try multiple starts.",
      "2 cờ ban đầu có thể cùng rơi vào 1 đám đông. Sau vài vòng, cả hai cùng chia đám ấy trong khi 1 cờ khác phải gánh hai nhóm ở xa. Nếu dời riêng 1 cờ không còn có lợi, máy có thể dừng ở một cách chia còn thua cách bắt đầu khác. Đó là lý do cần khởi động nhiều lần."),
    p("The <code>k-means++</code> initialisation favours points far from existing centres when drawing the next one. In scikit-learn 1.10 automatic <code>n_init</code> uses one start with that scheme and ten with plain random initialisation. We request twenty starts explicitly for each k and retain the run with lowest inertia. Seed 42 makes the sequence repeatable.",
      "Cách chọn cờ <code>k-means++</code> ưu tiên những điểm còn cách xa các cờ đã có khi gieo cờ tiếp theo. Trong scikit-learn 1.10, đặt <code>n_init</code> ở chế độ tự động chỉ thử một lần với cách gieo ấy, 10 lần với cách chọn ngẫu nhiên thông thường. Ta ghi rõ 20 để mỗi giá trị k có 20 lần thử, giữ lần có inertia thấp nhất. Hạt giống 42 giúp lặp lại cả loạt thử."),
    h("What does one extra template buy?",
      "Thêm một lịch mẫu thì được gì?"),
    p("Read the four fields from the setup lesson’s labs.csv, keeping the style envelope sealed. Subtract each column’s own mean and divide by its standard deviation. A shift of 1 standard deviation in the morning share now carries as much weight as a similar shift in duration. Reconsider that choice if morning cover is the overriding purpose.",
      "Lấy 4 cột từ labs.csv của bài 0.1, vẫn để phong bì style đóng kín. Mỗi cột được trừ trung bình và chia cho độ lệch chuẩn của chính nó. Vì vậy bước chênh 1 độ lệch chuẩn ở tỷ phần buổi sáng có trọng lượng ngang một bước như thế ở thời lượng. Đây là lựa chọn cho bài này, nếu việc xếp ca phụ thuộc chủ yếu vào buổi sáng thì cần xem lại."),
    p("We also want to know whether each room really is closer to its peers than to the neighbouring group. Suppose its average distance to peers is 2 and the smallest average to another group is 5. The difference of three divided by five gives 0.6. This <strong>silhouette</strong> score subtracts average peer distance from the best other-group average and divides by the larger of the two, with values near 1 indicating separation, near 0 a border and negative values a closer rival.",
      "Ngoài độ gọn, ta muốn biết một phòng có thật sự gần bạn cùng nhóm hơn nhóm bên cạnh không. Chẳng hạn cách bạn cùng nhóm trung bình hai bước và cách nhóm khác gần nhất trung bình 5 bước, phần chênh 3 trên 5 được 0,6. Điểm <strong>silhouette</strong> lấy khoảng cách trung bình tới nhóm khác gần nhất trừ khoảng cách trung bình tới các bạn cùng nhóm, rồi chia cho số lớn hơn trong hai số. Điểm gần 1 là tách rõ, gần 0 là sát ranh, âm là bên khác còn gần hơn."),
    chay(`import pandas as pd
from sklearn.preprocessing import StandardScaler
d = pd.read_csv("labs.csv")
X = d[["bookings_per_day", "morning_share", "avg_minutes", "avg_group"]]
scale = StandardScaler()
Z = scale.fit_transform(X)
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
for k in range(1, 7):
    m = KMeans(n_clusters=k, n_init=20, random_state=42).fit(Z)
    print(k, round(m.inertia_, 2))
m = KMeans(n_clusters=3, n_init=20, random_state=42).fit(Z)
print(round(silhouette_score(Z, m.labels_), 3))
print(scale.inverse_transform(m.cluster_centers_).round(2))`,
`1 600.0
2 310.33
3 55.31
4 48.7
5 42.6
6 38.62
0.753
[[ 14.12   0.34  57.98   2.05]
 [  3.53   0.56 209.56   3.11]
 [  9.41   0.85  99.2   24.78]]`, 'python'),
    p("After reading labs.csv we select just four room measurements. The scaler learns its units from these columns and returns the standardised table Z. The loop uses the same Z for 1 through 6 centres, printing k and inertia each time. Keeping the ruler fixed lets us attribute a reduction to the extra centre rather than a change of units.",
      "Đọc labs.csv xong, ta chỉ lấy 4 cột mô tả phòng. Lệnh <code>fit_transform</code> học thước đo từ các cột ấy rồi trả bảng Z đã chuẩn hoá. Vòng lặp dùng cùng Z để thử từ 1 đến 6 tâm, mỗi lần in k và inertia. Nhờ dùng chung thước đo, ta mới biết mức giảm đến từ việc thêm tâm chứ không phải đổi đơn vị."),
    p("After the loop, m holds the six-centre fit. We refit with three centres to compute mean silhouette from the room assignments, then reverse the scaling to express centres in visits, shares, minutes and people. Before naming the groups, look for the point where the line connecting the six values suddenly flattens.",
      "Sau vòng lặp, biến m đang giữ kết quả 6 tâm. Ta học lại với ba tâm để tính điểm silhouette trung bình từ nhãn cụm của từng phòng, rồi dùng <code>inverse_transform</code> đổi các tâm về lượt, tỷ phần, phút và người. Trước khi đọc tên từng nhóm, hãy nhìn chỗ đường nối 6 số đột ngột bớt dốc."),
    hinh({x:[0,7],y:[0,650],truc:['k','k','inertia','tổng bình phương'],ve:[{gay:[[1,600],[2,310.33],[3,55.31],[4,48.7],[5,42.6],[6,38.62]]},{diem:[[3,55.31]],chu:'55.31',mau:'cam',lech:[20,-14]}]}, 'The elbow is near three centres.', 'Đường gấp rõ ở khoảng ba tâm.'),
    p("Going from 2 to 3 cuts the total by 255.02. A fourth centre saves just 6.61. Looking for this abrupt drop in marginal benefit is the <strong>elbow method</strong>. If the curve bends smoothly throughout, compare stability and how many templates staff can actually manage instead of forcing an elbow.",
      "Từ 2 lên 3, tổng giảm 255,02. Thêm tâm thứ 4 chỉ giảm 6,61. Cách tìm chỗ lợi ích bắt đầu giảm mạnh gọi là <strong>phương pháp khuỷu tay</strong>. Nếu đường cứ cong đều, đừng cố chỉ ra 1 khuỷu, hãy so độ ổn định và số lịch thực sự quản được."),
    p("The first centre suggests fourteen short bookings a day, the second just over three visits lasting nearly 210 minutes each, and the third parties near twenty-five with 85% of visits in the morning. Try schedules for frequent handovers, long sessions and large morning groups. The 0.753 score suggests separation on this ruler without measuring a minute of labour saved.",
      "Tâm đầu khoảng 14 lượt ngắn mỗi ngày, tâm 2 chỉ hơn 3 lượt nhưng mỗi lượt gần 210 phút, tâm cuối đón nhóm gần 25 người và 85% lượt vào buổi sáng. Có thể thử ba lịch riêng cho bàn giao liên tục, buổi dài và nhóm đông buổi sáng. Điểm 0,753 cho thấy các cụm khá tách trên thước đã chọn, chưa đo được 1 phút công nào tiết kiệm."),
    p("Suppose the desk receives one more diary tomorrow. Use the stored means and standard deviations from the 150 rooms to transform its four numbers, then compare it with the three existing centres. Computing a fresh mean from one room would subtract each value from itself. Every new room processed that way would turn into the same four zeros.",
      "Giả sử ngày mai quầy nhận thêm một sổ. Hãy lấy trung bình và độ lệch chuẩn đã lưu của 150 phòng để đổi 4 con số mới, rồi so với ba tâm đã học. Nếu lại tính trung bình trên đúng một phòng mới, sau khi trừ chính nó cả 4 cột đều thành 0. Phòng nào qua cách xử lý ấy cũng giống nhau."),
    p("A room far from every centre still has a nearest one. Send the distance along with the suggested schedule so staff can recognise cases that deserve another look at the diary. Lesson 9.4 will use that distance to prioritise reviews.",
      "Một phòng cách xa cả ba tâm vẫn có tâm gần nhất. Lúc bàn giao, nên gửi cả khoảng cách lẫn tên lịch đề xuất để người trực nhận ra khi nào phải mở sổ đọc lại. Bài 9.4 sẽ dùng chính khoảng cách đó để xếp thứ tự kiểm tra."),
    loi("Always taking the smallest inertia can end with a flag per room, right back where we started. K-means favours compact roughly spherical groups of comparable scale and can split elongated groups or merge a small group with a populous neighbour. Inspect the shapes and membership counts as well.",
      "Chọn k lớn nhất vì tổng sai lệch nhỏ nhất sẽ dẫn đến mỗi phòng 1 cờ, quay lại đúng việc ban đầu. K-means còn dễ cắt đôi cụm dài hoặc gộp cụm nhỏ cạnh cụm đông vì ưu tiên các đám gọn gần hình cầu, kích thước tương tự. Hãy xem cả hình và số phòng từng cụm."),
  ],
  may: true, phut: 30,
  viec: [
    ["Lock three clusters and change the seed to seven. Compare room pairings with adjusted Rand, an agreement score corrected for chance that reaches one for identical partitions even if the cluster IDs swap.",
      "Chốt ba cụm rồi đổi hạt giống thành 7. So cách ghép từng cặp phòng bằng adjusted Rand, điểm đồng thuận có trừ phần trùng tình cờ, bằng một khi hai cách ghép giống hệt dù đổi số cụm cho nhau."],
    ["Now open the envelope and cross-tabulate cluster against usage style. Name each schedule by observed behaviour.",
      "Giờ mới mở phong bì và lập bảng đếm theo cụm và kiểu sử dụng. Đặt tên mỗi lịch bằng hành vi quan sát được."],
  ],
  giai: [
    chay(`from sklearn.metrics import adjusted_rand_score
b = KMeans(n_clusters=3, n_init=20, random_state=7).fit(Z)
print(round(adjusted_rand_score(m.labels_, b.labels_), 3))
print(pd.crosstab(m.labels_, d["style"]).to_numpy())
print(sorted(d["style"].unique()))`,
`1.0
[[50  0  0]
 [ 0 50  0]
 [ 0  0 50]]
['open', 'research', 'teaching']`, 'python'),
    bang([['Cluster','Cụm'],'open','research','teaching'],['0','<strong>50</strong>','0','0'],['1','0','<strong>50</strong>','0'],['2','0','0','<strong>50</strong>']),
    p("Run b uses seed 7 while m retains the result from 42. Agreement of 1.0 tells us every pair of rooms is grouped the same way. Only now do we open style for the cross-tabulation and print the names alphabetically to identify the columns.",
      "Lần chạy b dùng hạt giống 7, còn m giữ kết quả với 42. Điểm đồng thuận 1,0 cho biết mọi cặp phòng được ghép giống nhau. Đến đây mới mở cột style để đếm, rồi in tên các kiểu theo thứ tự chữ cái để biết mỗi cột số thuộc về ai."),
    p("The first row puts all 50 fast-turnover rooms in the open category. The other rows match research and teaching just as neatly. The generator produced three fairly distinct patterns, so with new diaries we would still inspect borderline rooms to see whether the suggested roster works.",
      "Nhìn hàng đầu, cả 50 phòng đổi khách nhanh đều thuộc kiểu open. Hai hàng sau cũng khớp trọn với research và teaching. Vì bộ sinh đã tạo ba kiểu khá rõ, lần tới khi nhận sổ mới ta vẫn cần mở vài sổ sát ranh để xem lịch gợi ý có dùng được không."),
  ],
  tuKiem: [
    [["Must a centre be an actual room?",
      "Tâm có cần là một phòng thật?"],
      ["A centre averages each column. One and 0.5 visits a day is a legitimate representative rate.",
      "Tâm là trung bình từng cột. Mức 1,5 lượt mỗi ngày vẫn có thể đại diện cho một cụm."]],
    [["Can we score a single cluster with silhouette?",
      "Một cụm có so silhouette được không?"],
      ["There is no rival group for comparison. We computed the score at 3 clusters instead.",
      "Không có nhóm khác để so. Vì thế bài chỉ tính ở ba cụm."]],
    [["Does renaming a cluster change the partition?",
      "Đổi tên cụm có đổi cách chia?"],
      ["Pairs assigned together remain together. Cluster numbers are temporary names.",
      "Các cặp cùng cụm vẫn đi cùng nhau. Số hiệu nhóm chỉ là tên tạm."]],
    [["Why restore minutes?",
      "Vì sao đổi tâm về phút?"],
      ["Standardised values help compare distances. A scheduler needs to know how long a session lasts.",
      "Điểm chuẩn hoá giúp so khoảng cách. Người xếp ca lại cần biết buổi kéo dài bao lâu."]],
  ],
  phongVan: [
    [["Why three groups?",
      "Vì sao chọn 3?"],
      ["“The gains fell sharply after three and each centre suggested a different roster. I checked another seed before looking at hidden labels.”",
      "“Tôi thấy lợi ích giảm mạnh sau 3 và mỗi tâm gợi ra một lịch khác. Tôi kiểm lại bằng hạt giống khác trước khi xem nhãn ẩn.”"]],
    [["When would you drop k-means?",
      "Khi nào bỏ k-means?"],
      ["“I inspect borderline rooms and cluster shapes. If rooms with the same needs repeatedly get split, I would reconsider the ruler or grouping method.”",
      "“Tôi xem các điểm sát ranh và hình dạng cụm. Nếu những phòng cùng nhu cầu bị cắt đôi thường xuyên, tôi sẽ xem lại thước đo hoặc cách phân nhóm.”"]],
  ],
  tiep: link("machine-learning", "ml-9-3-pca", "9.3 — PCA for dimensionality reduction", "9.3 — PCA để giảm chiều dữ liệu"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
  ],
});
