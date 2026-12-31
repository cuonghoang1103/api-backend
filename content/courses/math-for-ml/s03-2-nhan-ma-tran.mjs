import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';

export const lesson11 = bai({
  may: true, phut: 30,
  lead: ["LabFlow wants two estimates for every room, preparation work and expected handovers, from its hours of support. The program gets room A right on its own but complains about incompatible shapes as soon as we submit three rooms together. We’ll use that first ticket as a reference so we can fix the layout without guessing which table to flip.","Quầy LabFlow muốn đổi số giờ hỗ trợ thành hai con số cho từng phòng, công chuẩn bị và số lượt bàn giao dự kiến. một người viết chương trình tính riêng phòng A thì đúng, gom cả ba phòng lại thì máy kêu hai hình dạng không khớp. Ta sẽ dùng chính phiếu A làm mốc để sửa mà không phải thử đảo bảng đến khi hết lỗi."],
  noiDung: [
    h("Put two rules beside the ticket","Đặt hai quy tắc cạnh phiếu"),
    p("Room A needs three hours in the morning and four later. To test the software the desk assigns two preparation points to a morning hour and one point to an afternoon hour. That makes six points in the morning and four more in the afternoon, ten altogether.","Phòng A cần 3 giờ sáng và 4 giờ chiều. Để thử phần mềm, quầy quy ước 1 giờ sáng tốn 2 điểm chuẩn bị, 1 giờ chiều tốn 1 điểm. Vậy có 6 điểm sáng và 4 điểm chiều, tất cả 10 điểm."),
    p("Each morning hour also implies one expected handover and each afternoon hour three, giving 3 + 12 = 15. Write those two rules as rows of a table W. Run your finger along the bold entries from left to right in ticket order.","Mỗi giờ sáng còn dự kiến một lần bàn giao và mỗi giờ chiều ba lần, được 3 + 12 = 15. Viết hai quy tắc thành hai hàng của bảng W bên dưới. Đặt ngón tay lên hai số đậm và đọc từ trái qua phải theo thứ tự trên phiếu."),
    bang([['Rule','Quy tắc'],['AM','Sáng'],['PM','Chiều']],[['Prep','Chuẩn bị'],'<strong>2</strong>','<strong>1</strong>'],[['Handover','Bàn giao'],'1','3']),
    p("Stand the ticket x up as a column. The product W x takes the dot product of each row of W with x, multiplying matching entries and adding as we did for vectors. Two rows give the output column (10, 15), one answer per question. This is the <strong>row by column</strong> view.","Nếu phiếu x dựng thành cột, phép nhân W x lấy từng hàng của W chấm với x. Chấm là nhân từng cặp rồi cộng như bài tích vô hướng. Hai hàng cho cột kết quả (10, 15), mỗi ô trả lời đúng một câu hỏi. Đó là cách nhìn <strong>hàng với cột</strong>."),
    h("Follow the contributions of a single hour","Đọc dọc theo những gì 1 giờ mang lại"),
    p("Ask the morning supervisor to explain it instead. Reading down column one, each hour contributes two points and one handover, so three hours supply (6, 3). The afternoon crew works out (4, 12). In the picture find the joint between these contributions before looking at the total.","Thử đổi người giải thích. Người phụ trách sáng nhìn dọc cột đầu thấy mỗi giờ đem lại 2 điểm và một lần bàn giao, nên 3 giờ góp (6, 3). Người trực chiều tính ra (4, 12). Trên hình, nhìn điểm nối giữa hai mũi tên trước khi nhìn tổng."),
    hinh({ truc: ["Prep points","Điểm chuẩn bị","Handovers","Lượt bàn giao"], x: [-1,13], y: [-1,17], vuong: true, ve: [{mui:[[0,0],[6,3]],chu:['AM','Sáng'],lech:[0,16]},{mui:[[6,3],[10,15]],chu:['PM','Chiều'],giua:true,mau:'cam',lech:[32,0]},{doan:[[0,0],[10,15]],net:'dut'}] }, "Morning reaches (6, 3), afternoon completes (10, 15)", "Sáng tới (6, 3), thêm chiều tới (10, 15)"),
    p("From that joint move four right and twelve up to land at (10, 15) again. This second reading treats the result as a <strong>combination of columns</strong> of W. Each entry on the slip says how many copies of its column we need. To see the effect of another afternoon hour on both outputs simply read the second column.","Từ điểm nối đi sang phải 4 và lên 12, ta lại tới (10, 15). Cách thứ 2 coi kết quả là <strong>tổ hợp các cột</strong> của W. Mỗi số trên phiếu cho biết cần mấy bản của cột tương ứng. Muốn biết thêm 1 giờ chiều ảnh hưởng cả hai đầu ra thế nào, chỉ cần đọc cột thứ hai."),
    p("The two axes here measure different quantities, so read contributions separately on each axis. Measuring the diagonal with a ruler and calling it total work would mix points with handovers. We can add these two vectors because both first entries count points and both second entries count handovers.","Hai trục hình vừa rồi đo hai thứ khác nhau, nên ta chỉ đọc đóng góp theo từng trục. Lấy thước đo độ dài rồi bảo đó là tổng công việc sẽ lẫn điểm với số lần. Cộng được hai vector ở đây vì ô thứ nhất của cả hai cùng là điểm và ô thứ hai cùng là lượt."),
    h("Clip two more tickets alongside","Kẹp thêm hai phiếu"),
    p("Place tickets B (2, 1) and C (1, 3) in the next two columns after A. Name this two by three table T. Its morning row reads 3, 2, 1 and its afternoon row reads 4, 1, 3. Now try working out preparation for all the rooms at once.","Đặt phiếu B (2, 1) và C (1, 3) thành hai cột tiếp theo sau A. Gọi bảng 2 hàng 3 cột này là T. Hàng sáng ghi 3, 2, 1, hàng chiều ghi 4, 1, 3. Lần này thử tính một lúc công chuẩn bị cho cả ba phòng."),
    bang(['T','A','B','C'],[['AM','Sáng'],'<strong>3</strong>','2','1'],[['PM','Chiều'],'<strong>4</strong>','1','3']),
    p("Double the morning row to get 6, 4, 2 and add the afternoon row for 10, 5, 5. That’s our third view. Each row of W T is a <strong>combination of rows</strong> of T with coefficients from one row of W. For handovers take the morning row plus three afternoon rows to obtain 15, 5, 10.","Nhân đôi hàng sáng thành 6, 4, 2 rồi cộng hàng chiều được 10, 5, 5. Đó là cách thứ ba, mỗi hàng của kết quả W T là <strong>tổ hợp các hàng</strong> của T, hệ số lấy từ một hàng W. Hàng bàn giao lấy hàng sáng cộng ba lần hàng chiều nên ra 15, 5, 10."),
    p("The fourth reading helps when we need a separate report for each shift. Keep the morning column of W and the morning row of T. Multiply each number in that column by the entire row. We get a table whose first row is 6, 4, 2 and whose second is 3, 2, 1. Spreading a column over a row this way is called an outer product.","Cách thứ 4 dành cho lúc cần tách riêng công của từng ca trên toàn bộ báo cáo. Giữ cột sáng của W và hàng sáng của T, nhân từng số trong cột với cả hàng. Được một bảng có hàng đầu 6, 4, 2 và hàng sau 3, 2, 1. Cách trải một cột với một hàng thành bảng như vậy gọi là tích ngoài."),
    p("Afternoon supplies 4, 1, 3 on top and 12, 3, 9 below. Add the two tables cell by cell to recover the complete report. All four methods reorganize the same small multiplications. The handover entry for A should always be fifteen.","Ca chiều cho hàng đầu 4, 1, 3 và hàng sau 12, 3, 9. Cộng hai bảng theo từng ô là có lại báo cáo hoàn chỉnh. Cả 4 cách chỉ đổi thứ tự nhìn những phép nhân đã làm, nên ô đếm bàn giao ở A phải luôn bằng 15."),
    h("Why must the inside dimensions match?","Hai số ở giữa phải khớp vì đâu?"),
    p("If a rule lists two prices but the ticket supplies three quantities, where is the third price? A 2 × 2 W fits a 2 × 3 T because each rule gets exactly two shifts. The outer numbers left over are two questions and three rooms.","Một quy tắc có 2 giá mà phiếu lại đưa 3 lượng thì giá thứ 3 ở đâu? Bảng W cỡ 2 × 2 ghép được với T cỡ 2 × 3 vì mỗi hàng quy tắc nhận đúng hai ca. Hai số bên ngoài còn lại là hai câu hỏi và ba phòng."),
    p("In general (m × k) @ (k × n) gives (m × n). Here m counts rows on the left, n counts columns on the right and k counts the pairs multiplied for each entry. The at sign asks NumPy for matrix multiplication. If the operation fails, look for the two dimensions that should both equal k before rearranging any tickets.","Viết tổng quát (m × k) @ (k × n) cho (m × n). Chữ m đếm hàng bên trái, n đếm cột bên phải, còn k đếm số cặp phải nhân cho mỗi ô. Dấu @ bảo NumPy nhân hai ma trận. Khi máy báo lỗi, cứ tìm hai số k đáng lẽ phải bằng nhau trước khi thử đổi cách xếp phiếu."),
    p("In lesson 3.1, X puts one room in each row. With W @ X we try to pair 2 columns of W with 3 rows of X, so NumPy reports “mismatch in its core dimension … size 3 is different from 2”. The same mismatch gives “shapes not aligned” with np.dot. To put rooms in columns, swap rows and columns by transposing X to get X.T, our T. To keep rooms in rows, use X @ W.T.","Bảng X ở bài 3.1 đặt mỗi phòng trên một hàng. Khi viết W @ X, ta ghép hai cột của W với ba hàng của X nên NumPy báo “mismatch in its core dimension … size 3 is different from 2”. Hàm np.dot báo “shapes not aligned” cho cùng lỗi ấy. Muốn đặt phòng theo cột thì đổi hàng thành cột, gọi là chuyển vị, để có X.T chính là T. Muốn giữ phòng theo hàng thì dùng X @ W.T."),
    chay(`import numpy as np
W = np.array([[2,1],[1,3]])
X = np.array([[3,4],[2,1],[1,3]])
T = X.T
print(W @ X[0])
print(W @ T)
am = np.outer(W[:,0], T[0])
pm = np.outer(W[:,1], T[1])
print(np.array_equal(am+pm, W @ T))
print(X @ W.T + [1,0])`, `[10 15]
[[10  5  5]
 [15  5 10]]
True
[[11 15]
 [ 6  5]
 [ 6 10]]`, 'python'),
    p("After importing NumPy we store the rules in W, put the tickets in X and transpose it to make T. The first print checks room A alone and the next covers all three rooms. The two outer calls build separate shift reports and array_equal checks their sum against W @ T. The last line keeps rooms in rows and adds 1 opening point per room.","Sau khi nhập NumPy, ta ghi quy tắc vào W, xếp phiếu vào X rồi chuyển vị để có T. Dòng in đầu kiểm riêng phòng A, dòng sau tính cả ba phòng. Hai lệnh outer tạo bảng đóng góp sáng và chiều, còn array_equal kiểm tổng của chúng có đúng bằng W @ T không. Dòng cuối giữ phòng theo hàng và cộng thêm 1 điểm mở cửa cho từng phòng."),
    p("A neural layer often starts with y = W x + b. The output is y, W stores learned weights, x is the input and b adds a separate offset called a bias for each output. With b equal to (1, 0), A becomes (11, 15).","Trong mạng nơ-ron, một tầng thường bắt đầu bằng y = W x + b. Chữ y là phiếu ra, W chứa các trọng số máy học được, x là đầu vào và b là khoản cộng riêng cho từng đầu ra, gọi là bias. Với b bằng (1, 0), A đổi thành (11, 15)."),
    p("PyTorch uses this layout in nn.Linear(in, out). Here in counts the two shifts and out counts the two answers. The stored weight has shape (out, in), with one row per answer. For rooms in rows, the layer computes X @ W.T + b, so the printed weight can look transposed compared with the table on the right of X. See the <a href=\"https://docs.pytorch.org/docs/2.16/generated/torch.nn.Linear.html\">PyTorch reference</a>.", "Trong nn.Linear(in, out) của PyTorch, in đếm hai ca đầu vào, còn out đếm hai câu trả lời. Trọng số được lưu theo shape (out, in), mỗi hàng ứng với một câu trả lời. Khi mỗi phòng nằm trên một hàng, tầng này tính X @ W.T + b. Vì thế bảng in ra trông như bị chuyển vị nếu ta đang so với bảng ngay bên phải X. Xem <a href=\"https://docs.pytorch.org/docs/2.16/generated/torch.nn.Linear.html\">tài liệu PyTorch</a>."),
    h("Combining floor plan operations","Ghép thao tác trên sơ đồ"),
    p("Send a desk at (2, 1) through the horizontal doubling S and then the quarter turn R. It visits (4, 1) and ends at (−1, 4). Follow both paths to see whether reversing the order gets us there too.","Thử đưa bàn (2, 1) qua phép kéo ngang gấp đôi S rồi xoay trái một góc vuông R. Bàn đi qua (4, 1) tới (−1, 4). Theo dõi hai đường trên hình để xem đổi thứ tự có còn tới cùng chỗ không."),
    hinh({ x: [-3,5], y: [-1,5], vuong: true, ve: [{gay:[[2,1],[4,1],[-1,4]]},{gay:[[2,1],[-1,2],[-2,2]],mau:'cam'},{diem:[[-1,4]],chu:'RS'},{diem:[[-2,2]],chu:'SR',mau:'cam'}] }, "Stretch then turn and turn then stretch end apart", "Kéo rồi xoay và xoay rồi kéo cho 2 đích khác nhau"),
    p("Turning first gives (−1, 2) and stretching then gives (−2, 2). So read R S x from right to left with S acting on x first. We can multiply R by S in advance and reuse the combined table for many desks as long as we preserve the order.","Xoay trước được (−1, 2) rồi kéo ngang đến (−2, 2). Vì thế trong R S x ta đọc từ phải qua trái, S chạm x trước. Có thể nhân R với S trước để cất riêng bảng ghép cho nhiều bàn, miễn giữ thứ tự."),
    p("For a quick audit of the multiroom report, replace the entire afternoon row of T with zeros. Only the morning contribution should remain. If room A still shows fifteen handovers instead of three, we may be reading a stale result or the program may be obtaining afternoon data from somewhere else.","Một cách kiểm báo cáo nhiều phòng là gạch ngang cả hàng chiều của T rồi thay bằng số 0. Khi đó chỉ còn bảng đóng góp buổi sáng. Nếu phòng A vẫn hiện 15 lượt bàn giao thay vì 3, có thể đang xem kết quả cũ hoặc chương trình đã lấy dữ liệu chiều từ chỗ khác."),
    loi("Our original W happens to be unchanged by transposing, so X @ W appears correct. Test a table with unequal entries off the diagonal to catch that mistake.","Bảng W ban đầu tình cờ giống hệt khi chuyển vị, nên viết X @ W vẫn cho đáp số đúng. Thử một bảng có hai số ngoài đường chéo khác nhau mới bắt được lỗi ấy."),
  ],
  viec: [
    ["Change handovers per morning hour from one to four. Work out all tickets including opening work and compare the row and column arrangements.","Đổi số lần bàn giao mỗi giờ sáng từ 1 thành 4. Tính cả ba phiếu có cộng điểm mở cửa rồi so hai cách đặt phòng theo hàng và theo cột."],
    ["Print the report missing a transpose. Use one entry for A to expose the mistake and check both transformation orders.","In cả báo cáo quên chuyển vị. Dùng một ô của A để chỉ ra nhầm lẫn và kiểm thêm hai thứ tự xoay kéo."],
  ],
  giai: [
    chay(`import numpy as np
X = np.array([[3,4],[2,1],[1,3]])
W = np.array([[2,1],[4,3]])
b = np.array([1,0])
Y = X @ W.T + b
assert np.array_equal(Y.T, W @ X.T + b[:,None])
print(Y)
print(X @ W + b)
R, S = np.array([[[0,-1],[1,0]], [[2,0],[0,1]]])
print(R @ S @ [2,1], S @ R @ [2,1])`, `[[11 24]
 [ 6 11]
 [ 6 13]]
[[23 15]
 [ 9  5]
 [15 10]]
[-1  4] [-2  2]`, 'python'),
    p("We enter X, change the handover rule in W and store the opening charge in b. The Y line works by room rows. The assertion checks the column version, using b[:,None] to put each offset on the correct output row. The prints show that A should have 11 preparation points. Missing the transpose charges 4 times the afternoon hours and gives 23. Finally we enter R and S and try both orders on (2, 1).", "Ta nhập X, đổi hệ số bàn giao trong W và ghi khoản mở cửa vào b. Dòng Y tính theo hàng, còn assert kiểm cách tính theo cột với b[:,None] để mỗi khoản cộng đi theo đúng đầu ra. Hai dòng in cho thấy A phải có 11 điểm chuẩn bị. Quên chuyển vị thì máy lấy 4 lần số giờ chiều nên báo 23. Cuối cùng ta nhập R và S rồi thử hai thứ tự trên cùng điểm (2, 1)."),
  ],
  tuKiem: [
    [["How many products form one report entry?","Một ô báo cáo dùng mấy tích?"],["Two shifts give two products. Room count changes how many slips we process.","Hai ca cho hai tích. Số phòng chỉ thay đổi số phiếu."]],
    [["What does a column of W mean?","Một cột W có nghĩa gì?"],["It records contributions from one hour in that shift. Each row concerns one output type.","Nó ghi đóng góp của 1 giờ thuộc ca đó. Mỗi hàng nói về một loại đầu ra."]],
    [["Can elementwise * replace @?","Nhân từng ô bằng * có thay @ được không?"],["The star never sums over shifts. Even if sizes allow it, the reduction is missing.","Dấu sao chưa cộng theo ca. Kể cả khi kích thước cho phép, kết quả còn thiếu bước gom."]],
    [["Does the bias depend on attendance?","Bias có phụ thuộc số khách không?"],["The offset is added even at 0 input. All rooms share it here.","Khoản b được cộng cả khi x bằng 0. Mỗi phòng dùng cùng khoản ấy trong ví dụ."]],
  ],
  phongVan: [
    [["How do you read a shape error?","Em đọc lỗi shape ra sao?"],["“I label each dimension with its meaning. I check that the paired axes describe the same quantity before transposing anything.”","“Em viết tên trục cạnh từng kích thước. Em kiểm hai trục đem nhân có cùng ý nghĩa trước khi đổi chiều bảng.”"]],
    [["How might you optimize consecutive linear maps?","Em tối ưu hai phép tuyến tính liên tiếp thế nào?"],["“I’d check for an activation between the two maps. If both are linear and we reuse them for many tickets, I’d try multiplying the tables in advance and measure the runtime.”","“Em xem giữa hai phép có hàm kích hoạt nào làm đổi quy luật không. Nếu chỉ có hai phép tuyến tính và phải dùng lại cho nhiều phiếu, em thử nhân sẵn hai bảng rồi đo thời gian chạy.”"]],
  ],
  tiep: link("math-for-ml","math-ml-3-3-chuyen-vi-nghich-dao","3.3 — Transpose, identity, inverse and determinant","3.3 — Chuyển vị, ma trận đơn vị, nghịch đảo và định thức"),
  lien: [link("machine-learning","ml-3-2-broadcasting","3.2 — Broadcasting and vectorized operations","3.2 — Broadcasting và phép toán vector hoá"),
    link("math-for-ml","math-ml-10-4-attention-toan","10.4 — Attention as matrix math: QKᵀ, scaling by √d and softmax","10.4 — Attention dưới góc nhìn toán: QKᵀ, chia √d và softmax")],
});
