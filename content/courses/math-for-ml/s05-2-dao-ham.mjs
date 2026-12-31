import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow tells visitors to arrive two minutes before the room is ready. The front desk wants to know whether a small schedule correction will raise or lower the penalty. The model developer wants to know whether a line of code has the slope sign backwards. Trying times on either side of the current estimate helps answer both questions.","LabFlow hẹn khách sớm hơn thực tế hai phút. Đội trực muốn biết sửa lịch thêm một chút thì điểm phạt sẽ tăng hay giảm, còn người viết mô hình muốn biết dòng tính độ dốc của mình có sai dấu không. Một lần thử hai phía của lịch hẹn sẽ giúp trả lời cả hai câu."],
  noiDung: [
    h("What does another minute cost?",
      "Đi thêm một phút tốn bao nhiêu?"),
    p("Suppose each extra minute off schedule costs more than the previous one. One minute costs one point, two minutes cost four and three minutes cost nine. That’s the square of the time error, written f(x) = x², where x is the signed error in minutes and f is the rule returning points. Find the straight segment joining the two-minute and three-minute marks.",
      "Giả sử mỗi phút lệch hẹn bị phạt nặng hơn phút trước. Lệch một phút mất một điểm, hai phút mất bốn, ba phút mất chín. Đó là bình phương số phút lệch, viết f(x) = x² với x là số phút có dấu và f là quy tắc trả về điểm. Trên hình tìm đoạn thẳng nối lúc lệch hai phút và ba phút."),
    hinh({x:[0,3.5],y:[-1,11],ve:[{ham:x=>x*x,tu:0,den:3.25},{doan:[[2,4],[3,9]],mau:'cam'},{gay:[[2,4],[3,4],[3,9]],net:'dut'},{diem:[[2,4],[3,9]]}]},'One minute across and five points up.','Đi ngang một phút, lên năm điểm.'),
    p("In one minute across the graph we climb from four to nine, a gain of five points. Divide the vertical gain by the horizontal distance and you get five points per minute. This is the slope of the straight line through the two points, called a <strong>secant</strong>. It gives the average rate over the whole interval.",
      "Đi ngang một phút, ta leo từ bốn lên chín, tăng năm điểm. Lấy phần tăng theo chiều đứng chia quãng đi ngang được năm điểm mỗi phút. Đó là độ dốc của đường cắt qua hai điểm, gọi là <strong>cát tuyến</strong>. Nó cho tốc độ trung bình trên cả quãng."),
    p("Try walking just one tenth of a minute instead. The new score is 2.1 times 2.1, or 4.41. Gaining 0.41 points in 0.1 minutes means 4.1 points per minute. Shorten the interval to a hundredth of a minute and the rate becomes 4.01. Four is starting to look like a good guess for the rate at exactly two minutes.",
      "Thử chỉ đi một phần mười phút. Điểm mới là 2,1 nhân 2,1 bằng 4,41. Tăng 0,41 điểm trong 0,1 phút nghĩa là 4,1 điểm mỗi phút. Rút còn một phần trăm phút thì được 4,01. Ta bắt đầu ngờ rằng ngay lúc hai phút, tốc độ là bốn."),
    h("Let the other endpoint move closer",
      "Cho đầu kia tiến sát lại"),
    p("Call the horizontal step h. The slope between readings is [f(x + h) − f(x)]/h, the new score minus the old one divided by the step taken. Negative steps work too because both the numerator and denominator follow the same direction. Substituting zero directly for h would leave zero divided by zero.",
      "Gọi bước ngang vừa thử là h. Độ dốc giữa hai lần đo viết [f(x + h) − f(x)]/h, đọc là điểm sau trừ điểm trước rồi chia cho bước đã đi. Bước âm cũng được vì cả tử lẫn mẫu đều tính theo cùng chiều. Không được thế không ngay vào h vì lúc ấy ta đang chia không cho không."),
    p("At two minutes, squaring two plus h gives four plus four times h plus h squared. Subtract four and divide by h and what remains is 4 + h. Whichever side the step shrinks from, the h term disappears. Compare the line through (2, 4) with slope four and the curve very close to the contact point below.",
      "Ngay tại hai phút, bình phương của hai cộng h là bốn cộng bốn lần h cộng h bình phương. Bớt bốn rồi chia h còn 4 + h. Bước nhỏ dần từ phía nào thì phần h cũng biến mất. Nhìn đường thẳng qua (2, 4) có độ dốc bốn dưới đây và so với đường cong sát điểm chạm."),
    hinh({x:[0,4],y:[-1,11],ve:[{ham:x=>x*x,tu:0,den:3.25},{doan:[[1,0],[3.5,10]],mau:'cam'},{diem:[[2,4]],chu:'(2,4)'}]},'The tangent rises four per minute. Farther away the curve pulls above it.','Tiếp tuyến lên bốn điểm mỗi phút. Đi xa thì đường cong vượt lên trên.'),
    p("The straight line following the local slope is the <strong>tangent</strong>. Its slope is the derivative, written f′(x) = limₕ→₀ [f(x + h) − f(x)]/h. Read f prime at x as the limit of the two-point slope as h approaches zero. Replacing two with x in the expansion above leaves 2x + h, so the derivative of the square is twice x.",
      "Đường thẳng theo đúng độ dốc tại chỗ gọi là <strong>tiếp tuyến</strong>. Độ dốc ấy là đạo hàm, ký hiệu f′(x) = limₕ→₀ [f(x + h) − f(x)]/h. Đọc f phẩy tại x là giới hạn của độ dốc hai điểm khi bước h tiến về không. Thay hai bằng x trong phép khai triển vừa rồi cho 2x + h, vậy đạo hàm bình phương là hai lần x."),
    h("Use two ends to test one line of code",
      "Dùng hai đầu để kiểm một dòng mã"),
    p("Half a minute to the right of two, the score reaches 6.25. Half a minute to the left it falls to 2.25. The difference is four points across one full minute, exactly four even with quite a large step. Inspect the two ends of the connecting segment and the horizontal space between them.",
      "Từ hai đi sang phải nửa phút, điểm lên 6,25. Đi sang trái nửa phút, điểm xuống 2,25. Chênh bốn điểm trên cả quãng một phút, đúng bằng bốn ngay cả khi bước còn khá lớn. Hãy nhìn hai đầu đoạn nối và khoảng ngang giữa chúng."),
    hinh({x:[0,3],y:[0,9],ve:[{ham:x=>x*x,tu:0,den:3},{doan:[[1.5,2.25],[2.5,6.25]],mau:'cam'},{diem:[[1.5,2.25],[2.5,6.25]]},{doan:[[2,0],[2,4]],net:'dut'}]},'Two half steps span a full minute, so the denominator doubles.','Hai nửa bước ghép thành cả phút nên mẫu số gấp đôi.'),
    p("Taking points on either side is a <strong>central difference</strong>. Write [f(x + h) − f(x − h)]/(2h), the right value minus the left value divided by twice the step. For a square the two h-squared terms cancel. For other curves this is usually an approximation, so we need a tougher test.",
      "Cách lấy hai điểm kẹp giữa gọi là <strong>sai phân trung tâm</strong>. Viết [f(x + h) − f(x − h)]/(2h), đọc là giá trị bên phải trừ bên trái rồi chia cho hai lần bước. Với bình phương, hai số h bình phương tự khử. Với đường cong khác thường chỉ được gần đúng, nên cần một phép thử khó hơn."),
    p("Let the positive-side penalty grow as a cube, so two minutes now cost eight points. Multiply three copies of two plus h to obtain eight plus twelve times h plus six times h squared plus h cubed. Subtract eight, divide by h and let h shrink to zero to leave twelve. That’s an independent answer for the code test.",
      "Cho điểm phạt ở phía dương tăng theo lập phương, hai phút thành tám điểm. Nhân ba ngoặc hai cộng h với nhau được tám cộng mười hai lần h cộng sáu lần h bình phương cộng h lập phương. Trừ tám, chia h rồi cho h về không, còn mười hai. Đó là đáp án độc lập để thử mã."),
    chay(`import numpy as np
x = np.float64(2)
def f(t):
    return t*t*t
for h in (1e-1, 1e-3, 1e-5, 1e-12, 1e-18):
    d = (f(x+h) - f(x-h)) / (2*h)
    print(f"{h:.0e} {d:.8f} {abs(d-12):.2e}")`, `1e-01 12.01000000 1.00e-02
1e-03 12.00000100 1.00e-06
1e-05 12.00000000 2.12e-10
1e-12 12.00106681 1.07e-03
1e-18 0.00000000 1.20e+01`, 'python'),
    p("The line after the import chooses a 64-bit floating point number to keep more digits during subtraction. The function f only computes the score and the loop tries several horizontal gaps. The middle column estimates the slope and the last measures its distance from twelve. A step of 1e-5, one hundred-thousandth, is a useful starting place here.",
      "Dòng x = np.float64(2) chọn số thực 64 bit để giữ nhiều chữ số khi trừ. Hàm f chỉ tính điểm, vòng lặp thử nhiều khoảng ngang. Cột giữa đo độ dốc, cột cuối là khoảng cách tới mười hai. Bước 1e-5, tức 0,00001 phút, là chỗ bắt đầu hợp lý cho ví dụ này."),
    loi("It’s easy to assume smaller steps always improve accuracy and shrink h until both ends are stored as the same number. Then the numerator is zero despite the slope. Try a few steps around the low-error region and compare values before rounding.",
      "Tưởng h càng nhỏ càng chính xác nên giảm tới khi máy lưu hai đầu thành cùng một số. Lúc ấy tử số bằng không dù đường vẫn dốc. Hãy thử vài bước quanh mức sai số thấp và so trên giá trị chưa làm tròn."),
    h("A test that catches a sign error",
      "Một phép thử để bắt lỗi dấu"),
    p("In model training the penalty is often called the loss, the number we want to reduce. Comparing the slope from training code with a slope measured by calling the loss again is a <strong>gradient check</strong>. Keep the example fixed and disable random choices between evaluations or you’ll also measure changes in the data.",
      "Khi học mô hình, điểm phạt thường được gọi là loss, con số ta muốn giảm. So độ dốc tính bằng mã huấn luyện với độ dốc đo bằng cách gọi lại hàm loss là <strong>gradient check</strong>. Giữ cùng ví dụ và tắt mọi lựa chọn ngẫu nhiên giữa hai lần gọi, nếu không ta sẽ đo cả thay đổi dữ liệu."),
    p("Should you judge the result by relative error alone? Suppose both methods land near zero, one reporting a millionth and the other two millionths. A factor of two sounds alarming, yet the distance is only one millionth of a point per minute. Dividing by a tiny reference value can make an inconsequential discrepancy look enormous.",
      "Có nên chỉ nhìn sai số tương đối không? Giả sử hai cách cùng cho kết quả gần không, một cách ra một phần triệu và cách kia ra hai phần triệu. Chênh nhau gấp đôi nghe đáng sợ, nhưng khoảng cách chỉ một phần triệu điểm mỗi phút. Chia cho số rất nhỏ làm một khác biệt vô hại trông lớn bất thường."),
    p("Conversely, slopes of a million and a million and one differ by a whole point per minute but by only one part in a million relative to their size. That’s why the approximate comparison in the exercise allows a small fixed margin near zero and an additional margin proportional to the scale farther away. When picking your own tolerances, consider the units and the precision the actual decision requires.",
      "Ngược lại, độ dốc một triệu và một triệu lẻ một cách nhau cả một điểm mỗi phút nhưng chỉ lệch một phần triệu so với độ lớn. Vì thế phép so gần bằng trong bài tập chừa một khoảng nhỏ cố định khi ở sát không và thêm một khoảng theo độ lớn khi đi xa. Lúc tự đặt ngưỡng hãy xem đơn vị và độ chính xác cần cho quyết định thực tế."),
    p("With a thousand comparisons, keep more than a count of failures. Save the input, the step size and both slopes for the largest discrepancy. That one row lets someone else reproduce the failure without having to repeat an entire training run.",
      "Nếu có cả nghìn phép so, đừng chỉ ghi số lần trượt. Lưu điểm thử, kích thước bước và cả hai độ dốc ở lần lệch nhiều nhất. Một hàng như thế đủ để người khác tái hiện lỗi mà không cần chạy lại quá trình huấn luyện."),
    p("There’s one more trap when checking a whole shift. If training reports an average over ten visitors while the function used to probe the slope returns their sum, the derivatives will differ by exactly a factor of ten. Repeat with one visitor and the problem mysteriously disappears. When you see such a neat ratio, compare the score reductions before changing any derivatives.",
      "Còn một chỗ dễ kiểm nhầm khi dùng cả ca làm việc. Nếu mã huấn luyện trả điểm trung bình của mười khách mà hàm dùng để đo lại trả tổng, hai độ dốc sẽ cách nhau đúng mười lần. Thử lại với một khách sẽ thấy lỗi bỗng biến mất. Khi gặp tỉ lệ tròn như vậy, hãy so cách cộng điểm trước khi sửa đạo hàm."),
  ],
  phut: 30, may: true,
  viec: [
    ["Return to the square but move the correct time to minute three. At minutes one, three and five work out the slopes and try a buggy implementation that subtracts the prediction from the correct time.","Quay về bình phương nhưng dời giờ đúng tới phút ba. Tại phút một, ba và năm, tính tay độ dốc và thử một hàm viết nhầm lấy giờ đúng trừ giờ dự báo."],
    ["Check with central differences and record where the bug slips through. Suggest a set of test points for the next revision.","Kiểm bằng sai phân trung tâm, ghi chỗ nào lỗi qua lọt. Đề xuất bộ điểm thử cho lần sửa sau."],
  ],
  giai: [
    p("The errors are −2, 0 and 2 so the slopes should be −4, 0 and 4. The bad line reverses the subtraction while the measurement calls only the penalty and therefore doesn’t copy that mistake.",
      "Độ lệch lần lượt là −2, 0, 2 nên độ dốc phải là −4, 0, 4. Dòng bad đảo chiều phép trừ, còn phép đo chỉ gọi hàm phạt nên không chép lại lỗi đó."),
    chay(`import numpy as np
def loss(t):
    return (t-3)**2
h = 1e-5
for x in np.array([1., 3., 5.]):
    bad = 2*(3-x)
    check = (loss(x+h)-loss(x-h))/(2*h)
    print(x, bad, round(check, 5), np.isclose(bad, check))`, `1.0 4.0 -4.0 False
3.0 0.0 0.0 True
5.0 -4.0 4.0 False`, 'python'),
    p("At the bottom, reversing zero still gives zero. Keep both sides of the minimum, one early and one late prediction, to test the correction direction.",
      "Ở đáy, đổi dấu số không vẫn là không. Giữ cả hai ca hai bên đáy, một ca dự báo sớm và một ca dự báo muộn, mới kiểm được chiều sửa."),
  ],
  tuKiem: [
    [["What are the derivative units here?","Đơn vị đạo hàm ở đây là gì?"],["Points per minute. We divide a score change by a time change.","Điểm trên phút. Ta chia thay đổi điểm cho thay đổi thời gian."]],
    [["Why not divide by h for a two-sided check?","Sao không chia h khi đo hai phía?"],["Each end is h from the centre. Their separation is 2h.","Hai đầu cách tâm mỗi đầu h. Khoảng cách giữa chúng là 2h."]],
    [["What does a negative derivative say?","Đạo hàm âm nói gì?"],["A small increase lowers the score locally. It doesn’t promise that increasing forever helps.","Tăng nhẹ đầu vào làm điểm giảm tại vùng đang xét. Nó không bảo tăng mãi vẫn tốt."]],
    [["What does a central check give at the ReLU corner?","Sai phân trung tâm của ReLU ở không cho gì?"],["It gives one half because only the right side rises. The one-sided slopes disagree so this isn’t a derivative at the corner.","Nó cho một nửa vì chỉ phía phải tăng. Hai độ dốc một phía khác nhau nên đó không phải đạo hàm tại góc."]],
  ],
  phongVan: [
    [["What if a check fails?","Em làm gì nếu kiểm không khớp?"],["“I’d freeze the inputs, use float64 and sweep several steps. Then I’d look for a corner inside the interval.”","“Em cố định dữ liệu, dùng float64 rồi thử vài bước. Sau đó em xem có điểm gấp nằm trong khoảng đo không.”"]],
    [["Why not train an entire network this way?","Vì sao không dùng phép đo này để huấn luyện toàn mạng?"],["“Each weight needs two separate loss evaluations. I’d sample a few for checks and use backpropagation to compute them together.”","“Mỗi hệ số cần hai lần tính điểm riêng. Em chỉ chọn vài hệ số kiểm tra rồi dùng lan truyền ngược để tính đồng loạt.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-3-quy-tac", "5.3 — Derivative rules and the chain rule", "5.3 — Các quy tắc đạo hàm và quy tắc chuỗi"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
