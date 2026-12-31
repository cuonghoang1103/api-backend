import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-0-8-bat-dau-tai-day',
  doc({
    ten: 'Three jobs inside one tiny model¦Ba việc trong một mô hình bé xíu',
    mo: `A kayak rental guesses how many boats go out each day. Its model has one weight per clue: 2 boats for each degree of heat, 10 more on a holiday. Three kinds of math keep it running. Linear algebra turns the clues into one guess. Calculus tells which way to turn a weight. Probability says how often the guess is good.
\`prediction\` multiplies each clue by its weight and adds the results. \`loss(w)\` is the squared miss on a day with 30 degrees and 66 boats. \`(loss(2.5) - loss(1.5)) / 1.0\` is the slope of the loss around w = 2.¦Quán cho thuê thuyền kayak đoán mỗi ngày có bao nhiêu chiếc ra sông. Mô hình có một trọng số cho mỗi dấu hiệu: thêm 1 độ nóng thì thêm 2 chiếc, gặp ngày lễ thì thêm 10 chiếc. Ba loại toán cùng làm việc ở đây. Đại số tuyến tính gom các dấu hiệu thành một con số đoán. Giải tích cho biết nên vặn trọng số về phía nào. Xác suất nói số đoán đúng được bao nhiêu phần.
\`prediction\` nhân từng dấu hiệu với trọng số của nó rồi cộng lại. \`loss(w)\` là bình phương độ lệch của một ngày nóng 30 độ, có 66 chiếc ra sông. \`(loss(2.5) - loss(1.5)) / 1.0\` là độ dốc của độ lệch quanh w = 2.`,
    setup: `
clues = [30, 1]          # degrees, holiday (1 = yes)
weights = [2, 10]
good_days = [True, True, False, True]

prediction = clues[0]*weights[0] + clues[1]*weights[1]

def loss(w):
    return (30*w - 66)**2`,
    hoi: ['prediction', '(loss(2.5) - loss(1.5)) / 1.0', 'sum(good_days) / len(good_days)'],
    dap: ['70', '-360.0', '0.75'],
    sai: [['The holiday clue has its own weight.¦Dấu hiệu ngày lễ cũng có trọng số riêng.', 0, '61'],
      ['Subtract the loss on the left from the loss on the right.¦Lấy độ lệch bên phải trừ độ lệch bên trái.', 1, '360.0'],
      ['Divide by the number of days.¦Số ngày đoán tốt phải chia cho tổng số ngày.', 2, '3.0']],
    goiY: 'For the slope, first work out loss(2.5) and loss(1.5): the misses are 9 and -21.¦Với độ dốc, bạn tính loss(2.5) và loss(1.5) trước: hai độ lệch là 9 và -21.',
    gt: 'The guess is 30 × 2 + 1 × 10 = 70 boats. The two losses are 81 and 441, so the slope is -360: raising w lowers the loss. Three of the four guesses were good, which is 0.75.¦Số đoán là 30 × 2 + 1 × 10 = 70 chiếc. Hai độ lệch bình phương là 81 và 441 nên độ dốc bằng -360: tăng w thì độ lệch giảm. Có 3 trong 4 ngày đoán tốt, tức 0,75.',
    mau: 'a network with millions of weights still repeats these three jobs: multiply and add, follow a slope, report a probability. Only the number of weights changes.¦một mạng có hàng triệu trọng số vẫn lặp lại đúng ba việc này: nhân rồi cộng, lần theo độ dốc, báo xác suất. Khác nhau ở số lượng trọng số.',
  }),
  viet({
    ten: 'The fountain that plays late¦Đài phun nước chơi nhạc trễ',
    mo: 'A music fountain counts time in small ticks, 10 ticks per second. The chip cannot store 0.1 exactly, so every tick loses a tiny bit of time. Nobody notices on the first day. After a week the water jumps behind the drum. The team wants to know the delay before it opens for the season.¦Đài phun nước theo nhạc đếm giờ bằng từng nhịp nhỏ, 10 nhịp mỗi giây. Con chip không lưu được số 0,1 một cách chính xác nên nhịp nào cũng hụt một chút. Ngày đầu chẳng ai nhận ra. Sau một tuần thì nước phun trễ hơn tiếng trống. Đội kỹ thuật muốn biết độ trễ trước khi mở cửa mùa này.',
    spec: ['`hours` is a list of running times in hours. `lost` is the time lost in each tick, in seconds.¦`hours` là danh sách số giờ chạy liên tục. `lost` là phần thời gian hụt ở mỗi nhịp, tính bằng giây.',
      'One hour has 3600 seconds and one second has 10 ticks. The delay is the number of ticks times `lost`.¦Một giờ có 3600 giây, mỗi giây có 10 nhịp. Độ trễ bằng số nhịp nhân với `lost`.',
      'Return the list of delays in seconds, as floats, in the order of `hours`. An empty list gives `[]`.¦Bạn trả về danh sách độ trễ tính bằng giây, kiểu số thực, theo thứ tự của `hours`. Danh sách rỗng thì trả `[]`.',
      'By hand: 2 hours is 72000 ticks. With 0.001 seconds lost per tick, the delay is 72 seconds.¦Tính tay: 2 giờ là 72000 nhịp. Mỗi nhịp hụt 0,001 giây thì trễ 72 giây.'],
    ham: 'delays(hours, lost)', de: true,
    giai: 'return [h * 3600 * 10 * lost for h in hours]',
    ca: [['[2, 1, 0], 0.001', '[72.0, 36.0, 0.0]'], ['[100], 0.000000095', '~[0.342]'], ['[], 0.5', '[]', 'With no running time there is nothing to compute.¦Chưa chạy giờ nào thì chưa có gì để tính.'], ['[0.5, 24], 0.25', '[4500.0, 216000.0]']],
    sai: [['There are 10 ticks in every second.¦Mỗi giây có 10 nhịp.', '3600 * 10 * lost', '3600 * lost'],
      ['An hour has 3600 seconds, not 60.¦Một giờ có 3600 giây, 60 mới là số phút.', '3600', '60']],
    khac: `
answer = []
for h in hours:
    ticks = h * 36000
    answer.append(float(ticks * lost))
return answer`,
    goiY: 'Turn hours into ticks first, then multiply by the loss.¦Bạn đổi giờ ra số nhịp trước rồi mới nhân với phần hụt.',
    gt: 'Each tick loses less than one millionth of a second, yet 100 hours have 3.6 million ticks, so the delay reaches 0.342 seconds. A tiny error becomes visible when it is repeated.¦Mỗi nhịp hụt chưa tới một phần triệu giây, vậy mà 100 giờ có 3,6 triệu nhịp nên độ trễ lên tới 0,342 giây. Sai số tí hon lặp lại đủ nhiều thì ai cũng thấy.',
    mau: 'training adds millions of small numbers too, so rounding errors pile up in the same way. That is why libraries choose the number format and the order of the operations with care.¦lúc huấn luyện người ta cũng cộng hàng triệu số nhỏ nên sai số làm tròn dồn lại y như vậy. Vì thế thư viện phải chọn kỹ kiểu số và thứ tự tính.',
  }));
