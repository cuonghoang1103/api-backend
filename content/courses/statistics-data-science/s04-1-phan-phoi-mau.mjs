import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["Two LabFlow analysts each check the booking records of fifty people. One reports an average of nearly eight hours, the other nine, and the team is about to redo every sum. Before anyone starts, could picking different names account for a whole hour of difference? With the full teaching file you can find out.",
      "Hai bạn trong nhóm LabFlow cùng kiểm tra lịch đặt phòng của 50 người. Một bạn báo trung bình gần 8 giờ, bạn kia ra 9 giờ, thế là cả nhóm định ngồi dò lại từng phép cộng. Khoan đã, nếu hai bạn rút hai danh sách khác nhau thì chỉ riêng việc chọn tên có đủ làm lệch đến một giờ không? Bài này cho bạn cách thử ngay trên tệp đầy đủ."],
  noiDung: [
    h("Which number stays put?",
      "Con số nào đứng yên?"),
    p("Suppose you want to know how long the people on a particular roster used the rooms last month. If you could check every name on that list, you would have a population mean, a number describing the entire group you care about. Here we can actually do that, because the dataset from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " includes the whole roster of 6,000 people.",
      "Bạn muốn biết trung bình mỗi người trong danh sách dùng phòng bao lâu vào tháng trước. Nếu kiểm tra hết mọi tên, bạn sẽ có trung bình tổng thể, con số mô tả cả nhóm mình quan tâm. Trong bài này bạn làm được điều đó vì bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " có đủ danh sách 6.000 người."),
    p("In the real audit you see just fifty names, and the mean of those fifty values is a sample statistic. Imagine putting the names back into a hat and letting a colleague draw another fifty. Each person still has exactly the same number of hours on record, yet the new mean can change because different people made it into the sample.",
      "Khi kiểm tra thực tế bạn chỉ thấy năm mươi cái tên, còn trung bình của năm mươi giá trị ấy là một thống kê mẫu (sample statistic). Bạn tưởng tượng mình bỏ lại các lá thăm vào hộp rồi để đồng nghiệp rút năm mươi lá khác. Số giờ của từng người vẫn y nguyên trong sổ, nhưng trung bình mới có thể đổi vì lần này mẫu gồm những người khác."),
    p("The interesting question is what a long list of those means would look like. A histogram of the original hours would give each person a vote, while a histogram of the means gives each audit a vote. We can build the second list by making the computer run the audit repeatedly, with exactly the same instructions every time.",
      "Điều thú vị là một danh sách dài các số trung bình ấy sẽ trông ra sao. Biểu đồ tần số của số giờ gốc đếm mỗi người một lần, còn biểu đồ của các trung bình đếm mỗi đợt kiểm tra một lần. Bạn dựng danh sách thứ hai bằng cách cho máy lặp lại việc kiểm tra, lần nào cũng theo đúng một bộ hướng dẫn."),
    soDo("A[Fixed roster] --> B[Draw fifty names]; B --> C[Save the mean]; C --> D[Compare audits]",
      "A[Danh sách cố định] --> B[Rút năm mươi tên]; B --> C[Lưu trung bình]; C --> D[So các đợt kiểm tra]"),
    h("Let the computer draw the names",
      "Để máy rút thăm"),
    p("Use the hours recorded before the interface experiment so that the two designs play no role in the comparison. The first line of output will give you the reference mean and the spread of individual hours. The second line will describe the audits, and the last line will count how often two independently drawn lists disagree by at least an hour.",
      "Bạn dùng số giờ ghi trước thí nghiệm giao diện để hai thiết kế khỏi ảnh hưởng tới phép so sánh. Dòng kết quả đầu cho biết trung bình làm mốc và độ phân tán số giờ của từng người. Dòng thứ hai mô tả các đợt kiểm tra, còn dòng cuối đếm số lần hai danh sách rút độc lập cho kết quả cách nhau ít nhất một giờ."),
    chay(`import numpy as np
import pandas as pd

hours = pd.read_csv("experiment.csv").hours_before.to_numpy()
rng = np.random.default_rng(41)
means = np.array([rng.choice(hours, 50, replace=False).mean()
                  for _ in range(6000)])
pairs = means.reshape(-1, 2)
gap = np.abs(pairs[:, 0] - pairs[:, 1])
print("people", hours.mean().round(3), hours.std().round(3))
print("audits", means.mean().round(3), means.std().round(3))
print("gap >= 1", (gap >= 1).mean().round(3))`,
`people 7.943 2.987
audits 7.944 0.419
gap >= 1 0.093`, 'python'),
    p("The file reader puts one person’s hours before the redesign into each slot of <code>hours</code>. Start the generator once with seed 41 so a colleague can reproduce the draws. Within a call to <code>choice</code>, <code>replace=False</code> keeps the same person from appearing twice, but the next audit starts with all 6,000 names again. This leaves <code>means</code> with one number for each of 6,000 audits. Scan the spread of individual hours.",
      "Dòng đọc tệp lấy số giờ trước khi đổi giao diện, mỗi người một ô trong mảng <code>hours</code>. Để đồng nghiệp rút đúng những lá thăm như mình, ta khởi động bộ sinh số một lần với hạt giống 41. Mỗi lần gọi <code>choice</code>, tuỳ chọn <code>replace=False</code> ngăn một người lọt vào cùng danh sách hai lần, nhưng sang đợt tiếp theo thì cả 6.000 tên lại có mặt. Cứ thế, <code>means</code> giữ lại 6.000 số trung bình, mỗi số ứng với một đợt kiểm tra. Nhìn độ trải của số giờ từng người."),
    hinh({ x: [0, 20], y: [0, 483.0], truc: ["Hours", "Giờ", "People", "Người"], ve: [
      { cot: [
        [0.25, 47], [0.75, 17], [1.25, 32], [1.75, 48], [2.25, 56], [2.75, 100],
        [3.25, 121], [3.75, 128], [4.25, 186], [4.75, 220], [5.25, 248], [5.75, 310],
        [6.25, 346], [6.75, 350], [7.25, 402], [7.75, 415], [8.25, 351], [8.75, 420],
        [9.25, 372], [9.75, 319], [10.25, 293], [10.75, 260], [11.25, 215], [11.75, 198],
        [12.25, 143], [12.75, 118], [13.25, 94], [13.75, 63], [14.25, 45], [14.75, 31],
        [15.25, 18], [15.75, 16], [16.25, 6], [16.75, 6], [17.25, 5], [17.75, 1],
        [18.25, 0], [18.75, 0], [19.25, 0], [19.75, 0],
      ], be: 0.5, mau: "xanh" }
    ] },
      "6,000 people before the experiment.", "6.000 người trước thí nghiệm."),
    p("How far do the tails reach?", "Hai đuôi vươn xa đến đâu?"),
    p("To compare two audits at a time, <code>reshape</code> makes 3,000 pairs. Eight hours followed by nine gives a difference of minus one, while reversing the order gives plus one. Taking the absolute value with <code>abs</code> lets the last line count both cases, giving roughly nine disagreements of at least an hour per hundred pairs.",
      "Giờ mình cần hai đợt để so, nên <code>reshape</code> xếp các số thành 3.000 cặp. Nếu lần đầu ra 8 giờ, lần sau ra 9 giờ thì hiệu là âm một, nhưng đổi thứ tự lại thành dương một. Lấy trị tuyệt đối bằng <code>abs</code> giúp cả hai trường hợp đều được tính vào dòng cuối, nơi cứ 100 cặp có khoảng 9 cặp lệch ít nhất một giờ."),
    p("What do the first two lines add? On the <code>people</code> line the average is 7.943 hours and the standard deviation of 2.987 hours shows considerable variation from person to person. On the <code>audits</code> line the average is almost unchanged, but the standard deviation falls to 0.419 hours because each entry now averages fifty people. Keep the same horizontal scale.",
      "Vậy hai dòng đầu in ra để làm gì? Dòng <code>people</code> cho biết từng người dùng phòng trung bình 7,943 giờ, với độ lệch chuẩn 2,987 giờ, tức số giờ giữa người với người khá khác nhau. Sang dòng <code>audits</code>, trung bình vẫn gần như thế nhưng độ lệch chuẩn chỉ còn 0,419 giờ, vì mỗi lần ta đã gộp số giờ của 50 người lại. Giữ nguyên thang ngang để so."),
    hinh({ x: [0, 20], y: [0, 2753.1], truc: ["Mean hours", "Giờ trung bình", "Audits", "Đợt kiểm tra"], ve: [
      { cot: [
        [0.25, 0], [0.75, 0], [1.25, 0], [1.75, 0], [2.25, 0], [2.75, 0],
        [3.25, 0], [3.75, 0], [4.25, 0], [4.75, 0], [5.25, 0], [5.75, 0],
        [6.25, 1], [6.75, 77], [7.25, 816], [7.75, 2394], [8.25, 2162], [8.75, 523],
        [9.25, 26], [9.75, 1], [10.25, 0], [10.75, 0], [11.25, 0], [11.75, 0],
        [12.25, 0], [12.75, 0], [13.25, 0], [13.75, 0], [14.25, 0], [14.75, 0],
        [15.25, 0], [15.75, 0], [16.25, 0], [16.75, 0], [17.25, 0], [17.75, 0],
        [18.25, 0], [18.75, 0], [19.25, 0], [19.75, 0],
      ], be: 0.5, mau: "xanh" }
    ] },
      "6,000 means of fifty people each.", "6.000 trung bình, mỗi lần năm mươi người."),
    p("What changed more, centre or spread?", "Tâm hay độ trải đổi nhiều hơn?"),
    h("Why the average has a distribution",
      "Vì sao trung bình cũng có phân phối?"),
    p("Before you open the slips, you might have drawn a crowd of regulars or mostly people who booked once. Each possible list gives you a mean, and the sampling rule determines how likely each result is. That makes the sample mean a random variable.",
      "Trước khi mở các lá thăm, bạn chưa biết mình rút trúng toàn khách quen hay phần lớn là người chỉ ghé một lần. Với mỗi danh sách có thể rút, ta tính ra một số trung bình, và chính cách rút quyết định cơ hội gặp từng con số. Vì vậy ta gọi trung bình mẫu là biến ngẫu nhiên (random variable)."),
    p("The distribution of that number across all possible draws is called its sampling distribution. Our simulation visits only a tiny share of the possible lists, so it approximates the distribution with a collection of examples. The probability lesson on " + link("math-for-ml", "math-ml-8-4-bien-ngau-nhien", "Random variables, expectation and variance", "Biến ngẫu nhiên, kỳ vọng và phương sai")[0] + " shows how to calculate expectations from those probabilities when the possible outcomes are few enough to list.",
      "Phân phối của con số ấy qua mọi lần rút có thể xảy ra gọi là phân phối mẫu của thống kê (sampling distribution). Mô phỏng chỉ ghé qua một phần rất nhỏ các danh sách có thể chọn, nên ta dùng tập ví dụ này để xấp xỉ phân phối. Bài " + link("math-for-ml", "math-ml-8-4-bien-ngau-nhien", "Random variables, expectation and variance", "Biến ngẫu nhiên, kỳ vọng và phương sai")[1] + " chỉ cách tính kỳ vọng từ các xác suất khi số kết quả đủ ít để liệt kê."),
    p("For a tiny rehearsal, put three slips marked two, four and nine hours in the hat. A draw of two distinct slips gives averages of three, five and a half, or six and a half hours, each equally likely. Their average is five hours, exactly the mean of the three people, even though no audit of two people can return that exact answer.",
      "Bạn thử thu nhỏ bài toán bằng ba lá thăm ghi hai, bốn và chín giờ. Rút hai lá khác nhau cho trung bình ba, năm rưỡi hoặc sáu tiếng rưỡi với cơ hội ngang nhau. Trung bình của ba kết quả là năm giờ, đúng bằng trung bình của ba người, dù chẳng đợt kiểm tra hai người nào trả về đúng con số đó."),
    h("What would you write in the audit log?",
      "Ghi gì vào nhật ký kiểm tra?"),
    p("The two analysts have a useful way to settle their disagreement without declaring either calculation correct. They can compare the identifiers in their samples, verify the hours for the names they share and check that both used the same month. If the common names have different totals, the sampling simulation can wait while they investigate the join that produced the audit file.",
      "Hai bạn có cách kiểm tra chênh lệch mà chưa cần kết luận ai tính đúng. Họ đối chiếu mã người dùng, kiểm tra số giờ của những tên chung và xác nhận cả hai lấy cùng tháng. Nếu cùng tên lại ra tổng khác nhau thì tạm gác mô phỏng để xem lại phép nối tạo tệp kiểm tra."),
    p("Suppose the totals match and the two samples were drawn independently. In the run above, roughly nine pairs in every hundred differ by at least an hour, which makes the original disagreement quite plausible under the audit plan. It would be a different question if the second analyst had deliberately checked only people missing from the first list, since that rule changes the way the two estimates move together.",
      "Giả sử các tổng khớp và hai mẫu được rút độc lập. Trong lượt chạy trên, cứ trăm cặp có khoảng chín cặp lệch ít nhất một giờ, nên chênh lệch ban đầu khá dễ hiểu theo kế hoạch kiểm tra. Nếu bạn thứ hai cố tình chỉ kiểm tra những người vắng trong danh sách đầu thì câu hỏi đã khác vì quy tắc ấy làm thay đổi cách hai ước lượng cùng dao động."),
    p("There is one more detail worth recording alongside the result. The roster covers people in the experiment, and the average refers to their hours in a specific month. If the manager wants the figure for everybody who might use the rooms next year, the first thing to discuss is how that future group could differ from the people we drew today.",
      "Bạn còn cần ghi rõ danh sách gồm những người trong thí nghiệm và trung bình tính cho một tháng cụ thể. Nếu quản lý muốn biết số giờ của mọi người có thể dùng phòng năm tới, trước hết cả nhóm cần bàn xem những người ấy có thể khác nhóm hôm nay ở đâu."),
    loi("An analyst keeps only the first fifty rows because the file has thousands of records and looks well mixed. If the export is sorted by activity, those rows could all be heavy users, and repeated draws from that shortcut would give a misleading impression of precision. Check the selection rule before interpreting the spread.",
      "Có bạn giữ năm mươi dòng đầu vì thấy tệp dài hàng nghìn dòng và có vẻ đã trộn đều. Nếu bản xuất xếp theo mức sử dụng, cả năm mươi người có thể đều dùng phòng nhiều, khiến việc rút đi rút lại từ nhóm ấy tạo cảm giác chính xác giả. Bạn kiểm tra cách chọn trước khi đọc độ phân tán."),
  ],
  may: true, phut: 30,
  viec: [
    ["A colleague wants the share of users who booked again. Write down what a single observation means, then predict how the spread of the estimated share will change when you check four times as many names.",
      "Đồng nghiệp muốn biết tỷ lệ người đặt lại. Bạn ghi ý nghĩa của một quan sát rồi dự đoán độ phân tán của tỷ lệ ước lượng sẽ đổi thế nào khi kiểm tra số tên gấp bốn lần."],
    ["Use the dataset from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " to simulate three thousand audits at each size. Save the proportions, print their mean and standard deviation in percentage points, and compare both with the full roster.",
      "Dùng bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " để mô phỏng ba nghìn đợt kiểm tra với mỗi cỡ mẫu. Bạn lưu các tỷ lệ, in trung bình và độ lệch chuẩn theo điểm phần trăm rồi đối chiếu với danh sách đầy đủ."],
    ["Choose an acceptable error of five percentage points and count the fraction of audits outside it. Write a short message explaining which option you would pay for if checking a name takes the same time for everyone.",
      "Chọn mức sai số chấp nhận được là năm điểm phần trăm rồi đếm tỷ lệ đợt kiểm tra vượt mức ấy. Bạn viết một tin nhắn ngắn giải thích mình sẽ chọn phương án nào nếu kiểm tra ai cũng mất chừng ấy thời gian."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd

booked = pd.read_csv("experiment.csv").booked_again.to_numpy()
target = 100 * booked.mean()
print("roster", round(target, 2))
rng = np.random.default_rng(42)
for n in (50, 200):
    rates = np.array([100 * rng.choice(booked, n, replace=False).mean()
                      for _ in range(3000)])
    outside = np.abs(rates - target) > 5
    print(n, round(rates.mean(), 2), round(rates.std(), 2),
          round(outside.mean(), 3))`,
`roster 22.02
50 22.15 5.85 0.394
200 22.06 2.92 0.087`, 'python'),
    p("The <code>booked_again</code> column records a one for a repeat booking and a zero otherwise. If two of four people return, the column sums to two, and dividing by four and multiplying by 100 gives 50%. That is how <code>target</code> gets the full roster’s 22.02%. For each size the generator draws 3,000 samples, and <code>outside</code> flags misses of more than five points in either direction. The three figures after the sample size give the average, the standard deviation and the fraction of misses.",
      "Cột <code>booked_again</code> ghi một nếu người đó đặt lại, còn không thì ghi số không. Chẳng hạn bốn người có hai người đặt lại thì cộng cột được hai, chia bốn rồi nhân 100 là 50%, nên dòng tính <code>target</code> cho ta mốc 22,02% của cả danh sách. Với mỗi cỡ mẫu, máy rút 3.000 lần rồi đánh dấu <code>outside</code> nếu tỷ lệ lệch quá năm điểm về bất kỳ phía nào. Ba số in sau cỡ mẫu lần lượt là trung bình, độ lệch chuẩn và phần số lần vượt ngưỡng."),
    p("If a miss of more than five points would change the decision, I would pay for the 200-name audit. It takes four times the work, but the chance of such a miss falls from 39.4% to 8.7%. If the team only needs to know whether roughly one person in five returns, I would ask whether the extra time is worth it.",
      "Nếu lệch quá năm điểm là đủ làm nhóm đổi quyết định, mình sẽ trả tiền kiểm 200 tên. Tuy phải kiểm tra gấp bốn lần, khả năng lệch quá mức ấy giảm từ 39,4% xuống 8,7%. Còn nếu chỉ cần biết sơ bộ cứ năm người có khoảng một người đặt lại thì mình sẽ hỏi lại xem có đáng mất thêm thời gian không."),
  ],
  tuKiem: [
    [["What is random here?","Ở đây cái gì ngẫu nhiên?"], ["The list of selected names changes with the draw. The full roster and its mean stay fixed throughout the simulation.","Danh sách người được chọn thay đổi theo lần rút. Tổng thể và trung bình của nó giữ nguyên suốt mô phỏng."]],
    [["Why can a name appear twice across audits?","Vì sao một tên có thể xuất hiện ở hai đợt?"], ["Each audit starts with the whole roster again. The restriction on repeats applies within a single draw.","Mỗi đợt lại bắt đầu từ danh sách đầy đủ. Quy tắc cấm lặp chỉ áp dụng trong một lần rút."]],
    [["Would a census have a spread?","Điều tra toàn bộ có độ phân tán không?"], ["Individual hours still vary across people. The mean of the fixed roster has zero sampling spread because every draw includes everybody.","Số giờ từng người vẫn khác nhau. Trung bình của danh sách cố định có độ phân tán do lấy mẫu bằng không vì lần nào cũng chọn đủ người."]],
    [["Why might two seeds give slightly different fractions?","Vì sao hai hạt giống cho tỷ lệ hơi khác nhau?"], ["Each run explores a different set of possible audits. More repetitions generally reduce that simulation noise.","Mỗi lượt chạy khảo sát một tập đợt kiểm tra khác nhau. Tăng số lần lặp thường làm giảm nhiễu mô phỏng này."]],
  ],
  phongVan: [
    [["How would you explain the disagreement to a manager?","Bạn giải thích chênh lệch cho quản lý thế nào?"], ["“I’d first check that both analysts used the same roster and month. Then I’d show how often two random samples that size differ by an hour under our audit procedure.”","“Em sẽ kiểm tra hai bạn có dùng cùng danh sách và cùng tháng không. Sau đó em cho xem hai mẫu ngẫu nhiên cỡ ấy thường lệch một giờ đến đâu theo quy trình kiểm tra của mình.”"]],
    [["Can you simulate this with just one small sample?","Chỉ có một mẫu nhỏ thì mô phỏng được không?"], ["“I can resample the observed people to approximate the uncertainty, provided they represent the target group reasonably well. I’d flag any group that the original sampling method left out.”","“Em có thể lấy mẫu lại từ những người đã quan sát để ước lượng độ bất định nếu họ đại diện khá tốt cho nhóm cần tìm hiểu. Em sẽ ghi rõ nhóm nào bị cách lấy mẫu ban đầu bỏ sót.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-4-2-clt", "4.2 — The central limit theorem and the standard error", "4.2 — Định lý giới hạn trung tâm và sai số chuẩn"),
  lien: [link("math-for-ml", "math-ml-8-4-bien-ngau-nhien", "Random variables, expectation and variance", "Biến ngẫu nhiên, kỳ vọng và phương sai")],
});
