import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-9-3-entropy',
  doc({
    ten: 'How big is the surprise?¦Bất ngờ lớn cỡ nào?',
    mo: 'If a friend says "the sun rose today", you learn nothing. If she says "it snowed in the desert", you sit up. The rarer the news, the bigger the surprise.\nInformation theory measures surprise in bits: `-log2(p)`. In words: how often do you have to halve 1 until you reach p? For p = 1/4 you halve twice, so the surprise is 2 bits.\nEntropy is the average surprise: each surprise times its own chance, added up.¦Nếu bạn mình nói "hôm nay mặt trời mọc" thì bạn chẳng biết thêm gì. Nếu cô ấy nói "sa mạc vừa có tuyết" thì bạn ngồi bật dậy. Tin càng hiếm, bất ngờ càng lớn.\nLý thuyết thông tin đo độ bất ngờ bằng bit: `-log2(p)`. Nói bằng lời: phải chia đôi số 1 bao nhiêu lần mới tới p? Với p = 1/4, bạn chia đôi hai lần nên độ bất ngờ là 2 bit.\nEntropy là độ bất ngờ trung bình: mỗi độ bất ngờ nhân với khả năng của chính nó rồi cộng lại.',
    setup: 'from math import log2\n\ndef surprise(p):\n    return -log2(p)\n\nnews = [0.5, 0.25, 0.25]',
    hoi: ['surprise(0.5)', 'surprise(1 / 32)', 'sum(p * surprise(p) for p in news)'], dap: ['1.0', '5.0', '1.5'],
    sai: [['One halving is enough.¦Chia đôi một lần là đủ.', 0, '0.5'], ['1, 1/2, 1/4, 1/8, 1/16, 1/32: count the halvings.¦1, 1/2, 1/4, 1/8, 1/16, 1/32: bạn đếm số lần chia đôi.', 1, '32.0'], ['0.5 × 1 + 0.25 × 2 + 0.25 × 2.¦0,5 × 1 + 0,25 × 2 + 0,25 × 2.', 2, '5.0']],
    goiY: 'Count halvings: each one adds a bit.¦Bạn đếm số lần chia đôi: mỗi lần thêm một bit.',
    gt: '1.5 bits means that a clever way of asking yes-or-no questions needs 1.5 questions on average: first "is it the common news?", and only half of the time a second question.¦1,5 bit nghĩa là nếu hỏi khéo bằng câu có/không thì trung bình cần 1,5 câu: đầu tiên hỏi "có phải tin phổ biến không?", và chỉ một nửa số lần mới cần hỏi câu thứ hai.',
    mau: 'the loss of a classifier is the surprise about the true answer. A model that is sure and right is hardly ever surprised.¦mất mát của bộ phân loại chính là độ bất ngờ trước đáp án đúng. Mô hình chắc chắn mà đúng thì hầu như không bao giờ bất ngờ.',
  }),
  viet({
    ten: 'The lost property office¦Phòng đồ thất lạc',
    mo: 'A lost property office counts what people hand in: umbrellas, gloves, phones. If nearly everything is an umbrella, the next item is easy to guess. If all kinds are equally common, guessing is hard. Entropy turns this feeling into a number.\nMake shares out of the counts: p = count / total. Then add up `-p × log2(p)` over all kinds that occurred. Kinds with the count 0 add nothing; `log2(0)` does not exist, so leave them out.\nThe same number can be given in nats, using the natural logarithm instead of log2.¦Phòng đồ thất lạc đếm những thứ người ta mang tới: ô, găng tay, điện thoại. Nếu gần như món nào cũng là ô thì rất dễ đoán món kế tiếp. Nếu các loại đều nhau thì khó đoán. Entropy biến cảm giác ấy thành một con số.\nBạn đổi số đếm thành tỷ lệ: p = số đếm / tổng. Rồi cộng `-p × log2(p)` qua mọi loại đã xuất hiện. Loại có số đếm 0 không góp gì; `log2(0)` không tồn tại nên bạn bỏ qua.\nCũng con số ấy có thể ghi bằng nat, khi dùng logarit tự nhiên thay cho log2.',
    spec: ['`counts` is a list of whole numbers of 0 or more. It may be empty or contain only zeros.¦`counts` là danh sách số nguyên từ 0 trở lên. Danh sách có thể rỗng hoặc toàn số 0.',
      'Return `(bits, nats)` as floats: the entropy with log2, and the entropy with the natural logarithm. Without any item both are 0.0.¦Bạn trả `(bits, nats)`, kiểu số thực: entropy tính bằng log2 và entropy tính bằng logarit tự nhiên. Không có món nào thì cả hai là 0.0.',
      'By hand: [2, 1, 1] has the shares 1/2, 1/4, 1/4. In bits: 1/2 × 1 + 1/4 × 2 + 1/4 × 2 = 1.5. In nats this is 1.5 × 0.6931 ≈ 1.0397.¦Tính tay: [2, 1, 1] có tỷ lệ 1/2, 1/4, 1/4. Tính bằng bit: 1/2 × 1 + 1/4 × 2 + 1/4 × 2 = 1,5. Đổi ra nat là 1,5 × 0,6931 ≈ 1,0397.'],
    ham: 'entropy_of(counts)', de: true,
    giai: `
from math import log, log2
total = sum(counts)
bits = nats = 0.0
for c in counts:
    if c > 0:
        p = c / total
        bits -= p * log2(p)
        nats -= p * log(p)
return bits, nats`,
    ca: [['[2, 1, 1]', '~(1.5, 1.0397207708)'], ['[1, 1, 1, 1]', '~(2.0, 1.3862943611)', 'Four equal kinds: two yes-or-no questions.¦Bốn loại đều nhau: hai câu hỏi có/không.'], ['[7, 0, 0]', '(0.0, 0.0)', 'Only one kind ever comes, so nothing is left to guess.¦Chỉ có một loại nên chẳng còn gì để đoán.'],
      ['[9, 1]', '~(0.4689955936, 0.3250829734)'], ['[90, 10, 0]', '~(0.4689955936, 0.3250829734)', 'Ten times as many items with the same shares, and one kind that never came.¦Nhiều món gấp mười lần nhưng tỷ lệ như cũ, thêm một loại chưa từng xuất hiện.'], ['[0, 0]', '(0.0, 0.0)'], ['[]', '(0.0, 0.0)']],
    sai: [['Use shares, not counts.¦Bạn dùng tỷ lệ, đừng dùng số đếm.', 'p = c / total', 'p = c'],
      ['Every surprise is weighted with its own chance.¦Mỗi độ bất ngờ phải nhân với khả năng của chính nó.', 'bits -= p * log2(p)', 'bits -= log2(p) / len(counts)'],
      ['nats use the natural logarithm.¦nat dùng logarit tự nhiên.', 'nats -= p * log(p)', 'nats -= p * log2(p)']],
    khac: `
from math import fsum, log
seen = [c for c in counts if c]
if not seen:
    return 0.0, 0.0
n = sum(seen)
# log(total) minus the average log of the counts
nats = log(n) - fsum(c * log(c) for c in seen) / n
return nats / log(2), nats`,
    goiY: 'Skip the zeros first, then turn counts into shares.¦Bạn bỏ các số 0 trước, rồi đổi số đếm thành tỷ lệ.',
    gt: 'Entropy looks only at the shares. It is 0 when everything is the same, and largest when all kinds are equally common: log2 of the number of kinds. One nat is about 1.44 bits.¦Entropy chỉ nhìn tỷ lệ. Nó bằng 0 khi mọi thứ giống nhau, và lớn nhất khi mọi loại đều nhau: bằng log2 của số loại. Một nat xấp xỉ 1,44 bit.',
    mau: 'the entropy of the output of a language model shows how undecided it is about the next word. Libraries use nats almost everywhere, textbooks often use bits.¦entropy của đầu ra cho thấy mô hình ngôn ngữ còn phân vân tới đâu về từ kế tiếp. Thư viện hầu như luôn dùng nat, sách thì hay dùng bit.',
  }),
  viet({
    ten: 'Guess the animal with one question¦Đoán con vật bằng một câu hỏi',
    mo: 'You think of an animal and I may ask one question. Good questions split the animals so that each group is nearly of one kind. How good is a question? Compare the entropy before with the entropy after.\nThe entropy after a question is an average over its branches, and big branches count more: weight each branch with its share of the animals. The difference "before minus after" is the information gain, in bits.\nReminder: the entropy of counts is the sum of -p × log2(p) with p = count / total, and counts of 0 are left out.¦Bạn nghĩ tới một con vật và mình được hỏi một câu. Câu hỏi hay chia các con vật sao cho mỗi nhóm gần như chỉ có một loại. Câu hỏi hay tới đâu? Hãy so entropy trước khi hỏi với entropy sau khi hỏi.\nEntropy sau khi hỏi là trung bình qua các nhánh, nhánh đông thì nặng hơn: nhân mỗi nhánh với phần con vật nằm trong nhánh đó. Hiệu "trước trừ sau" gọi là information gain, tính bằng bit.\nNhắc lại: entropy của các số đếm là tổng của -p × log2(p) với p = số đếm / tổng, và bỏ qua những số đếm bằng 0.',
    spec: ['`questions` is a non-empty dict from a question to its branches. A branch is a list of counts, one per class of animal, for example [birds, fish]. A branch may be empty, that is, all counts are 0.¦`questions` là dict không rỗng từ câu hỏi tới các nhánh. Mỗi nhánh là danh sách số đếm, mỗi loài một số, ví dụ [chim, cá]. Có thể có nhánh trống, tức là mọi số đếm bằng 0.',
      'Every question splits the same animals: adding up its branches position by position gives the counts before the question. There is at least one animal.¦Câu hỏi nào cũng chia cùng một đàn: cộng các nhánh theo từng vị trí sẽ ra số đếm trước khi hỏi. Có ít nhất một con vật.',
      'Gain = entropy before - Σ (animals in the branch / all animals) × entropy of the branch. Σ means "add up over all branches".¦Gain = entropy trước khi hỏi - Σ (số con trong nhánh / tổng số con) × entropy của nhánh. Σ nghĩa là "cộng dồn qua mọi nhánh".',
      'Return `(question, gain)` for the largest gain; there are no ties. By hand: [[4, 0], [0, 4]] starts at 1 bit and ends at 0, so the gain is 1.¦Bạn trả `(question, gain)` của câu có gain lớn nhất; không có trường hợp bằng nhau. Tính tay: [[4, 0], [0, 4]] trước khi hỏi là 1 bit, sau khi hỏi là 0, vậy gain bằng 1.'],
    ham: 'best_question(questions)',
    giai: `
from math import log2
def entropy(counts):
    total = sum(counts)
    return -sum(c / total * log2(c / total) for c in counts if c > 0)
def gain(branches):
    before = [sum(column) for column in zip(*branches)]
    total = sum(before)
    after = sum(sum(b) / total * entropy(b) for b in branches)
    return entropy(before) - after
best = max(questions, key=lambda q: gain(questions[q]))
return best, float(gain(questions[best]))`,
    ca: [["{'wings?': [[4, 0], [0, 4]], 'brown?': [[2, 2], [2, 2]]}", "('wings?', 1.0)"], ["{'brown?': [[3, 1], [1, 3]], 'large?': [[1, 0], [3, 4]]}", "~('brown?', 0.1887218755)", '"large?" has one perfectly pure branch, but it holds a single animal.¦"large?" có một nhánh thuần tuyệt đối, nhưng trong đó chỉ có một con.'],
      ["{'swims?': [[2, 2], [2, 2]], 'egg?': [[4, 1], [0, 3]]}", "~('egg?', 0.5487949407)"], ["{'legs': [[5, 0], [0, 0], [0, 5]]}", "('legs', 1.0)", 'A branch without animals weighs 0.¦Nhánh không có con nào thì nặng 0.'], ["{'fur?': [[2, 0, 0], [1, 3, 2]]}", "~('fur?', 0.4669171867)"]],
    sai: [['Weight each branch with its number of animals.¦Bạn nhân mỗi nhánh với số con trong nhánh.', 'sum(sum(b) / total * entropy(b) for b in branches)', 'sum(entropy(b) for b in branches) / len(branches)'],
      ['Counts of 0 have no logarithm. Skip them.¦Số đếm 0 không có logarit. Bạn bỏ qua.', 'for c in counts if c > 0)', 'for c in counts if total)'],
      ['The gain is before minus after.¦Gain là trước trừ sau.', 'return entropy(before) - after', 'return after'],
      ['Entropy uses shares inside the branch.¦Entropy dùng tỷ lệ bên trong nhánh.', 'c / total * log2(c / total)', 'c / total * log2(max(c, 1))']],
    khac: `
from math import log2
def total_bits(counts):
    # bits for the whole group, not per animal
    n = sum(counts)
    return sum(c * log2(n / c) for c in counts if c)
scores = []
for name, branches in questions.items():
    before = [0] * len(branches[0])
    for b in branches:
        before = [x + y for x, y in zip(before, b)]
    saved = total_bits(before) - sum(map(total_bits, branches))
    scores.append((saved / sum(before), name))
top, name = max(scores)
return name, top * 1.0`,
    goiY: 'Write entropy(counts) first and test it: [4, 4] gives 1, [3, 1] gives about 0.811.¦Bạn viết entropy(counts) trước rồi thử: [4, 4] ra 1, [3, 1] ra khoảng 0,811.',
    gt: 'A pure branch is worth little when hardly any animal lands in it. That is why the gain weighs branches by size: "large?" gives 0.138 bits, "brown?" gives 0.189, although no branch of "brown?" is pure.¦Một nhánh thuần chẳng đáng mấy nếu hầu như không con nào rơi vào đó. Vì vậy gain cân các nhánh theo kích thước: "large?" cho 0,138 bit, "brown?" cho 0,189, dù không nhánh nào của "brown?" thuần cả.',
    mau: 'a decision tree tries thousands of such questions at every node and keeps the one with the largest gain. In scikit-learn this is `criterion="entropy"`.¦cây quyết định thử hàng nghìn câu hỏi như vậy ở mỗi nút rồi giữ câu có gain lớn nhất. Trong scikit-learn đó là `criterion="entropy"`.',
  }));
