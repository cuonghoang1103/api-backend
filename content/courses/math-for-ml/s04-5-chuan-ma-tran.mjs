import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow dispatcher corrects the second reading from 0.01 to 0.02. A change of just one hundredth of a unit adds a whole unit to the inferred demand for room B. Before hunting for a coding bug, we’ll measure how much precision the measurement process itself can cost us.","Người trực LabFlow sửa số đọc thứ hai từ 0,01 lên 0,02. Chỉ nhích một phần trăm đơn vị mà phần mềm tính ngược lại tăng hẳn một đơn vị nhu cầu phòng B. Trước khi tìm lỗi trong mã, ta sẽ đo xem bản thân phép đo đã làm mất bao nhiêu độ chính xác."],
  noiDung: [
    h("How big is a matrix?",
      "Một bảng lớn cỡ nào?"),
    p("Two sensors are being calibrated. The first reports three for every unit it receives, the second reports one for one. There’s no spillover between rooms yet, so the diagonal holds three and one and the other two entries are zero. Look at the two edges that start at the origin after the unit square goes through this device.",
      "Hai đầu đo đang được hiệu chỉnh. Đầu thứ nhất nhận một đơn vị thì báo ba, đầu thứ hai nhận một thì báo một. Chưa có tín hiệu lẫn từ phòng này sang phòng kia nên hai ô chéo bằng ba và một, hai ô khác đều không. Nhìn hai cạnh xuất phát từ gốc của ô vuông sau khi qua máy."),
    hinh({x:[-1,4],y:[-1,2],vuong:true,ve:[{vung:[[0,0],[3,0],[3,1],[0,1]]},{gay:[[0,0],[1,0],[1,1],[0,1],[0,0]],net:'dut'},{mui:[[0,0],[3,0]],chu:'3'},{mui:[[0,0],[0,1]],mau:'cam',chu:'1'}]},'The dashed square grows into a rectangle with sides three and one.','Ô vuông nét đứt thành hình chữ nhật cạnh ba và một.'),
    p("If both sensors matter, we could square the lengths of the two edges and add them, getting nine plus one for a total of ten. Taking a square root brings us back to the original units and gives the square root of ten. This is the <strong>Frobenius norm</strong>, a measure of size that counts the contribution of every entry.",
      "Nếu quan tâm cả hai đầu đo, có thể bình phương độ dài từng cạnh rồi cộng, được chín cộng một bằng mười. Lấy căn để trở lại đơn vị ban đầu được căn mười. Đây là <strong>chuẩn Frobenius</strong>, cách đo độ lớn bằng việc tính đủ đóng góp của mọi ô."),
    p("Write ‖A‖F = √(Σᵢⱼ aᵢⱼ²). The double bars ask for the size of A by the rule marked F, and the little a denotes the entry in row i and column j. The sum gathers the squares of all entries and the square root covers the whole sum. Applied to the difference between two images before and after compression, this counts errors in both brightness directions.",
      "Viết ‖A‖F = √(Σᵢⱼ aᵢⱼ²). Hai vạch đôi bảo ta đo độ lớn bảng A theo cách Frobenius, chữ a nhỏ là ô ở hàng i cột j. Dấu tổng gom bình phương tất cả các ô, dấu căn nằm ngoài cùng. Khi so hai ảnh trước và sau nén, lấy hiệu hai bảng rồi đo như thế sẽ tính cả lỗi sáng lẫn lỗi tối."),
    p("Someone watching for overload has a different question. With exactly one unit of input length to distribute between the axes, how long can the output get? Follow the circle below to the place where its elliptical image reaches farthest from the origin.",
      "Người lo quá tải lại hỏi khác. Nếu chỉ có đúng một đơn vị độ dài đầu vào để chia giữa hai trục, đầu ra dài nhất là bao nhiêu? Trên đường tròn dưới đây, thử nhìn chỗ elip vươn xa gốc nhất."),
    hinh({x:[-4,4],y:[-2,2],vuong:true,ve:[{elip:[0,0],a:1,b:1,mau:'xam'},{elip:[0,0],a:3,b:1},{mui:[[0,0],[3,0]],chu:'3'},{diem:[[0,1],[0,-1]],mau:'cam'}]},'One unit along the horizontal axis gives the longest output.','Dồn một đơn vị cho trục ngang cho đầu ra dài nhất.'),
    p("The answer is three. This largest stretch is the <strong>spectral norm</strong>, written ‖A‖₂ and read as the matrix two-norm of A. From the SVD picture it’s exactly the largest singular value. The square root of ten can exceed three quite comfortably because the first measurement tried two separate unit inputs and combined their results.",
      "Đáp án là ba. Độ kéo lớn nhất ấy gọi là <strong>chuẩn phổ</strong>, viết ‖A‖₂, đọc là chuẩn hai của bảng A. Theo hình của bài SVD, nó chính là giá trị suy biến lớn nhất. Căn mười lớn hơn ba chẳng có gì mâu thuẫn vì phép đo đầu đã thử hai đầu vào đơn vị riêng rẽ rồi gộp chúng lại."),
    p("Check the distinction with two identical sensors. If both amplify by three, a unit arrow pointing anywhere becomes an arrow of length three, so the spectral norm is still three. The Frobenius norm rises to the square root of eighteen because two entries now equal three. Looking only at the largest entry in the table would miss that change.",
      "Có thể tự kiểm bằng hai đầu đo giống hệt nhau. Nếu cả hai đều khuếch đại ba lần, một mũi dài một dù hướng nào cũng thành mũi dài ba, nên chuẩn phổ vẫn là ba. Chuẩn Frobenius lại tăng thành căn mười tám vì có hai ô cùng bằng ba. Chỉ nhìn con số lớn nhất trong bảng sẽ bỏ qua thay đổi ấy."),
    h("Small going forward, big coming back",
      "Đi xuôi thì nhỏ, đi ngược thì lớn"),
    p("Now set A’s gain to one and let B report just a hundredth of its signal. A demand pair of (1, 1) produces readings (1, 0.01). The next picture magnifies the vertical scale to show the gap between two readings. The labels give the actual vertical coordinates.",
      "Giờ đầu A được chỉnh về một, đầu B chỉ báo một phần trăm tín hiệu. Khi mỗi phòng cần một đơn vị, A báo 1 còn B chỉ báo 0,01. Hình bên dưới phóng chiều đứng để thấy khoảng cách giữa hai số đọc. Hai nhãn ghi tung độ thật."),
    hinh({x:[-1.5,1.5],y:[-0.03,0.03],soTruc:false,ve:[{elip:[0,0],a:1,b:0.01},{diem:[[1,0.01]],chu:'0.01'},{diem:[[1,0.02]],chu:'0.02',mau:'cam'}]},'A unit circle becomes an ellipse with radii 1 and 0.01. Both readings have first coordinate 1.','Đường tròn thành elip bán trục 1 và 0,01. Cả hai số đọc có hoành độ 1.'),
    p("Recovering demand requires dividing B’s reading by 0.01. That sends 0.01 back to one and 0.02 back to two. If A names the measuring matrix, x the demand and b the readings, solving Ax = b means finding the input x that A would turn into b. Find the two recovered points on a grid with equal scales.",
      "Muốn đoán lại nhu cầu thì phải chia số đọc B cho 0,01. Thế là 0,01 thành một và 0,02 thành hai. Gọi A là bảng đo, x là nhu cầu và b là số đọc, giải Ax = b nghĩa là tìm đầu vào x mà máy A biến thành b. Nhìn hai điểm trả về trên lưới cùng tỉ lệ."),
    hinh({x:[-1,3],y:[-1,3],vuong:true,ve:[{mui:[[0,0],[1,1]],chu:'(1,1)'},{mui:[[1,1],[1,2]],mau:'cam',chu:'(1,2)'}]},'Recovering the inputs turns the small reading change into one whole step.','Giải ngược biến thay đổi nhỏ ở đầu đo thành cả một bước.'),
    p("To measure the disparity between directions, divide the largest stretch by the smallest, here one divided by 0.01, giving a hundred. That’s the <strong>condition number</strong> in the two-norm, written κ₂(A) = σ₁/σₘᵢₙ. Read kappa two of A as the first sigma, the largest singular value, divided by the smallest sigma. For a square matrix that loses a direction entirely, the denominator is zero and the condition number is infinite.",
      "Để biết hai hướng chênh nhau đến đâu, chia độ kéo lớn nhất cho độ kéo nhỏ nhất, ở đây một chia 0,01 bằng 100. Đó là <strong>số điều kiện</strong> theo chuẩn hai, viết κ₂(A) = σ₁/σₘᵢₙ. Đọc kappa hai của A, lấy sigma đầu tức giá trị suy biến lớn nhất chia sigma nhỏ nhất. Với bảng vuông mất hẳn một hướng, mẫu số bằng không và số điều kiện là vô hạn."),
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
    p("The diag call puts gains on the diagonal. The two norm calls ask different questions about the same table, while cond compares the extreme stretches by default. The loop holds the matrix fixed and changes only the readings, and solve handles each system directly. Substitute the results back and both fit the readings they were given.",
      "Dòng diag đặt các hệ số trên đường chéo. Hai lần norm cùng bảng nhưng khác cách hỏi, còn cond mặc định so hai độ kéo cực trị. Vòng lặp giữ nguyên bảng và chỉ thay số đo, solve giải hệ trực tiếp. Thử thế kết quả trở lại, cả hai đều khớp số đọc đã đưa vào."),
    loi("Seeing a condition number of a hundred and multiplying every error by a hundred leads to false alarms. For a fixed invertible square matrix it bounds the amplification of relative error when the right side changes. Correct only A’s reading by 0.01 and the inferred demand for A moves by just 0.01 too.",
      "Thấy số điều kiện 100 rồi nhân mọi sai số với 100 sẽ báo động quá mức. Với bảng vuông khả nghịch giữ cố định, đó là cận trên cho mức khuếch đại sai số tương đối khi đổi vế phải. Nếu chỉ sửa đầu A thêm 0,01, nhu cầu A cũng chỉ đổi 0,01."),
    p("For a relative comparison, divide the length of the change by the original length. The old reading has length very close to one, so moving by 0.01 is a change of about one percent. The old demand pair has length equal to the square root of two, so moving by one is a change of almost 71 percent. That makes the observed amplification about 71, comfortably within the bound of a hundred.",
      "Để so tương đối, lấy độ dài của phần đổi chia cho độ dài lúc đầu. Số đọc cũ dài xấp xỉ một nên nhích 0,01 tương đương khoảng một phần trăm. Cặp nhu cầu cũ dài căn hai nên bước nhảy một đơn vị lại chiếm gần 71%. Mức khuếch đại lần này khoảng 71 lần, vẫn nằm dưới mức 100 vừa tính."),
    p("If the dispatcher needs to know whether a group will fit, quoting one precise prediction can be misleading. Try both ends of the sensor’s rounding interval and report the two results. When the decision hinges on the last digit on the screen, another measurement will help more than printing extra digits.",
      "Nếu người trực cần biết có đủ ghế cho một nhóm hay không, chỉ báo một con số dự báo dễ gây hiểu lầm. Tốt hơn là thử cả hai đầu khoảng làm tròn mà cảm biến cho phép rồi báo hai kết quả. Khi quyết định đổi theo số cuối cùng trên màn hình, đo lại có ích hơn in thêm chữ số."),
    h("When learning proceeds one step at a time",
      "Khi máy học phải dò từng bước"),
    p("If we fit demand by reducing the sum of squared reading errors, a miss of one unit in A costs one, while the same miss in B costs just 0.0001. A single learning step can be too aggressive along A and far too timid along B. Rescaling columns with very different magnitudes can even out progress, though scaling alone won’t separate duplicate columns.",
      "Nếu dùng bảng đo này để khớp nhu cầu bằng cách giảm tổng bình phương sai số, đoán lệch một đơn vị ở A bị phạt một, còn ở B chỉ bị phạt 0,0001. Cùng một bước học có thể quá mạnh theo A mà lại quá yếu theo B. Đổi thang các cột có độ lớn quá khác nhau giúp hai hướng tiến đều hơn, nhưng chia thang không tách được hai cột trùng nhau."),
    p("Another option is <strong>ridge</strong>, adding a cost for large coefficients. Charge an extra 0.01 times the sum of squared demands and the coefficients on the squared terms change from 1 and 0.0001 to 1.01 and 0.0101. Their ratio falls from ten thousand to a hundred. In exchange, the answer gets pulled towards zero, perhaps far from the true demand in B.",
      "Một cách khác là <strong>ridge</strong>, cộng tiền phạt cho hệ số lớn. Phạt thêm 0,01 lần tổng bình phương nhu cầu thì hai hệ số đứng trước các số hạng bình phương từ 1 và 0,0001 thành 1,01 và 0,0101. Tỉ số từ 10.000 xuống 100. Đổi lại, lời giải bị kéo về không, có khi rất xa giá trị thật của phòng B."),
  ],
  phut: 30, may: true,
  viec: [
    ["Form AᵀA by transposing the measurement table and multiplying by the original. Predict its condition number before and after adding 0.01 to each diagonal entry.","Viết bảng tích AᵀA, nghĩa là đổi hàng cột bảng đo rồi nhân với bản gốc. Tính số điều kiện trước và sau khi cộng 0,01 vào từng ô chéo."],
    ["For readings (1, 0.02), solve both systems with right side Aᵀb. Compare with demand (1, 2) and explain why greater stability needn’t mean a closer fit.","Với số đọc (1, 0.02), giải hai hệ có vế phải Aᵀb. So với nhu cầu (1, 2) và giải thích vì sao ổn định hơn chưa chắc sát hơn."],
  ],
  giai: [
    p("The right side contains one and 0.0002. Without a penalty the divisors are 1 and 0.0001, with it they become 1.01 and 0.0101. The identity from eye adds the penalty in exactly the diagonal positions.",
      "Vế phải là một và 0,0002. Không phạt thì chia cho 1 và 0,0001, có phạt thì chia cho 1,01 và 0,0101. Bảng đơn vị eye giúp cộng đúng vào đường chéo."),
    chay(`import numpy as np
A = np.diag([1., .01])
b = np.array([1., .02])
for penalty in (0., .01):
    G = A.T @ A + penalty * np.eye(2)
    print(round(np.linalg.cond(G), 2), np.linalg.solve(G, A.T @ b).round(5))`, `10000.0 [1. 2.]
100.0 [0.9901 0.0198]`, 'python'),
    p("B shrinks to about 0.02. We formed the product deliberately to see the condition number get squared. For ordinary least squares prefer lstsq directly on the original table.",
      "Hệ số B co còn khoảng 0,02. Bài này cố tình lập tích để nhìn độ nhạy bị bình phương, khi khớp bình phương tối thiểu thông thường nên dùng lstsq trực tiếp trên bảng gốc."),
  ],
  tuKiem: [
    [["What is the spectral norm of the two-dimensional identity?","Chuẩn phổ của bảng đơn vị hai chiều?"],["It’s one because every length survives unchanged. The Frobenius norm is the square root of two because two entries equal one.","Bằng một vì mọi hướng giữ độ dài. Chuẩn Frobenius lại bằng căn hai do có hai ô bằng một."]],
    [["Does scaling the whole matrix by ten help conditioning?","Nhân cả bảng với mười có giảm số điều kiện?"],["Both extreme stretches increase tenfold. Their ratio stays the same.","Cả hai độ kéo đều tăng mười lần. Tỉ số giữ nguyên."]],
    [["Does fitting the readings prove demand is right?","Số đọc khớp đủ chứng minh nhu cầu đúng chưa?"],["No, the sensor may have rounded its output. Two nearby readings can lead to very different demands.","Chưa, cảm biến có thể đã làm tròn. Hai số rất sát nhau có thể cho hai nhu cầu xa nhau."]],
    [["Why can ridge help with a missing direction?","Vì sao ridge giúp khi một hướng mất hẳn?"],["The penalty still grows as we move along it. The system gets a positive diagonal addition but the missing evidence never returns.","Tiền phạt vẫn tăng khi đi xa theo hướng ấy. Hệ mới có thêm số dương trên đường chéo nhưng dữ liệu mất vẫn không trở lại."]],
  ],
  phongVan: [
    [["Weights jump but predictions look stable. What would you check?","Em kiểm gì khi hệ số nhảy dù dự báo ổn?"],["“I’d look at column scales and small singular values. Then I’d perturb the data at sensor precision to report practical sensitivity.”","“Em xem thang cột và các giá trị suy biến nhỏ. Sau đó em thử nhiễu cỡ sai số đo để báo độ nhạy thực tế.”"]],
    [["How would you choose the penalty?","Em chọn mức phạt thế nào?"],["“I’d compare on days left out of the fit. I’d inspect each room’s error because a nice average can hide the weak sensor.”","“Em thử trên những ngày chưa dùng để khớp. Em xem cả sai số từng phòng vì trung bình đẹp có thể che mất phòng yếu tín hiệu.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-1-gioi-han", "5.1 — Limits and continuity, just enough", "5.1 — Giới hạn và tính liên tục, vừa đủ"),
  lien: [link("machine-learning", "ml-1-1-vector-matrix", "1.1 — Quick review: vectors and matrices (in depth → Math for ML)", "1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
