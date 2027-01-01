import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-12-3-hoc-tiep',
  doc({
    ten: 'Explaining a rule to your little brother¦Giảng lại quy tắc cho em trai',
    mo: 'You have finished a chapter and want to know whether you have understood it. The best test: do it once without the book, on a tiny example.\nTake the rule "minutes of practice → juggling catches" through the point (0, 0): catches = w × minutes. For such a line there is a short formula: w = (sum of x × y) / (sum of x × x). Practice so far: 1 minute gave 2 catches, 2 minutes gave 4.\nAnd now the honest part: predict a day that you did not use, 3 minutes with 7 catches, and look at the miss.¦Bạn vừa học xong một chương và muốn biết mình đã hiểu chưa. Cách thử hay nhất: làm lại một lần không nhìn sách, trên một ví dụ bé xíu.\nLấy quy tắc "số phút tập → số lần tung bắt được" đi qua điểm (0, 0): số lần = w × số phút. Với đường như vậy có một công thức ngắn: w = (tổng của x × y) / (tổng của x × x). Tới giờ: tập 1 phút bắt được 2 lần, tập 2 phút bắt được 4 lần.\nGiờ tới phần thành thật: bạn dự báo một ngày chưa hề dùng tới, 3 phút với 7 lần, rồi nhìn độ lệch.',
    setup: 'x = [1, 2]\ny = [2, 4]\nw = sum(a * b for a, b in zip(x, y)) / sum(a * a for a in x)',
    hoi: ['w', '[w * a - b for a, b in zip(x, y)]', 'w * 3 - 7'], dap: ['2.0', '[0.0, 0.0]', '-1.0'],
    sai: [['(1 × 2 + 2 × 4) / (1 + 4) = 10 / 5.¦(1 × 2 + 2 × 4) / (1 + 4) = 10 / 5.', 0, '3.0'], ['Prediction minus truth, for both practice days.¦Dự báo trừ sự thật, cho cả hai ngày tập.', 1, '[2.0, 4.0]'], ['6 - 7. On the new day the rule is one catch short.¦6 - 7. Ở ngày mới, quy tắc thiếu một lần bắt.', 2, '0.0']],
    goiY: 'Three small sums, all of them doable in your head.¦Ba phép tính nhỏ, nhẩm được hết.',
    gt: 'Perfect on the known days, one off on the new day. It is the same with learning: exercises you have already seen feel easy. Only a fresh one shows what you can do.¦Hoàn hảo ở những ngày đã biết, lệch một ở ngày mới. Việc học cũng vậy: bài từng thấy thì lúc nào cũng dễ. Chỉ bài lạ mới cho biết bạn làm được tới đâu.',
    mau: 'this is the whole idea of a test set in three lines. Go on learning in the same way: small example by hand, then code, then a case you have not seen.¦đó là toàn bộ ý tưởng của tập kiểm tra, gói trong ba dòng. Bạn cứ học tiếp theo cách ấy: ví dụ nhỏ làm tay, rồi viết mã, rồi thử một ca chưa từng thấy.',
  }),
  viet({
    ten: 'Every juggling day plays the stranger once¦Mỗi ngày tung bóng đóng vai người lạ một lần',
    mo: 'You practise juggling. Every day you write down how many minutes you practised (x) and how many catches you made (y). From this you fit a simple rule: catches = w × minutes, with w = (sum of x × y) / (sum of x × x). "Fit" just means: compute w from the days you have.\nIs the rule any good? You should test it on days it has not seen. But you have only a few days, too few to put some aside. A nice trick: let each day play the stranger once. Hide one day, fit w on all the others, predict the hidden day, note the squared miss (prediction - y)². Then bring this day back and hide the next one. At the end take the average.\nThis result is the honest one. Compare it with the comfortable one, in which the rule is tested on the same days from which w was computed.¦Bạn tập tung bóng. Mỗi ngày bạn ghi lại đã tập bao nhiêu phút (x) và bắt được bao nhiêu lần (y). Từ đó bạn khớp một quy tắc đơn giản: số lần bắt = w × số phút, với w = (tổng của x × y) / (tổng của x × x). "Khớp" ở đây chỉ có nghĩa là: tính w từ những ngày bạn có.\nQuy tắc ấy có tốt không? Phải thử nó trên những ngày nó chưa thấy. Nhưng bạn chỉ có vài ngày, quá ít để cất riêng một phần. Có một mẹo hay: cho mỗi ngày đóng vai người lạ một lần. Giấu một ngày, khớp w trên mọi ngày còn lại, dự báo ngày bị giấu, ghi lại bình phương độ lệch (dự báo - y)². Rồi trả ngày đó về và giấu ngày kế tiếp. Cuối cùng lấy trung bình.\nĐó là kết quả thành thật. Bạn so nó với kết quả dễ chịu, khi quy tắc được thử trên chính những ngày đã dùng để tính w.',
    spec: ['`minutes` (x) and `catches` (y) are lists of the same length of at least 2. All minutes are above 0.¦`minutes` (x) và `catches` (y) là hai danh sách dài bằng nhau, có ít nhất 2 phần tử. Mọi số phút đều lớn hơn 0.',
      '`w`: the rule fitted on all days. `comfortable`: the average of (w × x - y)² over all days with this w.¦`w`: quy tắc khớp trên mọi ngày. `comfortable`: trung bình của (w × x - y)² trên mọi ngày với chính w này.',
      '`honest`: for each day fit a new w without this day, compute (new w × x - y)² for the hidden day, and take the average of these numbers.¦`honest`: với mỗi ngày, khớp một w mới không có ngày đó, tính (w mới × x - y)² cho ngày bị giấu, rồi lấy trung bình các số này.',
      'Return `(w, comfortable, honest)` as floats. By hand: x = [1, 1], y = [0, 4]. On both days w = (0 + 4) / (1 + 1) = 2, so comfortable = ((2 - 0)² + (2 - 4)²) / 2 = 4. Hide the first day: only y = 4 is left, w is 4, and the hidden day is missed by 4 - 0. Hide the second day: w is 0, missed by 0 - 4. So honest = (16 + 16) / 2 = 16.¦Bạn trả `(w, comfortable, honest)` dạng số thực. Tính tay: x = [1, 1], y = [0, 4]. Trên cả hai ngày, w = (0 + 4) / (1 + 1) = 2, nên comfortable = ((2 - 0)² + (2 - 4)²) / 2 = 4. Giấu ngày đầu: chỉ còn y = 4, w là 4, ngày bị giấu lệch 4 - 0. Giấu ngày thứ hai: w là 0, lệch 0 - 4. Vậy honest = (16 + 16) / 2 = 16.'],
    ham: 'honest_check(minutes, catches)',
    giai: `
def slope(days):
    return sum(x * y for x, y in days) / sum(x * x for x, _ in days)
days = list(zip(minutes, catches))
n = len(days)
w = slope(days)
comfortable = sum((w * x - y) ** 2 for x, y in days) / n
honest = 0.0
for i, (x, y) in enumerate(days):
    others = days[:i] + days[i + 1:]
    honest += (slope(others) * x - y) ** 2 / n
return w, comfortable, honest`,
    ca: [['[1, 1], [0, 4]', '(2.0, 4.0, 16.0)'], ['[1, 2], [2, 4]', '(2.0, 0.0, 0.0)', 'If the rule is really true, even strangers cause no miss.¦Nếu quy tắc thật sự đúng thì người lạ cũng không gây lệch.'], ['[1, 2, 3], [2, 4, 7]', '~(2.2142857143, 0.1190476190, 0.4710848126)'], ['[1, 2, 3, 4], [3, 1, 8, 2]', '~(1.2333333333, 8.0916666667, 20.8622186571)'], ['[1, 2, 10], [1, 2, 40]', '~(3.8571428571, 14.2857142857, 314.5372212319)', 'One long day pulls the rule to itself. Hidden, it is a complete surprise.¦Một ngày tập rất lâu kéo quy tắc về phía nó. Khi bị giấu, nó thành bất ngờ hoàn toàn.']],
    sai: [['Fit again without the hidden day.¦Bạn phải khớp lại khi giấu ngày đó.', 'slope(others) * x - y', 'w * x - y'],
      ['Hide only one day, keep those before it and those after it.¦Chỉ giấu một ngày, giữ cả những ngày trước và sau nó.', 'others = days[:i] + days[i + 1:]', 'others = days[:i] or days[1:]'],
      ['Average over all days.¦Bạn lấy trung bình qua mọi ngày.', '** 2 / n\nreturn', '** 2\nreturn'],
      ['The rule is one fraction of two sums, not an average of fractions.¦Quy tắc là một phân số của hai tổng, không phải trung bình các phân số.', 'sum(x * y for x, y in days) / sum(x * x for x, _ in days)', 'sum(y / x for x, y in days) / len(days)']],
    khac: `
sxy = sum(a * b for a, b in zip(minutes, catches))
sxx = sum(a * a for a in minutes)
w = sxy / sxx
known, hidden = [], []
for a, b in zip(minutes, catches):
    known.append((w * a - b) ** 2)
    # take the day out of both sums instead of adding everything up again
    hidden.append(((sxy - a * b) / (sxx - a * a) * a - b) ** 2)
return w, sum(known) / len(known), sum(hidden) / len(hidden)`,
    goiY: 'Write a function for the slope and call it once for all days and once for each hidden day.¦Bạn viết một hàm tính độ dốc, gọi một lần cho mọi ngày và mỗi ngày bị giấu một lần.',
    gt: 'The honest number is never smaller here. A big difference between the two is a warning: single days have too much influence, and the rule may fail tomorrow.¦Ở đây con số thành thật không bao giờ nhỏ hơn. Hai con số chênh nhau nhiều là lời cảnh báo: có ngày riêng lẻ ảnh hưởng quá lớn, và quy tắc có thể sai vào ngày mai.',
    mau: 'the method is called leave-one-out. For large models it is far too expensive, so people hide whole blocks instead, usually 5 or 10 in turn.¦phương pháp này gọi là leave-one-out. Với mô hình lớn thì quá tốn kém, nên người ta giấu cả khối, thường 5 hoặc 10 khối luân phiên.',
  }));
