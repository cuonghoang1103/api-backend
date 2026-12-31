import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["At the change of shifts, a LabFlow clock goes from saying “two minutes early” to “two minutes waiting”. At the instant of the handover the old software leaves a blank. Would zero be a sensible value to fill in? We’ll learn how to inspect both sides of a moment before deciding whether to join up a line on the screen.","Hai phút trước giờ đổi ca, đồng hồ LabFlow báo “còn hai phút”. Hai phút sau giờ đổi ca, nó báo “đã chờ hai phút”. Ngay lúc chuyển, phần mềm cũ lại để trống. Liệu có thể điền số không vào chỗ trống đó? Ta sẽ học cách xem hai phía của một thời điểm trước khi quyết định nối đường trên màn hình."],
  noiDung: [
    h("Approach the door from both sides",
      "Đến sát cửa từ hai phía"),
    p("Use the appointment as the reference time. Arriving two minutes early earns a mark of −2 and arriving two minutes late earns 2. To report how far off schedule someone is, the dispatcher drops the sign because two minutes early and two minutes late are equally far from the appointment. Follow the dots as they draw closer to the meeting point of the two strokes.",
      "Lấy lúc hẹn làm mốc. Đến sớm hai phút thì ghi −2, đến muộn hai phút ghi 2. Muốn biết lệch hẹn bao lâu, người trực bỏ dấu đi, vì sớm hay muộn hai phút đều cách giờ hẹn như nhau. Trên hình hãy lần theo những chấm mỗi lúc một gần chỗ hai nét gặp nhau."),
    hinh({x:[-2.5,2.5],y:[-0.5,2.5],vuong:true,ve:[{gay:[[-2,2],[0,0],[2,2]]},{diem:[[-1,1],[-.5,.5],[-.1,.1],[.1,.1],[.5,.5],[1,1]],mau:'cam'}]},'Horizontal position is signed time. Height is distance from the appointment.','Ngang là thời gian có dấu. Cao là khoảng cách tới giờ hẹn.'),
    p("Half a minute away gives a distance of half a minute. A tenth of a minute away leaves just six seconds. Coming backwards from the late side gives the same sequence. However small a distance the dispatcher requests, staying sufficiently close to the appointment will do the trick.",
      "Còn nửa phút thì độ lệch là nửa phút. Còn một phần mười phút thì độ lệch chỉ sáu giây. Từ phía muộn đi ngược về giờ hẹn cũng được đúng dãy ấy. Dù người trực muốn độ lệch nhỏ đến đâu, cứ ở đủ gần mốc là đạt."),
    p("The number approached in that sense is the <strong>limit</strong>. Read limₜ→₀ f(t) = 0 as follows. As t, the signed time in minutes, approaches zero, f(t), the distance reported by the clock, approaches zero. The arrow concerns nearby times and leaves open what the software actually prints at the appointment.",
      "Con số mà kết quả tiến sát như vậy gọi là <strong>giới hạn</strong>. Viết limₜ→₀ f(t) = 0, ta đọc là khi t, số phút có dấu, tiến về không thì f(t), độ lệch đồng hồ trả về, tiến về không. Mũi tên nói về những lúc sát mốc, chưa hỏi đúng mốc phần mềm in gì."),
    p("Try a tighter demand than six seconds. To get the distance below a second, arrive less than one sixtieth of a minute before or after the appointment. When the requirement tightens to half a second, the permitted window simply halves as well. We can answer for any requested precision because we know the clock takes the absolute size of the time error.",
      "Thử đặt ra một yêu cầu khó hơn sáu giây. Muốn độ lệch nhỏ hơn một giây thì chỉ cần đến trước hoặc sau giờ hẹn chưa tới một phần sáu mươi phút. Khi yêu cầu siết tiếp xuống nửa giây, khoảng được phép cũng thu hẹp một nửa. Ta trả lời được cho mọi mức chính xác vì biết đồng hồ lấy độ lớn của số phút lệch."),
    h("A missing entry versus a step",
      "Một ô trống khác với một bậc thềm"),
    p("A second display shows a service score. During testing the dispatcher sets the score to two plus the signed minutes, except that a mistaken default prints four at the appointment itself. A tenth of a minute early gives 1.9 and just as late gives 2.1. Notice the isolated dot high above the rest of the display.",
      "Một bảng phụ báo điểm phục vụ. Lúc thử máy, người trực đặt điểm bằng hai cộng số phút có dấu, riêng đúng giờ hẹn máy lại in bốn vì nhầm giá trị mặc định. Sớm một phần mười phút được 1,9 và muộn chừng ấy được 2,1. Hãy nhìn chấm nằm tách hẳn ở phía trên."),
    hinh({x:[-2,2],y:[-0.5,5],ve:[{doan:[[-1.8,.2],[-.06,1.94]]},{doan:[[.06,2.06],[1.8,3.8]]},{diem:[[0,4]],chu:'4',mau:'cam'}]},'The tiny drawing gap marks the missing point at height two. Only the dot at four is returned at zero.','Khe nhỏ để lộ vị trí thiếu ở độ cao hai. Đúng mốc chỉ có chấm bốn.'),
    p("Cover the column at zero and you’d predict a crossing at two. Uncover it and the display says four, so the limit is two while the actual value differs. A function is <strong>continuous</strong> at a point if it has a value there, has a limit there and those two agree. Correcting this single entry to two joins up the line.",
      "Nếu che đúng cột ở mốc không, ta đoán đường đi qua hai. Mở ra lại thấy bốn, nên tuy giới hạn bằng hai, giá trị ngay tại mốc khác hai. Một hàm <strong>liên tục</strong> tại mốc khi có giá trị ở đó, có giới hạn ở đó và hai số trùng nhau. Sửa đúng ô này về hai là nối được đường."),
    p("What about a late indicator? Before the appointment it’s off, coded as zero. From the appointment onwards it’s on, coded as one. Look at the ends nearest the handover on the left and right and ask whether the vertical gap between them is shrinking.",
      "Còn đèn báo trễ thì sao? Trước giờ hẹn nó tắt, mã là không. Từ giờ hẹn trở đi nó sáng, mã là một. Nhìn đầu bên trái và bên phải gần mốc nhất xem khoảng cách thẳng đứng giữa chúng có thu hẹp không."),
    hinh({x:[-2,2],y:[-.5,1.5],ve:[{doan:[[-2,0],[-.04,0]]},{doan:[[0,1],[2,1]],mau:'cam'},{diem:[[0,1]],mau:'cam'}]},'The light switches on at zero. The left side never rises.','Đèn bật ngay mốc không. Bên trái luôn nằm thấp.'),
    p("Even a thousandth of a second from the change, the left still reads zero and the right still reads one. These results are the left and right limits, with t → 0⁻ marking smaller inputs and t → 0⁺ marking larger ones. They disagree so there’s no two-sided limit. Changing the value right at the appointment cannot bring the sides together.",
      "Dù chỉ còn một phần nghìn giây, bên trái vẫn không và bên phải vẫn một. Ta gọi hai kết quả là giới hạn trái và giới hạn phải, viết t → 0⁻ cho phía nhỏ hơn và t → 0⁺ cho phía lớn hơn. Chúng khác nhau nên chẳng có giới hạn chung. Đổi riêng giá trị đúng giờ không làm hai bên gặp nhau."),
    h("A clock that only counts waiting",
      "Đồng hồ chỉ đếm phút chờ"),
    p("Someone arriving early hasn’t used up any late minutes. Three minutes past the appointment counts as three. We write the rule as max(0, t), read as taking the larger of zero and t. In neural networks this operation that passes positive values through and blocks negative values goes by the name <strong>ReLU</strong>.",
      "Người đặt phòng đến sớm thì chưa tính trễ phút nào. Quá giờ ba phút thì tính ba phút. Quy tắc chọn số lớn hơn giữa không và t được viết max(0, t), đọc là lấy số lớn hơn trong ngoặc. Trong mạng nơ-ron, phép giữ số dương và chặn số âm này mang tên <strong>ReLU</strong>."),
    p("Look at the join between the flat stretch and the climb. If you walk from left to right in half-minute steps, how much does the clock advance before the join and how much after it?",
      "Để ý chỗ nằm ngang nối với đoạn đi lên. Nếu đi từ trái qua phải mỗi lần nửa phút, đồng hồ tăng bao nhiêu trước mốc và bao nhiêu sau mốc?"),
    hinh({x:[-3,3],y:[-1,3],vuong:true,ve:[{gay:[[-3,0],[0,0],[3,3]]},{diem:[[-.5,0],[0,0],[.5,.5]],mau:'cam'}]},'The height joins smoothly in value, but the slope changes abruptly.','Độ cao nối liền ở gốc nhưng độ dốc đổi đột ngột.'),
    p("Before the join a half-minute passes and the clock doesn’t advance. Afterwards it advances by exactly half a minute. Both sides approach height zero so the function is continuous, but ask for the rate at the corner and one side says zero while the other says one minute per minute. That’s why a continuous function can lack a derivative, a single well-defined rate of change at that point.",
      "Trước mốc, đi nửa phút mà đồng hồ không tăng. Sau mốc, nó tăng đúng nửa phút. Hai bên cùng về độ cao không nên hàm liên tục, nhưng nếu hỏi tốc độ tăng ngay chỗ gấp thì một bên trả không, một bên trả một phút mỗi phút. Đó là lý do liên tục vẫn có thể thiếu đạo hàm, tức một tốc độ thay đổi duy nhất tại điểm ấy."),
    chay(`import numpy as np
for h in np.array([1., .1, .01]):
    print(h, max(0., -h), max(0., h), int(-h >= 0), int(h >= 0))`, `1.0 0.0 1.0 0 1
0.1 0.0 0.1 0 1
0.01 0.0 0.01 0 1`, 'python'),
    p("Each h is a distance in time from the appointment, ten times smaller than the previous one. The two calls to max test the early and late sides. Each printed row ends with the early and late states of the light. For that light, shortening the test interval does nothing to bring its two answers closer.",
      "Mỗi h là khoảng thời gian cách mốc, lần sau nhỏ hơn lần trước mười lần. Hai lần gọi max thử phía sớm và phía muộn. Dòng in cuối dịch mỗi lần thử thành một hàng, hai cột cuối là trạng thái đèn phía sớm và phía muộn. Với đèn, rút ngắn khoảng thử không làm hai kết quả gần nhau hơn."),
    loi("Averaging the two states always gives 0.5, which might tempt you to call that the limit. The light never actually reports half brightness. When testing a model threshold, keep the two columns separate until you know whether they’re approaching the same value.",
      "Lấy trung bình hai phía của đèn thấy 0,5 mãi rồi kết luận giới hạn bằng 0,5. Đèn chỉ có hai trạng thái bật và tắt. Khi kiểm một ngưỡng trong mô hình, hãy giữ riêng hai cột đến khi biết chúng có cùng tiến về một số không."),
    h("Separate a score from the decision",
      "Tách điểm dự báo khỏi quyết định"),
    p("Suppose the model reports late probabilities of 0.499 and 0.501 for two almost identical requests. Switch on the warning at 0.5 and the requests receive opposite decisions despite a difference of just 0.002 in score. When someone reports a jump in behaviour, log the score before thresholding as well to locate the step.",
      "Giả sử mô hình báo xác suất trễ lần lượt 0,499 và 0,501 cho hai yêu cầu gần giống nhau. Chọn bật đèn từ 0,5 thì hai yêu cầu nhận quyết định trái ngược dù điểm chỉ cách nhau 0,002. Khi người dùng phản ánh kết quả nhảy, cần ghi cả điểm trước khi so ngưỡng để biết đoạn nào tạo ra bước nhảy."),
    p("There’s another question worth asking before a numerical check. Does the clock record seconds or just whole minutes? With whole minutes there is no stored observation between minute one and minute two. Our limit describes a rule defined on continuous time, while a rounded display can show a very different staircase.",
      "Còn một câu cần hỏi trước khi kiểm bằng số. Đồng hồ lưu đến giây hay chỉ lưu phút nguyên? Nếu chỉ nhận phút nguyên thì chẳng có bản ghi nào nằm giữa phút thứ nhất và phút thứ hai. Giới hạn ta đang nói thuộc về quy tắc tính trên thời gian liên tục, còn giao diện làm tròn có thể bày ra một cầu thang khác hẳn."),
    p("For example, two people both see one minute remaining even though one has 59 seconds and the other 31 under nearest-minute rounding. Saving the original times lets you change the display rule and still recompute waiting times accurately. If you save only the rounded labels you can never recover the gap between those two arrivals.",
      "Chẳng hạn hai người đều thấy còn một phút, một người thực ra còn 59 giây và người kia còn 31 giây nếu màn hình làm tròn gần nhất. Lưu giờ gốc cho phép đổi quy tắc hiển thị mà vẫn tính lại đúng phần chờ. Chỉ lưu nhãn đã làm tròn thì không thể lấy lại khoảng cách giữa hai người."),
  ],
  phut: 30, may: true,
  viec: [
    ["Allow two minutes of grace. Draw the light that switches on at minute two and the clock that counts only time beyond minute two, marking the exact boundary values.","Đổi giờ miễn trễ thành hai phút sau hẹn. Vẽ riêng đèn bật từ phút hai và đồng hồ chỉ đếm phần vượt hai phút, đánh dấu giá trị ngay mốc."],
    ["Probe both sides at distances of one minute, one tenth and one hundredth of a minute. Change the light to switch on strictly after minute two and check your continuity verdict.","Thử cách mốc một phút, một phần mười và một phần trăm phút ở cả hai phía. Đổi luật đèn thành chỉ bật sau phút hai rồi kiểm kết luận về liên tục."],
  ],
  giai: [
    p("Subtract two from the time before applying the old rule. The clock must read zero at the boundary, while the two lights disagree exactly in the middle row. Round fractional minutes so representation errors don’t look like a jump.",
      "Lấy thời gian trừ hai trước khi dùng quy tắc cũ. Đồng hồ phải hiện không tại mốc, hai đèn lại khác nhau đúng ở hàng giữa. Làm tròn phần phút để khỏi lẫn sai số biểu diễn với bước nhảy."),
    chay(`for t in (1, 1.9, 1.99, 2, 2.01, 2.1, 3):
    print(t, round(max(0, t - 2), 2), int(t >= 2), int(t > 2))`, `1 0 0 0
1.9 0 0 0
1.99 0 0 0
2 0 1 0
2.01 0.01 1 1
2.1 0.1 1 1
3 1 1 1`, 'python'),
    p("Both lights have left limit zero and right limit one. Only the clock joins up because the excess time can become arbitrarily small.",
      "Hai đèn cùng có giới hạn trái bằng không và phải bằng một. Chỉ đồng hồ nối được vì phần vượt mốc có thể nhỏ tuỳ ý."),
  ],
  tuKiem: [
    [["Must we run at the exact boundary to find a limit?","Cần chạy đúng mốc mới tìm được giới hạn?"],["No, the limit concerns nearby times. The exact value matters when checking continuity.","Không, ta xét những thời điểm lân cận. Giá trị đúng mốc cần khi kiểm liên tục."]],
    [["Does a hole rule out a limit?","Có lỗ thì chắc chắn không có giới hạn?"],["Both sides can still approach two. A hole only says the function lacks a value there.","Hai phía vẫn có thể cùng đến hai. Lỗ chỉ bảo rằng hàm chưa có giá trị tại đó."]],
    [["How far does ReLU jump at zero?","ReLU ở không nhảy bao nhiêu?"],["There is no jump in value. What changes is its rate of increase.","Không có bước nhảy về giá trị. Thứ đổi là tốc độ tăng."]],
    [["Are three probes a proof?","Ba hàng thử đủ chứng minh chưa?"],["No, many other inputs lie between probes. Here the maximum rule itself explains every distance.","Không, giữa các điểm thử còn nhiều chỗ khác. Ở đây chính quy tắc lấy số lớn hơn giải thích mọi khoảng cách."]],
  ],
  phongVan: [
    [["How would you investigate an abrupt warning change?","Em điều tra cảnh báo đổi đột ngột thế nào?"],["“I’d record the raw score and probe both sides of the threshold. If the scores are close and the lights differ I’d inspect the decision rule first.”","“Em ghi điểm thô và thử ngay hai phía ngưỡng. Nếu điểm gần nhau mà đèn khác thì em xem luật quyết định trước.”"]],
    [["Does a corner make a model useless?","Góc gấp có làm mô hình vô dụng?"],["“No, ReLU still gives a continuous output. At the exact corner I’d report the two one-sided rates separately instead of expecting one number.”","“Không, ReLU vẫn cho đầu ra liên tục. Khi kiểm tốc độ ở đúng góc em sẽ báo riêng hai phía thay vì đòi một số duy nhất.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-2-dao-ham", "5.2 — The derivative: slope, rate of change and numerical derivatives", "5.2 — Đạo hàm: độ dốc, tốc độ thay đổi và đạo hàm số"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
