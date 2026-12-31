import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';

export const lesson2 = bai({
  may: true, phut: 30,
  lead: ["LabFlow has a new reporting screen. The coordinator used to get a message saying “open another room on shift two” and now all she sees is the number 5. Someone copied a formula and left out a crucial bit of notation. Reading it will also help us turn a line from a research paper into a Python loop.","Bên LabFlow vừa đổi mẫu báo cáo. Trước đây chị trực ban nhận được câu “mở thêm phòng vào ca hai”, giờ màn hình chỉ hiện số 5. Có người đã chép sai đúng một chữ trong công thức. Đọc được chữ ấy, ta còn dịch được cả một dòng trong bài báo nghiên cứu thành vòng lặp Python."],
  noiDung: [
    h("A ticket number and a number on a ticket","Số trên phiếu và số thứ tự của phiếu"),
    p("Three shifts have two, five and three bookings. Draw the bars in shift order and put your finger on the tallest one. Read across to the left from its tip and then trace down to the floor.","Ba ca có hai, năm và ba lượt đặt. Kẻ ba cột theo thứ tự ca rồi đặt ngón tay lên đỉnh cột cao nhất. Thử đọc từ đó sang trái một lần, xuống dưới một lần."),
    hinh({ truc: ["Shift","Ca","Bookings","Lượt đặt"], x: [0,4], y: [0,6], vuong: false, ve: [{cot:[[1,2],[3,3]]},{cot:[[2,5]],mau:'cam'},{doan:[[0,5],[2,5]],net:'dut'}] }, "Height counts bookings and position identifies a shift", "Chiều cao là lượt, vị trí là ca"),
    p("Across gives us five bookings and down gives us shift two. The operation <strong>max</strong> returns the largest value. Its cousin <strong>argmax</strong> asks which input produced that value. The first three letters stand for argument, the input you supply to look up an answer.","Nhìn sang trái thấy năm lượt, nhìn xuống thấy ca hai. Hàm <strong>max</strong> lấy giá trị lớn nhất, còn <strong>argmax</strong> hỏi đầu vào nào cho giá trị ấy. Chữ arg viết tắt của argument, tức đối số ta đưa vào để tra kết quả."),
    p("Call the whole list x and write the second count as x₂, pronounced “x sub two”. When we haven’t chosen a shift yet we write xᵢ. The little i below the line stands in for a position, or index. Read argmaxᵢ xᵢ as trying the possible shift numbers i and keeping a number that gives the highest count.","Gọi cả dãy là x, số lượt ở ca thứ hai là x₂, đọc là “x hai”. Khi chưa biết cần tra ca nào ta viết xᵢ, chữ i nhỏ bên dưới giữ chỗ cho số thứ tự gọi là chỉ số. Trong argmaxᵢ xᵢ, ta cho i chạy qua các ca và giữ lại i ứng với số lượt cao nhất."),
    p("Some days the third shift also reaches five. On paper both positions then qualify as maximizers, the inputs that attain the highest score. Software may return just one of them. How it breaks ties matters if only one crew gets extra help.","Có hôm ca ba cũng được năm lượt. Trên giấy cả hai ca đều đạt giá trị lớn nhất, tức cùng chạm mức cao nhất. Nếu phần mềm chỉ trả một ca thì cần biết nó xử lý hoà thế nào, nhất là khi chia thêm người."),
    h("One trip along the counter","Một vòng đi qua quầy"),
    p("For lunch orders we need the whole day. Start with zero, collect two at the first desk, add five at the second to reach seven and finish with three more for a total of ten. Watch how the running count changes after each stop along the line.","Muốn đặt cơm thì phải đếm cả ngày. Trước ca đầu có không suất, ghé quầy thứ nhất được hai, tới quầy thứ hai cộng năm thành bảy, tới quầy cuối cộng ba thành mười. Đường gấp khúc dưới đây ghi số đã cộng dồn sau mỗi lần ghé."),
    hinh({ truc: ["Desks visited","Số quầy đã ghé","Total","Tổng lượt"], x: [0,4], y: [0,11], vuong: false, ve: [{gay:[[0,0],[1,2],[2,7],[3,10]]},{diem:[[1,2],[2,7],[3,10]]}] }, "Running total from zero to ten visits", "Cộng dồn từ 0 tới 10 lượt"),
    p("The steepest segment goes from two to seven, a gain of five on shift two. The entire walk fits into <strong>Σᵢ₌₁ⁿ xᵢ</strong>. The capital Greek sigma says to add, the small print below starts i at one and the n above gives the last shift, here three. What follows is the quantity we add on each visit.","Đoạn dốc nhất đi từ hai lên bảy, tăng đúng năm ở ca hai. Cả chuyến đi được viết gọn thành <strong>Σᵢ₌₁ⁿ xᵢ</strong>. Chữ Hy Lạp sigma hoa bảo cộng, dưới chân là i bắt đầu từ một, trên đầu là n chỉ ca cuối, ở đây bằng ba. Đằng sau là số cần cộng mỗi lần."),
    p("Now pick one representative from each shift. Either of the first two choices can go with any of the next five, and each of those ten pairs has three possible partners at the last desk. That gives thirty groups. In Πᵢ₌₁ⁿ xᵢ the capital Greek pi means multiply over the same positions, so we begin with one.","Nếu cần chọn một người từ mỗi ca làm đại diện thì hai cách chọn đầu đều đi kèm được với cả năm cách chọn tiếp. Mười cặp ấy mỗi cặp lại ghép được với ba người cuối, thành ba mươi bộ. Đổi Σ thành Π, chữ pi hoa trong Πᵢ₌₁ⁿ xᵢ bảo nhân các số thay vì cộng, nên phải khởi đầu bằng một."),
    p("Suppose only shifts one and three are open. Their total is five. Name that collection S and read i ∈ S as “i belongs to S”. The statement ∀ i ∈ S, xᵢ ≥ 0 says that for every shift in S the count is at least zero. The upside down A requires checking them all. One negative count would refute the claim.","Chỉ tính các ca mở cửa là một và ba thì tổng còn năm. Gọi nhóm ca mở là S, câu i ∈ S đọc là i thuộc S. Câu ∀ i ∈ S, xᵢ ≥ 0 nói với mọi ca thuộc nhóm này, số lượt ít nhất bằng không. Chữ A lộn đầu nhắc ta kiểm hết, chỉ một ca âm cũng đủ bác câu trên."),
    h("When each ticket has several boxes","Khi một phiếu có nhiều ô"),
    p("The next day repeats the three shifts with one extra morning visit. To distinguish day two from shift two, many authors write the entire second record as x⁽²⁾. Parentheses around the raised number identify an observation in this convention. By comparison x₂² squares the second entry, giving five times five or 25. Check the author’s convention first.","Ngày thứ hai có ba ca giống ngày đầu, riêng ca sáng thêm một lượt. Để khỏi nhầm ngày hai với ca hai, nhiều tác giả ghi cả phiếu ngày hai là x⁽²⁾. Số hai nằm trong ngoặc đánh dấu mẫu dữ liệu, còn x₂² khi x₂ bằng năm là năm nhân năm được 25. Luôn xem tác giả quy ước trước."),
    bang([['Day','Ngày'],'1','2','3'],['1','2','5','3'],['2','<strong>3</strong>','5','3']),
    p("Call the table W. The bold entry W₂₁ sits in row two and column one. In Wᵢⱼ the i selects a row and j selects a column. Take the last two counts on day one, five and three, and imagine a rectangle with those side lengths. Its diagonal has length equal to the square root of 25 plus nine.","Gọi bảng là W, ô đậm W₂₁ nằm ở hàng hai, cột một. Viết Wᵢⱼ thì i chọn hàng, j chọn cột. Nếu chỉ lấy hai ô cuối ngày đầu được năm và ba, độ dài đường chéo hình chữ nhật cạnh năm và ba là căn của 25 cộng chín."),
    p("Double bars in ‖x‖₂ request that kind of length for the whole list, known as the L2 norm. For all three entries add the square of two to get 38 before taking the square root. The two outside the bars selects a measurement rule. The two in x₂ picks a shift.","Hai vạch đôi trong ‖x‖₂ yêu cầu đo độ dài cả dãy theo cách ấy, gọi là chuẩn L2. Với cả ba ô, cộng thêm bình phương của hai thành 38 rồi lấy căn. Số hai nằm ngoài vạch chọn cách đo, khác với số hai bên trong x₂ chọn ca."),
    h("Translating a scoring rule","Dịch một dòng tính điểm"),
    p("The desk awards one preparation point per visit on the outer shifts and two on the middle shift. That gives two plus ten plus three, or fifteen. This is the weighted sum you often see in ML papers. Each weight says how much one visit contributes.","Quầy muốn tính công chuẩn bị, mỗi lượt sáng và tối một điểm, buổi giữa hai điểm. Nhẩm ra hai cộng mười cộng ba được mười lăm. Đây là dạng tổng có trọng số hay gặp trong bài báo ML, mỗi trọng số cho biết một lượt đóng góp bao nhiêu."),
    p("In s = Σᵢ₌₁ⁿ wᵢxᵢ the letter s holds the final score. Putting two terms side by side asks us to multiply the weight w at position i by the count x at that same position before adding. A forecasting model can learn those weights from past days.","Viết s = Σᵢ₌₁ⁿ wᵢxᵢ, chữ s giữ điểm cuối. Hai chữ đứng cạnh nhau bảo nhân trọng số w ở ca i với số lượt x cùng ca rồi mới cộng. Trong một mô hình dự báo, máy có thể học chính những trọng số ấy từ các ngày đã qua."),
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
    p("The arrays preserve ticket order. The loop starts at zero and stops just before the array length, visiting all three shifts. The update inside the loop implements the term following sigma. The first print compares it with multiplying matching entries and summing in NumPy.","Hai mảng giữ đúng thứ tự của phiếu. Vòng lặp bắt đầu ở 0 và dừng trước độ dài mảng nên vẫn ghé đủ ba ca. Dòng cộng dồn chính là phần sau sigma, dòng in đầu đối chiếu với cách nhân từng cặp rồi cộng bằng NumPy."),
    p("The next line shows argmax returning position one. Adding one converts it to shift number two. The last line uses repr to inspect how Python represents a single NumPy value, revealing np.float64, a floating point number stored in 64 bits.","Dòng kế cho thấy argmax trả vị trí 1, cộng một mới ra tên ca 2. Dòng cuối dùng repr để xem cách Python biểu diễn một số đơn lẻ của NumPy, nên thấy cả kiểu np.float64, tức số thực lưu bằng 64 bit."),
    p("Try a small audit before trusting the new report. Pretend the middle desk needs no preparation and set its weight to zero. The booking count should stay at ten while the preparation score falls to five. If both drop, someone probably changed the attendance record while trying to change the way work is priced.","Một cách kiểm nhanh là giả vờ quầy giữa đóng cửa và đổi trọng số giữa thành không. Tổng lượt vẫn là mười nhưng điểm chuẩn bị chỉ còn năm. Nếu cả hai số cùng giảm, có lẽ ta đã sửa luôn số lượt trong lúc định sửa cách tính công."),
    p("This trick scales to a long paper. Ask which quantity should stay fixed when a term disappears and you can begin to separate observations from the rule used to score them.","Thử nghiệm này còn giúp đọc một bài báo dài. Chỉ cần hỏi bỏ một số hạng thì đại lượng nào phải đứng yên, ta đã tách được dữ liệu gốc khỏi cách chấm."),
    p("Where might you meet this sum in a research paper? In <a href=\"https://arxiv.org/html/1706.03762v7\">Attention Is All You Need</a>, part of the calculation pairs a row of query numbers with a row of lookup numbers. Zoom in on one pair and stop before scaling the score. For rows (1, 2, 1) and (2, 5, 3) the loop above gives precisely the raw score of fifteen.","Chỗ nào trong bài báo thật có phép cộng này? Trong <a href=\"https://arxiv.org/html/1706.03762v7\">Attention Is All You Need</a>, có bước lấy điểm bằng cách ghép một hàng số dùng để hỏi với một hàng số dùng để tra. Tạm chỉ nhìn một cặp hàng và dừng trước bước chia điểm. Nếu hai hàng là (1, 2, 1) và (2, 5, 3) thì đúng vòng lặp trên cho điểm 15."),
    p("Now i indexes positions within a row instead of shifts in a day. That’s enough to understand one score. Chapter 3 will show how the calculation handles many rows together.","Lúc ấy chữ i đếm vị trí trong hàng, thay vì đếm ca. Đọc đến đây đã đủ để hiểu một ô điểm, còn cách làm nhiều hàng cùng lúc sẽ rõ ở Chương 3."),
    loi("Starting the array at one to match a paper silently drops the morning shift. The remaining total can look plausible, so check the first contribution separately.","Thấy sách bắt đầu từ một liền dùng một làm vị trí đầu của mảng. Mất ca sáng mà tổng vẫn có vẻ hợp lý, nên hãy đối chiếu riêng số hạng đầu tiên."),
  ],
  viec: [
    ["Use three, five and five. Draw the bars and running totals and predict the tie result.","Thay phiếu bằng ba, năm, năm. Vẽ cả cột lẫn đường cộng dồn và dự đoán kết quả khi hoà."],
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
    p("The running line visits three, eight and thirteen. Equality finds both shifts at five while NumPy argmax picks the first occurrence of the maximum.","Đường đi qua ba, tám và mười ba. Hai ca sau cùng đạt năm nên phép so bằng tìm cả hai, còn argmax của NumPy lấy vị trí đầu trong hai vị trí hoà."),
  ],
  tuKiem: [
    [["Why initialize a product to one?","Vì sao khởi đầu tích bằng một?"],["Multiplication by one preserves the first factor. Starting with zero would wipe out every contribution.","Nhân một giữ nguyên thừa số đầu. Khởi đầu bằng không xoá sạch mọi đóng góp."]],
    [["What is W₁₂?","W₁₂ là mấy?"],["Row one is the first day. Its second column holds five.","Hàng một ứng với ngày đầu. Cột hai của hàng đó ghi năm."]],
    [["Can one positive shift verify ∀ here?","Một ca dương đủ kiểm ∀ chưa?"],["Two shifts are still unknown. A single negative count in the group would break the claim.","Vẫn còn hai ca chưa biết. Chỉ một số âm trong nhóm cũng làm mệnh đề sai."]],
    [["Does the square root of 38 count lunches?","Căn 38 có phải số suất ăn không?"],["It measures length by adding squares before taking a root. Lunches require the ordinary sum of ten.","Nó đo độ dài sau khi bình phương rồi cộng. Suất ăn cần cộng thẳng thành mười."]],
  ],
  phongVan: [
    [["How do you start reading a long sum?","Đọc tổng dài em bắt đầu ở đâu?"],["“I mark the running index and both endpoints. I expand two terms to see exactly what changes.”","“Em khoanh chỉ số chạy và hai đầu mút. Em viết riêng hai số hạng đầu để xem cái gì thay đổi.”"]],
    [["How would you investigate a wrong shift selection?","Báo cáo chọn sai ca, em kiểm gì?"],["“I’d print both value and position on a day with one clear peak. Then I’d use two equal peaks to check the tie rule.”","“Em in cả giá trị lẫn vị trí trên một ngày có đỉnh rõ. Rồi em thử ngày có hai đỉnh để kiểm quy tắc hoà.”"]],
  ],
  tiep: link("math-for-ml","math-ml-1-2-ham-so","1.2 — Functions as machines: domain, composition and plotting","1.2 — Hàm số như cỗ máy: miền xác định, hàm hợp và vẽ đồ thị"),
  lien: [link("machine-learning","ml-3-3-aggregation","3.3 — Aggregations: mean, sum, axis","3.3 — Tổng hợp: mean, sum, và trục (axis)")],
});
