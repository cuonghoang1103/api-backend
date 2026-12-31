import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow coordinator wants to know whether people tend to spend more time in the room after the new screen appears. A few heavy users dominate the average, and the coordinator cares about the direction of a typical change. You’ll compare ranks, preserve the pairing of visits and build a permutation test that answers a clearly stated question.",
      "Người điều phối LabFlow muốn biết người dùng có xu hướng ở phòng lâu hơn sau khi giao diện mới xuất hiện không. Vài người dùng nhiều chi phối trung bình, còn người điều phối quan tâm chiều thay đổi điển hình. Bạn sẽ so hạng, giữ cặp lượt ghé và tự dựng kiểm định hoán vị cho câu hỏi rõ ràng."],
  noiDung: [
    h("Replace the times with finishing positions",
      "Thay thời gian bằng vị trí về đích"),
    p("Picture two teams running a relay on different days. A stopwatch can tell you how far apart their times were, while a combined ranking tells you how often someone from one team finished ahead of someone from the other. A runner who took an extra hour still occupies just one place at the end of the ranking.",
      "Bạn hình dung hai đội chạy tiếp sức vào hai ngày khác nhau. Đồng hồ cho biết thời gian cách nhau bao xa, còn bảng xếp hạng chung cho biết người đội này về trước đội kia thường xuyên đến đâu. Người chạy lâu thêm một giờ vẫn chỉ chiếm một vị trí cuối bảng."),
    p("Try the same idea with a small sample of hours from the experiment file in " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ". We will copy the new group and make one already large value absurdly large, as if a timer had kept running overnight. The change in the mean and the change in the rank statistic tell different stories.",
      "Bạn thử cùng ý tưởng với mẫu nhỏ số giờ từ tệp thí nghiệm ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ". Ta sao chép nhóm mới rồi làm một giá trị vốn đã lớn thành cực lớn như thể đồng hồ chạy suốt đêm. Thay đổi của trung bình và thay đổi của thống kê hạng kể hai câu chuyện khác nhau."),
    soDo("A[Choose independent or paired data] --> B[Rank the observations or differences]; B --> C[Compute a statistic]; C --> D[Compare under the null]",
      "A[Chọn dữ liệu độc lập hay theo cặp] --> B[Xếp hạng quan sát hoặc hiệu]; B --> C[Tính thống kê]; C --> D[So dưới giả thuyết không]"),
    chay(`import pandas as pd
from scipy.stats import mannwhitneyu

data = pd.read_csv("experiment.csv")
a = data.loc[data.variant == "new", "hours_after"].to_numpy()[:20]
b = data.loc[data.variant == "old", "hours_after"].to_numpy()[:20]
changed = a.copy()
changed[changed.argmax()] = 1000
for values in (a, changed):
    result = mannwhitneyu(values, b, method="asymptotic")
    print(round(values.mean(), 2), result.statistic,
          round(result.statistic / (len(a) * len(b)), 3), round(result.pvalue, 3))`,
`8.57 218.5 0.546 0.626
57.9 218.5 0.546 0.626`, 'python'),
    p("After reading the file, we take the first twenty people per group and copy the new group to preserve the original. The <code>argmax</code> line finds the largest entry in the copy and replaces it with 1,000 hours. The loop runs Mann–Whitney on both versions, printing the mean, win count, fraction of wins across 400 pairs and p-value. Comparing the two lines tells us whether the change disturbed the ordering.",
      "Đọc tệp xong, ta lấy 20 người đầu mỗi nhóm rồi sao chép nhóm mới để giữ nguyên dữ liệu gốc. Dòng <code>argmax</code> tìm vị trí lớn nhất trong bản sao và thay số giờ ở đó bằng 1.000. Vòng lặp chạy Mann–Whitney trên cả hai phiên bản, mỗi lần in trung bình, số điểm thắng, tỷ lệ thắng trên 400 cặp và p-value. Chỉ nhìn hai dòng này bạn đã thấy việc đổi số giờ có ảnh hưởng đến thứ tự hay không."),
    p("The Mann–Whitney U statistic for the first group counts those wins and half wins. Dividing by the number of possible cross-group pairs makes the statistic easier to explain to the coordinator. The p-value uses the null of identical distributions for independent observations, with an approximation that accounts for ties in this example.",
      "Thống kê U Mann–Whitney cho nhóm đầu đếm số lần thắng và nửa điểm đồng hạng. Chia cho số cặp có thể tạo giữa hai nhóm giúp giải thích thống kê dễ hơn cho người điều phối. P-value dùng giả thuyết không rằng phân phối giống nhau với quan sát độc lập, ở đây dùng xấp xỉ có tính đến đồng hạng."),
    h("What changes when the observations come in pairs?",
      "Khi quan sát đi theo cặp thì điều gì đổi?"),
    p("Imagine three people whose hours change by two more, one less and four more. Sort the absolute sizes of their changes and give them ranks one, two and three. The positive changes receive ranks two and three, while the negative change gets rank one, so the positive side carries five of the six rank points. Read hours above or below each bar.",
      "Bạn hình dung ba người có số giờ đổi lần lượt tăng hai, giảm một và tăng bốn. Sắp độ lớn tuyệt đối của thay đổi rồi gán hạng một, hai và ba. Các thay đổi dương nhận hạng hai và ba, còn thay đổi âm nhận hạng một nên phía dương mang năm trong sáu điểm hạng. Đọc số giờ ở đầu mỗi cột."),
    hinh({ x: [0, 4], y: [-2, 4], truc: ["Absolute rank", "Hạng theo độ lớn", "Signed rank", "Hạng có dấu"], ve: [
      { cot: [[1, -1]], be: 0.65, mau: "cam" },
      { cot: [[2, 2], [3, 3]], be: 0.65, mau: "xanh" },
      { tai: [1, -1.4], chu: ["−1 h", "−1 giờ"], mau: "den" },
      { tai: [2, 2.45], chu: ["+2 h", "+2 giờ"], mau: "den" },
      { tai: [3, 3.45], chu: ["+4 h", "+4 giờ"], mau: "den" }
    ] },
      "Illustration of ranks with their original signs.", "Minh hoạ hạng giữ dấu thay đổi gốc."),
    p("Why does four hours contribute three?", "Vì sao bốn giờ chỉ góp ba?"),
    p("The Wilcoxon signed-rank test uses this idea for independent pairs. Under a symmetric distribution of differences centered on zero, each nonzero difference is equally likely to have either sign given its magnitude. That gives us a reference distribution by flipping signs while keeping the magnitudes fixed.",
      "Kiểm định Wilcoxon dấu-hạng (signed-rank test) dùng ý tưởng này cho các cặp độc lập. Dưới phân phối hiệu đối xứng quanh không, mỗi hiệu khác không có cơ hội mang dấu dương hoặc âm ngang nhau khi biết độ lớn. Nhờ vậy ta có phân phối tham chiếu bằng cách đảo dấu trong khi giữ độ lớn."),
    p("If two changes share a magnitude, assign them the average of the ranks they occupy. Our exercise removes zero differences before ranking and uses an approximate calculation because repeated rounded values produce many ties. With very small samples, check how the chosen method handles ties and zeros before trusting an exact-looking probability.",
      "Nếu hai thay đổi cùng độ lớn, bạn gán cho chúng trung bình các hạng chúng chiếm. Bài tập bỏ hiệu bằng không trước khi xếp hạng và dùng phép tính xấp xỉ vì giá trị làm tròn lặp lại tạo nhiều đồng hạng. Với mẫu rất nhỏ bạn kiểm cách xử lý đồng hạng và số không trước khi tin xác suất trông có vẻ chính xác."),
    h("More than two groups and a choice of statistic",
      "Hơn hai nhóm và việc chọn thống kê"),
    p("Suppose the training coordinator asks whether error scores tend to occupy different parts of the ranking across experience groups. Pool the scores, rank them together and compare the average rank in each group with the overall average. The Kruskal–Wallis statistic grows when the group averages move apart, giving greater weight to larger groups and correcting for ties.",
      "Giả sử người điều phối hướng dẫn hỏi điểm lỗi có xu hướng chiếm các phần khác nhau trong bảng hạng theo nhóm kinh nghiệm không. Bạn gộp điểm, xếp hạng chung rồi so hạng trung bình từng nhóm với trung bình chung. Thống kê Kruskal–Wallis tăng khi trung bình nhóm tách xa nhau, cho trọng số lớn hơn với nhóm đông và hiệu chỉnh đồng hạng."),
    p("These procedures are often called nonparametric because they can work without specifying a particular family of population distributions such as the normal family. Their assumptions still matter, and a change in spread or shape can complicate a claim about medians. If the team needs a mean to plan total capacity, throwing away magnitudes can also cost useful information and reduce power for that question.",
      "Các cách này thường gọi là phi tham số (nonparametric) vì có thể làm việc mà không chỉ định họ phân phối tổng thể cụ thể như họ chuẩn. Giả định vẫn quan trọng, còn thay đổi độ phân tán hoặc hình dạng có thể làm phát biểu về trung vị phức tạp hơn. Nếu nhóm cần trung bình để lập kế hoạch tổng sức chứa, bỏ độ lớn còn có thể mất thông tin hữu ích và giảm lực cho câu hỏi ấy."),
    h("What does a win mean for a room manager?",
      "Một lần thắng có nghĩa gì với quản lý phòng?"),
    p("The original sample has just over half of its cross-group pairs favoring the new screen. That fraction survives the change to a thousand hours because the largest observation in the new group already beat every observation in the old group. The new mean, however, would make a staffing plan for this small sample look completely different. Compare means while U stays at 218.5.",
      "Mẫu gốc có hơn một nửa số cặp giữa nhóm nghiêng về giao diện mới. Tỷ lệ ấy giữ nguyên khi đổi thành một nghìn giờ vì quan sát lớn nhất nhóm mới vốn đã vượt mọi quan sát nhóm cũ. Tuy nhiên trung bình mới sẽ làm kế hoạch nhân sự cho mẫu nhỏ này trông khác hẳn. So trung bình khi U vẫn là 218,5."),
    hinh({ x: [0, 2], y: [0, 74.112], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Mean hours, new group", "Giờ trung bình nhóm mới"], ve: [
      { cot: [[0.5, 8.57]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 13.781], chu: ["8.57", "8,57"], mau: "den" },
      { tai: [0.5, 70.059], chu: ["Original", "Gốc"], mau: "den" },
      { cot: [[1.5, 57.9]], be: 0.56, mau: "cam" },
      { tai: [1.5, 63.111], chu: ["57.9", "57,9"], mau: "den" },
      { tai: [1.5, 70.059], chu: ["1,000 h", "1.000 giờ"], mau: "den" }
    ] },
      "One altered clock reading among twenty.", "Một số đo đổi trong hai mươi người."),
    p("Did the largest value overtake anyone?", "Giá trị vừa tăng có vượt thêm ai không?"),
    p("An analyst might mistakenly describe the winning fraction as the probability that the new screen helps an individual user. That would compare two potential outcomes for the same person, whereas our calculation pairs different people from the two groups. A frequent visitor can beat an occasional visitor even when the design has no effect on either of them.",
      "Người phân tích dễ hiểu nhầm tỷ lệ thắng là xác suất giao diện mới giúp một người dùng cụ thể. Cách nói ấy so hai kết cục tiềm năng cho cùng người, còn phép tính của ta ghép người khác nhau từ hai nhóm. Khách thường xuyên có thể vượt khách thỉnh thoảng ghé ngay cả khi thiết kế không ảnh hưởng ai."),
    p("For a small sample, a single change in rank can still matter. If you remove the largest observation altogether, you change the number of pairs and the set of users represented by the result. That makes the decision to exclude a record a question about data quality and the target population, even when the method is resistant to extreme magnitudes.",
      "Với mẫu nhỏ, chỉ một thay đổi thứ hạng vẫn có thể quan trọng. Nếu bỏ hẳn quan sát lớn nhất thì bạn đổi số cặp và tập người được kết quả đại diện. Vì thế quyết định loại hồ sơ là câu hỏi về chất lượng dữ liệu và tổng thể mục tiêu ngay cả khi phương pháp chịu được độ lớn cực đoan."),
    p("A useful report gives the number of observations, the winning fraction and the test result together. If the coordinator asks about a typical increase in hours, add a description of the paired differences in their original units. The ranking alone cannot tell the coordinator whether a typical gain is five minutes or an hour.",
      "Báo cáo hữu ích ghi số quan sát, tỷ lệ thắng và kết quả kiểm định cùng nhau. Nếu người điều phối hỏi mức tăng giờ điển hình, bạn thêm mô tả hiệu theo cặp trong đơn vị gốc. Riêng thứ hạng không cho biết mức tăng điển hình là năm phút hay một giờ."),
    loi("An analyst shuffles before and after values across all users because a permutation test sounds flexible. That breaks the pairing and creates comparisons that the design never allowed. For a paired comparison keep each person’s two values together and justify any exchange of their labels.",
      "Người phân tích xáo giá trị trước và sau giữa mọi người vì nghe kiểm định hoán vị có vẻ linh hoạt. Cách ấy phá cặp và tạo phép so thiết kế chưa từng cho phép. Với phép so theo cặp bạn giữ hai giá trị của mỗi người cùng nhau và giải thích lý do có thể đổi nhãn."),
  ],
  may: true, phut: 30,
  viec: [
    ["Read the experiment and training files from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ". For the new group compute changes in hours and count the zeros, then apply the signed-rank test to the nonzero changes.",
      "Đọc tệp thí nghiệm và hướng dẫn ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ". Với nhóm mới bạn tính thay đổi giờ rồi đếm số không, sau đó áp kiểm định dấu-hạng cho các hiệu khác không."],
    ["Use NumPy to simulate sign changes for the same ranks. Compare the absolute signed sum to the original, count ties as extreme and include the original arrangement in the probability calculation.",
      "Dùng NumPy mô phỏng đổi dấu cho cùng các hạng. Bạn so trị tuyệt đối tổng có dấu với gốc, tính trường hợp bằng nhau là cực đoan và đưa cách xếp gốc vào phép tính xác suất."],
    ["For the training file compare the six experience groups with Kruskal–Wallis. Explain why neither the paired result nor the overall rank comparison alone identifies the effect of a particular intervention.",
      "Với tệp hướng dẫn bạn so sáu nhóm kinh nghiệm bằng Kruskal–Wallis. Giải thích vì sao riêng kết quả ghép cặp hay so hạng chung đều chưa xác định tác động của một can thiệp cụ thể."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd
from scipy import stats

data = pd.read_csv("experiment.csv")
for variant, group in data.groupby("variant"):
    change = group.hours_after - group.hours_before
    print(variant, round(change.median(), 1), round(change.mean(), 3))
new = data[data.variant == "new"]
diff = (new.hours_after - new.hours_before).round(1).to_numpy()
print("zeros", (diff == 0).sum())
diff = diff[diff != 0]
test = stats.wilcoxon(diff, method="asymptotic")
print("Wilcoxon", test.statistic, f"{test.pvalue:.3g}")
ranks = stats.rankdata(abs(diff))
observed = abs(np.sign(diff) @ ranks)
rng = np.random.default_rng(57)
signs = rng.choice([-1, 1], (2000, len(diff)))
hits = (abs(signs @ ranks) >= observed).sum()
print("sign flips", hits, round((hits + 1) / 2001, 5))
training = pd.read_csv("training.csv")
groups = [g.error_score for _, g in training.groupby("semesters")]
result = stats.kruskal(*groups)
print("Kruskal", round(result.statistic, 2), result.pvalue < 1e-12)`,
`new 0.4 0.392
old 0.1 0.068
zeros 62
Wilcoxon 1718424.0 2.45e-26
sign flips 0 0.0005
Kruskal 1683.46 True`, 'python'),
    p("First we subtract earlier hours from later hours for both groups and print the median and mean of each group, including people whose hours stayed unchanged. Returning to the new group for the test, we round each difference to one decimal place so floating-point errors cannot split tied changes. There are 62 unchanged users, whose zero differences we remove before calling Wilcoxon.",
      "Đầu tiên ta lấy giờ sau trừ giờ trước cho cả hai nhóm rồi in trung vị và trung bình của từng nhóm, kể cả người không đổi giờ. Khi quay lại nhóm mới để kiểm định, ta làm tròn hiệu về một chữ số thập phân để hai mức tăng bằng nhau không bị tách hạng vì sai số máy tính. Có 62 người không đổi giờ, nên ta bỏ đúng các hiệu bằng không trước khi gọi Wilcoxon."),
    p("The <code>rankdata</code> line ranks the magnitudes, then we multiply each rank by its original sign and add the products. The <code>@</code> operator does both jobs, and <code>abs</code> lets us count both directions. Each row of <code>signs</code> is another arrangement of signs. None of the 2,000 draws reaches the observed magnitude, so including the original gives 0.0005. That reflects the resolution of the simulation, while the Wilcoxon approximation gives 2.45e-26.",
      "Dòng <code>rankdata</code> xếp hạng độ lớn của hiệu, sau đó ta nhân từng hạng với dấu gốc rồi cộng lại. Ký hiệu <code>@</code> làm cả hai việc ấy trong một lần, còn <code>abs</code> giúp so cả hai chiều. Mỗi hàng trong <code>signs</code> là một cách đảo dấu mới, và cả 2.000 lần đều chưa đạt độ lớn quan sát, nên phép tính có cộng thêm lượt gốc cho ra 0,0005. Con số này chỉ cho thấy độ phân giải của lần mô phỏng, còn phép xấp xỉ Wilcoxon cho p-value 2,45e-26."),
    p("It is tempting to credit the new screen with the median gain of 0.4 hours in the new group, whose mean gain was 0.392. Yet even the old group gained a median 0.1 hours and a mean 0.068 hours with the same screen as before. To isolate the redesign I would compare changes across groups. For the training file at the end, we group scores by six experience levels and apply Kruskal–Wallis, which likewise cannot attribute a difference to the guidance session.",
      "Đọc đến đây dễ tưởng giao diện mới giúp mỗi người tăng 0,4 giờ, vì đó là trung vị mức tăng nhóm mới, còn trung bình là 0,392 giờ. Nhưng ngay nhóm cũ cũng tăng 0,1 giờ ở trung vị và 0,068 giờ ở trung bình, dù giao diện vẫn như trước. Muốn biết phần nào do đổi giao diện, mình sẽ so mức thay đổi giữa hai nhóm. Với tệp hướng dẫn ở cuối bài, ta gom điểm lỗi theo sáu mức kinh nghiệm rồi kiểm tra bằng Kruskal–Wallis, cũng chưa thể quy khác biệt ấy cho buổi hướng dẫn."),
  ],
  tuKiem: [
    [["Why give ties half credit?","Vì sao đồng hạng nhận nửa điểm?"], ["Neither observation beats the other in a tied pair. Splitting the point treats both groups symmetrically.","Trong cặp bằng nhau không quan sát nào thắng. Chia đôi điểm đối xử hai nhóm đối xứng."]],
    [["What is ranked in the signed-rank test?","Kiểm định dấu-hạng xếp hạng gì?"], ["We rank the magnitudes of paired differences. The original signs then determine which side receives each rank.","Ta xếp độ lớn của hiệu theo cặp. Dấu gốc quyết định phía nào nhận từng hạng."]],
    [["Why might ranks lose power?","Vì sao hạng có thể làm mất lực?"], ["Ranks retain order while discarding distances. Those distances may carry useful information about a small shift in a well-behaved numerical outcome.","Hạng giữ thứ tự nhưng bỏ khoảng cách. Khoảng cách có thể mang thông tin hữu ích về dịch chuyển nhỏ trong kết quả số có phân phối ổn định."]],
    [["Can the overall rank test name the differing groups?","Phép kiểm hạng chung chỉ ra nhóm khác nhau được không?"], ["The statistic summarizes all groups at once. Planned follow-up comparisons need their own assessment of uncertainty and multiplicity.","Thống kê tóm tắt mọi nhóm cùng lúc. Phép so tiếp theo cần đánh giá riêng độ bất định và vấn đề kiểm định bội."]],
  ],
  phongVan: [
    [["How would you deal with one extreme value?","Bạn xử lý một giá trị cực đoan thế nào?"], ["“I’d trace it back to the booking record and check the timer. If it is real, I’d show how the mean and a rank comparison answer different questions.”","“Em sẽ truy lại hồ sơ đặt phòng và kiểm tra đồng hồ. Nếu giá trị thật, em sẽ trình bày trung bình và phép so hạng trả lời hai câu hỏi khác nhau ra sao.”"]],
    [["When can you permute labels?","Khi nào bạn hoán vị nhãn được?"], ["“I need the proposed exchanges to be valid under the null. For a randomized experiment I’d follow the assignment mechanism, including any blocks or pairs.”","“Em cần việc đổi nhãn hợp lệ dưới giả thuyết không. Với thí nghiệm ngẫu nhiên em sẽ theo cơ chế chia nhóm, kể cả các khối hoặc cặp.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-6-1-neu-da-hoc-ml", "6.1 — If you took Machine Learning Ch6–7: prediction vs explanation", "6.1 — Nếu đã học Machine Learning Chương 6–7: dự đoán khác giải thích thế nào"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
