import { bai, hinh, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["LabFlow’s safety team can reach everyone who still opens the booking page. Their survey says most people are confident using the equipment, yet the help desk remembers several people who gave up entirely. You’ll reconstruct the path from an eligible user to a visible record and measure what disappears along the way.", "Đội an toàn LabFlow liên hệ được mọi người còn mở trang đặt phòng. Khảo sát cho thấy đa số tự tin dùng thiết bị, nhưng bộ phận hỗ trợ nhớ vài người đã bỏ cuộc hẳn. Bạn sẽ dựng lại đường đi từ người đủ điều kiện tới bản ghi nhìn thấy và đo phần biến mất dọc đường."],
  noiDung: [
    h("The people who never reach the screen", "Những người chưa bao giờ tới màn hình"),
    p("Imagine interviewing passengers at the end of a bus route about how easy it was to get on. The people left waiting at the first stop cannot answer. Even a perfect count of everyone on the bus leaves you with a biased picture of the people who wanted a ride.", "Bạn hình dung phỏng vấn hành khách cuối tuyến xe về việc lên xe dễ đến đâu. Người còn đợi ở trạm đầu chẳng thể trả lời. Đếm đủ mọi người trên xe vẫn cho bạn bức tranh lệch về nhóm muốn đi xe."),
    p("The target population is everyone the decision concerns. A sampling frame is the list or procedure you actually use to reach them. For the safety team, the list of people who started a booking would cover more of the target than a list of people who returned to the site.", "Tổng thể đích là mọi người chịu ảnh hưởng của quyết định. Khung chọn mẫu (sampling frame) là danh sách hay quy trình bạn thực sự dùng để tiếp cận họ. Với đội an toàn, danh sách người bắt đầu đặt phòng bao phủ đích tốt hơn danh sách người quay lại trang."),
    soDo("A[Eligible users] --> B[Visible in the log]\n  B --> C[Respond to the survey]", "A[Người đủ điều kiện] --> B[Xuất hiện trong log]\n  B --> C[Trả lời khảo sát]"),
    h("Where selection enters", "Thiên lệch xuất hiện ở đâu?"),
    p("A sample is the subset you study. In simple random sampling without replacement, every possible group of the chosen size has the same chance of being drawn. You can still get an unusually experienced group by luck, but repeating the draw gives you a way to study that variation.", "Mẫu là tập con bạn nghiên cứu. Khi lấy mẫu ngẫu nhiên đơn không hoàn lại, mọi nhóm có cùng cỡ đã chọn đều có cơ hội được rút ngang nhau. Bạn vẫn có thể tình cờ gặp nhóm quá giàu kinh nghiệm nhưng rút lại cho phép nghiên cứu biến động ấy."),
    p("Selection bias arises when the way people enter the data systematically distorts the answer. If frustrated users stop opening the site, larger samples from the remaining users will give a more precise picture of those who stayed. The gap between that picture and the original population can persist.", "Thiên lệch chọn mẫu (selection bias) xuất hiện khi cách người dùng vào dữ liệu làm méo câu trả lời có hệ thống. Nếu người bực mình ngừng mở trang thì mẫu lớn hơn từ số còn lại sẽ mô tả người ở lại chính xác hơn. Khoảng cách với tổng thể ban đầu vẫn có thể tồn tại."),
    p("Survivorship bias is the special case where you can see the cases that made it through a process. A log of successful payments can tell you how long successful payments took. To estimate how often payment fails, you also need attempted payments that never produced a receipt.", "Thiên lệch sống sót (survivorship bias) là trường hợp bạn chỉ thấy những ca vượt qua một quá trình. Log thanh toán thành công cho biết lần thành công mất bao lâu. Muốn ước lượng tần suất thất bại, bạn cần cả lần thử chưa bao giờ sinh biên lai."),
    h("What the returning aircraft could tell us", "Máy bay trở về cho biết gì?"),
    p("In 1943 Abraham Wald wrote eight memoranda at Columbia University’s Statistical Research Group on estimating aircraft vulnerability from the planes that returned. CNA reprinted them in July 1980. The familiar picture covered in bullet holes is a later illustration, and the dramatic exchange about armor belongs to the anecdote.", "Năm 1943, Abraham Wald viết tám bản ghi nhớ tại Nhóm Nghiên cứu Thống kê của Đại học Columbia về cách ước lượng mức dễ tổn thương của máy bay từ những chiếc trở về. CNA in lại các bản ấy tháng 7/1980. Hình máy bay chi chít lỗ đạn thường thấy trên mạng là minh hoạ về sau, còn màn đối thoại về chỗ bọc giáp chỉ nên kể như giai thoại."),
    p("Imagine two parts that receive hits equally often. Aircraft hit in the first part usually return, while aircraft hit in the second rarely do. The first part will show more damage in the returning fleet precisely because a hit there is easier to survive.", "Bạn hình dung hai bộ phận trúng đạn thường xuyên như nhau. Máy bay trúng phần đầu thường về được, còn trúng phần sau hiếm khi về. Phần đầu sẽ có nhiều vết hỏng hơn trên đội máy bay trở về chính vì trúng chỗ đó dễ sống sót hơn."),
    p("That equal exposure assumption matters. A part could also have few marks because it was rarely hit in the first place. For LabFlow, a missing event could mean someone quit or simply that a logging system failed, so check the recording mechanism before deciding.", "Giả định mức phơi nhiễm bằng nhau rất quan trọng. Một bộ phận cũng có thể ít vết vì vốn hiếm khi trúng. Với LabFlow, thiếu sự kiện có thể do người dùng bỏ cuộc hoặc hệ thống ghi log hỏng nên bạn kiểm cách ghi trước khi kết luận."),
    h("Make the invisible group visible in a simulation", "Làm nhóm vô hình hiện ra trong mô phỏng"),
    p("Suppose six of ten users return and all six found the instructions clear. A survey on the booking page would report unanimous satisfaction even if the other four had struggled. Before drawing a conclusion, find out which of the original ten had a chance to see the question and which of those people actually answered it.", "Giả sử trong 10 người có 6 người quay lại và cả 6 đều thấy hướng dẫn dễ hiểu. Nếu chỉ hỏi trên trang đặt phòng, bạn sẽ báo 100% hài lòng, dù bốn người vắng mặt có thể đều gặp khó khăn. Trước khi kết luận, ta cần biết trong 10 người ban đầu ai còn cơ hội được hỏi và trong số đó ai thực sự trả lời."),
    p("The original roster has 3,000 people, but the filter leaves the team with 2,036 scores below eight. For each list the outer loop prints its size and mean, then the inner loop draws a hundred samples of 50 and another hundred of 500. A different seed for each draw lets you replay the sequence.", "Tệp gốc có 3.000 người, nhưng dòng lọc chỉ cho đội nhìn thấy 2.036 người có điểm dưới tám. Với mỗi danh sách, vòng ngoài in số người và điểm trung bình rồi vòng trong rút 100 mẫu cỡ 50, sau đó 100 mẫu cỡ 500. Mỗi lượt dùng một hạt giống khác để bạn chạy lại vẫn nhận đúng chuỗi mẫu ấy."),
    chay(`import pandas as pd

d = pd.read_csv("training.csv")
visible = d[d.error_score < 8]
for name, frame in [("roster", d), ("log", visible)]:
    print(name, len(frame), round(frame.error_score.mean(), 3))
    for n in (50, 500):
        means = [frame.sample(n, random_state=i).error_score.mean()
                 for i in range(100)]
        print(n, round(pd.Series(means).mean(), 3), round(pd.Series(means).std(), 3))`,
      `roster 3000 6.533
50 6.537 0.393
500 6.538 0.116
log 2036 5.019
50 5.041 0.246
500 5.023 0.072`, "python"),
    p("Within the log, increasing the sample from 50 to 500 cuts the standard deviation of sample means from 0.246 to 0.072. Repeated draws now agree more closely, but they still center near five points while the full roster averages 6.533. More invitations cannot bring back the 964 people already excluded. Compare each span with the roster mean at the dashed line.", "Nhìn riêng nhật ký, khi tăng cỡ mẫu từ 50 lên 500, độ lệch chuẩn của các trung bình mẫu giảm từ 0,246 xuống 0,072. Nghĩa là các lần rút cho kết quả sát nhau hơn, nhưng vẫn quanh 5 điểm trong khi cả danh sách có trung bình 6,533. Tăng số người hỏi không đưa được 964 người đã biến mất trở lại. So mỗi đoạn với nét đứt chỉ trung bình cả danh sách."),
    hinh({ x: [4.5, 7], y: [0.45, 2.55], cao: 237, truc: ["Mean score", "Điểm trung bình", "", ""], ve: [
      { doan: [[6.533, 0.45], [6.533, 2.35]], mau: "xam", net: "dut" },
      { doan: [[4.795, 2], [5.287, 2]], mau: "xanh", day: 4 },
      { doan: [[4.795, 1.92], [4.795, 2.08]], mau: "xanh" },
      { doan: [[5.287, 1.92], [5.287, 2.08]], mau: "xanh" },
      { tai: [5.041, 2.26], chu: "n = 50", mau: "xanh" },
      { diem: [[5.041, 2]], mau: "xanh" },
      { doan: [[4.951, 1], [5.095, 1]], mau: "cam", day: 4 },
      { doan: [[4.951, 0.92], [4.951, 1.08]], mau: "cam" },
      { doan: [[5.095, 0.92], [5.095, 1.08]], mau: "cam" },
      { tai: [5.023, 1.26], chu: "n = 500", mau: "cam" },
      { diem: [[5.023, 1]], mau: "cam" }
    ] },
      "Log samples, mean ± one standard deviation of sample means.", "Các mẫu từ log, trung bình ± một độ lệch chuẩn của các trung bình mẫu."),
    p("Does narrowing close the gap?", "Đoạn ngắn lại có xoá được độ lệch không?"),
    loi("A team doubles the number of invitations sent to active users because the result looks uncertain. The extra responses can reduce random variation while leaving former users completely absent. Ask for a roster from before anyone dropped out.", "Đội tăng gấp đôi lời mời gửi người còn hoạt động vì kết quả có vẻ bất định. Phản hồi thêm có thể giảm biến động ngẫu nhiên trong khi người đã bỏ vẫn vắng hẳn. Bạn xin danh sách có từ trước khi ai bỏ cuộc."),
    p("A useful way to explain the gap is to put yourself in the place of someone with a high score. Under the simulated rule, that person has no chance of appearing in the log. Giving each visible person a larger weight can change the importance of the records you have, but it cannot recover the missing scores from a group with no representation.", "Cách dễ giải thích khoảng cách là đặt mình vào vị trí người có điểm cao. Theo luật mô phỏng, người đó không có cơ hội xuất hiện trong log. Tăng trọng số mỗi người nhìn thấy có thể đổi tầm quan trọng của bản ghi hiện có nhưng không khôi phục được điểm thiếu từ nhóm vắng mặt hoàn toàn."),
    p("What could you say if the roster showed the missing count but nobody knew their scores? You could report the visible average and the fraction of the roster it covers. If the scoring system had a known upper limit, you could also calculate a range by assigning every missing case the lowest possible score and then the highest possible score.", "Nếu danh sách cho biết số người thiếu nhưng không ai biết điểm của họ thì bạn nói được gì? Bạn báo trung bình nhìn thấy và phần danh sách được bao phủ. Nếu hệ thống chấm có giới hạn trên đã biết, bạn còn tính được một khoảng bằng cách gán mọi ca thiếu điểm thấp nhất rồi điểm cao nhất có thể."),
    p("The training generator clips scores at zero and supplies no fixed upper limit. That means you should resist inventing a maximum just to make the range look reassuring. Instead, explain how the average would move under a few plausible scenarios and identify the records that would help distinguish them.", "Bộ sinh training chặn điểm dưới ở 0 và không cho giới hạn trên cố định. Vì vậy bạn tránh bịa mức tối đa chỉ để khoảng trông yên tâm. Thay vào đó, bạn giải thích trung bình sẽ đổi ra sao theo vài kịch bản hợp lý rồi chỉ ra bản ghi giúp phân biệt chúng."),
    p("The team can also change how it collects feedback next month. Recording an invitation at the first attempt would let you distinguish people who never received the question from people who chose to skip it.", "Đội còn có thể đổi cách thu phản hồi tháng sau. Ghi lời mời ngay lần thử đầu giúp bạn phân biệt người chưa nhận câu hỏi với người chọn bỏ qua."),
    p("You can check that distinction by comparing the time of the invitation with the last recorded visit. A missing reply has a different explanation when the invitation came after the user left.", "Bạn kiểm phân biệt ấy bằng so lúc mời với lần đến cuối. Thiếu phản hồi có cách giải thích khác khi lời mời đến sau lúc người dùng rời đi."),
    p("If the list itself excludes someone, a hundred follow-up invitations will still miss them. That is why the source of the list matters before you decide how many invitations to send.", "Nếu bị thiếu ngay ở bước lập danh sách, bạn có hỏi lại cả trăm lần thì vẫn chỉ gặp những người đã có tên trong đó. Đó là lý do cần kiểm nguồn danh sách trước khi nghĩ tới số lời mời."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Model a second selection step in which people who took training are more willing to respond. Compare the attendance fraction at each stage.", "Mô phỏng bước chọn thứ hai khi người đã học sẵn lòng trả lời hơn. So tỷ lệ tham gia học ở mỗi bước."],
    ["Use the full roster to calculate how many people you missed before sending a single invitation. Explain why a survey of the visible list alone could not tell you that.", "Dùng danh sách đầy đủ tính số người bị bỏ sót trước khi gửi lời mời đầu tiên. Giải thích vì sao chỉ khảo sát danh sách nhìn thấy không cho biết số đó."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd

d = pd.read_csv("training.csv")
log = d[d.error_score < 8]
draw = np.random.default_rng(12).random(len(log))
reply = log[draw < np.where(log.trained == 1, .8, .3)]
for group in [d, log, reply]:
    print(len(group), round(group.trained.mean(), 3))
print("unreachable", len(d) - len(log))`,
      `3000 0.446
2036 0.557
1176 0.781
unreachable 964`, "python"),
    p("The random draw supplies one number between zero and one for each visible person. Attendees respond below 0.8 and others below 0.3, so response bias here favors attendees. Each printed mean is the fraction who attended within the corresponding list. Follow the share across stages.", "Lượt rút cho mỗi người nhìn thấy một số từ 0 đến 1. Người đã học trả lời khi số dưới 0,8, người khác dưới 0,3 nên thiên lệch phản hồi ở đây nghiêng về người đã học. Mỗi trung bình in ra là phần đã học trong danh sách tương ứng. Theo dõi tỷ lệ qua từng bước."),
    hinh({ x: [0, 3], y: [0, 99.968], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Attended (%)", "Đã học (%)"], ve: [
      { cot: [[0.5, 44.6]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 51.629], chu: ["44.6", "44,6"], mau: "den" },
      { tai: [0.5, 94.501], chu: ["Roster", "Danh sách"], mau: "den" },
      { cot: [[1.5, 55.7]], be: 0.56, mau: "cam" },
      { tai: [1.5, 62.729], chu: ["55.7", "55,7"], mau: "den" },
      { tai: [1.5, 94.501], chu: ["Log", "Nhật ký"], mau: "den" },
      { cot: [[2.5, 78.1]], be: 0.56, mau: "tim" },
      { tai: [2.5, 85.129], chu: ["78.1", "78,1"], mau: "den" },
      { tai: [2.5, 94.501], chu: ["Replies", "Trả lời"], mau: "den" }
    ] },
      "Attendance among those still visible.", "Tỷ lệ đã học trong số người còn thấy."),
    p("Who disappears faster?", "Nhóm nào biến mất nhanh hơn?"),
    p("The final subtraction works because the roster exists independently of the log. In practice you might compare accounts created with first visits, then follow up with a random subset of missing users through an approved contact channel. Even that follow-up can miss people, so record its coverage separately.", "Phép trừ cuối làm được vì danh sách gốc tồn tại độc lập với log. Thực tế bạn có thể so tài khoản tạo mới với lượt đầu rồi liên hệ một mẫu ngẫu nhiên người bị thiếu qua kênh được phép. Ngay bước ấy vẫn có thể bỏ sót nên bạn ghi riêng mức bao phủ."),
    p("Start with everyone who attempted a booking and look for identifiers missing from the return log. In this simulation you can identify exactly 964 people who disappeared before the survey.", "Một cách kiểm rất cụ thể là lấy danh sách người bắt đầu đặt phòng rồi tìm những mã không xuất hiện trong nhật ký quay lại. Với bộ mô phỏng, bạn biết chính xác 964 người bị bỏ sót."),
  ],
  tuKiem: [
    [["Would a census of active users solve the coverage problem?", "Điều tra toàn bộ người hoạt động có giải quyết thiếu bao phủ không?"], ["It would describe that active group very well. Former users would still be outside the frame.", "Nó mô tả rất tốt nhóm đang hoạt động. Người đã bỏ vẫn nằm ngoài khung."]],
    [["Why draw without replacement?", "Vì sao rút không hoàn lại?"], ["You want distinct people in the survey. Returning a name to the pool could select that person twice.", "Khảo sát cần người riêng biệt. Trả tên về danh sách có thể chọn một người hai lần."]],
    [["Can a high response rate hide selection bias?", "Tỷ lệ phản hồi cao có thể che thiên lệch chọn mẫu không?"], ["Everyone invited might reply. The invitation list itself could already exclude the people most affected.", "Mọi người được mời đều có thể trả lời. Bản thân danh sách mời có thể đã bỏ nhóm chịu ảnh hưởng nhất."]],
    [["What assumption matters in the aircraft example?", "Giả định nào quan trọng trong ví dụ máy bay?"], ["The two parts receive hits equally often in the example. Otherwise low exposure could also explain fewer marks.", "Hai phần trúng đạn thường xuyên như nhau trong ví dụ. Nếu khác thì ít bị bắn trúng cũng giải thích được ít vết."]],
  ],
  phongVan: [
    [["How would you audit a retention survey?", "Bạn kiểm khảo sát giữ chân thế nào?"], ["“I’d start with the original signup list and count who could see the invitation. Then I’d compare respondents and missing users on information recorded before they left.”", "“Em bắt đầu từ danh sách đăng ký gốc rồi đếm ai có thể thấy lời mời. Sau đó em so người trả lời và người thiếu theo thông tin ghi trước khi họ rời đi.”"]],
    [["Why can a huge sample be misleading?", "Vì sao mẫu khổng lồ có thể gây hiểu lầm?"], ["“I can get thousands of answers from the wrong group. The estimates may agree very closely while missing the people the decision affects.”", "“Em có thể thu hàng nghìn câu trả lời từ sai nhóm. Các ước lượng rất sát nhau nhưng lại bỏ sót người chịu tác động của quyết định.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-1-4-tidy-data", "1.4 — Tidy data and a reproducible project layout", "1.4 — Dữ liệu gọn (tidy data) và bố cục dự án tái lập"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "8.2 — Events, conditional probability and independence", "8.2 — Biến cố, xác suất có điều kiện và độc lập"),
  ],
});
