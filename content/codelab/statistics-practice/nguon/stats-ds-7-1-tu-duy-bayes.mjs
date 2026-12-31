import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-7-1-tu-duy-bayes',
  doc('A crack in a lens|Vết nứt trên thấu kính',
    'A sensor flags 80% of cracked lenses and 10% of intact ones. Only 5% of lenses crack. The inspector wants the chance of a crack given a flag.|Cảm biến báo động với 80 % thấu kính nứt và 10 % thấu kính nguyên. Tỷ lệ nứt ban đầu chỉ 5 % nên kỹ thuật viên quang học muốn biết xác suất nứt khi có báo động.',
    `prior = 0.05
hit = prior * 0.8
false_alarm = (1 - prior) * 0.1`,
    ['round(hit, 3)', 'round(hit + false_alarm, 3)', 'round(hit / (hit + false_alarm), 3)'],
    ['0.04', '0.135', '0.296'],
    [['A flag given a crack reverses the question.|Xác suất báo động khi nứt đảo chiều câu hỏi.',2,'0.8'],['Both kinds of lens can trigger the sensor.|Cả hai loại thấu kính đều có thể kích hoạt cảm biến.',1,'0.04']],
    'Count both sources of flags among 1,000 lenses.|Bạn đếm báo động từ cả hai nguồn trên 1.000 thấu kính.',
    'Among 135 flags per 1,000 lenses, about 40 indicate cracks. The inspector should budget for many false alarms. A flag alone gives only about a 30% chance of a crack.|Trong 1.000 thấu kính, khoảng 40 trong 135 lượt báo động ứng với thấu kính nứt. Nhân viên cần dành thời gian kiểm nhiều báo động giả. Khi chỉ biết có báo động, xác suất nứt gần 30 %.'),
  viet('Two batches of seeds|Hai đợt gieo hạt',
    'A nursery tests seeds in two batches. Each seed sprouts independently with the same unknown probability. The grower wants to carry the first update into the second batch.|Vườn ươm thử hạt qua hai đợt. Mỗi hạt nảy mầm độc lập với cùng xác suất chưa biết, nên người trồng muốn dùng hậu nghiệm đợt đầu làm tiên nghiệm đợt sau.',
    'Start with Beta(a,b) for positive integer a,b. Each pair in batches gives integer sprouts k and total n with 0 ≤ k ≤ n. The binomial update adds k to a and n−k to b. Return (updated a, updated b, mean a/(a+b), mode (a−1)/(a+b−2)) with int counts and float rates. Use None for the mode if either updated count is 1. Empty batches leaves the prior.|Bắt đầu với Beta(a,b) có a,b nguyên dương. Mỗi cặp trong batches gồm số hạt nảy mầm k và tổng số hạt n, đều nguyên với 0 ≤ k ≤ n. Cập nhật nhị thức bằng cách cộng k vào a và n−k vào b. Trả tuple a,b sau cập nhật kiểu int, trung bình a/(a+b) và mốt (a−1)/(a+b−2) kiểu float. Nếu một tham số sau cập nhật bằng 1 thì dùng None cho mốt. Danh sách rỗng giữ tiên nghiệm.',
    'sprout(a, b, batches)', `for k, n in batches:
    a += k
    b += n - k
mode = (a-1)/(a+b-2) if min(a,b) > 1 else None
return a, b, a/(a+b), mode`,
    [['2, 4, [(1, 2), (3, 4)]','(6, 6, 0.5, 0.5)'],['1, 3, []','(1, 3, 0.25, None)'],['2, 2, [(2, 2)]','(4, 2, 0.6666666666666666, 0.75)']],
    [['Only failures update b.|Chỉ hạt chưa nảy mầm mới cộng vào b.','b += n - k','b += n'],['The peak can differ from the mean.|Đỉnh mật độ có thể khác trung bình.','(a-1)/(a+b-2)','a/(a+b)']],
    `s = sum(k for k, n in batches)
size = a + b + sum(n for k, n in batches)
x = a + s
y = size - x
peak = None if 1 in (x,y) else (x-1)/(size-2)
return x, y, x/size, peak`,
    'Track the two counts separately across batches.|Bạn theo dõi riêng hai số đếm qua từng đợt.',
    'Four sprouts and two failures bring both parameters to 6. The grower can budget for half the seeds to sprout on average. The six observations still leave uncertainty about the rate.|Có 4 hạt nảy mầm và 2 hạt chưa nảy nên hai tham số cùng lên 6. Người trồng có thể dự tính trung bình một nửa số hạt sẽ nảy mầm. Với 6 hạt thử, tỷ lệ thật vẫn còn khó đoán.'),
  viet('A target on the label|Mục tiêu trên nhãn',
    'A workshop claims a coating lasts on more than half its samples. The report lists three possible survival rates with prior weights. The supervisor wants the posterior chance of meeting the claim.|Xưởng sơn cho rằng lớp phủ bền trên hơn một nửa số mẫu. Báo cáo liệt kê ba tỷ lệ có thể xảy ra cùng trọng lượng tiên nghiệm, còn quản đốc muốn biết xác suất hậu nghiệm vượt mục tiêu.',
    'Grid lists (rate p, prior weight w) with 0 < p < 1 and w > 0. For k successes in n independent trials (integers 0 ≤ k ≤ n), use likelihood proportional to p^k·(1−p)^(n−k). Inputs are small enough to avoid underflow. Normalize w times likelihood to sum to 1. Return a tuple of float posterior mean rate and probability of p strictly above 0.5. Empty grid gives None.|grid gồm các cặp tỷ lệ p và trọng lượng tiên nghiệm w với 0 < p < 1 và w > 0. Với k lần đạt trong n lần thử độc lập, số nguyên 0 ≤ k ≤ n, hàm hợp lý tỷ lệ với p^k·(1−p)^(n−k). Dữ liệu đủ nhỏ để tránh hụt số. Nhân với w rồi chuẩn hoá cho tổng bằng 1. Trả tuple float gồm trung bình hậu nghiệm và xác suất p > 0,5. Lưới rỗng trả None.',
    'coating(grid, k, n)', `if not grid:
    return None
mass = [(p, w*p**k*(1-p)**(n-k)) for p,w in grid]
total = sum(m for p,m in mass)
return sum(p*m for p,m in mass)/total, sum(m for p,m in mass if p > 0.5)/total`,
    [['[(0.25, 2), (0.75, 1)], 1, 1','(0.55, 0.6)'],['[(0.5, 3), (0.75, 1)], 0, 0','(0.5625, 0.25)'],['[(0.25, 1), (0.75, 1)], 0, 1','(0.375, 0.25)'],['[], 0, 0','None']],
    [['The prior changes the mass at each rate.|Tiên nghiệm đổi trọng lượng ở từng tỷ lệ.','w*p**k','p**k'],['The weights need normalization.|Cần chuẩn hoá trọng lượng.','/total,',',']],
    `if not grid:
    return None
weights = [w for p,w in grid]
for i in range(n):
    weights = [m*(p if i < k else 1-p) for (p,w),m in zip(grid,weights)]
probs = [m/sum(weights) for m in weights]
return sum(p*q for (p,w),q in zip(grid,probs)), sum(q for (p,w),q in zip(grid,probs) if p > 0.5)`,
    'The binomial coefficient is common to all rates.|Hệ số nhị thức giống nhau ở mọi tỷ lệ.',
    'One success leaves weights in the ratio 2 to 3. The supervisor gets a 60% chance of clearing the target. A mean above half alone would hide the remaining risk.|Sau 1 lần đạt, hai trọng lượng có tỷ lệ 2:3. Quản đốc có thể báo khả năng vượt mục tiêu là 60 %. Nếu chỉ báo trung bình trên 50 %, người đọc sẽ khó thấy phần rủi ro còn lại.')
);
