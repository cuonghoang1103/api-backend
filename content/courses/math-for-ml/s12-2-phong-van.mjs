import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["In an interview someone draws two arrows and asks why the LabFlow recommender ranked a particular room first. You remember the name of the operation but can’t find your opening sentence. We’ll practice answering with a sketch, a small numerical example and 1 line of math, then work through thirty questions that invite follow-ups.", "Trong buổi phỏng vấn, người đối diện vẽ hai mũi tên rồi hỏi tại sao bộ gợi ý LabFlow lại xếp một phòng lên đầu. Bạn nhớ tên phép tính nhưng chưa biết nói câu đầu tiên thế nào. Ta sẽ tập trả lời bằng một hình, một ví dụ số và một dòng toán, rồi dùng 30 câu để luyện cách xử lý khi người hỏi đổi giả thiết."],
  noiDung: [
    h("Draw before naming the formula",
      "Vẽ trước khi nói tên công thức"),
    p("Suppose a user needs two seats and 1 screen. Room A has two seats and 1 screen. Room B has four seats and no screen. Represent the requests and rooms as pairs of numbers. Notice that A points in exactly the requested direction while B is longer and horizontal.",
      "Giả sử người dùng cần hai chỗ ngồi và 1 màn hình. Ta ghi nhu cầu thành hai số, rồi ghi phòng A có hai chỗ và 1 màn hình, phòng B có 4 chỗ và không màn hình. Nhìn mũi tên của A trùng hướng nhu cầu còn B dài hơn và nằm ngang."),
    hinh({x:[-.5,5],y:[-.5,2.5],vuong:true,ve:[{mui:[[0,0],[4,0]],mau:"cam",chu:"B"},{mui:[[0,0],[2,1]],chu:["A / request","A / nhu cầu"],lech:[10,-15]}]},
      "Two ranking rules can choose different rooms.",
      "Hai cách xếp hạng có thể chọn hai phòng khác nhau."),
    p("Multiplying matching entries and adding gives 5 for A and 8 for B. That dot product is written q·r for request q and room r. To compare directions alone, divide by both vector lengths. This cosine similarity gives 1 for A and about 0.894 for B.",
      "Nếu cộng tích từng cặp số, A được 5 còn B được 8. Phép ấy gọi là tích vô hướng, viết q·r với q là nhu cầu và r là phòng. Nếu chỉ muốn so hướng, ta chia tích ấy cho độ dài của cả hai mũi tên, được cosine bằng 1 cho A và khoảng 0,894 cho B."),
    p("The natural follow-up is which room deserves first place. If a screen is mandatory, filter B out before ranking because a high score cannot supply missing equipment. When the interviewer changes the objective, identify which part of your answer needs to change too. If a screen is merely a preference and a whiteboard would do, you can keep both rooms and ask how much weight to give equipment.",
      "Phòng nào nên đứng đầu? Nếu màn hình là điều kiện bắt buộc thì ta lọc B trước khi xếp, vì điểm toán học cao không bù được thiết bị thiếu. Khi người phỏng vấn đổi mục tiêu, hãy nói rõ phần nào trong câu trả lời của mình cũng phải đổi. Nếu khách chấp nhận bảng trắng, ta có thể giữ cả hai phòng và hỏi thêm về ưu tiên thiết bị."),
    h("Ten questions about geometry and tables",
      "10 câu về hình và bảng số"),
    p("Here is the first practice round. Cover the right column, sketch an arrow or a row of numbers and then uncover the sample reply. Each answer leaves room for a follow-up.",
      "Các câu dưới đây là lượt luyện đầu tiên. Bạn có thể che cột bên phải, vẽ một mũi tên hoặc một hàng số rồi mới mở lời đáp mẫu. Mỗi lời đáp để ngỏ một chi tiết cho người hỏi đào sâu."),
    bang([["Question", "Câu hỏi"], ["Spoken answer", "Cách nói"]],
      [["1. What does a dot product measure?", "1. Tích vô hướng đo gì?"], ["“I multiply matching coordinates and add them. Aligned arrows score positively, and stretching one of them increases that score.”", "“Em nhân từng cặp rồi cộng. Cùng hướng thì kéo dài một mũi tên sẽ tăng điểm.”"]],
      [["2. When would you use cosine?", "2. Khi nào dùng cosine?"], ["“I’d use it when direction matters more than length. A matches perfectly, but I need a separate rule for zero vectors because their length would make the denominator 0.”", "“Em so hướng khi độ dài ít quan trọng. Với vector 0, em phải xử lý riêng vì độ dài bằng 0 làm mẫu số bằng 0.”"]],
      [["3. How do L1 and L2 differ?", "3. Chuẩn L1 khác L2 thế nào?"], ["“Three blocks east and 4 north give a walking distance of 7, the L1 norm. The straight-line distance is 5, the L2 norm.”", "“Đi ba ô ngang 4 ô dọc thì L1 bằng 7. Đi thẳng dài 5, đó là L2.”"]],
      [["4. What is projection?", "4. Phép chiếu là gì?"], ["“I drop a vector’s shadow onto a line. For a point 3 across and 4 up, the horizontal shadow has length 3 and the remaining four is perpendicular.”", "“Em thả bóng lên trục ngang. Điểm 3 ngang 4 dọc cho bóng dài 3 và phần dư đứng dài 4.”"]],
      [["5. Why must matrix dimensions match?", "5. Vì sao nhân bảng phải khớp chiều?"], ["“Every input row has to pair up with one weight column. Three features require three weights per output. Four rows and 2 outputs give eight cells.”", "“Em ghép mỗi hàng với một cột. Ba đặc trưng cần ba trọng số cho mỗi đầu ra. 4 hàng và hai đầu ra cho 8 ô.”"]],
      [["6. What does rank tell you?", "6. Hạng cho biết gì?"], ["“If head count is always twice group count, it adds no independent direction. Rank counts the independent directions in the table.”", "“Em đếm số hướng độc lập. Nếu số người luôn gấp đôi số nhóm thì hai cột chỉ góp một hướng.”"]],
      [["7. What is an eigenvector?", "7. Vector riêng là gì?"], ["“I look for a nonzero arrow that stays on its original line after transformation. If it doubles in length without reversing, its eigenvalue is 2.”", "“Em tìm mũi tên khác 0 vẫn nằm trên đường cũ sau biến đổi. Dài gấp đôi cùng chiều thì trị riêng bằng 2.”"]],
      [["8. Which direction does PCA choose?", "8. PCA chọn hướng nào?"], ["“I center the cloud and find the direction with the greatest projected variance. It’s an eigenvector of the covariance matrix for the largest eigenvalue.”", "“Em trừ tâm rồi tìm hướng có phương sai hình chiếu lớn nhất. Đó là hướng riêng ứng với trị riêng lớn nhất của ma trận hiệp phương sai.”"]],
      [["9. How does SVD help with compression?", "9. SVD giúp nén bằng cách nào?"], ["“I separate the matrix into orthogonal directions with their own stretches. Keeping a few large stretches lets me approximate the table using fewer numbers.”", "“Em giữ vài hướng có độ giãn lớn nhất. Nhờ vậy em dựng gần đúng bảng bằng ít số hơn.”"]],
      [["10. Why avoid an explicit inverse?", "10. Vì sao tránh nghịch đảo?"], ["“If I only need a solution, I solve the system directly. When columns nearly coincide I also check sensitivity because small noise can move coefficients dramatically.”", "“Em giải hệ trực tiếp khi chỉ cần nghiệm. Nếu hai cột gần trùng, em còn kiểm độ nhạy với nhiễu.”"]]),
    h("Ten questions about learning",
      "10 câu về việc học"),
    p("Suppose we predict two cable sets and the session uses 4. Prediction minus observation is negative 2, giving a squared error of 4. Raise the forecast by 1 and the penalty drops to 1. Look to the left of the minimum to see why a negative slope leads to a larger prediction.",
      "Giả sử ta dự đoán 2 bộ dây nhưng phòng dùng 4. Lỗi dự báo trừ thực tế là −2, bình phương lên được 4. Nếu tăng dự báo thêm 1 thì mức phạt còn 1. Nhìn đường cong ở bên trái đáy để thấy vì sao độ dốc âm lại dẫn tới bước tăng dự báo."),
    hinh({x:[1,7],y:[0,10],truc:["Forecast","Dự báo","Penalty","Mức phạt"],ve:[{ham:x=>(x-4)**2},{diem:[[2,4],[3,1],[4,0]],mau:"cam"},{mui:[[2,4],[3,1]],mau:"la"}]},
      "A step right brings the forecast closer to the observation.",
      "Bước sang phải đưa dự báo gần giá trị thật hơn."),
    p("Here the slope is twice the error, or negative 4. With forecast x and penalty L, dL/dx = 2(x−4) says the penalty’s rate of change with forecast is twice the deviation from 4. When several controls affect a prediction, collect their slopes in the gradient.",
      "Ở đây độ dốc bằng hai lần sai số, tức −4. Đặt dự báo là x và mức phạt là L, dòng dL/dx = 2(x−4) đọc là tốc độ đổi của mức phạt theo dự báo bằng hai lần chênh lệch với 4. Khi nhiều nút cùng điều khiển dự báo, ta gom các độ dốc thành gradient."),
    bang([["Question", "Câu hỏi"], ["Spoken answer", "Cách nói"]],
      [["11. Where does the gradient point?", "11. Gradient chỉ hướng nào?"], ["“I picture a hillside. With Euclidean distance the gradient points locally uphill fastest, so I step in the opposite direction to lower the loss.”", "“Em hình dung mặt đồi. Gradient chỉ hướng dốc lên nhanh nhất tại chỗ theo khoảng cách Euclid. Vì vậy em bước ngược lại để giảm loss.”"]],
      [["12. What if the learning rate is too high?", "12. Tốc độ học quá lớn thì sao?"], ["“From 2, subtracting the slope of minus 4 with a rate of 2 takes me to 10. I overshoot the minimum at 4 and the penalty jumps from 4 to 36.”", "“Em bước từ 2 tới 10 khi trừ hai lần độ dốc −4. Vượt đáy ở 4 làm mức phạt tăng lên 36.”"]],
      [["13. When do you use the chain rule?", "13. Quy tắc chuỗi dùng khi nào?"], ["“If a control changes the score threefold and the score changes loss twofold, the combined sensitivity is 6. I multiply slopes along the path.”", "“Em nhân độ dốc dọc đường tính. 2 chặng có độ dốc 3 và 2 cho độ dốc chung 6.”"]],
      [["14. What does backprop do?", "14. Backprop làm gì?"], ["“I work backward from the loss and multiply derivatives through each operation. If a weight feeds two branches, I add their gradient contributions.”", "“Em truyền đạo hàm từ loss về đầu vào. 2 nhánh dùng chung trọng số thì em cộng 2 đóng góp.”"]],
      [["15. How do you check gradients?", "15. Kiểm gradient thế nào?"], ["“I perturb one weight equally in both directions and divide the loss difference by twice the step. I compare that estimate with my derivative at a smooth point.”", "“Em nhích một trọng số theo hai chiều. Chênh lệch loss chia hai lần bước cho độ dốc gần đúng ở chỗ trơn.”"]],
      [["16. Why use mini-batches?", "16. Vì sao chia lô nhỏ?"], ["“I estimate the direction from a subset instead of waiting for the full dataset. The update is noisier, but it arrives sooner and needs less memory.”", "“Em ước lượng hướng từ một nhóm mẫu. Bước học nhiễu hơn nhưng cập nhật sớm và ít tốn bộ nhớ.”"]],
      [["17. What does momentum add?", "17. Momentum giúp gì?"], ["“I carry some of the previous motion like a rolling ball. Opposite steps can cancel some oscillation while consistent steps build speed.”", "“Em giữ đà như viên bi lăn. Hai bước ngược nhau bớt rung, bước cùng hướng tích luỹ.”"]],
      [["18. What does Adam track?", "18. Adam theo dõi gì?"], ["“I track moving averages of gradients and squared gradients with an early bias correction. The second average helps adapt each weight’s step size.”", "“Em theo dõi trung bình trượt của gradient và bình phương gradient. Em sửa độ lệch ban đầu rồi điều chỉnh từng bước.”"]],
      [["19. Is a zero gradient enough?", "19. Gradient bằng 0 đã đủ chưa?"], ["“I’d also inspect curvature. At a saddle one direction goes up and another goes down even though both slopes vanish at the center.”", "“Em còn xem độ cong. Giữa yên ngựa, độ dốc bằng 0 nhưng một hướng lên, hướng kia xuống.”"]],
      [["20. What does L2 regularization do?", "20. L2 có tác dụng gì?"], ["“I penalize squared weights. Large coefficients feel a stronger pull toward 0, and I may give up some training fit in return.”", "“Em phạt bình phương trọng số để kéo hệ số lớn về gần 0. Độ khớp trên tập học có thể giảm.”"]]),
    h("Eight questions about probability and evaluation",
      "8 câu về xác suất và đánh giá"),
    p("Out of 100 room checks, only 2 involve faults. The model finds both but raises eight false alarms, so only 2 of 10 warnings are correct. If the interviewer asks why the coordinator still complains despite perfect detection, point to the eight visits to rooms that were working normally.",
      "Trong 100 lượt kiểm tra phòng, chỉ 2 lượt thật sự có sự cố. Máy bắt được cả hai nhưng báo nhầm 8 lần, vậy trong 10 cảnh báo chỉ có hai lần đúng. Nếu người phỏng vấn hỏi tại sao máy bắt đủ lỗi mà người trực vẫn than phiền, hãy chỉ vào 8 lần họ phải đi kiểm tra phòng đang hoạt động bình thường."),
    bang([["Question", "Câu hỏi"], ["Spoken answer", "Cách nói"]],
      [["21. What does Bayes change about the question?", "21. Bayes giúp đổi câu hỏi thế nào?"], ["“I switch from the chance of an alert given a fault to the chance of a fault given an alert. With ten alerts and 2 real faults the second probability is only 20 percent.”", "“Em đổi từ xác suất báo khi có lỗi sang xác suất lỗi khi có báo. Hai lỗi trong 10 cảnh báo cho 20 phần trăm.”"]],
      [["22. What is MLE?", "22. MLE là gì?"], ["“I choose parameters that make the observed data most likely. For independent coin tosses with three heads out of four I’d choose a head probability of 3/4.”", "“Em chọn tham số làm dữ liệu dễ xuất hiện nhất. Với ba lần sấp trên 4 lượt độc lập, em chọn xác suất ra sấp là 3/4.”"]],
      [["23. What does MAP add?", "23. MAP thêm gì?"], ["“I incorporate prior beliefs about the parameter and find the peak after observing data. With few tosses the prior can have considerable influence.”", "“Em thêm tiên nghiệm rồi tìm đỉnh phân phối sau khi thấy dữ liệu. Ít mẫu thì tiên nghiệm có thể ảnh hưởng mạnh.”"]],
      [["24. What does cross-entropy penalize?", "24. Cross-entropy phạt điều gì?"], ["“I average the negative log probabilities assigned to the true answers. Giving the right answer 1/4 costs much more than giving it 3/4.”", "“Em lấy trung bình âm log xác suất đáp án thật. 1/4 bị phạt nặng hơn 3/4.”"]],
      [["25. Is KL symmetric?", "25. KL có đối xứng không?"], ["“No. I take the expectation under the first distribution, so swapping the order also changes the weights in the average.”", "“Không ạ. Em lấy trung bình theo phân phối đầu nên đổi thứ tự sẽ đổi trọng số.”"]],
      [["26. How do bias and variance differ?", "26. Bias và variance khác nhau thế nào?"], ["“I picture repeated shots at a target. Bias is how far the center of the shots sits from the target. Variance describes how widely the shots scatter around that center.”", "“Em hình dung bia bắn. Bias là độ lệch tâm các phát, variance là độ tản quanh tâm ấy.”"]],
      [["27. When can accuracy mislead?", "27. Khi nào accuracy đánh lừa ta?"], ["“When only 2 checks in a hundred have faults, always predicting normal gets ninety-eight right. I’d also count missed faults and false alarms.”", "“Đoán luôn bình thường vẫn đúng 98 lượt nếu chỉ 2 lượt lỗi. Em sẽ đếm thêm số lỗi bỏ sót và báo nhầm.”"]],
      [["28. Does correlation establish cause?", "28. Tương quan có chứng minh nguyên nhân?"], ["“Power and temperature both rise when the room fills up. Occupancy could affect both, so I’d need an appropriate study before claiming causation.”", "“Điện và nhiệt cùng tăng khi phòng đông. Em cần nghiên cứu thêm vì số người có thể tác động lên cả 2.”"]]),
    h("Checking a spoken answer with numbers",
      "Kiểm câu trả lời bằng số"),
    chay(`import numpy as np

q = np.array([2., 1.])
rooms = np.array([[2., 1.], [4., 0.]])
dots = rooms @ q
lengths = np.linalg.norm(rooms, axis=1)
print(dots, (dots / (lengths * np.linalg.norm(q))).round(4))
for x in [2, 3, 4, 10]:
    print(x, (x-4)**2, 2*(x-4))
print("precision", 2/10, "recall", 2/2)`,
      `[5. 8.] [1.     0.8944]
2 4 -4
3 1 -2
4 0 0
10 36 12
precision 0.2 recall 1.0`, "python"),
    p("The q line records the request and rooms holds one row per room. The dot products give A and B scores of 5 and 8. Lengths measures each room vector, and dividing by both lengths lets us compare directions. The loop then switches to the cable example, printing the forecast, penalty and slope to check question 12.",
      "Dòng q ghi nhu cầu, còn rooms đặt phòng A và B thành hai hàng để dots tính điểm cho cả hai lần lượt là 5 và 8. Dòng lengths đo độ dài từng phòng, rồi phép chia cho cả độ dài nhu cầu giúp ta so hướng. Vòng lặp sau đó chuyển sang ví dụ dây nối, in dự báo, mức phạt và độ dốc để kiểm câu 12."),
    p("The last line computes precision, the fraction of alerts that are correct, and recall, the fraction of actual faults detected. Their numerators agree but they answer different questions. When the interviewer changes the fault count, redraw the counts before answering.",
      "Dòng cuối tính precision, phần cảnh báo đúng trong số lần báo, và recall, phần lỗi thật được bắt trong số lỗi thật. Hai con số dùng cùng tử số nhưng trả lời hai câu hỏi rất khác nhau. Khi người hỏi đổi số lỗi thật, hãy vẽ lại bảng đếm trước khi trả lời."),
    loi("Memorizing that the gradient points downhill can produce a sign error in code. Keep the forecast of 2 against an actual 4 in mind. A useful update must raise the prediction. A numeric check can help you recover even under pressure.",
      "Học thuộc câu “gradient chỉ hướng giảm” khiến ta đổi sai dấu lúc viết mã. Hãy giữ ví dụ dự báo 2, thực tế 4 trong đầu, vì bước sửa phải làm dự báo tăng. Một kiểm tra bằng số thường giúp bạn tự sửa ngay cả khi đang căng thẳng."),
  ],
  may: true, phut: 40,
  viec: [
    ["Choose six table questions and the final two below. Record a one-minute answer to each with a sketch or numeric example and 1 condition that would change your answer.", "Chọn 6 câu trong bảng và hai câu cuối bài. Ghi âm mỗi đáp án trong 1 phút, có hình hoặc ví dụ số và một điều kiện làm câu trả lời thay đổi."],
    ["Change B to 4 seats and 2 screens and rerun the calculation. Reduce false alarms from 8 to 2 while retaining both detections and explain the two metrics again.", "Đổi phòng B thành 4 chỗ và 2 màn hình rồi chạy lại. Đổi thêm số cảnh báo nhầm từ 8 xuống 2, giữ nguyên số lỗi bắt được và nói lại 2 chỉ số."],
  ],
  giai: [
    p("Room B now has a dot product of 10 and a cosine of 1 like A because both point in the same direction. Cosine alone gives a tie, so I’d ask about capacity or cost to break it.",
      "Phòng B giờ có tích vô hướng 10, còn cosine bằng 1 như A vì hai mũi tên cùng hướng. Nếu chỉ xếp theo cosine thì hai phòng hoà, nên em sẽ hỏi thêm về sức chứa hoặc chi phí để phá hoà."),
    p("Two correct alerts out of four raise precision to 0.5. Recall remains one because both faults are still detected. A good answer identifies which denominator changed.",
      "Hai cảnh báo đúng trong 4 lần báo đưa precision lên 1/2. Recall vẫn bằng 1 vì cả hai lỗi đều được bắt. Lời đáp tốt nói rõ mẫu số đổi ở đâu thay vì chỉ đọc tên hai thước đo."),
  ],
  tuKiem: [
    [["What belongs in a short answer?", "Một câu trả lời ngắn cần gì?"], ["State the idea and give a checkable number. Make any essential assumption explicit before drawing a conclusion.", "Nêu ý bằng lời rồi cho một con số kiểm được. Khi có giả thiết quan trọng, nói rõ nó trước khi kết luận."]],
    [["Why does A win on cosine?", "Vì sao A thắng theo cosine?"], ["A points exactly along the request and so has cosine 1. B is longer but lacks the screen component.", "Nhu cầu và A cùng hướng nên cosine bằng 1. B dài hơn nhưng thiếu thành phần màn hình."]],
    [["Why does a learning rate of two increase error?", "Vì sao bước học 2 làm tăng lỗi?"], ["It sends the prediction to 10, six units from the minimum. Squaring the new distance gives 36.", "Bước ấy đưa dự báo tới 10, cách đáy 6 đơn vị. Bình phương khoảng cách mới thành 36."]],
    [["What if one of two faults is missed?", "Nếu máy bỏ sót một trong hai lỗi?"], ["Recall falls to 0.5 because only 1 fault is caught. Precision depends on the false alarm count.", "Recall còn 0,5 vì chỉ bắt một lỗi. Precision còn tuỳ số cảnh báo nhầm."]],
  ],
  phongVan: [
    [["29. Why scale attention by the square root of dimension?", "29. Vì sao attention chia cho căn số chiều?"], ["“I imagine independent contributions with mean 0 and unit variance. With 64 dimensions the sum has standard deviation 8, so I divide by 8 to keep softmax away from its flat extremes.”", "“Em hình dung mỗi chiều góp một điểm ngẫu nhiên độc lập, trung bình 0 và phương sai 1. Với 64 chiều, độ lệch chuẩn của tổng là 8 nên em chia 8 để tránh đẩy softmax vào vùng quá phẳng.”"]],
    [["30. Training looks great but new predictions fail. What do you do?", "30. Model học rất tốt nhưng gặp dữ liệu mới lại sai, em làm gì?"], ["“I’d check the split first, especially when neighboring hours belong to the same incident. If the training and validation gap persists, I’d try a simpler model and compare on the same validation set.”", "“Em kiểm cách chia dữ liệu trước, nhất là khi các giờ liền nhau cùng thuộc một sự cố. Nếu khoảng cách giữa điểm học và điểm kiểm vẫn lớn, em thử mô hình đơn giản hơn rồi so trên cùng tập kiểm.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-12-3-hoc-tiep", "12.3 — Where to go next: real courses and books (there is no \"math for ML\" certificate)", "12.3 — Học tiếp ở đâu: khoá và sách có thật (không có chứng chỉ \"toán cho ML\")"),
  lien: [
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
    link("math-for-ml", "math-ml-6-2-jacobian-hessian", "6.2 — Jacobian and Hessian matrices", "6.2 — Ma trận Jacobian và Hessian"),
    link("math-for-ml", "math-ml-8-3-bayes", "8.3 — Bayes' theorem and the base-rate trap", "8.3 — Định lý Bayes và cái bẫy tỉ lệ nền"),
    link("machine-learning", "ml-8-4-so-sanh-mo-hinh", "8.4 — Comparing models fairly", "8.4 — So sánh các mô hình một cách công bằng"),
  ],
});
