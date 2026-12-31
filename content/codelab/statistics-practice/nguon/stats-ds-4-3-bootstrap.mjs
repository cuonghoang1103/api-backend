import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-4-3-bootstrap',
  doc('A rare return|Một lượt trả hàng hiếm gặp',
    'A shop sees one return among three orders. The owner lists every ordered bootstrap sample of three flags, replacing each flag after drawing it. Each flag is 1 for a return and 0 otherwise.|Cửa hàng có một lượt trả hàng trong ba đơn. Chủ tiệm liệt kê mọi mẫu bootstrap có thứ tự gồm 3 cờ, hoàn lại sau từng lượt rút. Cờ nhận 1 nếu có trả hàng và 0 nếu khách giữ hàng.',
    'from itertools import product\nflags = [0, 0, 1]\ncounts = [sum(s) for s in product(flags, repeat=3)]',
    ['len(counts)','counts.count(0)','counts.count(3)'],['27','8','1'],
    [['Equal flags still represent different orders.|Hai cờ giống nhau vẫn đại diện cho hai đơn riêng.',0,'8'],['Replacement can repeat the single return.|Hoàn lại cho phép rút trùng đơn trả hàng.',2,'0']],
    'Count choices by order ID, even when flags agree.|Bạn đếm theo mã đơn, kể cả khi cờ giống nhau.',
    'There are 2³ = 8 ways to miss the return. The owner can see why some samples show no returns. More resamples still rely on the same three orders.|Có 2³ = 8 cách rút mà bỏ sót đơn trả hàng. Chủ tiệm thấy vì sao một số mẫu có số lượt trả bằng 0. Dù rút thêm, chị vẫn chỉ dựa vào ba đơn gốc.'),
  viet('Bootstrap endpoints|Hai đầu khoảng bootstrap',
    'A mechanic estimates mean service time using a bootstrap percentile interval. The team wants reproducible endpoints from a small trial.|Thợ máy ước lượng thời gian bảo dưỡng trung bình bằng khoảng phân vị bootstrap. Cả đội muốn chạy lại được hai đầu khoảng từ lần thử nhỏ.',
    'Times is a list of minutes. Use a positive integer b and integer seed. Start Random(seed) once. For each of b samples, draw len(times) values with replacement in order by index int(random() * len(times)). Sort the b means. Return a float tuple of the 2.5th and 97.5th percentiles, interpolating at indices 0.025·(b−1) and 0.975·(b−1) from index 0. Empty times gives None.|`times` là danh sách số phút, `b` nguyên dương và `seed` nguyên. Khởi tạo `Random(seed)` một lần. Mỗi mẫu trong `b` mẫu rút lại `len(times)` lần có hoàn lại theo chỉ số `int(random() * len(times))`. Xếp các trung bình mẫu rồi trả tuple float hai phân vị 2,5 % và 97,5 %, nội suy tại chỉ số 0,025·(b−1) và 0,975·(b−1) tính từ 0. Danh sách phút rỗng cho None.',
    'interval(times, b, seed)', `if not times:
    return None
r = Random(seed)
n = len(times)
means = sorted(sum(times[int(r.random() * n)] for _ in times) / n for _ in range(b))
def quantile(p):
    pos = p * (b - 1)
    i = int(pos)
    return means[i] + (pos - i) * (means[min(i + 1, b - 1)] - means[i])
return quantile(0.025), quantile(0.975)`,
    [['[2, 10], 3, 1','(2.2, 6.0)'],['[5], 1, 7','(5.0, 5.0)'],['[], 3, 2','None']],
    [['Restarting each time gives identical samples.|Khởi tạo lại từng lượt cho các mẫu giống nhau.','r.random()','Random(seed).random()'],['Taking the extremes skips interpolation.|Lấy hai cực trị sẽ bỏ qua nội suy.','quantile(0.025), quantile(0.975)','means[0], means[-1]']],
    `from statistics import fmean, quantiles
if not times:
    return None
r = Random(seed)
out = []
for _ in range(b):
    out.append(fmean(times[int(len(times) * r.random())] for _ in times))
if b == 1:
    return out[0], out[0]
cuts = quantiles(out, n=40, method="inclusive")
return cuts[0], cuts[-1]`,
    'The first three means with seed 1 come from two mixed samples and one repeated low value.|Với hạt giống 1, ba trung bình đầu đến từ hai mẫu lẫn và một mẫu lặp giá trị thấp.',
    'The sorted means are 2, 6 and 6 minutes. The mechanic can check the interpolation using the lower endpoint of 2.2. Three resamples are enough for a drill but too few for a stable report.|Ba trung bình sau khi xếp là 2, 6 và 6 phút. Thợ máy có thể kiểm phép nội suy bằng cận dưới 2,2 phút. Ba mẫu rút lại đủ để tập tính nhưng quá ít cho báo cáo ổn định.',
    {imports:'from random import Random\n\n'}),
  viet('One review changes the result|Một phiếu làm đổi kết quả',
    'A hostel has very few guest ratings. The host wants a leave-one-out check before trusting a narrow bootstrap interval.|Nhà trọ có rất ít lượt đánh giá. Chủ nhà muốn thử bỏ lần lượt từng phiếu trước khi tin vào khoảng bootstrap hẹp.',
    'Scores is a list of integers from 1 to 5. Return a list of float means in points, omitting one score at each index in input order. For fewer than two scores return [].|`scores` là danh sách điểm nguyên từ 1 đến 5. Trả danh sách trung bình điểm kiểu float khi lần lượt bỏ đúng một phiếu theo chỉ số đầu vào. Dưới 2 phiếu thì trả [].',
    'leave_out(scores)', 'n = len(scores)\nif n < 2:\n    return []\ntotal = sum(scores)\nreturn [(total - s) / (n - 1) for s in scores]',
    [['[5, 1, 5]','[3.0, 5.0, 3.0]'],['[2, 4]','[4.0, 2.0]'],['[5]','[]'],['[]','[]']],
    [['Dividing by the original size keeps a missing vote in the denominator.|Chia cho cỡ gốc sẽ giữ phiếu đã bỏ trong mẫu số.','(n - 1)','n'],['Using distinct scores skips repeated votes.|Lấy điểm riêng biệt sẽ bỏ qua phiếu trùng.','for s in scores','for s in set(scores)']],
    'from statistics import fmean\nif len(scores) < 2:\n    return []\nreturn [fmean(scores[:i] + scores[i+1:]) for i in range(len(scores))]',
    'Remove a position rather than every copy of a score.|Bạn bỏ một vị trí thay vì mọi lần xuất hiện của điểm đó.',
    'Leaving out the low rating moves the mean to 5. The host can see how much that one guest matters. This jackknife check also informs BCa adjustments for influential observations.|Bỏ phiếu thấp kéo trung bình lên 5 điểm. Chủ nhà thấy rõ ảnh hưởng của một khách. Phép kiểm jackknife này cũng giúp điều chỉnh khoảng BCa khi có quan sát ảnh hưởng mạnh.')
);
