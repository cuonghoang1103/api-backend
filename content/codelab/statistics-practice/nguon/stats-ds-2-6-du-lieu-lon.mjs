import { modun, doc, viet, dai } from './_tk.mjs';

export default modun('stats-ds-2-6-du-lieu-lon',
doc('Two batches|Hai lô dữ liệu',
    'A laundry reads bags of linen in batches. A query takes only the weight column from each batch and returns its count and total kg. The manager checks a report that averages batch means.|Xưởng giặt đọc số cân theo từng lô túi vải. Truy vấn chỉ lấy cột khối lượng ở mỗi lô rồi trả số túi và tổng kg. Quản lý kiểm báo cáo lấy trung bình của các trung bình lô.',
    'counts = [1, 3]\ntotals = [8, 12]',
    ['totals[0] / counts[0]','totals[1] / counts[1]','sum(totals) / sum(counts)'],['8.0','4.0','5.0'],
    [['A batch total is not a per-bag weight.|Tổng lô khác khối lượng mỗi túi.',1,'12.0'],['Equal batch weights ignore the number of bags.|Cho mỗi lô trọng số bằng nhau sẽ bỏ qua số túi.',2,'6.0']],
    'Count bags across both batches.|Bạn đếm túi của cả hai lô.',
    'The second batch has three times as many bags. The manager can use 5 kg per bag for the full load. The unweighted 6 kg would overstate it.|Lô thứ hai có số túi gấp 3 lần lô đầu. Quản lý có thể dùng 5 kg mỗi túi cho toàn chuyến. Mức 6 kg khi chia đều trọng số sẽ cao hơn thực tế.'),
  viet('One slot for an audit|Một chỗ trong mẫu kiểm',
    'A radio station checks one request from a stream of unknown length. The team stores the chosen ID alongside the seed because the stream can be reordered.|Đài phát thanh kiểm tra một yêu cầu trong luồng chưa biết độ dài. Đội lưu mã đã chọn cùng hạt giống vì thứ tự luồng có thể thay đổi.',
    'The iterable yields text IDs. Keep the first, then for each later ID at position i starting at 2 replace the saved ID if the next Random(seed).random() draw is below 1/i. Use one generator with integer seed and no draw for the first ID. Return the saved string or None if empty.|`stream` lần lượt cho mã chuỗi. Giữ mã đầu, sau đó với mỗi mã ở vị trí i từ 2, thay mã đang giữ nếu số rút tiếp theo nhỏ hơn 1/i. Dùng một bộ sinh `Random(seed)` với `seed` nguyên, gọi `random()` mỗi lượt sau mã đầu. Trả chuỗi đang giữ hoặc None nếu rỗng.',
    'pick(stream, seed)', 'rng = Random(seed)\nkept = None\nfor i, code in enumerate(stream, 1):\n    if i == 1 or rng.random() < 1 / i:\n        kept = code\nreturn kept',
    [["['A', 'B', 'C'], 1","'B'"],["['A', 'B', 'C'], 2","'A'"],['[], 1','None'],["['D'], 3","'D'"]],
    [['Using a fixed chance favors late IDs.|Xác suất cố định ưu ái mã đến sau.','1 / i','1'],['Drawing for the first ID shifts the stream.|Rút số cho mã đầu sẽ dịch cả chuỗi.','i == 1 or rng.random() < 1 / i','rng.random() < 1 / i']],
    'items = iter(stream)\nchosen = next(items, None)\nr = Random(seed)\nfor index, item in enumerate(items, 2):\n    if index * r.random() < 1:\n        chosen = item\nreturn chosen',
    'The first ID starts in the slot without a draw.|Mã đầu vào chỗ trống mà chưa cần rút số.',
    'Seed 1 replaces A with B and keeps B at the third step. The station can audit B. Under independent uniform draws each request has a one-in-three chance here.|Hạt giống 1 thay A bằng B rồi giữ B ở bước thứ ba. Đài có thể kiểm tra yêu cầu B. Với các lượt rút đều và độc lập, mỗi yêu cầu ở đây có xác suất 1/3 được chọn.',
    {imports:'from random import Random\n\n'}),
  viet('Small groups in a review|Nhóm nhỏ trong đợt kiểm',
    'A parcel depot checks the same number of parcels from each lane. The supervisor needs an estimate for all parcels, giving each lane its actual share of work.|Kho kiểm số kiện như nhau ở mỗi làn. Trưởng kho cần ước lượng cho toàn bộ kiện theo tỷ trọng công việc thực của từng làn.',
    'Each pair is (positive int lane size, nonempty list of sampled weights in kg). Return the float mean kg weighted by lane size, or None if there are no lanes.|Mỗi cặp trong `lanes` gồm số kiện nguyên dương của làn và danh sách mẫu khối lượng theo kg có ít nhất một số. Trả trung bình kg kiểu float có trọng số theo số kiện từng làn. Rỗng cho None.',
    'weighted(lanes)', 'if not lanes:\n    return None\nreturn sum(n * sum(xs) / len(xs) for n, xs in lanes) / sum(n for n, xs in lanes)',
    [['[(10, [2, 4]), (30, [6, 8])]','6.0'],['[(5, [4])]','4.0'],['[]','None']],
    [['Equal weights overstate small lanes.|Trọng số đều làm nhóm nhỏ ảnh hưởng quá mức.','n * sum(xs)','sum(xs)'],['Adding sampled weights without averaging counts samples twice.|Cộng số cân mẫu mà chưa lấy trung bình sẽ tính thừa.',' / len(xs)','']],
    'from statistics import fmean\nif not lanes:\n    return None\ntotal = sum(size for size, _ in lanes)\nreturn sum(size / total * fmean(sample) for size, sample in lanes)',
    'Estimate each lane mean before applying its population share.|Bạn tính trung bình từng làn trước khi nhân tỷ trọng tổng thể.',
    'The large lane has three quarters of the parcels and averages 7 kg. The supervisor can plan around an estimate of 6 kg overall. A larger audit could check how stable that estimate is.|Làn lớn chứa 75 % số kiện và có trung bình mẫu 7 kg. Trưởng kho có thể lấy 6 kg làm ước lượng chung. Kiểm thêm kiện sẽ giúp đánh giá độ ổn định của ước lượng.'),
  viet('A streaming quality report|Kiểm chất lượng theo luồng',
    'A canning line exports batches of weights. The foreman needs counts by band, missing readings and the overall mean. A single extreme reading may be a real fault, so keep it and count it separately.|Dây chuyền đóng hộp xuất số cân theo lô. Quản đốc cần số hộp theo dải cân, số đo thiếu và trung bình chung. Số đo cực đoan có thể là lỗi sản xuất thật nên vẫn phải tính và đếm riêng.',
    'Batches is an iterable of lists of integer grams or None. Read each batch once. Return (missing count, three counts, mean, flagged count). The list of int counts covers below 95, [95, 105), and at least 105 g. Flag readings outside [90, 110] g. All counts are ints. The mean of all known readings is float or None if none are known. Empty gives (0, [0, 0, 0], None, 0).|`batches` lần lượt cho các danh sách số gam nguyên hoặc None. Đọc mỗi lô một lần. Trả tuple số thiếu, danh sách 3 số đếm, trung bình và số bị đánh dấu. Ba dải cân là dưới 95, [95, 105) và từ 105 g. Đánh dấu số đo ngoài [90, 110] g. Các số đếm là int. Trung bình mọi số đo đã biết là float hoặc None nếu thiếu hết. Rỗng cho (0, [0, 0, 0], None, 0).',
    'quality(batches)', `missing = total = flagged = 0
counts = [0, 0, 0]
for batch in batches:
    for g in batch:
        if g is None:
            missing += 1
            continue
        counts[0 if g < 95 else 1 if g < 105 else 2] += 1
        total += g
        flagged += g < 90 or g > 110
n = sum(counts)
return missing, counts, total / n if n else None, flagged`,
    [['[[None, 90], [95, 105, 110, 120]]','(1, [1, 1, 3], 104.0, 1)'],['[[None], []]','(1, [0, 0, 0], None, 0)'],['[]','(0, [0, 0, 0], None, 0)'],['[[80], [100, 100, 100]]','(0, [1, 3, 0], 95.0, 1)']],
    [['Dropping flagged weights biases the mean.|Bỏ số bị đánh dấu làm lệch trung bình.','total += g','total += g if 90 <= g <= 110 else 0'],['Including both boundary values as faults overcounts.|Đánh dấu cả hai biên sẽ đếm thừa.','g < 90 or g > 110','g <= 90 or g >= 110']],
    `from collections import Counter
bins = Counter()
weight = 0
for row in batches:
    for x in row:
        if x is None:
            bins["missing"] += 1
        else:
            bins[int(x >= 95) + int(x >= 105)] += 1
            weight += x
            bins["fault"] += abs(x - 100) > 10
counts = [bins[i] for i in range(3)]
return bins["missing"], counts, weight / sum(counts) if sum(counts) else None, bins["fault"]`,
    'Keep running totals and check the two sets of boundaries separately.|Bạn cộng dồn theo lô và kiểm riêng hai bộ ngưỡng.',
    'The five weights sum to 520 g, including one at 120 g. The foreman can compare the 104 g mean with the 105 g median from the small trial. To see whether defects cluster on a machine, he needs its ID beside each weight.|Năm số đo cộng lại được 520 g, gồm một hộp 120 g. Quản đốc có thể so trung bình 104 g với trung vị 105 g của lần thử nhỏ. Muốn biết lỗi có tập trung ở một máy hay không, anh cần thêm mã máy cạnh mỗi số cân.', dai)
);
