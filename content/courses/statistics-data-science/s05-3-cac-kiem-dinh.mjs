import { bai, hinh, bang, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow analyst gets three tickets in one afternoon. The first asks about hours on two screens, the second about repeat bookings and the third about differences across experience levels. You’ll decide which tests answer those questions and learn when the same column calls for a different test because the observations are paired.",
      "Người phân tích LabFlow nhận ba yêu cầu trong một buổi chiều. Yêu cầu đầu hỏi số giờ trên hai giao diện, yêu cầu thứ hai hỏi lượt đặt lại, yêu cầu thứ ba hỏi khác biệt theo mức kinh nghiệm. Bạn sẽ chọn phép kiểm trả lời từng câu và học khi nào cùng một cột cần phép kiểm khác vì các quan sát đi theo cặp."],
  noiDung: [
    h("Start with the people behind the rows",
      "Bắt đầu từ người đứng sau mỗi dòng"),
    p("Imagine timing two queues at the entrance to a lab. If each person joins just one queue, the two lists of waiting times describe different people. If every person tries both queues on separate visits, the two times for each person belong together and you can compare the change within each pair.",
      "Bạn hình dung đo thời gian chờ ở hai hàng trước cửa phòng. Nếu mỗi người chỉ vào một hàng thì hai danh sách thời gian mô tả những người khác nhau. Nếu ai cũng thử cả hai hàng qua hai lượt ghé thì hai thời gian của mỗi người đi cùng nhau và bạn có thể so mức đổi trong từng cặp."),
    p("In experiment.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " the new and old groups contain different users. The hours before and after, on the other hand, belong to the same user in each row. We can rehearse both comparisons with a small sample to see why the design matters even before choosing a probability model.",
      "Trong experiment.csv của bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ", nhóm mới và cũ gồm những người khác nhau. Còn số giờ trước và sau trong mỗi dòng thuộc cùng một người. Ta có thể diễn thử cả hai phép so với mẫu nhỏ để thấy thiết kế quan trọng thế nào trước khi chọn mô hình xác suất."),
    soDo("A[Identify the unit] --> B[Name the outcome]; B --> C[Choose the comparison]; C --> D[Check assumptions]",
      "A[Xác định đơn vị] --> B[Gọi tên kết quả]; B --> C[Chọn phép so]; C --> D[Kiểm tra giả định]"),
    chay(`import numpy as np
import pandas as pd

data = pd.read_csv("experiment.csv")
hours = data.loc[data.variant == "new", ["hours_before", "hours_after"]].to_numpy()
rng = np.random.default_rng(54)
pairs = rng.choice(hours, (1000, 80))
before = rng.choice(hours[:, 0], (1000, 80))
paired = (pairs[:, :, 1] - pairs[:, :, 0]).mean(axis=1)
separate = (pairs[:, :, 1] - before).mean(axis=1)
print("spread", round(paired.std(), 3), round(separate.std(), 3))`,
`spread 0.221 0.473`, 'python'),
    p("After reading both hour columns for new users, we draw 1,000 piles of 80 complete records. Suppose two users go from two to three hours and from nine to ten. Each gains an hour, but pairing ten with two gives an eight-hour gain while pairing three with nine gives a six-hour loss. The <code>before</code> line deliberately draws previous hours separately so you can see what happens when the pairing changes. Trace solid pairs before dashed mismatches.",
      "Đọc hai cột giờ của nhóm mới xong, ta rút 1.000 chồng, mỗi chồng có 80 hồ sơ trọn vẹn. Chẳng hạn có hai người dùng phòng từ 2 lên 3 giờ và từ 9 lên 10 giờ, thì mỗi người đều tăng một giờ. Nhưng nếu ghép nhầm 10 với 2, ta thấy tăng tới 8 giờ, còn 3 ghép với 9 lại thành giảm 6 giờ. Dòng <code>before</code> cố tình rút riêng số giờ trước để bạn thấy cách ghép khác nhau làm kết quả dao động ra sao. Dò cặp đúng nét liền rồi cặp sai nét đứt."),
    hinh({ x: [0, 3], y: [0, 13], truc: ["", "", "Hours", "Giờ"], ve: [
      { tai: [1, 12], chu: ["Before", "Trước"], mau: "den" },
      { tai: [2, 12], chu: ["After", "Sau"], mau: "den" },
      { doan: [[1, 2], [2, 10]], mau: "xam", net: "dut" },
      { doan: [[1, 9], [2, 3]], mau: "xam", net: "dut" },
      { doan: [[1, 2], [2, 3]], mau: "xanh", day: 3 },
      { doan: [[1, 9], [2, 10]], mau: "xanh", day: 3 },
      { diem: [[1, 2], [1, 9], [2, 3], [2, 10]], mau: "xanh" }
    ] },
      "Illustration of two one-hour increases.", "Minh hoạ hai người cùng tăng một giờ."),
    p("Which pairing invents a decrease?", "Cách ghép nào tạo ra mức giảm giả?"),
    p("The <code>paired</code> line subtracts each person’s earlier hours from their later hours, while <code>separate</code> substitutes an independently drawn earlier value. The pile averages have a standard deviation of 0.221 hours with the pairs intact, compared with 0.473 hours when separated. A paired t-test asks whether the mean of those within-person differences is zero. Compare the two spreads.",
      "Dòng <code>paired</code> lấy giờ sau trừ giờ trước của cùng người, còn <code>separate</code> thay giờ trước bằng số rút riêng. Trung bình từng chồng dao động với độ lệch chuẩn 0,221 giờ khi giữ cặp, so với 0,473 giờ khi tách ra. Kiểm định t theo cặp dùng chính các hiệu trong từng người để hỏi liệu trung bình của chúng có bằng không. So hai độ phân tán."),
    hinh({ x: [0, 2], y: [0, 0.60544], soTruc: false, luoi: false, cao: 218, truc: ["", "", "SD (hours)", "Độ lệch chuẩn (giờ)"], ve: [
      { cot: [[0.5, 0.221]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 0.26357], chu: ["0.221", "0,221"], mau: "den" },
      { tai: [0.5, 0.57233], chu: ["Paired", "Giữ cặp"], mau: "den" },
      { cot: [[1.5, 0.473]], be: 0.56, mau: "cam" },
      { tai: [1.5, 0.51557], chu: ["0.473", "0,473"], mau: "den" },
      { tai: [1.5, 0.57233], chu: ["Separate", "Tách rời"], mau: "den" }
    ] },
      "Spread of mean changes over 1,000 samples.", "Độ phân tán của thay đổi trung bình qua 1.000 mẫu."),
    p("What information did separation lose?", "Tách cặp làm mất thông tin gì?"),
    h("A guide for the three tickets",
      "Cách chọn cho ba yêu cầu"),
    p("For two independent groups and a numerical outcome, start with Welch’s t-test if the target is a difference in means. Suppose the new group uses the rooms steadily and the old group mixes occasional visitors with daily users. Welch uses each group’s own spread and size to estimate the standard error of the difference and choose the reference t distribution. That makes it a safer default than the pooled t-test, which assumes the same population variance in both groups.",
      "Với hai nhóm độc lập và kết quả dạng số, bạn bắt đầu bằng kiểm định t Welch nếu muốn so trung bình. Nếu nhóm mới có người dùng phòng rất đều còn nhóm cũ có cả người chỉ ghé một lần lẫn khách dùng hàng ngày, ta cần tính độ dao động riêng cho mỗi nhóm. Welch dùng hai mức dao động ấy cùng cỡ nhóm để ước lượng sai số chuẩn của hiệu và chọn phân phối t làm mốc so. Vì vậy đây là lựa chọn mặc định an toàn hơn kiểm định t gộp vốn giả định phương sai tổng thể hai nhóm bằng nhau."),
    p("For a yes or no outcome, picture a table with a row for each screen and a column for each answer. If screen and return were independent, each row would have the same expected share of returning users as the whole table. The chi-square test measures how far the observed counts depart from those expected counts, giving more weight to a given discrepancy when the expected count is small.",
      "Với kết quả có hoặc không, bạn hình dung bảng có mỗi hàng là một giao diện và mỗi cột là một câu trả lời. Nếu giao diện và việc quay lại độc lập thì mỗi hàng có tỷ lệ quay lại kỳ vọng bằng cả bảng. Kiểm định chi bình phương (chi-square test) đo số đếm quan sát lệch số kỳ vọng bao xa, đặt trọng số lớn hơn cho cùng mức chênh khi số kỳ vọng nhỏ."),
    p("For several independent groups, imagine plotting error scores for users at each experience level. If the group centers sit far apart compared with the spread inside each group, the data give a reason to question equal means. Analysis of variance, or ANOVA, expresses that comparison as an F statistic, with the classical version assuming equal variances and normal errors for its exact reference calculation.",
      "Với nhiều nhóm độc lập, bạn hình dung vẽ điểm lỗi của người dùng ở từng mức kinh nghiệm. Nếu tâm nhóm cách xa nhau so với độ phân tán trong từng nhóm thì dữ liệu cho lý do nghi ngờ các trung bình bằng nhau. Phân tích phương sai hay ANOVA biểu diễn phép so bằng thống kê F, bản cổ điển giả định phương sai bằng nhau và sai số có phân phối chuẩn để tính phân phối tham chiếu chính xác."),
    h("What if the scores have a long tail?",
      "Nếu điểm có đuôi dài thì sao?"),
    p("Imagine a single user recording a thousand hours because a timer was left running. That value can dominate a mean, whereas the person still occupies just one position when you sort the observations. Tests that use these positions, called ranks, can be useful when the question concerns how the groups tend to order rather than the size of the raw difference.",
      "Bạn hình dung một người ghi cả nghìn giờ vì quên tắt đồng hồ. Giá trị ấy có thể chi phối trung bình, còn người ấy vẫn chỉ chiếm một vị trí khi sắp xếp quan sát. Phép kiểm dùng các vị trí gọi là hạng có ích khi câu hỏi liên quan xu hướng thứ tự giữa nhóm thay vì độ lớn hiệu gốc."),
    p("For two independent groups the Mann–Whitney test compares ranks, and for several independent groups the Kruskal–Wallis test compares average ranks across groups. Both can detect differences in distributions under their usual null of identical distributions. Interpreting them as tests of a shift in location needs extra assumptions such as comparable distribution shapes.",
      "Với hai nhóm độc lập, kiểm định Mann–Whitney so hạng, còn với nhiều nhóm độc lập, kiểm định Kruskal–Wallis so hạng trung bình giữa các nhóm. Cả hai có thể phát hiện khác biệt phân phối dưới giả thuyết không thông thường rằng phân phối giống nhau. Diễn giải thành phép kiểm dịch chuyển vị trí cần thêm giả định như hình dạng phân phối tương đương."),
    p("A practical choice also depends on the quality of the data. A suspicious timer deserves investigation before any test, and a table with very few expected observations in some cells may call for an exact test such as Fisher’s test for a two by two table. For a numerical outcome with very small groups, inspect the distributions and the sampling plan before relying on an approximate reference distribution.",
      "Lựa chọn thực tế còn phụ thuộc chất lượng dữ liệu. Đồng hồ đáng ngờ cần được điều tra trước mọi phép kiểm, còn bảng có rất ít quan sát kỳ vọng trong vài ô có thể cần phép kiểm chính xác như Fisher cho bảng hai nhân hai. Với kết quả dạng số và nhóm rất nhỏ, bạn xem phân phối và cách lấy mẫu trước khi dựa vào phân phối tham chiếu xấp xỉ."),
    loi("A teammate compares hours before and after in the new group and attributes the whole change to the design because the paired test gives a small p-value. Changes in demand over time could also affect the old group. The randomized comparison between groups answers the design question more directly.",
      "Đồng đội so giờ trước và sau trong nhóm mới rồi quy cả thay đổi cho thiết kế vì phép kiểm theo cặp cho p-value nhỏ. Nhu cầu đổi theo thời gian cũng có thể ảnh hưởng nhóm cũ. Phép so ngẫu nhiên giữa các nhóm trả lời câu hỏi thiết kế trực tiếp hơn."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use the experiment and training files from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " to answer the three tickets. For the last question compare error scores at each observed number of semesters, treating each user as independent.",
      "Dùng tệp thí nghiệm và hướng dẫn ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " để trả lời ba yêu cầu. Với câu cuối bạn so điểm lỗi tại từng số học kỳ quan sát được, coi mỗi người độc lập."],
    ["Print the Welch result, the expected booking counts and the chi-square result with and without a continuity correction. Compare classical ANOVA with Kruskal–Wallis on the training data.",
      "Bạn in kết quả Welch, số lượt đặt kỳ vọng và kết quả chi bình phương có và không có hiệu chỉnh liên tục. So ANOVA cổ điển với Kruskal–Wallis trên dữ liệu hướng dẫn."],
    ["Write one sentence per ticket stating the question and the evidence. For the last ticket, check the group spreads and explain what the overall result leaves unanswered.",
      "Viết mỗi yêu cầu một câu nêu câu hỏi và bằng chứng. Với yêu cầu cuối, bạn kiểm tra độ phân tán từng nhóm rồi giải thích kết quả chung còn để ngỏ điều gì."],
  ],
  giai: [
    chay(`import pandas as pd
from scipy import stats

data = pd.read_csv("experiment.csv")
new = data.loc[data.variant == "new", "hours_after"]
old = data.loc[data.variant == "old", "hours_after"]
welch = stats.ttest_ind(new, old, equal_var=False)
print("Welch", round(welch.statistic, 2), f"{welch.pvalue:.3g}")
table = pd.crosstab(data.variant, data.booked_again)
test = stats.chi2_contingency(table, correction=False)
print(test.expected_freq.round(1))
print("chi2", round(test.statistic, 2), round(test.pvalue, 4))
corrected = stats.chi2_contingency(table, correction=True)
print("corrected", round(corrected.pvalue, 4))
training = pd.read_csv("training.csv")
groups = [g.error_score for _, g in training.groupby("semesters")]
print("SD", [round(float(g.std()), 2) for g in groups])
for method in (stats.f_oneway, stats.kruskal):
    result = method(*groups)
    print(round(result.statistic, 2), "p < 1e-12" if result.pvalue < 1e-12 else result.pvalue)
welch_anova = stats.f_oneway(*groups, equal_var=False)
print("Welch ANOVA", round(welch_anova.statistic, 1))`,
`Welch 4.18 2.93e-05
[[2369.9  669.1]
 [2309.1  651.9]]
chi2 7.83 0.0051
corrected 0.0056
SD [1.75, 1.94, 2.03, 1.85, 1.86, 1.87]
723.46 p < 1e-12
1683.46 p < 1e-12
Welch ANOVA 765.3`, 'python'),
    p("The first two selections take later hours from each group, then <code>ttest_ind</code> uses <code>equal_var=False</code> for Welch’s test. For repeat bookings, <code>crosstab</code> puts the new group before the old and nonreturners before returners. We print expected counts and compare the chi-square results with continuity correction off and then on.",
      "Hai dòng đầu lấy giờ sau của từng nhóm rồi <code>ttest_ind</code> dùng <code>equal_var=False</code> để tính theo Welch. Với lượt đặt lại, <code>crosstab</code> xếp nhóm mới trước nhóm cũ, cột không đặt lại trước cột đặt lại. Ta in số đếm kỳ vọng và kết quả chi bình phương hai lần, lần đầu tắt hiệu chỉnh liên tục, lần sau bật lên để xem hai cách tính khác nhau bao nhiêu."),
    p("Read the expected counts in the last column.", "Nhìn số người kỳ vọng ở cột cuối."),
    bang([["Screen", "Màn hình"], ["No return", "Không đặt lại"], ["Rebooked", "Đặt lại"]],
      [["New", "Mới"], ["2369.9", "2369,9"], ["<strong>669.1</strong>", "<strong>669,1</strong>"]],
      [["Old", "Cũ"], ["2309.1", "2309,1"], ["<strong>651.9</strong>", "<strong>651,9</strong>"]]),
    p("Which group exceeded expectation with 714 returns?", "Nhóm nào vượt kỳ vọng với 714 người đặt lại?"),
    p("In the training file each entry of <code>groups</code> holds the scores for one semester count. The <code>SD</code> line shows standard deviations from 1.75 to 2.03 points, then the loop compares means with classical ANOVA and ranks with Kruskal–Wallis. The last line compares means again using Welch ANOVA, allowing the groups to have different spreads.",
      "Sang tệp hướng dẫn, mỗi phần tử trong <code>groups</code> chứa điểm lỗi của người có cùng số học kỳ. Dòng <code>SD</code> cho độ lệch chuẩn từ 1,75 đến 2,03 điểm, rồi vòng lặp lần lượt so trung bình bằng ANOVA cổ điển và so hạng bằng Kruskal–Wallis. Dòng cuối lại so trung bình nhưng dùng Welch ANOVA, cho phép độ phân tán khác nhau giữa các nhóm."),
    h("Read the reference calculation",
      "Đọc phép tính tham chiếu"),
    p("In the first ticket the difference is about a third of an hour. The t statistic expresses that gap in units of its estimated standard error, which explains why the reported number is a little over four rather than a fraction of an hour. A reader who wants to schedule staff needs the original difference alongside that standardized result.",
      "Ở yêu cầu đầu, chênh lệch khoảng một phần ba giờ. Thống kê t biểu diễn hiệu theo đơn vị sai số chuẩn ước lượng nên số báo cáo hơi lớn hơn bốn thay vì một phần của giờ. Người muốn xếp nhân sự cần hiệu gốc bên cạnh kết quả chuẩn hoá ấy."),
    p("For the second ticket the expected counts are fractional because they describe averages over possible tables. The new group has more returning users than its expected count, and the old group has fewer. The two-sided test asks how unusual the departure would be if the two screens had the same return probability, under the independent sampling model.",
      "Ở yêu cầu thứ hai số đếm kỳ vọng có phần lẻ vì mô tả trung bình qua các bảng có thể xảy ra. Nhóm mới có nhiều người quay lại hơn số kỳ vọng còn nhóm cũ có ít hơn. Phép kiểm hỏi độ lệch bất thường đến đâu nếu hai giao diện có cùng xác suất quay lại dưới mô hình lấy mẫu độc lập."),
    p("The training file contains a separate observational question. The group standard deviations are fairly close, but experience may travel with the type of work people choose and their decision to attend training. Even a very small probability under the equal-means model leaves those explanations open, so the report should describe the association with experience.",
      "Tệp hướng dẫn chứa câu hỏi quan sát riêng. Độ lệch chuẩn các nhóm khá gần nhau nhưng kinh nghiệm có thể đi cùng loại công việc người ta chọn và quyết định dự hướng dẫn. Ngay cả xác suất rất nhỏ dưới mô hình trung bình bằng nhau vẫn để ngỏ các giải thích ấy nên báo cáo cần mô tả mối liên hệ với kinh nghiệm."),
    p("The two chi-square probabilities differ because the second calculation applies a continuity correction. In a two by two table it moves each observed count up to half a unit toward its expected value before calculating the statistic, allowing for the fact that counts jump in whole units. Here the corrected result is about 0.0056 and the uncorrected result is about 0.0051, so report the method alongside the number.",
      "Hai xác suất chi bình phương khác nhau vì phép tính thứ hai dùng hiệu chỉnh liên tục. Trong bảng hai nhân hai, phép này dịch mỗi số đếm quan sát tối đa nửa đơn vị về số kỳ vọng trước khi tính thống kê, có tính đến việc số đếm nhảy theo đơn vị nguyên. Ở đây kết quả hiệu chỉnh khoảng 0,0056 còn kết quả chưa hiệu chỉnh khoảng 0,0051 nên bạn ghi phương pháp cạnh con số."),
    p("If we expect beginners’ scores to vary more than experienced users’ scores, I would choose Welch ANOVA at the planning stage. Testing the variances first and then choosing a test for the means makes the decision rule depend on the data we just saw. Here both approaches give evidence of differences across experience levels, with classical F of 723.46 and Welch F near 765.3.",
      "Nếu ngay từ đầu đã có lý do nghĩ điểm lỗi của người mới dao động nhiều hơn của người có kinh nghiệm, mình sẽ chọn Welch ANOVA từ lúc lập kế hoạch. Chạy thêm một phép kiểm phương sai rồi mới chọn cách so trung bình khiến quy tắc quyết định phụ thuộc vào dữ liệu vừa xem. Trong ví dụ này cả hai cách đều cho bằng chứng về khác biệt giữa các mức kinh nghiệm, với F cổ điển 723,46 và F của Welch khoảng 765,3."),
  ],
  tuKiem: [
    [["What makes Welch useful?","Welch hữu ích ở đâu?"], ["It allows different variances in the two groups. That matters especially when their sample sizes also differ.","Phép này cho phép phương sai hai nhóm khác nhau. Điều đó đặc biệt quan trọng khi cỡ mẫu cũng khác nhau."]],
    [["What does a large F suggest?","F lớn gợi ý gì?"], ["The variation between group centers is large relative to the variation within groups. The overall test leaves individual pairs unresolved.","Biến thiên giữa tâm nhóm lớn so với biến thiên trong nhóm. Kiểm định chung chưa xác định từng cặp."]],
    [["Why check expected counts?","Vì sao kiểm số đếm kỳ vọng?"], ["The chi-square reference distribution is an approximation. Sparse cells can make its tail probabilities unreliable.","Phân phối tham chiếu chi bình phương là xấp xỉ. Ô thưa có thể làm xác suất đuôi thiếu tin cậy."]],
    [["Which outcome belongs in a paired test?","Khi nào nên kiểm định theo cặp?"], ["Use a difference measured within each matched pair. The pairing must come from the design or a justified matching procedure.","Khi đo số giờ của cùng một người trước và sau, ta lấy hiệu ngay trong từng người. Nếu hai nhóm gồm những người khác nhau thì phải có lý do để ghép từng cặp, chẳng hạn đã ghép từ trước theo mức dùng phòng."]],
  ],
  phongVan: [
    [["Would you always use ranks for skewed data?","Dữ liệu lệch thì luôn dùng hạng sao?"], ["“I’d ask what the team needs to estimate. If it needs total room hours, the mean matters and I’d investigate extreme values and the uncertainty of that mean.”","“Em sẽ hỏi nhóm cần ước lượng gì. Nếu cần tổng giờ phòng thì trung bình quan trọng và em sẽ xem các giá trị cực đoan cùng độ bất định của trung bình ấy.”"]],
    [["How do you pick a test in a hurry?","Bạn chọn phép kiểm khi gấp thế nào?"], ["“I’d check the unit of observation, whether groups overlap and what the outcome measures. Those answers usually narrow the choice enough to let me check the remaining assumptions.”","“Em sẽ kiểm đơn vị quan sát, nhóm có trùng nhau không và kết quả đo gì. Những câu trả lời ấy thường thu hẹp lựa chọn đủ để em kiểm tra giả định còn lại.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-5-4-luc-co-mau", "5.4 — Statistical power and sample size", "5.4 — Lực kiểm định và cỡ mẫu"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
