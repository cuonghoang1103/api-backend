import { modun, doc, viet, pd } from './_ml.mjs';

export default modun('ml-4-3-bien-doi-loc',
  doc('Exactly on the line|Nằm đúng trên vạch',
    'An airport lists bags by weight. Two clerks count the bags of at least 20 kg and get different answers. A third clerk picks rows with loc and iloc and is surprised as well.|Sân bay xếp hành lý theo cân nặng. Hai nhân viên cùng đếm vali từ 20 kg trở lên mà ra hai kết quả. Người thứ ba chọn dòng bằng loc và iloc rồi cũng ngạc nhiên.',
    `import pandas as pd
bags = pd.DataFrame({"kg": [10, 15, 20, 25, 30]})`,
    ['(int((bags.kg >= 20).sum()), int((bags.kg > 20).sum()))','bags.loc[1:3, "kg"].tolist()','bags.iloc[1:3]["kg"].tolist()'],['(3, 2)','[15, 20, 25]','[15, 20]'],
    [['A 20 kg bag is at least 20 kg.|Vali 20 kg cũng thuộc nhóm từ 20 kg trở lên.',0,'(2, 2)'],['loc includes the last label.|loc lấy cả nhãn cuối.',1,'[15, 20]']],
    'Put your finger on the bag that weighs exactly 20 kg.|Bạn chỉ tay vào chiếc vali nặng đúng 20 kg.',
    'One bag sits exactly on the line and explains the whole difference. Before blaming the data, count the rows on the boundary. A model trained with one rule and served with the other would treat that bag differently.|Một chiếc vali nằm đúng trên vạch và giải thích toàn bộ chênh lệch. Trước khi đổ lỗi cho dữ liệu, bạn nên đếm số dòng nằm trên ranh giới. Mô hình học theo luật này mà chạy theo luật kia sẽ đối xử với chiếc vali đó khác đi.',pd),
  viet('What the balloon desk knows|Quầy khinh khí cầu biết gì lúc đó',
    'A balloon company builds features from two times: when a guest booked and when the flight starts. A colleague read the hour from the wrong column, so the model learned the flight schedule instead of the booking habit.|Công ty khinh khí cầu tạo cột từ hai thời điểm: lúc khách đặt và lúc bay. Một đồng nghiệp lấy giờ từ nhầm cột nên mô hình học lịch bay thay vì thói quen đặt chỗ.',
    `rows is a nonempty list of (booked at, flight at), both text like '2026-05-01 21:30'.
For each row return (hours ahead, booked hour, weekend flight). hours ahead is the time from booking to flight in hours, as a float. booked hour is the hour of the booking, an int from 0 to 23.
weekend flight is 1 when the flight falls on a Saturday or Sunday, otherwise 0.
Return the list in the order of rows.|rows là danh sách không rỗng gồm các cặp (lúc đặt, lúc bay), đều là chữ dạng '2026-05-01 21:30'.
Với mỗi dòng, trả bộ ba (số giờ đặt trước, giờ đặt, bay cuối tuần). Số giờ đặt trước là khoảng thời gian từ lúc đặt tới lúc bay, tính bằng giờ, kiểu float. Giờ đặt là số giờ trên đồng hồ của lúc đặt, kiểu int từ 0 tới 23.
Bay cuối tuần là 1 khi chuyến bay rơi vào thứ Bảy hoặc Chủ nhật, ngược lại là 0.
Trả danh sách theo thứ tự của rows.`,
    'balloon_features(rows)', `import pandas as pd
df = pd.DataFrame(rows, columns=['booked', 'flight']).apply(pd.to_datetime)
ahead = (df['flight']-df['booked']).dt.total_seconds()/3600
weekend = (df['flight'].dt.dayofweek >= 5).astype(int)
return list(zip(ahead.tolist(), df['booked'].dt.hour.tolist(), weekend.tolist()))`,
    [["[('2026-05-01 21:30','2026-05-02 06:00'),('2026-05-04 08:00','2026-05-06 08:00')]",'[(8.5, 21, 1), (48.0, 8, 0)]'],["[('2026-02-27 00:15','2026-03-01 05:15')]",'[(53.0, 0, 1)]'],["[('2026-12-31 23:00','2027-01-01 00:00'),('2026-06-05 10:00','2026-06-05 17:45')]",'[(1.0, 23, 0), (7.75, 10, 0)]']],
    [['Take the hour from the booking time.|Bạn lấy giờ từ lúc đặt.',"df['booked'].dt.hour","df['flight'].dt.hour"],['Saturday counts as weekend.|Thứ Bảy cũng là cuối tuần.','dt.dayofweek >= 5','dt.dayofweek > 5'],['Count all the hours, including whole days.|Bạn tính mọi giờ, gồm cả các ngày trọn.','dt.total_seconds()/3600','dt.seconds/3600']],
    `from datetime import datetime
result = []
for texts in rows:
    booked, flight = (datetime.strptime(t, '%Y-%m-%d %H:%M') for t in texts)
    gap = flight-booked
    result.append((gap.days*24+gap.seconds/3600, booked.hour, int(flight.weekday() in (5, 6))))
return result`,
    'Turn text into time first, then subtract.|Bạn đổi chữ thành thời điểm trước rồi mới trừ.',
    'All three features are known at the moment of booking, so they are allowed. The flight’s weather or a late cancellation would not be. Next, check one row by hand on a calendar and confirm that every time uses the same time zone.|Cả ba cột đều biết được ngay lúc khách đặt nên được phép dùng. Thời tiết lúc bay hay việc huỷ sát giờ thì chưa biết. Tiếp theo, bạn thử tay một dòng trên lịch và kiểm xem mọi thời điểm có cùng múi giờ không.',pd),
  viet('A filter with two readings|Một câu lọc hiểu hai cách',
    'A wedding-dress rental chain wants the orders to call about: those from chosen shops that are either very late or damaged. The first filter also returned damaged orders from shops nobody asked about.|Chuỗi cho thuê đồ cưới cần danh sách đơn phải gọi cho khách: đơn của các tiệm được chọn, bị trễ nhiều hoặc bị hỏng. Câu lọc đầu tiên trả cả đơn hỏng của những tiệm không ai hỏi tới.',
    `rows is a list of (id, shop, days late, damaged), damaged is 0 or 1. shops is a list of shop names. least is an int.
Keep a row when its shop is in shops and, in addition, days late is at least least or damaged is 1.
Return the ids of the kept rows. Put the largest days late first, and the smaller id first when days late are equal.|rows là danh sách bộ bốn (id, tiệm, số ngày trễ, hỏng), hỏng là 0 hoặc 1. shops là danh sách tên tiệm. least là số nguyên.
Giữ dòng khi tiệm của nó nằm trong shops và, thêm vào đó, số ngày trễ từ least trở lên hoặc hỏng bằng 1.
Trả danh sách id của các dòng được giữ. Dòng trễ nhiều ngày nhất đứng trước, bằng nhau thì id nhỏ hơn đứng trước.`,
    'to_call(rows, shops, least)', `import pandas as pd
df = pd.DataFrame(rows, columns=['id', 'shop', 'late', 'damaged'])
keep = df['shop'].isin(shops) & ((df['late'] >= least) | (df['damaged'] == 1))
return df[keep].sort_values(['late', 'id'], ascending=[False, True])['id'].tolist()`,
    [["[(4,'A',0,1),(2,'B',5,1),(9,'A',3,0),(7,'C',3,0),(1,'A',2,0)], ['A','C'], 3",'[7, 9, 4]'],["[(1,'A',1,0),(2,'B',1,0)], ['B'], 1",'[2]'],["[(3,'A',9,1)], [], 0",'[]'],["[(8,'A',2,1),(5,'A',2,1),(6,'A',7,0)], ['A','B'], 10",'[5, 8]'],["[], ['A'], 1",'[]']],
    [['Group the two reasons inside brackets.|Bạn gom hai lý do trong một cặp ngoặc.',"df['shop'].isin(shops) & ((df['late'] >= least) | (df['damaged'] == 1))","(df['shop'].isin(shops) & (df['late'] >= least)) | (df['damaged'] == 1)"],['Exactly least days late is enough.|Trễ đúng least ngày là đủ.',"df['late'] >= least","df['late'] > least"],['Call the latest orders first.|Bạn gọi đơn trễ nhất trước.','ascending=[False, True]','ascending=[True, True]']],
    `wanted = set(shops)
kept = []
for code, shop, late, damaged in rows:
    if shop not in wanted:
        continue
    if damaged or late >= least:
        kept.append((-late, code))
return [code for _, code in sorted(kept)]`,
    'Say the rule aloud and pause where the bracket goes.|Bạn đọc luật thành lời và ngừng ở chỗ cần mở ngoặc.',
    'Order 2 is damaged but its shop was not chosen, so it stays out. Without the bracket it would slip in and the staff would call the wrong customer. Test each filter with one row per case before it feeds a model or a phone list.|Đơn 2 bị hỏng nhưng tiệm của nó không được chọn nên nằm ngoài danh sách. Thiếu ngoặc thì nó lọt vào và nhân viên gọi nhầm khách. Bạn nên thử mỗi câu lọc với đủ các trường hợp, mỗi trường hợp một dòng, trước khi đưa vào mô hình hay danh sách gọi.',pd)
);
