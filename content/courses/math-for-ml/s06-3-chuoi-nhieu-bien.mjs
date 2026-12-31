import { bai, p, h, bang, chay, loi, link, hinh, soDo } from './_chung.mjs';

export default bai({
  lead: ["One change to preparation time at LabFlow affects both room forecasts. The derivative code runs without complaint, yet the answer matches only B’s contribution. To find the missing branch we’ll follow the shared minutes from input to penalty and back, watching where we need to multiply and where we need to add.","Ở LabFlow, người trực sửa thời gian chuẩn bị một lần mà dự báo cả hai phòng đều đổi. Mã tính đạo hàm chạy trơn tru nhưng kết quả chỉ bằng phần đóng góp của B. Để tìm nhánh bị bỏ sót, ta sẽ lần theo số phút dùng chung từ đầu vào tới điểm phạt rồi đi ngược lại, xem chỗ nào cần nhân và chỗ nào cần cộng."],
  noiDung: [
    h("From the work schedule to one penalty",
      "Từ lịch làm việc đến 1 điểm phạt"),
    p("In Lesson 6.2, A needed two preparations and one check, while B needed one preparation and two checks. At 1 minute per preparation and 2 per check, LabFlow forecasts 4 minutes for A and 5 for B. This time the log shows a wait of 3 minutes in both rooms, so A overshoots by 1 minute and B by 2.",
      "Ở bài 6.2, phòng A cần 2 lượt chuẩn bị và 1 lượt kiểm tra, B cần 1 lượt chuẩn bị và 2 lượt kiểm tra. Với 1 phút chuẩn bị và 2 phút kiểm tra mỗi lượt, LabFlow dự báo A cần 4 phút, B cần 5 phút. Nhật ký lần này ghi khách ở cả hai phòng đều chờ 3 phút, nên A thừa 1 phút và B thừa 2 phút."),
    p("Square the two excesses, add and halve to get 2.5 points. Changing preparation affects both excesses. Before writing a formula, trace the two branches out of the preparation box and see where they meet again.",
      "Bình phương từng phần thừa, cộng lại rồi chia đôi được 2,5 điểm phạt. Nếu sửa thời gian chuẩn bị, cả hai phần thừa đều đổi. Trước khi viết công thức, tìm 2 nhánh rời ô chuẩn bị và xem chúng gặp lại nhau ở đâu."),
    soDo('X["x = 1"] --> A["A = 4"]\n  X --> B["B = 5"]\n  Y["y = 2"] --> A\n  Y --> B\n  A --> R["r = 1"]\n  B --> S["s = 2"]\n  R --> L["L = 2.5"]\n  S --> L','X["x = 1"] --> A["A = 4"]\n  X --> B["B = 5"]\n  Y["y = 2"] --> A\n  Y --> B\n  A --> R["r = 1"]\n  B --> S["s = 2"]\n  R --> L["L = 2.5"]\n  S --> L'),
    p("This is a <strong>computational graph</strong>. Each box holds the result of a calculation and each arrow tells us which earlier number the next operation needs. With x for preparation minutes and y for checking minutes, A = 2x + y and B = x + 2y are the forecasts. Subtract 3 from each to get r = A − 3 and s = B − 3, the two signed errors.",
      "Sơ đồ như thế gọi là <strong>đồ thị tính toán</strong>. Mỗi ô giữ kết quả một phép tính, mũi tên cho biết phép sau cần số nào của phép trước. Đặt x là phút chuẩn bị và y là phút kiểm tra, A = 2x + y và B = x + 2y là 2 dự báo. Trừ 3 khỏi từng dự báo cho r = A − 3 và s = B − 3, 2 sai số còn giữ dấu."),
    p("The final box reads L = (r² + s²)/2, half the sum of squares. Evaluating boxes along the arrows is the forward pass. Writing the value beside each box saves us from later guessing whether a square’s slope needs to be evaluated at 1 or at 2.",
      "Ô cuối ghi L = (r² + s²)/2, tức nửa tổng bình phương. Việc tính các ô theo chiều mũi tên gọi là lượt thuận. Ghi bên cạnh mỗi ô cả giá trị vừa tính sẽ giúp ta khỏi phải đoán xem độ dốc của bình phương cần lấy tại 1 hay tại 2."),
    h("Push a change from the input",
      "Thử đẩy 1 thay đổi từ đầu vào"),
    p("An extra minute of x adds 2 minutes to A’s forecast and 1 to B’s. Subtracting the actual wait of 3 minutes leaves those rates unchanged. A’s error is 1, so the half square has slope 1. Multiply by the error rate to get 1·2 = 2 penalty points per minute. B’s error is 2 but grows more slowly, giving 2·1 = 2 as well.",
      "Nếu x tăng 1 phút, dự báo A tăng 2 phút còn B tăng 1 phút. Trừ thời gian chờ thật là 3 phút không làm đổi tốc độ ấy. Ở A, sai số đang là 1 nên nửa bình phương có độ dốc 1, nhân tốc độ tăng sai số được 1·2 = 2 điểm phạt mỗi phút. Ở B, sai số là 2 nhưng tăng chậm hơn, nên 2·1 cũng bằng 2."),
    p("Both terms feed one sum so we get 4 points per minute. Look at the two bars below. Despite B’s larger error the influence of x through the two rooms is equal. Predict what would happen if we switched from x to y.",
      "Cả hai khoản cùng chảy vào một tổng nên được 4 điểm phạt mỗi phút. Nhìn hai cột A và B, dù phòng B sai nhiều hơn, ảnh hưởng của x qua hai phòng lại bằng nhau. Thử đoán điều gì xảy ra nếu thay x bằng y."),
    hinh({x:[0,4],y:[0,5],tenX:[[1,'A'],[2,'B'],[3,['Total','Tổng']]],ve:[{cot:[[1,2],[2,2]],be:.6},{cot:[[3,4]],be:.6,mau:'cam'},{chu:'2',tai:[1,2.4]},{chu:'2',tai:[2,2.4]},{chu:'4',tai:[3,4.4]}]},'Preparation contributes 2 points per minute along each path.','Mỗi đường từ thời gian chuẩn bị góp 2 điểm phạt mỗi phút.'),
    p("Changing y alone gives 1·1 = 1 from A and 2·2 = 4 from B, for 5 points per minute. We write the rate in the chosen direction beside each value and carry both through each operation. This is <strong>forward mode</strong>. When testing the check dial alone, x starts with rate 0 because it stays fixed, while y starts with rate 1 because it advances one minute per minute of adjustment.",
      "Nếu chỉ tăng y thì A góp 1·1 = 1, còn B góp 2·2 = 4, tổng là 5 điểm phạt mỗi phút. Để tính theo cách này, ta ghi cạnh mỗi ô tốc độ thay đổi theo hướng đã chọn rồi mang số ấy đi cùng giá trị qua từng phép tính. Đó là <strong>chế độ thuận</strong>. Khi chỉ thử nút kiểm tra, tốc độ ban đầu của x là 0 vì nó đứng yên, còn y là 1 vì mỗi phút thử ta tăng nó đúng 1 phút."),
    p("Write ∂L/∂x = (∂L/∂r)(∂r/∂x) + (∂L/∂s)(∂s/∂x). Read the right side as the sensitivity of loss to A’s error times the sensitivity of that error to x, plus the corresponding product for B. That is the multivariable chain rule. Multiply rates in sequence along a path and add paths that affect the same result.",
      "Viết ∂L/∂x = (∂L/∂r)(∂r/∂x) + (∂L/∂s)(∂s/∂x). Đọc từng ngoặc bên phải, độ nhạy của điểm phạt theo sai số phòng A nhân độ nhạy sai số ấy theo x, rồi cộng tích tương tự của B. Đó là quy tắc chuỗi nhiều biến. Mỗi đường nhân các tốc độ nối tiếp nhau, các đường cùng ảnh hưởng một kết quả thì cộng."),
    h("Start with a one at the end",
      "Bắt đầu từ số 1 ở cuối"),
    p("With a million controls and a single penalty, testing each control separately would take a long time. We can start at the end with 1 beside L because a unit change in L changes L by 1. The half square has slope equal to its input, giving 1·1 = 1 back at r and 1·2 = 2 back at s. Both x and y need these numbers, so we calculate them just once.",
      "Nếu có cả triệu nút mà chỉ cần biết chúng ảnh hưởng đến 1 điểm phạt ra sao, thử từng nút sẽ rất lâu. Ta có thể đi từ cuối về đầu, bắt đầu bằng số 1 cạnh L vì L thay đổi một đơn vị theo chính nó. Nửa bình phương có độ dốc bằng đầu vào nên lần về r được 1·1 = 1, lần về s được 1·2 = 2. Cả x lẫn y đều cần hai con số này, vậy ta chỉ phải tính chúng một lần."),
    p("Subtracting 3 preserves the slope, so we carry 1 back to A and 2 back to B. Look at A’s formula 2x + y to see why the x branch multiplies by 2 and the y branch by 1. For B, the formula x + 2y gives multipliers 1 and 2 in that order. Circle the entries in each column before adding.",
      "Vì trừ 3 không đổi độ dốc, ta chuyển nguyên số 1 về A và số 2 về B. Từ A, nhìn lại công thức 2x + y để biết nhánh x phải nhân 2 và nhánh y nhân 1. Từ B, công thức x + 2y cho biết phải nhân 1 và 2 theo đúng thứ tự ấy. Khoanh hai ô cùng cột trong bảng dưới trước khi cộng."),
    bang([['Path','Qua'],'x','y'],['A','<strong>1 × 2 = 2</strong>','1 × 1 = 1'],['B','<strong>2 × 1 = 2</strong>','2 × 2 = 4'],['Σ','4','5']),
    p("Summing down gives (4, 5), matching both forward calculations above. This is <strong>reverse mode</strong>. We still need a forward pass for r and s before traversing backwards to collect the derivatives. Backpropagation applies this principle in neural networks.",
      "Cộng dọc được (4, 5), đúng hai lần tính thuận vừa làm. Đây là <strong>chế độ ngược</strong>. Vẫn phải chạy lượt thuận để có r và s, sau đó mới đi ngược để gom đạo hàm. Lan truyền ngược trong mạng nơ-ron là cách áp dụng nguyên tắc ấy."),
    loi("Overwriting A’s two contributions with B’s returns (2, 4). Every multiplication was correct yet a whole branch is missing. For a variable used in multiple places, start its accumulator at 0 and collect every contribution before continuing backwards.",
      "Ghi đè hai ô đóng góp của A bằng hai ô của B sẽ trả (2, 4). Mỗi phép nhân đều đúng nhưng kết quả thiếu cả 1 nhánh. Khi một biến dùng lại ở nhiều nơi, hãy đặt tổng ban đầu bằng 0 rồi cộng từng nhánh trước khi đi ngược tiếp."),
    h("Change both controls to test the path",
      "Đổi cả hai nút để thử đường đi"),
    p("Increase x slightly and decrease y by exactly as much. The forecasts change in direction (1, −1) so we travel down a diagonal from (4, 5). Look at the arrow tip for adjustments of just 0.2 minutes and compare its distance from the target (3, 3).",
      "Tăng x một lượng nhỏ đồng thời giảm y đúng chừng ấy. 2 dự báo đổi theo hướng (1, −1) nên từ điểm (4, 5) ta đi theo đường chéo xuống. Nhìn đầu mũi khi mỗi nút chỉ dịch 0,2 phút và so khoảng cách tới đích (3, 3)."),
    hinh({x:[2,6],y:[2,6],vuong:true,ve:[{diem:[[3,3]],chu:['target','đích']},{doan:[[3,3],[4,5]],net:'dut'},{doan:[[3,3],[4.2,4.8]],net:'dut',mau:'cam'},{mui:[[4,5],[4.2,4.8]],mau:'la'},{diem:[[4,5]],chu:'(4,5)'}]},'The second error falls more in squared cost than the first rises.','Phần giảm điểm phạt ở phòng thứ 2 lớn hơn phần tăng ở phòng đầu.'),
    p("The new forecasts are (4.2, 4.8), so errors of 1.2 and 1.8 give a penalty of 2.34. The gradient predicts a change of 4·0.2 − 5·0.2 = −0.2. The actual drop is only 2.5 − 2.34 = 0.16 because the squared step adds 0.04.",
      "Dự báo mới là (4,2; 4,8), nên 2 sai số 1,2 và 1,8 cho điểm phạt 2,34. Gradient dự đoán mức thay đổi là 4·0,2 − 5·0,2 = −0,2. Thực tế điểm phạt chỉ giảm 2,5 − 2,34 = 0,16 vì bình phương bước đi góp thêm 0,04."),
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
    p("J is the Jacobian from Lesson 6.2 and z holds the initial minutes for both dials. The e line subtracts 3 from forecasts J @ z to get errors, then d picks the direction that raises x and lowers y. The forward line sends d through J to find forecast changes, then takes their dot product with e to get the penalty rate. The reverse line uses the transpose of J times e to collect contributions by dial. The final print takes the gradient’s dot product with d and gets the same −1.",
      "J là Jacobian ở bài 6.2, còn z ghi số phút ban đầu của hai nút. Dòng e lấy dự báo J @ z trừ 3 để tìm sai số rồi d chọn hướng tăng x, giảm y. Dòng forward đưa d qua J để biết dự báo đổi ra sao, sau đó nhân vô hướng với e để ra tốc độ của điểm phạt. Dòng reverse dùng J chuyển vị nhân e để gom đóng góp theo từng nút. Dòng in cuối lấy gradient ấy nhân vô hướng với d, cũng được −1 như khi đi từ đầu."),
    p("One coincidence makes this example deceptively forgiving. J happens to be identical to its transpose, so a multiplication written in the wrong direction can still return the right numbers. Imagine adding room C, which needs one preparation and no checks at all. Now there are three forecast rows but still only two input columns.",
      "1 điều tình cờ dễ làm ta chủ quan là bảng J ở đây giống hệt chuyển vị của nó. Nếu viết nhầm chiều nhân, ví dụ hai phòng vẫn có thể cho đúng số. Hãy tưởng tượng thêm phòng C chỉ cần một lần chuẩn bị và chẳng cần kiểm tra. Khi đó có ba hàng dự báo nhưng vẫn chỉ hai cột đầu vào."),
    p("Suppose C overshoots by 3 minutes. The extra row is (1, 0), so going backwards just adds 3 to x and 0 to y for a result of (7, 5). A shape check tells the same story, three errors must pass through a two-row, three-column table to yield two slopes. Adding C exposes a transposition bug because a three-by-two table can no longer be symmetric.",
      "Giả sử phòng C thừa 3 phút. Hàng mới là (1, 0) nên lúc đi ngược chỉ cần cộng thêm 3 cho x và 0 cho y, thành (7, 5). Kiểm kích thước cũng ra cùng kết luận, 3 sai số phải đi qua bảng 2 hàng 3 cột để trả về 2 độ dốc. Thử thêm phòng C như vậy sẽ làm lộ lỗi chuyển vị vì bảng có ba hàng nhưng chỉ hai cột, nên đổi hàng thành cột sẽ làm sai kích thước khi nhân."),
  ],
  phut: 30, may: true,
  viec: [
    ["Change actual waits to 5 minutes in A and 3 in B. Fill in every value on paper and work backwards to x and y, taking care with A’s sign.","Đổi thời gian chờ thật thành 5 phút ở A và 3 ở B. Tính trên giấy giá trị từng ô rồi đi ngược tới x và y, đặc biệt giữ dấu sai số A."],
    ["Check by differencing each dial separately. Explain how one dial has zero derivative even when both forecasts are wrong.","Đo lại bằng sai phân từng nút. Viết thêm một câu giải thích tại sao một nút có đạo hàm bằng 0 dù cả hai phòng đều dự báo sai."],
  ],
  giai: [
    p("The errors are now −1 and 2. A contributes (−2, −1) and B gives (2, 4), adding to (0, 3). The benefit in A exactly offsets the cost in B to first order when x alone moves.",
      "2 sai số giờ là −1 và 2. Qua A nhận (−2, −1), qua B nhận (2, 4), cộng lại (0, 3). Phần lợi ở A bù đúng phần thiệt ở B khi chỉ đổi x một lượng rất nhỏ."),
    chay(`import numpy as np
def loss(z):
    x, y = z
    r, s = 2*x+y-5, x+2*y-3
    return (r*r+s*s)/2
z = np.array([1., 2.])
h = 1e-5
g = [(loss(z+h*d)-loss(z-h*d))/(2*h) for d in np.eye(2)]
print(np.round(g, 5), np.allclose(g, [0, 3]))`, `[-0.  3.] True`, 'python'),
    p("The loss function recomputes r and s for the new waits and returns half the sum of squares. From the initial z, the g line probes both sides along each direction from eye using step h. The print rounds the results for display while comparing the original numbers. The printed −0. is a tiny negative value rounded to 0, so the comparison still accepts the hand calculation.",
      "Hàm loss tính lại sai số r, s theo thời gian chờ mới rồi trả nửa tổng bình phương. Từ z ban đầu, dòng g thử từng hướng của eye với bước h ở cả hai phía. Dòng in làm tròn để đọc, còn phép so dùng số gốc. Số −0. trên màn hình là một số âm rất nhỏ được làm tròn về 0, nên hàm so sánh vẫn chấp nhận kết quả tính tay."),
  ],
  tuKiem: [
    [["Is the 1 by L the value of L?","Số 1 cạnh L có phải giá trị L?"],["No, it is the derivative of L with respect to itself. The value remains 2.5.","Không, đó là đạo hàm của L theo chính nó. Giá trị L vẫn là 2,5."]],
    [["Why does subtracting 3 preserve the rate?","Tại sao nhánh trừ 3 không đổi tốc độ?"],["The 3 is constant. One minute of input change still moves the output one minute.","3 là số cố định. Mỗi phút đổi đầu vào vẫn đổi đầu ra 1 phút."]],
    [["Does reverse mode need forward values?","Đường đi ngược có cần giá trị thuận không?"],["Yes, the square needs its input for the slope. Store it or recompute it when needed.","Có, bình phương cần biết đầu vào để tính dốc. Có thể lưu hoặc tính lại khi cần."]],
    [["When is forward mode attractive?","Khi nào ưu tiên chế độ thuận?"],["When we need the effect of one input direction on many outputs. One pass carrying rates can return all of them.","Khi chỉ cần tác dụng của một hướng đầu vào lên nhiều đầu ra. 1 lượt mang tốc độ có thể trả tất cả chúng."]],
  ],
  phongVan: [
    [["How do you debug a shared variable?","Em tìm lỗi ở biến dùng chung thế nào?"],["“I’d tabulate one row per path and add the columns by hand. I’d also test cancellation to expose overwrites.”","“Em lập bảng mỗi nhánh một hàng rồi cộng tay theo cột. Em thử cả trường hợp 2 nhánh triệt tiêu để bắt lỗi ghi đè.”"]],
    [["Why is reverse mode common in training?","Vì sao học mạng thường đi ngược?"],["“There are many weights but usually one combined loss. I can reuse sensitivities near the end for all the earlier weights.”","“Có nhiều trọng số nhưng thường chỉ 1 loss chung. Em có thể dùng lại độ nhạy ở cuối cho mọi trọng số phía trước.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-6-4-backprop-tay", "6.4 — Backpropagation by hand for a tiny network", "6.4 — Backpropagation bằng tay cho một mạng tí hon"),
  lien: [link("deep-learning", "dl-1-3-gradient-thuc-hanh", "1.3 — Computing gradients by hand, then by autograd", "1.3 — Tính gradient bằng tay, rồi bằng autograd")],
});
