import { h, p, loi, bang, chay, link, hinh } from './_chung.mjs';
import { goc, thu, ds, hinhTron } from './_goc.mjs';

const b12 = link('math-for-ml', 'math-ml-1-2-ham-so', 'lesson 1.2', 'bài 1.2');
const b52 = link('math-for-ml', 'math-ml-5-2-dao-ham', 'lesson 5.2', 'bài 5.2');

export const goc6 = goc(6, {
  lead: ['A tank already holds 2 litres when you turn on the tap, and 3 more litres run in every minute. You could list the water level minute by minute, or you could draw a single line and read everything from it, including how fast the water is rising.',
    'Bể đang có sẵn 2 lít nước thì bạn mở vòi, mỗi phút chảy thêm 3 lít. Bạn có thể ghi mực nước từng phút ra giấy, hoặc vẽ một đường duy nhất rồi đọc mọi thứ từ đó, kể cả nước đang lên nhanh hay chậm.'],
  noiDung: [
    h('Every point on the line answers a question', 'Mỗi điểm trên đường trả lời một câu hỏi'),
    p('Start with a table. At minute 0 there are 2 litres, at minute 1 there are 5, at minute 2 there are 8 and at minute 3 there are 11. Each pair of numbers becomes a point, minutes sideways and litres up, just like the blocks on the map in the lesson about arrows.',
      'Bắt đầu từ một cái bảng. Phút 0 có 2 lít, phút 1 có 5 lít, phút 2 có 8 lít, phút 3 có 11 lít. Mỗi cặp số thành một điểm, phút thì đi ngang, lít thì đi lên, y như các ô phố trên bản đồ ở bài trước.'),
    bang([['Minute', 'Phút'], ['Litres in the tank', 'Số lít trong bể']], ['0', '2'], ['1', '5'], ['2', '8'], ['3', '11']),
    hinh({ x: [0, 4], y: [0, 12], cao: 270, truc: ['Minutes', 'Phút', 'Litres', 'Lít'], ve: [
      { ham: (x) => 2 + 3 * x, tu: 0, den: 3.3, mau: 'xanh' }, { diem: [[0, 2], [1, 5], [2, 8], [3, 11]], mau: 'xanh' },
      { mui: [[0, 2], [2, 2]], mau: 'cam', net: 'dut', chu: ['2 minutes across', 'sang phải 2 phút'], giua: true, lech: [0, 16] }, { mui: [[2, 2], [2, 8]], mau: 'cam', net: 'dut', chu: ['6 litres up', 'lên 6 lít'], giua: true, lech: [46, 0] }] },
    'From minute 0 to minute 2 the line goes 2 across and 6 up.', 'Từ phút 0 tới phút 2, đường đi sang phải 2 và lên 6.'),
    p('How much water is there at minute 2? Find 2 on the horizontal axis, go up until you hit the line, then look left and read 8. You can also ask the other way round. When does the tank hold 11 litres? Find 11 on the left, go across to the line, then drop down to minute 3.',
      'Phút 2 có bao nhiêu nước? Tìm số 2 trên trục ngang, đi thẳng lên tới khi chạm đường, rồi nhìn sang trái đọc được 8. Cũng có thể hỏi ngược lại. Khi nào bể có 11 lít? Tìm số 11 bên trái, đi ngang tới đường, rồi hạ thẳng xuống gặp phút 3.'),
    h('Slope is how far up for one step right', 'Độ dốc là sang phải 1 thì lên bao nhiêu'),
    p('Follow the orange arrows. Between minute 0 and minute 2 the water rises 8 − 2 = 6 litres in 2 − 0 = 2 minutes. Share the 6 litres equally between the 2 minutes and you get 6/2 = 3 litres per minute. That number is the slope.',
      'Đi theo hai mũi tên cam. Từ phút 0 tới phút 2, nước lên thêm 8 − 2 = 6 lít trong 2 − 0 = 2 phút. Chia đều 6 lít cho 2 phút, mỗi phút được 6/2 = 3 lít. Con số ấy gọi là độ dốc.'),
    bang([['Step', 'Bước'], ['Calculation', 'Phép tính']],
      [['How far up?', 'Lên bao nhiêu?'], '8 − 2 = 6'], [['How far right?', 'Sang phải bao nhiêu?'], '2 − 0 = 2'], [['Up divided by right', 'Lên chia cho sang phải'], '6/2 = 3']),
    p('Try two other points, minute 1 and minute 3. We get (11 − 5)/(3 − 1) = 6/2 = 3 once more. On a straight line any two points give the same slope. The number also carries a unit, litres per minute, because we divided litres by minutes.',
      'Thử lấy hai điểm khác, phút 1 và phút 3. Ta lại được (11 − 5)/(3 − 1) = 6/2 = 3. Trên một đường thẳng, lấy hai điểm nào cũng ra cùng một độ dốc. Con số này còn mang theo đơn vị là lít mỗi phút, vì ta đã lấy lít chia cho phút.'),
    thu(['A line passes through (0, 1) and (2, 9). What is its slope?', 'Đường thẳng đi qua (0, 1) và (2, 9). Độ dốc là mấy?'], ['It goes up 9 − 1 = 8 and right 2 − 0 = 2, so the slope is 8/2 = 4.', 'Lên 9 − 1 = 8, sang phải 2 − 0 = 2, vậy độ dốc là 8/2 = 4.']),
    h('Downhill slopes are negative', 'Đi xuống thì dốc âm'),
    p('Now someone pulls the plug. The tank has 10 litres, and 3 minutes later 4 are left. “Up” becomes 4 − 10 = −6, so the slope is −6/3 = −2. The minus sign says the line goes down by 2 litres each minute. If nobody touches the tank, the level changes by 0 and the slope is 0.',
      'Giờ có người rút nút bể. Đang có 10 lít, 3 phút sau còn 4 lít. Phần “lên” thành 4 − 10 = −6, nên độ dốc là −6/3 = −2. Dấu trừ cho biết đường đang đi xuống, mỗi phút bớt 2 lít. Còn nếu chẳng ai đụng vào bể thì mực nước đổi 0 lít, độ dốc bằng 0.'),
    hinhTron({ x: [0, 9], y: [0, 5], cao: 190, ve: [
      { mui: [[0.4, 1], [2.4, 4]], mau: 'la' }, { chu: ['positive', 'dương'], tai: [1.5, 0.5], mau: 'la' },
      { mui: [[3.5, 2.5], [5.7, 2.5]], mau: 'xam' }, { chu: '0', tai: [4.6, 0.5], mau: 'xam' },
      { mui: [[6.6, 4], [8.6, 1]], mau: 'cam' }, { chu: ['negative', 'âm'], tai: [7.5, 0.5], mau: 'cam' }] },
    'Reading from left to right, a rising line has a positive slope, a flat one 0, a falling one negative.', 'Nhìn từ trái sang phải, đường đi lên có dốc dương, nằm ngang dốc 0, đi xuống dốc âm.'),
    h('On a curve the slope keeps changing', 'Trên đường cong, mỗi chỗ dốc một khác'),
    p('Think of a square field whose side grows. With side 1 the area is 1, with side 2 it is 4 and with side 3 it is 9. Each extra step in the side brings more area than the last, so the picture bends upwards.',
      'Tưởng tượng một mảnh ruộng vuông cứ nới dần cạnh ra. Cạnh 1 thì diện tích 1, cạnh 2 thì 4, cạnh 3 thì 9. Mỗi lần nới thêm 1 lại được nhiều đất hơn lần trước, nên đường vẽ ra cong dần lên.'),
    hinh({ x: [0, 4], y: [0, 10], cao: 260, truc: ['Side', 'Cạnh', 'Area', 'Diện tích'], ve: [
      { ham: (x) => x * x, tu: 0, den: 3.15, mau: 'xanh' }, { doan: [[1, 1], [2, 4]], mau: 'cam', day: 2.6, chu: ['slope 3', 'dốc 3'], lech: [38, 8] }, { doan: [[2, 4], [3, 9]], mau: 'tim', day: 2.6, chu: ['slope 5', 'dốc 5'], lech: [40, 8] }, { diem: [[1, 1], [2, 4], [3, 9]], mau: 'den' }] },
    'The straight piece from 2 to 3 is steeper than the piece from 1 to 2.', 'Đoạn thẳng nối từ 2 tới 3 dốc hơn đoạn nối từ 1 tới 2.'),
    p('From side 1 to side 2 the slope is (4 − 1)/(2 − 1) = 3. From 2 to 3 it is (9 − 4)/(3 − 2) = 5. On a curve, then, a slope only makes sense when you say where you measured it. Chapter 5 takes two points closer and closer together until you have the slope at a single spot, and calls it the derivative. You already know how to do the division.',
      'Từ cạnh 1 tới cạnh 2, độ dốc là (4 − 1)/(2 − 1) = 3. Từ 2 tới 3 là (9 − 4)/(3 − 2) = 5. Vậy với đường cong, nói độ dốc thì phải nói đo ở đâu. Chương 5 sẽ kéo hai điểm lại sát nhau dần để có độ dốc ngay tại một chỗ, và gọi nó là đạo hàm. Còn phép chia ở trong đó thì bạn vừa làm xong.'),
    loi('Two mix-ups are common. The first is dividing right by up, which turns 3 litres per minute into 1/3. The second is changing the order halfway, as in (8 − 2)/(0 − 2). Whichever point comes first on top must also come first at the bottom.',
      'Có hai chỗ hay nhầm. Một là chia ngược, lấy sang phải chia cho lên, khiến 3 lít mỗi phút thành 1/3. Hai là đổi thứ tự giữa chừng, như (8 − 2)/(0 − 2). Điểm nào đứng trước ở phần trên thì cũng phải đứng trước ở phần dưới.'),
    h('Let the computer check', 'Nhờ máy kiểm lại'),
    chay(`minute = [0, 1, 2, 3]
litre = [2, 5, 8, 11]
print((litre[2] - litre[0]) / (minute[2] - minute[0]))
print((litre[3] - litre[1]) / (minute[3] - minute[1]))
print((3**2 - 2**2) / (3 - 2))`, `3.0
3.0
5.0`, 'python'),
    ds(['The minutes, read along the horizontal axis.', 'Các phút, nằm trên trục ngang.'], ['The litres measured at those same minutes.', 'Số lít đo được đúng vào các phút ấy.'],
      ['Up divided by right, from minute 0 to minute 2. Counting from 0, <code>litre[2]</code> is 8.', 'Lên chia cho sang phải, từ phút 0 tới phút 2. Đếm từ 0 nên <code>litre[2]</code> là 8.'],
      ['The same with minutes 1 and 3. A straight line gives 3 again.', 'Làm lại với phút 1 và phút 3. Đường thẳng nên vẫn ra 3.'], ['On the curve, going from side 2 to side 3 gives 5.', 'Trên đường cong, từ cạnh 2 tới cạnh 3 ra 5.']),
  ],
  tuLam: [
    [['Look at the picture of the tank. How many litres are there at minute 1?', 'Nhìn hình bể nước. Phút 1 có bao nhiêu lít?'], [['Find 1 on the horizontal axis and go up to the line.', 'Tìm số 1 trên trục ngang rồi đi thẳng lên gặp đường.'], ['Look left and read 5 litres. The formula agrees, 2 + 3·1 = 5', 'Nhìn sang trái đọc được 5 lít. Tính lại cũng đúng, 2 + 3·1 = 5']]],
    [['Find the slope between (1, 2) and (4, 8).', 'Tính độ dốc giữa (1, 2) và (4, 8).'], [['Up, 8 − 2 = 6', 'Lên, 8 − 2 = 6'], ['Right, 4 − 1 = 3', 'Sang phải, 4 − 1 = 3'], ['Slope, 6/3 = 2', 'Độ dốc, 6/3 = 2']]],
    [['A candle is 10 cm tall. After 5 hours it has burned down to 0 cm. What is the slope and what does it mean?', 'Cây nến cao 10 cm, cháy 5 giờ thì hết, còn 0 cm. Độ dốc là mấy và nghĩa là gì?'], [['Up, 0 − 10 = −10', 'Lên, 0 − 10 = −10'], ['Divide by the hours, −10/5 = −2', 'Chia cho số giờ, −10/5 = −2'], ['The candle loses 2 cm every hour.', 'Mỗi giờ cây nến ngắn đi 2 cm.']]],
    [['Find the slope between (2, 7) and (6, 7).', 'Tính độ dốc giữa (2, 7) và (6, 7).'], [['Up, 7 − 7 = 0', 'Lên, 7 − 7 = 0'], ['Right, 6 − 2 = 4', 'Sang phải, 6 − 2 = 4'], ['0/4 = 0, so the line is flat.', '0/4 = 0, vậy đường nằm ngang.']]],
    [['By 1 o’clock you have walked 3 km and by 3 o’clock 11 km. How many kilometres did you cover per hour?', 'Lúc 1 giờ bạn đã đi được 3 km, lúc 3 giờ đã đi được 11 km. Trung bình mỗi giờ đi mấy ki-lô-mét?'], [['Extra distance, 11 − 3 = 8', 'Quãng đường thêm, 11 − 3 = 8'], ['Time taken, 3 − 1 = 2', 'Thời gian, 3 − 1 = 2'], ['8/2 = 4, so 4 km per hour', '8/2 = 4, vậy mỗi giờ 4 km']]],
    [['The taxi in the previous lesson costs 10 + 5x. What is the slope of its graph?', 'Xe ôm ở bài trước tính tiền theo 10 + 5x. Đồ thị của nó dốc bao nhiêu?'], [['At 0 km you pay 10 and at 1 km you pay 15.', 'Đi 0 km trả 10, đi 1 km trả 15.'], ['(15 − 10)/(1 − 0) = 5', '(15 − 10)/(1 − 0) = 5'], ['The slope is the number multiplying x, the price of one more kilometre.', 'Độ dốc chính là số đứng cạnh x, tức tiền cho mỗi ki-lô-mét đi thêm.']]],
    [['In the square field, what is the slope from side 3 to side 4?', 'Với mảnh ruộng vuông, độ dốc từ cạnh 3 tới cạnh 4 là mấy?'], [['The areas are 3² = 9 and 4² = 16', 'Hai diện tích là 3² = 9 và 4² = 16'], ['(16 − 9)/(4 − 3) = 7', '(16 − 9)/(4 − 3) = 7'], ['It is larger than 3 and 5, so the curve keeps getting steeper.', 'Lớn hơn cả 3 lẫn 5, đường cong càng về sau càng dốc.']]],
  ],
  tiep: link('math-for-ml', 'math-ml-1-1-ky-hieu', '1.1 — Reading the notation: Σ, Π, ∈, ∀, argmax, ‖x‖ and indices', '1.1 — Đọc ký hiệu: Σ, Π, ∈, ∀, argmax, ‖x‖ và chỉ số'),
  dungO: [0, 1].map((i) => (i ? `${b12[1]} khi nhìn đồ thị của một hàm số, và ${b52[1]} khi độ dốc trở thành đạo hàm.` : `${b12[0]}, where you look at the graph of a function, and ${b52[0]}, where slope becomes the derivative.`)),
});
