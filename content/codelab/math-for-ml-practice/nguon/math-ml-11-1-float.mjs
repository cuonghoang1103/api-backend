import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-11-1-float',
  doc({
    ten: 'Three pots of gold dust¦Ba hũ bụi vàng',
    mo: 'A goldsmith adds weights on the computer. One tenth looks harmless, but the computer counts in halves, quarters, eighths and so on. In this system 0.1 never ends, just like 1/3 = 0.333… never ends for us. So a tiny bit is cut off.\nNumbers such as 0.5 and 0.25 are made of halves and fit exactly.\nThat is why we do not ask "are they equal?" but "are they close enough?". The function `isclose` does this.¦Một thợ kim hoàn cộng khối lượng trên máy tính. Một phần mười trông vô hại, nhưng máy đếm bằng một phần hai, một phần tư, một phần tám và cứ thế. Trong cách đếm ấy, 0,1 kéo dài mãi, giống như 1/3 = 0,333… kéo dài mãi với chúng ta. Vì vậy một chút xíu bị cắt đi.\nCác số như 0,5 và 0,25 ghép từ những phần hai nên chứa được chính xác.\nVì thế ta không hỏi "có bằng nhau không?" mà hỏi "có đủ gần nhau không?". Hàm `isclose` làm việc đó.',
    setup: 'from math import isclose\n\npots = [0.1, 0.2]\nclean = [0.5, 0.25]',
    hoi: ['sum(pots) == 0.3', 'isclose(sum(pots), 0.3)', 'sum(clean) == 0.75'], dap: ['False', 'True', 'True'],
    sai: [['The computer gets 0.30000000000000004.¦Máy tính ra 0.30000000000000004.', 0, 'True'], ['The difference is far smaller than one billionth.¦Chênh lệch nhỏ hơn một phần tỷ rất nhiều.', 1, 'False'], ['1/2 + 1/4 = 3/4: everything is made of quarters.¦1/2 + 1/4 = 3/4: tất cả đều ghép từ các phần tư.', 2, 'False']],
    goiY: 'Ask for every number: can I build it from 1/2, 1/4, 1/8, …?¦Với mỗi số, bạn tự hỏi: có ghép được nó từ 1/2, 1/4, 1/8, … không?',
    gt: 'Nothing is broken here. The computer keeps about 16 digits and rounds the rest, always in the same way. Only the question "exactly equal?" is the wrong one.¦Ở đây không có gì hỏng. Máy giữ khoảng 16 chữ số rồi làm tròn phần còn lại, lần nào cũng theo một cách. Chỉ có câu hỏi "bằng đúng?" là hỏi sai.',
    mau: 'tests for models compare results with `np.allclose` or `torch.allclose`, never with ==. The same model on another chip gives slightly different last digits.¦kiểm thử mô hình so kết quả bằng `np.allclose` hoặc `torch.allclose`, không dùng ==. Cùng một mô hình chạy trên con chip khác sẽ lệch vài chữ số cuối.',
  }),
  viet({
    ten: 'The ruler whose marks drift apart¦Cây thước có vạch thưa dần',
    mo: 'Imagine a magic ruler for positive numbers. Between 1 and 2 it has 8 equal gaps, each 0.125 wide. Between 2 and 4 it also has only 8 gaps, so each is 0.25 wide. Between 4 and 8: again 8 gaps, each 0.5 wide. And so on, also below 1: between 0.5 and 1 there are 8 gaps of 0.0625.\nThe computer stores every number on such a ruler, only with many more marks. A number that falls between two marks moves to the nearer one.¦Hãy hình dung một cây thước thần cho các số dương. Từ 1 tới 2 nó có 8 khoảng đều nhau, mỗi khoảng rộng 0,125. Từ 2 tới 4 nó cũng chỉ có 8 khoảng, nên mỗi khoảng rộng 0,25. Từ 4 tới 8: vẫn 8 khoảng, mỗi khoảng rộng 0,5. Cứ thế mãi, và phía dưới 1 cũng vậy: từ 0,5 tới 1 có 8 khoảng 0,0625.\nMáy tính lưu mọi con số trên một cây thước như thế, chỉ là nhiều vạch hơn hẳn. Số nào rơi vào giữa hai vạch thì dời về vạch gần hơn.',
    spec: ['`x` is a number from 0.01 to 1000000. Find the stretch that holds x: it starts at a power of two, `start ≤ x < 2 × start`, for example 4 for x = 5.3, or 0.25 for x = 0.3.¦`x` là số từ 0,01 tới 1000000. Bạn tìm đoạn chứa x: nó bắt đầu ở một lũy thừa của 2, `start ≤ x < 2 × start`, ví dụ 4 với x = 5,3, hoặc 0,25 với x = 0,3.',
      '`gap` = start / 8. `stored` is the multiple of `gap` that is nearest to x. No test lies exactly in the middle between two marks.¦`gap` = start / 8. `stored` là bội số của `gap` gần x nhất. Không ca nào nằm đúng giữa hai vạch.',
      'Return `(gap, stored)` as floats. By hand: 5.3 lies between 4 and 8, the gap is 0.5, and the marks around it are 5.0 and 5.5. The nearer one is 5.5.¦Bạn trả `(gap, stored)` dạng số thực. Tính tay: 5,3 nằm giữa 4 và 8, khoảng rộng 0,5, hai vạch quanh nó là 5,0 và 5,5. Vạch gần hơn là 5,5.'],
    ham: 'on_the_ruler(x)', de: true,
    giai: `
start = 1.0
while start > x:
    start /= 2
while 2 * start <= x:
    start *= 2
gap = start / 8
return gap, round(x / gap) * gap`,
    ca: [['5.3', '(0.5, 5.5)'], ['1', '(0.125, 1.0)', 'A power of two starts a new stretch.¦Lũy thừa của 2 mở đầu một đoạn mới.'], ['0.3', '(0.03125, 0.3125)', 'Below 1 the marks are closer together.¦Dưới 1 các vạch nằm sát nhau hơn.'], ['15.8', '(1.0, 16.0)', 'The nearest mark may be the beginning of the next stretch.¦Vạch gần nhất có thể là điểm đầu của đoạn kế tiếp.'], ['1000', '(64.0, 1024.0)', 'On this ruler 1000 does not exist.¦Trên cây thước này không có số 1000.'], ['0.02', '(0.001953125, 0.01953125)']],
    sai: [['x may lie below 1 too.¦x cũng có thể nhỏ hơn 1.', 'while start > x:\n    start /= 2\n', ''],
      ['Move to the nearest mark, not always down.¦Bạn dời về vạch gần nhất, đừng luôn dời xuống.', 'round(x / gap) * gap', 'x // gap * gap'],
      ['The gap grows with the stretch.¦Khoảng rộng ra theo từng đoạn.', 'gap = start / 8', 'gap = 0.125'],
      ['Every stretch has 8 gaps.¦Đoạn nào cũng có 8 khoảng.', 'gap = start / 8', 'gap = start / 4']],
    khac: `
from math import frexp, ldexp
part, power = frexp(x)  # x = part * 2^power with part from 0.5 up to 1
marks = round(part * 16)
return ldexp(1.0, power - 4), ldexp(float(marks), power - 4)`,
    goiY: 'Start with 1 and double or halve until x fits into the stretch.¦Bạn bắt đầu từ 1 rồi nhân đôi hoặc chia đôi tới khi x lọt vào đoạn.',
    gt: 'The error is never more than half a gap, and the gap grows with the number. So the computer is precise in percent, not in absolute size: about 1 part in 16 on this toy ruler, about 1 part in 16 million in float32.¦Sai số không bao giờ quá nửa khoảng, và khoảng lớn dần theo con số. Vậy máy chính xác theo tỷ lệ phần trăm chứ không theo độ lớn tuyệt đối: chừng 1/16 trên cây thước đồ chơi này, chừng 1 phần 16 triệu ở float32.',
    mau: 'this ruler with 3 bits for the marks is close to the 8-bit format E4M3, used to train very large models. bfloat16 has 128 gaps per stretch, float32 more than 8 million.¦cây thước dùng 3 bit cho vạch này rất gần định dạng 8 bit E4M3, dùng khi huấn luyện mô hình rất lớn. bfloat16 có 128 khoảng mỗi đoạn, float32 có hơn 8 triệu.',
  }),
  viet({
    ten: 'Did the orchestra move in one piece?¦Dàn nhạc chuyển nhà có nguyên vẹn không?',
    mo: 'An orchestra moved its sound model to a new computer. The new results differ from the old ones in the last digits. Is that harmless rounding or a real mistake?\nTwo numbers count as close when their difference is small compared with their size. Near 0 this rule is too strict: next to 0 every difference looks huge. So a second, fixed allowance helps out. A pair passes when it satisfies at least one of the two rules.¦Một dàn nhạc chuyển mô hình âm thanh sang máy mới. Kết quả mới lệch kết quả cũ ở những chữ số cuối. Đó là làm tròn vô hại hay là lỗi thật?\nHai số được coi là gần nhau khi chênh lệch nhỏ so với độ lớn của chúng. Gần số 0 thì quy tắc này quá khắt khe: đứng cạnh số 0, chênh lệch nào trông cũng khổng lồ. Vì vậy có thêm một mức cho phép cố định. Một cặp được qua khi thoả ít nhất một trong hai quy tắc.',
    spec: ['`old` and `new` are lists of the same length, perhaps empty. `relative` and `fixed` are numbers of 0 or more.¦`old` và `new` là hai danh sách dài bằng nhau, có thể rỗng. `relative` và `fixed` là số từ 0 trở lên.',
      'A pair (a, b) is close when |a - b| ≤ relative × (the larger of |a| and |b|), or when |a - b| ≤ fixed. The bars |…| mean: without the sign.¦Cặp (a, b) là gần nhau khi |a - b| ≤ relative × (số lớn hơn trong |a| và |b|), hoặc khi |a - b| ≤ fixed. Hai vạch |…| nghĩa là bỏ dấu.',
      'Return the position of the first pair that is not close, counted from 0, or `None` if all pairs are close.¦Bạn trả vị trí của cặp đầu tiên không gần nhau, đếm từ 0, hoặc `None` nếu mọi cặp đều gần nhau.',
      'By hand: 1000 and 1000.5 with relative = 0.001: the allowance is 1.0005, so they are close. 2 and 2.5: the allowance is 0.0025, so they are not.¦Tính tay: 1000 và 1000,5 với relative = 0,001: mức cho phép là 1,0005 nên gần nhau. 2 và 2,5: mức cho phép là 0,0025 nên không gần.'],
    ham: 'first_difference(old, new, relative, fixed)',
    giai: `
for i, (a, b) in enumerate(zip(old, new)):
    allowed = max(relative * max(abs(a), abs(b)), fixed)
    if abs(a - b) > allowed:
        return i
return None`,
    ca: [['[1000, 2], [1000.5, 2.5], 0.001, 0', '1'], ['[0.30000000000000004, 7], [0.3, 7], 0.000000001, 0', 'None', 'The last digit is only rounding.¦Chữ số cuối chỉ là do làm tròn.'], ['[1, 0.0000000001], [1, 0], 0.000001, 0', '1', 'Next to 0 the relative rule alone rejects everything.¦Cạnh số 0, chỉ dùng quy tắc tỷ lệ thì loại hết.'], ['[1, 0.0000000001], [1, 0], 0.000001, 0.00000001', 'None'],
      ['[3, -5, 8], [3, 5, 8], 0.5, 0', '1', 'Same size, opposite sign: the difference is 10.¦Cùng độ lớn mà trái dấu: chênh lệch là 10.'], ['[4], [2], 0.5, 0', 'None', 'The larger of the two sizes counts, so the allowance is 2.¦Tính theo số lớn hơn nên mức cho phép là 2.'], ['[2], [4], 0.5, 0', 'None', 'Swapping old and new must not change the answer.¦Đổi chỗ cũ và mới thì câu trả lời phải như cũ.'], ['[], [], 0.1, 0', 'None']],
    sai: [['Use the fixed allowance as well.¦Bạn dùng cả mức cho phép cố định.', 'max(relative * max(abs(a), abs(b)), fixed)', 'relative * max(abs(a), abs(b))'],
      ['Compare the numbers, not their sizes.¦Bạn so hai con số, đừng so độ lớn.', 'abs(a - b) > allowed', 'abs(abs(a) - abs(b)) > allowed'],
      ['The larger size of the pair sets the allowance.¦Độ lớn hơn trong cặp quyết định mức cho phép.', 'max(abs(a), abs(b))', 'abs(b)'],
      ['Scale the relative allowance with the size.¦Mức cho phép tương đối phải nhân với độ lớn.', 'relative * max(abs(a), abs(b))', 'relative']],
    khac: `
from math import isclose
bad = [i for i in range(len(old)) if not isclose(old[i], new[i], rel_tol=relative, abs_tol=fixed)]
return bad[0] if bad else None`,
    goiY: 'Write the allowance of one pair into its own variable first.¦Bạn ghi mức cho phép của một cặp vào biến riêng trước.',
    gt: 'A relative rule fits numbers that are far from 0, a fixed one fits numbers that should be 0. If you know the unit of your data, choose the fixed allowance from it: a millionth of a second, a thousandth of a gram.¦Quy tắc tương đối hợp với số nằm xa 0, mức cố định hợp với số đáng lẽ bằng 0. Nếu biết đơn vị của dữ liệu, bạn chọn mức cố định theo nó: một phần triệu giây, một phần nghìn gam.',
    mau: 'this check runs whenever a model is exported or moved to a new library version. `np.isclose` adds the two allowances instead of taking the larger one, so borderline cases can differ.¦phép kiểm này chạy mỗi khi xuất mô hình hoặc nâng phiên bản thư viện. `np.isclose` cộng hai mức cho phép thay vì lấy mức lớn hơn, nên những ca sát ranh giới có thể khác.',
  }));
