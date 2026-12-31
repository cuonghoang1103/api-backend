import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["Two minutes before a shift change, the LabFlow clock says “2 minutes early”. Two minutes afterwards it says “2 minutes waiting”. At the instant of the handover the old software leaves a blank. Would 0 be a sensible value to fill in? We’ll learn how to inspect both sides of a moment before deciding whether to join up a line on the screen.","2 phút trước giờ đổi ca, đồng hồ LabFlow báo “còn 2 phút”. 2 phút sau giờ đổi ca, nó báo “đã chờ 2 phút”. Ngay lúc chuyển, phần mềm cũ lại để trống. Liệu có thể điền số 0 vào chỗ trống đó? Ta sẽ học cách xem hai phía của một thời điểm trước khi quyết định nối đường trên màn hình."],
  noiDung: [
    h("Approach the door from both sides",
      "Đến sát cửa từ hai phía"),
    p("Use the appointment as the reference time. Arriving two minutes early earns a mark of −2 and arriving two minutes late earns 2. To report how far off schedule someone is, the dispatcher drops the sign because two minutes early and two minutes late are equally far from the appointment. Follow the dots as they draw closer to the meeting point of the two strokes.",
      "Lấy lúc hẹn làm mốc. Đến sớm 2 phút thì ghi −2, đến muộn 2 phút ghi 2. Muốn biết lệch hẹn bao lâu, người trực bỏ dấu đi, vì sớm hay muộn 2 phút đều cách giờ hẹn như nhau. Trên hình hãy lần theo những chấm càng lúc càng gần chỗ 2 nét gặp nhau."),
    hinh({x:[-2.5,2.5],y:[-0.5,2.5],vuong:true,ve:[{gay:[[-2,2],[0,0],[2,2]]},{diem:[[-1,1],[-.5,.5],[-.1,.1],[.1,.1],[.5,.5],[1,1]],mau:'cam'}]},'Horizontal position is signed time. Height is distance from the appointment.','Ngang là thời gian có dấu. Cao là khoảng cách tới giờ hẹn.'),
    p("Half a minute before the appointment, the clock reports a gap of 0.5 minutes. Move closer, to 0.1 minutes away, and the gap is just 6 seconds. Approaching from the late side gives the same readings. Whatever tolerance the dispatcher asks for, we can meet it by staying close enough to the appointment.",
      "Chỉ còn 0,5 phút là đến giờ hẹn thì đồng hồ báo lệch 0,5 phút. Đến sát hơn, cách 0,1 phút, nó chỉ báo lệch 6 giây. Nếu đi từ phía muộn về giờ hẹn, ta cũng đọc được đúng những con số ấy. Vậy dù người trực muốn độ lệch nhỏ đến đâu, cứ tới đủ gần mốc là đạt."),
    p("The number approached in that sense is the <strong>limit</strong>. Read limₜ→₀ f(t) = 0 as follows. As t, the signed time in minutes, approaches 0, f(t), the distance reported by the clock, approaches 0. The arrow concerns nearby times and leaves open what the software actually prints at the appointment.",
      "Con số mà kết quả tiến sát như vậy gọi là <strong>giới hạn</strong>. Viết limₜ→₀ f(t) = 0, ta đọc là khi t, số phút có dấu, tiến về 0 thì f(t), độ lệch đồng hồ trả về, tiến về 0. Mũi tên nói về những lúc sát mốc, chưa hỏi đúng mốc phần mềm in gì."),
    p("For a gap below 1 second, the visitor must arrive less than 1/60 of a minute early or late. Tighten the request to 0.5 seconds and the window halves too. We can meet any requested tolerance because the clock simply drops the sign of the time difference.",
      "Chẳng hạn người trực yêu cầu lệch dưới 1 giây thì khoảng đến sớm hay muộn phải nhỏ hơn 1/60 phút. Nếu siết xuống 0,5 giây, khoảng ấy cũng thu hẹp một nửa. Ta biết cách đáp ứng mọi mức chính xác vì đồng hồ chỉ bỏ dấu của số phút lệch."),
    h("A missing entry versus a step",
      "Khi nào điền được ô trống?"),
    p("On a second display the dispatcher tries scoring service by adding 2 to the signed minutes. Arriving 0.1 minutes early earns 1.9 points and arriving that much late earns 2.1. At the exact appointment the software mistakenly prints its default of 4. That mistake is the isolated dot above the line.",
      "Ở bảng phụ, người trực thử chấm điểm phục vụ bằng cách cộng 2 vào số phút có dấu. Sớm 0,1 phút được 1,9 điểm, muộn chừng ấy được 2,1 điểm. Riêng đúng giờ hẹn, phần mềm lại in 4 vì lấy nhầm giá trị mặc định. Trên hình, chấm nằm tách hẳn phía trên chính là lần in nhầm ấy."),
    hinh({x:[-2,2],y:[-0.5,5],ve:[{doan:[[-1.8,.2],[-.06,1.94]]},{doan:[[.06,2.06],[1.8,3.8]]},{diem:[[0,4]],chu:'4',mau:'cam'}]},'The tiny drawing gap marks the missing point at height 2. Only the dot at 4 is returned at 0.','Khe nhỏ để lộ vị trí thiếu ở độ cao 2. Đúng mốc chỉ có chấm 4.'),
    p("Cover the mark at 0 and you’d expect the line to pass through height 2. Uncover it and the display reads 4. A function is <strong>continuous</strong> at a point when its value exists there and agrees with the limit approached from both sides. Here correcting that single entry to 2 joins the line.",
      "Che đúng mốc 0 thì ta đoán đường đi qua độ cao 2. Mở ra lại thấy 4, nên giới hạn bằng 2 mà giá trị tại mốc lại khác. Ta gọi hàm là <strong>liên tục</strong> tại mốc khi nó có giá trị ở đó và trùng với giới hạn từ cả hai phía. Với bảng này, sửa đúng ô bị nhầm về 2 là đủ nối đường."),
    p("What about a late indicator? Before the appointment it’s off, coded as 0. From the appointment onwards it’s on, coded as 1. Look at the ends nearest the handover on the left and right and ask whether the vertical gap between them is shrinking.",
      "Còn đèn báo trễ thì sao? Trước giờ hẹn nó tắt, mã là 0. Từ giờ hẹn trở đi nó sáng, mã là 1. Nhìn đầu bên trái và bên phải gần mốc nhất xem khoảng cách thẳng đứng giữa chúng có thu hẹp không."),
    hinh({x:[-2,2],y:[-.5,1.5],ve:[{doan:[[-2,0],[-.04,0]]},{doan:[[0,1],[2,1]],mau:'cam'},{diem:[[0,1]],mau:'cam'}]},'The light switches on at 0. The left side never rises.','Đèn bật ngay mốc 0. Bên trái luôn nằm thấp.'),
    p("Even a thousandth of a second from the change, the left still reads 0 and the right still reads 1. These results are the left and right limits, with t → 0⁻ marking smaller inputs and t → 0⁺ marking larger ones. They disagree so there’s no two-sided limit. Changing the value right at the appointment cannot bring the sides together.",
      "Dù chỉ còn 0,001 giây, bên trái vẫn là 0 và bên phải vẫn là 1. Ta gọi hai kết quả là giới hạn trái và giới hạn phải, viết t → 0⁻ cho phía nhỏ hơn và t → 0⁺ cho phía lớn hơn. Chúng khác nhau nên chẳng có giới hạn chung. Đổi riêng giá trị đúng giờ không làm hai bên gặp nhau."),
    h("A clock that only counts waiting",
      "Đồng hồ chỉ đếm phút chờ"),
    p("Someone arriving early hasn’t used up any late minutes. Three minutes past the appointment counts as 3. With signed minutes t, an input of −2 gives 0 minutes of waiting and 3 gives 3. We write max(0, t), taking the larger of 0 and t. In neural networks this operation that passes positive values through and blocks negative values goes by the name <strong>ReLU</strong>.",
      "Người đặt phòng đến sớm thì chưa tính trễ phút nào. Quá giờ 3 phút thì tính 3 phút. Nếu t là số phút lệch có dấu thì t = −2 cho 0 phút chờ, còn t = 3 cho 3 phút chờ. Ta viết max(0, t), đọc là lấy số lớn hơn giữa 0 và t. Trong mạng nơ-ron, phép giữ số dương và chặn số âm này mang tên <strong>ReLU</strong>."),
    p("Look at the join between the flat stretch and the climb. If you walk from left to right in half-minute steps, how much does the clock advance before the join and how much after it?",
      "Để ý chỗ nằm ngang nối với đoạn đi lên. Nếu đi từ trái qua phải mỗi lần 0,5 phút, đồng hồ tăng bao nhiêu trước mốc và bao nhiêu sau mốc?"),
    hinh({x:[-3,3],y:[-1,3],vuong:true,ve:[{gay:[[-3,0],[0,0],[3,3]]},{diem:[[-.5,0],[0,0],[.5,.5]],mau:'cam'}]},'The height joins without a gap, but the slope changes abruptly.','Độ cao nối liền ở gốc nhưng độ dốc đổi đột ngột.'),
    p("From −0.5 to 0 the clock stays at 0 minutes of waiting. From 0 to 0.5 it advances by 0.5 minutes. Both sides approach the displayed value of 0, so ReLU is continuous there. But the left rate is 0 and the right rate is 1 minute per minute. At the corner there is no single rate we can call the derivative.",
      "Từ −0,5 đến 0, đồng hồ vẫn báo 0 phút chờ. Từ 0 đến 0,5, nó tăng đúng 0,5 phút. Vì độ cao từ cả hai phía đều tiến về 0, đúng số đang hiện ở mốc, ReLU liên tục tại đó. Nhưng tốc độ tăng bên trái là 0, bên phải là 1 phút mỗi phút, nên ngay chỗ gấp ta không có 1 tốc độ duy nhất để gọi là đạo hàm."),
    chay(`import numpy as np
for h in np.array([1., .1, .01]):
    print(h, max(0., -h), max(0., h), int(-h >= 0), int(h >= 0))`, `1.0 0.0 1.0 0 1
0.1 0.0 0.1 0 1
0.01 0.0 0.01 0 1`, 'python'),
    p("After the import the loop takes h through 1, 0.1 and 0.01 minutes, probing closer to the appointment each time. Each row prints h and uses max to compute waiting time for early and late arrivals. The final two comparisons with 0 test whether the light is on. Converting the answers to integers gives 0 or 1 for easy comparison across rows.",
      "Sau dòng import, vòng lặp lấy h lần lượt bằng 1, 0,1 và 0,01 phút để thử càng lúc càng sát giờ hẹn. Mỗi hàng in h rồi dùng max để tính số phút chờ khi đến sớm và đến muộn. Hai phép so với 0 ở cuối cho biết đèn có bật không, còn int đổi câu trả lời thành 0 hoặc 1 để dễ so giữa các hàng."),
    loi("Averaging the two light states gives 0.5 every time, making it tempting to call that the limit. Yet however close we get, one side stays off and the other stays on. When testing a threshold in a model, keep the two columns separate until you know whether they approach the same value.",
      "Nếu lấy trung bình trạng thái đèn ở hai phía, lần nào cũng được 0,5 nên rất dễ tưởng giới hạn là 0,5. Nhưng dù tiến sát mốc đến đâu, một bên vẫn tắt và bên kia vẫn sáng. Khi kiểm ngưỡng của mô hình, hãy giữ riêng hai cột cho tới khi biết chúng có cùng tiến về một giá trị hay không."),
    h("Separate a score from the decision",
      "Tách xác suất dự báo khỏi quyết định"),
    p("Suppose the model reports late probabilities of 0.499 and 0.501 for two almost identical requests. Switch on the warning at 0.5 and the requests receive opposite decisions despite a difference of just 0.002 in score. When someone reports a jump in behaviour, log the score before thresholding as well to locate the step.",
      "Giả sử mô hình báo xác suất trễ lần lượt 0,499 và 0,501 cho hai yêu cầu gần giống nhau. Chọn bật đèn từ 0,5 thì hai yêu cầu nhận quyết định trái ngược dù xác suất chỉ cách nhau 0,002. Khi người dùng phản ánh kết quả nhảy, cần ghi cả xác suất trước khi so ngưỡng để biết đoạn nào tạo ra bước nhảy."),
    p("There’s another question worth asking before a numerical check. Does the clock record seconds or just whole minutes? With whole minutes there is no stored observation between minute 1 and minute 2. Our limit describes a rule defined on continuous time, while a rounded display can show a very different staircase.",
      "Còn một câu cần hỏi trước khi kiểm bằng số. Đồng hồ lưu đến giây hay chỉ lưu phút nguyên? Nếu chỉ nhận phút nguyên thì chẳng có bản ghi nào nằm giữa phút 1 và phút 2. Giới hạn ta đang nói thuộc về quy tắc tính trên thời gian liên tục, còn giao diện làm tròn có thể bày ra dãy bậc thềm trên màn hình."),
    p("For example, two people both see one minute remaining even though one has 59 seconds and the other 31 under nearest-minute rounding. Saving the original times lets you change the display rule and still recompute waiting times accurately. If you save only the rounded labels you can never recover the gap between those two arrivals.",
      "Chẳng hạn hai người đều thấy còn 1 phút, một người thực ra còn 59 giây và người kia còn 31 giây nếu màn hình làm tròn gần nhất. Lưu giờ gốc cho phép đổi quy tắc hiển thị mà vẫn tính lại đúng phần chờ. Chỉ lưu nhãn đã làm tròn thì không thể lấy lại khoảng cách giữa hai người."),
  ],
  phut: 30, may: true,
  viec: [
    ["Allow two minutes of grace. Draw the light that switches on at minute 2 and the clock that counts only time beyond minute 2, marking the exact boundary values.","Đổi giờ miễn trễ thành 2 phút sau hẹn. Vẽ riêng đèn bật từ phút 2 và đồng hồ chỉ đếm phần vượt 2 phút, đánh dấu giá trị ngay mốc."],
    ["Probe both sides at distances of 1, 0.1 and 0.01 minutes. Change the light to switch on strictly after minute 2 and check your continuity verdict.","Thử cách mốc 1 phút, 0,1 và 0,01 phút ở cả hai phía. Đổi luật đèn thành chỉ bật sau phút 2 rồi kiểm kết luận về liên tục."],
  ],
  giai: [
    p("Subtract 2 from the time before applying the old rule. The clock must read 0 at the boundary, while the two lights disagree exactly in the middle row. Round fractional minutes so representation errors don’t look like a jump.",
      "Lấy thời gian trừ 2 trước khi dùng quy tắc cũ. Đồng hồ phải hiện 0 tại mốc, 2 đèn lại khác nhau đúng ở hàng giữa. Làm tròn phần phút để khỏi lẫn sai số biểu diễn với bước nhảy."),
    chay(`for t in (1, 1.9, 1.99, 2, 2.01, 2.1, 3):
    print(t, round(max(0, t - 2), 2), int(t >= 2), int(t > 2))`, `1 0 0 0
1.9 0 0 0
1.99 0 0 0
2 0 1 0
2.01 0.01 1 1
2.1 0.1 1 1
3 1 1 1`, 'python'),
    p("The loop visits each time t in order, computes the excess from t − 2 and rounds to two decimal places. The t >= 2 column switches on at the boundary while t > 2 waits until afterwards. Despite differing on the middle row, both lights have left limit 0 and right limit 1. Only the clock joins up because the excess can be arbitrarily small.",
      "Vòng lặp đi qua các thời điểm t theo thứ tự, lấy t − 2 để tính phần vượt rồi làm tròn đến 2 chữ số thập phân. Cột t >= 2 bật đèn ngay tại mốc, còn t > 2 đợi đến sau mốc. Dù khác nhau đúng ở hàng giữa, cả hai đèn đều có giới hạn trái bằng 0 và phải bằng 1. Chỉ đồng hồ nối được vì phần vượt mốc có thể nhỏ tuỳ ý."),
  ],
  tuKiem: [
    [["Must we run at the exact boundary to find a limit?","Cần chạy đúng mốc mới tìm được giới hạn?"],["No, the limit concerns nearby times. The exact value matters when checking continuity.","Không, ta xét những thời điểm lân cận. Giá trị đúng mốc cần khi kiểm liên tục."]],
    [["Does a hole rule out a limit?","Có lỗ thì chắc chắn không có giới hạn?"],["Both sides can still approach 2. A hole only says the function lacks a value there.","Hai phía vẫn có thể cùng đến 2. Lỗ chỉ bảo rằng hàm chưa có giá trị tại đó."]],
    [["How far does ReLU jump at 0?","ReLU có nhảy giá trị tại 0 không?"],["There is no jump in value. What changes is its rate of increase.","Không có bước nhảy về giá trị. Thứ đổi là tốc độ tăng."]],
    [["Are three probes a proof?","Ba hàng thử đủ chứng minh chưa?"],["No, many other inputs lie between probes. Here the maximum rule itself explains every distance.","Không, giữa các điểm thử còn nhiều chỗ khác. Ở đây chính quy tắc lấy số lớn hơn giải thích mọi khoảng cách."]],
  ],
  phongVan: [
    [["How would you investigate an abrupt warning change?","Em điều tra cảnh báo đổi đột ngột thế nào?"],["“I’d log the probabilities before thresholding and test both sides. If nearby probabilities produce different light states, I’d inspect the switching rule first.”","“Em ghi lại xác suất trước khi so ngưỡng rồi thử ngay hai phía. Nếu hai xác suất sát nhau mà đèn đổi trạng thái thì em xem luật bật đèn trước.”"]],
    [["Does a corner make a model useless?","Góc gấp có làm mô hình vô dụng?"],["“No, ReLU still gives a continuous output. At the exact corner I’d report the two one-sided rates separately instead of expecting one number.”","“Không, ReLU vẫn cho đầu ra liên tục. Khi kiểm tốc độ ở đúng góc em sẽ báo riêng hai phía thay vì đòi một số duy nhất.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-2-dao-ham", "5.2 — The derivative: slope, rate of change and numerical derivatives", "5.2 — Đạo hàm: độ dốc, tốc độ thay đổi và đạo hàm số"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
