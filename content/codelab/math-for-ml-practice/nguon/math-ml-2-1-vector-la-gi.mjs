import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-2-1-vector-la-gi',
  doc({
    ten: 'The robot that sweeps the stage¦Con robot quét sân khấu',
    mo: `A sweeping robot moves on a stage. Its place is a vector: a list of numbers whose order has a meaning, here metres to the right and metres to the back, both measured from the front left corner.
A move is a vector too. It says how far to go, not where you are. The move from \`start\` to \`end\` is "end minus start", position by position.¦Con robot quét dọn chạy trên sân khấu. Chỗ đứng của nó là một vector: một danh sách số mà thứ tự có ý nghĩa, ở đây là số mét sang phải rồi tới số mét lùi vào trong, tính từ góc trái phía trước.
Một lần di chuyển cũng là vector. Nó nói đi bao xa, chưa nói đang đứng đâu. Độ dời từ \`start\` tới \`end\` là "cuối trừ đầu", trừ từng vị trí một.`,
    setup: `
start = [6, 1]
end = [2, 4]

move = [e - s for s, e in zip(start, end)]
other = [m + s for s, m in zip([10, 0], move)]`,
    hoi: ['move', 'other', 'len(end)'],
    dap: ['[-4, 3]', '[6, 3]', '2'],
    sai: [['A move is end minus start.¦Độ dời là cuối trừ đầu.', 0, '[4, -3]'],
      ['The same move can start anywhere; here it starts at [10, 0].¦Cùng một độ dời bắt đầu ở đâu cũng được, lần này là từ [10, 0].', 1, '[2, 4]'],
      ['len counts how many numbers the vector has.¦len đếm vector có mấy con số.', 2, '5']],
    goiY: 'Work on the first numbers alone, then on the second numbers.¦Bạn tính riêng các số thứ nhất, rồi mới tới các số thứ hai.',
    gt: 'From 6 to 2 is -4 (to the left), from 1 to 4 is +3 (to the back). Another robot at [10, 0] making the same move ends at [6, 3]. The vector has 2 numbers, so people call it 2-dimensional.¦Từ 6 về 2 là -4 (sang trái), từ 1 lên 4 là +3 (lùi vào trong). Một robot khác đứng ở [10, 0] mà đi đúng độ dời đó thì tới [6, 3]. Vector có 2 con số nên người ta gọi nó là vector 2 chiều.',
    mau: 'a row of a data table is a place, and a training step is a move: new weights equal old weights plus a move. Both are plain lists of numbers.¦một dòng dữ liệu là một chỗ đứng, còn một bước huấn luyện là một độ dời: trọng số mới bằng trọng số cũ cộng với độ dời. Cả hai đều là danh sách số bình thường.',
  }),
  viet({
    ten: 'Following a sea turtle¦Theo dấu con rùa biển',
    mo: 'A small transmitter on a sea turtle sends its position every hour: kilometres to the east and kilometres to the north of the beach. The biologist wants the moves between two signals, and the one move that joins the first signal to the last. There is a nice fact to notice: add all the small moves and you get the big one.¦Máy phát nhỏ gắn trên mai rùa biển cứ mỗi giờ gửi vị trí một lần: số ki-lô-mét về phía đông và về phía bắc so với bãi biển. Chị nghiên cứu cần biết độ dời giữa hai lần gửi, và độ dời nối thẳng lần đầu với lần cuối. Có một điều hay để ý: cộng hết các độ dời nhỏ lại thì ra đúng độ dời lớn.',
    spec: ['`places` is a list of at least 1 position. Each position is a list of ints, and all have the same length.¦`places` là danh sách có ít nhất 1 vị trí. Mỗi vị trí là một danh sách số nguyên, dài bằng nhau.',
      'The move from place A to place B is B minus A, position by position.¦Độ dời từ chỗ A tới chỗ B là B trừ A, trừ từng vị trí một.',
      'Return `(moves, total)`. `moves` is the list of moves between neighbouring places, in order. `total` is the move from the first place to the last. Both use lists of ints.¦Bạn trả về `(moves, total)`. `moves` là danh sách độ dời giữa hai chỗ liền nhau, theo thứ tự. `total` là độ dời từ chỗ đầu tới chỗ cuối. Cả hai đều dùng danh sách số nguyên.',
      'With a single place, `moves` is `[]` and `total` is all zeros.¦Chỉ có một chỗ thì `moves` là `[]` và `total` gồm toàn số 0.'],
    ham: 'track_moves(places)', de: true,
    giai: `
def minus(b, a):
    return [y - x for x, y in zip(a, b)]
moves = [minus(b, a) for a, b in zip(places, places[1:])]
return moves, minus(places[-1], places[0])`,
    ca: [['[[0, 0], [3, 4], [5, 1]]', '([[3, 4], [2, -3]], [5, 1])'], ['[[2, 7], [2, 7], [0, 9]]', '([[0, 0], [-2, 2]], [-2, 2])', 'The first place is not the origin.¦Chỗ đầu tiên không nằm ở gốc toạ độ.'], ['[[4, 4, 1]]', '([], [0, 0, 0])', 'One place has no neighbour to move to.¦Chỉ có một chỗ thì chưa đi đâu cả.'], ['[[1, 0, 5], [0, 0, 8], [-3, 2, 8], [1, 1, 1]]', '([[-1, 0, 3], [-3, 2, 0], [4, -1, -7]], [0, 1, -4])', 'Vectors may have 3 numbers.¦Vector có thể có 3 con số.']],
    sai: [['A move is end minus start.¦Độ dời là cuối trừ đầu.', 'y - x for', 'x - y for'],
      ['The total is measured from the first place, not from the beach.¦Tổng tính từ chỗ đầu tiên, đừng tính từ bãi biển.', 'minus(places[-1], places[0])', 'places[-1]'],
      ['Compare each place with the one just before it.¦Bạn so mỗi chỗ với chỗ ngay trước nó.', 'for a, b in zip(places, places[1:])', 'for a, b in zip(places[:1] * len(places), places[1:])']],
    khac: `
moves = []
total = [0] * len(places[0])
for i in range(1, len(places)):
    step = []
    for j in range(len(places[i])):
        d = places[i][j] - places[i-1][j]
        step.append(d)
        total[j] += d
    moves.append(step)
return moves, total`,
    goiY: 'Write a tiny helper that subtracts two lists, then use it twice.¦Bạn viết một hàm con trừ hai danh sách rồi dùng nó hai lần.',
    gt: 'The turtle swam [3, 4], then [2, -3], and the sum is [5, 1], exactly the straight move. The path is longer than the straight move, but the vectors still add up.¦Rùa bơi [3, 4] rồi [2, -3], cộng lại được [5, 1], đúng bằng độ dời đi thẳng. Quãng đường thật thì dài hơn đường thẳng, còn các vector vẫn cộng khớp.',
    mau: 'training moves the weights thousands of times. Subtract the first weights from the last ones and you get the total move, which is all that a fine-tuning patch has to store.¦huấn luyện dời bộ trọng số hàng nghìn lần. Lấy trọng số cuối trừ trọng số đầu là có tổng độ dời, và một bản vá fine-tune chỉ cần lưu đúng phần đó.',
  }),
  viet({
    ten: 'Two keepers, one giraffe¦Hai người chăm, một con hươu cao cổ',
    mo: 'A zoo model expects every giraffe as a vector in a fixed order and in fixed units. One keeper writes the height in centimetres, another in metres, and each of them fills the form in a different order. Feed the numbers in as they come and the model sees a giraffe of 480 metres. You write the step that turns a form into the right vector.¦Mô hình của vườn thú cần mỗi con hươu cao cổ là một vector theo thứ tự cố định và đơn vị cố định. Người chăm này ghi chiều cao bằng xăng-ti-mét, người kia ghi bằng mét, mà mỗi người điền phiếu theo một thứ tự khác. Cứ thế đưa số vào thì mô hình thấy một con hươu cao 480 mét. Bạn viết bước đổi tờ phiếu thành vector đúng.',
    spec: ["`form` is a dict from a name to `(value, unit)`, for example `{'height': (480, 'cm')}`.¦`form` là dict từ tên tới cặp `(value, unit)`, ví dụ `{'height': (480, 'cm')}`.",
      '`order` is the list of names the model expects. The vector follows this order. Extra names in the form are ignored.¦`order` là danh sách các tên mà mô hình cần. Vector đi theo đúng thứ tự này. Tên thừa trong phiếu thì bỏ qua.',
      "Units: `'cm'` means divide by 100 to get metres, `'g'` means divide by 1000 to get kilograms, `'m'` and `'kg'` stay as they are. No other unit appears.¦Đơn vị: `'cm'` thì chia 100 để ra mét, `'g'` thì chia 1000 để ra ki-lô-gam, `'m'` và `'kg'` thì giữ nguyên. Không có đơn vị nào khác.",
      'Return the vector as a list of floats. If a name in `order` is missing from the form, return `None`.¦Bạn trả về vector dưới dạng danh sách số thực. Có tên trong `order` mà phiếu thiếu thì trả `None`.'],
    ham: 'to_vector(form, order)',
    giai: `
divide = {'cm': 100, 'g': 1000, 'm': 1, 'kg': 1}
vector = []
for name in order:
    if name not in form:
        return None
    value, unit = form[name]
    vector.append(value / divide[unit])
return vector`,
    ca: [["{'weight': (900, 'kg'), 'height': (480, 'cm')}, ['height', 'weight']", '[4.8, 900.0]', 'Follow the order of the model, not the order of the form.¦Bạn theo thứ tự của mô hình, đừng theo thứ tự của phiếu.'],
      ["{'height': (4.5, 'm'), 'food': (2500, 'g'), 'name': (7, 'm')}, ['food', 'height']", '[2.5, 4.5]', 'Names that the model does not ask for are left out.¦Tên mà mô hình không hỏi tới thì bỏ qua.'],
      ["{'height': (4, 'm')}, ['height', 'weight']", 'None', 'The weight is missing. A made-up 0 would be worse than no answer.¦Phiếu thiếu cân nặng. Bịa ra số 0 còn tệ hơn là không trả lời.'],
      ["{'a': (50, 'cm'), 'b': (250, 'g'), 'c': (3, 'kg')}, ['c', 'b', 'a']", '[3.0, 0.25, 0.5]']],
    sai: [['The order comes from the model, not from the form.¦Thứ tự là do mô hình quy định, tờ phiếu thì ai điền sao cũng được.', 'for name in order:', 'for name in sorted(order):'],
      ['A missing name must stop the work, not become 0.¦Thiếu tên thì phải dừng, đừng thay bằng 0.', 'return None', 'vector.append(0.0)\n        continue'],
      ['Convert the unit before you store the number.¦Bạn đổi đơn vị rồi mới cất con số.', 'value / divide[unit]', 'float(value)']],
    khac: `
if not set(order) <= set(form):
    return None
def base(value, unit):
    if unit == 'cm':
        return value / 100
    if unit == 'g':
        return value / 1000
    return float(value)
return [base(*form[name]) for name in order]`,
    goiY: 'Loop over the order list and look each name up in the form.¦Bạn lặp theo danh sách order rồi tra từng tên trong phiếu.',
    gt: 'A vector carries no labels: [4.8, 900.0] only means something because everybody agreed on the order and the units. The loop over `order` keeps that agreement for every form, whoever filled it.¦Vector không mang theo nhãn nào: [4.8, 900.0] chỉ có nghĩa vì mọi người đã thống nhất thứ tự và đơn vị. Vòng lặp theo `order` giữ đúng lời thống nhất đó với mọi tờ phiếu, ai điền cũng được.',
    mau: 'a saved model remembers only column numbers. Swapping two columns raises no error, it just gives wrong predictions, so this step is saved together with the model.¦mô hình đã lưu chỉ nhớ số thứ tự của cột. Đổi chỗ hai cột thì không có lỗi nào hiện ra, chỉ có dự báo sai, nên bước này phải được lưu chung với mô hình.',
  }));
