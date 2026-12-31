import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { cotSo } from './_hinh.mjs';

export const lesson = bai({
  lead: ["The team has enough bookings to run a comparison, but a month of waiting for every new group makes each design iteration slow. A colleague suggests watching the results every day and sending more visitors to whichever screen looks better. You will try three ways to address that pressure and decide which question each one can answer.","Đội có đủ lượt đặt để so sánh nhưng chờ cả tháng cho mỗi nhóm mới khiến việc sửa thiết kế chậm lại. Đồng nghiệp đề nghị xem kết quả hằng ngày rồi chuyển thêm khách sang màn hình đang có vẻ tốt hơn. Bạn sẽ thử ba cách xử lý sức ép ấy và quyết định mỗi cách trả lời được câu hỏi nào."],
  noiDung: [
    h("Use information you already had",
      "Dùng thông tin đã có từ trước"),
    p("Imagine two regular visitors, one who typically books twelve hours and another who books four. Next month they book thirteen and five hours respectively. Their total hours differ by eight, but they both increased by one, which is the change the team cares about.",
      "Bạn hình dung hai khách quen, một người thường đặt mười hai giờ và người kia đặt bốn giờ. Tháng sau họ đặt lần lượt mười ba và năm giờ. Tổng giờ chênh nhau tám tiếng, nhưng cả hai đều tăng một tiếng, đúng phần thay đổi đội quan tâm."),
    p("If the twelve-hour regulars happen to land more often in the new group, their history adds noise to the comparison. You could compare changes from last month, but that would assume an extra hour last month predicts a full extra hour this month. What if it predicts only four fifths of an hour?",
      "Nếu khách quen dùng mười hai giờ tình cờ vào nhóm mới nhiều hơn, lịch sử của họ làm phép so thêm nhiễu. Bạn có thể so mức thay đổi từ tháng trước, nhưng cách ấy ngầm giả định thêm một giờ tháng trước dự báo thêm trọn một giờ tháng này. Nếu nó chỉ dự báo thêm bốn phần năm giờ thì sao?"),
    p("<strong>CUPED</strong> stands for controlled experiments using pre-experiment data. Deng and colleagues described the technique at Microsoft in 2013. It subtracts a predictable part of the outcome using information recorded before assignment, so random differences in the groups’ histories matter less.",
      "<strong>CUPED</strong> là tên viết tắt của thí nghiệm có đối chứng dùng dữ liệu trước thí nghiệm (controlled experiments using pre-experiment data). Deng và cộng sự mô tả kỹ thuật này tại Microsoft năm 2013. Kỹ thuật trừ phần kết quả dự đoán được bằng thông tin ghi trước lúc chia nhóm để chênh lệch ngẫu nhiên trong lịch sử hai nhóm ít ảnh hưởng hơn."),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains experiment.csv with hours_before and hours_after. Imagine replacing the history column with a coin toss. The toss would tell you little about future hours and the adjustment would have little to remove.","có tệp experiment.csv với hours_before và hours_after. Bạn thử hình dung thay cột lịch sử bằng kết quả tung đồng xu. Đồng xu cho biết rất ít về giờ tương lai nên phép điều chỉnh cũng loại được rất ít nhiễu."][i])),
    soDo(`A[Hours before assignment] --> B[Estimate predictable variation]
  B --> C[Adjust later hours]
  C --> D[Compare the assigned groups]`,
      `A[Giờ trước chia nhóm] --> B[Ước lượng dao động dự đoán được]
  B --> C[Điều chỉnh giờ sau]
  C --> D[So hai nhóm đã chia]`),
    h("How much should we subtract?",
      "Nên trừ bao nhiêu?"),
    p("First center the earlier hours by subtracting their overall average. Someone exactly at the average gets no adjustment, and someone two hours above it gets two times the adjustment coefficient subtracted. A visitor below average gets an addition instead.",
      "Đầu tiên bạn đưa giờ trước về quanh tâm bằng cách trừ trung bình chung. Người đúng bằng trung bình không cần điều chỉnh, còn người cao hơn hai giờ sẽ bị trừ hai lần hệ số điều chỉnh. Người thấp hơn trung bình sẽ được cộng thêm."),
    p("The coefficient theta is the covariance of earlier and later hours divided by the variance of earlier hours. Covariance measures how the two numbers move together, and variance measures how much the earlier number varies on its own. This ratio estimates the slope that removes the most variation in a linear adjustment.",
      "Hệ số theta là hiệp phương sai của giờ trước và sau chia cho phương sai của giờ trước. Hiệp phương sai (covariance) đo hai số cùng dao động thế nào, còn phương sai (variance) đo riêng giờ trước dao động đến đâu. Tỷ số này ước lượng độ dốc loại được nhiều dao động nhất khi điều chỉnh tuyến tính."),
    p("The adjusted outcome is Y minus theta times the difference between X and its mean. Here Y means later hours, X means earlier hours and theta gives the predicted change in Y per extra hour of X. The adjusted number is a comparison tool, so an individual value can fall outside the range of actual time spent.",
      "Kết quả điều chỉnh bằng Y trừ theta nhân chênh lệch giữa X và trung bình của X. Ở đây Y là giờ sau, X là giờ trước và theta cho biết mỗi giờ X tăng thêm dự báo Y tăng bao nhiêu. Số điều chỉnh dùng để so sánh nên giá trị riêng của một người có thể nằm ngoài phạm vi giờ thực tế."),
    chay(`import pandas as pd
from scipy.stats import ttest_ind
d = pd.read_csv("experiment.csv")
x, y = d.hours_before, d.hours_after
theta = x.cov(y) / x.var()
adjusted = y - theta * (x - x.mean())
print(f"{theta:.3f} {1-adjusted.var()/y.var():.1%}")
for values in [y, adjusted]:
    a = values[d.variant == "new"]
    b = values[d.variant == "old"]
    test = ttest_ind(a, b, equal_var=False)
    print(f"{a.mean()-b.mean():.4f} {test.statistic:.2f}")`,
      `0.792 62.6%
0.3226 4.18
0.3236 6.88`, 'python'),
    p("The imports load the table reader and Welch’s test. After opening the file, the script takes the two time periods in order. The next two lines calculate the shared slope and adjust all users around the same overall baseline.",
      "Hai dòng nạp lấy công cụ đọc bảng và kiểm định Welch. Sau khi mở tệp, mã lấy hai giai đoạn theo thứ tự. Hai dòng tiếp theo tính độ dốc chung rồi điều chỉnh mọi người quanh cùng mốc nền."),
    p("The first print gives the coefficient and the fraction of total variance removed. The loop then selects both groups for raw and adjusted hours in turn. It prints the difference of means and the test statistic for each comparison.",
      "Dòng in đầu cho hệ số và phần phương sai tổng đã loại được. Vòng lặp lần lượt chọn hai nhóm cho giờ gốc và giờ điều chỉnh. Mỗi lần mã in chênh lệch trung bình và thống kê kiểm định."),
    p("The estimated gain barely moves from 0.3226 to 0.3236 hours, yet the test statistic rises from 4.18 to 6.88. Earlier and later hours tend to move together, so removing the predictable part cuts variance by 62.6%. For this linear adjustment the reduction equals the squared correlation between periods. If historical data show a similar relationship, you can plan for roughly 37% of the original sample size at the same precision.",
      "Nhìn hai dòng cuối, bạn thấy mức tăng chỉ nhích từ 0,3226 lên 0,3236 giờ, nhưng thống kê kiểm định vọt từ 4,18 lên 6,88. Vì sao? Giờ trước và sau thường cùng tăng, nên khi trừ phần dự đoán được, ta loại được 62,6% phương sai. Với phép chỉnh tuyến tính này, mức giảm bằng bình phương hệ số tương quan giữa hai giai đoạn, nên nếu lịch sử cho kết quả tương tự, bạn có thể dự tính chỉ cần khoảng 37% số người để đạt cùng độ chính xác."),
    p('Trace two extra baseline hours down to the line.', 'Từ hai giờ vượt mốc nền, dóng xuống đường thẳng.'),
    hinh({
      x: [-3, 3], y: [-3, 3], truc: ['Baseline deviation (h)', 'Giờ lệch mốc nền', 'Change to Y (h)', 'Điều chỉnh Y (giờ)'],
      ve: [
        { ham: x => -.792 * x },
        { diem: [[-2, 1.584], [0, 0], [2, -1.584]], chu: '−1.58', lech: [25, -8], mau: 'cam' },
      ],
    },
      'CUPED adjustment using the printed slope of 0.792.', 'Mức điều chỉnh CUPED theo hệ số 0,792 đã in.'),
    p('A high baseline means subtracting hours. What happens below average?', 'Trên trung bình thì trừ giờ. Dưới trung bình thì sao?'),
    p("This example estimates the slope on the pooled trial data and uses a simple approximate test. For a formal analysis you can estimate the adjustment beforehand on separate data or fit an outcome regression with treatment and baseline together, accounting for the estimation uncertainty. Verify that the historical field exists for the entire assigned population.",
      "Ví dụ này ước lượng độ dốc trên dữ liệu thí nghiệm gộp rồi dùng kiểm định xấp xỉ đơn giản. Khi phân tích chính thức, bạn có thể ước lượng điều chỉnh trước trên dữ liệu riêng hoặc hồi quy kết quả theo cả phương án thử và mốc nền, có tính đến độ bất định khi ước lượng. Bạn cần xác nhận trường lịch sử có mặt cho toàn bộ người được chia nhóm."),
    loi("A team uses hours from the first week after assignment because those hours predict the monthly total well. If the screen already affects the first week, the adjustment can subtract some of the very benefit the team wants to measure. Freeze the baseline before anyone sees the change.",
      "Có đội dùng số giờ tuần đầu sau khi chia vì nó dự báo tốt tổng tháng. Nếu màn hình đã tác động từ tuần đầu, phép điều chỉnh có thể trừ đi một phần lợi ích cần đo. Bạn cần chốt mốc nền trước khi bất kỳ ai thấy thay đổi."),
    h("Can we stop when the evidence is strong?",
      "Có thể dừng khi bằng chứng đủ mạnh không?"),
    p("Imagine allowing twenty checks but giving each one a small share of the total false alarm budget. With a budget of five percent, each check gets 0.25 percent. Even when the checks overlap, the chance of any false alarm is at most the sum of the individual risks.",
      "Bạn hình dung cho phép hai mươi lần kiểm nhưng mỗi lần chỉ được dùng một phần nhỏ ngân sách báo động giả. Với ngân sách năm phần trăm, mỗi lần có 0,25 phần trăm. Ngay cả khi các lần kiểm chồng lấn, khả năng có ít nhất một báo động giả tối đa bằng tổng rủi ro từng lần."),
    p("With three planned reviews a team might reserve most of its false alarm budget for the last one, when more data are available. A group sequential design uses an alpha spending function to allocate that budget as information accumulates. O’Brien–Fleming makes early stopping particularly demanding, while Pocock uses a roughly constant boundary across reviews.",
      "Nếu đội chỉ có ba buổi duyệt, họ có thể dành phần lớn cơ hội báo động cho buổi cuối, khi đã có nhiều dữ liệu. Đó là thiết kế tuần tự theo nhóm (group sequential) với hàm tiêu alpha (alpha spending), tức quy tắc phân bổ ngân sách báo động giả theo lượng thông tin đã thu được. O’Brien–Fleming đặt ngưỡng rất chặt lúc đầu, còn Pocock dùng ranh giới gần như đều qua các lần xem."),
    p("For continuous monitoring an always-valid sequential test controls the false alarm risk at any allowed stopping time. Picture a nonnegative score that starts at one and whose expected next value under the null, given the history, never exceeds its current value. Ville’s inequality bounds the chance of ever reaching twenty by one divided by twenty, or 5%.",
      "Nếu đội muốn xem bất cứ lúc nào, kiểm định tuần tự luôn hợp lệ (always-valid sequential test) phải giữ rủi ro báo động giả dưới giới hạn ở mọi thời điểm dừng được phép. Thử hình dung một điểm số bắt đầu ở một, luôn không âm, mà dưới giả thuyết không thì kỳ vọng bước tới khi biết toàn bộ lịch sử không vượt điểm hiện tại. Bất đẳng thức Ville cho biết cơ hội từng chạm hai mươi tối đa bằng một chia hai mươi, tức 5%."),
    p("Such a score is one form of an <strong>e-process</strong> for sequential evidence. Crossing twenty can justify stopping under that design, while repeatedly applying ordinary fixed-sample tests at five percent cannot offer the same protection. You also need an interval valid for the stopping rule if you want to report the size of the gain.",
      "Điểm như vậy là một dạng <strong>quá trình e</strong> (e-process) để theo dõi bằng chứng tuần tự. Chạm hai mươi có thể cho phép dừng theo thiết kế ấy, còn lặp kiểm định cỡ mẫu cố định ở mức năm phần trăm không cho cùng bảo đảm. Nếu muốn báo cáo mức tăng, bạn còn cần khoảng hợp lệ với quy tắc dừng."),
    h("What if we want better bookings today?",
      "Nếu muốn giúp khách đặt phòng ngay hôm nay thì sao?"),
    p("Picture three forms that each bring back a different share of visitors. A <strong>multi-armed bandit</strong> allocates more visitors to promising options while continuing to try others to learn whether an early winner was lucky. The name comes from choosing among several machines with uncertain rewards.",
      "Bạn hình dung ba mẫu có tỷ lệ kéo khách quay lại khác nhau. <strong>Bandit nhiều tay kéo</strong> (multi-armed bandit) đưa thêm khách đến phương án triển vọng trong khi vẫn thử phương án khác để tìm hiểu liệu người thắng sớm có gặp may không. Tên gọi đến từ việc chọn giữa nhiều máy có phần thưởng bất định."),
    p("Sending ten percent of visits to a random option and the rest to the current leader is an epsilon-greedy policy. With Thompson sampling, you draw one return rate for each form from its Beta posterior as in lesson 7.1 and choose the largest draw. Both methods learn slowly when feedback takes a month.",
      "Dành mười phần trăm lượt ghé cho việc chọn ngẫu nhiên rồi đưa phần còn lại tới phương án đang dẫn đầu là cách gọi là epsilon-greedy. Với Thompson sampling, bạn rút một tỷ lệ quay lại cho mỗi mẫu từ hậu nghiệm Beta của bài 7.1 rồi chọn mẫu có tỷ lệ vừa rút cao nhất. Cả hai cách đều học chậm nếu phải chờ cả tháng mới biết ai quay lại."),
    p("For a durable decision about the average effect of a screen, a fixed randomized comparison is often easier to interpret. A bandit changes allocation over time, so a busy workshop week can coincide with heavier use of one screen. Record assignment probabilities and use an analysis designed for adaptive allocation if you need effect estimates.",
      "Với quyết định lâu dài về hiệu ứng trung bình của màn hình, phép so ngẫu nhiên cố định thường dễ diễn giải hơn. Bandit đổi cách chia theo thời gian nên tuần thực hành đông người có thể trùng với lúc một màn hình được dùng nhiều hơn. Nếu cần ước lượng hiệu ứng, bạn phải ghi xác suất chia nhóm và dùng phân tích dành cho cách chia thích nghi.")
  ],
  may: true,
  phut: 35,
  viec: [
    ["Simulate twenty daily checks under equal means using independent normal increments. Compare the usual cutoff with a fixed budget divided equally across the twenty checks.","Mô phỏng hai mươi lần kiểm hằng ngày khi hai trung bình bằng nhau bằng các mức tăng chuẩn độc lập. So ngưỡng thông thường với ngân sách cố định chia đều cho hai mươi lần."],
    ["Write down the chance of crossing either boundary at least once in the simulation. Explain why the smaller threshold can be conservative and why the guarantee depends on respecting the planned number of checks.","Ghi tỷ lệ vượt mỗi ngưỡng ít nhất một lần trong mô phỏng. Giải thích vì sao ngưỡng nhỏ có thể quá thận trọng và vì sao bảo đảm phụ thuộc vào việc giữ số lần kiểm dự kiến."],
    ["Recommend a method for LabFlow if the goal is to estimate the monthly gain. Describe a different situation in which a bandit would be attractive.","Đề xuất cách làm cho LabFlow nếu mục tiêu là ước lượng mức tăng theo tháng. Mô tả một tình huống khác mà bandit hấp dẫn hơn."]
  ],
  giai: [
    chay(`import numpy as np
from scipy.stats import norm
rng = np.random.default_rng(84)
z = rng.normal(size=(20000, 20)).cumsum(axis=1) / np.sqrt(np.arange(1, 21))
p = 2 * norm.sf(abs(z))
for cutoff in [.05, .05 / 20]:
    print(cutoff, round(float((p.min(axis=1) <= cutoff).mean()), 4))`,
      `0.05 0.2509
0.0025 0.0188`, 'python'),
    p("The generator starts at 84 and produces twenty thousand paths. The cumulative sums divided by the square root of elapsed days give standardized totals. The next line doubles the upper-tail probability for the absolute value to get a two-sided p-value at every look.",
      "Bộ sinh bắt đầu ở 84 và tạo hai mươi nghìn đường đi. Tổng luỹ kế chia cho căn bậc hai số ngày đã qua cho tổng chuẩn hoá. Dòng tiếp theo nhân đôi xác suất đuôi trên của trị tuyệt đối để tính p-value hai phía ở mỗi lần xem."),
    p("The loop finds each path’s smallest p-value and counts how often it meets the cutoff. The ordinary rule gives 25.09 percent false alarms, while the divided budget gives 1.88 percent. The latter can fall well below five percent because neighboring looks share evidence.",
      "Vòng lặp tìm p-value nhỏ nhất từng đường rồi đếm số lần đạt ngưỡng. Quy tắc thường cho 25,09 phần trăm báo động giả, còn chia ngân sách cho 1,88 phần trăm. Kết quả sau có thể thấp hơn nhiều so với năm phần trăm vì những lần xem gần nhau dùng chung bằng chứng."),
    p('Compare the two cutoffs below the bars.', 'So hai ngưỡng dưới cột.'),
    hinh(cotSo(['False alarms (%)', 'Báo động giả (%)'], [['5%', 25.09], ['0.25%', 1.88]], 5),
      'Simulated risk across twenty looks by cutoff per look.', 'Rủi ro mô phỏng qua hai mươi lần xem theo ngưỡng mỗi lần.'),
    p('The tighter cutoff leaves some budget unused.', 'Ngưỡng chặt hơn còn dư ngân sách sai lầm.'),
    p("I would use the pre-assignment hours and a planned comparison for the monthly gain. If the team must monitor continuously, I would choose a valid sequential design before enrollment. For a short-lived choice among several booking prompts with immediate feedback, a bandit could help more people during the run.",
      "Tôi sẽ dùng giờ trước chia nhóm và phép so theo kế hoạch cho mức tăng tháng. Nếu đội phải theo dõi liên tục, tôi sẽ chọn thiết kế tuần tự hợp lệ trước khi nhận người. Với lựa chọn ngắn hạn giữa vài lời nhắc đặt phòng có phản hồi tức thời, bandit có thể giúp nhiều người hơn trong đợt chạy.")
  ],
  tuKiem: [
    [["Why center the baseline?","Vì sao đưa mốc nền về quanh tâm?"],["Centering gives everyone the same reference point. It lets the adjusted means retain a useful overall scale while correcting differences in earlier activity.","Thao tác này cho mọi người cùng điểm tham chiếu. Nó giúp trung bình đã chỉnh giữ thang đo chung hữu ích trong khi xử lý khác biệt về hoạt động trước đó."]],
    [["What if earlier hours are unrelated to later hours?","Nếu giờ trước không liên quan giờ sau thì sao?"],["The population slope would be near zero for a linear relationship. There would be little predictable variation to remove.","Độ dốc tổng thể sẽ gần không với quan hệ tuyến tính. Khi đó có ít dao động dự báo được để loại bỏ."]],
    [["Does the twenty-look plan allow a twenty-first check?","Kế hoạch hai mươi lần xem có cho phép kiểm lần thứ hai mươi mốt không?"],["Its error budget covers the planned twenty checks. Adding another check changes the rule and requires a new justification.","Ngân sách sai số chỉ bao phủ hai mươi lần đã định. Thêm một lần kiểm sẽ đổi quy tắc và cần căn cứ mới."]],
    [["Why can a bandit complicate a comparison?","Vì sao bandit có thể khiến phép so phức tạp hơn?"],["The allocation depends on earlier outcomes and may change with time. The groups can therefore experience different mixes of busy and quiet periods.","Cách chia phụ thuộc kết quả trước đó và có thể đổi theo thời gian. Vì thế hai nhóm có thể trải qua tỷ lệ thời gian đông và vắng khác nhau."]]
  ],
  phongVan: [
    [["How would you explain CUPED to a product lead?","Bạn giải thích CUPED cho trưởng nhóm sản phẩm thế nào?"],["“I use each person’s earlier activity to predict part of their later hours. Removing that predictable variation lets us compare the screens more precisely without asking people to spend extra time in the lab.”","“Em dùng hoạt động trước đây của từng người để dự đoán một phần giờ về sau. Loại dao động dự đoán được giúp so hai màn hình chính xác hơn mà không cần yêu cầu mọi người dùng phòng thêm.”"]],
    [["How would you handle pressure to stop early?","Bạn xử lý sức ép dừng sớm thế nào?"],["“I would agree on the monitoring design before the trial. If we already started with a fixed end date, I would keep that plan for effectiveness and handle urgent operational issues through the safety process.”","“Em sẽ thống nhất thiết kế theo dõi trước đợt thử. Nếu đã bắt đầu với ngày kết thúc cố định, em giữ kế hoạch ấy cho hiệu quả và xử lý vấn đề vận hành khẩn cấp qua quy trình an toàn.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-8-5-tu-dung', "8.5 — Building a minimal experimentation pipeline: assignment, logging and analysis", "8.5 — Dựng một đường ống thí nghiệm tối thiểu: chia nhóm, ghi log và phân tích"),
  lien: [
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas"),
    link("math-for-ml", "math-ml-8-3-bayes", "Bayes’ theorem", "Định lý Bayes")
  ],
});
