import { bai, bang, p, h, chay, loi, link, hinh } from './_chung.mjs';
import { viSao } from './_goc.mjs';

export default bai({
  lead: ["The LabFlow dispatcher corrects room B’s reading from 0.01 to 0.02. That tiny change of 0.01 adds a whole unit to the estimated demand. Before hunting for a bug, we’ll see how much the sensor shrinks the signal and what happens when we try to recover it.","Người trực LabFlow sửa số đọc của phòng B từ 0,01 lên 0,02. Số đo chỉ nhích 0,01 mà nhu cầu phần mềm tính ngược lại tăng hẳn 1 đơn vị. Trước khi tìm lỗi trong mã, ta sẽ xem đầu đo đã thu nhỏ tín hiệu tới mức nào và chuyện gì xảy ra khi cố khôi phục nó."],
  noiDung: [
    h("How big is a matrix?",
      "Đo độ lớn của bảng bằng cách nào?"),
    p("Two sensors are being calibrated. The first reports 3 for every unit it receives, the second reports 1 for 1. There’s no spillover between rooms yet, so the diagonal holds 3 and 1 and the other two entries are 0. Look at the two edges that start at the origin after the unit square goes through this device.",
      "Hai đầu đo đang được hiệu chỉnh. Đầu thứ nhất nhận 1 đơn vị thì báo 3, đầu thứ hai nhận 1 thì báo 1. Chưa có tín hiệu lẫn từ phòng này sang phòng kia nên hai ô chéo bằng 3 và 1, hai ô khác đều bằng 0. Nhìn hai cạnh xuất phát từ gốc của ô vuông sau khi qua máy."),
    hinh({x:[-1,4],y:[-1,2],vuong:true,ve:[{vung:[[0,0],[3,0],[3,1],[0,1]]},{gay:[[0,0],[1,0],[1,1],[0,1],[0,0]],net:'dut'},{mui:[[0,0],[3,0]],chu:'3'},{mui:[[0,0],[0,1]],mau:'cam',chu:'1'}]},'The dashed square grows into a rectangle with sides 3 and 1.','Ô vuông nét đứt thành hình chữ nhật cạnh 3 và 1.'),
    p("Suppose LabFlow wants to compare two sets of sensors, including any spillover between rooms. Test each input separately and count the signal at both outputs. In the picture the squared edge lengths add to 3² + 1² = 10. Taking the square root restores the original units. This size, √10, is the <strong>Frobenius norm</strong> and it accounts for every cell in the table.",
      "Giả sử đội LabFlow muốn so 2 bộ đầu đo, kể cả khi có tín hiệu từ phòng này lọt sang phòng kia. Ta thử từng đầu vào riêng rồi tính cả phần tín hiệu nhận được ở hai đầu ra. Với hình trên, bình phương độ dài từng cạnh rồi cộng cho 3² + 1² = 10. Lấy căn để trở về đơn vị ban đầu được √10, gọi là <strong>chuẩn Frobenius</strong> vì cách đo này tính đủ mọi ô trong bảng."),
    p("Write ‖A‖F = √(Σᵢⱼ aᵢⱼ²). The double bars ask for the size of A by the rule marked F, and the little a denotes the entry in row i and column j. The sum gathers the squares of all entries and the square root covers the whole sum. Applied to the difference between two images before and after compression, this counts errors in both brightness directions.",
      "Viết ‖A‖F = √(Σᵢⱼ aᵢⱼ²). Hai vạch đôi bảo ta đo độ lớn bảng A theo cách Frobenius, chữ a nhỏ là ô ở hàng i cột j. Dấu tổng gom bình phương tất cả các ô, dấu căn nằm ngoài cùng. Khi so 2 ảnh trước và sau nén, lấy hiệu hai bảng rồi đo như thế sẽ tính cả lỗi sáng lẫn lỗi tối."),
    p("Someone watching for overload has a different question. With exactly one unit of input length to distribute between the axes, how long can the output get? Follow the circle below to the place where its elliptical image reaches farthest from the origin.",
      "Người lo quá tải lại hỏi khác. Nếu chỉ có đúng 1 đơn vị độ dài đầu vào để chia giữa hai trục, đầu ra dài nhất là bao nhiêu? Trên đường tròn dưới đây, thử nhìn chỗ elip vươn xa gốc nhất."),
    hinh({x:[-4,4],y:[-2,2],vuong:true,ve:[{elip:[0,0],a:1,b:1,mau:'xam'},{elip:[0,0],a:3,b:1},{mui:[[0,0],[3,0]],chu:'3'},{diem:[[0,1],[0,-1]],mau:'cam'}]},'One unit along the horizontal axis gives the longest output.','Đầu ra dài nhất khi đặt cả 1 đơn vị trên trục ngang.'),
    p("The answer is 3. This largest stretch is the <strong>spectral norm</strong>, written ‖A‖₂ and read as the matrix two-norm of A. From the SVD picture it’s exactly the largest singular value. Why is √10 larger than 3? The Frobenius norm combines the results of two separate unit inputs. The spectral norm gives us just 1 unit of length to share between the two directions.",
      "Đáp án là 3. Độ kéo lớn nhất ấy gọi là <strong>chuẩn phổ</strong>, viết ‖A‖₂, đọc là chuẩn 2 của bảng A. Theo hình ở bài 4.3, nó chính là giá trị suy biến lớn nhất. Vì sao √10 lớn hơn 3? Lúc tính chuẩn Frobenius, ta đã thử riêng hai đầu vào dài 1 rồi gộp kết quả. Với chuẩn phổ, ta chỉ có đúng 1 đơn vị độ dài để chia giữa cả hai hướng."),
    p("Check the distinction with two identical sensors. If both amplify by 3, a unit arrow pointing anywhere becomes an arrow of length 3, so the spectral norm is still 3. The Frobenius norm rises to the √18 because two entries now equal 3. Looking only at the largest entry in the table would miss that change.",
      "Có thể tự kiểm bằng hai đầu đo giống hệt nhau. Nếu cả hai đều khuếch đại 3 lần, mũi tên dài 1 sẽ thành mũi tên dài 3 dù chỉ về hướng nào, nên chuẩn phổ vẫn là 3. Chuẩn Frobenius lại tăng thành √18 vì có 2 ô cùng bằng 3. Chỉ nhìn con số lớn nhất trong bảng sẽ bỏ qua thay đổi ấy."),
    h("Small going forward, big coming back",
      "Đi xuôi thì nhỏ, đi ngược thì lớn"),
    p("Now set A’s gain to 1 and let B report just a hundredth of its signal. A demand pair of (1, 1) produces readings (1, 0.01). The next picture magnifies the vertical scale to show the gap between two readings. The labels give the actual vertical coordinates.",
      "Giờ đầu A được chỉnh về 1, đầu B chỉ báo 1 % tín hiệu. Khi mỗi phòng cần 1 đơn vị, A báo 1 còn B chỉ báo 0,01. Hình bên dưới phóng chiều đứng để thấy khoảng cách giữa hai số đọc. Hai nhãn ghi tung độ thật."),
    hinh({x:[-1.5,1.5],y:[-0.03,0.03],soTruc:false,ve:[{elip:[0,0],a:1,b:0.01},{diem:[[1,0.01]],chu:'0.01'},{diem:[[1,0.02]],chu:'0.02',mau:'cam'}]},'A unit circle becomes an ellipse with radii 1 and 0.01. Both readings have first coordinate 1.','Đường tròn thành elip bán trục 1 và 0,01. Cả hai số đọc có hoành độ 1.'),
    p("Recovering demand requires dividing B’s reading by 0.01. That sends 0.01 back to 1 and 0.02 back to 2. If A names the measuring matrix, x the demand and b the readings, solving Ax = b means finding the input x that A would turn into b. Find the two recovered points on a grid with equal scales.",
      "Muốn đoán lại nhu cầu thì phải chia số đọc B cho 0,01. Thế là 0,01 thành 1 và 0,02 thành 2. Gọi A là bảng đo, x là nhu cầu và b là số đọc, giải Ax = b nghĩa là tìm đầu vào x mà máy A biến thành b. Nhìn 2 điểm trả về trên lưới cùng tỉ lệ."),
    hinh({x:[-1,3],y:[-1,3],vuong:true,ve:[{mui:[[0,0],[1,1]],chu:'(1,1)'},{mui:[[1,1],[1,2]],mau:'cam',chu:'(1,2)'}]},'Recovering the inputs turns the small reading change into one whole step.','Giải ngược biến thay đổi nhỏ ở đầu đo thành cả một bước.'),
    p("To measure the disparity between directions, divide the largest stretch by the smallest, here 1/0.01 = 100. That’s the <strong>condition number</strong> in the two-norm, written κ₂(A) = σ₁/σₘᵢₙ. Read kappa two of A as the first sigma, the largest singular value, divided by the smallest sigma. For a square matrix that loses a direction entirely, the denominator is 0 and the condition number is infinite.",
      "Để biết hai hướng chênh nhau đến đâu, chia độ kéo lớn nhất cho độ kéo nhỏ nhất, ở đây 1/0,01 = 100. Đó là <strong>số điều kiện</strong> theo chuẩn 2, viết κ₂(A) = σ₁/σₘᵢₙ. Đọc kappa 2 của A, lấy sigma đầu tức giá trị suy biến lớn nhất chia sigma nhỏ nhất. Với bảng vuông mất hẳn một hướng, mẫu số bằng 0 và số điều kiện là vô hạn."),
    chay(`import numpy as np
D = np.diag([3., 1.])
print(round(np.linalg.norm(D, "fro"), 4), np.linalg.norm(D, 2))
A = np.diag([1., .01])
print(np.linalg.cond(A))
for b in ([1., .01], [1., .02]):
    print(np.linalg.solve(A, b))`, `3.1623 3.0
100.0
[1. 1.]
[1. 2.]`, 'python'),
    p("The diag call puts 3 and 1 on D’s diagonal so we can compare two measures of the same matrix. In the first print, fro accounts for both edges while 2 returns the largest stretch. Next A uses gains 1 and 0.01, giving a ratio of 100 from cond. The loop holds A fixed and passes each pair of readings b to solve to recover demand.",
      "Dòng diag đặt 3 và 1 lên đường chéo D để ta thử hai cách đo cùng một bảng. Trong dòng in đầu, fro tính cả hai cạnh còn 2 chỉ lấy độ kéo lớn nhất. Sau đó A thay hệ số bằng 1 và 0,01 nên cond cho tỉ số 100. Vòng lặp giữ A cố định, đưa từng cặp số đọc b vào solve để tìm nhu cầu tương ứng."),
    loi("Multiplying every error by the condition number of 100 would raise false alarms. Correct A’s reading alone by 0.01 and its inferred demand moves by just 0.01. For a fixed square matrix that can be inverted, 100 is an upper bound on how much changing the readings can amplify relative error.",
      "Nếu thấy số điều kiện 100 rồi nhân mọi sai số với 100, ta sẽ báo động quá mức. Chẳng hạn chỉ sửa đầu A thêm 0,01 thì nhu cầu A cũng chỉ đổi 0,01. Khi bảng đo vuông có thể giải ngược và được giữ cố định, số 100 chỉ là mức tối đa mà sai số tương đối có thể bị khuếch đại khi thay số đọc."),
    p("For a relative comparison, divide the length of the change by the original length. The old reading has length very close to 1, so moving by 0.01 is a change of about 1%. The old demand pair has length equal to the √2, so moving by 1 is a change of almost 71 percent. That makes the observed amplification about 71, comfortably within the bound of 100.",
      "Để so tương đối, lấy độ dài của phần đổi chia cho độ dài lúc đầu. Số đọc cũ dài xấp xỉ 1 nên nhích 0,01 tương đương khoảng 1 %. Cặp nhu cầu cũ dài √2 nên bước nhảy 1 đơn vị lại chiếm gần 71 %. Mức khuếch đại lần này khoảng 71 lần, vẫn nằm dưới mức 100 vừa tính."),
    p("If the dispatcher needs to know whether a group will fit, quoting one precise prediction can be misleading. Try both ends of the sensor’s rounding interval and report the two results. When the decision hinges on the last digit on the screen, another measurement will help more than printing extra digits.",
      "Nếu người trực cần biết có đủ ghế cho một nhóm hay không, chỉ báo một con số dự báo dễ gây hiểu lầm. Tốt hơn là thử cả hai đầu khoảng làm tròn mà cảm biến cho phép rồi báo hai kết quả. Khi quyết định đổi theo số cuối cùng trên màn hình, đo lại có ích hơn in thêm chữ số."),
    bang([["Measure", "Cách đo"], ["Example", "Ví dụ"]],
      [["First sensor pair, Frobenius", "Cặp đầu đo thứ nhất, Frobenius"], "√(3² + 1²) = √10"],
      [["First pair, largest stretch", "Cặp thứ nhất, độ kéo lớn nhất"], "3"],
      [["Second pair, condition number", "Cặp thứ hai, số điều kiện"], ["1/0.01 = 100", "1/0,01 = 100"]]),
    viSao(
      p("Try the same sensor with true demand (1, 0). The reading is (1, 0). Add 0.01 to B and the inferred demand becomes (1, 1), because B divides its reading by 0.01.",
        "Thử máy đo ấy với nhu cầu (1, 0), ta đọc được (1, 0). Cộng 0,01 vào số đọc B thì nhu cầu tính ngược thành (1, 1) vì ở B ta chia cho 0,01."),
      p("Both original lengths are 1, so the relative changes are 0.01/1 and 1/1. Their ratio is 100. We chose the strongest direction for the signal and the weakest for the error.",
        "Hai độ dài ban đầu đều bằng 1 nên mức đổi tương đối lần lượt là 0,01/1 và 1/1. Tỉ số giữa chúng bằng 100 vì ta đặt tín hiệu theo hướng kéo mạnh nhất, còn sai số theo hướng kéo yếu nhất."),
      p("For any fixed invertible square matrix, the original reading is at most the original demand length times the largest stretch. The demand error is at most the reading error divided by the smallest stretch, since even that direction stretches by this factor. Combining the bounds gives the ratio of largest to smallest as the limit on relative amplification.",
        "Với bảng vuông khả nghịch giữ cố định, số đọc ban đầu dài tối đa bằng độ dài nhu cầu nhân độ kéo lớn nhất. Khi tính ngược, sai số dài tối đa bằng sai số đo chia độ kéo nhỏ nhất. So mức đổi tương đối, ta nhân hai giới hạn ấy nên hệ số khuếch đại tối đa là độ kéo lớn nhất chia độ kéo nhỏ nhất.")),
    h("When learning proceeds one step at a time",
      "Khi máy học phải dò từng bước"),
    p("If we fit demand by reducing the sum of squared reading errors, a miss of one unit in A costs 1, while the same miss in B costs just 0.0001. A single learning step can be too aggressive along A and far too timid along B. Rescaling columns with very different magnitudes can even out progress, though scaling alone won’t separate duplicate columns.",
      "Nếu dùng bảng đo này để khớp nhu cầu bằng cách giảm tổng bình phương sai số, đoán lệch 1 đơn vị ở A bị phạt 1, còn ở B chỉ bị phạt 0,0001. Cùng một bước học có thể quá mạnh theo A mà lại quá yếu theo B. Đổi thang các cột có độ lớn quá khác nhau giúp hai hướng tiến đều hơn, nhưng chia thang không tách được hai cột trùng nhau."),
    p("Another option is <strong>ridge</strong>, adding a cost for large coefficients. Charge an extra 0.01 times the sum of squared demands and the coefficients on the squared terms change from 1 and 0.0001 to 1.01 and 0.0101. Their ratio falls from 10,000 to 100. In exchange, the answer gets pulled towards 0, perhaps far from the true demand in B.",
      "Nếu đổi thang vẫn chưa đủ, LabFlow có thể dùng <strong>ridge</strong> để cộng điểm phạt cho hệ số lớn. Phạt thêm 0,01 lần tổng bình phương nhu cầu thì hai hệ số đứng trước các số hạng bình phương từ 1 và 0,0001 thành 1,01 và 0,0101. Tỉ số từ 10.000 xuống 100. Đổi lại, lời giải bị kéo về 0, có khi rất xa giá trị thật của phòng B."),
  ],
  phut: 30, may: true,
  viec: [
    ["Form AᵀA by transposing the measurement table and multiplying by the original. Predict its condition number before and after adding 0.01 to each diagonal entry.","Viết bảng tích AᵀA, nghĩa là đổi hàng cột bảng đo rồi nhân với bản gốc. Tính số điều kiện trước và sau khi cộng 0,01 vào từng ô chéo."],
    ["For readings (1, 0.02), solve both systems with right side Aᵀb, the transposed measurement table times the readings. Compare with demand (1, 2) to see whether the more stable answer is closer.","Với số đọc (1; 0,02), giải 2 hệ có vế phải Aᵀb, tức bảng đo chuyển vị nhân với cột số đọc. So với nhu cầu (1, 2) để xem lời giải ổn định hơn có sát hơn không."],
  ],
  giai: [
    p("The right side contains 1 and 0.0002. Without a penalty the divisors are 1 and 0.0001, with it they become 1.01 and 0.0101. The identity from eye adds the penalty in exactly the diagonal positions.",
      "Vế phải là 1 và 0,0002. Không phạt thì chia cho 1 và 0,0001, có phạt thì chia cho 1,01 và 0,0101. Bảng đơn vị eye giúp cộng đúng vào đường chéo."),
    chay(`for penalty in (0, 0.01):
    a = 1 + penalty
    b = 0.0001 + penalty
    print(round(a/b, 2), round(1/a, 5), round(0.0002/b, 5))`, `10000.0 1.0 2.0
100.0 0.9901 0.0198`, 'python'),
    p("We divide the larger diagonal entry by the smaller for the condition number. Each unknown then needs just one division because the off-diagonal entries are zero.", "Ta chia ô chéo lớn cho ô chéo nhỏ để tính số điều kiện. Vì các ô ngoài đường chéo đều bằng 0, mỗi ẩn chỉ cần một phép chia."),
    h("The same check in NumPy", "Đối chiếu bằng NumPy"),
    chay(`import numpy as np
A = np.diag([1., .01])
b = np.array([1., .02])
for penalty in (0., .01):
    G = A.T @ A + penalty * np.eye(2)
    print(round(np.linalg.cond(G), 2), np.linalg.solve(G, A.T @ b).round(5))`, `10000.0 [1. 2.]
100.0 [0.9901 0.0198]`, 'python'),
    p("The code rebuilds A and b so both penalties use the same readings. The G line uses eye to add the penalty to the diagonal, then prints each condition number and solution. With the penalty, B shrinks to about 0.02 even though actual demand is 2. We formed AᵀA to see the condition number rise from 100 to 10,000. For ordinary least squares use lstsq directly on the original table.",
      "Mã lập lại A và b để thử 2 mức phạt trên cùng số đọc. Dòng G cộng mức phạt vào đường chéo nhờ eye, rồi dòng in cho biết số điều kiện và nghiệm của từng hệ. Khi phạt, hệ số B co còn khoảng 0,02 dù nhu cầu thật là 2. Ta lập tích AᵀA để thấy số điều kiện tăng từ 100 lên 10.000, còn khi khớp bình phương tối thiểu thông thường nên dùng lstsq trực tiếp trên bảng gốc."),
  ],
  tuKiem: [
    [["What is the spectral norm of the two-dimensional identity?","Chuẩn phổ của bảng đơn vị hai chiều?"],["It’s 1 because every length survives unchanged. The Frobenius norm is the √2 because two entries equal 1.","Bằng 1 vì mọi hướng giữ độ dài. Chuẩn Frobenius lại bằng √2 do có hai ô bằng 1."]],
    [["Does scaling the whole matrix by 10 help conditioning?","Nhân cả bảng với 10 có giảm số điều kiện?"],["Both extreme stretches increase tenfold. Their ratio stays the same.","Cả hai độ kéo đều tăng 10 lần. Tỉ số giữ nguyên."]],
    [["Does fitting the readings prove demand is right?","Số đọc khớp đủ chứng minh nhu cầu đúng chưa?"],["No, the sensor may have rounded its output. Two nearby readings can lead to very different demands.","Chưa, cảm biến có thể đã làm tròn. Hai số rất sát nhau có thể cho 2 nhu cầu xa nhau."]],
    [["Why can ridge help with a missing direction?","Vì sao ridge giúp khi một hướng mất hẳn?"],["The penalty still grows as we move along it. The system gets a positive diagonal addition but the missing evidence never returns.","Điểm phạt vẫn tăng khi đi xa theo hướng ấy. Hệ mới có thêm số dương trên đường chéo nhưng dữ liệu mất vẫn không trở lại."]],
  ],
  phongVan: [
    [["Weights jump but predictions look stable. What would you check?","Em kiểm gì khi hệ số nhảy dù dự báo ổn?"],["“I’d look at column scales and small singular values. Then I’d perturb the data at sensor precision to report practical sensitivity.”","“Em xem thang cột và các giá trị suy biến nhỏ. Sau đó em thử nhiễu cỡ sai số đo để báo độ nhạy thực tế.”"]],
    [["How would you choose the penalty?","Em chọn mức phạt thế nào?"],["“I’d compare on days left out of the fit. I’d inspect each room’s error because a nice average can hide the weak sensor.”","“Em thử trên những ngày chưa dùng để khớp. Em xem cả sai số từng phòng vì trung bình đẹp có thể che mất phòng yếu tín hiệu.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-1-gioi-han", "5.1 — Limits and continuity, just enough", "5.1 — Giới hạn và tính liên tục, vừa đủ"),
  lien: [link("machine-learning", "ml-1-1-vector-matrix", "1.1 — Quick review: vectors and matrices (in depth → Math for ML)", "1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
