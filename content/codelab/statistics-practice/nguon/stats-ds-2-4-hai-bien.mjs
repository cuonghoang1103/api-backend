import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-2-4-hai-bien',
doc('A curved response|Đường đáp ứng cong',
    'A music technician turns a dial through three levels. Pearson measures a linear link, while Spearman uses the ranks of the same pairs. The meter rises each time, but the steps in power vary.|Kỹ thuật viên âm thanh xoay núm qua ba mức. Pearson đo quan hệ tuyến tính, còn Spearman dùng thứ hạng của cùng các cặp số. Công suất luôn tăng nhưng mỗi bước tăng một lượng khác nhau.',
    'from statistics import correlation\nx = [1, 2, 3]\ny = [2, 4, 10]\nranks = [sorted(y).index(v) + 1 for v in y]',
    ['y[2] - y[1]','round(correlation(x, y), 2)','round(correlation(x, ranks), 2)'],['6','0.96','1.0'],
    [['Equal dial steps need not give equal power steps.|Bước xoay đều chưa chắc cho công suất tăng đều.',0,'2'],['Ranks can match on a curve.|Thứ hạng vẫn có thể trùng nhau trên đường cong.',2,'0.96']],
    'Compare the raw gaps with the gaps between ranks.|Bạn so khoảng cách giữa số đo gốc với khoảng cách giữa các hạng.',
    'The ranks match, but the power steps are 2 and 6. The technician can use the rank order on these points. A straight-line rule would miss the larger second jump.|Thứ hạng trùng nhau dù công suất tăng lần lượt 2 và 6 đơn vị. Kỹ thuật viên có thể dùng thứ hạng để so ba mức này. Quy luật tuyến tính sẽ bỏ qua bước nhảy lớn hơn ở lần thứ hai.'),
  viet('Paired readings|Hai số đo cùng lượt',
    'A distillery compares an old meter and a new meter on each batch. The technician wants Pearson correlation on batches measured by both.|Xưởng chưng cất so đồng hồ cũ và mới trên từng mẻ. Kỹ thuật viên cần hệ số tương quan Pearson với những mẻ có đủ hai số đo.',
    'Pairs contain readings in liters as numbers or None. Drop incomplete pairs. Return Pearson’s r as a float, or None for fewer than two pairs or either constant column.|Mỗi cặp trong `pairs` gồm hai số đo theo lít hoặc None. Bỏ cặp thiếu. Trả hệ số Pearson r kiểu float hoặc None nếu còn dưới 2 cặp hay một cột có giá trị cố định.',
    'pearson(pairs)', `data = [(x, y) for x, y in pairs if x is not None and y is not None]
if len(data) < 2:
    return None
a, b = zip(*data)
avg_a, avg_b = sum(a) / len(a), sum(b) / len(b)
u = [x - avg_a for x in a]
v = [y - avg_b for y in b]
scale = (sum(x*x for x in u) * sum(y*y for y in v)) ** 0.5
return sum(x*y for x, y in zip(u, v)) / scale if scale else None`,
    [['[(1, 3), (2, 2), (3, 1), (None, 5)]','-1.0'],['[(1, 1), (2, 4), (3, 1)]','0.0'],['[(2, 1), (2, 4)]','None'],['[]','None']],
    [['Using raw products ignores each column’s center.|Nhân số đo gốc sẽ bỏ qua tâm từng cột.','x - avg_a','x'],['Sorting a column breaks the pairs.|Sắp riêng một cột sẽ phá cặp số đo.','for y in b','for y in sorted(b)']],
    'from statistics import correlation\nrows = [pair for pair in pairs if None not in pair]\nif len(rows) < 2 or any(len(set(col)) == 1 for col in zip(*rows)):\n    return None\nreturn correlation(*zip(*rows))',
    'Center each column and normalize the sum of paired products.|Bạn trừ trung bình từng cột rồi chuẩn hoá tổng tích theo cặp.',
    'The complete pairs lie on a falling line. The technician should check whether one meter is wired backwards. Correlation alone cannot tell which reading is correct.|Các cặp đủ số đo nằm trên đường thẳng đi xuống. Kỹ thuật viên có thể kiểm tra xem có đồng hồ nào đấu ngược không. Hệ số tương quan riêng lẻ chưa cho biết đồng hồ nào đo đúng.'),
  viet('The pooled winner|Đội thắng khi gộp',
    'Two repair crews handle easy and hard faults in different proportions. The manager wants to see whether the pooled success gap reverses when each fault type gets equal weight.|Hai đội sửa máy nhận tỷ lệ ca dễ và khó khác nhau. Quản lý muốn xem chênh lệch tỷ lệ sửa thành công có đổi dấu khi mỗi loại lỗi có trọng số bằng nhau không.',
    'Each row gives integer counts (A successes, A jobs, B successes, B jobs) for one fault type, with positive job counts. Return (pooled A minus B, equal-weight mean of type gaps) as float fractions. Empty gives None.|Mỗi bộ trong `rows` cho số ca thành công và tổng ca của A rồi của B theo một loại lỗi, đều là int với tổng ca dương. Trả tuple chênh lệch tỷ lệ A trừ B khi gộp và trung bình đều các chênh lệch theo loại, kiểu float. Rỗng cho None.',
    'crews(rows)', 'if not rows:\n    return None\ns, n, t, m = map(sum, zip(*rows))\nreturn (s * m - t * n) / (n * m), sum(a / x - b / y for a, x, b, y in rows) / len(rows)',
    [['[(2, 2, 6, 8), (2, 8, 0, 2)]','(-0.2, 0.25)'],['[(1, 2, 1, 4)]','(0.25, 0.25)'],['[(1, 1, 0, 1), (0, 3, 0, 3)]','(0.25, 0.5)'],['[]','None']],
    [['Averaging type rates first loses the actual mix.|Lấy trung bình tỷ lệ theo loại trước sẽ mất cơ cấu thật.','(s * m - t * n) / (n * m)','sum(a / x - b / y for a, x, b, y in rows) / len(rows)'],['Weighting by A jobs changes the comparison.|Lấy số ca của A làm trọng số sẽ đổi phép so.','sum(a / x - b / y for a, x, b, y in rows) / len(rows)','sum(x * (a / x - b / y) for a, x, b, y in rows) / n']],
    'from statistics import fmean\nif not rows:\n    return None\ndef pooled(i):\n    return sum(r[i] for r in rows) / sum(r[i + 1] for r in rows)\nreturn pooled(0) - pooled(2), fmean(a/x - b/y for a, x, b, y in rows)',
    'Check the two success rates within each type first.|Bạn kiểm tỷ lệ thành công của từng đội trong mỗi loại lỗi trước.',
    'A leads by 25 points in each type, yet trails by 20 points overall. The manager can compare the crews at a common mix. The pooled ranking alone would reward the crew with easier jobs.|A dẫn 25 điểm phần trăm ở từng loại nhưng thua 20 điểm khi gộp. Quản lý có thể so hai đội với cùng cơ cấu ca. Nếu chỉ xếp hạng theo số gộp, đội nhận nhiều ca dễ sẽ được lợi.')
);
