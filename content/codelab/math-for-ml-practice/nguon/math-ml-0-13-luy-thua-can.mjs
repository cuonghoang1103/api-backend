import { modun } from './_mml.mjs';
import { doan, dien, sua } from './_goc.mjs';

export default modun('math-ml-0-13-luy-thua-can',
  doan({
    ten: 'Three rounds of doubling¦Ba lượt nhân đôi',
    mo: 'A club starts with 1 team. Each round every team splits into 2. Count teams after each round.¦Câu lạc bộ có 1 đội. Sau mỗi lượt, mỗi đội tách thành 2 đội. Bạn đếm số đội sau từng lượt.',
    setup: `first = 2 ** 1
second = 2 ** 2
third = 2 ** 3`,
    hoi: ['first', 'second', 'third'], dap: ['2', '4', '8'],
    sai: [['The starting team is still counted.¦Bạn vẫn tính cả đội trước khi tách.', 0, '1'],
      ['The exponent was used as a multiplier.¦Bạn dùng số mũ làm thừa số.', 2, '6']],
    goiY: 'Double the previous count each time.¦Mỗi lượt số đội gấp đôi lượt trước.',
    gt: 'The three counts are 2, 2·2 = 4 and 2·2·2 = 8. The exponent counts copies of 2 in the product.¦Số đội lần lượt là 2, 2·2 = 4 và 2·2·2 = 8. Số mũ đếm số thừa số 2 trong tích.',
    mau: 'a binary choice at each of 3 steps gives 2³ possible paths.¦mỗi bước có 2 lựa chọn thì sau 3 bước có 2³ đường đi.',
  }),
  dien({
    ten: 'A square of tiles¦Nền gạch vuông',
    mo: 'A square floor has equally many tiles across and down. Find the number along one side.¦Nền vuông có số viên gạch theo hàng ngang và hàng dọc bằng nhau. Bạn tìm số viên dọc theo một cạnh.',
    ham: 'side(tiles)',
    spec: ['The tile count is the square of an integer from 1 through 20. Return the side count as an integer.¦Số viên gạch là bình phương của một số nguyên từ 1 đến 20. Trả về số viên trên một cạnh, kiểu số nguyên.'],
    dau: 'from math import sqrt\npass\nreturn int(length)',
    giai: 'from math import sqrt\nlength = sqrt(tiles)\nreturn int(length)',
    ca: [['9', '3'], ['1', '1'], ['16', '4'], ['100', '10']],
    sai: [['Halving does not undo squaring.¦Chia đôi chưa đảo được phép bình phương.', 'sqrt(tiles)', 'tiles / 2'],
      ['The area grows instead of shrinking.¦Bạn lại làm diện tích lớn thêm.', 'sqrt(tiles)', 'tiles ** 2']],
    khac: 'for n in range(1, 21):\n    if n * n == tiles:\n        return n',
    goiY: 'Which number multiplied by itself gives the tile count?¦Số nào nhân với chính nó thì ra số viên gạch?',
    gt: 'The first floor has 3·3 = 9 tiles, so √9 = 3. The square root gives a float and int converts this whole value to an integer.¦Nền đầu tiên có 3·3 = 9 viên nên √9 = 3. Hàm sqrt trả số thực, còn int đổi kết quả nguyên này về kiểu số nguyên.',
    mau: 'taking a square root restores the original unit after squaring.¦lấy căn đưa kết quả về đơn vị ban đầu sau khi bình phương.',
  }),
  sua({
    ten: 'Half the light each time¦Mỗi lớp giảm nửa ánh sáng',
    mo: 'Each filter lets half the light through. Mai used the number of filters to divide the light reading.¦Mỗi lớp kính cho một nửa ánh sáng đi qua. Mai lấy số đo ánh sáng chia cho số lớp kính.',
    ham: 'light(start, layers)',
    spec: ['The starting reading is a positive integer up to 100 and the layer count is an integer from 0 to 6. Return the final reading as a float.¦Số đo ban đầu là số nguyên dương tối đa 100, số lớp kính là số nguyên từ 0 đến 6. Trả về số đo cuối, kiểu số thực.'],
    dau: 'factor = layers\nreturn start / factor',
    giai: 'factor = 2 ** layers\nreturn start / factor',
    ca: [['8, 2', '2.0'], ['9, 0', '9.0'], ['5, 1', '2.5'], ['4, 3', '0.5']],
    sai: [['The exponent and the base were swapped.¦Bạn đổi chỗ cơ số và số mũ.', '2 ** layers', 'layers ** 2'],
      ['The light grows as layers are added.¦Số đo lại tăng khi thêm lớp kính.', 'start / factor', 'start * factor']],
    khac: 'reading = float(start)\nfor step in range(layers):\n    reading /= 2\nreturn reading',
    goiY: 'Follow the reading through each layer separately.¦Bạn theo dõi số đo qua từng lớp kính.',
    gt: 'Two layers give 8/2/2 = 8/2² = 2. With no layers, 2⁰ = 1 keeps the reading unchanged.¦Qua 2 lớp kính ta được 8/2/2 = 8/2² = 2. Với 0 lớp, 2⁰ = 1 nên số đo giữ nguyên.',
    mau: 'a repeated shrinkage factor can be written as a power.¦hệ số thu nhỏ lặp lại có thể viết thành luỹ thừa.',
  }),
);
