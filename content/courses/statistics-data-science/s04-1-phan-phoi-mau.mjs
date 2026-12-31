import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team can afford to check the booking history of fifty users by hand. One analyst gets an average near eight hours and another gets nine. Before asking either person to redo the work, you can use the full teaching file to find out how often a difference that large arises from the choice of names alone.",
      "Nhóm LabFlow có đủ thời gian đối chiếu lịch đặt phòng của năm mươi người bằng tay. Một bạn tính ra trung bình gần tám giờ, bạn kia ra chín giờ. Trước khi nhờ hai bạn làm lại, bạn có thể dùng tệp đầy đủ trong phòng lab để xem chỉ riêng chuyện chọn tên đã khiến kết quả lệch đến thế thường xuyên tới đâu."],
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
    p("The generator starts from a fixed seed so a colleague can reproduce your run. Each call to choice picks fifty distinct positions because replace is false, and the next call gets the full array again. The loop stores one mean per draw, so the first two entries in the result stand for two complete audits that might even share some names.",
      "Bộ sinh số bắt đầu từ một hạt giống cố định để đồng nghiệp chạy lại được kết quả của bạn. Mỗi lần gọi choice chọn năm mươi vị trí khác nhau vì replace là false, rồi lần gọi tiếp theo lại có cả mảng để rút. Vòng lặp lưu một trung bình mỗi lần, nên hai phần tử đầu đại diện cho hai đợt kiểm tra trọn vẹn, có thể trùng vài tên."),
    p("The reshape operation puts consecutive results next to each other in pairs. Taking the absolute difference lets us count a disagreement in either direction, and averaging the resulting true or false values gives the fraction of pairs that meet the cutoff. That fraction answers a question about two audits, while the standard deviation on the second line describes how much a single audit typically varies around the center.",
      "Phép reshape đặt hai kết quả liên tiếp cạnh nhau thành từng cặp. Lấy trị tuyệt đối của hiệu giúp đếm chênh lệch theo cả hai chiều, rồi lấy trung bình các giá trị đúng sai cho ra tỷ lệ cặp đạt ngưỡng. Tỷ lệ ấy trả lời câu hỏi về hai đợt kiểm tra, còn độ lệch chuẩn ở dòng thứ hai cho biết một đợt thường dao động quanh tâm bao nhiêu."),
    h("Why the average has a distribution",
      "Vì sao trung bình cũng có phân phối?"),
    p("Think of a single draw before you open the slips. You could get several heavy users together, or you could get mostly people who booked once. The average is a random variable because it assigns a number to every possible draw, and the drawing procedure gives each possible result a probability.",
      "Bạn thử nghĩ về một lần rút khi còn chưa mở các lá thăm. Có thể bạn gặp một nhóm dùng phòng rất nhiều, cũng có thể phần lớn chỉ đặt một lần. Trung bình là biến ngẫu nhiên vì nó gán một con số cho mỗi mẫu có thể rút, còn cách rút quyết định xác suất của từng kết quả."),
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
    p("The first line reads a column of zeros and ones, so its mean is the fraction of ones. Multiplying by one hundred puts the estimates and the reference value on the same scale, and the last comparison counts both undershoots and overshoots. The larger audit buys a much tighter spread, although it costs four times as many checks.",
      "Dòng đầu đọc cột gồm số không và số một nên trung bình chính là tỷ lệ số một. Nhân một trăm đưa ước lượng và mốc về cùng thang đo, còn phép so sánh cuối đếm cả những lần ước lượng cao quá lẫn thấp quá. Đợt kiểm tra lớn cho kết quả tập trung hơn nhiều dù phải kiểm tra số tên gấp bốn lần."),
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
