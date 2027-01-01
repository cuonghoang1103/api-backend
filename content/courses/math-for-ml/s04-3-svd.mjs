import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';
import { viSao } from './_goc.mjs';

export default bai({
  lead: ["LabFlow shows one row per room and one column per shift on a heat map. Brighter cells mean more seats are reserved. If a phone can only load a preview, could we keep the broad bands of light at the expense of some fine detail? We’ll compress an image small enough to check every pixel by hand.","Bảng màu của LabFlow có một hàng cho mỗi phòng, một cột cho mỗi ca. Ô càng sáng thì càng nhiều ghế được giữ. Nếu điện thoại chỉ tải được bản xem trước, có cách nào giữ những dải sáng lớn mà chịu mất vài khác biệt nhỏ? Ta sẽ thử nén 1 ảnh bé đến mức kiểm từng ô bằng tay được."],
  noiDung: [
    h("Follow a circle through the map",
      "Theo dấu một vòng tròn"),
    p("To see how compression works, start with a different two-by-two table that transforms arrows. It sends a horizontal step upwards and triples its length. It sends a vertical step to the left at its original length. So (1, 0) goes to (0, 3) and (0, 1) to (−1, 0). Find both tips on the circle of radius 1 before we switch it on.",
      "Để hiểu cách nén, tạm lấy một bảng khác có hai hàng, hai cột làm máy biến đổi mũi tên. Máy đưa bước ngang sang chiều đứng và kéo dài gấp 3, còn bước đứng thì đưa sang trái, giữ nguyên độ dài. Vậy (1, 0) đến (0, 3) và (0, 1) đến (−1, 0). Trước khi bật máy, nhìn hai đầu mũi trên đường tròn bán kính 1."),
    hinh({x:[-2,2],y:[-2,2],vuong:true,ve:[{elip:[0,0],a:1,b:1},{mui:[[0,0],[1,0]],chu:'1'},{mui:[[0,0],[0,1]],chu:'2',mau:'cam'}]},'The two input rulers have equal length.','Hai thước đầu vào dài bằng nhau.'),
    p("The first tip will travel farthest from the origin. Any length you allocate to the second direction gets a multiplier of just 1 instead of 3. Compare the two semiaxes, the distances from the centre to the rim along the main directions, after a horizontal stretch followed by a quarter turn to the left.",
      "Đầu mũi thứ nhất sẽ đi xa nhất. Nếu chia độ dài cho cả hai hướng thì phần theo hướng thứ hai chỉ được nhân 1. Hãy so chiều dài 2 bán trục, tức đoạn từ tâm ra mép theo hai hướng chính, sau khi kéo ngang rồi quay trái một góc vuông."),
    hinh({x:[-3,3],y:[-3.5,3.5],vuong:true,ve:[{elip:[0,0],a:3,b:1,mau:'xam'},{elip:[0,0],a:1,b:3},{mui:[[0,0],[0,3]],chu:'1'},{mui:[[0,0],[-1,0]],chu:'2',mau:'cam'}]},'The wide ellipse after stretching becomes the tall ellipse after turning.','Elip nằm ngang sau khi kéo thành elip đứng sau khi quay.'),
    p("The lengths 3 and 1 are the <strong>singular values</strong>. Reversing an arrow can’t make its length negative. Looking only for arrows that stay on their original lines as in Lesson 4.2 would miss both of these directions, precisely the ones that reveal the strongest and weakest stretches.",
      "Độ dài 3 và 1 gọi là <strong>giá trị suy biến</strong>. Dù máy có đảo chiều mũi tên thì độ dài vẫn từ 0 trở lên. Nếu chỉ tìm những mũi giữ nguyên đường đi như ở bài 4.2 thì ta bỏ lỡ cả hai hướng này, trong khi chính chúng cho biết máy kéo mạnh nhất và nhẹ nhất ở đâu."),
    h("When the input rulers need to tilt",
      "Nếu thước phải đặt chéo ngay từ đầu"),
    p("Back at LabFlow, the morning shift has 2 seats in A and 1 in B, with the counts reversed in the afternoon. Measuring along either shift alone sends the arrow towards the other axis. Try the equal-shift direction from Lesson 4.2 and follow the short arrow on the rising diagonal to see how far it stretches.",
      "Trở lại bảng ghế LabFlow, ca sáng có 2 ghế ở A và 1 ở B, ca chiều thì ngược lại. Nếu đặt thước dọc theo từng ca, mỗi mũi lại nghiêng sang phía kia khi nhân bảng. Thử đổi sang hướng hai ca bằng nhau như ở bài 4.2 rồi nhìn mũi ngắn trên đường chéo đi lên xem nó dài thêm bao nhiêu."),
    bang([['Room','Phòng'],['AM','Sáng'],['PM','Chiều']],['A','<strong>2</strong>','1'],['B','1','<strong>2</strong>']),
    hinh({x:[-3,3],y:[-3,3],vuong:true,ve:[{elip:[0,0],a:1,b:1,mau:'xam'},{elip:[0,0],a:3,b:1,nghieng:45},{mui:[[0,0],[3/Math.SQRT2,3/Math.SQRT2]],chu:'3'},{mui:[[0,0],[1/Math.SQRT2,1/Math.SQRT2]],mau:'cam'},{mui:[[0,0],[1/Math.SQRT2,-1/Math.SQRT2]],chu:'1',mau:'la'}]},'The unit circle stretches most along equal bookings.','Đường tròn đơn vị giãn nhiều nhất theo hướng hai ca bằng nhau.'),
    p("Divide (1, 1) and (1, −1) by the square root of 2 to make perpendicular unit rulers. Our table triples the first ruler and leaves the second alone. All we need to do before stretching is measure along these two rulers, then place the scaled measurements along the two output directions.",
      "Chia (1, 1) và (1, −1) cho √2 được hai thước vuông góc dài 1. Bảng kéo thước đầu gấp 3 và giữ thước sau. Vậy trước khi co giãn chỉ cần đo theo hai thước này, sau đó đặt kết quả trở lại theo hai hướng đầu ra."),
    p("That’s how to read the <strong>singular value decomposition</strong>, or SVD, A = UΣVᵀ. Starting on the right, Vᵀ measures along input rulers, Σ has stretch factors only on its diagonal, and U rebuilds the result with output rulers. Either change of rulers may involve a reflection. Rectangular tables work too because we can drop extra directions or insert zero coordinates.",
      "Đó là cách đọc <strong>SVD</strong>, tên viết tắt của phép phân tích giá trị suy biến, A = UΣVᵀ. Từ bên phải, Vᵀ đo theo thước đầu vào, Σ là bảng chỉ có các hệ số co giãn trên đường chéo, U dựng lại bằng thước đầu ra. Hai bước đổi thước có thể gồm cả soi gương. Bảng chữ nhật cũng làm được vì ta có thể bỏ hướng thừa hoặc chèn toạ độ 0."),
    bang([["Step", "Bước"], ["First machine", "Máy đầu bài"]],
      [["Read along the axes", "Đo theo trục"], "Vᵀ → (2, 4)"],
      [["Scale", "Co giãn"], "Σ → (6, 4)"],
      [["Rebuild", "Ghép lại"], "U → (−4, 6)"]),
    viSao(
      p("Take the first machine. It sends (1, 0) to (0, 3) and (0, 1) to (−1, 0). Input (2, 4) takes 2 horizontal steps and 4 vertical ones. Adding their outputs gives 2·(0, 3) + 4·(−1, 0) = (−4, 6).",
        "Máy đầu bài đưa (1, 0) tới (0, 3) và (0, 1) tới (−1, 0). Đầu vào (2, 4) gồm 2 bước ngang và 4 bước dọc. Cộng các bước sau biến đổi được 2·(0, 3) + 4·(−1, 0) = (−4, 6)."),
      p("The output rulers point up and left. Measured along them, the answer is (6, 4), which equals (2·3, 4·1). Each ruler measures just its own part because they are perpendicular.",
        "Hai thước đầu ra hướng lên và sang trái. Đo theo chúng, ta được (6, 4), đúng bằng (2·3, 4·1). Hai thước vuông góc nên mỗi thước chỉ đo phần của mình."),
      p("In SVD, Vᵀ reads the input along perpendicular unit rulers. The machine sends each ruler to an arrow in the output direction with length equal to its singular value. A zero length sends it to the origin. So Σ scales the readings before U adds the output arrows. The same addition works for any real matrix once we have those rulers.",
        "Trong SVD, Vᵀ đo đầu vào theo các thước đơn vị vuông góc. Máy biến từng thước thành mũi tên theo hướng đầu ra, dài bằng giá trị suy biến tương ứng. Nếu độ dài bằng 0, mũi tên co về gốc. Vì thế Σ nhân từng số đo rồi U cộng các mũi đầu ra. Cách ghép ấy dùng được cho mọi bảng thực khi đã tìm được các thước.")),
    h("What disappears when we drop one direction?",
      "Bỏ một hướng thì ảnh mất gì?"),
    p("What brightness would the phone see if we sent only the common direction? Each input and output ruler has two entries of 1/√2, so every cell receives 3·(1/√2)·(1/√2) = 1.5. Restoring the original would require adding 0.5 on the diagonal and subtracting 0.5 elsewhere. The preview preserves room totals but hides which room was busier in the morning.",
      "Nếu chỉ gửi hướng chung cho điện thoại thì mỗi ô sẽ sáng tới mức nào? Thước đầu vào và đầu ra đều có 2 thành phần bằng 1/√2, nên mỗi ô nhận 3·(1/√2)·(1/√2) = 1,5. Để lấy lại ảnh gốc, phải cộng 0,5 vào hai ô chéo và trừ 0,5 ở hai ô còn lại. Bản xem trước giữ đúng tổng ghế theo phòng nhưng che mất phòng nào đông buổi sáng."),
    bang([['Preview','Xem trước'],['AM','Sáng'],['PM','Chiều']],['A',['<strong>1.5</strong>','<strong>1,5</strong>'],['1.5','1,5']],['B',['1.5','1,5'],['<strong>1.5</strong>','<strong>1,5</strong>']]),
    chay(`import numpy as np
A = np.array([[2., 1.], [1., 2.]])
U, s, Vh = np.linalg.svd(A, full_matrices=False)
preview = (U[:, :1] * s[:1]) @ Vh[:1]
print(s.round(3))
print(preview.round(3))
print(round(np.sum((A - preview)**2), 3))`, `[3. 1.]
[[1.5 1.5]
 [1.5 1.5]]
1.0`, 'python'),
    p("A records seats by room and svd splits the table into U, s and Vh. With full_matrices=False we keep as many pairs of rulers as the shorter dimension allows, and s lists lengths in descending order. The preview line scales the first column of U by the first length and combines it with the first row of Vh using @. After printing the lengths and image, the last line adds all four squared errors, each contributing 0.25.",
      "Dòng A ghi số ghế từng phòng rồi svd tách bảng thành U, s và Vh. Với full_matrices=False, ta chỉ lấy số cặp thước theo cạnh ngắn hơn, còn s ghi độ dài từ lớn đến nhỏ. Dòng preview lấy cột đầu U nhân với s đầu tiên rồi ghép bằng @ với hàng đầu Vh. Sau khi in độ dài và ảnh, dòng cuối cộng bình phương sai số của cả 4 ô, mỗi ô góp 0,25."),
    loi("Vh already contains the transpose of V for real data. Transposing again may pass the shape check on a square table and can even work by accident on a symmetric example. Reconstruct a rectangular table and compare every entry before truncating.",
      "Vh đã là V chuyển vị cho dữ liệu thực. Chuyển thêm lần nữa có khi vẫn nhân được vì bảng vuông, thậm chí tình cờ đúng trên ví dụ đối xứng. Thử ghép đủ trên bảng chữ nhật và so từng ô trước khi cắt."),
    p("For a fixed rank budget, keeping the largest values first minimises the total squared error. In this example the error equals the square of the discarded value 1. That’s a reasonable objective when every cell matters equally, but if a missing bright spot means overlooking an overloaded room, check the worst individual error in each room as well.",
      "Với cùng giới hạn hạng, lấy những số lớn nhất trước cho tổng sai số bình phương nhỏ nhất. Trong ví dụ này sai số đúng bằng bình phương số 1 đã bỏ. Nếu các ô quan trọng ngang nhau, tổng sai số bình phương cho ta cách so các bản nén. Nhưng nếu mất 1 điểm sáng đồng nghĩa bỏ qua phòng quá tải thì cần kiểm cả sai số lớn nhất ở từng phòng."),
    p("Imagine a dispatcher who cares only about the top left cell. The preview says 1.5, which seems fine if the screen rounds up to 2. But the cell immediately below it also rounds up to 2, so the interface might flag both rooms as busy. For actual seat availability it makes sense to keep the original count table separately and query it whenever someone tries to reserve a place.",
      "Thử hình dung người trực chỉ quan tâm đến ô bên trái trên cùng. Bản xem trước báo 1,5, làm tròn lên 2 có vẻ ổn. Nhưng ô ngay dưới cũng thành 2, nên phần mềm có thể báo đông cả hai phòng. Với số ghế thật, giữ riêng bảng đếm gốc để trả lời câu hỏi còn chỗ hay không sẽ an toàn hơn."),
    p("Another useful check is to flip both the first column of U and the first row of Vh. Every contribution from that pair gets multiplied by −1 twice, leaving the picture intact. Flip just one side and the common brightness layer turns negative, a clue that the two sets of rulers have lost their pairing.",
      "Một cách tự kiểm khác là đổi dấu cả cột đầu của U và hàng đầu của Vh. Mỗi ô được nhân với −1 ở cả hai phía nên ảnh không đổi. Nếu chỉ đổi một phía thì cả lớp sáng chung thành âm, dấu hiệu 2 bộ thước đã mất cặp."),
    h("What colour is a missing film rating?",
      "Ô chưa chấm phim có màu gì?"),
    p("Our image has all four pixels. In a table of viewers and films, a blank might simply mean someone hasn’t seen the film. In the recommendation method often called Funk SVD, we learn two thin tables whose product fits the observed ratings, possibly with a penalty to keep weights small. Filling blanks with zeros and running a dense SVD would turn silence into an extremely poor review.",
      "Ảnh trên đủ 4 ô. Bảng người xem và phim thì khác, một ô trống có thể vì người ấy chưa xem. Trong cách gợi ý thường gọi là Funk SVD, ta học hai bảng mỏng sao cho tích của chúng khớp những ô đã chấm, có thể thêm phạt để hệ số đừng quá lớn. Điền số 0 vào chỗ trống rồi chạy SVD sẽ biến sự im lặng thành 1 nhận xét rất tệ."),
    p("Netflix launched the Netflix Prize in 2006 to improve predictions of film ratings. By the 2009 award the winners had combined hundreds of predictors, so the result can’t be attributed to SVD alone. Netflix used matrix factorisation and another model from the 2007 progress prize, but as streaming took priority the extra accuracy of the full winning blend didn’t justify the engineering work to deploy it.",
      "Netflix mở cuộc thi Netflix Prize năm 2006 để tìm cách dự báo điểm chấm phim tốt hơn. Đến năm 2009, đội thắng đã phối hợp hàng trăm bộ dự báo, nên không thể quy kết quả chung cho riêng SVD. Netflix đã dùng phân rã ma trận và một mô hình khác từ giải tiến bộ năm 2007, nhưng khi chuyển trọng tâm sang xem trực tuyến, phần cải thiện thêm của cả tổ hợp cuối không đủ bù công đưa nó vào vận hành."),
  ],
  phut: 30, may: true,
  viec: [
    ["Add an evening shift with two zeros. Predict the three compact SVD shapes, reconstruct with one and then two directions and measure total squared error.","Thêm ca tối với 2 số 0. Ghi kích thước ba kết quả SVD gọn, dựng lại với 1 hướng rồi 2 hướng và đo sai số bình phương cộng dồn."],
    ["Count the numbers needed for the new image and for 100 rooms by 60 shifts with one retained direction. Decide which image is worth compressing.","Đếm số cần lưu cho ảnh mới và ảnh 100 phòng, 60 ca nếu giữ một hướng. Quyết định ảnh nào đáng nén."],
  ],
  giai: [
    p("The empty shift leaves both lengths alone because it only adds an input that has no effect. One direction costs two room entries, one length and three shift entries, exactly as many as the original six cells.",
      "Ca trống không đổi độ dài nào vì chỉ thêm một đầu vào vô tác dụng. Giữ một hướng tốn 2 số cho phòng, 1 độ dài và 3 số cho ca, vừa bằng 6 ô gốc."),
    chay(`image = [[2, 1, 0], [1, 2, 0]]
for k in (1, 2):
    error = 0
    for i, row in enumerate(image):
        for j, value in enumerate(row):
            preview = 0 if j == 2 else 1.5
            if k == 2 and j != 2:
                preview += 0.5 if j == i else -0.5
            error += (value - preview)**2
    print(k, error)`, `1 1.0
2 0.0`, 'python'),
    p("For this image the first direction gives 1.5 on the first two shifts. The second restores the missing 0.5 or removes the excess 0.5. The evening stays at 0.", "Riêng ảnh này, hướng đầu cho 1,5 ở hai ca đầu. Hướng sau bù 0,5 còn thiếu hoặc bớt 0,5 dư ra. Ca tối giữ nguyên 0."),
    h("The same check in NumPy", "Đối chiếu bằng NumPy"),
    chay(`import numpy as np
A = np.array([[2., 1., 0.], [1., 2., 0.]])
U, s, Vh = np.linalg.svd(A, full_matrices=False)
print(U.shape, s.shape, Vh.shape)
for k in (1, 2):
    R = (U[:, :k] * s[:k]) @ Vh[:k]
    print(k, round(np.sum((R - A)**2), 6))
print(np.allclose(R, A))`, `(2, 2) (2,) (2, 3)
1 1.0
2 0.0
True`, 'python'),
    p("The first line after the import adds an evening column to A. The three shapes printed after decomposition tell us how many entries each part takes. The loop reconstructs at each k and measures the error, then the last comparison checks whether keeping both directions recovers the original. For the larger image, one direction costs just 161 numbers instead of 6,000 at equal storage per number. We still need to check that the dispatcher can recognise the busiest shift.",
      "Dòng đầu thêm cột ca tối vào A. Sau khi tách bảng, 3 kích thước in ra cho biết cần lưu bao nhiêu số ở mỗi phần. Vòng lặp ghép lại từng mức k rồi đo sai số, còn phép so cuối kiểm xem giữ đủ hai hướng có trả đúng ảnh gốc không. Với ảnh lớn, giữ một hướng chỉ tốn 161 số thay cho 6.000 nếu mỗi số chiếm cùng dung lượng, nhưng vẫn cần thử xem người trực có nhận ra ca đông nhất không."),
  ],
  tuKiem: [
    [["Can a singular value be negative?","Giá trị suy biến âm được không?"],["It measures length so 0 is the lower limit. The output ruler can carry the reversal.","Nó đo độ dài nên nhỏ nhất là 0. Chiều ngược được thể hiện bằng thước đầu ra."]],
    [["Does one direction always save space?","Giữ một hướng có luôn tiết kiệm?"],["No, both rulers need storage too. The 2 by 2 image would take 5 numbers instead of 4.","Không, còn phải lưu hai thước. Ảnh 2 × 2 cần 5 số thay vì 4."]],
    [["Why do signed errors sum to zero in our preview?","Vì sao tổng sai số có dấu bằng 0 ở bản xem trước trên?"],["Two deficits of 0.5 cancel two excesses of 0.5. Squaring first makes all four count.","Hai ô thiếu 0,5 và hai ô thừa 0,5 triệt tiêu nhau. Bình phương trước khi cộng làm cả 4 đều được tính."]],
    [["Is an unknown cell like the empty evening shift?","Ô chưa biết có giống ca tối trống?"],["We measured the evening and found 0. An unknown cell has no target to measure an error against.","Ca tối đã đếm và biết bằng 0. Ô chưa biết chưa có căn cứ để so sai số."]],
  ],
  phongVan: [
    [["How would you pick an image rank?","Em chọn hạng cho ảnh thế nào?"],["“I’d try several ranks within the memory budget and compare errors as well as peak detection. I’d keep more directions if important signals disappear.”","“Em thử vài mức trong giới hạn bộ nhớ rồi so cả sai số và việc nhận ra ca đông. Nếu mất tín hiệu quan trọng em sẽ giữ thêm hướng.”"]],
    [["Why not take eigenvalues of the image?","Sao không lấy trị riêng của bảng ảnh?"],["“Images often have different row and column counts, so I need different rulers on each side. SVD gives me both sets and how much stretch connects them.”","“Ảnh thường có số hàng khác số cột nên hai phía cần thước riêng. SVD cho em cả hai bộ thước và mức kéo giữa chúng.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-4-4-pca-tu-dau", "4.4 — PCA from scratch: covariance, eigenvectors and explained variance", "4.4 — PCA từ con số 0: hiệp phương sai, vector riêng và phương sai giải thích"),
  lien: [link("machine-learning", "ml-1-1-vector-matrix", "1.1 — Quick review: vectors and matrices (in depth → Math for ML)", "1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
