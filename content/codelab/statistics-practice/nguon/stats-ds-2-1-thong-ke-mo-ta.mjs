import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-2-1-thong-ke-mo-ta',
doc('One heavy parcel|Một kiện hàng nặng',
    'A runner carries four parcels in kg. The last parcel is unusually heavy, so the team checks how it affects the usual load.|Nhân viên giao hàng mang bốn kiện có khối lượng tính bằng kg. Kiện cuối nặng bất thường nên cả đội xem nó ảnh hưởng thế nào tới mức điển hình.',
    'from statistics import median\nkg = [1, 2, 3, 18]\nmid = median(kg)',
    ['sum(kg) / len(kg)','mid','median(abs(x - mid) for x in kg)'],['6.0','2.5','1.0'],
    [['Taking only the lower middle misses the even case.|Lấy riêng số giữa phía dưới sẽ sai khi có số chẵn kiện.',1,'2'],['The largest distance is not the median distance.|Khoảng cách lớn nhất khác trung vị các khoảng cách.',2,'15.5']],
    'Sort the distances to the median separately.|Bạn xếp riêng các khoảng cách đến trung vị.',
    'The middle weights give 2.5 kg, and the middle distances give a MAD of 1 kg. The team can plan for a typical parcel near 2.5 kg. It still needs a plan for the 18 kg load.|Hai số cân giữa cho 2,5 kg, còn trung vị các khoảng cách cho MAD 1 kg. Đội giao hàng có thể lấy 2,5 kg làm mức điển hình. Riêng kiện 18 kg vẫn cần phương án vận chuyển.'),
  viet('Edges of the box|Hai mép hộp',
    'A print shop prepares a box plot of drying times. The designer needs the five-number summary and the width of the middle half.|Xưởng in chuẩn bị biểu đồ hộp cho thời gian khô mực. Người thiết kế cần bản tóm tắt 5 số cùng độ rộng của nửa giữa.',
    'Given a list of minutes, return a tuple of floats (minimum, Q1, median, Q3, maximum, IQR). For each quartile interpolate linearly at zero-based index p·(n−1) in sorted data, with p = 0.25, 0.5, 0.75. IQR is Q3 minus Q1. Empty gives None.|Danh sách `times` chứa số phút. Trả tuple float gồm nhỏ nhất, Q1, trung vị, Q3, lớn nhất và IQR. Với mỗi tứ phân vị, nội suy tuyến tính ở chỉ số p·(n−1) tính từ 0 trên dãy đã xếp, với p lần lượt là 0,25, 0,5 và 0,75. IQR = Q3 − Q1. Rỗng cho None.',
    'box(times)', `if not times:
    return None
x = sorted(times)
def quantile(p):
    pos = p * (len(x) - 1)
    i = int(pos)
    return float(x[i] + (pos - i) * (x[min(i + 1, len(x) - 1)] - x[i]))
a, b, c = map(quantile, (0.25, 0.5, 0.75))
return float(x[0]), a, b, c, float(x[-1]), c - a`,
    [['[9, 1, 5, 3]','(1.0, 2.5, 4.0, 6.0, 9.0, 3.5)'],['[7]','(7.0, 7.0, 7.0, 7.0, 7.0, 0.0)'],['[]','None']],
    [['Rounding the index loses interpolation.|Làm tròn chỉ số sẽ mất phần nội suy.','pos = p * (len(x) - 1)','pos = round(p * (len(x) - 1))'],['Using the full range includes the tails.|Lấy toàn khoảng sẽ tính cả hai đuôi.','c - a','float(x[-1] - x[0])']],
    `from statistics import quantiles
if not times:
    return None
a, b, c = quantiles(times, n=4, method="inclusive") if len(times) > 1 else times * 3
return tuple(map(float, (min(times), a, b, c, max(times), c - a)))`,
    'The first position is three quarters of the way from index 0 to 1 for four readings.|Với 4 số đo, vị trí đầu nằm cách chỉ số 0 một đoạn bằng 3/4 quãng đường đến chỉ số 1.',
    'The middle half runs from 2.5 to 6 minutes. The printer can use this span for routine planning. The maximum of 9 minutes matters for a tight deadline.|Nửa giữa trải từ 2,5 đến 6 phút. Xưởng in có thể dùng khoảng này để lên lịch thường ngày. Khi sát hạn giao hàng, người quản lý cần để ý mức cao nhất 9 phút.'),
  viet('An extra digit|Một chữ số thừa',
    'A bakery checks a possible typo in the largest order. The owner wants ordinary and trimmed averages before deciding whether to change tomorrow’s batch.|Lò bánh nghi đơn lớn nhất bị gõ thừa một chữ số. Chủ lò muốn so trung bình thường với trung bình cắt trước khi đổi mẻ bánh ngày mai.',
    'Given a list of integer loaf counts, return (mean, trimmed mean) as floats. Sort and remove floor(n/10) values from each end for the second mean only. Empty gives None.|Danh sách `orders` chứa số ổ bánh kiểu int. Trả tuple trung bình thường và trung bình cắt kiểu float. Riêng số thứ hai, xếp dãy rồi bỏ phần nguyên của n/10 phần tử ở mỗi đầu. Rỗng cho None.',
    'trim(orders)', 'if not orders:\n    return None\nn = len(orders)\nk = n // 10\nmiddle = sorted(orders)[k:n-k]\nreturn sum(orders) / n, sum(middle) / len(middle)',
    [['[92, 2, 2, 2, 2, 2, 2, 2, 2, 0]','(10.8, 2.0)'],['[1, 9]','(5.0, 5.0)'],['[]','None']],
    [['Cutting just the high end gives an uneven trim.|Chỉ cắt đầu cao sẽ làm lệch phép cắt.','[k:n-k]','[:n-k]'],['Using the original count understates the trimmed mean.|Dùng số lượng ban đầu làm trung bình cắt thấp đi.','len(middle)','n']],
    'from statistics import fmean\nif not orders:\n    return None\nx = sorted(orders)\nfor _ in range(len(x) // 10):\n    x.pop()\n    x.pop(0)\nreturn fmean(orders), fmean(x)',
    'Check the number left after trimming both ends.|Bạn đếm số đơn còn lại sau khi cắt hai đầu.',
    'Removing 0 and 92 leaves eight orders of 2. The baker can use 2 loaves for a typical order. She should verify the order of 92 before planning total stock.|Bỏ 0 và 92 thì còn 8 đơn, mỗi đơn 2 ổ. Chủ lò có thể lấy 2 ổ làm mức điển hình. Chị cần xác minh đơn 92 ổ trước khi tính tổng nguyên liệu.')
);
