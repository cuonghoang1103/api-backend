import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { cotSo, thuoc } from './_hinh.mjs';

export const lesson = bai({
  lead: ["The product team has a choice to make by Friday. A new screen costs enough effort to maintain that it needs to bring back at least two extra people per hundred. The analyst has a confidence interval and the product lead wants a probability of clearing that threshold. You will answer both questions with the same file and explain why the answers can lead to different decisions.","Đội sản phẩm cần quyết định trước thứ Sáu. Màn hình mới tốn công bảo trì đến mức phải kéo thêm ít nhất hai người quay lại trên mỗi trăm người mới đáng làm. Chuyên viên phân tích đã có khoảng tin cậy, còn trưởng nhóm muốn biết xác suất vượt ngưỡng ấy. Bạn sẽ trả lời cả hai câu hỏi từ cùng một tệp và giải thích vì sao hai câu trả lời có thể dẫn tới quyết định khác nhau."],
  noiDung: [
    h("Two ways to imagine another trial",
      "Hai cách hình dung một đợt thử nữa"),
    p("Picture a drawer full of completed trials, each with a fresh group of visitors. In every drawer the true improvement is the same, but some groups happen to contain more returning users than others. If each trial gives you an interval, you can count how often that interval covers the fixed improvement.",
      "Bạn tưởng tượng một tủ chứa đầy kết quả thử nghiệm, mỗi ngăn là một đợt với nhóm khách mới. Mức cải thiện thật trong mọi ngăn đều như nhau, nhưng có nhóm tình cờ nhiều người quay lại hơn. Nếu mỗi đợt cho một khoảng, bạn có thể đếm số lần khoảng ấy chứa mức cải thiện cố định."),
    p("That is the <strong>frequentist</strong> approach to uncertainty. A procedure with 95 percent coverage aims to capture the true effect in about 95 of every hundred comparable repetitions. The procedure can be assessed before anyone opens the first drawer.",
      "Đó là cách tiếp cận <strong>tần suất</strong> (frequentist) với độ bất định. Một quy trình có độ phủ 95% nhắm tới việc chứa hiệu ứng thật trong khoảng 95 trên mỗi trăm lần lặp tương tự. Bạn có thể đánh giá quy trình trước khi mở ngăn đầu tiên."),
    p("Now picture a single drawer with the trial you actually ran. You have a range of plausible improvements and can give each one a weight based on what you expected and how well it explains the results. This is the <strong>Bayesian</strong> approach, and it lets you add up the weight above the product threshold.",
      "Giờ bạn hình dung một ngăn duy nhất chứa đợt thử mình đã chạy. Bạn có nhiều mức cải thiện hợp lý và có thể gán trọng lượng cho từng mức theo kỳ vọng ban đầu và khả năng giải thích dữ liệu của nó. Đây là cách tiếp cận <strong>Bayes</strong> (Bayesian), cho phép cộng trọng lượng phía trên ngưỡng của đội sản phẩm."),
    soDo(`A[One comparison] --> B[Repeated trials]
  A --> C[Possible effects]
  B --> D[Coverage of the procedure]
  C --> E[Probability above target]`,
      `A[Một phép so sánh] --> B[Lặp lại thí nghiệm]
  A --> C[Các hiệu ứng có thể]
  B --> D[Độ phủ của quy trình]
  C --> E[Xác suất vượt mục tiêu]`),
    h("What did this trial establish?",
      "Đợt thử này cho biết gì?"),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains experiment.csv. The comparison uses the return flag for every assigned person. A change from twenty to twenty-two percent means two percentage points, or two extra returns per hundred people on average.","có tệp experiment.csv. Phép so sánh dùng cờ quay lại của mọi người được chia nhóm. Từ hai mươi lên hai mươi hai phần trăm là tăng hai điểm phần trăm, tức trung bình thêm hai người quay lại trên mỗi trăm người."][i])),
    p("Suppose you simulate two groups of a hundred with true rates of twenty and twenty-three percent. A run with 25 returns in the first group and 21 in the second would suggest a drop of four points even though the new screen helps. Larger groups make those reversals less frequent.",
      "Bạn thử mô phỏng hai nhóm một trăm người với tỷ lệ thật lần lượt là hai mươi và hai mươi ba phần trăm. Một lần chạy có 25 người quay lại ở nhóm đầu và 21 ở nhóm sau sẽ gợi ý mức giảm bốn điểm dù màn hình mới có ích. Nhóm lớn hơn khiến những lần đảo chiều ấy ít xảy ra hơn."),
    p("The frequentist calculation below uses a method named after Newcombe. It combines uncertainty from the two proportions using their individual score intervals, which account for the fact that a rate must lie between zero and one. The result is an approximate confidence interval for the difference between independent groups.",
      "Phép tính tần suất dưới đây dùng phương pháp mang tên Newcombe. Phương pháp này kết hợp độ bất định của hai tỷ lệ qua khoảng riêng của từng tỷ lệ, có tính đến giới hạn từ không đến một. Kết quả là khoảng tin cậy xấp xỉ cho chênh lệch giữa hai nhóm độc lập."),
    chay(`import pandas as pd
from statsmodels.stats.proportion import confint_proportions_2indep
d = pd.read_csv("experiment.csv")
g = d.groupby("variant").booked_again.agg(["sum", "size", "mean"])
a, b = g.loc["new"], g.loc["old"]
print(g.round(4).to_string())
ci = confint_proportions_2indep(a["sum"], a["size"], b["sum"], b["size"],
                               method="newcomb", compare="diff")
print([round(float(100 * x), 2) for x in ci])`,
      `         sum  size    mean
variant\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20
new      714  3039  0.2349
old      607  2961  0.2050
[0.9, 5.09]`, 'python'),
    p("The imports give us the table reader and the interval function. The grouping line adds the flags, counts users and calculates the rate for each screen. The next assignment puts new first, so a positive result means more people returned with the new screen.",
      "Hai dòng đầu nạp thư viện đọc bảng và hàm tính khoảng. Dòng nhóm cộng cờ, đếm người rồi tính tỷ lệ từng màn hình. Phép gán kế tiếp đặt new trước, nên kết quả dương nghĩa là màn hình mới có nhiều người quay lại hơn."),
    p("The first row shows 714 returns among 3,039 people on the new screen. Pass the returns and total for each group in that order, new first. The method is named after Newcombe, but statsmodels spells the option <code>newcomb</code>, without the final e. The last line multiplies the endpoints by a hundred to report percentage points.",
      "Đọc dòng đầu của bảng, bạn thấy 714 trong 3.039 người dùng màn hình mới quay lại. Hàm nhận số người quay lại rồi tổng số người của từng nhóm theo thứ tự mới trước, cũ sau. Tên phương pháp là Newcombe nhưng statsmodels viết tuỳ chọn là <code>newcomb</code>, thiếu chữ e cuối. Dòng in cuối nhân hai đầu mút với một trăm để đổi sang điểm phần trăm."),
    p("The observed gain is about three points, and the interval runs from 0.90 to 5.09 points. A zero improvement falls outside this interval, but a one-point gain fits comfortably inside. The team can see evidence of improvement while remaining unsure about the size needed to justify the work.",
      "Mức tăng quan sát gần ba điểm, khoảng trải từ 0,90 đến 5,09 điểm. Mức cải thiện bằng không nằm ngoài khoảng, nhưng mức tăng một điểm nằm gọn bên trong. Đội có bằng chứng về cải thiện mà vẫn chưa chắc mức tăng đủ bù công sức."),
    p('Locate two points inside the interval.', 'Tìm mốc hai điểm trong khoảng.'),
    hinh(thuoc([0, 6], ['Gain (pp)', 'Mức tăng (điểm %)'], [['Newcombe', 2.99, .9, 5.09]], 2),
      'Observed gain and 95% confidence interval against the target.', 'Mức tăng quan sát và khoảng tin cậy 95% so với mục tiêu.'),
    p('The interval clears zero but straddles two.', 'Khoảng vượt hẳn số không nhưng vắt qua mốc hai.'),
    h("Where would a probability come from?",
      "Xác suất đến từ đâu?"),
    p("Before looking at the trial, imagine that both screens usually bring back one person in five. Use independent Beta priors for the two rates and update each one with its own returns and misses. Then draw a pair of plausible rates and subtract old from new.",
      "Trước khi xem đợt thử, bạn hình dung cả hai màn hình thường kéo được một người quay lại trong năm người. Dùng tiên nghiệm Beta độc lập cho hai tỷ lệ rồi cập nhật từng tỷ lệ bằng số người quay lại và vắng của chính nhóm ấy. Sau đó bạn rút một cặp tỷ lệ hợp lý rồi lấy mới trừ cũ."),
    p("Suppose eight of ten pairs clear the two-point target. That gives an initial estimate of 80%, but a single extra miss would move it considerably. We will draw thousands of pairs to estimate the posterior probability and find the middle 95% credible interval for the gain.",
      "Giả sử trong mười cặp rút ra có tám cặp vượt hai điểm. Tỷ lệ tám trên mười cho bạn ước lượng ban đầu là 80%, nhưng chỉ cần thêm một cặp hụt ngưỡng là kết quả đã đổi khá nhiều. Vì vậy ta sẽ rút hàng nghìn cặp để tính xác suất hậu nghiệm và lấy khoảng khả tín chứa 95% mức tăng ở giữa."),
    p("How much weight should the original expectation have? A <strong>weak prior</strong> leaves room for the current data to move the estimate substantially. Its strength depends on the scale of the problem, so a prior that feels weak with thousands of users can dominate a ten-person pilot.",
      "Kỳ vọng ban đầu nên có trọng lượng bao nhiêu? <strong>Tiên nghiệm yếu</strong> (weak prior) chừa đủ chỗ để dữ liệu hiện tại dịch chuyển ước lượng đáng kể. Độ mạnh phụ thuộc quy mô bài toán, nên tiên nghiệm có vẻ yếu với hàng nghìn người có thể lấn át đợt thử mười người."),
    p("A useful check is <strong>sensitivity analysis</strong>, which asks whether plausible changes in assumptions alter the conclusion. In this example you can keep the prior mean at twenty percent and change its weight. That isolates the effect of how strongly you believe the earlier rate.",
      "Một phép kiểm hữu ích là <strong>phân tích độ nhạy</strong> (sensitivity analysis), xem những thay đổi hợp lý trong giả định có làm đổi kết luận không. Trong ví dụ này, bạn giữ trung bình tiên nghiệm ở hai mươi phần trăm rồi đổi trọng lượng. Nhờ vậy bạn xem riêng được tác động của mức tin tưởng vào tỷ lệ trước đây."),
    loi("A colleague reads the confidence interval as a 95 percent probability that the effect lies there because the endpoints resemble a Bayesian interval. The report then promises a probability without specifying a model for the unknown effect. Label the interval by the procedure that produced it and give a separate posterior calculation for the probability.",
      "Đồng nghiệp đọc khoảng tin cậy thành xác suất 95% hiệu ứng nằm trong đó vì hai đầu mút giống khoảng Bayes. Báo cáo khi ấy hứa hẹn một xác suất mà chưa nêu mô hình cho hiệu ứng chưa biết. Bạn cần ghi rõ quy trình tạo ra khoảng và tính hậu nghiệm riêng để trả lời câu hỏi về xác suất."),
    h("Which tool fits the decision?",
      "Chọn công cụ theo quyết định"),
    p("For an experiment program that must keep false alarms under control over many launches, a frequentist plan gives you an explicit operating target. You can simulate repeated launches under no improvement and check how often the program approves a change. That check depends on following the planned stopping and selection rules.",
      "Với chương trình thử nghiệm cần kiểm soát báo động giả qua nhiều lần ra mắt, kế hoạch tần suất cho bạn một mục tiêu vận hành rõ ràng. Bạn có thể mô phỏng nhiều đợt ra mắt khi hiệu ứng bằng không rồi kiểm tra tỷ lệ duyệt thay đổi. Phép kiểm ấy phụ thuộc vào việc tuân thủ quy tắc dừng và chọn phương án đã định."),
    p("For a decision that weighs a small chance of harm against a large benefit, a posterior distribution lets you compare consequences across plausible outcomes. You still need to specify the consequences and test whether the assumptions suit the users. Neither interval alone tells you what maintenance is worth.",
      "Với quyết định phải cân nhắc khả năng gây hại nhỏ và lợi ích lớn, phân phối hậu nghiệm giúp bạn so hậu quả trên nhiều kết quả hợp lý. Bạn vẫn cần xác định hậu quả và kiểm tra giả định có phù hợp với người dùng không. Riêng khoảng ước lượng chưa cho biết công bảo trì đáng giá bao nhiêu.")
  ],
  may: true,
  phut: 30,
  viec: [
    ["Run the comparison and retain a and b. Before drawing any rates, decide whether the team would approve the change at an 80 percent chance of exceeding two points.","Chạy phép so sánh và giữ a cùng b. Trước khi rút tỷ lệ, bạn quyết định xem đội có duyệt thay đổi khi khả năng vượt hai điểm đạt 80% không."],
    ["Use prior weights of two, ten and one thousand for each group. Draw 100,000 pairs per setting, calculate the middle 95 percent of the differences and estimate the probability above the target.","Dùng trọng lượng tiên nghiệm hai, mười và một nghìn cho mỗi nhóm. Rút 100.000 cặp cho mỗi trường hợp, tính khoảng giữa chứa 95% chênh lệch rồi ước lượng xác suất vượt ngưỡng."],
    ["Write a decision note with the confidence interval, the probability under your preferred prior and a condition that would make you revisit the decision. Compare the estimate with the simulated truth of three points.","Viết ghi chú quyết định có khoảng tin cậy, xác suất theo tiên nghiệm bạn chọn và một điều kiện khiến bạn xem xét lại quyết định. Đối chiếu ước lượng với mức tăng thật ba điểm trong mô phỏng."]
  ],
  giai: [
    chay(`import numpy as np
rng = np.random.default_rng(74)
for strength in [2, 10, 1000]:
    def draw(row):
        return rng.beta(row["sum"] + .2 * strength,
                        row["size"] - row["sum"] + .8 * strength, 100000)
    delta = 100 * (draw(a) - draw(b))
    print(strength, np.quantile(delta, [.025, .975]).round(2),
          round(float((delta > 2).mean()), 3))`,
      `2 [0.92 5.08] 0.824
10 [0.88 5.1 ] 0.822
1000 [0.45 4.04] 0.609`, 'python'),
    p("The generator starts at 74. For each strength the function adds one fifth of the weight to returns and four fifths to misses, then draws from that group’s updated distribution. The subtraction pairs the draws and multiplies by a hundred to express the gain in points.",
      "Bộ sinh bắt đầu ở 74. Với mỗi trọng lượng, hàm cộng một phần năm vào số người quay lại và bốn phần năm vào số người vắng rồi rút mẫu từ phân phối đã cập nhật của nhóm ấy. Phép trừ ghép từng cặp mẫu rồi nhân một trăm để biểu diễn mức tăng theo điểm."),
    p("The final print gives the weight, the two quantiles and the share of differences above two. The two weak settings both give about 82 percent, whereas the strong setting gives about 61 percent. That prior gives substantial weight to similar rates in both groups.",
      "Dòng in cuối cho trọng lượng, hai phân vị và phần chênh lệch vượt hai điểm. Hai lựa chọn yếu đều cho khoảng 82%, còn lựa chọn mạnh cho khoảng 61%. Tiên nghiệm mạnh dành trọng lượng đáng kể cho khả năng hai nhóm có tỷ lệ gần nhau."),
    p('Read prior weights below the bars.', 'Đọc trọng lượng tiên nghiệm dưới cột.'),
    hinh(cotSo(['Chance above 2 pp (%)', 'Xác suất vượt 2 điểm (%)'], [['2', 82.4], ['10', 82.2], ['1000', 60.9]], 80),
      'Posterior chances against the 80% approval rule.', 'Xác suất hậu nghiệm so với ngưỡng duyệt 80%.'),
    p('Only the strongest prior changes the vote.', 'Chỉ tiên nghiệm mạnh nhất làm đổi quyết định.'),
    p("I would proceed under the agreed rule if the team can justify a weak prior. The observed gain is about three points with a 95 percent confidence interval from 0.90 to 5.09, and the ten-unit prior gives an estimated 82.2 percent chance of exceeding two points. I would reopen the decision if we had strong historical evidence supporting the heavier prior.",
      "Tôi sẽ triển khai theo quy tắc đã thống nhất nếu đội có căn cứ dùng tiên nghiệm yếu. Mức tăng quan sát gần ba điểm với khoảng tin cậy 95% từ 0,90 đến 5,09 điểm, còn tiên nghiệm trọng lượng mười cho khả năng vượt hai điểm khoảng 82,2%. Tôi sẽ xem lại quyết định nếu có bằng chứng lịch sử mạnh ủng hộ tiên nghiệm nặng hơn."),
    p("The generator adds three points to the return probability, which falls inside all the reported intervals. In a live trial we would never see that answer, so we would document the assumptions and the decision rule before reading the results.",
      "Bộ sinh cộng ba điểm vào xác suất quay lại, nằm trong mọi khoảng đã báo cáo. Trong đợt thử thật, ta không nhìn thấy đáp án ấy nên cần ghi giả định và quy tắc quyết định trước khi xem kết quả.")
  ],
  tuKiem: [
    [["What stays fixed in the repeated-trial story?","Điều gì giữ cố định trong câu chuyện lặp lại đợt thử?"],["The true improvement stays fixed. The people sampled and the resulting interval vary from one trial to the next.","Mức cải thiện thật giữ cố định. Những người được lấy mẫu và khoảng thu được thay đổi giữa các đợt."]],
    [["Why can a positive interval still leave the team unsure?","Vì sao khoảng toàn số dương vẫn khiến đội phân vân?"],["The lower endpoint is below the two-point requirement. Evidence for some improvement leaves open the possibility of a gain too small to justify the work.","Đầu dưới nằm dưới yêu cầu hai điểm. Bằng chứng về cải thiện vẫn để ngỏ khả năng mức tăng quá nhỏ để bù công sức."]],
    [["What changes when the prior weight increases?","Tăng trọng lượng tiên nghiệm thì điều gì thay đổi?"],["The prior receives more influence relative to the observed counts. Here it pulls both rates toward twenty percent and narrows the estimated difference.","Tiên nghiệm có ảnh hưởng lớn hơn so với số đếm quan sát. Ở đây nó kéo cả hai tỷ lệ về hai mươi phần trăm và làm chênh lệch ước lượng nhỏ đi."]],
    [["Why use a fresh draw for each screen?","Vì sao rút mẫu riêng cho từng màn hình?"],["The model treats the two rates as independent before seeing the data and uses separate observations. Reusing the same random draw could introduce artificial dependence between the estimates.","Mô hình coi hai tỷ lệ độc lập trước khi xem dữ liệu và dùng quan sát riêng. Dùng lại cùng lần rút ngẫu nhiên có thể tạo ra phụ thuộc giả giữa hai ước lượng."]]
  ],
  phongVan: [
    [["Which method would you choose for an experiment review?","Bạn chọn phương pháp nào khi duyệt thí nghiệm?"],["“I would ask what decision the review supports. If the team needs a long-run error guarantee I would design a frequentist test, and if they need the probability of clearing a business target I would show a posterior with a sensitivity check.”","“Em sẽ hỏi buổi duyệt phục vụ quyết định nào. Nếu đội cần bảo đảm tỷ lệ sai về lâu dài, em thiết kế kiểm định tần suất, còn nếu cần xác suất vượt mục tiêu kinh doanh, em trình bày hậu nghiệm kèm kiểm tra độ nhạy.”"]],
    [["Why are the intervals so similar here?","Vì sao các khoảng ở đây gần nhau đến thế?"],["“Both groups have thousands of people and the weak prior contributes very little. I would expect more disagreement with a small pilot or a prior that carries substantial historical weight.”","“Cả hai nhóm đều có hàng nghìn người và tiên nghiệm yếu đóng góp rất ít. Em dự tính chênh lệch lớn hơn khi thử trên nhóm nhỏ hoặc khi tiên nghiệm mang trọng lượng lịch sử đáng kể.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-8-1-vi-sao-ab', "8.1 — Why experiment: the HiPPO, Bing’s headline change and Google’s 41 shades of blue", "8.1 — Vì sao phải thí nghiệm: HiPPO, thay đổi tiêu đề quảng cáo của Bing và 41 sắc xanh của Google"),
  lien: [
    link("math-for-ml", "math-ml-8-3-bayes", "Bayes’ theorem", "Định lý Bayes"),
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas")
  ],
});
