import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["LabFlow adds bookings of 0.1 and 0.2 hours and refuses to confirm a total of 0.3. The programmer asked for exact equality, but the computer stored approximations of all three numbers. We’ll look at how the nearest representable value is chosen and why two formats that both use sixteen bits suit different jobs.", "Bảng giờ LabFlow cộng hai khoản 0,1 và 0,2 giờ nhưng lại từ chối xác nhận tổng 0,3. Người viết chương trình đã so hai số bằng dấu bằng tuyệt đối, còn máy thì lưu cả ba dưới dạng gần đúng. Ta sẽ nhìn cách máy chọn số gần nhất và vì sao hai kiểu cùng chiếm 16 bit lại thích hợp cho hai việc khác nhau."],
  noiDung: [
    h("Cutting the cake in halves",
      "Chia chiếc bánh theo từng nửa"),
    p("With a cake and permission to halve pieces repeatedly, you can serve half, a quarter or three eighths without fuss. What about exactly one tenth? Every piece has a power of two in its denominator. No finite arrangement of those slices will give you exactly one tenth.",
      "Nếu có chiếc bánh và chỉ được cắt đôi liên tiếp, bạn lấy được nửa bánh, một phần tư hay ba phần tám rất dễ. Muốn lấy đúng một phần mười thì sao? Sau mỗi lượt cắt, mọi phần đều có mẫu số là một luỹ thừa của hai, nên chẳng có cách ghép hữu hạn nào ra đúng một phần mười."),
    p("With sixteen equal slices, a tenth lies between one slice and two. With thirty-two slices it lies between three and four, closer to three. Computers use far more subdivisions, but the underlying difficulty survives every extra cut.",
      "Chẳng hạn cắt thành 16 miếng thì một phần mười nằm giữa một miếng và hai miếng. Cắt tiếp thành 32 miếng, nó nằm giữa ba và bốn miếng, gần ba hơn. Máy dùng nhiều lần chia hơn, nhưng khó khăn ấy vẫn còn nguyên."),
    p("Binary notation uses only zeros and ones. The first three positions after the point are worth a half, a quarter and an eighth. So binary 1.011 means one plus a quarter plus an eighth, or 1.375 in decimal notation.",
      "Trong hệ nhị phân, mỗi chữ số chỉ có thể là không hoặc một. Sau dấu chấm, ba vị trí đầu lần lượt có giá trị nửa, một phần tư và một phần tám. Vậy 1.011 ở hệ hai là một cộng một phần tư cộng một phần tám, tức 1,375 ở hệ mười."),
    p("Imagine a machine with just three fractional places near one. Look at the marks between one and two and decide which is closer to 1.1. The orange point sits on a separate line to show the intended value.",
      "Tưởng tượng máy chỉ giữ ba vị trí sau dấu chấm ở quanh số một. Nhìn các vạch từ một tới hai rồi tìm xem 1,1 ở gần chấm nào hơn. Chấm cam nằm trên hàng riêng để chỉ giá trị ta muốn lưu."),
    hinh({x:[.9,2.1],y:[-.5,1.5],ve:[{diem:Array.from({length:9},(_,i)=>[1+i/8,0]),mau:"xanh"},{diem:[[1.1,1]],mau:"cam",chu:"1.1"},{doan:[[1.1,1],[1.125,0]],net:"dut"}]},
      "The nearest available value to 1.1 is 1.125.",
      "Giá trị 1,1 được làm tròn về 1,125."),
    p("The gap to 1.125 is 0.025, whereas the gap to one is 0.1. Keeping such tiny steps for every large number would limit how far we could get with a small bit budget. Floating point lets the spacing grow as the numbers grow.",
      "Khoảng cách tới 1,125 là 0,025, còn tới một là 0,1. Nếu cứ giữ bước nhỏ như thế cho mọi số lớn thì ta chẳng đi xa được với ít bit. Dấu phẩy động giải quyết chuyện này bằng cách cho bước nhảy lớn dần khi con số lớn lên."),
    h("The three parts of a number",
      "Ba phần của một số"),
    p("A length can be written as 1.5 meters or fifteen tenths of a meter. Both descriptions combine significant digits with a choice of scale. In binary we scale by powers of two, so doubling 1.5 twice gives six.",
      "Một người ghi chiều dài có thể viết 1,5 mét hay 15 phần mười mét. Cả hai cách đều có phần chữ số và một mức phóng đại. Với hệ hai, ta phóng bằng cách nhân hai, nên 1,5 nhân hai lần liên tiếp sẽ thành sáu."),
    p("For a normal finite number, the value is (−1)ˢ × (1+f) × 2ᵉ. The sign bit s negates the value when it is one. The fraction f supplies the part after the binary point in the significand, and e is the decoded exponent. Negative six has sign one, fraction one half and exponent two.",
      "Với số hữu hạn đã chuẩn hoá, ta viết giá trị là (−1)ˢ × (1+f) × 2ᵉ. Bit dấu s bằng một thì đổi sang âm, f là phần sau dấu chấm của định trị, còn e là số mũ đã giải mã. Số âm sáu có dấu một, phần lẻ một nửa và số mũ hai."),
    p("The leading one is implicit for normal numbers, giving us another significant digit without having to store it. Zero and the tiny values next to it need separate rules because a permanent leading one would leave a gap at the origin. Subnormal numbers use a leading zero to fill that gap gradually.",
      "Số một đứng đầu được ngầm hiểu trong dạng chuẩn hoá, nên ta có thêm một chữ số có nghĩa mà không cần lưu riêng. Số không và các số rất nhỏ sát không có quy tắc riêng, vì cứ giữ số một ở đầu thì không thể đi tới tận không. Với số sát không dạng dưới chuẩn, máy dùng phần đầu bằng không để nối dần về gốc."),
    p("Return to our three fraction bits. From one to two the spacing is an eighth. From two to four the same pattern of digits is doubled, so the spacing becomes a quarter. Compare the gaps on either side of two.",
      "Quay về máy ba bit phần lẻ, từ một tới hai mỗi bước là một phần tám. Từ hai tới bốn, cùng dãy chữ số ấy được nhân đôi, nên bước thành một phần tư. Nhìn khoảng cách giữa các chấm ở hai bên số hai."),
    hinh({x:[.75,4.25],y:[-1,1],ve:[{diem:Array.from({length:8},(_,i)=>[1+i/8,0]),mau:"xanh"},{diem:Array.from({length:9},(_,i)=>[2+i/4,0]),mau:"cam"},{doan:[[2,-.6],[2,.6]],net:"dut"}]},
      "Eight steps cover twice the distance in the second interval.",
      "Cùng tám bước nhưng đoạn sau dài gấp đôi."),
    p("A small addition can therefore disappear even when the machine can store the small number by itself. Machine epsilon is the gap from one to the next representable value above it. With three fraction bits that gap is an eighth, but near four the spacing is already larger.",
      "Vậy một số nhỏ cộng vào số lớn có thể biến mất dù máy vẫn lưu riêng được số nhỏ ấy. Khoảng từ một tới số biểu diễn được ngay sau nó gọi là machine epsilon. Với ba bit phần lẻ, khoảng ấy bằng một phần tám, nhưng ở gần bốn khoảng cách đã lớn hơn."),
    h("Where to spend the bits",
      "Chọn chỗ để dành bit"),
    p("<a href=\"https://standards.ieee.org/ieee/754/6210/\">IEEE 754</a> dates to 1985, with revisions in 2008 that added binary16 and in 2019. The table separates sign, exponent and fraction bits so you can see the trade-off. The last column gives the gap immediately above one and the middle column gives the largest positive finite value.",
      "<a href=\"https://standards.ieee.org/ieee/754/6210/\">IEEE 754</a> ra đời năm 1985, sửa năm 2008 với binary16 và sửa tiếp năm 2019. Bảng dưới tách số bit dấu, mũ và phần lẻ của định trị để bạn nhìn thấy sự đánh đổi. Cột cuối cho khoảng cách ngay sau một, còn cột giữa cho số hữu hạn dương lớn nhất."),
    bang([["Format", "Kiểu"], ["Sign/exponent/fraction", "Dấu/mũ/lẻ"], ["Maximum", "Lớn nhất"], "Epsilon"],
      ["float32", "1/8/23", "3.4028235e38", "2⁻²³ ≈ 1.19e−7"],
      ["float16", "1/5/10", "65504", "2⁻¹⁰ ≈ 9.77e−4"],
      ["bfloat16", "1/8/7", "≈ 3.39e38", "2⁻⁷ = 0.0078125"],
      ["FP8 E4M3", "1/4/3", "448", "0.125"],
      ["FP8 E5M2", "1/5/2", "57344", "0.25"]),
    p("A value of 100,000 exceeds float16’s range but fits the exponent range of bfloat16. In exchange, bfloat16 has eight times the spacing of float16 near one. The name comes from Google Brain. <a href=\"https://cloud.google.com/blog/products/ai-machine-learning/bfloat16-the-secret-to-high-performance-on-cloud-tpus\">Google used this format</a> on Cloud TPU v2 and v3 to retain the exponent range of float32 while reducing storage.",
      "Nếu cần giữ số 100.000 thì float16 đã hết chỗ, trong khi bfloat16 còn đủ dải mũ. Đổi lại, ở gần một, bước của bfloat16 lớn gấp tám lần float16. Tên bfloat16 bắt nguồn từ Google Brain, và <a href=\"https://cloud.google.com/blog/products/ai-machine-learning/bfloat16-the-secret-to-high-performance-on-cloud-tpus\">Google dùng kiểu này</a> trên Cloud TPU v2/v3 để giữ dải mũ như float32 khi giảm số bit lưu trữ."),
    p("<a href=\"https://arxiv.org/abs/2209.05433\">The two FP8 formats</a> here are industry formats outside IEEE 754. E4M3 spends four bits on the exponent and three on the fraction and has no signed infinities. E5M2 trades a fraction bit for range and includes IEEE-style infinities and NaNs. A NaN marks a result that is not a number.",
      "<a href=\"https://arxiv.org/abs/2209.05433\">Hai dạng FP8</a> trong bảng là định dạng của ngành ngoài IEEE 754. E4M3 dành bốn bit cho mũ, ba bit cho phần lẻ và không có hai giá trị vô cực. E5M2 đổi một bit phần lẻ lấy thêm dải mũ, có vô cực và NaN kiểu IEEE, trong đó NaN báo kết quả không thành số."),
    p("Cover the epsilon column and ask how many gaps fit between one and two. Each extra fraction bit halves the previous spacing, so ten bits give 1,024 intervals. Seven bits give only 128, exactly one eighth as many. This is a useful way to reconstruct the table without memorizing any decimal approximations.",
      "Có thể tự kiểm bảng bằng cách che cột epsilon rồi đếm xem từ một tới hai chia được bao nhiêu khoảng. Với mười bit phần lẻ, mỗi bit thêm vào lại cắt đôi khoảng trước, nên ta có 1.024 khoảng. Còn với bảy bit, chỉ có 128 khoảng, đúng bằng một phần tám số khoảng trước đó."),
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
    p("The first line uses Python’s ordinary floating-point numbers and prints both the sum and the exact comparison. Inside the loop, finfo supplies the limits and epsilon for each format. Nextafter moves one representable step toward its second argument. Converting for display lets us see more digits of the gap.",
      "Dòng đầu dùng số thực mặc định của Python, in tổng rồi kiểm bằng tuyệt đối. Trong vòng lặp, finfo cho giới hạn và epsilon của từng kiểu, còn nextafter tìm số sát bên theo hướng đối số thứ hai. Ta đổi sang float khi in để nhìn đủ chữ số của khoảng cách."),
    p("The last line permits an absolute error of one trillionth here with no extra relative tolerance. If bookings are billed by the minute, integer minutes are easier to reconcile. When comparing model runs, choose tolerances based on output scale and the effect on decisions.",
      "Dòng cuối cho phép sai lệch tuyệt đối một phần nghìn tỉ trong ví dụ này, không cộng thêm dung sai theo tỉ lệ. Với giờ đặt phòng tính theo phút, lưu số phút nguyên sẽ dễ đối chiếu hơn. Khi so hai lần chạy mô hình, dung sai nên dựa trên độ lớn của kết quả và tác động lên quyết định."),
    loi("A wide range can make bfloat16 look more precise than float16. Small weight updates can then round away unexpectedly. In mixed-precision training, check the format used to accumulate updates separately from the one used to store weights.",
      "Thấy bfloat16 chứa được số lớn, có người nghĩ nó cũng giữ được nhiều chữ số hơn float16. Hệ quả là các bước sửa trọng số nhỏ có thể bị làm tròn mất. Khi huấn luyện kết hợp nhiều kiểu số, hãy kiểm riêng kiểu dùng để cộng dồn và kiểu dùng để lưu trọng số."),
  ],
  may: true, phut: 25,
  viec: [
    ["Use nextafter to measure the spacing after one, two, four and eight for both formats in the example. Predict the gaps first, then add one quarter of each gap to its starting value.", "Dùng nextafter đo khoảng cách ngay sau một, hai, bốn và tám với cả hai kiểu trong mã. Dự đoán trước khi chạy rồi thử thêm một phần tư khoảng cách ấy vào từng mốc."],
    ["Try confirming a booking using integer minutes instead of hours. Compare the result with the opening example and specify what happens when a user enters a fractional minute.", "Viết thử quy tắc xác nhận giờ đặt phòng bằng số phút nguyên và so với phép cộng số giờ ở đầu bài. Ghi rõ đơn vị nào phải được làm tròn nếu người dùng nhập thời lượng lẻ phút."],
  ],
  giai: [
    p("For float16 the four gaps are one, two, four and eight times 2⁻¹⁰. For float32 start with 2⁻²³ instead. Cast each sum back to the original format and a quarter-step addition rounds to the starting value because that value is closer.",
      "Ở float16, bốn khoảng cách lần lượt là một, hai, bốn và tám lần 2⁻¹⁰. Với float32, thay bước đầu bằng 2⁻²³. Khi ép kết quả về kiểu ban đầu, thêm một phần tư bước vẫn cho chính mốc cũ vì nó gần hơn mốc tiếp theo."),
    p("Six minutes plus twelve minutes equals eighteen minutes, exactly three tenths of an hour. For fractional minutes the booking policy should settle rounding before recording the duration so both sides reconcile the same number.",
      "Sáu phút cộng mười hai phút bằng mười tám phút, đúng với ba phần mười giờ. Nếu nhập lẻ phút, quy tắc làm tròn cần được thống nhất trước khi ghi sổ để hai phía đối chiếu cùng một con số."),
  ],
  tuKiem: [
    [["Why is one tenth difficult to store?", "Vì sao một phần mười khó lưu?"], ["Its denominator contains a factor of five. Finite binary fractions have power-of-two denominators.", "Mẫu số có thừa số năm. Các phân số nhị phân hữu hạn chỉ có mẫu số là luỹ thừa của hai."]],
    [["Is epsilon the spacing everywhere?", "Epsilon có dùng được ở mọi độ lớn?"], ["It measures the gap immediately above one. At larger magnitudes neighboring values can be much farther apart.", "Nó đo khoảng ngay sau một. Ở mức lớn hơn, khoảng cách giữa các số có thể lớn hơn nhiều."]],
    [["Which sixteen-bit format resolves more detail near one?", "Kiểu nào giữ chi tiết gần một tốt hơn giữa hai kiểu 16 bit?"], ["Float16 has ten fraction bits against seven for bfloat16. Its spacing is eight times finer.", "Float16 có mười bit phần lẻ so với bảy của bfloat16. Vì vậy nó có bước nhỏ hơn tám lần."]],
    [["Do both FP8 formats encode infinity?", "Hai kiểu FP8 có cùng cách ghi vô cực?"], ["E5M2 does and the E4M3 in our table does not. Identify the format before interpreting results.", "E5M2 có vô cực, còn E4M3 trong bảng không có. Cần biết đúng định dạng trước khi đọc kết quả."]],
  ],
  phongVan: [
    [["How would you choose an accumulator format?", "Em chọn kiểu số cho phép cộng dồn thế nào?"], ["“I’d compare the size of the running total with the smallest meaningful contribution. If that contribution falls below half a step near the total, I’d try a more precise accumulator.”", "“Em xem độ lớn của tổng và số hạng nhỏ nhất cần giữ. Nếu số hạng nhỏ hơn nửa bước ở quanh tổng thì em sẽ thử cộng bằng kiểu chính xác hơn.”"]],
    [["Why does bfloat16 often need less loss scaling?", "Tại sao bfloat16 thường ít cần nhân loss lên?"], ["“Its wider exponent range preserves more tiny gradients than float16. I’d still check accumulation because the shorter fraction can erase small updates.”", "“Dải mũ rộng giúp giữ được nhiều gradient nhỏ hơn float16. Em vẫn kiểm phép cộng dồn vì phần lẻ ngắn có thể làm mất những bước sửa nhỏ.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-11-2-tran-so", "11.2 — Overflow, underflow and catastrophic cancellation", "11.2 — Tràn số trên, tràn số dưới và triệt tiêu thảm hoạ"),
  lien: [
    link("math-for-ml", "math-ml-11-2-tran-so", "11.2 — Overflow, underflow and catastrophic cancellation", "11.2 — Tràn số trên, tràn số dưới và triệt tiêu thảm hoạ"),
    link("deep-learning", "dl-7-2-mixed-precision", "7.2 — Mixed precision training", "7.2 — Huấn luyện với độ chính xác hỗn hợp (mixed precision)"),
  ],
});
