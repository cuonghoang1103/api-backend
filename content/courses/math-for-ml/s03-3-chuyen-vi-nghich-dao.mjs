import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';

export const lesson12 = bai({
  may: true, phut: 30,
  lead: ["The LabFlow printer saved only the final report and lost the original tickets. Room A shows ten preparation points and fifteen handovers. If we know the scoring rules, can we recover the morning and afternoon hours? Some tables let us walk back to the inputs while others erase the distinction between shifts for good.","Máy in LabFlow chỉ lưu báo cáo cuối ngày, phiếu gốc thì mất. Phòng A được mười điểm chuẩn bị và mười lăm lượt bàn giao. Biết cách tính điểm có đủ để tìm lại số giờ sáng và chiều không? Có bảng cho ta đi ngược, có bảng đã trộn hai ca đến mức không tài nào gỡ ra được."],
  noiDung: [
    h("Turning the table around","Lật bảng chưa chắc đã quay lại"),
    p("Three rooms have tickets (3, 4), (2, 1) and (1, 3). The shift lead wants to read all the morning counts across one row. Copy the first column sideways and do the same with the next. Locate the bold four in both layouts.","Ba phòng có phiếu (3, 4), (2, 1) và (1, 3). Khi trưởng ca muốn nhìn mọi số sáng trên cùng một hàng, ta chép cột đầu nằm ngang rồi làm tương tự cho cột sau. Thử tìm số bốn in đậm trong hai cách đặt."),
    bang(['X',['AM','Sáng'],['PM','Chiều']],['A','3','<strong>4</strong>'],['B','2','1'],['C','1','3']),
    bang(['Xᵀ','A','B','C'],[['AM','Sáng'],'3','2','1'],[['PM','Chiều'],'<strong>4</strong>','1','3']),
    p("The four travels from first row second column to second row first column. The <strong>transpose</strong> exchanges row and column roles. Read Xᵀ as X transpose. The little raised T names that swap and doing it twice puts every entry back in its original place.","Từ hàng một cột hai, số bốn sang hàng hai cột một. Phép <strong>chuyển vị</strong> đổi vai hàng và cột, viết Xᵀ, đọc là X chuyển vị. Chữ T nhỏ ở trên chỉ thao tác đổi chỗ, làm thêm lần nữa mọi ô trở về vị trí cũ."),
    p("The scoring table W has two and one on top, one and three below. Both entries away from the diagonal running from top left to bottom right are one. Swap rows with columns and nothing changes. A square matrix equal to its transpose is called symmetric.","Bảng chấm công W lấy hàng đầu hai và một, hàng sau một và ba. Hai ô nằm ngoài đường chéo từ góc trên trái xuống góc dưới phải đều bằng một. Đổi hàng cột vẫn thấy y nguyên. Một bảng vuông bằng chuyển vị của mình gọi là ma trận đối xứng."),
    p("Score the report (10, 15) with the transpose of W and we get twenty plus fifteen for thirty five and ten plus forty five for fifty five. That’s a long way from (3, 4). To undo the scoring we need a table with a different job.","Thử chấm lại báo cáo (10, 15) bằng W chuyển vị, ta được hai mươi cộng mười lăm là ba mươi lăm, rồi mười cộng bốn mươi lăm là năm mươi lăm. Rõ ràng chưa về (3, 4). Muốn hoàn tác phép chấm phải tìm một bảng làm việc khác."),
    h("A table that leaves tickets alone","Một bảng giữ nguyên phiếu"),
    p("To return the original three morning hours, take one copy of morning and zero copies of afternoon. Reverse the choices to keep the four afternoon hours. The rows (1, 0) and (0, 1) make the identity matrix I. Only entries on the main diagonal contain ones.","Muốn trả lại đúng ba giờ sáng, ta lấy một lần số sáng và không lần số chiều. Muốn giữ bốn giờ chiều thì làm ngược lại. Hai hàng (1, 0) và (0, 1) làm nên ma trận đơn vị I. Chỉ các ô trên đường chéo chính có số một."),
    p("If scoring and then undoing the score works like I on every ticket, we have a way back. For square W the undoing table is called its <strong>inverse</strong>, written W⁻¹. In W⁻¹ W = W W⁻¹ = I each adjacent pair denotes matrix multiplication. Either order leaves the original input intact.","Nếu chấm rồi gỡ cho mọi phiếu đều giống như đưa qua I, ta đã có cách quay về. Với W vuông, bảng gỡ gọi là <strong>nghịch đảo</strong>, viết W⁻¹. Trong W⁻¹ W = W W⁻¹ = I, mỗi cặp cạnh nhau là phép nhân ma trận, làm theo chiều nào cũng giữ nguyên đầu vào."),
    p("Triple preparation points and subtract handovers to get thirty minus fifteen, leaving fifteen. Why three? Each afternoon hour contributes one point and three handovers, so its effect disappears. Each morning hour leaves three times two minus one, or five. Dividing fifteen by five recovers three hours.","Lấy ba lần điểm chuẩn bị rồi trừ lượt bàn giao được ba mươi trừ mười lăm còn mười lăm. Vì sao chọn ba? Mỗi giờ chiều góp một điểm và ba lượt, nên phần chiều vừa bị xoá. Mỗi giờ sáng còn lại ba lần hai trừ một bằng năm, chia mười lăm cho năm được ba giờ."),
    p("Likewise twice the handovers minus preparation gives twenty. Divide by five for four afternoon hours. The undoing table has rows (3, −1) and (−1, 2), with the entire table divided by five. Scoring and recovering the tickets (1, 0) and (0, 1) separately checks both columns of the product.","Tương tự, hai lần lượt bàn giao trừ điểm chuẩn bị còn hai mươi, chia năm được bốn giờ chiều. Bảng gỡ có hàng đầu (3, −1) và hàng sau (−1, 2), rồi chia cả bảng cho năm. Thử chấm rồi gỡ riêng phiếu (1, 0) và (0, 1) sẽ kiểm được cả hai cột của tích."),
    h("Five shows up again on graph paper","Số năm còn hiện ra trên giấy ô ly"),
    p("Draw a unit square with one corner at the origin. Under W the horizontal edge goes to (2, 1), the vertical edge to (1, 3) and the opposite corner to (3, 4). Look at the empty spaces between this parallelogram and a rectangle three units wide and four high.","Vẽ hình vuông cạnh một với một góc tại gốc. Qua W, cạnh ngang thành (2, 1), cạnh dọc thành (1, 3), góc đối diện tới (3, 4). Hãy nhìn khoảng trống giữa hình bình hành mới và khung chữ nhật rộng ba cao bốn."),
    hinh({ x: [-1,5], y: [-1,5], vuong: true, ve: [{gay:[[0,0],[3,0],[3,4],[0,4],[0,0]],net:'dut'},{vung:[[0,0],[2,1],[3,4],[1,3]]},{gay:[[0,0],[2,1],[3,4],[1,3],[0,0]]},{doan:[[2,0],[2,1]],net:'dut'},{doan:[[2,1],[3,1]],net:'dut'},{doan:[[0,3],[1,3]],net:'dut'},{doan:[[1,3],[1,4]],net:'dut'}] }, "The parallelogram covers five square units", "Hình bình hành có diện tích bằng năm ô vuông"),
    p("The box has area twelve. Two triangles along the horizontal edges each have base two and height one, totaling two. Two side triangles each measure one by three and together cover three. Two unit squares remain in opposite corners. Subtract two, three and two from twelve to leave five.","Khung có diện tích mười hai. Hai tam giác sát cạnh ngang mỗi cái có đáy hai cao một nên cộng được hai, hai tam giác bên mỗi cái rộng một cao ba cộng được ba. Còn hai ô vuông đơn vị ở hai góc chéo nhau, lấy mười hai trừ hai, ba và hai còn năm."),
    p("The signed factor by which area changes is the <strong>determinant</strong>. For rows (a, b) and (c, d), write det = ad − bc. Multiply the main diagonal entries and subtract the product on the other diagonal. Here two times three minus one times one gives exactly five.","Hệ số nhân diện tích có tính cả dấu hướng gọi là <strong>định thức</strong>. Với bảng hai hàng (a, b) và (c, d), viết det = ad − bc, đọc là nhân hai ô đường chéo chính rồi trừ tích hai ô chéo kia. Ở đây hai nhân ba trừ một nhân một đúng bằng năm."),
    p("Swap the columns and the first and second steps trade roles. Walking around the shape in that new order reverses orientation and the determinant becomes minus five while area stays five. A table that simply doubles both axes would multiply area by four even though each edge only doubles.","Nếu đổi chỗ hai cột, bước thứ nhất và thứ hai đổi vai. Đi quanh hình theo thứ tự mới thì chiều quay đảo, định thức thành âm năm, diện tích vẫn là năm. Khi một bảng chỉ phóng đôi cả hai trục, diện tích tăng bốn lần chứ không phải hai lần."),
    h("When the square collapses","Khi giấy bị ép thành một đường"),
    p("A different printer reports total hours and twice total hours. Both (3, 4) and (4, 3) print as (7, 14). Each unit step now gives (1, 2). Count how many distinct dots remain of the four square corners.","Máy in khác chỉ báo tổng giờ và hai lần tổng giờ. Phiếu (3, 4) và (4, 3) cùng in ra (7, 14). Hai bước đơn vị giờ đều cho (1, 2). Tìm trên hình xem bốn đỉnh hình vuông còn mấy chấm khác nhau."),
    hinh({ x: [-1,4], y: [-1,5], vuong: true, ve: [{doan:[[0,0],[2,4]]},{diem:[[0,0],[1,2],[2,4]],mau:'cam'}] }, "Two corners meet at (1, 2) and area vanishes", "Hai đỉnh cùng tới (1, 2), diện tích về không"),
    p("Two corners coincide and the three distinct points lie on a line. Rows (1, 1) and (2, 2) give a determinant of two minus two, or zero. A square matrix with no inverse is called singular. No rule can tell which of two original tickets produced the very same printout.","Hai đỉnh trùng nhau, ba điểm còn lại thẳng hàng. Bảng có hai hàng (1, 1) và (2, 2) cho định thức hai trừ hai bằng không. Một ma trận vuông không có nghịch đảo gọi là suy biến. Không cách nào buộc một bản in duy nhất kể lại đúng cả hai phiếu gốc."),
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
    p("The first print shows the transpose and the accidental second scoring. Then eye builds I and allclose checks equality up to small floating point differences. The solve call directly finds an x whose W x gives report y. The det calls compute both determinants and round hides tiny representation errors.","Dòng đầu in W chuyển vị và kết quả chấm nhầm. Sau đó eye dựng I và allclose kiểm hai bảng có gần bằng nhau trong sai số tính số thực. Dòng solve tìm trực tiếp phiếu x sao cho W x bằng báo cáo y. Hàm det tính hai định thức, round bỏ phần lẻ do máy làm tròn."),
    p("If all we need is x, building the entire inverse with inv and multiplying by y computes extra columns and can introduce additional roundoff. In ML, when an update requires solving a square system with a unique answer, solve it directly. Near singular systems can remain sensitive to data errors even with solve.","Khi chỉ cần x, dựng cả nghịch đảo bằng inv rồi nhân với y khiến máy phải tìm nhiều cột không cần thiết và có thể thêm sai số. Trong ML, lúc cần tìm mức điều chỉnh phù hợp với một hệ vuông có nghiệm duy nhất, hãy giải trực tiếp. Ma trận gần suy biến vẫn có thể rất nhạy với sai số dữ liệu dù dùng solve."),
    p("Back at the broken printer we could ask for one different line, perhaps morning hours alone. Given three in the morning and seven in total, subtraction recovers four in the afternoon. Printing three times the total would only repeat what we already knew, even with three full lines on the report.","Trở lại máy in hỏng, có thể yêu cầu thêm đúng một dòng khác, chẳng hạn số giờ sáng. Khi biết ba giờ sáng và tổng bảy thì trừ ra bốn giờ chiều. In thêm ba lần tổng giờ vẫn chỉ nhắc lại cùng một điều, dù ta đã có tới ba dòng báo cáo."),
    p("Notice the word “every” in our requirement for undoing a score. If we test only (0, 0), any matrix will return zero, including a matrix that lost a direction. A second ticket with identical entries would still tell us little about a shift swap. A useful test needs a chance to fail in the particular way we suspect.","Để ý chữ “mọi” trong yêu cầu gỡ điểm. Nếu ta chỉ thử phiếu (0, 0) thì bất kỳ bảng nào nhân vào cũng cho lại không, kể cả bảng đã làm mất một hướng. Thử thêm phiếu có hai ô bằng nhau cũng khó phát hiện lỗi đổi ca. Một phép kiểm tốt cần có cơ hội thất bại đúng theo kiểu lỗi mình đang nghi."),
    p("For example the report for (1, 0) must be (2, 1). Applying the transpose to undo it yields five and five, enough to reject that proposed inverse immediately.","Chẳng hạn báo cáo của phiếu (1, 0) phải là (2, 1). Nếu lấy chuyển vị để gỡ, ta nhận năm và năm, đủ bác bỏ cách gỡ ấy ngay."),
    loi("A small determinant alone can look like lost information. Shrinking both axes equally makes area tiny and still permits inversion for nonzero scale. Consider units and sensitivity as well.","Thấy định thức nhỏ liền tuyên bố mất thông tin. Thu cả hai trục theo cùng tỉ lệ rất nhỏ làm diện tích bé đi mà vẫn đảo được nếu hệ số khác không. Cần xét cả thang đo và độ nhạy."),
  ],
  viec: [
    ["Exchange the columns of W, sketch the new shape and predict the determinant sign. Solve for the original report and see what happens to the shifts.","Đổi hai cột W, vẽ lại hình và dự đoán dấu định thức. Giữ báo cáo cũ rồi giải xem hai ca đổi ra sao."],
    ["Try the earlier quarter turn matrix. Test when transposing really does undo the operation and extract a value from a one element array.","Thử riêng bảng xoay một góc vuông ở bài 3.1. Kiểm khi nào chuyển vị thật sự gỡ được và lấy một nghiệm từ mảng một phần tử."],
  ],
  giai: [
    chay(`import numpy as np
V = np.array([[2,1],[1,3]])[:,::-1]
x = np.linalg.solve(V, [10,15])
print(round(np.linalg.det(V)), x, x[:1].item())
R = np.array([[0,-1],[1,0]])
print(np.allclose(R.T @ R, np.eye(2)))
print(np.allclose(V.T @ V, np.eye(2)))`, `-5 [4. 3.] 4.0
True
False`, 'python'),
    p("The column exchange reverses the recovered shifts. A rotation has perpendicular unit columns so its transpose gives the inverse. Use item() to extract the number from a single element array.","Hai cột đảo vai làm nghiệm đảo hai ca. Phép xoay có hai cột dài một và vuông góc nên chuyển vị nhân lại được I. Dùng item() để lấy số trong mảng có đúng một phần tử."),
  ],
  tuKiem: [
    [["What shape follows transposition?","Chuyển vị đổi kích thước thế nào?"],["Three rows of two become two rows of three. The cell count stays fixed.","Ba hàng hai cột thành hai hàng ba cột. Tổng số ô giữ nguyên."]],
    [["Can a matrix with a negative determinant have an inverse?","Định thức âm có đảo được không?"],["Yes, it is nonzero. The sign records reversed orientation.","Có vì nó khác không. Dấu âm chỉ chiều bị đảo."]],
    [["Does symmetry guarantee invertibility?","Đối xứng có bảo đảm nghịch đảo không?"],["A two by two table of ones is symmetric. Identical columns still lose a direction.","Bảng toàn số một cỡ hai nhân hai đối xứng. Hai cột trùng nhau nên vẫn mất hướng."]],
    [["Why test both unit steps?","Vì sao thử hai bước đơn vị?"],["Each reads one column. Both together check a two column map.","Mỗi bước đọc một cột. Hai bước kiểm hết bảng hai cột."]],
  ],
  phongVan: [
    [["How would you recover an input?","Em tìm lại đầu vào thế nào?"],["“I’d confirm a square system with a unique solution and use solve. Then I’d multiply back to check the report.”","“Em kiểm hệ vuông và có nghiệm duy nhất rồi dùng solve. Sau đó em nhân lại để kiểm báo cáo.”"]],
    [["How would you picture singularity?","Em giải thích suy biến bằng hình thế nào?"],["“I’d show two square edges collapsing onto one line. Multiple points can then produce the same record.”","“Em cho hai cạnh vuông rơi vào cùng một đường. Lúc đó nhiều điểm có thể in ra cùng kết quả.”"]],
  ],
  tiep: link("math-for-ml","math-ml-3-4-he-phuong-trinh","3.4 — Systems of linear equations and least squares","3.4 — Hệ phương trình tuyến tính và bình phương tối thiểu"),
  lien: [link("machine-learning","ml-1-1-vector-matrix","1.1 — Quick review: vectors and matrices (in depth → Math for ML)","1.1 — Ôn nhanh: vector và ma trận (học sâu → khoá Math for ML)"),
    link("math-for-ml","math-ml-4-1-doc-lap-hang","4.1 — Linear independence, basis, dimension and rank","4.1 — Độc lập tuyến tính, cơ sở, số chiều và hạng")],
});
