import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-7-2-sgd-minibatch',
  doc({
    ten: 'Five honey jars in two crates¦Năm hũ mật ong trong hai thùng',
    mo: 'A beekeeper checks five jars and notes how many grams each one misses. The jars travel in crates of 4, so the last crate holds a single jar. Someone averages each crate, and then averages the two results. Is this the average miss of a jar?\nThe same thing happens when a program works in mini-batches: small groups of rows, and the last group is often shorter.¦Người nuôi ong kiểm năm hũ mật và ghi mỗi hũ thiếu bao nhiêu gam. Hũ được xếp theo thùng 4 hũ, nên thùng cuối chỉ có một hũ. Có người lấy trung bình từng thùng, rồi lại lấy trung bình của hai kết quả. Đó có phải mức thiếu trung bình của một hũ không?\nChuyện y hệt xảy ra khi chương trình làm việc theo mini-batch: những nhóm hàng nhỏ, và nhóm cuối thường ngắn hơn.',
    setup: 'miss = [2, 4, 3, 5, 10]\ncrates = [miss[0:4], miss[4:8]]\nper_crate = [sum(c) / len(c) for c in crates]',
    hoi: ['per_crate[0]', 'sum(per_crate) / len(per_crate)', 'sum(miss) / len(miss)'], dap: ['3.5', '6.75', '4.8'],
    sai: [['Divide by the 4 jars of the first crate.¦Bạn chia cho 4 hũ của thùng đầu.', 0, '14.0'], ['The second crate has one jar, so its average is 10.¦Thùng thứ hai chỉ có một hũ nên trung bình của nó là 10.', 1, '4.8'], ['Here every jar counts once. Add all five.¦Ở đây hũ nào cũng được tính một lần. Bạn cộng cả năm.', 2, '6.75']],
    goiY: 'Write the two crates on paper first. A slice like miss[4:8] simply stops when the list ends.¦Bạn viết hai thùng ra giấy trước. Phép cắt như miss[4:8] cứ hết danh sách là dừng.',
    gt: 'The lonely jar counts as much as four jars in the average of averages, which gives 6.75 instead of 4.8. Weight every crate by its size and the two answers agree.¦Trong "trung bình của các trung bình", một hũ lẻ loi nặng ký bằng cả bốn hũ kia, nên ra 6,75 thay vì 4,8. Bạn nhân mỗi thùng với số hũ của nó thì hai đáp số khớp nhau.',
    mau: 'a data loader hands out a shorter last batch unless you ask it to drop it. Reports that average the batch losses are then slightly wrong.¦bộ nạp dữ liệu đưa ra một batch cuối ngắn hơn, trừ khi bạn bảo nó bỏ đi. Báo cáo lấy trung bình mất mát của các batch khi đó sẽ hơi sai.',
  }),
  viet({
    ten: 'The conductor listens to a few singers¦Nhạc trưởng nghe từng nhóm nhỏ',
    mo: 'A conductor wants one pitch w that suits the whole choir. Listening to everybody before each correction takes too long. So she listens to a few singers, corrects, listens to the next few, corrects again. This is mini-batch gradient descent, and one trip through the choir is called an epoch.\nFor a singer with pitch r the slope is 2 × (w - r). For a group she takes the average of the slopes.¦Nhạc trưởng muốn tìm một cao độ w hợp với cả dàn hợp xướng. Nghe hết mọi người rồi mới sửa một lần thì lâu quá. Chị nghe vài người, sửa, nghe vài người kế tiếp, lại sửa. Đó là mini-batch gradient descent, và một lượt đi hết dàn hợp xướng gọi là một epoch.\nVới ca sĩ có cao độ r, độ dốc là 2 × (w - r). Với một nhóm, chị lấy trung bình các độ dốc.',
    spec: ['`pitches` is a list of numbers, possibly empty. Keep its order. Cut it into groups of `size`; the last group may be shorter.¦`pitches` là danh sách số, có thể rỗng. Bạn giữ nguyên thứ tự và cắt thành từng nhóm `size` người; nhóm cuối có thể ngắn hơn.',
      'For every group: new w = w - rate × (average slope of this group). Divide by the number of singers who are really in the group. The next group starts from the new w.¦Với mỗi nhóm: w mới = w - rate × (độ dốc trung bình của nhóm đó). Bạn chia cho số ca sĩ thật sự có trong nhóm. Nhóm sau xuất phát từ w mới.',
      'Return `(w, updates)` after one trip: w as a float, and the number of corrections (int).¦Bạn trả `(w, updates)` sau một lượt: w là số thực, updates là số lần sửa (số nguyên).',
      'By hand: pitches [3, 3, 9], w = 3, rate = 0.5, size = 2. The first group [3, 3] has slope 0. The second group is [9] with slope 2 × (3 - 9) = -12, so w = 3 + 6 = 9 after 2 updates.¦Tính tay: pitches là [3, 3, 9], w = 3, rate = 0.5, size = 2. Nhóm đầu [3, 3] có độ dốc 0. Nhóm sau là [9] với độ dốc 2 × (3 - 9) = -12, nên w = 3 + 6 = 9 sau 2 lần sửa.'],
    ham: 'one_trip(pitches, w, rate, size)',
    giai: `
w = float(w)
updates = 0
for start in range(0, len(pitches), size):
    group = pitches[start:start + size]
    slope = sum(2 * (w - r) for r in group) / len(group)
    w -= rate * slope
    updates += 1
return w, updates`,
    ca: [['[3, 3, 9], 3, 0.5, 2', '(9.0, 2)', 'The last singer is alone in the group and pulls w all the way.¦Ca sĩ cuối đứng một mình trong nhóm và kéo w đi trọn đường.'], ['[2, 4, 6, 8, 1], 5, 0.25, 2', '(3.25, 3)'], ['[2, 4, 6, 8, 1], 5, 0.25, 5', '(4.6, 1)', 'One big group: a single careful correction.¦Một nhóm lớn: chỉ sửa đúng một lần, nhưng chắc tay.'],
      ['[2, 4, 6, 8, 1], 5, 0.25, 1', '(3.71875, 5)'], ['[1, 7], 0, 0.25, 10', '(2.0, 1)', 'The group is larger than the choir. Divide by 2, not by 10.¦Nhóm lớn hơn cả dàn hợp xướng. Bạn chia cho 2, đừng chia cho 10.'], ['[], 4, 0.25, 3', '(4.0, 0)', 'Nobody sings, so nothing changes.¦Không ai hát nên không có gì thay đổi.']],
    sai: [['The last group may be shorter. Divide by its real size.¦Nhóm cuối có thể ngắn hơn. Bạn chia cho số người thật có.', '/ len(group)', '/ size'],
      ['The next group uses the corrected w.¦Nhóm sau dùng w vừa sửa.', 'w -= rate * slope\n    updates += 1\nreturn w, updates', 'end = w - rate * slope\n    updates += 1\nreturn (end if pitches else w), updates'],
      ['Do not lose the last, shorter group.¦Bạn đừng bỏ sót nhóm cuối ngắn hơn.', 'range(0, len(pitches), size)', 'range(0, len(pitches) - size + 1, size)']],
    khac: `
from itertools import islice
it, w, n = iter(pitches), w * 1.0, 0
while (group := list(islice(it, size))):
    # going against the average slope = walking towards the group average
    w += 2 * rate * (sum(group) / len(group) - w)
    n += 1
return w, n`,
    goiY: 'Use range(0, len(pitches), size) for the first position of each group, then a slice.¦Bạn dùng range(0, len(pitches), size) để lấy vị trí đầu mỗi nhóm, rồi cắt danh sách.',
    gt: 'Small groups give many quick corrections, and w wobbles towards whoever sang last. One large group gives a single calm correction. With [2, 4, 6, 8, 1] the final 1 pulls the small-group answers down.¦Nhóm nhỏ cho nhiều lần sửa nhanh, và w chao theo người hát sau cùng. Một nhóm lớn chỉ cho một lần sửa điềm tĩnh. Với [2, 4, 6, 8, 1], số 1 ở cuối kéo các đáp số nhóm nhỏ xuống.',
    mau: 'this is the inner loop of every training script. The rows are shuffled before each epoch so that the last group is not always the same.¦đây là vòng lặp trong cùng của mọi kịch bản huấn luyện. Người ta xáo các hàng trước mỗi epoch để nhóm cuối không phải lúc nào cũng là những hàng ấy.',
  }),
  viet({
    ten: 'The training diary of the tram depot¦Nhật ký huấn luyện của xưởng tàu điện',
    mo: 'The tram depot trains a model that predicts worn brakes. The program writes one line per mini-batch: the average loss of this batch and how many rows it had. Your boss wants to know after which epoch the model was best.\nAn average of the averages would let a tiny last batch decide. So turn each average back into a total first: average × rows.¦Xưởng tàu điện huấn luyện một mô hình đoán phanh mòn. Với mỗi mini-batch, chương trình ghi một dòng: mất mát trung bình của batch và số hàng trong đó. Sếp muốn biết sau epoch nào thì mô hình tốt nhất.\nNếu lấy trung bình của các trung bình, một batch cuối bé tí sẽ quyết định tất cả. Vì vậy, trước hết bạn đổi mỗi trung bình về lại tổng: trung bình × số hàng.',
    spec: ['`diary` is a non-empty list of epochs. Each epoch is a non-empty list of pairs `(mean_loss, rows)` with rows of at least 1.¦`diary` là danh sách epoch không rỗng. Mỗi epoch là danh sách không rỗng gồm các cặp `(mean_loss, rows)`, rows ít nhất là 1.',
      'The loss of an epoch is the total loss of all its rows divided by the number of all its rows.¦Mất mát của một epoch là tổng mất mát của mọi hàng chia cho số lượng mọi hàng trong epoch đó.',
      'Return `(losses, best, updates)`: the list of epoch losses (floats), the position of the smallest one counted from 0 (int, on a tie the earlier epoch), and the total number of batches in the diary (int).¦Bạn trả `(losses, best, updates)`: danh sách mất mát từng epoch (số thực), vị trí của số nhỏ nhất đếm từ 0 (số nguyên, bằng nhau thì lấy epoch sớm hơn), và tổng số batch trong cả nhật ký (số nguyên).',
      'By hand: the epoch [(2, 3), (6, 1)] has a total of 2 × 3 + 6 × 1 = 12 over 4 rows, so its loss is 3. The average of 2 and 6 would say 4.¦Tính tay: epoch [(2, 3), (6, 1)] có tổng 2 × 3 + 6 × 1 = 12 trên 4 hàng, nên mất mát là 3. Trung bình của 2 và 6 thì lại ra 4.'],
    ham: 'read_diary(diary)',
    giai: `
losses = []
updates = 0
for epoch in diary:
    total = sum(loss * rows for loss, rows in epoch)
    count = sum(rows for _, rows in epoch)
    losses.append(total / count)
    updates += len(epoch)
return losses, losses.index(min(losses)), updates`,
    ca: [['[[(2, 3), (6, 1)], [(3.5, 3), (3.5, 1)]]', '([3.0, 3.5], 0, 4)', 'Averaging the averages would call the second epoch better.¦Lấy trung bình của các trung bình thì lại thấy epoch sau tốt hơn.'],
      ['[[(4, 8), (4, 8)], [(1, 8), (2, 8)], [(1.5, 16)]]', '([4.0, 1.5, 1.5], 1, 5)', 'Two epochs share the best loss. Take the earlier one.¦Hai epoch cùng có mất mát tốt nhất. Bạn lấy epoch sớm hơn.'],
      ['[[(5, 1)]]', '([5.0], 0, 1)'], ['[[(0.5, 32), (0.25, 32), (8, 4)], [(0.75, 32), (0.75, 32), (0.75, 4)]]', '~([0.8235294118, 0.75], 1, 6)']],
    sai: [['Weight every batch by its rows.¦Batch nào cũng phải nhân với số hàng của nó.', 'losses.append(total / count)', 'losses.append(sum(l for l, _ in epoch) / len(epoch))'],
      ['Divide by the rows, not by the number of batches.¦Bạn chia cho số hàng, đừng chia cho số batch.', 'total / count', 'total / len(epoch)'],
      ['One update per batch, not per row.¦Mỗi batch là một lần cập nhật, không phải mỗi hàng.', 'updates += len(epoch)', 'updates += count']],
    khac: `
from collections import defaultdict
total, rows_of = defaultdict(float), defaultdict(int)
lines = [(e, l, r) for e, epoch in enumerate(diary) for l, r in epoch]
for e, l, r in lines:
    total[e] += l * r
    rows_of[e] += r
losses = [total[e] / rows_of[e] for e in sorted(total)]
return losses, min(range(len(losses)), key=lambda e: losses[e]), len(lines)`,
    goiY: 'For one epoch keep two running totals: loss × rows, and rows.¦Với một epoch, bạn giữ hai tổng chạy: mất mát × số hàng, và số hàng.',
    gt: 'In the last diary a batch of 4 rows went badly, with a loss of 8. It covers 4 of 68 rows, so it lifts the epoch to 0.82 and not to 2.9. Weighting by rows keeps every row equal, whatever batch it landed in.¦Ở nhật ký cuối, một batch 4 hàng làm rất tệ, mất mát tới 8. Nó chỉ chiếm 4 trong 68 hàng nên kéo cả epoch lên 0,82 chứ không phải 2,9. Nhân với số hàng giúp hàng nào cũng nặng ngang nhau, dù rơi vào batch nào.',
    mau: 'this is what a careful `epoch_loss` line does: it adds `loss.item() * len(batch)` and divides by the size of the data set at the end.¦một dòng tính `epoch_loss` cẩn thận làm đúng như vậy: cộng `loss.item() * len(batch)` rồi cuối cùng chia cho số hàng của bộ dữ liệu.',
  }));
