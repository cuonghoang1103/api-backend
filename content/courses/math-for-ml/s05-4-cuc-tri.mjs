import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow is trying different opening times to cut waiting. The program finds zero slope and stops, yet the dispatcher can get a better schedule by trying just one more minute. We’ll learn to tell a valley from a peak or a flat stretch and estimate a small change before running the model again.","LabFlow thử dời giờ mở cửa để khách đỡ chờ. Chương trình báo độ dốc bằng 0 rồi dừng, nhưng người trực chỉ cần thử thêm 1 phút là được lịch tốt hơn. Ta sẽ học cách phân biệt đáy, đỉnh và đoạn thoải, rồi ước lượng 1 thay đổi nhỏ trước khi chạy lại mô hình."],
  noiDung: [
    h("Where did the search stop?",
      "Đứng yên ở đâu trên đường?"),
    p("Try opening 1, 2 and 3 minutes later. LabFlow reports penalties of 1, 0 and 1. A delay of 2 minutes looks best because moving either way costs visitors more. Subtract each penalty from 4 to get satisfaction ratings of 3, 4 and 3. Look at minute 2 on both curves to see why the same schedule sits at the bottom of one and the top of the other.",
      "Thử mở cửa muộn hơn hiện tại 1, 2 rồi 3 phút, LabFlow tính điểm phạt lần lượt là 1, 0 và 1. Mốc 2 phút có vẻ tốt nhất vì dịch sang bên nào khách cũng chịu thêm điểm phạt. Nếu lấy 4 trừ điểm phạt để tính điểm hài lòng, ta được 3, 4 và 3. Nhìn hai đường tại phút 2 xem vì sao cùng một lịch lại nằm ở đáy đường này và đỉnh đường kia."),
    hinh({x:[-.5,4.5],y:[-1,5],ve:[{ham:x=>(x-2)**2,tu:0,den:4},{ham:x=>4-(x-2)**2,tu:0,den:4,mau:'cam'},{doan:[[1.3,0],[2.7,0]],net:'dut'},{doan:[[1.3,4],[2.7,4]],net:'dut'},{diem:[[2,0],[2,4]]}]},'Both tangents are horizontal at 2. One point is lowest and the other highest.','Cả hai tiếp tuyến nằm ngang ở phút 2. 1 điểm thấp nhất, 1 điểm cao nhất.'),
    p("A valley is a <strong>local minimum</strong> if no nearby point is lower and a peak is a <strong>local maximum</strong> if no nearby point is higher. Nearby matters because a better time might lie farther away. If the choice wins against every allowed opening time it is a global optimum.",
      "Đáy là <strong>cực tiểu</strong> nếu quanh nó không có điểm thấp hơn, đỉnh là <strong>cực đại</strong> nếu quanh nó không có điểm cao hơn. Chữ “quanh” quan trọng vì đằng xa có thể còn lịch tốt hơn. Nếu so với mọi giờ được phép mà vẫn tốt nhất thì mới gọi là tối ưu toàn cục."),
    p("For a delay of x minutes, subtract 2 and square the difference to get the penalty f(x) = (x − 2)². The slope is twice the difference and vanishes at x = 2. Satisfaction moves in the opposite direction, so its slope also vanishes there. A zero derivative gives us a stationary point, which tells us only that the tangent is horizontal.",
      "Với số phút dời lịch x, ta lấy x trừ 2 rồi bình phương để tính điểm phạt, viết f(x) = (x − 2)². Độ dốc bằng hai lần phần lệch nên tại x = 2 nó bằng 0. Điểm hài lòng đổi theo chiều ngược lại nên độ dốc ở đó cũng bằng 0. Chỗ có đạo hàm bằng 0 gọi là điểm dừng, tên này chỉ cho biết tiếp tuyến nằm ngang."),
    h("Is the slope increasing?",
      "Độ dốc có đang tăng không?"),
    p("On the penalty curve the slopes at minutes 1, 2 and 3 are −2, 0 and 2. Every minute the slope gains 2. The rate of change of the slope itself is the <strong>second derivative</strong>, written f″(x), read as f double prime at x. Its units here are points per minute squared.",
      "Trên đường phạt, đi qua phút 1, 2, 3 thì độ dốc lần lượt là −2, 0, 2. Mỗi phút độ dốc tăng 2. Tốc độ thay đổi của chính độ dốc là <strong>đạo hàm bậc hai</strong>, viết f″(x), đọc là f hai phẩy tại x. Ở đây đơn vị là điểm phạt trên phút bình phương."),
    p("Around minute 2 the penalty slope changes from negative to positive because the second derivative is 2. We descend and then climb, finding a minimum. Satisfaction has second derivative −2, so we climb and then descend, finding a maximum. What if both derivatives vanish? Look at the curve below and cover everything outside the interval from −1 to 1.",
      "Quanh phút 2, độ dốc đường phạt đổi từ âm sang dương vì đạo hàm bậc hai là 2. Ta đi xuống rồi đi lên nên gặp đáy. Đường hài lòng có đạo hàm bậc hai là −2, nên đi lên rồi xuống và gặp đỉnh. Nếu cả độ dốc lẫn đạo hàm bậc hai đều bằng 0 thì sao? Nhìn đường qua gốc bên dưới, thử che phần ngoài khoảng từ −1 đến 1."),
    hinh({x:[-1.6,1.6],y:[-3,3],ve:[{ham:x=>x**3,tu:-1.4,den:1.4},{doan:[[-1,0],[1,0]],mau:'cam'},{diem:[[-1,-1],[0,0],[1,1]]}]},'The cubic flattens at 0 and keeps climbing.','Đường lập phương thoải ở 0 rồi vẫn leo tiếp.'),
    p("The dots have heights −1, 0 and 1. This curve multiplies three copies of x, written x³. Its derivative is 3x² and the next derivative is 6x, 3 times the square of x followed by 6 times x. Both are 0 at the origin yet moving left still finds lower values and moving right finds higher ones.",
      "3 chấm có độ cao −1, 0 và 1. Đường này lấy x nhân chính nó 3 thừa số, viết x³. Đạo hàm là 3x² và đạo hàm tiếp là 6x, đọc là ba lần bình phương x rồi 6 lần x. Cả hai bằng 0 ở gốc nhưng đi trái vẫn gặp số thấp hơn và đi phải gặp số cao hơn."),
    p("Switch to the fourth power and both derivatives still vanish at the origin, yet values on both sides are positive. The second derivative test is inconclusive in these cases. Go back to comparing nearby values or check whether the slope changes sign.",
      "Thay bằng luỹ thừa 4 thì 2 đạo hàm cũng bằng 0 ở gốc mà hai bên đều dương. Bài kiểm bằng đạo hàm bậc hai khi ấy chưa kết luận được. Có thể quay lại việc so giá trị hai phía, hoặc xem dấu của độ dốc có đổi không."),
    h("One minimum or a whole interval?",
      "1 đáy hay cả một khoảng đáy?"),
    p("Suppose a one-minute deviation either way is free, so every opening time from −1 to 1 scores 0. Beyond that, charge the square of the excess only. Imagine stretching a thread between any two points on the curve and check whether the curve ever sticks up above the thread.",
      "Nếu mở sớm hay muộn 1 phút đều được miễn phạt, các giờ từ −1 tới 1 đều đạt 0. Ra ngoài thì chỉ phạt bình phương phần vượt. Hãy căng một sợi chỉ giữa 2 điểm bất kỳ trên đường và nhìn xem đường có nhô lên trên sợi chỉ không."),
    hinh({x:[-3,3],y:[-.5,4.5],ve:[{ham:x=>Math.max(0,Math.abs(x)-1)**2,tu:-3,den:3},{doan:[[-2,1],[3,4]],mau:'cam'},{diem:[[-1,0],[1,0]]}]},'The graph stays below the chord and has an entire flat bottom.','Đường nằm dưới dây nối và có cả một khoảng đáy phẳng.'),
    p("A function is <strong>convex</strong> on an interval when the graph stays at or below the segment joining any two points there. Think of a bowl, with f″ ≥ 0 wherever the second derivative exists, meaning the slope never decreases along a smooth stretch. A lower spot farther away would force the curve down along the thread right next to our starting point. So every local minimum is global, but the picture shows that several can coexist.",
      "Nếu với mọi cặp điểm trên một khoảng, đồ thị không vượt đoạn nối hai đầu thì hàm <strong>lồi</strong> trên khoảng ấy. Trong khoá này, hàm lồi (convex) cong như lòng bát, với f″ ≥ 0 ở những nơi có đạo hàm bậc hai, tức độ dốc không giảm. Nếu có chỗ thấp hơn ở xa, sợi chỉ dẫn tới đó đã buộc đường hạ xuống ngay gần chỗ đứng. Vì vậy đáy địa phương cũng là đáy toàn cục, nhưng hình cho thấy có thể có nhiều đáy."),
    p("If the interior always lies strictly below the thread for distinct endpoints, the function is strictly convex. Then if a minimum exists it is unique, because two equal minima would force an even lower value between them. Our first quadratic has that property. The exponential on the whole real line is strictly convex yet never reaches 0 however far left you go.",
      "Nếu luôn nằm hẳn dưới dây ở phần giữa hai đầu khác nhau thì gọi là lồi nghiêm ngặt. Lúc ấy nếu có đáy thì chỉ có 1, vì 2 đáy bằng nhau sẽ buộc ở giữa còn thấp hơn. Đường bình phương ban đầu có tính chất này. Hàm mũ trên cả trục số lại lồi nghiêm ngặt mà không chạm được mức 0 dù đi xa mãi về bên trái."),
    p("Try the thread test on the original square. At minutes 1 and 3 both ends are 1 unit high, so at minute 2 the thread is still at 1 while the actual graph touches 0. On the satisfaction curve the thread reaches only 3 and the middle rises to 4. The very same optimal schedule therefore has to be described together with whether we’re raising or lowering the score.",
      "Ta có thể thử quy tắc sợi chỉ ngay trên đường bình phương. Hai đầu ở phút 1 và 3 cùng cao 1, nên ở phút 2 sợi chỉ vẫn cao 1 trong khi đường thật chạm 0. Với đường hài lòng, sợi chỉ cao 3 mà giữa đường vồng lên 4. Bởi vậy cùng một lịch tối ưu nhưng cách phát biểu bài toán phải đi kèm việc muốn tăng điểm hài lòng hay giảm điểm phạt."),
    h("Estimate the cost before moving the schedule",
      "Ước tính điểm phạt trước khi dời lịch"),
    p("At minute 3 LabFlow charges 1 penalty point and the slope is 2 points per minute. Follow the tangent for another 0.5 minutes and we predict 1 + 2·0.5 = 2 points. The actual charge is 1.5² = 2.25. Look at the gap at minute 3.5 to see what we missed by holding the slope fixed.",
      "Đang ở phút 3, LabFlow tính 1 điểm phạt và độ dốc là 2 điểm phạt mỗi phút. Nếu mở muộn thêm 0,5 phút và cứ đi thẳng theo tiếp tuyến, ta dự đoán 1 + 2·0,5 = 2 điểm phạt. Tính thật lại được 1,5² = 2,25. Nhìn khoảng hở ở phút 3,5 để thấy phần bị bỏ khi giả sử độ dốc đứng yên."),
    hinh({x:[2,4],y:[-.3,4.3],ve:[{ham:x=>(x-2)**2,tu:2,den:4},{doan:[[2.5,0],[4,3]],mau:'cam'},{doan:[[3.5,2],[3.5,2.25]],mau:'la'},{diem:[[3,1],[3.5,2.25]]}]},'At 3.5 the tangent undershoots by 0.25 points.','Ở phút 3,5 tiếp tuyến thiếu 0,25 điểm phạt.'),
    p("During that half minute the slope rises steadily from 2 to 3, averaging 2.5. We missed 0.5 points per minute for 0.5 minutes, or 0.5·0.5 = 0.25 points. That’s the idea of a Taylor approximation. Replace the curve near our starting point with a simpler one that matches its value and a few derivatives.",
      "Trong 0,5 phút ấy, độ dốc tăng đều từ 2 tới 3 nên trung bình là 2,5. So với dự tính, ta thiếu 0,5 điểm phạt mỗi phút trong 0,5 phút, tức 0,5·0,5 = 0,25 điểm phạt. Đó là ý tưởng xấp xỉ Taylor, thay đường quanh chỗ đứng bằng đường đơn giản có cùng giá trị và vài đạo hàm đầu."),
    p("Write f(x + h) ≈ f(x) + f′(x)h + f″(x)h²/2. For a step h from x, start with the old value and add slope times step, stopping there for first order. Add half the second derivative times the squared step for second order. The approximate sign warns that on other curves a long step can miss badly.",
      "Viết f(x + h) ≈ f(x) + f′(x)h + f″(x)h²/2. Đi bước h từ x thì lấy điểm phạt ban đầu cộng độ dốc nhân bước, dừng ở đó là bậc một. Nếu cộng thêm đạo hàm bậc hai nhân bình phương bước rồi chia phần thêm ấy cho 2, ta có xấp xỉ bậc hai. Dấu gần bằng nhắc rằng với đường khác, đi xa có thể sai nhiều."),
    chay(`import numpy as np
for h in np.array([.5, .25, .125]):
    linear = 1 + 2*h
    print(h, linear, linear + h*h, (3+h-2)**2)`, `0.5 2.0 2.25 2.25
0.25 1.5 1.5625 1.5625
0.125 1.25 1.265625 1.265625`, 'python'),
    p("The loop tries three steps h from minute 3. The linear line adds the tangent’s rise to the original penalty of 1. The print shows the step, the straight estimate, the estimate with h² added and the actual penalty. The last two agree because the original curve is quadratic. In training we can use this estimate to choose a trial step and then evaluate the loss at the new position.",
      "Vòng lặp thử ba bước h kể từ phút 3. Dòng linear cộng phần tăng theo tiếp tuyến vào 1 điểm phạt ban đầu. Dòng in cho thấy bước đi, ước lượng thẳng, ước lượng có thêm h² rồi điểm phạt thật. Hai cột cuối trùng nhau vì đường gốc đã là bậc hai. Khi huấn luyện, ta có thể dùng ước lượng này để chọn bước thử rồi tính lại loss ở vị trí mới."),
    loi("Solving only for zero slope overlooks opening restrictions. If the allowed delay runs from 0 to 1 minute, minute 1 wins despite a negative slope. Include both endpoints and any corners without derivatives.",
      "Chỉ giải đạo hàm bằng 0 rồi quên giờ mở cửa bị giới hạn. Nếu chỉ được dời từ 0 đến 1 phút thì lịch tốt nhất ở phút 1 dù độ dốc còn âm. Cần so cả hai đầu khoảng và các góc không có đạo hàm."),
    p("When the software can try half minutes but the schedule accepts only whole minutes, the continuous answer needs one more check. Suppose the minimum occurs at minute 2.4 and each side charges the squared distance from that minimum. Minute 2 costs 0.16 points and minute 3 costs 0.36. In this case minute 2 wins.",
      "Khi phần mềm cho phép thử bước 0,5 phút nhưng lịch thật chỉ nhận phút nguyên, kết quả tính liên tục còn cần một lần đối chiếu nữa. Giả sử đáy nằm ở phút 2,4 và mỗi bên phạt bình phương khoảng cách tới đáy. Lịch phút 2 mất 0,16 điểm phạt, lịch phút 3 mất 0,36 điểm phạt. Trong trường hợp này phút 2 thắng."),
    p("If opening early keeps an entire team on duty while opening late delays just one visitor, the rules on the two sides may differ. Rounding to the nearest minute can then be misleading. Recomputing the cost for the two feasible times next to the minimum gives the dispatcher a concrete reason for the choice.",
      "Nếu mở sớm làm cả đội phải trực thêm còn mở muộn chỉ làm một người chờ, điểm phạt hai bên có thể khác quy tắc. Khi ấy lấy số nguyên gần nhất chưa chắc tốt. Tính lại điểm phạt trên hai lịch được phép gần đáy sẽ cho người trực lý do cụ thể để chọn."),
  ],
  phut: 30, may: true,
  viec: [
    ["Try the cube around x = 1, where the value is 1, the slope is 3 and the second derivative is 6. Compute first and second order Taylor estimates for steps of 1 and 0.5.","Thử đường lập phương quanh x = 1, nơi hàm bằng 1, độ dốc 3 và đạo hàm bậc hai bằng 6. Tính xấp xỉ Taylor bậc một và bậc hai cho bước 1 rồi bước 0,5."],
    ["Compare errors as you halve the step twice. Expand three factors to identify the missing piece.","So sai số khi chia đôi bước 2 lần. Khai triển 3 ngoặc để tìm phần còn thiếu."],
  ],
  giai: [
    p("Second order gives 1 + 3h + 3h², the starting value plus three times the step and three times its square. Multiplying all three copies of (1 + h) leaves an extra h³, so halving the step cuts the missing part by a factor of 8. In the code first holds the straight estimate, second adds curvature and exact evaluates the cube directly so the print can show the gap.",
      "Bậc 2 cho 1 + 3h + 3h², tức lấy 1 cộng ba lần bước rồi cộng ba lần bình phương bước. Nhân đủ 3 ngoặc (1 + h) còn thêm h³, nên chia đôi bước sẽ làm phần thiếu giảm 8 lần. Trong mã, first giữ phần thẳng, second cộng thêm phần cong, còn exact tính trực tiếp để dòng cuối in cả phần thiếu."),
    chay(`for h in (1., .5, .25):
    first = 1 + 3*h
    second = first + 3*h*h
    exact = (1+h)**3
    print(h, first, second, exact, exact-second)`, `1.0 4.0 7.0 8.0 1.0
0.5 2.5 3.25 3.375 0.125
0.25 1.75 1.9375 1.953125 0.015625`, 'python'),
  ],
  tuKiem: [
    [["Is zero slope enough for a minimum?","Đạo hàm bằng 0 đã đủ để kết luận đang ở đáy chưa?"],["No, a peak can be horizontal too. Inspect both sides.","Không, đỉnh cũng có thể nằm ngang. Cần xem thêm hai phía."]],
    [["Can a convex curve have two minima?","Lồi có thể có 2 đáy không?"],["Yes, then everything between them also minimises it. The grace period illustrates this.","Có, khi đó đoạn giữa cũng đạt đáy. Luật miễn phạt minh hoạ điều ấy."]],
    [["Does zero second derivative rule out a minimum?","Đạo hàm bậc hai bằng 0 thì có kết luận được đó không phải đáy không?"],["No, the fourth power still bottoms at 0. The test is inconclusive.","Không, luỹ thừa 4 vẫn có đáy ở 0. Phép thử này chưa đủ."]],
    [["What does first order Taylor need?","Taylor bậc một cần gì?"],["It needs the current value and slope. Those determine the tangent.","Cần giá trị hàm và độ dốc tại chỗ. Đó là 2 dữ kiện xác định tiếp tuyến."]],
  ],
  phongVan: [
    [["How would you check an early stop?","Em kiểm kết quả tối ưu bị dừng sớm ra sao?"],["“I’d try small feasible moves either way and measure loss again. I’d check boundaries and flat regions before declaring a minimum.”","“Em thử dịch nhẹ cả hai chiều hợp lệ rồi đo lại loss. Em cũng kiểm biên và vùng phẳng trước khi gọi đó là đáy.”"]],
    [["Why distrust Taylor for a long step?","Vì sao em không tin dự báo Taylor cho bước lớn?"],["“It matches just a few derivatives at my starting point. I’d compare the prediction with actual loss and shorten the step if they differ substantially.”","“Nó chỉ khớp vài đạo hàm ngay chỗ đứng. Em sẽ so dự báo với loss thật và rút bước nếu chúng lệch nhiều.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-5-tich-phan", "5.5 — Integrals as area and expectation (intuition only)", "5.5 — Tích phân như diện tích và kỳ vọng (chỉ trực giác)"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
