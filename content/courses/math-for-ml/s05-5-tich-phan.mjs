import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["At the end of a shift LabFlow has only a record of how many people were waiting each minute. Can we recover the total time people lost without knowing their names? We’ll start by adding little pieces of time, turn that into area under a curve and use the same idea to predict how long a new visitor might wait.","Đến cuối ca, LabFlow chỉ còn bản ghi mỗi phút có bao nhiêu người đang chờ. Không có tên khách, liệu còn tính được tổng số phút mọi người đã mất? Từ cách cộng từng mẩu thời gian, ta sẽ đi tới diện tích dưới đường cong rồi dùng cùng ý tưởng để dự báo một khách mới phải chờ bao lâu."],
  noiDung: [
    h("One person for three minutes or three people for one",
      "Một người chờ 3 phút và ba người chờ 1 phút"),
    p("Three people wait for the first 2 minutes, so each contributes 2 minutes and the group contributes 6. Only one person remains for the next 2 minutes, adding another 2. We call the combined unit person-minutes to distinguish it from the length of the shift. Count the squares in each block to see whether they match our calculation.",
      "Trong 2 phút đầu có ba người chờ, vậy mỗi người góp 2 phút và cả nhóm góp 6 phút. Trong 2 phút sau chỉ còn một người nên cộng thêm 2 phút nữa. Để khỏi nhầm với độ dài ca, ta gọi đơn vị cộng dồn này là người-phút. Trên hình, thử đếm ô vuông trong mỗi khối xem có khớp với cách cộng vừa rồi không."),
    hinh({x:[-1,5],y:[-1,4],vuong:true,ve:[{vung:[[0,0],[2,0],[2,3],[0,3]]},{vung:[[2,0],[4,0],[4,1],[2,1]],mau:'cam'},{chu:'6',tai:[1,1.5]},{chu:'2',tai:[3,.5]}]},'Time runs horizontally and queue length vertically. The areas add to 8.','Ngang là phút, đứng là số người chờ. 2 diện tích cộng thành 8.'),
    p("Divide 8 person-minutes by the 4 minutes observed and we get an average queue length of 2. If the LabFlow manager asks how long each visitor waited, we need the number of distinct visitors and whether their entire waits fell within the shift. Anyone already waiting when the shift began has some time missing from the record.",
      "Tổng 8 người-phút chia cho 4 phút quan sát cho biết trung bình có hai người trong hàng. Nhưng nếu quản lý LabFlow hỏi mỗi khách chờ bao lâu, ta cần biết có bao nhiêu khách khác nhau và họ có chờ từ đầu đến cuối trong ca này không. Một khách chờ từ trước khi ca bắt đầu sẽ còn thiếu phần thời gian ấy trong bảng."),
    p("Across many days LabFlow sees an empty queue at opening and an average increase of 1 person per minute, reaching 4 at minute 4. If we record only the start of each minute and hold that count fixed until the next reading, the four bars have heights 0, 1, 2 and 3. Find the small triangular gaps under the sloping line to see what we missed.",
      "Qua nhiều ngày, LabFlow thấy lúc mở cửa chưa có ai rồi mỗi phút tăng trung bình một người, đến phút 4 có 4 người. Nếu chỉ ghi số người đầu mỗi phút rồi coi như con số ấy giữ nguyên suốt phút đó, chiều cao 4 cột lần lượt là 0, 1, 2 và 3. Trên hình, tìm những mẩu tam giác còn hở dưới đường xiên để biết ta đã đếm thiếu ở đâu."),
    hinh({x:[-.5,4.5],y:[-.5,4.5],vuong:true,ve:[{cot:[[1.5,1],[2.5,2],[3.5,3]],be:1},{doan:[[0,0],[4,4]],mau:'cam'}]},'Left endpoints miss four half squares. The first bar has height 0.','Lấy đầu trái bỏ sót 4 nửa ô. Cột đầu cao bằng 0.'),
    p("Each bar spans 1 minute, so they add up to just 0 + 1 + 2 + 3 = 6 person-minutes. The full triangle has base 4 and height 4, giving an area of 4·4/2 = 8. End-of-minute readings overcount and give 10. Splitting each minute in half brings the answers to 7 and 9, both closer to 8.",
      "Vì mỗi cột rộng 1 phút nên tổng chỉ là 0 + 1 + 2 + 3 = 6 người-phút. Tam giác lớn có đáy 4, cao 4, vậy diện tích thật là 4·4/2 = 8. Nếu ghi ở cuối phút, ta lại đếm thừa và được 10. Chia mỗi phút làm đôi, hai kết quả thành 7 và 9, cùng tiến gần 8."),
    h("Read the elongated sum",
      "Đọc dấu tổng kéo dài"),
    p("Each bar has height q(t), the number waiting at minute t, and width Δt, a short interval read as delta t. Add the products of height and width and shrink the intervals and the result here is an <strong>integral</strong>. Read ∫₀⁴ q(t) dt as accumulating the queue over little slices of time from minute 0 to minute 4. The long sign recalls a sum and dt tells us that time is the axis being sliced.",
      "Mỗi cột có chiều cao bằng số người q(t) ở phút t và chiều rộng là khoảng ngắn Δt, đọc là đen-ta t. Cộng các tích chiều cao nhân chiều rộng rồi cho các khoảng nhỏ dần, kết quả ở đây là <strong>tích phân</strong>. Viết ∫₀⁴ q(t) dt nghĩa là gom số người theo từng lát thời gian từ phút 0 tới phút 4. Dấu dài nhắc phép cộng, dt nhắc trục được cắt là thời gian."),
    p("If you know both ends of each interval, averaging their heights and multiplying by the width gives the area of a trapezoid. That works exactly on our straight line because joining two points follows the original path. When the underlying curve bends, the straight connection is an approximation, so try a finer grid and see how much the answer moves.",
      "Nếu biết cả hai đầu mỗi khoảng, lấy chiều cao trung bình hai đầu nhân bề rộng là diện tích hình thang. Đường thẳng vừa rồi cho kết quả đúng ngay vì 2 điểm nối lại trùng đường cũ. Khi đường thật cong, nối thẳng chỉ xấp xỉ nên thử chia mịn hơn để xem kết quả còn đổi nhiều không."),
    chay(`import numpy as np
for n in (4, 8, 40):
    t = np.linspace(0, 4, n+1)
    q = t.copy()
    print(n, round(q[:-1].sum()*4/n, 3), round(q[1:].sum()*4/n, 3), np.trapezoid(q, t))`, `4 6.0 10.0 8.0
8 7.0 9.0 8.0
40 7.8 8.2 8.0`, 'python'),
    p("The loop tries 4, 8 and 40 intervals. Since linspace includes both endpoints, n intervals take n + 1 time marks. The q line copies t because here the queue length equals elapsed minutes. The print omits the last and then the first reading to compute the two sums, multiplying each by the width 4/n. Finally trapezoid takes both q and t so it can account for unevenly spaced readings too.",
      "Vòng lặp thử 4, 8 rồi 40 khoảng. Vì linspace lấy cả hai đầu, n khoảng cần n + một mốc thời gian. Dòng q sao chép t vì ở ví dụ này số người bằng số phút đã qua. Dòng in bỏ lần lượt đầu cuối và đầu tiên để tính hai tổng, mỗi tổng đều nhân với bề rộng 4/n. Cuối hàng, trapezoid nhận cả q lẫn t để tính diện tích hình thang ngay cả khi các lần ghi cách nhau không đều."),
    p("If an older tutorial fails at np.trapz, use np.trapezoid as in the final line. NumPy 2.5.5 used here has removed the old name.",
      "Nếu chép mã từ hướng dẫn cũ mà gặp lỗi ở np.trapz, hãy đổi sang np.trapezoid như ở dòng cuối. Bản NumPy 2.5.5 dùng trong bài đã bỏ tên cũ."),
    h("Which area is a probability?",
      "Diện tích nào mới là xác suất?"),
    p("Now the dispatcher wants the chance that a new visitor waits at most 1 minute. Suppose waits range from 0 to 2 minutes and longer waits are more common. Draw a straight line from height 0 at minute 0 to height 1 at minute 2, with height 0 outside that interval. Compare the full triangle with the shaded piece to the left of minute 1.",
      "Giờ người trực muốn biết xác suất một khách mới chờ tối đa 1 phút. Giả sử mỗi lần chờ kéo dài từ 0 đến 2 phút và những lần dài thường gặp hơn. Ta vẽ đường thẳng từ độ cao 0 ở phút 0 lên độ cao 1 ở phút 2, ngoài khoảng ấy lấy độ cao 0. So tam giác lớn với mẩu tô bên trái phút 1 xem phần ấy chiếm bao nhiêu."),
    hinh({x:[-.25,2.25],y:[-.1,1.2],ve:[{vung:[[0,0],[1,0],[1,.5]],mau:'cam'},{doan:[[0,0],[2,1]]},{doan:[[2,1],[2,0]],net:'dut'},{diem:[[1,.5]],chu:'0.5'}]},'The first minute accounts for 1/4 of the total area.','Phút đầu chiếm 1/4 tổng diện tích.'),
    p("The whole triangle has area 2·1/2 = 1, accounting for all possible waits. A nonnegative curve with total area 1 used this way is a <strong>probability density</strong>. Here p(t) = t/2 means that at time t the height is half of t within our interval. From 0 to 1 the small triangle has base 1 and height 0.5, so the probability is 1·0.5/2 = 0.25.",
      "Cả tam giác có diện tích 2·1/2 = 1, vừa đủ chia hết xác suất cho mọi thời gian có thể. Một đường có độ cao từ 0 trở lên và tổng diện tích 1 dùng như thế gọi là <strong>mật độ xác suất</strong>. Ở đây p(t) = t/2 nghĩa là tại phút t lấy độ cao bằng t/2 trong khoảng đã chọn. Từ 0 tới 1, tam giác nhỏ có đáy 1 và cao 0,5 nên xác suất là 1·0,5/2 = 0,25."),
    loi("Reading height 0.5 as the chance of waiting exactly one minute mixes up units. Height is measured per minute and needs width to become a probability. In this continuous model one isolated time has no width and hence probability 0.",
      "Đọc độ cao 0,5 thành xác suất chờ đúng 1 phút là nhầm đơn vị. Chiều cao tính trên mỗi phút, phải kèm bề rộng mới thành xác suất. Trong mô hình liên tục này, một thời điểm đơn lẻ không có bề rộng nên xác suất bằng 0."),
    h("The average for a new wait",
      "Trung bình của 1 lượt chờ mới"),
    p("For a rough estimate put all waits in the first minute at its midpoint, 0.5 minutes, and the longer ones at 1.5 minutes. The first group accounts for 25% and the second for 75%, giving 0.25·0.5 + 0.75·1.5 = 1.25 minutes. For a closer answer, divide each interval into thinner slices and add each time multiplied by its probability.",
      "Tạm gom những lần chờ trong phút đầu về giữa khoảng, tức 0,5 phút, còn những lần dài hơn về 1,5 phút. Vì nhóm đầu chiếm 25% và nhóm sau chiếm 75%, trung bình ước tính là 0,25·0,5 + 0,75·1,5 = 1,25 phút. Để tính sát hơn, ta chia nhỏ từng khoảng, rồi cộng thời gian nhân xác suất của từng lát."),
    p("The average under a distribution is its <strong>expectation</strong>. Read E[T] = ∫₀² t p(t) dt as the expected wait T obtained by continuously adding time t times its density over slices of minutes. Notice the new curve below reaches height 2 at minute 2 because longer waits contribute more minutes.",
      "Giá trị trung bình theo phân phối gọi là <strong>kỳ vọng</strong>. Viết E[T] = ∫₀² t p(t) dt, đọc là kỳ vọng thời gian chờ T bằng tổng liên tục của thời gian t nhân mật độ tại đó theo từng lát phút. Để ý đường mới phía dưới, tại phút 2 độ cao đã là 2 vì lần chờ dài đóng góp nhiều phút hơn."),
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
    ["Divide the two minutes into 10 and then a thousand intervals. Check total density area, the probability of waiting at most a minute and expected time.","Chia 2 phút thành 10 rồi 1.000 khoảng. Kiểm cả diện tích mật độ, xác suất chờ tối đa 1 phút và thời gian kỳ vọng."],
    ["Draw 100,000 pairs uniformly between 0 and 2 and take the larger of each pair. Explain why that works and compare with integration.","Rút 100.000 cặp số đều từ 0 đến 2, mỗi cặp lấy số lớn hơn. Giải thích vì sao cách này đúng rồi so với tích phân."],
  ],
  giai: [
    p("For the larger draw to be at most 1 both numbers must be at most 1. The draws are independent, each with probability 0.5, so the result is 0.5·0.5 = 0.25. At any threshold t from 0 to 2 minutes the probability is (t/2)·(t/2), exactly the area of the triangle with base t and height t/2.",
      "Muốn số lớn hơn không quá 1 thì cả hai số đều phải không quá 1. Vì hai lần rút độc lập, mỗi lần có xác suất 0,5 nên kết quả là 0,5·0,5 = 0,25. Với mốc t bất kỳ từ 0 đến 2 phút, xác suất là (t/2)·(t/2), đúng bằng diện tích tam giác đáy t cao t/2."),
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
    p("The loop builds the time grid t and calculates the density p. A slice stops before index k, so we take half of n and add 1 to include the mark at minute 1. The print gives total area, area up to minute 1 and expectation. Next rng uses seed 42 to reproduce the draws and max keeps the larger value in each row. Averaging the condition gives a fraction of 0.25, while averaging waits gives 1.33274 minutes.",
      "Vòng lặp tạo lưới t rồi tính mật độ p. Vì lát cắt dừng trước vị trí k, ta lấy k bằng n chia 2 rồi cộng 1 để giữ cả mốc phút 1. Dòng in tính lần lượt diện tích toàn miền, diện tích đến phút 1 và kỳ vọng. Sau đó rng dùng hạt giống 42 để rút lại được cùng dãy số, còn max giữ số lớn hơn trong mỗi hàng. Trung bình điều kiện chờ tối đa 1 phút cho tỉ lệ 0,25, còn trung bình thời gian chờ là 1,33274 phút."),
  ],
  tuKiem: [
    [["Do 8 person-minutes mean eight visitors?","8 người-phút có nghĩa 8 khách?"],["No, one visitor waiting 8 minutes contributes as much. Area combines time without tracking identities.","Không, một khách chờ 8 phút cũng góp bằng ấy. Diện tích cộng thời gian chứ không đếm danh tính."]],
    [["What if we halve intervals and forget width?","Quên nhân bề rộng khi chia đôi khoảng thì sao?"],["The bar count doubles. Summed heights may almost double even though shift length stays fixed.","Số cột tăng gấp đôi. Tổng chiều cao có thể tăng gần gấp đôi dù ca vẫn dài như cũ."]],
    [["Can density exceed 1?","Mật độ cao hơn 1 có được không?"],["Yes, a uniform wait over 0.5 minutes has height 2. Its area is still 1.","Có, ví dụ đều trong 0,5 phút thì cao 2. Diện tích vẫn bằng 1."]],
    [["Would a single uniform draw work here?","Rút đều một số mỗi lần có đúng bài này?"],["No, the first half would get half the probability. The triangular model assigns it only 1/4.","Không, nửa đầu sẽ nhận 1/2 xác suất. Mô hình tam giác chỉ dành 1/4 cho nửa đầu."]],
  ],
  phongVan: [
    [["How do you test a custom density?","Em kiểm một mật độ viết tay thế nào?"],["“I’d check nonnegativity and integrate over the whole range and a few easy intervals. Then I’d compare simulated frequencies.”","“Em kiểm không âm rồi tính diện tích cả miền và vài khoảng dễ nhẩm. Sau đó em đối chiếu tần suất mô phỏng.”"]],
    [["When would you simulate?","Khi nào em dùng mô phỏng?"],["“When many variables make a grid too large and I can sample correctly. I’d try several sample sizes to see how much the estimates fluctuate.”","“Khi nhiều biến làm lưới quá lớn mà em rút mẫu đúng được. Em sẽ thử nhiều cỡ mẫu để xem kết quả dao động bao nhiêu.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-6-1-dao-ham-rieng", "6.1 — Partial derivatives and the gradient vector", "6.1 — Đạo hàm riêng và vector gradient"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
