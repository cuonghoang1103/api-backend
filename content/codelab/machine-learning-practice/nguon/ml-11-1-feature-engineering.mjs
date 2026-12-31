import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-11-1-feature-engineering',
  doc('A new hall at the planetarium|Phòng chiếu mới ở nhà thiên văn',
    'A planetarium learned its scale and its list of halls from old bookings. Today one group is larger than any before, another picks a hall that did not exist, and two guests have never missed a show.|Nhà thiên văn học thang số và danh sách phòng từ các phiếu cũ. Hôm nay có đoàn đông hơn mọi đoàn trước, có đoàn chọn phòng chưa từng có, và hai vị khách chưa lần nào vắng.',
    `sizes = [10, 20, 30]
halls = ["dome", "lab"]
def scale(x):
    return (x - min(sizes))/(max(sizes) - min(sizes))
def one_hot(hall):
    return [int(hall == h) for h in halls]
def missed_rate(missed, booked):
    return missed/(booked + 1)`,
    ['scale(40)','one_hot("roof")','(missed_rate(0, 0), missed_rate(0, 9), missed_rate(2, 3))'],['1.5','[0, 0]','(0.0, 0.0, 0.5)'],
    [['The scale can go above 1 for a larger group.|Đoàn đông hơn có thể vượt quá 1.',0,'1.0'],['An unknown hall switches on no column.|Phòng chưa biết thì chẳng cột nào được bật.',1,'[1, 0]']],
    'Use the smallest and largest old sizes, not today’s group.|Bạn dùng cỡ nhỏ nhất và lớn nhất cũ, không dùng đoàn hôm nay.',
    'All three helpers answer without crashing, but the last one hides something: a brand-new guest and a loyal one both get 0.0. Add a flag for guests without history. Before release, also count how often new halls and huge groups appear.|Cả ba hàm đều trả lời êm xuôi, nhưng hàm cuối giấu một chuyện: khách mới tinh và khách quen đều nhận 0,0. Bạn nên thêm cờ cho khách chưa có lịch sử. Trước khi dùng thật, hãy đếm xem phòng mới và đoàn quá đông xuất hiện bao nhiêu lần.'),
  viet('Two misses are not always equal|Hai lần vắng chưa chắc như nhau',
    'A puppet theatre calls guests who may not come. A guest with 2 misses in 3 bookings is not like one with 2 misses in 30, and the evening program must score one booking at a time.|Rạp múa rối gọi trước cho khách có thể vắng. Người vắng 2 lần trong 3 phiếu khác hẳn người vắng 2 lần trong 30 phiếu, và chương trình buổi tối phải tính cho từng phiếu một.',
    `Each booking is (past, missed, hour): the number of earlier bookings, how many of those were missed, and the start hour, all ints. first and last are the opening and closing hours.
For a valid booking build [missed/(past + 1), new guest flag, edge flag]. new guest flag is 1 when past is 0, otherwise 0. edge flag is 1 when hour equals first or last exactly, otherwise 0.
A booking with missed > past or with a negative count contradicts itself, so its result is None.
Return the list of results in the order of bookings. The result of one booking must not depend on the others.|Mỗi phiếu là (past, missed, hour): số phiếu trước đó, trong đó bao nhiêu phiếu bị vắng, và giờ bắt đầu, đều là int. first và last là giờ mở cửa và giờ đóng cửa.
Với phiếu hợp lệ, bạn dựng [missed/(past + 1), cờ khách mới, cờ giờ biên]. Cờ khách mới là 1 khi past bằng 0, ngược lại là 0. Cờ giờ biên là 1 khi hour bằng đúng first hoặc last, ngược lại là 0.
Phiếu có missed > past hoặc có số đếm âm là tự mâu thuẫn, nên kết quả của nó là None.
Trả danh sách kết quả theo thứ tự của bookings. Kết quả của một phiếu không được phụ thuộc các phiếu khác.`,
    'booking_features(bookings, first, last)', `result = []
for past, missed, hour in bookings:
    if past < 0 or missed < 0 or missed > past:
        result.append(None)
        continue
    result.append([missed/(past+1), int(past == 0), int(hour in (first, last))])
return result`,
    [['[(3,2,7),(30,2,12),(0,0,19),(1,2,9)], 7, 19','[[0.5, 0, 1], [0.06451612903225806, 0, 0], [0.0, 1, 1], None]'],['[(9,0,8)], 7, 19','[[0.0, 0, 0]]'],['[(0,0,8)], 7, 19','[[0.0, 1, 0]]'],['[(1,1,18),(-1,-2,7)], 7, 19','[[0.5, 0, 0], None]'],['[], 7, 19','[]']],
    [['A new guest needs a visible flag.|Khách mới cần một cờ nhìn thấy được.','int(past == 0)','int(missed == 0)'],['Only the exact edge hours count.|Chỉ đúng hai giờ biên mới được tính.','int(hour in (first, last))','int(hour <= first+1 or hour >= last-1)'],['Contradicting counts must be sent back.|Số đếm mâu thuẫn phải được trả lại.','missed > past','False']],
    `def one(past, missed, hour):
    if not 0 <= missed <= past:
        return None
    return [missed/(1+past), 0 if past else 1, 1 if hour == first or hour == last else 0]
return [one(*b) for b in bookings]`,
    'Write a function for one booking and call it for the whole list.|Bạn viết hàm cho một phiếu rồi gọi nó cho cả danh sách.',
    'The first guest gets 0.5 and the second about 0.065, which matches what the staff feel. The fourth booking claims more misses than bookings and must go back to the source. Check that these counts were already known when the booking was made.|Vị khách đầu nhận 0,5 còn vị thứ hai khoảng 0,065, đúng như cảm nhận của nhân viên. Phiếu thứ tư ghi số lần vắng nhiều hơn số phiếu nên phải trả về nơi ghi. Bạn cần kiểm các số đếm này đã có sẵn lúc khách đặt chỗ hay chưa.'),
  viet('Ready for a llama nobody met|Sẵn sàng cho con lạc đà lạ',
    'A llama trek turns wool type and weight into model columns. Each morning the old script learned the columns again from today’s animals, so the column order kept changing.|Đội đi bộ cùng lạc đà đổi kiểu lông và cân nặng thành cột cho mô hình. Sáng nào đoạn mã cũ cũng học lại cột từ đàn hôm đó, nên thứ tự cột cứ đổi liên tục.',
    `train and new are nonempty lists of (wool, weight). train has at least two different weights.
Learn two transformers on train only: OneHotEncoder(handle_unknown='ignore', sparse_output=False) for wool and MinMaxScaler() for weight.
Return (columns, table, unseen). columns is the list of wool names in the encoder’s order followed by 'weight'. table has one list of floats per row of new: the one-hot values, then the scaled weight, which may leave the range from 0 to 1.
unseen is the alphabetical list of different wool names in new that train does not have.|train và new là danh sách không rỗng gồm các cặp (kiểu lông, cân nặng). train có ít nhất 2 mức cân nặng khác nhau.
Bạn cho hai bộ biến đổi học chỉ trên train: OneHotEncoder(handle_unknown='ignore', sparse_output=False) cho kiểu lông và MinMaxScaler() cho cân nặng.
Trả tuple (tên cột, bảng, kiểu lạ). Tên cột là danh sách kiểu lông theo thứ tự của bộ mã hoá, rồi tới 'weight'. Bảng có một danh sách float cho mỗi dòng của new: các số one-hot, rồi cân nặng đã đổi thang, số này có thể ra ngoài khoảng từ 0 tới 1.
Kiểu lạ là danh sách các kiểu lông khác nhau có trong new mà train chưa có, xếp theo bảng chữ cái.`,
    'llama_table(train, new)', `from sklearn.preprocessing import MinMaxScaler, OneHotEncoder
enc = OneHotEncoder(handle_unknown='ignore', sparse_output=False).fit([[w] for w, _ in train])
scaler = MinMaxScaler().fit([[k] for _, k in train])
left = enc.transform([[w] for w, _ in new]).tolist()
right = scaler.transform([[k] for _, k in new]).tolist()
known = [str(w) for w in enc.categories_[0]]
table = [a+b for a, b in zip(left, right)]
return known+['weight'], table, sorted({w for w, _ in new}-set(known))`,
    [["[('silky',100),('curly',140),('silky',120)], [('curly',150),('woolly',100),('silky',130)]","(['curly', 'silky', 'weight'], [[1.0, 0.0, 1.25], [0.0, 0.0, 0.0], [0.0, 1.0, 0.75]], ['woolly'])"],["[('b',0),('a',8)], [('b',4)]","(['a', 'b', 'weight'], [[0.0, 1.0, 0.5]], [])"],["[('m',10),('n',14)], [('z',12),('k',6),('z',14)]","(['m', 'n', 'weight'], [[0.0, 0.0, 0.5], [0.0, 0.0, -1.0], [0.0, 0.0, 1.0]], ['k', 'z'])"]],
    [['The columns must come from train.|Các cột phải đến từ train.','.fit([[w] for w, _ in train])','.fit([[w] for w, _ in new])'],['The scale must come from train too.|Thang số cũng phải đến từ train.','MinMaxScaler().fit([[k] for _, k in train])','MinMaxScaler().fit([[k] for _, k in new])'],['Report wool names the model has never seen.|Bạn báo các kiểu lông mô hình chưa từng thấy.','sorted({w for w, _ in new}-set(known))','[]']],
    `names = sorted({w for w, _ in train})
low = min(k for _, k in train)
high = max(k for _, k in train)
table = []
unseen = set()
for wool, weight in new:
    if wool not in names:
        unseen.add(wool)
    table.append([float(wool == n) for n in names]+[(weight-low)/(high-low)])
return names+['weight'], table, sorted(unseen)`,
    'Call fit twice, both times with train.|Bạn gọi fit hai lần, lần nào cũng với train.',
    'The heavy llama gets 1.25 and the woolly one gets two zeros, yet the column order never moves. The program keeps running, which is not the same as understanding a woolly llama. Log the unseen list each morning and retrain when it stops being rare.|Con lạc đà nặng nhận 1,25, con lông xù nhận 2 số 0, còn thứ tự cột không đổi. Chương trình vẫn chạy, nhưng chạy được chưa có nghĩa là hiểu con lông xù. Mỗi sáng đội nên ghi lại danh sách kiểu lạ và dạy lại mô hình khi chúng hết hiếm.',sk)
);
