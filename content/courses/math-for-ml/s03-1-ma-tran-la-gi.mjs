import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';

export const lesson10 = bai({
  may: true, phut: 30,
  lead: ["Two tables arrive at the LabFlow desk. One records demand in each room and the other tells us how to move desks on a floor plan. How can the same arrangement of rows and columns support a lookup in one case and turn a whole room in the other? We’ll read both and try a rotation without losing a desk.","Quầy LabFlow nhận hai bảng số. Một bảng ghi nhu cầu từng phòng, bảng kia bảo phải dời vị trí các bàn thế nào trên sơ đồ. Cùng là hàng và cột, sao một bảng dùng để tra còn bảng kia lại xoay được cả căn phòng? Ta sẽ đọc cả hai rồi thử xoay mà không làm thất lạc một chiếc bàn nào."],
  noiDung: [
    h("Pin the slips together","Ghim các phiếu thành một bảng"),
    p("Rooms A, B and C need extra cover. A needs three hours in the morning and four in the afternoon, B needs two and one, and C needs one and three. Stack those slips and we get three rows of two entries each. A rectangular array of numbers like this is a <strong>matrix</strong>. Find room B and follow its row to the bold entry.","Ba phòng A, B và C cần thêm lần lượt 3 giờ sáng 4 giờ chiều, 2 giờ sáng 1 giờ chiều, 1 giờ sáng 3 giờ chiều. Xếp phiếu nọ dưới phiếu kia sẽ có ba hàng cùng dài hai ô. Một bảng số hình chữ nhật như vậy gọi là <strong>ma trận</strong>. Tìm hàng phòng B rồi nhìn sang ô đậm."),
    bang([['Room','Phòng'],['Morning','Sáng'],['Afternoon','Chiều']],['A','3','4'],['B','2','<strong>1</strong>'],['C','1','3']),
    p("That one belongs to room B in the afternoon. Read down its column instead and we get four, one and three, adding up to eight hours for the floor. The same entry contributes to the story of a room and the story of a shift depending on which way we travel.","Số 1 cho biết riêng phòng B cần thêm 1 giờ chiều. Đọc dọc cột ấy lại thấy 4, 1, 3, cộng được 8 giờ cho cả tầng. Cùng một ô tham gia cả câu chuyện một phòng lẫn câu chuyện một ca, tuỳ ta men theo hàng hay cột."),
    p("Call the numerical part X and keep room names and shift labels outside it. A shape of n × d reads as n rows by d columns. Here n is three observations, one per room, and d is two features, one per shift. The NumPy shape reports these numbers in the same order.","Gọi phần số là X, bỏ nhãn phòng và tên ca ra ngoài. Viết X có kích thước n × d, đọc là n hàng nhân d cột. Ở đây n bằng 3 đếm mẫu, mỗi phòng là một mẫu, còn d bằng 2 đếm đặc trưng, mỗi ca là một đặc trưng. Chữ shape trong NumPy ghi hai số theo cùng thứ tự."),
    p("Suppose we want to predict afternoon cover from morning hours. The afternoon column becomes the answer to learn and the input table has just the morning column left, still with three rows. The shape we feed a model depends on the question even when the source file stays the same.","Nếu quầy muốn dự đoán giờ trực chiều từ số giờ buổi sáng thì cột chiều là đáp án cần học. Lúc đó bảng đầu vào chỉ còn cột sáng, vẫn có ba hàng. Hình dạng phụ thuộc vào câu hỏi ta đưa cho máy, kể cả khi tệp gốc chưa đổi."),
    h("From slips to a floor plan","Từ phiếu sang bản đồ"),
    p("This is where a single feature can trip us up. X[:,0] gives the morning values with shape (3,), so scikit-learn’s LinearRegression.fit sees a list and rejects it as input. X[:,[0]] keeps a table of shape (3, 1), with one row per room and one feature column. For the target we can still use the flat afternoon list.", "Chỉ còn một đặc trưng thì dễ gặp lỗi ngay lúc dạy máy. X[:,0] lấy giờ sáng thành dãy có shape (3,), nên LinearRegression.fit của scikit-learn báo đầu vào thiếu một trục. Với X[:,[0]], ta vẫn có bảng (3, 1) gồm ba phòng và một cột đặc trưng. Riêng đáp án giờ chiều vẫn có thể để dạng dãy."),
    p("Put the staffing slips away for a moment. On the floor plan one horizontal step moves a meter right and one vertical step moves a meter up. Mark three desk corners at the origin O, at P two meters right and at Q one meter up. This uneven triangle lets us track both orientation and length.","Giờ cất phiếu giờ công đi. Trên sơ đồ phòng, một bước ngang là 1 mét sang phải, một bước dọc là 1 mét lên trên. Ba góc bàn nằm ở gốc O, điểm P cách gốc 2 mét sang phải và điểm Q cách gốc 1 mét lên trên. Ta dùng tam giác lệch này để nhìn ra cả hướng lẫn độ dài."),
    p("Turn the plan a quarter turn counterclockwise around O. A step right must now go up and a step up must now go left. Track where the two meter edge lands and check which side holds the short tip.","Muốn xoay 1/4 vòng ngược chiều kim đồng hồ quanh O, bước sang phải phải thành bước lên trên. Bước lên trên lại thành bước sang trái. Nhìn xem cạnh dài 2 mét đi đâu và đầu ngắn 1 mét còn nằm bên phải hay bên trái."),
    hinh({ x: [-2,5], y: [-1,3], vuong: true, ve: [{vung:[[0,0],[2,0],[0,1]]},{gay:[[0,0],[2,0],[0,1],[0,0]],net:'dut'},{gay:[[0,0],[0,2],[-1,0],[0,0]],mau:'cam'},{diem:[[0,2]],chu:'P′',mau:'cam',lech:[12,8]},{diem:[[-1,0]],chu:'Q′',mau:'cam'}] }, "Quarter turn about the origin", "Xoay quanh gốc một góc vuông"),
    p("P reaches (0, 2) and Q reaches (−1, 0). To record the rotation, try a single step of 1 meter along each axis. The horizontal step becomes (0, 1), moving up without moving sideways. The vertical step becomes (−1, 0), moving left without changing height. Each result gets a column below.","P tới (0, 2), Q tới (−1, 0). Để ghi lại phép xoay, ta thử đi từng bước dài 1 mét. Bước ngang chuyển thành (0, 1), tức giữ nguyên vị trí ngang và lên 1 mét. Bước dọc chuyển thành (−1, 0), tức sang trái 1 mét mà vẫn ở độ cao cũ. Mỗi kết quả chiếm một cột trong bảng dưới đây."),
    bang([['Right','Ngang'],['Up','Dọc']],['<strong>0</strong>','−1'],['<strong>1</strong>','0']),
    p("Call this table R. Moving two across and one up before rotation gives the same result as taking two copies of its first column and one of its second, reaching (−1, 2). For any point (x, y), read R(x, y) = (−y, x) as negating the vertical coordinate for the new horizontal one and using the old horizontal coordinate for the new vertical one.","Gọi bảng này là R. Đi 2 ngang 1 dọc trước khi xoay cũng giống lấy hai bản cột đầu cộng một bản cột sau, ra (−1, 2). Với điểm bất kỳ (x, y), cách đọc R(x, y) = (−y, x) là đổi dấu số dọc đưa sang ngang rồi lấy số ngang cũ làm số dọc mới."),
    p("Recording the two step images works because rotation about the origin preserves vector addition and scaling. That makes it a linear transformation. Slide every desk a meter right and even O moves, whereas taking zero copies of both columns always returns 0. Such a translation needs a separate added vector in this description.","Cách ghi ảnh của hai bước đủ dùng vì phép xoay quanh gốc giữ phép cộng và co giãn vector. Ta gọi đây là phép biến đổi tuyến tính. Thử dời tất cả bàn sang phải 1 mét thì ngay cả O cũng rời chỗ, trong khi nhân cả hai cột với 0 luôn cho 0. Phép dời ấy cần thêm một vector cộng riêng."),
    h("Stretch or shear?","Kéo rộng hay đẩy nghiêng?"),
    p("To double the width without changing height, send the horizontal step to (2, 0) and keep the vertical at (0, 1). A matrix S with those columns sends P to (4, 0). In the overlapping triangles which edge has stayed exactly where it was?","Muốn kéo ngang gấp đôi mà giữ chiều cao, ta đưa bước ngang tới (2, 0) và giữ bước dọc ở (0, 1). Bảng S có hai cột ấy cho P mới ở (4, 0). Nhìn 2 tam giác chồng nhau, cạnh nào không hề nhúc nhích?"),
    hinh({ x: [-2,5], y: [-1,3], vuong: true, ve: [{vung:[[0,0],[2,0],[0,1]]},{gay:[[0,0],[2,0],[0,1],[0,0]],net:'dut'},{gay:[[0,0],[4,0],[0,1],[0,0]],mau:'cam'},{diem:[[4,0]],chu:'P′',mau:'cam',lech:[12,8]},{diem:[[0,1]],chu:'Q′',mau:'cam'}] }, "Double the width while preserving height", "Kéo ngang gấp đôi, chiều cao giữ nguyên"),
    p("OQ stays fixed. Return to the original triangle and slide every point right by its height. Points at height zero stay put and Q at height one moves right by one. Watch what becomes of the formerly upright edge in this slide.","Cạnh OQ giữ nguyên. Bây giờ trở lại tam giác cũ và thử đẩy mỗi điểm sang phải đúng bằng độ cao của nó. Điểm ở độ cao bằng 0 sẽ đứng yên, Q cao 1 nên đi ngang 1. Thử nhìn cạnh dựng đứng cũ sau lần trượt này."),
    hinh({ x: [-2,5], y: [-1,3], vuong: true, ve: [{vung:[[0,0],[2,0],[0,1]]},{gay:[[0,0],[2,0],[0,1],[0,0]],net:'dut'},{gay:[[0,0],[2,0],[1,1],[0,0]],mau:'cam'},{diem:[[2,0]],chu:'P′',mau:'cam',lech:[12,8]},{diem:[[1,1]],chu:'Q′',mau:'cam'}] }, "Shear moves Q a meter to the right", "Trượt đỉnh Q sang phải 1 mét"),
    p("The edge tilts and the base still measures two. This transformation is called a shear. Its matrix H leaves the right step at (1, 0) and sends the upward step to (1, 1). Following the two columns shows H taking (x, y) to (x + y, y), adding height to the horizontal position while preserving height.","Cạnh ấy nghiêng đi, còn đáy vẫn dài 2. Phép trượt này gọi là shear, bảng H giữ bước ngang ở (1, 0) và đưa bước dọc tới (1, 1). Lần theo hai cột cho thấy H biến điểm (x, y) thành (x + y, y), cộng độ cao vào chiều ngang mà không đổi độ cao."),
    chay(`import numpy as np
X = np.array([[3,4], [2,1], [1,3]])
print(X.shape, X[1], X[:,1].sum())
R = np.array([[0,-1],[1,0]])
S = np.array([[2,0],[0,1]])
H = np.array([[1,1],[0,1]])
corners = np.array([[2,0],[0,1]])
for M in (R,S,H):
    print(M @ corners)
print(R @ np.array([2,1]))`, `(3, 2) [2 1] 8
[[ 0 -1]
 [ 2  0]]
[[4 0]
 [0 1]]
[[2 1]
 [0 1]]
[-1  2]`, 'python'),
    p("After importing NumPy we stack the three tickets in X. The print shows the shape, uses index 1 to select room B and takes every row in the afternoon column with a colon before summing. Next we enter R, S and H by row. The corners array stores P and Q as columns so the loop can use @ to transform both points at once.","Sau khi nhập NumPy, ta xếp ba phiếu vào X. Dòng in cho biết kích thước bảng, lấy hàng B bằng chỉ số 1 rồi dùng dấu 2 chấm để lấy hết các hàng ở cột chiều trước khi cộng. Tiếp đó ta nhập R, S và H theo hàng. Riêng corners xếp P và Q thành hai cột để vòng lặp dùng @ đưa cả hai điểm qua từng phép biến đổi."),
    p("The two original corners happen to make a symmetric table, so the final print checks a separate point (2, 1). In this use of NumPy a one dimensional array on the right of @ acts as a column vector. The last output should put −1 before two.","Để khỏi nhầm vì hai góc cũ tình cờ cho bảng đối xứng, dòng cuối còn thử riêng điểm (2, 1). Trong NumPy, mảng một chiều bên phải @ ở đây đóng vai vector cột. Dòng kết quả cuối phải cho −1 nằm trước 2."),
    p("On the way back from the plan to the tickets, one question helps keep the roles straight. If we increase only the first input by one, where should we see a change? Under H, moving a desk one meter right still changes its new position by just one meter rightward. In the staffing table X, correcting room A’s morning hours changes the floor total but must leave B and C untouched.","Lúc đi từ bản đồ trở lại phiếu, có một câu hỏi giúp tránh nhầm. Nếu tăng riêng ô đầu của đầu vào lên 1, đầu ra phải đổi ở đâu? Với bảng trượt H, dịch bàn sang phải 1 mét vẫn chỉ làm vị trí mới lệch phải 1 mét. Với bảng giờ công X, sửa giờ sáng phòng A thì tổng sáng cả tầng đổi nhưng giờ của B và C phải đứng yên."),
    p("The first check inspects a column of a rule and the second tracks a record in a dataset. Naming the rows and columns beforehand makes it easier to choose the right question.","Phép thử đầu kiểm cột của một quy tắc, phép thử sau kiểm một bản ghi trong bảng dữ liệu. Viết tên hàng và cột trước khi thử sẽ giúp chọn đúng câu hỏi."),
    loi("Two rooms and two shifts make a square table that hides an axis swap. The machine accepts it either way, but a request for afternoon totals can accidentally add both shifts for one room.","Thấy hai phòng và hai ca tạo bảng vuông nên quên ghi trục nào là phòng. Máy vẫn chấp nhận bảng đảo hàng cột, nhưng thay vì gom giờ chiều của mọi phòng ta có thể gom hai ca của cùng một phòng."),
    p("A neural layer can turn two input features into three new ones with a table of three rows and two columns. Its two columns say what each input contributes to all three outputs before adding an offset. Next we’ll process several rooms together while keeping one room per row.","Trong mạng nơ-ron, một tầng có thể đưa hai đặc trưng đầu vào thành ba đặc trưng mới bằng bảng 3 hàng 2 cột. Hai cột cho biết từng đầu vào góp gì vào cả ba đầu ra trước khi cộng số bù. Bài sau sẽ nhân cả bảng nhiều phòng mà vẫn giữ được quy ước mỗi phòng một hàng."),
  ],
  viec: [
    ["Mark (3, 1) on paper. Draw its new position under R, S and H separately and check with NumPy.","Trên giấy đánh dấu điểm (3, 1). Vẽ vị trí mới của nó qua từng phép R, S, H độc lập rồi kiểm bằng NumPy."],
    ["Put that point with P and Q into a table of two rows and three columns. Rotate four times and check each point returns, retaining the first turn to catch a reversed direction.","Ghép điểm đó với P và Q thành bảng 2 hàng 3 cột. Xoay 4 lần rồi kiểm từng điểm có về chỗ cũ không, giữ lại kết quả lần đầu để phát hiện xoay ngược."],
  ],
  giai: [
    chay(`import numpy as np
R, S, H = np.array([[[0,-1],[1,0]], [[2,0],[0,1]], [[1,1],[0,1]]])
A = np.array([[2,0,3],[0,1,1]])
for M in (R,S,H):
    print(M @ A[:,2])
print(R @ A)
print(np.array_equal(R @ R @ R @ R @ A, A))`, `[-1  3]
[6 1]
[4 1]
[[ 0 -1 -1]
 [ 2  0  3]]
True`, 'python'),
    p("After the import we assign the three maps to R, S and H. The columns of A hold P, Q and the new point. The loop selects column 2 for the new point alone, then the next print rotates the whole table. After one turn the new point is at (−1, 3). Array_equal checks the entire table after four turns. Four turns in the wrong direction would also return us to the start, so keep the first result.", "Dòng đầu sau phần nhập thư viện đặt ba phép biến đổi vào R, S và H. Bảng A giữ P, Q và điểm mới theo cột. Vòng lặp dùng chỉ số 2 để lấy riêng điểm mới, còn dòng sau xoay cả bảng. Sau một lần, điểm mới ở (−1, 3). Hàm array_equal kiểm cả bảng sau 4 lần xoay. Xoay sai chiều 4 lần cũng về chỗ cũ nên cần giữ kết quả lần đầu."),
  ],
  tuKiem: [
    [["How many observations does X have?","X có bao nhiêu mẫu?"],["Three rows represent three rooms. Two columns record the shifts for each.","Ba hàng ứng với ba phòng. Hai cột ghi hai ca của từng phòng."]],
    [["What does the first column of R tell us?","Đọc cột đầu R được gì?"],["It locates the image of a horizontal unit step. That step now goes upward.","Nó chỉ nơi đến của bước ngang. Bước ấy thành một bước lên trên."]],
    [["Which example fixes every point on the horizontal axis?","Phép nào giữ mọi điểm trên trục ngang?"],["H adds height to horizontal position. At height zero that leaves every point fixed.","H chỉ cộng độ cao vào chiều ngang. Độ cao bằng 0 nên các điểm ấy đứng yên."]],
    [["Why use an uneven triangle?","Vì sao dùng tam giác lệch?"],["Unequal sides are easy to follow when they trade places. Too much symmetry can hide a rotation error.","Hai cạnh khác độ dài dễ nhận ra khi đổi chỗ. Hình quá đều có thể che lỗi xoay."]],
  ],
  phongVan: [
    [["How would you check a linear transformation?","Em kiểm một phép biến đổi tuyến tính thế nào?"],["“I’d test unit steps to recover the columns. Then I’d try a point with unequal entries to check the combination.”","“Em thử từng bước đơn vị để đọc lại các cột. Sau đó em thử 1 điểm có hai số khác nhau để kiểm cách ghép.”"]],
    [["Is a correct shape enough?","Shape đúng có đủ chưa?"],["“I need the axis names and feature order too. Two equal lengths can silently trade places.”","“Em còn cần tên từng trục và thứ tự đặc trưng. Hai trục dài bằng nhau rất dễ bị tráo mà vẫn chạy.”"]],
  ],
  tiep: link("math-for-ml","math-ml-3-2-nhan-ma-tran","3.2 — Matrix multiplication, and why the shapes must match","3.2 — Nhân ma trận, và vì sao shape phải khớp"),
  lien: [link("machine-learning","ml-3-1-ndarray","3.1 — ndarray: shape, dtype, indexing","3.1 — ndarray: shape, dtype, indexing"),
    link("machine-learning","ml-1-1-vector-matrix","1.1 — Quick review: vectors and matrices (in depth → Math for ML)","1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
