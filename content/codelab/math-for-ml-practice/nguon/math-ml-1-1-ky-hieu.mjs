import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-1-1-ky-hieu',
  doc({
    ten: 'The locksmith reads a formula¦Thợ khoá đọc công thức',
    mo: `A locksmith has a table \`X\` with one row per order: keys, locks, hinges. Her niece sends a message full of symbols and she reads them as Python.
\`Σ\` means "add them all", so Σ of the first row is a sum. \`Π\` means "multiply them all". The small numbers in \`x₂⁽³⁾\` are addresses: the 3 on top, inside brackets, picks the third row and the 2 below picks the second column. Math counts from 1, Python counts from 0.¦Bác thợ khoá có bảng \`X\`, mỗi hàng là một đơn: số chìa, số ổ khoá, số bản lề. Cô cháu gửi cho bác một tin nhắn đầy ký hiệu và bác đọc chúng thành Python.
\`Σ\` nghĩa là "cộng dồn tất cả", nên Σ của hàng đầu là một phép cộng. \`Π\` nghĩa là "nhân dồn tất cả". Các số nhỏ trong \`x₂⁽³⁾\` là địa chỉ: số 3 nằm trong ngoặc ở phía trên chỉ hàng thứ ba, số 2 ở dưới chỉ cột thứ hai. Toán đếm từ 1, Python đếm từ 0.`,
    setup: `
from math import prod

X = [
    [4, 1, 2],
    [3, 5, 1],
    [2, 7, 6],
]`,
    hoi: ['sum(X[0])', 'prod(X[1])', 'X[2][1] ** 2'],
    dap: ['7', '15', '49'],
    sai: [['Π multiplies, Σ adds.¦Π là nhân dồn, còn Σ là cộng dồn.', 1, '9'],
      ['X[2][1] is row 3, column 2.¦X[2][1] là hàng thứ ba, cột thứ hai.', 2, '25'],
      ['`** 2` squares the number, it does not pick a cell.¦`** 2` là bình phương, không phải chọn ô.', 2, '7']],
    goiY: 'Put a finger on the row first, then on the column.¦Bạn đặt ngón tay vào hàng trước, rồi mới dò tới cột.',
    gt: 'Σ over the first row is 4 + 1 + 2 = 7. Π over the second row is 3 × 5 × 1 = 15. The cell x₂⁽³⁾ is 7, and squaring it gives 49. The 3 in brackets is an address and the 2 after ** is a power; they only look alike.¦Σ trên hàng đầu là 4 + 1 + 2 = 7. Π trên hàng thứ hai là 3 × 5 × 1 = 15. Ô x₂⁽³⁾ là 7, bình phương lên được 49. Số 3 trong ngoặc là địa chỉ, số 2 sau dấu ** là số mũ, chúng chỉ trông giống nhau thôi.',
    mau: 'papers write one training example as x⁽ⁱ⁾ and one feature of it as x⁽ⁱ⁾ⱼ. In code that is X[i-1][j-1], a row and a column.¦tài liệu viết một mẫu huấn luyện là x⁽ⁱ⁾, một đặc trưng của nó là x⁽ⁱ⁾ⱼ. Trong mã đó là X[i-1][j-1], tức một hàng và một cột.',
  }),
  viet({
    ten: 'Clay animals and three judges¦Tò he và ba giám khảo',
    mo: 'At a clay toy contest each judge gives a score, and some judges count more than others. The rule sheet says \`score = Σ wᵢxᵢ / Σ wᵢ\`. It looks scary and means very little work: multiply each score by the weight of its judge, add everything, then divide by the sum of the weights.¦Ở cuộc thi nặn tò he, mỗi giám khảo cho một điểm và có người được tính nặng hơn người khác. Tờ thể lệ ghi \`score = Σ wᵢxᵢ / Σ wᵢ\`. Nhìn thì sợ mà việc không có bao nhiêu: nhân từng điểm với trọng số của giám khảo đó, cộng hết lại, rồi chia cho tổng các trọng số.',
    spec: ['`x` is the list of scores, `w` the list of weights. Both have the same length and hold numbers. Weights are never negative.¦`x` là danh sách điểm, `w` là danh sách trọng số. Hai danh sách dài bằng nhau và chỉ chứa số. Trọng số thì không bao giờ âm.',
      'Return Σ wᵢxᵢ / Σ wᵢ as a float. Σ means "add over all positions i".¦Bạn trả về Σ wᵢxᵢ / Σ wᵢ, kiểu số thực. Σ nghĩa là "cộng dồn qua mọi vị trí i".',
      'Return `None` when the weights add up to 0, which also covers two empty lists.¦Tổng các trọng số bằng 0 thì trả `None`, kể cả khi hai danh sách đều rỗng.',
      'By hand: scores 8, 6 with weights 3, 1 give (24 + 6) / 4 = 7.5.¦Tính tay: điểm 8, 6 với trọng số 3, 1 cho ra (24 + 6) / 4 = 7,5.'],
    ham: 'weighted_score(x, w)', de: true,
    giai: `
top = 0
bottom = 0
for i in range(len(x)):
    top += w[i] * x[i]
    bottom += w[i]
return None if bottom == 0 else top / bottom`,
    ca: [['[8, 6], [3, 1]', '7.5'], ['[10, 0, 5], [1, 0, 1]', '7.5', 'A judge with weight 0 changes nothing.¦Giám khảo có trọng số 0 thì không làm điểm đổi.'], ['[], []', 'None', 'There is no weight to divide by.¦Chưa có trọng số nào để chia.'], ['[9, 9], [0, 0]', 'None', 'The weights add up to 0.¦Tổng các trọng số bằng 0.'], ['[4, 7, 10], [2, 2, 4]', '7.75']],
    sai: [['Divide by the sum of the weights, not by the number of judges.¦Bạn chia cho tổng trọng số, đừng chia cho số giám khảo.', 'top / bottom', 'top / len(x)'],
      ['Multiply inside the loop, position by position.¦Bạn nhân ngay trong vòng lặp, từng vị trí một.', 'w[i] * x[i]', 'x[i]'],
      ['Σ runs over every position, starting at 0 in Python.¦Σ đi qua mọi vị trí, trong Python là bắt đầu từ 0.', 'range(len(x))', 'range(1, len(x))']],
    khac: `
total = sum(w)
if not total:
    return None
return sum(score * weight for score, weight in zip(x, w)) / total`,
    goiY: 'Each Σ becomes one running total in a loop.¦Mỗi dấu Σ thành một biến cộng dồn trong vòng lặp.',
    gt: 'One Σ is one running total, so this formula needs two of them. The judge with weight 3 pulls the result close to 8. When every weight is 0 there is nothing to divide by, and `None` says so honestly.¦Một dấu Σ là một biến cộng dồn, công thức này cần hai biến. Giám khảo có trọng số 3 kéo kết quả về gần 8. Khi mọi trọng số bằng 0 thì không có gì để chia, trả `None` là nói thật điều đó.',
    mau: 'one neuron computes Σ wᵢxᵢ and then adds a bias. Attention in language models uses exactly this weighted average, with weights that already add up to 1.¦một nơ-ron tính Σ wᵢxᵢ rồi cộng thêm bias. Cơ chế attention trong mô hình ngôn ngữ dùng đúng phép trung bình có trọng số này, với các trọng số đã cộng lại bằng 1.',
  }),
  viet({
    ten: 'The weakest step in the fish sauce line¦Khâu yếu nhất của dây chuyền nước mắm',
    mo: 'Bottles of fish sauce pass through several steps, and each step keeps only a share of them. The report says the final share is \`Π rᵢ\`: multiply all the shares. It also asks for \`argmin rᵢ\`, the position of the smallest share. "min" is the value, "argmin" is where it sits. The factory counts its steps from 1.¦Chai nước mắm đi qua nhiều khâu, khâu nào cũng chỉ giữ lại được một phần. Bản báo cáo ghi tỷ lệ còn lại sau cùng là \`Π rᵢ\`: nhân dồn mọi tỷ lệ. Nó còn hỏi \`argmin rᵢ\`, tức vị trí của tỷ lệ nhỏ nhất. "min" là giá trị, "argmin" là chỗ giá trị đó nằm. Xưởng đếm các khâu từ 1.',
    spec: ['`rates` is a list of numbers.¦`rates` là danh sách các con số.',
      'First check the rule "∀i, 0 ≤ rᵢ ≤ 1". ∀ means "for every". If any rate breaks it, return `None`.¦Trước hết bạn kiểm luật "∀i, 0 ≤ rᵢ ≤ 1". ∀ nghĩa là "với mọi". Có một tỷ lệ phạm luật thì trả `None`.',
      'Otherwise return `(share, step)`. `share` is Π rᵢ as a float. `step` is the number of the weakest step, counted from 1; on a tie take the earlier step.¦Nếu mọi tỷ lệ đều ổn, bạn trả `(share, step)`. `share` là Π rᵢ, kiểu số thực. `step` là số thứ tự của khâu yếu nhất, đếm từ 1, bằng nhau thì lấy khâu đứng trước.',
      'With no steps, nothing is lost and there is no weakest step: return `(1.0, None)`.¦Chưa có khâu nào thì không mất gì và cũng chưa có khâu yếu nhất: trả `(1.0, None)`.',
      'By hand: rates 0.5, 0.25 give a share of 0.125 and step 2.¦Tính tay: tỷ lệ 0,5 và 0,25 cho ra 0,125 và khâu số 2.'],
    ham: 'line_report(rates)',
    giai: `
if not all(0 <= r <= 1 for r in rates):
    return None
share = 1.0
for r in rates:
    share *= r
if not rates:
    return share, None
return share, rates.index(min(rates)) + 1`,
    ca: [['[0.5, 0.25]', '(0.125, 2)'], ['[0.5, 1, 0.5]', '(0.25, 1)', 'On a tie the earlier step wins, and counting starts at 1.¦Bằng nhau thì lấy khâu đứng trước, và đếm từ 1.'], ['[]', '(1.0, None)', 'A product of nothing starts at 1.¦Nhân dồn mà chưa có số nào thì bắt đầu từ 1.'], ['[0.9, 1.2]', 'None', 'A share above 1 is impossible.¦Tỷ lệ lớn hơn 1 là chuyện vô lý.'], ['[0.75, 0, 0.5]', '(0.0, 2)'], ['[1, -0.5, 1]', 'None', 'Every rate must obey the rule.¦Tỷ lệ nào cũng phải theo đúng luật.']],
    sai: [['A running product starts at 1, not at 0.¦Biến nhân dồn bắt đầu từ 1.', 'share = 1.0', 'share = 0.0'],
      ['The factory counts from 1, Python from 0.¦Xưởng đếm từ 1, còn Python đếm từ 0.', 'rates.index(min(rates)) + 1', 'rates.index(min(rates))'],
      ['Return the position, not the smallest value.¦Bạn trả về vị trí, đừng trả giá trị nhỏ nhất.', 'rates.index(min(rates)) + 1', 'min(rates)'],
      ['∀ means every rate, not at least one.¦∀ nghĩa là mọi tỷ lệ, một cái đúng thì chưa đủ.', 'not all(', 'not any(']],
    khac: `
from math import prod
for r in rates:
    if r < 0 or r > 1:
        return None
where = None
for number, r in enumerate(rates, start=1):
    if where is None or r < rates[where - 1]:
        where = number
return float(prod(rates)), where`,
    goiY: 'Handle the rule, the product and the position as three small steps.¦Bạn tách thành ba việc nhỏ: kiểm luật, nhân dồn, tìm vị trí.',
    gt: 'A sum starts at 0 because adding 0 changes nothing. A product starts at 1 for the same reason. The smallest value and its position answer different questions: how bad, and where to send the repair team.¦Cộng dồn bắt đầu từ 0 vì cộng thêm 0 không đổi gì. Nhân dồn bắt đầu từ 1 cũng vì lý do đó. Giá trị nhỏ nhất và vị trí của nó trả lời hai câu hỏi khác nhau: tệ tới mức nào, và cử thợ tới khâu nào.',
    mau: 'a classifier returns one score per class and argmax picks the class with the largest score. Mixing up max and argmax reports the confidence where the label should be.¦bộ phân loại cho mỗi lớp một điểm rồi argmax chọn lớp có điểm lớn nhất. Nhầm max với argmax là bạn in ra độ tin cậy ở chỗ đáng lẽ phải là nhãn.',
  }));
