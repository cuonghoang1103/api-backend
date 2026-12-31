import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["Each time LabFlow retrains its attendance model, the weight on bookings changes. That weight tells us how much the forecast moves for one extra booking if seat counts stay fixed. Oddly, the forecasts themselves stay exactly the same. Follow the booking and seat columns and you’ll see why the model can change its arithmetic unnoticed until someone brings an extra guest.","Mỗi lần huấn luyện lại, LabFlow cho ra một hệ số khác cho cột số nhóm đặt phòng. Hệ số ấy cho biết dự báo thay đổi bao nhiêu khi thêm một nhóm mà giữ nguyên số ghế. Lạ ở chỗ dự báo số người đến vẫn y như cũ. Lần theo hai cột số nhóm và số ghế, ta sẽ thấy vì sao mô hình có thể đổi cách tính mà chẳng ai nhận ra cho đến ngày có khách đi lẻ."],
  noiDung: [
    h("Two days make a column you can draw",
      "2 ngày đủ để vẽ một cột"),
    p("On Monday one group takes two seats. On Tuesday two groups take four. We usually read across a row to see what happened that day, but to compare columns, put Monday on the horizontal axis and Tuesday on the vertical. Bookings give an arrow from the origin to (1, 2) and seats give one to (2, 4). Look down the shorter arrow and see if the longer one veers off to either side.",
      "Thứ Hai có một nhóm đặt 2 ghế, thứ Ba có hai nhóm đặt 4 ghế. Thường ta đọc ngang để biết từng ngày, nhưng muốn so hai cột thì thử đặt thứ Hai lên trục ngang và thứ Ba lên trục đứng. Cột số nhóm thành mũi tên đi từ gốc đến (1, 2), còn cột số ghế đi đến (2, 4). Nhìn dọc mũi ngắn xem đầu mũi dài có lệch sang bên nào không."),
    hinh({x:[-1,4],y:[-1,5],vuong:true,ve:[{mui:[[0,0],[2,4]],chu:['seats','ghế']},{mui:[[0,0],[1,2]],mau:'cam',chu:['groups','nhóm'],lech:[32,0]}]},'One step along the first column, then another, lands on the second.','Đi hai lần theo cột nhóm là chạm đầu cột ghế.'),
    p("The longer arrow lies on the same line as the shorter one. Travel three lengths along bookings and one length back along seats and you’ve only travelled one booking length overall. Scaling each arrow by a number and adding the results gives a <strong>linear combination</strong>. The set of all destinations reachable this way is the span we met in Lesson 2.2.",
      "Mũi dài nằm ngay trên đường của mũi ngắn, nên cứ đi ba lần theo cột nhóm rồi lùi một lần theo cột ghế thì vẫn chỉ đi được một lần theo cột nhóm. Cách nhân từng mũi với một số rồi cộng lại gọi là <strong>tổ hợp tuyến tính</strong>. Tập mọi chỗ đến được bằng cách ấy là bao tuyến tính (span) đã gặp ở bài 2.2, còn gọi là không gian sinh bởi các vector ấy."),
    p("How do we spot a redundant column when there are too many to draw? Take twice the bookings column u and subtract the seats column v. Both days cancel, giving 2u − v = 0. If any such combination reaches zero with at least one nonzero coefficient, the columns are <strong>linearly dependent</strong>. If every coefficient has to be zero to get there, they’re independent.",
      "Khi bảng có nhiều cột, làm sao biết có cột nào thừa mà khỏi vẽ? Thử đi hai lần theo cột nhóm u rồi lùi một lần theo cột ghế v, ta về gốc vì cả hai ngày đều triệt tiêu, viết 2u − v = 0. Chỉ cần có cách về gốc như vậy với ít nhất một hệ số khác 0 thì các cột <strong>phụ thuộc tuyến tính</strong>. Nếu cách duy nhất để về gốc là mọi hệ số đều bằng 0 thì các cột độc lập tuyến tính."),
    bang([['Day','Ngày'],['Bookings','Nhóm'],['Seats','Ghế']],[['Mon','Hai'],'1','<strong>2</strong>'],[['Tue','Ba'],'2','<strong>4</strong>']),
    h("One extra guest on Tuesday",
      "Khi thứ Ba có khách đi lẻ"),
    p("Suppose someone brings a friend on Tuesday and the two groups take five seats. Subtract twice the bookings column from the new seat counts and you have (0, 1), a way to change Tuesday alone. Look for the edge joining the old tip at (2, 4) to the new point.",
      "Giả sử thứ Ba có thêm một khách đi cùng, nên hai nhóm lấy 5 ghế. Giờ lấy cột ghế mới trừ hai lần cột nhóm thì còn (0, 1), tức chỉ thay đổi được riêng thứ Ba. Trên hình, thử tìm cạnh nối đầu mũi (2, 4) cũ với chấm mới."),
    hinh({x:[-1,4],y:[-1,6],vuong:true,ve:[{vung:[[0,0],[2,4],[2,5],[0,1]]},{mui:[[0,0],[2,4]],chu:'2u',lech:[24,0]},{mui:[[2,4],[2,5]],mau:'cam'},{diem:[[2,5],[0,1]],mau:'la'}]},'The thin strip has width. Subtraction exposes a vertical step.','Dải tô đã có bề rộng. Phép trừ để lộ một bước thẳng đứng.'),
    p("Once you can move vertically, take two vertical steps away from (1, 2) and what remains is (1, 0). With arbitrary amounts of horizontal and vertical travel you can reach every point in the plane. An independent set of arrows that spans the whole space under discussion is a <strong>basis</strong>. The number of arrows in any such set is its dimension.",
      "Đã đi riêng được theo chiều đứng thì lấy (1, 2) bớt hai bước đứng sẽ được (1, 0). Ghép hai bước ngang dọc với độ dài tuỳ ý là tới được mọi điểm trên mặt phẳng. Khi các mũi độc lập và ghép được mọi điểm trên mặt phẳng, ta gọi bộ mũi này là <strong>cơ sở</strong>, số mũi trong bộ đó là số chiều."),
    p("One point can have two addresses. For instance, take one step along u and one along the new seats column to reach (3, 7). Find the corner opposite the origin in the parallelogram below. Its address is (1, 1) when you measure with the two sides themselves.",
      "1 điểm có thể mang 2 địa chỉ. Chẳng hạn đi một bước theo u và một bước theo cột ghế mới sẽ đến (3, 7). Hãy nhìn góc đối diện gốc trong hình bình hành dưới đây. Nó có địa chỉ (1, 1) nếu dùng chính hai cạnh làm thước."),
    hinh({x:[-1,5],y:[-1,8],vuong:true,ve:[{gay:[[0,0],[1,2],[3,7],[2,5],[0,0]]},{diem:[[3,7]],chu:'(3,7)',mau:'cam'}]},'The unit square in the new coordinates becomes a parallelogram on the old grid.','Ô vuông đơn vị theo thước mới thành hình bình hành trên lưới cũ.'),
    p("This is a <strong>change of basis</strong>. Put the two sides in the columns of B and multiply by the new address c to get the old address x, written Bc = x. To go the other way, solve that system for c. Back when there were four seats, the square collapsed onto a line segment, leaving some points with no address and others with infinitely many.",
      "Đó là <strong>đổi cơ sở</strong>. Xếp hai cạnh thành hai cột của B, lấy B nhân địa chỉ mới c sẽ ra địa chỉ cũ x, viết Bc = x. Đi ngược lại thì giải hệ tìm c. Lúc còn 4 ghế, ô vuông bị ép thành đoạn thẳng nên có điểm chẳng có địa chỉ, lại có điểm có vô số địa chỉ."),
    h("A single count for the whole table",
      "Hạng cho biết bảng còn bao nhiêu hướng?"),
    p("The number of independent directions contributed by a table’s columns is its <strong>rank</strong>. The old table has rank 1 and the new table has rank 2. Adding a hundred more days of pairs to the original table would make the columns longer without breaking the doubling rule. A single day that violates the rule is enough to break it.",
      "Số hướng độc lập mà các cột của một bảng tạo ra gọi là <strong>hạng</strong>. Bảng cũ hạng 1, bảng mới hạng 2. Thêm 100 ngày mỗi nhóm 2 ghế vào bảng cũ chỉ kéo dài cột, chẳng phá được quan hệ gấp đôi. Thêm 1 ngày khác lệ là đủ phá nó."),
    chay(`import numpy as np
A = np.array([[1, 2], [2, 4]])
B = A.copy()
B[1, 1] = 5
print(np.linalg.matrix_rank(A), np.linalg.matrix_rank(B))
c = np.linalg.solve(B, [3, 7])
print(c, B @ c)`, `1 2
[1. 1.] [3. 7.]`, 'python'),
    p("A keeps one day per row. With a simple assignment B = A, editing B would also change A, so copy gives us a separate table before we replace 4 with 5. The rank calculation counts independent directions, ignoring ones too small to distinguish at its numerical tolerance. With two directions available in B, solve finds the address c of (3, 7) and B @ c takes us back to that point.",
      "A ghi mỗi ngày trên một hàng để ta nhìn lại được số gốc. Nếu chỉ viết B = A thì sửa ô cuối của B cũng làm A đổi theo, nên dòng copy tạo bản riêng trước khi thay 4 bằng 5. Hàm matrix_rank đếm hướng độc lập và bỏ qua những hướng quá nhỏ so với ngưỡng tính toán. Với B đã đủ hai hướng, solve tìm địa chỉ c của (3, 7), rồi B @ c đưa ta trở lại đúng điểm đó."),
    loi("Different column names make it tempting to explain each weight separately. Yet 3 points per booking and 1 point per booking plus 1 per seat both give 3 and 6 on the original table. Only when Tuesday’s seat count reaches 5 do the forecasts split into 6 and 7, giving us evidence to tell the two rules apart.",
      "Thấy hai cột mang tên khác nhau, người phân tích dễ kể riêng tác dụng của từng cột. Nhưng với bảng cũ, tính 3 điểm mỗi nhóm hay tính 1 điểm mỗi nhóm cộng 1 điểm mỗi ghế đều cho 3 và 6. Chỉ khi thứ Ba có 5 ghế, dự báo mới tách thành 6 và 7, lúc ấy mới có dữ liệu để phân biệt hai cách tính."),
    p("There’s a trap in comparing columns two at a time. Add a total seat count beside separate counts for two rooms and the total may look nothing like a multiple of either room. Yet one copy of each room column minus the total still gives zero every day. Testing the rank of the whole table catches redundancies that pairwise comparisons miss.",
      "Có một cái bẫy khi thử bằng cách nhìn từng cặp. Nếu thêm cột tổng số ghế hai phòng bên cạnh hai cột ghế riêng, cột tổng có thể chẳng giống bội của cột nào. Thế mà lấy một lần mỗi cột riêng rồi trừ cột tổng vẫn về 0 ở mọi ngày. Vì thế khi bảng có nhiều cột, thử hạng cả bảng sẽ bắt được cả chỗ thừa mà so từng cặp bỏ sót."),
    p("A common example at LabFlow is recording a booking for room A or B in two cells. Put 1 in the chosen room’s cell and 0 in the other. This is one-hot encoding. With every category present, the columns sum to 1 in each row, duplicating the column of ones used to add a fixed intercept to the prediction. For a linear model with an intercept, drop one category with <code>OneHotEncoder(drop=\"first\")</code> or use ridge to penalise large weights as in Lesson 4.5.",
      "Cột thừa còn hay xuất hiện khi LabFlow ghi mỗi lượt đặt thuộc phòng A hay B bằng hai ô, đúng phòng thì ghi 1, phòng kia ghi 0. Cách ghi này gọi là mã hoá one-hot. Nếu giữ đủ mọi nhóm, tổng các cột luôn bằng 1, trùng với cột toàn số 1 dùng để cộng 1 khoản cố định vào dự báo, gọi là hệ số chặn. Khi khớp mô hình tuyến tính có hệ số chặn, có thể bỏ một nhóm bằng <code>OneHotEncoder(drop=\"first\")</code> hoặc dùng ridge, tức phạt các hệ số quá lớn như ở bài 4.5."),
    h("Choosing to limit the number of directions",
      "Chủ động giới hạn số hướng"),
    p("Sometimes one direction is exactly what you want. Send two inputs through a single intermediate number before producing two outputs and every output of that linear map has to lie on one line through the origin. For example, add the inputs to get 3, then emit 3 and 6. No matter how the inputs change, the second output stays twice the first.",
      "Đôi khi chính ta muốn chỉ giữ một hướng. Cho hai số đầu vào đi qua một số trung gian rồi mới phát ra hai số, mọi đầu ra của phép biến đổi tuyến tính ấy phải cùng nằm trên một đường qua gốc. Chẳng hạn cộng hai đầu vào được 3 rồi phát 3 và 6. Dù đổi đầu vào ra sao, số sau vẫn gấp đôi số trước."),
    p("LoRA uses this idea when adapting a language model. Keep the large weight matrix fixed and learn a correction through two thin matrices in sequence. If there are r numbers in the middle, the correction has rank at most r. For 100 rows and 100 columns with r set to 2, the thin matrices take just 200 + 200 = 400 numbers, at the cost of ruling out some possible corrections.",
      "LoRA tận dụng ý này khi tinh chỉnh mô hình ngôn ngữ. Giữ nguyên bảng trọng số lớn, chỉ học phần thay đổi qua hai bảng mỏng nối nhau. Nếu ở giữa có r số thì hạng phần thay đổi tối đa là r. Với bảng 100 hàng 100 cột và r bằng 2, hai bảng mỏng chỉ cần 200 + 200 = 400 số, đổi lại không viết được mọi thay đổi tuỳ ý."),
  ],
  phut: 30, may: true,
  viec: [
    ["Draw the two columns for the two days above with the last cell set to 3, 4 and 5 in turn. Predict each rank and try to find the address of (3, 7) in each case.","Vẽ hai cột của 2 ngày đầu như trên, lần lượt thay ô cuối bằng 3, 4, 5. Dự đoán hạng và thử tìm địa chỉ của (3, 7) trong từng trường hợp."],
    ["Write a loop to check, solving only when the directions are independent. Explain to the room scheduler why the remaining case can’t fit both days.","Viết vòng lặp kiểm tra, chỉ giải khi hai hướng độc lập. Giải thích cho người xếp phòng vì sao trường hợp còn lại không thể khớp cả hai ngày."],
  ],
  giai: [
    p("Monday requires the booking weight plus twice the seat weight to equal 3. Subtract twice Monday from Tuesday and the right side is 1, while the left side is the seat weight times the excess over four seats. With one seat missing the seat weight must be −1, leaving a booking weight of 5.",
      "Ngày đầu đòi hệ số nhóm cộng hai lần hệ số ghế bằng 3. Lấy ngày sau trừ hai lần ngày đầu thì còn một bên phải, còn bên trái là hệ số ghế nhân với số ghế vượt 4. Khi thiếu 1 ghế, hệ số ghế phải là −1 nên hệ số nhóm là 5."),
    chay(`import numpy as np
for n in (3, 4, 5):
    B = np.array([[1, 2], [2, n]])
    r = np.linalg.matrix_rank(B)
    print(n, r, np.linalg.solve(B, [3, 7]) if r == 2 else None)`, `3 2 [ 5. -1.]
4 1 None
5 2 [1. 1.]`, 'python'),
    p("The loop puts n in the last cell and checks rank r before calling solve. At n = 4, subtracting twice Monday from Tuesday always leaves 0 on the left and 1 on the right, so the program prints None. To fit 7 on Tuesday while keeping 3 on Monday, LabFlow needs more information or a different forecasting rule.",
      "Vòng lặp đặt số ghế n vào ô cuối rồi tính hạng r trước khi gọi solve. Khi n = 4, lấy ngày sau trừ hai lần ngày đầu thì vế trái luôn bằng 0, còn vế phải vẫn là 1, nên mã in None. Muốn khớp 7 ở ngày sau mà vẫn giữ 3 ở ngày đầu, LabFlow cần thêm thông tin hoặc đổi cách dự báo."),
  ],
  tuKiem: [
    [["Why can’t a zero column increase rank?","Vì sao cột toàn số 0 chẳng giúp tăng hạng?"],["Every multiple of it stays at the origin. We could already reach the origin by setting all weights to zero.","Nhân nó với bao nhiêu cũng đứng tại gốc. Ta đã có cách về gốc bằng cách đặt mọi hệ số bằng 0."]],
    [["Must two independent arrows meet at right angles?","Hai hướng độc lập có cần vuông góc?"],["The last picture shows two almost parallel sides that still span the plane. They just have to avoid lying on a single line through the origin.","Hai cạnh trong hình cuối rất sát nhau mà vẫn phủ được mặt phẳng. Chúng chỉ cần không cùng nằm trên một đường qua gốc."]],
    [["Can three columns on two days all be independent?","Ba cột trên 2 ngày có độc lập hết được không?"],["A plane has room for at most two independent directions. Once two columns span it, the third is always a combination of those two.","Không gian hai chiều chỉ chứa tối đa hai hướng độc lập. Nếu hai cột đã phủ kín mặt phẳng thì cột thứ Ba luôn ghép được từ chúng."]],
    [["Does a change of basis change actual seat counts?","Đổi cơ sở có làm thay đổi số ghế thật?"],["No, only the address changes. Multiplying by the basis matrix should recover the original point.","Không, chỉ cách ghi địa chỉ thay đổi. Nhân lại với bảng cơ sở phải trả đúng điểm ban đầu."]],
  ],
  phongVan: [
    [["A regression weight changes sign after adding a feature. What would you check?","Nếu hệ số hồi quy đổi dấu sau khi thêm cột, em kiểm gì?"],["“I’d try to rebuild the new feature from the old ones and measure the residual. If there’s very little left, I’d inspect predictions on unusual days before interpreting that sign.”","“Em thử dựng cột mới từ các cột cũ rồi đo phần dư. Nếu phần dư rất nhỏ, em sẽ xem dự báo trên ngày khác lệ trước khi kể câu chuyện về dấu của hệ số.”"]],
    [["Does rank 2 in LoRA force the entire model to have rank 2?","LoRA hạng 2 có buộc cả mô hình hạng 2?"],["“I’m only restricting the correction. The original matrix still carries its old directions, so the sum can have much higher rank.”","“Em chỉ giới hạn phần cộng thêm. Bảng gốc vẫn giữ các hướng cũ nên tổng có thể có hạng cao.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-4-2-tri-rieng", "4.2 — Eigenvalues and eigenvectors, visually", "4.2 — Trị riêng và vector riêng, bằng hình"),
  lien: [link("machine-learning", "ml-1-1-vector-matrix", "1.1 — Quick review: vectors and matrices (in depth → Math for ML)", "1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
