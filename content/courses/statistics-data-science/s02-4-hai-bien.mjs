import { bai, hinh, p, h, loi, bang, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The safety team sees lower error scores among people who took a briefing. A second chart suggests that experience explains much of the gap, and someone asks whether the relationship could even reverse. You’ll compare two numerical measures, build a table of rates and make a reversal happen in a small example.", "Đội an toàn thấy người dự hướng dẫn có điểm lỗi thấp hơn. Biểu đồ thứ hai gợi ý kinh nghiệm giải thích phần lớn chênh lệch và có người hỏi quan hệ liệu có đảo ngược. Bạn sẽ so hai thước đo số, dựng bảng tỷ lệ và tạo ra đảo chiều trong ví dụ nhỏ."],
  noiDung: [
    h("Two people on a scatter plot", "Hai người trên biểu đồ phân tán"),
    p("Imagine each user standing on a floor marked with hours before a booking change from left to right and hours afterwards from bottom to top. A user who spent little time before and much more afterwards stands near the upper left. A cloud rising toward the right suggests that people with higher earlier hours tend to have higher later hours.", "Bạn hình dung mỗi người đứng trên sàn kẻ số giờ trước thay đổi từ trái sang phải và sau thay đổi từ dưới lên. Người dùng ít trước đó nhưng nhiều hơn hẳn về sau đứng gần góc trái trên. Đám điểm đi lên về bên phải gợi ý người có giờ trước cao thường có giờ sau cao."),
    p("That floor is a scatter plot. It lets you see a straight band, a curve or several groups before compressing the relationship into one number. If many users share the same rounded values, transparent marks help reveal the crowded areas.", "Sàn ấy là biểu đồ phân tán (scatter plot). Nó cho thấy dải thẳng, đường cong hay nhiều nhóm trước khi bạn nén quan hệ thành một số. Nếu nhiều người trùng giá trị làm tròn, điểm trong suốt giúp lộ vùng đông."),
    soDo("A[Plot paired observations] --> B[Measure the pattern]\n  B --> C[Check groups and denominators]", "A[Vẽ cặp quan sát] --> B[Đo mẫu hình]\n  B --> C[Kiểm nhóm và mẫu số]"),
    h("How closely do two quantities move together?", "Hai đại lượng biến động cùng nhau đến đâu?"),
    p("Suppose a machine outputs one, four, nine and sixteen units as the input rises from one to four. Every increase in input raises the output, but the increments keep getting larger. A straight line would miss the changing slope even though the ordering is perfect. Compare successive rises.", "Giả sử máy cho một, bốn, chín và mười sáu đơn vị khi đầu vào tăng từ một đến bốn. Mỗi lần tăng đầu vào đều tăng đầu ra nhưng mức tăng lớn dần. Đường thẳng bỏ lỡ độ dốc thay đổi dù thứ tự hoàn hảo. So độ cao từng bước tăng."),
    hinh({ x: [0, 5], y: [0, 18], truc: ["Input", "Đầu vào", "Output", "Đầu ra"], ve: [
      { gay: [[1, 1], [2, 4], [3, 9], [4, 16]], mau: "xanh" },
      { diem: [[1, 1], [2, 4], [3, 9], [4, 16]], mau: "cam" }
    ] },
      "Illustrative machine outputs in input order.", "Minh hoạ đầu ra theo thứ tự đầu vào."),
    p("Are the steps equally steep?", "Các đoạn có dốc như nhau không?"),
    p("Take three users with one, two and three hours last month. If they use two, four and six hours this month, the points lie on a rising straight line. The person below average last month is below average again, and the person above average stays above it. Pearson correlation combines these paired departures from the means into a positive coefficient, reaching one for this exact straight line.", "Thử lấy ba người dùng phòng lần lượt 1, 2 và 3 giờ tháng trước. Nếu tháng sau họ dùng 2, 4 và 6 giờ, cả ba điểm nằm trên một đường thẳng đi lên. Người dưới trung bình tháng trước cũng dưới trung bình tháng sau, còn người trên trung bình thì ở trên cả hai tháng. Pearson gom các mức lệch cùng chiều ấy thành hệ số dương, đạt 1 khi các điểm nằm đúng trên đường thẳng đi lên."),
    p("Pearson correlation measures how closely a pair follows a straight line. It compares the direction and size of each variable’s departure from its own average. When both departures often point the same way the coefficient tends to be positive, and opposite directions tend to produce a negative coefficient.", "Tương quan Pearson đo mức cặp biến đi sát đường thẳng. Nó so hướng và độ lớn mức lệch từng biến khỏi trung bình riêng. Khi hai độ lệch hay cùng hướng, hệ số thường dương, còn trái hướng thường cho hệ số âm."),
    p("Spearman correlation first replaces each value with its position in sorted order, sharing the average rank across ties. It then computes Pearson correlation on those ranks. That makes it useful for a relationship that consistently rises or falls even when the steps are uneven.", "Tương quan Spearman trước hết thay giá trị bằng vị trí trong thứ tự đã sắp và chia hạng trung bình khi bằng nhau. Sau đó nó tính Pearson trên các hạng. Cách này hữu ích khi quan hệ tăng hoặc giảm đều về hướng dù các bước không đều."),
    chay(`import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("experiment.csv")
a, b = d.hours_before, d.hours_after
fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(a, b, alpha=.15, s=9)
ax.set(xlabel="Hours before", ylabel="Hours after")
fig.tight_layout()
fig.savefig("paired.png")
for x, y in [(a, b), (pd.Series([1, 2, 3, 4]), pd.Series([1, 4, 9, 16]))]:
    print(round(x.corr(y), 3), round(x.corr(y, method="spearman"), 3))`,
      `0.791 0.777
0.984 1.0`, "python"),
    p("The file from lesson 0.1 supplies paired observations for the same people. The scatter command sets a small marker and low opacity, and the labels identify both periods. The loop prints Pearson first and Spearman second for the experiment and the invented machine.", "Tệp bài 0.1 cung cấp cặp quan sát cùng người. Lệnh vẽ đặt điểm nhỏ và độ đục thấp, nhãn xác định hai kỳ. Vòng lặp in Pearson trước, Spearman sau cho thí nghiệm và máy giả định."),
    p("The cloud forms a rising band with considerable spread. Both coefficients range from minus one to one, and the machine reaches one on ranks because every pair has the same order. A coefficient near zero can still hide a strong curved relationship, such as a U shape.", "Đám điểm tạo dải đi lên với độ rộng đáng kể. Cả hai hệ số từ âm một tới một, máy đạt một theo hạng vì mọi cặp cùng thứ tự. Hệ số gần 0 vẫn có thể che quan hệ cong mạnh như chữ U."),
    h("When the overall rate reverses", "Khi tỷ lệ chung đảo chiều"),
    p("Imagine two labs with different difficulty levels. In the easy lab, nine out of ten trained users and eighty out of a hundred untrained users pass. In the hard lab, thirty out of a hundred trained users and two out of ten untrained users pass.", "Bạn hình dung hai phòng khó dễ khác nhau. Ở phòng dễ, chín trên mười người đã học và tám mươi trên một trăm người chưa học đạt. Ở phòng khó, ba mươi trên một trăm người đã học và hai trên mười người chưa học đạt."),
    bang([["Room", "Phòng"], ["Trained", "Đã học"], ["Untrained", "Chưa học"]], [["Easy", "Dễ"], "9/10 = 90%", "80/100 = 80%"], [["Hard", "Khó"], "30/100 = 30%", "2/10 = 20%"], [["Together", "Gộp"], "39/110 = 35.5%", "82/110 = 74.5%"]),
    p("Training is associated with a higher pass rate in both rooms, yet the overall comparison points the other way. Most trained users faced the harder task, while most untrained users faced the easier one. This reversal is known as Simpson’s paradox. Read from untrained to trained.", "Tham gia học gắn với tỷ lệ đạt cao hơn ở cả hai phòng nhưng so chung lại chỉ hướng ngược. Phần lớn người đã học gặp bài khó, phần lớn người chưa học gặp bài dễ. Đảo chiều này gọi là nghịch lý Simpson. Đọc từ nhóm chưa học sang nhóm đã học."),
    hinh({ x: [0, 100], y: [0, 4], truc: ["Pass rate (%)", "Tỷ lệ đạt (%)", "", ""], ve: [
      { mui: [[80, 3], [90, 3]], mau: "xanh" },
      { tai: [85.0, 3.4], chu: ["Easy", "Dễ"], mau: "den" },
      { mui: [[20, 2], [30, 2]], mau: "xanh" },
      { tai: [25.0, 2.4], chu: ["Hard", "Khó"], mau: "den" },
      { mui: [[74.55, 1], [35.45, 1]], mau: "cam" },
      { tai: [55.0, 1.4], chu: ["Pooled", "Gộp"], mau: "den" }
    ] },
      "Illustration of Simpson’s reversal.", "Minh hoạ đảo chiều Simpson."),
    p("Why does only the pooled arrow point left?", "Vì sao chỉ mũi tên gộp hướng trái?"),
    p("In autumn 1973 UC Berkeley received graduate applications from about 8,442 men and 4,321 women, admitting 44% and 35% respectively. When researchers examined 101 departments and programs separately, the overall gap disappeared and the comparison tilted slightly toward women because the groups applied in different proportions to programs with different admission rates. The R dataset <code>UCBAdmissions</code> covers only the six largest departments.", "Mùa thu 1973, UC Berkeley nhận đơn sau đại học của khoảng 8.442 nam và 4.321 nữ, với tỷ lệ trúng tuyển lần lượt 44% và 35%. Khi nhóm nghiên cứu xem riêng 101 khoa và ngành, chênh lệch chung biến mất và kết quả còn hơi nghiêng về phía nữ vì hai nhóm nộp đơn vào những nơi có mức cạnh tranh khác nhau. Nếu muốn tự kiểm bằng bộ <code>UCBAdmissions</code> trong R, bạn cần nhớ bộ ấy chỉ chứa sáu khoa lớn nhất."),
    loi("A manager chooses whichever grouping supports a preferred story. A group defined after training might itself be affected by training, so conditioning on it could distort the comparison. Decide which variables matter from the timing and the process that produced them.", "Quản lý chọn cách nhóm ủng hộ câu chuyện mình thích. Nhóm xác định sau buổi học có thể chịu ảnh hưởng của chính buổi học nên điều kiện hoá theo nhóm ấy có thể làm méo phép so. Bạn quyết định biến nào quan trọng từ thời điểm và quá trình sinh biến."),
    p("Return to the two rooms and imagine sending half of each group to each room. With equal shares, the trained group would average the two rates of ninety and thirty percent, giving sixty percent. The untrained group would average eighty and twenty percent, giving fifty percent.", "Bạn quay lại hai phòng rồi hình dung gửi nửa mỗi nhóm tới từng phòng. Với tỷ trọng bằng nhau, nhóm đã học lấy trung bình hai tỷ lệ chín mươi và ba mươi phần trăm, được sáu mươi. Nhóm chưa học lấy trung bình tám mươi và hai mươi phần trăm, được năm mươi."),
    p("That calculation holds the room mix fixed and asks what the comparison would look like if the observed rates stayed the same. It is a useful way to explain the reversal without asking anyone to take the arithmetic on faith. It still assumes that changing the room mix would leave the rates inside each room unchanged.", "Phép tính giữ cơ cấu phòng cố định và hỏi phép so trông ra sao nếu tỷ lệ quan sát giữ nguyên. Đây là cách giải thích đảo chiều mà không bắt ai tin suông phép toán. Cách ấy vẫn giả định đổi cơ cấu phòng không đổi tỷ lệ trong từng phòng."),
    p("For the actual training file, compare the first and last rows of the cross-tab. Among beginners fewer than one in five attended, while among the most experienced users more than seven in ten did. Since experience also lowers the generated score, the overall comparison gives the trained group an advantage before the briefing has any effect.", "Với tệp training thật, bạn so dòng đầu và cuối bảng chéo. Trong người mới chưa tới một phần năm tham gia, còn người nhiều kinh nghiệm nhất hơn bảy phần mười tham gia. Vì kinh nghiệm cũng làm giảm điểm sinh ra, phép so chung cho nhóm đã học lợi thế trước khi buổi hướng dẫn có tác động."),
    p("The six differences are all negative, so their direction agrees with the pooled difference. Their sizes are much smaller, which is already enough to reconsider a claim that the briefing saves more than two points. A useful report can show the overall number and the six comparisons together without claiming that the smaller numbers are exact effects.", "Sáu hiệu đều âm nên cùng hướng với hiệu gộp. Độ lớn nhỏ hơn nhiều, đủ để xem lại tuyên bố buổi học giảm hơn hai điểm. Báo cáo hữu ích có thể hiện số chung cạnh sáu phép so mà không khẳng định các số nhỏ hơn là tác động chính xác."),
    p("One final check is to plot the relationship separately for the two screens. The simulated generator adds a small shift to later hours, so the clouds can overlap heavily even when their group averages differ.", "Phép kiểm cuối là vẽ riêng quan hệ cho hai màn hình. Bộ sinh cộng dịch chuyển nhỏ vào giờ sau nên hai đám điểm có thể chồng nhiều dù trung bình nhóm khác nhau."),
    p("The plot therefore answers a question about individual variation that a comparison of group averages leaves open.", "Đồ thị vì thế trả lời câu hỏi về biến động cá nhân mà phép so trung bình nhóm còn bỏ ngỏ."),
    p("Reverse the later hours to six, four and two and the points still form a straight line, now sloping down. The coefficient becomes −1 because higher earlier hours correspond to lower later hours.", "Nếu đổi lại thành 6, 4 và 2 giờ thì các điểm vẫn thẳng hàng nhưng đi xuống. Khi ấy người dùng nhiều giờ trước lại dùng ít giờ sau, nên hệ số là −1."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Build a cross-tabulation of attendance by experience in training.csv. Compare the shares attending and mean error scores by experience.", "Dựng bảng chéo tham gia theo kinh nghiệm trong training.csv. So phần tham gia và điểm lỗi trung bình theo kinh nghiệm."],
    ["Check whether the raw difference reverses in every group. Explain why a smaller difference alone is insufficient to claim Simpson’s paradox.", "Kiểm chênh lệch thô có đảo chiều trong mọi nhóm không. Giải thích vì sao riêng chênh lệch nhỏ đi chưa đủ gọi nghịch lý Simpson."],
  ],
  giai: [
    chay(`import pandas as pd

d = pd.read_csv("training.csv")
counts = pd.crosstab(d.semesters, d.trained)
print(counts)
print((counts[1] / counts.sum(axis=1)).round(3).tolist())
means = d.groupby(["semesters", "trained"]).error_score.mean().unstack()
print((means[1] - means[0]).round(3).tolist())
print(round(d.groupby("trained").error_score.mean().diff().iloc[-1], 3))`,
      `trained      0    1
semesters\u0020\u0020\u0020\u0020\u0020\u0020\u0020\u0020\u0020\u0020
0          422   93
1          352  145
2          319  191
3          243  237
4          181  306
5          144  367
[0.181, 0.292, 0.375, 0.494, 0.628, 0.718]
[-0.417, -0.967, -1.193, -0.713, -0.203, -0.791]
-2.195`, "python"),
    p("The cross-tab counts each combination of two categories. Dividing the attendee column by the row total tells you how often people at that experience level attended. The next lines align the two means by semester and subtract the nonattendee mean from the attendee mean.", "Bảng chéo đếm từng tổ hợp hai nhóm. Chia cột tham gia cho tổng dòng cho biết người ở mức kinh nghiệm đó tham gia thường xuyên thế nào. Dòng sau ghép hai trung bình theo học kỳ rồi lấy trung bình người tham gia trừ người vắng."),
    p("The final difference compares everyone without grouping by experience. The training data illustrate a change in magnitude, while the two-room example shows a reversal. Risky work still varies within each experience level, so this table is only a first check.", "Hiệu cuối so mọi người không nhóm theo kinh nghiệm. Dữ liệu hướng dẫn minh hoạ đổi độ lớn, còn ví dụ hai phòng cho thấy đảo chiều. Việc rủi ro vẫn thay đổi trong từng mức kinh nghiệm nên bảng mới là bước kiểm đầu."),
  ],
  tuKiem: [
    [["What does a rank preserve?", "Hạng giữ gì?"], ["It preserves relative order. The original distances between observations disappear.", "Nó giữ thứ tự tương đối. Khoảng cách gốc giữa quan sát biến mất."]],
    [["Can a strong correlation establish cause?", "Tương quan mạnh có xác lập nguyên nhân không?"], ["A third variable can drive both measurements. You need evidence about the process or intervention.", "Biến thứ ba có thể tác động cả hai phép đo. Bạn cần bằng chứng về quá trình hay can thiệp."]],
    [["Which denominator gives attendance within a semester?", "Mẫu số nào cho tỷ lệ tham gia trong học kỳ?"], ["Use everyone at that experience level. The total number of attendees would answer a different question.", "Dùng mọi người ở mức kinh nghiệm đó. Tổng người tham gia sẽ trả lời câu khác."]],
    [["Why inspect the scatter first?", "Vì sao xem biểu đồ phân tán trước?"], ["A single coefficient can hide curvature and clusters. The plot shows where the summary may fail.", "Một hệ số có thể che đường cong và cụm. Đồ thị cho thấy chỗ tóm tắt có thể sai."]],
  ],
  phongVan: [
    [["When would you prefer Spearman?", "Khi nào bạn ưu tiên Spearman?"], ["“I’d use it when relative ordering matters and the relationship rises consistently with unequal steps. I’d still plot the pairs to see where that description breaks down.”", "“Em dùng khi thứ tự tương đối quan trọng và quan hệ tăng đều về hướng với bước không đều. Em vẫn vẽ cặp để thấy chỗ mô tả ấy không còn đúng.”"]],
    [["How do you investigate a reversal?", "Bạn điều tra đảo chiều thế nào?"], ["“I’d reproduce the rates with their counts and inspect how the groups are mixed. Then I’d ask which grouping matches the decision and whether it precedes the exposure.”", "“Em tính lại tỷ lệ cùng số đếm và xem các nhóm được trộn thế nào. Sau đó em hỏi cách nhóm nào khớp quyết định và nó có trước yếu tố tác động không.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-2-5-eda-sql", "2.5 — EDA in SQL with PostgreSQL and DuckDB", "2.5 — EDA bằng SQL với PostgreSQL và DuckDB"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("machine-learning", "ml-6-1-linear-regression", "6.1 — Linear regression", "6.1 — Hồi quy tuyến tính"),
    link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "8.2 — Events, conditional probability and independence", "8.2 — Biến cố, xác suất có điều kiện và độc lập"),
  ],
});
