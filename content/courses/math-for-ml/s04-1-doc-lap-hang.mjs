import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow has two clues about how busy a room will be, the number of bookings and the number of seats reserved. This month every group took exactly two seats. How can two runs of a model return wildly different weights yet agree on every prediction? By the end you’ll know how to spot a redundant column and when dropping it might cost you.","LabFlow có hai cột dự báo lượng người đến phòng, số nhóm đặt chỗ và số ghế đã giữ. Tháng này mỗi nhóm đều lấy đúng hai ghế. Vì sao hai lần huấn luyện cho hệ số khác hẳn mà dự báo vẫn giống nhau? Ta sẽ tìm cách nhìn ra cột thừa và biết khi nào bỏ nó sẽ phải trả giá."],
  noiDung: [
    h("Two days make a column you can draw",
      "Hai ngày đủ để vẽ một cột"),
    p("On Monday one group booked the room. On Tuesday two groups did. Put Monday on the horizontal axis and Tuesday on the vertical axis and the bookings column becomes an arrow from the origin to (1, 2). The seat counts are two and four, so look along the short arrow and see whether the tip of the long one falls to either side.",
      "Thứ Hai có một nhóm, thứ Ba có hai. Lấy trục ngang ghi thứ Hai, trục đứng ghi thứ Ba, ta có mũi tên từ gốc đến (1, 2) cho số nhóm. Số ghế lần lượt là hai và bốn. Nhìn dọc mũi tên ngắn xem đầu mũi dài có lệch sang bên nào không."),
    hinh({x:[-1,4],y:[-1,5],vuong:true,ve:[{mui:[[0,0],[2,4]],chu:['seats','ghế']},{mui:[[0,0],[1,2]],mau:'cam',chu:['groups','nhóm'],lech:[32,0]}]},'One step along the first column, then another, lands on the second.','Đi hai lần theo cột nhóm là chạm đầu cột ghế.'),
    p("Both arrows lie on one line. Even if you go three lengths along the first and back one length along the second, you end up just one length along the first. A recipe that scales each arrow by a number and adds the results is a <strong>linear combination</strong>. The collection of all destinations reachable by such recipes is their span.",
      "Hai mũi nằm trên cùng đường thẳng. Dù lấy ba lần mũi đầu rồi lùi một lần mũi sau, kết quả vẫn chỉ là một lần mũi đầu. Cách nhân từng mũi với một số rồi cộng lại gọi là <strong>tổ hợp tuyến tính</strong>. Tập mọi chỗ đến được bằng cách ấy gọi là không gian sinh."),
    p("There’s another test that works even when you have more than two columns. Walk twice along bookings and once backwards along seats and you return to the origin despite having moved. In 2u − v = 0, u stands for bookings, v for seats and the zero on the right means zero on both days. A route home with at least one nonzero coefficient makes the columns <strong>linearly dependent</strong>. If the only solution has all coefficients zero, they’re independent.",
      "Còn một cách thử rất tiện khi có hơn hai cột. Đi hai lần theo số nhóm rồi lùi một lần theo số ghế, ta về gốc dù chân có bước. Viết 2u − v = 0 thì u là cột nhóm, v là cột ghế, còn 0 bên phải là cả hai ngày đều bằng không. Nếu có đường về kiểu ấy với ít nhất một hệ số khác không thì các cột <strong>phụ thuộc tuyến tính</strong>. Nếu chỉ đứng yên mới về gốc thì chúng độc lập."),
    bang([['Day','Ngày'],['Bookings','Nhóm'],['Seats','Ghế']],[['Mon','Hai'],'1','<strong>2</strong>'],[['Tue','Ba'],'2','<strong>4</strong>']),
    h("One extra guest on Tuesday",
      "Khi thứ Ba có khách đi lẻ"),
    p("Suppose someone brings a friend on Tuesday and the two groups take five seats. Subtract twice the bookings column from the new seat counts and you have (0, 1), a way to change Tuesday alone. Look for the edge joining the old tip at (2, 4) to the new point.",
      "Giả sử thứ Ba có thêm một khách đi cùng, nên hai nhóm lấy năm ghế. Giờ lấy cột ghế mới trừ hai lần cột nhóm thì còn (0, 1), tức chỉ thay đổi được riêng thứ Ba. Trên hình, thử tìm cạnh nối đầu mũi (2, 4) cũ với chấm mới."),
    hinh({x:[-1,4],y:[-1,6],vuong:true,ve:[{vung:[[0,0],[2,4],[2,5],[0,1]]},{mui:[[0,0],[2,4]],chu:'2u',lech:[24,0]},{mui:[[2,4],[2,5]],mau:'cam'},{diem:[[2,5],[0,1]],mau:'la'}]},'The thin strip has width. Subtraction exposes a vertical step.','Dải tô đã có bề rộng. Phép trừ để lộ một bước thẳng đứng.'),
    p("Once you can move vertically, take two vertical steps away from (1, 2) and what remains is (1, 0). With arbitrary amounts of horizontal and vertical travel you can reach every point in the plane. An independent set of arrows that spans the whole space under discussion is a <strong>basis</strong>. The number of arrows in any such set is its dimension.",
      "Đã đi riêng được theo chiều đứng thì lấy (1, 2) bớt hai bước đứng sẽ được (1, 0). Ghép hai bước ngang dọc với độ dài tuỳ ý là tới được mọi điểm trên mặt phẳng. Một bộ mũi vừa độc lập vừa sinh hết không gian đang xét gọi là <strong>cơ sở</strong>, số mũi trong bộ đó là số chiều."),
    p("One point can have two addresses. For instance, take one step along u and one along the new seats column to reach (3, 7). Find the corner opposite the origin in the parallelogram below. Its address is (1, 1) when you measure with the two sides themselves.",
      "Một điểm có thể mang hai địa chỉ. Chẳng hạn đi một bước theo u và một bước theo cột ghế mới sẽ đến (3, 7). Hãy nhìn góc đối diện gốc trong hình bình hành dưới đây. Nó có địa chỉ (1, 1) nếu dùng chính hai cạnh làm thước."),
    hinh({x:[-1,5],y:[-1,8],vuong:true,ve:[{gay:[[0,0],[1,2],[3,7],[2,5],[0,0]]},{diem:[[3,7]],chu:'(3,7)',mau:'cam'}]},'The unit square in the new coordinates becomes a parallelogram on the old grid.','Ô vuông đơn vị theo thước mới thành hình bình hành trên lưới cũ.'),
    p("This is a <strong>change of basis</strong>. Put the two sides in the columns of B and multiply by the new address c to get the old address x, written Bc = x. To go the other way, solve that system for c. Back when there were four seats, the square collapsed onto a line segment, leaving some points with no address and others with infinitely many.",
      "Đó là <strong>đổi cơ sở</strong>. Xếp hai cạnh thành hai cột của B, lấy B nhân địa chỉ mới c sẽ ra địa chỉ cũ x, viết Bc = x. Đi ngược lại thì giải hệ tìm c. Lúc còn bốn ghế, ô vuông bị ép thành đoạn thẳng nên có điểm chẳng có địa chỉ, lại có điểm có vô số địa chỉ."),
    h("A single count for the whole table",
      "Một con số cho cả bảng"),
    p("The number of independent directions contributed by a table’s columns is its <strong>rank</strong>. The old table has rank one and the new table has rank two. Adding a hundred more days of pairs to the original table would make the columns longer without breaking the doubling rule. A single day that violates the rule is enough to break it.",
      "Số hướng độc lập mà các cột của một bảng tạo ra gọi là <strong>hạng</strong>. Bảng cũ hạng một, bảng mới hạng hai. Thêm một trăm ngày mỗi nhóm hai ghế vào bảng cũ chỉ kéo dài cột, chẳng phá được quan hệ gấp đôi. Thêm một ngày khác lệ là đủ phá nó."),
    chay(`import numpy as np
A = np.array([[1, 2], [2, 4]])
B = A.copy()
B[1, 1] = 5
print(np.linalg.matrix_rank(A), np.linalg.matrix_rank(B))
c = np.linalg.solve(B, [3, 7])
print(c, B @ c)`, `1 2
[1. 1.] [3. 7.]`, 'python'),
    p("Each row of A records one day. B gets its own copy so changing the entry in the second row and second column leaves the original evidence intact. The two rank calculations use a tolerance to decide which tiny directions are negligible in floating point arithmetic. The last two lines recover the address and then multiply forward to check it.",
      "Dòng tạo A chép từng ngày theo hàng. B là bản sao riêng để việc sửa ô hàng thứ hai cột thứ hai không làm mất chứng cứ ban đầu. Hai lần đo hạng dùng ngưỡng để coi những hướng cực nhỏ là không đáng kể trong tính toán số. Dòng cuối giải ngược địa chỉ rồi nhân xuôi kiểm lại."),
    loi("It’s tempting to keep both columns because their names differ and then interpret their weights separately. On the original table, three points per booking and one per booking plus one per seat both give 3 and 6. Only on the day with five seats do you see the predictions split into 6 and 7.",
      "Thấy hai cột mang tên khác nhau nên giữ cả hai rồi diễn giải riêng từng hệ số. Trên bảng cũ, trả ba điểm mỗi nhóm hay một điểm mỗi nhóm cộng một điểm mỗi ghế đều cho 3 và 6. Sang ngày năm ghế, hai cách mới lộ ra dự báo 6 và 7."),
    p("There’s a trap in comparing columns two at a time. Add a total seat count beside separate counts for two rooms and the total may look nothing like a multiple of either room. Yet one copy of each room column minus the total still gives zero every day. Testing the rank of the whole table catches redundancies that pairwise comparisons miss.",
      "Có một cái bẫy khi thử bằng cách nhìn từng cặp. Nếu thêm cột tổng số ghế hai phòng bên cạnh hai cột ghế riêng, cột tổng có thể chẳng giống bội của cột nào. Thế mà lấy một lần mỗi cột riêng rồi trừ cột tổng vẫn về không ở mọi ngày. Vì thế khi bảng có nhiều cột, thử hạng cả bảng sẽ bắt được cả chỗ thừa mà so từng cặp bỏ sót."),
    h("Choosing to limit the number of directions",
      "Chủ động giới hạn số hướng"),
    p("Sometimes one direction is exactly what you want. Send two inputs through a single intermediate number before producing two outputs and every output of that linear map has to lie on one line through the origin. For example, add the inputs to get 3, then emit 3 and 6. No matter how the inputs change, the second output stays twice the first.",
      "Đôi khi chính ta muốn chỉ giữ một hướng. Cho hai số đầu vào đi qua một số trung gian rồi mới phát ra hai số, mọi đầu ra của phép biến đổi tuyến tính ấy phải cùng nằm trên một đường qua gốc. Chẳng hạn cộng hai đầu vào được 3 rồi phát 3 và 6. Dù đổi đầu vào ra sao, số sau vẫn gấp đôi số trước."),
    p("LoRA uses this idea when adapting a language model. Keep the large weight matrix fixed and learn a correction through two thin matrices in sequence. If there are r numbers in the middle, the correction has rank at most r. For a hundred rows and a hundred columns with r set to two, the thin matrices take just 200 plus 200 numbers, at the cost of ruling out some possible corrections.",
      "LoRA tận dụng ý này khi tinh chỉnh mô hình ngôn ngữ. Giữ nguyên bảng trọng số lớn, chỉ học phần thay đổi qua hai bảng mỏng nối nhau. Nếu ở giữa có r số thì hạng phần thay đổi tối đa là r. Với bảng 100 hàng 100 cột và r bằng 2, hai bảng mỏng chỉ cần 200 cộng 200 số, đổi lại không viết được mọi thay đổi tuỳ ý."),
  ],
  phut: 30, may: true,
  viec: [
    ["Draw the two columns for the two days above with the last cell set to 3, 4 and 5 in turn. Predict each rank and try to find the address of (3, 7) in each case.","Vẽ hai cột của hai ngày đầu như trên, lần lượt thay ô cuối bằng 3, 4, 5. Dự đoán hạng và thử tìm địa chỉ của (3, 7) trong từng trường hợp."],
    ["Write a loop to check, solving only when the directions are independent. Explain to the room scheduler why the remaining case can’t fit both days.","Viết vòng lặp kiểm tra, chỉ giải khi hai hướng độc lập. Giải thích cho người xếp phòng vì sao trường hợp còn lại không thể khớp cả hai ngày."],
  ],
  giai: [
    p("Monday requires the booking weight plus twice the seat weight to equal 3. Subtract twice Monday from Tuesday and the right side is 1, while the left side is the seat weight times the excess over four seats. With one seat missing the seat weight must be −1, leaving a booking weight of 5.",
      "Ngày đầu đòi hệ số nhóm cộng hai lần hệ số ghế bằng 3. Lấy ngày sau trừ hai lần ngày đầu thì còn 1 bên phải, còn bên trái là hệ số ghế nhân với số ghế vượt bốn. Khi thiếu một ghế, hệ số ghế phải là −1 nên hệ số nhóm là 5."),
    chay(`import numpy as np
for n in (3, 4, 5):
    B = np.array([[1, 2], [2, n]])
    r = np.linalg.matrix_rank(B)
    print(n, r, np.linalg.solve(B, [3, 7]) if r == 2 else None)`, `3 2 [ 5. -1.]
4 1 None
5 2 [1. 1.]`, 'python'),
    p("At exactly four seats the left side is zero for every choice of weights. If Monday fits at 3, Tuesday must come out at 6, so a forecast of 7 would require another source of information or a change in the prediction rule.",
      "Đúng bốn ghế thì vế trái bằng không dù chọn hệ số nào. Nếu ngày đầu khớp 3 thì ngày sau nhất thiết ra 6, nên muốn dự báo được 7 phải cho mô hình thêm thông tin hoặc đổi cách dự báo."),
  ],
  tuKiem: [
    [["Why can’t a zero column increase rank?","Vì sao cột toàn số không chẳng giúp tăng hạng?"],["Every multiple of it stays at the origin. We could already reach the origin by setting all weights to zero.","Nhân nó với bao nhiêu cũng đứng tại gốc. Ta đã có cách về gốc bằng cách đặt mọi hệ số bằng không."]],
    [["Must two independent arrows meet at right angles?","Hai hướng độc lập có cần vuông góc?"],["The last picture shows two almost parallel sides that still span the plane. They just have to avoid lying on a single line through the origin.","Hai cạnh trong hình cuối rất sát nhau mà vẫn phủ được mặt phẳng. Chúng chỉ cần không cùng nằm trên một đường qua gốc."]],
    [["Can three columns on two days all be independent?","Ba cột trên hai ngày có độc lập hết được không?"],["A plane has room for at most two independent directions. Once two columns span it, the third is always a combination of those two.","Không gian hai chiều chỉ chứa tối đa hai hướng độc lập. Nếu hai cột đã phủ kín mặt phẳng thì cột thứ ba luôn ghép được từ chúng."]],
    [["Does a change of basis change actual seat counts?","Đổi cơ sở có làm thay đổi số ghế thật?"],["No, only the address changes. Multiplying by the basis matrix should recover the original point.","Không, chỉ cách ghi địa chỉ thay đổi. Nhân lại với bảng cơ sở phải trả đúng điểm ban đầu."]],
  ],
  phongVan: [
    [["A regression weight changes sign after adding a feature. What would you check?","Nếu hệ số hồi quy đổi dấu sau khi thêm cột, em kiểm gì?"],["“I’d try to rebuild the new feature from the old ones and measure the residual. If there’s very little left, I’d inspect predictions on unusual days before interpreting that sign.”","“Em thử dựng cột mới từ các cột cũ rồi đo phần dư. Nếu phần dư rất nhỏ, em sẽ xem dự báo trên ngày khác lệ trước khi kể câu chuyện về dấu của hệ số.”"]],
    [["Does rank two in LoRA force the entire model to have rank two?","LoRA hạng hai có buộc cả mô hình hạng hai?"],["“I’m only restricting the correction. The original matrix still carries its old directions, so the sum can have much higher rank.”","“Em chỉ giới hạn phần cộng thêm. Bảng gốc vẫn giữ các hướng cũ nên tổng có thể có hạng cao.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-4-2-tri-rieng", "4.2 — Eigenvalues and eigenvectors, visually", "4.2 — Trị riêng và vector riêng, bằng hình"),
  lien: [link("machine-learning", "ml-1-1-vector-matrix", "1.1 — Quick review: vectors and matrices (in depth → Math for ML)", "1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
