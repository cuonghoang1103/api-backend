import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-2-2-phan-phoi-ngoai-le',
doc('A step at the limit|Bậc thang ở ngưỡng tải',
    'An elevator technician records loads in kg. A cumulative curve shows repeated loads. To flag high values he uses Q3 plus 1.5 times the interquartile range, with quartiles from a longer log.|Kỹ thuật viên thang máy ghi tải theo kg. Đường tích luỹ giúp thấy các tải trùng nhau. Để đánh dấu giá trị cao, anh lấy Q3 cộng 1,5 lần IQR, với tứ phân vị từ nhật ký dài hơn.',
    'loads = [100, 200, 200, 500]\nn = len(loads)\nq1, q3 = 150, 250',
    ['sum(x < 200 for x in loads) / n','sum(x <= 200 for x in loads) / n','q3 + 1.5 * (q3 - q1)'],['0.25','0.75','400.0'],
    [['Including ties too early moves the jump.|Tính các giá trị bằng ngưỡng quá sớm làm dời bước nhảy.',0,'0.75'],['The fence adds to the upper quartile.|Hàng rào trên tính từ tứ phân vị trên.',2,'150.0']],
    'Compare strict and inclusive limits.|Bạn so hai cách xét ngưỡng có và không kể điểm bằng ngưỡng.',
    'Half the readings equal 200 kg. The technician can check the 500 kg load against the 400 kg fence. The long right tail can raise the mean even if most loads stay small.|Có 50 % lượt đo đúng 200 kg. Kỹ thuật viên có thể kiểm lại tải 500 kg vì nó vượt hàng rào 400 kg. Đuôi phải dài có thể kéo trung bình lên dù phần lớn tải vẫn nhỏ.'),
  viet('A different bin edge|Dời mép cột',
    'A vineyard counts grapes by weight. The analyst wants to compare two histograms with the same bin width but different starting points.|Vườn nho đếm quả theo khối lượng. Người phân tích muốn so hai biểu đồ tần số có cùng độ rộng cột nhưng khác điểm bắt đầu.',
    'Given a list of integer grams and an integer origin in grams, return a dict from each occupied bin’s left edge to its count, both ints. Bins are 5 g wide, left closed and right open, extending both ways from origin. Empty gives {}.|`weights` là danh sách số gam nguyên, `origin` là mốc nguyên theo gam. Trả dict nối mép trái mỗi cột có dữ liệu với số quả, đều là int. Cột rộng 5 g, nhận mép trái và loại mép phải, trải về hai phía từ mốc. Rỗng cho {}.',
    'bins(weights, origin)', 'out = {}\nfor x in weights:\n    edge = origin + (x - origin) // 5 * 5\n    out[edge] = out.get(edge, 0) + 1\nreturn out',
    [['[4, 5, 6], 0','{0: 1, 5: 2}'],['[4, 5, 6], 2','{2: 3}'],['[1], 2','{-3: 1}'],['[], 1','{}']],
    [['Ignoring the origin fixes the wrong edges.|Bỏ mốc sẽ đặt sai mép cột.','origin + (x - origin)','x'],['Putting the boundary in the previous bin shifts ties.|Đưa điểm biên vào cột trước sẽ chuyển các quả đúng mép.','x - origin','x - origin - 1']],
    'from collections import Counter\nreturn dict(Counter(x - (x - origin) % 5 for x in weights))',
    'Find the largest edge at or below each weight.|Bạn tìm mép lớn nhất không vượt quá khối lượng từng quả.',
    'The three grapes share a bin when the origin is 2 g. The grower can compare harvests using fixed edges. A change in bins alone can create a new peak.|Cả ba quả vào một cột khi mốc là 2 g. Chủ vườn có thể dùng cùng bộ mép cột để so các đợt thu hoạch. Chỉ cần đổi cách chia cột cũng có thể xuất hiện đỉnh mới.'),
  viet('A slow machine|Máy chạy chậm',
    'A factory has fast and slow machines. The lead wants to flag unusual cycle times within each machine for inspection, keeping the original log.|Nhà máy có máy chạy nhanh và máy chạy chậm. Trưởng xưởng muốn đánh dấu chu kỳ lạ trong từng máy để kiểm tra và giữ nguyên nhật ký.',
    'Each tuple is (text machine ID, seconds as a number). Return a list of zero-based row indices in order where abs(0.6745·(x−median)/MAD) exceeds 3.5 within that machine. MAD is the median absolute distance from its median. Skip groups with MAD 0. Empty gives [].|Mỗi bộ trong `rows` gồm mã máy dạng chuỗi và số giây. Trả danh sách chỉ số dòng tính từ 0 theo thứ tự gốc nếu trị tuyệt đối của 0,6745·(x−trung vị)/MAD vượt 3,5 trong máy đó. MAD là trung vị khoảng cách tuyệt đối đến trung vị. Bỏ qua nhóm có MAD bằng 0. Rỗng cho [].',
    'flag(rows)', `groups = {}
for key, x in rows:
    groups.setdefault(key, []).append(x)
limits = {}
for key, xs in groups.items():
    mid = median(xs)
    mad = median(abs(x - mid) for x in xs)
    limits[key] = mid, mad
out = []
for i, (key, x) in enumerate(rows):
    mid, mad = limits[key]
    if mad and abs(0.6745 * (x - mid) / mad) > 3.5:
        out.append(i)
return out`,
    [["[('A', 1), ('B', 90), ('A', 2), ('A', 9), ('B', 91), ('B', 92)]","[3]"],["[('K', 1), ('K', 1), ('K', 9)]","[]"],["[('B', 1), ('B', 10), ('B', 11), ('B', 12)]","[0]"],['[]','[]']],
    [['A pooled baseline hides machine differences.|Gộp máy sẽ che khác biệt giữa các máy.','limits[key] = mid, mad','limits[key] = median(x for _, x in rows), median(abs(x - median(v for _, v in rows)) for _, x in rows)'],['Only checking high scores misses short cycles.|Chỉ xét điểm cao sẽ bỏ qua chu kỳ ngắn.','abs(0.6745 * (x - mid) / mad)','0.6745 * (x - mid) / mad']],
    `out = []
for key in {k for k, v in rows}:
    data = [(i, x) for i, (k, x) in enumerate(rows) if k == key]
    center = median(v for i, v in data)
    spread = median(abs(v - center) for i, v in data)
    if spread:
        out.extend(i for i, v in data if 0.6745 * abs(v - center) > 3.5 * spread)
return sorted(out)`,
    'Find the center and unit of spread for each machine first.|Bạn tìm tâm và đơn vị đo độ phân tán riêng cho mỗi máy.',
    'Machine A has median 2 and MAD 1 second. The lead can inspect its 9-second cycle. A flag alone gives no reason to delete the row.|Máy A có trung vị 2 giây và MAD 1 giây. Trưởng xưởng có thể kiểm tra chu kỳ 9 giây. Dấu cảnh báo chỉ là lý do để xem lại dòng đó.', {imports:'from statistics import median\n\n'})
);
