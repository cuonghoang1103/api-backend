import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team can recruit a few hundred people for a pilot or wait for several thousand. The designer expects an improvement of about twenty minutes per user and asks how many people would make a fair test. You’ll turn a practical target into a sample size and see why a successful small pilot can exaggerate the benefit.",
      "Nhóm LabFlow có thể mời vài trăm người cho đợt thử hoặc đợi đủ vài nghìn người. Người thiết kế kỳ vọng mỗi khách dùng phòng thêm khoảng hai mươi phút, nhưng cần mời bao nhiêu người mới có cơ hội tốt để nhận ra mức tăng ấy? Mình sẽ tính cỡ mẫu từ mục tiêu này rồi xem vì sao một đợt thử nhỏ thành công có thể phóng đại lợi ích."],
  noiDung: [
    h("How often would the test notice a real change?",
      "Phép kiểm nhận ra thay đổi thật thường xuyên đến đâu?"),
    p("Imagine a room sensor that sounds an alarm when the temperature rises. On a quiet day a small fluctuation might set it off, and on a genuinely hot day the sensor might miss a small increase. To judge the sensor you would want to know how often it rings at a particular temperature increase, using the same alarm setting every time.",
      "Bạn hình dung cảm biến phòng phát chuông khi nhiệt độ tăng. Ngày yên ả một dao động nhỏ cũng có thể kích hoạt chuông, còn ngày nóng thật cảm biến có thể bỏ sót mức tăng nhỏ. Để đánh giá cảm biến bạn muốn biết nó kêu thường xuyên đến đâu ở một mức tăng cụ thể, lần nào cũng giữ nguyên cài đặt."),
    p("For the booking experiment we choose a hypothetical gain of 0.35 hours and use the previous month’s hours in the dataset from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " to estimate the spread of individual use. We will build artificial experiments with that spread and two equally sized groups, then compare results for a few hundred people and a few thousand people per group.",
      "Với thí nghiệm đặt phòng ta chọn mức tăng giả định 0,35 giờ và dùng số giờ tháng trước trong bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " để ước lượng độ phân tán mức dùng cá nhân. Ta dựng thí nghiệm nhân tạo với độ phân tán ấy và hai nhóm bằng nhau rồi so kết quả cho vài trăm và vài nghìn người mỗi nhóm."),
    soDo("A[Choose a meaningful gain] --> B[Simulate experiments]; B --> C[Apply the same test]; C --> D[Count detections]",
      "A[Chọn mức tăng đáng quan tâm] --> B[Mô phỏng thí nghiệm]; B --> C[Áp cùng phép kiểm]; C --> D[Đếm lần phát hiện]"),
    chay(`import numpy as np
import pandas as pd
from scipy.stats import ttest_ind

sd = pd.read_csv("experiment.csv").hours_before.std()
rng = np.random.default_rng(55)
for n in (150, 2000):
    old = rng.normal(8, sd, (1500, n))
    new = rng.normal(8.35, sd, (1500, n))
    found = ttest_ind(new, old, axis=1).pvalue <= .05
    gains = new.mean(axis=1) - old.mean(axis=1)
    print(n, round(found.mean(), 3), round(gains[found].mean(), 3))`,
`150 0.176 0.827
2000 0.961 0.358`, 'python'),
    p("The first line measures variation between people using last month’s standard deviation of hours. Starting with seed 55, we run 1,500 experiments with 150 people per group and then repeat with 2,000 per group. Both groups draw from normal distributions with the same spread, but the old mean is eight hours and the new mean is 8.35. Since we set the variances equal, we use a two-sided pooled t-test on each row.",
      "Dòng đầu lấy độ lệch chuẩn số giờ tháng trước làm thước đo mức khác nhau giữa người dùng. Từ hạt giống 55, ta tạo 1.500 thí nghiệm với 150 người mỗi nhóm, rồi làm lại với 2.000 người mỗi nhóm. Hai nhóm đều rút từ phân phối chuẩn có cùng độ lệch chuẩn, nhưng trung bình nhóm cũ là 8 giờ còn nhóm mới là 8,35 giờ. Vì đã đặt phương sai hai nhóm bằng nhau, ta dùng kiểm định t gộp hai phía trên từng hàng."),
    p("The <code>found</code> line flags runs with p-values at most 0.05. Only 17.6% of the small trials pass, and looking only at those gives an average gain of 0.827 hours, more than twice the gain we built in. With 2,000 people per group the detection rate rises to 96.1% and the selected trials average 0.358 hours, much closer to the true gain. Compare detection rates.",
      "Dòng <code>found</code> đánh dấu các lần có p-value không quá 0,05. Trong 1.500 lần thử nhỏ chỉ 17,6% vượt qua phép kiểm, và nếu chỉ xem các lần ấy thì mức tăng trung bình lên tận 0,827 giờ, hơn gấp đôi mức ta đã cài. Ở cỡ 2.000 người mỗi nhóm, tỷ lệ phát hiện lên 96,1% và trung bình các lần được chọn chỉ còn 0,358 giờ, gần mức thật hơn nhiều. So tỷ lệ phát hiện."),
    hinh({ x: [0, 2], y: [0, 123.008], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Detected (%)", "Phát hiện (%)"], ve: [
      { cot: [[0.5, 17.6]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 26.249], chu: ["17.6", "17,6"], mau: "den" },
      { tai: [0.5, 116.281], chu: "n = 150", mau: "den" },
      { cot: [[1.5, 96.1]], be: 0.56, mau: "cam" },
      { tai: [1.5, 104.749], chu: ["96.1", "96,1"], mau: "den" },
      { tai: [1.5, 116.281], chu: "n = 2000", mau: "den" }
    ] },
      "1,500 simulated trials per group size.", "1.500 thí nghiệm mô phỏng mỗi cỡ nhóm."),
    p("Which design usually misses the increase?", "Thiết kế nào thường bỏ lỡ mức tăng?"),
    h("What power means before the experiment",
      "Lực kiểm định có nghĩa gì trước thí nghiệm?"),
    p("Suppose eight out of ten trials detect a genuine gain of 0.35 hours. That leaves two misses. Statistical power is the probability that the planned test rejects the null at that particular alternative. Call the miss probability β, pronounced beta, and power is one minus β, here one minus 0.2, or 0.8. A larger effect is usually easier to detect with the same number of people, so a power figure needs a target attached to it.",
      "Giả sử cứ mười lần thử có tám lần phát hiện được mức tăng 0,35 giờ thì ta bỏ sót hai lần. Xác suất phát hiện mức tăng đã định bằng quy tắc kiểm định ấy gọi là lực kiểm định (statistical power). Nếu gọi xác suất bỏ sót là β, đọc là beta, thì lực bằng một trừ β, ở đây là một trừ 0,2, tức 0,8. Hiệu ứng lớn thường dễ phát hiện hơn với cùng số người nên con số lực cần đi kèm mục tiêu."),
    p("<strong>Correct.</strong> With eighty percent power at a gain of 0.35 hours, repeated studies under those conditions would reject the no-change hypothesis about eight times in ten. <strong>Wrong.</strong> A significant result from this study has an eighty percent chance of being true. The simulation fixes the real gain before drawing any users, and it measures the behavior of a procedure across studies.",
      "<strong>Đúng.</strong> Với lực tám mươi phần trăm tại mức tăng 0,35 giờ, các nghiên cứu lặp lại trong điều kiện ấy sẽ bác bỏ giả thuyết không thay đổi khoảng tám lần trên mười. <strong>Sai.</strong> Kết quả có ý nghĩa thống kê từ nghiên cứu này có tám mươi phần trăm cơ hội là thật. Mô phỏng cố định mức tăng thật trước khi rút người và đo cách quy trình hoạt động qua nhiều nghiên cứu."),
    h("Choose a target worth detecting",
      "Chọn mục tiêu đáng phát hiện"),
    p("Suppose an extra ten minutes would leave the room schedule almost unchanged, while twenty minutes would justify opening another session. The smallest effect worth acting on comes from that operational question. Your expected effect might be larger or smaller, and the effect detectable with a given budget depends on the design you can afford.",
      "Giả sử thêm mười phút gần như không đổi lịch phòng, còn hai mươi phút đủ lý do mở thêm ca. Hiệu ứng nhỏ nhất đáng hành động xuất phát từ câu hỏi vận hành ấy. Hiệu ứng bạn kỳ vọng có thể lớn hoặc nhỏ hơn, còn mức phát hiện được với ngân sách cho trước phụ thuộc thiết kế bạn có thể thực hiện."),
    p("A gain of half an hour is half a standard deviation when individual hours have a spread of one hour. With a spread of five hours it is only a tenth of a standard deviation. To let the calculator distinguish those cases, divide the gain in hours by the standard deviation in hours. The result is the standardized effect size.",
      "Cùng tăng nửa giờ, nếu số giờ giữa người với người thường lệch khoảng một giờ thì mức tăng ấy bằng nửa độ lệch chuẩn. Nếu độ lệch chuẩn là năm giờ thì nó chỉ bằng một phần mười. Để máy phân biệt hai tình huống này, ta chia mức tăng tính bằng giờ cho độ lệch chuẩn cũng tính bằng giờ, thu được kích thước hiệu ứng chuẩn hoá (standardized effect size)."),
    p("If the previous month is unusually quiet, its spread may understate the variation in the coming experiment. Check a more variable scenario before promising a recruitment target. The exercise also shows why asking for twice the precision can require roughly four times the people when the other assumptions stay fixed.",
      "Nếu tháng trước vắng khách bất thường thì độ phân tán có thể thấp hơn biến thiên trong thí nghiệm sắp tới. Bạn kiểm tra kịch bản biến thiên lớn hơn trước khi hứa mục tiêu tuyển người. Bài tập còn cho thấy vì sao yêu cầu độ chính xác gấp đôi có thể cần số người gấp khoảng bốn lần khi giả định khác giữ nguyên."),
    loi("A team uses the unusually large gain from its first successful pilot to plan the next study. Because publication depended on crossing a threshold, the selected estimate is likely to be inflated in a low-power setting, a problem known as the winner’s curse. The follow-up can then be too small to detect the benefit that matters.",
      "Nhóm dùng mức tăng lớn bất thường từ đợt thử thành công đầu tiên để lập kế hoạch nghiên cứu kế tiếp. Vì chỉ công bố khi vượt ngưỡng nên ước lượng được chọn dễ bị phóng đại trong bối cảnh thiếu lực, vấn đề gọi là lời nguyền người thắng (winner’s curse). Nghiên cứu tiếp theo vì thế có thể quá nhỏ để phát hiện lợi ích đáng quan tâm."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use the earlier hours in experiment.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " to plan a balanced experiment at five percent significance and eighty percent power. Compare gains of 0.35 and 0.175 hours before looking at the observed difference between screens.",
      "Dùng số giờ trước trong experiment.csv của bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " để lập kế hoạch thí nghiệm cân bằng ở mức ý nghĩa năm phần trăm và lực tám mươi phần trăm. Bạn so mức tăng 0,35 và 0,175 giờ trước khi xem hiệu quan sát giữa hai giao diện."],
    ["Round the required group sizes up, then calculate the achieved power at those integer sizes. Repeat the first calculation with a standard deviation twenty percent larger.",
      "Làm tròn lên cỡ nhóm cần thiết rồi tính lực đạt được với các cỡ nguyên đó. Bạn lặp phép tính đầu với độ lệch chuẩn lớn hơn hai mươi phần trăm."],
    ["Give the recruitment team the total for each scenario. If one person in ten drops out, how many more invitations would you send, and when would extra invitations fail to solve the problem?",
      "Trong tin nhắn gửi nhóm tuyển người, bạn ghi tổng số cần mời cho từng kịch bản. Nếu cứ mười người lại có một người bỏ cuộc, cần mời thêm bao nhiêu và khi nào việc mời thêm vẫn không giải quyết được vấn đề?"],
  ],
  giai: [
    chay(`from math import ceil
import pandas as pd
from statsmodels.stats.power import TTestIndPower

sd = pd.read_csv("experiment.csv").hours_before.std()
model = TTestIndPower()
for gain, spread in ((.35, sd), (.175, sd), (.35, 1.2 * sd)):
    effect = gain / spread
    n = ceil(model.solve_power(effect_size=effect, alpha=.05,
                               power=.8, ratio=1))
    reached = model.power(effect_size=effect, nobs1=n, alpha=.05, ratio=1)
    print(gain, round(spread, 3), n, 2 * n, round(reached, 5))

from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

effect = proportion_effectsize(.23, .20)
needed = NormalIndPower().solve_power(effect, power=.8, alpha=.05)
print("repeat per group", ceil(needed))
print("invitations", ceil(2290 / .9))`,
`0.35 2.988 1145 2290 0.80008
0.175 2.988 4577 9154 0.80007
0.35 3.585 1649 3298 0.80023
repeat per group 2941
invitations 2545`, 'python'),
    p("The loop tries a gain of 0.35 hours, half that gain and a scenario with 20% more variation in hours. Each time <code>solve_power</code> takes the gain divided by the standard deviation, a significance level of 0.05 and power of 0.8. With <code>ratio=1</code> the groups are equal, so we round the first group up with <code>ceil</code> and double it for the total. The <code>power</code> line checks what the rounded size achieves.",
      "Vòng lặp lần lượt thử mức tăng 0,35 giờ, mức bằng nửa và tình huống số giờ dao động mạnh hơn 20%. Mỗi lần, <code>solve_power</code> nhận hiệu ứng đã chia cho độ lệch chuẩn, mức ý nghĩa 0,05 và lực 0,8. Vì <code>ratio=1</code> nghĩa là chia đều, ta làm tròn lên số người nhóm đầu bằng <code>ceil</code> rồi nhân đôi để có tổng. Dòng <code>power</code> tính ngược lại xem cỡ nguyên ấy đạt lực bao nhiêu."),
    h("Read the recruitment request back to the team",
      "Đọc lại yêu cầu tuyển người cho cả nhóm"),
    p("The first plan calls for 1,145 people in each arm, giving a total of 2,290. With a target half as large, the plan grows to more than nine thousand people. A manager who can recruit only three thousand people now has a concrete choice between accepting lower sensitivity to small changes and finding a way to measure the outcome more precisely. Read the totals for equal variability.",
      "Kế hoạch đầu cần 1.145 người mỗi nhóm, tổng cộng 2.290. Khi mục tiêu giảm một nửa, kế hoạch tăng lên hơn chín nghìn người. Quản lý chỉ tuyển được ba nghìn người giờ có lựa chọn cụ thể giữa chấp nhận độ nhạy thấp hơn với thay đổi nhỏ và tìm cách đo kết quả chính xác hơn. So hai tổng khi độ phân tán giữ nguyên."),
    hinh({ x: [0, 2], y: [0, 11717.12], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Total people needed", "Tổng số người cần"], ve: [
      { cot: [[0.5, 2290]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 3113.86], chu: "2290", mau: "den" },
      { tai: [0.5, 11076.34], chu: ["0.35 h", "0,35 giờ"], mau: "den" },
      { cot: [[1.5, 9154]], be: 0.56, mau: "cam" },
      { tai: [1.5, 9977.86], chu: "9154", mau: "den" },
      { tai: [1.5, 11076.34], chu: ["0.175 h", "0,175 giờ"], mau: "den" }
    ] },
      "Recruitment for 80% power.", "Số người cần cho lực 80%."),
    p("What does halving the target cost?", "Giảm nửa mục tiêu cần thêm bao nhiêu người?"),
    p("If only nine out of ten invitees provide usable data, divide 2,290 by 0.9 and round up to 2,545 invitations. For equal groups from the outset, invite 2,546. This covers the shortfall in numbers, but if people who encounter errors are more likely to leave, the remaining group may look unusually successful.",
      "Nếu cứ mời mười người thì chỉ chín người có kết quả dùng được, số cần mời là 2.290 chia 0,9, được hơn 2.544 người nên phải làm tròn lên thành 2.545. Nếu cần chia đều ngay từ lúc mời thì lấy 2.546 người. Cách bù này chỉ giải quyết chuyện thiếu số lượng, còn nếu người gặp lỗi hay bỏ cuộc hơn thì nhóm còn lại có thể cho kết quả quá đẹp."),
    p("For repeat bookings the target becomes three extra returns per hundred people, from 20 to 23. The final lines use <code>proportion_effectsize</code> to put the two proportions on a common scale and <code>NormalIndPower</code> for independent groups. At 80% power and a 5% significance level we need about 2,941 people per group, well above the 1,145 planned for hours.",
      "Nếu chỉ số chính là tỷ lệ đặt lại, câu hỏi lại thành cứ 100 người có thêm ba người quay lại, từ 20 lên 23. Hai dòng cuối dùng <code>proportion_effectsize</code> để đưa hai tỷ lệ lên cùng thang so sánh rồi dùng <code>NormalIndPower</code> cho hai nhóm độc lập. Với lực 80% và mức ý nghĩa 5%, ta cần khoảng 2.941 người mỗi nhóm, nên kế hoạch 1.145 người mỗi nhóm cho số giờ sẽ hụt xa."),
    p("The final scenario illustrates the cost of getting the spread wrong. Increasing the assumed standard deviation by one fifth adds just over a thousand people to the total requirement. It is worth asking whether the measurement period and population in the historical file resemble the proposed experiment before settling on either number.",
      "Kịch bản cuối minh hoạ cái giá của việc đoán sai độ phân tán. Tăng độ lệch chuẩn giả định thêm một phần năm làm tổng yêu cầu tăng hơn một nghìn người. Bạn nên hỏi khoảng thời gian đo và tổng thể trong tệp lịch sử có giống thí nghiệm dự kiến không trước khi chốt con số."),
    p("There is a useful distinction between planning with power and reading a completed study. Once the experiment has finished, using the observed effect as the target for another power calculation largely repeats information from the test result. The interval for the effect is more helpful when the team wants to know which practically important changes remain plausible.",
      "Có sự phân biệt hữu ích giữa lập kế hoạch bằng lực và đọc nghiên cứu đã hoàn tất. Khi thí nghiệm kết thúc, dùng hiệu ứng quan sát làm mục tiêu để tính lại lực phần lớn chỉ lặp thông tin từ kết quả kiểm định. Khoảng cho hiệu ứng hữu ích hơn khi nhóm muốn biết những thay đổi thực tế quan trọng nào vẫn còn hợp lý."),
    p("For the pilot, compare the printed average among successful runs with the target used to generate every run. The difference is large enough to matter to staffing, even though the original simulation never changed the true effect. This is why the team should keep results from unsuccessful pilots in its records as well.",
      "Với đợt thử, bạn so trung bình in ra trong các lượt thành công với mục tiêu dùng để sinh mọi lượt. Chênh lệch đủ lớn để ảnh hưởng việc xếp người dù mô phỏng ban đầu chưa từng đổi hiệu ứng thật. Vì vậy nhóm cũng cần lưu kết quả các đợt thử không thành công."),
  ],
  tuKiem: [
    [["What does beta measure?","Beta đo gì?"], ["It measures the probability of missing a specified alternative with the planned test. Changing the alternative can change beta even when the sample size stays fixed.","Nó đo xác suất bỏ sót giả thuyết đối cụ thể với phép kiểm dự kiến. Đổi giả thuyết đối có thể đổi beta dù cỡ mẫu giữ nguyên."]],
    [["What happens if you lower the alarm threshold?","Nếu hạ ngưỡng p để báo động thì sao?"], ["A smaller significance level makes rejection harder. At a fixed sample size and effect this generally reduces power.","Mức ý nghĩa nhỏ hơn khiến bác bỏ khó hơn. Với cỡ mẫu và hiệu ứng cố định, điều này thường làm giảm lực."]],
    [["Why report both group and total sizes?","Vì sao báo cả cỡ nhóm và tổng?"], ["Recruitment usually works with a total headcount. A per-group figure mistaken for the total could leave the experiment seriously underpowered.","Nhóm tuyển người thường làm việc với tổng số. Nhầm số mỗi nhóm thành tổng có thể khiến thí nghiệm thiếu lực nghiêm trọng."]],
    [["Does a larger number of simulations increase power?","Tăng số mô phỏng có làm tăng lực không?"], ["It improves precision when estimating power by simulation. The actual experiment still has the same number of people and the same decision rule.","Nó tăng độ chính xác khi ước lượng lực bằng mô phỏng. Thí nghiệm thật vẫn có cùng số người và quy tắc quyết định."]],
  ],
  phongVan: [
    [["How do you choose a detectable effect?","Bạn chọn hiệu ứng cần phát hiện thế nào?"], ["“I’d ask what change would alter the decision and translate it into the metric’s units. Then I’d check whether the available traffic can support that target.”","“Em sẽ hỏi thay đổi nào làm đổi quyết định rồi quy ra đơn vị chỉ số. Sau đó em kiểm tra lượng người hiện có có đủ cho mục tiêu ấy không.”"]],
    [["What if the pilot finds nothing?","Nếu đợt thử không phát hiện gì thì sao?"], ["“I’d look at the confidence interval against the smallest useful gain. If the interval still includes that gain, I’d explain that the pilot leaves the question open.”","“Em sẽ so khoảng tin cậy với mức tăng nhỏ nhất hữu ích. Nếu khoảng vẫn chứa mức tăng ấy, em sẽ giải thích đợt thử còn để ngỏ câu hỏi.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-5-5-kiem-dinh-boi", "5.5 — Multiple testing: Bonferroni, Holm and false discovery rate", "5.5 — Kiểm định bội: Bonferroni, Holm và tỉ lệ phát hiện sai"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
