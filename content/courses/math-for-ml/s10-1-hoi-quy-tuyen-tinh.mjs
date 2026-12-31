import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["The lab manager wants to know how many cables to set aside for tomorrow. Sessions with one, two and three groups used three, six and seven sets respectively, so would ten sets cover four groups? We’ll fit a single forecasting rule three ways, then see why a quick method on a tiny table can become a poor choice on a larger one.", "Phòng lab cần biết buổi tới phải chuẩn bị bao nhiêu bộ dây nối. Ba buổi có một, hai, ba nhóm lần lượt dùng ba, sáu, bảy bộ, vậy có nên chuẩn bị mười bộ cho bốn nhóm? Ta sẽ tìm một đường dự báo bằng ba cách rồi xem vì sao cùng một bài toán lại có cách chạy rất nhanh và cách chịu được dữ liệu khó hơn."],
  noiDung: [
    h("One line has to answer for all three sessions",
      "Đường nào chịu trách nhiệm cho cả ba buổi?"),
    p("The first two sessions suggest three extra sets per group. Follow that rule through the third session and you predict nine sets, two too many. In linear regression we let all three sessions influence the line by charging it for every miss, including predictions that fall short.",
      "Nếu chỉ nhìn hai buổi đầu, cứ thêm một nhóm là thêm ba bộ. Nhưng kéo đường ấy tới nhóm thứ ba thì ta đoán chín bộ, dư hai bộ so với số đã dùng. Hồi quy tuyến tính tìm một đường chung bằng cách tính giá cho từng lần đoán sai, kể cả khi đoán thiếu."),
    p("Suppose we keep one spare set in the cupboard and add two per group. That gives three, five and seven, missing only the middle session by one. Look at the vertical segment between the orange point and the blue line. We care about the count of missing sets, so the shortest geometric distance to the line would answer a different question.",
      "Thử coi một bộ nằm sẵn trong tủ và mỗi nhóm cần thêm hai bộ. Ba dự báo thành ba, năm, bảy, chỉ hụt một bộ ở giữa. Nhìn đoạn thẳng đứng giữa chấm cam và đường xanh, vì khoảng cách ta tính là số bộ dây chứ không phải khoảng cách ngắn nhất tới đường."),
    hinh({x:[0,4],y:[0,10],truc:["Groups","Số nhóm","Sets","Số bộ"],ve:[{ham:x=>1+2*x},{diem:[[1,3],[2,6],[3,7]],mau:"cam"},{doan:[[2,5],[2,6]],mau:"tim",chu:"1",lech:[15,0]}]},
      "The trial line hits two of the three observations.",
      "Đường thử đi qua hai trong ba điểm."),
    p("Could we spread that shortage across the three sessions and pay less overall? Lift the entire line by a third of a set and the signed errors become one third, minus two thirds and one third. Their squares add up to two thirds, down from one. The manager can still order whole sets after we finish estimating the average need.",
      "Có cách nào chia phần hụt ra cho cả ba buổi để tổng thiệt hại nhỏ hơn không? Nâng cả đường lên một phần ba bộ thì sai số lúc này là một phần ba, âm hai phần ba, một phần ba. Cộng các bình phương lại chỉ còn hai phần ba, trước đó là một."),
    p("Let x count groups and y count sets actually used. The prediction ŷ = b + wx starts with the intercept b, our initial stock, then adds the slope w times the group count. We take prediction minus observation as our signed residual throughout this lesson, so a negative number means a shortage.",
      "Ta gọi số nhóm là x, số bộ thực dùng là y, mức có sẵn là b và số bộ tăng theo mỗi nhóm là w. Dự báo ŷ = b + wx đọc là lấy mức có sẵn cộng số nhóm nhân mức tăng. Phần dư ở đây lấy dự báo trừ thực tế, nên dấu âm báo thiếu."),
    h("From three slips to two equations",
      "Từ ba phiếu tới một hệ phương trình"),
    p("Put an extra box containing one on each slip so the intercept gets counted once. Stack the slips into a design matrix X and put b followed by w into a column θ. The product Xθ collects all predictions. Its second row takes one copy of b and two of w, giving five sets on our first attempt.",
      "Mỗi phiếu có thêm một ô ghi số một để nhân với b. Gom các hàng thành bảng X, gom b và w thành cột θ, ta có Xθ là cả cột dự báo. Hàng thứ hai lấy một lần b cộng hai lần w nên cho năm bộ với đường thử ban đầu."),
    bang([["Session", "Buổi"], ["Intercept column", "Cột b"], ["Slope column", "Cột w"], "y"],
      ["1", "1", "1", "3"],
      ["2", "<strong>1</strong>", "<strong>2</strong>", "6"],
      ["3", "1", "3", "7"]),
    p("A small vertical shift affects every session equally, so the sum of residuals tells us whether to move the line up or down. A slope change affects a session with three groups three times as much as one with a single group. At the lifted line both sums vanish. In thirds they are one minus two plus one, and one minus four plus three.",
      "Nếu còn nâng đường được, tổng phần dư sẽ khác không. Nếu còn xoay được, tổng phần dư nhân số nhóm cũng khác không, vì buổi đông nhóm chịu tác động mạnh hơn khi đổi độ dốc. Với đường đã nâng, hai tổng đều bằng không, lần lượt là một trừ hai cộng một và một trừ bốn cộng ba, cùng chia ba."),
    p("Call the residual column r = Xθ − y, with y now holding all three counts. The normal equations XᵀXθ = Xᵀy package those two conditions. The raised T transposes X so each original column takes a dot product with r, and both results must be zero. Working out the products gives three b plus six w equal to sixteen, and six b plus fourteen w equal to thirty-six.",
      "Gọi r = Xθ − y là cột phần dư, y lúc này chứa cả ba số thực đo. Phương trình chuẩn XᵀXθ = Xᵀy gói hai điều kiện trên vào một dòng, trong đó T viết trên cao bảo đổi hàng thành cột để từng cột của X lần lượt nhân với r. Tính tay được ba lần b cộng sáu lần w bằng 16, còn sáu lần b cộng 14 lần w bằng 36."),
    p("Subtract twice the first equation from the second and two copies of w must equal four. That leaves w at two and b at four thirds. Any change to the predictions is a combination of the two columns of X, so it meets the residual at a right angle. By Pythagoras the squared length can only increase when we add a nonzero change.",
      "Trừ hai lần hàng đầu khỏi hàng sau thì hai lần w bằng bốn, suy ra w bằng hai và b bằng bốn phần ba. Vì mọi thay đổi dự báo đều là tổ hợp hai cột của X, phần dư vuông góc với cả hai cột cũng vuông góc với thay đổi ấy. Khi bình phương độ dài, phần thay đổi chỉ có thể cộng thêm vào sai số cũ."),
    h("Walking downhill or separating directions",
      "Bước xuống dốc và tách hướng"),
    p("Imagine a colleague who can try small adjustments but has no solver. Starting with zero stock and zero slope gives residuals of minus three, minus six and minus seven. Divide our two signed sums by three and the slopes of the error surface are minus sixteen thirds and minus twelve. Both settings should increase on the first step.",
      "Giờ hình dung người trực chưa biết giải hệ, chỉ biết thử nâng đường chút xíu rồi xem sai số đổi ra sao. Từ đường nằm ngang ở mức không, ba phần dư là âm ba, âm sáu, âm bảy. Chia hai tổng có dấu cho ba thì ta có hai độ dốc âm 16 phần ba và âm 12."),
    p("Our loss L = rᵀr/(2n) is the sum of squared residuals divided by twice the number n of sessions. The two cancels the factor that appears when differentiating a square. That leaves the gradient g = Xᵀr/n, our pair of slopes. Gradient descent updates θ ← θ − ηg by subtracting each slope times the learning rate η. With a rate of 0.1 the first stop is roughly 0.533 and 1.2.",
      "Ta dùng loss L = rᵀr/(2n), tức tổng bình phương phần dư chia hai lần số buổi n. Số hai giúp đạo hàm của bình phương gọn lại, thành gradient g = Xᵀr/n, hai độ dốc vừa tính. Gradient descent cập nhật θ ← θ − ηg, nghĩa là trừ độ dốc nhân tốc độ học η, nên với η bằng 0,1 ta đi tới khoảng 0,533 và 1,2."),
    p("To see where the walk ends, freeze w at two and vary just b. At one, four thirds and two the sums of squares are one, two thirds and two respectively. Watch where the curve turns. A step that goes past that point can still help if it lands close enough.",
      "Muốn nhìn rõ đáy, giữ w bằng hai và chỉ thay b. Ba mức b bằng một, bốn phần ba và hai cho tổng bình phương lần lượt là một, hai phần ba và hai. Để mắt vào chấm thấp nhất khi đường cong đổi chiều."),
    hinh({x:[0,3],y:[0,10],truc:["Intercept","Mức ban đầu","Squared error","Tổng bình phương"],ve:[{ham:x=>2*(x-1)**2+(x-2)**2},{diem:[[1,1],[4/3,2/3],[2,2]],mau:"cam"}]},
      "A slice through the error surface at fixed slope.",
      "Mặt cắt theo b khi giữ nguyên độ dốc."),
    p("The low point sits between integers, so rounding during training can keep the walk from reaching it. A third approach, singular value decomposition or SVD, separates directions according to how much the data matrix stretches them. If a direction is stretched by a factor of two and its output coordinate is six, we can work backwards by dividing six by two.",
      "Chấm thấp nhất nằm giữa hai mức nguyên, nên làm tròn hệ số ngay khi học sẽ cản đường tới đáy. Cách thứ ba là phân rã giá trị suy biến, gọi tắt SVD, để tách những hướng mà bảng dữ liệu kéo giãn mạnh hoặc yếu. Chẳng hạn một hướng được nhân đôi mà cho đầu ra sáu thì ta đi ngược bằng cách chia sáu cho hai."),
    p("Read X = U diag(s) Vᵀ from right to left. Vᵀ switches to perpendicular input directions, diag(s) scales each one by its own singular value from the list s, and U places the result in prediction space. Going backwards, Uᵀ picks out the part of y along each direction. Divide by the well-resolved stretches and use V to recover b and w.",
      "Viết X = U diag(s) Vᵀ, ta đọc từ phải sang trái. Vᵀ đổi sang các hướng đầu vào vuông góc, diag(s) nhân từng hướng với độ giãn trong dãy s, còn U đưa kết quả sang không gian dự báo. Khi đi ngược, Uᵀ lấy phần của y nằm trên từng hướng, ta chia cho độ giãn đủ lớn rồi dùng V đổi về b và w."),
    h("Four readings of the same table",
      "Cùng một bảng, bốn lần đối chiếu"),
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
    p("The arrays hold group counts and cable counts. The column stack puts the ones on the left, and solve handles the small system without constructing an inverse. The loop starts at zero, computes the residual inside the parentheses, collects the two slopes and takes a step. We use a fixed iteration count here so everyone can compare the same stage of training.",
      "Hai mảng đầu giữ số nhóm và số bộ, còn column_stack đặt cột một bên trái. Dòng solve giải hệ nhỏ mà không dựng nghịch đảo. Vòng lặp khởi đầu từ hai số không, tính phần dư trong ngoặc, gom độ dốc rồi trừ từng bước, ở đây dùng số bước cố định để dễ đối chiếu."),
    p("The compact SVD returns just the directions we need. Our example keeps stretches larger than one trillionth of the biggest one. Vh already represents Vᵀ, so we transpose it on the way back. The library fit disables its own intercept because our table already includes one. Each printed line gives both coefficients followed by the four-group forecast.",
      "Dòng SVD lấy vừa đủ hướng, giữ độ giãn trên một phần nghìn tỉ của mức lớn nhất trong ví dụ này. Vh đã là Vᵀ nên khi quay về ta mới chuyển vị. Bản thư viện tắt việc thêm hệ số chặn vì X đã có cột một, còn vòng cuối in hai hệ số và dự báo cho bốn nhóm."),
    loi("It’s tempting to choose the normal equations because the resulting table is small. With nearly duplicate columns, forming XᵀX squares the ratio of largest to smallest stretch, making the weak direction harder to resolve. Coefficients can swing wildly even while the fitted values barely move.",
      "Người mới hay chọn phương trình chuẩn vì bảng kết quả nhỏ. Nếu hai cột gần giống nhau, phép nhân XᵀX bình phương tỉ lệ giữa độ giãn lớn nhất và nhỏ nhất, khiến máy khó phân biệt hai hướng hơn. Khi đó hệ số có thể nhảy mạnh dù dự báo trên dữ liệu cũ trông vẫn ổn."),
    p("At LabFlow the group and head counts could track one another closely if every group always has four people. To estimate separate effects you need sessions with different group sizes. A small, well-conditioned system is convenient to solve directly. For a dense table with weak directions I’d prefer SVD or lstsq. For a stream of new bookings, gradient updates can work on a batch at a time without retaining every slip.",
      "Ở LabFlow, số nhóm và số người có thể đi sát nhau nếu mỗi nhóm luôn có bốn người. Muốn biết riêng tác động của từng cột thì cần cả những buổi có quy mô nhóm khác nhau. Với ít cột độc lập, giải hệ nhỏ rất tiện, còn bảng dày khó tách hướng thì ưu tiên SVD hoặc lstsq. Với dữ liệu lớn đọc theo từng đợt, cách đi theo gradient cho phép cập nhật mà không cần giữ hết phiếu trong bộ nhớ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Add a head-count column equal to four times the group count. Try all three methods, record any difficulty and predict for four groups with sixteen people. Change the head count to twelve and see if the solutions still agree.", "Thêm cột số người bằng bốn lần số nhóm, thử cả ba cách và ghi lại cách nào gặp khó. Dự báo cho bốn nhóm có 16 người rồi đổi thành 12 người để xem lời giải còn đồng ý không."],
    ["Find two coefficient sets that reproduce the original three predictions. Try gradient descent again at a rate of 0.01 and compare the results after 2,000 steps.", "Tìm hai bộ hệ số khác nhau cho cùng ba dự báo gốc. Với gradient descent, thử giảm tốc độ học xuống 0,01 và so kết quả sau 2.000 bước."],
  ],
  giai: [
    p("The two final columns only identify a combined effect of two per group. One fit uses two sets per group and ignores head count. Another uses half a set per person and ignores groups. Both predict 9.333 sets for sixteen people, but the second falls to 7.333 for twelve.",
      "Hai cột cuối chỉ cho biết tổng tác động trên mỗi nhóm bằng hai. Một lời giải dùng hai bộ mỗi nhóm và không tính người, lời giải kia dùng nửa bộ mỗi người và không tính nhóm. Cả hai đoán 9,333 bộ cho 16 người, nhưng khi còn 12 người thì lời giải thứ hai xuống 7,333."),
    p("The normal system loses rank because the new column depends on the old one. A direct solve may fail or return unreliable coefficients. SVD drops the tiny direction and picks the shortest coefficient vector, giving roughly 0.118 and 0.471 for those last two columns. The old step is too large now. Starting from zero, the smaller step heads toward the same minimum-length solution.",
      "Hệ chuẩn mất hạng vì cột mới phụ thuộc cột cũ, nên solve có thể báo suy biến hoặc cho kết quả thiếu tin cậy. SVD bỏ hướng gần không và chọn hệ số có độ dài nhỏ nhất, xấp xỉ 0,118 và 0,471 cho hai cột cuối. Bước cũ quá lớn cho cột mới, còn bước 0,01 đi về nghiệm đó từ điểm không."),
  ],
  tuKiem: [
    [["Why measure vertical distances?", "Vì sao lấy khoảng cách đứng?"], ["The vertical axis counts sets we missed. A diagonal distance would mix that unit with the number of groups.", "Trục đứng đo số bộ dây ta đoán sai. Khoảng cách xiên sẽ trộn thêm cả đơn vị số nhóm."]],
    [["Why add a column of ones?", "Cột một làm gì?"], ["It gives every session the same intercept. Removing it forces the line through the origin.", "Nó cho mỗi buổi nhận cùng một mức ban đầu. Bỏ cột ấy thì đường buộc đi qua gốc."]],
    [["Does a zero gradient mean every slip is fitted exactly?", "Gradient bằng không có nghĩa mọi phiếu đều đúng?"], ["Residuals can still be nonzero. They simply balance against each feature column.", "Không, phần dư vẫn có thể khác không. Chúng chỉ cân bằng theo từng cột đặc trưng."]],
    [["Why halve the loss?", "Vì sao chia loss cho hai?"], ["Squaring introduces a factor of two in the derivative. Halving cancels it in the update.", "Đạo hàm bình phương sinh ra hệ số hai. Chia trước giúp công thức cập nhật gọn hơn."]],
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
