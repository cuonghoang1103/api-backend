import { bai, hinh, p, h, loi, soDo, chay, link } from './_chung.mjs';
import { cotSo, thuoc } from './_hinh.mjs';

export const lesson = bai({
  lead: ["A designer wants to ship the shorter booking form if it gets more clicks. The room manager wants more hours of actual use, and support wants fewer failed reservations. You have a meeting before the first visitor arrives to agree on a decision rule. You will turn those competing requests into a test plan, calculate the audience it needs and review the resulting evidence.","Nhà thiết kế muốn triển khai mẫu đặt phòng ngắn nếu nó tăng lượt nhấp. Quản lý phòng muốn tăng giờ sử dụng thật, còn đội hỗ trợ muốn giảm số lần đặt thất bại. Bạn có một buổi họp trước khi khách đầu tiên đến để thống nhất quy tắc quyết định. Bạn sẽ biến các yêu cầu ấy thành kế hoạch thử, tính số người cần và xem xét bằng chứng thu được."],
  noiDung: [
    h("Choose the outcome that makes a launch worthwhile",
      "Chọn kết quả khiến việc triển khai đáng công"),
    p("Imagine a visitor opening the new form three times because the confirmation button keeps freezing. The old form works on the first attempt. If you count clicks as success, the broken form wins by a factor of three.",
      "Bạn hình dung một khách mở mẫu mới ba lần vì nút xác nhận cứ bị treo. Mẫu cũ hoạt động ngay lần đầu. Nếu tính lượt nhấp là thành công, mẫu lỗi thắng gấp ba."),
    p("Ask the room manager what a good month looks like. Suppose the goal is to get more use from rooms that currently sit empty. Average hours of actual use per eligible person in the next thirty days gives the team a concrete outcome that includes people who never manage to book.",
      "Bạn hỏi quản lý phòng một tháng tốt trông thế nào. Giả sử mục tiêu là tận dụng thêm các phòng đang trống. Số giờ sử dụng thực tế trung bình trên mỗi người đủ điều kiện trong ba mươi ngày tới cho đội một kết quả cụ thể, tính cả người chưa đặt được phòng."),
    p("The <strong>overall evaluation criterion</strong> (OEC) is the measure you agree to use for judging the change. It can combine several outcomes if the tradeoffs are clear. Here we choose one measure and write the hypothesis in advance.",
      "<strong>Tiêu chí đánh giá tổng thể</strong> (overall evaluation criterion, OEC) là thước đo cả đội thống nhất dùng để đánh giá thay đổi. Nó có thể kết hợp nhiều kết quả nếu cách đánh đổi đã rõ. Ở đây ta chọn một thước đo rồi viết trước giả thuyết."),
    soDo(`A[Eligible account] --> B[Assign one screen]
  B --> C[Observe thirty days]
  C --> D[Compare hours]
  C --> E[Check safety limits]`,
      `A[Tài khoản đủ điều kiện] --> B[Chia một màn hình]
  B --> C[Theo dõi ba mươi ngày]
  C --> D[So giờ sử dụng]
  C --> E[Kiểm giới hạn an toàn]`),
    p("The working hypothesis is that the shorter form reduces abandoned reservations and increases average room use. The <strong>null hypothesis</strong> says that the two population means are equal. We will test in both directions because a loss of hours would also matter.",
      "Giả thuyết làm việc là mẫu ngắn giảm số lượt đặt bỏ dở và tăng giờ dùng phòng trung bình. <strong>Giả thuyết không</strong> (null hypothesis) cho rằng hai trung bình tổng thể bằng nhau. Ta kiểm định cả hai chiều vì giảm giờ cũng là điều đáng quan tâm."),
    p("A useful gain for the team is 0.35 hours, or twenty-one minutes per person. That number comes from a product judgement about the effort involved. The experiment must be able to detect a difference of that size often enough to be worth running.",
      "Mức tăng hữu ích cho đội là 0,35 giờ, tức hai mươi mốt phút mỗi người. Con số này đến từ đánh giá của đội về công sức cần bỏ ra. Thí nghiệm cần phát hiện được khác biệt cỡ ấy đủ thường xuyên để đáng chạy."),
    h("Who gets assigned?",
      "Chia nhóm cho ai?"),
    p("Suppose one visitor tries the form on a phone at breakfast and finishes the booking on a laptop that evening. A coin toss for every visit could show two versions to the same person. The time spent in the lab would then belong to a person who had seen both designs.",
      "Giả sử một khách thử mẫu trên điện thoại lúc ăn sáng rồi hoàn tất đặt phòng trên máy tính vào buổi tối. Tung đồng xu cho từng lần ghé có thể khiến cùng người ấy thấy hai phiên bản. Số giờ trong phòng khi đó thuộc về một người đã xem cả hai thiết kế."),
    p("The <strong>unit of randomization</strong> is the entity that gets one assignment. Use an account here and keep its assignment across devices. A session can work for a short, self-contained interaction if earlier visits have no lasting influence and the analysis accounts for repeated visitors.",
      "<strong>Đơn vị ngẫu nhiên hoá</strong> (unit of randomization) là đối tượng nhận một lần chia nhóm. Ở đây bạn dùng tài khoản và giữ nhóm qua các thiết bị. Phiên truy cập có thể phù hợp với thao tác ngắn, độc lập nếu lần ghé trước không để lại ảnh hưởng và phân tích có tính đến khách quay lại."),
    p("If a team of people books a room together, you may need to assign the whole team. Ten people in one team often act more alike than ten people drawn independently. Counting each member as an independent experiment would exaggerate the amount of information.",
      "Nếu cả đội cùng đặt phòng, bạn có thể cần chia nhóm cho nguyên đội. Mười người cùng đội thường hành động giống nhau hơn mười người được chọn độc lập. Coi mỗi thành viên như một thí nghiệm độc lập sẽ phóng đại lượng thông tin."),
    h("What could make a win unacceptable?",
      "Điều gì khiến một chiến thắng khó chấp nhận?"),
    p("Suppose the new form increases hours but makes the slowest requests take twice as long. A <strong>guardrail metric</strong> tracks a cost that can block a launch even when the main measure improves. Decide how much deterioration is acceptable before looking at results.",
      "Giả sử mẫu mới tăng giờ nhưng làm các yêu cầu chậm nhất mất gấp đôi thời gian. <strong>Chỉ số hàng rào</strong> (guardrail metric) theo dõi một cái giá có thể ngăn triển khai ngay cả khi chỉ số chính cải thiện. Bạn cần quyết định mức xấu đi chấp nhận được trước khi xem kết quả."),
    p("For example, agree to investigate if the time below which 95 percent of requests finish rises by more than 200 milliseconds. Track failed reservations per attempt and subscription cancellations per assigned account separately. These are proposed limits and definitions for a plan, so the team still needs to choose tolerances for the last two measures.",
      "Chẳng hạn, đội thống nhất điều tra nếu mốc thời gian mà 95% yêu cầu hoàn tất trước đó tăng hơn 200 mili giây. Bạn theo dõi riêng số lượt đặt thất bại trên mỗi lần thử và số lượt huỷ đăng ký trên mỗi tài khoản được chia nhóm. Đây là đề xuất cho kế hoạch, đội vẫn cần chọn mức chịu đựng cho hai chỉ số cuối."),
    p("Suppose the team can tolerate one extra failed reservation per hundred attempts. Even if the estimate is half a failure, an upper confidence bound of two leaves an unacceptable increase plausible. Checking whether that upper bound falls below the chosen margin is a <strong>non-inferiority test</strong>, which may need its own sample size calculation when failures are rare.",
      "Giả sử đội chịu được thêm tối đa một lượt đặt lỗi trên mỗi trăm lần thử. Nếu ước lượng tăng nửa lượt nhưng đầu trên của khoảng tin cậy lên tới hai lượt, đội vẫn chưa loại được mức thiệt hại quá giới hạn. Phép kiểm xem đầu trên có nằm dưới biên đã chọn không gọi là <strong>kiểm định không thua kém</strong> (non-inferiority test), và bạn cần tính riêng cỡ mẫu cho lỗi nếu lỗi hiếm."),
    h("How many accounts do we need?",
      "Cần bao nhiêu tài khoản?"),
    p("Imagine running a hundred trials where the true gain is twenty-one minutes. If eighty trials detect a difference, the procedure has about eighty percent <strong>power</strong> at that gain. Under equal means we also want the chance of a false alarm to stay near five percent, the significance level called alpha.",
      "Bạn hình dung chạy một trăm đợt thử khi mức tăng thật là hai mươi mốt phút. Nếu tám mươi đợt phát hiện khác biệt thì quy trình có <strong>lực kiểm định</strong> (power) khoảng tám mươi phần trăm ở mức tăng ấy. Khi hai trung bình bằng nhau, ta còn muốn khả năng báo động giả gần năm phần trăm, tức mức ý nghĩa gọi là alpha."),
    p("The <strong>minimum detectable effect</strong> (MDE) is the difference the plan is designed to detect at the chosen power and significance level. Smaller effects can still be detected occasionally. A larger sample makes smaller improvements easier to distinguish from noise.",
      "<strong>Hiệu ứng tối thiểu có thể phát hiện</strong> (minimum detectable effect, MDE) là khác biệt mà kế hoạch nhắm tới với lực kiểm định và mức ý nghĩa đã chọn. Những hiệu ứng nhỏ hơn vẫn có thể được phát hiện đôi khi. Mẫu lớn khiến cải thiện nhỏ dễ phân biệt với nhiễu hơn."),
    p("Assume previous months suggest a standard deviation of three hours per person. Divide the target gain by that spread to express it in units of ordinary variation. For this planning calculation assume independent groups of equal size with a common spread.",
      "Giả sử các tháng trước cho thấy độ lệch chuẩn ba giờ mỗi người. Bạn chia mức tăng mục tiêu cho độ phân tán ấy để biểu diễn nó theo đơn vị dao động thường ngày. Phép tính kế hoạch này giả định hai nhóm độc lập, bằng nhau và có chung độ phân tán."),
    chay(`from statsmodels.stats.power import TTestIndPower
plan = TTestIndPower()
n = plan.solve_power(effect_size=.35 / 3, alpha=.05, power=.8)
print(round(n, 2))
print(round(plan.solve_power(nobs1=3000, alpha=.05, power=.8) * 3, 3))`,
      `1154.26
0.217`, 'python'),
    p("The import supplies a power calculator for a two-group t test. The next line creates it and the first call asks for the sample size given the standardized gain, alpha and power. The default calculation uses a two-sided test with equal allocation.",
      "Dòng nạp cung cấp bộ tính lực cho kiểm định t hai nhóm. Dòng tiếp theo tạo bộ tính, còn lời gọi đầu hỏi cỡ mẫu với mức tăng đã chuẩn hoá, alpha và lực kiểm định. Phép tính mặc định dùng kiểm định hai phía và chia đều."),
    p("The first print gives 1,154.26 people per group, which means rounding up to 1,155 in each. The final call reverses the question by giving it 3,000 people per group. Multiplying the returned standardized effect by three converts it back to hours, about 0.217.",
      "Dòng in đầu cho 1.154,26 người mỗi nhóm, nên bạn làm tròn lên 1.155 người mỗi nhóm. Lời gọi cuối đảo câu hỏi bằng cách cho trước 3.000 người mỗi nhóm. Nhân hiệu ứng chuẩn hoá thu được với ba để đổi về giờ, khoảng 0,217."),
    p('Read accounts per arm under each bar.', 'Đọc số tài khoản mỗi nhóm dưới cột.'),
    hinh(cotSo(['Detectable hours', 'Số giờ có thể phát hiện'], [['1155', .35], ['3000', .217]]),
      'Planning targets at 80% power, rounded up to 1,155 accounts for 0.35 hours.', 'Mục tiêu với lực 80%, làm tròn lên 1.155 tài khoản cho 0,35 giờ.'),
    p('More accounts let us detect a smaller gain.', 'Thêm tài khoản giúp phát hiện mức tăng nhỏ hơn.'),
    loi("Teams sometimes use the observed difference to choose a sample size after looking at the trial. An early lucky gain can make them stop too soon and overstate the benefit. Set the target from the decision and the spread from independent information before starting.",
      "Có đội dùng chênh lệch quan sát để chọn cỡ mẫu sau khi xem thí nghiệm. Một mức tăng may mắn lúc đầu có thể khiến họ dừng quá sớm và phóng đại lợi ích. Bạn cần chọn mục tiêu từ quyết định và độ phân tán từ nguồn độc lập trước khi bắt đầu.")
  ],
  may: true,
  phut: 35,
  viec: [
    ["Open experiment.csv from the dataset in lesson 0.1 and check the account key and outcome fields. Compare the counts with the planned minimum and calculate the mean hours and return rate for each screen.","Mở experiment.csv từ bộ dữ liệu ở bài 0.1 và kiểm tra mã tài khoản cùng các trường kết quả. So số người với mức tối thiểu trong kế hoạch rồi tính trung bình giờ và tỷ lệ quay lại của từng màn hình."],
    ["Use a two-sided Welch test for hours, allowing the group spreads to differ. Write a decision note that separates the evidence for a difference from the question of whether the gain is worth shipping.","Dùng kiểm định Welch hai phía cho số giờ, cho phép độ phân tán hai nhóm khác nhau. Viết ghi chú quyết định tách bằng chứng về khác biệt khỏi câu hỏi mức tăng có đáng triển khai không."],
    ["Identify the missing guardrail data and specify when to close the observation window. Assume the last account enters on a Friday and explain why the team must wait.","Xác định dữ liệu hàng rào còn thiếu và thời điểm đóng cửa sổ quan sát. Giả sử tài khoản cuối vào thứ Sáu và giải thích vì sao đội phải chờ."]
  ],
  giai: [
    chay(`import pandas as pd
from scipy.stats import ttest_ind
d = pd.read_csv("experiment.csv")
assert d.user_id.is_unique
assert d[["hours_after", "variant", "booked_again"]].notna().all().all()
print(d.groupby("variant").agg(
    users=("user_id", "size"), hours=("hours_after", "mean"),
    returns=("booked_again", "mean")).round(4).to_string())
x = d.loc[d.variant == "new", "hours_after"]
y = d.loc[d.variant == "old", "hours_after"]
print(round(float(ttest_ind(x, y, equal_var=False).pvalue), 6))`,
      `         users   hours  returns
variant\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20
new       3039  8.3346   0.2349
old       2961  8.0120   0.2050
2.9e-05`, 'python'),
    p("The imports load the table tools and the test. The first assertion catches repeated accounts, and the second checks all three required fields for missing values. The grouped calculation then counts accounts, averages hours and averages the return flags.",
      "Hai dòng nạp lấy công cụ đọc bảng và kiểm định. Lệnh kiểm đầu bắt tài khoản trùng, lệnh thứ hai kiểm tra giá trị thiếu ở ba trường cần thiết. Phép tính theo nhóm đếm tài khoản, lấy trung bình giờ và trung bình cờ quay lại."),
    p("Both groups exceed the planned minimum. The two selections pass the hours into Welch’s test and the final print rounds its probability under equal means. The value of 0.000029 supports a difference, with an observed gain of about 0.323 hours.",
      "Cả hai nhóm đều vượt mức tối thiểu dự kiến. Hai phép chọn truyền số giờ vào kiểm định Welch, dòng cuối làm tròn xác suất dưới giả thuyết trung bình bằng nhau. Giá trị 0,000029 ủng hộ có khác biệt, với mức tăng quan sát khoảng 0,323 giờ."),
    p("Is the gain worth the work? The 95% confidence interval of 0.171 to 0.474 hours supports a gain but spans both sides of 0.35. The planned 80% power concerns detecting a difference from zero when the true gain is 0.35 hours. I would report that the business threshold remains uncertain and ask for the latency, failure and cancellation records.",
      "Vậy có đáng triển khai không? Khoảng tin cậy 95% từ 0,171 đến 0,474 giờ ủng hộ có tăng nhưng vẫn chứa cả mức thấp hơn lẫn cao hơn 0,35 giờ. Lực 80% trong kế hoạch là khả năng phát hiện khác biệt với số không khi mức tăng thật là 0,35, nên chưa thể lấy nó làm bằng chứng đã vượt ngưỡng đáng công. Tôi sẽ báo kết quả ấy cùng yêu cầu bổ sung nhật ký độ trễ, lỗi và huỷ đăng ký."),
    p('Find the dashed target beside the dot.', 'Tìm vạch mục tiêu cạnh chấm.'),
    hinh(thuoc([0, .6], ['Hours', 'Giờ'], [['Welch', .323, .171, .474]], .35),
      'Estimated gain and 95% interval in hours.', 'Ước lượng mức tăng và khoảng tin cậy 95% theo giờ.'),
    p('The estimate falls short, but the interval extends past the target.', 'Ước lượng còn thiếu, nhưng khoảng vươn qua mục tiêu.'),
    p("Every account needs its full thirty days, including the last Friday’s arrivals. Closing the file on Friday would give late arrivals less opportunity to use a room. Record the final enrollment time and wait for the last window to mature.",
      "Mỗi tài khoản cần đủ ba mươi ngày, kể cả những người vào thứ Sáu cuối cùng. Đóng tệp ngay thứ Sáu sẽ cho người vào muộn ít cơ hội dùng phòng hơn. Bạn ghi thời điểm nhận người cuối và chờ hết cửa sổ theo dõi của họ.")
  ],
  tuKiem: [
    [["Why choose hours per assigned account?","Vì sao chọn số giờ trên mỗi tài khoản được chia nhóm?"],["The measure includes people who never complete a booking. It reflects the intended benefit across everyone offered the form.","Thước đo tính cả người chưa hoàn tất lượt đặt. Nó phản ánh lợi ích mong muốn trên mọi người được cấp mẫu."]],
    [["What does eighty percent power mean?","Lực kiểm định tám mươi phần trăm nghĩa là gì?"],["It describes repeated trials at a specified true gain. About eighty in a hundred would detect a difference under the planning assumptions.","Nó mô tả các đợt thử lặp lại với mức tăng thật đã xác định. Khoảng tám mươi trong một trăm đợt sẽ phát hiện khác biệt theo giả định của kế hoạch."]],
    [["Why round the required sample upward?","Vì sao làm tròn cỡ mẫu lên?"],["The calculation gives a fractional minimum for each group. Rounding down could leave the plan slightly short of its target power.","Phép tính cho mức tối thiểu lẻ cho mỗi nhóm. Làm tròn xuống có thể khiến kế hoạch hụt một chút so với lực mục tiêu."]],
    [["Can a small probability under equal means clear a guardrail?","Xác suất nhỏ dưới giả thuyết trung bình bằng nhau có đủ để qua hàng rào không?"],["The test concerns hours alone. A guardrail needs its own measurement and a rule for how much deterioration the team can tolerate.","Kiểm định chỉ xét giờ. Hàng rào cần phép đo riêng và quy tắc về mức xấu đi mà đội chịu được."]]
  ],
  phongVan: [
    [["How do you choose an MDE?","Bạn chọn MDE thế nào?"],["“I ask what gain would justify the work and check whether we can recruit enough people to detect it. If the available audience is too small, I discuss a longer trial or a different decision with the team.”","“Em hỏi mức tăng nào đáng công rồi kiểm tra xem mình có thể tuyển đủ người để phát hiện mức ấy không. Nếu số người quá ít, em sẽ bàn với đội về đợt thử dài hơn hoặc một quyết định khác.”"]],
    [["Why would you assign accounts instead of sessions?","Vì sao bạn chia theo tài khoản thay vì phiên?"],["“People can start on a phone and finish on a laptop. I want that person to see one design throughout the booking and contribute one outcome to the comparison.”","“Người dùng có thể bắt đầu trên điện thoại rồi hoàn tất trên máy tính. Em muốn họ thấy một thiết kế suốt quá trình đặt phòng và góp một kết quả vào phép so sánh.”"]]
  ],
  tiep: link('statistics-data-science', 'stats-ds-8-3-bay-ab', "8.3 — Traps: sample ratio mismatch, peeking, novelty effects and network effects", "8.3 — Các bẫy: lệch tỉ lệ mẫu (SRM), nhìn trộm kết quả, hiệu ứng mới lạ và hiệu ứng mạng"),
  lien: [
    link("python", "py-10-2-pandas-doc-du-lieu", "Loading and exploring data with pandas", "Đọc và khám phá dữ liệu với pandas"),
    link("math-for-ml", "math-ml-8-3-bayes", "Bayes’ theorem", "Định lý Bayes")
  ],
});
