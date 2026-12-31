import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["The model predicts 54 minutes of room use and the clock says 50. It knows to lower the estimate, yet it jumps to 46 and then straight back to 54. You’ll learn to recognize this pattern in a training trace and choose a step that breaks the cycle.", "Mô hình đoán nhóm sẽ dùng phòng 54 phút, còn đồng hồ ghi 50. Máy biết cần hạ dự đoán nhưng cứ sửa xong lại đoán 46 rồi quay về 54. Bài này giúp bạn nhận ra lỗi ấy từ lịch sử học và chọn bước đi vừa đủ để thoát khỏi vòng lặp."],
  noiDung: [
    h("How far should we step?", "Đi xuống bao xa?"),
    p("Take an imagined booking with 50 minutes of use, measured in the same units as minutes_used in the data from lesson 0.1. Instead of adjusting several weights, give the model a single dial that sets the prediction in minutes. The original table comes from " + duLieu[0], "Hãy lấy 1 lượt giả định có 50 phút sử dụng, cùng đơn vị với minutes_used trong bộ dữ liệu ở bài 0.1. Thay vì chỉnh nhiều trọng số cùng lúc, mình cho mô hình đúng 1 núm để đặt số phút dự đoán. Bảng gốc được tạo ở " + duLieu[1]),
    p("An error of four minutes costs four times four, or 16 points of loss. An error of two costs just four points, so reaching 52 on the first update would cut the penalty by three quarters. Compare the arrow ending at 52 with the one that crosses the valley.", "Lệch 4 phút thì điểm phạt, hay loss, bằng 4 nhân 4 là 16. Lệch 2 phút chỉ mất 4 điểm, nên nếu lần sửa đầu đưa ta tới 52 thì đã giảm được 3/4 mức phạt. Hãy nhìn hai mũi tên trên đường cong, một mũi đi tới 52 và một mũi băng qua đáy."),
    hinh({"x": [45, 55], "y": [0, 26], "truc": ["Minutes", "Phút", "Loss", "Điểm"], "ve": [{"ham": (t) => (t - 50) ** 2}, {"mui": [[54, 16], [52, 4]], "mau": "la"}, {"mui": [[54, 16], [46, 16]], "mau": "cam"}, {"diem": [[46, 16], [54, 16], [52, 4]], "mau": "tim"}]}, "Two updates from the same starting point, with arrowheads marking the results.", "Hai cách sửa từ cùng điểm xuất phát, với đầu mũi tên chỉ kết quả."),
    p("The long arrow ends at the same height of 16 despite starting in the right direction. Direction and distance are separate choices. The derivative supplies the local slope, while the learning rate controls how much of that slope we use to adjust the dial.", "Đầu mũi tên dài vẫn cao 16 dù đã đi đúng hướng lúc đầu. Đây là chỗ dễ nhầm giữa hướng và khoảng cách. Đạo hàm cho biết độ dốc tại chỗ, còn tốc độ học, tiếng Anh là learning rate, quyết định ta dùng bao nhiêu phần của độ dốc ấy để chỉnh núm."),
    p("If the desk tells us we’ve overestimated by 4 minutes, why not simply subtract 4 and finish? With one slip and one adjustable number, that works beautifully. The difficulty appears when the same setting has to serve many bookings. Shortening the estimate for one group can make it too short for another. We need a way to decide which adjustment helps the collection of bookings as a whole. The single dial gives us a place to practice that decision before the model has more than one input.", "Nếu người trực bảo mình đang đoán thừa 4 phút, sao không trừ thẳng 4 rồi xong? Với một phiếu và 1 núm chỉnh thì đúng là làm được. Cái khó xuất hiện khi cùng 1 núm phải phục vụ nhiều phiếu, vì rút ngắn thời lượng dự đoán cho nhóm này có thể khiến nhóm khác bị đoán thiếu."),
    p("At 54 the slope of squared loss is eight, twice the four-minute error. With a learning rate of one quarter, we take a quarter of eight and subtract those two minutes from 54 to reach 52. The slope is now four, so the next step subtracts only one and lands at 51.", "Ở 54, độ dốc của điểm phạt bình phương là 8, tức gấp hai lần phần lệch 4 phút. Chọn tốc độ học 1/4, ta lấy 1/4 của 8 là 2 rồi trừ khỏi 54 để được 52. Tới đây độ dốc còn 4, nên lần sau chỉ trừ 1 và tới 51."),
    p("This repeated update is gradient descent. We move against the gradient, the list of slopes for the adjustable controls. Read t_new = t − ηg as the new prediction equals the current prediction t minus learning rate η times slope g. A negative slope makes the subtraction increase the prediction.", "Cách lặp này gọi là gradient descent, tức đi ngược hướng gradient, danh sách độ dốc theo các núm chỉnh. Viết t_mới = t − ηg, ta đọc là dự đoán mới bằng dự đoán hiện tại t trừ tốc độ học η nhân độ dốc g. Khi g âm, phép trừ làm dự đoán tăng lên."),
    p("Read the update from the right. At 54 the slope is positive, so we subtract a positive amount. At 46 the slope is negative, and subtracting a negative amount adds it back. That single line of code handles both sides of the valley without a separate branch for direction. If we replaced subtraction with addition, a prediction that was already too high would climb even higher. The sign of the update is therefore one of the first things I check when a training trace goes wrong.", "Mình thử đọc phép cập nhật từ phải sang trái. Ở 54, độ dốc dương nên phần đem trừ cũng dương, còn ở 46 độ dốc âm nên trừ đi lại thành cộng. Điều hay là ta dùng cùng một dòng mã cho cả hai phía mà không phải viết thêm điều kiện để chọn hướng."),
    h("Reading three training traces", "Đọc dấu vết của ba lần học"),
    p("Keep the starting point fixed and try three rates. At step three one trace nearly touches the bottom, another is still quite high and a third is flat. That flat line can hide a prediction that is changing dramatically.", "Giữ nguyên điểm xuất phát rồi thử 3 tốc độ. Nhìn vào điểm cuối ở bước thứ ba, bạn sẽ thấy một đường gần chạm đáy, một đường còn khá cao và một đường nằm ngang. Đường nằm ngang có thể che giấu việc dự đoán đang đổi rất mạnh."),
    hinh({"x": [0, 3.5], "y": [0, 19], "truc": ["Step", "Bước", "Loss", "Điểm"], "ve": [{"gay": [[0, 16], [1, 4], [2, 1], [3, 0.25]], "mau": "la"}, {"gay": [[0, 16], [1, 12.96], [2, 10.4976], [3, 8.503056]], "mau": "xanh"}, {"gay": [[0, 16], [1, 16], [2, 16], [3, 16]], "mau": "cam"}]}, "From bottom to top at step three, the rates are 0.25, 0.05 and 1.", "Từ dưới lên ở bước ba, tốc độ học lần lượt là 0,25, 0,05 và 1."),
    p("The rate of 0.05 produces short steps and slow progress. A rate of one takes us across the bottom and leaves us just as far away as before. Print both the prediction and the loss to see what the loss curve alone misses.", "Tốc độ 0,05 cho mỗi bước đi ngắn nên điểm giảm chậm. Tốc độ 1 khiến ta đi qua đáy rồi trở lại đúng khoảng cách cũ. Hãy in cả dự đoán lẫn điểm để nhìn ra chuyện mà đồ thị điểm phạt bỏ sót."),
    p("Look closely at the blue trace. The vertical gaps between consecutive points shrink. The first update moves the prediction from 54 to 53.6, leaving an error of 3.6 minutes. The next slope is smaller, so even with the same learning rate the program moves a shorter distance. This explains why a fixed learning rate can produce a changing sequence of steps. If we only recorded the last point, we’d lose the evidence that the model was making steady progress all along.", "Nhìn kỹ đường xanh, bạn sẽ thấy khoảng cách giữa 2 điểm liên tiếp nhỏ dần. Bước đầu chỉ hạ dự đoán từ 54 xuống 53,6, nên phần lệch còn 3,6 phút. Lần kế tiếp độ dốc đã nhỏ hơn, thành ra dù giữ nguyên tốc độ học, máy cũng đi ít hơn trước."),
    chay(`for rate in [0.25, 0.05, 1]:
    t = 54
    trace = []
    for step in range(4):
        trace.append((round(t, 3), round((t - 50) ** 2, 3)))
        slope = 2 * (t - 50)
        t -= rate * slope
    print(rate, trace)`, `0.25 [(54, 16), (52.0, 4.0), (51.0, 1.0), (50.5, 0.25)]
0.05 [(54, 16), (53.6, 12.96), (53.24, 10.498), (52.916, 8.503)]
1 [(54, 16), (46, 16), (54, 16), (46, 16)]`, "python"),
    p("The outer loop resets t and the log called trace for each rate. The inner loop records the starting point and three subsequent results, each pair containing minutes and loss. The slope line measures the current incline and the next line updates t. The last update thus comes after the final recorded point.", "Vòng ngoài đặt lại t và sổ ghi trace cho mỗi tốc độ. Vòng trong ghi điểm ban đầu cùng ba kết quả sau đó, mỗi cặp gồm số phút và điểm phạt. Dòng slope đo dốc tại vị trí hiện tại rồi dòng kế cập nhật t, nên lần cập nhật cuối diễn ra sau điểm cuối được ghi."),
    p("Try checking the append line by covering the rest of the printed trace. The first pair has to be 54 and 16 because the program has yet to make an adjustment. If we moved the recording line below the subtraction, the first pair for rate 0.25 would be 52 and 4. A colleague comparing the runs could then believe they had started at different points. When sharing a training plot, say whether step zero means the initial state or the result of the first update.", "Bạn có thể tự kiểm dòng append bằng cách che phần còn lại của bảng in. Cặp đầu phải là 54 và 16 vì khi ấy máy chưa chỉnh gì. Nếu đưa dòng ghi xuống sau phép trừ, cặp đầu của tốc độ 0,25 sẽ thành 52 và 4, khiến người đọc tưởng mô hình đã bắt đầu ở một chỗ khác."),
    loi("Increasing the rate because training feels slow can make loss climb instead. A first jump to 44 turns a four-minute error into a six-minute one. Repeating that update only makes matters worse.", "Tăng tốc độ vì thấy học chậm có thể khiến điểm phạt tăng nhanh hơn cả lúc đầu. Nếu bước đầu nhảy tới 44, sai số đã từ 4 thành 6 phút, nên chạy thêm nhiều bước với cùng cách chỉnh sẽ làm tình hình tệ hơn."),
    p("With many weights, directions can have very different slopes. Optimizers such as momentum use previous movement, while Adam adjusts steps using accumulated information about gradients. When reading a language model training log, also check performance on held-out examples. Lower training loss alone gives little assurance about new questions.", "Khi mô hình có nhiều trọng số, mỗi hướng có thể dốc khác nhau. Các cách tối ưu như momentum dùng thêm hướng đi trước đó, còn Adam điều chỉnh bước theo thông tin tích luỹ về độ dốc. Khi đọc nhật ký học của mô hình ngôn ngữ, hãy xem cả điểm trên dữ liệu giữ riêng vì giảm điểm lúc học chưa đảm bảo trả lời tốt câu mới."),
    p("At LabFlow the loss on familiar slips may keep falling while predictions on new bookings get worse. Increasing the learning rate just to make the first curve fall faster would miss the question that matters to the desk. Keep a separate set of bookings for checking progress at comparable steps. If the second curve starts climbing, look at the earlier predictions before deciding how long to continue training.", "Ở LabFlow, mình có thể nhìn thấy điểm phạt giảm trên các phiếu đã dùng để học, trong khi các phiếu mới bắt đầu bị đoán lệch hơn. Lúc ấy, tăng tốc độ học chỉ để đường đầu xuống nhanh hơn sẽ bỏ qua chuyện quan trọng nhất với người trực. Ta cần một phần dữ liệu giữ riêng để so kết quả ở cùng mốc."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Try rates of 0.5 and 1.25 and predict where the first step will land. Sketch the first three points on paper, recording both minutes and loss.", "Thử tốc độ 0,5 và 1,25, đoán trước một bước sẽ đưa dự đoán tới đâu. Vẽ lại 3 điểm đầu trên giấy rồi ghi cả số phút lẫn mức phạt."],
    ["Start at 46 instead and explain what changes sign. Compare penalties across the two starting points.", "Đổi điểm xuất phát thành 46 và giải thích điều gì đổi dấu. So lại điểm phạt giữa hai lần xuất phát."],
  ],
  giai: [
    p("Half of eight is four, so the first rate lands at the bottom immediately. At 1.25 we subtract ten, reach 44 and bounce up to 59. Symmetric starting points give the same penalties but reverse the initial direction.", "1/2 của 8 là 4 nên tốc độ 0,5 chạm đáy ngay. Với 1,25 ta trừ 10, tới 44 rồi bật lên 59. 2 điểm xuất phát đối xứng tạo ra cùng dãy điểm phạt, nhưng hướng đi ban đầu đảo ngược."),
    p("The outer loop changes the starting point. The next loop chooses a rate and resets t before the innermost loop records the trace. Without that reset, rate 1.25 would inherit the successful estimate of 50 from the preceding run. It would then sit at the bottom, hiding the very overshoot we wanted to see. This is a small example of why comparisons need a common starting point.", "Vòng lặp ngoài thay điểm xuất phát, vòng kế thay tốc độ rồi đặt lại t. Nhờ dòng đặt lại ấy, tốc độ 1,25 vẫn bắt đầu ở 54 trong lượt thử đầu, dù tốc độ 0,5 vừa đưa dự đoán về 50. Nếu quên đặt lại, cả hai cách sẽ đứng yên ở đáy và ta chẳng thấy lỗi nhảy quá xa."),
    chay(`for start in [54, 46]:
    for rate in [0.5, 1.25]:
        t = start
        for step in range(3):
            print(start, rate, step, t, (t - 50) ** 2)
            t -= rate * 2 * (t - 50)`, `54 0.5 0 54 16
54 0.5 1 50.0 0.0
54 0.5 2 50.0 0.0
54 1.25 0 54 16
54 1.25 1 44.0 36.0
54 1.25 2 59.0 81.0
46 0.5 0 46 16
46 0.5 1 50.0 0.0
46 0.5 2 50.0 0.0
46 1.25 0 46 16
46 1.25 1 56.0 36.0
46 1.25 2 41.0 81.0`, "python"),
  ],
  tuKiem: [
    [["Is the learning rate a fixed number of minutes to subtract?", "Tốc độ học có phải số phút luôn trừ đi không?"], ["It multiplies the current slope. As the slope changes, a fixed rate produces different step lengths.", "Nó nhân với độ dốc hiện tại. Vì độ dốc thay đổi, cùng tốc độ vẫn cho bước dài ngắn khác nhau."]],
    [["Why is the loss flat at rate one?", "Tại sao điểm nằm ngang ở tốc độ 1?"], ["The prediction alternates between 46 and 54. Both miss by four minutes and cost 16 points.", "Dự đoán đổi qua lại giữa 46 và 54. Cả hai lệch 4 phút nên cùng chịu 16 điểm."]],
    [["Is 0.5 always the best rate?", "Tốc độ 0,5 có luôn tốt nhất không?"], ["It happens to fit this curve. Changing the penalty can change the slope and the required step.", "Nó vừa khớp đường cong đang xét. Đổi cách tính điểm phạt có thể đổi độ dốc và bước cần đi."]],
    [["How long is the next step at the bottom?", "Tại đáy, bước tiếp theo dài bao nhiêu?"], ["The slope is zero, so the step length is zero. The estimate stays at 50 minutes.", "Độ dốc bằng 0 nên bước dài bằng 0. Dự đoán giữ nguyên 50 phút."]],
  ],
  phongVan: [
    [["What would you do if training loss kept rising?", "Bạn xử lý thế nào khi điểm học tăng liên tiếp?"], ["“I’d check the update sign and try a lower learning rate. I’d also inspect a few weights for oscillations that grow larger each time.”", "“Tôi sẽ kiểm dấu của bước cập nhật và thử giảm tốc độ học. Tôi cũng in vài trọng số để xem có đang nhảy qua lại với biên độ tăng dần không.”"]],
    [["Why look beyond the final loss?", "Vì sao chỉ nhìn điểm cuối chưa đủ?"], ["“I want to know whether training improved steadily or happened to stop on a good step. The trajectory and held-out score help me tell the difference.”", "“Tôi muốn biết mô hình tiến đều hay chỉ tình cờ dừng ở một bước tốt. Đường học và điểm trên tập giữ riêng giúp tôi phân biệt hai trường hợp.”"]],
  ],
  tiep: link("machine-learning", "ml-1-4-khi-nao-can-toan", "1.4 — How much math this course needs — and when to take Math for ML first", "1.4 — Khoá này cần bao nhiêu toán — và khi nào nên học khoá Math for ML trước"),
  lien: [
    link("math-for-ml", "math-ml-7-1-gradient-descent", "7.1 — Gradient descent from scratch, and the learning rate", "7.1 — Gradient descent tự viết, và tốc độ học"),
    link("math-for-ml", "math-ml-7-3-momentum-adam", "7.3 — Momentum, RMSProp and Adam — the math behind the optimizers", "7.3 — Momentum, RMSProp và Adam — toán đằng sau các optimizer"),
  ],
});
