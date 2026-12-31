import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The product team wants a single number for the increase in repeat bookings. Can the designer count on a gain of three percentage points to justify another shift? We’ll build three intervals from the LabFlow experiment and repeat the sampling process to see what the label “95%” tells us.",
      "Nhóm sản phẩm muốn công bố một con số duy nhất cho mức tăng tỷ lệ đặt lại. Người thiết kế hỏi liệu có thể dựa vào mức tăng ba điểm phần trăm để xếp thêm ca trực chưa. Muốn trả lời, mình sẽ dựng ba khoảng từ thí nghiệm LabFlow rồi lặp lại quá trình lấy mẫu để xem nhãn “95%” thực sự nói về điều gì."],
  noiDung: [
    h("The target stays in the same place",
      "Mục tiêu đứng yên"),
    p("Imagine a technician weighing the same sealed package with a scale that gives slightly different readings each time. She prints a range around each reading and later opens a reference report to see how many ranges covered the true weight. The weight stayed fixed while the endpoints moved from one attempt to the next.",
      "Bạn hình dung kỹ thuật viên cân cùng một gói hàng còn niêm phong bằng chiếc cân mỗi lần cho kết quả hơi khác. Chị in một khoảng quanh từng số đo rồi mở báo cáo chuẩn xem bao nhiêu khoảng chứa trọng lượng thật. Trọng lượng đứng yên trong khi hai đầu khoảng di chuyển qua từng lần thử."),
    p("In the LabFlow rehearsal we know the success chance for a person assigned the new screen is 0.23. We can simulate fresh groups of the same size as the new group in experiment.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ". For each group we count how many people book again and apply the same rule to make an interval.",
      "Trong lần thử ở LabFlow ta biết xác suất đặt lại của người được chia vào giao diện mới là 0,23. Ta có thể mô phỏng các nhóm mới cùng cỡ với nhóm new trong experiment.csv của bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ". Với mỗi nhóm ta đếm số người đặt lại rồi áp dụng cùng quy tắc để dựng khoảng."),
    soDo("A[Fixed chance] --> B[Simulate a group]; B --> C[Build an interval]; C --> D[Check coverage]",
      "A[Xác suất cố định] --> B[Mô phỏng nhóm]; B --> C[Dựng khoảng]; C --> D[Kiểm tra độ phủ]"),
    chay(`import numpy as np
import pandas as pd
from statsmodels.stats.proportion import proportion_confint

data = pd.read_csv("experiment.csv")
n = (data.variant == "new").sum()
successes = np.random.default_rng(47).binomial(n, .23, 5000)
low, high = proportion_confint(successes, n, alpha=.05, method="wilson")
covered = (low <= .23) & (.23 <= high)
for i in (0, 1, 2, np.flatnonzero(~covered)[0]):
    print(round(low[i], 3), round(high[i], 3), covered[i])
print("coverage", covered.mean())`,
`0.224 0.254 True
0.207 0.236 True
0.224 0.254 True
0.199 0.228 False
coverage 0.946`, 'python'),
    p("Counting <code>new</code> gives 3,039 people. For each simulated group the binomial generator counts returns at a probability of 0.23 per person, repeating the process 5,000 times. With five visitors and no returns, adding and subtracting a margin based on the observed rate would give zero at both ends. Wilson’s method avoids that trap by retaining candidate probabilities between zero and one for which the observed count would be reasonably ordinary under a normal approximation.",
      "Dòng đếm nhóm <code>new</code> cho 3.039 người. Với mỗi nhóm giả lập, bộ sinh nhị thức đếm số người đặt lại khi mỗi người có xác suất 0,23, rồi lặp việc ấy 5.000 lần. Nếu chỉ có năm khách và chưa ai đặt lại, cách lấy tỷ lệ quan sát cộng trừ một biên tính từ chính tỷ lệ ấy sẽ cho cả hai đầu bằng không. Cách Wilson tránh cái bẫy này bằng cách thử các xác suất từ không đến một rồi giữ những mức mà số lượt quan sát chưa quá bất thường theo phép xấp xỉ chuẩn."),
    p("The line defining <code>covered</code> asks whether 0.23 lies between <code>low</code> and <code>high</code>. The loop prints the first three attempts and then finds the first miss, whose upper endpoint reaches only 0.228. Averaging the true and false values gives 0.946, so 94.6% of the intervals covered the target in this run. Follow the dashed 23% line downward.",
      "Dòng <code>covered</code> kiểm tra xem 0,23 có nằm giữa hai đầu <code>low</code> và <code>high</code> hay không. Vòng lặp in ba lần đầu rồi tìm lần bỏ lỡ đầu tiên, có đầu trên chỉ tới 0,228. Đếm tất cả các lần trúng bằng cách lấy trung bình các giá trị đúng sai, ta được 0,946, tức 94,6% trong lượt chạy này. Dò dọc nét đứt 23%."),
    hinh({ x: [19, 26], y: [0.45, 4.55], cao: 349, truc: ["Rebooking (%)", "Đặt lại (%)", "", ""], ve: [
      { doan: [[23, 0.45], [23, 4.35]], mau: "xam", net: "dut" },
      { doan: [[22.4, 4], [25.4, 4]], mau: "xanh", day: 4 },
      { doan: [[22.4, 3.92], [22.4, 4.08]], mau: "xanh" },
      { doan: [[25.4, 3.92], [25.4, 4.08]], mau: "xanh" },
      { tai: [23.9, 4.26], chu: ["Draw 1", "Lần 1"], mau: "xanh" },
      { doan: [[20.7, 3], [23.6, 3]], mau: "cam", day: 4 },
      { doan: [[20.7, 2.92], [20.7, 3.08]], mau: "cam" },
      { doan: [[23.6, 2.92], [23.6, 3.08]], mau: "cam" },
      { tai: [22.15, 3.26], chu: ["Draw 2", "Lần 2"], mau: "cam" },
      { doan: [[22.4, 2], [25.4, 2]], mau: "tim", day: 4 },
      { doan: [[22.4, 1.92], [22.4, 2.08]], mau: "tim" },
      { doan: [[25.4, 1.92], [25.4, 2.08]], mau: "tim" },
      { tai: [23.9, 2.26], chu: ["Draw 3", "Lần 3"], mau: "tim" },
      { doan: [[19.9, 1], [22.8, 1]], mau: "la", day: 4 },
      { doan: [[19.9, 0.92], [19.9, 1.08]], mau: "la" },
      { doan: [[22.8, 0.92], [22.8, 1.08]], mau: "la" },
      { tai: [21.35, 1.26], chu: ["First miss", "Lần trượt đầu"], mau: "la" }
    ] },
      "First three Wilson intervals and first miss.", "Ba khoảng Wilson đầu và lần trượt đầu tiên."),
    p("Which end falls short?", "Đầu nào chưa chạm mốc?"),
    h("Two sentences that sound almost identical",
      "Hai câu nghe gần giống nhau"),
    p("<strong>Correct.</strong> Under the stated sampling assumptions, this procedure is designed to cover the fixed population value in about 95 percent of repeated samples. The actual coverage of an approximate method can differ from the nominal level, especially when counts are small. Once we see the data we can report the resulting range as a 95% confidence interval.",
      "<strong>Đúng.</strong> Theo giả định lấy mẫu đã nêu, quy trình này được thiết kế để khoảng chứa giá trị tổng thể cố định trong khoảng 95 phần trăm các lần lấy mẫu lặp lại. Độ phủ (coverage) thực tế của cách xấp xỉ có thể khác mức danh nghĩa, nhất là khi số đếm nhỏ. Sau khi xem dữ liệu ta có thể báo khoảng thu được là khoảng tin cậy 95% (confidence interval)."),
    p("<strong>Wrong.</strong> There is a 95 percent probability that the fixed proportion lies in this particular interval. In the simulation every printed interval either contains 0.23 or misses it, and the frequentist calculation assigns the percentage to the procedure before the draw. A probability statement about the parameter after seeing data needs a different framework with additional assumptions.",
      "<strong>Sai.</strong> Có xác suất 95 phần trăm rằng tỷ lệ cố định nằm trong khoảng cụ thể này. Trong mô phỏng mỗi khoảng in ra hoặc chứa 0,23 hoặc bỏ lỡ nó, còn phép tính theo trường phái tần suất gắn tỷ lệ phần trăm với quy trình trước khi rút. Muốn phát biểu xác suất về tham số sau khi xem dữ liệu cần một khuôn khổ khác với giả định bổ sung."),
    h("Three questions for the same file",
      "Ba câu hỏi cho cùng một tệp"),
    p("For the mean hours of new users, imagine making many copies of the experiment and recording one group mean in each copy. We estimate the spread of those means from the observed spread of individual hours divided by the square root of the group size. Because we estimate that spread, the t distribution supplies a multiplier that allows for the extra uncertainty under the usual normal model, with a large-sample approximation here.",
      "Với số giờ trung bình nhóm mới, bạn hình dung làm nhiều bản sao thí nghiệm và ghi một trung bình nhóm trong mỗi bản. Ta ước lượng độ phân tán của các trung bình bằng độ lệch chuẩn số giờ cá nhân chia căn bậc hai cỡ nhóm. Vì phải ước lượng độ phân tán nên phân phối t cung cấp hệ số nhân tính đến phần bất định thêm dưới mô hình chuẩn thông thường, ở đây dùng xấp xỉ mẫu lớn."),
    p("Suppose two independent groups have standard errors of three and four percentage points. Either group can move the difference, so we add the squares of three and four to get 25, then take the square root to get five points. That is why the exercise adds the two estimated variances before taking the square root. If the same people tried both screens, we would also need to account for the relationship between their measurements.",
      "Giả sử hai nhóm độc lập có sai số chuẩn lần lượt là ba và bốn điểm phần trăm. Khi lấy hiệu, cả hai nhóm đều có thể làm kết quả xê dịch, nên ta cộng bình phương của ba và bốn, được 25, rồi lấy căn ra năm điểm. Đó là lý do bài tập cộng hai phương sai ước lượng trước khi lấy căn, còn nếu cùng một người dùng thử cả hai giao diện thì phải tính cả liên hệ giữa hai lần đo."),
    h("A range has a job to do",
      "Khoảng giúp quyết định điều gì?"),
    p("Suppose the design team is choosing between two changes that would take the same effort. One might add a single booking per hundred people and the other might add five. A point estimate of three sits neatly between them, but the endpoints tell you whether the experiment can distinguish the two possibilities at the precision you planned for.",
      "Giả sử nhóm thiết kế đang chọn giữa hai thay đổi tốn công ngang nhau. Một thay đổi có thể thêm một lượt đặt trên trăm người, thay đổi kia có thể thêm năm lượt. Ước lượng điểm ba nằm gọn giữa hai mức, nhưng hai đầu khoảng cho biết thí nghiệm có phân biệt được hai khả năng với độ chính xác dự kiến hay không."),
    p("There is also a difference between estimating the mean for one group and estimating the benefit of the design. The new group might have a very precise mean because it has thousands of users, yet the old group could have a similarly high mean. The comparison needs both groups and a clear statement of what would have happened under the alternative design.",
      "Ước lượng trung bình của một nhóm cũng khác với ước lượng lợi ích của thiết kế. Nhóm mới có thể có trung bình rất chính xác vì gồm hàng nghìn người, nhưng nhóm cũ cũng có thể đạt trung bình cao tương tự. Phép so sánh cần cả hai nhóm và câu hỏi rõ ràng về điều sẽ xảy ra dưới thiết kế còn lại."),
    p("If the team wants to make a claim about every device type, the single interval for all users has a different target. A phone user might face a very different booking process from someone at a desk. Before splitting the file, decide which comparisons matter and how you will account for the extra chances to report a misleading result.",
      "Nếu nhóm muốn phát biểu cho từng loại thiết bị thì khoảng chung cho mọi người nhắm tới mục tiêu khác. Người dùng điện thoại có thể gặp quy trình đặt phòng rất khác người ngồi trước máy tính. Trước khi chia tệp, bạn quyết định phép so nào đáng quan tâm và cách tính đến cơ hội tăng thêm để báo cáo kết quả gây hiểu nhầm."),
    p("The simulation gives us another way to check the language of a report. If a sentence would imply that all five thousand intervals should catch the target, read the last line again. Even with a known probability and a clean sampling process, some intervals miss exactly as the method allows.",
      "Mô phỏng còn giúp kiểm tra ngôn ngữ trong báo cáo. Nếu câu viết hàm ý cả năm nghìn khoảng đều phải bắt trúng mục tiêu thì bạn đọc lại dòng cuối. Ngay cả khi biết xác suất và lấy mẫu đúng quy trình, một số khoảng vẫn bỏ lỡ như phương pháp đã cho phép."),
    loi("A colleague subtracts the two lower endpoints and then the two upper endpoints because the groups have similar sizes. That can produce an interval almost as narrow as a point even when both rates are noisy. Calculate the uncertainty of the difference directly and state which group you subtracted.",
      "Đồng nghiệp trừ hai đầu dưới rồi trừ hai đầu trên vì hai nhóm có cỡ gần nhau. Cách ấy có thể cho khoảng gần như một điểm dù cả hai tỷ lệ đều nhiễu. Bạn tính trực tiếp độ bất định của hiệu và ghi rõ mình trừ nhóm nào."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use all users in the experiment to report mean hours for the new screen, its repeat booking rate and the difference in repeat rates between new and old. Decide in advance which units belong beside each result.",
      "Dùng toàn bộ người trong thí nghiệm để báo trung bình giờ nhóm mới, tỷ lệ đặt lại nhóm này và hiệu tỷ lệ đặt lại giữa mới và cũ. Bạn chọn trước đơn vị cần ghi cạnh mỗi kết quả."],
    ["Compute a t interval, a Wilson interval and a large-sample interval for the difference. Compare the last interval with a hypothetical requirement of at least two additional bookings per hundred users.",
      "Tính khoảng t, khoảng Wilson và khoảng xấp xỉ mẫu lớn cho hiệu. Bạn so khoảng cuối với yêu cầu giả định tăng ít nhất hai lượt đặt lại trên mỗi trăm người."],
    ["Write the conclusion in two sentences for a reader who has seen only the point estimate. Explain whether the data distinguish a positive gain from a gain large enough for the requirement.",
      "Viết kết luận hai câu cho người mới xem ước lượng điểm. Bạn giải thích dữ liệu có phân biệt được mức tăng dương với mức tăng đủ lớn để đạt yêu cầu không."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd
from scipy.stats import t, norm
from statsmodels.stats.proportion import proportion_confint

data = pd.read_csv("experiment.csv")
new = data[data.variant == "new"]
old = data[data.variant == "old"]
x = new.hours_after
hours = t.interval(.95, len(x) - 1, loc=x.mean(), scale=x.sem())
a, b = new.booked_again, old.booked_again
rate = proportion_confint(a.sum(), len(a), alpha=.05, method="wilson")
p, q = a.mean(), b.mean()
se = np.sqrt(p * (1 - p) / len(a) + q * (1 - q) / len(b))
margin = norm.ppf(.975) * se
print("hours", round(x.mean(), 3), np.round(hours, 3))
print("percent", round(100 * p, 2), np.round(np.multiply(rate, 100), 2))
print("points", round(100 * (p - q), 2),
      np.round(100 * np.array([p - q - margin, p - q + margin]), 2))`,
`hours 8.335 [8.228 8.441]
percent 23.49 [22.02 25.03]
points 2.99 [0.9  5.09]`, 'python'),
    p("After splitting the groups, we average the new group’s hours and use <code>sem</code> to estimate the standard error. The <code>t.interval</code> line centers the interval on that average, using 95% confidence and one fewer degree of freedom than the number of people. Wilson then takes the count of returning users and the new group’s size, while <code>p</code> and <code>q</code> hold the new and old rates respectively.",
      "Sau khi tách hai nhóm, ta lấy số giờ nhóm mới, tính trung bình và dùng <code>sem</code> để ước lượng sai số chuẩn. Dòng <code>t.interval</code> đặt tâm ở trung bình ấy, dùng mức 95% và số bậc tự do bằng số người trừ một. Tiếp theo, Wilson nhận số người đặt lại và tổng số người nhóm mới, còn <code>p</code> và <code>q</code> lần lượt giữ tỷ lệ của nhóm mới và cũ."),
    p("Read <code>se</code> from left to right. Multiply the new rate by the fraction who did not return and divide by the new group size, then repeat for the old group. The square root of the sum gives the standard error of the difference. To leave 2.5% in each tail, <code>norm.ppf</code> finds the 97.5th percentile of the normal distribution. Multiplying by the standard error gives the margin we add and subtract before printing the difference in percentage points.",
      "Đọc dòng <code>se</code> từ trái sang phải, ta lấy tỷ lệ mới nhân phần không quay lại rồi chia số người nhóm mới, sau đó làm tương tự cho nhóm cũ. Căn bậc hai của tổng ấy cho sai số chuẩn của hiệu. Để chừa mỗi đuôi 2,5%, <code>norm.ppf</code> tìm mốc 97,5% của phân phối chuẩn rồi ta nhân với sai số chuẩn, cộng trừ biên đó quanh hiệu và đổi sang điểm phần trăm ở dòng in cuối."),
    p("The estimated gain is close to three percentage points, and the interval lies above zero. Its lower end still falls short of the proposed requirement, so the team has evidence of an increase but cannot establish a gain of at least two points at this confidence level. Locate zero and the dashed target.",
      "Mức tăng ước lượng gần ba điểm phần trăm và cả khoảng nằm trên không. Đầu dưới vẫn thấp hơn yêu cầu đề xuất nên nhóm có bằng chứng về mức tăng nhưng chưa xác lập được mức tăng ít nhất hai điểm ở mức tin cậy này. Tìm số 0 và mục tiêu nét đứt."),
    hinh({ x: [-0.5, 6], y: [0.45, 1.55], cao: 181, truc: ["Percentage points", "Điểm phần trăm", "", ""], ve: [
      { doan: [[2, 0.45], [2, 1.35]], mau: "xam", net: "dut" },
      { doan: [[0.9, 1], [5.09, 1]], mau: "xanh", day: 4 },
      { doan: [[0.9, 0.92], [0.9, 1.08]], mau: "xanh" },
      { doan: [[5.09, 0.92], [5.09, 1.08]], mau: "xanh" },
      { tai: [2.995, 1.26], chu: "95%", mau: "xanh" },
      { diem: [[2.99, 1]], mau: "xanh" }
    ] },
      "New minus old, with the estimate marked.", "Mới trừ cũ, chấm chỉ ước lượng."),
    p("Which benchmark lies inside?", "Mốc nào nằm trong khoảng?"),
    p("The individual Wilson intervals are 22.02–25.03% for the new group and 19.08–21.99% for the old group. They just miss overlapping, but the product team asks how much the rate increased, so I would use the interval for the difference, from 0.90 to 5.09 percentage points. With a target of two points, the two ends lead to different decisions.",
      "Nếu muốn xem riêng từng nhóm, khoảng Wilson của nhóm mới là 22,02–25,03% và nhóm cũ là 19,08–21,99%. Hai khoảng vừa đủ tách nhau, nhưng câu hỏi của nhóm sản phẩm là tăng được bao nhiêu, nên mình sẽ dùng khoảng của hiệu từ 0,90 đến 5,09 điểm phần trăm. Với ngưỡng cần tăng hai điểm, hai đầu ấy dẫn đến hai quyết định khác nhau."),
  ],
  tuKiem: [
    [["Does the interval cover 95 percent of users?","Khoảng chứa 95 phần trăm người dùng chứ?"], ["It estimates a population quantity such as the mean. Individual hours can vary much more widely than the estimated mean.","Khoảng ước lượng đại lượng tổng thể như trung bình. Số giờ cá nhân có thể dao động rộng hơn nhiều so với trung bình ước lượng."]],
    [["Does a wider interval always mean worse work?","Khoảng rộng hơn luôn là làm kém hơn sao?"], ["A higher confidence level generally requires a wider interval for the same data and method. Compare the levels and assumptions before judging precision.","Mức tin cậy cao hơn thường cần khoảng rộng hơn với cùng dữ liệu và phương pháp. Bạn so mức tin cậy và giả định trước khi đánh giá độ chính xác."]],
    [["Why check coverage with fixed probabilities?","Vì sao kiểm độ phủ với xác suất cố định?"], ["We need a known target to score each interval. Varying the target would answer a different question about a mixture of scenarios.","Ta cần mục tiêu đã biết để chấm từng khoảng. Đổi mục tiêu sẽ trả lời câu hỏi khác về hỗn hợp nhiều kịch bản."]],
    [["Can more data repair biased selection?","Thêm dữ liệu sửa được chọn mẫu lệch không?"], ["More observations can narrow the interval around a biased estimate. The selection mechanism still determines whom the sample represents.","Thêm quan sát có thể thu hẹp khoảng quanh ước lượng lệch. Cách chọn vẫn quyết định mẫu đại diện cho ai."]],
  ],
  phongVan: [
    [["If two 95% intervals overlap, can the difference still be significant?", "Hai khoảng tin cậy 95% chồng nhau thì hiệu vẫn có thể khác không chứ?"], ["“Yes, a little overlap can coexist with an interval for the difference that excludes zero. I’d calculate that interval directly, taking account of whether the observations are independent or paired.”", "“Có, hai khoảng có thể chồng lên nhau một chút mà khoảng cho hiệu vẫn nằm hẳn về một phía của số không. Em sẽ tính khoảng cho chính hiệu ấy, có xét hai nhóm độc lập hay các quan sát đi theo cặp.”"]],
    [["How would you explain a range that includes zero?","Bạn giải thích khoảng chứa số không thế nào?"], ["“I’d show both ends and ask which outcomes would change the decision. The range may include a meaningful benefit as well as a loss, so the study could leave the practical question open.”","“Em sẽ chỉ cả hai đầu rồi hỏi kết quả nào làm đổi quyết định. Khoảng có thể chứa cả lợi ích đáng kể lẫn thiệt hại nên nghiên cứu có thể vẫn để ngỏ câu hỏi thực tế.”"]],
    [["Why use percentage points?","Vì sao dùng điểm phần trăm?"], ["“Moving from twenty to twenty-three percent adds three points. A relative increase would divide that gain by the starting rate, so I’d label it separately to avoid confusion.”","“Từ hai mươi lên hai mươi ba phần trăm là thêm ba điểm. Mức tăng tương đối phải chia phần tăng cho tỷ lệ ban đầu nên em ghi riêng để tránh nhầm.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-5-1-logic-kiem-dinh", "5.1 — The logic of a test: null hypothesis, test statistic, p-value", "5.1 — Logic của kiểm định: giả thuyết không, thống kê kiểm định, p-value"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
