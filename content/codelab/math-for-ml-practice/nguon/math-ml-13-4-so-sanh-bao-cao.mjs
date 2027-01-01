import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-13-4-so-sanh-bao-cao',
  doc({
    ten: 'The smoke detector gets an update¦Máy báo khói được cập nhật',
    mo: 'A smoke detector is rewritten in a faster language. For the same three kitchens the old and the new version give almost the same chances of fire. The engineer says: "The largest difference is only 0.125."\nThat is only half of the story. The bell rings from 0.5 on. A small difference far away from 0.5 changes nothing. The same difference close to 0.5 turns silence into ringing.¦Máy báo khói được viết lại bằng ngôn ngữ nhanh hơn. Với cùng ba căn bếp, bản cũ và bản mới đưa ra khả năng cháy gần như nhau. Kỹ sư nói: "Chênh lệch lớn nhất chỉ có 0,125."\nĐó mới là một nửa câu chuyện. Chuông reo từ 0,5 trở lên. Chênh lệch nhỏ ở xa 0,5 thì không đổi gì. Cũng chênh lệch ấy mà ở sát 0,5 thì biến im lặng thành tiếng chuông.',
    setup: 'old = [0.125, 0.375, 0.875]\nnew = [0.25, 0.5, 0.875]\n\ngaps = [abs(a - b) for a, b in zip(old, new)]\nrings_old = [p >= 0.5 for p in old]\nrings_new = [p >= 0.5 for p in new]',
    hoi: ['max(gaps)', 'rings_old', 'sum(a != b for a, b in zip(rings_old, rings_new))'], dap: ['0.125', '[False, False, True]', '1'],
    sai: [['0.25 - 0.125, 0.5 - 0.375 and 0.¦0,25 - 0,125; 0,5 - 0,375 và 0.', 0, '0.25'], ['Only 0.875 reaches 0.5.¦Chỉ 0,875 chạm tới 0,5.', 1, '[False, True, True]'], ['Only the second kitchen changes: 0.375 was silent, 0.5 rings.¦Chỉ căn bếp thứ hai thay đổi: 0,375 thì im, 0,5 thì reo.', 2, '2']],
    goiY: 'Two kitchens have the same gap. Which of them lies near 0.5?¦Có hai căn bếp chênh như nhau. Căn nào nằm gần 0,5?',
    gt: 'Kitchens one and two differ by the same 0.125, but only the second gets a new decision. So report both: the largest difference and the number of changed decisions.¦Bếp một và bếp hai cùng chênh 0,125, nhưng chỉ bếp hai có quyết định mới. Vì vậy bạn báo cáo cả hai: chênh lệch lớn nhất và số quyết định bị đổi.',
    mau: 'after every conversion of a model (other library, fewer bits, other chip) this comparison comes first, before anybody talks about speed.¦sau mỗi lần chuyển đổi mô hình (thư viện khác, ít bit hơn, chip khác), phép so sánh này làm trước tiên, rồi mới bàn tới tốc độ.',
  }),
  viet({
    ten: 'Two umpires, one line¦Hai trọng tài, một vạch',
    mo: 'At a tennis tournament two electronic umpires judge the same balls. Each gives a chance that the ball was out. From the cutoff on, "out" is called. The organisers want to know whether the new umpire may replace the old one: how far apart are the two at most, and on which balls would the call change?¦Ở giải quần vợt, hai trọng tài điện tử chấm cùng những đường bóng. Mỗi máy cho biết khả năng bóng ra ngoài. Từ ngưỡng trở lên thì hô "out". Ban tổ chức muốn biết máy mới có thay được máy cũ không: hai máy lệch nhau nhiều nhất bao nhiêu, và ở những đường bóng nào thì tiếng hô thay đổi?',
    spec: ['`old` and `new` are non-empty lists of the same length with chances from 0 to 1. `cutoff` is a number; "out" is called when chance ≥ cutoff.¦`old` và `new` là hai danh sách không rỗng, dài bằng nhau, gồm khả năng từ 0 tới 1. `cutoff` là một số; hô "out" khi khả năng ≥ cutoff.',
      '`largest` is the largest |old - new|, a float. `changed` is the list of positions, counted from 0, at which exactly one of the two umpires calls "out".¦`largest` là |old - new| lớn nhất, kiểu số thực. `changed` là danh sách vị trí, đếm từ 0, mà đúng một trong hai trọng tài hô "out".',
      'Return `(largest, changed)`. By hand: old [0.6, 0.4], new [0.52, 0.5], cutoff 0.5: the gaps are 0.08 and 0.1, and only ball 1 gets a new call.¦Bạn trả `(largest, changed)`. Tính tay: old [0.6, 0.4], new [0.52, 0.5], cutoff 0.5: chênh lệch là 0,08 và 0,1, và chỉ bóng 1 có tiếng hô mới.'],
    ham: 'compare_umpires(old, new, cutoff)', de: true,
    giai: `
largest = max(abs(a - b) for a, b in zip(old, new))
changed = [i for i, (a, b) in enumerate(zip(old, new)) if (a >= cutoff) != (b >= cutoff)]
return float(largest), changed`,
    ca: [['[0.6, 0.4], [0.52, 0.5], 0.5', '~(0.1, [1])'], ['[0.6, 0.4, 0.7, 0.05], [0.52, 0.5, 0.69, 0.3], 0.5', '~(0.25, [1])', 'The largest gap belongs to a ball with an unchanged call.¦Chênh lệch lớn nhất nằm ở đường bóng có tiếng hô không đổi.'], ['[0.496, 0.2, 0.51], [0.504, 0.21, 0.499], 0.5', '~(0.011, [0, 2])', 'Tiny gaps, two new calls.¦Chênh lệch bé tí mà có hai tiếng hô mới.'], ['[0.8, 0.74], [0.75, 0.7], 0.75', '~(0.05, [])', 'Exactly at the cutoff still counts as "out".¦Đúng bằng ngưỡng vẫn là "out".'], ['[0.1, 0.9], [0.1, 0.9], 0.5', '(0.0, [])']],
    sai: [['Use the size of the gap, without the sign.¦Bạn dùng độ lớn của chênh lệch, bỏ dấu.', 'max(abs(a - b) for', 'max(a - b for'],
      ['A large gap is not the same as a new call.¦Chênh lệch lớn không đồng nghĩa với tiếng hô mới.', 'if (a >= cutoff) != (b >= cutoff)]', 'if abs(a - b) >= 0.05]'],
      ['The cutoff itself counts as "out".¦Đúng bằng ngưỡng tính là "out".', '(a >= cutoff) != (b >= cutoff)', '(a > cutoff) != (b > cutoff)']],
    khac: `
largest, changed = 0.0, []
for i in range(len(old)):
    low, high = sorted((old[i], new[i]))
    largest = max(largest, high - low)
    if low < cutoff <= high:  # the cutoff lies between the two
        changed.append(i)
return largest, changed`,
    goiY: 'Make two lists of True and False first and compare them position by position.¦Bạn lập hai danh sách True và False trước rồi so từng vị trí.',
    gt: 'A call changes exactly when the cutoff lies between the two chances. So the balls near the cutoff deserve a look by a human being, no matter how good the average is.¦Tiếng hô thay đổi đúng khi ngưỡng nằm giữa hai khả năng. Vì vậy những đường bóng sát ngưỡng đáng được con người xem lại, dù trung bình có đẹp tới đâu.',
    mau: 'teams keep such a list of borderline cases and run every new version of the model against it before it goes live.¦các nhóm giữ một danh sách ca sát ngưỡng như vậy và chạy mọi phiên bản mới của mô hình qua đó trước khi đưa vào dùng.',
  }),
  viet({
    ten: 'The water meter that fell asleep¦Đồng hồ nước ngủ quên',
    mo: 'The water meter of a swimming pool sends one reading per hour. A living meter wobbles a little. If it sends exactly the same number again and again, it has probably fallen asleep, and nobody would notice: the number itself looks perfectly normal.\nThe rule: count how many identical readings stand in a row. From the n-th one on, warn. The ones before it get no warning, not even afterwards: when they arrived, nobody could know how long the row would become.¦Đồng hồ nước của hồ bơi gửi mỗi giờ một số đo. Đồng hồ còn sống thì số nhúc nhích chút ít. Nếu nó cứ gửi đúng một con số lặp đi lặp lại thì chắc là đã ngủ quên, mà chẳng ai để ý: bản thân con số trông hoàn toàn bình thường.\nQuy tắc: đếm xem có bao nhiêu số đo giống hệt nhau đứng liền nhau. Từ số thứ n trở đi thì cảnh báo. Những số đứng trước nó không bị cảnh báo, kể cả về sau: lúc chúng tới, chưa ai biết được chuỗi này sẽ dài bao nhiêu.',
    spec: ['`readings` is a list of numbers, perhaps empty. `None` stands for an hour without a reading. `n` is a whole number of 2 or more.¦`readings` là danh sách số, có thể rỗng. `None` là giờ không có số đo. `n` là số nguyên từ 2 trở lên.',
      'Warn at position i when readings[i] is at least the n-th identical number in an unbroken row. A `None` breaks the row, is never part of a row and never causes a warning.¦Cảnh báo ở vị trí i khi readings[i] ít nhất là con số giống nhau thứ n trong một chuỗi liền mạch. `None` cắt đứt chuỗi, không bao giờ thuộc về chuỗi và không bao giờ gây cảnh báo.',
      'Return the list of the positions with a warning, counted from 0.¦Bạn trả danh sách các vị trí có cảnh báo, đếm từ 0.',
      'By hand: [5, 7, 7, 7, 7] with n = 3. The third 7 stands at position 3, the fourth at 4, so the answer is [3, 4].¦Tính tay: [5, 7, 7, 7, 7] với n = 3. Số 7 thứ ba nằm ở vị trí 3, thứ tư ở vị trí 4, nên câu trả lời là [3, 4].'],
    ham: 'asleep(readings, n)',
    giai: `
warnings = []
run = 0
last = None
for i, r in enumerate(readings):
    if r is None:
        run = 0
    elif r == last:
        run += 1
    else:
        run = 1
    last = r
    if run >= n:
        warnings.append(i)
return warnings`,
    ca: [['[5, 7, 7, 7, 7], 3', '[3, 4]'], ['[2, 2, None, 2, 2, 2], 3', '[5]', 'The gap starts the count anew.¦Chỗ trống làm việc đếm bắt đầu lại.'], ['[4, 4, 5, 4, 4], 3', '[]', 'Four times 4, but never three in a row.¦Bốn lần số 4 nhưng không bao giờ ba lần liền.'], ['[None, None, None, None], 2', '[]'], ['[1, 1, 3, 3, 3], 2', '[1, 3, 4]'], ['[], 3', '[]']],
    sai: [['Do not warn for the first readings of the row afterwards.¦Bạn đừng cảnh báo ngược cho các lần đọc đầu của chuỗi.', '    if run >= n:\n        warnings.append(i)', '    if run == n:\n        warnings.extend(range(i - n + 1, i + 1))\n    elif run > n:\n        warnings.append(i)'],
      ['A gap breaks the row.¦Chỗ trống cắt đứt chuỗi.', '    if r is None:\n        run = 0\n    elif r == last:', '    if r is None:\n        continue\n    elif r == last:'],
      ['Missing readings are not identical numbers.¦Số đo bị thiếu không phải là những con số giống nhau.', '    if r is None:\n        run = 0\n    elif r == last:', '    if r == last:'],
      ['Keep warning while the row goes on.¦Bạn cảnh báo tiếp chừng nào chuỗi còn kéo dài.', 'if run >= n:', 'if run == n:']],
    khac: `
def stuck(i):
    window = readings[max(0, i - n + 1):i + 1]  # only the present and the past
    return len(window) == n and window[0] is not None and window.count(window[0]) == n
return [i for i in range(len(readings)) if stuck(i)]`,
    goiY: 'Carry one counter through the list: how long is the current row?¦Bạn mang theo một biến đếm dọc danh sách: chuỗi hiện tại dài bao nhiêu?',
    gt: 'A model that looks at each hour alone cannot see this fault, because every single number is fine. Only the history gives it away. And a warning in the past would make the report nicer than reality.¦Mô hình chỉ nhìn từng giờ riêng lẻ không thể thấy lỗi này, vì con số nào cũng ổn. Chỉ có lịch sử mới làm lộ ra. Còn cảnh báo ghi lùi về quá khứ sẽ khiến báo cáo đẹp hơn sự thật.',
    mau: 'simple rules like this often run next to the model. They are cheap, everybody understands them, and they catch what the model was never shown.¦những quy tắc đơn giản thế này thường chạy bên cạnh mô hình. Chúng rẻ, ai cũng hiểu, và bắt được thứ mô hình chưa từng được cho xem.',
  }),
  viet({
    ten: 'One night in the greenhouse control room¦Một đêm trong phòng điều khiển nhà kính', dai: true,
    mo: 'The last exercise of the course. A greenhouse for rare orchids sends a row of readings every hour, for example temperature and humidity. A trained model waits for them. All its settings are frozen: nothing is learned any more, not even an average.\nEvery hour you go through the steps of the whole course: standardise the row (chapter 13), form the weighted sum (chapter 2), turn it into a chance (chapter 10) and decide. A sensor that sends the same row again and again gets a decision of its own.¦Đề cuối của khoá học. Nhà kính trồng lan quý mỗi giờ gửi một hàng số đo, ví dụ nhiệt độ và độ ẩm. Một mô hình đã huấn luyện xong đang chờ. Mọi thiết lập của nó đã đóng băng: không học thêm gì nữa, kể cả một con số trung bình.\nMỗi giờ bạn đi qua các bước của cả khoá: chuẩn hoá hàng số đo (chương 13), tính tổng có trọng số (chương 2), đổi thành khả năng (chương 10) rồi quyết định. Cảm biến nào cứ gửi mãi một hàng y hệt thì có quyết định riêng.',
    spec: ['`rows` is a list of hours, perhaps empty; each hour is a list with one number per sensor. `mean`, `spread` (all above 0) and `w` have one number per sensor. `b` and `cutoff` are numbers.¦`rows` là danh sách các giờ, có thể rỗng; mỗi giờ là danh sách có mỗi cảm biến một số. `mean`, `spread` (đều lớn hơn 0) và `w` có mỗi cảm biến một số. `b` và `cutoff` là các con số.',
      'chance = 1 / (1 + e^(-s)) with s = b + Σ w × (reading - mean) / spread, added over all sensors. All s lie between -30 and 30.¦chance = 1 / (1 + e^(-s)) với s = b + Σ w × (số đo - mean) / spread, cộng qua mọi cảm biến. Mọi s nằm giữa -30 và 30.',
      "The decision is 'sensor' if this row is at least the third identical row in an unbroken series. Otherwise it is 'alarm' if chance ≥ cutoff, and 'ok' if not. Earlier decisions are never changed.¦Quyết định là 'sensor' nếu hàng này ít nhất là hàng giống hệt thứ ba trong một chuỗi liền mạch. Nếu không thì là 'alarm' khi chance ≥ cutoff, còn lại là 'ok'. Quyết định đã đưa ra không bao giờ sửa lại.",
      'Return a list of pairs `(decision, chance)`, one per hour. By hand: mean [60, 20], spread [10, 5], w [1, -2], b = -1. The row [80, 15] becomes [2, -1], s = -1 + 2 + 2 = 3, and the chance is about 0.9526.¦Bạn trả danh sách các cặp `(decision, chance)`, mỗi giờ một cặp. Tính tay: mean [60, 20], spread [10, 5], w [1, -2], b = -1. Hàng [80, 15] thành [2, -1], s = -1 + 2 + 2 = 3, và chance khoảng 0,9526.'],
    ham: 'night_shift(rows, mean, spread, w, b, cutoff)',
    giai: `
from math import exp
out = []
run = 0
for i, row in enumerate(rows):
    run = run + 1 if i > 0 and row == rows[i - 1] else 1
    s = b + sum(wj * (x - m) / d for wj, x, m, d in zip(w, row, mean, spread))
    chance = 1 / (1 + exp(-s))
    if run >= 3:
        decision = 'sensor'
    elif chance >= cutoff:
        decision = 'alarm'
    else:
        decision = 'ok'
    out.append((decision, chance))
return out`,
    ca: [['[[60, 20], [80, 20], [80, 20], [80, 20], [80, 15]], [60, 20], [10, 5], [1, -2], -1, 0.75', "~[('ok', 0.2689414214), ('ok', 0.7310585786), ('ok', 0.7310585786), ('sensor', 0.7310585786), ('alarm', 0.9525741268)]"], ['[[75, 22.5], [60, 15], [60, 15], [40, 20], [60, 15]], [60, 20], [10, 5], [1, -2], -1, 0.5', "~[('ok', 0.3775406688), ('alarm', 0.7310585786), ('alarm', 0.7310585786), ('ok', 0.0474258732), ('alarm', 0.7310585786)]", 'Another row in between starts the count anew.¦Có hàng khác chen giữa thì đếm lại từ đầu.'],
      ['[[61, 20], [61, 20], [61, 20], [61, 20]], [60, 20], [10, 5], [1, -2], -1, 0.75', "~[('ok', 0.2890504974), ('ok', 0.2890504974), ('sensor', 0.2890504974), ('sensor', 0.2890504974)]", 'The frozen means are 60 and 20, whatever the night brings.¦Trung bình đã đóng băng là 60 và 20, dù đêm đó có ra sao.'], ['[], [60, 20], [10, 5], [1, -2], -1, 0.75', '[]'],
      ['[[80, 15], [80, 15], [80, 15]], [60, 20], [10, 5], [1, -2], -1, 0.75', "~[('alarm', 0.9525741268), ('alarm', 0.9525741268), ('sensor', 0.9525741268)]", 'The rule for the sensor goes before the alarm.¦Quy tắc về cảm biến đi trước báo động.']],
    sai: [['Standardise with the frozen mean and spread.¦Bạn chuẩn hoá bằng mean và spread đã đóng băng.', '(x - m) / d', '(x - m)'],
      ['The sensor rule goes first.¦Quy tắc về cảm biến đi trước.', 'if run >= 3:', 'if run >= 3 and chance < cutoff:'],
      ['Only identical rows directly after each other count.¦Chỉ tính các hàng giống hệt đứng liền nhau.', 'run = run + 1 if i > 0 and row == rows[i - 1] else 1', 'run = rows[:i + 1].count(row)'],
      ['Do not forget the base level b.¦Bạn đừng quên mức nền b.', 's = b + sum(', 's = 0 * b + sum(']],
    khac: `
from math import tanh
def judge(i):
    s = b
    for j in range(len(w)):
        s += w[j] * (rows[i][j] - mean[j]) / spread[j]
    p = 0.5 + 0.5 * tanh(s / 2)
    if i >= 2 and rows[i - 2] == rows[i - 1] == rows[i]:
        return 'sensor', p
    return ('ok', 'alarm')[p >= cutoff], p
return [judge(i) for i in range(len(rows))]`,
    goiY: 'Get the chances right first, without any decision. Then add the rules one by one.¦Bạn làm đúng các chance trước, chưa cần quyết định. Sau đó thêm từng quy tắc.',
    tip: 'Compare your numbers with the hand calculation before you run all tests.¦Bạn so số của mình với phần tính tay trước khi chạy mọi ca.',
    gt: 'Lists, weighted sums, exponentials, averages, a clear rule: that is a complete model at work. Every formula of this course has turned into a few lines that you can read, test and explain.¦Danh sách, tổng có trọng số, hàm mũ, trung bình, một quy tắc rõ ràng: đó là một mô hình hoàn chỉnh đang làm việc. Mỗi công thức của khoá học đã thành vài dòng mã mà bạn đọc được, thử được và giải thích được.',
    mau: 'real systems look like this: a small calculation in the middle, frozen settings beside it, and simple rules around it that catch what the model cannot see.¦hệ thống thật trông đúng như vậy: ở giữa là một phép tính nhỏ, bên cạnh là các thiết lập đã đóng băng, xung quanh là những quy tắc đơn giản bắt lấy thứ mô hình không nhìn thấy.',
  }));
