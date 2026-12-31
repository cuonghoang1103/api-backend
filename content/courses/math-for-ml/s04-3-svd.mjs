import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow shows one row per room and one column per shift on a heat map. Brighter cells mean more seats are reserved. If a phone can only load a preview, could we keep the broad bands of light at the expense of some fine detail? We’ll compress an image small enough to check every pixel by hand.","Bảng màu của LabFlow có một hàng cho mỗi phòng, một cột cho mỗi ca. Ô càng sáng thì càng nhiều ghế được giữ. Nếu điện thoại chỉ tải được bản xem trước, có cách nào giữ những dải sáng lớn mà chịu mất vài khác biệt nhỏ? Ta sẽ thử nén một ảnh bé đến mức kiểm từng ô bằng tay được."],
  noiDung: [
    h("Follow a circle through the map",
      "Theo dấu một vòng tròn"),
    p("Set the colours aside for a moment and treat a table as a machine that takes two numbers and returns two numbers. It triples the first and sends it up, then sends the second to the left at its original length. For instance (1, 0) goes to (0, 3), while (0, 1) goes to (−1, 0). Find the tips of the two arrows on the unit circle before the machine starts.",
      "Tạm quên màu, coi bảng là máy đổi hai số đầu vào thành hai số đầu ra. Máy lấy số thứ nhất nhân ba đưa lên trục đứng, còn số thứ hai đưa sang trái giữ nguyên độ dài. Chẳng hạn (1, 0) đến (0, 3), còn (0, 1) đến (−1, 0). Nhìn hai đầu mũi trên đường tròn đơn vị trước khi bật máy."),
    hinh({x:[-2,2],y:[-2,2],vuong:true,ve:[{elip:[0,0],a:1,b:1},{mui:[[0,0],[1,0]],chu:'1'},{mui:[[0,0],[0,1]],chu:'2',mau:'cam'}]},'The two input rulers have equal length.','Hai thước đầu vào dài bằng nhau.'),
    p("The first tip will travel farthest from the origin. Any length you allocate to the second direction gets a multiplier of just one instead of three. Compare the two semiaxes, the distances from the centre to the rim along the main directions, after a horizontal stretch followed by a quarter turn to the left.",
      "Đầu mũi thứ nhất sẽ đi xa nhất. Thật vậy, nếu dành một phần độ dài cho hướng thứ hai thì phần ấy chỉ được nhân một thay vì ba. Hãy so chiều dài hai bán trục, tức đoạn từ tâm ra mép theo hai hướng chính, sau khi kéo ngang rồi quay trái một góc vuông."),
    hinh({x:[-3,3],y:[-3.5,3.5],vuong:true,ve:[{elip:[0,0],a:3,b:1,mau:'xam'},{elip:[0,0],a:1,b:3},{mui:[[0,0],[0,3]],chu:'1'},{mui:[[0,0],[-1,0]],chu:'2',mau:'cam'}]},'The wide ellipse after stretching becomes the tall ellipse after turning.','Elip nằm ngang sau khi kéo thành elip đứng sau khi quay.'),
    p("The two lengths 3 and 1 are called <strong>singular values</strong>. They are always nonnegative because they measure lengths, even when an arrow reverses. Neither of the two arrows keeps its direction, which hints at the trouble with looking for the whole answer among eigenvectors of the machine itself.",
      "Hai độ dài 3 và 1 gọi là <strong>giá trị suy biến</strong>. Chúng luôn không âm vì đo độ dài, kể cả khi mũi đổi chiều. Không mũi nào trong hai mũi trên giữ hướng, nên đòi tìm toàn bộ câu trả lời bằng vector riêng của chính máy sẽ gặp khó."),
    h("When the input rulers need to tilt",
      "Nếu thước phải đặt chéo ngay từ đầu"),
    p("Back to two rooms and two shifts. The morning has two seats reserved in A and one in B, and the afternoon reverses those counts. We met this table last lesson so we already know its diagonals behave nicely. Follow the short arrow on the rising diagonal to see how far a tilted ruler stretches.",
      "Quay về hai phòng và hai ca. Ca sáng có hai ghế ở phòng A, một ở B, ca chiều ngược lại. Bảng này quen từ bài trước nên ta đã biết hai hướng chéo cho kết quả đẹp. Trên hình, lần theo mũi ngắn nằm trên đường đi lên để thấy thước đặt chéo được kéo dài thế nào."),
    bang([['Room','Phòng'],['AM','Sáng'],['PM','Chiều']],['A','<strong>2</strong>','1'],['B','1','<strong>2</strong>']),
    hinh({x:[-3,3],y:[-3,3],vuong:true,ve:[{elip:[0,0],a:1,b:1,mau:'xam'},{elip:[0,0],a:3,b:1,nghieng:45},{mui:[[0,0],[3/Math.SQRT2,3/Math.SQRT2]],chu:'3'},{mui:[[0,0],[1/Math.SQRT2,1/Math.SQRT2]],mau:'cam'},{mui:[[0,0],[1/Math.SQRT2,-1/Math.SQRT2]],chu:'1',mau:'la'}]},'The unit circle stretches most along equal bookings.','Đường tròn đơn vị giãn nhiều nhất theo hướng hai ca bằng nhau.'),
    p("Divide (1, 1) and (1, −1) by the square root of two to make perpendicular unit rulers. Our table triples the first ruler and leaves the second alone. All we need to do before stretching is measure along these two rulers, then place the scaled measurements along the two output directions.",
      "Chia (1, 1) và (1, −1) cho căn hai được hai thước vuông góc dài một. Bảng kéo thước đầu gấp ba và giữ thước sau. Vậy trước khi co giãn chỉ cần đo theo hai thước này, sau đó đặt kết quả trở lại theo hai hướng đầu ra."),
    p("That’s how to read the <strong>singular value decomposition</strong>, or SVD, A = UΣVᵀ. Starting on the right, Vᵀ measures along input rulers, Σ has stretch factors only on its diagonal, and U rebuilds the result with output rulers. Either change of rulers may involve a reflection. Rectangular tables work too because we can drop extra directions or insert zero coordinates.",
      "Đó là cách đọc <strong>SVD</strong>, tên viết tắt của phép phân tích giá trị suy biến, A = UΣVᵀ. Từ bên phải, Vᵀ đo theo thước đầu vào, Σ là bảng chỉ có các hệ số co giãn trên đường chéo, U dựng lại bằng thước đầu ra. Hai bước đổi thước có thể gồm cả soi gương. Bảng chữ nhật cũng làm được vì ta có thể bỏ hướng thừa hoặc chèn toạ độ không."),
    h("What disappears when we drop one direction?",
      "Bỏ một hướng thì ảnh mất gì?"),
    p("Try keeping just the common direction. Each cell gets three times the product of two entries that both equal one over the square root of two, giving 1.5. Recovering the original requires adding half a unit on the diagonal and subtracting half in the other cells. The blurry preview preserves each room’s total here but loses all evidence of which room is busier in the morning.",
      "Thử chỉ giữ hướng chung. Mỗi ô nhận ba lần tích của hai thành phần cùng bằng một chia căn hai, thành 1,5. Muốn khôi phục ảnh gốc phải cộng nửa đơn vị vào hai ô chéo và trừ nửa ở hai ô kia. Như vậy ảnh mờ vẫn cho đúng tổng theo phòng nhưng mất hẳn chuyện phòng nào đông buổi sáng."),
    bang([['Preview','Xem trước'],['AM','Sáng'],['PM','Chiều']],['A','<strong>1.5</strong>','1.5'],['B','1.5','<strong>1.5</strong>']),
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
    p("The full_matrices=False option asks for only as many pairs of rulers as the shorter side permits. The lengths in s come in decreasing order, so the slice stopping before position one keeps just the largest. The star scales the corresponding column and @ combines it with the first row of Vh. The last line adds the four squared errors, each contributing one quarter.",
      "Tuỳ chọn full_matrices=False chỉ lấy số cặp thước cần thiết theo cạnh ngắn hơn. s là dãy độ dài giảm dần, nên lát cắt trước vị trí một giữ đúng số lớn nhất. Dấu sao nhân cột tương ứng với độ dài, dấu @ ghép với hàng đầu của Vh. Dòng cuối cộng bốn sai số đã bình phương, mỗi ô góp một phần tư."),
    loi("Vh already contains the transpose of V for real data. Transposing again may pass the shape check on a square table and can even work by accident on a symmetric example. Reconstruct a rectangular table and compare every entry before truncating.",
      "Vh đã là V chuyển vị cho dữ liệu thực. Chuyển thêm lần nữa có khi vẫn nhân được vì bảng vuông, thậm chí tình cờ đúng trên ví dụ đối xứng. Thử ghép đủ trên bảng chữ nhật và so từng ô trước khi cắt."),
    p("For a fixed rank budget, keeping the largest values first minimises the total squared error. In this example the error equals the square of the discarded value 1. That’s a reasonable objective when every cell matters equally, but if a missing bright spot means overlooking an overloaded room, check the worst individual error in each room as well.",
      "Với cùng giới hạn hạng, lấy những số lớn nhất trước cho tổng sai số bình phương nhỏ nhất. Trong ví dụ này sai số đúng bằng bình phương số 1 đã bỏ. Đó là tiêu chí hợp lý khi các ô quan trọng ngang nhau, nhưng nếu mất một điểm sáng đồng nghĩa bỏ qua phòng quá tải thì cần kiểm cả sai số lớn nhất ở từng phòng."),
    p("Imagine a dispatcher who cares only about the top left cell. The preview says 1.5, which seems fine if the screen rounds up to two. But the cell immediately below it also rounds up to two, so the interface might flag both rooms as busy. For actual seat availability it makes sense to keep the original count table separately and query it whenever someone tries to reserve a place.",
      "Thử hình dung người trực chỉ quan tâm đến ô bên trái trên cùng. Bản xem trước báo 1,5, làm tròn lên hai có vẻ ổn. Nhưng ô ngay dưới cũng thành hai, nên phần mềm có thể báo đông cả hai phòng. Với số ghế thật, giữ riêng bảng đếm gốc để trả lời câu hỏi còn chỗ hay không sẽ an toàn hơn."),
    p("Another useful check is to flip both the first column of U and the first row of Vh. Every contribution from that pair gets multiplied by minus one twice, leaving the picture intact. Flip just one side and the common brightness layer turns negative, a clue that the two sets of rulers have lost their pairing.",
      "Một cách tự kiểm khác là đổi dấu cả cột đầu của U và hàng đầu của Vh. Mỗi ô được nhân với âm một hai lần nên ảnh không đổi. Nếu chỉ đổi một phía thì cả lớp sáng chung thành âm, dấu hiệu hai bộ thước đã mất cặp."),
    h("What colour is a missing film rating?",
      "Ô chưa chấm phim có màu gì?"),
    p("Our image has all four pixels. In a table of viewers and films, a blank might simply mean someone hasn’t seen the film. In the recommendation method often called Funk SVD, we learn two thin tables whose product fits the observed ratings, possibly with a penalty to keep weights small. Filling blanks with zeros and running a dense SVD would turn silence into an extremely poor review.",
      "Ảnh trên đủ bốn ô. Bảng người xem và phim thì khác, một ô trống có thể vì người ấy chưa xem. Trong cách gợi ý thường gọi là Funk SVD, ta học hai bảng mỏng sao cho tích của chúng khớp những ô đã chấm, có thể thêm phạt để hệ số đừng quá lớn. Điền số không vào chỗ trống rồi chạy SVD sẽ biến sự im lặng thành một nhận xét rất tệ."),
    p("The Netflix Prize opened in 2006 and was awarded in 2009. The winners combined hundreds of predictors, so the final result tells us little about how well SVD would do alone. Netflix did use matrix factorisation and another model from the 2007 progress prize, while the extra gains from the full final combination didn’t justify the engineering effort as viewing moved towards streaming.",
      "Netflix Prize mở năm 2006 và trao năm 2009. Đội thắng phối hợp hàng trăm bộ dự báo, nên kết quả chung không cho biết riêng SVD sẽ làm tốt tới đâu. Netflix có dùng phân rã ma trận và một mô hình khác từ giải tiến bộ năm 2007, còn phần cải thiện thêm của cả tổ hợp cuối không đáng công đưa hết vào vận hành khi trọng tâm chuyển sang xem trực tuyến."),
  ],
  phut: 30, may: true,
  viec: [
    ["Add an evening shift with two zeros. Predict the three compact SVD shapes, reconstruct with one and then two directions and measure total squared error.","Thêm ca tối với hai số không. Ghi kích thước ba kết quả SVD gọn, dựng lại với một rồi hai hướng và đo sai số bình phương cộng dồn."],
    ["Count the numbers needed for the new image and for 100 rooms by 60 shifts with one retained direction. Decide which image is worth compressing.","Đếm số cần lưu cho ảnh mới và ảnh 100 phòng, 60 ca nếu giữ một hướng. Quyết định ảnh nào đáng nén."],
  ],
  giai: [
    p("The empty shift leaves both lengths alone because it only adds an input that has no effect. One direction costs two room entries, one length and three shift entries, exactly as many as the original six cells.",
      "Ca trống không đổi độ dài nào vì chỉ thêm một đầu vào vô tác dụng. Giữ một hướng tốn hai số cho phòng, một độ dài và ba số cho ca, vừa bằng sáu ô gốc."),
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
    p("The bigger image takes just 161 numbers in place of 6,000 at equal storage per number. Before shipping a preview, still check whether the person on duty can pick out the busiest shift.",
      "Ảnh lớn chỉ tốn 161 số thay cho 6.000 với cùng kiểu lưu mỗi số. Trước khi gửi bản xem trước, vẫn cần thử xem người trực còn nhận đúng ca đông nhất không."),
  ],
  tuKiem: [
    [["Can a singular value be negative?","Giá trị suy biến âm được không?"],["It measures length so zero is the lower limit. The output ruler can carry the reversal.","Nó đo độ dài nên nhỏ nhất là không. Chiều ngược được thể hiện bằng thước đầu ra."]],
    [["Does one direction always save space?","Giữ một hướng có luôn tiết kiệm?"],["No, both rulers need storage too. The two by two image would take five numbers instead of four.","Không, còn phải lưu hai thước. Ảnh hai nhân hai cần năm số thay vì bốn."]],
    [["Why do signed errors sum to zero in our preview?","Vì sao sai số cộng thường bằng không ở bản xem trước trên?"],["Two deficits of half a unit cancel two excesses. Squaring first makes all four count.","Hai ô thiếu nửa và hai ô thừa nửa triệt tiêu nhau. Bình phương trước khi cộng làm cả bốn đều được tính."]],
    [["Is an unknown cell like the empty evening shift?","Ô chưa biết có giống ca tối trống?"],["We measured the evening and found zero. An unknown cell has no target to measure an error against.","Ca tối đã đếm và biết bằng không. Ô chưa biết chưa có căn cứ để so sai số."]],
  ],
  phongVan: [
    [["How would you pick an image rank?","Em chọn hạng cho ảnh thế nào?"],["“I’d try several ranks within the memory budget and compare errors as well as peak detection. I’d keep more directions if important signals disappear.”","“Em thử vài mức trong giới hạn bộ nhớ rồi so cả sai số và việc nhận ra ca đông. Nếu mất tín hiệu quan trọng em sẽ giữ thêm hướng.”"]],
    [["Why not take eigenvalues of the image?","Sao không lấy trị riêng của bảng ảnh?"],["“Images often have different row and column counts, so I need different rulers on each side. SVD gives me both sets and how much stretch connects them.”","“Ảnh thường có số hàng khác số cột nên hai phía cần thước riêng. SVD cho em cả hai bộ thước và mức kéo giữa chúng.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-4-4-pca-tu-dau", "4.4 — PCA from scratch: covariance, eigenvectors and explained variance", "4.4 — PCA từ con số 0: hiệp phương sai, vector riêng và phương sai giải thích"),
  lien: [link("machine-learning", "ml-1-1-vector-matrix", "1.1 — Quick review: vectors and matrices (in depth → Math for ML)", "1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
