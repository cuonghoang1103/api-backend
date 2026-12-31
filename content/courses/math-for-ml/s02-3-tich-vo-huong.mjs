import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export const tichVoHuong = bai({
  lead: [
    'The morning shift at LabFlow had to open an extra lab. The afternoon shift did too. When the coordinator asks for a past day like today so she can borrow its staffing plan, the search tool picks a day when the morning crew had nothing unusual to do. We’ll trace that choice to two numbers and fix the ranking with a pencil before touching the code.',
    'Hôm nay LabFlow phải mở thêm phòng thực hành cả sáng lẫn chiều. Chị trực ban muốn tìm một ngày tương tự để học cách chia người, thế mà máy lại gợi ý một ngày ca sáng chẳng bận hơn thường lệ. Cùng chấm lại trên giấy nhé.',
  ],
  noiDung: [
    h('How did a quiet morning win?', 'Sao một buổi sáng bình thường lại thắng?'),
    p('The desk keeps a slip for each day. It records how many bookings each shift had above or below its usual count, always morning first. If mornings usually get ten bookings and today brought thirteen, the first entry is 3. Nine bookings would earn a −1.',
      'Mỗi ngày có một phiếu ghi số lượt đặt phòng dư hoặc thiếu so với thường lệ, sáng trước, chiều sau. Sáng thường có mười lượt, nay có mười ba thì ghi 3. Nếu chỉ có chín thì ghi −1.'),
    p('Today’s slip reads <strong>(3, 4)</strong>. Day A shows (6, 8), twice the extra work on both shifts. Day B shows (0, 15), a rush confined to the afternoon. If all we want is the split of the extra work between shifts, A looks perfect.',
      'Phiếu hôm nay ghi <strong>(3, 4)</strong>. Ngày A ghi (6, 8), cả hai ca đều phát sinh gấp đôi hôm nay. Ngày B ghi (0, 15), việc dồn cả vào buổi chiều. Muốn chia người tăng cường theo đúng tỉ lệ thì A hợp quá rồi.'),
    p('Look at the scoring rule. Each extra morning booking on an old slip earns three points because we had three extra this morning. Each extra afternoon booking earns four. A earns 18 in the morning and 32 in the afternoon for a total of 50, while B earns all 60 points in a single shift.',
      'Máy lấy số lượt dư hôm nay làm điểm cho mỗi lượt dư cùng ca trên phiếu cũ. Mỗi lượt sáng được ba điểm, mỗi lượt chiều được bốn. A gom được 18 điểm sáng và 32 điểm chiều, tổng cộng 50, còn B chỉ cần ca chiều đã được 60.'),
    p('That rule has a name, the <strong>dot product</strong>. Call today’s vector q and an old one x. Then <strong>q · x = q₁x₁ + q₂x₂</strong> reads “multiply the two first entries, multiply the two second entries, then add.” The dot between vectors stands for the whole operation, and two numbers written side by side here mean multiplication.',
      'Cách chấm ấy gọi là <strong>tích vô hướng</strong> (dot product). Gọi phiếu hôm nay là vector q, phiếu cũ là vector x, ta viết <strong>q · x = q₁x₁ + q₂x₂</strong>. Hai số mang chỉ số 1 đứng cạnh nhau nghĩa là nhân hai ô sáng, rồi cộng thêm tích hai ô chiều mang chỉ số 2.'),
    p('With a third shift we’d just add a third product. However many shifts we track, the answer is a single number, also called a scalar. Compare that with doubling today’s vector in the previous lesson’s sense. That gives us a whole new slip, A.',
      'Dấu chấm giữa q và x gói cả việc nhân từng cặp rồi cộng lại. Thêm ca tối thì cộng thêm một tích, kết quả vẫn chỉ là một số vô hướng. Còn phép nhân vector với số 2 ở bài trước cho nguyên một vector mới, như từ hôm nay ra A.'),
    h('Three ways to measure a single slip', 'Một tờ phiếu, ba cách đo'),
    p('Before we decide how much credit B deserves for size alone, what do we mean by size? Imagine a day with three extra bookings in the morning and four fewer than usual in the afternoon. The daily total is only one below normal. Yet the coordinator has seven changes to deal with if each departure from the plan needs a separate adjustment.',
      'Đo độ lớn của phiếu thế nào cho hợp lý? Giả sử sáng dư ba lượt, chiều thiếu bốn. Cả ngày chỉ hụt một lượt, nhưng nếu mỗi lượt lệch kế hoạch đều phải sửa lịch riêng thì chị trực ban phải sửa đến bảy lần.'),
    p('A <strong>norm</strong> is a rule for measuring the size of a vector. For that scheduling job, drop the signs and add 3 and 4. We call this the <strong>L1 norm</strong> and write ‖x‖₁ = |x₁| + |x₂|. Single bars take the absolute value, so −4 becomes 4. Double bars measure the whole vector, with the small 1 telling us which rule to use.',
      'Quy tắc đo độ lớn của vector gọi là một <strong>chuẩn</strong>. Bỏ dấu âm rồi cộng 3 với 4 cho ra <strong>chuẩn L1</strong>, viết ‖x‖₁ = |x₁| + |x₂|. Vạch đơn chỉ giá trị tuyệt đối, nên −4 thành 4. Vạch đôi ôm cả vector x, số 1 bên dưới cho biết cách đo.'),
    p('Now draw today on squared paper. Start at the origin, walk three squares right and four up, then stretch a thread straight from the start to the end. The thread is five squares long. The right triangle gives us a check by Pythagoras, since nine plus sixteen makes twenty-five, the square of five.',
      'Trên giấy ô ly, vẽ phiếu hôm nay bằng cách đi từ gốc sang phải ba ô rồi lên bốn ô. Căng chỉ nối thẳng hai đầu, sợi chỉ dài vừa năm ô. Theo định lý Pythagore, bình phương hai cạnh góc vuông là 9 và 16, cộng được 25, đúng bằng bình phương của 5.'),
    hinh({ x: [-1,6], y: [-1,6], vuong: true, ve: [{gay:[[0,0],[3,0],[3,4]],mau:'cam'},{mui:[[0,0],[3,4]],chu:'5',giua:true}] }, "Seven along the legs, five on the diagonal", "Đi theo cạnh mất bảy ô, đi thẳng chỉ năm"),
    p('That straight length is the <strong>L2 norm</strong>, also called Euclidean length. Read ‖x‖₂ = √(x₁² + x₂²) as “square each entry, add the squares, take the square root.” The raised 2 means multiply the entry by itself. The root sign asks for the nonnegative number whose square gives the sum.',
      'Độ dài đường thẳng ấy là <strong>chuẩn L2</strong>, còn gọi là độ dài Euclid. Đọc ‖x‖₂ = √(x₁² + x₂²) thành lời là bình phương từng ô, cộng lại rồi lấy căn bậc hai. Số 2 ở trên bảo nhân mỗi số với chính nó, dấu căn hỏi số không âm nào nhân với chính nó thì ra tổng vừa tính.'),
    p('What if a single relief crew can cover either shift, and we need to know the largest adjustment it might face at once? Today the larger of 3 and 4 is 4. The <strong>L∞ norm</strong>, pronounced “L infinity,” is ‖x‖∞ = max(|x₁|, |x₂|). Here max picks the larger absolute value, and ∞ names the rule even when the answer is small.',
      'Mỗi ca đội cơ động phải xoay xở nhiều nhất bao nhiêu lượt thay đổi? Giữa 3 và 4 ta lấy 4. Đó là <strong>chuẩn L∞</strong>, đọc là “L vô cùng”, viết ‖x‖∞ = max(|x₁|, |x₂|). Chữ max chọn giá trị tuyệt đối lớn nhất, dấu ∞ chỉ cách đo.'),
    h('Keep the direction and let go of the length', 'Giữ hướng, bỏ bớt thông tin về độ dài'),
    p('Draw A on the same sheet. Its arrow runs right along today’s thread and keeps going for another five squares. B goes straight up for fifteen squares. To compare where they point, mark each thread one square’s length from the origin and cut off the rest.',
      'Trên cùng tờ giấy, A đi dọc sợi chỉ hôm nay rồi đi tiếp năm ô nữa. B dựng thẳng lên mười lăm ô. Muốn so hướng, ta cắt mỗi sợi chỉ sao cho chỉ còn một ô tính từ gốc.'),
    hinh({ x: [-2,10], y: [-1,17], vuong: true, ve: [{mui:[[0,0],[6,8]],chu:'A'},{mui:[[0,0],[3,4]],chu:'q',lech:[12,8],mau:'cam'},{mui:[[0,0],[0,15]],chu:'B',mau:'la'}] }, "A passes through the tip of q while B stays vertical", "A đi qua đầu q, B nằm trên trục đứng"),
    p('We kept one fifth of today’s thread, so we keep one fifth of each coordinate. That puts the tip at (0.6, 0.8). A divided by ten lands on exactly the same spot, while B divided by fifteen ends at (0, 1). Try squaring 0.6 and 0.8 and adding the results to check that the new length really is one.',
      'Chia hai toạ độ cho năm được 0,6 và 0,8. A chia mười cũng chạm đúng điểm ấy, còn B chia mười lăm được (0, 1). Bình phương 0,6 và 0,8 rồi cộng lại, ta được 0,36 cộng 0,64 vừa tròn 1.'),
    p('An arrow of length one is a <strong>unit vector</strong>. Making one this way is called <strong>L2 normalization</strong>. In u = x / ‖x‖₂, u is the shortened or stretched arrow, and the slash divides every coordinate of x by the same length. A blank day (0, 0) has no direction and gives us zero to divide by, so we’ll set it aside.',
      'Mũi tên dài một đơn vị gọi là <strong>vector đơn vị</strong>. Đưa về độ dài ấy gọi là <strong>chuẩn hoá theo L2</strong>. Trong u = x / ‖x‖₂, u là kết quả sau khi chia từng toạ độ của x cho độ dài của nó. Riêng (0, 0) không có hướng, độ dài bằng 0 nên không chia được.'),
    p('Score the trimmed arrows. A gets 0.36 plus 0.64, exactly 1. B gets nothing from the horizontal coordinate and 0.8 from the vertical one. A finally wins, and we can see exactly where B lost ground.',
      'Chấm lại, A được 0,36 cộng 0,64, vừa đúng 1 điểm. B được 0,8 điểm từ chiều dọc, chiều ngang chẳng góp gì. Lần này A đứng đầu.'),
    h('Where is the angle hiding?', 'Góc nằm ở đâu trong phép tính ấy?'),
    p('Put a protractor at the origin with its zero line along B, pointing up. Today’s arrow sits about 37 degrees away. In our little triangle, the side next to that angle along B measures four and the long sloping side measures five. Four divided by five is that same 0.8 again.',
      'Đặt tâm thước đo góc tại gốc, vạch 0 độ dọc theo B. Mũi tên hôm nay cách B khoảng 37 độ. Trong tam giác vuông giữa mũi tên hôm nay và trục đứng, cạnh kề góc ấy dài bốn ô, cạnh huyền dài năm ô. Bốn chia năm lại ra đúng 0,8.'),
    hinh({ x: [-1,5], y: [-1,6], vuong: true, ve: [{mui:[[0,0],[0,5]],chu:['B direction','hướng B'],lech:[30,-8],mau:'la'},{mui:[[0,0],[3,4]],chu:'q'},{doan:[[0,4],[3,4]],net:'dut'},{cung:[0,0],r:1.6,tu:Math.atan2(4,3)*180/Math.PI,den:90,chu:'θ',mau:'cam'}] }, "Angle from vertical with an adjacent side of four", "Góc với trục đứng và cạnh kề dài bốn ô"),
    p('That ratio of adjacent side to hypotenuse is the <strong>cosine</strong> of an acute angle. Imagine turning the paper until one of any two unit arrows points straight up. Its horizontal entry is zero, so the dot product reads off just the other arrow’s height. The sloping side now has length one, which is why the height alone gives the cosine.',
      'Với góc nhọn, tỉ số giữa cạnh kề và cạnh huyền ấy gọi là <strong>cosin</strong> của góc. Thử xoay cả tờ giấy sao cho một trong hai mũi tên đơn vị hướng thẳng lên trên. Vì toạ độ ngang của nó bằng 0, lấy tích vô hướng chỉ còn đọc được độ cao của đầu mũi tên kia. Cạnh huyền lúc này dài đúng một đơn vị nên độ cao ấy cũng chính là cosin.'),
    p('We can get the same result straight from the original slips by dividing B’s 60 points by 5 and then by 15. In symbols, <strong>cos θ = (q · x) / (‖q‖₂ ‖x‖₂)</strong>. The Greek letter θ, “theta,” is the angle between the arrows. The numerator is the old score and the denominator multiplies their two lengths.',
      'Tính ngay trên phiếu gốc cũng được, lấy 60 điểm của B chia cho 5 rồi chia tiếp cho 15. Viết gọn là <strong>cos θ = (q · x) / (‖q‖₂ ‖x‖₂)</strong>. Chữ θ đọc là “thê-ta”, chỉ góc giữa hai mũi tên, còn cos là cosin. Tử số là điểm cũ, dưới mẫu là hai độ dài nhân với nhau.'),
    p('Used as a score, this is <strong>cosine similarity</strong>. As the second arrow swings from straight up through horizontal to straight down, its height falls from 1 through 0 to −1. Those marks correspond to 0°, 90° and 180°. A score of 0.8 tells us about direction, with no promise that 80 percent of the bookings match.',
      'Dùng cosin để chấm mức giống nhau về hướng, ta có <strong>độ tương đồng cosin</strong> (cosine similarity). Khi mũi tên kia quay từ thẳng lên qua nằm ngang rồi chúc thẳng xuống, độ cao đi từ 1 qua 0 đến −1, ứng với góc 0°, 90° và 180°. Điểm 0,8 vì thế chẳng cho biết có bao nhiêu phần trăm lượt đặt trùng nhau.'),
    h('Check the slips in NumPy', 'Đối chiếu với NumPy'),
    chay(`import numpy as np
q = np.array([3., 4.])
a = np.array([6., 8.])
b = np.array([0., 15.])
print(q * a, q * b)
print(q @ a, q @ b)
print([float(np.linalg.norm(q, ord=k)) for k in (1, 2, np.inf)])
u = q / np.linalg.norm(q)
for x in (a, b):
    v = x / np.linalg.norm(x)
    score = u @ v
    angle = np.degrees(np.arccos(np.clip(score, -1, 1)))
    print(v, round(score, 3), round(angle, 2))`,
`[18. 32.] [ 0. 60.]
50.0 60.0
[7.0, 5.0, 4.0]
[0.6 0.8] 1.0 0.0
[0. 1.] 0.8 36.87`, 'python'),
    p('After importing NumPy as np, we enter the three slips as one-dimensional arrays. The star keeps both products visible, while @ adds them up too. The next line asks norm for each measuring rule in turn through ord, with np.inf standing for infinity. Calling float keeps the printed list simple.',
      'Sau khi gọi NumPy bằng tên ngắn np, ta nhập ba phiếu thành ba mảng một chiều. Dấu * giữ riêng từng tích, còn @ cộng luôn chúng lại. Dòng tiếp theo lần lượt truyền ba cách đo vào tham số ord của norm, trong đó np.inf chỉ vô cùng. Hàm float giúp in danh sách gọn hơn.'),
    p('Without ord, norm uses L2 on these vectors. We normalize today once into u, then the loop makes v for each old slip and scores the pair. Inside the angle calculation, clip brings tiny rounding overshoots back inside the valid range. Then arccos finds the angle from its cosine in radians, a unit for angles, and degrees converts it to the scale on our protractor.',
      'Bỏ ord thì norm đo L2 cho các vector này. Ta chuẩn hoá hôm nay một lần thành u, rồi vòng lặp lần lượt tạo v cho từng ngày cũ và tính điểm. Đọc dòng tính góc từ trong ra, clip kéo những giá trị hơi vượt khoảng từ −1 đến 1 do làm tròn về sát biên. Hàm arccos tìm ngược từ cosin ra góc tính bằng radian, một đơn vị đo góc, rồi degrees đổi sang độ như trên thước.'),
    p('The last line prints the old day’s unit vector, then the score and angle rounded for display. Read the bottom row as B pointing straight up, scoring 0.8 and sitting 36.87 degrees from today.',
      'Dòng cuối in vector đơn vị của ngày cũ, rồi điểm và góc đã làm tròn. Hàng dưới cùng cho thấy B hướng thẳng lên, được 0,8 điểm và lệch 36,87 độ.'),
    loi('It’s tempting to normalize just today because the old slips are already stored. That divides every score by five, leaving B ahead by 12 to 10. If the search uses a dot product to compute cosine, store unit vectors for the old slips too.',
      'Thấy phiếu cũ đã lưu sẵn, ta dễ nghĩ chỉ cần chuẩn hoá hôm nay. Thế là mọi điểm cùng chia cho năm, B vẫn thắng 12 so với 10. Muốn dùng tích vô hướng để tính cosin thì các phiếu lưu sẵn cũng cần được đưa về độ dài một.'),
    h('What should the model remember?', 'Mô hình cần giữ lại điều gì?'),
    p('The coordinator can borrow A’s split but would overstaff both shifts by copying its headcount. Keep the original counts for that second decision. The same tradeoff comes up when searching lab instructions by an <strong>embedding</strong>, a vector a model produces to represent a passage. Check which score the model was trained to use before throwing length away.',
      'Chỉ nên mượn tỉ lệ chia người của A. Số người vẫn phải tính từ phiếu gốc. Khi tìm hướng dẫn sử dụng phòng bằng <strong>embedding</strong>, tức vector do mô hình tạo ra để biểu diễn một đoạn văn, cũng cần xem mô hình được huấn luyện với cách chấm nào trước khi bỏ độ dài.'),
    p('In a language model, <strong>attention</strong> lets a piece of text draw information from other pieces. In standard dot-product attention, a vector representing what one piece needs is scored against vectors representing what the others offer. The scores are scaled by a common factor before becoming weights. Replacing that step with cosine would change how much say a long vector gets.',
      'Trong mô hình ngôn ngữ, <strong>attention</strong> là cách một phần văn bản lấy thông tin từ các phần khác. Một cách làm phổ biến là lấy tích vô hướng giữa vector biểu diễn thứ đang cần tìm và từng vector biểu diễn thứ có thể cung cấp. Các điểm cùng chia cho một hệ số trước khi đổi thành trọng số, tức mức đóng góp của từng phần. Tự ý đổi sang cosin sẽ làm thay đổi ảnh hưởng của những vector dài.'),
  ],
  may: true, phut: 25,
  viec: [
    ['Keep today’s slip and add C (4, −3), D (−3, −4) and E (0, 0). Sketch all three and predict which will have a right angle, which will point backwards and which has no angle.',
      'Giữ phiếu hôm nay, thêm C (4, −3), D (−3, −4) và E (0, 0). Vẽ thử để đoán phiếu nào vuông góc với hôm nay, phiếu nào ngược hướng và phiếu nào không xác định được góc.'],
    ['Write a function that returns the cosine or None if either slip has zero length. Print both scores for all five days, then swap E into the query to test the other side.',
      'Viết hàm trả về cosin hoặc None nếu một trong hai phiếu có độ dài bằng 0. In cả hai loại điểm cho năm ngày, rồi thử dùng E thay hôm nay để kiểm tra chiều còn lại.'],
    ['Double both entries on B. Predict the new scores, check them in code and explain to the coordinator whether the staffing split should change.',
      'Nhân đôi cả hai ô của B. Đoán điểm mới, kiểm bằng mã rồi giải thích cho chị trực ban xem có cần đổi tỉ lệ chia người không.'],
  ],
  giai: [
    chay(`import numpy as np

def cosine(q, x):
    a, b = np.linalg.norm(q), np.linalg.norm(x)
    if a == 0 or b == 0:
        return None
    return float((q / a) @ (x / b))

q = np.array([3., 4.])
days = np.array([[6., 8.], [0., 15.], [4., -3.], [-3., -4.], [0., 0.]])
for name, x in zip("ABCDE", days):
    s = cosine(q, x)
    print(name, q @ x, None if s is None else round(s, 3))
assert cosine(days[4], q) is None
twice = 2 * days[1]
print("2B", q @ twice, round(cosine(q, twice), 3))`,
`A 50.0 1.0
B 60.0 0.8
C 0.0 0.0
D -25.0 -1.0
E 0.0 None
2B 120.0 0.8`, 'python'),
    p('C gains twelve points in the morning and loses twelve in the afternoon. Its arrow is perpendicular to today’s, while D reverses both signs and points exactly backwards. E never gets past the length check. The assertion checks that the same guard works when E comes first.',
      'C được mười hai điểm sáng rồi mất đúng mười hai điểm chiều nên vuông góc với hôm nay. D đổi dấu cả hai ô nên quay ngược hẳn. E dừng ngay ở bước kiểm độ dài, còn dòng assert kiểm lại trường hợp E đứng trước.'),
    p('Doubling B doubles both its dot product and its length. The two factors cancel in the division, so A still supplies the better split. The last line prints the doubled score alongside the unchanged cosine.',
      'Gấp đôi B làm cả tích vô hướng lẫn độ dài của B tăng gấp đôi. Hai lần nhân ấy triệt tiêu khi chia nên A vẫn hợp hơn để chia ca. Dòng cuối in điểm mới cạnh cosin giữ nguyên.'),
  ],
  tuKiem: [
    [['Why does the star print two numbers for A?', 'Vì sao dấu * in ra hai số cho A?'],
      ['It multiplies matching entries separately. Adding 18 and 32 finishes the dot product and gives 50.', 'Nó nhân riêng từng cặp cùng vị trí. Cộng 18 với 32 mới xong tích vô hướng và được 50.']],
    [['Which norm tells us how many schedule edits C needs?', 'Chuẩn nào cho biết C cần sửa lịch bao nhiêu lần?'],
      ['L1 counts all seven edits. A missing booking still takes work, so the three missing ones must count too.', 'L1 đếm đủ bảy lần. Thiếu một lượt cũng phải sửa nên ba lượt thiếu vẫn phải tính.']],
    [['Why does a slip dotted with itself give 25 for today?', 'Sao lấy tích vô hướng của phiếu hôm nay với chính nó lại được 25?'],
      ['Each entry is multiplied by itself, giving nine and sixteen. Their sum is the square of the L2 length, so the length is five.', 'Mỗi ô nhân với chính nó cho 9 và 16. Tổng ấy là bình phương chuẩn L2 nên độ dài bằng 5.']],
    [['Could we report zero cosine for E just as we did for C?', 'Có thể báo cosin của E bằng 0 như C không?'],
      ['C has a direction at right angles to today. E has no direction, so zero would falsely claim we measured a right angle.', 'C có hướng và tạo góc vuông với hôm nay. E không có hướng, ghi 0 sẽ khiến người đọc tưởng ta đo được góc vuông.']],
    [['Do we need angles in degrees to rank the slips?', 'Xếp hạng có cần đổi góc ra độ không?'],
      ['No. From zero to 180 degrees the cosine decreases as the angle grows, so the largest cosine already finds the smallest angle.', 'Không cần. Từ 0 đến 180 độ, góc càng lớn thì cosin càng nhỏ nên tìm cosin lớn nhất là đã tìm được góc nhỏ nhất.']],
  ],
  phongVan: [
    [['When do dot product and cosine give the same ranking?', 'Khi nào tích vô hướng và cosin xếp hạng giống nhau?'],
      ['“With a fixed nonzero query, equal positive candidate lengths are enough. Every score then gets divided by the same positive number. If both sides have unit length, even the scores agree.”',
        '“Với một truy vấn cố định khác không, chỉ cần các ứng viên có cùng độ dài dương. Mọi điểm đều chia cho cùng một số dương. Nếu hai phía đều dài một đơn vị thì điểm cũng trùng luôn.”']],
    [['How would you investigate a sudden preference for long vectors?', 'Hệ thống bỗng ưu tiên vector dài, bạn kiểm tra thế nào?'],
      ['“I’d take one query and print the lengths, raw dot products and cosines for two results that swapped places. Then I’d check the search settings and how old and new records were normalized before deciding which ranking we want.”',
        '“Em lấy một truy vấn, in độ dài, tích vô hướng và cosin của hai kết quả vừa đổi chỗ. Sau đó em xem cấu hình tìm kiếm và cách chuẩn hoá dữ liệu cũ với mới rồi mới kết luận thứ tự nào hợp yêu cầu.”']],
  ],
  tiep: link('math-for-ml', 'math-ml-2-4-chieu', '2.4 — Projection: the shadow of one vector on another', '2.4 — Phép chiếu: bóng của vector này lên vector kia'),
  lien: [
    link('rag-vector-search', 'rag-1-3-do-tuong-dong', '1.3 — Similarity metrics: cosine, dot product, Euclidean', '1.3 — Độ đo tương đồng: cosine, dot product, Euclidean'),
    link('math-for-ml', 'math-ml-10-4-attention-toan', '10.4 — Attention as matrix math: QKᵀ, scaling by √d and softmax', '10.4 — Attention dưới góc nhìn toán: QKᵀ, chia √d và softmax'),
  ],
});
