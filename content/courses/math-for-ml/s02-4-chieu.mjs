import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export const lesson9 = bai({
  may: true, phut: 30,
  lead: ["LabFlow needs three extra hours of morning support and four in the afternoon. A relief worker can cover both shifts for the same length of time and accepts half hours. Should we book three hours, four or something in between? We’ll find the closest plan by casting a shadow onto a line.","LabFlow cần thêm ba giờ hỗ trợ buổi sáng và bốn giờ buổi chiều. Người trực thay chỉ nhận hai ca dài bằng nhau, nhưng nhận được cả nửa giờ. Nên nhờ ba giờ, bốn giờ hay một số ở giữa? Ta sẽ tìm phương án sai ít nhất bằng cách thả một cái bóng lên đường thẳng."],
  noiDung: [
    h("From sunlight to a roster","Từ mặt trời đến lịch trực"),
    p("Hold a pencil above a desk with light shining straight down from overhead. Tilt the pencil outward and the shadow of its tip follows directly underneath. Light coming in at a slant would move the shadow elsewhere. For an orthogonal projection we want the rays to meet the surface at right angles.","Cắm cây bút trên bàn dưới ngọn đèn rọi thẳng từ trên xuống. Đầu bút nghiêng ra ngoài thì bóng của nó cũng đi theo, luôn nằm ngay bên dưới. Nếu đèn chiếu xiên thì bóng dài ra, nên khi nói tới phép chiếu vuông góc ta cần nhớ hướng rọi thật thẳng với mặt bàn."),
    p("Back on the shift chart every permitted plan has equal entries. Three and three is one point on the diagonal and four and four is another. Our target q at (3, 4) sits above it. Imagine turning the paper until that diagonal becomes the desk and look for the short drop from q to the line.","Trở lại tờ giấy chia ca, mọi lịch nhận được đều có hai số bằng nhau. Ba và ba là một điểm trên đường chéo, bốn và bốn là điểm khác. Chấm q ở (3, 4) nằm phía trên. Lần này hãy tưởng tượng xoay tờ giấy để đường chéo làm mặt bàn rồi nhìn đoạn ngắn từ q xuống đó."),
    hinh({ truc: ["Morning (h)","Giờ sáng","Afternoon (h)","Giờ chiều"], x: [2,5], y: [2,5], vuong: true, ve: [{doan:[[2,2],[5,5]]},{diem:[[3,3],[4,4]]},{mui:[[3.5,3.5],[3,4]],chu:'q',mau:'cam'},{diem:[[3.5,3.5]],chu:'p',lech:[12,10]}] }, "The foot p between three and four hours", "Chân p giữa hai lịch ba và bốn giờ"),
    p("The foot p lies halfway between the plans at three and a half hours each. Going from p to q takes half a square left and half up. The diagonal goes one square right and one up. The dot product of those steps is minus a half plus a half, exactly zero.","Điểm chạm p ở giữa hai lịch, mỗi ca ba giờ rưỡi. Từ p đi tới q phải lùi nửa ô ngang và lên nửa ô dọc. Đường chéo lại đi sang phải một ô và lên một ô. Tích vô hướng của hai bước là âm một nửa cộng một nửa, vừa tròn không."),
    p("Two nonzero vectors with zero dot product meet at right angles. We call them <strong>orthogonal</strong> because the cosine of a right angle is zero. The point p is the projection of q onto the chosen line. The arrow from p to q is the residual, the part of demand our plan failed to represent.","Hai vector khác không có tích vô hướng bằng không thì vuông góc, còn gọi là <strong>trực giao</strong>, vì cosin của góc vuông bằng không. Điểm p là hình chiếu của q lên đường đã chọn. Mũi tên từ p đến q gọi là phần dư, tức phần nhu cầu lịch ấy chưa diễn tả được."),
    h("Closest by which measure?","Gần nhất theo cách đo nào?"),
    p("At three hours each the morning fits but the afternoon lacks one hour, so the sum of squared errors is one. At four the morning has an extra hour and the sum is still one. Halfway between, each half hour error contributes a quarter when squared. Together they cost just a half.","Chọn ba giờ mỗi ca thì sáng vừa đủ, chiều thiếu một, tổng bình phương sai lệch là một. Chọn bốn thì đổi sang thừa một buổi sáng và tổng vẫn một. Ở giữa, mỗi sai lệch nửa giờ chỉ góp một phần tư sau khi bình phương, cả hai góp một nửa."),
    p("Could an untried setting do better? Pick another point on the line, say h at two hours per shift. Inspect the triangle with corners h, p and q, paying attention to the angle at p. The direct trip from h to q is its longest side.","Có cách nào tốt hơn mà ta chưa thử không? Chọn một điểm khác trên đường, chẳng hạn h ứng với hai giờ mỗi ca. Nhìn tam giác tạo bởi h, p và q, chú ý góc ở p. Đoạn phải đi từ h đến q đóng vai trò cạnh dài nhất."),
    hinh({ truc: ["Morning (h)","Giờ sáng","Afternoon (h)","Giờ chiều"], x: [1,5], y: [1,5], vuong: true, ve: [{gay:[[2,2],[3.5,3.5],[3,4],[2,2]]},{diem:[[2,2]],chu:'h',lech:[-12,10]},{diem:[[3.5,3.5]],chu:'p',lech:[14,4]},{diem:[[3,4]],chu:'q'}] }, "The triangle h p q has a right angle at p", "Tam giác h p q vuông tại p"),
    p("From h to p we move one and a half along each axis, so the squared length is 4.5. Add the half from p to q and we get five, exactly one squared plus two squared on the direct route from h to q. Moving h anywhere along the line can only add a nonnegative square to the cost at p.","Từ h đến p đi thêm một giờ rưỡi mỗi chiều, bình phương độ dài là 4,5. Cộng nửa đơn vị của đoạn từ p đến q thành năm, đúng bằng một bình phương cộng hai bình phương khi đi thẳng từ h tới q. Dời h đi đâu trên đường cũng chỉ cộng thêm một bình phương không âm vào phần đã có."),
    p("That’s the Pythagorean theorem applied to every competing plan. Projection minimizes L2 distance and also the sum of squares because taking a square root preserves order. If we add absolute errors instead, all three plans we tried between three and four miss by a total of one hour.","Đó là định lý Pythagore áp cho mọi lịch thay thế. Phép chiếu cho điểm gần nhất theo độ dài L2, cũng là nơi tổng bình phương nhỏ nhất vì lấy căn không đảo thứ tự. Còn nếu chỉ cộng giá trị tuyệt đối thì cả ba lịch từ ba đến bốn vừa thử đều lệch tổng cộng một giờ."),
    h("Finding the shadow on a different line","Tìm bóng khi đường đã nghiêng"),
    p("Another team gives two morning hours for every afternoon hour, so one unit a reads (2, 1). One unit leaves (1, 3) unmet, whose dot product with a is five. Two units give (4, 2), leaving (−1, 2) with zero dot product against a. Two units have reached the perpendicular foot.","Giả sử nhóm khác trực hai giờ sáng cho mỗi giờ chiều, nghĩa là một suất a ghi (2, 1). Một suất cho dự báo (2, 1), còn thiếu (1, 3), tích với a được năm. Thêm một suất nữa cho (4, 2), phần dư (−1, 2) có tích với a bằng không. Vậy lịch hai suất đã chạm chân vuông góc."),
    p("There’s a way to get the number of units without guessing. Score q against a and we get three times two plus four times one, or ten. Each unit scores four plus one against itself, or five. To leave a score of zero we need ten divided by five, exactly two units.","Có thể tính số suất mà không cần thử. Nhu cầu q chấm với a được ba nhân hai cộng bốn nhân một bằng mười. Mỗi suất a chấm với chính nó được bốn cộng một bằng năm. Muốn phần còn lại chấm ra không thì cần mười chia năm, tức hai suất."),
    p("Call the number of units t. The formula <strong>t = (q · a)/(a · a)</strong> divides the demand score along a by the score of one unit in that direction. Multiply back with p = t a to get the projected slip. Finally r = q − p subtracts the scheduled slip from demand to give the residual r.","Gọi số suất là t. Công thức <strong>t = (q · a)/(a · a)</strong> lấy điểm nhu cầu theo hướng a chia cho điểm một suất theo hướng đó. Nhân lại p = t a để lấy cả phiếu chiếu. Cuối cùng r = q − p trừ phiếu đã xếp khỏi nhu cầu để ra phần dư r."),
    p("Look at the new schedule, especially the direction of r. Even with p to the right of q, the residual arrow must point back to the target.","Nhìn lịch mới trên hình, nhất là chiều đi của r. Dù điểm p nằm bên phải q, mũi tên phần dư vẫn phải chỉ về q."),
    hinh({ truc: ["Morning (h)","Giờ sáng","Afternoon (h)","Giờ chiều"], x: [-1,6], y: [-1,5], vuong: true, ve: [{mui:[[0,0],[4,2]],chu:'p'},{mui:[[0,0],[3,4]],chu:'q',mau:'la'},{mui:[[4,2],[3,4]],mau:'cam',chu:'r',giua:true}] }, "The residual r leads from schedule p back to demand q", "Từ lịch p về nhu cầu q theo phần dư r"),
    p("The negative morning entry flags an extra hour and the positive afternoon entry flags two missing hours. A closest fit can still be unusable when shortages are forbidden. In that case write down the coverage requirement before choosing a distance.","Dấu âm ở sáng cho biết đã xếp thừa một giờ, số dương ở chiều báo còn thiếu hai. Nếu không được phép thiếu giờ nào thì lịch gần nhất chưa chắc dùng được. Khi ấy phải ghi rõ điều kiện đủ người trước khi chọn cách đo."),
    chay(`import numpy as np
q = np.array([3., 4.])
for a in np.array([[1., 1.], [2., 1.]]):
    t = (q @ a) / (a @ a)
    p = t*a
    r = q-p
    print(t, p, r, r @ a, r @ r)`, `3.5 [3.5 3.5] [-0.5  0.5] 0.0 0.5
2.0 [4. 2.] [-1.  2.] 0.0 5.0`, 'python'),
    p("Each pass tries one direction a. The at sign computes a dot product, so t is one number while p and r have two entries each. The final line checks the residual against the chosen direction and obtains the squared error by taking the dot product of r with itself.","Mỗi vòng lặp thay một hướng a. Dấu @ tính tích vô hướng nên t chỉ là một số, còn p và r đều có hai ô. Dòng cuối kiểm tích của phần dư với hướng đã chọn và tổng bình phương lỗi bằng cách nhân r với chính nó theo tích vô hướng."),
    p("There’s a quick check available by projecting again. Use the plan of four morning hours and two afternoon hours as the new target. We’re already on the second team’s line. The coefficient is still two and the residual vanishes, so any movement of the shadow signals a mistake.","Có thể kiểm ngay bằng cách chiếu lần nữa. Lấy lịch bốn giờ sáng hai giờ chiều làm nhu cầu mới, ta đã đứng trên đường của nhóm thứ hai. Hệ số vẫn là hai và phần dư biến mất, nên nếu bóng dịch đi thì phép tính có vấn đề."),
    p("What about a request for two extra morning hours and minus two afternoon hours, meaning we’d like to release some time already scheduled? The score against (1, 1) is zero, so the shadow falls at the origin. Adding the same amount to both shifts would help one at the expense of the other.","Nếu nhu cầu là hai giờ sáng và âm hai giờ chiều, tức rút bớt hai giờ đã xếp, lịch hai ca bằng nhau còn giúp được không? Cộng hai số theo hướng (1, 1) được không nên bóng rơi đúng gốc. Thêm cùng một lượng vào cả hai ca chỉ làm chỗ này khá hơn với cái giá phải trả ở chỗ kia."),
    p("Here the shadow is zero despite a real change in demand. When reading a compressed report, check what remains in the residual before concluding that nothing happened today.","Ở đây bóng bằng không dù nhu cầu thay đổi có thật. Khi xem báo cáo đã nén, nhớ hỏi còn bao nhiêu ở phần dư trước khi kết luận hôm nay chẳng có chuyện gì."),
    loi("Dividing ten by the square root of five gives a length along a unit arrow. Multiplying that number by the original a stretches the answer again. Counting units of length square root of five needs one more division by that length. A zero a gives no direction at all for this formula.","Nhớ phải chia cho độ dài nên chia mười cho căn năm rồi nhân lại với a. Con số đó đo bóng dọc theo mũi tên dài một đơn vị. Để đếm suất dài căn năm còn phải chia thêm một lần cho căn năm, và nếu a toàn số không thì chẳng có hướng để chia."),
    p("In linear regression each data column contributes a direction to the predicted list. Without constraints or additional penalties, least squares leaves the residual perpendicular to every column. PCA compresses many features into fewer axes. It also has to choose directions so that projecting the entire centered cloud leaves as little squared residual as possible.","Ở hồi quy tuyến tính, mỗi cột dữ liệu góp một hướng để ghép thành dãy dự báo. Khi không có ràng buộc hay khoản phạt khác, cách khớp bình phương tối thiểu để phần dư vuông góc với từng cột. PCA, cách nén nhiều cột thành ít trục, còn phải chọn hướng để khi chiếu cả đám điểm đã trừ trung bình thì tổng bình phương phần bỏ lại nhỏ nhất."),
  ],
  viec: [
    ["Try three ways of describing the same line with (1, 1), (2, 2) and (−1, −1). Predict coefficient signs and sizes, sketch the shadows and compare residuals.","Thử ba cách ghi cùng hướng là (1, 1), (2, 2) và (−1, −1). Đoán dấu và độ lớn hệ số, vẽ các bóng rồi so phần dư."],
    ["Write a function guarding against a zero direction. For equal shifts that must fully cover demand, find the shortest schedule and recompute the error.","Viết hàm kiểm cả hướng không. Với ca bằng nhau nhưng bắt buộc đủ giờ, chọn lịch ngắn nhất và tính lại lỗi."],
  ],
  giai: [
    chay(`import numpy as np
def shadow(q, a):
    if not np.any(a):
        return None
    t = (q @ a)/(a @ a)
    return float(t), (t*a).tolist()

q = np.array([3., 4.])
for a in np.array([[1,1], [2,2], [-1,-1], [0,0]]):
    print(shadow(q, a))
r = q-q.max()
print(q.max(), r @ r)`, `(3.5, [3.5, 3.5])
(1.75, [3.5, 3.5])
(-3.5, [3.5, 3.5])
None
4.0 1.0`, 'python'),
    p("Changing the unit size changes the coefficient inversely, leaving the shadow at three and a half. Full coverage requires four hours each at a squared cost of one.","Đổi số giờ mỗi suất làm hệ số đổi ngược lại, bóng vẫn ở ba giờ rưỡi. Khi bắt buộc đủ cả hai ca phải lấy bốn giờ mỗi bên, chấp nhận lỗi bình phương bằng một."),
  ],
  tuKiem: [
    [["Is the coefficient the shadow?","Hệ số có phải bóng không?"],["It counts units. Multiply by the direction to get the slip.","Hệ số chỉ đếm số suất. Phải nhân với vector hướng để có phiếu."]],
    [["When does the residual vanish?","Phần dư bằng không khi nào?"],["Demand lies on the line itself. Its projection then equals the target.","Nhu cầu nằm ngay trên đường. Khi ấy hình chiếu trùng với nhu cầu."]],
    [["What if we subtract q from p instead?","Đổi q trừ p thành p trừ q thì sao?"],["The length survives but the signs reverse. A shortage could be reported as a surplus.","Độ dài giữ nguyên nhưng dấu đảo. Sẽ dễ báo thiếu thành thừa."]],
    [["Do parallel choices give equal coefficients?","Cùng hướng có cùng hệ số không?"],["Doubling a halves the coefficient. It’s the final product that stays fixed.","Nhân đôi a làm hệ số giảm một nửa. Tích cuối cùng mới giữ nguyên."]],
  ],
  phongVan: [
    [["How would you test a projection?","Em kiểm phép chiếu thế nào?"],["“I check that the shadow lies on the line and the residual is perpendicular to it. I allow a small tolerance for rounding.”","“Em kiểm bóng nằm trên đường và phần dư vuông góc với hướng. Với số thực trên máy em cho phép sai số làm tròn nhỏ.”"]],
    [["Why avoid enumerating schedules?","Vì sao không thử từng lịch?"],["“Real coefficients give infinitely many schedules. The right triangle lets me compare against all of them in one argument.”","“Với hệ số thực thì có vô số lịch. Tam giác vuông cho em cách so với tất cả bằng một lập luận.”"]],
  ],
  tiep: link("math-for-ml","math-ml-3-1-ma-tran-la-gi","3.1 — Matrices as data tables and as transformations","3.1 — Ma trận như bảng dữ liệu và như phép biến đổi"),
  lien: [link("machine-learning","ml-6-1-linear-regression","6.1 — Linear regression","6.1 — Hồi quy tuyến tính"),
    link("math-for-ml","math-ml-4-4-pca-tu-dau","4.4 — PCA from scratch: covariance, eigenvectors and explained variance","4.4 — PCA từ con số 0: hiệp phương sai, vector riêng và phương sai giải thích")],
});
