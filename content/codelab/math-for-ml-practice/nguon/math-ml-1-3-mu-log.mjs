import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-1-3-mu-log',
  doc({
    ten: 'Duckweed on the pond¦Bèo phủ mặt ao',
    mo: `Duckweed doubles every day. On day 0 it covers 1 leaf, on day n it covers \`2**n\` leaves. The logarithm asks the question backwards: how many doublings give 1024 leaves? That number is \`log2(1024)\`.
Two facts do most of the work later. The log of a product is the sum of the logs. The log of a number between 0 and 1 is negative.¦Bèo tấm mỗi ngày sinh gấp đôi. Ngày 0 có 1 lá, ngày n có \`2**n\` lá. Logarit hỏi ngược lại: phải gấp đôi mấy lần mới được 1024 lá? Con số đó là \`log2(1024)\`.
Về sau hai điều này làm gần hết việc. Log của một tích bằng tổng các log. Log của một số nằm giữa 0 và 1 là số âm.`,
    setup: `
from math import log2

days = log2(1024)
two_ponds = log2(8 * 32)     # one product
shrink = log2(0.25)`,
    hoi: ['days', 'two_ponds == log2(8) + log2(32)', 'shrink'],
    dap: ['10.0', 'True', '-2.0'],
    sai: [['Count how many times you double 1 to reach 1024.¦Bạn đếm xem phải gấp đôi số 1 mấy lần mới tới 1024.', 0, '512.0'],
      ['3 doublings and 5 doublings make 8.¦Gấp đôi 3 lần rồi thêm 5 lần nữa là 8 lần.', 1, 'False'],
      ['0.25 is 1 cut in half twice, so the count is negative.¦0,25 là số 1 bị chia đôi hai lần nên kết quả là số âm.', 2, '2.0']],
    goiY: 'Write 1024, 8, 32 and 0.25 as powers of 2.¦Bạn viết 1024, 8, 32 và 0,25 thành luỹ thừa của 2.',
    gt: '1024 is 2 multiplied by itself 10 times. 8 is 2³ and 32 is 2⁵, so 8 × 32 is 2⁸: the logs 3 and 5 add up to 8. 0.25 is 2⁻², so its log is -2.¦1024 là 2 nhân với chính nó 10 lần. 8 là 2³, 32 là 2⁵ nên 8 × 32 là 2⁸: hai log 3 và 5 cộng lại thành 8. 0,25 là 2⁻² nên log của nó là -2.',
    mau: 'a loss made of -log(p) relies on both facts. A small p gives a large loss, and the losses of many rows can simply be added.¦độ lệch kiểu -log(p) dựa vào cả hai điều này. p càng nhỏ thì độ lệch càng lớn, và độ lệch của nhiều dòng chỉ việc cộng lại.',
  }),
  viet({
    ten: 'Two thousand seconds of owl song¦Hai nghìn giây tiếng cú',
    mo: 'A recorder in the forest gives, for each second, the chance that its model assigned to what was really heard. Multiply all the chances and you get the likelihood of the night. With 2000 seconds the product becomes so small that Python stores 0.0, and every model looks equally bad. Adding logarithms avoids that. The average log-likelihood is \`(1/n) Σ log pᵢ\`: take the log of each chance, add them, divide by how many there are.¦Máy ghi âm trong rừng cho biết, ở mỗi giây, mô hình đã đặt bao nhiêu xác suất vào đúng thứ vừa nghe được. Nhân hết các xác suất thì ra likelihood của cả đêm. Với 2000 giây, tích nhỏ tới mức Python ghi thành 0.0, và mô hình nào trông cũng tệ như nhau. Cộng logarit thì tránh được chuyện đó. Trung bình log-likelihood là \`(1/n) Σ log pᵢ\`: lấy log từng xác suất, cộng lại, chia cho số lượng.',
    spec: ['`chances` is a non-empty list of numbers from 0 to 1. Use the natural logarithm, `math.log`.¦`chances` là danh sách không rỗng gồm các số từ 0 tới 1. Bạn dùng logarit tự nhiên, `math.log`.',
      'Return the average of the logs as a float.¦Bạn trả về trung bình của các log, kiểu số thực.',
      'log(0) does not exist: `math.log(0)` raises an error. If any chance is 0, return `None`.¦log(0) không tồn tại: `math.log(0)` sẽ báo lỗi. Có một xác suất bằng 0 thì bạn trả `None`.',
      'By hand: chances 1, 1 give 0 because log(1) = 0. Chances below 1 always give a negative average.¦Tính tay: hai xác suất 1, 1 cho ra 0 vì log(1) = 0. Có xác suất nhỏ hơn 1 thì trung bình luôn âm.'],
    ham: 'mean_log(chances)',
    giai: `
from math import log
if any(p == 0 for p in chances):
    return None
return sum(log(p) for p in chances) / len(chances)`,
    ca: [['[0.5, 0.25, 0.5]', '~-0.924196241'], ['[1, 1]', '0.0'], ['[0.9] * 2000', '~-0.105360516', 'The plain product of 2000 chances is too small to store.¦Nhân thẳng 2000 xác suất thì ra số nhỏ quá, máy ghi thành 0.'], ['[0.8, 0, 0.9]', 'None', 'There is no logarithm of 0.¦Số 0 không có logarit.'], ['[0.5] * 1500 + [0.25] * 1500', '~-1.039720771']],
    sai: [['Take the log of each chance. The log of the product fails once the product becomes 0.¦Bạn lấy log từng xác suất. Lấy log của cả tích sẽ hỏng khi tích thành 0.', 'return sum(log(p) for p in chances) / len(chances)', 'from math import prod\nreturn log(prod(chances)) / len(chances)'],
      ['The log of a sum is a different number from the sum of the logs.¦Log của một tổng khác với tổng các log.', 'sum(log(p) for p in chances)', 'log(sum(chances))'],
      ['Divide by the number of chances.¦Bạn chia cho số lượng xác suất.', ' / len(chances)', '']],
    khac: `
import math
total, n = 0.0, 0
for p in chances:
    if not p:
        return None
    total += math.log2(p) * math.log(2)
    n += 1
return total / n`,
    goiY: 'Log first, then add. Which step breaks when the numbers get tiny?¦Lấy log trước rồi mới cộng. Bước nào hỏng khi con số trở nên quá nhỏ?',
    gt: 'The product 0.9²⁰⁰⁰ is about 10⁻⁹², still fine, but 0.5¹⁵⁰⁰ × 0.25¹⁵⁰⁰ is far below what a float can hold and turns into 0. The sum of logs is only about -3119. Dividing by n lets you compare a long night with a short one.¦Tích 0,9²⁰⁰⁰ vào khoảng 10⁻⁹², máy vẫn giữ được, còn 0,5¹⁵⁰⁰ × 0,25¹⁵⁰⁰ thì nhỏ quá sức của số thực nên thành 0. Tổng các log thì chỉ khoảng -3119. Chia cho n giúp bạn so một đêm dài với một đêm ngắn.',
    mau: 'the training loss of a classifier or a language model is this number with a minus sign. That is why it is reported per token or per row, not as a total.¦độ lệch lúc huấn luyện bộ phân loại hay mô hình ngôn ngữ chính là con số này đổi dấu. Vì vậy người ta báo nó theo từng token hay từng dòng, đừng báo tổng.',
  }),
  viet({
    ten: 'Big scores, and the screen says nan¦Điểm quá lớn, màn hình hiện nan',
    mo: `A rooftop music app turns scores into shares of play time with softmax: \`shareᵢ = exp(sᵢ) / Σ exp(sⱼ)\`. \`exp(s)\` is the number e ≈ 2.718 raised to the power s, and Σ adds the values of all songs. It worked with scores near 1. After an update the scores are near 1000, exp(1000) is too big for the computer, and the page shows nan, "not a number".
The repair is one line. Take the largest score away from every score first. The shares stay the same because each exp shrinks by the same factor, and no power is above 0 any more.¦Ứng dụng nghe nhạc trên sân thượng đổi điểm số thành tỷ lệ thời gian phát bằng softmax: \`shareᵢ = exp(sᵢ) / Σ exp(sⱼ)\`. \`exp(s)\` là số e ≈ 2,718 mũ s, còn Σ cộng các giá trị của mọi bài hát. Điểm quanh 1 thì chạy tốt. Sau một bản cập nhật, điểm lên tới quanh 1000, exp(1000) lớn quá sức của máy và trang web hiện nan, nghĩa là "không phải con số".
Chỗ sửa chỉ có một dòng. Bạn trừ điểm lớn nhất khỏi mọi điểm trước. Các tỷ lệ vẫn y nguyên vì mọi exp đều nhỏ đi cùng một số lần, và không còn số mũ nào lớn hơn 0.`,
    spec: ['`scores` is a list of numbers, as large as 5000 or as small as -5000.¦`scores` là danh sách các con số, có thể lớn tới 5000 hoặc nhỏ tới -5000.',
      'Return the softmax shares as a list of floats in the same order. They add up to 1. An empty list gives `[]`.¦Bạn trả về các tỷ lệ softmax dưới dạng danh sách số thực, giữ nguyên thứ tự. Chúng cộng lại bằng 1. Danh sách rỗng thì trả `[]`.',
      'By hand: two equal scores give 0.5 and 0.5, whatever the scores are.¦Tính tay: hai điểm bằng nhau thì cho ra 0,5 và 0,5, dù điểm là bao nhiêu.'],
    ham: 'play_shares(scores)',
    giai: `
from math import exp
if not scores:
    return []
top = max(scores)
powers = [exp(s - top) for s in scores]
total = sum(powers)
return [p / total for p in powers]`,
    ca: [['[1000, 1000]', '[0.5, 0.5]', 'exp(1000) is too large to store, so shift the scores first.¦exp(1000) lớn quá, máy giữ hết nổi, nên bạn dời điểm trước.'], ['[1, 2, 3]', '~[0.09003057, 0.24472847, 0.66524096]'], ['[1001, 1002, 1003]', '~[0.09003057, 0.24472847, 0.66524096]', 'Adding 1000 to every score changes nothing.¦Cộng 1000 vào mọi điểm thì tỷ lệ vẫn y nguyên.'], ['[-900, -901]', '~[0.73105858, 0.26894142]', 'Very small scores must work as well.¦Điểm rất nhỏ cũng phải chạy được.'], ['[2000, 0]', '[1.0, 0.0]', 'The gap is 2000. The smaller share is too tiny to store, so it shows as 0.0.¦Hai điểm cách nhau 2000. Tỷ lệ nhỏ bé quá nên máy ghi thành 0.0.'], ['[]', '[]']],
    sai: [['Large scores overflow exp unless you shift them.¦Điểm lớn làm exp bị tràn nếu bạn quên dời.', 'exp(s - top)', 'exp(s)'],
      ['Shift by the largest score. With the smallest one, a big gap still overflows.¦Bạn trừ điểm lớn nhất. Trừ điểm nhỏ nhất thì khoảng cách lớn vẫn làm exp tràn.', 'top = max(scores)', 'top = min(scores)'],
      ['The shares must add up to 1.¦Các tỷ lệ phải cộng lại bằng 1.', 'p / total', 'p / len(scores)']],
    khac: `
import math
answer = []
for s in scores:
    # share = 1 / sum of exp(other - s)
    if any(t - s > 700 for t in scores):
        answer.append(0.0)
    else:
        answer.append(1 / sum(math.exp(t - s) for t in scores))
return answer`,
    goiY: 'What is exp(0)? Make the largest score become 0.¦exp(0) bằng mấy? Bạn làm cho điểm lớn nhất trở thành 0.',
    gt: 'After the shift the largest power is exp(0) = 1, and the others lie between 0 and 1. Nothing can overflow, and the sum is at least 1, so you never divide by 0 either. The scores 1, 2, 3 and 1001, 1002, 1003 give the same shares.¦Dời xong, số lớn nhất là exp(0) = 1, các số khác nằm giữa 0 và 1. Chẳng còn gì tràn nữa, tổng lại ít nhất bằng 1 nên cũng không bao giờ phải chia cho 0. Điểm 1, 2, 3 và 1001, 1002, 1003 cho ra cùng một bộ tỷ lệ.',
    mau: 'softmax is the last step of most classifiers and it runs inside every attention layer. Libraries hide this shift for you, so a hand-written exp in a loss function is the first place to look when a model prints nan.¦softmax là bước cuối của đa số bộ phân loại và nằm trong mọi tầng attention. Thư viện đã dời điểm giúp bạn, nên khi mô hình in ra nan, chỗ đầu tiên cần nhìn là một hàm exp ai đó tự viết trong hàm độ lệch.',
  }));
