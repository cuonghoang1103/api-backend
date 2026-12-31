import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow manager wants to know how many cables to set aside for tomorrow. Sessions with one, two and three groups used 3, 6 and 7 sets respectively, so would 10 sets cover four groups? We’ll fit a single forecasting rule three ways, then see why a quick method on a tiny table can become a poor choice on a larger 1.", "LabFlow cần biết buổi tới phải chuẩn bị bao nhiêu bộ dây nối. Ba buổi có 1, 2, ba nhóm lần lượt dùng 3, 6, 7 bộ, vậy có nên chuẩn bị 10 bộ cho 4 nhóm? Ta sẽ tìm một đường dự báo bằng ba cách rồi xem vì sao cùng một bài toán lại có cách chạy rất nhanh và cách chịu được dữ liệu khó hơn."],
  noiDung: [
    h("One line has to answer for all three sessions",
      "Đường nào chịu trách nhiệm cho cả ba buổi?"),
    p("At LabFlow the first two sessions suggest 3 extra sets per group. Follow that rule through the third session and you predict 9 sets, 2 too many. Linear regression lets all three sessions influence the line by charging it for every miss, including shortages.",
      "Ở LabFlow, nếu chỉ nhìn hai buổi đầu thì cứ thêm một nhóm là thêm 3 bộ dây. Kéo đường ấy tới nhóm thứ ba, ta đoán 9 bộ, dư 2 bộ so với số đã dùng. Hồi quy tuyến tính cho cả ba buổi góp ý vào đường dự báo bằng cách tính giá cho từng lần đoán sai, kể cả khi đoán thiếu."),
    p("Suppose we keep one spare set in the cupboard and add 2 per group. That gives 3, 5 and 7, missing only the middle session by 1. Look at the vertical segment between the orange point and the blue line. We care about the count of missing sets, so the shortest geometric distance to the line would answer a different question.",
      "Thử coi 1 bộ nằm sẵn trong tủ và mỗi nhóm cần thêm 2 bộ. 3 dự báo thành 3, 5, 7, chỉ hụt 1 bộ ở giữa. Nhìn đoạn thẳng đứng giữa chấm cam và đường xanh, vì khoảng cách ta tính là số bộ dây chứ không phải khoảng cách ngắn nhất tới đường."),
    hinh({x:[0,4],y:[0,10],truc:["Groups","Số nhóm","Sets","Số bộ"],ve:[{ham:x=>1+2*x},{diem:[[1,3],[2,6],[3,7]],mau:"cam"},{doan:[[2,5],[2,6]],mau:"tim",chu:"1",lech:[15,0]}]},
      "The trial line hits two of the three observations.",
      "Đường thử đi qua 2 trong 3 điểm."),
    p("Raise the whole line by 1/3 of a set and the middle session now falls short by 2/3. The other two each have a surplus of 1/3. Squaring and adding gives 1/9 + 4/9 + 1/9 = 2/3, down from 1. The manager can still order whole sets once we’ve estimated average demand.",
      "Nếu nâng cả đường lên 1/3 bộ, buổi giữa chỉ còn thiếu 2/3 bộ, đổi lại hai buổi kia mỗi buổi dư 1/3. Bình phương từng sai số rồi cộng lại, ta được 1/9 + 4/9 + 1/9 = 2/3, thấp hơn mức 1 ban đầu. Khi đặt hàng thật, quản lý vẫn làm tròn thành bộ nguyên sau khi ta đã ước lượng xong nhu cầu trung bình."),
    p("Let x count groups and y count sets actually used. The prediction ŷ = b + wx starts with the intercept b, our initial stock, then adds the slope w times the group count. We take prediction minus observation as our signed residual throughout this lesson, so a negative number means a shortage.",
      "Ta gọi số nhóm là x, số bộ thực dùng là y, mức có sẵn là b và số bộ tăng theo mỗi nhóm là w. Dự báo ŷ = b + wx đọc là lấy mức có sẵn cộng số nhóm nhân mức tăng. Phần dư ở đây lấy dự báo trừ thực tế, nên dấu âm báo thiếu."),
    h("From three slips to 2 equations",
      "Từ ba phiếu tới 1 hệ phương trình"),
    p("Put an extra box containing one on each slip so the intercept gets counted once. Stack the slips into a design matrix X and put b followed by w into a column θ. The product Xθ collects all predictions. Its second row takes one copy of b and 2 of w, giving five sets on our first attempt.",
      "Mỗi phiếu có thêm một ô ghi số 1 để nhân với b. Gom các hàng thành bảng X, gom b và w thành cột θ, ta có Xθ là cả cột dự báo. Hàng thứ 2 lấy một lần b cộng hai lần w nên cho 5 bộ với đường thử ban đầu."),
    bang([["Session", "Buổi"], ["Intercept column", "Cột b"], ["Slope column", "Cột w"], "y"],
      ["1", "1", "1", "3"],
      ["2", "<strong>1</strong>", "<strong>2</strong>", "6"],
      ["3", "1", "3", "7"]),
    p("How do we know when to stop lifting the line? A negative residual sum would tell us that another small lift could help. Here the sum is (1 − 2 + 1)/3 = 0. Changing the slope affects larger sessions more, so we weight each residual by its group count. That gives (1 − 4 + 3)/3 = 0 as well.",
      "Làm sao biết đã nâng vừa đủ? Nếu tổng phần dư còn âm, ta vẫn có thể giảm lỗi bằng cách nâng đường thêm chút nữa. Với đường vừa nâng, tổng ấy là (1 − 2 + 1)/3 = 0. Khi xoay đường, buổi đông nhóm chịu tác động mạnh hơn nên ta nhân phần dư với số nhóm trước khi cộng, được (1 − 4 + 3)/3 = 0."),
    p("Call the residual column r = Xθ − y, with y now holding all three counts. The normal equations XᵀXθ = Xᵀy package those two conditions. The raised T transposes X so each original column takes a dot product with r, and both results must be 0. Working out the products gives 3 b plus 6 w equal to 16, and 6 b plus 14 w equal to 36.",
      "Gọi r = Xθ − y là cột phần dư, y lúc này chứa cả ba số thực đo. Phương trình chuẩn XᵀXθ = Xᵀy gói hai điều kiện trên vào một dòng, trong đó T viết trên cao bảo đổi hàng thành cột để từng cột của X lần lượt nhân với r. Tính tay được ba lần b cộng 6 lần w bằng 16, còn 6 lần b cộng 14 lần w bằng 36."),
    p("Subtract twice the first equation from the second and 2 copies of w must equal 4. That leaves w at 2 and b at 4/3. Any change to the predictions is a combination of the two columns of X, so it meets the residual at a right angle. By Pythagoras the squared length can only increase when we add a nonzero change.",
      "Trừ hai lần hàng đầu khỏi hàng sau thì hai lần w bằng 4, suy ra w bằng 2 và b bằng 4/3. Vì mọi thay đổi dự báo đều là tổ hợp hai cột của X, phần dư vuông góc với cả hai cột cũng vuông góc với thay đổi ấy. Khi bình phương độ dài, phần thay đổi chỉ có thể cộng thêm vào sai số cũ."),
    h("Walking downhill or separating directions",
      "Bước xuống dốc và tách hướng"),
    p("Imagine a colleague who can try small adjustments but has no solver. Starting with 0 stock and 0 slope gives residuals of minus 3, minus 6 and minus 7. Divide our two signed sums by 3 and the slopes of the error surface are minus 16 thirds and minus 12. Both settings should increase on the first step.",
      "Giờ hình dung người trực chưa biết giải hệ, chỉ biết thử nâng đường chút xíu rồi xem sai số đổi ra sao. Từ đường nằm ngang ở mức 0, ba phần dư là −3, −6, −7. Chia hai tổng có dấu cho 3 thì ta có 2 độ dốc −16/3 và −12."),
    p("Our loss L = rᵀr/(2n) is the sum of squared residuals divided by twice the number n of sessions. The two cancels the factor that appears when differentiating a square. That leaves the gradient g = Xᵀr/n, our pair of slopes. Gradient descent updates θ ← θ − ηg by subtracting each slope times the learning rate η. With a rate of 0.1 the first stop is roughly 0.533 and 1.2.",
      "Ta dùng loss L = rᵀr/(2n), tức tổng bình phương phần dư chia hai lần số buổi n. Số 2 giúp đạo hàm của bình phương gọn lại, thành gradient g = Xᵀr/n, 2 độ dốc vừa tính. Gradient descent cập nhật θ ← θ − ηg, nghĩa là trừ độ dốc nhân tốc độ học η, nên với η bằng 0,1 ta đi tới khoảng 0,533 và 1,2."),
    p("To see where the walk ends, freeze w at 2 and vary just b. At 1, 4/3 and 2 the sums of squares are 1, 2/3 and 2 respectively. Watch where the curve turns. A step that goes past that point can still help if it lands close enough.",
      "Muốn nhìn rõ đáy, giữ w bằng 2 và chỉ thay b. 3 mức b bằng 1, 4/3 và 2 cho tổng bình phương lần lượt là 1, 2/3 và 2. Để mắt vào chấm thấp nhất khi đường cong đổi chiều. Bước vượt qua đáy vẫn có ích nếu điểm rơi đủ gần đáy."),
    hinh({x:[0,3],y:[0,10],truc:["Intercept","Mức ban đầu","Squared error","Tổng bình phương"],ve:[{ham:x=>2*(x-1)**2+(x-2)**2},{diem:[[1,1],[4/3,2/3],[2,2]],mau:"cam"}]},
      "A slice through the error surface at fixed slope.",
      "Mặt cắt theo b khi giữ nguyên độ dốc."),
    p("The low point sits between integers, so rounding during training can keep the walk from reaching it. A third approach, singular value decomposition or SVD, separates directions according to how much the data matrix stretches them. If a direction is stretched by a factor of two and its output coordinate is 6, we can work backwards by dividing six by 2.",
      "Chấm thấp nhất nằm giữa 2 mức nguyên, nên làm tròn hệ số ngay khi học sẽ cản đường tới đáy. Cách thứ 3 là phân rã giá trị suy biến, gọi tắt SVD, để tách những hướng mà bảng dữ liệu kéo giãn mạnh hoặc yếu. Chẳng hạn một hướng được nhân đôi mà cho đầu ra 6 thì ta đi ngược bằng cách chia 6 cho 2."),
    p("Read X = U diag(s) Vᵀ from right to left. Vᵀ switches to perpendicular input directions, diag(s) scales each one by its own singular value from the list s, and U places the result in prediction space. Going backwards, Uᵀ picks out the part of y along each direction. Divide by the well-resolved stretches and use V to recover b and w.",
      "Viết X = U diag(s) Vᵀ, ta đọc từ phải sang trái. Vᵀ đổi sang các hướng đầu vào vuông góc, diag(s) nhân từng hướng với độ giãn trong dãy s, còn U đưa kết quả sang không gian dự báo. Khi đi ngược, Uᵀ lấy phần của y nằm trên từng hướng, ta chia cho độ giãn đủ lớn rồi dùng V đổi về b và w."),
    h("Four readings of the same table",
      "Cùng một bảng, 4 lần đối chiếu"),
    chay(`import numpy as np
from sklearn.linear_model import LinearRegression

x = np.array([1., 2., 3.])
y = np.array([3., 6., 7.])
X = np.column_stack([np.ones_like(x), x])
normal = np.linalg.solve(X.T @ X, X.T @ y)
theta = np.zeros(2)
for step in range(2000):
    grad = X.T @ (X @ theta - y) / len(y)
    theta -= 0.1 * grad
U, s, Vh = np.linalg.svd(X, full_matrices=False)
keep = s > s[0] * 1e-12
svd = Vh[keep].T @ ((U[:, keep].T @ y) / s[keep])
ref = LinearRegression(fit_intercept=False).fit(X, y)
for name, coef in zip(["normal", "GD", "SVD", "sklearn"],
                      [normal, theta, svd, ref.coef_]):
    print(name, coef.round(6), round(float([1, 4] @ coef), 6))`,
      `normal [1.333333 2.      ] 9.333333
GD [1.333333 2.      ] 9.333333
SVD [1.333333 2.      ] 9.333333
sklearn [1.333333 2.      ] 9.333333`, "python"),
    p("The arrays hold group counts and cable counts. The column stack puts the ones on the left, and solve handles the small system without constructing an inverse. The loop starts at 0, computes the residual inside the parentheses, collects the two slopes and takes a step. We use a fixed iteration count here so everyone can compare the same stage of training.",
      "Hai mảng đầu giữ số nhóm và số bộ, còn column_stack đặt cột một bên trái. Dòng solve giải hệ nhỏ mà không dựng nghịch đảo. Vòng lặp khởi đầu từ hai số 0, tính phần dư trong ngoặc, gom độ dốc rồi trừ từng bước, ở đây dùng số bước cố định để dễ đối chiếu."),
    p("The compact SVD returns just the directions we need. Our example keeps stretches larger than 10⁻¹² of the biggest 1. Vh already represents Vᵀ, so we transpose it on the way back. The library fit disables its own intercept because our table already includes 1. Each printed line gives both coefficients followed by the four-group forecast.",
      "Dòng SVD lấy vừa đủ hướng, giữ độ giãn trên 10⁻¹² của mức lớn nhất trong ví dụ này. Vh đã là Vᵀ nên khi quay về ta mới chuyển vị. Bản thư viện tắt việc thêm hệ số chặn vì X đã có cột 1, còn vòng cuối in hai hệ số và dự báo cho 4 nhóm."),
    loi("It’s tempting to choose the normal equations because the resulting table is small. With nearly duplicate columns, forming XᵀX squares the ratio of largest to smallest stretch, making the weak direction harder to resolve. Coefficients can swing wildly even while the fitted values barely move.",
      "Người mới hay chọn phương trình chuẩn vì bảng kết quả nhỏ. Nếu hai cột gần giống nhau, phép nhân XᵀX bình phương tỉ lệ giữa độ giãn lớn nhất và nhỏ nhất, khiến máy khó phân biệt hai hướng hơn. Khi đó hệ số có thể nhảy mạnh dù dự báo trên dữ liệu cũ trông vẫn ổn."),
    p("At LabFlow the group and head counts could track one another closely if every group always has four people. To estimate separate effects you need sessions with different group sizes. A small, well-conditioned system is convenient to solve directly. For a dense table with weak directions I’d prefer SVD or lstsq. For a stream of new bookings, gradient updates can work on a batch at a time without retaining every slip.",
      "Ở LabFlow, số nhóm và số người có thể đi sát nhau nếu mỗi nhóm luôn có 4 người. Muốn biết riêng tác động của từng cột thì cần cả những buổi có quy mô nhóm khác nhau. Với ít cột độc lập, giải hệ nhỏ rất tiện, còn bảng dày khó tách hướng thì ưu tiên SVD hoặc lstsq. Với dữ liệu lớn đọc theo từng đợt, cách đi theo gradient cho phép cập nhật mà không cần giữ hết phiếu trong bộ nhớ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Add a head-count column equal to 4 times the group count. Try all three methods, record any difficulty and predict for 4 groups with sixteen people. Change the head count to 12 and see if the solutions still agree.", "Thêm cột số người bằng 4 lần số nhóm, thử cả ba cách và ghi lại cách nào gặp khó. Dự báo cho 4 nhóm có 16 người rồi đổi thành 12 người để xem lời giải còn đồng ý không."],
    ["Find two coefficient sets that reproduce the original three predictions. Try gradient descent again at a rate of 0.01 and compare the results after 2,000 steps.", "Tìm 2 bộ hệ số khác nhau cho cùng 3 dự báo gốc. Với gradient descent, thử giảm tốc độ học xuống 0,01 và so kết quả sau 2.000 bước."],
  ],
  giai: [
    p("The two final columns only identify a combined effect of two per group. One fit uses two sets per group and ignores head count. Another uses half a set per person and ignores groups. Both predict 9.333 sets for 16 people, but the second falls to 7.333 for 12.",
      "Hai cột cuối chỉ cho biết tổng tác động trên mỗi nhóm bằng 2. Một lời giải dùng 2 bộ mỗi nhóm và không tính người, lời giải kia dùng 0,5 bộ mỗi người và không tính nhóm. Cả hai đoán 9,333 bộ cho 16 người, nhưng khi còn 12 người thì lời giải thứ 2 xuống 7,333."),
    p("Head count is just group count multiplied by 4, so the normal system loses rank. There aren’t enough independent directions to identify each coefficient separately. SVD drops the nearly unstretched direction and chooses the shortest coefficient vector. The extra column makes the old gradient step too large. Starting at 0 with a rate of 0.01 takes us toward the minimum but we’re still short after 2,000 steps. Expect roughly (1.258, 0.120, 0.478), predicting 9.387 sets for 16 people and 7.474 for 12. By 20,000 steps you should see (1.333, 0.118, 0.471) and predictions of 9.333 and 7.451, matching SVD.",
      "Cột số người chỉ là cột số nhóm nhân 4 nên hệ chuẩn mất hạng, tức thiếu hướng độc lập để tìm riêng từng hệ số. SVD bỏ hướng có độ giãn gần 0 và chọn bộ hệ số ngắn nhất. Với gradient descent, bước cũ quá lớn vì cột mới làm dốc hơn, còn bước 0,01 từ bộ hệ số toàn 0 thì đi đúng hướng nhưng sau 2.000 bước vẫn chưa tới đáy. Lúc ấy hệ số khoảng (1,258; 0,120; 0,478), dự báo 9,387 bộ cho 16 người và 7,474 bộ cho 12 người. Sau 20.000 bước mới thấy (1,333; 0,118; 0,471), cho 9,333 và 7,451 bộ như SVD."),
  ],
  tuKiem: [
    [["Why measure vertical distances?", "Vì sao lấy khoảng cách đứng?"], ["The vertical axis counts sets we missed. A diagonal distance would mix that unit with the number of groups.", "Trục đứng đo số bộ dây ta đoán sai. Khoảng cách xiên sẽ trộn thêm cả đơn vị số nhóm."]],
    [["Why add a column of ones?", "Cột toàn số 1 làm gì?"], ["It gives every session the same intercept. Removing it forces the line through the origin.", "Nó cho mỗi buổi nhận cùng một mức ban đầu. Bỏ cột ấy thì đường buộc đi qua gốc."]],
    [["Does a zero gradient mean every slip is fitted exactly?", "Gradient bằng 0 có nghĩa mọi phiếu đều đúng?"], ["Residuals can still be nonzero. They simply balance against each feature column.", "Không, phần dư vẫn có thể khác 0. Chúng chỉ cân bằng theo từng cột đặc trưng."]],
    [["Why halve the loss?", "Vì sao chia loss cho 2?"], ["Squaring introduces a factor of two in the derivative. Halving cancels it in the update.", "Đạo hàm bình phương sinh ra hệ số 2. Chia trước giúp công thức cập nhật gọn hơn."]],
  ],
  phongVan: [
    [["Should all three methods return identical coefficients?", "Ba cách có phải luôn cho cùng hệ số?"], ["“I’d check rank and convergence first. With independent columns and a converged fit there’s a unique solution, but duplicate columns let several coefficient vectors predict the same values.”", "“Em sẽ kiểm tra hạng và mức hội tụ trước. Khi các cột độc lập và cả ba cách tìm đúng đáy thì nghiệm duy nhất, còn cột trùng có thể cho nhiều bộ hệ số cùng dự báo.”"]],
    [["Would you order cables from this forecast?", "Nếu đội muốn đặt dây theo dự báo thì sao?"], ["“I’d ask how costly a shortage is compared with keeping spares. This line estimates average demand, so I’d look at shortages on fresh sessions before setting a buffer.”", "“Em sẽ hỏi thiếu dây tốn công hơn dư dây bao nhiêu. Đường này ước lượng mức trung bình, nên em cần xem các lần thiếu trên dữ liệu mới trước khi quyết định dự phòng.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-10-2-logistic", "10.2 — Logistic regression: deriving the gradient of log loss", "10.2 — Hồi quy logistic: tự suy gradient của log loss"),
  lien: [
    link("math-for-ml", "math-ml-3-4-he-phuong-trinh", "3.4 — Systems of linear equations and least squares", "3.4 — Hệ phương trình tuyến tính và bình phương tối thiểu"),
    link("math-for-ml", "math-ml-4-3-svd", "4.3 — Singular Value Decomposition (SVD)", "4.3 — Phân tích giá trị suy biến (SVD)"),
    link("machine-learning", "ml-6-1-linear-regression", "6.1 — Linear regression", "6.1 — Hồi quy tuyến tính"),
  ],
});
