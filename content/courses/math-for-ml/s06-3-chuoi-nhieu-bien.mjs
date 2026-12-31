import { bai, p, h, bang, chay, loi, link, hinh, soDo } from './_chung.mjs';

export default bai({
  lead: ["A single change to LabFlow’s preparation time feeds both room forecasts. The derivative code runs without complaint, yet its answer matches just room B’s contribution. We’ll draw every path taken by the shared minutes to see where to multiply and where to add, then try the calculation from both ends.","Một lần sửa thời gian chuẩn bị ở LabFlow đi vào cả hai dự báo phòng. Dòng tính đạo hàm chạy không báo lỗi, nhưng kết quả lại đúng bằng phần đóng góp của phòng B. Ta sẽ vẽ từng đường đi của số phút dùng chung để xem chỗ nào phải nhân và chỗ nào phải cộng, rồi thử tính từ cả hai đầu."],
  noiDung: [
    h("From the work schedule to one penalty",
      "Từ lịch làm việc đến một điểm phạt"),
    p("Room A still needs two preparations and one check, while B takes one preparation and two checks. At one minute per preparation and two per check, the forecasts are four and five minutes. This time the log says visitors actually waited three minutes in each room. A overshoots by one and B by two.",
      "Vẫn là phòng A chuẩn bị hai lượt, kiểm tra một lượt, phòng B chuẩn bị một lượt, kiểm tra hai lượt. Mỗi lượt chuẩn bị một phút, mỗi lượt kiểm tra hai phút, nên dự báo lần lượt bốn và năm phút. Nhật ký lần này ghi khách thực sự chờ ba phút ở mỗi phòng. A thừa một, B thừa hai."),
    p("Square the two excesses, add and halve to get 2.5 points. Changing preparation affects both excesses. Before writing a formula, trace the two branches out of the preparation box and see where they meet again.",
      "Bình phương từng phần thừa, cộng lại rồi chia đôi được 2,5 điểm. Nếu sửa thời gian chuẩn bị, cả hai phần thừa đều đổi. Trước khi viết công thức, tìm hai nhánh rời ô chuẩn bị và xem chúng gặp lại nhau ở đâu."),
    soDo('X["x = 1"] --> A["A = 4"]\n  X --> B["B = 5"]\n  Y["y = 2"] --> A\n  Y --> B\n  A --> R["r = 1"]\n  B --> S["s = 2"]\n  R --> L["L = 2.5"]\n  S --> L','X["x = 1"] --> A["A = 4"]\n  X --> B["B = 5"]\n  Y["y = 2"] --> A\n  Y --> B\n  A --> R["r = 1"]\n  B --> S["s = 2"]\n  R --> L["L = 2.5"]\n  S --> L'),
    p("This is a <strong>computational graph</strong>. Each box holds the result of a calculation and each arrow tells us which earlier number the next operation needs. With x for preparation minutes and y for checking minutes, A = 2x + y and B = x + 2y are the forecasts. Subtract three from each to get r = A − 3 and s = B − 3, the two signed errors.",
      "Sơ đồ như thế gọi là <strong>đồ thị tính toán</strong>. Mỗi ô giữ kết quả một phép tính, mũi tên cho biết phép sau cần số nào của phép trước. Đặt x là phút chuẩn bị và y là phút kiểm tra, A = 2x + y và B = x + 2y là hai dự báo. Trừ ba khỏi từng dự báo cho r = A − 3 và s = B − 3, hai sai số còn giữ dấu."),
    p("The final box reads L = (r² + s²)/2, half the sum of squares. Evaluating boxes along the arrows is the forward pass. Writing the value beside each box saves us from later guessing whether a square’s slope needs to be evaluated at one or at two.",
      "Ô cuối ghi L = (r² + s²)/2, tức nửa tổng bình phương. Việc tính các ô theo chiều mũi tên gọi là lượt thuận. Ghi bên cạnh mỗi ô cả giá trị vừa tính sẽ giúp ta khỏi phải đoán xem độ dốc của bình phương cần lấy tại một hay tại hai."),
    h("Push a change from the input",
      "Thử đẩy một thay đổi từ đầu vào"),
    p("Per extra preparation minute the A forecast increases by two minutes and B by one. Subtracting the constant three leaves both error rates unchanged. In A the half square at one has slope one, multiplied by two for two points per minute. In B the slope at two is two, multiplied by one for another two.",
      "Cứ thêm một phút chuẩn bị thì dự báo A tăng hai phút, B tăng một. Trừ ba là trừ một hằng số nên hai sai số giữ nguyên tốc độ đó. Ở phòng A, nửa bình phương tại một có độ dốc một, nhân với hai được hai điểm mỗi phút. Ở B, độ dốc tại hai là hai, nhân một cũng được hai."),
    p("Both terms feed one sum so we get four points per minute. Look at the two bars below. Despite B’s larger error the influence of x through the two rooms is equal. Predict what would happen if we switched from x to y.",
      "Cả hai khoản cùng chảy vào một tổng nên được bốn điểm mỗi phút. Nhìn hai cột dưới, dù phòng B sai nhiều hơn, ảnh hưởng của x qua hai phòng lại bằng nhau. Thử đoán điều gì xảy ra nếu thay x bằng y."),
    hinh({x:[0,4],y:[0,5],ve:[{cot:[[1,2],[2,2]],be:.6},{cot:[[3,4]],be:.6,mau:'cam'},{chu:'A',tai:[1,2.4]},{chu:'B',tai:[2,2.4]},{chu:'A+B',tai:[3,4.4]}]},'Preparation contributes two points per minute along each path.','Mỗi đường từ thời gian chuẩn bị góp hai điểm mỗi phút.'),
    p("For y, A rises by just one minute and contributes one, while B rises by two and contributes four, making five. This is <strong>forward mode</strong> differentiation, carrying each value along with its rate in one chosen input direction. To isolate y, we start with an x rate of zero and a y rate of one.",
      "Theo y, phòng A chỉ tăng một phút nên góp một, phòng B tăng hai nên góp bốn, cộng thành năm. Đó là <strong>chế độ thuận</strong> để tính đạo hàm, đi kèm mỗi giá trị là tốc độ của nó theo một hướng đầu vào đã chọn. Muốn lấy riêng tác dụng của y, ta xuất phát với tốc độ x bằng không, y bằng một."),
    p("Write ∂L/∂x = (∂L/∂r)(∂r/∂x) + (∂L/∂s)(∂s/∂x). Read the right side as the sensitivity of loss to A’s error times the sensitivity of that error to x, plus the corresponding product for B. That is the multivariable chain rule. Multiply rates in sequence along a path and add paths that affect the same result.",
      "Viết ∂L/∂x = (∂L/∂r)(∂r/∂x) + (∂L/∂s)(∂s/∂x). Đọc từng ngoặc bên phải, độ nhạy điểm theo sai số phòng A nhân độ nhạy sai số ấy theo x, rồi cộng tích tương tự của B. Đó là quy tắc chuỗi nhiều biến. Mỗi đường nhân các tốc độ nối tiếp nhau, các đường cùng ảnh hưởng một kết quả thì cộng."),
    h("Start with a one at the end",
      "Bắt đầu từ số một ở cuối"),
    p("With a million controls and only one penalty, starting from each control would take a long time. The loss changes by one unit for a unit change in itself so place a one beside L. Trace back to the two errors and one times r gives one while one times s gives two. We can reuse these numbers for both x and y.",
      "Nếu có cả triệu nút chỉnh mà chỉ một điểm phạt, đi từng nút sẽ rất lâu. Ta đã biết điểm phạt thay đổi một đơn vị khi chính nó thay đổi một đơn vị, nên ghi số một cạnh L. Lần ngược về hai sai số, một nhân r được một, một nhân s được hai. Hai số này dùng lại được cho cả x lẫn y."),
    p("Subtracting three preserves the slope, so write one beside A and two beside B. From A back to x multiply by two to get two, and back to y multiply by one to get one. From B back to x multiply by one to get two, and back to y multiply by two to get four. Circle the entries in the same column below before adding.",
      "Trừ ba không đổi độ dốc, nên ghi một cạnh A và hai cạnh B. Từ A đi về x nhân hai được hai, về y nhân một được một. Từ B đi về x nhân một được hai, về y nhân hai được bốn. Khoanh hai ô cùng cột trong bảng dưới trước khi cộng."),
    bang([['Path','Qua'],'x','y'],['A','<strong>1 × 2 = 2</strong>','1 × 1 = 1'],['B','<strong>2 × 1 = 2</strong>','2 × 2 = 4'],['Σ','4','5']),
    p("Summing down gives (4, 5), matching both forward calculations above. This is <strong>reverse mode</strong>. We still need a forward pass for r and s before traversing backwards to collect the derivatives. Backpropagation applies this principle in neural networks.",
      "Cộng dọc được (4, 5), đúng hai lần tính thuận vừa làm. Đây là <strong>chế độ ngược</strong>. Vẫn phải chạy lượt thuận để có r và s, sau đó mới đi ngược để gom đạo hàm. Lan truyền ngược trong mạng nơ-ron là cách áp dụng nguyên tắc ấy."),
    loi("Overwriting A’s two contributions with B’s returns (2, 4). Every multiplication was correct yet a whole branch is missing. For a variable used in multiple places, start its accumulator at zero and collect every contribution before continuing backwards.",
      "Ghi đè hai ô đóng góp của A bằng hai ô của B sẽ trả (2, 4). Mỗi phép nhân đều đúng nhưng kết quả thiếu cả một nhánh. Khi một biến dùng lại ở nhiều nơi, bắt đầu bộ cộng từ không và cộng dồn đủ mọi nhánh trước khi đi ngược tiếp."),
    h("Change both controls to test the path",
      "Đổi cả hai nút để thử đường đi"),
    p("Increase x slightly and decrease y by exactly as much. The forecasts change in direction (1, −1) so we travel down a diagonal from (4, 5). Look at the arrow tip for adjustments of just 0.2 minutes and compare its distance from the target (3, 3).",
      "Tăng x một lượng nhỏ đồng thời giảm y đúng chừng ấy. Hai dự báo đổi theo hướng (1, −1) nên từ điểm (4, 5) ta đi theo đường chéo xuống. Nhìn đầu mũi khi mỗi nút chỉ dịch 0,2 phút và so khoảng cách tới đích (3, 3)."),
    hinh({x:[2,6],y:[2,6],vuong:true,ve:[{diem:[[3,3]],chu:['target','đích']},{doan:[[3,3],[4,5]],net:'dut'},{doan:[[3,3],[4.2,4.8]],net:'dut',mau:'cam'},{mui:[[4,5],[4.2,4.8]],mau:'la'},{diem:[[4,5]],chu:'(4,5)'}]},'The second error falls more in squared cost than the first rises.','Phần giảm điểm ở phòng thứ hai lớn hơn phần tăng ở phòng đầu.'),
    p("The new forecasts are (4.2, 4.8) and errors 1.2 and 1.8 give a half sum of squares of 2.34. The gradient predicts a drop of 0.2 because four times 0.2 minus five times 0.2 is negative 0.2. The actual drop is 0.16, with the gap of 0.04 coming from the squared step.",
      "Dự báo mới là (4,2; 4,8), hai sai số 1,2 và 1,8 cho nửa tổng bình phương bằng 2,34. Gradient dự đoán giảm 0,2 điểm vì bốn lần 0,2 trừ năm lần 0,2 là âm 0,2. Thực tế giảm 0,16, phần lệch 0,04 đến từ bình phương của bước đi."),
    chay(`import numpy as np
J = np.array([[2., 1.], [1., 2.]])
z = np.array([1., 2.])
e = J @ z - 3
d = np.array([1., -1.])
forward = e @ (J @ d)
reverse = J.T @ e
print(e, reverse)
print(forward, reverse @ d)`, `[1. 2.] [4. 5.]
-1.0 -1.0`, 'python'),
    p("J is the Jacobian of the two forecasts with respect to the dials. The forward line pushes direction d through J and takes a dot product with the errors e. The reverse line multiplies the transposed table by e to collect the columns of our hand calculation. The final line queries the gradient along d, giving the same rate of minus one from either end.",
      "J là Jacobian của hai dự báo theo hai nút. Dòng forward đẩy hướng d qua J rồi nhân vô hướng với sai số e. Dòng reverse nhân bảng đã đổi hàng cột với e để gom hai cột của bảng tay. Dòng cuối hỏi gradient theo hướng d, trả cùng tốc độ âm một dù đi từ đầu nào."),
    p("One coincidence makes this example deceptively forgiving. J happens to be identical to its transpose, so a multiplication written in the wrong direction can still return the right numbers. Imagine adding room C, which needs one preparation and no checks at all. Now there are three forecast rows but still only two input columns.",
      "Một điều tình cờ dễ làm ta chủ quan là bảng J ở đây giống hệt chuyển vị của nó. Nếu viết nhầm chiều nhân, ví dụ hai phòng vẫn có thể cho đúng số. Hãy tưởng tượng thêm phòng C chỉ cần một lần chuẩn bị và chẳng cần kiểm tra. Khi đó có ba hàng dự báo nhưng vẫn chỉ hai cột đầu vào."),
    p("Suppose C overshoots by three minutes. The extra row is (1, 0), so going backwards just adds three to x and zero to y for a result of (7, 5). A shape check tells the same story, three errors must pass through a two-row, three-column table to yield two slopes. A small rectangular case like this is a handy debugging example.",
      "Giả sử phòng C thừa ba phút. Hàng mới là (1, 0) nên lúc đi ngược chỉ cần cộng thêm ba cho x và không cho y, thành (7, 5). Kiểm kích thước cũng ra cùng kết luận, ba sai số phải đi qua bảng hai hàng ba cột để trả về hai độ dốc. Một ví dụ không vuông nhỏ như vậy rất hữu ích khi sửa mã."),
  ],
  phut: 30, may: true,
  viec: [
    ["Change actual waits to five minutes in A and three in B. Fill in every value on paper and work backwards to x and y, taking care with A’s sign.","Đổi thời gian chờ thật thành năm phút ở A và ba ở B. Tính trên giấy giá trị từng ô rồi đi ngược tới x và y, đặc biệt giữ dấu sai số A."],
    ["Check by differencing each dial separately. Explain how one dial has zero derivative even when both forecasts are wrong.","Đo lại bằng sai phân từng nút. Viết thêm một câu giải thích tại sao một nút có đạo hàm bằng không dù cả hai phòng đều dự báo sai."],
  ],
  giai: [
    p("The errors are now −1 and 2. A contributes (−2, −1) and B gives (2, 4), adding to (0, 3). The benefit in A exactly offsets the cost in B to first order when x alone moves.",
      "Hai sai số giờ là −1 và 2. Qua A nhận (−2, −1), qua B nhận (2, 4), cộng lại (0, 3). Phần lợi ở A bù đúng phần thiệt ở B khi chỉ đổi x một lượng rất nhỏ."),
    chay(`import numpy as np
def loss(z):
    x, y = z
    r, s = 2*x+y-5, x+2*y-3
    return (r*r+s*s)/2
z = np.array([1., 2.])
h = 1e-5
g = [(loss(z+h*d)-loss(z-h*d))/(2*h) for d in np.eye(2)]
print(np.round(g, 5), np.allclose(g, [0, 3]))`, `[-0.  3.] True`, 'python'),
    p("The printed −0. is a tiny negative difference rounded to zero. The exact calculation gives zero, and the comparison allows a small absolute error there.",
      "Số −0. trên màn hình là một số âm rất nhỏ được làm tròn về không. Phép tính tay cho đúng số không và hàm so sánh cho phép sai số tuyệt đối nhỏ ở đó."),
  ],
  tuKiem: [
    [["Is the one by L the value of L?","Số một cạnh L có phải giá trị L?"],["No, it is the derivative of L with respect to itself. The value remains 2.5.","Không, đó là đạo hàm của L theo chính nó. Giá trị L vẫn là 2,5."]],
    [["Why does subtracting three preserve the rate?","Tại sao nhánh trừ ba không đổi tốc độ?"],["Three is constant. One minute of input change still moves the output one minute.","Ba là số cố định. Mỗi phút đổi đầu vào vẫn đổi đầu ra một phút."]],
    [["Does reverse mode need forward values?","Đường đi ngược có cần giá trị thuận không?"],["Yes, the square needs its input for the slope. Store it or recompute it when needed.","Có, bình phương cần biết đầu vào để tính dốc. Có thể lưu hoặc tính lại khi cần."]],
    [["When is forward mode attractive?","Khi nào ưu tiên chế độ thuận?"],["When we need the effect of one input direction on many outputs. One pass carrying rates can return all of them.","Khi chỉ cần tác dụng của một hướng đầu vào lên nhiều đầu ra. Một lượt mang tốc độ có thể trả tất cả chúng."]],
  ],
  phongVan: [
    [["How do you debug a shared variable?","Em tìm lỗi ở biến dùng chung thế nào?"],["“I’d tabulate one row per path and add the columns by hand. I’d also test cancellation to expose overwrites.”","“Em lập bảng mỗi nhánh một hàng rồi cộng tay theo cột. Em thử cả trường hợp hai nhánh triệt tiêu để bắt lỗi ghi đè.”"]],
    [["Why is reverse mode common in training?","Vì sao học mạng thường đi ngược?"],["“There are many weights but usually one combined loss. I can reuse sensitivities near the end for all the earlier weights.”","“Có nhiều trọng số nhưng thường chỉ một loss chung. Em có thể dùng lại độ nhạy ở cuối cho mọi trọng số phía trước.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-6-4-backprop-tay", "6.4 — Backpropagation by hand for a tiny network", "6.4 — Backpropagation bằng tay cho một mạng tí hon"),
  lien: [link("deep-learning", "dl-1-3-gradient-thuc-hanh", "1.3 — Computing gradients by hand, then by autograd", "1.3 — Tính gradient bằng tay, rồi bằng autograd")],
});
