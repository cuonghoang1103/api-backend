import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-1-4-tap-hop-logic',
  doc({
    ten: 'Night tickets at the lantern garden¦Vé đêm ở vườn đèn lồng',
    mo: `The lantern garden keeps two sets of ticket numbers. A set holds each item once and has no order. \`A ∩ B\` means "in both" and is \`A & B\` in Python. \`A ∪ B\` means "in at least one" and is \`A | B\`. \`⊆\` means "every item is also in the other set" and is \`<=\`.
The gate opens on the half-open interval \`[18, 22)\`: 18 is included, 22 is not. In Python that is \`18 <= t < 22\`.¦Vườn đèn lồng giữ hai tập mã vé. Tập hợp chứa mỗi thứ một lần và không có thứ tự. \`A ∩ B\` là "có ở cả hai", trong Python viết \`A & B\`. \`A ∪ B\` là "có ở ít nhất một bên", viết \`A | B\`. \`⊆\` là "thứ gì ở đây cũng có bên kia", viết \`<=\`.
Cổng mở trong khoảng nửa mở \`[18, 22)\`: tính cả 18, còn 22 thì đã đóng. Trong Python đó là \`18 <= t < 22\`.`,
    setup: `
month = {4, 7, 9, 12}
night = {7, 12, 15}

def gate_open(t):
    return 18 <= t < 22`,
    hoi: ['len(month | night)', '(month & night) <= night', '[gate_open(t) for t in (18, 21, 22)]'],
    dap: ['5', 'True', '[True, True, False]'],
    sai: [['7 and 12 are in both sets and count only once.¦7 và 12 có ở cả hai tập nên chỉ đếm một lần.', 0, '7'],
      ['Anything in both sets is certainly in night.¦Thứ gì có ở cả hai tập thì chắc chắn có trong night.', 1, 'False'],
      ['The right end of [18, 22) is not included.¦Đầu bên phải của [18, 22) thì khoảng này bỏ ra.', 2, '[True, True, True]']],
    goiY: 'Write the union on paper and cross out repeats.¦Bạn viết tập hợp gộp ra giấy rồi gạch những số lặp.',
    gt: 'The union is {4, 7, 9, 12, 15}, five tickets, because 7 and 12 appear once. The common part {7, 12} is always inside night. At 22 the gate is already closed.¦Tập gộp là {4, 7, 9, 12, 15}, có 5 vé, vì 7 và 12 chỉ đếm một lần. Phần chung {7, 12} lúc nào cũng nằm trong night. Tới 22 giờ thì cổng đã đóng.',
    mau: 'a random number for dropout or a data split is drawn from [0, 1), a half-open interval. Array slices work the same way: x[0:5] stops before position 5.¦số ngẫu nhiên để chia dữ liệu hay làm dropout được rút trong [0, 1), một khoảng nửa mở. Cắt mảng cũng vậy: x[0:5] dừng trước vị trí 5.',
  }),
  viet({
    ten: 'The same photo in both drawers¦Một tấm ảnh nằm ở cả hai ngăn',
    mo: 'Diệp trains a model to name mosses. She keeps the photo numbers for training in one list and those for the final test in another. Someone copied files in a hurry, so some photos may sit in both. The model has already seen those, and its test score will look better than it is. The common part of two sets is written \`A ∩ B\`.¦Diệp dạy mô hình gọi tên các loài rêu. Cô giữ mã ảnh để học trong một danh sách, mã ảnh để thi cuối trong danh sách khác. Có người chép tệp vội nên vài tấm có thể nằm ở cả hai bên. Mô hình đã thấy những tấm đó rồi nên điểm thi sẽ đẹp hơn thực lực. Phần chung của hai tập được viết là \`A ∩ B\`.',
    spec: ['`train` and `test` are lists of ints. A number may repeat inside one list; count it once.¦`train` và `test` là danh sách số nguyên. Một mã có thể lặp lại trong cùng một danh sách, bạn chỉ đếm nó một lần.',
      'Return `(shared, share)`. `shared` is the sorted list of numbers that are in both lists.¦Bạn trả về `(shared, share)`. `shared` là danh sách tăng dần các mã có ở cả hai bên.',
      '`share` is a float: the number of shared photos divided by the number of different photos in `test`. When `test` is empty, `share` is 0.0.¦`share` là số thực: số mã chung chia cho số mã khác nhau trong `test`. Khi `test` rỗng thì `share` bằng 0.0.',
      'By hand: train 1, 2, 3 and test 3, 4 share one photo out of two, so 0.5.¦Tính tay: học 1, 2, 3 và thi 3, 4 thì chung một tấm trong hai tấm thi, tức 0,5.'],
    ham: 'leaked_photos(train, test)', de: true,
    giai: `
a, b = set(train), set(test)
shared = a & b
return sorted(shared), len(shared) / len(b) if b else 0.0`,
    ca: [['[1, 2, 3], [3, 4]', '([3], 0.5)'], ['[9, 5, 5, 1], [5, 9, 9, 7, 2]', '([5, 9], 0.5)', 'Repeated numbers count once: test holds 5, 9, 7, 2.¦Mã lặp chỉ đếm một lần: bên thi có 5, 9, 7, 2.'], ['[1, 2], []', '([], 0.0)', 'An empty test list cannot be divided by its size.¦Danh sách thi rỗng thì không chia cho số lượng của nó được.'], ['[8, 1, 3], [3, 1, 8]', '([1, 3, 8], 1.0)', 'Return the shared numbers in increasing order.¦Bạn trả mã chung theo thứ tự tăng dần.']],
    sai: [['The question is about the test photos, so divide by their number.¦Câu hỏi nằm ở ảnh thi nên bạn chia cho số ảnh thi.', 'len(shared) / len(b)', 'len(shared) / len(a | b)'],
      ['You need the photos in both lists, not in either.¦Bạn cần mã có ở cả hai bên, đừng lấy mã có ở một trong hai.', 'a & b', 'a | b'],
      ['Count each photo once.¦Mỗi tấm ảnh chỉ đếm một lần.', 'len(shared) / len(b)', 'len(shared) / len(test)']],
    khac: `
shared, seen = [], []
for photo in test:
    if photo in seen:
        continue
    seen.append(photo)
    if photo in train:
        shared.append(photo)
shared.sort()
return shared, (len(shared) / len(seen) if seen else 0.0)`,
    goiY: 'Turn both lists into sets before counting anything.¦Bạn đổi hai danh sách thành tập hợp rồi hãy đếm.',
    gt: 'Half of the test photos were already used for learning in the second call. Remove them from training or from the test before you trust the score. Sets make the check one line long.¦Ở lời gọi thứ hai, một nửa số ảnh thi đã được dùng để học. Bạn phải bỏ chúng khỏi một trong hai bên rồi mới tin điểm số. Nhờ tập hợp mà phép kiểm này chỉ dài một dòng.',
    mau: 'this check belongs in the script that builds every dataset. Real projects also compare a fingerprint of the file, because the same photo can hide under two numbers.¦phép kiểm này nên nằm trong đoạn mã dựng mọi bộ dữ liệu. Dự án thật còn so dấu vân tay của tệp, vì cùng một tấm ảnh có thể nấp dưới hai mã.',
  }),
  viet({
    ten: 'The pool rule and its mirror¦Nội quy hồ bơi và câu nói ngược',
    mo: `The pool has a rule: "if a child is under 10, then an adult is there". Written with symbols it is \`P ⇒ Q\`, "if P then Q". It is broken in only one way: P is true and Q is false. One such case is called a counterexample, and one is enough.
The mirrored sentence \`Q ⇒ P\`, "if an adult is there, then the child is under 10", is another claim. A sleepy guard mixed them up and sent a 12-year-old home.¦Hồ bơi có nội quy: "nếu trẻ dưới 10 tuổi thì phải có người lớn đi cùng". Viết bằng ký hiệu là \`P ⇒ Q\`, "nếu P thì Q". Câu này chỉ sai theo một cách: P đúng mà Q sai. Một trường hợp như vậy gọi là phản ví dụ, và chỉ cần một là đủ.
Câu nói ngược \`Q ⇒ P\`, "nếu có người lớn đi cùng thì trẻ dưới 10 tuổi", là một khẳng định khác. Chú bảo vệ buồn ngủ lẫn lộn hai câu và đuổi về một bạn 12 tuổi.`,
    spec: ['`visits` is a list of `(age, adult)`. `age` is an int, `adult` is True or False.¦`visits` là danh sách các cặp `(age, adult)`. `age` là số nguyên, `adult` là True hoặc False.',
      'P is "age is less than 10". Q is "adult is True".¦P là "age nhỏ hơn 10". Q là "adult bằng True".',
      'Return `(rule, mirror)`: two lists of positions, counted from 0, in increasing order. `rule` holds the counterexamples of P ⇒ Q. `mirror` holds the counterexamples of Q ⇒ P.¦Bạn trả về `(rule, mirror)`: hai danh sách vị trí, đếm từ 0, theo thứ tự tăng dần. `rule` chứa các phản ví dụ của P ⇒ Q. `mirror` chứa các phản ví dụ của Q ⇒ P.'],
    ham: 'counterexamples(visits)', de: true,
    giai: `
rule, mirror = [], []
for i, (age, adult) in enumerate(visits):
    young = age < 10
    if young and not adult:
        rule.append(i)
    if adult and not young:
        mirror.append(i)
return rule, mirror`,
    ca: [['[(8, True), (12, True), (7, False), (15, False)]', '([2], [1])'], ['[(10, False), (9, False)]', '([1], [])', 'Ten is not less than 10.¦Mười tuổi thì không nhỏ hơn 10.'], ['[(11, False), (30, False)]', '([], [])', 'When P is false the rule cannot be broken.¦P sai thì nội quy không thể bị phạm.'], ['[]', '([], [])']],
    sai: [['When P is false the rule says nothing, so it is not broken.¦P sai thì nội quy không nói gì nên cũng chẳng bị phạm.', 'if young and not adult', 'if not adult'],
      ['10 is not under 10.¦10 tuổi thì chưa phải dưới 10.', 'age < 10', 'age <= 10'],
      ['The mirror breaks when Q is true and P is false.¦Câu ngược sai khi Q đúng mà P sai.', 'if adult and not young', 'if young and not adult']],
    khac: `
# "P implies Q" is the same as "not P, or Q"
def implies(p, q):
    return (not p) or q
rule = [i for i, (a, q) in enumerate(visits) if not implies(a < 10, q)]
mirror = [i for i, (a, q) in enumerate(visits) if not implies(q, a < 10)]
return rule, mirror`,
    goiY: 'Ask one question per visit: is the "if" part true while the "then" part is false?¦Mỗi lượt vào, bạn chỉ hỏi: vế "nếu" có đúng trong khi vế "thì" lại sai không?',
    gt: 'Visit 2 breaks the rule: a 7-year-old alone. Visit 1 breaks only the mirrored sentence, and nobody ever promised that one. Two sentences with the same words in another order can have different counterexamples.¦Lượt số 2 phạm nội quy: trẻ 7 tuổi đi một mình. Lượt số 1 chỉ trái với câu nói ngược, mà câu đó thì chưa ai hứa. Hai câu cùng chữ, khác thứ tự, có thể có phản ví dụ khác nhau.',
    mau: 'data checks are rules of this kind: if a row is marked as delivered, then it has a date. Swapping the two halves is a common way to delete good rows.¦phép kiểm dữ liệu cũng là câu dạng này: nếu dòng ghi đã giao thì phải có ngày giao. Lật ngược hai vế là một cách rất hay gặp để xoá nhầm dòng tốt.',
  }),
  viet({
    ten: 'The butterfly house door¦Cánh cửa nhà bướm',
    mo: `The butterfly house has a door that opens by itself. A tiny model looks at two sensors, x₁ and x₂, and works in three steps you know by now.
Step 1, a weighted sum: \`z = w₁x₁ + w₂x₂ + b\`. Step 2, the sigmoid \`p = 1 / (1 + exp(-z))\`, a curve that turns any number into a chance between 0 and 1. Step 3, the loss: for a visitor the row costs \`-log(p)\`, for an empty path it costs \`-log(1 - p)\`. The loss is small when the model gave a high chance to the truth.¦Nhà bướm có cánh cửa tự mở. Một mô hình nhỏ nhìn hai cảm biến x₁, x₂ rồi làm ba bước mà giờ bạn đã quen.
Bước 1, tổng có trọng số: \`z = w₁x₁ + w₂x₂ + b\`. Bước 2, hàm sigmoid \`p = 1 / (1 + exp(-z))\`, một đường cong biến số nào cũng thành xác suất nằm giữa 0 và 1. Bước 3, độ lệch: dòng có khách thì tốn \`-log(p)\`, dòng đường vắng thì tốn \`-log(1 - p)\`. Độ lệch nhỏ khi mô hình đã đặt xác suất cao vào đúng sự thật.`,
    spec: ['`rows` is a non-empty list of `(x1, x2, y)`. y is 1 for a visitor and 0 for an empty path. `w` is `(w1, w2)`, `b` is a number.¦`rows` là danh sách không rỗng các bộ `(x1, x2, y)`. y là 1 khi có khách, là 0 khi đường vắng. `w` là `(w1, w2)`, `b` là một con số.',
      'Return `(chances, loss)`. `chances` is the list of p, one float per row. `loss` is the average cost over the rows, a float. Use the natural log.¦Bạn trả về `(chances, loss)`. `chances` là danh sách các p, mỗi dòng một số thực. `loss` là trung bình phần tốn của các dòng, kiểu số thực. Bạn dùng logarit tự nhiên.',
      'z stays between -30 and 30, so p is never exactly 0 or 1.¦z luôn nằm giữa -30 và 30 nên p không bao giờ đúng bằng 0 hay 1.',
      'By hand: z = 0 gives p = 0.5, and the row costs log 2 ≈ 0.693 whatever y is.¦Tính tay: z = 0 cho p = 0,5, và dòng đó tốn log 2 ≈ 0,693 dù y là gì.'],
    ham: 'door_model(rows, w, b)',
    giai: `
from math import exp, log
chances = []
cost = 0.0
for x1, x2, y in rows:
    z = w[0] * x1 + w[1] * x2 + b
    p = 1 / (1 + exp(-z))
    chances.append(p)
    cost += -log(p) if y == 1 else -log(1 - p)
return chances, cost / len(rows)`,
    ca: [['[(0, 0, 1), (1, 1, 0)], (2, -2), 0', '~([0.5, 0.5], 0.69314718)'], ['[(1, 0, 1), (0, 1, 0)], (1, -1), 0', '~([0.73105858, 0.26894142], 0.31326169)', 'Both rows are predicted well, so both cost little.¦Hai dòng đều đoán tốt nên đều tốn ít.'], ['[(3, 1, 0)], (1, 0), -1', '~([0.88079708], 2.12692801)', 'The path was empty and the model said 0.88: that costs a lot.¦Đường vắng mà mô hình nói 0,88 nên tốn nhiều.'], ['[(1, 2, 1), (2, 1, 1), (0, 0, 0)], (0.5, 0.25), -1', '~([0.5, 0.5621765, 0.26894142], 0.52744943)']],
    sai: [['Add b once, after both products.¦Bạn cộng b một lần, sau hai phép nhân.', ' + b', ''],
      ['An empty path costs -log(1 - p).¦Đường vắng thì tốn -log(1 - p).', '-log(1 - p)', '-log(p)'],
      ['The minus sign belongs inside exp.¦Dấu trừ nằm bên trong exp.', 'exp(-z)', 'exp(z)'],
      ['Take the average over the rows.¦Bạn chia đều cho số dòng.', 'cost / len(rows)', 'cost']],
    khac: `
import math
z = [sum(a * c for a, c in zip(w, r)) + b for r in rows]
p = [math.exp(v) / (1 + math.exp(v)) for v in z]
# cost of a row is log(1 + e^-z) for y = 1 and log(1 + e^z) for y = 0
costs = [math.log(1 + math.exp(-v if r[2] else v)) for v, r in zip(z, rows)]
return p, math.fsum(costs) / len(costs)`,
    goiY: 'Print z, p and the cost of the first row and compare each with paper.¦Bạn in z, p và phần tốn của dòng đầu rồi so từng số với giấy.',
    tip: 'Test a row with z = 0 first: p must be 0.5.¦Bạn thử dòng có z = 0 trước: p phải bằng 0,5.',
    gt: 'The chapter is all here: Σ in step 1, a function inside a function in step 2, a logarithm in step 3, and "if y is 1 then" as plain logic. The third call shows the point of the log: being sure and wrong costs 2.13, about three times more than not knowing.¦Cả chương nằm gọn ở đây: Σ ở bước 1, hàm lồng hàm ở bước 2, logarit ở bước 3, và câu "nếu y là 1 thì" là logic. Lời gọi thứ ba cho thấy vì sao dùng log: quá chắc chắn mà lại sai thì tốn 2,13, gấp khoảng ba lần so với lúc chẳng biết gì.',
    mau: 'this is logistic regression, and also the last neuron of any yes/no network. The cost is called binary cross-entropy in every library.¦đây chính là hồi quy logistic, và cũng là nơ-ron cuối của mọi mạng trả lời có hay không. Phần tốn này được các thư viện gọi là binary cross-entropy.',
  }));
