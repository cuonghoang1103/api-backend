import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';
import { viSao } from './_goc.mjs';

export default bai({
  lead: ["Two LabFlow rooms share a hallway. When one gets busy, some of the groups ask about the other one too. If today’s enquiries determine tomorrow’s, what could survive round after round of updates? We’ll look for arrows that can grow or shrink while staying on their original line.","Hai phòng LabFlow ở hai đầu hành lang. Mỗi khi một phòng đông, vài nhóm lại sang hỏi phòng bên cạnh. Nếu cứ lấy số lượt hỏi hôm nay để tính lượt ngày mai, điều gì sẽ giữ nguyên qua nhiều lượt? Ta thử tìm những mũi tên có thể dài ra, ngắn đi mà vẫn nằm trên đường cũ."],
  noiDung: [
    h("Two ways to add visitors",
      "Thử hai kiểu tăng khách"),
    p("For easy arithmetic, suppose each enquiry about A produces two new enquiries about A and one about B in the next round. B works the same way with the names reversed. Start with one on each side and each room gets two of its own and one from its neighbour, for a total of three apiece. On the grid each horizontal step counts one enquiry at A and each vertical step counts one at B.",
      "Để dễ nhẩm, cứ 1 lượt hỏi phòng A lại sinh 2 lượt hỏi A và 1 lượt hỏi B ở vòng sau. Phòng B cũng vậy, chỉ đổi vai. Khởi đầu với 1 lượt mỗi bên thì mỗi bên nhận 2 lượt của mình và 1 lượt bên kia, thành 3. Trên lưới, mỗi bước ngang là 1 lượt ở A, mỗi bước đứng là 1 lượt ở B."),
    bang([['To / from','Đến / từ'],'A','B'],['A','<strong>2</strong>','1'],['B','1','<strong>2</strong>']),
    p("An enquiry at A alone sends someone to B in the next round. But if both rooms start equally busy, will either pull ahead? Follow (1, 0) to (2, 1) on the grid and compare it with the trip from (1, 1) to (3, 3).",
      "Nếu chỉ có khách hỏi A thì vòng sau B cũng có khách, còn khi hai bên cùng đông thì bên nào sẽ vượt lên? Trên lưới, hãy theo dõi mũi (1, 0) đến (2, 1) rồi so với mũi (1, 1) đến (3, 3)."),
    hinh({x:[-1,4],y:[-1,4],vuong:true,ve:[{mui:[[0,0],[3,3]],chu:'(3,3)'},{mui:[[0,0],[1,1]],mau:'cam'},{mui:[[0,0],[1,0]],mau:'cam'},{mui:[[0,0],[2,1]],chu:'(2,1)'}]},'Equal counts stay equal. An enquiry at A alone starts a mix.','Hai bên bằng nhau thì vẫn bằng nhau. Riêng A có khách thì vòng sau cả hai đều có.'),
    p("The arrow (1, 0) tilts up because B now gets enquiries. Starting at (1, 1), both counts triple, so the tip stays on its original line. A nonzero arrow that a matrix sends to a multiple of itself is an <strong>eigenvector</strong> of that matrix. The multiplier, here 3, is its <strong>eigenvalue</strong>.",
      "Mũi (1, 0) nghiêng lên vì B bắt đầu có người hỏi. Với (1, 1), số lượt ở cả hai phòng cùng tăng gấp 3 nên đầu mũi vẫn nằm trên đường cũ. Nếu mũi tên có độ dài khác 0 và sau khi nhân với bảng vẫn là bội của chính nó, ta gọi nó là <strong>vector riêng</strong> của bảng ấy. Số nhân, ở đây là 3, gọi là <strong>trị riêng</strong>."),
    p("Read Av = λv from left to right. Applying the matrix A to the arrow v has exactly the same effect as multiplying that arrow by the number lambda, written λ. Here A names the whole table, distinct from the room label. A negative multiplier reverses the arrow and a multiplier of 0 sends it to the origin.",
      "Viết Av = λv, đọc từ trái sang phải là lấy bảng A tác động lên mũi v thì cũng như nhân mũi ấy với số lambda, ký hiệu λ. Chữ A trong công thức chỉ cả bảng, không riêng phòng A. Nếu số nhân âm thì mũi quay ngược đầu, còn nếu bằng 0 thì nó co về gốc."),
    h("Separate growth from imbalance",
      "Tách phần tăng chung và phần chênh"),
    p("When one visitor switches from B to A the change is (1, −1). Multiply row by row and you get 2 − 1 = 1 and 1 − 2 = −1. This arrow stays put, so its eigenvalue is 1. Watch how the two diagonal directions combine to reach (3, 1).",
      "Nếu một khách đổi từ B sang A thì thay đổi là (1, −1). Nhân từng hàng ta được 2 − 1 = 1 và 1 − 2 = −1. Mũi này giữ nguyên nên trị riêng bằng 1. Hãy nhìn cách 2 mũi chéo ghép lại thành điểm (3, 1)."),
    hinh({x:[-1,5],y:[-2,3],vuong:true,ve:[{mui:[[0,0],[2,2]],chu:'(2,2)'},{mui:[[2,2],[3,1]],mau:'cam'},{mui:[[0,0],[1,-1]],mau:'cam',chu:'(1,−1)'},{diem:[[3,1]],chu:'(3,1)'}]},'Two steps together and one transfer. The orange step is copied to the tip.','Hai bước cùng tăng và 1 lần chuyển phòng. Bước chuyển được dời lên đầu mũi kia.'),
    p("Why split (3, 1) into (2, 2) and (1, −1)? The picture shows two enquiries apiece followed by one transfer from B to A. The common part triples to (6, 6) while the transfer stays put, giving (7, 5). However many rounds we run, the gap stays at 2 even as it shrinks relative to the total.",
      "Vì sao lại tách (3, 1) thành (2, 2) và (1, −1)? Nhìn hình ta thấy hai phòng có chung 2 lượt, rồi 1 lượt chuyển từ B sang A. Sang vòng sau phần chung gấp 3 thành (6, 6), còn phần chuyển giữ nguyên, cộng lại được (7, 5). Dù lặp thêm bao nhiêu vòng, chênh lệch vẫn là 2 lượt, chỉ có tỉ lệ chênh lệch ngày càng nhỏ."),
    p("The diagonals meet at right angles. Divide each basic arrow by its length, the square root of 2, and both rulers have unit length. For a real matrix mirrored across its main diagonal as ours is, you can always choose a complete set of perpendicular unit eigenvectors this way, even in higher dimensions.",
      "Hai đường chéo vuông góc. Chia mỗi mũi cơ bản cho √2, tức độ dài của nó, ta có hai thước dài 1 đơn vị. Với bảng số thực đối xứng qua đường chéo chính như ở đây, luôn chọn được 1 bộ thước riêng vuông góc như thế, kể cả ở nhiều chiều."),
    p("This way of taking the matrix apart is its eigendecomposition, written A = QΛQᵀ. Work from the right. Qᵀ measures along the unit eigenvectors stored as columns of Q, the diagonal matrix Λ scales each measurement by its own eigenvalue, and Q puts the pieces back on the old grid. The raised T exchanges rows and columns.",
      "Cách tách ấy gọi là phân rã trị riêng, viết A = QΛQᵀ. Đọc từ phải sang trái, Qᵀ lấy toạ độ theo các thước riêng xếp thành cột của Q, bảng chéo Λ nhân từng toạ độ với trị riêng tương ứng, rồi Q ghép về lưới cũ. Chữ T nhỏ là đổi hàng thành cột."),
    bang([["Input", "Đầu vào"], ["Output", "Đầu ra"], ["Factor", "Hệ số"]],
      ["(1, 1)", "(3, 3)", "3"], ["(1, −1)", "(1, −1)", "1"],
      ["(1, 0)", "(2, 1)", ["No single factor", "Đổi hướng"]]),
    viSao(
      p("Why do the two directions meet at right angles? With rows (2, 1) and (1, 2), take v = (1, 1) and w = (1, −1). We found Av = 3v and Aw = w. Their dot product is 1·1 + 1·(−1) = 0.",
        "Vì sao hai hướng lại vuông góc? Với bảng có hai hàng (2, 1) và (1, 2), lấy v = (1, 1) và w = (1, −1). Ta đã tính Av = 3v và Aw = w. Tích vô hướng của v và w là 1·1 + 1·(−1) = 0."),
      p("Try moving the matrix across the dot. We get (Av)·w = 3 − 3 = 0 and v·(Aw) = 1 − 1 = 0. To see why, take (1, 0) and (0, 1). Moving A across the dot swaps the bottom left entry with the top right. Both are 1 here. A real symmetric matrix always has matching pairs.",
        "Thử chuyển A qua dấu chấm. Ta được (Av)·w = 3 − 3 = 0 và v·(Aw) = 1 − 1 = 0. Thử với (1, 0) và (0, 1), ta lần lượt đọc ô dưới trái và trên phải. Cả hai đều bằng 1. Chuyển A qua dấu chấm đổi hàng thành cột, nên bảng đối xứng thực luôn cho cùng kết quả."),
      p("With eigenvalues 3 and 1 this means 3(v·w) = 1(v·w). Subtract to get 2(v·w) = 0. Any two distinct eigenvalues give a nonzero difference, forcing the dot product to be 0. This argument needs distinct values.",
        "Thay Av = 3v và Aw = w, ta có 3(v·w) = 1(v·w). Trừ hai vế được 2(v·w) = 0. Khi hai trị riêng khác nhau, hiệu của chúng khác 0 nên tích vô hướng phải bằng 0. Vậy hai vector riêng vuông góc.")),
    chay(`import numpy as np
A = np.array([[2., 1.], [1., 2.]])
d, Q = np.linalg.eigh(A)
print(d)
print(np.allclose(A @ Q, Q * d))
print(np.allclose((Q * d) @ Q.T, A))`, `[1. 3.]
True
True`, 'python'),
    p("After building A, eigh returns the eigenvalues in ascending order in d and their matching columns in Q. The first comparison checks that applying A to each column of Q agrees with scaling it by the corresponding entry of d. The final comparison reconstructs A, so the test works even if a machine picks the opposite sign for an arrow.",
      "Dòng đầu lập bảng A, rồi eigh trả d là dãy trị riêng tăng dần và Q là bảng có từng cột đi kèm 1 trị riêng. Phép so đầu tiên kiểm xem A tác động lên mỗi cột Q có đúng bằng nhân cột ấy với số tương ứng trong d không. Phép so cuối ghép lại cả bảng, nên dù máy chọn mũi tên ngược chiều thì ta vẫn kiểm được kết quả."),
    loi("Check symmetry before using eigh. A table with different entries on opposite sides of the diagonal can describe a different map if we treat it as symmetric.",
      "Trước khi dùng eigh, bạn kiểm tra xem hai ô đối diện qua đường chéo có bằng nhau không. Nếu chúng lệch nhau mà ta vẫn coi bảng là đối xứng, ta có thể đang giải một bài khác."),
    h("From the hallway to PageRank",
      "Từ hành lang đến PageRank"),
    p("On LabFlow’s booking site each visitor follows one link. A sends everyone to B, while B splits traffic evenly between A and B. Out of 100 visits at A, suppose 85 follow links and 15 choose uniformly between the two pages. A gets back 7.5 visits on average. Do the starting points (1, 0) and (0, 1) converge? Follow the line segment where the two shares add up to 1.",
      "Trên trang đặt phòng LabFlow, mỗi khách chỉ bấm một đường dẫn. Trang A dẫn sang B, còn trang B chia đều lượt sang A và B. Trong 100 lượt ở A, nếu 85 lượt theo đường dẫn và 15 lượt chọn ngẫu nhiên đều hai trang thì trung bình A nhận lại 7,5 lượt. 2 điểm xuất phát (1, 0) và (0, 1) có cùng tiến về một chỗ không? Nhìn trên đoạn thẳng gồm các điểm có tổng 2 toạ độ bằng 1."),
    hinh({x:[-0.2,1.2],y:[-0.2,1.2],vuong:true,ve:[{doan:[[0,1],[1,0]],net:'dut'},{diem:[[1,0],[0,1]]},{diem:[[0.075,0.925]],chu:'A′',lech:[18,-14]},{diem:[[.5,.5]],chu:'B′',lech:[18,-14],mau:'cam'},{diem:[[0.5/1.425,1-0.5/1.425]],mau:'la',chu:'★',lech:[-16,17]}]},'A′ and B′ mark the first move from A and B. The star marks the fixed point.','A′ và B′ là vị trí sau 1 lượt từ A và B. Dấu sao đánh dấu điểm đứng yên.'),
    p("Call A’s share a, leaving 1 − a at B. The next share at A is 0.075a + 0.5(1 − a), the sum of contributions from each page. To keep A’s share constant, set the result equal to a and collect the terms containing a. This gives 1.425a = 0.5, so a = 0.5/1.425. The stationary pair of shares is an eigenvector with eigenvalue 1 for the transition matrix including random choices.",
      "Gọi phần ở A là a, phần ở B còn 1 − a. Sau 1 lượt, A nhận 0,075a + 0,5(1 − a), đọc là cộng đóng góp từ từng trang. Muốn phần ở A đứng yên, ta đặt kết quả bằng a rồi chuyển các số hạng chứa a về cùng phía. Khi ấy 1,425a = 0,5 nên a = 0,5/1,425. Cặp tỉ lệ đứng yên là vector riêng ứng với trị riêng 1 của bảng chuyển đã trộn lựa chọn ngẫu nhiên."),
    p("Brin and Page described PageRank in 1998 as a way to rank pages using incoming links. In our LabFlow example the damping factor 0.85 is the probability of following a link. The remaining chance lets a visitor reach even a page with few incoming links. Repeating the multiplication to find a stable direction is called power iteration. The resulting shares tell us which page attracts more visits under this rule.",
      "Brin và Page mô tả PageRank năm 1998 để xếp hạng trang theo các liên kết trỏ đến chúng. Ở ví dụ LabFlow, xác suất 0,85 đi theo liên kết gọi là hệ số damping, phần còn lại cho khách cơ hội ghé cả trang ít được trỏ tới. Nhân đi nhân lại để tìm hướng ổn định gọi là phương pháp luỹ thừa (power iteration). Tỉ lệ tìm được chỉ cho biết trang nào nhận nhiều lượt hơn theo quy tắc này."),
    p("You can check the answer without running thirty rounds. Imagine dividing 57 tickets into 20 at A and 37 at B. The expected return to A consists of 7.5 percent of 20, or 1.5 tickets, plus 37/2, or 18.5 tickets. That adds up to exactly 20, so the original proportions survive one complete round.",
      "Có thể kiểm số vừa tìm mà không cần chạy 30 vòng. Hình dung chia 57 phiếu thành 20 phiếu ở A và 37 ở B. Phần trở về A tính theo trung bình gồm 7,5 % của 20, tức 0,075·20 = 1,5 phiếu, và 37/2 = 18,5 phiếu. Cộng thành đúng 20, vậy tỉ lệ ban đầu được giữ nguyên sau 1 lượt."),
    p("Half a ticket here is just a way to talk about averages over many allocations. A real visitor still visits only one page at a time. Keeping those two interpretations separate helps you read a probability table without imagining that the model has to split a single visit in two.",
      "Ở đây nửa phiếu chỉ là cách nói về trung bình qua nhiều lần chia. Mỗi người mỗi lần vẫn chỉ ghé một trang. Tách hai cách hiểu ấy sẽ giúp ta đọc bảng xác suất mà không tưởng rằng mô hình đòi chia đôi 1 lượt truy cập."),
    h("What if you forget where the visitor started?",
      "Nếu quên mất khách đang ở đâu"),
    p("There’s a subtle trap when borrowing this idea for a room recommendation page. Each person at B has just one visit to spend, so column B must add up to 1. Give every outgoing link a full point and multiply immediately and a page with many links suddenly creates extra people. Checking each column sum before the first iteration catches that error even when the final ranking looks perfectly plausible.",
      "Có một lỗi khó thấy khi mang cách làm này sang trang gợi ý phòng. Mỗi người đang ở B chỉ có 1 lượt để chia, nên cột B phải cộng lại đúng 1. Nếu ghi mỗi đường dẫn 1 điểm rồi đem nhân luôn, trang có nhiều đường ra bỗng đẻ thêm người. Kiểm tổng từng cột trước khi lặp sẽ bắt được lỗi ấy ngay cả khi danh sách xếp hạng trông rất hợp lý."),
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
      "Sau 0,075 thì phần A bật lên 0,468125. Mỗi lần lệch khỏi điểm đứng yên, khoảng lệch vòng sau đổi dấu và chỉ còn 0,425 lần, nên hai cách khởi đầu dần cho cùng kết quả."),
    chay(`for start in (1, 0):
    a = start
    for step in range(1, 31):
        a = 0.075*a + 0.5*(1-a)
        if step in (1, 2, 30):
            print(step, round(a, 6), round(1-a, 6))`, `1 0.075 0.925
2 0.468125 0.531875
30 0.350877 0.649123
1 0.5 0.5
2 0.2875 0.7125
30 0.350877 0.649123`, 'python'),
    p("Track only A because B always gets the rest. The first pass starts at A and the second starts at B.", "Ta chỉ cần theo dõi phần A vì B luôn nhận phần còn lại. Lượt đầu xuất phát từ A, lượt sau xuất phát từ B."),
    h("The same check in NumPy", "Đối chiếu bằng NumPy"),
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
    p("P puts destinations in rows and origins in columns. To make M, keep 85% of each entry and add 0.15/2 to each destination for the random visits. The two rows of eye put everyone at A and then everyone at B. Each round multiplies the current shares by M. Printing only rounds 1, 2 and 30 lets us see both starts reach the same shares while the total stays at 1.",
      "P ghi nơi khách đến theo hàng và nơi xuất phát theo cột. Dòng lập M giữ 85 % mỗi ô cũ rồi cộng 0,15/2 cho mỗi trang để chia đều lượt chọn ngẫu nhiên. Hai hàng của eye lần lượt cho toàn bộ khách ở A rồi ở B. Vòng lặp nhân M với tỉ lệ hiện tại, chỉ in các lượt 1, 2 và 30 để ta thấy cả hai cách đều về cùng tỉ lệ mà tổng vẫn là 1."),
  ],
  tuKiem: [
    [["Why exclude the zero vector?","Sao loại vector 0?"],["Every multiplier sends it to zero. It tells us nothing about a direction.","Mọi số nhân đều đưa nó về 0. Nó không giúp nhận ra hướng nào."]],
    [["Can (2, 2) replace (1, 1)?","Có thể lấy (2, 2) thay (1, 1)?"],["Yes, both triple under the map. You only need to divide by length when you want a unit ruler.","Có, cả hai cùng dài gấp 3 sau biến đổi. Chỉ khi cần thước đơn vị mới phải chia cho độ dài."]],
    [["Is the largest eigenvalue of the first table first in d?","Trị riêng lớn nhất của bảng đầu có nằm đầu d?"],["No, eigh sorts in ascending order. The value 3 comes last and belongs to the last column.","Không, eigh xếp tăng dần. Số 3 nằm cuối và đi với cột cuối."]],
    [["Can we use eigh on the page transition table?","Bảng chuyển trang dùng eigh được chứ?"],["The two directions have different probabilities. The table lacks symmetry, so we use iteration here.","Hai chiều chuyển có tỉ lệ khác nhau. Bảng không đối xứng nên dùng phép lặp ở đây."]],
  ],
  phongVan: [
    [["Two machines return opposite signs. What do you do?","Hai máy trả hai vector ngược dấu, em xử lý sao?"],["“I’d apply the matrix and check the associated eigenvalue. A sign flip alone describes the same line.”","“Em nhân thử với bảng và kiểm trị riêng đi kèm. Nếu chỉ khác dấu thì cả hai mô tả cùng một đường.”"]],
    [["When would you stop PageRank iteration?","Khi nào em dừng lặp PageRank?"],["“I’d measure the sum of absolute changes over one round and check total probability. I’d also cap the rounds and report a failure to settle.”","“Em đo tổng thay đổi tuyệt đối sau 1 lượt và kiểm tổng xác suất. Em cũng giới hạn số vòng để báo nếu chưa ổn định.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-4-3-svd", "4.3 — Singular Value Decomposition (SVD)", "4.3 — Phân tích giá trị suy biến (SVD)"),
  lien: [link("machine-learning", "ml-1-1-vector-matrix", "1.1 — Quick review: vectors and matrices (in depth → Math for ML)", "1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)")],
});
