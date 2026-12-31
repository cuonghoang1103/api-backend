import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["There’s room for one more line on the LabFlow dashboard, but each day brings two seat counts, one for each room. Their sum would show busy days and their difference would show an imbalance. We’ll ask four days of records which view preserves more variation and then see whether an unusual day could slip through.","Bảng theo dõi LabFlow chỉ còn chỗ cho một đường biểu diễn, trong khi mỗi ngày có hai số ghế đã đặt ở hai phòng. Cộng lại thì thấy ngày đông, lấy hiệu thì thấy ngày lệch phòng. Ta sẽ để chính 4 ngày đã qua cho biết cách nhìn nào giữ được nhiều biến động hơn, rồi thử xem 1 ngày lạ có lọt mất không."],
  noiDung: [
    h("Put the origin at a typical day",
      "Dời gốc về 1 ngày điển hình"),
    p("The four pairs of counts are (2, 2), (6, 6), (3, 5) and (5, 3). Each room accounts for 16 seats over four days, giving an average of 4. Find the mark between the four points and imagine lifting the sheet, sliding it four squares to the left and four squares down.",
      "4 cặp số ghế là (2, 2), (6, 6), (3, 5) và (5, 3). Mỗi phòng nhận tổng cộng 16 ghế trong 4 ngày nên trung bình là 4. Nhìn dấu ở giữa 4 điểm, thử tưởng tượng nhấc cả tờ giấy lên, kéo trái 4 ô rồi kéo xuống 4 ô."),
    hinh({x:[0,8],y:[0,8],vuong:true,ve:[{diem:[[2,2],[6,6],[3,5],[5,3]]},{mui:[[4,4],[0,0]],mau:'cam'},{diem:[[4,4]],chu:['mean','TB'],mau:'cam'}]},'Each axis counts seats in one room. Move the mean to the origin.','Mỗi trục đếm ghế một phòng. Dời trung bình về gốc.'),
    p("Day one becomes (−2, −2) and day two becomes (2, 2). The remaining days turn into (−1, 1) and (1, −1). A minus sign just means fewer seats than usual. Subtracting each column’s mean lets us look at fluctuations around a typical day without the baseline of 4 seats in both rooms pulling the measuring direction towards itself.",
      "Ngày đầu thành (−2, −2), ngày kế thành (2, 2). 2 ngày còn lại lần lượt thành (−1, 1) và (1, −1). Dấu âm chỉ là ít hơn thường lệ. Trừ trung bình từng cột như vậy giúp ta nhìn vào biến động quanh mức thường ngày, không để con số 4 của cả hai phòng kéo hướng đo về phía nó."),
    h("Cast the four days onto a ruler",
      "Thả bóng 4 ngày xuống một thước"),
    p("Picture four beads on paper and a ruler through the origin. Drop a perpendicular from each bead onto the ruler and call the place it lands the bead’s projection. Turn the ruler along the rising diagonal and watch where the two beads on the opposite diagonal cast their shadows.",
      "Hình dung 4 hạt cườm trên giấy và một chiếc thước qua gốc. Từ mỗi hạt kẻ đường vuông góc tới thước, điểm chạm là hình chiếu của hạt. Xoay thước theo đường chéo đi lên, rồi để ý 2 hạt ở đường chéo kia cùng đổ bóng vào đâu."),
    hinh({x:[-3,3],y:[-3,3],vuong:true,ve:[{doan:[[-3,-3],[3,3]]},{doan:[[-1,1],[1,-1]],net:'dut',mau:'cam'},{diem:[[-2,-2],[2,2],[-1,1],[1,-1]]},{diem:[[0,0]],mau:'cam',chu:'0'}]},'Two days cast the same shadow. The other two stay where they are.','2 ngày chung bóng ở gốc. 2 ngày kia giữ nguyên vị trí.'),
    p("The two imbalanced days both project to 0. The other two sit √8 from the origin because each room differs from its mean by 2 seats. Their squared distances sum to 8 + 8 = 16. Turning to the other diagonal gives just 4. When LabFlow has room for one line, <strong>principal component analysis</strong>, or PCA, finds a unit ruler that spreads the projections out as far as possible by this measure.",
      "2 ngày lệch phòng cùng đổ bóng về 0. 2 ngày còn lại cách gốc √8 vì mỗi ngày lệch 2 ghế ở cả hai phòng, nên tổng bình phương khoảng cách là 8 + 8 = 16. Xoay sang đường chéo kia thì chỉ được 4. Khi LabFlow chỉ còn chỗ cho một đường biểu diễn, <strong>PCA</strong> hay phân tích thành phần chính giúp tìm thước dài một đơn vị sao cho bóng trải rộng nhất theo cách đo này."),
    p("Could some other angle do even better? To avoid trying every angle, record how the rooms tend to move together. Multiply their deviations day by day to get 4, 4, −1 and −1, for a total of 6. Divide by 3, the number of days less one under the sample variance convention, and the result of 2 is the sample <strong>covariance</strong>.",
      "Có chắc chẳng còn góc nào tốt hơn? Để khỏi thử từng góc, ta ghi lại hai phòng thường thay đổi cùng nhau ra sao. Nhân từng cặp độ lệch được 4, 4, −1, −1, cộng thành 6. Chia cho 3, tức số ngày bớt 1 theo quy ước phương sai mẫu, được 2 gọi là <strong>hiệp phương sai</strong> mẫu."),
    p("For room A alone, multiplying each day’s deviation by itself gives 4, 4, 1, 1. Dividing the sum by 3 gives a variance of 10/3, a measure of how widely bookings fluctuate around the mean. B has the same variance. The off-diagonal entries match because multiplying A by B gives the same result as multiplying B by A.",
      "Nếu chỉ nhìn phòng A thì độ lệch từng ngày nhân với chính nó cho 4, 4, 1, 1. Chia tổng cho 3 được phương sai 10/3, cho biết số ghế dao động quanh trung bình mạnh đến đâu. Phòng B cũng có phương sai ấy. Hai ô ngoài đường chéo bằng nhau vì A nhân B hay B nhân A đều ra cùng một số."),
    bang(['','A','B'],['A','10/3','<strong>2</strong>'],['B','<strong>2</strong>','10/3']),
    p("Call the centred data X, with a day in each row, and let n count the days. Our new table is C = XᵀX/(n − 1). Transpose X and multiply by X to add up products across days, then divide by one less than the day count. Applying C to (1, 1) gives row sums of 16/3, while taking differences gives a multiplier of 4/3 along (1, −1).",
      "Gọi bảng đã dời gốc là X, mỗi hàng 1 ngày, và n là số ngày. Bảng vừa lập là C = XᵀX/(n − 1), đọc là đổi hàng cột của X rồi nhân với X để cộng các tích theo ngày, cuối cùng chia cho số ngày bớt 1. Nhân C với (1, 1) thấy mỗi hàng cộng thành 16/3, còn lấy hiệu được 4/3 theo hướng (1, −1)."),
    h("Why choose the largest eigenvalue?",
      "Vì sao lấy trị riêng lớn nhất?"),
    p("Why do 16/3 and 4/3 help us choose? They are the variances of the projections onto the two diagonal unit rulers. A third ruler going 0.8 along the first and 0.6 along the second has squared components 0.64 and 0.36, adding to 1. Each day has a nonzero projection on only one diagonal, so the cross terms vanish, leaving 0.64·(16/3) + 0.36·(4/3). No way of sharing a total weight of 1 between those variances can exceed 16/3.",
      "Vì sao 16/3 và 4/3 lại giúp chọn hướng? Đó là phương sai của bóng trên hai thước chéo dài 1. Nếu thước mới đi 0,8 theo thước đầu và 0,6 theo thước sau thì bình phương hai phần là 0,64 và 0,36, cộng vừa 1. Vì mỗi ngày chỉ có bóng khác 0 trên một trong hai thước, phần tích chéo biến mất, để lại 0,64·(16/3) + 0,36·(4/3). Dù xoay thế nào, cách chia tổng trọng số 1 giữa hai số ấy cũng không thể vượt 16/3."),
    p("The same argument works with more rooms. Divide the largest eigenvalue by the sum of all eigenvalues to get the first <strong>explained variance ratio</strong>, here 16 out of 20, or 80%. Compare the two bars and decide how many directions a 90% target would take.",
      "Điều này vẫn đúng khi có thêm phòng. Lấy trị riêng lớn nhất chia tổng các trị riêng thì biết <strong>tỉ lệ phương sai giải thích</strong>, ở đây là 16 trên 20, tức 80%. Nhìn hai cột dưới và thử đoán ngưỡng 90% đòi mấy hướng."),
    hinh({x:[0,3],y:[0,100],tenX:[[1,['Together','Cùng tăng']],[2,['Difference','Chênh lệch']]],ve:[{cot:[[1,80],[2,20]],be:0.55},{doan:[[0,90],[3,90]],net:'dut',mau:'cam'}]},'Percentage per direction in descending order. The dashed line marks 90%.','Phần trăm từng hướng theo thứ tự giảm dần. Nét đứt đánh dấu 90%.'),
    p("It takes both because the first bar alone falls 10 percentage points short. One may be enough for a summary, while an imbalance alarm needs the smaller direction. To see whether forecasts improve, we need to test them on days left out of the fit.",
      "Phải giữ cả hai vì riêng cột đầu còn thiếu 10 điểm phần trăm. Nếu chỉ cần bản tóm tắt thì 1 có thể đủ, còn cảnh báo phòng lệch lại cần hướng nhỏ. Muốn biết dự báo có chính xác hơn không, ta phải thử trên những ngày chưa dùng để học thước."),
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
    p("D stores one day per row. The mean line finds each room’s average m so D − m centres the table X. The call to eigh splits the covariance matrix into eigenvalues d and directions Q in ascending order, so v takes the last column. In R, X @ v measures each day’s projection, [:, None] turns the four scores into a column for multiplication by v, and adding m restores seat counts.",
      "D ghi từng ngày trên một hàng. Dòng mean tính trung bình m theo từng phòng để D − m đưa cả bảng X về quanh gốc. Hàm eigh tách bảng hiệp phương sai thành trị riêng d và các hướng Q, xếp tăng dần nên v lấy cột cuối. Trong R, X @ v đo bóng từng ngày, [:, None] dựng 4 bóng thành cột để nhân lại với v, rồi cộng m để trả về số ghế."),
    p("Next the model learns one direction from D and returns the projection scores. The first print reverses d to put the largest value first and divides by the total. The second reports only the retained fraction. Comparing R with inverse_transform avoids a false alarm if the two implementations choose opposite signs.",
      "Sau đó model học đúng một hướng từ D và trả về scores, tức vị trí các bóng. Dòng in đầu đảo d để số lớn nhất đứng trước rồi chia cho tổng, còn dòng thứ hai chỉ in tỉ lệ của hướng đã giữ. So R với kết quả inverse_transform sẽ tránh báo lỗi oan khi hai bản chọn thước ngược chiều nhau."),
    p("There’s a shortcut through the SVD of X itself. Multiplying its transpose by X cancels the two output coordinate changes, leaving the input rulers and squared stretch factors. So the rows of Vh give the principal directions and each squared singular value divided by n − 1 gives the corresponding variance. This route avoids forming a large square table when you have lots of columns.",
      "Có thể đi thẳng từ SVD của X. Lấy X chuyển vị nhân X thì hai lần đổi thước đầu ra triệt tiêu, còn thước đầu vào và các độ dài đã bình phương. Vì vậy các hàng Vh là các hướng chính, bình phương mỗi giá trị suy biến chia cho n − 1 cho phương sai tương ứng. Cách này tránh phải lập bảng vuông lớn khi số cột rất nhiều."),
    loi("Scikit-learn PCA subtracts the mean but doesn’t divide by standard deviations. Converting a column from hours to minutes can let it dominate another column. If equal scales make sense, learn both the scaling and the projection on training records and reuse them unchanged on future days.",
      "PCA của scikit-learn tự trừ trung bình nhưng không tự chia cho độ lệch chuẩn, tức căn bậc hai của phương sai. Đổi một cột từ giờ sang phút có thể làm nó lấn át cột kia. Nếu muốn mỗi phòng có cùng mức dao động trước khi chiếu, hãy học cả thang đo lẫn hướng chiếu từ tập huấn luyện rồi dùng nguyên cho ngày mới."),
    h("A check before the chart goes live",
      "Một phép thử trước khi đưa lên màn hình"),
    p("Suppose the dashboard receives just one row each morning. If the processing step averages that incoming batch and subtracts its own mean, the only row will always turn into two zeros. The flat line looks exactly like a wonderfully uneventful week. Replay the day with six seats in each room and its shadow should sit the √8 away from 0, just as it did when the ruler was fitted.",
      "Giả sử mỗi sáng bảng điều khiển chỉ nhận đúng một hàng. Nếu đoạn xử lý lấy trung bình của chính hàng vừa tới rồi trừ đi, lúc nào cũng còn hai số 0. Đường biểu diễn phẳng lì trông hệt 1 tuần yên ả. Thử phát lại ngày 6 ghế mỗi phòng, ta phải thấy bóng cách gốc √8 như lúc học thước."),
    p("That’s why the saved ruler should travel with both means and the ordered room names. In this symmetric example swapping the room order would still pass a test of the common total. Include an unbalanced day and check which room gets labelled as the busier one to catch that mistake.",
      "Vì thế khi lưu thước cũng cần lưu hai số trung bình và thứ tự tên phòng. Trong ví dụ đối xứng này đảo thứ tự phòng vẫn qua được phép thử tổng chung. Kiểm thêm 1 ngày lệch và xem phòng nào được ghi là đông hơn mới bắt được lỗi."),
  ],
  phut: 30, may: true,
  viec: [
    ["Check both variances using SVD and then try the day (7, 1). Draw its shadow and recover both counts with just one direction.","Đối chiếu 2 phương sai bằng SVD rồi thử ngày (7, 1). Vẽ bóng và tính lại số ghế hai phòng nếu chỉ giữ một hướng."],
    ["Compare with (4, 4) using the sum of squared reconstruction errors. Suggest one extra display for the person on duty.","So với ngày (4, 4) bằng tổng bình phương sai số dựng lại. Viết một câu đề nghị nên hiển thị thêm gì cho người trực."],
  ],
  giai: [
    p("After subtracting 4, the pair (3, −3) is perpendicular to the first ruler so its shadow is 0. Both reconstructions are (4, 4), yet the new day is off by three seats in opposite directions.",
      "Sau khi trừ 4, cặp (3, −3) vuông góc thước đầu nên bóng về gốc. Cả hai ngày dựng lại đều thành (4, 4), nhưng ngày mới mất 3 ghế mỗi bên theo hai chiều ngược nhau."),
    chay(`import numpy as np
X = np.array([[-2., -2.], [2., 2.], [-1., 1.], [1., -1.]])
_, s, Vh = np.linalg.svd(X, full_matrices=False)
print((s**2 / 3).round(4))
for day in np.array([[7., 1.], [4., 4.]]):
    r = ((day - 4) @ Vh[0]) * Vh[0] + 4
    print(r.round(3), round(np.sum((day - r)**2), 3))`, `[5.3333 1.3333]
[4. 4.] 18.0
[4. 4.] 0.0`, 'python'),
    p("The svd line extracts lengths s and rulers Vh from the centred table. Squaring s and dividing by 3 gives the two variances. The loop subtracts 4 from each day and projects it onto the first row of Vh. After reconstruction we sum the squared errors for both rooms, so a miss of 3 seats each way costs 9 + 9 = 18. Showing this number beside the summary tells the dispatcher when to open the detailed view.",
      "Dòng svd lấy độ dài s và thước Vh từ bảng đã trừ trung bình. Bình phương s rồi chia 3 cho ta 2 phương sai, còn vòng lặp lấy từng ngày trừ 4 rồi chiếu lên hàng đầu của Vh. Sau khi dựng lại, mã cộng bình phương sai số 2 phòng, nên ngày lệch 3 ghế mỗi bên cho 9 + 9 = 18. Hiển thị số này bên cạnh đường tổng hợp giúp người trực biết khi nào cần mở bảng chi tiết."),
  ],
  tuKiem: [
    [["Why divide by 3?","Vì sao chia 3?"],["We have four days and use the sample convention. Dividing everything by 4 would change variances but preserve their ratios.","Có 4 ngày và ta dùng quy ước mẫu. Chia 4 đồng loạt sẽ đổi phương sai nhưng giữ nguyên tỉ lệ."]],
    [["Where is the first direction in Vh?","Hướng đầu nằm ở đâu trong Vh?"],["It’s in the first row because SVD sorts downwards. With eigh we need the last column instead.","Nó ở hàng đầu do SVD sắp giảm. Với eigh lại phải lấy cột cuối."]],
    [["Does a negative score mean negative bookings?","Bóng âm nghĩa là đặt âm ghế?"],["A score is a signed displacement. Reverse the ruler and the sign flips without changing any seat counts.","Bóng đo độ lệch có hướng. Đảo thước thì bóng đổi dấu mà số ghế không đổi."]],
    [["What if every day looks identical?","Nếu ngày nào cũng giống nhau?"],["Every centred entry is 0. The ratio is undefined because total variance is 0 too.","Trừ trung bình xong mọi ô bằng 0. Tỉ lệ không xác định vì tổng phương sai cũng bằng 0."]],
  ],
  phongVan: [
    [["How do you pick a component count?","Em chọn số thành phần thế nào?"],["“I’d inspect cumulative variance and test on held-out days. If imbalance detection matters I’d evaluate those shifts separately.”","“Em nhìn phương sai tích luỹ rồi thử trên những ngày để riêng. Nếu nhiệm vụ là phát hiện lệch phòng em kiểm riêng các ca ấy.”"]],
    [["Should opposite PCA scores worry us?","Hai bản PCA cho điểm ngược dấu có sao không?"],["“I’d check the means and reconstruct the same day. If both the ruler and the scores flip, the result stays the same.”","“Em kiểm trung bình và thử dựng lại cùng ngày. Nếu thước và điểm cùng đảo thì kết quả trả về vẫn như cũ.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-4-5-chuan-ma-tran", "4.5 — Matrix norms, condition number and numerical stability", "4.5 — Chuẩn ma trận, số điều kiện và độ ổn định số"),
  lien: [link("machine-learning", "ml-9-3-pca", "9.3 — PCA for dimensionality reduction", "9.3 — PCA để giảm chiều dữ liệu")],
});
