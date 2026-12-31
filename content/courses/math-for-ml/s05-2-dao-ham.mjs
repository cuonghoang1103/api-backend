import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow tells visitors to arrive two minutes before the room is ready. The front desk wants to know whether a small schedule correction will raise or lower the penalty. The model developer wants to know whether a line of code has the slope sign backwards. Trying times on either side of the current estimate helps answer both questions.","LabFlow hẹn khách sớm hơn thực tế 2 phút. Đội trực muốn biết sửa lịch thêm một chút thì điểm phạt sẽ tăng hay giảm, còn người viết mô hình muốn biết dòng tính độ dốc của mình có sai dấu không. Một lần thử hai phía của lịch hẹn sẽ giúp trả lời cả hai câu."],
  noiDung: [
    h("What does another minute cost?",
      "Đi thêm 1 phút tốn bao nhiêu?"),
    p("Suppose LabFlow charges more steeply as the schedule drifts further off target. An error of 1 minute costs 1 point, 2 minutes cost 4 and 3 cost 9. We multiply the signed error x by itself to get the penalty f(x) = x². Find the segment joining the 2-minute and 3-minute marks.",
      "Giả sử LabFlow phạt càng nặng khi giờ hẹn càng lệch. Lệch 1 phút mất 1 điểm phạt, 2 phút mất 4, còn 3 phút mất 9. Mỗi lần ta lấy số phút lệch nhân với chính nó, viết f(x) = x², trong đó x là số phút có dấu và f trả về điểm phạt. Trên hình, tìm đoạn thẳng nối lúc lệch 2 phút và 3 phút."),
    hinh({x:[0,3.5],y:[-1,11],ve:[{ham:x=>x*x,tu:0,den:3.25},{doan:[[2,4],[3,9]],mau:'cam'},{gay:[[2,4],[3,4],[3,9]],net:'dut'},{diem:[[2,4],[3,9]]}]},'One minute across and 5 points up.','Đi ngang 1 phút, lên 5 điểm phạt.'),
    p("In one minute across the graph we climb from 4 to 9, a gain of 5 points. Divide the vertical gain by the horizontal distance and you get 5 points per minute. This is the slope of the straight line through the two points, called a <strong>secant</strong>. It gives the average rate over the whole interval.",
      "Đi ngang 1 phút, ta leo từ 4 lên 9, tăng 5 điểm phạt. Lấy phần tăng theo chiều đứng chia quãng đi ngang được 5 điểm phạt mỗi phút. Đó là độ dốc của đường cắt qua 2 điểm, gọi là <strong>cát tuyến</strong>. Nó cho tốc độ trung bình trên cả quãng."),
    p("Try walking just 0.1 minutes instead. The new score is 2.1 times 2.1, or 4.41. Gaining 0.41 points in 0.1 minutes means 4.1 points per minute. Shorten the interval to a hundredth of a minute and the rate becomes 4.01. The value 4 is starting to look like a good guess for the rate at exactly 2 minutes.",
      "Thử chỉ đi 0,1 phút. Điểm phạt mới là 2,1·2,1 = 4,41. Tăng 0,41 điểm phạt trong 0,1 phút nghĩa là 4,1 điểm phạt mỗi phút. Rút còn 0,01 phút thì được 4,01. Ta bắt đầu ngờ rằng ngay lúc 2 phút, tốc độ là 4."),
    h("Let the other endpoint move closer",
      "Cho đầu kia tiến sát lại"),
    p("Call the horizontal step h. The slope between readings is [f(x + h) − f(x)]/h. Subtract the initial penalty from the one after the step and divide by h. Moving left makes h negative but the subtraction stays in the same order. Setting h = 0 straight away would give 0/0.",
      "Gọi bước ngang vừa thử là h. Độ dốc giữa hai lần đo viết [f(x + h) − f(x)]/h, đọc là lấy điểm phạt sau bước đi trừ điểm phạt ban đầu rồi chia cho bước h. Nếu đi sang trái thì h âm và ta vẫn trừ theo đúng thứ tự ấy. Đừng thay ngay h = 0, vì khi ấy ta gặp phép chia 0/0."),
    p("At minute 2 the new penalty is (2 + h)² = 4 + 4h + h². Subtract the original 4 points and divide by h to get 4 + h. Every shorter step brings the slope closer to 4. Compare the line of slope 4 through (2, 4) with the curve near their meeting point.",
      "Ở phút 2, điểm phạt mới là (2 + h)² = 4 + 4h + h². Trừ 4 điểm phạt ban đầu rồi chia cho h còn 4 + h, tức mỗi lần rút ngắn bước, độ dốc lại gần 4 hơn. Nhìn đường thẳng qua (2, 4) có độ dốc 4 dưới đây và so với đường cong sát điểm chạm."),
    hinh({x:[0,4],y:[-1,11],ve:[{ham:x=>x*x,tu:0,den:3.25},{doan:[[1,0],[3.5,10]],mau:'cam'},{diem:[[2,4]],chu:'(2,4)'}]},'The tangent rises 4 points per minute. Farther away the curve pulls above it.','Tiếp tuyến lên 4 điểm phạt mỗi phút. Đi xa thì đường cong vượt lên trên.'),
    p("The straight line following the local slope is the <strong>tangent</strong>. Its slope is the derivative, written f′(x) = limₕ→₀ [f(x + h) − f(x)]/h. Read f prime at x as the limit of the two-point slope as h approaches 0. Replacing 2 with x in the expansion above leaves 2x + h, so the derivative of the square is twice x.",
      "Đường thẳng theo đúng độ dốc tại chỗ gọi là <strong>tiếp tuyến</strong>. Độ dốc ấy là đạo hàm, ký hiệu f′(x) = limₕ→₀ [f(x + h) − f(x)]/h. Đọc f phẩy tại x là giới hạn của độ dốc giữa 2 điểm khi bước h tiến về 0. Thay 2 bằng x trong phép khai triển vừa rồi cho 2x + h, vậy đạo hàm bình phương là hai lần x."),
    h("Use two ends to test one line of code",
      "Dùng hai đầu để kiểm một dòng mã"),
    p("At 0.5 minutes to the right of 2, the score reaches 6.25. At 0.5 minutes to the left it falls to 2.25. The difference is 4 points across 1 full minute, exactly 4 even with quite a large step. Inspect the two ends of the connecting segment and the horizontal space between them.",
      "Từ 2 đi sang phải 0,5 phút, điểm phạt lên 6,25. Đi sang trái 0,5 phút, điểm phạt xuống 2,25. Chênh 4 điểm phạt trên cả quãng 1 phút nên độ dốc vẫn đúng bằng 4 dù bước còn khá lớn. Hãy nhìn hai đầu đoạn nối và khoảng ngang giữa chúng."),
    hinh({x:[0,3],y:[0,9],ve:[{ham:x=>x*x,tu:0,den:3},{doan:[[1.5,2.25],[2.5,6.25]],mau:'cam'},{diem:[[1.5,2.25],[2.5,6.25]]},{doan:[[2,0],[2,4]],net:'dut'}]},'Two half steps span a full minute, so the denominator doubles.','Hai bước dài 0,5 phút ghép thành 1 phút nên mẫu số gấp đôi.'),
    p("Taking points on either side is a <strong>central difference</strong>. Write [f(x + h) − f(x − h)]/(2h), the right value minus the left value divided by twice the step. For a square the two h-squared terms cancel. For other curves this is usually an approximation, so we need a tougher test.",
      "Cách lấy 2 điểm ở hai phía của x gọi là <strong>sai phân trung tâm</strong>. Viết [f(x + h) − f(x − h)]/(2h), đọc là giá trị bên phải trừ bên trái rồi chia cho hai lần bước. Với bình phương, hai số h² tự khử. Với đường cong khác thường chỉ được gần đúng, nên cần một phép thử khó hơn."),
    p("For a tougher test let the penalty on the positive side grow as a cube. A 2-minute error now costs 8 points. After a step h we multiply three copies of (2 + h) to get 8 + 12h + 6h² + h³. Subtract 8 and divide by h to get 12 + 6h + h². As h approaches 0 we get 12, our independent check on the code.",
      "Để thử mã với đường khó hơn, cho điểm phạt ở phía dương tăng theo lập phương. Lệch 2 phút giờ mất 8 điểm phạt, còn lệch thêm h thì phải nhân 3 ngoặc (2 + h) với nhau. Kết quả là 8 + 12h + 6h² + h³, nên trừ 8 rồi chia h còn 12 + 6h + h². Khi h tiến về 0, ta có đáp án 12 để kiểm mã."),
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
    p("The line x = np.float64(2) makes the 64-bit format explicit. Ordinary Python floats already use it, but deep learning libraries often default to 32 bits, which can lose too many digits when subtracting nearby values. The function f multiplies three copies of t to compute the penalty. For each h the loop evaluates the slope d and prints h, d and the absolute difference from 12.",
      "Dòng x = np.float64(2) ghi rõ kiểu 64 bit. Số thực thường của Python vốn đã là 64 bit, còn thư viện deep learning thường mặc định 32 bit, dễ mất nhiều chữ số khi trừ hai giá trị sát nhau. Hàm f nhân 3 thừa số t với nhau để tính điểm phạt. Vòng lặp thử từng h, tính độ dốc d rồi in h, d và khoảng cách tuyệt đối tới 12."),
    p("At h = 0.1 the slope misses by 0.01. At h = 1e-5, or 0.00001 minutes, the error falls to 2.12e-10. That makes it a good starting step here, but the last column grows again if we keep shrinking h.",
      "Ở h = 0,1, độ dốc còn lệch 0,01. Đến h = 1e-5, tức 0,00001 phút, sai số chỉ còn 2,12e-10. Đây là bước khởi đầu tốt cho ví dụ này, nhưng thử giảm tiếp thì cột cuối lại tăng."),
    loi("It’s easy to assume smaller steps always improve accuracy and shrink h until both ends are stored as the same number. Then the numerator is 0 despite the slope. Try a few steps around the low-error region and compare values before rounding.",
      "Tưởng h càng nhỏ càng chính xác nên giảm tới khi máy lưu hai đầu thành cùng một số. Lúc ấy tử số bằng 0 dù đường vẫn dốc. Hãy thử vài bước quanh mức sai số thấp và so trên giá trị chưa làm tròn."),
    h("A test that catches a sign error",
      "Bắt lỗi đảo dấu bằng sai phân"),
    p("In model training the penalty is often called the loss, the number we want to reduce. Comparing the slope from training code with a slope measured by calling the loss again is a <strong>gradient check</strong>. Keep the example fixed and disable random choices between evaluations or you’ll also measure changes in the data.",
      "Khi học mô hình, điểm phạt thường được gọi là loss, con số ta muốn giảm. So độ dốc tính bằng mã huấn luyện với độ dốc đo bằng cách gọi lại hàm loss là <strong>gradient check</strong>. Giữ cùng ví dụ và tắt mọi lựa chọn ngẫu nhiên giữa hai lần gọi, nếu không ta sẽ đo cả thay đổi dữ liệu."),
    p("Suppose both methods return values close to 0, say 0.000001 and 0.000002. A factor of two sounds alarming, yet the gap is only 0.000001 penalty points per minute. Near 0 it helps to inspect the absolute error, the size of the difference between the answers.",
      "Nếu hai cách tính cùng cho kết quả gần 0, chẳng hạn 0,000001 và 0,000002, thì chênh nhau gấp đôi nghe đáng sợ. Thực ra khoảng cách chỉ là 0,000001 điểm phạt mỗi phút. Vì vậy ở sát 0, ta nên nhìn cả sai số tuyệt đối, tức độ lớn của hiệu giữa hai kết quả."),
    p("Conversely, slopes of 1,000,000 and 1,000,001 differ by a whole point per minute but just 0.000001 relative to the original magnitude. The comparison in the exercise allows a small fixed margin near 0 plus a margin proportional to the reference value. To choose a tolerance, ask how large a slope difference would change the dispatcher’s scheduling decision.",
      "Ngược lại, độ dốc 1.000.000 và 1.000.001 cách nhau cả 1 điểm phạt mỗi phút nhưng chỉ lệch 0,000001 so với độ lớn ban đầu. Phép so gần bằng trong bài tập vì thế chừa một khoảng nhỏ cố định gần 0 và thêm một khoảng theo độ lớn của số dùng làm chuẩn. Nếu cần chọn ngưỡng riêng, hãy xem chênh lệch bao nhiêu điểm phạt mỗi phút thì đội trực sẽ đổi lịch."),
    p("With a thousand comparisons, keep more than a count of failures. Save the input, the step size and both slopes for the largest discrepancy. That one row lets someone else reproduce the failure without having to repeat an entire training run.",
      "Nếu có cả nghìn phép so, đừng chỉ ghi số lần trượt. Lưu điểm thử, kích thước bước và cả hai độ dốc ở lần lệch nhiều nhất. Một hàng như thế đủ để người khác tái hiện lỗi mà không cần chạy lại quá trình huấn luyện."),
    p("There’s one more trap when checking a whole shift. If training reports an average over ten visitors while the function used to probe the slope returns their sum, the derivatives will differ by exactly a factor of 10. Repeat with one visitor and the problem mysteriously disappears. When you see such a neat ratio, compare the score reductions before changing any derivatives.",
      "Còn một chỗ dễ kiểm nhầm khi dùng cả ca làm việc. Nếu mã huấn luyện trả điểm phạt trung bình của 10 khách mà hàm dùng để đo lại trả tổng, 2 độ dốc sẽ cách nhau đúng 10 lần. Thử lại với một khách sẽ thấy lỗi bỗng biến mất. Khi gặp tỉ lệ tròn như vậy, hãy so cách cộng điểm phạt trước khi sửa đạo hàm."),
  ],
  phut: 30, may: true,
  viec: [
    ["Return to the square but move the correct time to minute 3. At minutes 1, 3 and 5 work out the slopes and try a buggy implementation that subtracts the prediction from the correct time.","Quay về bình phương nhưng dời giờ đúng tới phút 3. Tại phút 1, 3 và 5, tính tay độ dốc và thử một hàm viết nhầm lấy giờ đúng trừ giờ dự báo."],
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
    p("The loss function squares the difference between the forecast and 3. The loop tries three times with the same h. The bad line deliberately reverses the sign while check measures the penalty on both sides. The print rounds for readability but np.isclose compares the unrounded numbers. At the minimum, reversing 0 still gives 0, so we need both an early and a late case to catch the bug.",
      "Hàm loss lấy giờ dự báo trừ 3 rồi bình phương, sau đó vòng lặp thử 3 giờ với cùng bước h. Dòng bad cố tình đảo dấu, còn check lấy điểm phạt ở hai phía để đo lại. Dòng in làm tròn cho dễ đọc nhưng np.isclose so các số chưa làm tròn. Ở đáy, đổi dấu 0 vẫn là 0 nên phải giữ cả ca sớm lẫn ca muộn mới bắt được lỗi."),
  ],
  tuKiem: [
    [["What are the derivative units here?","Đơn vị đạo hàm ở đây là gì?"],["Points per minute. We divide a score change by a time change.","Điểm trên phút. Ta chia thay đổi điểm cho thay đổi thời gian."]],
    [["Why not divide by h for a two-sided check?","Sao không chia h khi đo hai phía?"],["Each end is h from the centre. Their separation is 2h.","Hai đầu cách tâm mỗi đầu h. Khoảng cách giữa chúng là 2h."]],
    [["What does a negative derivative say?","Đạo hàm âm nói gì?"],["A small increase lowers the score locally. It doesn’t promise that increasing forever helps.","Tăng nhẹ đầu vào làm điểm phạt giảm tại vùng đang xét. Nó không bảo tăng mãi vẫn tốt."]],
    [["What does a central check give at the ReLU corner?","Sai phân trung tâm của ReLU tại 0 cho kết quả gì?"],["It gives 0.5 because only the right side rises. The one-sided slopes disagree so this isn’t a derivative at the corner.","Nó cho 0,5 vì chỉ phía phải tăng. Độ dốc bên trái và bên phải khác nhau nên đó không phải đạo hàm tại góc."]],
  ],
  phongVan: [
    [["What if a check fails?","Em làm gì nếu kiểm không khớp?"],["“I’d freeze the inputs, use float64 and sweep several steps. Then I’d look for a corner inside the interval.”","“Em cố định dữ liệu, dùng float64 rồi thử vài bước. Sau đó em xem có điểm gấp nằm trong khoảng đo không.”"]],
    [["Why not train an entire network this way?","Vì sao không dùng phép đo này để huấn luyện toàn mạng?"],["“Each weight needs two separate loss evaluations. I’d sample a few for checks and use backpropagation to compute them together.”","“Mỗi hệ số cần hai lần tính điểm riêng. Em chỉ chọn vài hệ số kiểm tra rồi dùng lan truyền ngược để tính đồng loạt.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-3-quy-tac", "5.3 — Derivative rules and the chain rule", "5.3 — Các quy tắc đạo hàm và quy tắc chuỗi"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
