import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["Two LabFlow rooms share a hallway. When one gets busy, some of the groups ask about the other one too. If today’s enquiries determine tomorrow’s, what could survive round after round of updates? We’ll look for arrows that can grow or shrink while staying on their original line.","Hai phòng LabFlow ở hai đầu hành lang. Mỗi khi một phòng đông, vài nhóm lại sang hỏi phòng bên cạnh. Nếu cứ lấy số lượt hỏi hôm nay để tính lượt ngày mai, điều gì sẽ giữ nguyên qua nhiều lượt? Ta thử tìm những mũi tên có thể dài ra, ngắn đi mà vẫn nằm trên đường cũ."],
  noiDung: [
    h("Two ways to add visitors",
      "Thử hai kiểu tăng khách"),
    p("For easy arithmetic, suppose each enquiry about A produces two new enquiries about A and one about B in the next round. B works the same way with the names reversed. Start with one on each side and each room gets two of its own and one from its neighbour, for a total of three apiece. On the grid each horizontal step counts one enquiry at A and each vertical step counts one at B.",
      "Để dễ nhẩm, cứ một lượt hỏi phòng A lại sinh hai lượt hỏi A và một lượt hỏi B ở vòng sau. Phòng B cũng vậy, chỉ đổi vai. Khởi đầu với một lượt mỗi bên thì mỗi bên nhận hai lượt của mình và một lượt bên kia, thành ba. Trên lưới, mỗi bước ngang là một lượt ở A, mỗi bước đứng là một lượt ở B."),
    bang([['To / from','Đến / từ'],'A','B'],['A','<strong>2</strong>','1'],['B','1','<strong>2</strong>']),
    p("Follow the arrow from the origin to (1, 1), then compare it with the one to (1, 0). Only one of the two lands on its original line after passing through the same table.",
      "Nhìn mũi từ gốc đến (1, 1), rồi so với mũi từ gốc đến (1, 0). Chỉ một trong hai mũi có ảnh nằm trên đường cũ, dù cùng đi qua bảng trên."),
    hinh({x:[-1,4],y:[-1,4],vuong:true,ve:[{mui:[[0,0],[3,3]],chu:'(3,3)'},{mui:[[0,0],[1,1]],mau:'cam'},{mui:[[0,0],[1,0]],mau:'cam'},{mui:[[0,0],[2,1]],chu:'(2,1)'}]},'Equal counts stay equal. An enquiry at A alone starts a mix.','Hai bên bằng nhau thì vẫn bằng nhau. Riêng A có khách thì vòng sau cả hai đều có.'),
    p("The arrow at (1, 0) tilts up because B starts to attract enquiries. The one at (1, 1) simply triples in length. A nonzero arrow that a transformation sends to a multiple of itself is an <strong>eigenvector</strong>. Its multiplier is the corresponding <strong>eigenvalue</strong>.",
      "Mũi (1, 0) nghiêng lên vì phòng B bắt đầu có người hỏi. Riêng (1, 1) chỉ dài gấp ba. Nếu một mũi có độ dài khác không và sau phép biến đổi vẫn là một bội của chính nó, ta gọi nó là <strong>vector riêng</strong>. Số nhân đi kèm gọi là <strong>trị riêng</strong>."),
    p("Read Av = λv from left to right. Applying the matrix A to the arrow v has exactly the same effect as multiplying that arrow by the number lambda, written λ. Here A names the whole table, distinct from the room label. A negative multiplier reverses the arrow and a zero multiplier sends it to the origin.",
      "Viết Av = λv, đọc từ trái sang phải là lấy bảng A tác động lên mũi v thì cũng như nhân mũi ấy với số lambda, ký hiệu λ. Chữ A trong công thức chỉ cả bảng, không riêng phòng A. Nếu số nhân âm thì mũi quay ngược đầu, còn nếu bằng không thì nó co về gốc."),
    h("Separate growth from imbalance",
      "Tách phần tăng chung và phần chênh"),
    p("When one visitor switches from B to A the change is (1, −1). Multiply row by row and you get two minus one, which is one, and one minus two, which is minus one. This arrow stays put, so its eigenvalue is one. Watch how the two diagonal directions combine to reach (3, 1).",
      "Nếu một khách đổi từ B sang A thì thay đổi là (1, −1). Nhân từng hàng ta được hai trừ một bằng một và một trừ hai bằng âm một. Mũi này giữ nguyên nên trị riêng bằng một. Hãy nhìn cách hai mũi chéo ghép lại thành điểm (3, 1)."),
    hinh({x:[-1,5],y:[-2,3],vuong:true,ve:[{mui:[[0,0],[2,2]],chu:'(2,2)'},{mui:[[2,2],[3,1]],mau:'cam'},{mui:[[0,0],[1,-1]],mau:'cam',chu:'(1,−1)'},{diem:[[3,1]],chu:'(3,1)'}]},'Two steps together and one transfer. The orange step is copied to the tip.','Hai bước cùng tăng và một lần chuyển phòng. Bước chuyển được dời lên đầu mũi kia.'),
    p("The shared part (2, 2) becomes (6, 6), while the transfer stays at (1, −1). Add them back to get (7, 5), exactly what direct multiplication gives. A further round takes little effort because only the common part needs tripling. The absolute gap remains two even as the proportions look more and more alike.",
      "Phần chung (2, 2) sẽ thành (6, 6), phần chuyển phòng vẫn là (1, −1). Cộng lại thành (7, 5), đúng bằng nhân bảng trực tiếp. Làm thêm vòng nữa cũng dễ, chỉ cần nhân ba phần chung. Chênh lệch tuyệt đối vẫn là hai, dù nhìn theo tỉ lệ hai phòng ngày càng giống nhau."),
    p("The diagonals meet at right angles. Divide each basic arrow by its length, the square root of two, and both rulers have unit length. For a real matrix mirrored across its main diagonal as ours is, you can always choose a complete set of perpendicular unit eigenvectors this way, even in higher dimensions.",
      "Hai đường chéo vuông góc. Chia mỗi mũi cơ bản cho căn hai, tức độ dài của nó, ta có hai thước dài một đơn vị. Với bảng số thực đối xứng qua đường chéo chính như ở đây, luôn chọn được một bộ thước riêng vuông góc như thế, kể cả ở nhiều chiều."),
    p("This way of taking the matrix apart is its eigendecomposition, written A = QΛQᵀ. Work from the right. Qᵀ measures along the unit eigenvectors stored as columns of Q, the diagonal matrix Λ scales each measurement by its own eigenvalue, and Q puts the pieces back on the old grid. The raised T exchanges rows and columns.",
      "Cách tách ấy gọi là phân rã trị riêng, viết A = QΛQᵀ. Đọc từ phải sang trái, Qᵀ lấy toạ độ theo các thước riêng xếp thành cột của Q, bảng chéo Λ nhân từng toạ độ với trị riêng tương ứng, rồi Q ghép về lưới cũ. Chữ T nhỏ là đổi hàng thành cột."),
    chay(`import numpy as np
A = np.array([[2., 1.], [1., 2.]])
d, Q = np.linalg.eigh(A)
print(d, np.linalg.eig(A)[0].dtype)
print(np.allclose(A @ Q, Q * d))
print(np.allclose((Q * d) @ Q.T, A))`, `[1. 3.] complex128
True
True`, 'python'),
    p("For our real symmetric table, eigh returns eigenvalues in ascending order. Multiplying Q by d scales its columns separately so there’s no need to build the diagonal matrix. The two approximate comparisons check both the definition and the reconstruction without asking different machines to pick the same arrow signs.",
      "Hàm eigh dành cho bảng đối xứng thực ở đây, trả trị riêng từ bé đến lớn. Dòng nhân Q với d nhân riêng từng cột nên khỏi dựng bảng chéo. Hai phép so gần bằng kiểm tra cả định nghĩa lẫn việc ghép lại, tránh bắt hai máy chọn cùng chiều mũi tên."),
    loi("In NumPy 2.5, eig and eigvals return complex numbers even for the identity matrix, so each number comes with an imaginary part. Throwing that part away to make a plot can change a different problem completely. For a real symmetric covariance matrix in the upcoming PCA lesson, choose eigh from the start.",
      "Trong NumPy 2.5, gọi eig hay eigvals dù chỉ với bảng đơn vị cũng trả số phức, tức mỗi số có thêm phần ảo. Vứt phần ảo cho dễ vẽ có thể làm sai bài khác. Với bảng hiệp phương sai đối xứng thực ở bài tới về PCA, dùng eigh ngay từ đầu."),
    h("From the hallway to PageRank",
      "Từ hành lang đến PageRank"),
    p("Now each visitor follows just one link. Page A links to B and page B splits traffic evenly between A and B. Out of 100 visits at A, if 85 follow links and 15 choose uniformly between the two pages, A gets back 7.5 visits on average. See where the two possible starting corners (1, 0) and (0, 1) move along the line where shares sum to one.",
      "Giờ mỗi người chỉ theo một đường dẫn. Trang A dẫn sang B, trang B chia đều lượt sang A và B. Trong 100 lượt đang ở A, nếu 85 lượt theo đường dẫn và 15 lượt chọn ngẫu nhiên đều hai trang thì trung bình A nhận lại 7,5 lượt. Nhìn xem hai điểm xuất phát (1, 0) và (0, 1) có cùng tiến về một chỗ trên đoạn tổng bằng một không."),
    hinh({x:[-0.2,1.2],y:[-0.2,1.2],vuong:true,ve:[{doan:[[0,1],[1,0]],net:'dut'},{diem:[[1,0],[0,1]]},{diem:[[0.075,0.925]],chu:'A′',lech:[18,-14]},{diem:[[.5,.5]],chu:'B′',lech:[18,-14],mau:'cam'},{diem:[[0.5/1.425,1-0.5/1.425]],mau:'la',chu:'★',lech:[-16,17]}]},'A′ and B′ mark the first move from A and B. The star marks the fixed point.','A′ và B′ là vị trí sau một lượt từ A và B. Dấu sao đánh dấu điểm đứng yên.'),
    p("Call A’s share a, leaving 1 − a at B. The next share at A is 0.075a + 0.5(1 − a), the sum of contributions from each page. Set the result equal to a itself and you get 0.5 divided by 1.425. The stationary pair of shares is an eigenvector with eigenvalue one for the transition matrix including random choices.",
      "Gọi phần ở A là a, phần ở B còn 1 − a. Sau một lượt, A nhận 0,075a + 0,5(1 − a), đọc là cộng đóng góp từ từng trang. Đặt kết quả bằng chính a được a bằng 0,5 chia 1,425. Cặp tỉ lệ đứng yên là vector riêng ứng với trị riêng một của bảng chuyển đã trộn lựa chọn ngẫu nhiên."),
    p("That’s the idea behind PageRank in the 1998 paper by Brin and Page. The damping factor of 0.85 is the probability of following a link. Repeated multiplication to find a stable direction is called power iteration. This example describes one way of ranking by links and makes no claim about an entire search engine today.",
      "Đó là ý tưởng PageRank trong bài của Brin và Page năm 1998. Hệ số 0,85 gọi là damping, xác suất đi theo liên kết. Nhân đi nhân lại để tìm hướng ổn định gọi là lặp luỹ thừa. Ví dụ này chỉ giải thích một cách xếp hạng theo liên kết."),
    p("You can check the answer without running thirty rounds. Imagine dividing 57 tickets into 20 at A and 37 at B. The expected return to A consists of 7.5 percent of 20, or 1.5 tickets, plus half of 37, or 18.5 tickets. That adds up to exactly 20, so the original proportions survive one complete round.",
      "Có thể kiểm số vừa tìm mà không cần chạy ba mươi vòng. Hình dung chia 57 phiếu thành 20 phiếu ở A và 37 ở B. Phần trở về A tính theo trung bình gồm 7,5% của 20 tức 1,5 phiếu và nửa của 37 tức 18,5 phiếu. Cộng thành đúng 20, vậy tỉ lệ ban đầu được giữ nguyên sau một lượt."),
    p("A half ticket here is just a way to talk about averages over many allocations. A real visitor still visits only one page at a time. Keeping those two interpretations separate helps you read a probability table without imagining that the model has to split a single visit in two.",
      "Ở đây nửa phiếu chỉ là cách nói về trung bình qua nhiều lần chia. Một người thật mỗi lần vẫn chỉ ghé một trang. Tách hai cách hiểu ấy sẽ giúp ta đọc bảng xác suất mà không tưởng rằng mô hình đòi chia đôi một lượt truy cập."),
    h("What if you forget where the visitor started?",
      "Nếu quên mất khách đang ở đâu"),
    p("There’s a subtle trap when borrowing this idea for a room recommendation page. Each person at B has just one visit to spend, so column B must add up to one. Give every outgoing link a full point and multiply immediately and a page with many links suddenly creates extra people. Checking each column sum before the first iteration catches that error even when the final ranking looks perfectly plausible.",
      "Có một lỗi khó thấy khi mang cách làm này sang trang gợi ý phòng. Mỗi người đang ở B chỉ có một lượt để chia, nên cột B phải cộng lại đúng một. Nếu ghi mỗi đường dẫn một điểm rồi đem nhân luôn, trang có nhiều đường ra bỗng đẻ thêm người. Kiểm tổng từng cột trước khi lặp sẽ bắt được lỗi ấy ngay cả khi danh sách xếp hạng trông rất hợp lý."),
    p("A newly created page might have no outgoing links at all. Leave its column empty and the visitors who land there disappear on the next round. For this example we can agree to fill an empty column uniformly across both pages before mixing, then test the decision by placing every visitor on that very page.",
      "Một trang vừa tạo có thể chưa trỏ đi đâu. Nếu để trống cả cột, lượng người đến đó sẽ mất ở vòng sau. Với ví dụ này ta quy ước chia đều cột trống cho cả hai trang trước khi trộn, rồi thử lại bằng cách đặt toàn bộ khách vào đúng trang đó."),
  ],
  phut: 30, may: true,
  viec: [
    ["Write the transition table before mixing, with one column per starting page. Compute two rounds by hand from all visits at A and check them in code.","Viết bảng chuyển trước khi trộn, mỗi cột ứng với trang đang đứng. Tính tay hai vòng từ toàn bộ lượt ở A rồi kiểm bằng mã."],
    ["Start at each corner and run 30 rounds. Check the total and compare the result with the fixed dot.","Thử cả hai góc trong 30 vòng. Kiểm tổng và so kết quả với chấm trên hình."],
  ],
  giai: [
    p("After 0.075 the share at A jumps back to 0.468125. Each deviation from the fixed point changes sign and shrinks by a factor of 0.425, so the two starting points gradually agree.",
      "Sau 0,075 thì phần A bật lên 0,468125. Mỗi lần lệch khỏi điểm đứng yên, khoảng lệch vòng sau đổi dấu và chỉ còn 0,425 lần, nên hai cách khởi đầu dần đồng ý."),
    chay(`import numpy as np
P = np.array([[0., .5], [1., .5]])
M = .85 * P + .15 / 2
for start in np.eye(2):
    x = start
    for i in range(30):
        x = M @ x
        if i in (0, 1, 29):
            print(i + 1, x.round(6), round(x.sum(), 6))`, `1 [0.075 0.925] 1.0
2 [0.468125 0.531875] 1.0
30 [0.350877 0.649123] 1.0
1 [0.5 0.5] 1.0
2 [0.2875 0.7125] 1.0
30 [0.350877 0.649123] 1.0`, 'python'),
  ],
  tuKiem: [
    [["Why exclude the zero vector?","Sao loại mũi không?"],["Every multiplier sends it to zero. It tells us nothing about a direction.","Mọi số nhân đều đưa nó về không. Nó không giúp nhận ra hướng nào."]],
    [["Can (2, 2) replace (1, 1)?","Có thể lấy (2, 2) thay (1, 1)?"],["Yes, both triple under the map. You only need to divide by length when you want a unit ruler.","Có, cả hai cùng dài gấp ba sau biến đổi. Chỉ khi cần thước đơn vị mới phải chia cho độ dài."]],
    [["Is the largest eigenvalue of the first table first in d?","Trị riêng lớn nhất của bảng đầu có nằm đầu d?"],["No, eigh sorts in ascending order. Three comes last and belongs to the last column.","Không, eigh xếp tăng dần. Số ba nằm cuối và đi với cột cuối."]],
    [["Can we use eigh on the page transition table?","Bảng chuyển trang dùng eigh được chứ?"],["The two directions have different probabilities. The table lacks symmetry, so we use iteration here.","Hai chiều chuyển có tỉ lệ khác nhau. Bảng không đối xứng nên dùng phép lặp ở đây."]],
  ],
  phongVan: [
    [["Two machines return opposite signs. What do you do?","Hai máy trả hai vector ngược dấu, em xử lý sao?"],["“I’d apply the matrix and check the associated eigenvalue. A sign flip alone describes the same line.”","“Em nhân thử với bảng và kiểm trị riêng đi kèm. Nếu chỉ khác dấu thì cả hai mô tả cùng một đường.”"]],
    [["When would you stop PageRank iteration?","Khi nào em dừng lặp PageRank?"],["“I’d measure the sum of absolute changes over one round and check total probability. I’d also cap the rounds and report a failure to settle.”","“Em đo tổng thay đổi tuyệt đối sau một lượt và kiểm tổng xác suất. Em cũng giới hạn số vòng để báo nếu chưa ổn định.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-4-3-svd", "4.3 — Singular Value Decomposition (SVD)", "4.3 — Phân tích giá trị suy biến (SVD)"),
  lien: [link("machine-learning", "ml-1-1-vector-matrix", "1.1 — Quick review: vectors and matrices (in depth → Math for ML)", "1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
