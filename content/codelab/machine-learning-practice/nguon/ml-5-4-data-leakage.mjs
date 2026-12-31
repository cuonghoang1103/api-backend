import { modun, doc, viet, sk, tron } from './_ml.mjs';

export default modun('ml-5-4-data-leakage',
  doc('An empty repair field|Ô trống trên phiếu sửa máy',
    'A repair shop predicts whether a laptop will be scrapped. The invoice amount is filled only for repaired machines, after the decision. Each pair holds the amount and the scrap flag.|Tiệm sửa máy dự đoán máy nào phải bỏ. Sau khi quyết định, thợ chỉ ghi tiền công cho máy sửa được. Mỗi cặp gồm tiền công và cờ bỏ máy.',
    `rows = [(None,1),(20,0),(0,0),(None,1)]
flags = [int(bill is None) for bill,y in rows]`,
    ['flags','sum(flags)','sum(f==r[1] for f,r in zip(flags,rows))'],['[1, 0, 0, 1]','2','4'],
    [['A free repair still has a bill.|Sửa miễn phí vẫn có hoá đơn.',0,'[1, 0, 1, 1]'],['Count matches for both labels.|Bạn đếm cả hai nhãn đoán đúng.',2,'2']],
    'Check when the invoice becomes known.|Bạn xem lúc nào mới biết tiền công.',
    'The blank flag copies all four labels. The shop must drop it before testing the model again. A fair comparison keeps the same machines for evaluation.|Dấu ô trống chép đúng cả 4 nhãn. Tiệm cần bỏ dấu này trước khi chấm lại. Muốn so công bằng, thợ phải giữ nguyên các máy dùng để kiểm tra.'),
  viet('The changing reference|Mốc đo bị dịch',
    'A fish farm checks dissolved oxygen in mg per litre. A new pond should have no effect on the reference used for old ponds.|Trại cá đo ôxy hoà tan theo mg/lít. Khi thêm hồ mới, mốc dùng để đọc số đo của hồ cũ phải giữ nguyên.',
    'Train and test list readings. Fit StandardScaler on a one-column training table. Return (training mean in mg/litre, list of transformed training readings, list of transformed test readings) with floats. For a constant column the scale is 1. Empty train gives None and empty test gives an empty last list.|train và test là danh sách số đo. Bạn fit StandardScaler trên bảng học 1 cột. Trả tuple gồm trung bình tập học theo mg/lít, danh sách số đã đổi của tập học và danh sách số đã đổi của tập kiểm, tất cả kiểu float. Cột hằng dùng thang 1. train rỗng trả None, test rỗng thì danh sách cuối rỗng.',
    'oxygen(train, test)', `from sklearn.preprocessing import StandardScaler
if not train:
    return None
s = StandardScaler().fit([[v] for v in train])
def convert(values):
    if not values:
        return []
    return s.transform([[v] for v in values]).ravel().round(3).tolist()
return round(float(s.mean_[0]),3), convert(train), convert(test)`,
    [['[4,6], [9,3]','(5.0, [-1.0, 1.0], [4.0, -2.0])'],['[3,3], [7]','(3.0, [0.0, 0.0], [4.0])'],['[2,6], []','(4.0, [-1.0, 1.0], [])'],['[], [5]','None']],
    [['The reference belongs to training.|Mốc phải lấy từ tập học.','for v in train]','for v in train+test]'],['Keep the same scale for new ponds.|Bạn giữ thang cũ cho hồ mới.','s.transform','s.fit_transform']],
    `from sklearn.preprocessing import StandardScaler
if not train:
    return None
s = StandardScaler()
a = s.fit_transform(list(zip(train)))
b = s.transform(list(zip(test))) if test else []
return round(sum(train)/len(train),3), [round(float(x[0]),3) for x in a], [round(float(x[0]),3) for x in b]`,
    'The test readings should never change the first two outputs.|Số đo kiểm tra phải giữ nguyên 2 đầu ra đầu tiên.',
    'The training mean is 5 and the first new reading is four standard deviations above it. The farm needs labelled outcomes before relying on this signal. Check whether the new sensor uses the same units.|Mốc học là 5 mg/lít, số đo mới đầu tiên cao hơn 4 độ lệch chuẩn. Trại cần kết quả thực tế để đánh giá tín hiệu này. Kỹ sư cũng cần kiểm tra đơn vị của cảm biến mới.',{...sk,...tron}),
  viet('The column that knew tomorrow|Cột biết trước ngày mai',
    'A courier selects a single signal for late deliveries. A colleague ranked columns on the full file, including future answers. One signal comes from past deliveries, so a history count must exclude outcomes recorded after dispatch. You must redo the selection and check the chosen signal on later trips.|Đội giao hàng chọn 1 tín hiệu báo trễ. Đồng nghiệp đã xếp hạng các cột trên cả tệp, gồm cả đáp án tương lai. Một tín hiệu dựa trên lịch sử giao hàng nên khi đếm phải loại kết quả ghi sau lúc xe xuất phát. Bạn cần chọn lại rồi kiểm tín hiệu trên những chuyến sau.',
    'Each row in train and test is (signal A, signal B, late flag), all 0 or 1. Choose the signal with more matches to the flag on train, preferring A on a tie. Return (zero-based column index, number of correct test predictions) as ints. Empty train gives None. Empty test gives a count of 0.|Mỗi dòng train và test gồm tín hiệu A, tín hiệu B và cờ trễ, đều nhận 0 hoặc 1. Chọn tín hiệu trùng cờ nhiều hơn trên train, ưu tiên A khi hoà. Trả tuple chỉ số cột từ 0 và số lần đoán đúng trên test, đều kiểu int. train rỗng trả None, test rỗng thì số đúng bằng 0.',
    'select(train, test)', `if not train:
    return None
def hits(rows, j):
    return sum(row[j]==row[2] for row in rows)
j = int(hits(train,1)>hits(train,0))
return j, hits(test,j)`,
    [['[(1,0,1),(0,0,0)], [(1,0,0),(0,1,1),(1,0,0)]','(0, 0)'],['[(0,1,1)], [(1,0,0)]','(1, 1)'],['[(0,0,0)], []','(0, 0)'],['[], []','None']],
    [['Select before looking at test labels.|Bạn chọn trước khi xem nhãn kiểm tra.','hits(train,1)>hits(train,0)','hits(train+test,1)>hits(train+test,0)'],['Report the later score.|Bạn báo điểm đợt sau.','hits(test,j)','hits(train,j)']],
    `if not train:
    return None
votes = sum((b==y)-(a==y) for a,b,y in train)
column = 1 if votes>0 else 0
return column, len([r for r in test if r[column]==r[-1]])`,
    'Separate the rows that choose the column from those that grade it.|Bạn tách dòng chọn cột khỏi dòng chấm cột ấy.',
    'A wins on the training trips but misses all three later trips. The courier should hold back the alert. Check when the signals become available and validate on another period.|A thắng trên tập học nhưng sai cả 3 chuyến sau. Đội giao hàng nên hoãn bật cảnh báo. Họ cần kiểm thời điểm có từng tín hiệu và thử lại trên đợt khác.')
);
