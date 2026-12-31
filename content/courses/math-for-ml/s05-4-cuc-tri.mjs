import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow is trying different opening times to cut waiting. The program finds zero slope and stops, yet the dispatcher can get a better schedule by trying just one more minute. We’ll learn to tell a valley from a peak or a flat stretch and estimate a small change before running the model again.","LabFlow thử dời giờ mở cửa để khách đỡ chờ. Chương trình báo độ dốc bằng không rồi dừng, nhưng người trực chỉ cần thử thêm một phút là được lịch tốt hơn. Ta sẽ học cách phân biệt đáy, đỉnh và đoạn thoải, rồi ước lượng một thay đổi nhỏ trước khi chạy lại mô hình."],
  noiDung: [
    h("Where did the search stop?",
      "Đứng yên ở đâu trên đường?"),
    p("Take the current opening as a reference and try opening one, two and three minutes later. The penalties are one, zero and one. Two minutes looks best because a move either way makes things worse. Reverse the scoring by subtracting the penalty from four to get satisfaction, and those same trials give three, four and three. Compare the two curves at minute two.",
      "Chọn giờ hiện tại làm mốc và thử mở muộn thêm một, hai rồi ba phút. Điểm phạt lần lượt là một, không và một. Hai phút có vẻ tốt nhất vì dịch sang bên nào cũng tệ hơn. Lật cách chấm, lấy bốn trừ điểm phạt để tính điểm hài lòng, ba kết quả thành ba, bốn và ba. Hãy so hai đường tại cùng phút thứ hai."),
    hinh({x:[-.5,4.5],y:[-1,5],ve:[{ham:x=>(x-2)**2,tu:0,den:4},{ham:x=>4-(x-2)**2,tu:0,den:4,mau:'cam'},{doan:[[1.3,0],[2.7,0]],net:'dut'},{doan:[[1.3,4],[2.7,4]],net:'dut'},{diem:[[2,0],[2,4]]}]},'Both tangents are horizontal at two. One point is lowest and the other highest.','Cả hai tiếp tuyến nằm ngang ở phút hai. Một điểm thấp nhất, một điểm cao nhất.'),
    p("A valley is a <strong>local minimum</strong> if no nearby point is lower and a peak is a <strong>local maximum</strong> if no nearby point is higher. Nearby matters because a better time might lie farther away. If the choice wins against every allowed opening time it is a global optimum.",
      "Đáy là <strong>cực tiểu</strong> nếu quanh nó không có điểm thấp hơn, đỉnh là <strong>cực đại</strong> nếu quanh nó không có điểm cao hơn. Chữ “quanh” quan trọng vì đằng xa có thể còn lịch tốt hơn. Nếu so với mọi giờ được phép mà vẫn tốt nhất thì mới gọi là tối ưu toàn cục."),
    p("The penalty rule takes the minutes x, subtracts two and squares the difference, written f(x) = (x − 2)². Its derivative is twice that difference so it vanishes at two. Satisfaction moves in the opposite direction and also has zero slope there. A point with zero derivative is called a stationary point, which tells us only that the tangent is horizontal.",
      "Quy tắc tạo đường phạt là lấy số phút x trừ hai rồi bình phương, viết f(x) = (x − 2)². Đạo hàm là hai lần phần lệch nên bằng không ở hai. Điểm hài lòng đi ngược lại nên độ dốc cũng bằng không ở đó. Một điểm có đạo hàm bằng không gọi là điểm dừng, tên này chỉ cho biết tiếp tuyến nằm ngang."),
    h("Is the slope increasing?",
      "Độ dốc có đang tăng không?"),
    p("On the penalty curve the slopes at minutes one, two and three are −2, 0 and 2. Every minute the slope gains two. The rate of change of the slope itself is the <strong>second derivative</strong>, written f″(x), read as f double prime at x. Its units here are points per minute squared.",
      "Trên đường phạt, đi qua phút một, hai, ba thì độ dốc lần lượt là −2, 0, 2. Mỗi phút độ dốc tăng hai. Tốc độ thay đổi của chính độ dốc là <strong>đạo hàm bậc hai</strong>, viết f″(x), đọc là f hai phẩy tại x. Ở đây đơn vị là điểm trên phút bình phương."),
    p("At a stationary point, a positive second derivative means the slope goes from negative to positive in this smooth example, giving a valley. A negative one gives the reverse and a peak. But what if that too is zero? Look at the curve through the origin below and cover everything outside the interval from −1 to 1.",
      "Ngay điểm dừng, nếu đạo hàm bậc hai dương thì độ dốc đi từ âm sang dương trong trường hợp trơn đang xét, ta ở đáy. Âm thì ngược lại, ta ở đỉnh. Còn nếu nó cũng bằng không thì sao? Nhìn đường qua gốc dưới đây, lấy hai ngón tay che phần ngoài khoảng từ −1 đến 1."),
    hinh({x:[-1.6,1.6],y:[-3,3],ve:[{ham:x=>x**3,tu:-1.4,den:1.4},{doan:[[-1,0],[1,0]],mau:'cam'},{diem:[[-1,-1],[0,0],[1,1]]}]},'The cubic flattens at zero and keeps climbing.','Đường lập phương thoải ở không rồi vẫn leo tiếp.'),
    p("The dots have heights −1, 0 and 1. This curve multiplies three copies of x, written x³. Its derivative is 3x² and the next derivative is 6x, three times the square of x followed by six times x. Both are zero at the origin yet moving left still finds lower values and moving right finds higher ones.",
      "Ba chấm có độ cao −1, 0 và 1. Đường này lấy x nhân chính nó ba thừa số, viết x³. Đạo hàm là 3x² và đạo hàm tiếp là 6x, đọc là ba lần bình phương x rồi sáu lần x. Cả hai bằng không ở gốc nhưng đi trái vẫn gặp số thấp hơn và đi phải gặp số cao hơn."),
    p("Switch to the fourth power and both derivatives still vanish at the origin, yet values on both sides are positive. The second derivative test is inconclusive in these cases. Go back to comparing nearby values or check whether the slope changes sign.",
      "Thay bằng luỹ thừa bốn thì hai đạo hàm cũng bằng không ở gốc mà hai bên đều dương. Bài kiểm bằng đạo hàm bậc hai khi ấy chưa kết luận được. Có thể quay lại việc so giá trị hai phía, hoặc xem dấu của độ dốc có đổi không."),
    h("One minimum or a whole interval?",
      "Một đáy hay cả một khoảng đáy?"),
    p("Suppose a one-minute deviation either way is free, so every opening time from −1 to 1 scores zero. Beyond that, charge the square of the excess only. Imagine stretching a thread between any two points on the curve and check whether the curve ever sticks up above the thread.",
      "Nếu mở sớm hay muộn một phút đều được miễn phạt, các giờ từ −1 tới 1 đều đạt không. Ra ngoài thì chỉ phạt bình phương phần vượt. Hãy căng một sợi chỉ giữa hai điểm bất kỳ trên đường và nhìn xem đường có nhô lên trên sợi chỉ không."),
    hinh({x:[-3,3],y:[-.5,4.5],ve:[{ham:x=>Math.max(0,Math.abs(x)-1)**2,tu:-3,den:3},{doan:[[-2,1],[3,4]],mau:'cam'},{diem:[[-1,0],[1,0]]}]},'The graph stays below the chord and has an entire flat bottom.','Đường nằm dưới dây nối và có cả một khoảng đáy phẳng.'),
    p("If for every pair of points on an interval the graph stays at or below the connecting segment, the function is <strong>convex</strong> there. Every local minimum is global because a lower point farther away would force the graph down along that thread right next to where you stand. The picture also shows that many minima can coexist.",
      "Nếu với mọi cặp điểm trên một khoảng, đồ thị không vượt đoạn nối hai đầu thì hàm <strong>lồi</strong> trên khoảng ấy. Mỗi đáy địa phương đều là đáy toàn cục, vì nếu có điểm thấp hơn ở xa, sợi chỉ dẫn tới đó đã buộc đường hạ xuống ngay gần chỗ đứng. Nhưng hình cho thấy có thể có nhiều đáy."),
    p("If the interior always lies strictly below the thread for distinct endpoints, the function is strictly convex. Then if a minimum exists it is unique, because two equal minima would force an even lower value between them. Our first quadratic has that property. The exponential on the whole real line is strictly convex yet never reaches zero however far left you go.",
      "Nếu luôn nằm hẳn dưới dây ở phần giữa hai đầu khác nhau thì gọi là lồi nghiêm ngặt. Lúc ấy nếu có đáy thì chỉ có một, vì hai đáy bằng nhau sẽ buộc ở giữa còn thấp hơn. Đường bình phương ban đầu có tính chất này. Hàm mũ trên cả trục số lại lồi nghiêm ngặt mà không chạm được mức không dù đi xa mãi về bên trái."),
    p("Try the thread test on the original square. At minutes one and three both ends are one unit high, so at minute two the thread is still at one while the actual graph touches zero. On the satisfaction curve the thread reaches only three and the middle rises to four. The very same optimal schedule therefore has to be described together with whether we’re raising or lowering the score.",
      "Ta có thể thử quy tắc sợi chỉ ngay trên đường bình phương. Hai đầu ở phút một và ba cùng cao một, nên ở phút hai sợi chỉ vẫn cao một trong khi đường thật chạm không. Với đường hài lòng, sợi chỉ cao ba mà giữa đường vồng lên bốn. Bởi vậy cùng một lịch tối ưu nhưng cách phát biểu bài toán phải đi kèm việc muốn tăng hay giảm điểm."),
    h("Estimate the cost before moving the schedule",
      "Ước tính tiền phạt trước khi dời lịch"),
    p("At minute three the score is one and the slope is two. Move another half minute and following the tangent predicts two points. The actual value is 1.5 squared, or 2.25. Look at the gap at minute 3.5 below, the part we missed by treating the slope as fixed.",
      "Đang ở phút ba, điểm là một và dốc hai. Thêm nửa phút, cứ đi thẳng theo tiếp tuyến thì dự đoán được hai điểm. Tính thật lại được 1,5 bình phương là 2,25. Nhìn khoảng hở ở phút 3,5 trên hình, đó là phần bị bỏ khi giả sử độ dốc đứng yên."),
    hinh({x:[2,4],y:[-.3,4.3],ve:[{ham:x=>(x-2)**2,tu:2,den:4},{doan:[[2.5,0],[4,3]],mau:'cam'},{doan:[[3.5,2],[3.5,2.25]],mau:'la'},{diem:[[3,1],[3.5,2.25]]}]},'At 3.5 the tangent undershoots by a quarter of a point.','Ở phút 3,5 tiếp tuyến thiếu một phần tư điểm.'),
    p("The slope rises steadily from two to three, averaging 2.5. The extra cost over our estimate is half a unit of slope times half a minute, exactly one quarter. This is the idea of a Taylor approximation, replacing a curve near the current point with a simple one matching its value and a few early derivatives.",
      "Độ dốc tăng đều từ hai tới ba nên trung bình là 2,5. Phần tăng thêm so với dự tính là nửa đơn vị độ dốc nhân nửa phút, đúng một phần tư. Đó là ý tưởng xấp xỉ Taylor, thay đường quanh chỗ đứng bằng một đường đơn giản có cùng giá trị và vài đạo hàm đầu."),
    p("Write f(x + h) ≈ f(x) + f′(x)h + f″(x)h²/2. For a step h from x, start with the old value and add slope times step, stopping there for first order. Add half the second derivative times the squared step for second order. The approximate sign warns that on other curves a long step can miss badly.",
      "Viết f(x + h) ≈ f(x) + f′(x)h + f″(x)h²/2. Đi bước h từ x thì lấy điểm cũ cộng độ dốc nhân bước, dừng ở đó là bậc một. Cộng thêm nửa đạo hàm bậc hai nhân bình phương bước là bậc hai. Dấu gần bằng nhắc rằng với đường khác, đi xa có thể sai nhiều."),
    chay(`import numpy as np
for h in np.array([.5, .25, .125]):
    linear = 1 + 2*h
    print(h, linear, linear + h*h, (3+h-2)**2)`, `0.5 2.0 2.25 2.25
0.25 1.5 1.5625 1.5625
0.125 1.25 1.265625 1.265625`, 'python'),
    p("Each row prints the step, straight estimate, curved estimate and actual value. The last two agree because the original curve is already quadratic. In training, a local estimate suggests a trial move while evaluating the new loss tells us whether it really helped.",
      "Mỗi hàng in bước, ước lượng thẳng, ước lượng có độ cong rồi giá trị thật. Hai cột cuối trùng vì đường gốc đã là bậc hai. Trong huấn luyện, ước lượng gần giúp chọn hướng thử, còn tính loss mới cho biết bước vừa đi có thật sự tốt."),
    loi("Solving only for zero slope overlooks opening restrictions. If the allowed delay runs from zero to one minute, minute one wins despite a negative slope. Include both endpoints and any corners without derivatives.",
      "Chỉ giải đạo hàm bằng không rồi quên giờ mở cửa bị giới hạn. Nếu chỉ được dời từ không đến một phút thì lịch tốt nhất ở phút một dù độ dốc còn âm. Cần so cả hai đầu khoảng và các góc không có đạo hàm."),
    p("When the software can try half minutes but the schedule accepts only whole minutes, the continuous answer needs one more check. Suppose the minimum occurs at minute 2.4 and each side charges the squared distance from that minimum. Minute two costs 0.16 points and minute three costs 0.36. In this case minute two wins.",
      "Khi phần mềm cho phép thử bước nửa phút nhưng lịch thật chỉ nhận phút nguyên, kết quả tính liên tục còn cần một lần đối chiếu nữa. Giả sử đáy nằm ở phút 2,4 và mỗi bên phạt bình phương khoảng cách tới đáy. Lịch phút hai mất 0,16 điểm, lịch phút ba mất 0,36 điểm. Trong trường hợp này phút hai thắng."),
    p("If opening early keeps an entire team on duty while opening late delays just one visitor, the rules on the two sides may differ. Rounding to the nearest minute can then be misleading. Recomputing the cost for the two feasible times next to the minimum gives the dispatcher a concrete reason for the choice.",
      "Nếu mở sớm làm cả đội phải trực thêm còn mở muộn chỉ làm một người chờ, điểm phạt hai bên có thể khác quy tắc. Khi ấy lấy số nguyên gần nhất chưa chắc tốt. Tính điểm lại trên hai lịch được phép gần đáy sẽ cho người trực lý do cụ thể để chọn."),
  ],
  phut: 30, may: true,
  viec: [
    ["Try the cube around one, where the value is one, slope three and second derivative six. Predict both orders for a full step and a half step.","Thử đường lập phương quanh một, nơi điểm bằng một, dốc ba và đạo hàm hai bằng sáu. Dự đoán bậc một và hai cho bước một rồi nửa bước."],
    ["Compare errors as you halve the step twice. Expand three factors to identify the missing piece.","So sai số khi chia đôi bước hai lần. Khai triển ba ngoặc để tìm phần còn thiếu."],
  ],
  giai: [
    p("Second order gives one plus three steps plus three squared steps. Multiplying all three factors leaves an extra cubed step, so halving the step divides the missing part by eight.",
      "Bậc hai cho một cộng ba lần bước cộng ba lần bước bình phương. Nhân ba ngoặc còn thêm bước lập phương nên giảm bước một nửa sẽ giảm phần thiếu tám lần."),
    chay(`for h in (1., .5, .25):
    first = 1 + 3*h
    second = first + 3*h*h
    exact = (1+h)**3
    print(h, first, second, exact, exact-second)`, `1.0 4.0 7.0 8.0 1.0
0.5 2.5 3.25 3.375 0.125
0.25 1.75 1.9375 1.953125 0.015625`, 'python'),
  ],
  tuKiem: [
    [["Is zero slope enough for a minimum?","Đạo hàm bằng không đã đủ để kết luận đang ở đáy chưa?"],["No, a peak can be horizontal too. Inspect both sides.","Không, đỉnh cũng có thể nằm ngang. Cần xem thêm hai phía."]],
    [["Can a convex curve have two minima?","Lồi có thể có hai đáy không?"],["Yes, then everything between them also minimises it. The grace period illustrates this.","Có, khi đó đoạn giữa cũng đạt đáy. Luật miễn phạt minh hoạ điều ấy."]],
    [["Does zero second derivative rule out a minimum?","Đạo hàm hai bằng không có loại được đáy?"],["No, the fourth power still bottoms at zero. The test is inconclusive.","Không, luỹ thừa bốn vẫn có đáy ở không. Phép thử này chưa đủ."]],
    [["What does first order Taylor need?","Taylor bậc một cần gì?"],["It needs the current value and slope. Those determine the tangent.","Cần điểm và độ dốc tại chỗ. Đó là hai dữ kiện xác định tiếp tuyến."]],
  ],
  phongVan: [
    [["How would you check an early stop?","Em kiểm kết quả tối ưu bị dừng sớm ra sao?"],["“I’d try small feasible moves either way and measure loss again. I’d check boundaries and flat regions before declaring a minimum.”","“Em thử dịch nhẹ cả hai chiều hợp lệ rồi đo lại loss. Em cũng kiểm biên và vùng phẳng trước khi gọi đó là đáy.”"]],
    [["Why distrust Taylor for a long step?","Vì sao em không tin dự báo Taylor cho bước lớn?"],["“It matches just a few derivatives at my starting point. I’d compare the prediction with actual loss and shorten the step if they differ substantially.”","“Nó chỉ khớp vài đạo hàm ngay chỗ đứng. Em sẽ so dự báo với loss thật và rút bước nếu chúng lệch nhiều.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-5-tich-phan", "5.5 — Integrals as area and expectation (intuition only)", "5.5 — Tích phân như diện tích và kỳ vọng (chỉ trực giác)"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
