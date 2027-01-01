import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';
import { viSao } from './_goc.mjs';

export const tichVoHuong = bai({
  lead: [
    'Today LabFlow needs extra staff on both shifts. The search tool suggests a day when only the afternoon was busy. Let’s score two old records by hand and find out how to make the search compare the split between shifts.',
    'Hôm nay LabFlow cần thêm người cả sáng lẫn chiều. Chị trực ban muốn tìm một ngày có cách chia ca giống hôm nay, vậy mà máy lại chọn ngày chỉ bận buổi chiều. Bạn thử chấm điểm hai ngày cũ trên giấy xem máy đã bỏ qua điều gì nhé.',
  ],
  noiDung: [
    h('Which day should we pick?', 'Bạn chọn ngày nào?'),
    p('Each slip shows bookings above the usual count, morning first. If the morning usually has 10 bookings and today has 13, we write 13 − 10 = 3. With only 9 we would write 9 − 10 = −1.',
      'Phiếu ghi số lượt đặt phòng chênh so với thường lệ, ô sáng trước, ô chiều sau. Sáng thường có 10 lượt, nay có 13 thì ghi 13 − 10 = 3. Nếu chỉ có 9 lượt thì ghi 9 − 10 = −1.'),
    bang([['Day', 'Ngày'], ['Morning', 'Sáng'], ['Afternoon', 'Chiều']],
      [['Today', 'Hôm nay'], '3', '4'], ['A', '6', '8'], ['B', '0', '15']),
    p('A has twice as many extra bookings on each shift, so it keeps today’s split. B puts all 15 extras in the afternoon. Why did B win?',
      'Ngày A dư gấp 2 so với hôm nay ở cả hai ca nên tỉ lệ sáng và chiều vẫn như cũ. Ngày B dồn cả 15 lượt dư vào buổi chiều. Sao B lại thắng?'),
    p('The tool uses today’s counts as points per booking. Each extra morning booking on an old slip earns 3 points, each afternoon booking earns 4. In the table, 3·6 means 3 times 6.',
      'Máy lấy số lượt dư hôm nay làm điểm cho mỗi lượt dư cùng ca trên phiếu cũ. Mỗi lượt sáng được 3 điểm, mỗi lượt chiều được 4 điểm. Trong bảng, dấu · giữa hai số chỉ phép nhân, chẳng hạn 3·6 = 18.'),
    bang([['Day', 'Ngày'], ['Morning', 'Sáng'], ['Afternoon', 'Chiều'], ['Total', 'Tổng']],
      ['A', '3·6 = 18', '4·8 = 32', '50'], ['B', '3·0 = 0', '4·15 = 60', '60']),
    p('B wins on volume alone. The rule of multiplying matching entries and adding the products is the <strong>dot product</strong>. It gives one number, a scalar, even if we add more shifts.',
      'Chỉ riêng ca chiều đã giúp B vượt A. Phép nhân từng cặp cùng vị trí rồi cộng các tích gọi là <strong>tích vô hướng</strong>. Dù thêm bao nhiêu ca, kết quả vẫn là một số duy nhất, gọi là số vô hướng.'),
    p('Call today’s vector q and an old one x. Read <strong>q · x = q₁x₁ + q₂x₂</strong> as “q dot x equals the first pair multiplied plus the second pair multiplied.” The small numbers mark positions. Writing q₁ next to x₁ means multiply them.',
      'Gọi vector hôm nay là q, vector ngày cũ là x. Đọc <strong>q · x = q₁x₁ + q₂x₂</strong> là “tích vô hướng của q và x bằng tích hai ô sáng cộng tích hai ô chiều”. Số nhỏ dưới chữ chỉ vị trí. Viết q₁ sát x₁ nghĩa là nhân hai số ấy.'),
    h('How big is a slip?', 'Đo độ lớn của phiếu bằng cách nào?'),
    p('Suppose a shift has 3 extra bookings and the next has 4 fewer. The daily balance is 3 − 4 = −1, but each change needs an edit. You make 3 + 4 = 7 edits, with at most 4 in one shift.',
      'Giả sử sáng dư 3 lượt, chiều thiếu 4 lượt. Cả ngày chênh 3 − 4 = −1 lượt, nhưng mỗi lượt thay đổi đều cần sửa lịch. Bạn phải sửa 3 + 4 = 7 lần, trong đó ca bận nhất cần sửa 4 lần.'),
    p('Draw (3, −4) on squared paper. Go 3 squares right and 4 down. The straight path has length √(9 + 16) = 5 by Pythagoras. The picture shows today’s (3, 4) with the same length, since squaring removes the sign.',
      'Trên giấy ô ly, đi sang phải 3 ô rồi xuống 4 ô để vẽ (3, −4). Theo định lý Pythagore, đường thẳng nối hai đầu dài √(9 + 16) = 5 ô. Hình dưới vẽ phiếu hôm nay (3, 4) cũng dài 5 ô vì (−4)² = 4².'),
    hinh({ x: [-1,6], y: [-1,6], vuong: true, ve: [{gay:[[0,0],[3,0],[3,4]],mau:'cam'},{mui:[[0,0],[3,4]],chu:'5',giua:true}] }, "Seven along the legs, five on the diagonal", "Đi theo cạnh mất 7 ô, đi thẳng chỉ 5"),
    p('Each way of measuring a vector is called a <strong>norm</strong>. Read ‖x‖₁ as “the L1 norm of x.” Single bars take absolute value, so |−4| = 4. Double bars measure the whole vector. The subscript picks the rule.',
      'Mỗi cách đo độ lớn vector gọi là một <strong>chuẩn</strong>. Đọc ‖x‖₁ là “chuẩn L1 của x”. Vạch đơn lấy giá trị tuyệt đối, chẳng hạn |−4| = 4. Vạch đôi đo cả vector, ký hiệu nhỏ bên dưới cho biết cách đo.'),
    bang([['Rule', 'Cách đo'], ['For (3, −4)', 'Với (3, −4)'], ['For x', 'Với x']],
      [['L1 · edits', 'L1 · số lần sửa'], '3 + 4 = 7', '‖x‖₁ = |x₁| + |x₂|'],
      [['L2 · straight line', 'L2 · đường thẳng'], '√(9 + 16) = 5', '‖x‖₂ = √(x₁² + x₂²)'],
      [['L∞ · busiest shift', 'L∞ · ca bận nhất'], 'max(3, 4) = 4', '‖x‖∞ = max(|x₁|, |x₂|)']),
    p('For L2, square each entry, add and take the square root. For L∞, read “L infinity,” max picks the largest absolute value. The infinity sign names the rule, even here where the result is 4.',
      'Với L2, bạn bình phương từng ô, cộng lại rồi lấy căn bậc hai. Với L∞, đọc là “L vô cùng”, chữ max chọn giá trị tuyệt đối lớn nhất. Dấu ∞ là tên cách đo, kết quả ở đây vẫn là 4.'),
    h('Give every arrow the same length', 'Cho mọi mũi tên dài bằng nhau'),
    p('A follows today’s arrow for twice the distance. B goes straight up. Imagine cutting each arrow down to length 1 from the same starting point. Where will the tips land?',
      'Mũi tên A đi theo hướng hôm nay và dài gấp 2, còn B hướng thẳng lên. Bạn thử giữ lại đúng 1 ô độ dài trên mỗi mũi tên, tính từ gốc. Ba đầu mũi sẽ nằm ở đâu?'),
    hinh({ x: [-2,10], y: [-1,17], vuong: true, ve: [{mui:[[0,0],[6,8]],chu:'A'},{mui:[[0,0],[3,4]],chu:'q',lech:[12,8],mau:'cam'},{mui:[[0,0],[0,15]],chu:'B',mau:'la'}] }, "A passes through the tip of q while B stays vertical", "A đi qua đầu q, B nằm trên trục đứng"),
    p('Today’s arrow is 5 units long, so keeping a fifth means dividing both coordinates by 5. We get (3/5, 4/5) = (0.6, 0.8). A has length 10, so (6/10, 8/10) lands at the same tip. B has length 15 and ends at (0, 1) after division.',
      'Mũi tên hôm nay dài 5 ô nên giữ lại 1/5 nghĩa là chia cả hai toạ độ cho 5. Ta được (3/5, 4/5) = (0,6; 0,8). A dài 10 ô nên (6/10, 8/10) cũng tới đúng chỗ ấy. B dài 15 ô, chia xong được (0, 1).'),
    p('An arrow of length 1 is a <strong>unit vector</strong>. Making one is called L2 normalization. Read u = x / ‖x‖₂ as “divide each entry of x by its L2 length to get u.” The zero vector has no direction and its length is 0, so skip that division.',
      'Mũi tên dài 1 đơn vị gọi là <strong>vector đơn vị</strong>. Đưa về độ dài ấy gọi là chuẩn hoá theo L2. Đọc u = x / ‖x‖₂ là “chia từng ô của x cho độ dài L2 để được u”. Riêng (0, 0) có độ dài bằng 0 và không có hướng nên ta bỏ qua phép chia.'),
    p('Score again. A gets 0.6·0.6 + 0.8·0.8 = 1, while B gets 0.6·0 + 0.8·1 = 0.8. Now A wins. The two arrows with the same direction also have the same tip.',
      'Chấm lại, A được 0,6·0,6 + 0,8·0,8 = 1 điểm, còn B được 0,6·0 + 0,8·1 = 0,8 điểm. Lần này A thắng vì hai mũi cùng hướng đã chạm đúng một điểm.'),
    h('What does 0.8 tell us?', 'Điểm 0,8 nói gì về góc?'),
    p('Put the zero mark of a protractor along B. Today’s arrow sits about 37 degrees away. In the triangle, the side next to that angle along B is 4 and the longest side is 5. The ratio 4/5 gives 0.8 again.',
      'Đặt tâm thước đo góc ở gốc, vạch 0 độ dọc theo B. Mũi tên hôm nay lệch khoảng 37 độ. Trong tam giác vuông, cạnh kề góc ấy dọc theo B dài 4 ô, cạnh huyền dài 5 ô. Tỉ số 4/5 lại cho đúng 0,8.'),
    hinh({ x: [-1,5], y: [-1,6], vuong: true, ve: [{mui:[[0,0],[0,5]],chu:['B direction','hướng B'],lech:[30,-8],mau:'la'},{mui:[[0,0],[3,4]],chu:'q'},{doan:[[0,4],[3,4]],net:'dut'},{cung:[0,0],r:1.6,tu:Math.atan2(4,3)*180/Math.PI,den:90,chu:'θ',mau:'cam'}] }, "Angle from vertical with an adjacent side of four", "Góc với trục đứng và cạnh kề dài 4 ô"),
    p('For an acute angle, that ratio is the <strong>cosine</strong>. We can recover it from the original slips by dividing B’s score by both lengths, 60/(5·15) = 0.8.',
      'Với góc nhọn, tỉ số cạnh kề chia cạnh huyền gọi là <strong>cosin</strong> của góc. Từ phiếu gốc, ta cũng tính được số ấy bằng cách chia điểm B cho tích hai độ dài, 60/(5·15) = 0,8.'),
    p('Read <strong>cos θ = (q · x) / (‖q‖₂ ‖x‖₂)</strong> as “the cosine of theta equals the dot product divided by the product of the lengths.” The letter θ names the angle between two nonzero arrows.',
      'Chữ θ đọc là “thê-ta”, chỉ góc giữa hai mũi tên có độ dài khác 0. Đọc <strong>cos θ = (q · x) / (‖q‖₂ ‖x‖₂)</strong> là “cosin của góc thê-ta bằng tích vô hướng chia cho tích hai độ dài”.'),
    p('When one unit arrow points straight up, the height of the other tip equals the cosine. This extends the definition to obtuse angles, where the height is negative.',
      'Khi một mũi đơn vị hướng thẳng lên, độ cao đầu mũi kia cho cosin. Cách đọc này dùng được cả với góc tù, khi độ cao mang dấu âm.'),
    viSao(
      p('Start with today and B. Dividing today’s entries by 5 and B’s entries by 15 divides every product by 5·15. The sum becomes 60/(5·15) = 0.8.',
        'Lấy hôm nay và B. Chia từng ô của phiếu hôm nay cho 5 và của B cho 15 thì mỗi tích đều chia cho 5·15. Vì thế tổng còn 60/(5·15) = 0,8.'),
      p('Join the two unit tips. The squared distance is 0.6² + (0.8 − 1)² = 0.4. Expanding gives 0.6² + 0.8² + 1² − 2·0.8 = 1 + 1 − 2·0.8.',
        'Nối hai đầu mũi đơn vị. Bình phương khoảng cách là 0,6² + (0,8 − 1)² = 0,4. Tách bình phương ra được 0,6² + 0,8² + 1² − 2·0,8 = 1 + 1 − 2·0,8.'),
      p('For any two unit arrows u and v the same expansion gives 2 − 2·(u · v) because each arrow has length 1. Turn the paper until v points straight up. The other tip has height cos θ. By Pythagoras the squared horizontal part is 1 − cos² θ. Add the squared vertical part to get 1 − cos² θ + (1 − cos θ)² = 2 − 2·cos θ. Turning the paper preserves distances, so u · v = cos θ.',
        'Gọi hai mũi đơn vị là u và v. Khai triển tương tự được 2 − 2·(u · v) vì mỗi mũi dài 1. Xoay giấy để v hướng lên. Đầu u ở độ cao cos θ, nên theo Pythagore, bình phương phần ngang là 1 − cos² θ. Cộng thêm phần dọc bình phương được 1 − cos² θ + (1 − cos θ)² = 2 − 2·cos θ. Xoay giấy giữ nguyên khoảng cách nên u · v = cos θ.')),
    p('This score is called <strong>cosine similarity</strong>. As the angle grows from 0° through 90° to 180°, the score falls from 1 through 0 to −1. A score of 0.8 measures direction and gives no percentage of matching bookings.',
      'Dùng cosin để so hướng, ta có <strong>độ tương đồng cosin</strong>. Khi góc tăng từ 0° qua 90° tới 180°, điểm giảm từ 1 qua 0 tới −1. Điểm 0,8 cho biết hai hướng gần nhau đến đâu, còn tỉ lệ lượt đặt trùng nhau cần dữ liệu khác.'),
    h('Score the slips with a loop', 'Chấm phiếu bằng vòng lặp'),
    chay(`q = [3, 4]
for x in ([6, 8], [0, 15]):
    total = 0
    for a, b in zip(q, x):
        total += a * b
    print(total)`, `50
60`, 'python'),
    p('For each old slip, zip pairs the morning entries and then the afternoon entries. We start a fresh total at 0 and add each product. The two printed totals match our first table.',
      'Với mỗi phiếu cũ, zip ghép hai ô sáng rồi ghép hai ô chiều. Ta đặt tổng về 0 trước khi cộng từng tích. Hai số in ra khớp với bảng chấm đầu bài.'),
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
      'Với các vector này, norm đo L2 khi bạn bỏ qua ord. Ta chuẩn hoá hôm nay 1 lần thành u, rồi vòng lặp lần lượt tạo v cho từng ngày cũ và tính điểm. Nếu sai số làm tròn đẩy điểm ra ngoài khoảng từ −1 đến 1, clip đưa nó về đầu mút gần nhất. Hàm arccos tìm góc từ điểm cosin và trả kết quả theo đơn vị radian. Hàm degrees đổi sang độ như trên thước.'),
    p('The last line prints the old day’s unit vector, then the score and angle rounded for display. Read the bottom row as B pointing straight up, scoring 0.8 and sitting 36.87 degrees from today.',
      'Dòng cuối in vector đơn vị của ngày cũ, rồi điểm và góc đã làm tròn. Hàng dưới cùng cho thấy B hướng thẳng lên, được 0,8 điểm và lệch 36,87 độ.'),
    loi('It’s tempting to normalize just today because the old slips are already stored. That divides every score by five, leaving B ahead by 12 to 10. If the search uses a dot product to compute cosine, store unit vectors for the old slips too.',
      'Thấy phiếu cũ đã lưu sẵn, ta dễ nghĩ chỉ cần chuẩn hoá hôm nay. Thế là mọi điểm cùng chia cho 5, B vẫn thắng 12 so với 10. Muốn dùng tích vô hướng để tính cosin thì các phiếu lưu sẵn cũng cần được đưa về độ dài 1.'),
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
      'Viết hàm trả về cosin hoặc None nếu một trong hai phiếu có độ dài bằng 0. In cả hai loại điểm cho 5 ngày, rồi thử dùng E thay hôm nay để kiểm tra chiều còn lại.'],
    ['Double both entries on B. Predict the new scores, check them in code and explain to the coordinator whether the staffing split should change.',
      'Nhân đôi cả hai ô của B. Đoán điểm mới, kiểm bằng mã rồi giải thích cho chị trực ban xem có cần đổi tỉ lệ chia người không.'],
  ],
  giai: [
    chay(`from math import sqrt

def length(x):
    total = 0
    for value in x:
        total += value * value
    return sqrt(total)

def score(q, x):
    dot = 0
    for a, b in zip(q, x):
        dot += a * b
    size = length(q) * length(x)
    return dot, None if size == 0 else dot / size

q = [3, 4]
days = [[6, 8], [0, 15], [4, -3], [-3, -4], [0, 0]]
for name, x in zip("ABCDE", days):
    print(name, *score(q, x))
assert score(days[4], q)[1] is None
print("2B", *score(q, [0, 30]))`, `A 50 1.0
B 60 0.8
C 0 0.0
D -25 -1.0
E 0 None
2B 120 0.8`, 'python'),
    p('The first loop adds squares before taking the root. The second adds matching products. When the product of lengths is 0, we keep the dot product and return None for the cosine. The star in print unpacks the two results.',
      'Vòng lặp đầu cộng các bình phương rồi mới lấy căn. Vòng sau cộng tích từng cặp. Khi tích hai độ dài bằng 0, ta vẫn giữ tích vô hướng và trả None cho cosin. Dấu * trong print tách hai kết quả để in riêng.'),
    h('The same calculation in NumPy', 'Tính gọn bằng NumPy'),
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
      'C được 12 điểm sáng rồi mất đúng 12 điểm chiều nên vuông góc với hôm nay. D đổi dấu cả hai ô nên quay ngược hẳn. E dừng ngay ở bước kiểm độ dài, còn dòng assert kiểm lại trường hợp E đứng trước.'),
    p('Doubling B doubles both its dot product and its length. The two factors cancel in the division, so A still supplies the better split. The last line prints the doubled score alongside the unchanged cosine.',
      'Nhân đôi B làm cả tích vô hướng lẫn độ dài của B tăng gấp 2. Khi chia, ta rút gọn được thừa số 2 ở cả tử và mẫu nên A vẫn hợp hơn để chia ca. Dòng cuối in điểm mới cạnh cosin giữ nguyên.'),
  ],
  tuKiem: [
    [['Why does the star print two numbers for A?', 'Vì sao dấu * in ra 2 số cho A?'],
      ['It multiplies matching entries separately. Adding 18 and 32 finishes the dot product and gives 50.', 'Nó nhân riêng từng cặp cùng vị trí. Cộng 18 với 32 mới xong tích vô hướng và được 50.']],
    [['Which norm tells us how many schedule edits C needs?', 'Chuẩn nào cho biết C cần sửa lịch bao nhiêu lần?'],
      ['L1 counts all seven edits. A missing booking still takes work, so the three missing ones must count too.', 'L1 đếm đủ 7 lần. Thiếu 1 lượt cũng phải sửa nên 3 lượt thiếu vẫn phải tính.']],
    [['Why does a slip dotted with itself give 25 for today?', 'Sao lấy tích vô hướng của phiếu hôm nay với chính nó lại được 25?'],
      ['Each entry is multiplied by itself, giving 9 and 16. Their sum is the square of the L2 length, so the length is five.', 'Mỗi ô nhân với chính nó cho 9 và 16. Tổng ấy là bình phương chuẩn L2 nên độ dài bằng 5.']],
    [['Could we report zero cosine for E just as we did for C?', 'Có thể báo cosin của E bằng 0 như C không?'],
      ['C has a direction at right angles to today. E has no direction, so zero would falsely claim we measured a right angle.', 'C có hướng và tạo góc vuông với hôm nay. E không có hướng, ghi 0 sẽ khiến người đọc tưởng ta đo được góc vuông.']],
    [['Do we need angles in degrees to rank the slips?', 'Xếp hạng có cần đổi góc ra độ không?'],
      ['No. From zero to 180 degrees the cosine decreases as the angle grows, so the largest cosine already finds the smallest angle.', 'Không cần. Từ 0 đến 180 độ, góc càng lớn thì cosin càng nhỏ nên tìm cosin lớn nhất là đã tìm được góc nhỏ nhất.']],
  ],
  phongVan: [
    [['When do dot product and cosine give the same ranking?', 'Khi nào tích vô hướng và cosin xếp hạng giống nhau?'],
      ['“With a fixed nonzero query, equal positive candidate lengths are enough. Every score then gets divided by the same positive number. If both sides have unit length, even the scores agree.”',
        '“Với một truy vấn cố định khác 0, chỉ cần các ứng viên có cùng độ dài dương. Mọi điểm đều chia cho cùng một số dương. Nếu hai phía đều dài 1 đơn vị thì điểm cũng trùng luôn.”']],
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
