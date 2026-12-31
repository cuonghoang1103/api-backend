import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["The team looking after 150 LabFlow rooms would like a handful of staffing templates instead of reading every booking diary each morning. The diaries contain times and group sizes, but nobody has marked which schedule each room deserves. We will frame a question without an answer key and build a simple alternative for later methods to beat.",
      "Đội phụ trách 150 phòng LabFlow muốn soạn vài mẫu lịch trực thay vì mở từng sổ đặt chỗ mỗi sáng. Trong sổ có giờ giấc và cỡ nhóm, nhưng chưa ai ghi phòng nào nên dùng mẫu nào. Ta sẽ tìm cách đặt câu hỏi khi không có đáp án và dựng một phương án đơn giản để bài 9.2 sẽ dùng để đối chiếu."],
  noiDung: [
    h("Two ways an answer can be missing",
      "Chỗ trống trong sổ có 2 nghĩa"),
    p("When the desk asks who will miss a visit, tomorrow’s attendance register can settle today’s prediction. Outcomes from past bookings play the role of a teacher marking our work. In <strong>supervised learning</strong> each labelled training example comes with a target answer, also called its label.",
      "Khi quầy hỏi ai sẽ vắng, ngày mai ta có thể mở sổ điểm danh để biết hôm nay đoán đúng không. Kết cục đã ghi của những lần trước đóng vai trò người sửa bài. Đó là <strong>học có giám sát</strong>, trong đó mỗi ví dụ dùng để học có một đáp án đích, còn gọi là nhãn."),
    p("Waiting another day may never settle which rooms operate alike. Two rooms busy in the morning could share staffing hours even if one admits individuals and the other whole classes. Pairing them might be a poor decision for setting out chairs. Nobody has specified a single correct grouping for both jobs.",
      "Còn câu hỏi “những phòng nào vận hành giống nhau” thì đợi thêm 1 ngày chưa chắc có ai trả lời. Hai phòng cùng đông vào buổi sáng có thể dùng chung lịch trực, dù một phòng đón từng người còn phòng kia đón cả lớp. Nếu cần chuẩn bị ghế, cách ghép đó lại không ổn. Chưa có ai quy định một cách ghép duy nhất đúng cho cả hai việc."),
    p("<strong>Unsupervised learning</strong> looks for structure among observations without a target column directing the search. One task is <strong>clustering</strong>, collecting rows that resemble each other according to a chosen measure. Another is finding a few axes that summarise much of the variation so the desk can inspect it on one sheet.",
      "<strong>Học không giám sát</strong> tìm cấu trúc trong các cột quan sát mà không có cột đáp án hướng dẫn. Một việc thường làm là <strong>phân cụm</strong>, ghép những dòng giống nhau theo một cách đo đã chọn. Việc khác là tìm vài trục tóm được nhiều khác biệt để người trực xem trên một trang giấy."),
    h("Four rooms and two defensible partitions",
      "4 phòng và hai cách chia đều có lý"),
    p("Start with four rooms in a mock diary. A has two visits per day with two people each. B also has two visits but ten people at a time. C and D have eight visits each, with groups of 2 and ten respectively. If each visit needs one key handover, find the two rooms needing the fewest handovers.",
      "Thử 4 phòng nhỏ trong sổ nháp. A đón 2 lượt mỗi ngày, mỗi lượt hai người. B cũng 2 lượt nhưng mỗi lượt 10 người. C và D cùng 8 lượt, cỡ nhóm lần lượt là 2 và 10. Nếu mỗi lượt phải bàn giao chìa một lần, hãy tìm hai phòng cùng cần bàn giao ít nhất."),
    hinh({x:[0,10],y:[0,12],truc:['visits','lượt','people','người'],ve:[{vung:[[0,0],[5,0],[5,12],[0,12]]},{doan:[[5,0],[5,12]],net:'dut'},...[[2,2],[2,10],[8,2],[8,10]].map((pt,i)=>({diem:[pt],chu:'ABCD'[i]}))]}, 'A and B share a low handover workload.', 'A và B cùng ít lần bàn giao chìa.'),
    p("A and B sit together on the left because each needs two handovers per day. Leave every dot exactly where it is and give the chart to the person arranging chairs. Find the pair needing only two chairs per visit.",
      "A và B cùng nằm bên trái vì mỗi ngày chỉ giao chìa hai lần. Giờ giữ từng chấm đúng chỗ cũ nhưng thay người đọc bằng nhân viên xếp ghế. Hãy tìm cặp chỉ cần 2 ghế cho mỗi lượt."),
    hinh({x:[0,10],y:[0,12],truc:['visits','lượt','people','người'],ve:[{vung:[[0,0],[10,0],[10,6],[0,6]],mau:'cam'},{doan:[[0,6],[10,6]],net:'dut'},...[[2,2],[2,10],[8,2],[8,10]].map((pt,i)=>({diem:[pt],chu:'ABCD'[i]}))]}, 'For chairs A now belongs with C.', 'Khi tính ghế, A lại đi với C.'),
    p("A now belongs with C although no data changed. We supplied both dividing lines to illustrate a purpose. No algorithm learned them. If seating is the only issue and a capacity rule already settles it, use that rule. Clustering becomes interesting when we want to discover combinations of several characteristics that nobody has specified yet.",
      "A chuyển sang cùng C mà chẳng có dòng nào bị sửa. Hai vạch ở hình do ta chọn để minh hoạ mục đích, máy chưa học gì cả. Nếu số ghế là điều duy nhất cần biết và đã có sức chứa quy định, cứ dùng quy định ấy. Chỉ nên thử phân cụm khi muốn khám phá những kiểu phối hợp nhiều đặc điểm chưa biết trước."),
    h("Keep what the desk can actually observe",
      "Giữ lại những gì người trực thật sự thấy"),
    p("Open labs.csv from the setup lesson’s dataset linked below. This time a row represents one room, a change from individual reservations. Visits per day, the share in the morning, average duration in minutes and average group size form its profile. Group sizes can include fractions because each figure averages several visits.",
      "Mở labs.csv từ bộ dữ liệu trong bài 0.1. Lần này mỗi dòng là một phòng, khác hẳn 1 lượt đặt ở chương trước. Số lượt mỗi ngày, tỷ phần buổi sáng, thời lượng trung bình theo phút và số người trung bình mỗi nhóm tạo nên hồ sơ của phòng. Cỡ nhóm có phần thập phân vì đã lấy trung bình qua nhiều lượt."),
    p("The generator left a column called <code>style</code> recording the usage pattern that produced each room. Treat it as a sealed envelope to open only after settling on a grouping. A room ID is there to locate the right diary afterwards. Consecutive identifiers have no inherent reason to need similar staffing.",
      "Bộ sinh còn để lại cột <code>style</code> ghi kiểu sử dụng lúc tạo từng phòng. Coi cột này như phong bì dán kín, dành đến lúc đã chốt cách chia mới mở ra đối chiếu. Mã phòng chỉ để tìm đúng sổ sau khi phân tích. Hai số phòng liền nhau chẳng có lý do gì phải cần cùng lịch trực."),
    chay(`import pandas as pd
d = pd.read_csv("labs.csv")
X = d[["bookings_per_day", "morning_share", "avg_minutes", "avg_group"]]
print(X.shape, X.isna().sum().sum())
print(X.head(3).to_numpy())
print(X.mean().round(2).tolist())
print(X.corr().round(2).iloc[0].tolist())`,
`(150, 4) 0
[[  8.93   0.76 130.    22.8 ]
 [  4.46   0.57 204.     4.2 ]
 [ 14.19   0.45  77.     2.6 ]]
[9.02, 0.58, 122.25, 9.98]
[1.0, -0.31, -0.91, 0.02]`, 'python'),
    p("After reading labs.csv we name all four fields explicitly to keep IDs and answers out of X. The first print reports 150 rows, 4 columns and 0 missing cells by summing missing entries within each column and then across columns. A morning share of 1.2 would still pass that check. For incoming diaries also check that shares fall between 0 and 1 and that durations are positive.",
      "Sau khi đọc labs.csv, ta gọi tên đủ 4 cột để khỏi vô tình mang mã phòng hoặc đáp án vào X. Dòng in đầu cho biết bảng có 150 hàng, 4 cột và 0 ô thiếu vì ta cộng số ô trống từng cột rồi cộng cả bảng. Tuy vậy, nếu ai nhập tỷ phần buổi sáng là 1,2 thì ô ấy vẫn có dữ liệu. Khi nhận sổ mới, hãy kiểm thêm tỷ phần có nằm giữa 0 và 1, thời lượng có dương hay không."),
    p("Among the first three rooms the second has the fewest bookings yet averages 204 minutes. The third takes more visits but averages just 77 minutes each. Inspect the two axes and ask which room comes closer to the first if only the visit count matters.",
      "Trong ba phòng đầu, phòng thứ 2 ít lượt nhất nhưng giữ phòng trung bình 204 phút. Phòng thứ 3 đón nhiều lượt hơn mà chỉ dùng 77 phút mỗi lượt. Nhìn hai trục dưới đây và tự hỏi phòng nào gần phòng đầu tiên hơn nếu chỉ đếm số lượt."),
    hinh({x:[0,16],y:[0,240],truc:['visits per day','lượt mỗi ngày','minutes','phút'],ve:[{diem:[[8.93,130]],chu:'1'},{diem:[[4.46,204]],chu:'2'},{diem:[[14.19,77]],chu:'3'}]}, 'The first three rooms trade visit frequency against duration.', 'Ba phòng đầu có lượt đặt càng nhiều thì thời lượng càng ngắn.'),
    p("Room two differs by 4.47 visits and room three by 5.26. In minutes, however, room three differs by only 53 compared with 74 for room two. Raw distances would let minutes overwhelm a morning share restricted to 0 through one. The next lesson puts these axes on a common scale.",
      "Phòng hai cách 4,47 lượt, phòng ba cách 5,26 lượt. Nhưng nếu đo theo phút, phòng 3 chỉ lệch 53 phút trong khi phòng 2 lệch 74. Cộng khoảng cách thô sẽ để phút lấn át tỷ phần buổi sáng vốn chỉ chạy từ 0 tới 1. Bài 9.2 sẽ đặt các trục lên thang đo chung."),
    p("After showing the first three records, the script prints column means and takes the first row of the correlation table. That row belongs to daily bookings, so it tells us how each other field moves with booking frequency. A perfectly rising straight-line relationship gives a correlation of 1. If one field falls steadily as the other rises, it gives −1.",
      "Sau ba dòng đầu, mã in trung bình của từng cột rồi lấy hàng đầu trong bảng tương quan. Vì hàng ấy ứng với số lượt mỗi ngày, ta đọc được mức biến thiên cùng chiều hay ngược chiều của số lượt với từng cột còn lại. Nếu hai cột luôn tăng cùng nhau theo đường thẳng thì tương quan là 1, còn một cột tăng đều khi cột kia giảm đều thì được −1."),
    p("The third entry, −0.91, might tempt the desk to shorten sessions in hopes of attracting more visitors. Look again at rooms 2 and 3. We may be comparing two types of use. To test that idea we wait until the grouping in lesson 9.2 is settled, open the envelope and recompute correlations within each style.",
      "Con số −0,91 ở vị trí thứ 3 dễ khiến người trực nghĩ cứ rút ngắn buổi là sẽ có thêm khách. Nhưng nhìn lại phòng 2 và 3, có thể ta đang so hai kiểu sử dụng khác nhau. Để kiểm giả thuyết này, sau khi chốt cách chia ở bài 9.2 ta mới mở phong bì và tính lại tương quan riêng trong từng kiểu."),
    p("The open rooms give −0.25, research rooms −0.03 and teaching rooms −0.11. Most of the striking relationship across the table comes from differences between room types. Grouping helps us see why the desk should examine each type separately before discussing schedule changes.",
      "Khi ấy, nhóm mở cửa tự do (open) chỉ còn −0,25, nhóm nghiên cứu (research) còn −0,03 và nhóm giảng dạy (teaching) còn −0,11. Quan hệ mạnh trên cả bảng chủ yếu đến từ chênh lệch giữa các kiểu phòng. Nhờ chia nhóm, ta thấy vì sao nên xem riêng từng kiểu trước khi bàn chuyện đổi lịch."),
    p("One easily missed detail hides in the word “average”. A rate of 8.93 bookings a day already combines observations across days. Nine visits every day and eighteen today followed by none tomorrow can both average nine. A grouping based solely on those averages cannot tell the scheduler which days need extra hands.",
      "Có 1 chi tiết dễ quên nằm ở chữ “trung bình”. Phòng đầu tiên có 8,93 lượt mỗi ngày nghĩa là ta đang nhìn nhiều ngày gộp lại. 9 lượt đều đặn mỗi ngày và 18 lượt hôm nay rồi ngày mai nghỉ đều có thể cho trung bình bằng 9. Cách ghép chỉ dựa vào số trung bình sẽ không thấy ngày nào cần thêm người."),
    p("If the goal turns into planning individual days, request counts by day and check weekends separately. Until those records arrive, a defensible result is a shortlist of staffing templates to try. Promising exact head counts for individual shifts would go beyond what the observations can support.",
      "Nếu mục tiêu chuyển thành xếp lịch từng ngày, hãy xin thêm bảng đếm theo ngày và kiểm tra riêng cuối tuần. Khi chưa có bảng ấy, kết luận vừa sức là đề xuất vài mẫu lịch để thử. Hứa luôn số người trực từng buổi sẽ đi xa hơn điều dữ liệu cho phép."),
    p("Even the word “room” needs a consistent definition before joining diaries. If one room received a new code halfway through the month, treating the two codes as distinct could make both rooms look quiet. Compare identifiers against the handover register and map old codes to new ones before calculating averages.",
      "Ngay cả chữ “phòng” cũng cần thống nhất trước khi nối sổ. Nếu một phòng có 2 mã do đổi tên giữa tháng, đếm thành hai phòng sẽ làm mỗi bên có vẻ ít khách. Có thể đối chiếu danh sách mã với sổ bàn giao, rồi lập bảng nối mã cũ với mã mới trước khi tính trung bình."),
    h("Who judges a grouping?",
      "Ai chấm một cách ghép phòng?"),
    p("First ask whether rooms stay close within groups and apart across groups under the chosen ruler. Then perturb the data or starting conditions and see whether familiar pairs remain together. Finally give both typical and borderline diaries to staff to draft schedules. A visually tidy partition that produces the same roster everywhere saves little work.",
      "Trước hết hãy xem các phòng trong nhóm có gần nhau và tách khỏi nhóm bên cạnh theo thước đã chọn không. Sau đó đổi nhẹ dữ liệu hoặc điểm khởi đầu xem những cặp cũ còn đi cùng nhau không. Cuối cùng đem vài sổ điển hình lẫn vài sổ sát ranh cho người trực thử xếp ca. Một cách chia đẹp nhưng dẫn tới cùng một lịch ở mọi nhóm chẳng giúp tiết kiệm việc."),
    p("For customers the analogous exercise begins with one row per person over a consistent observation window. Recent frequency and time since the last visit can support segmentation, grouping customers by behaviour to tailor assistance. A newcomer may have few visits simply for lack of time. Examine new accounts separately before interpreting low counts as weak interest.",
      "Với khách hàng, cách làm tương tự bắt đầu bằng một dòng cho mỗi người trong cùng khoảng quan sát. Số lượt gần đây và thời gian từ lần đặt cuối có thể giúp phân khúc, tức chia khách theo hành vi để soạn cách hỗ trợ khác nhau. Người vừa đăng ký ít lượt vì chưa có thời gian, nên cần xem riêng trước khi gọi họ là ít quan tâm."),
    loi("Trying partitions until they match the envelope lets the hidden answer steer selection. The final comparison then loses its independence. Record the reasons for your choice before breaking the seal.",
      "Thấy đáp án trong phong bì nên cứ thử nhiều cách chia đến khi giống hệt. Như vậy đáp án đã tham gia chọn cách học, lần mở cuối không còn là một phép kiểm độc lập. Hãy ghi lý do chọn trước khi mở."),
  ],
  may: true, phut: 30,
  viec: [
    ["Build a manual plan separating average groups of at least ten. Count qualifying rooms and compute the four means on either side.",
      "Lập phương án thủ công theo cỡ nhóm trung bình từ 10 người trở lên. Đếm phòng và tính trung bình 4 cột cho mỗi bên."],
    ["Move the cutoff down to eight and count rooms changing sides. Explain why this split alone cannot settle key handovers.",
      "Dời mốc xuống 8 rồi đếm số phòng chuyển bên. Giải thích vì sao chưa thể dùng hai nhóm này để quyết định số lần giao chìa."],
  ],
  giai: [
    chay(`large = X.avg_group >= 10
print(large.sum())
print(X.groupby(large).mean().round(2).to_numpy())
print(((X.avg_group >= 8) != large).sum())`,
`50
[[  8.82   0.45 133.77   2.58]
 [  9.41   0.85  99.2   24.78]]
0`, 'python'),
    p("The condition marks rooms averaging at least 10 people, so adding the true values gives 50 rooms. Grouping by that condition puts the smaller groups first because false sorts before true. The two sides average 8.82 and 9.41 daily visits, surprisingly close despite the difference in party sizes. Staffing key handovers by group size could miss a small room with frequent turnover.",
      "Điều kiện <code>large</code> đánh dấu từng phòng có cỡ nhóm từ 10 trở lên, nên cộng các dấu đúng được 50 phòng. Khi gom theo điều kiện này, hàng đầu là phía dưới 10 vì sai đứng trước đúng. Hai phía đón trung bình 8,82 và 9,41 lượt mỗi ngày, khá gần nhau dù cỡ nhóm cách xa. Nếu xếp người giao chìa theo cỡ nhóm, ta có thể bỏ qua phòng ít người nhưng đổi khách liên tục."),
    p("The last line compares each original flag with the one at cutoff 8 and counts differences. A result of 0 means no room switched sides this time. To see whether one handover schedule could serve a group, find its busiest and quietest rooms by visit count.",
      "Dòng cuối so từng dấu cũ với dấu mới ở mốc 8 rồi đếm số lần khác nhau. Kết quả 0 cho biết dời mốc lần này không làm phòng nào đổi bên. Muốn xem liệu một lịch giao chìa có dùng chung được, hãy tìm phòng nhiều lượt nhất và ít lượt nhất trong từng nhóm."),
  ],
  tuKiem: [
    [["Does learning without labels mean having no goal?",
      "Không dùng nhãn có nghĩa là không có mục tiêu?"],
      ["The goal is still to find shared staffing schedules. What is missing is a target schedule per room.",
      "Mục tiêu vẫn là tìm lịch trực dùng chung. Ta chỉ thiếu đáp án mẫu cho từng phòng."]],
    [["Why exclude room IDs?",
      "Vì sao loại mã phòng?"],
      ["IDs are lookup keys. Using them in distances creates artificial proximity from numbering.",
      "Mã chỉ để tra cứu. Đưa vào phép đo sẽ tạo sự gần gũi giả do thứ tự đánh số."]],
    [["What does 0.76 represent?",
      "Tỷ phần 0,76 là bao nhiêu?"],
      ["About 76 of every hundred visits occur in the morning. The denominator is visits to one room, not rooms.",
      "Cứ 100 lượt thì khoảng 76 lượt buổi sáng. Đó là tỷ phần lượt của một phòng, không phải tỷ phần phòng."]],
    [["Does stability at 8 settle the question?",
      "Mốc 8 ổn định đã đủ chưa?"],
      ["We tested one small change. The proposed schedules still have to help the people using them.",
      "Ta mới kiểm 1 thay đổi nhỏ. Lịch đề xuất còn phải hữu ích khi người trực dùng thử."]],
  ],
  phongVan: [
    [["How would you begin segmentation?",
      "Bắt đầu phân khúc thế nào?"],
      ["“I would ask who uses the groups and what changes as a result. Then I would define the unit of observation and the time window.”",
      "“Tôi hỏi ai sẽ dùng nhóm để làm gì. Từ đó tôi chốt một dòng đại diện cho ai và lấy hành vi trong khoảng nào.”"]],
    [["How would you evaluate without labels?",
      "Không có đáp án thì đánh giá sao?"],
      ["“I would check cohesion and stability under resampling. Then I would compare against a manual rule on the desk’s actual task.”",
      "“Tôi xem độ gần trong nhóm và độ ổn định khi đổi mẫu. Sau đó tôi so với 1 luật tay trên công việc người trực thực sự làm.”"]],
  ],
  tiep: link("machine-learning", "ml-9-2-kmeans", "9.2 — k-means clustering", "9.2 — Phân cụm k-means"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("statistics-data-science", "stats-ds-2-2-phan-phoi-ngoai-le", "2.2 — Distributions, skew and outliers: errors or the most important rows?", "2.2 — Phân phối, độ lệch và ngoại lệ: lỗi hay là những dòng quan trọng nhất?"),
  ],
});
