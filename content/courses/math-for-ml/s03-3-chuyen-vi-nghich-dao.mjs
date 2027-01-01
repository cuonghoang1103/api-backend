import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';
import { viSao } from './_goc.mjs';

export const lesson12 = bai({
  may: true, phut: 30,
  lead: ["The LabFlow printer saved only the final report and lost the original tickets. Room A shows ten preparation points and fifteen handovers. If we know the scoring rules, can we recover the morning and afternoon hours? Some tables let us walk back to the inputs while others erase the distinction between shifts for good.","Máy in LabFlow chỉ lưu báo cáo cuối ngày, phiếu gốc thì mất. Phòng A được 10 điểm chuẩn bị và 15 lượt bàn giao. Biết cách tính điểm có đủ để tìm lại số giờ sáng và chiều không? Có bảng cho ta đi ngược, có bảng đã trộn hai ca đến mức không tài nào gỡ ra được."],
  noiDung: [
    h("Turning the table around","Lật bảng chưa chắc đã quay lại"),
    p("Three rooms have tickets (3, 4), (2, 1) and (1, 3). The shift lead wants to read all the morning counts across one row. Copy the first column sideways and do the same with the next. Locate the bold four in both layouts.","Ba phòng có phiếu (3, 4), (2, 1) và (1, 3). Khi trưởng ca muốn nhìn mọi số sáng trên cùng một hàng, ta chép cột đầu nằm ngang rồi làm tương tự cho cột sau. Thử tìm số 4 in đậm trong hai cách đặt."),
    bang(['X',['AM','Sáng'],['PM','Chiều']],['A','3','<strong>4</strong>'],['B','2','1'],['C','1','3']),
    bang(['Xᵀ','A','B','C'],[['AM','Sáng'],'3','2','1'],[['PM','Chiều'],'<strong>4</strong>','1','3']),
    p("The four travels from first row second column to second row first column. The <strong>transpose</strong> exchanges row and column roles. Read Xᵀ as X transpose. The little raised T names that swap and doing it twice puts every entry back in its original place.","Từ hàng 1 cột 2, số 4 sang hàng 2 cột 1. Phép <strong>chuyển vị</strong> đổi vai hàng và cột, viết Xᵀ, đọc là X chuyển vị. Chữ T nhỏ ở trên chỉ thao tác đổi chỗ, làm thêm lần nữa mọi ô trở về vị trí cũ."),
    p("The scoring table W has two and one on top, one and three below. Both entries away from the diagonal running from top left to bottom right are one. Swap rows with columns and nothing changes. A square matrix equal to its transpose is called symmetric.","Bảng chấm công W lấy hàng đầu 2 và 1, hàng sau 1 và 3. Hai ô nằm ngoài đường chéo từ góc trên trái xuống góc dưới phải đều bằng 1. Đổi hàng cột vẫn thấy y nguyên. Một bảng vuông bằng chuyển vị của mình gọi là ma trận đối xứng."),
    p("Score the report (10, 15) with the transpose of W and we get 20 + 15 = 35 and 10 + 45 = 55. That’s a long way from (3, 4). To undo the scoring we need a table with a different job.","Thử chấm lại báo cáo (10, 15) bằng W chuyển vị, ta được 20 + 15 = 35, rồi 10 + 45 = 55. Rõ ràng chưa về (3, 4). Muốn hoàn tác phép chấm phải tìm một bảng làm việc khác."),
    h("A table that leaves tickets alone","Một bảng giữ nguyên phiếu"),
    p("To keep the 3 morning hours, take 1 copy of the morning count and 0 copies of the afternoon count. Reverse the coefficients to preserve the 4 afternoon hours. The rows (1, 0) and (0, 1) make the identity matrix I, with ones on its main diagonal and zeros everywhere else.","Muốn giữ đúng 3 giờ sáng, ta lấy 1 lần số sáng cộng 0 lần số chiều. Muốn giữ 4 giờ chiều thì đảo vai hai hệ số ấy. Hai hàng (1, 0) và (0, 1) làm nên ma trận đơn vị I, với số 1 ở đường chéo chính và 0 ở mọi ô khác."),
    p("If scoring and then undoing the score works like I on every ticket, we have a way back. For square W the undoing table is called its <strong>inverse</strong>, written W⁻¹. In W⁻¹ W = W W⁻¹ = I each adjacent pair denotes matrix multiplication. Either order leaves the original input intact.","Nếu chấm rồi gỡ cho mọi phiếu đều giống như đưa qua I, ta đã có cách quay về. Với W vuông, bảng gỡ gọi là <strong>nghịch đảo</strong>, viết W⁻¹. Trong W⁻¹ W = W W⁻¹ = I, mỗi cặp cạnh nhau là phép nhân ma trận, làm theo chiều nào cũng giữ nguyên đầu vào."),
    p("Triple preparation points and subtract handovers to get 30 − 15 = 15. Why three? Each afternoon hour contributes one point and three handovers, so its effect disappears. Each morning hour leaves 3·2 − 1 = 5. Dividing 15 by 5 recovers three hours.","Lấy 3 lần điểm chuẩn bị rồi trừ lượt bàn giao được 30 − 15 còn 15. Vì sao chọn 3? Mỗi giờ chiều góp 1 điểm và 3 lượt, nên phần chiều vừa bị xoá. Mỗi giờ sáng còn lại 3·2 − 1 = 5, chia 15 cho 5 được 3 giờ."),
    p("Likewise twice the handovers minus preparation gives twenty. Divide by five for four afternoon hours. The undoing table has rows (3, −1) and (−1, 2), with the entire table divided by five. Scoring and recovering the tickets (1, 0) and (0, 1) separately checks both columns of the product.","Tương tự, 2 lần số lượt bàn giao trừ điểm chuẩn bị còn 2·15 − 10 = 20, chia 5 được 4 giờ chiều. Bảng gỡ có hàng đầu (3, −1) và hàng sau (−1, 2), rồi chia cả bảng cho 5. Thử chấm rồi gỡ riêng phiếu (1, 0) và (0, 1) sẽ kiểm được cả hai cột của tích."),
    bang([["Rule", "Cách làm"], ["Result", "Kết quả"]],
      [["Transpose W", "Chuyển vị W"], "Wᵀ = W"],
      [["Undo the report", "Khôi phục số giờ"], "(10, 15) → (3, 4)"],
      [["Common divisor", "Số chia chung"], "2·3 − 1·1 = 5"]),
    viSao(
      p("Try the rule with rows (2, 1) and (1, 3). Each afternoon hour adds 1 preparation point and 3 handovers. So 3·10 − 15 = 15 cancels the afternoon. Each morning hour leaves 3·2 − 1·1 = 5, so 15/5 = 3 recovers the morning hours.",
        "Bảng có hai hàng (2, 1) và (1, 3). Mỗi giờ chiều góp 1 điểm và 3 lượt bàn giao, nên 3·10 − 15 = 15 đã gạt hết phần chiều. Mỗi giờ sáng còn 3·2 − 1·1 = 5 điểm, vậy 15/5 = 3 giờ sáng."),
      p("To cancel the morning instead, take 2·15 − 10 = 20. A morning hour contributes 2·1 − 2 = 0 and an afternoon hour leaves 2·3 − 1 = 5, so 20/5 = 4.",
        "Muốn gạt phần sáng, ta tính 2·15 − 10 = 20. Mỗi giờ sáng góp 2·1 − 2 = 0, còn mỗi giờ chiều góp 2·3 − 1 = 5, nên 20/5 = 4 giờ chiều."),
      p("For rows (a, b) and (c, d), the same cancellations use d times row 1 minus b times row 2, then a times row 2 minus c times row 1. Each leaves ad − bc copies of the desired entry. We can divide precisely when ad − bc is nonzero. In that case the matrix has an inverse, or is invertible.",
        "Với hai hàng (a, b) và (c, d), lấy d lần hàng 1 trừ b lần hàng 2, rồi lấy a lần hàng 2 trừ c lần hàng 1. Mỗi phép giữ lại ad − bc lần số cần tìm. Nếu ad − bc khác 0 thì chia được và bảng có nghịch đảo. Ta gọi bảng ấy là khả nghịch.")),
    h("Five shows up again on graph paper","Số 5 còn hiện ra trên giấy ô ly"),
    p("Draw a unit square with one corner at the origin. Under W the horizontal edge goes to (2, 1), the vertical edge to (1, 3) and the opposite corner to (3, 4). Look at the empty spaces between this parallelogram and a rectangle three units wide and four high.","Vẽ hình vuông cạnh 1 với một góc tại gốc. Qua W, cạnh ngang thành (2, 1), cạnh dọc thành (1, 3), góc đối diện tới (3, 4). Hãy nhìn khoảng trống giữa hình bình hành mới và khung chữ nhật rộng 3 cao 4."),
    hinh({ x: [-1,5], y: [-1,5], vuong: true, ve: [{gay:[[0,0],[3,0],[3,4],[0,4],[0,0]],net:'dut'},{vung:[[0,0],[2,1],[3,4],[1,3]]},{gay:[[0,0],[2,1],[3,4],[1,3],[0,0]]},{doan:[[2,0],[2,1]],net:'dut'},{doan:[[2,1],[3,1]],net:'dut'},{doan:[[0,3],[1,3]],net:'dut'},{doan:[[1,3],[1,4]],net:'dut'}] }, "The parallelogram covers five square units", "Hình bình hành có diện tích bằng 5 ô vuông"),
    p("The box has area 12. The two triangles along the horizontal edges each have base 2 and height 1, totaling 2. The side triangles each measure 1 by 3 and together cover 3. Two unit squares remain in opposite corners. Subtract those areas to get 12 − 2 − 3 − 2 = 5.","Khung có diện tích 12. 2 tam giác sát cạnh ngang mỗi cái có đáy 2 cao 1 nên cộng được 2, 2 tam giác bên mỗi cái rộng 1 cao 3 cộng được 3. Còn hai ô vuông đơn vị ở hai góc chéo nhau, lấy 12 − 2 − 3 − 2 = 5."),
    p("The signed factor by which area changes is the <strong>determinant</strong>. For rows (a, b) and (c, d), write det = ad − bc. Multiply the main diagonal entries and subtract the product on the other diagonal. Here 2·3 − 1·1 = 5.","Hệ số nhân diện tích có tính cả dấu hướng gọi là <strong>định thức</strong>. Với bảng 2 hàng (a, b) và (c, d), viết det = ad − bc, đọc là nhân hai ô đường chéo chính rồi trừ tích hai ô chéo kia. Ở đây 2·3 − 1·1 đúng bằng 5."),
    p("Swap the columns and the first and second steps trade roles. Walking around the shape in that new order reverses orientation and the determinant becomes −5 while area stays five. A table that simply doubles both axes would multiply area by four even though each edge only doubles.","Nếu đổi chỗ hai cột, bước thứ nhất và thứ hai đổi vai. Đi quanh hình theo thứ tự mới thì chiều quay đảo, định thức thành −5, diện tích vẫn là 5. Khi một bảng chỉ phóng đôi cả hai trục, diện tích tăng 4 lần vì mỗi cạnh dài gấp 2."),
    h("When the square collapses","Khi giấy bị ép thành một đường"),
    p("A different printer reports total hours and twice total hours. Both (3, 4) and (4, 3) print as (7, 14). Each unit step now gives (1, 2). Count how many distinct dots remain of the four square corners.","Máy in khác chỉ báo tổng giờ và 2 lần tổng giờ. Phiếu (3, 4) và (4, 3) cùng in ra (7, 14). Hai bước đơn vị giờ đều cho (1, 2). Tìm trên hình xem 4 đỉnh hình vuông còn mấy chấm khác nhau."),
    hinh({ x: [-1,4], y: [-1,5], vuong: true, ve: [{doan:[[0,0],[2,4]]},{diem:[[0,0],[1,2],[2,4]],mau:'cam'}] }, "Two corners meet at (1, 2) and area vanishes", "Hai đỉnh cùng tới (1, 2), diện tích về 0"),
    p("Two corners coincide, leaving just three distinct dots on one line. With rows (1, 1) and (2, 2), the determinant is 1 × 2 − 1 × 2 = 0. A square matrix without an inverse is called singular. If both slips produce (7, 14), the coordinator cannot tell which one was used from the printout alone.","Hai đỉnh trùng nhau nên chỉ còn 3 chấm khác nhau, cả ba đều thẳng hàng. Với hai hàng (1, 1) và (2, 2), định thức là 1·2 − 1·2 = 0. Ma trận vuông như vậy không có nghịch đảo, ta gọi là suy biến. Nếu cả hai phiếu đều in ra (7, 14) thì chỉ nhìn bản in, chị trực ban chẳng thể biết phiếu nào đã được dùng."),
    chay(`import numpy as np
W = np.array([[2,1],[1,3]])
y = np.array([10,15])
print(W.T, W.T @ y)
undo = np.array([[3,-1],[-1,2]])/5
print(np.allclose(undo @ W, np.eye(2)))
print(np.linalg.solve(W,y))
for A in (W, [[1,1],[2,2]]):
    print(round(np.linalg.det(A)))`, `[[2 1]
 [1 3]] [35 55]
True
[3. 4.]
5
0`, 'python'),
    p("After importing NumPy we put the rule in W and the report in y. The first print shows that transposing leaves W unchanged and scoring again gives (35, 55). The undo line builds the inverse we found by hand. Eye supplies I so allclose can check the product within rounding tolerance. Solve then recovers the ticket directly and the last loop prints both determinants rounded for display.","Sau khi nhập NumPy, ta đặt quy tắc vào W và báo cáo vào y. Dòng in đầu cho thấy chuyển vị vẫn giữ nguyên W và chấm thêm lần nữa cho (35, 55). Dòng undo dựng bảng gỡ vừa tính tay. Hàm eye tạo I để allclose kiểm tích gần bằng I trong sai số làm tròn. Sau đó solve tìm thẳng phiếu gốc, còn vòng lặp cuối tính định thức của hai bảng rồi làm tròn để dễ đọc."),
    p("For room A alone, using inv to construct the entire inverse before multiplying by y means computing extra columns and can introduce further roundoff. Solve goes straight to the answer for a square system with a unique solution. If the columns are nearly identical, even a tiny error on the printout can greatly change the recovered hours, regardless of how we solve the system.","Khi chỉ cần tìm lại phiếu A, dùng inv để dựng cả bảng nghịch đảo rồi nhân với y khiến máy tính thêm nhiều cột và có thể tích luỹ thêm sai số. Với hệ vuông có nghiệm duy nhất như ở đây, solve đi thẳng tới đáp án. Nếu hai cột gần giống nhau thì chỉ một lỗi nhỏ trên bản in cũng có thể làm số giờ tìm lại chênh rất xa, dù dùng solve."),
    p("Back at the broken printer we could ask for one different line, perhaps morning hours alone. Given three in the morning and seven in total, subtraction recovers four in the afternoon. Printing three times the total would only repeat what we already knew, even with three full lines on the report.","Trở lại máy in hỏng, có thể yêu cầu thêm đúng một dòng khác, chẳng hạn số giờ sáng. Khi biết 3 giờ sáng và tổng 7 thì trừ ra 4 giờ chiều. In thêm 3 lần tổng giờ vẫn chỉ nhắc lại cùng một điều, dù ta đã có tới ba dòng báo cáo."),
    p("Notice the word “every” in our requirement for undoing a score. If we test only (0, 0), any matrix will return zero, including a matrix that lost a direction. A second ticket with identical entries would still tell us little about a shift swap. A useful test needs a chance to fail in the particular way we suspect.","Để ý chữ “mọi” trong yêu cầu gỡ điểm. Nếu ta chỉ thử phiếu (0, 0) thì bất kỳ bảng nào nhân vào cũng cho lại 0, kể cả bảng đã làm mất một hướng. Thử thêm phiếu có hai ô bằng nhau cũng khó phát hiện lỗi đổi ca. Một phép kiểm tốt cần có cơ hội thất bại đúng theo kiểu lỗi mình đang nghi."),
    p("For example the report for (1, 0) must be (2, 1). Applying the transpose to undo it yields 5 and 5, enough to reject that proposed inverse immediately.","Chẳng hạn báo cáo của phiếu (1, 0) phải là (2, 1). Nếu lấy chuyển vị để gỡ, ta nhận 5 và 5, đủ bác bỏ cách gỡ ấy ngay."),
    loi("A small determinant alone can look like lost information. Shrinking both axes equally makes area tiny and still permits inversion for nonzero scale. Consider units and sensitivity as well.","Thấy định thức nhỏ liền tuyên bố mất thông tin. Thu cả hai trục theo cùng tỉ lệ rất nhỏ làm diện tích bé đi mà vẫn đảo được nếu hệ số khác 0. Cần xét cả thang đo và độ nhạy."),
  ],
  viec: [
    ["Exchange the columns of W, sketch the new shape and predict the determinant sign. Solve for the original report and see what happens to the shifts.","Đổi hai cột W, vẽ lại hình và dự đoán dấu định thức. Giữ báo cáo cũ rồi giải xem hai ca đổi ra sao."],
    ["Try the earlier quarter turn matrix. Test when transposing really does undo the operation and extract a value from a one element array.","Thử riêng bảng xoay một góc vuông ở bài 3.1. Kiểm khi nào chuyển vị thật sự gỡ được và lấy một nghiệm từ mảng 1 phần tử."],
  ],
  giai: [
    chay(`for a, b, c, d in [(2, 1, 1, 3), (1, 2, 3, 1)]:
    det = a*d - b*c
    first = (d*10 - b*15) / det
    second = (a*15 - c*10) / det
    print(det, first, second)`, `5 3.0 4.0
-5 4.0 3.0`, 'python'),
    p("Each pass cancels one shift at a time. Exchanging the columns exchanges the recovered hours and reverses the sign of the determinant.", "Mỗi lượt ta gạt riêng từng ca để tìm ca còn lại. Đổi cột làm số giờ hai ca đổi chỗ và định thức đổi dấu."),
    h("The same check in NumPy", "Đối chiếu bằng NumPy"),
    chay(`import numpy as np
V = np.array([[2,1],[1,3]])[:,::-1]
x = np.linalg.solve(V, [10,15])
print(round(np.linalg.det(V)), x, x[:1].item())
R = np.array([[0,-1],[1,0]])
print(np.allclose(R.T @ R, np.eye(2)))
print(np.allclose(V.T @ V, np.eye(2)))`, `-5 [4. 3.] 4.0
True
False`, 'python'),
    p("The V line reads the columns in reverse order with ::-1. Solving for the old report swaps the shifts and the determinant changes sign to −5. The print takes the first entry as a slice x[:1] and item() extracts the number from that single entry array. Finally we check each product with its transpose. R has perpendicular columns of length 1 and gives I, whereas V does not.", "Dòng V dùng ::-1 để đọc các cột theo chiều ngược lại. Giải với báo cáo cũ cho hai ca đảo chỗ, còn định thức đổi dấu thành −5. Dòng in lấy riêng ô đầu bằng lát cắt x[:1], rồi item() lấy số từ mảng có đúng 1 phần tử. Cuối cùng ta kiểm tích với chuyển vị. Hai cột của R dài 1 và vuông góc nên cho I, còn V thì không."),
  ],
  tuKiem: [
    [["What shape follows transposition?","Chuyển vị đổi kích thước thế nào?"],["Three rows of two become two rows of three. The cell count stays fixed.","Ba hàng 2 cột thành hai hàng 3 cột. Tổng số ô giữ nguyên."]],
    [["Can a matrix with a negative determinant have an inverse?","Định thức âm có đảo được không?"],["Yes, it is nonzero. The sign records reversed orientation.","Có vì nó khác 0. Dấu âm chỉ chiều bị đảo."]],
    [["Does symmetry guarantee invertibility?","Đối xứng có bảo đảm nghịch đảo không?"],["A two by two table of ones is symmetric. Identical columns still lose a direction.","Bảng toàn số 1 cỡ 2 × 2 đối xứng. Hai cột trùng nhau nên vẫn mất hướng."]],
    [["Why test both unit steps?","Vì sao thử hai bước đơn vị?"],["Each reads one column. Both together check a two column map.","Mỗi bước đọc một cột. Hai bước kiểm hết bảng 2 cột."]],
  ],
  phongVan: [
    [["How would you recover an input?","Em tìm lại đầu vào thế nào?"],["“I’d confirm a square system with a unique solution and use solve. Then I’d multiply back to check the report.”","“Em kiểm hệ vuông và có nghiệm duy nhất rồi dùng solve. Sau đó em nhân lại để kiểm báo cáo.”"]],
    [["How would you picture singularity?","Em giải thích suy biến bằng hình thế nào?"],["“I’d show two square edges collapsing onto one line. Multiple points can then produce the same record.”","“Em cho hai cạnh vuông rơi vào cùng một đường. Lúc đó nhiều điểm có thể in ra cùng kết quả.”"]],
  ],
  tiep: link("math-for-ml","math-ml-3-4-he-phuong-trinh","3.4 — Systems of linear equations and least squares","3.4 — Hệ phương trình tuyến tính và bình phương tối thiểu"),
  lien: [link("machine-learning","ml-1-1-vector-matrix","1.1 — Quick review: vectors and matrices (in depth → Math for ML)","1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)"),
    link("math-for-ml","math-ml-4-1-doc-lap-hang","4.1 — Linear independence, basis, dimension and rank","4.1 — Độc lập tuyến tính, cơ sở, số chiều và hạng")],
});
