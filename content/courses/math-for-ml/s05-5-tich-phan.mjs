import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["At the end of a shift LabFlow has only a record of how many people were waiting each minute. Can we recover the total time people lost without knowing their names? We’ll start by adding little pieces of time, turn that into area under a curve and use the same idea to predict how long a new visitor might wait.","Đến cuối ca, LabFlow chỉ còn bản ghi mỗi phút có bao nhiêu người đang chờ. Không có tên khách, liệu còn tính được tổng số phút mọi người đã mất? Từ cách cộng từng mẩu thời gian, ta sẽ đi tới diện tích dưới đường cong rồi dùng cùng ý tưởng để dự báo một khách mới phải chờ bao lâu."],
  noiDung: [
    h("One person for three minutes or three people for one",
      "Một người chờ ba phút và ba người chờ một phút"),
    p("Three people wait for the first two minutes and one remains for the next two. The first stretch contributes six minutes of combined waiting and the next adds two. The unit is people times minutes, often called person-minutes. Count the squares inside each block below instead of just reading the heights.",
      "Trong hai phút đầu có ba người chờ, hai phút sau còn một. Nhóm đầu góp sáu phút chờ cộng dồn, đoạn sau góp thêm hai. Đơn vị là người nhân phút, thường viết là người-phút. Trên hình, thử đếm ô vuông trong từng khối thay vì nhìn riêng chiều cao."),
    hinh({x:[-1,5],y:[-1,4],vuong:true,ve:[{vung:[[0,0],[2,0],[2,3],[0,3]]},{vung:[[2,0],[4,0],[4,1],[2,1]],mau:'cam'},{chu:'6',tai:[1,1.5]},{chu:'2',tai:[3,.5]}]},'Time runs horizontally and queue length vertically. The areas add to eight.','Ngang là phút, đứng là số người chờ. Hai diện tích cộng thành tám.'),
    p("Eight person-minutes divided by four observed minutes gives an average queue length of two. To find the average wait per visitor we’d need the number of different visitors and whether their entire waits fall inside the shift. The same area answers the first question immediately but doesn’t settle the second.",
      "Tám người-phút chia bốn phút quan sát được trung bình hai người trong hàng. Nếu muốn biết mỗi khách chờ bao lâu thì lại cần biết số khách khác nhau và thời gian chờ của họ có nằm trọn trong ca không. Cùng một diện tích trả lời được câu hỏi thứ nhất ngay, nhưng chưa đủ cho câu thứ hai."),
    p("Now average across many days so the predicted queue can take fractional values. Suppose it starts empty and grows by one person per minute on average, reaching four by minute four. Take a snapshot at the start of each minute and hold it fixed for that minute and the four heights are zero, one, two and three. Find the little triangular gaps beneath the sloping line.",
      "Bây giờ lấy trung bình qua nhiều ngày để đường dự báo có thể nhận số lẻ. Giả sử lúc mở cửa chưa có ai rồi mỗi phút tăng trung bình một người, cuối phút bốn đạt bốn người. Nếu cứ đầu phút chụp một lần rồi coi như giữ nguyên suốt phút, bốn chiều cao sẽ là không, một, hai và ba. Tìm những mẩu tam giác còn hở bên dưới đường xiên."),
    hinh({x:[-.5,4.5],y:[-.5,4.5],vuong:true,ve:[{cot:[[1.5,1],[2.5,2],[3.5,3]],be:1},{doan:[[0,0],[4,4]],mau:'cam'}]},'Left endpoints miss four half squares. The first bar has height zero.','Lấy đầu trái bỏ sót bốn nửa ô. Cột đầu cao bằng không.'),
    p("The four bars total only six, while the large triangle has base four and height four for an area of eight. End-of-minute readings would total ten. Split each minute in half and the answers move to seven and nine. The two methods close in on the same number.",
      "Bốn cột chỉ cộng được sáu, còn tam giác lớn có đáy bốn cao bốn nên diện tích bằng tám. Nếu chụp cuối phút sẽ cộng thành mười. Chia mỗi phút làm đôi, hai kết quả thành bảy và chín. Hai cách dần kẹp chặt cùng một con số."),
    h("Read the elongated sum",
      "Đọc dấu tổng kéo dài"),
    p("Each bar has height q(t), the number waiting at minute t, and width Δt, a short interval read as delta t. Add the products of height and width and shrink the intervals and the result here is an <strong>integral</strong>. Read ∫₀⁴ q(t) dt as accumulating the queue over little slices of time from minute zero to minute four. The long sign recalls a sum and dt tells us that time is the axis being sliced.",
      "Mỗi cột có chiều cao bằng số người q(t) ở phút t và chiều rộng là khoảng ngắn Δt, đọc là đen-ta t. Cộng các tích chiều cao nhân chiều rộng rồi cho các khoảng nhỏ dần, kết quả ở đây là <strong>tích phân</strong>. Viết ∫₀⁴ q(t) dt nghĩa là gom số người theo từng lát thời gian từ phút không tới phút bốn. Dấu dài nhắc phép cộng, dt nhắc trục được cắt là thời gian."),
    p("If you know both ends of each interval, averaging their heights and multiplying by the width gives the area of a trapezoid. That works exactly on our straight line because joining two points follows the original path. When the underlying curve bends, the straight connection is an approximation, so try a finer grid and see how much the answer moves.",
      "Nếu biết cả hai đầu mỗi khoảng, lấy chiều cao trung bình hai đầu nhân bề rộng là diện tích hình thang. Đường thẳng vừa rồi cho kết quả đúng ngay vì hai điểm nối lại trùng đường cũ. Khi đường thật cong, nối thẳng chỉ xấp xỉ nên thử chia mịn hơn để xem kết quả còn đổi nhiều không."),
    chay(`import numpy as np
for n in (4, 8, 40):
    t = np.linspace(0, 4, n+1)
    q = t.copy()
    print(n, round(q[:-1].sum()*4/n, 3), round(q[1:].sum()*4/n, 3), np.trapezoid(q, t))`, `4 6.0 10.0 8.0
8 7.0 9.0 8.0
40 7.8 8.2 8.0`, 'python'),
    p("The linspace call includes both endpoints so it needs one more point than the interval count. The q line sets height equal to elapsed minutes. The two slices omit the last and first point respectively and 4/n is each bar’s width. The trapezoid function takes the actual time coordinates, which also helps with uneven recording intervals.",
      "linspace lấy cả hai đầu nên cần nhiều hơn số khoảng một điểm. Dòng q gán chiều cao bằng số phút đã qua. Hai lát cắt bỏ lần lượt điểm cuối và điểm đầu, còn 4/n là bề rộng mỗi cột. Hàm trapezoid nhận cả toạ độ thời gian, hữu ích cả khi các lần ghi cách nhau không đều."),
    h("Which area is a probability?",
      "Diện tích nào mới là xác suất?"),
    p("For an individual visitor suppose waits run from zero to two minutes and longer waits are more common. Draw a straight line from height zero at minute zero to height one at minute two and set it to zero elsewhere. Compare the entire triangle with the shaded piece to the left of minute one.",
      "Với từng khách, giả sử thời gian chờ nằm từ không đến hai phút, những lần chờ dài thường gặp hơn. Ta vẽ một đường thẳng từ độ cao không ở phút không lên độ cao một ở phút hai, ngoài khoảng đó coi như bằng không. Nhìn tam giác cả hình rồi so với mẩu tô bên trái phút một."),
    hinh({x:[-.25,2.25],y:[-.1,1.2],ve:[{vung:[[0,0],[1,0],[1,.5]],mau:'cam'},{doan:[[0,0],[2,1]]},{doan:[[2,1],[2,0]],net:'dut'},{diem:[[1,.5]],chu:'0.5'}]},'The first minute accounts for one quarter of the total area.','Phút đầu chiếm một phần tư tổng diện tích.'),
    p("The entire triangle has area one, exactly enough to distribute all probability over the possible waits. A nonnegative curve with total area one used this way is a <strong>probability density</strong>. Here p(t) = t/2 says the height at minute t is half of t inside the chosen interval. The area between zero and one is half times one times half, or 0.25.",
      "Cả tam giác có diện tích một, vừa đủ chia hết xác suất cho mọi thời gian có thể. Một đường không âm có tổng diện tích một dùng như thế gọi là <strong>mật độ xác suất</strong>. Ở đây p(t) = t/2 nghĩa là tại phút t lấy độ cao bằng nửa t trong khoảng đã chọn. Diện tích từ không tới một là nửa nhân một nhân nửa, ra 0,25."),
    loi("Reading height 0.5 as the chance of waiting exactly one minute mixes up units. Height is measured per minute and needs width to become a probability. In this continuous model one isolated time has no width and hence zero probability.",
      "Đọc độ cao 0,5 thành xác suất chờ đúng một phút là nhầm đơn vị. Chiều cao tính trên mỗi phút, phải kèm bề rộng mới thành xác suất. Trong mô hình liên tục này, một thời điểm đơn lẻ không có bề rộng nên xác suất bằng không."),
    h("The average for a new wait",
      "Trung bình của một lượt chờ mới"),
    p("If a quarter of visitors wait half a minute and three quarters wait a minute and a half, the average is 0.25 times 0.5 plus 0.75 times 1.5, or 1.25 minutes. That’s a rough estimate collapsing each interval onto its midpoint. For a closer calculation use thinner slices, each contributing its time times the probability inside it.",
      "Nếu một phần tư khách chờ nửa phút và ba phần tư chờ một phút rưỡi, trung bình sẽ là 0,25 nhân 0,5 cộng 0,75 nhân 1,5 bằng 1,25 phút. Đó là cách ước lượng thô bằng cách dồn mỗi khoảng vào giữa. Muốn tính sát hơn thì chia nhỏ, mỗi lát đóng góp thời gian nhân xác suất của lát ấy."),
    p("The average under a distribution is its <strong>expectation</strong>. Read E[T] = ∫₀² t p(t) dt as the expected wait T obtained by continuously adding time t times its density over slices of minutes. Notice the new curve below reaches height two at minute two because longer waits contribute more minutes.",
      "Giá trị trung bình theo phân phối gọi là <strong>kỳ vọng</strong>. Viết E[T] = ∫₀² t p(t) dt, đọc là kỳ vọng thời gian chờ T bằng tổng liên tục của thời gian t nhân mật độ tại đó theo từng lát phút. Để ý đường mới phía dưới, tại phút hai độ cao đã là hai vì lần chờ dài đóng góp nhiều phút hơn."),
    hinh({x:[-.25,2.25],y:[-.25,2.25],vuong:true,ve:[{ham:t=>t*t/2,tu:0,den:2},{diem:[[1,.5],[2,2]],mau:'cam'}]},'Integrate time times density to get a mean in minutes.','Lấy diện tích dưới đường thời gian nhân mật độ để có trung bình tính theo phút.'),
    p("This area is about 1.333 minutes. Another check is to draw many random waits following the correct density and average them, a method called <strong>Monte Carlo</strong> simulation. Averaging penalties on many representative examples in training likewise estimates an expected loss.",
      "Diện tích này xấp xỉ 1,333 phút. Một cách kiểm khác là rút ngẫu nhiên nhiều thời gian chờ đúng theo mật độ rồi lấy trung bình, gọi là mô phỏng <strong>Monte Carlo</strong>. Khi huấn luyện mô hình, lấy trung bình điểm phạt trên nhiều ví dụ đại diện cũng là cách ước lượng điểm phạt kỳ vọng."),
    p("If morning shifts are always logged but evening shifts are recorded only after a complaint, averaging the file will favour unusually long evening waits. Drawing another million rows from that same file still preserves the original selection problem. Before choosing a simulation size, specify which visitors the next arrival represents and how each type of shift enters the sample.",
      "Nếu ca sáng luôn được ghi đầy đủ còn ca tối chỉ được ghi khi có người phàn nàn, lấy trung bình cả tệp sẽ ưu tiên những buổi tối chờ lâu. Rút thêm hàng triệu dòng từ chính tệp ấy vẫn giữ cách chọn lệch ban đầu. Trước khi chọn số lần mô phỏng, nên nói rõ người khách mới đến từ tập nào và mỗi loại ca được đại diện ra sao."),
    p("A small table is enough to get started, one row per shift with the actual visit count and the number of recorded waits. If a shift has visitors but no recorded waits, the table immediately exposes the gap. Adding areas won’t fill in waiting times that were never measured.",
      "Có thể bắt đầu bằng một bảng nhỏ, mỗi ca một hàng, ghi số lượt thật và số lượt có thời gian chờ. Nếu một ca có khách nhưng chẳng có bản ghi, bảng đó chỉ ra ngay phần còn thiếu. Phép cộng diện tích không tự bù được những lần chờ chưa từng đo."),
  ],
  phut: 30, may: true,
  viec: [
    ["Divide the two minutes into ten and then a thousand intervals. Check total density area, the probability of waiting at most a minute and expected time.","Chia hai phút thành 10 rồi 1.000 khoảng. Kiểm cả diện tích mật độ, xác suất chờ tối đa một phút và thời gian kỳ vọng."],
    ["Draw 100,000 pairs uniformly between zero and two and take the larger of each pair. Explain why that works and compare with integration.","Rút 100.000 cặp số đều từ không đến hai, mỗi cặp lấy số lớn hơn. Giải thích vì sao cách này đúng rồi so với tích phân."],
  ],
  giai: [
    p("For the larger draw to be at most one both draws must be at most one. With independent draws each has half a chance so together they give one quarter. At any threshold t in the interval the probability is t/2 times t/2, exactly the triangle area with base t and height t/2.",
      "Muốn số lớn hơn không quá một thì cả hai số đều phải không quá một. Hai lần rút độc lập, mỗi lần có một nửa cơ hội nên kết quả là một phần tư. Tổng quát với t từ không đến hai phút, xác suất là t/2 nhân t/2, đúng bằng diện tích tam giác đáy t cao t/2."),
    chay(`import numpy as np
for n in (10, 1000):
    t = np.linspace(0, 2, n+1)
    p = t/2
    k = n//2 + 1
    print(n, np.round([np.trapezoid(p,t), np.trapezoid(p[:k],t[:k]),
                       np.trapezoid(t*p,t)], 6))
rng = np.random.default_rng(42)
wait = rng.uniform(0, 2, (100000, 2)).max(axis=1)
print(round((wait <= 1).mean(), 5), round(wait.mean(), 5))`, `10 [1.   0.25 1.34]
1000 [1.       0.25     1.333334]
0.25 1.33274`, 'python'),
    p("The max call works along each row to keep one wait per pair. Averaging true and false values yields a fraction while averaging the numbers yields waiting minutes. The fixed seed makes the run repeatable without removing sampling error.",
      "Dòng max lấy theo từng hàng, giữ lại một lần chờ mỗi cặp. Trung bình các điều kiện đúng sai cho tỉ lệ, còn trung bình các số cho phút chờ. Hạt giống cố định giúp lặp lại kết quả, không làm mất sai số lấy mẫu."),
  ],
  tuKiem: [
    [["Do eight person-minutes mean eight visitors?","Tám người-phút có nghĩa tám khách?"],["No, one visitor waiting eight minutes contributes as much. Area combines time without tracking identities.","Không, một khách chờ tám phút cũng góp bằng ấy. Diện tích cộng thời gian chứ không đếm danh tính."]],
    [["What if we halve intervals and forget width?","Quên nhân bề rộng khi chia đôi khoảng thì sao?"],["The bar count doubles. Summed heights may almost double even though shift length stays fixed.","Số cột tăng gấp đôi. Tổng chiều cao có thể tăng gần gấp đôi dù ca vẫn dài như cũ."]],
    [["Can density exceed one?","Mật độ cao hơn một có được không?"],["Yes, a uniform wait over half a minute has height two. Its area is still one.","Có, ví dụ đều trong nửa phút thì cao hai. Diện tích vẫn bằng một."]],
    [["Would a single uniform draw work here?","Rút đều một số mỗi lần có đúng bài này?"],["No, the first half would get half the probability. The triangular model assigns it only one quarter.","Không, nửa đầu sẽ nhận một nửa xác suất. Mô hình tam giác chỉ dành một phần tư cho nửa đầu."]],
  ],
  phongVan: [
    [["How do you test a custom density?","Em kiểm một mật độ viết tay thế nào?"],["“I’d check nonnegativity and integrate over the whole range and a few easy intervals. Then I’d compare simulated frequencies.”","“Em kiểm không âm rồi tính diện tích cả miền và vài khoảng dễ nhẩm. Sau đó em đối chiếu tần suất mô phỏng.”"]],
    [["When would you simulate?","Khi nào em dùng mô phỏng?"],["“When many variables make a grid too large and I can sample correctly. I’d try several sample sizes to see how much the estimates fluctuate.”","“Khi nhiều biến làm lưới quá lớn mà em rút mẫu đúng được. Em sẽ thử nhiều cỡ mẫu để xem kết quả dao động bao nhiêu.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-6-1-dao-ham-rieng", "6.1 — Partial derivatives and the gradient vector", "6.1 — Đạo hàm riêng và vector gradient"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
