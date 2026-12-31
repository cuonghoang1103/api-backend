import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["LabFlow tracks twenty indicators and lights up any one with a p-value below 0.05. Even in a rehearsal with no changes, the team gets an alert about two weeks out of three. How can each light be wrong only once in twenty quiet weeks yet keep the person on duty so busy? We’ll choose a rule according to whether an alert blocks a release or simply opens an investigation.",
      "Bảng theo dõi LabFlow có 20 chỉ số, cứ chỉ số nào cho p-value dưới 0,05 là bật đèn đỏ. Ngay trong lần diễn thử khi chẳng có thay đổi nào, nhóm vẫn nhận cảnh báo khoảng hai tuần trong ba tuần. Vì sao từng đèn chỉ báo nhầm một lần trong hai mươi mà người trực lại bận đến vậy? Ta sẽ thử hai cách chọn ngưỡng tuỳ việc đèn đỏ có chặn phát hành hay chỉ mở ra một đầu mối điều tra."],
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
    p("Start with two sensors. Each stays silent 95 times in 100, so under independence both stay silent with probability 0.95 times 0.95, or about 90%. With twenty lights we multiply twenty factors of 0.95 and subtract the result from one, since any light is enough to trigger an alert. That is the calculation on the last line. Follow the dots to twenty.",
      "Lấy hai cảm biến trước cho dễ tính. Mỗi cái im lặng 95 lần trong 100, nên nếu độc lập thì cả hai cùng im với xác suất 0,95 nhân 0,95, tức khoảng 90%. Với 20 đèn ta nhân 0,95 với chính nó đủ 20 thừa số rồi lấy một trừ kết quả, vì chỉ cần một đèn sáng là có báo động. Đó là phép tính ở dòng cuối. Dò các chấm tới hai mươi."),
    hinh({ x: [0, 21], y: [0, 70], truc: ["Independent tests", "Số phép kiểm độc lập", "At least one false alarm (%)", "Ít nhất một báo động giả (%)"], ve: [
      { diem: [
        [1, 5.0], [2, 9.75], [3, 14.26], [4, 18.55], [5, 22.62], [6, 26.49],
        [7, 30.17], [8, 33.66], [9, 36.98], [10, 40.13], [11, 43.12], [12, 45.96],
        [13, 48.67], [14, 51.23], [15, 53.67], [16, 55.99], [17, 58.19], [18, 60.28],
        [19, 62.26], [20, 64.15],
      ], mau: "xanh" },
      { diem: [[20, 64.15]], chu: ["64.2%", "64,2%"], mau: "cam", lech: [-18, -10] }
    ] },
      "Illustration of risk at 5% per test.", "Minh hoạ rủi ro với 5% mỗi phép kiểm."),
    p("Does risk rise in equal steps?", "Rủi ro có tăng từng bước đều nhau không?"),
    p("To check this, the generator creates 30,000 weeks with twenty p-values per row. The <code>ordinary</code> line uses <code>any</code> to ask whether a row contains a value at most 0.05, then averages the answers. The <code>Bonferroni</code> line repeats the calculation on those same weeks with the cutoff divided by twenty, bringing the false alert rate down from 64.6% to 4.8%. Compare weekly alarm rates.",
      "Để kiểm tra, máy tạo 30.000 tuần, mỗi hàng có 20 p-value. Dòng <code>ordinary</code> dùng <code>any</code> để hỏi trong hàng có số nào không quá 0,05, rồi tính tỷ lệ tuần có ít nhất một đèn sáng. Dòng <code>Bonferroni</code> làm lại trên đúng các tuần ấy nhưng chia ngưỡng cho 20, khiến tỷ lệ báo nhầm giảm từ 64,6% xuống 4,8%. So tỷ lệ tuần báo động."),
    hinh({ x: [0, 2], y: [0, 82.688], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Weeks with false alarms (%)", "Tuần có báo động giả (%)"], ve: [
      { cot: [[0.5, 64.6]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 70.414], chu: ["64.6", "64,6"], mau: "den" },
      { tai: [0.5, 78.166], chu: ["Ordinary", "Chưa chỉnh"], mau: "den" },
      { cot: [[1.5, 4.8]], be: 0.56, mau: "cam" },
      { tai: [1.5, 10.614], chu: ["4.8", "4,8"], mau: "den" },
      { tai: [1.5, 78.166], chu: "Bonferroni", mau: "den" }
    ] },
      "Same 30,000 simulated weeks under both rules.", "Cùng 30.000 tuần mô phỏng với hai luật."),
    p("Which rule stays near five percent?", "Luật nào giữ gần năm phần trăm?"),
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
    p("The 1995 procedure by Benjamini and Hochberg orders the p-values from smallest to largest. For the proof, consult the original paper. The title, year and application of the rule are the details checked here. At rank one it compares with the target rate divided by the number of tests, and at rank two it doubles that cutoff. It finds the largest rank that passes its own cutoff and selects everything up to that rank, even if an earlier comparison failed on its own.",
      "Trong bài năm 1995, Benjamini và Hochberg đưa ra quy tắc xếp p-value từ nhỏ đến lớn. Nếu cần xem chứng minh, bạn mở bài gốc vì ở đây mình mới đối chiếu tên bài, năm và cách áp dụng. Ở hạng một nó so với tỷ lệ mục tiêu chia số phép kiểm, ở hạng hai nó nhân đôi ngưỡng ấy. Quy trình tìm hạng lớn nhất qua ngưỡng riêng rồi chọn mọi mục đến hạng đó dù một phép so trước có thể đã trượt nếu xét riêng."),
    p("This procedure controls FDR under independence and certain forms of positive dependence with valid p-values. A target of five percent concerns the expected proportion of false discoveries across repetitions. A particular list can contain a much larger share of mistakes, especially when it contains very few items.",
      "Quy trình kiểm soát FDR khi độc lập và với một số dạng phụ thuộc dương nếu p-value hợp lệ. Mục tiêu năm phần trăm nói về tỷ lệ phát hiện sai kỳ vọng qua các lần lặp. Một danh sách cụ thể có thể chứa tỷ lệ sai lớn hơn nhiều, nhất là khi có rất ít mục."),
    p("If the team cannot justify a particular dependence structure, Benjamini–Yekutieli with <code>method=\"fdr_by\"</code> allows arbitrary dependence among valid tests, usually at the cost of fewer leads. If two columns count repeat bookings over different windows, I would first check how much of their data overlaps.",
      "Nếu đội chưa có căn cứ để giả định kiểu phụ thuộc giữa các chỉ số, có thể dùng cách Benjamini–Yekutieli với <code>method=\"fdr_by\"</code>. Cách này cho phép phụ thuộc bất kỳ giữa các phép kiểm hợp lệ, đổi lại thường giữ ít đầu mối hơn. Chẳng hạn hai cột cùng đếm lượt đặt lại nhưng dùng cửa sổ thời gian khác nhau thì mình sẽ xem kỹ chúng trùng dữ liệu đến mức nào trước khi chọn quy tắc."),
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
      "Dòng nào qua ngưỡng năm phần trăm? Nếu hai dòng dùng để kiểm tra cách chia nhóm còn hai dòng dùng để quyết định có phát hành hay không, bạn sẽ gộp cả bốn phép kiểm vào một họ hay tách ra?"],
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
    p("After marking new users, <code>hours</code> uses Welch’s test for means and <code>binary</code> builds a table for a chi-square test. We call them in order for earlier hours, later hours, returns and mobile use. Each call to <code>multipletests</code> returns decisions and adjusted probabilities among its outputs, so index 1 picks the second item to print beside the raw values. Earlier hours and device describe the groups at assignment, before the new screen could change behavior.",
      "Sau khi đánh dấu nhóm mới, hàm <code>hours</code> so trung bình bằng Welch, còn <code>binary</code> lập bảng đếm để kiểm chi bình phương. Ta gọi hai hàm theo đúng thứ tự giờ trước, giờ sau, đặt lại và dùng điện thoại. Với mỗi cách hiệu chỉnh, <code>multipletests</code> trả về cả quyết định lẫn p-value đã hiệu chỉnh, nên lấy phần tử thứ hai bằng chỉ số 1 để in cạnh p-value gốc. Hai phép kiểm giờ trước và thiết bị giúp xem nhóm lúc phân chia ra sao, vì cả hai thông tin đã có trước khi giao diện mới có thể làm thay đổi hành vi."),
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
