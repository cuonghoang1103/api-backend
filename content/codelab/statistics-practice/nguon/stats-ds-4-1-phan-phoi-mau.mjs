import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-4-1-phan-phoi-mau',
doc('All possible pairs|Mọi cặp có thể rút',
    'A tailor has three fabric rolls of 2, 6 and 10 meters. She draws two distinct rolls and lists the mean length for every unordered pair.|Thợ may có ba cuộn vải dài 2, 6 và 10 mét. Chị rút hai cuộn khác nhau rồi liệt kê chiều dài trung bình cho mọi cặp không xét thứ tự.',
    'from itertools import combinations\nrolls = [2, 6, 10]\nmeans = [(a+b)/2 for a, b in combinations(rolls, 2)]',
    ['len(means)','min(means)','sum(means) / len(means)'],['3','4.0','6.0'],
    [['Order does not create a new pair.|Đổi thứ tự không tạo cặp mới.',0,'6'],['The shortest roll cannot occur twice.|Cuộn ngắn nhất không thể xuất hiện hai lần.',1,'2.0']],
    'List pairs by position, then average each pair.|Bạn liệt kê cặp theo vị trí rồi lấy trung bình từng cặp.',
    'The possible means are 4, 6 and 8 meters. The tailor can expect 6 meters across repeated draws. A single draw can miss that target by 2 meters.|Các trung bình có thể là 4, 6 và 8 mét. Thợ may có thể kỳ vọng 6 mét qua nhiều lượt rút. Một lần lấy mẫu có thể lệch mốc này 2 mét.'),
  viet('A distribution of averages|Phân phối của các trung bình',
    'A farmer simulates repeated checks of fruit weights. The analyst keeps each sample mean so the farmer can see how much the estimate moves across samples.|Chủ vườn mô phỏng nhiều lần kiểm khối lượng quả. Người phân tích giữ trung bình từng mẫu để chủ vườn thấy ước lượng dao động ra sao.',
    'Weights is a list of grams. Size and repeats are positive integers, seed is an int. Start Random(seed) once. For each sample draw size times with replacement using index int(random() * len(weights)), finishing one sample before starting the next. Return a list of float means in sample order. Empty weights gives [].|`weights` là danh sách số gam. `size` và `repeats` là số nguyên dương, `seed` là số nguyên. Khởi tạo `Random(seed)` một lần. Mỗi mẫu rút `size` lượt có hoàn lại theo chỉ số `int(random() * len(weights))`. Rút đủ một mẫu rồi mới sang mẫu kế, tổng cộng `repeats` mẫu. Trả danh sách trung bình kiểu float theo thứ tự mẫu. Danh sách cân rỗng cho [].',
    'simulate(weights, size, repeats, seed)', `if not weights:
    return []
rng = Random(seed)
out = []
for _ in range(repeats):
    sample = [weights[int(rng.random() * len(weights))] for _ in range(size)]
    out.append(sum(sample) / size)
return out`,
    [['[2, 8], 2, 3, 1','[5.0, 5.0, 2.0]'],['[3, 9], 3, 1, 2','[7.0]'],['[], 2, 3, 1','[]']],
    [['Restarting for each sample repeats it.|Khởi tạo lại mỗi mẫu sẽ lặp mẫu.','rng.random()','Random(seed).random()'],['Dividing by repeats confuses sample size with number of samples.|Chia cho số mẫu sẽ nhầm số mẫu với cỡ mẫu.','sum(sample) / size','sum(sample) / repeats']],
    'from statistics import fmean\nif not weights:\n    return []\nr = Random(seed)\nvalues = [weights[int(len(weights) * r.random())] for _ in range(size * repeats)]\nreturn [fmean(values[i:i+size]) for i in range(0, len(values), size)]',
    'The output has one item per sample.|Đầu ra có một phần tử cho mỗi mẫu.',
    'The first two samples each mix both weights, while the third repeats 2 g. The grower can see the estimate vary even with a fixed population. More repeated samples would describe that spread better.|Hai mẫu đầu đều có đủ hai mức cân, còn mẫu thứ ba lặp 2 g. Chủ vườn thấy ước lượng vẫn đổi dù tổng thể cố định. Lặp thêm nhiều mẫu giúp mô tả độ phân tán rõ hơn.',
    {imports:'from random import Random\n\n'}),
  viet('How often is the estimate off?|Ước lượng lệch bao nhiêu lần?',
    'A call center knows the full cancellation rate from an audit. The team wants to know how often a smaller survey would miss it by more than a chosen number of percentage points.|Tổng đài đã biết tỷ lệ huỷ qua đợt kiểm toàn bộ. Đội muốn biết khảo sát nhỏ thường lệch quá ngưỡng bao nhiêu lần, với ngưỡng tính theo điểm phần trăm.',
    'Samples is a list of nonempty lists of 0 or 1 flags. Target is a fraction from 0 to 1. Limit is a nonnegative number of percentage points. Return the fraction of sample rates differing from target by strictly more than limit points, as float. Empty gives None.|`samples` gồm các mẫu có ít nhất một cờ 0 hoặc 1. `target` là tỷ lệ từ 0 đến 1, `limit` là ngưỡng không âm theo điểm phần trăm. Trả tỷ lệ mẫu có tỷ lệ huỷ lệch tuyệt đối quá ngưỡng so với mốc, kiểu float. Rỗng cho None.',
    'miss(samples, target, limit)', 'from fractions import Fraction\nif not samples:\n    return None\nbase = Fraction(str(target))\npoints = Fraction(str(limit))\nreturn sum(abs(Fraction(sum(s), len(s)) - base) * 100 > points for s in samples) / len(samples)',
    [['[[0, 0], [1, 0], [1, 1], [1, 0]], 0.5, 25','0.5'],['[[0, 1], [1, 1]], 0.25, 25','0.5'],['[[1, 0]], 0.2, 30','0.0'],['[], 0.5, 10','None']],
    [['A signed gap misses low estimates.|Chênh lệch có dấu bỏ sót ước lượng thấp.','abs(Fraction(sum(s), len(s)) - base)','(Fraction(sum(s), len(s)) - base)'],['Counting exact ties overstates misses.|Tính cả trường hợp đúng ngưỡng sẽ đếm thừa.','> points','>= points']],
    'from fractions import Fraction\nif not samples:\n    return None\nbound = Fraction(str(limit)) / 100\np = Fraction(str(target))\nreturn len([s for s in samples if abs(Fraction(sum(s), len(s)) - p) > bound]) / len(samples)',
    'Convert the gap to points before testing the threshold.|Bạn đổi chênh lệch sang điểm phần trăm trước khi so ngưỡng.',
    'Two of four sample rates miss by 50 points. The team can compare this 50% miss rate with a larger survey. A single sample cannot reveal its own miss rate.|Có 2/4 mẫu lệch 50 điểm phần trăm. Đội có thể so tỷ lệ vượt ngưỡng 50 % này với khảo sát lớn hơn. Một mẫu riêng lẻ chưa cho biết tần suất vượt ngưỡng.')
);
