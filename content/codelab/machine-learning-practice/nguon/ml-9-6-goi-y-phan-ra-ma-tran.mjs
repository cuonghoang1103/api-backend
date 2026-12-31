import { modun, doc, viet } from './_ml.mjs';

export default modun('ml-9-6-goi-y-phan-ra-ma-tran',
  doc('Two hidden tastes|Hai khẩu vị ẩn',
    'A tea house gives each guest and each tea a short list of two hidden numbers. The predicted rating is the dot product. After a real rating arrives, one learning step moves the guest’s numbers a little.|Quán trà gán cho mỗi khách và mỗi loại trà một danh sách ngắn gồm 2 con số ẩn. Điểm dự đoán là tích vô hướng. Khi có điểm thật, một bước học nhích các số của khách đi một chút.',
    `guest = [1.0, 2.0]
tea = [3.0, 0.5]
rating = 5
rate = 0.1
guess = sum(g*t for g, t in zip(guest, tea))
error = rating - guess
moved = [g + rate*error*t for g, t in zip(guest, tea)]`,
    ['(guess, error)','round(moved[0], 2)','round(sum(g*t for g, t in zip(moved, tea)), 3)'],['(4.0, 1.0)','1.3','4.925'],
    [['The step is rate times error times the tea number.|Bước đi bằng rate nhân error nhân số của trà.',1,'1.1'],['The new guess moves toward 5 but does not reach it.|Điểm đoán mới tiến về 5 nhưng chưa chạm tới.',2,'5.0']],
    'Find the error before moving anything.|Bạn tính error trước khi nhích số nào.',
    'One step lifts the guess from 4 to about 4.925. The hidden numbers have no names, so nobody should call them sweetness without checking. The tea house must hide some ratings and test there, because known ratings always become easier to match.|Một bước đưa điểm đoán từ 4 lên khoảng 4,925. Các con số ẩn chưa có tên, nên đừng vội gọi một số là độ ngọt khi chưa kiểm. Quán phải giấu bớt vài điểm để thử, vì điểm đã biết thì càng học càng dễ khớp.'),
  viet('Both sides move together|Hai bên cùng nhích một lúc',
    'A vinyl shop trains hidden numbers for customers and records. The programmer updated the customer first and then used the new customer to update the record, so the two sides chased each other.|Tiệm đĩa than học các con số ẩn cho khách và cho đĩa. Người viết chương trình sửa phần của khách trước, rồi lấy luôn phần vừa sửa để tính cho đĩa, nên hai bên cứ đuổi theo nhau.',
    `u and v are lists of floats of equal length, for one customer and one record. The guess is the sum of u[j]*v[j] and error = rating - guess, using the old u and v.
For every position j: new u[j] = u[j] + rate*(error*v[j] - reg*u[j]) and new v[j] = v[j] + rate*(error*u[j] - reg*v[j]). The right-hand sides use only old values.
When rating is None the record was never rated, so return copies of u and v without any change.
Return (new u, new v) as two lists of floats.|u và v là 2 danh sách float dài bằng nhau, của một khách và một đĩa. Điểm đoán là tổng các u[j]*v[j], error = rating - điểm đoán, đều tính bằng u và v cũ.
Với mọi vị trí j: u[j] mới = u[j] + rate*(error*v[j] - reg*u[j]) và v[j] mới = v[j] + rate*(error*u[j] - reg*v[j]). Vế phải chỉ dùng giá trị cũ.
Khi rating là None nghĩa là đĩa chưa được chấm, bạn trả bản sao của u và v, giữ nguyên các số.
Trả tuple (u mới, v mới) gồm 2 danh sách float.`,
    'sgd_step(u, v, rating, rate, reg)', `if rating is None:
    return list(u), list(v)
error = rating-sum(a*b for a, b in zip(u, v))
new_u = [a+rate*(error*b-reg*a) for a, b in zip(u, v)]
new_v = [b+rate*(error*a-reg*b) for a, b in zip(u, v)]
return new_u, new_v`,
    [['[1.0,2.0], [3.0,0.5], 5, 0.5, 0','([2.5, 2.25], [3.5, 1.5])'],['[1.0,2.0], [3.0,0.5], 5, 0.5, 0.5','([2.25, 1.75], [2.75, 1.375])'],['[2.0], [2.0], 4, 0.25, 0.5','([1.75], [1.75])'],['[1.0,4.0], [0.5,1.0], None, 0.5, 1','([1.0, 4.0], [0.5, 1.0])'],['[1.0], [1.0], 0, 0.5, 0','([0.5], [0.5])']],
    [['Update the record from the old customer.|Bạn sửa đĩa bằng số cũ của khách.','new_v = [b+rate*(error*a-reg*b) for a, b in zip(u, v)]','new_v = [b+rate*(error*a-reg*b) for a, b in zip(new_u, v)]'],['An unrated record is not a rating of 0.|Đĩa chưa chấm không phải là điểm 0.',`if rating is None:
    return list(u), list(v)`,'rating = rating or 0'],['reg pulls each number toward 0.|reg kéo từng số về phía 0.','error*b-reg*a','error*b+reg*a']],
    `import numpy as np
a, b = np.array(u, float), np.array(v, float)
if rating is not None:
    e = rating-a @ b
    a, b = a*(1-rate*reg)+rate*e*b, b*(1-rate*reg)+rate*e*a
return a.tolist(), b.tolist()`,
    'Compute the error once and keep it for both lines.|Bạn tính error một lần rồi dùng cho cả hai dòng.',
    'The error is 1, so both lists move toward a better guess while the unrated record stays untouched. One step proves only that the arithmetic is right. The shop needs many passes, a hold-out set, and a watch on the point where the hold-out error starts to rise.|error bằng 1 nên cả hai danh sách nhích về phía đoán đúng hơn, còn đĩa chưa chấm thì đứng yên. Một bước chỉ chứng minh phép tính đúng. Tiệm cần nhiều lượt học, một tập để riêng và phải để ý lúc sai số trên tập đó bắt đầu tăng.'),
  viet('Can hidden numbers beat simple habits?|Số ẩn có thắng nổi thói quen đơn giản?',
    'An escape-room chain plans a matrix model. The boss first wants two cheap guesses on hidden ratings: one constant, and one that knows strict guests and popular rooms.|Chuỗi phòng giải đố định làm mô hình phân rã ma trận. Sếp muốn xem trước hai cách đoán rẻ tiền trên các điểm được giấu: một hằng số, và một cách biết ai khó tính, phòng nào được yêu thích.',
    `train and test are nonempty lists of (guest, room, rating). Learn only from train, in this order.
m is the mean rating. The room bias is the mean of (rating - m) over the train rows of that room. The guest bias is the mean of (rating - m - room bias) over the train rows of that guest.
The constant guess is m. The habit guess is m + room bias + guest bias, where a room or guest missing from train has bias 0.
Return (error of the constant guess, error of the habit guess) on test. The error is the square root of the mean of (rating - guess)**2.|train và test là danh sách không rỗng gồm bộ ba (khách, phòng, điểm). Chỉ học từ train, theo thứ tự sau.
m là điểm trung bình. Độ lệch của phòng là trung bình của (điểm - m) trên các dòng train của phòng đó. Độ lệch của khách là trung bình của (điểm - m - độ lệch của phòng) trên các dòng train của khách đó.
Cách hằng số luôn đoán m. Cách thói quen đoán m + độ lệch của phòng + độ lệch của khách, phòng hay khách chưa có trong train thì độ lệch là 0.
Trả tuple (sai số của cách hằng số, sai số của cách thói quen) trên test. Sai số là căn bậc hai của trung bình (điểm - điểm đoán)**2.`,
    'cheap_guesses(train, test)', `def mean(v):
    return sum(v)/len(v)
def by(index, values):
    box = {}
    for row, x in zip(train, values):
        box.setdefault(row[index], []).append(x)
    return {k: mean(v) for k, v in box.items()}
m = mean([r for g, room, r in train])
rooms = by(1, [r-m for g, room, r in train])
guests = by(0, [r-m-rooms[room] for g, room, r in train])
def error(guess):
    return mean([(r-guess(g, room))**2 for g, room, r in test])**0.5
return error(lambda g, room: m), error(lambda g, room: m+rooms.get(room, 0)+guests.get(g, 0))`,
    [["[('An','crypt',5),('An','lab',3),('Bo','crypt',4),('Bo','lab',2),('Cy','crypt',3)], [('Cy','lab',1),('Di','crypt',4),('An','attic',4)]",'(1.469693845669907, 0.3013856886670855)'],["[('a','x',2),('a','y',4)], [('a','x',2),('a','y',4)]",'(1.0, 0.0)'],["[('a','x',3)], [('b','z',5),('b','x',1)]",'(2.0, 2.0)'],["[('a','x',1),('b','x',5)], [('a','q',2),('b','q',5)]",'(1.5811388300841898, 0.7071067811865476)']],
    [['A new guest has bias 0, not a rating of 0.|Khách mới có độ lệch 0, không phải bị đoán điểm 0.','m+rooms.get(room, 0)+guests.get(g, 0)','m+rooms[room]+guests[g] if room in rooms and g in guests else 0'],['Judge both guesses on hidden ratings.|Bạn chấm cả hai cách trên điểm được giấu.','for g, room, r in test])**0.5','for g, room, r in train])**0.5'],['Remove the room effect before looking at guests.|Bạn trừ ảnh hưởng của phòng trước khi xét khách.','r-m-rooms[room] for','r-m for']],
    `import pandas as pd
a = pd.DataFrame(train, columns=['g', 'r', 'y'])
b = pd.DataFrame(test, columns=['g', 'r', 'y'])
m = a['y'].mean()
a['rest'] = a['y']-m
room = a.groupby('r')['rest'].mean()
a['rest'] -= a['r'].map(room)
guest = a.groupby('g')['rest'].mean()
guess = m + b['r'].map(room).fillna(0) + b['g'].map(guest).fillna(0)
return float(((b['y']-m)**2).mean()**0.5), float(((b['y']-guess)**2).mean()**0.5)`,
    'Work out m, then rooms, then guests, in that order.|Bạn tính m, rồi tới phòng, rồi tới khách, đúng thứ tự đó.',
    'Knowing strict guests and popular rooms cuts the error sharply without any hidden number. A matrix model must beat this, not the constant. With three hidden ratings the ranking could change tomorrow, so test on more guests and on later weeks.|Chỉ cần biết ai khó tính và phòng nào được yêu thích là sai số giảm hẳn, chưa cần số ẩn nào. Mô hình phân rã phải thắng cách này chứ không phải thắng hằng số. Mới giấu 3 điểm thì thứ hạng có thể đổi vào ngày mai, nên hãy thử trên nhiều khách hơn và trên các tuần sau.')
);
