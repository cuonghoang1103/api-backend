import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-4-4-khoang-tin-cay',
doc('Which intervals cover the target?|Khoảng nào chứa giá trị thật?',
    'A calibration lab knows a test block weighs 10 grams. Three repeated trials produce intervals in grams. The technician counts both endpoints as covered.|Phòng hiệu chuẩn biết quả cân thử nặng 10 g. Ba lần thử cho ba khoảng theo gam. Kỹ thuật viên tính cả hai đầu khi kiểm xem khoảng có chứa giá trị thật không.',
    'target = 10\nintervals = [(8, 10), (11, 14), (9, 13)]\nhits = [a <= target <= b for a, b in intervals]',
    ['hits[0]','sum(hits)','len(hits) - sum(hits)'],['True','2','1'],
    [['The upper endpoint counts.|Cận trên cũng được tính.',0,'False'],['Counting all intervals ignores misses.|Đếm mọi khoảng sẽ bỏ qua lần trượt.',1,'3']],
    'Check the same fixed target in each trial.|Bạn kiểm cùng một giá trị cố định trong từng lần thử.',
    'Two intervals cover the block weight. The technician can use repeated trials to check the procedure. A 95% confidence level describes long-run coverage under the assumptions, with no probability assigned to this fixed weight in one finished interval.|Có 2 khoảng chứa khối lượng thật. Kỹ thuật viên có thể lặp nhiều lần để kiểm quy trình. Mức tin cậy 95 % mô tả tỷ lệ bao phủ dài hạn theo giả định của phương pháp, còn khối lượng thật đã cố định khi ta xét một khoảng cụ thể.'),
  viet('No defects in four checks|Bốn lần kiểm chưa thấy lỗi',
    'A glass workshop checks independent pieces for cracks. Its old report gives a zero-width interval when no cracks appear. The inspector now uses a Wilson interval with z = 2.|Xưởng kính kiểm nứt trên các sản phẩm độc lập. Báo cáo cũ cho khoảng rộng 0 khi chưa thấy vết nứt. Nhân viên chuyển sang khoảng Wilson với z = 2.',
    'Given integer counts 0 ≤ cracks ≤ n, return a tuple of float lower and upper proportions, or None when n is 0. Let p = cracks/n and d = 1 + 4/n. Use center (p + 2/n)/d and half-width 2·√(p·(1−p)/n + 1/n²)/d.|Với số đếm nguyên 0 ≤ `cracks` ≤ `n`, trả tuple cận dưới và trên của tỷ lệ kiểu float, hoặc None khi n = 0. Đặt p = cracks/n và d = 1 + 4/n. Dùng tâm (p + 2/n)/d và nửa độ rộng 2·√(p·(1−p)/n + 1/n²)/d.',
    'wilson(cracks, n)', 'if not n:\n    return None\np = cracks / n\nd = 1 + 4 / n\ncenter = (p + 2 / n) / d\nmargin = 2 * (p * (1 - p) / n + 1 / n**2)**0.5 / d\nreturn round(center - margin, 4), round(center + margin, 4)',
    [['0, 4','(0.0, 0.5)'],['4, 4','(0.5, 1.0)'],['2, 4','(0.1464, 0.8536)'],['0, 0','None']],
    [['Using the observed rate as center drops the correction.|Dùng tỷ lệ quan sát làm tâm sẽ mất phần hiệu chỉnh.','(p + 2 / n) / d','p'],['Ignoring the correction inside the root collapses the interval.|Bỏ phần hiệu chỉnh trong căn sẽ làm khoảng co lại.',' + 1 / n**2','']],
    'from math import sqrt\nif not n:\n    return None\nroot = 2 * sqrt(1 + cracks * (n - cracks) / n)\nreturn tuple(round((cracks + 2 + sign * root) / (n + 4), 4) for sign in (-1, 1))',
    'Check the term that remains under the root when the observed rate is zero.|Bạn xem trong căn còn hạng tử nào khi tỷ lệ quan sát là 0.',
    'With no cracks, the center and half-width are both 0.25. The inspector can report an upper endpoint of 50%. Four checks give little assurance that defects are rare.|Khi chưa thấy vết nứt, tâm và nửa độ rộng đều bằng 0,25. Nhân viên có thể báo cận trên 50 %. Bốn lần kiểm còn quá ít để yên tâm rằng lỗi hiếm gặp.',
    {round:'Round only the endpoints with round(value, 4).|Bạn chỉ làm tròn hai cận bằng round(value, 4) ở bước cuối.'}),
  viet('A gain worth shipping?|Mức tăng đủ để triển khai?',
    'A ticket office tests two independent checkout flows. The manager needs at least 2 extra payments per 100 visitors and asks for the interval for the difference.|Quầy vé thử hai quy trình thanh toán độc lập. Quản lý cần tăng ít nhất 2 lượt thanh toán trên 100 khách và hỏi khoảng cho hiệu hai tỷ lệ.',
    'Each pair is (successes, visitors) as ints with 0 ≤ successes ≤ visitors. Return None if either count of visitors is zero. Otherwise return (lower, upper, meets goal) for new minus old, with float bounds in percentage points and a bool. Use the large-sample approximation with z = 2. For rates p and q and sizes n and m, use SE = √(p·(1−p)/n + q·(1−q)/m). The goal is met if the unrounded lower bound is at least 2 points.|`new` và `old` là các cặp số nguyên (lượt thành công, số khách) với số thành công từ 0 tới số khách. Trả None nếu một nhóm có 0 khách. Nếu có đủ hai nhóm, trả tuple cận dưới, cận trên kiểu float theo điểm phần trăm và cờ bool đạt mục tiêu cho hiệu mới trừ cũ. Dùng xấp xỉ mẫu lớn với z = 2. Hai tỷ lệ p, q và cỡ nhóm n, m cho SE = √(p·(1−p)/n + q·(1−q)/m). Đạt nếu cận dưới chưa làm tròn từ 2 điểm trở lên.',
    'gain(new, old)', `a, n = new
b, m = old
if not n or not m:
    return None
p, q = a / n, b / m
se = (p * (1 - p) / n + q * (1 - q) / m)**0.5
low = 100 * (p - q - 2 * se)
high = 100 * (p - q + 2 * se)
return round(low, 2), round(high, 2), low >= 2`,
    [['(600, 1000), (400, 1000)','(15.62, 24.38, True)'],['(500, 1000), (500, 1000)','(-4.47, 4.47, False)'],['(0, 0), (3, 5)','None'],['(520, 1000), (480, 1000)','(-0.47, 8.47, False)']],
    [['Adding standard errors overstates the margin.|Cộng sai số chuẩn sẽ làm biên quá rộng.','(p * (1 - p) / n + q * (1 - q) / m)**0.5','(p * (1 - p) / n)**0.5 + (q * (1 - q) / m)**0.5'],['Testing the point estimate ignores uncertainty.|So riêng ước lượng điểm sẽ bỏ qua độ bất định.','low >= 2','100 * (p - q) >= 2']],
    `from math import hypot
if not new[1] or not old[1]:
    return None
def summary(pair):
    count, size = pair
    return 100 * count / size, 100 * (count * (size - count) / size**3)**0.5
a, s = summary(new)
b, t = summary(old)
width = 2 * hypot(s, t)
return round(a - b - width, 2), round(a - b + width, 2), a - b - width >= 2`,
    'Combine variances before taking the square root.|Bạn cộng phương sai trước khi lấy căn.',
    'The first gap is 20 points and its lower bound is 15.62. The office can meet its rule in this trial. With a gap of 4 points in the last trial, the lower bound falls short.|Chênh lệch đầu là 20 điểm phần trăm, cận dưới đạt 15,62 điểm. Quầy vé có thể triển khai theo quy tắc đã đặt. Ở lần thử cuối, chênh lệch 4 điểm vẫn cho cận dưới thấp hơn yêu cầu.',
    {round:'Use round(value, 2) only for the final bounds.|Bạn chỉ làm tròn hai cận cuối bằng round(value, 2).'}),
  viet('How precise is the estimate?|Ước lượng chính xác đến đâu?',
    'A bike shop samples independent repair times. The owner wants the mean, its estimated error, a t interval and a separate bootstrap check. A colleague supplies the t multiplier for the sample size.|Tiệm xe lấy mẫu thời gian sửa độc lập. Chủ tiệm muốn xem trung bình, sai số ước tính, khoảng t và phép kiểm bootstrap riêng. Đồng nghiệp cung cấp hệ số t ứng với cỡ mẫu.',
    'Times is a list of minutes, t is a positive multiplier, b is a positive integer and seed an integer. Below two times return None. Return (mean, SE, t interval, bootstrap range), all floats in minutes with the last two items pairs. Use sample SD with n−1 and SE = SD/√n. The t interval is mean ± t·SE. Use one Random(seed) for b consecutive samples of n draws with replacement, index int(random() * n). Return the smallest and largest resampled means as a diagnostic range.|`times` là danh sách số phút, `t` là hệ số dương, `b` nguyên dương và `seed` nguyên. Dưới 2 số đo trả None. Trả tuple trung bình, SE, khoảng t và khoảng dao động bootstrap, đều là float theo phút, với hai mục cuối là cặp. Dùng độ lệch chuẩn mẫu SD với n−1 và SE = SD/√n. Khoảng t là trung bình ± t·SE. Dùng một bộ sinh `Random(seed)` cho `b` mẫu liên tiếp, mỗi mẫu rút n lần có hoàn lại theo chỉ số `int(random() * n)`. Lấy trung bình rút lại nhỏ nhất và lớn nhất để xem độ dao động.',
    'report(times, t, b, seed)', `n = len(times)
if n < 2:
    return None
mean = sum(times) / n
se = (sum((x - mean)**2 for x in times) / (n * (n - 1)))**0.5
r = Random(seed)
samples = []
for _ in range(b):
    total = sum(times[int(r.random() * n)] for _ in range(n))
    samples.append(total / n)
return mean, se, (mean - t * se, mean + t * se), (min(samples), max(samples))`,
    [['[4, 8], 2, 3, 1','(6.0, 2.0, (2.0, 10.0), (4.0, 6.0))'],['[5, 5, 5], 3, 2, 4','(5.0, 0.0, (5.0, 5.0), (5.0, 5.0))'],['[7], 2, 3, 1','None'],['[], 2, 1, 1','None']],
    [['Using SD for SE overstates the uncertainty.|Dùng SD thay SE sẽ phóng đại độ bất định.','n * (n - 1)','n - 1'],['Resetting the generator repeats the first resample.|Khởi tạo bộ sinh lại sẽ lặp mẫu đầu.','r.random()','Random(seed).random()']],
    `from statistics import fmean, stdev
if len(times) < 2:
    return None
avg = fmean(times)
err = stdev(times) / len(times)**0.5
r = Random(seed)
draws = [times[int(len(times) * r.random())] for _ in range(len(times) * b)]
means = [fmean(draws[i:i+len(times)]) for i in range(0, len(draws), len(times))]
return avg, err, (avg - err*t, avg + err*t), (min(means), max(means))`,
    'Compute the error from the original sample before drawing any replacements.|Bạn tính sai số từ mẫu ban đầu trước khi rút lại.',
    'The two repairs average 6 minutes with a standard error of 2. The owner can see that the t interval spans 2 to 10 minutes for this multiplier. The range of three resampled means is a diagnostic, and more repairs would give a better basis for planning.|Hai lượt sửa trung bình 6 phút với sai số chuẩn 2 phút. Chủ tiệm thấy khoảng t trải từ 2 đến 10 phút với hệ số đã cho. Khoảng dao động của ba trung bình rút lại chỉ giúp kiểm tra, còn kế hoạch nhân sự cần thêm số liệu sửa xe.',
    {long:true, imports:'from random import Random\n\n'})
);
