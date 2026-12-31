import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["LabFlow adds bookings of 0.1 and 0.2 hours and refuses to confirm a total of 0.3. The programmer asked for exact equality, but the computer stored approximations of all three numbers. We’ll look at how the nearest representable value is chosen and why two formats that both use sixteen bits suit different jobs.", "Bảng giờ LabFlow cộng 2 khoản 0,1 và 0,2 giờ nhưng lại từ chối xác nhận tổng 0,3. Người viết chương trình đã so hai số bằng dấu bằng tuyệt đối, còn máy thì lưu cả ba dưới dạng gần đúng. Ta sẽ nhìn cách máy chọn số gần nhất và vì sao hai kiểu cùng chiếm 16 bit lại thích hợp cho hai việc khác nhau."],
  noiDung: [
    h("Cutting the cake in halves",
      "Chia chiếc bánh theo từng nửa"),
    p("With a cake and permission to halve pieces repeatedly, you can serve half, a quarter or 3/8 without fuss. What about exactly 1/10? Every piece has a power of two in its denominator. No finite arrangement of those slices will give you exactly 1/10.",
      "Nếu có chiếc bánh và chỉ được cắt đôi liên tiếp, bạn lấy được nửa bánh, 1/4 hay 3/8 rất dễ. Muốn lấy đúng 1/10 thì sao? Sau mỗi lượt cắt, mọi phần đều có mẫu số là luỹ thừa của 2, nên chẳng có cách ghép hữu hạn nào ra đúng 1/10."),
    p("With sixteen equal slices, a tenth lies between 1 slice and 2. With 32 slices it lies between 3 and 4, closer to 3. Computers use far more subdivisions, but the underlying difficulty survives every extra cut.",
      "Chẳng hạn cắt thành 16 miếng thì 1/10 nằm giữa 1 miếng và 2 miếng. Cắt tiếp thành 32 miếng, nó nằm giữa 3 và 4 miếng, gần 3 hơn. Máy dùng nhiều lần chia hơn, nhưng khó khăn ấy vẫn còn nguyên."),
    p("Binary notation uses only zeros and ones. The first three positions after the point are worth a half, a quarter and an eighth. So binary 1.011 means 1 plus a quarter plus an eighth, or 1.375 in decimal notation.",
      "Trong hệ nhị phân, mỗi chữ số chỉ có thể là 0 hoặc 1. Sau dấu chấm, ba vị trí đầu lần lượt có giá trị 1/2, 1/4 và 1/8. Vậy 1.011 ở hệ 2 là 1 cộng 1/4 cộng 1/8, tức 1,375 ở hệ 10."),
    p("Imagine a machine with just 3 fractional places near 1. Look at the marks between 1 and 2 and decide which is closer to 1.1. The orange point sits on a separate line to show the intended value.",
      "Tưởng tượng máy chỉ giữ ba vị trí sau dấu chấm ở quanh số 1. Nhìn các vạch từ 1 tới 2 rồi tìm xem 1,1 ở gần chấm nào hơn. Chấm cam nằm trên hàng riêng để chỉ giá trị ta muốn lưu."),
    hinh({x:[.9,2.1],y:[-.5,1.5],ve:[{diem:Array.from({length:9},(_,i)=>[1+i/8,0]),mau:"xanh"},{diem:[[1.1,1]],mau:"cam",chu:"1.1"},{doan:[[1.1,1],[1.125,0]],net:"dut"}]},
      "The nearest available value to 1.1 is 1.125.",
      "Giá trị 1,1 được làm tròn về 1,125."),
    p("The gap to 1.125 is 0.025, whereas the gap to 1 is 0.1. Keeping such tiny steps for every large number would limit how far we could get with a small bit budget. Floating point lets the spacing grow as the numbers grow.",
      "Khoảng cách tới 1,125 là 0,025, còn tới 1 là 0,1. Nếu cứ giữ bước nhỏ như thế cho mọi số lớn thì ta chẳng đi xa được với ít bit. Dấu phẩy động giải quyết chuyện này bằng cách cho bước nhảy lớn dần khi con số lớn lên."),
    h("The three parts of a number",
      "Ba phần của một số"),
    p("A length can be written as 1.5 meters or 15 tenths of a meter. Both descriptions combine significant digits with a choice of scale. In binary we scale by powers of 2, so doubling 1.5 twice gives 6.",
      "Một người ghi chiều dài có thể viết 1,5 mét hay 15 phần 10 mét. Cả hai cách đều có phần chữ số và 1 mức phóng đại. Với hệ 2, ta phóng bằng cách nhân 2, nên 1,5 nhân hai lần liên tiếp sẽ thành 6."),
    p("For a normal finite number, the value is (−1)ˢ × (1+f) × 2ᵉ. The sign bit s negates the value when it is 1. The fraction f supplies the part after the binary point in the significand, and e is the decoded exponent. Negative six has sign 1, fraction 0.5 and exponent 2.",
      "Với số hữu hạn đã chuẩn hoá, ta viết giá trị là (−1)ˢ × (1+f) × 2ᵉ. Bit dấu s bằng 1 thì đổi sang âm, f là phần sau dấu chấm của định trị, còn e là số mũ đã giải mã. Số −6 có dấu 1, phần lẻ 1/2 và số mũ 2."),
    p("Normal numbers get an extra significant digit for free because the leading 1 is implicit. Even at the smallest exponent that digit would leave a gap above 0. 0 and its closest neighbors therefore need a different rule. Those tiny neighbors, called subnormal numbers, start with a 0 so they can fill the gap gradually.",
      "Với số đã chuẩn hoá, máy ngầm hiểu chữ số đầu là 1 nên khỏi tốn thêm chỗ lưu. Nhưng cứ giữ chữ số ấy thì dù giảm số mũ tới mức thấp nhất, ta vẫn còn cách 0 một khoảng. Số 0 và các số rất gần 0 phải theo quy tắc riêng. Các số gần 0 ấy, gọi là số dưới chuẩn, có chữ số đầu là 0, nhờ vậy giảm dần được về 0."),
    p("Return to our three fraction bits. From 1 to 2 the spacing is an eighth. From 2 to 4 the same pattern of digits is doubled, so the spacing becomes a quarter. Compare the gaps on either side of 2.",
      "Quay về máy 3 bit phần lẻ, từ 1 tới 2 mỗi bước là 1/8. Từ 2 tới 4, cùng dãy chữ số ấy được nhân đôi, nên bước thành 1/4. Nhìn khoảng cách giữa các chấm ở hai bên số 2."),
    hinh({x:[.75,4.25],y:[-1,1],ve:[{diem:Array.from({length:8},(_,i)=>[1+i/8,0]),mau:"xanh"},{diem:Array.from({length:9},(_,i)=>[2+i/4,0]),mau:"cam"},{doan:[[2,-.6],[2,.6]],net:"dut"}]},
      "Eight steps cover twice the distance in the second interval.",
      "Cùng 8 bước nhưng đoạn sau dài gấp đôi."),
    p("A small addition can therefore disappear even when the machine can store the small number by itself. Machine epsilon is the gap from 1 to the next representable value above it. With three fraction bits that gap is an eighth, but near four the spacing is already larger.",
      "Vậy một số nhỏ cộng vào số lớn có thể biến mất dù máy vẫn lưu riêng được số nhỏ ấy. Khoảng từ 1 tới số biểu diễn được ngay sau nó gọi là machine epsilon. Với 3 bit phần lẻ, khoảng ấy bằng 1/8, nhưng ở gần 4 khoảng cách đã lớn hơn."),
    h("Where to spend the bits",
      "Chọn chỗ để dành bit"),
    p("<a href=\"https://standards.ieee.org/ieee/754/6210/\">IEEE 754</a> dates to 1985, with revisions in 2008 that added binary16 and in 2019. The table separates sign, exponent and fraction bits so you can see the trade-off. The last column gives the gap immediately above 1 and the third column gives the largest finite value.",
      "<a href=\"https://standards.ieee.org/ieee/754/6210/\">IEEE 754</a> ra đời năm 1985, sửa năm 2008 với binary16 và sửa tiếp năm 2019. Bảng dưới tách số bit dấu, mũ và phần lẻ của định trị để bạn nhìn thấy sự đánh đổi. Cột cuối cho khoảng cách ngay sau 1, còn cột thứ ba cho số hữu hạn lớn nhất."),
    bang([["Format", "Kiểu"], ["Sign/exponent/fraction", "Dấu/mũ/lẻ"], ["Maximum", "Lớn nhất"], "Epsilon"],
      ["float32", "1/8/23", "3.4028235e38", "2⁻²³ ≈ 1.19e−7"],
      ["float16", "1/5/10", "65504", "2⁻¹⁰ ≈ 9.77e−4"],
      ["bfloat16", "1/8/7", "≈ 3.39e38", "2⁻⁷ = 0.0078125"],
      ["FP8 E4M3", "1/4/3", "448", "0.125"],
      ["FP8 E5M2", "1/5/2", "57344", "0.25"]),
    p("A value of 100,000 exceeds float16’s range but fits the exponent range of bfloat16. In exchange, bfloat16 has 8 times the spacing of float16 near 1. The name comes from Google Brain. <a href=\"https://cloud.google.com/blog/products/ai-machine-learning/bfloat16-the-secret-to-high-performance-on-cloud-tpus\">Google used this format</a> on Cloud TPU v2 and v3 to retain the exponent range of float32 while reducing storage.",
      "Nếu cần giữ số 100.000 thì float16 đã hết chỗ, trong khi bfloat16 còn đủ dải mũ. Đổi lại, ở gần 1, bước của bfloat16 lớn gấp 8 lần float16. Tên bfloat16 bắt nguồn từ Google Brain, và <a href=\"https://cloud.google.com/blog/products/ai-machine-learning/bfloat16-the-secret-to-high-performance-on-cloud-tpus\">Google dùng kiểu này</a> trên Cloud TPU v2/v3 để giữ dải mũ như float32 khi giảm số bit lưu trữ."),
    p("<a href=\"https://arxiv.org/abs/2209.05433\">The two FP8 formats</a> here are industry formats outside IEEE 754. E4M3 spends four bits on the exponent and 3 on the fraction and has no signed infinities. E5M2 trades a fraction bit for range and includes IEEE-style infinities and NaNs. A NaN marks a result that is not a number.",
      "<a href=\"https://arxiv.org/abs/2209.05433\">2 dạng FP8</a> trong bảng là định dạng của ngành ngoài IEEE 754. E4M3 dành 4 bit cho mũ, 3 bit cho phần lẻ và không có hai giá trị vô cực. E5M2 đổi 1 bit phần lẻ lấy thêm dải mũ, có vô cực và NaN kiểu IEEE, trong đó NaN báo kết quả không thành số."),
    p("Cover the epsilon column and ask how many gaps fit between 1 and 2. Each extra fraction bit halves the previous spacing, so ten bits give 1,024 intervals. Seven bits give only 128, exactly 1/8 as many. This is a useful way to reconstruct the table without memorizing any decimal approximations.",
      "Có thể tự kiểm bảng bằng cách che cột epsilon rồi đếm xem từ 1 tới 2 chia được bao nhiêu khoảng. Với 10 bit phần lẻ, mỗi bit thêm vào lại cắt đôi khoảng trước, nên ta có 1.024 khoảng. Còn với 7 bit, chỉ có 128 khoảng, đúng bằng 1/8 số khoảng trước đó."),
    h("Ask the computer for the spacing",
      "Để máy tự chỉ khoảng cách"),
    chay(`import numpy as np

print(0.1 + 0.2, 0.1 + 0.2 == 0.3)
for kind in (np.float16, np.float32):
    info = np.finfo(kind)
    one = kind(1)
    two = kind(2)
    print(kind.__name__, float(info.max), float(info.eps))
    print(float(np.nextafter(one, two) - one),
          float(np.nextafter(two, kind(4)) - two))
print(np.isclose(0.1 + 0.2, 0.3, rtol=0, atol=1e-12))`,
      `0.30000000000000004 False
float16 65504.0 0.0009765625
0.0009765625 0.001953125
float32 3.4028234663852886e+38 1.1920928955078125e-07
1.1920928955078125e-07 2.384185791015625e-07
True`, "python"),
    p("The first line prints the booking total and asks Python if it equals exactly 0.3. To investigate the failed comparison, the loop asks finfo for each format’s limit and epsilon, then creates two reference values, 1 and 2. Nextafter moves toward its second argument by 1 representable step. Subtracting the starting value measures that step, and conversion to float lets us see the decimal detail.",
      "Dòng đầu in tổng giờ đặt phòng rồi hỏi Python xem nó có bằng đúng 0,3 không. Để biết vì sao phép so ấy thất bại, vòng lặp dùng finfo lấy giới hạn và epsilon của từng kiểu, rồi tạo hai mốc là 1 và 2. Hàm nextafter tìm số kế tiếp theo hướng đối số thứ hai, nên trừ mốc ban đầu là ta đo được độ rộng của từng bước. Khi in, ta đổi sang float để nhìn rõ phần thập phân."),
    p("The last line permits an absolute error of 10⁻¹² here with no extra relative tolerance. If bookings are billed by the minute, integer minutes are easier to reconcile. When comparing model runs, choose tolerances based on output scale and the effect on decisions. If LabFlow lets users book whole minutes, integers remove the need to negotiate a tolerance. A ranking model still needs fractional scores because a small difference can decide which room appears first.",
      "Dòng cuối cho phép sai lệch tuyệt đối 10⁻¹² trong ví dụ này, không cộng thêm dung sai theo tỉ lệ. Với giờ đặt phòng tính theo phút, lưu số phút nguyên sẽ dễ đối chiếu hơn. Khi so hai lần chạy mô hình, dung sai nên dựa trên độ lớn của kết quả và tác động lên quyết định. Nếu LabFlow cho người dùng chọn đúng từng phút thì cách lưu số nguyên còn tránh được câu hỏi nên cho phép lệch bao nhiêu. Với điểm dự báo của mô hình, ta lại cần giữ phần lẻ vì khoảng cách nhỏ có thể quyết định phòng nào đứng đầu."),
    p("If LabFlow sells time in whole minutes, counting minutes is enough. Average use across three rooms, however, may leave a remainder after division by 3. Floating point preserves a fractional estimate until the billing rule calls for rounding.",
      "Nếu LabFlow chỉ bán từng phút nguyên thì đếm phút là đủ. Nhưng khi tính mức sử dụng trung bình của ba phòng, số phút có thể không chia hết cho 3. Lúc ấy kiểu dấu phẩy động giúp giữ phần lẻ, còn quy tắc làm tròn chỉ cần áp dụng khi xuất hoá đơn."),
    loi("A wide range can make bfloat16 look more precise than float16. Small weight updates can then round away unexpectedly. In mixed-precision training, check the format used to accumulate updates separately from the one used to store weights.",
      "Thấy bfloat16 chứa được số lớn, có người nghĩ nó cũng giữ được nhiều chữ số hơn float16. Hệ quả là các bước sửa trọng số nhỏ có thể bị làm tròn mất. Khi huấn luyện kết hợp nhiều kiểu số, hãy kiểm riêng kiểu dùng để cộng dồn và kiểu dùng để lưu trọng số."),
  ],
  may: true, phut: 25,
  viec: [
    ["Use nextafter to measure the spacing after 1, 2, 4 and 8 for both formats in the example. Predict the gaps first, then add 1/4 of each gap to its starting value.", "Dùng nextafter đo khoảng cách ngay sau 1, 2, 4 và 8 với cả hai kiểu trong mã. Dự đoán trước khi chạy rồi thử thêm 1/4 khoảng cách ấy vào từng mốc."],
    ["Try confirming a booking using integer minutes instead of hours. Compare the result with the opening example and specify what happens when a user enters a fractional minute.", "Viết thử quy tắc xác nhận giờ đặt phòng bằng số phút nguyên và so với phép cộng số giờ ở đầu bài. Ghi rõ đơn vị nào phải được làm tròn nếu người dùng nhập thời lượng lẻ phút."],
  ],
  giai: [
    p("For float16 the four gaps are 1, 2, 4 and 8 times 2⁻¹⁰. For float32 start with 2⁻²³ instead. Cast each sum back to the original format and a quarter-step addition rounds to the starting value because that value is closer.",
      "Ở float16, 4 khoảng cách lần lượt là 1, 2, 4 và 8 lần 2⁻¹⁰. Với float32, thay bước đầu bằng 2⁻²³. Khi ép kết quả về kiểu ban đầu, thêm 1/4 bước vẫn cho chính mốc cũ vì nó gần hơn mốc tiếp theo."),
    p("Six minutes plus 12 minutes equals 18 minutes, exactly 3 tenths of an hour. For fractional minutes the booking policy should settle rounding before recording the duration so both sides reconcile the same number.",
      "6 phút cộng 12 phút bằng 18 phút, đúng với 3/10 giờ. Nếu nhập lẻ phút, quy tắc làm tròn cần được thống nhất trước khi ghi sổ để hai phía đối chiếu cùng một con số."),
  ],
  tuKiem: [
    [["Why is 1/10 difficult to store?", "Vì sao 1/10 khó lưu?"], ["Its denominator contains a factor of 5. Finite binary fractions have power-of-two denominators.", "Mẫu số có thừa số 5. Các phân số nhị phân hữu hạn chỉ có mẫu số là luỹ thừa của 2."]],
    [["Is epsilon the spacing everywhere?", "Epsilon có dùng được ở mọi độ lớn?"], ["It measures the gap immediately above 1. At larger magnitudes neighboring values can be much farther apart.", "Nó đo khoảng ngay sau 1. Ở mức lớn hơn, khoảng cách giữa các số có thể lớn hơn nhiều."]],
    [["Which sixteen-bit format resolves more detail near 1?", "Kiểu nào giữ chi tiết gần 1 tốt hơn giữa hai kiểu 16 bit?"], ["Float16 has ten fraction bits against seven for bfloat16. Its spacing is 8 times finer.", "Float16 có 10 bit phần lẻ so với 7 của bfloat16. Vì vậy nó có bước nhỏ hơn 8 lần."]],
    [["Do both FP8 formats encode infinity?", "Hai kiểu FP8 có cùng cách ghi vô cực?"], ["E5M2 does and the E4M3 in our table does not. Identify the format before interpreting results.", "E5M2 có vô cực, còn E4M3 trong bảng không có. Cần biết đúng định dạng trước khi đọc kết quả."]],
  ],
  phongVan: [
    [["How would you choose an accumulator format?", "Em chọn kiểu số cho phép cộng dồn thế nào?"], ["“I’d compare the size of the running total with the smallest meaningful contribution. If that contribution falls below half a step near the total, I’d try a more precise accumulator.”", "“Em xem độ lớn của tổng và số hạng nhỏ nhất cần giữ. Nếu số hạng nhỏ hơn 0,5 bước ở quanh tổng thì em sẽ thử cộng bằng kiểu chính xác hơn.”"]],
    [["Why does bfloat16 often need less loss scaling?", "Tại sao bfloat16 thường ít cần nhân loss lên?"], ["“Its wider exponent range preserves more tiny gradients than float16. I’d still check accumulation because the shorter fraction can erase small updates.”", "“Dải mũ rộng giúp giữ được nhiều gradient nhỏ hơn float16. Em vẫn kiểm phép cộng dồn vì phần lẻ ngắn có thể làm mất những bước sửa nhỏ.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-11-2-tran-so", "11.2 — Overflow, underflow and catastrophic cancellation", "11.2 — Tràn số trên, tràn số dưới và triệt tiêu thảm hoạ"),
  lien: [
    link("math-for-ml", "math-ml-11-2-tran-so", "11.2 — Overflow, underflow and catastrophic cancellation", "11.2 — Tràn số trên, tràn số dưới và triệt tiêu thảm hoạ"),
    link("deep-learning", "dl-7-2-mixed-precision", "7.2 — Mixed precision training", "7.2 — Huấn luyện với độ chính xác hỗn hợp (mixed precision)"),
  ],
});
