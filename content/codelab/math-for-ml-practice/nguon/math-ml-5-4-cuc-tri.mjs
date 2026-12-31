import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-5-4-cuc-tri',
  doc({
    ten: 'Flat spots on a skate track¦Những chỗ phẳng trên đường trượt ván',
    mo: `Where a curve is flat, its slope f'(x) is 0. That can be the bottom of a bowl, the top of a hill or just a flat step on the way down. The second derivative f''(x), "how the slope changes", tells the first two apart: positive means bowl, negative means hill. When it is 0 you know nothing yet.
A bowl everywhere is called convex. Test it with a string between two points of the curve: the string never runs below the curve.¦Chỗ nào đường cong nằm phẳng thì độ dốc f'(x) bằng 0. Đó có thể là đáy lòng chảo, đỉnh đồi, hoặc chỉ là một bậc phẳng trên đường đi xuống. Đạo hàm bậc hai f''(x), tức "độ dốc đang đổi ra sao", phân biệt hai loại đầu: dương là lòng chảo, âm là đỉnh đồi. Nếu nó bằng 0 thì bạn chưa biết gì.
Hàm mà chỗ nào cũng là lòng chảo gọi là hàm lồi. Muốn thử, bạn căng một sợi dây giữa hai điểm của đường cong: sợi dây không bao giờ chạy dưới đường cong.`,
    setup: `
def kind(slope, bend):
    if slope != 0:
        return 'keep moving'
    if bend > 0:
        return 'bowl'
    if bend < 0:
        return 'hill'
    return 'unsure'

# f(x) = x**3 - 3*x   slope: 3*x**2 - 3   bend: 6*x
def look(x):
    return kind(3*x**2 - 3, 6*x)`,
    hoi: ['look(1)', 'look(-1)', 'kind(3 * 0**2, 6 * 0)'],
    dap: ["'bowl'", "'hill'", "'unsure'"],
    sai: [['The slope is 0 and the bend is 6, which is positive.¦Độ dốc bằng 0 và độ cong là 6, số dương.', 0, "'hill'"],
      ['At -1 the bend is -6.¦Tại -1 độ cong là -6.', 1, "'bowl'"],
      ['This is x³ at 0: flat, yet neither a bowl nor a hill.¦Đây là x³ tại 0: phẳng mà không phải lòng chảo, cũng không phải đỉnh đồi.', 2, "'bowl'"]],
    goiY: 'Put the number into both formulas and then follow the function from top to bottom.¦Bạn thay số vào cả hai công thức rồi đi theo hàm từ trên xuống.',
    gt: 'x³ - 3x has a bowl at 1 and a hill at -1. The plain x³ is flat at 0 but goes up on both sides of it, so "slope is 0" alone does not promise a minimum.¦x³ - 3x có lòng chảo tại 1 và đỉnh đồi tại -1. Riêng x³ thì phẳng tại 0 nhưng đi lên ở cả hai bên, nên chỉ biết "độ dốc bằng 0" thì chưa chắc đã là cực tiểu.',
    mau: 'training stops where the slope is almost 0. Linear regression has a convex loss, so that place is the best one. The loss of a network is not convex, so it may only be a flat step.¦huấn luyện dừng ở nơi độ dốc gần bằng 0. Hồi quy tuyến tính có mất mát lồi nên chỗ đó là tốt nhất. Mất mát của mạng nơ-ron thì không lồi, nên có khi đó chỉ là một bậc phẳng.',
  }),
  viet({
    ten: 'Guessing the lake level for tomorrow¦Đoán mực nước hồ ngày mai',
    mo: `The keeper of a mountain lake knows today's level, how fast it rises, and how this speed itself is changing. With these three numbers he can guess the level a few days ahead. This is a Taylor approximation: near a point, replace a complicated curve by a simple one.
First order uses the speed only: \`f + f'·d\`. Second order adds the bend: \`f + f'·d + f''·d²/2\`. Here d is the number of days ahead.¦Người trông hồ trên núi biết mực nước hôm nay, nước đang dâng nhanh cỡ nào, và chính tốc độ đó đang đổi ra sao. Có ba con số ấy, ông đoán được mực nước vài ngày tới. Đây là xấp xỉ Taylor: ở gần một điểm, thay đường cong phức tạp bằng một đường đơn giản.
Bậc một chỉ dùng tốc độ: \`f + f'·d\`. Bậc hai thêm độ cong: \`f + f'·d + f''·d²/2\`. Ở đây d là số ngày tính từ hôm nay.`,
    spec: ["`level`, `speed`, `bend` are the values f, f', f'' today. `d` is the number of days ahead, `real` the level that was measured that day. All are numbers.¦`level`, `speed`, `bend` là các giá trị f, f', f'' của hôm nay. `d` là số ngày tính tới, `real` là mực nước đo được vào ngày đó. Tất cả đều là số.",
      'Return `(first, second, closer)`: both guesses as floats, and which one is closer to `real`, as the int 1 or 2. On a tie return 1, the simpler one.¦Bạn trả `(first, second, closer)`: hai con số đoán kiểu số thực, và số nguyên 1 hoặc 2 cho biết bậc nào gần `real` hơn. Bằng nhau thì trả 1, tức cách đơn giản hơn.',
      'By hand: level 10, speed 2, bend 1, d = 2: first 14, second 10 + 4 + 2 = 16.¦Tính tay: mực nước 10, tốc độ 2, độ cong 1, d = 2: bậc một 14, bậc hai 10 + 4 + 2 = 16.'],
    ham: 'guess_level(level, speed, bend, d, real)', de: true,
    giai: `
first = float(level + speed * d)
second = float(first + bend * d**2 / 2)
closer = 1 if abs(first - real) <= abs(second - real) else 2
return first, second, closer`,
    ca: [['10, 2, 1, 2, 16.5', '(14.0, 16.0, 2)'], ['1, 1, 1, 1, 2.718', '(2.0, 2.5, 2)', 'This is e^x around 0: all three numbers are 1 there.¦Đây là e^x quanh số 0: ở đó cả ba con số đều bằng 1.'], ['8, 0, -4, 3, 7', '(8.0, -10.0, 1)', 'Far away the second order can be worse than the first.¦Đi xa quá thì bậc hai có thể tệ hơn cả bậc một.'], ['5, 3, 0, 4, 20', '(17.0, 17.0, 1)', 'No bend: both guesses agree.¦Không cong thì hai con số đoán như nhau.'], ['10, 2, 2, -1, 9', '(8.0, 9.0, 2)', 'd = -1 looks back at yesterday.¦d = -1 là nhìn lại hôm qua.']],
    sai: [['The bend term is divided by 2.¦Phần độ cong phải chia cho 2.', 'bend * d**2 / 2', 'bend * d**2'],
      ['Square the days, not the bend.¦Bạn bình phương số ngày, đừng bình phương độ cong.', 'bend * d**2 / 2', 'bend**2 * d / 2'],
      ['On a tie the first order wins.¦Bằng nhau thì bậc một thắng.', 'abs(first - real) <= abs(second - real)', 'abs(first - real) < abs(second - real)']],
    khac: `
terms = [level, speed * d, 0.5 * bend * d * d]
first, second = float(sum(terms[:2])), float(sum(terms))
misses = [abs(real - first), abs(real - second)]
return first, second, misses.index(min(misses)) + 1`,
    goiY: 'The second guess is the first guess plus one more term.¦Con số đoán thứ hai bằng con số thứ nhất cộng thêm một phần.',
    gt: 'For e^x the guesses at 1 are 2 and 2.5, on the way to 2.718. The third call shows the price: with d = 3 the squared term runs away. A Taylor guess is a local tool and fails when you step too far.¦Với e^x, hai con số đoán tại 1 là 2 và 2,5, đang tiến dần tới 2,718. Lời gọi thứ ba cho thấy mặt trái: với d = 3 thì phần bình phương chạy xa mất. Xấp xỉ Taylor chỉ dùng ở gần, bước quá xa là hỏng.',
    mau: 'gradient descent trusts the first order and therefore takes small steps. XGBoost uses the second order as well, that is why it asks for both gradient and hessian.¦gradient descent tin vào bậc một nên phải bước nhỏ. XGBoost dùng cả bậc hai, vì vậy nó đòi cả gradient lẫn hessian.',
  }),
  viet({
    ten: 'How many lanterns for the night fair?¦Làm mấy chiếc đèn cho đêm hội?',
    mo: `A lantern maker knows that his loss for x lanterns follows \`a·x² + b·x + c\` with a > 0, a bowl. The slope is \`2a·x + b\`, so the bottom lies at \`x = -b / (2a)\`. Done? Not yet. He can make only whole lanterns, and his table has room for a limited number.
Where the bottom lies outside the allowed range, the best place is at the edge. Where it is not a whole number, a neighbour wins.¦Người làm đèn lồng biết khoản lỗ khi làm x chiếc đi theo \`a·x² + b·x + c\` với a > 0, tức hình lòng chảo. Độ dốc là \`2a·x + b\`, nên đáy nằm ở \`x = -b / (2a)\`. Xong chưa? Chưa đâu. Ông chỉ làm được số đèn nguyên, và bàn chỉ bày được một số lượng nhất định.
Đáy nằm ngoài khoảng cho phép thì chỗ tốt nhất là ở mép. Đáy không phải số nguyên thì một trong hai số bên cạnh thắng.`,
    spec: ['`a`, `b`, `c` are ints with a > 0. `low` and `high` are ints with low ≤ high.¦`a`, `b`, `c` là số nguyên với a > 0. `low` và `high` là số nguyên, low ≤ high.',
      'x must be an int with low ≤ x ≤ high. Find the x with the smallest loss a·x² + b·x + c. When two values of x give the same smallest loss, take the smaller x.¦x phải là số nguyên thoả low ≤ x ≤ high. Bạn tìm x cho khoản lỗ a·x² + b·x + c nhỏ nhất. Nếu hai giá trị x cùng cho mức nhỏ nhất thì lấy x nhỏ hơn.',
      "Return `(x, loss, place)`, x and loss as ints. `place` is `'inside'` when low < -b/(2a) < high, otherwise `'edge'`.¦Bạn trả `(x, loss, place)`, x và loss là số nguyên. `place` là `'inside'` khi low < -b/(2a) < high, còn lại là `'edge'`.",
      'The range can hold a thousand million numbers, so do not try them all. Two or three candidates are enough.¦Khoảng này có thể chứa cả tỉ con số nên bạn đừng thử hết. Hai ba ứng viên là đủ.'],
    ham: 'best_count(a, b, c, low, high)',
    giai: `
import math
bottom = -b / (2 * a)
def loss(x):
    return a * x * x + b * x + c
candidates = []
for x in (math.floor(bottom), math.ceil(bottom)):
    candidates.append(min(max(x, low), high))
best = min(candidates, key=lambda x: (loss(x), x))
return best, loss(best), 'inside' if low < bottom < high else 'edge'`,
    ca: [['1, -8, 20, 0, 10', "(4, 4, 'inside')"], ['1, -8, 20, 6, 10', "(6, 8, 'edge')", 'The bottom at 4 is not allowed.¦Đáy ở 4 thì không được phép.'], ['2, -7, 0, 0, 5', "(2, -6, 'inside')", 'The bottom is 1.75. Compare 1 and 2.¦Đáy ở 1,75. Bạn so 1 với 2.'], ['1, -5, 0, 0, 9', "(2, -6, 'inside')", '2 and 3 give the same loss.¦2 và 3 cho cùng một khoản lỗ.'], ['3, 6, 1, 0, 4', "(0, 1, 'edge')"], ['1, -1000000000, 0, 0, 1000000000', "(500000000, -250000000000000000, 'inside')", 'Do not walk through the whole range.¦Bạn đừng đi hết cả khoảng.'], ['4, -11, 0, 0, 3', "(1, -7, 'inside')", 'The bottom is 1.375, so 1 is better than 2.¦Đáy ở 1,375 nên 1 tốt hơn 2.']],
    sai: [['Respect the allowed range.¦Bạn phải ở trong khoảng cho phép.', 'min(max(x, low), high)', 'x'],
      ['Check both neighbours of the bottom, not only the lower one.¦Bạn xét cả hai số bên cạnh đáy, đừng chỉ xét số dưới.', '(math.floor(bottom), math.ceil(bottom))', '(math.floor(bottom),)'],
      ['The bottom is at -b / (2a).¦Đáy nằm ở -b / (2a).', '-b / (2 * a)', '-b / a'],
      ['On a tie take the smaller x.¦Bằng nhau thì lấy x nhỏ hơn.', '(loss(x), x)', '(loss(x), -x)']],
    khac: `
f = lambda x: (a * x + b) * x + c
near = -b // (2 * a)
x = max(low, min(high, near))
if x + 1 <= high and f(x + 1) < f(x):
    x += 1
inside = 2 * a * low < -b < 2 * a * high
return x, f(x), ['edge', 'inside'][inside]`,
    goiY: 'Find the bottom, take the whole numbers next to it, then push them into the range.¦Bạn tìm đáy, lấy các số nguyên sát nó, rồi ép chúng vào trong khoảng.',
    gt: 'Because the curve is a single bowl, values only get worse as you walk away from the bottom. So the best allowed number is the one nearest to it. Setting the slope to 0 finds the bottom, the edges and whole numbers still need their own check.¦Vì đường cong chỉ có một lòng chảo nên càng rời xa đáy thì giá trị càng tệ. Vậy số tốt nhất trong khoảng cho phép là số gần đáy nhất. Cho độ dốc bằng 0 thì tìm ra đáy, còn mép và số nguyên vẫn phải xét riêng.',
    mau: 'many choices around a model are whole numbers with limits: trees, layers, batch size. Their curve is not known, so people try values, but the best one sitting at the edge still means: widen the range.¦nhiều lựa chọn quanh mô hình là số nguyên có giới hạn: số cây, số tầng, cỡ lô. Đường cong của chúng thì không biết trước nên người ta phải thử, nhưng hễ giá trị tốt nhất nằm ở mép thì vẫn nên nới khoảng ra.',
  }));
