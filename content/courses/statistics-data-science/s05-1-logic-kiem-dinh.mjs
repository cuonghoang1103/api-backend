import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["A designer sees that people on the new LabFlow screen spent more hours in the rooms. Could the random assignment alone have put more frequent visitors in that group? You’ll replay the assignment under a precise claim about the screen, then use the replay to decide how much evidence the observed difference provides.",
      "Người thiết kế nhận thấy nhóm dùng giao diện LabFlow mới ở trong phòng lâu hơn. Liệu chỉ riêng việc chia ngẫu nhiên đã đưa nhiều khách thường xuyên hơn vào nhóm ấy? Bạn sẽ diễn lại cách chia theo một giả thuyết cụ thể về giao diện rồi dùng kết quả để đánh giá sức nặng của chênh lệch quan sát."],
  noiDung: [
    h("A tea tasting with a fixed number of cups",
      "Nếm trà với số tách cố định"),
    p("In the tea tasting commonly attributed to Ronald Fisher’s 1935 book, a taster claims she can tell which cups received milk first. Picture eight cups in random order, four prepared each way. She knows the counts and must name exactly four cups as milk first. For the original account, consult Chapter II of <em>The Design of Experiments</em>, since the check here covers the counting argument.",
      "Trong phép nếm trà thường được dẫn từ sách năm 1935 của Ronald Fisher, người thử nói mình phân biệt được tách nào rót sữa trước. Cứ hình dung tám tách trà đặt trước mặt cô, bốn tách pha mỗi kiểu, thứ tự đã xáo ngẫu nhiên. Cô biết số lượng và phải chỉ đúng bốn tách rót sữa trước. Nếu muốn xem cách kể trong bản gốc, bạn có thể mở chương II của <em>The Design of Experiments</em>, vì ở đây mình mới đối chiếu phép đếm các cách chọn."),
    p("Suppose the order of preparation makes no detectable difference and she simply chooses four positions. There are seventy possible sets of four, and only one matches the correct set perfectly. A perfect result would be unusual under that account, even though a lucky guess could still produce it.",
      "Giả sử thứ tự pha không tạo khác biệt có thể nhận ra và cô chỉ chọn bốn vị trí. Có bảy mươi bộ bốn vị trí và chỉ một bộ khớp hoàn toàn với đáp án. Kết quả hoàn hảo sẽ hiếm theo cách giải thích ấy dù một lần đoán may vẫn có thể tạo ra nó."),
    p("The claim we use to generate the comparison is the null hypothesis. For the cups it says the choices carry no information about preparation, and the number of correctly identified milk-first cups is the test statistic. We agree in advance that a larger count would favor the claim of skill, so the test looks in one direction.",
      "Giả thuyết dùng để tạo mốc so sánh gọi là giả thuyết không (null hypothesis). Với các tách trà, giả thuyết nói lựa chọn không mang thông tin về cách pha, còn số tách rót sữa trước được nhận đúng là thống kê kiểm định (test statistic). Ta thống nhất trước rằng số đếm lớn hơn ủng hộ khả năng phân biệt nên phép kiểm nhìn theo một hướng."),
    h("Shuffle the labels on the booking records",
      "Xáo nhãn trên hồ sơ đặt phòng"),
    p("For LabFlow, take the stronger claim that changing the screen would leave every individual’s recorded hours unchanged. Under this sharp null hypothesis we can keep the outcomes fixed and redraw the labels, because the same hours would have appeared under any assignment. This time we care about a change in either direction, so we use the absolute value of the difference between group means.",
      "Với LabFlow, ta xét giả thuyết mạnh rằng đổi giao diện sẽ giữ nguyên số giờ ghi nhận của từng người. Dưới giả thuyết không cho từng cá nhân này ta có thể giữ kết quả rồi rút lại nhãn vì cách chia nào cũng cho cùng số giờ. Lần này ta quan tâm thay đổi theo cả hai chiều nên lấy trị tuyệt đối của hiệu trung bình hai nhóm."),
    soDo("A[Observed difference] --> B[Shuffle assignments]; B --> C[Count differences at least as extreme]; C --> D[Estimate the tail probability]",
      "A[Hiệu quan sát] --> B[Xáo nhãn phân nhóm]; B --> C[Đếm hiệu ít nhất cũng cực đoan như vậy]; C --> D[Ước lượng xác suất ở đuôi]"),
    chay(`import numpy as np
import pandas as pd

data = pd.read_csv("experiment.csv")
new = data.variant == "new"
hours = data.hours_after.to_numpy()
n = new.sum()
observed = hours[new].mean() - hours[~new].mean()
rng = np.random.default_rng(51)
hits = 0
for _ in range(5000):
    shuffled = rng.permutation(hours)
    gap = shuffled[:n].mean() - shuffled[n:].mean()
    hits += abs(gap) >= abs(observed)
print(round(observed, 4), hits, round((hits + 1) / 5001, 5))

from scipy import stats

tea = stats.fisher_exact([[3, 1], [1, 3]], alternative="greater")
print("tea", round(tea.pvalue, 4))`,
`0.3226 0 0.0002
tea 0.2429`, 'python'),
    p("In the dataset from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ", <code>new</code> marks the 3,039 people assigned the new screen and <code>hours</code> holds their post-experiment hours alongside those of the old group. Subtracting the old mean from the new gives our benchmark of 0.3226 hours. Now keep the labels in place and shuffle slips bearing the hours, dealing the first <code>n</code> to the new group and the rest to the old. That is what <code>permutation</code> and the two slices do 5,000 times. Check beyond both dashed cutoffs.",
      "Từ bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ", dòng <code>new</code> đánh dấu 3.039 người nhận giao diện mới, còn <code>hours</code> giữ số giờ sau thí nghiệm. Ta lấy trung bình nhóm mới trừ nhóm cũ để có mốc 0,3226 giờ. Bây giờ tưởng tượng giữ nguyên hai chồng nhãn rồi xáo các phiếu ghi giờ, phát cho nhóm mới đúng <code>n</code> phiếu đầu, phần còn lại cho nhóm cũ. Đó là việc <code>permutation</code> và hai lát cắt làm 5.000 lần. Nhìn ra ngoài hai nét đứt."),
    hinh({ x: [-0.4, 0.4], y: [0, 591.1], truc: ["Difference (hours)", "Hiệu (giờ)", "Shuffles", "Lượt xáo"], ve: [
      { cot: [
        [-0.39, 0], [-0.37, 0], [-0.35, 0], [-0.33, 0], [-0.31, 0], [-0.29, 2],
        [-0.27, 1], [-0.25, 2], [-0.23, 7], [-0.21, 17], [-0.19, 14], [-0.17, 50],
        [-0.15, 85], [-0.13, 122], [-0.11, 185], [-0.09, 280], [-0.07, 369], [-0.05, 412],
        [-0.03, 479], [-0.01, 514], [0.01, 483], [0.03, 472], [0.05, 421], [0.07, 344],
        [0.09, 258], [0.11, 209], [0.13, 134], [0.15, 60], [0.17, 38], [0.19, 19],
        [0.21, 18], [0.23, 3], [0.25, 2], [0.27, 0], [0.29, 0], [0.31, 0],
        [0.33, 0], [0.35, 0], [0.37, 0], [0.39, 0],
      ], be: 0.02, mau: "xanh" },
      { doan: [[-0.3226, 0], [-0.3226, 500]], mau: "cam", net: "dut" },
      { doan: [[0.3226, 0], [0.3226, 500]], mau: "cam", net: "dut" }
    ] },
      "5,000 shuffles against ±0.3226 hours.", "5.000 lượt xáo so với ±0,3226 giờ."),
    p("Does any shuffle reach either cutoff?", "Có lượt xáo nào chạm một trong hai mốc không?"),
    p("The code counts ties as well as larger absolute differences. Adding one to the count and to the number of random permutations includes the observed arrangement in the comparison and prevents a zero estimate when none of the simulations reaches it. A very small result calls for more simulations if you need to resolve the exact size of the tail.",
      "Mã đếm cả trường hợp bằng nhau lẫn hiệu tuyệt đối lớn hơn. Cộng một vào số đếm và số hoán vị ngẫu nhiên đưa cách chia quan sát vào phép so và tránh ước lượng bằng không khi chưa lượt mô phỏng nào đạt tới. Nếu cần phân giải chính xác hơn phần đuôi rất nhỏ, bạn phải tăng số mô phỏng."),
    h("What a decision rule can get wrong",
      "Quy tắc quyết định có thể sai thế nào?"),
    p("The p-value is the probability, under the null hypothesis and the assumptions of the test, of a statistic at least as extreme as the observed one in the chosen direction or directions. In the tea example, a perfect score gives one chance in seventy for the one-sided rule. In LabFlow the printed fraction estimates a two-sided probability by simulation.",
      "P-value là xác suất dưới giả thuyết không và các giả định kiểm định để thống kê đạt mức ít nhất cũng cực đoan như quan sát theo hướng hoặc các hướng đã chọn. Với trà, điểm hoàn hảo cho một cơ hội trên bảy mươi theo quy tắc một phía. Ở LabFlow tỷ lệ in ra ước lượng xác suất hai phía bằng mô phỏng."),
    p("<strong>Correct.</strong> A small p-value means that such an extreme result would be unusual under our null model. <strong>Wrong.</strong> It gives the probability that the null hypothesis is true after seeing this result. The simulation assumed the null in every replay, so it has no way to count how often that assumption itself is true.",
      "<strong>Đúng.</strong> P-value nhỏ nghĩa là kết quả cực đoan đến thế sẽ hiếm dưới mô hình không đã chọn. <strong>Sai.</strong> Nó cho xác suất giả thuyết không là đúng sau khi xem kết quả này. Mô phỏng đã coi giả thuyết không là đúng trong mọi lượt diễn lại nên không có cách đếm giả định ấy đúng thường xuyên đến đâu."),
    p("If we set a significance level of five percent before tasting, we reject the null when the p-value is at most that level. If she was guessing and we conclude she has a skill, we make a type I error. If she really can tell the preparations apart but we fail to reject the null, we make a type II error. With a discrete score like the tea count, the actual false alarm probability can be below the chosen ceiling.",
      "Nếu đặt mức ý nghĩa năm phần trăm trước khi nếm, ta bác bỏ giả thuyết không khi p-value không vượt mức ấy. Nếu cô chỉ đoán mà ta lại kết luận cô phân biệt được, đó là sai lầm loại I (type I error). Còn nếu cô thực sự có khả năng phân biệt nhưng kết quả chưa đủ để bác bỏ giả thuyết không, ta mắc sai lầm loại II (type II error). Với điểm rời rạc như số tách trà, xác suất báo động giả thực tế có thể thấp hơn trần đã chọn."),
    h("How much evidence can eight cups provide?",
      "Tám tách trà cho bao nhiêu bằng chứng?"),
    p("Return to the tasting and suppose the tester gets three of the four milk-first cups right. To make that score by guessing, she can choose which of the four correct cups to leave out and which of the four other cups to include. That gives sixteen ways to score three, plus the single perfect arrangement that would be even more impressive. Add the last two columns.",
      "Quay lại buổi nếm trà, giả sử người thử nhận đúng ba trong bốn tách rót sữa trước. Để đạt điểm ấy bằng cách đoán, cô có thể chọn bỏ một trong bốn tách đúng và lấy một trong bốn tách còn lại. Như vậy có mười sáu cách đạt điểm ba, cộng thêm một cách hoàn hảo còn ấn tượng hơn. Cộng hai cột cuối."),
    hinh({ x: [-0.5, 4.5], y: [0, 42], truc: ["Correct milk-first picks", "Số tách sữa trước chọn đúng", "Ways", "Số cách"], ve: [
      { cot: [[0, 1], [1, 16], [2, 36]], be: 0.8, mau: "xanh" },
      { cot: [[3, 16], [4, 1]], be: 0.8, mau: "cam" },
      { tai: [0, 4], chu: 1, mau: "den" },
      { tai: [1, 19], chu: 16, mau: "den" },
      { tai: [2, 39], chu: 36, mau: "den" },
      { tai: [3, 19], chu: 16, mau: "den" },
      { tai: [4, 4], chu: 1, mau: "den" }
    ] },
      "All seventy ways to choose four cups.", "Đủ bảy mươi cách chọn bốn tách."),
    p("Which scores count toward the tail?", "Điểm nào được tính vào đuôi?"),
    p("A score of three therefore gives a tail probability of seventeen out of seventy, which is well above the five percent threshold. If she really has some skill but occasionally makes a mistake, the rule can easily miss it. We can see the trade-off without any complicated calculation because only a perfect performance can trigger rejection in this setup.",
      "Điểm ba vì thế cho xác suất đuôi mười bảy trên bảy mươi, cao hơn nhiều ngưỡng năm phần trăm. Nếu cô thực sự có khả năng nhưng thỉnh thoảng nhầm, quy tắc dễ bỏ sót điều đó. Ta thấy sự đánh đổi mà không cần tính phức tạp vì chỉ màn thể hiện hoàn hảo mới dẫn tới bác bỏ trong cách bố trí này."),
    p("To check the arithmetic with a library, make one row for each choice and one column for each actual preparation. The first row has three hits and one miss, and the second has one milk-first and three tea-first cups. Fisher’s exact test with <code>greater</code> includes both three and four hits, giving 0.2429 after rounding. For bookings, <code>scipy.stats.permutation_test</code> accepts a statistic of your choice, but the shuffling scheme still needs to match the design.",
      "Nếu muốn kiểm tra bằng thư viện, hãy xếp thành bảng hai hàng theo cách cô chọn, mỗi hàng có hai cột theo cách pha thật. Hàng đầu có ba tách đúng và một tách sai, hàng sau có một tách rót sữa trước và ba tách rót trà trước. Kiểm định chính xác Fisher với hướng <code>greater</code> tính cả trường hợp đúng ba lẫn đúng bốn, cho 0,2429 sau làm tròn. Với dữ liệu đặt phòng, <code>scipy.stats.permutation_test</code> cho phép truyền vào thống kê mình muốn so, nhưng vẫn phải chọn cách xáo đúng với thiết kế."),
    p("In the booking experiment the same logic applies to a much larger set of possible assignments. Finding no hits in five thousand permutations tells us that the observed gap sits far out in the simulated tail. It gives us far less information about whether the true probability is one in ten thousand or one in a million.",
      "Trong thí nghiệm đặt phòng, cùng logic áp dụng cho tập cách chia lớn hơn nhiều. Không có lượt nào đạt ngưỡng trong năm nghìn hoán vị cho biết hiệu quan sát nằm rất xa ở đuôi mô phỏng. Kết quả ấy cho ta ít thông tin hơn nhiều về chuyện xác suất thật là một phần mười nghìn hay một phần triệu."),
    p("The analyst can report the observed gap in hours alongside the simulation count and the rule used to define an extreme outcome. That lets a reviewer reproduce the decision and check whether the magnitude is useful for planning. A manager can then ask a separate question about whether the rooms have enough capacity for the extra demand.",
      "Người phân tích có thể báo hiệu quan sát theo giờ cùng số đếm mô phỏng và quy tắc xác định kết quả cực đoan. Người duyệt nhờ đó tái lập được quyết định và xem độ lớn có hữu ích cho việc lập kế hoạch không. Quản lý sau đó có thể hỏi riêng liệu các phòng có đủ sức chứa cho nhu cầu tăng thêm không."),
    loi("The team checks the direction of the change first and then chooses the one-sided test that favors it. That gives the data two chances to look impressive while the reported calculation prices in only one. Specify the direction before observing the results.",
      "Nhóm xem hướng thay đổi trước rồi chọn phép kiểm một phía có lợi cho hướng ấy. Dữ liệu có hai cơ hội gây ấn tượng nhưng phép tính báo cáo chỉ tính một. Bạn xác định hướng trước khi xem kết quả."),
  ],
  may: true, phut: 30,
  viec: [
    ["Try the same assignment test on repeat bookings with the full file. Predict whether the absolute difference should be measured in percentage points or in hours and record the direction of the original change.",
      "Thử cùng phép kiểm phân nhóm cho lượt đặt lại với tệp đầy đủ. Bạn dự đoán hiệu tuyệt đối nên đo bằng điểm phần trăm hay giờ rồi ghi hướng thay đổi ban đầu."],
    ["Use a fixed seed and five thousand shuffles. Record the observed statistic, the number of simulated results at least as extreme and the corrected fraction.",
      "Dùng hạt giống cố định và năm nghìn lần xáo. Bạn ghi thống kê quan sát, số kết quả mô phỏng ít nhất cũng cực đoan như vậy và tỷ lệ đã hiệu chỉnh."],
    ["Explain how many different outcomes a shuffle can produce when the total number of successes is fixed. Compare your estimate with a five percent rule and explain why two runs can give slightly different estimates.",
      "Bạn giải thích một lần xáo có thể tạo bao nhiêu kết quả khác nhau khi tổng số thành công cố định. So ước lượng với quy tắc năm phần trăm rồi giải thích vì sao hai lượt chạy có thể cho ước lượng hơi khác."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd

data = pd.read_csv("experiment.csv")
new = data.variant == "new"
booked = data.booked_again.to_numpy()
n = new.sum()
observed = booked[new].mean() - booked[~new].mean()
rng = np.random.default_rng(52)
hits = 0
for _ in range(5000):
    shuffled = rng.permutation(booked)
    gap = shuffled[:n].mean() - shuffled[n:].mean()
    hits += abs(gap) >= abs(observed)
print("returns", booked.sum(), "new", n)
print(round(100 * observed, 2), hits, round((hits + 1) / 5001, 5))`,
`returns 1321 new 3039
2.99 21 0.0044`, 'python'),
    p("This time each slip records whether someone booked again. There are 1,321 returns in the file, so the 3,039 people in the new group could receive anywhere from zero to all 1,321 successes. The old group also has room for all of them. Counting both endpoints gives 1,322 possible counts for the new group, each of which determines the old group’s count.",
      "Lần này phiếu chỉ ghi có đặt lại hay không. Cả tệp có 1.321 người đặt lại, nên nhóm mới 3.039 người có thể nhận từ không đến cả 1.321 phiếu có, vì nhóm cũ cũng đủ chỗ chứa toàn bộ số phiếu ấy. Tính cả hai đầu là 1.322 kết quả khác nhau cho số lượt đặt lại nhóm mới, và biết số ấy là tính được luôn số còn lại ở nhóm cũ."),
    p("The final line converts the gap to percentage points and reports 21 shuffles at least as extreme as 2.99 points in either direction. Including the original allocation gives 22 divided by 5,001, about 0.0044, below 0.05. Two runs can differ because we try only a fraction of the possible assignments. At this probability and with 5,000 shuffles, the Monte Carlo standard error is about 0.0009.",
      "Dòng cuối đổi hiệu tỷ lệ sang điểm phần trăm, rồi in 21 lần xáo đạt mức chênh ít nhất 2,99 điểm theo cả hai chiều. Tính thêm cách chia gốc, ta lấy 22 chia 5.001 được khoảng 0,0044, dưới ngưỡng 0,05. Hai lượt chạy có thể khác nhau vì ta chỉ thử một phần các cách chia, với sai số chuẩn Monte Carlo khoảng 0,0009 ở mức xác suất này và 5.000 lượt xáo."),
  ],
  tuKiem: [
    [["Why keep the group sizes fixed?","Vì sao cố định cỡ nhóm?"], ["We compare assignments conditional on the observed counts. This preserves the balance of the two groups throughout the replay.","Ta so các cách chia với điều kiện giữ số người đã quan sát. Cách ấy giữ tỷ lệ hai nhóm suốt lần diễn lại."]],
    [["What if a person appears twice?","Nếu một người xuất hiện hai lần thì sao?"], ["Both records carry the same assignment. Shuffling rows independently would invent assignments that the experiment could never produce.","Cả hai hồ sơ mang cùng nhãn phân nhóm. Xáo độc lập từng dòng sẽ tạo cách chia mà thí nghiệm không thể sinh ra."]],
    [["What is the smallest simulated p-value here?","P-value mô phỏng nhỏ nhất ở đây là bao nhiêu?"], ["With five thousand draws it is one divided by 5,001. The observed result supplies the extra count in both parts of the fraction.","Với năm nghìn lần rút, mức nhỏ nhất là một chia 5.001. Kết quả quan sát góp thêm một vào cả tử lẫn mẫu."]],
    [["Does failing to reject prove equality?","Không bác bỏ có chứng minh bằng nhau không?"], ["A weak study can miss a real difference. Check the interval for effects that the data still allow.","Nghiên cứu yếu có thể bỏ sót chênh lệch thật. Bạn xem khoảng để biết dữ liệu còn cho phép những mức hiệu ứng nào."]],
  ],
  phongVan: [
    [["How would you handle a tiny p-value?","Bạn xử lý p-value rất nhỏ thế nào?"], ["“I’d check the assignment and the metric definition, then show the size of the change. A rare result under the null can still represent a very small benefit.”","“Em sẽ kiểm tra cách chia và định nghĩa chỉ số rồi trình bày độ lớn thay đổi. Kết quả hiếm dưới giả thuyết không vẫn có thể chỉ mang lại lợi ích nhỏ.”"]],
    [["When would you shuffle within groups?","Khi nào bạn xáo trong từng nhóm?"], ["“If assignment was randomized separately on mobile and desktop, I’d reproduce that rule in every replay. Mixing the devices freely could change the reference distribution.”","“Nếu chia ngẫu nhiên riêng trên điện thoại và máy tính, em sẽ lặp lại quy tắc đó mỗi lượt. Trộn thiết bị tự do có thể làm đổi phân phối tham chiếu.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-5-2-p-value-dung-sai", "5.2 — What a p-value is and is not: the ASA statement and p-hacking", "5.2 — p-value là gì và không là gì: tuyên bố của ASA và p-hacking"),
  lien: [link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "Conditional probability and independence", "Xác suất có điều kiện và độc lập")],
});
