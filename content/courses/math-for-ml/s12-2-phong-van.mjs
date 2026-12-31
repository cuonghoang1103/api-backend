import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["In an interview someone draws two arrows and asks why the LabFlow recommender ranked a particular room first. You remember the name of the operation but can’t find your opening sentence. We’ll practice answering with a sketch, a small numerical example and one line of math, then work through thirty questions that invite follow-ups.", "Trong buổi phỏng vấn, người đối diện vẽ hai mũi tên rồi hỏi tại sao bộ gợi ý LabFlow lại xếp một phòng lên đầu. Bạn nhớ tên phép tính nhưng chưa biết nói câu đầu tiên thế nào. Ta sẽ tập trả lời bằng một hình, một ví dụ số và một dòng toán, rồi dùng 30 câu để luyện cách xử lý khi người hỏi đổi giả thiết."],
  noiDung: [
    h("Draw before naming the formula",
      "Vẽ trước khi nói tên công thức"),
    p("Suppose a user needs two seats and one screen. Room A has two seats and one screen. Room B has four seats and no screen. Represent the requests and rooms as pairs of numbers. Notice that A points in exactly the requested direction while B is longer and horizontal.",
      "Giả sử người dùng cần hai chỗ ngồi và một màn hình. Ta ghi nhu cầu thành hai số, rồi ghi phòng A có hai chỗ và một màn hình, phòng B có bốn chỗ và không màn hình. Nhìn mũi tên của A trùng hướng nhu cầu còn B dài hơn và nằm ngang."),
    hinh({x:[-.5,5],y:[-.5,2.5],vuong:true,ve:[{mui:[[0,0],[4,0]],mau:"cam",chu:"B"},{mui:[[0,0],[2,1]],chu:["A / request","A / nhu cầu"],lech:[10,-15]}]},
      "Two ranking rules can choose different rooms.",
      "Hai cách xếp hạng có thể chọn hai phòng khác nhau."),
    p("Multiplying matching entries and adding gives five for A and eight for B. That dot product is written q·r for request q and room r. To compare directions alone, divide by both vector lengths. This cosine similarity gives one for A and about 0.894 for B.",
      "Nếu cộng tích từng cặp số, A được năm còn B được tám. Phép ấy gọi là tích vô hướng, viết q·r với q là nhu cầu và r là phòng. Nếu chỉ muốn so hướng, ta chia tích ấy cho độ dài của cả hai mũi tên, được cosine bằng một cho A và khoảng 0,894 cho B."),
    p("The natural follow-up is which room deserves first place. If a screen is mandatory, filter B out before ranking because a high score cannot supply missing equipment. When the interviewer changes the objective, identify which part of your answer needs to change too.",
      "Câu hỏi hay tiếp theo là phòng nào nên đứng đầu. Nếu màn hình là điều kiện bắt buộc thì ta lọc B trước khi xếp, vì điểm toán học cao không bù được thiết bị thiếu. Khi người phỏng vấn đổi mục tiêu, hãy nói rõ phần nào trong câu trả lời của mình cũng phải đổi."),
    h("Ten questions about geometry and tables",
      "Mười câu về hình và bảng số"),
    p("Here is the first practice round. Cover the right column, sketch an arrow or a row of numbers and then uncover the sample reply. Each answer leaves room for a follow-up.",
      "Các câu dưới đây là lượt luyện đầu tiên. Bạn có thể che cột bên phải, vẽ một mũi tên hoặc một hàng số rồi mới mở lời đáp mẫu. Mỗi lời đáp để ngỏ một chi tiết cho người hỏi đào sâu."),
    bang([["Question", "Câu hỏi"], ["Spoken answer", "Cách nói"]],
      [["1. What does a dot product measure?", "1. Tích vô hướng đo gì?"], ["“I multiply matching coordinates and add them. Aligned arrows score positively, and stretching one of them increases that score.”", "“Em nhân từng cặp rồi cộng. Cùng hướng thì kéo dài một mũi tên sẽ tăng điểm.”"]],
      [["2. When would you use cosine?", "2. Khi nào dùng cosine?"], ["“I’d use it when direction matters more than length. A matches perfectly, but I need a separate rule for zero vectors because their length would make the denominator zero.”", "“Em so hướng khi độ dài ít quan trọng. Vector không cần xử lý riêng vì mẫu số bằng không.”"]],
      [["3. How do L1 and L2 differ?", "3. Chuẩn L1 khác L2 thế nào?"], ["“Three blocks east and four north give a walking distance of seven, the L1 norm. The straight-line distance is five, the L2 norm.”", "“Đi ba ô ngang bốn ô dọc thì L1 bằng bảy. Đi thẳng dài năm, đó là L2.”"]],
      [["4. What is projection?", "4. Phép chiếu là gì?"], ["“I drop a vector’s shadow onto a line. For a point three across and four up, the horizontal shadow has length three and the remaining four is perpendicular.”", "“Em thả bóng lên trục ngang. Điểm ba ngang bốn dọc cho bóng dài ba và phần dư đứng dài bốn.”"]],
      [["5. Why must matrix dimensions match?", "5. Vì sao nhân bảng phải khớp chiều?"], ["“Every input row has to pair up with one weight column. Three features require three weights per output. Four rows and two outputs give eight cells.”", "“Em ghép mỗi hàng với một cột. Ba đặc trưng cần ba trọng số cho mỗi đầu ra. Bốn hàng và hai đầu ra cho tám ô.”"]],
      [["6. What does rank tell you?", "6. Hạng cho biết gì?"], ["“If head count is always twice group count, it adds no independent direction. Rank counts the independent directions in the table.”", "“Em đếm số hướng độc lập. Nếu số người luôn gấp đôi số nhóm thì hai cột chỉ góp một hướng.”"]],
      [["7. What is an eigenvector?", "7. Vector riêng là gì?"], ["“I look for a nonzero arrow that stays on its original line after transformation. If it doubles in length without reversing, its eigenvalue is two.”", "“Em tìm mũi tên khác không vẫn nằm trên đường cũ sau biến đổi. Dài gấp đôi cùng chiều thì trị riêng bằng hai.”"]],
      [["8. Which direction does PCA choose?", "8. PCA chọn hướng nào?"], ["“I center the cloud and find the direction with the greatest projected variance. It’s an eigenvector of the covariance matrix for the largest eigenvalue.”", "“Em trừ tâm rồi tìm hướng có phương sai hình chiếu lớn nhất. Đó là hướng riêng ứng với trị riêng lớn nhất của ma trận hiệp phương sai.”"]],
      [["9. How does SVD help with compression?", "9. SVD giúp nén bằng cách nào?"], ["“I separate the matrix into orthogonal directions with their own stretches. Keeping a few large stretches lets me approximate the table using fewer numbers.”", "“Em giữ vài hướng có độ giãn lớn nhất. Nhờ vậy em dựng gần đúng bảng bằng ít số hơn.”"]],
      [["10. Why avoid an explicit inverse?", "10. Vì sao tránh nghịch đảo?"], ["“If I only need a solution, I solve the system directly. When columns nearly coincide I also check sensitivity because small noise can move coefficients dramatically.”", "“Em giải hệ trực tiếp khi chỉ cần nghiệm. Nếu hai cột gần trùng, em còn kiểm độ nhạy với nhiễu.”"]]),
    h("Ten questions about learning",
      "Mười câu về việc học"),
    p("Suppose we predict two cable sets and the session uses four. Prediction minus observation is negative two, giving a squared error of four. Raise the forecast by one and the penalty drops to one. Look to the left of the minimum to see why a negative slope leads to a larger prediction.",
      "Giả sử ta dự đoán hai bộ dây nhưng phòng dùng bốn. Lỗi dự báo trừ thực tế là âm hai, bình phương lên được bốn. Nếu tăng dự báo thêm một thì mức phạt còn một. Nhìn đường cong ở bên trái đáy để thấy vì sao độ dốc âm lại dẫn tới bước tăng dự báo."),
    hinh({x:[1,7],y:[0,10],truc:["Forecast","Dự báo","Penalty","Mức phạt"],ve:[{ham:x=>(x-4)**2},{diem:[[2,4],[3,1],[4,0]],mau:"cam"},{mui:[[2,4],[3,1]],mau:"la"}]},
      "A step right brings the forecast closer to the observation.",
      "Bước sang phải đưa dự báo gần giá trị thật hơn."),
    p("Here the slope is twice the error, or negative four. With forecast x and penalty L, dL/dx = 2(x−4) says the penalty’s rate of change with forecast is twice the deviation from four. When several controls affect a prediction, collect their slopes in the gradient.",
      "Ở đây độ dốc bằng hai lần sai số, tức âm bốn. Đặt dự báo là x và mức phạt là L, dòng dL/dx = 2(x−4) đọc là tốc độ đổi của mức phạt theo dự báo bằng hai lần chênh lệch với bốn. Khi nhiều nút cùng điều khiển dự báo, ta gom các độ dốc thành gradient."),
    bang([["Question", "Câu hỏi"], ["Spoken answer", "Cách nói"]],
      [["11. Where does the gradient point?", "11. Gradient chỉ hướng nào?"], ["“I picture a hillside. With Euclidean distance the gradient points locally uphill fastest, so I step in the opposite direction to lower the loss.”", "“Em hình dung mặt đồi. Gradient chỉ hướng dốc lên nhanh nhất tại chỗ theo khoảng cách Euclid.”"]],
      [["12. What if the learning rate is too high?", "12. Tốc độ học quá lớn thì sao?"], ["“From two, subtracting the slope of minus four with a rate of two takes me to ten. I overshoot the minimum at four and the penalty jumps from four to thirty-six.”", "“Em bước từ hai tới mười khi trừ hai lần độ dốc âm bốn. Vượt đáy ở bốn làm mức phạt tăng lên 36.”"]],
      [["13. When do you use the chain rule?", "13. Quy tắc chuỗi dùng khi nào?"], ["“If a control changes the score threefold and the score changes loss twofold, the combined sensitivity is six. I multiply slopes along the path.”", "“Em nhân độ dốc dọc đường tính. Hai chặng có độ dốc ba và hai cho độ dốc chung sáu.”"]],
      [["14. What does backprop do?", "14. Backprop làm gì?"], ["“I work backward from the loss and multiply derivatives through each operation. If a weight feeds two branches, I add their gradient contributions.”", "“Em truyền đạo hàm từ loss về đầu vào. Hai nhánh dùng chung trọng số thì em cộng hai đóng góp.”"]],
      [["15. How do you check gradients?", "15. Kiểm gradient thế nào?"], ["“I perturb one weight equally in both directions and divide the loss difference by twice the step. I compare that estimate with my derivative at a smooth point.”", "“Em nhích một trọng số theo hai chiều. Chênh lệch loss chia hai lần bước cho độ dốc gần đúng ở chỗ trơn.”"]],
      [["16. Why use mini-batches?", "16. Vì sao chia lô nhỏ?"], ["“I estimate the direction from a subset instead of waiting for the full dataset. The update is noisier, but it arrives sooner and needs less memory.”", "“Em ước lượng hướng từ một nhóm mẫu. Bước học nhiễu hơn nhưng cập nhật sớm và ít tốn bộ nhớ.”"]],
      [["17. What does momentum add?", "17. Momentum giúp gì?"], ["“I carry some of the previous motion like a rolling ball. Opposite steps can cancel some oscillation while consistent steps build speed.”", "“Em giữ đà như viên bi lăn. Hai bước ngược nhau bớt rung, bước cùng hướng tích luỹ.”"]],
      [["18. What does Adam track?", "18. Adam theo dõi gì?"], ["“I track moving averages of gradients and squared gradients with an early bias correction. The second average helps adapt each weight’s step size.”", "“Em theo dõi trung bình trượt của gradient và bình phương gradient. Em sửa độ lệch ban đầu rồi điều chỉnh từng bước.”"]],
      [["19. Is a zero gradient enough?", "19. Gradient bằng không đã đủ chưa?"], ["“I’d also inspect curvature. At a saddle one direction goes up and another goes down even though both slopes vanish at the center.”", "“Em còn xem độ cong. Giữa yên ngựa, độ dốc bằng không nhưng một hướng lên, hướng kia xuống.”"]],
      [["20. What does L2 regularization do?", "20. L2 có tác dụng gì?"], ["“I penalize squared weights. Large coefficients feel a stronger pull toward zero, and I may give up some training fit in return.”", "“Em phạt bình phương trọng số để kéo hệ số lớn về gần không. Độ khớp trên tập học có thể giảm.”"]]),
    h("Eight questions about probability and evaluation",
      "Tám câu về xác suất và đánh giá"),
    p("Out of a hundred room checks, only two involve a fault. The model finds both but raises eight false alarms. Only two of ten warnings are correct even though the system misses no faults. Counting actual cases lets us answer before recalling the metric names.",
      "Trong 100 lượt báo phòng, chỉ hai lượt thật sự có sự cố. Máy bắt được cả hai nhưng báo nhầm tám lần. Vậy trong mười cảnh báo chỉ có hai lần đúng, dù máy không bỏ sót ca nào. Kiểu đếm này giúp ta trả lời trước khi nhớ tên chỉ số."),
    bang([["Question", "Câu hỏi"], ["Spoken answer", "Cách nói"]],
      [["21. What does Bayes change about the question?", "21. Bayes giúp đổi câu hỏi thế nào?"], ["“I switch from the chance of an alert given a fault to the chance of a fault given an alert. With ten alerts and two real faults the second probability is only twenty percent.”", "“Em đổi từ xác suất báo khi có lỗi sang xác suất lỗi khi có báo. Hai lỗi trong mười cảnh báo cho 20 phần trăm.”"]],
      [["22. What is MLE?", "22. MLE là gì?"], ["“I choose parameters that make the observed data most likely. For independent coin tosses with three heads out of four I’d choose a head probability of three quarters.”", "“Em chọn tham số làm dữ liệu dễ xuất hiện nhất. Ba lần ngửa trên bốn lượt độc lập cho xác suất ba phần tư.”"]],
      [["23. What does MAP add?", "23. MAP thêm gì?"], ["“I incorporate prior beliefs about the parameter and find the peak after observing data. With few tosses the prior can have considerable influence.”", "“Em thêm tiên nghiệm rồi tìm đỉnh phân phối sau khi thấy dữ liệu. Ít mẫu thì tiên nghiệm có thể ảnh hưởng mạnh.”"]],
      [["24. What does cross-entropy penalize?", "24. Cross-entropy phạt điều gì?"], ["“I average the negative log probabilities assigned to the true answers. Giving the right answer one quarter costs much more than giving it three quarters.”", "“Em lấy trung bình âm log xác suất đáp án thật. Một phần tư bị phạt nặng hơn ba phần tư.”"]],
      [["25. Is KL symmetric?", "25. KL có đối xứng không?"], ["“No. I take the expectation under the first distribution, so swapping the order also changes the weights in the average.”", "“Không ạ. Em lấy trung bình theo phân phối đầu nên đổi thứ tự sẽ đổi trọng số.”"]],
      [["26. How do bias and variance differ?", "26. Bias và variance khác nhau thế nào?"], ["“I picture repeated shots at a target. Bias is how far the center of the shots sits from the target. Variance describes how widely the shots scatter around that center.”", "“Em hình dung bia bắn. Bias là độ lệch tâm các phát, variance là độ tản quanh tâm ấy.”"]],
      [["27. When can accuracy mislead?", "27. Khi nào accuracy đánh lừa ta?"], ["“When only two checks in a hundred have faults, always predicting normal gets ninety-eight right. I’d also count missed faults and false alarms.”", "“Đoán luôn bình thường vẫn đúng 98 lượt nếu chỉ hai lượt lỗi. Em sẽ đếm thêm số lỗi bỏ sót và báo nhầm.”"]],
      [["28. Does correlation establish cause?", "28. Tương quan có chứng minh nguyên nhân?"], ["“Power and temperature both rise when the room fills up. Occupancy could affect both, so I’d need an appropriate study before claiming causation.”", "“Điện và nhiệt cùng tăng khi phòng đông. Em cần nghiên cứu thêm vì số người có thể tác động lên cả hai.”"]]),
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
    p("The first two lines encode the request and rooms. Dots computes raw scores, lengths measures the room vectors and division gives directional similarity. The loop prints forecast, penalty and slope to check question twelve.",
      "Hai dòng đầu đặt nhu cầu và phòng thành các hàng số. Dòng dots tính điểm thô, lengths đo độ dài từng phòng, phép chia sau đó cho điểm theo hướng. Vòng lặp in dự báo, mức phạt và độ dốc để kiểm câu 12."),
    p("The last line computes precision, the fraction of alerts that are correct, and recall, the fraction of actual faults detected. Their numerators agree but they answer different questions. When the interviewer changes the fault count, redraw the counts before answering.",
      "Dòng cuối tính precision, phần cảnh báo đúng trong số lần báo, và recall, phần lỗi thật được bắt trong số lỗi thật. Hai con số dùng cùng tử số nhưng trả lời hai câu hỏi rất khác nhau. Khi người hỏi đổi số lỗi thật, hãy vẽ lại bảng đếm trước khi trả lời."),
    loi("Memorizing that the gradient points downhill can produce a sign error in code. Keep the forecast of two against an actual four in mind. A useful update must raise the prediction. A numeric check can help you recover even under pressure.",
      "Học thuộc câu “gradient chỉ hướng giảm” khiến ta đổi sai dấu lúc viết mã. Hãy giữ ví dụ dự báo hai, thực tế bốn trong đầu, vì bước sửa phải làm dự báo tăng. Một kiểm tra bằng số thường giúp bạn tự sửa ngay cả khi đang căng thẳng."),
  ],
  may: true, phut: 40,
  viec: [
    ["Choose six table questions and the final two below. Record a one-minute answer to each with a sketch or numeric example and one condition that would change your answer.", "Chọn sáu câu trong bảng và hai câu cuối bài. Ghi âm mỗi đáp án trong một phút, có hình hoặc ví dụ số và một điều kiện làm câu trả lời thay đổi."],
    ["Change B to four seats and two screens and rerun the calculation. Reduce false alarms from eight to two while retaining both detections and explain the two metrics again.", "Đổi phòng B thành bốn chỗ và hai màn hình rồi chạy lại. Đổi thêm số cảnh báo nhầm từ tám xuống hai, giữ nguyên số lỗi bắt được và nói lại hai chỉ số."],
  ],
  giai: [
    p("Room B now has a dot product of ten and a cosine of one like A because both point in the same direction. Cosine alone gives a tie, so I’d ask about capacity or cost to break it.",
      "Phòng B giờ có tích vô hướng mười, còn cosine bằng một như A vì hai mũi tên cùng hướng. Nếu chỉ xếp theo cosine thì hai phòng hoà, nên em sẽ hỏi thêm về sức chứa hoặc chi phí để phá hoà."),
    p("Two correct alerts out of four raise precision to one half. Recall remains one because both faults are still detected. A good answer identifies which denominator changed.",
      "Hai cảnh báo đúng trong bốn lần báo đưa precision lên một nửa. Recall vẫn bằng một vì cả hai lỗi đều được bắt. Lời đáp tốt nói rõ mẫu số đổi ở đâu thay vì chỉ đọc tên hai thước đo."),
  ],
  tuKiem: [
    [["What belongs in a short answer?", "Một câu trả lời ngắn cần gì?"], ["State the idea and give a checkable number. Make any essential assumption explicit before drawing a conclusion.", "Nêu ý bằng lời rồi cho một con số kiểm được. Khi có giả thiết quan trọng, nói rõ nó trước khi kết luận."]],
    [["Why does A win on cosine?", "Vì sao A thắng theo cosine?"], ["A points exactly along the request and so has cosine one. B is longer but lacks the screen component.", "Nhu cầu và A cùng hướng nên cosine bằng một. B dài hơn nhưng thiếu thành phần màn hình."]],
    [["Why does a learning rate of two increase error?", "Vì sao bước học hai làm tăng lỗi?"], ["It sends the prediction to ten, six units from the minimum. Squaring the new distance gives thirty-six.", "Bước ấy đưa dự báo tới mười, cách đáy sáu đơn vị. Bình phương khoảng cách mới thành 36."]],
    [["What if one of two faults is missed?", "Nếu máy bỏ sót một trong hai lỗi?"], ["Recall falls to one half because only one fault is caught. Precision depends on the false alarm count.", "Recall còn một nửa vì chỉ bắt một lỗi. Precision còn tuỳ số cảnh báo nhầm."]],
  ],
  phongVan: [
    [["29. Why scale attention by the square root of dimension?", "29. Vì sao attention chia cho căn số chiều?"], ["“I imagine independent contributions with zero mean and unit variance. With sixty-four dimensions the sum has standard deviation eight, so I divide by eight to keep softmax away from its flat extremes.”", "“Em hình dung mỗi chiều góp một điểm ngẫu nhiên độc lập, trung bình không và phương sai một. Với 64 chiều, độ lệch chuẩn của tổng là tám nên em chia tám để tránh đẩy softmax vào vùng quá phẳng.”"]],
    [["30. Training looks great but new predictions fail. What do you do?", "30. Model học rất tốt nhưng gặp dữ liệu mới lại sai, em làm gì?"], ["“I’d check the split first, especially when neighboring hours belong to one incident. If the training and validation gap persists, I’d try a simpler model and compare on the same validation set.”", "“Em kiểm cách chia dữ liệu trước, nhất là khi các giờ liền nhau cùng thuộc một sự cố. Nếu khoảng cách giữa điểm học và điểm kiểm vẫn lớn, em thử mô hình đơn giản hơn rồi so trên cùng tập kiểm.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-12-3-hoc-tiep", "12.3 — Where to go next: real courses and books (there is no \"math for ML\" certificate)", "12.3 — Học tiếp ở đâu: khoá và sách có thật (không có chứng chỉ \"toán cho ML\")"),
  lien: [
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
    link("math-for-ml", "math-ml-6-2-jacobian-hessian", "6.2 — Jacobian and Hessian matrices", "6.2 — Ma trận Jacobian và Hessian"),
    link("math-for-ml", "math-ml-8-3-bayes", "8.3 — Bayes' theorem and the base-rate trap", "8.3 — Định lý Bayes và cái bẫy tỉ lệ nền"),
    link("machine-learning", "ml-8-4-so-sanh-mo-hinh", "8.4 — Comparing models fairly", "8.4 — So sánh các mô hình một cách công bằng"),
  ],
});
