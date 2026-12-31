import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { thuoc, daySo } from './_hinh.mjs';

export const lesson = bai({
  lead: ["The LabFlow team has two designs for the booking page. The highest-paid person in the room likes the one with a large calendar, while the support team thinks a shorter form will get more people into the lab. You will turn that disagreement into a comparison, read the evidence and decide when an experiment would be the wrong way to settle it.","Đội LabFlow có hai thiết kế cho trang đặt phòng. Người nhận lương cao nhất trong phòng họp thích lịch lớn, còn đội hỗ trợ cho rằng mẫu ngắn sẽ giúp nhiều người đến phòng lab hơn. Bạn sẽ biến bất đồng ấy thành phép so sánh, đọc bằng chứng và nhận ra khi nào thí nghiệm là cách giải quyết thiếu phù hợp."],
  noiDung: [
    h("Whose opinion gets the last word?",
      "Ý kiến của ai quyết định?"),
    p("Imagine that the calendar goes live on Monday and bookings increase by Friday. The same week, a popular workshop starts and people need extra lab time. If you present the increase as a win for the calendar, the workshop has quietly become part of the explanation.",
      "Giả sử lịch mới lên trang vào thứ Hai và đến thứ Sáu số lượt đặt tăng. Cùng tuần ấy, một buổi thực hành đông người bắt đầu khiến mọi người cần thêm giờ dùng phòng. Nếu bạn báo cáo lịch mới đã làm tăng lượt đặt thì buổi thực hành cũng âm thầm góp phần giải thích kết quả."),
    p("A team that routinely follows its <strong>HiPPO</strong>, the highest-paid person’s opinion, may never notice that problem. The person proposing a change often has useful knowledge about the product. The question is how to let that knowledge guide a test while giving an unexpected result a fair hearing.",
      "Đội thường nghe theo <strong>HiPPO</strong>, tức ý kiến của người được trả lương cao nhất (highest-paid person’s opinion), có thể bỏ qua vấn đề ấy. Người đề xuất thay đổi thường hiểu sản phẩm rất rõ. Câu hỏi là làm sao dùng hiểu biết ấy để hướng dẫn phép thử mà vẫn cho kết quả bất ngờ cơ hội được lắng nghe."),
    p("Try dealing twenty cards from a shuffled deck into two piles, with red cards standing for people who already planned to visit. The piles can differ by chance, but the dealer has no way to steer regular visitors toward the preferred design. Repeat the deal and the advantage should switch sides from time to time.",
      "Bạn thử chia hai mươi lá bài đã xáo thành hai chồng, coi lá đỏ là người vốn đã định đến phòng. Hai chồng có thể lệch nhau do may rủi, nhưng người chia không thể dồn khách quen về thiết kế mình thích. Lặp lại nhiều lần, bạn sẽ thấy lợi thế có lúc đổi bên."),
    p("An <strong>A/B test</strong> uses that idea to compare two versions concurrently. The existing version is the control and the proposed version is the treatment. Random assignment gives each eligible visitor a known chance of receiving either one, so the two groups face the same workshop calendar on average.",
      "<strong>Thử nghiệm A/B</strong> (A/B test) dùng ý tưởng đó để so hai phiên bản cùng thời điểm. Phiên bản hiện tại là đối chứng (control), phiên bản đề xuất là phương án thử (treatment). Chia ngẫu nhiên cho mỗi khách đủ điều kiện một xác suất đã biết để nhận từng phiên bản, nên tính trung bình hai nhóm cùng chịu ảnh hưởng của lịch thực hành."),
    soDo(`A[Eligible visitors] --> B[Random assignment]
  B --> C[Existing screen]
  B --> D[New screen]
  C --> E[Compare hours]
  D --> E`,
      `A[Khách đủ điều kiện] --> B[Chia ngẫu nhiên]
  B --> C[Màn hình cũ]
  B --> D[Màn hình mới]
  C --> E[So giờ sử dụng]
  D --> E`),
    h("Why small changes deserve a fair test",
      "Vì sao thay đổi nhỏ cũng đáng được thử?"),
    p("In 2012 a Bing team tried moving part of an ad’s text into the headline where searchers would see it immediately. Kohavi and Thomke reported in Harvard Business Review in 2017 that revenue rose by about 12%. A team that prioritized only ambitious projects could easily have passed over that idea.",
      "Năm 2012, đội Bing thử đưa một phần nội dung quảng cáo lên tiêu đề để người tìm kiếm thấy ngay thông tin ấy. Theo bài kể lại của Kohavi và Thomke trên Harvard Business Review năm 2017, doanh thu tăng khoảng 12%. Nếu đội chỉ ưu tiên những dự án trông lớn lao, họ có thể đã bỏ qua thay đổi nhỏ ấy."),
    p("At LabFlow the team could leave the calendar alone and shorten just the form. If both changed together and room use rose, it would be hard to know which part to keep when visitors complained about the calendar.",
      "Với LabFlow, một cách thử ít tốn công là giữ nguyên lịch và chỉ rút ngắn mẫu đặt phòng. Nếu đổi cả hai cùng lúc rồi thấy giờ sử dụng tăng, bạn sẽ khó biết phần nào đáng giữ khi khách phàn nàn về lịch mới."),
    p("When Douglas Bowman left Google in 2009, he described the company testing 41 shades of blue. To see how luck could produce a winner, imagine comparing forty shades against a reference color. For this calculation alone, suppose the comparisons are independent and all shades work equally well.",
      "Năm 2009, khi rời Google, Douglas Bowman kể chuyện công ty thử 41 sắc xanh để chọn màu. Muốn thấy vì sao một màu có thể thắng nhờ may mắn, thử tưởng tượng bạn lấy một màu làm chuẩn rồi so 40 màu còn lại với nó. Riêng ví dụ tính tay dưới đây giả sử các phép so độc lập và mọi màu đều hiệu quả như nhau."),
    p("Each test has a 95% chance of avoiding a false alarm. For two independent tests that gives 0.95 times 0.95, or 90.25%, for avoiding both. With forty tests the chance of at least one false alarm is 1 − 0.95⁴⁰, one minus the product of forty factors of 0.95, or about 87%. The lesson on multiple testing in Chapter 5 shows how to handle that problem.",
      "Mỗi phép kiểm ở mức 5% có 95% cơ hội tránh báo động giả. Với hai phép độc lập, cơ hội tránh cả hai là 0,95 nhân 0,95, tức 90,25%. Làm tương tự cho 40 phép, xác suất có ít nhất một báo động giả là 1 − 0,95⁴⁰, tức lấy một trừ đi 40 lần nhân thừa số 0,95, được khoảng 87%. Đây là lý do bài kiểm định bội ở Chương 5 bàn cách xử lý nhiều phép so cùng lúc."),
    p('Follow the rise from one test to forty.', 'Dò từ một phép kiểm tới bốn mươi.'),
    hinh({
      x: [0, 42], y: [0, 100], truc: ['Tests', 'Số phép kiểm', 'Risk (%)', 'Rủi ro (%)'],
      ve: [
        { gay: daySo(Array.from({ length: 41 }, (_, n) => 100 * (1 - .95 ** n)), 0) },
        { diem: [[1, 5], [2, 9.75], [40, 100 * (1 - .95 ** 40)]], chu: '87%', mau: 'cam' },
      ],
    },
      'Illustration of at least one false alarm under independent true nulls.', 'Minh hoạ xác suất báo nhầm ít nhất một lần khi các phép kiểm độc lập và mọi H₀ đều đúng.'),
    p('Does the overall risk stay at 5%?', 'Rủi ro chung có còn là 5% không?'),
    h("The booking page gets its turn",
      "Đến lượt trang đặt phòng"),
    p(...link("statistics-data-science", "stats-ds-0-1-cai-dat", "The dataset from lesson 0.1", "Bộ dữ liệu ở bài 0.1").map((ref, i) => ref + " " + ["contains experiment.csv, with one row for each randomized user. The new and old labels identify the screens, and hours_after measures time spent using a room in the following month. The generator adds 0.35 hours for the new screen before rounding and limiting hours to nonnegative values.","có tệp experiment.csv, mỗi hàng là một người được chia ngẫu nhiên. Nhãn new và old xác định màn hình, còn hours_after đo thời gian dùng phòng trong tháng tiếp theo. Bộ sinh cộng 0,35 giờ cho màn hình mới trước khi làm tròn và chặn số giờ âm."][i])),
    chay(`import pandas as pd
from scipy.stats import ttest_ind
d = pd.read_csv("experiment.csv")
g = d.groupby("variant").hours_after
print(g.agg(["size", "mean"]).round(4).to_string())
x, y = g.get_group("new"), g.get_group("old")
print(f"{x.mean()-y.mean():.4f} hours")`,
      `         size    mean
variant\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20
new      3039  8.3346
old      2961  8.0120
0.3226 hours`, 'python'),
    p("The first import reads the table and the second prepares a comparison for later. The next two lines open the file and group the hours by screen. The first print counts the people and displays each mean to four decimal places.",
      "Dòng nạp đầu dùng để đọc bảng, dòng thứ hai chuẩn bị phép so sánh ở phần sau. Hai dòng tiếp theo mở tệp rồi nhóm số giờ theo màn hình. Dòng in đầu đếm người và hiển thị trung bình từng nhóm đến bốn chữ số thập phân."),
    p("The assignment takes the new group first and the old group second. Subtracting the old mean from the new one gives 0.3226 hours, or roughly nineteen minutes per assigned person. A different random deal would give a slightly different answer even with the same underlying improvement.",
      "Phép gán lấy nhóm mới trước và nhóm cũ sau. Lấy trung bình mới trừ cũ được 0,3226 giờ, tức khoảng mười chín phút trên mỗi người được chia nhóm. Một lần chia ngẫu nhiên khác sẽ cho kết quả hơi khác dù mức cải thiện nền vẫn như cũ."),
    p("Why include people who used no time? A screen could help someone get their first booking, and a report restricted to active visitors would remove some of the very people whose behavior changed. The unit of comparison here is everyone offered a screen.",
      "Vì sao tính cả người dùng phòng không giờ? Màn hình có thể giúp ai đó đặt được phòng lần đầu, và báo cáo chỉ tính khách tích cực sẽ bỏ đi một số người vừa thay đổi hành vi. Đơn vị so sánh ở đây là mọi người được cấp một màn hình."),
    loi("A team launches the new form on mobile and keeps the old one on desktop because that makes the code easier to deploy. Differences in visitors and devices now travel together with the screen change. A large sample can estimate that mixed difference very precisely while leaving the design question unanswered.",
      "Có đội đưa mẫu mới lên di động và giữ mẫu cũ trên máy tính vì triển khai như vậy dễ hơn. Khác biệt về khách và thiết bị giờ đi cùng thay đổi màn hình. Mẫu lớn có thể đo rất chính xác chênh lệch hỗn hợp ấy mà vẫn bỏ ngỏ câu hỏi về thiết kế."),
    h("When to put the experiment aside",
      "Khi nào nên gác thí nghiệm?"),
    p("If a booking flow exposes another visitor’s private information, fix the defect for everyone. You can compare safe ways of presenting the corrected screen later. Deliberately leaving a known hazard in one group would make the experiment itself harmful.",
      "Nếu quy trình đặt phòng làm lộ thông tin riêng của khách khác, bạn cần sửa lỗi cho mọi người. Sau đó bạn có thể so các cách an toàn để trình bày màn hình đã sửa. Cố tình giữ nguy cơ đã biết trong một nhóm sẽ khiến chính thí nghiệm gây hại."),
    p("A small lab may have too few visitors to distinguish a useful improvement from ordinary variation. In that case watching several people try to book a room can reveal where they get stuck. That observation can suggest a redesign even though it cannot estimate the population-wide gain precisely.",
      "Một phòng nhỏ có thể quá ít khách để phân biệt mức cải thiện hữu ích với dao động thường ngày. Khi ấy bạn có thể quan sát vài người thử đặt phòng để tìm chỗ họ mắc kẹt. Quan sát đó gợi ý cách thiết kế lại dù chưa ước lượng chính xác mức tăng cho toàn bộ người dùng."),
    p("A shared room also creates a capacity problem. If the new screen helps one visitor take the last slot, another visitor loses it, so the apparent gain for one group may exaggerate the benefit of launching to everyone. You would need a design that respects the shared supply.",
      "Phòng dùng chung còn có giới hạn sức chứa. Nếu màn hình mới giúp một khách lấy suất cuối cùng thì khách khác mất suất ấy, nên lợi ích nhìn thấy ở một nhóm có thể phóng đại lợi ích khi triển khai cho tất cả. Bạn cần thiết kế phép thử có tính đến nguồn cung chung.")
  ],
  may: true,
  phut: 25,
  viec: [
    ["Use the two groups from the example and check whether the apparent improvement has the same direction on desktop and mobile. Record how many users contributed to each comparison.","Dùng hai nhóm trong ví dụ để kiểm tra mức cải thiện có cùng chiều trên máy tính và di động không. Ghi số người góp vào từng phép so sánh."],
    ["Calculate a Welch test for the overall difference, allowing the two groups to have different spreads. Report the test statistic, the probability of a result at least this extreme under equal means and the 95 percent confidence interval.","Tính kiểm định Welch cho chênh lệch chung, cho phép hai nhóm có độ phân tán khác nhau. Báo cáo thống kê kiểm định, xác suất gặp kết quả ít nhất cũng cực đoan như vậy khi hai trung bình bằng nhau và khoảng tin cậy 95%."],
    ["Write a brief reply to the team about the proposed launch. Distinguish the observed gain from the simulated truth and name one issue that remains open.","Viết câu trả lời ngắn về đề xuất triển khai. Phân biệt mức tăng quan sát với sự thật trong mô phỏng rồi nêu một vấn đề còn bỏ ngỏ."]
  ],
  giai: [
    chay(`for device, part in d.groupby("device"):
    a = part.loc[part.variant == "new", "hours_after"]
    b = part.loc[part.variant == "old", "hours_after"]
    print(device, len(a), len(b), round(float(a.mean()-b.mean()), 3))
test = ttest_ind(x, y, equal_var=False)
print(f"{test.statistic:.2f} {test.pvalue:.6f}")
print([round(float(z), 3) for z in test.confidence_interval()])`,
      `desktop 1838 1762 0.407
mobile 1201 1199 0.195
4.18 0.000029
[0.171, 0.474]`, 'python'),
    p("The loop splits the table by device, then selects the hours for each screen within that device. The print shows both counts and the difference in means. Desktop gains about 0.407 hours and mobile gains about 0.195 hours.",
      "Vòng lặp tách bảng theo thiết bị rồi chọn giờ của từng màn hình trong mỗi thiết bị. Dòng in cho biết hai số đếm và chênh lệch trung bình. Máy tính tăng khoảng 0,407 giờ và di động tăng khoảng 0,195 giờ."),
    p("The test uses the original groups and sets equal_var to false. Its statistic measures the observed difference in units of estimated sampling error. The small probability of 0.000029 gives strong evidence against equal means under the test assumptions.",
      "Kiểm định dùng hai nhóm ban đầu và đặt equal_var bằng false. Thống kê đo chênh lệch quan sát theo đơn vị sai số lấy mẫu ước lượng. Xác suất nhỏ 0,000029 cho bằng chứng mạnh chống lại giả thuyết hai trung bình bằng nhau theo các giả định kiểm định."),
    p("The last line rounds the interval endpoints, giving 0.171 to 0.474 hours. The simulated gain of 0.35 lies inside that range. I would tell the team the experiment supports a gain in hours and ask how much of that gain could persist with shared rooms at capacity.",
      "Dòng cuối làm tròn đầu mút khoảng, từ 0,171 đến 0,474 giờ. Mức tăng mô phỏng 0,35 nằm trong khoảng này. Tôi sẽ báo cho đội rằng thí nghiệm ủng hộ mức tăng giờ và hỏi mức tăng ấy còn giữ được bao nhiêu khi các phòng chung kín chỗ."),
    p("Desktop gained 0.407 hours and mobile gained 0.195, a difference of 0.212 hours. A regression interaction term measures whether the effect of switching screens changes with the device. Its 95% interval runs from −0.097 to 0.520 hours and includes zero, with p = 0.18, so the evidence falls short of supporting a desktop-only launch.",
      "Máy tính tăng 0,407 giờ, di động tăng 0,195 giờ, vậy chênh giữa hai mức tăng là 0,212 giờ. Muốn biết khoảng cách ấy có thể do may rủi không, ta dùng số hạng tương tác (interaction), tức phần hồi quy đo xem đổi thiết bị có làm đổi tác động của màn hình không. Khoảng 95% từ −0,097 đến 0,520 giờ chứa số không, với p = 0,18, nên chưa đủ căn cứ để ưu tiên riêng máy tính."),
    p('Find zero between the endpoints.', 'Tìm số không giữa hai đầu mút.'),
    hinh(thuoc([-.2, .6], ['Hours', 'Giờ'], [[['Difference', 'Chênh lệch'], .212, -.097, .520]], 0),
      'Desktop minus mobile gains with a 95% interval.', 'Mức tăng máy tính trừ mức tăng di động và khoảng tin cậy 95%.'),
    p('Either device could have the larger gain.', 'Thiết bị nào cũng có thể tăng nhiều hơn.'),
  ],
  tuKiem: [
    [["Why run both screens during the same week?","Vì sao chạy cả hai màn hình trong cùng tuần?"],["Both groups face the same events and seasonal patterns. That makes it harder for a workshop to masquerade as a design effect.","Hai nhóm cùng gặp các sự kiện và nhịp mùa vụ giống nhau. Nhờ vậy buổi thực hành khó bị nhầm thành tác động của thiết kế."]],
    [["Does random assignment guarantee equal group sizes?","Chia ngẫu nhiên có bảo đảm hai nhóm bằng nhau không?"],["A fair coin can give more heads than tails in a particular run. Random assignment balances groups on average, and you can check whether an imbalance is unusually large.","Đồng xu cân bằng vẫn có thể cho nhiều mặt ngửa hơn trong một lần tung nhiều lượt. Chia ngẫu nhiên cân bằng nhóm về trung bình, còn bạn có thể kiểm xem mức lệch có lớn bất thường không."]],
    [["Can a click increase settle the redesign question?","Lượt nhấp tăng có đủ để quyết định thiết kế lại không?"],["A click can signal curiosity or confusion. The team needs an outcome that reflects the goal of helping people use the lab.","Lượt nhấp có thể thể hiện tò mò hoặc bối rối. Đội cần kết quả phản ánh mục tiêu giúp khách sử dụng phòng."]],
    [["What does the small probability in the test describe?","Xác suất nhỏ trong kiểm định mô tả điều gì?"],["It describes how unusual the observed difference would be under equal means and the test assumptions. A probability that the redesign works would require a different calculation.","Nó mô tả chênh lệch quan sát hiếm đến đâu khi hai trung bình bằng nhau và các giả định kiểm định đúng. Muốn có xác suất thiết kế lại hiệu quả thì cần phép tính khác."]]
  ],
  phongVan: [
    [["How would you challenge a senior leader’s favorite design?","Bạn phản biện thiết kế lãnh đạo thích thế nào?"],["“I would ask what outcome they expect to improve and what result would change their mind. Then we can agree on a fair comparison before either of us knows which screen wins.”","“Em sẽ hỏi họ kỳ vọng kết quả nào cải thiện và điều gì khiến họ đổi ý. Sau đó cả hai bên có thể thống nhất phép so sánh công bằng trước khi biết màn hình nào thắng.”"]],
    [["Would you test every visual change?","Bạn có thử mọi thay đổi hình ảnh không?"],["“I would first check whether the change can affect a meaningful decision and whether we have enough visitors to learn from it. For a readability problem I might start with direct usability work and enforce the accessibility requirement for everyone.”","“Em sẽ kiểm xem thay đổi có ảnh hưởng đến quyết định quan trọng không và mình có đủ khách để học được gì từ đó không. Với vấn đề dễ đọc, em có thể bắt đầu bằng quan sát người dùng và áp dụng yêu cầu tiếp cận cho mọi người.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-8-2-thiet-ke', "8.2 — Designing an experiment: hypothesis, unit of randomization, metrics and guardrails", "8.2 — Thiết kế thí nghiệm: giả thuyết, đơn vị ngẫu nhiên hoá, chỉ số và chỉ số hàng rào"),
  lien: [
    link("statistics-data-science", "stats-ds-5-5-kiem-dinh-boi", "Multiple testing", "Kiểm định bội"),
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas"),
    link("machine-learning", "ml-2-3-tuong-quan", "Correlation and causation", "Tương quan và nhân quả")
  ],
});
