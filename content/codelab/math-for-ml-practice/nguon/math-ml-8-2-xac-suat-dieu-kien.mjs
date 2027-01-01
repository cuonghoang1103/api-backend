import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-8-2-xac-suat-dieu-kien',
  doc({
    ten: 'Two four-sided dice¦Hai con xúc xắc bốn mặt',
    mo: 'A board game uses two dice with the faces 1 to 4. There are 16 equally likely rolls. You see that the first die shows 4. What do you now know about the total?\nThe bar in P(A | B) is read "given": the chance of A when you already know B. You throw away all rolls that do not fit B and count again.\nTwo things are independent when the knowledge changes nothing: P(A | B) is the same as P(A).¦Một trò chơi dùng hai con xúc xắc có các mặt từ 1 tới 4. Có 16 kết quả gieo, khả năng như nhau. Bạn thấy con thứ nhất ra 4. Giờ bạn biết thêm gì về tổng?\nDấu gạch trong P(A | B) đọc là "biết rằng": khả năng của A khi đã biết B. Bạn bỏ mọi kết quả không khớp B rồi đếm lại.\nHai việc độc lập khi biết thêm cũng chẳng đổi gì: P(A | B) bằng đúng P(A).',
    setup: 'rolls = [(a, b) for a in (1, 2, 3, 4) for b in (1, 2, 3, 4)]\nfirst4 = [r for r in rolls if r[0] == 4]\n\ndef chance(total, among):\n    return sum(1 for a, b in among if a + b == total) / len(among)',
    hoi: ['chance(8, rolls)', 'chance(8, first4)', 'chance(5, rolls) == chance(5, first4)'], dap: ['0.0625', '0.25', 'True'],
    sai: [['Only the roll (4, 4) gives 8, and there are 16 rolls.¦Chỉ có (4, 4) cho tổng 8, mà có 16 kết quả.', 0, '0.25'], ['Only 4 rolls start with 4.¦Chỉ có 4 kết quả bắt đầu bằng 4.', 1, '0.0625'], ['A total of 5: 4 of 16 rolls, and 1 of 4 rolls that start with 4.¦Tổng 5: có 4 trên 16 kết quả, và 1 trên 4 kết quả bắt đầu bằng 4.', 2, 'False']],
    goiY: 'Write the 16 rolls as a 4 × 4 table and mark the ones that fit.¦Bạn viết 16 kết quả thành bảng 4 × 4 rồi đánh dấu những ô khớp.',
    gt: 'A first 4 makes a total of 8 four times as likely. For a total of 5 it changes nothing: whatever the first die shows, exactly one face of the second completes the 5. So "total 5" and "first is 4" are independent, although both look at the same die.¦Con đầu ra 4 làm tổng 8 dễ xảy ra gấp bốn lần. Với tổng 5 thì chẳng đổi gì: con đầu ra mấy cũng có đúng một mặt của con sau bù đủ 5. Vậy "tổng 5" và "con đầu ra 4" là độc lập, dù cả hai cùng nhìn vào một con xúc xắc.',
    mau: 'a feature that leaves all chances unchanged gives a model nothing to learn from, at least on its own.¦một cột dữ liệu không làm đổi khả năng nào thì mô hình chẳng học được gì từ nó, ít nhất là khi nó đứng một mình.',
  }),
  viet({
    ten: 'Singers and rowers of one village¦Người hát và người chèo thuyền trong làng',
    mo: 'A village has n people. Some sing in the choir, some row in the boat club, some do both. You have counted four numbers: all people, the singers, the rowers, and the people who do both. How strongly are the two hobbies tied together?\nIf they had nothing to do with each other (this is called independent), the share of singers among the rowers would be the same as in the whole village. Written without any division, this is `both × n = singers × rowers`. Whole numbers have no rounding errors, so this test is exact.\nThere is a second question. Suppose you forgot to count the people who do both and know only n, singers and rowers. What is the smallest number it could be, and what is the largest?¦Một làng có n người. Có người hát trong dàn đồng ca, có người chèo thuyền, có người làm cả hai. Bạn đã đếm được bốn con số: cả làng, số người hát, số người chèo, và số người làm cả hai. Hai thú vui này gắn với nhau tới đâu?\nNếu chúng chẳng liên quan gì (gọi là độc lập), tỷ lệ người hát trong nhóm chèo thuyền phải bằng tỷ lệ trong cả làng. Viết mà không dùng phép chia thì là `both × n = singers × rowers`. Số nguyên không có sai số làm tròn nên phép thử này chính xác tuyệt đối.\nCòn một câu hỏi nữa. Giả sử bạn quên đếm số người làm cả hai, chỉ biết n, singers và rowers. Con số đó nhỏ nhất có thể là mấy, lớn nhất có thể là mấy?',
    spec: ['All four arguments are ints with `n` ≥ 1. They come from a real count, so they never contradict each other.¦Cả bốn tham số là số nguyên, `n` ≥ 1. Chúng được đếm thật nên không bao giờ mâu thuẫn với nhau.',
      '`given`: the share of singers among the rowers, a float, or `None` when nobody rows. `independent`: True when both × n equals singers × rowers.¦`given`: tỷ lệ người hát trong nhóm chèo thuyền, kiểu số thực, hoặc `None` khi không ai chèo. `independent`: True khi both × n bằng singers × rowers.',
      '`low` and `high` answer the second question: the smallest and the largest possible number of people who do both, as ints. Do not use the argument `both` for them.¦`low` và `high` trả lời câu hỏi thứ hai: số người làm cả hai nhỏ nhất và lớn nhất có thể, kiểu số nguyên. Hai số này không dùng tới tham số `both`.',
      'Return `(given, independent, low, high)`. By hand: n = 10, singers = 7, rowers = 6, both = 3. given = 3 / 6 = 0.5. 3 × 10 = 30 is not 7 × 6 = 42, so independent is `False`. At most 6 people can do both, because there are only 6 rowers. At least 3 must do both: 7 singers and 6 rowers make 13, but the village has only 10 people.¦Bạn trả `(given, independent, low, high)`. Tính tay: n = 10, singers = 7, rowers = 6, both = 3. given = 3 / 6 = 0,5. 3 × 10 = 30 khác 7 × 6 = 42 nên independent là `False`. Nhiều nhất có 6 người làm cả hai, vì chỉ có 6 người chèo. Ít nhất phải có 3 người: 7 người hát và 6 người chèo là 13, mà cả làng chỉ có 10 người.'],
    ham: 'two_hobbies(n, singers, rowers, both)',
    giai: `
given = both / rowers if rowers else None
independent = both * n == singers * rowers
low = max(0, singers + rowers - n)
high = min(singers, rowers)
return given, independent, low, high`,
    ca: [['10, 7, 6, 3', '(0.5, False, 3, 6)'], ['100, 40, 25, 10', '(0.4, True, 0, 25)', '10 of 25 rowers sing, and 40 of 100 villagers sing: the same share.¦10 trên 25 người chèo biết hát, và 40 trên 100 dân làng biết hát: cùng một tỷ lệ.'],
      ['20, 5, 4, 0', '(0.0, False, 0, 4)', 'Nobody does both. That is a strong tie, not independence.¦Không ai làm cả hai. Đó là một mối liên hệ mạnh, không phải độc lập.'], ['30, 12, 0, 0', '(None, True, 0, 0)'], ['49, 21, 7, 3', '(0.42857142857142855, True, 0, 7)', 'Division could make this test fail by a tiny rounding error. Compare whole numbers.¦Dùng phép chia thì phép thử này có thể trượt vì sai số bé tí. Bạn hãy so số nguyên.']],
    sai: [['Divide by the rowers: they are the group you know about.¦Bạn chia cho số người chèo: họ là nhóm bạn đã biết.', 'both / rowers if rowers', 'both / singers if rowers'],
      ['Having nobody in common does not mean independent.¦Không có ai chung không có nghĩa là độc lập.', 'both * n == singers * rowers', 'both == 0'],
      ['When both groups are large, some people must be in both.¦Khi cả hai nhóm đều đông thì buộc phải có người ở cả hai.', 'max(0, singers + rowers - n)', '0']],
    khac: `
from fractions import Fraction
possible = [k for k in range(n + 1)
            if k <= singers and k <= rowers and singers + rowers - k <= n]
same = rowers == 0 or Fraction(both, rowers) == Fraction(singers, n)
return (both / rowers if rowers else None), same, possible[0], possible[-1]`,
    goiY: 'For low: put the singers in a row, then place as many rowers as possible on people who do not sing.¦Với low: bạn xếp người hát thành hàng, rồi chọn người chèo từ những người không hát trước, hết mới lấy người hát.',
    gt: 'Exclusive and independent are opposites rather than twins. If nobody does both, then knowing that somebody rows tells you for sure that he does not sing.¦"Không bao giờ cùng xảy ra" và "độc lập" gần như trái ngược nhau. Nếu không ai làm cả hai, thì hễ biết một người chèo thuyền là bạn biết chắc người đó không hát.',
    mau: 'Naive Bayes treats all words of a message as independent once the class is known. This test, done class by class, shows how far that is from the truth.¦Naive Bayes coi mọi từ trong tin nhắn là độc lập khi đã biết nhãn. Làm phép thử này trong từng nhãn sẽ cho thấy giả định đó xa sự thật tới đâu.',
  }),
  viet({
    ten: 'The detective at the tea auction¦Thám tử ở phiên đấu giá trà',
    mo: 'At a tea auction somebody noted several facts about every chest: the garden, the colour of the seal, the price class. A detective wants to know which facts depend on each other.\nTwo columns are independent when every pair of values appears exactly as often as the two single counts predict: `pair_count × n = count(a) × count(b)`, for each value a of the first and each value b of the second column. One pair that breaks the rule is enough for "dependent".¦Ở phiên đấu giá trà, có người ghi vài điều về mỗi thùng: vườn trồng, màu niêm phong, hạng giá. Thám tử muốn biết điều nào phụ thuộc điều nào.\nHai cột độc lập khi mỗi cặp giá trị xuất hiện đúng bằng số lần mà hai số đếm riêng lẻ dự đoán: `số lần của cặp × n = count(a) × count(b)`, với mọi giá trị a của cột đầu và mọi giá trị b của cột sau. Chỉ cần một cặp phá luật là đủ kết luận "phụ thuộc".',
    spec: ['`table` is a dict from a column name to a list of values. All lists have the same length n ≥ 1.¦`table` là dict từ tên cột tới danh sách giá trị. Mọi danh sách dài bằng nhau, n ≥ 1.',
      'Check every pair of different columns. A pair of values that never occurs has the count 0 and must be checked too.¦Bạn kiểm mọi cặp cột khác nhau. Cặp giá trị không bao giờ xuất hiện có số đếm bằng 0 và cũng phải được kiểm.',
      'Return the list of dependent pairs as tuples `(first, second)`, where `first` stands before `second` in the dict. Order: by the position of the first column, then of the second.¦Bạn trả danh sách các cặp cột phụ thuộc dạng tuple `(first, second)`, trong đó `first` đứng trước `second` trong dict. Thứ tự: theo vị trí cột đầu, rồi tới cột sau.',
      'By hand: x = [0, 0, 1, 1] and y = [0, 1, 0, 1]. Every pair occurs once, and 1 × 4 = 2 × 2, so they are independent.¦Tính tay: x = [0, 0, 1, 1] và y = [0, 1, 0, 1]. Cặp nào cũng xuất hiện một lần, và 1 × 4 = 2 × 2, nên chúng độc lập.'],
    ham: 'dependent_pairs(table)',
    giai: `
names = list(table)
found = []
for i, first in enumerate(names):
    for second in names[i + 1:]:
        xs, ys = table[first], table[second]
        pairs = list(zip(xs, ys))
        if any(pairs.count((a, b)) * len(xs) != xs.count(a) * ys.count(b)
               for a in set(xs) for b in set(ys)):
            found.append((first, second))
return found`,
    ca: [["{'x': [0, 0, 1, 1], 'y': [0, 1, 0, 1]}", '[]'], ["{'x': [-1, 0, 1], 'square': [1, 0, 1]}", "[('x', 'square')]", 'x and its square: the usual correlation is 0, but if you know x you know the square.¦x và bình phương của nó: hệ số tương quan bằng 0, nhưng biết x là biết ngay bình phương.'],
      ["{'garden': ['N', 'N', 'S', 'S'], 'seal': ['red', 'blue', 'red', 'blue'], 'price': [1, 1, 2, 2]}", "[('garden', 'price')]"],
      ["{'a': [0, 0, 1, 1], 'b': [0, 1, 0, 1], 'c': [0, 1, 1, 0]}", '[]', 'c is 1 exactly when a and b differ. Still every single pair looks independent.¦c bằng 1 đúng khi a và b khác nhau. Vậy mà xét từng cặp thì cặp nào cũng độc lập.'],
      ["{'day': [0, 0, 0, 1, 1, 1], 'tea': ['oolong', 'black', 'black', 'oolong', 'green', 'green']}", "[('day', 'tea')]", 'Oolong fits the rule on both days, black and green do not. One broken pair is enough.¦Trà oolong khớp quy tắc ở cả hai ngày, trà đen và trà xanh thì không. Một cặp phá luật là đủ.'],
      ["{'k': [7, 7, 7], 'm': [1, 2, 3]}", '[]', 'A column that never changes depends on nothing.¦Cột không bao giờ đổi thì không phụ thuộc gì.'], ["{'p': [1, 2, 2], 'q': [5, 6, 6], 'r': [1, 1, 2]}", "[('p', 'q'), ('p', 'r'), ('q', 'r')]"]],
    sai: [['One broken pair of values is enough.¦Chỉ cần một cặp giá trị phá luật.', 'if any(', 'if all('],
      ['Each pair of columns is reported once.¦Mỗi cặp cột chỉ báo một lần.', 'for second in names[i + 1:]:', 'for second in names[:i] + names[i + 1:]:'],
      ['Compare the pair count times n with the product of the two counts.¦Bạn so số lần của cặp nhân n với tích hai số đếm.', 'pairs.count((a, b)) * len(xs)', 'pairs.count((a, b))']],
    khac: `
from collections import Counter
from itertools import combinations, product
def tied(xs, ys):
    cx, cy, cxy = Counter(xs), Counter(ys), Counter(zip(xs, ys))
    return not all(cxy[p] * len(xs) == cx[p[0]] * cy[p[1]] for p in product(cx, cy))
return [(a, b) for a, b in combinations(table, 2) if tied(table[a], table[b])]`,
    goiY: 'Write a helper that answers True or False for two lists. Then try all pairs of columns.¦Bạn viết một hàm con trả True hoặc False cho hai danh sách, rồi thử mọi cặp cột.',
    gt: 'Correlation only sees straight lines. Counting pairs sees every kind of tie between two columns. Yet the fourth test shows its limit: three columns can be tied together although no two of them are.¦Hệ số tương quan chỉ thấy đường thẳng. Đếm cặp thì thấy mọi kiểu liên hệ giữa hai cột. Tuy vậy, ca thứ tư cho thấy giới hạn của nó: ba cột có thể ràng buộc nhau dù không cặp nào phụ thuộc.',
    mau: 'real tables are samples, so the equation is never met exactly. The chi-square test asks whether the difference is larger than chance would explain.¦bảng thật là mẫu lấy ngẫu nhiên nên đẳng thức không bao giờ khớp tuyệt đối. Kiểm định chi bình phương cho biết độ lệch đã vượt mức mà may rủi giải thích được hay chưa.',
  }));
