import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow dashboard has twenty indicators and a red light whenever a test produces a p-value below 0.05. The team gets an alert almost every week even during a rehearsal with no change. You’ll quantify the risk, then choose a rule for a release decision and another for gathering leads to investigate.",
      "Bảng theo dõi LabFlow có hai mươi chỉ số và đèn đỏ mỗi khi phép kiểm cho p-value dưới 0,05. Nhóm nhận cảnh báo gần như mỗi tuần ngay trong lần diễn thử không có thay đổi. Bạn sẽ lượng hoá rủi ro rồi chọn quy tắc cho quyết định phát hành và quy tắc cho việc tìm đầu mối điều tra."],
  noiDung: [
    h("One quiet week with twenty chances to ring",
      "Một tuần yên ả có hai mươi cơ hội báo động"),
    p("Imagine a building with twenty independent sensors, each of which gives a false alarm on five percent of quiet days. The building stays silent only if all twenty stay silent. Even if every sensor works exactly as advertised, the person on duty gets a very different experience from someone watching just one sensor.",
      "Bạn hình dung toà nhà có hai mươi cảm biến độc lập, mỗi cái báo động giả trong năm phần trăm số ngày yên ả. Toà nhà chỉ im lặng khi cả hai mươi cái đều im. Dù từng cảm biến hoạt động đúng như công bố, người trực nhận trải nghiệm rất khác người chỉ theo dõi một cảm biến."),
    p("For a first rehearsal, let every dashboard test have a true null hypothesis and an independent continuous p-value uniformly distributed between zero and one. We can count weeks with at least one false alert and compare that experience with a rule that divides the available error budget across all twenty indicators.",
      "Trong lần diễn thử đầu, ta cho mọi phép kiểm trên bảng có giả thuyết không là đúng và p-value liên tục độc lập phân bố đều giữa không và một. Ta đếm số tuần có ít nhất một cảnh báo giả rồi so với quy tắc chia phần sai số cho phép cho cả hai mươi chỉ số."),
    soDo("A[Define the family] --> B[Collect all p values]; B --> C[Apply one planned rule]; C --> D[Review the flagged indicators]",
      "A[Xác định họ phép kiểm] --> B[Thu đủ p-value]; B --> C[Áp quy tắc định trước]; C --> D[Xem chỉ số được đánh dấu]"),
    chay(`import numpy as np

p = np.random.default_rng(56).random((30000, 20))
print("ordinary", round((p <= .05).any(axis=1).mean(), 3))
print("Bonferroni", round((p <= .05 / 20).any(axis=1).mean(), 3))
print("independent", round(1 - .95 ** 20, 3))`,
`ordinary 0.646
Bonferroni 0.048
independent 0.642`, 'python'),
    p("Each row is a week and each column is an indicator. The first print counts weeks in which at least one test passes the ordinary cutoff, and the second divides that cutoff by the number of columns. The last calculation raises the probability of silence for one test to the twentieth power, then subtracts the result from one to count the opposite event.",
      "Mỗi hàng là một tuần và mỗi cột là một chỉ số. Dòng in đầu đếm tỷ lệ tuần có ít nhất một phép qua ngưỡng thông thường, còn dòng hai chia ngưỡng ấy cho số cột. Phép tính cuối nâng xác suất im lặng của một phép lên luỹ thừa hai mươi rồi lấy một trừ kết quả để tính biến cố ngược lại."),
    p("The chance of at least one false alarm is about sixty-four percent under independence. Twenty tests give plenty of opportunities for a false alarm, but they still leave a substantial chance of a completely quiet week. If several indicators move together, the calculation using the twentieth power can be wrong because the chances of silence no longer multiply that way.",
      "Xác suất có ít nhất một báo động giả khoảng sáu mươi tư phần trăm khi độc lập. Hai mươi phép kiểm tạo nhiều cơ hội báo động giả nhưng vẫn còn khả năng đáng kể cả tuần yên ắng. Nếu vài chỉ số cùng biến động thì phép tính luỹ thừa hai mươi có thể sai vì xác suất im lặng không còn nhân theo cách ấy."),
    h("When one mistake can block a release",
      "Khi một sai lầm có thể chặn phát hành"),
    p("The family of tests is the set of comparisons that support a common decision. If one false alert could stop a release, the team might want to control the family-wise error rate, the probability of rejecting at least one true null in that family. The Bonferroni rule gives each of twenty tests a cutoff of 0.0025 when the family budget is 0.05.",
      "Họ phép kiểm là tập phép so phục vụ cùng một quyết định. Nếu một báo động giả có thể chặn phát hành, nhóm có thể muốn kiểm soát tỷ lệ sai lầm theo họ (family-wise error rate), tức xác suất bác bỏ ít nhất một giả thuyết không đang đúng trong họ. Quy tắc Bonferroni cho mỗi phép trong hai mươi phép ngưỡng 0,0025 khi mức cho cả họ là 0,05."),
    p("Even if the indicators are related, the probability of any false alert cannot exceed the sum of their individual probabilities. An event that sets off two sensors contributes twice to that sum but only once to the chance of any alarm. This is why the bound works without independence when the individual tests are valid, and why it can be conservative.",
      "Ngay cả khi chỉ số liên quan nhau, xác suất có báo động giả bất kỳ không vượt tổng xác suất riêng. Biến cố kích hoạt hai cảm biến góp hai lần vào tổng nhưng chỉ một lần vào xác suất có báo động. Vì thế cận này dùng được khi không độc lập nếu từng phép kiểm hợp lệ và cũng vì thế nó có thể dè dặt."),
    p("Holm’s rule starts with the smallest p-value and the same strict cutoff. If that test passes, the next comparison uses the budget divided by nineteen, and the denominator keeps shrinking as long as tests pass. At the first failure the process stops, preserving family-wise control while allowing more discoveries than the simple division rule can in some datasets.",
      "Quy tắc Holm bắt đầu từ p-value nhỏ nhất với cùng ngưỡng nghiêm. Nếu phép ấy qua, phép tiếp dùng mức cho phép chia mười chín, mẫu số tiếp tục giảm chừng nào các phép còn qua. Gặp lần trượt đầu tiên thì dừng, giữ kiểm soát sai lầm theo họ và có thể cho nhiều phát hiện hơn cách chia đơn giản ở vài bộ dữ liệu."),
    h("When the team wants leads",
      "Khi nhóm muốn tìm đầu mối"),
    p("Suppose the dashboard instead sends a list of possible issues to a researcher who can check each one. On a day with ten leads and two false ones, the false discovery proportion is two out of ten. On a day with no leads we define that proportion as zero, and its average over repeated studies is the false discovery rate, or FDR.",
      "Giả sử bảng gửi danh sách vấn đề có thể có cho người nghiên cứu đủ khả năng kiểm tra từng mục. Ngày có mười đầu mối và hai mục sai thì tỷ lệ phát hiện sai quan sát là hai trên mười. Ngày không có đầu mối ta quy ước tỷ lệ bằng không, còn trung bình qua các nghiên cứu lặp lại là tỷ lệ phát hiện sai kỳ vọng (false discovery rate, FDR)."),
    p("The Benjamini–Hochberg procedure from 1995 orders the p-values from smallest to largest. At rank one it compares with the target rate divided by the number of tests, and at rank two it doubles that cutoff. It finds the largest rank that passes its own cutoff and selects everything up to that rank, even if an earlier comparison failed on its own.",
      "Quy trình Benjamini–Hochberg năm 1995 xếp p-value từ nhỏ đến lớn. Ở hạng một nó so với tỷ lệ mục tiêu chia số phép kiểm, ở hạng hai nó nhân đôi ngưỡng ấy. Quy trình tìm hạng lớn nhất qua ngưỡng riêng rồi chọn mọi mục đến hạng đó dù một phép so trước có thể đã trượt nếu xét riêng."),
    p("This procedure controls FDR under independence and certain forms of positive dependence with valid p-values. A target of five percent concerns the expected proportion of false discoveries across repetitions. A particular list can contain a much larger share of mistakes, especially when it contains very few items.",
      "Quy trình kiểm soát FDR khi độc lập và với một số dạng phụ thuộc dương nếu p-value hợp lệ. Mục tiêu năm phần trăm nói về tỷ lệ phát hiện sai kỳ vọng qua các lần lặp. Một danh sách cụ thể có thể chứa tỷ lệ sai lớn hơn nhiều, nhất là khi có rất ít mục."),
    loi("A teammate drops uninteresting columns before adjusting the remaining tests because only the survivors will appear in the report. The selection has already used the results, so the smaller family understates how many opportunities there were to find a signal. Record the comparison family before inspecting the dashboard.",
      "Đồng đội bỏ các cột kém hấp dẫn trước khi hiệu chỉnh phần còn lại vì chỉ những mục sống sót sẽ lên báo cáo. Việc chọn đã dùng kết quả nên họ nhỏ hơn làm giảm giả tạo số cơ hội tìm tín hiệu. Bạn ghi họ phép so trước khi xem bảng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use the experiment file from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " to create a family of four planned comparisons. Compare hours before, hours after and repeat bookings across screens, then compare the share of mobile users as a balance check.",
      "Dùng tệp thí nghiệm ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " để tạo họ bốn phép so định trước. Bạn so giờ trước, giờ sau và đặt lại giữa giao diện rồi so tỷ lệ dùng điện thoại để kiểm tra cân bằng."],
    ["Use Welch for hours and a chi-square test for each binary outcome. Print the raw probabilities and the adjusted values from Bonferroni, Holm and Benjamini–Hochberg in the original metric order.",
      "Dùng Welch cho giờ và kiểm định chi bình phương cho từng kết quả nhị phân. Bạn in xác suất gốc và giá trị hiệu chỉnh theo Bonferroni, Holm và Benjamini–Hochberg đúng thứ tự chỉ số ban đầu."],
    ["Explain which rows pass a five percent cutoff and why balance checks have a different operational purpose from measuring benefits. Consider whether you would put all four in one family in a real plan.",
      "Bạn giải thích dòng nào qua ngưỡng năm phần trăm và vì sao kiểm cân bằng có mục đích vận hành khác đo lợi ích. Bạn cân nhắc có gộp cả bốn vào một họ trong kế hoạch thật không."],
  ],
  giai: [
    chay(`import pandas as pd
from scipy import stats
from statsmodels.stats.multitest import multipletests

data = pd.read_csv("experiment.csv")
new = data.variant == "new"

def hours(column):
    return stats.ttest_ind(data.loc[new, column], data.loc[~new, column],
                           equal_var=False).pvalue

def binary(values):
    table = pd.crosstab(data.variant, values)
    return stats.chi2_contingency(table, correction=False).pvalue

names = ["before", "after", "repeat", "mobile"]
raw = [hours("hours_before"), hours("hours_after"),
       binary(data.booked_again), binary(data.device == "mobile")]
adjusted = [multipletests(raw, method=m)[1]
            for m in ("bonferroni", "holm", "fdr_bh")]
for name, row in zip(names, zip(raw, *adjusted)):
    print(name, *(f"{v:.5f}" for v in row))`,
`before 0.98738 1.00000 0.98738 0.98738
after 0.00003 0.00012 0.00012 0.00012
repeat 0.00513 0.02051 0.01538 0.01025
mobile 0.44157 1.00000 0.88313 0.58875`, 'python'),
    p("The two functions return probabilities in the order of the metric list. The adjustment function returns a decision array and adjusted probabilities among its outputs, and we keep the latter to compare methods at a common cutoff. The before and device checks describe the groups at assignment, so they cannot measure a benefit of the screen.",
      "Hai hàm trả xác suất theo thứ tự danh sách chỉ số. Hàm hiệu chỉnh trả mảng quyết định và xác suất đã hiệu chỉnh trong các đầu ra, ta giữ phần sau để so phương pháp ở cùng ngưỡng. Hai phép kiểm giờ trước và thiết bị mô tả nhóm khi chia nên không thể đo lợi ích giao diện."),
    h("Follow the second row through the rules",
      "Theo dấu dòng thứ hai qua các quy tắc"),
    p("The hours after assignment have the smallest raw probability, so all three rules start with that comparison. Repeat bookings come second, with a probability just above five thousandths. Multiplying it by four gives the Bonferroni adjustment, while Holm can multiply it by three because the first comparison already passed.",
      "Số giờ sau phân nhóm có xác suất gốc nhỏ nhất nên cả ba quy tắc đều bắt đầu với phép so ấy. Lượt đặt lại đứng thứ hai với xác suất hơn năm phần nghìn một chút. Nhân bốn cho hiệu chỉnh Bonferroni, còn Holm có thể nhân ba vì phép đầu đã qua."),
    p("For the discovery rule the second rank gets twice the first cutoff. The adjusted value for repeat bookings is therefore close to twice its raw value in this example. Both outcomes pass all three rules, so the choice of rule makes no difference to the list here even though the adjusted numbers differ.",
      "Với quy tắc phát hiện, hạng hai có ngưỡng gấp đôi hạng đầu. Giá trị hiệu chỉnh cho đặt lại vì thế gần gấp đôi giá trị gốc trong ví dụ này. Hai kết quả qua cả ba quy tắc nên lựa chọn quy tắc không làm đổi danh sách dù các số hiệu chỉnh khác nhau."),
    p("The balance checks could belong to a separate monitoring plan if the team had decided that before the experiment. A flagged imbalance might send the analyst to inspect the assignment code, whereas a flagged outcome might trigger a discussion of benefits. Those different actions help explain why the definition of a family starts with the decision.",
      "Các phép kiểm cân bằng có thể thuộc kế hoạch theo dõi riêng nếu nhóm quyết định trước thí nghiệm. Mất cân bằng có thể khiến người phân tích xem lại mã chia nhóm, còn kết quả nổi bật có thể dẫn tới thảo luận lợi ích. Hai hành động khác nhau giải thích vì sao định nghĩa họ bắt đầu từ quyết định."),
  ],
  tuKiem: [
    [["What is a family of tests?","Họ phép kiểm là gì?"], ["It is the collection of comparisons tied to a decision or claim. Define it before seeing which comparisons look promising.","Đó là tập phép so gắn với quyết định hoặc phát biểu. Bạn xác định trước khi thấy phép nào có vẻ hứa hẹn."]],
    [["Does Bonferroni require independence?","Bonferroni cần độc lập không?"], ["The sum bound works even for related tests. Each individual probability must still be valid under its own null.","Cận tổng dùng được cả khi các phép liên quan. Từng xác suất vẫn phải hợp lệ dưới giả thuyết không riêng."]],
    [["Why does Holm stop at a failure?","Vì sao Holm dừng khi trượt?"], ["Its control relies on passing every earlier step in sorted order. Skipping a failure would change the procedure and its guarantee.","Khả năng kiểm soát dựa vào việc qua mọi bước trước theo thứ tự đã xếp. Bỏ qua lần trượt sẽ đổi quy trình và đảm bảo của nó."]],
    [["Can a five percent FDR list contain half false leads?","Danh sách FDR năm phần trăm có thể sai một nửa không?"], ["A particular list can have that many errors. The guarantee concerns an average over repeated studies under the required assumptions.","Danh sách cụ thể có thể sai nhiều đến thế. Đảm bảo nói về trung bình qua nhiều nghiên cứu dưới giả định cần thiết."]],
  ],
  phongVan: [
    [["Which rule would you use for a release?","Bạn dùng quy tắc nào cho phát hành?"], ["“If a single false alarm could block the release, I’d choose a family-wise rule such as Holm. I’d agree on the indicators and the action for each one before monitoring starts.”","“Nếu một báo động giả đủ chặn phát hành, em chọn quy tắc theo họ như Holm. Em sẽ thống nhất chỉ số và hành động tương ứng trước khi theo dõi.”"]],
    [["Does the correction cover checking every day?","Hiệu chỉnh có bao gồm việc kiểm mỗi ngày không?"], ["“I’d check whether the plan includes repeated looks over time. Adjusting only the columns of one dashboard leaves the repeated opportunities across days unaccounted for.”","“Em sẽ xem kế hoạch có tính những lần xem lặp theo thời gian không. Chỉ hiệu chỉnh các cột của một bảng sẽ bỏ qua cơ hội lặp lại qua nhiều ngày.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-5-6-phi-tham-so", "5.6 — Non-parametric tests: Mann-Whitney U, Wilcoxon signed-rank, Kruskal-Wallis and permutation tests", "5.6 — Kiểm định phi tham số: Mann-Whitney U, Wilcoxon dấu-hạng, Kruskal-Wallis và kiểm định hoán vị"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
