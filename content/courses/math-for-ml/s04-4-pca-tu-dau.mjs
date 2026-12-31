import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["There’s room for one more line on the LabFlow dashboard, but each day brings two seat counts, one for each room. Their sum would show busy days and their difference would show an imbalance. We’ll ask four days of records which view preserves more variation and then see whether an unusual day could slip through.","Bảng theo dõi LabFlow chỉ còn chỗ cho một đường biểu diễn, trong khi mỗi ngày có hai số ghế đã đặt ở hai phòng. Cộng lại thì thấy ngày đông, lấy hiệu thì thấy ngày lệch phòng. Ta sẽ để chính bốn ngày đã qua cho biết cách nhìn nào giữ được nhiều biến động hơn, rồi thử xem một ngày lạ có lọt mất không."],
  noiDung: [
    h("Put the origin at a typical day",
      "Dời gốc về một ngày điển hình"),
    p("The four pairs of counts are (2, 2), (6, 6), (3, 5) and (5, 3). Each room accounts for sixteen seats over four days, giving an average of four. Find the mark between the four points and imagine lifting the sheet, sliding it four squares to the left and four squares down.",
      "Bốn cặp số ghế là (2, 2), (6, 6), (3, 5) và (5, 3). Mỗi phòng nhận tổng cộng 16 ghế trong bốn ngày nên trung bình là bốn. Nhìn dấu ở giữa bốn điểm, thử tưởng tượng nhấc cả tờ giấy lên, kéo trái bốn ô rồi kéo xuống bốn ô."),
    hinh({x:[0,8],y:[0,8],vuong:true,ve:[{diem:[[2,2],[6,6],[3,5],[5,3]]},{mui:[[4,4],[0,0]],mau:'cam'},{diem:[[4,4]],chu:['mean','TB'],mau:'cam'}]},'Each axis counts seats in one room. Move the mean to the origin.','Mỗi trục đếm ghế một phòng. Dời trung bình về gốc.'),
    p("Day one becomes (−2, −2) and day two becomes (2, 2). The remaining days turn into (−1, 1) and (1, −1). A minus sign just means fewer seats than usual. Subtracting each column’s mean lets us look at fluctuations around a typical day without the baseline of four seats in both rooms pulling the measuring direction towards itself.",
      "Ngày đầu thành (−2, −2), ngày kế thành (2, 2). Hai ngày còn lại lần lượt thành (−1, 1) và (1, −1). Dấu âm chỉ là ít hơn thường lệ. Trừ trung bình từng cột như vậy giúp ta nhìn vào biến động quanh mức thường ngày, không để con số bốn của cả hai phòng kéo hướng đo về phía nó."),
    h("Cast the four days onto a ruler",
      "Thả bóng bốn ngày xuống một thước"),
    p("Picture four beads on paper and a ruler through the origin. Drop a perpendicular from each bead onto the ruler and call the place it lands the bead’s projection. Turn the ruler along the rising diagonal and watch where the two beads on the opposite diagonal cast their shadows.",
      "Hình dung bốn hạt cườm trên giấy và một chiếc thước qua gốc. Từ mỗi hạt kẻ đường vuông góc tới thước, điểm chạm là hình chiếu của hạt. Xoay thước theo đường chéo đi lên, rồi để ý hai hạt ở đường chéo kia cùng đổ bóng vào đâu."),
    hinh({x:[-3,3],y:[-3,3],vuong:true,ve:[{doan:[[-3,-3],[3,3]]},{doan:[[-1,1],[1,-1]],net:'dut',mau:'cam'},{diem:[[-2,-2],[2,2],[-1,1],[1,-1]]},{diem:[[0,0]],mau:'cam',chu:'0'}]},'Two days cast the same shadow. The other two stay where they are.','Hai ngày chung bóng ở gốc. Hai ngày kia giữ nguyên vị trí.'),
    p("Both middle shadows land at zero. The outer ones sit the square root of eight away from the origin because each is two squares across and two up or down. The sum of squared distances is sixteen, compared with just four on the opposite diagonal. <strong>Principal component analysis</strong>, or PCA, looks for the unit ruler that spreads the shadows out most by this measure.",
      "Hai bóng giữa cùng bằng không. Hai bóng ngoài cách gốc căn tám vì đi ngang hai và đứng hai. Tổng bình phương các khoảng cách là 16, trong khi xoay sang đường chéo kia chỉ được 4. <strong>PCA</strong>, tức phân tích thành phần chính, tìm thước đơn vị cho bóng trải rộng nhất theo cách đo này."),
    p("Could some other angle do even better? To avoid trying every angle, record how the rooms tend to move together. Multiply their deviations day by day to get 4, 4, −1 and −1, for a total of six. Divide by three, the number of days less one under the sample variance convention, and the result of two is the sample <strong>covariance</strong>.",
      "Có chắc chẳng còn góc nào tốt hơn? Để khỏi thử từng góc, ta ghi lại hai phòng thường thay đổi cùng nhau ra sao. Nhân từng cặp độ lệch được 4, 4, −1, −1, cộng thành 6. Chia cho ba, tức số ngày bớt một theo quy ước phương sai mẫu, được 2 gọi là <strong>hiệp phương sai</strong> mẫu."),
    p("For A alone, multiply each deviation by itself and you get 4, 4, 1 and 1. Divide the total by three and its variance is 10/3, a measure of spread around the mean. Room B gives the same result. Look at the two entries off the diagonal below, the very same products even when we swap rooms.",
      "Với riêng phòng A, nhân độ lệch với chính nó được 4, 4, 1, 1. Chia tổng cho ba ta có phương sai 10/3, con số đo mức phân tán quanh trung bình. Phòng B cũng thế. Nhìn hai ô ngoài đường chéo trong bảng, cùng một phép nhân dù đổi thứ tự hai phòng."),
    bang(['','A','B'],['A','10/3','<strong>2</strong>'],['B','<strong>2</strong>','10/3']),
    p("Call the centred data X, with a day in each row, and let n count the days. Our new table is C = XᵀX/(n − 1). Transpose X and multiply by X to add up products across days, then divide by one less than the day count. Applying C to (1, 1) gives row sums of 16/3, while taking differences gives a multiplier of 4/3 along (1, −1).",
      "Gọi bảng đã dời gốc là X, mỗi hàng một ngày, và n là số ngày. Bảng vừa lập là C = XᵀX/(n − 1), đọc là đổi hàng cột của X rồi nhân với X để cộng các tích theo ngày, cuối cùng chia cho số ngày bớt một. Nhân C với (1, 1) thấy mỗi hàng cộng thành 16/3, còn lấy hiệu được 4/3 theo hướng (1, −1)."),
    h("Why choose the largest eigenvalue?",
      "Vì sao lấy trị riêng lớn nhất?"),
    p("These two numbers are exactly the variances of the shadows along the two diagonal unit rulers. Suppose another ruler points 0.8 along the first and 0.6 along the second, with squares 0.64 and 0.36 adding to one. Its variance is 0.64 times the larger value plus 0.36 times the smaller because the cross products sum to zero in the eigenvector coordinates. That weighted average can’t beat the larger number.",
      "Hai số này đúng bằng phương sai của bóng trên hai thước đơn vị chéo. Nếu thước mới nằm giữa, chẳng hạn đi 0,8 theo thước đầu và 0,6 theo thước sau, bình phương hai phần là 0,64 và 0,36 cộng vừa một. Phương sai mới là 0,64 lần số lớn cộng 0,36 lần số nhỏ vì phần tích chéo cộng lại bằng không trên hai trục riêng. Trung bình có trọng số ấy không vượt số lớn được."),
    p("The same argument works with more rooms. Divide the largest eigenvalue by the sum of all eigenvalues to get the first <strong>explained variance ratio</strong>, here sixteen out of twenty, or 80%. Compare the two bars and decide how many directions a 90% target would take.",
      "Điều này vẫn đúng khi có thêm phòng. Lấy trị riêng lớn nhất chia tổng các trị riêng thì biết <strong>tỉ lệ phương sai giải thích</strong>, ở đây là 16 trên 20, tức 80%. Nhìn hai cột dưới và thử đoán ngưỡng 90% đòi mấy hướng."),
    hinh({x:[0,3],y:[0,100],ve:[{cot:[[1,80],[2,20]],be:0.55},{doan:[[0,90],[3,90]],net:'dut',mau:'cam'}]},'Percentage per direction in descending order. The dashed line marks 90%.','Phần trăm từng hướng theo thứ tự giảm dần. Nét đứt đánh dấu 90%.'),
    p("It takes both because the first bar alone falls ten percentage points short. One may be enough for a summary, while an imbalance alarm needs the smaller direction. This fraction says nothing directly about prediction accuracy.",
      "Phải giữ cả hai vì một mình cột đầu còn thiếu mười điểm phần trăm. Nếu chỉ cần bản tóm tắt thì một có thể đủ, còn cảnh báo phòng lệch lại cần hướng nhỏ. Tỉ lệ này không đo độ chính xác của dự báo."),
    chay(`import numpy as np
from sklearn.decomposition import PCA
D = np.array([[2., 2.], [6., 6.], [3., 5.], [5., 3.]])
m = D.mean(axis=0)
X = D - m
d, Q = np.linalg.eigh(X.T @ X / (len(X) - 1))
v = Q[:, -1]
R = (X @ v)[:, None] * v + m
model = PCA(n_components=1, svd_solver="full")
scores = model.fit_transform(D)
print((d[::-1] / d.sum()).round(3))
print(model.explained_variance_ratio_.round(3))
print(np.allclose(R, model.inverse_transform(scores)))`, `[0.8 0.2]
[0.8]
True`, 'python'),
    p("The mean line averages down the days. Since eigh sorts upwards, we take its last column, multiply each row of X by it to measure the shadow, then multiply back and restore the mean to recover seats. The slice [:, None] turns the four scores into a column so each score multiplies both components of the ruler. The last comparison checks the reconstruction against scikit-learn PCA, so opposite ruler signs won’t cause a false alarm.",
      "Dòng mean tính dọc các ngày. eigh xếp tăng nên ta lấy cột cuối, nhân từng hàng X với cột ấy để đo bóng rồi nhân ngược và cộng trung bình để trả về ghế. Cú pháp [:, None] biến dãy bốn bóng thành một cột để mỗi bóng nhân với cả hai thành phần của thước. Phép so cuối đối chiếu ảnh dựng lại với PCA của scikit-learn nên không vướng hai thước ngược dấu."),
    p("There’s a shortcut through the SVD of X itself. Multiplying its transpose by X cancels the two output coordinate changes, leaving the input rulers and squared stretch factors. So the rows of Vh give the principal directions and each squared singular value divided by n − 1 gives the corresponding variance. This route avoids forming a large square table when you have lots of columns.",
      "Có thể đi thẳng từ SVD của X. Lấy X chuyển vị nhân X thì hai lần đổi thước đầu ra triệt tiêu, còn thước đầu vào và các độ dài đã bình phương. Vì vậy các hàng Vh là các hướng chính, bình phương mỗi giá trị suy biến chia cho n − 1 cho phương sai tương ứng. Cách này tránh phải lập bảng vuông lớn khi số cột rất nhiều."),
    loi("Scikit-learn PCA subtracts the mean but doesn’t divide by standard deviations. Converting a column from hours to minutes can let it dominate another column. If equal scales make sense, learn both the scaling and the projection on training records and reuse them unchanged on future days.",
      "PCA của scikit-learn tự trừ trung bình nhưng không tự chia độ lệch chuẩn. Đổi một cột từ giờ sang phút có thể làm nó lấn át cột kia. Nếu cần đưa về cùng thang, hãy học cả thang đo lẫn hướng chiếu từ tập huấn luyện rồi dùng nguyên cho ngày mới."),
    h("A check before the chart goes live",
      "Một phép thử trước khi đưa lên màn hình"),
    p("Suppose the dashboard receives just one row each morning. If the processing step averages that incoming batch and subtracts its own mean, the only row will always turn into two zeros. The flat line looks exactly like a wonderfully uneventful week. Replay the day with six seats in each room and its shadow should sit the square root of eight away from zero, just as it did when the ruler was fitted.",
      "Giả sử mỗi sáng bảng điều khiển chỉ nhận đúng một hàng. Nếu đoạn xử lý lấy trung bình của chính hàng vừa tới rồi trừ đi, lúc nào cũng còn hai số không. Đường biểu diễn phẳng lì trông hệt một tuần yên ả. Thử phát lại ngày sáu ghế mỗi phòng, ta phải thấy bóng cách gốc căn tám như lúc học thước."),
    p("That’s why the saved ruler should travel with both means and the ordered room names. In this symmetric example swapping the room order would still pass a test of the common total. Include an unbalanced day and check which room gets labelled as the busier one to catch that mistake.",
      "Vì thế khi lưu thước cũng cần lưu hai số trung bình và thứ tự tên phòng. Trong ví dụ đối xứng này đảo thứ tự phòng vẫn qua được phép thử tổng chung. Kiểm thêm một ngày lệch và xem phòng nào được ghi là đông hơn mới bắt được lỗi."),
  ],
  phut: 30, may: true,
  viec: [
    ["Check both variances using SVD and then try the day (7, 1). Draw its shadow and recover both counts with just one direction.","Đối chiếu hai phương sai bằng SVD rồi thử ngày (7, 1). Vẽ bóng và tính lại số ghế hai phòng nếu chỉ giữ một hướng."],
    ["Compare with (4, 4) using the sum of squared reconstruction errors. Suggest one extra display for the person on duty.","So với ngày (4, 4) bằng tổng bình phương sai số dựng lại. Viết một câu đề nghị nên hiển thị thêm gì cho người trực."],
  ],
  giai: [
    p("After subtracting four, the pair (3, −3) is perpendicular to the first ruler so its shadow is zero. Both reconstructions are (4, 4), yet the new day is off by three seats in opposite directions.",
      "Sau khi trừ bốn, cặp (3, −3) vuông góc thước đầu nên bóng về gốc. Cả hai ngày dựng lại đều thành (4, 4), nhưng ngày mới mất ba ghế mỗi bên theo hai chiều ngược nhau."),
    chay(`import numpy as np
X = np.array([[-2., -2.], [2., 2.], [-1., 1.], [1., -1.]])
_, s, Vh = np.linalg.svd(X, full_matrices=False)
print((s**2 / 3).round(4))
for day in np.array([[7., 1.], [4., 4.]]):
    r = ((day - 4) @ Vh[0]) * Vh[0] + 4
    print(r.round(3), round(np.sum((day - r)**2), 3))`, `[5.3333 1.3333]
[4. 4.] 18.0
[4. 4.] 0.0`, 'python'),
    p("Twice nine gives eighteen. Displaying reconstruction error next to the summary line tells the dispatcher when to open the detailed view even if the summary looks ordinary.",
      "Hai lần chín thành 18. Đặt sai số dựng lại cạnh đường tổng hợp sẽ báo người trực mở bảng chi tiết dù điểm trên đường ấy vẫn bình thường."),
  ],
  tuKiem: [
    [["Why divide by three?","Vì sao chia ba?"],["We have four days and use the sample convention. Dividing everything by four would change variances but preserve their ratios.","Có bốn ngày và ta dùng quy ước mẫu. Chia bốn đồng loạt sẽ đổi phương sai nhưng giữ nguyên tỉ lệ."]],
    [["Where is the first direction in Vh?","Hướng đầu nằm ở đâu trong Vh?"],["It’s in the first row because SVD sorts downwards. With eigh we need the last column instead.","Nó ở hàng đầu do SVD sắp giảm. Với eigh lại phải lấy cột cuối."]],
    [["Does a negative score mean negative bookings?","Bóng âm nghĩa là đặt âm ghế?"],["A score is a signed displacement. Reverse the ruler and the sign flips without changing any seat counts.","Bóng đo độ lệch có hướng. Đảo thước thì bóng đổi dấu mà số ghế không đổi."]],
    [["What if every day looks identical?","Nếu ngày nào cũng giống nhau?"],["Every centred entry is zero. The ratio is undefined because total variance is zero too.","Trừ trung bình xong mọi ô bằng không. Tỉ lệ không xác định vì tổng phương sai cũng bằng không."]],
  ],
  phongVan: [
    [["How do you pick a component count?","Em chọn số thành phần thế nào?"],["“I’d inspect cumulative variance and test on held-out days. If imbalance detection matters I’d evaluate those shifts separately.”","“Em nhìn phương sai tích luỹ rồi thử trên những ngày để riêng. Nếu nhiệm vụ là phát hiện lệch phòng em kiểm riêng các ca ấy.”"]],
    [["Should opposite PCA scores worry us?","Hai bản PCA cho điểm ngược dấu có sao không?"],["“I’d check the means and reconstruct the same day. If both the ruler and the scores flip, the result stays the same.”","“Em kiểm trung bình và thử dựng lại cùng ngày. Nếu thước và điểm cùng đảo thì kết quả trả về vẫn như cũ.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-4-5-chuan-ma-tran", "4.5 — Matrix norms, condition number and numerical stability", "4.5 — Chuẩn ma trận, số điều kiện và độ ổn định số"),
  lien: [link("machine-learning", "ml-9-3-pca", "9.3 — PCA for dimensionality reduction", "9.3 — PCA để giảm chiều dữ liệu")],
});
