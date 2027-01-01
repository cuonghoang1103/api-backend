import { modun } from './_mml.mjs';
import { doan, dien, sua } from './_goc.mjs';

export default modun('math-ml-0-14-truc-toa-do-mui-ten',
  doan({
    ten: 'Where is the bike?¦Xe đạp đang ở đâu?',
    mo: 'Start at the gate (0, 0). Right and up are positive. Ride 2 blocks right and 1 down.¦Từ cổng (0, 0), bạn đạp xe sang phải 2 ô phố rồi xuống 1 ô. Chiều sang phải và chiều đi lên mang dấu dương.',
    setup: `x = 2
y = -1
point = (x, y)`,
    hoi: ['x', 'y', 'point'], dap: ['2', '-1', '(2, -1)'],
    sai: [['Down was read as up.¦Bạn đọc hướng xuống thành hướng lên.', 1, '1'],
      ['The two coordinates traded places.¦Hai toạ độ bị đổi chỗ.', 2, '(-1, 2)']],
    goiY: 'Read the horizontal coordinate first.¦Bạn đọc toạ độ ngang trước.',
    gt: 'The horizontal move gives 2 and going down gives −1. The position is (2, −1).¦Đi ngang được 2, đi xuống được −1. Vị trí là (2, −1).',
    mau: 'each position in a data vector has its own meaning.¦mỗi vị trí trong vector dữ liệu có một ý nghĩa riêng.',
  }),
  dien({
    ten: 'From the gate to the stall¦Từ cổng tới quầy hàng',
    mo: 'A courier wants the move from the current point to the destination, measured in blocks.¦Người giao hàng muốn biết phải đi bao nhiêu ô phố từ chỗ đang đứng tới quầy hàng.',
    ham: 'move(start, end)',
    spec: ['Both points are integer pairs (x, y). Return the tuple of signed changes (horizontal, vertical), with right and up positive.¦Mỗi điểm là cặp số nguyên (x, y). Trả về tuple gồm mức đổi ngang rồi mức đổi dọc, mang dấu dương khi sang phải hoặc đi lên.'],
    dau: 'dx = end[0] - start[0]\npass\nreturn (dx, dy)',
    giai: 'dx = end[0] - start[0]\ndy = end[1] - start[1]\nreturn (dx, dy)',
    ca: [['(1, 2), (4, 6)', '(3, 4)'], ['(3, 1), (1, -1)', '(-2, -2)'], ['(0, 2), (0, 2)', '(0, 0)']],
    sai: [['The vertical move goes backwards.¦Bước dọc bị đảo chiều.', 'end[1] - start[1]', 'start[1] - end[1]'],
      ['A coordinate from the wrong axis was used.¦Bạn lấy nhầm toạ độ của trục kia.', 'end[1] - start[1]', 'end[1] - start[0]']],
    khac: 'x, y = start\nu, v = end\nreturn (u - x, v - y)',
    goiY: 'Start with the destination on both axes.¦Ở cả hai trục, bạn đặt toạ độ đích trước.',
    gt: 'The move is (4 − 1, 6 − 2) = (3, 4). Adding it to the start gives the destination.¦Bước đi là (4 − 1, 6 − 2) = (3, 4). Cộng bước này vào điểm đầu thì tới đích.',
    mau: 'subtracting a prediction from a target gives a signed error for each entry.¦lấy đích trừ dự đoán cho ta sai số có dấu ở từng ô.',
  }),
  sua({
    ten: 'The kite string¦Dây diều căng giữa hai điểm',
    mo: 'On a square grid, a taut string joins two points. Phúc calculated the distance along the grid lines.¦Trên lưới ô vuông, sợi dây diều nối thẳng hai điểm. Phúc tính độ dài theo đường kẻ ô.',
    ham: 'length(dx, dy)',
    spec: ['The signed horizontal and vertical changes are integers between -12 and 12. Return the straight length as a float in grid units.¦Mức đổi ngang và dọc là số nguyên từ -12 đến 12. Bạn trả về độ dài đoạn thẳng theo đơn vị ô lưới, kiểu số thực.'],
    dau: 'from math import sqrt\nreturn float(abs(dx) + abs(dy))',
    giai: 'from math import sqrt\nsquared = dx * dx + dy * dy\nreturn sqrt(squared)',
    ca: [['3, 4', '5.0'], ['-4, 3', '5.0'], ['0, 0', '0.0'], ['-2, 0', '2.0']],
    sai: [['The result is still in square units.¦Kết quả vẫn tính theo đơn vị diện tích.', 'sqrt(squared)', 'float(squared)'],
      ['The length follows the grid lines.¦Độ dài đang đi theo đường kẻ ô.', 'sqrt(squared)', 'float(abs(dx) + abs(dy))']],
    khac: 'from math import hypot\nreturn hypot(dx, dy)',
    goiY: 'Which two sides meet at a right angle?¦Hai cạnh nào gặp nhau ở góc vuông?',
    gt: 'The grid steps are perpendicular. Pythagoras gives √(3² + 4²) = √25 = 5. Changing a sign leaves the square unchanged.¦Hai bước theo lưới vuông góc. Theo Pythagore, độ dài là √(3² + 4²) = √25 = 5. Đổi dấu vẫn giữ nguyên bình phương.',
    mau: 'the same rule measures straight distance between two data points.¦quy tắc này đo khoảng cách thẳng giữa hai điểm dữ liệu.',
  }),
);
