import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-5-1-gioi-han',
  doc({
    ten: 'The luggage fee jumps at hour three¦Giá giữ hành lý nhảy bậc ở giờ thứ ba',
    mo: `A luggage room charges 2 per hour, and from hour 3 on it adds a fixed fee of 4. What happens right at hour 3? The limit from the left asks: which value do you get closer and closer to when you come from below 3? The limit from the right asks the same from above.
If both agree with the value at the point, the function is continuous there: no jump. ReLU, the function \`max(0, x)\`, has a corner at 0, but no jump.¦Phòng giữ hành lý tính 2 đồng một giờ, và từ giờ thứ 3 trở đi thì cộng thêm khoản cố định 4 đồng. Ngay tại giờ thứ 3 chuyện gì xảy ra? Giới hạn trái hỏi: đi từ phía dưới 3 lên thì giá trị tiến sát về đâu? Giới hạn phải hỏi y như vậy khi đi từ phía trên xuống.
Nếu cả hai trùng với giá trị tại điểm đó thì hàm liên tục ở đấy, tức không có bước nhảy. ReLU, hàm \`max(0, x)\`, có một góc gãy ở 0 nhưng không có bước nhảy.`,
    setup: `
def fee(hours):
    if hours < 3:
        return 2 * hours
    return 2 * hours + 4

def relu(x):
    return max(0.0, x)

h = 0.000001`,
    hoi: ['round(fee(3 - h), 3)', 'round(fee(3 + h), 3)', 'round(relu(0 - h) - relu(0 + h), 3) == 0'],
    dap: ['6.0', '10.0', 'True'],
    sai: [['Just below 3 the extra fee is not added yet.¦Ngay dưới 3 thì khoản cố định chưa được cộng.', 0, '10.0'],
      ['From 3 on you pay 2 × 3 + 4.¦Từ 3 trở đi bạn trả 2 × 3 + 4.', 1, '6.0'],
      ['On both sides of 0, ReLU is almost 0.¦Ở cả hai phía của số 0, ReLU đều gần bằng 0.', 2, 'False']],
    goiY: 'h is one millionth. Put 3 - h and 3 + h into the right branch.¦h là một phần triệu. Bạn đưa 3 - h và 3 + h vào đúng nhánh.',
    gt: 'The left limit is 6, the right limit is 10, so the fee jumps by 4 at hour 3. ReLU arrives at 0 from both sides. It is continuous, only its slope changes suddenly.¦Giới hạn trái là 6, giới hạn phải là 10, nên giá nhảy lên 4 đồng ở giờ thứ 3. ReLU thì đi về 0 từ cả hai phía. Nó liên tục, chỉ có độ dốc là đổi đột ngột.',
    mau: 'training needs functions without jumps, since a jump gives no hint about which way to move. ReLU works well because it has only a corner.¦huấn luyện cần những hàm không có bước nhảy, vì bước nhảy không mách được nên đi hướng nào. ReLU dùng tốt vì nó chỉ có một góc gãy.',
  }),
  viet({
    ten: 'Watching the lock gate from both sides¦Nhìn cửa âu thuyền từ hai phía',
    mo: 'A canal lock lets boats move between two water levels. The control program has a formula for the water level at each position, and at the gate the formula may jump or may even fail with a division by zero. You want to know what the level tends to on each side.\nIn mathematics you would come closer and closer to the gate: 0.1, 0.01, 0.001 and so on, without end. The number that the values settle on is the limit.\nA program cannot walk without end. So you make a quick test with a single tiny step, h = 0.000001. Such a test is a good hint, not a proof: what happens even closer to the gate, it does not see. For the formulas in this exercise the hint is reliable. They may jump at the gate, but near it they never shoot up towards infinity.¦Âu thuyền giúp tàu đi giữa hai mực nước. Chương trình điều khiển có công thức tính mực nước tại từng vị trí, và ngay ở cửa âu thì công thức có thể nhảy bậc, thậm chí hỏng vì chia cho 0. Bạn muốn biết mỗi bên mực nước tiến về đâu.\nTrong toán, bạn tiến về phía cửa gần mãi, gần mãi: 0,1, rồi 0,01, rồi 0,001 và cứ thế, không dừng. Con số mà các giá trị đứng lại ở đó là giới hạn.\nChương trình thì không thể đi mãi. Vì vậy bạn thử nhanh bằng đúng một bước thật nhỏ, h = 0.000001. Phép thử này là một gợi ý tốt, chưa phải chứng minh: chuyện xảy ra ở gần cửa hơn nữa thì nó không thấy. Với các công thức trong đề này, gợi ý ấy đáng tin. Chúng có thể nhảy bậc ở cửa, nhưng ở gần đó không bao giờ vọt lên vô cực.',
    spec: ['`f` is a function of one number. It works everywhere near `a`, but calling f(a) itself may raise an error, so never call it.¦`f` là hàm của một con số. Ở quanh `a` nó đều chạy được, nhưng gọi đúng f(a) thì có thể báo lỗi, nên bạn đừng gọi.',
      'left is f(a - h) and right is f(a + h) with h = 0.000001, both rounded to 3 decimals with `round(value, 3)`.¦left là f(a - h), right là f(a + h) với h = 0.000001, cả hai làm tròn 3 chữ số bằng `round(value, 3)`.',
      'Return `(left, right, limit)`. `limit` is `left` when the two rounded numbers are equal. When they differ, the two sides tend to different values: in this exercise we then say that there is no limit at a, and `limit` is `None`.¦Bạn trả `(left, right, limit)`. `limit` bằng `left` khi hai số đã làm tròn bằng nhau. Khi chúng khác nhau, hai bên tiến về hai giá trị khác nhau: trong đề này ta coi là không có giới hạn tại a, và `limit` là `None`.',
      'By hand: f(x) = (x² - 4) / (x - 2) breaks at 2, but near 2 it behaves like x + 2, so the limit is 4.¦Tính tay: f(x) = (x² - 4) / (x - 2) hỏng tại 2, nhưng ở gần 2 nó cư xử như x + 2, nên giới hạn là 4.'],
    ham: 'gate_limit(f, a)', de: true,
    giai: `
h = 0.000001
left = round(f(a - h), 3)
right = round(f(a + h), 3)
limit = left if left == right else None
return left, right, limit`,
    ca: [['lambda x: (x*x - 4) / (x - 2), 2', '(4.0, 4.0, 4.0)', 'f(2) itself would divide by 0.¦Gọi thẳng f(2) là chia cho 0.'], ['lambda x: 1.5 if x < 7 else 4.0, 7', '(1.5, 4.0, None)'], ['lambda x: abs(x - 3) + 2.0, 3', '(2.0, 2.0, 2.0)', 'A corner is not a jump.¦Góc gãy khác với bước nhảy.'], ['lambda x: x / abs(x) + 5, 0', '(4.0, 6.0, None)']],
    sai: [['Do not call f at the point itself.¦Bạn đừng gọi f ở đúng điểm đó.', 'right = round(f(a + h), 3)', 'right = round(f(a), 3)'],
      ['Different sides mean that there is no limit, not the average.¦Hai bên khác nhau nghĩa là không có giới hạn, đừng lấy trung bình.', 'else None', 'else (left + right) / 2'],
      ['Go close to a. A step of 0.1 is too far.¦Bạn phải đi sát vào a. Bước 0,1 còn quá xa.', 'h = 0.000001', 'h = 0.1']],
    khac: `
sides = []
for sign in (-1, 1):
    sides.append(round(f(a + sign * 1e-6), 3))
if sides[0] != sides[1]:
    return sides[0], sides[1], None
return (*sides, sides[0])`,
    goiY: 'Print f(a - h) for h = 0.1, 0.01 and 0.001 and watch the numbers settle.¦Bạn in f(a - h) với h = 0,1, 0,01 và 0,001 rồi xem các con số đứng lại ở đâu.',
    gt: 'A limit does not ask what happens at the point, only what happens on the way to it. That is why (x² - 4) / (x - 2) can have the limit 4 at 2 although it has no value there. Rounding to 3 decimals hides the tiny rest of the last step.¦Giới hạn không hỏi chuyện gì xảy ra ở đúng điểm đó, chỉ hỏi chuyện gì xảy ra trên đường đi tới. Vì vậy (x² - 4) / (x - 2) có giới hạn 4 tại 2 dù ở đó nó không có giá trị. Làm tròn 3 chữ số che đi phần lẻ rất nhỏ của bước cuối.',
    mau: 'a slope is defined as such a limit: a small change divided by a small step, which would be 0 / 0 at the point itself. You need this in the very next exercise.¦độ dốc được định nghĩa bằng chính một giới hạn như vậy: thay đổi nhỏ chia cho bước nhỏ, mà ngay tại điểm thì sẽ là 0 / 0. Ở đề kế tiếp bạn cần tới nó.',
  }),
  viet({
    ten: 'Fragile yes or no at the clinic¦Chữ "có" mong manh ở phòng khám mắt',
    mo: `An eye clinic uses a model that gives each photo a probability. From the threshold on, the letter says "please come in"; below it, the letter says "all fine". The probability moves smoothly, the letter jumps. A photo at 0.4999 and one at 0.5001 are almost the same, yet the two people read opposite letters.
The doctor wants a list of the fragile cases: those where a tiny wobble of the probability could flip the letter.¦Một phòng khám mắt dùng mô hình cho mỗi tấm ảnh một xác suất. Từ ngưỡng trở lên thì thư ghi "mời đến khám", dưới ngưỡng thì thư ghi "bình thường". Xác suất thay đổi êm, còn lá thư thì nhảy bậc. Ảnh 0,4999 và ảnh 0,5001 gần như giống nhau, vậy mà hai người nhận hai lá thư trái ngược.
Bác sĩ cần danh sách những ca mong manh: chỉ cần xác suất rung nhẹ là lá thư đổi nội dung.`,
    spec: ['`probs` is a list of numbers from 0 to 1, `limit` is the threshold, `wobble` is a positive number.¦`probs` là danh sách số từ 0 tới 1, `limit` là ngưỡng, `wobble` là một số dương.',
      "The letter for p is `'come'` when p ≥ limit, otherwise `'fine'`.¦Lá thư ứng với p là `'come'` khi p ≥ limit, còn lại là `'fine'`.",
      'A case is fragile when the letters for p - wobble and for p + wobble are different. The tests keep p - wobble and p + wobble away from the threshold itself.¦Một ca là mong manh khi lá thư ứng với p - wobble và lá thư ứng với p + wobble khác nhau. Trong bộ chấm, p - wobble và p + wobble không bao giờ nằm đúng ngay ngưỡng.',
      'Return `(letters, fragile)`: the letters for all p in order, and the positions of the fragile cases, counted from 0.¦Bạn trả `(letters, fragile)`: các lá thư cho mọi p theo thứ tự, và vị trí của những ca mong manh, đếm từ 0.'],
    ham: 'fragile_letters(probs, limit, wobble)',
    giai: `
def letter(p):
    return 'come' if p >= limit else 'fine'
letters = [letter(p) for p in probs]
fragile = [i for i, p in enumerate(probs) if letter(p - wobble) != letter(p + wobble)]
return letters, fragile`,
    ca: [['[0.1, 0.49, 0.5, 0.52, 0.9], 0.5, 0.015', "(['fine', 'fine', 'come', 'come', 'come'], [1, 2])", '0.5 itself already gets the letter "come".¦Đúng 0,5 thì đã nhận thư "come".'], ['[0.28, 0.31, 0.36], 0.3, 0.05', "(['fine', 'come', 'come'], [0, 1])", 'The threshold is 0.3 here, not 0.5.¦Ở đây ngưỡng là 0,3 chứ không phải 0,5.'], ['[0.2, 0.8], 0.5, 0.1', "(['fine', 'come'], [])"], ['[], 0.5, 0.1', '([], [])']],
    sai: [['At the threshold itself the letter is "come".¦Đúng ngay ngưỡng thì thư là "come".', 'p >= limit', 'p > limit'],
      ['The threshold is given. It is not always 0.5.¦Ngưỡng được cho sẵn, không phải lúc nào cũng là 0,5.', "'come' if p >= limit", "'come' if p >= 0.5"],
      ['Look to both sides, not only upwards.¦Bạn nhìn cả hai phía, đừng chỉ nhìn lên.', 'letter(p - wobble) != letter(p + wobble)', 'letter(p) != letter(p + wobble)']],
    khac: `
letters, fragile = [], []
for i, p in enumerate(probs):
    letters.append(['fine', 'come'][p >= limit])
    if abs(p - limit) < wobble:
        fragile.append(i)
return letters, fragile`,
    goiY: 'Write a small helper that turns one probability into a letter, then call it three times.¦Bạn viết một hàm nhỏ đổi một xác suất thành lá thư rồi gọi nó ba lần.',
    gt: 'The probability is continuous, the decision is a step. All fragile cases sit within one wobble of the step. Nothing is wrong with the model there; the jump comes from our rule.¦Xác suất thì liên tục, còn quyết định là một bậc thang. Mọi ca mong manh đều nằm cách bậc thang chưa tới một wobble. Ở đó mô hình không sai gì; bước nhảy là do luật của chúng ta.',
    mau: 'people send such cases to a human instead of trusting the letter. For the same reason models are trained on the smooth probability and never on the final yes or no.¦người ta chuyển những ca này cho con người xem thay vì tin lá thư. Cũng vì lý do đó, mô hình được huấn luyện trên xác suất vốn thay đổi êm, còn chữ có hay không thì để dành cho bước cuối.',
  }));
