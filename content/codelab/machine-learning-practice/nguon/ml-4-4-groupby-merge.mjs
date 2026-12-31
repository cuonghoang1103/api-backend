import { modun, doc, viet, pd } from './_ml.mjs';

export default modun('ml-4-4-groupby-merge',
  doc('Three tickets became more|Ba tấm vé bỗng nhiều lên',
    'A steam-train museum joins its ticket table with a table of visits. Each table has two rows for guest A. The report suddenly shows more tickets than the museum sold.|Bảo tàng xe lửa hơi nước ghép bảng vé với bảng lượt thăm. Bảng nào cũng có 2 dòng của khách A. Báo cáo bỗng ghi nhiều vé hơn số vé đã bán.',
    `import pandas as pd
tickets = pd.DataFrame({"guest": ["A", "A", "B"], "price": [5, 7, 4]})
visits = pd.DataFrame({"guest": ["A", "A", "C"], "day": [1, 2, 3]})
inner = tickets.merge(visits, on="guest")
left = tickets.merge(visits, on="guest", how="left")`,
    ['len(inner)','len(left)','(int(tickets.price.sum()), int(left.price.sum()))'],['4','5','(16, 28)'],
    [['Each ticket of A meets both visits of A.|Mỗi vé của A gặp cả 2 lượt thăm của A.',0,'2'],['A left join keeps guest B as well.|Ghép trái giữ cả khách B.',1,'4']],
    'Draw lines between equal guests and count them.|Bạn nối các dòng trùng khách rồi đếm số đường nối.',
    'The join turned 16 of income into 28 without a single new ticket. A model trained on this table would count guest A twice. Make one row per guest on the right side first, and check that the number of rows stays the same after every join.|Phép ghép biến doanh thu 16 thành 28 dù chưa bán thêm vé nào. Mô hình học trên bảng này sẽ tính khách A nhiều lần. Bạn gom bảng bên phải còn mỗi khách một dòng trước, và sau mỗi lần ghép thì kiểm xem số dòng có giữ nguyên không.',pd),
  viet('What the driver knew that morning|Sáng hôm đó tài xế biết gì',
    'A taxi firm wants each rider’s history as model input. The first version counted trips that happened after the prediction day, and the test score looked wonderful.|Hãng taxi muốn đưa lịch sử của từng khách vào mô hình. Bản đầu tiên đếm cả những cuốc xe diễn ra sau ngày dự đoán, và điểm kiểm đẹp như mơ.',
    `trips is a list of (rider, day, fare, cancelled), day is an int and cancelled is 0 or 1. Use only trips with day < cutoff.
Return a dict from rider to (number of trips, total fare, share cancelled) as an int and two floats.
Riders without any earlier trip do not appear in the dict. No earlier trip at all gives {}.|trips là danh sách bộ bốn (khách, ngày, tiền xe, huỷ), ngày là int, huỷ là 0 hoặc 1. Chỉ dùng các cuốc có ngày < cutoff.
Trả dict từ khách sang bộ ba (số cuốc, tổng tiền xe, tỷ lệ huỷ) gồm 1 int và 2 float.
Khách chưa có cuốc nào trước đó thì không xuất hiện trong dict. Chưa có cuốc nào trước cutoff thì trả {}.`,
    'rider_history(trips, cutoff)', `import pandas as pd
df = pd.DataFrame(trips, columns=['rider', 'day', 'fare', 'cancelled'])
past = df[df['day'] < cutoff]
g = past.groupby('rider').agg(n=('fare', 'size'), total=('fare', 'sum'), share=('cancelled', 'mean'))
return {r: (int(n), float(t), float(s)) for r, n, t, s in g.itertuples()}`,
    [["[('Lan',1,10,0),('Minh',2,6,1),('Lan',5,8,1),('Lan',9,50,1),('Hoa',7,3,0)], 7","{'Lan': (2, 18.0, 0.5), 'Minh': (1, 6.0, 1.0)}"],["[('a',3,2.5,0),('a',1,1.5,0),('a',2,0,1)], 4","{'a': (3, 4.0, 0.3333333333333333)}"],["[('a',3,2,0),('b',3,4,1)], 3",'{}'],["[('b',1,4,1),('a',2,9,0),('b',6,4,0)], 6","{'a': (1, 9.0, 0.0), 'b': (1, 4.0, 1.0)}"],['[], 5','{}']],
    [['A trip on the cutoff day is not known yet.|Cuốc xe đúng ngày cutoff thì chưa biết.',"df['day'] < cutoff","df['day'] <= cutoff"],['Later trips leak the future into the table.|Cuốc xe về sau làm lộ tương lai vào bảng.',"df[df['day'] < cutoff]","df[df['day'] < cutoff+1000]"],['Report a share, not a count.|Bạn báo tỷ lệ, không báo số lần.',"share=('cancelled', 'mean')","share=('cancelled', 'sum')"]],
    `box = {}
for rider, day, fare, cancelled in trips:
    if day >= cutoff:
        continue
    n, total, bad = box.get(rider, (0, 0.0, 0))
    box[rider] = (n+1, total+fare, bad+cancelled)
return {rider: (n, total, bad/n) for rider, (n, total, bad) in box.items()}`,
    'Filter by day before grouping.|Bạn lọc theo ngày trước khi gom nhóm.',
    'Lan has two earlier trips, one cancelled, and the expensive trip on day 9 stays out. Without the filter the model would peek at the future. In production, recompute this table for each prediction day and give new riders their own flag.|Lan có 2 cuốc trước đó, 1 cuốc bị huỷ, còn cuốc đắt tiền ở ngày 9 nằm ngoài. Thiếu bước lọc thì mô hình được nhìn trước tương lai. Khi chạy thật, hãng cần tính lại bảng này cho từng ngày dự đoán và đánh dấu riêng khách mới.',pd),
  viet('Members without a card|Khán giả chưa có thẻ',
    'A circus attaches a member level to every ticket order. Some orders have no card number, and the member file contains one test line without a number. pandas matched the two empties and made strangers gold members.|Rạp xiếc gắn hạng thành viên vào từng đơn vé. Có đơn chưa ghi số thẻ, còn tệp thành viên lại có một dòng thử cũng để trống số thẻ. pandas ghép hai chỗ trống với nhau và biến người lạ thành khách hạng vàng.',
    `orders is a list of (order number, card). members is a list of (card, level). A card is text or None, None means unknown. Every level is text.
An order with card None, or with a card missing from members, gets level None. Lines of members with card None are ignored.
If any other card appears more than once in members, return None.
Otherwise return (attached, unmatched). attached lists (order number, level) in the order of orders, one line per order. unmatched is the number of orders with level None.|orders là danh sách cặp (số đơn, thẻ). members là danh sách cặp (thẻ, hạng). Thẻ là chữ hoặc None, None nghĩa là chưa biết. Hạng luôn là chữ.
Đơn có thẻ None, hoặc có thẻ không nằm trong members, thì nhận hạng None. Dòng của members có thẻ None bị bỏ qua.
Nếu có thẻ nào khác xuất hiện nhiều hơn 1 lần trong members thì trả None.
Còn lại trả tuple (đã gắn, chưa khớp). Danh sách đã gắn gồm (số đơn, hạng) theo thứ tự của orders, mỗi đơn một dòng. Số chưa khớp đếm các đơn có hạng None.`,
    'attach_level(orders, members)', `import pandas as pd
left = pd.DataFrame(orders, columns=['order', 'card'])
right = pd.DataFrame(members, columns=['card', 'level']).dropna(subset=['card'])
if right['card'].duplicated().any():
    return None
full = left.merge(right, on='card', how='left')
levels = [None if pd.isna(x) else x for x in full['level'].tolist()]
return list(zip(full['order'].tolist(), levels)), levels.count(None)`,
    [["[(1,'k1'),(2,None),(3,'k9'),(4,'k1')], [('k1','silver'),(None,'gold'),('k2','gold')]","([(1, 'silver'), (2, None), (3, None), (4, 'silver')], 2)"],["[(7,'a')], [('a','gold'),('b','silver'),('a','silver')]",'None'],["[(5,'b'),(6,'a')], [('a','gold'),('b','silver'),(None,'x'),(None,'y')]","([(5, 'silver'), (6, 'gold')], 0)"],["[(8,None)], [(None,'gold')]",'([(8, None)], 1)'],["[(2,'z'),(1,'z')], [('z','gold')]","([(2, 'gold'), (1, 'gold')], 0)"]],
    [['Two empty cards are not the same card.|Hai chỗ trống không phải cùng một thẻ.',".dropna(subset=['card'])",".drop_duplicates(subset=['card'])"],['An order without a match must stay in the report.|Đơn chưa khớp vẫn phải nằm trong báo cáo.',"how='left'","how='inner'"],['A repeated card would multiply orders.|Thẻ lặp lại sẽ nhân số đơn lên.',`if right['card'].duplicated().any():
    return None`,`right = right.drop_duplicates('card')`]],
    `known = [(card, level) for card, level in members if card is not None]
lookup = dict(known)
if len(lookup) < len(known):
    return None
attached = [(number, None if card is None else lookup.get(card)) for number, card in orders]
return attached, sum(level is None for _, level in attached)`,
    'Handle the empty cards before you join anything.|Bạn xử lý các thẻ trống trước khi ghép.',
    'Order 2 stays unknown instead of becoming gold. Two orders without a level is information, and the count should appear in the data report. Before a model uses the level, ask how many orders lack it each month and whether that number is growing.|Đơn 2 vẫn là chưa biết chứ không hoá thành hạng vàng. Có 2 đơn chưa rõ hạng là một thông tin, và con số này nên nằm trong báo cáo dữ liệu. Trước khi mô hình dùng cột hạng, bạn hỏi xem mỗi tháng có bao nhiêu đơn thiếu và con số đó có tăng không.',pd),
  viet('The cat hotel training table|Bảng huấn luyện của khách sạn mèo',
    'A cat hotel wants one clean row per booking to predict which cats never arrive. The raw files have copied lines, empty room sizes and past stays that were not yet known when the booking was made.|Khách sạn mèo cần mỗi đơn đặt một dòng sạch để đoán chú mèo nào sẽ không tới. Tệp thô có dòng bị chép lại, ô cỡ phòng để trống và cả những lượt ở mà lúc đặt chưa ai biết kết quả.',
    `bookings is a nonempty list of (id, cat, booked day, stay day, size). size is a number or None and at least one size is known. Lines with the same id are always exact copies, so keep one line per id.
stays is a list of (cat, day, missed), missed is 0 or 1. For a booking, its history is every line of stays with the same cat and day < booked day.
ahead = stay day - booked day. Replace a missing size by the median of the known sizes over the kept bookings, one value per id. For an even count the median is the mean of the two middle values.
Return a list of (id, ahead, size, size_missing, past, missed_share, is_new), sorted by id. size and missed_share are floats, the others are ints. past counts the history lines. missed_share is the mean of missed in the history, or 0.0 when it is empty. size_missing and is_new are 1 or 0, and is_new is 1 when past is 0.|bookings là danh sách không rỗng gồm các bộ năm (id, mèo, ngày đặt, ngày ở, cỡ phòng). Cỡ phòng là số hoặc None, có ít nhất 1 cỡ phòng đã biết. Các dòng trùng id luôn là bản sao y hệt nên chỉ giữ 1 dòng cho mỗi id.
stays là danh sách bộ ba (mèo, ngày, vắng), vắng là 0 hoặc 1. Lịch sử của một đơn gồm mọi dòng trong stays có cùng mèo và ngày < ngày đặt.
ahead = ngày ở - ngày đặt. Cỡ phòng trống được thay bằng trung vị của các cỡ phòng đã biết trên các đơn giữ lại, mỗi id một giá trị. Số lượng chẵn thì trung vị là trung bình của hai giá trị ở giữa.
Trả danh sách bộ bảy (id, ahead, size, size_missing, past, missed_share, is_new), xếp theo id tăng dần. size và missed_share kiểu float, các cột khác kiểu int. past đếm số dòng lịch sử. missed_share là trung bình của vắng trong lịch sử, lịch sử rỗng thì là 0.0. size_missing và is_new là 1 hoặc 0, trong đó is_new bằng 1 khi past bằng 0.`,
    'cat_table(bookings, stays)', `import pandas as pd
b = pd.DataFrame(bookings, columns=['id', 'cat', 'booked', 'stay', 'size']).drop_duplicates('id')
s = pd.DataFrame(stays, columns=['cat', 'day', 'missed'])
b['size'] = b['size'].astype(float)
b['size_missing'] = b['size'].isna().astype(int)
b['size'] = b['size'].fillna(b['size'].median())
b['ahead'] = b['stay']-b['booked']
pairs = b[['id', 'cat', 'booked']].merge(s, on='cat')
pairs = pairs[pairs['day'] < pairs['booked']]
history = pairs.groupby('id', as_index=False).agg(past=('missed', 'size'), missed_share=('missed', 'mean'))
full = b.merge(history, on='id', how='left', validate='one_to_one').sort_values('id')
full['past'] = full['past'].fillna(0).astype(int)
full['missed_share'] = full['missed_share'].fillna(0).astype(float)
full['is_new'] = (full['past'] == 0).astype(int)
columns = ['id', 'ahead', 'size', 'size_missing', 'past', 'missed_share', 'is_new']
return list(zip(*(full[c].tolist() for c in columns)))`,
    [["[(3,'Mun',10,14,None),(1,'Mun',5,6,2),(2,'Bi',8,8,4),(1,'Mun',5,6,2),(4,'Mun',2,9,6)], [('Mun',2,1),('Mun',5,0),('Mun',9,1),('Bi',8,1),('Kem',1,1)]",'[(1, 1, 2.0, 0, 1, 1.0, 0), (2, 0, 4.0, 0, 0, 0.0, 1), (3, 4, 4.0, 1, 3, 0.6666666666666666, 0), (4, 7, 6.0, 0, 0, 0.0, 1)]'],["[(1,'a',1,2,3)], []",'[(1, 1, 3.0, 0, 0, 0.0, 1)]'],["[(9,'a',7,7,1),(9,'a',7,7,1),(9,'a',7,7,1),(5,'b',7,9,5),(6,'b',9,9,None)], [('a',6,0),('b',8,1),('b',1,0)]",'[(5, 2, 5.0, 0, 1, 0.0, 0), (6, 0, 3.0, 1, 2, 0.5, 0), (9, 0, 1.0, 0, 1, 0.0, 0)]'],["[(2,'c',4,5,8),(1,'c',4,6,None)], [('c',4,1),('c',5,1)]",'[(1, 2, 8.0, 1, 0, 0.0, 1), (2, 1, 8.0, 0, 0, 0.0, 1)]']],
    [['A stay on the booking day is not known yet.|Lượt ở đúng ngày đặt thì chưa biết kết quả.',"pairs['day'] < pairs['booked']","pairs['day'] <= pairs['booked']"],['A cat without history still needs a row.|Chú mèo chưa có lịch sử vẫn cần một dòng.',"on='id', how='left'","on='id', how='inner'"],['Copied lines must not count twice in the median.|Dòng chép lại không được tính nhiều lần trong trung vị.',`b['size'] = b['size'].fillna(b['size'].median())`,`b['size'] = b['size'].fillna(pd.Series([r[4] for r in bookings], dtype=float).median())`]],
    `from statistics import median
unique = {row[0]: row for row in bookings}
known = [row[4] for row in unique.values() if row[4] is not None]
middle = float(median(known))
table = []
for number in sorted(unique):
    _, cat, booked, stay, size = unique[number]
    seen = [missed for c, day, missed in stays if c == cat and day < booked]
    share = sum(seen)/len(seen) if seen else 0.0
    table.append((number, stay-booked, middle if size is None else float(size), int(size is None), len(seen), share, int(not seen)))
return table`,
    'Remove copies first, then add the features one at a time.|Bạn bỏ bản sao trước, rồi thêm từng cột một.',
    'Four bookings give four rows, and the stay on day 5 stays out of booking 1. Each number was known when the guest booked. For a real test, learn the median from training bookings only, then compare the model with always saying that the cat arrives.|Bốn đơn cho đúng 4 dòng, và lượt ở ngày 5 không lọt vào đơn 1. Con số nào cũng biết được lúc khách đặt. Khi thử thật, bạn chỉ học trung vị từ các đơn dùng để học, rồi so mô hình với cách luôn đoán mèo sẽ tới.',{...pd,long:true})
);
