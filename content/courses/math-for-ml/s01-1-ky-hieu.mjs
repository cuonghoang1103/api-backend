import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';

export const lesson2 = bai({
  may: true, phut: 30,
  lead: ["LabFlow has a new reporting screen. The coordinator used to get a message saying “open another room on shift 2” and now all she sees is the number 5. Someone copied a formula and left out a crucial bit of notation. Reading it will also help us turn a line from a research paper into a Python loop.","Bên LabFlow vừa đổi mẫu báo cáo. Trước đây chị trực ban nhận được câu “mở thêm phòng vào ca 2”, giờ màn hình chỉ hiện số 5. Có người đã chép sai đúng một chữ trong công thức. Đọc được chữ ấy, ta còn dịch được cả một dòng trong bài báo nghiên cứu thành vòng lặp Python."],
  noiDung: [
    h("A ticket number and a number on a ticket","Số trên phiếu và số thứ tự của phiếu"),
    p("Three shifts have 2, 5 and 3 bookings. Draw the bars in shift order and put your finger on the tallest one. Read across to the left from its tip and then trace down to the floor.","Ba ca có 2, 5 và 3 lượt đặt. Kẻ ba cột theo thứ tự ca rồi đặt ngón tay lên đỉnh cột cao nhất. Thử đọc từ đó sang trái một lần, xuống dưới một lần."),
    hinh({ tenX: [[1,["Shift 1","Ca 1"]],[2,["Shift 2","Ca 2"]],[3,["Shift 3","Ca 3"]]], truc: ["Shift","Ca","Bookings","Lượt đặt"], x: [0,4], y: [0,6], vuong: false, ve: [{cot:[[1,2],[3,3]]},{cot:[[2,5]],mau:'cam'},{doan:[[0,5],[2,5]],net:'dut'}] }, "Height counts bookings and position identifies a shift", "Chiều cao là lượt, vị trí là ca"),
    p("Across gives us 5 bookings and down gives us shift 2. The operation <strong>max</strong> returns the largest value. Its cousin <strong>argmax</strong> asks which input produced that value. The first three letters stand for argument, the input you supply to look up an answer.","Nhìn sang trái thấy 5 lượt, nhìn xuống thấy ca 2. Hàm <strong>max</strong> lấy giá trị lớn nhất, còn <strong>argmax</strong> hỏi đầu vào nào cho giá trị ấy. Chữ arg viết tắt của argument, tức đối số ta đưa vào để tra kết quả."),
    p("Call the whole list x and write the second count as x₂, pronounced “x sub two”. When we haven’t chosen a shift yet we write xᵢ. The little i below the line stands in for a position, or index. Read argmaxᵢ xᵢ as trying the possible shift numbers i and keeping a number that gives the highest count.","Gọi cả dãy là x, số lượt ở ca thứ hai là x₂, đọc là “x 2”. Khi chưa biết cần tra ca nào ta viết xᵢ, chữ i nhỏ bên dưới giữ chỗ cho số thứ tự gọi là chỉ số. Trong argmaxᵢ xᵢ, ta cho i chạy qua các ca và giữ lại i ứng với số lượt cao nhất."),
    p("Some days the third shift also reaches 5. On paper both positions then qualify as maximizers, the inputs that attain the highest score. Software may return just one of them. How it breaks ties matters if only one crew gets extra help.","Có hôm ca 3 cũng được 5 lượt. Trên giấy cả hai ca đều đạt giá trị lớn nhất, tức cùng chạm mức cao nhất. Nếu phần mềm chỉ trả một ca thì cần biết nó xử lý hoà thế nào, nhất là khi chia thêm người."),
    h("One trip along the counter","Một vòng đi qua quầy"),
    p("The coordinator wants to order lunch for the whole day, so she walks from desk to desk keeping a running count. Her ledger starts at 0. The first desk contributes 2, the next adds 5 to reach 7, and the last adds 3 for a total of 10. Which visit produces the steepest rise?","Chị trực ban muốn đặt cơm cho cả ngày nên ghé từng quầy để cộng dồn. Trước khi đi, sổ ghi 0 suất. Quầy đầu báo 2, quầy giữa thêm 5 thành 7, quầy cuối thêm 3 thành 10. Nhìn đường gấp khúc xem lần ghé nào làm số suất tăng mạnh nhất."),
    hinh({ truc: ["Desks visited","Số quầy đã ghé","Total","Tổng lượt"], x: [0,4], y: [0,11], vuong: false, ve: [{gay:[[0,0],[1,2],[2,7],[3,10]]},{diem:[[1,2],[2,7],[3,10]]}] }, "Running total from 0 to ten visits", "Cộng dồn từ 0 tới 10 lượt"),
    p("The steepest segment goes from two to seven, a gain of five on shift two. The entire walk fits into <strong>Σᵢ₌₁ⁿ xᵢ</strong>. The capital Greek sigma says to add, the small print below starts i at one and the n above gives the last shift, here three. What follows is the quantity we add on each visit.","Đoạn dốc nhất đi từ 2 lên 7, tăng đúng 5 ở ca 2. Cả chuyến đi được viết gọn thành <strong>Σᵢ₌₁ⁿ xᵢ</strong>. Chữ Hy Lạp sigma hoa bảo cộng, dưới chân là i bắt đầu từ 1, trên đầu là n chỉ ca cuối, ở đây bằng 3. Đằng sau là số cần cộng mỗi lần."),
    p("Now pick one representative from each shift. Either of the first two choices can go with any of the next five, and each of those ten pairs has three possible partners at the last desk. That gives thirty groups. In Πᵢ₌₁ⁿ xᵢ the capital Greek pi means multiply over the same positions, so we begin with one.","Nếu cần chọn một người từ mỗi ca làm đại diện thì hai cách chọn đầu đều đi kèm được với cả 5 cách chọn tiếp. 10 cặp ấy mỗi cặp lại ghép được với ba người cuối, thành 30 bộ. Đổi Σ thành Π, chữ pi hoa trong Πᵢ₌₁ⁿ xᵢ bảo nhân các số thay vì cộng, nên phải khởi đầu bằng 1."),
    p("If only shifts 1 and 3 are open, the total drops to 5. Call the open shifts S and read i ∈ S as “i belongs to S”. The statement ∀ i ∈ S, xᵢ ≥ 0 says every shift in S has at least 0 visits. The upside down A asks us to check both shifts because a single negative count would refute the claim.","Nếu chỉ tính hai ca mở cửa là ca 1 và ca 3 thì tổng còn 5. Gọi nhóm ca mở là S, câu i ∈ S đọc là i thuộc S. Câu ∀ i ∈ S, xᵢ ≥ 0 nói rằng với mọi ca trong S, số lượt đều từ 0 trở lên. Chữ A lộn đầu nhắc ta kiểm hết cả hai ca, vì chỉ cần một số âm là câu ấy sai."),
    h("When each ticket has several boxes","Khi một phiếu có nhiều ô"),
    p("The next day repeats the three shifts with one extra morning visit. To distinguish day two from shift 2, many authors write the entire second record as x⁽²⁾. Parentheses around the raised number identify an observation in this convention. By comparison x₂² squares the second entry, giving 5 × 5 = 25. Check the author’s convention first.","Ngày thứ 2 có ba ca giống ngày đầu, riêng ca sáng thêm 1 lượt. Để khỏi nhầm ngày 2 với ca 2, nhiều tác giả ghi cả phiếu ngày 2 là x⁽²⁾. Số 2 nằm trong ngoặc đánh dấu mẫu dữ liệu, còn x₂² khi x₂ bằng 5 là 5·5 được 25. Luôn xem tác giả quy ước trước."),
    bang([['Day','Ngày'],'1','2','3'],['1','2','5','3'],['2','<strong>3</strong>','5','3']),
    p("Call the table W. The bold entry W₂₁ sits in row two and column one. In Wᵢⱼ the i selects a row and j selects a column. Take the last two counts on day one, five and three, and imagine a rectangle with those side lengths. Its diagonal has length equal to the square root of 25 plus nine.","Gọi bảng là W, ô đậm W₂₁ nằm ở hàng 2, cột 1. Viết Wᵢⱼ thì i chọn hàng, j chọn cột. Nếu chỉ lấy hai ô cuối ngày đầu được 5 và 3, độ dài đường chéo hình chữ nhật cạnh 5 và 3 là căn bậc hai của tổng 25 + 9."),
    p("To measure the whole ticket we add the square of 2 to 34, giving 38 before taking the square root. The double bars in ‖x‖₂ enclose the whole list x. The 2 outside selects this particular rule, the L2 norm. In x₂ the same digit identifies the second shift instead.","Nếu muốn đo cả phiếu, ta cộng thêm bình phương của 2 vào 34, được 38 rồi lấy căn. Hai vạch trong ‖x‖₂ ôm cả dãy x, còn số 2 bên ngoài cho biết ta dùng cách đo vừa rồi, gọi là chuẩn L2. Cũng là số 2 nhưng trong x₂ nó chỉ ca thứ hai."),
    h("Translating a scoring rule","Dịch một dòng tính điểm"),
    p("The desk awards one preparation point per visit on the outer shifts and two on the middle shift. That gives 2 + 10 + 3 = 15. This is the weighted sum you often see in ML papers. Each weight says how much one visit contributes.","Quầy muốn tính công chuẩn bị, mỗi lượt sáng và tối một điểm, buổi giữa 2 điểm. Nhẩm ra 2 + 10 + 3 được 15. Đây là dạng tổng có trọng số hay gặp trong bài báo ML, mỗi trọng số cho biết 1 lượt đóng góp bao nhiêu."),
    p("In s = Σᵢ₌₁ⁿ wᵢxᵢ the letter s holds the final score. Putting two terms side by side asks us to multiply the weight w at position i by the count x at that same position before adding. A forecasting model can learn those weights from past days.","Viết s = Σᵢ₌₁ⁿ wᵢxᵢ, chữ s giữ điểm cuối. 2 chữ đứng cạnh nhau bảo nhân trọng số w ở ca i với số lượt x cùng ca rồi mới cộng. Trong một mô hình dự báo, máy có thể học chính những trọng số ấy từ các ngày đã qua."),
    chay(`import numpy as np
x = np.array([2, 5, 3])
w = np.array([1, 2, 1])
s = 0
for i in range(len(x)):
    s += w[i] * x[i]
print(s, (w*x).sum())
print(x.max(), x.argmax(), x.argmax()+1)
print(repr(np.float64(1.5)))`, `15 15
5 1 2
np.float64(1.5)`, 'python'),
    p("The arrays preserve ticket order. The loop starts at 0 and stops just before the array length, visiting all three shifts. The update inside the loop implements the term following sigma. The first print compares it with multiplying matching entries and summing in NumPy.","Hai mảng giữ đúng thứ tự của phiếu. Vòng lặp bắt đầu ở 0 và dừng trước độ dài mảng nên vẫn ghé đủ ba ca. Dòng cộng dồn chính là phần sau sigma, dòng in đầu đối chiếu với cách nhân từng cặp rồi cộng bằng NumPy."),
    p("The next line shows argmax returning position 1. Adding 1 converts it to shift number 2. The last line uses repr to inspect how Python represents a single NumPy value, revealing np.float64, a floating point number stored in 64 bits.","Dòng kế cho thấy argmax trả vị trí 1, cộng 1 mới ra tên ca 2. Dòng cuối dùng repr để xem cách Python biểu diễn một số đơn lẻ của NumPy, nên thấy cả kiểu np.float64, tức số thực lưu bằng 64 bit."),
    p("Suppose the middle desk has already been set up, so each visit there now costs 0 preparation points. All the guests still arrive. The count should stay at 10 while the preparation score falls to 5. If both drop, we probably changed attendance while trying to change the scoring rule.","Giả sử quầy giữa đã có người chuẩn bị sẵn nên mỗi lượt ở đó được tính 0 điểm. Khách vẫn đến đủ, vậy tổng lượt phải giữ nguyên ở 10 còn điểm chuẩn bị chỉ còn 5. Nếu cả hai số cùng giảm thì có lẽ ta đã sửa nhầm số khách trong lúc định đổi cách tính công."),
    p("This trick scales to a long paper. Ask which quantity should stay fixed when a term disappears and you can begin to separate observations from the rule used to score them.","Thử nghiệm này còn giúp đọc một bài báo dài. Chỉ cần hỏi bỏ một số hạng thì đại lượng nào phải đứng yên, ta đã tách được dữ liệu gốc khỏi cách chấm."),
    p("Where might you meet this sum in a research paper? In <a href=\"https://arxiv.org/html/1706.03762v7\">Attention Is All You Need</a>, part of the calculation pairs a row of query numbers with a row of lookup numbers. Zoom in on one pair and stop before scaling the score. For rows (1, 2, 1) and (2, 5, 3) the loop above gives precisely the raw score of fifteen.","Chỗ nào trong bài báo thật có phép cộng này? Trong <a href=\"https://arxiv.org/html/1706.03762v7\">Attention Is All You Need</a>, có bước lấy điểm bằng cách ghép một hàng số dùng để hỏi với một hàng số dùng để tra. Tạm chỉ nhìn một cặp hàng và dừng trước bước chia điểm. Nếu hai hàng là (1, 2, 1) và (2, 5, 3) thì đúng vòng lặp trên cho điểm 15."),
    p("Now i indexes positions within a row instead of shifts in a day. That’s enough to understand one score. Chapter 3 will show how the calculation handles many rows together.","Lúc ấy chữ i đếm vị trí trong hàng, thay vì đếm ca. Đọc đến đây đã đủ để hiểu một ô điểm, còn cách làm nhiều hàng cùng lúc sẽ rõ ở Chương 3."),
    loi("Starting the array at one to match a paper silently drops the morning shift. The remaining total can look plausible, so check the first contribution separately.","Thấy sách bắt đầu từ 1 liền dùng 1 làm vị trí đầu của mảng. Mất ca sáng mà tổng vẫn có vẻ hợp lý, nên hãy đối chiếu riêng số hạng đầu tiên."),
  ],
  viec: [
    ["Use 3, 5 and 5. Draw the bars and running totals and predict the tie result.","Thay phiếu bằng 3, 5, 5. Vẽ cả cột lẫn đường cộng dồn và dự đoán kết quả khi hoà."],
    ["Keep the weights and calculate both totals and the number of possible delegations with a loop. Print all winning shifts and compare with argmax.","Giữ trọng số cũ, tính cả tổng thường, tổng có trọng số và số cách chọn đại diện bằng vòng lặp. In mọi ca đạt đỉnh rồi so với argmax."],
  ],
  giai: [
    chay(`import numpy as np
x = np.array([3, 5, 5])
total = score = 0
ways = 1
for n, w in zip(x, [1, 2, 1]):
    total += n
    score += n*w
    ways *= n
    print(total)
print(score, ways, np.flatnonzero(x == x.max())+1, x.argmax()+1)`, `3
8
13
18 75 [2 3] 2`, 'python'),
    p("For the new ticket we start both sums at 0 and the product at 1. Zip pairs the counts with the weights so the loop can update all three quantities. The running totals are 3, 8 and 13. In the final print flatnonzero finds both shifts with 5 bookings, while argmax selects the first of the tied shifts.", "Sau khi ghi phiếu mới, ta khởi đầu 2 tổng bằng 0 và số cách chọn bằng 1. Hàm zip ghép lượt đặt với trọng số từng ca để vòng lặp cập nhật cả ba số. Dòng in trong vòng lặp cho đường đi qua 3, 8 và 13. Ở dòng cuối, flatnonzero tìm đủ hai ca có 5 lượt, còn argmax chỉ chọn ca đầu trong hai ca hoà."),
  ],
  tuKiem: [
    [["Why initialize a product to one?","Vì sao khởi đầu tích bằng 1?"],["Multiplication by one preserves the first factor. Starting with zero would wipe out every contribution.","Nhân 1 giữ nguyên thừa số đầu. Khởi đầu bằng 0 xoá sạch mọi đóng góp."]],
    [["What is W₁₂?","W₁₂ là mấy?"],["Row one is the first day. Its second column holds 5.","Hàng 1 ứng với ngày đầu. Cột 2 của hàng đó ghi 5."]],
    [["Can one positive shift verify ∀ here?","Một ca dương đủ kiểm ∀ chưa?"],["One shift in S is still unchecked. A negative count there would refute the claim about every shift in S.","Trong S vẫn còn một ca chưa kiểm. Nếu ca đó có số lượt âm thì câu nói về mọi ca trong S đã sai."]],
    [["Does the square root of 38 count lunches?","Căn 38 có phải số suất ăn không?"],["It measures length by adding squares before taking a root. Lunches require the ordinary sum of 10.","Nó đo độ dài sau khi bình phương rồi cộng. Suất ăn cần cộng thẳng thành 10."]],
  ],
  phongVan: [
    [["How do you start reading a long sum?","Đọc tổng dài em bắt đầu ở đâu?"],["“I mark the running index and both endpoints. I expand two terms to see exactly what changes.”","“Em khoanh chỉ số chạy và hai đầu mút. Em viết riêng hai số hạng đầu để xem cái gì thay đổi.”"]],
    [["How would you investigate a wrong shift selection?","Báo cáo chọn sai ca, em kiểm gì?"],["“I’d print both value and position on a day with one clear peak. Then I’d use two equal peaks to check the tie rule.”","“Em in cả giá trị lẫn vị trí trên một ngày có đỉnh rõ. Rồi em thử ngày có hai đỉnh để kiểm quy tắc hoà.”"]],
  ],
  tiep: link("math-for-ml","math-ml-1-2-ham-so","1.2 — Functions as machines: domain, composition and plotting","1.2 — Hàm số như cỗ máy: miền xác định, hàm hợp và vẽ đồ thị"),
  lien: [link("machine-learning","ml-3-3-aggregation","3.3 — Aggregations: mean, sum, axis","3.3 — Tổng hợp: mean, sum, và trục (axis)")],
});
