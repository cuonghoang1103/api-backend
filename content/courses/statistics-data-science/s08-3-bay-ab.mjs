import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { cotSo, thuoc } from './_hinh.mjs';

export const lesson = bai({
  lead: ["The booking experiment is halfway through when the dashboard turns green. A developer also notices that the new screen has more users than the old one. The team wants to launch this afternoon. You will check whether the split looks credible, simulate the cost of watching the dashboard and identify two ways a real improvement could disappear after launch.","Thí nghiệm đặt phòng chạy được nửa chặng thì bảng theo dõi chuyển xanh. Một lập trình viên còn thấy màn hình mới có nhiều người dùng hơn màn hình cũ. Đội muốn triển khai ngay chiều nay. Bạn sẽ kiểm tra cách chia nhóm, mô phỏng cái giá của việc xem kết quả liên tục và nhận ra hai lý do khiến cải thiện thật có thể biến mất sau khi triển khai."],
  noiDung: [
    h("How uneven can a fair split look?",
      "Chia công bằng có thể lệch đến đâu?"),
    p("Imagine tossing a coin ten times and getting six heads. Most people would accept that result as ordinary luck. Getting six hundred heads in a thousand tosses would make you check the coin, even though the fraction is identical.",
      "Bạn hình dung tung đồng xu mười lần được sáu mặt ngửa. Hầu hết mọi người sẽ coi đó là may rủi bình thường. Nếu tung một nghìn lần được sáu trăm mặt ngửa, bạn sẽ muốn kiểm tra đồng xu, dù tỷ lệ y hệt."),
    p("A <strong>sample ratio mismatch</strong> (SRM) is a discrepancy between the planned and observed allocation large enough to raise questions about how users entered the analysis. The first place to look is the assignment record, where each eligible user should appear once. A second check at exposure can reveal a different problem if one screen fails before the visit is recorded.",
      "<strong>Lệch tỷ lệ mẫu</strong> (sample ratio mismatch, SRM) là chênh lệch giữa cách chia dự kiến và quan sát đủ lớn để đặt câu hỏi về cách người dùng vào phân tích. Nơi đầu tiên cần xem là bản ghi chia nhóm, mỗi người đủ điều kiện phải xuất hiện một lần. Kiểm thêm lúc người dùng thấy màn hình có thể phát hiện vấn đề khác nếu một màn hình lỗi trước khi ghi được lượt ghé."),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains experiment.csv. We expect an equal chance of each screen for each of six thousand people. If the assignment works, the expected count is three thousand per screen, with some random variation around it.","có tệp experiment.csv. Ta dự kiến mỗi người trong sáu nghìn người có cơ hội nhận mỗi màn hình bằng nhau. Nếu chia đúng, số kỳ vọng là ba nghìn mỗi màn hình, với dao động ngẫu nhiên quanh mốc ấy."][i])),
    soDo(`A[Assignment counts] --> B[Check planned ratio]
  B --> C[Inspect missing events]
  C --> D[Wait for planned analysis]
  D --> E[Review lasting effects]`,
      `A[Đếm người được chia]
  A --> B[Kiểm tỷ lệ dự kiến]
  B --> C[Tìm sự kiện thiếu]
  C --> D[Chờ mốc phân tích]
  D --> E[Xem tác động lâu dài]`),
    h("Turning a discrepancy into a test",
      "Biến mức lệch thành phép kiểm"),
    p("Imagine repeating the six thousand coin tosses many times. For each run you want a single number that gets larger when either pile strays farther from its expected count. Squaring the distance makes both excesses and shortages contribute positively.",
      "Bạn thử hình dung lặp lại sáu nghìn lượt tung đồng xu nhiều lần. Mỗi đợt cần một con số tăng lên khi một trong hai chồng lệch xa số kỳ vọng hơn. Bình phương khoảng cách khiến cả thừa lẫn thiếu đều đóng góp dương."),
    p("The <strong>chi-square statistic</strong> adds the squared discrepancies after dividing each by its expected count. Here the distance is 39 for each pile, so we add two copies of 39 squared divided by 3,000. The resulting statistic is just over one.",
      "<strong>Thống kê chi bình phương</strong> (chi-square statistic) cộng các mức lệch đã bình phương sau khi chia mỗi mức cho số kỳ vọng tương ứng. Ở đây mỗi chồng lệch 39 người, nên ta cộng hai lần 39 bình phương chia 3.000. Thống kê thu được nhỉnh hơn một."),
    p("How often would a fair split produce a statistic at least this large? That probability is the p-value, which the chi-square distribution approximates when expected counts are large. Teams check every experiment and often use a strict cutoff such as 0.001 or Microsoft’s 0.0005 to limit false alarms. With 6,000 visitors, a split of 3,130 against 2,870 gives about 0.0008, enough to investigate under the first rule.",
      "Nếu chia đúng, có bao nhiêu lần chia lại cho thống kê lớn ít nhất bằng con số vừa tính? Xác suất ấy gọi là p-value, có thể xấp xỉ bằng phân phối chi bình phương khi số kỳ vọng lớn. Vì đội kiểm mọi thí nghiệm, họ thường chọn ngưỡng chặt như 0,001 hoặc 0,0005 của Microsoft để hạn chế báo động nhầm. Với 6.000 người, chia 3.130 và 2.870 cho p khoảng 0,0008, đủ để điều tra theo ngưỡng đầu."),
    chay(`import pandas as pd
from scipy.stats import chisquare
d = pd.read_csv("experiment.csv")
counts = d.variant.value_counts().reindex(["new", "old"])
check = chisquare(counts, f_exp=[3000, 3000])
print(counts.tolist(), round(float(check.statistic), 3), round(float(check.pvalue), 3))
print(round(float(chisquare([2900, 2961]).pvalue), 3))`,
      `[3039, 2961] 1.014 0.314
0.426`, 'python'),
    p("The imports load the table reader and the count test. The script counts variants and orders them explicitly, then gives the function the expected counts. The first print displays the counts, the statistic and its probability rounded to three places.",
      "Hai dòng nạp lấy công cụ đọc bảng và kiểm định số đếm. Mã đếm từng phiên bản, sắp thứ tự rõ ràng rồi truyền số kỳ vọng vào hàm. Dòng in đầu hiển thị số đếm, thống kê và xác suất làm tròn ba chữ số."),
    p("A probability of 0.314 makes the observed difference quite ordinary under the plan. The final line simulates losing 139 new-screen records and tests for equal allocation at the smaller total. The probability actually rises to 0.426 because the missing records make the groups look more alike.",
      "Xác suất 0,314 cho thấy chênh lệch quan sát khá bình thường theo kế hoạch. Dòng cuối mô phỏng mất 139 bản ghi màn hình mới rồi kiểm cách chia đều với tổng nhỏ hơn. Xác suất lại tăng lên 0,426 vì mất bản ghi khiến hai nhóm trông giống nhau hơn."),
    p('Compare both new counts with the old count.', 'So cả hai số mới với số cũ.'),
    hinh(thuoc([2850, 3100], ['Accounts', 'Tài khoản'], [[['Old', 'Cũ'], 2961], [['New', 'Mới'], 3039], [['New after loss', 'Mới sau khi mất'], 2900]]),
      'Counts before and after losing 139 records.', 'Số tài khoản trước và sau khi mất 139 bản ghi.'),
    p('The gap shrinks from 78 to 61 despite data loss.', 'Dù mất dữ liệu, độ lệch giảm từ 78 xuống 61.'),
    p("That example shows why passing the ratio check leaves work to do. Reconcile the account list with the assignment service and inspect missing events by device and time. A screen that fails to load on one phone model could hide an important problem behind a reassuring aggregate.",
      "Ví dụ ấy cho thấy qua phép kiểm tỷ lệ vẫn còn việc phải làm. Bạn cần đối chiếu danh sách tài khoản với dịch vụ chia nhóm rồi xem sự kiện thiếu theo thiết bị và thời điểm. Màn hình không tải được trên một mẫu điện thoại có thể che giấu vấn đề quan trọng sau số tổng hợp trông yên tâm."),
    h("Why the dashboard keeps offering a win",
      "Vì sao bảng theo dõi liên tục trao cơ hội thắng?"),
    p("Suppose the change has no effect and the team checks its test once at the planned end. A five percent significance level allows about five false alarms in a hundred such trials. Now give the team twenty chances to stop and call the first favorable-looking result a discovery.",
      "Giả sử thay đổi không có tác dụng và đội kiểm định một lần vào ngày kết thúc dự kiến. Mức ý nghĩa năm phần trăm cho phép khoảng năm báo động giả trong một trăm đợt như vậy. Giờ bạn cho đội hai mươi cơ hội dừng và gọi kết quả đầu tiên trông có ý nghĩa là phát hiện."),
    p("This practice is called <strong>peeking</strong> when the decision depends on unscheduled looks at the results. The looks share most of their data, so you cannot simply multiply the original probability by twenty to find the actual risk. You can simulate the entire stopping rule instead.",
      "Thói quen này gọi là <strong>nhìn trộm kết quả</strong> (peeking) khi quyết định phụ thuộc vào những lần xem ngoài kế hoạch. Các lần xem dùng chung phần lớn dữ liệu, nên bạn không thể đơn giản nhân xác suất ban đầu với hai mươi để tìm rủi ro thật. Bạn có thể mô phỏng toàn bộ quy tắc dừng."),
    loi("A team stops on the first significant day because each individual test uses the same five percent threshold. The chance of crossing that threshold at least once can be much higher, so the team ships changes that merely enjoyed a lucky streak. Keep the planned end date or use a procedure designed for repeated monitoring.",
      "Có đội dừng vào ngày đầu có ý nghĩa vì mỗi kiểm định đều dùng ngưỡng năm phần trăm. Khả năng vượt ngưỡng ít nhất một lần có thể cao hơn nhiều, khiến đội triển khai thay đổi chỉ nhờ một chuỗi may mắn. Bạn cần giữ ngày kết thúc dự kiến hoặc dùng quy trình dành cho việc theo dõi nhiều lần."),
    h("Will the effect survive a launch?",
      "Hiệu ứng có còn sau khi triển khai?"),
    p("Imagine that the new screen highlights every free slot in bright color. Regular visitors may explore it enthusiastically for two days and then settle back into their routine. That temporary boost is a <strong>novelty effect</strong>, and the reverse pattern can occur when people need time to learn the new layout.",
      "Giả sử màn hình mới tô sáng mọi suất trống. Khách quen có thể hào hứng khám phá hai ngày rồi quay về thói quen cũ. Mức tăng tạm thời ấy là <strong>hiệu ứng mới lạ</strong> (novelty effect), và chiều ngược lại có thể xuất hiện khi mọi người cần thời gian học bố cục mới."),
    p("A planned comparison across weeks since assignment can show whether the early gain fades. Align visitors by their first opportunity to use the screen and allow the same follow-up time. Otherwise a week with many first-time visitors can look like a sudden change in behavior.",
      "Phép so sánh đã định trước theo tuần kể từ lúc chia nhóm có thể cho thấy mức tăng ban đầu có phai đi không. Bạn căn theo cơ hội đầu tiên dùng màn hình và cho mọi người cùng thời gian theo dõi. Nếu thiếu bước ấy, tuần có nhiều khách lần đầu có thể trông giống một thay đổi hành vi đột ngột."),
    p("An organizer on the new screen books places for three friends assigned to the old one. All three benefit from a design they never saw, so the control group may improve too. This is <strong>interference</strong>, also called spillover or a network effect in experimentation teams. An individual comparison can then miss much of the benefit to the group.",
      "Một người tổ chức dùng màn hình mới để đặt chỗ cho ba bạn đang ở nhóm cũ. Cả ba được lợi từ phiên bản mà họ chưa từng thấy, nên nhóm đối chứng cũng có thể cải thiện. Đây là <strong>ảnh hưởng lan</strong> (interference, spillover), trong các đội thí nghiệm còn gọi là hiệu ứng mạng. Khi ấy phép so từng người dễ đánh giá thấp lợi ích cho cả nhóm."),
    p("If shared availability drives the outcome, consider assigning independent pools of rooms or alternating the design across comparable time blocks. Check for spillovers between pools and lasting effects across blocks. The number of independent pools or blocks matters more for precision than the number of clicks inside them.",
      "Nếu suất trống dùng chung chi phối kết quả, bạn có thể chia theo cụm phòng độc lập hoặc luân phiên thiết kế qua các khối thời gian tương đương. Cần kiểm tra ảnh hưởng lan giữa cụm và tác động kéo dài qua các khối. Số cụm hoặc khối độc lập quan trọng hơn số lần nhấp bên trong khi tính độ chính xác.")
  ],
  may: true,
  phut: 30,
  viec: [
    ["Simulate twenty daily looks at a comparison with no true effect. Use independent daily increments with mean zero and standard deviation one, then accumulate them so each look includes the earlier days.","Mô phỏng hai mươi lần xem hằng ngày cho phép so sánh không có hiệu ứng thật. Dùng các mức tăng độc lập từng ngày với trung bình không và độ lệch chuẩn một rồi cộng dồn để mỗi lần xem gồm cả ngày trước."],
    ["Count how often a two-sided test crosses the usual five percent boundary when the team can look only at the last day, the last five days or all twenty days. Repeat with the same seed to check the results.","Đếm tần suất kiểm định hai phía vượt ngưỡng năm phần trăm khi đội chỉ xem ngày cuối, năm ngày cuối hoặc cả hai mươi ngày. Lặp lại với cùng hạt giống để kiểm tra kết quả."],
    ["Explain to the team why the simulated rates describe false alarms rather than the probability that their actual result is false. Identify one check you would run before trusting the split.","Giải thích với đội vì sao các tỷ lệ mô phỏng mô tả báo động giả thay vì xác suất kết quả hiện tại sai. Nêu một phép kiểm trước khi tin cách chia nhóm."]
  ],
  giai: [
    chay(`import numpy as np
from scipy.stats import norm
rng = np.random.default_rng(83)
increments = rng.normal(size=(20000, 20))
z = increments.cumsum(axis=1) / np.sqrt(np.arange(1, 21))
hit = abs(z) > norm.ppf(.975)
for looks in [1, 5, 20]:
    print(looks, round(float(hit[:, -looks:].any(axis=1).mean()), 4))`,
      `1 0.0494
5 0.0835
20 0.249`, 'python'),
    p("The generator creates twenty thousand rows of daily fluctuations. The cumulative sum keeps the earlier observations, and dividing by the square root of the number of days puts each running total on a common scale. Under this simulation each standardized total has a standard normal distribution.",
      "Bộ sinh tạo hai mươi nghìn hàng dao động từng ngày. Tổng luỹ kế giữ lại quan sát trước đó, còn chia cho căn bậc hai số ngày đưa từng tổng về cùng thang đo. Trong mô phỏng này mỗi tổng chuẩn hoá có phân phối chuẩn tắc."),
    p("The cutoff leaves 2.5 percent in each tail, so the absolute value catches either direction. The loop takes the last requested columns and checks whether each row has any crossing. Averaging those flags gives the false alarm frequency.",
      "Ngưỡng chừa 2,5 phần trăm ở mỗi đuôi, nên trị tuyệt đối bắt được cả hai chiều. Vòng lặp lấy các cột cuối theo yêu cầu rồi kiểm từng hàng có lần nào vượt ngưỡng không. Trung bình các cờ ấy cho tần suất báo động giả."),
    p("One look gives 4.94 percent and five looks give 8.35 percent. With twenty looks the rate reaches 24.9 percent, about one trial in four. These figures belong to this particular schedule and two-sided rule.",
      "Một lần xem cho 4,94 phần trăm và năm lần cho 8,35 phần trăm. Với hai mươi lần xem, tỷ lệ đạt 24,9 phần trăm, khoảng một đợt trong bốn đợt. Những số này ứng với lịch xem và quy tắc hai phía cụ thể ở đây."),
    p('Read the number of looks below each bar.', 'Đọc số lần xem dưới mỗi cột.'),
    hinh(cotSo(['False alarms (%)', 'Báo động giả (%)'], [['1', 4.94], ['5', 8.35], ['20', 24.9]], 5),
      'Simulated false alarms by monitoring schedule.', 'Tỷ lệ báo động giả mô phỏng theo lịch xem.'),
    p('Which schedule stays near five percent?', 'Lịch nào giữ tỷ lệ gần năm phần trăm?'),
    p("I would keep the planned analysis date and compare assignment records with the original eligible list. The simulation assumes no effect throughout, so it tells us how often a rule fails under that assumption. It cannot tell us whether this particular screen helps.",
      "Tôi sẽ giữ ngày phân tích dự kiến rồi so bản ghi chia nhóm với danh sách đủ điều kiện ban đầu. Mô phỏng giả định hiệu ứng bằng không suốt đợt nên cho biết quy tắc sai thường xuyên đến đâu dưới giả định ấy. Nó chưa cho biết màn hình cụ thể này có ích không.")
  ],
  tuKiem: [
    [["Why check the ratio before the outcome?","Vì sao kiểm tỷ lệ trước khi xem kết quả?"],["A logging defect could remove people who had trouble with one screen. The remaining outcome comparison would then favor the version that lost those records.","Lỗi ghi nhật ký có thể loại người gặp khó khăn với một màn hình. Phép so kết quả còn lại khi ấy sẽ thiên vị phiên bản làm mất bản ghi."]],
    [["Can a passing ratio check guarantee complete records?","Qua phép kiểm tỷ lệ có bảo đảm bản ghi đầy đủ không?"],["Records can disappear from both groups or make an unequal split look balanced. You still need to reconcile the counts with an independent list.","Bản ghi có thể biến mất từ cả hai nhóm hoặc khiến cách chia lệch trông cân bằng. Bạn vẫn cần đối chiếu số đếm với danh sách độc lập."]],
    [["Why look at weeks since assignment?","Vì sao xem tuần kể từ lúc chia nhóm?"],["Visitors enter the experiment on different dates. Aligning their experience helps distinguish a learning pattern from a calendar event.","Khách vào thí nghiệm ở những ngày khác nhau. Căn theo trải nghiệm giúp phân biệt quá trình học với sự kiện trên lịch."]],
    [["What makes a shared booking difficult to analyze?","Điều gì khiến đặt phòng chung khó phân tích?"],["One person can reserve a place for another person in the opposite group. The second person’s outcome then depends on someone else’s assignment.","Một người có thể đặt chỗ cho người thuộc nhóm kia. Kết quả của người thứ hai khi ấy phụ thuộc vào cách chia nhóm của người khác."]]
  ],
  phongVan: [
    [["What would you do if the split failed the check?","Bạn làm gì khi cách chia không qua phép kiểm?"],["“I would pause the decision and compare assignment, exposure and outcome counts by time and device. If a logging problem changed who entered the analysis, I would assess whether we can recover the full cohort before using the result.”","“Em sẽ tạm dừng quyết định rồi so số đếm chia nhóm, tiếp xúc và kết quả theo thời gian cùng thiết bị. Nếu lỗi ghi nhật ký làm thay đổi người vào phân tích, em sẽ xem có khôi phục được đủ nhóm trước khi dùng kết quả không.”"]],
    [["Can a team monitor a live trial safely?","Đội có thể theo dõi thí nghiệm đang chạy an toàn không?"],["“I would separate operational alerts from the decision about effectiveness. We can respond to serious failures immediately and use a planned monitoring rule for the effect we want to estimate.”","“Em sẽ tách cảnh báo vận hành khỏi quyết định về hiệu quả. Đội có thể phản ứng ngay với lỗi nghiêm trọng và dùng quy tắc theo dõi đã định cho hiệu ứng cần ước lượng.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-8-4-nang-cao', "8.4 — Faster and safer: CUPED, sequential testing and multi-armed bandits", "8.4 — Nhanh hơn và an toàn hơn: CUPED, kiểm định tuần tự và multi-armed bandit"),
  lien: [
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas"),
    link("math-for-ml", "math-ml-8-3-bayes", "Bayes’ theorem", "Định lý Bayes")
  ],
});
