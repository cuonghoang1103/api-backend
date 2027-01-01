import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-13-1-bai-toan',
  doc({
    ten: 'The night guard who always says "all quiet"¦Bác gác đêm lúc nào cũng nói "yên ổn"',
    mo: 'A museum has a night guard who writes "all quiet" every single night without looking. In 100 nights a window stood open 3 times. The guard was right in 97 of 100 nights and proudly shows his 97 %.\nBefore you build a model for rare events, always compute what this guard would reach. Anything that is not better than him is worthless, however high the percentage sounds.¦Bảo tàng nọ có bác gác đêm đêm nào cũng ghi "yên ổn" mà chẳng đi xem. Trong 100 đêm, có 3 đêm cửa sổ bị mở. Bác đúng 97 trên 100 đêm và tự hào khoe con số 97 %.\nTrước khi làm mô hình cho chuyện hiếm, bạn hãy luôn tính xem bác gác đêm này đạt bao nhiêu. Thứ gì không hơn được bác thì vô giá trị, dù phần trăm nghe cao tới đâu.',
    setup: 'open_window = [0] * 97 + [1] * 3\nreport = [0] * 100\n\nright = sum(t == r for t, r in zip(open_window, report))\ncaught = sum(t == 1 and r == 1 for t, r in zip(open_window, report))',
    hoi: ['right / 100', 'caught', 'sum(report) == 0'], dap: ['0.97', '0', 'True'],
    sai: [['97 quiet nights were reported correctly.¦97 đêm yên ổn được ghi đúng.', 0, '0.03'], ['He never reported anything, so he caught nothing.¦Bác chưa báo gì bao giờ nên chẳng phát hiện được gì.', 1, '3'], ['No alarm at all. The share of correct alarms would be 0 / 0, which has no value.¦Không có báo động nào. Tỷ lệ báo động đúng sẽ là 0 / 0, tức không có giá trị.', 2, 'False']],
    goiY: 'Go through the two kinds of nights one after the other.¦Bạn xét lần lượt hai loại đêm.',
    gt: 'High accuracy, zero use. For rare events ask two other questions: how many of the real cases were caught (recall), and how many of the alarms were justified (precision)?¦Độ chính xác cao mà ích lợi bằng 0. Với chuyện hiếm, bạn hỏi hai câu khác: bắt được bao nhiêu ca thật (recall), và bao nhiêu báo động là có lý do (precision)?',
    mau: 'fraud, faults and rare illnesses all look like this. The first line of every report should be the result of the simplest possible rule.¦gian lận, hỏng hóc và bệnh hiếm đều có dạng này. Dòng đầu của mọi báo cáo nên là kết quả của quy tắc đơn giản nhất.',
  }),
  viet({
    ten: 'The wine cellar diary¦Nhật ký hầm rượu',
    mo: 'A thermometer in a wine cellar writes one line per hour. You want to learn from the old lines, choose settings on newer ones and test on the newest. If you shuffled the lines, the model would learn from tomorrow to predict yesterday.\nSo cut by time. The hour of the cut itself always belongs to the later part. That way no line is used twice and none is forgotten. And check the diary: sometimes the thermometer slept, and hours are missing.¦Nhiệt kế trong hầm rượu ghi mỗi giờ một dòng. Bạn muốn học từ những dòng cũ, chọn thiết lập trên những dòng mới hơn và kiểm tra trên những dòng mới nhất. Nếu xáo trộn các dòng, mô hình sẽ học từ ngày mai để đoán hôm qua.\nVì vậy hãy cắt theo thời gian. Giờ nằm đúng chỗ cắt luôn thuộc về phần sau. Như thế không dòng nào bị dùng hai lần và cũng không dòng nào bị bỏ quên. Và nhớ soát nhật ký: đôi khi nhiệt kế ngủ quên, vài giờ bị thiếu.',
    spec: ['`lines` is a list of pairs `(hour, value)`, sorted by hour, perhaps empty. The hours are different whole numbers.¦`lines` là danh sách các cặp `(hour, value)`, đã xếp theo giờ, có thể rỗng. Các giờ là số nguyên khác nhau.',
      '`learn`: the values with hour < `cut1`. `choose`: the values with `cut1` ≤ hour < `cut2`. `test`: the values with hour ≥ `cut2`. cut1 < cut2 always holds.¦`learn`: các giá trị có hour < `cut1`. `choose`: các giá trị có `cut1` ≤ hour < `cut2`. `test`: các giá trị có hour ≥ `cut2`. Luôn có cut1 < cut2.',
      '`missing`: how many whole hours are missing between the first and the last line. Between the hours 4 and 7, for example, 2 hours are missing. An empty diary misses 0.¦`missing`: số giờ bị thiếu giữa dòng đầu và dòng cuối. Ví dụ giữa giờ 4 và giờ 7 thiếu 2 giờ. Nhật ký rỗng thì thiếu 0.',
      'Return `(learn, choose, test, missing)`: three lists in the old order and an int.¦Bạn trả `(learn, choose, test, missing)`: ba danh sách giữ thứ tự cũ và một số nguyên.'],
    ham: 'cut_by_time(lines, cut1, cut2)', de: true,
    giai: `
learn = [v for h, v in lines if h < cut1]
choose = [v for h, v in lines if cut1 <= h < cut2]
test = [v for h, v in lines if h >= cut2]
missing = lines[-1][0] - lines[0][0] + 1 - len(lines) if lines else 0
return learn, choose, test, missing`,
    ca: [['[(0, 12), (1, 13), (2, 12), (3, 14), (4, 15)], 2, 4', '([12, 13], [12, 14], [15], 0)', 'The hours 2 and 4 are the cuts. They belong to the later part.¦Giờ 2 và 4 là chỗ cắt. Chúng thuộc về phần sau.'], ['[(4, 11), (7, 10), (8, 12), (12, 9)], 7, 10', '([11], [10, 12], [9], 5)', 'Missing are 5, 6, 9, 10 and 11.¦Thiếu các giờ 5, 6, 9, 10 và 11.'], ['[(3, 8), (5, 9)], 10, 20', '([8, 9], [], [], 1)'], ['[], 1, 2', '([], [], [], 0)'], ['[(6, 7)], 2, 6', '([], [], [7], 0)']],
    sai: [['The hour of the cut belongs to the later part.¦Giờ đúng chỗ cắt thuộc về phần sau.', 'if h < cut1]', 'if h <= cut1]'],
      ['No line may fall between two parts.¦Không dòng nào được rơi vào giữa hai phần.', 'if h >= cut2]', 'if h > cut2]'],
      ['Count hours, not lines: 4 and 7 lie three hours apart, but two are missing.¦Bạn đếm giờ, đừng đếm dòng: 4 và 7 cách nhau ba giờ nhưng thiếu hai.', '+ 1 - len(lines)', '- len(lines)'],
      ['Cut by the hour in the line, not by its position.¦Bạn cắt theo giờ ghi trong dòng, đừng cắt theo vị trí.', '[v for h, v in lines if h < cut1]', '[v for h, v in lines[:cut1]]']],
    khac: `
from bisect import bisect_left
hours = [h for h, _ in lines]
values = [v for _, v in lines]
i, j = bisect_left(hours, cut1), bisect_left(hours, cut2)
gaps = sum(b - a - 1 for a, b in zip(hours, hours[1:]))
return values[:i], values[i:j], values[j:], gaps`,
    goiY: 'Three conditions, and every hour satisfies exactly one of them.¦Ba điều kiện, và mỗi giờ thoả đúng một điều kiện.',
    gt: 'The half-open ranges "from here on, up to but not including there" fit together without gaps and overlaps. Python uses the same idea in `range` and in slices.¦Các khoảng nửa mở kiểu "từ đây trở đi, tới trước chỗ kia" ghép khít nhau, không hở và không chồng. Python dùng đúng ý này trong `range` và khi cắt danh sách.',
    mau: 'averages and spreads for standardising must also come from the learning part only. Otherwise the future sneaks in through the back door.¦trung bình và độ trải để chuẩn hoá cũng chỉ được lấy từ phần học. Nếu không, tương lai sẽ lẻn vào bằng cửa sau.',
  }),
  viet({
    ten: 'How late does the baby monitor call?¦Máy canh em bé gọi trễ bao lâu?',
    mo: 'A baby monitor listens minute by minute. When the baby wakes up, it cries for several minutes in a row. Such a run of crying minutes is called an episode. For the parents it matters little how many of these minutes were noticed. What matters: was the episode noticed at all, and how late?\nSo besides the usual shares you measure the delay of every episode.¦Máy canh em bé nghe từng phút một. Khi thức giấc, em bé khóc liền vài phút. Một chuỗi phút khóc liên tiếp như vậy gọi là một đợt. Với bố mẹ, có bao nhiêu phút trong đó được phát hiện không quan trọng lắm. Điều quan trọng là: đợt khóc có được phát hiện không, và trễ bao lâu?\nVậy ngoài các tỷ lệ thông thường, bạn đo thêm độ trễ của từng đợt.',
    spec: ['`crying` and `alarm` are lists of 0 and 1 of the same length, one entry per minute, perhaps empty.¦`crying` và `alarm` là hai danh sách gồm 0 và 1, dài bằng nhau, mỗi phút một giá trị, có thể rỗng.',
      '`precision` = minutes with crying and alarm / all alarm minutes. `recall` = minutes with crying and alarm / all crying minutes. If the denominator is 0, the value is `None`.¦`precision` = số phút vừa khóc vừa có báo động / tổng số phút báo động. `recall` = số phút vừa khóc vừa có báo động / tổng số phút khóc. Mẫu số bằng 0 thì giá trị là `None`.',
      '`delays` has one entry per episode, in order: minutes from the start of the episode to the first alarm inside this episode (0 = at once), or `None` if no alarm came during the episode. Alarms outside an episode do not count here.¦`delays` có mỗi đợt một phần tử, theo thứ tự: số phút từ đầu đợt tới báo động đầu tiên nằm trong đợt đó (0 = ngay lập tức), hoặc `None` nếu trong đợt không có báo động nào. Báo động ngoài đợt không tính ở đây.',
      'Return `(precision, recall, delays)`. By hand: crying [0, 1, 1, 1, 0], alarm [0, 0, 1, 1, 1]: both shares are 2/3, and the delay is 1 minute.¦Bạn trả `(precision, recall, delays)`. Tính tay: crying [0, 1, 1, 1, 0], alarm [0, 0, 1, 1, 1]: cả hai tỷ lệ là 2/3, độ trễ là 1 phút.'],
    ham: 'monitor_report(crying, alarm)',
    giai: `
both = sum(c and a for c, a in zip(crying, alarm))
precision = both / sum(alarm) if sum(alarm) else None
recall = both / sum(crying) if sum(crying) else None
delays = []
start = None
for t, (c, a) in enumerate(zip(crying, alarm)):
    if not c:
        start = None
        continue
    if start is None:
        start = t
        delays.append(None)
    if a and delays[-1] is None:
        delays[-1] = t - start
return precision, recall, delays`,
    ca: [['[0, 1, 1, 1, 0], [0, 0, 1, 1, 1]', '~(0.6666666667, 0.6666666667, [1])'], ['[0, 0, 1, 1, 0, 0, 1, 0], [1, 0, 1, 0, 0, 0, 0, 0]', '~(0.5, 0.3333333333, [0, None])', 'The second episode was missed completely.¦Đợt thứ hai bị bỏ sót hoàn toàn.'], ['[1, 1, 0, 1], [0, 0, 0, 0]', '(None, 0.0, [None, None])', 'Without a single alarm, precision has no value. It is not 0.¦Không có báo động nào thì precision không có giá trị. Nó không phải là 0.'],
      ['[0, 0, 0], [0, 1, 0]', '(0.0, None, [])'], ['[1, 1, 1, 1], [0, 0, 0, 1]', '(1.0, 0.25, [3])'], ['[], []', '(None, None, [])']],
    sai: [['No alarms: precision is None, not 0.¦Không có báo động: precision là None, không phải 0.', 'if sum(alarm) else None', 'if sum(alarm) else 0.0'],
      ['Precision divides by the alarms, recall by the crying minutes.¦Precision chia cho số báo động, recall chia cho số phút khóc.', 'both / sum(alarm) if sum(alarm)', 'both / sum(crying) if sum(alarm) and sum(crying)'],
      ['Only the first alarm of an episode counts.¦Chỉ báo động đầu tiên của đợt được tính.', 'if a and delays[-1] is None:', 'if a:'],
      ['A quiet minute ends the episode.¦Một phút im lặng là hết đợt.', '    if not c:\n        start = None\n        continue', '    if not c:\n        continue']],
    khac: `
from itertools import groupby
hits = [c * a for c, a in zip(crying, alarm)]
def share(whole):
    return sum(hits) / whole if whole > 0 else None
delays, t = [], 0
for value, group in groupby(crying):
    length = len(list(group))
    if value == 1:
        window = alarm[t:t + length]
        delays.append(window.index(1) if 1 in window else None)
    t += length
return share(sum(alarm)), share(sum(crying)), delays`,
    goiY: 'Find the start of each episode first and print it.¦Bạn tìm điểm bắt đầu của mỗi đợt trước rồi in ra.',
    gt: 'In the fifth test recall is only 0.25, and yet the parents were called, 3 minutes late. Whether 3 minutes are fine is no question for mathematics. The report only makes the question visible.¦Ở ca thứ năm, recall chỉ có 0,25, vậy mà bố mẹ vẫn được gọi, trễ 3 phút. Trễ như vậy có chấp nhận được hay không, toán học không trả lời thay bạn. Báo cáo chỉ làm cho câu hỏi hiện ra.',
    mau: 'monitoring systems count episodes, because ten alarms for the same fault are one problem for the person on duty, not ten.¦hệ thống giám sát đếm theo đợt, vì mười báo động cho cùng một lỗi là một vấn đề với người trực, không phải mười.',
  }));
