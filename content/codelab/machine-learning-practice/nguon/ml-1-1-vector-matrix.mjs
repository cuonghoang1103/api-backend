import { modun, doc, viet, np, de } from './_ml.mjs';

export default modun('ml-1-1-vector-matrix',
  doc('Two numbers in the wrong seats|Hai con số ngồi nhầm chỗ',
    'A fishing boat describes a trip as [number of crew, hours at sea]. Each position has its own weight, and the fuel estimate adds the products. A clerk once typed the two numbers in the opposite order.|Tàu cá mô tả một chuyến bằng [số người, số giờ trên biển]. Mỗi vị trí có hệ số riêng, và lượng dầu dự tính là tổng các tích. Có lần nhân viên gõ ngược thứ tự hai con số.',
    `weights = [2, 10]
trip = [4, 7]
def dot(a, b):
    return sum(x*y for x, y in zip(a, b))`,
    ['dot(weights, trip)','dot(weights, trip[::-1])','len([trip, [3, 5], [6, 9]])'],['78','54','3'],
    [['Multiply the numbers that share a position.|Bạn nhân các số cùng vị trí.',0,'187'],['Swapping the trip changes the estimate.|Đảo thứ tự chuyến đi thì kết quả đổi.',1,'78']],
    'Match position with position, then add.|Bạn ghép đúng vị trí rồi mới cộng.',
    'The swapped trip gives 54 instead of 78 and raises no error. A model cannot know that crew and hours changed places. Store the column names beside the weights and check them before every prediction.|Chuyến bị đảo cho 54 thay vì 78 mà chương trình không báo lỗi gì. Mô hình không thể biết số người và số giờ đã đổi chỗ. Bạn nên lưu tên cột cạnh hệ số và kiểm lại trước mỗi lần dự đoán.'),
  viet('One price list, many bouquets|Một bảng giá cho nhiều bó hoa',
    'A florist prices bouquets with one weight per flower type. Some order sheets arrive with a missing column, and the shop would rather stop than send a wrong price.|Tiệm hoa tính giá bó hoa bằng một hệ số cho mỗi loại hoa. Có phiếu đặt gửi tới bị thiếu cột, và tiệm thà dừng lại còn hơn báo giá sai.',
    `X is a list of rows, one row of counts per bouquet. w is a list of prices, one per column.
Return a list with one float per row: the sum of count times price over all columns.
Return None when any row does not have exactly as many values as w. An empty X gives [].|X là danh sách các hàng, mỗi hàng ghi số bông từng loại của một bó. w là danh sách giá, mỗi cột một giá.
Trả danh sách mỗi hàng một float, bằng tổng các tích số bông với giá trên mọi cột.
Trả None khi có hàng không đủ hoặc thừa số lượng giá trị so với w. X rỗng trả [].`,
    'price_all(X, w)', `import numpy as np
if any(len(row) != len(w) for row in X):
    return None
if not X:
    return []
return (np.array(X, float) @ np.array(w, float)).tolist()`,
    [['[[3,1],[0,4],[2,2]], [5,2.5]','[17.5, 10.0, 15.0]'],['[[3,1],[4]], [5,2]','None'],['[[1,2,3]], [1,10,100]','[321.0]'],['[[3,1,1],[1,1,1]], [5,2]','None'],['[], [5,2]','[]']],
    [['Every row must have one count per price.|Mỗi hàng phải có đủ một số cho mỗi giá.','any(len(row) != len(w) for row in X)','X and len(X[0]) != len(w)'],['The weights belong to columns.|Hệ số đi theo cột.','np.array(X, float) @ np.array(w, float)','np.array(X, float) @ np.array(w[::-1], float)']],
    `prices = []
for row in X:
    if len(row) != len(w):
        return None
    total = 0.0
    for count, price in zip(row, w):
        total += count*price
    prices.append(total)
return prices`,
    'Check the shape before multiplying.|Bạn kiểm kích thước trước khi nhân.',
    'Three bouquets with two flower types make a table of shape (3, 2), so the answer has three prices. A matching shape is not proof that the columns are in the right order. The florist should also compare a few prices with old receipts.|Ba bó hoa với 2 loại hoa tạo thành bảng 3 hàng 2 cột nên kết quả có 3 giá. Kích thước khớp chưa chứng minh các cột đúng thứ tự. Tiệm nên so thêm vài giá với hoá đơn cũ.',{...np,...de}),
  viet('The new kitchen scale|Chiếc cân mới của tiệm gia vị',
    'A spice shop learned prices from weights in kilograms. The new scale sends grams, and the old model suddenly quotes huge prices. The manager asks for corrected weights and wants to see how bad the mistake was.|Tiệm gia vị học cách tính giá từ khối lượng theo kg. Chiếc cân mới gửi số theo gam nên mô hình cũ bỗng báo giá rất cao. Quản lý cần bộ hệ số đã sửa và muốn biết lỗi lớn tới đâu.',
    `w lists the learned weights, one per column. factors lists positive numbers: each new value in column j equals the old value times factors[j]. X_new is a list of rows already in the new units, with one value per column.
Return (new_w, gap). new_w lists floats that make every prediction on X_new equal to the old prediction on the same item in old units.
gap is the largest absolute difference between predictions on X_new using w and using new_w, as a float. Use 0.0 for an empty X_new. A prediction is the sum of value times weight, with no constant term.|w là danh sách hệ số đã học, mỗi cột một số. factors là danh sách số dương: giá trị mới ở cột j bằng giá trị cũ nhân factors[j]. X_new là danh sách các hàng đã theo đơn vị mới, mỗi cột một giá trị.
Trả tuple (new_w, gap). new_w là danh sách float sao cho mọi dự đoán trên X_new bằng đúng dự đoán cũ của cùng món hàng theo đơn vị cũ.
gap là khoảng lệch tuyệt đối lớn nhất giữa dự đoán trên X_new dùng w và dùng new_w, kiểu float. X_new rỗng thì gap là 0.0. Dự đoán là tổng các tích giá trị với hệ số, không cộng hằng số.`,
    'change_units(w, factors, X_new)', `new_w = [a/f for a, f in zip(w, factors)]
def predict(row, weights):
    return sum(x*a for x, a in zip(row, weights))
gap = max((abs(predict(row, w)-predict(row, new_w)) for row in X_new), default=0.0)
return new_w, float(gap)`,
    [['[80,5], [1000,1], [[250,2],[500,0]]','([0.08, 5.0], 39960.0)'],['[4,-6], [2,0.5], [[10,1]]','([2.0, -12.0], 26.0)'],['[3,7], [1,1], [[2,9]]','([3.0, 7.0], 0.0)'],['[8,1], [4,1], [[4,0],[-8,0]]','([2.0, 1.0], 48.0)'],['[9], [3], []','([3.0], 0.0)']],
    [['Bigger numbers need smaller weights.|Số đo lớn lên thì hệ số phải nhỏ đi.','a/f for a, f','a*f for a, f'],['Report the worst row by size, whatever the direction.|Bạn báo hàng lệch nhiều nhất, dù lệch về phía nào.','abs(predict(row, w)-predict(row, new_w))','predict(row, w)-predict(row, new_w)']],
    `import numpy as np
old = np.array(w, float)
fixed = old/np.array(factors, float)
if not X_new:
    return fixed.tolist(), 0.0
shift = np.array(X_new, float) @ (old-fixed)
return fixed.tolist(), float(np.abs(shift).max())`,
    'Ask what one old unit has become.|Bạn tự hỏi một đơn vị cũ nay thành bao nhiêu đơn vị mới.',
    'Dividing the first weight by 1000 brings the quotes back. The old weights would have overcharged one order by 39,960. A price model needs the unit stored with each column, and an alert when values leave their usual range.|Chia hệ số đầu cho 1.000 thì báo giá trở lại bình thường. Giữ hệ số cũ sẽ tính dư cho một đơn tới 39.960. Mô hình tính giá cần lưu đơn vị cạnh mỗi cột và báo động khi số đo ra khỏi khoảng quen thuộc.',np)
);
