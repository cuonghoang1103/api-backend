import { modun } from './_mml.mjs';
import { doan, dien, sua } from './_goc.mjs';

export default modun('math-ml-0-16-do-thi-do-doc',
  doan({
    ten: 'Reading a water gauge¦Đọc mực nước trong bể',
    mo: 'The graph shows (0, 2), (1, 5), (2, 8). Each pair gives the minute first and litres second. Look up minute 1.¦Đồ thị có các điểm (0, 2), (1, 5), (2, 8). Mỗi cặp ghi phút trước, số lít sau. Bạn tìm điểm ứng với phút 1.',
    setup: `litres = [2, 5, 8]
minute = 1
reading = litres[minute]
point = (minute, reading)`,
    hoi: ['minute', 'reading', 'point'], dap: ['1', '5', '(1, 5)'],
    sai: [['The list was counted from 1.¦Bạn đếm vị trí trong danh sách từ 1.', 1, '2'],
      ['The graph axes were swapped.¦Bạn đổi chỗ hai trục đồ thị.', 2, '(5, 1)']],
    goiY: 'The first entry is at index 0.¦Ô đầu tiên có chỉ số 0.',
    gt: 'Minute 1 uses the second entry, 5 litres. The point is (1, 5).¦Phút 1 ứng với ô thứ hai, tức 5 lít. Điểm cần đọc là (1, 5).',
    mau: 'a plotted point can pair a training step with the loss at that step.¦một điểm trên đồ thị có thể ghép bước học với mức lỗi tại bước ấy.',
  }),
  dien({
    ten: 'Water per minute¦Mỗi phút thêm bao nhiêu lít?',
    mo: 'A tank starts with some water. A second reading gives the level after a few minutes.¦Bể đã có sẵn nước. Sau vài phút, bạn đo lại để biết lượng nước thay đổi thế nào.',
    ham: 'rate(before, after, minutes)',
    spec: ['The first two inputs are nonnegative whole litres, and minutes is a positive integer. Return the signed average change in litres per minute as a float.¦Hai số đo đầu là số lít nguyên từ 0 trở lên, số phút là số nguyên dương. Trả về mức đổi trung bình có dấu, tính bằng lít mỗi phút, kiểu số thực.'],
    dau: 'change = after - before\npass\nreturn speed',
    giai: 'change = after - before\nspeed = change / minutes\nreturn speed',
    ca: [['2, 8, 2', '3.0'], ['10, 4, 3', '-2.0'], ['7, 7, 4', '0.0'], ['3, 4, 2', '0.5']],
    sai: [['The starting water is counted as new water.¦Bạn tính cả nước có sẵn vào phần mới thêm.', 'change / minutes', 'after / minutes'],
      ['A falling level looks like a rise.¦Mực nước giảm lại thành tăng.', 'change / minutes', 'abs(change) / minutes']],
    khac: 'return after / minutes - before / minutes',
    goiY: 'Compare the two readings before sharing the change across minutes.¦Bạn so hai số đo rồi mới chia đều phần thay đổi cho số phút.',
    gt: 'The first reading changes by 8 − 2 = 6 litres over 2 minutes, giving 6/2 = 3 litres per minute.¦Ở ví dụ đầu, lượng nước đổi 8 − 2 = 6 lít trong 2 phút, vậy mỗi phút thêm 6/2 = 3 lít.',
    mau: 'the change in loss per step tells us whether the curve is rising or falling.¦mức đổi của điểm lỗi mỗi bước cho biết đường cong đang lên hay xuống.',
  }),
  sua({
    ten: 'The slope between two readings¦Độ dốc giữa hai lần đo',
    mo: 'A graph records minutes on the horizontal axis and litres on the vertical axis. Vy divided the change in minutes by the change in litres.¦Đồ thị ghi phút trên trục ngang và lít trên trục đứng. Vy lấy mức đổi số phút chia cho mức đổi số lít.',
    ham: 'slope(p, q)',
    spec: ['Both points are pairs (minute, litres) of nonnegative integers. The minute of q is later than that of p. Return the slope of the line through the points as a float in litres per minute.¦Mỗi điểm là cặp (phút, lít) gồm hai số nguyên từ 0 trở lên. Thời điểm q muộn hơn p. Trả về độ dốc đường thẳng qua hai điểm, kiểu số thực tính bằng lít mỗi phút.'],
    dau: 'right = q[0] - p[0]\nup = q[1] - p[1]\nreturn right / up',
    giai: 'right = q[0] - p[0]\nup = q[1] - p[1]\nreturn up / right',
    ca: [['(1, 2), (4, 8)', '2.0'], ['(2, 7), (6, 7)', '0.0'], ['(3, 9), (5, 4)', '-2.5'], ['(0, 1), (2, 2)', '0.5']],
    sai: [['The unit is minutes per litre.¦Bạn đang tính phút trên mỗi lít.', 'up / right', 'right / up'],
      ['The order of the points changes between axes.¦Thứ tự hai điểm đổi giữa hai trục.', 'up / right', 'up / (-right)']],
    khac: 'x1, y1 = p\nx2, y2 = q\nreturn (y1 - y2) / (x1 - x2)',
    goiY: 'Which change belongs on top when the unit is litres per minute?¦Với đơn vị lít mỗi phút, mức đổi nào nằm trên tử số?',
    gt: 'The graph rises by 8 − 2 = 6 and moves right by 4 − 1 = 3. The slope is 6/3 = 2. A flat line has a rise of 0.¦Đường đi lên 8 − 2 = 6 và sang phải 4 − 1 = 3. Độ dốc là 6/3 = 2. Đường nằm ngang có mức tăng bằng 0.',
    mau: 'measuring slopes over shorter intervals leads to the derivative.¦đo độ dốc trên những quãng ngắn dần dẫn tới đạo hàm.',
  }),
);
