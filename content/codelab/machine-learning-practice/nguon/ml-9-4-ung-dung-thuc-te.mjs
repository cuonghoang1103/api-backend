import { modun, doc, viet, pd, sk } from './_ml.mjs';

export default modun('ml-9-4-ung-dung-thuc-te',
  doc('Undecided or simply far away?|Lưỡng lự hay chỉ là ở quá xa?',
    'A flower courier has two depots on one road, at kilometres 0 and 10. For each address the planner looks at two numbers: the distance to the nearest depot, and the gap between the two distances.|Đội giao hoa có hai kho trên cùng một con đường, ở km 0 và km 10. Với mỗi địa chỉ, người điều phối nhìn hai con số: quãng tới kho gần nhất và độ chênh giữa hai quãng đường.',
    `depots = [0, 10]
def nearest(x):
    return min(abs(x - d) for d in depots)
def gap(x):
    a, b = sorted(abs(x - d) for d in depots)
    return b - a`,
    ['(nearest(4), gap(4))','(nearest(14), gap(14))','nearest(24) > nearest(5)'],['(4, 2)','(4, 10)','True'],
    [['Address 14 is close to one depot only.|Địa chỉ 14 chỉ gần một kho.',1,'(4, 2)'],['Address 24 is 14 km from the nearest depot.|Địa chỉ 24 cách kho gần nhất 14 km.',2,'False']],
    'Write both distances for each address before comparing.|Bạn ghi cả hai quãng đường của mỗi địa chỉ rồi mới so.',
    'Addresses 4 and 14 look equal by distance, yet only address 4 could go to either depot. A small gap means the choice is unclear, a large distance means no depot really fits. The planner should send the two lists to different people for review.|Địa chỉ 4 và 14 giống nhau về quãng đường, nhưng chỉ địa chỉ 4 mới giao cho kho nào cũng được. Độ chênh nhỏ nghĩa là khó chọn, quãng đường lớn nghĩa là chẳng kho nào hợp. Người điều phối nên chuyển hai danh sách này cho hai người khác nhau xem lại.'),
  viet('Three numbers for every tailor’s customer|Ba con số cho mỗi khách may đo',
    'A tailor wants to group customers by behaviour on one closing day. A helper wrote 0 days since the last order for people who never ordered, and they all became the freshest customers.|Tiệm may muốn chia nhóm khách theo thói quen tính tới một ngày chốt sổ. Người phụ việc ghi 0 ngày kể từ đơn cuối cho người chưa từng đặt, thế là họ thành nhóm khách mới nhất.',
    `customers is a list of different names. orders is a list of (name, day, amount), day is an int. Use only orders with day <= closing whose name is in customers.
Return (table, never). table is a dict from name to (recency, frequency, money): closing minus the day of the latest order, the number of orders, and the sum of amounts as a float.
Customers without any used order do not appear in table. never lists their names in alphabetical order.|customers là danh sách các tên khác nhau. orders là danh sách bộ ba (tên, ngày, số tiền), ngày là int. Chỉ dùng đơn có ngày <= closing và có tên nằm trong customers.
Trả tuple (bảng, chưa từng đặt). Bảng là dict từ tên sang (recency, frequency, money): closing trừ ngày của đơn gần nhất, số đơn, và tổng số tiền kiểu float.
Khách chưa có đơn nào được dùng thì không nằm trong bảng. Danh sách chưa từng đặt ghi tên họ theo bảng chữ cái.`,
    'rfm(customers, orders, closing)', `import pandas as pd
df = pd.DataFrame(orders, columns=['name', 'day', 'amount'])
df = df[(df['day'] <= closing) & df['name'].isin(customers)]
g = df.groupby('name').agg(last=('day', 'max'), n=('day', 'size'), money=('amount', 'sum'))
table = {name: (int(closing-last), int(n), float(m)) for name, last, n, m in g.itertuples()}
return table, sorted(set(customers)-set(table))`,
    [["['Tam','An','Vy'], [('An',3,20),('An',9,30),('Tam',12,5),('Leo',2,9)], 10","({'An': (1, 2, 50.0)}, ['Tam', 'Vy'])"],["['x'], [('x',10,1.5),('x',10,2)], 10","({'x': (0, 2, 3.5)}, [])"],["['b','a'], [], 5","({}, ['a', 'b'])"],["['m','n'], [('n',1,4),('m',7,8),('n',2,6)], 8","({'m': (1, 1, 8.0), 'n': (6, 2, 10.0)}, [])"]],
    [['An order after the closing day is not known.|Đơn sau ngày chốt sổ thì chưa biết.',"(df['day'] <= closing) & ",''],['The latest order decides recency.|Đơn gần nhất quyết định recency.',"last=('day', 'max')","last=('day', 'min')"],['The closing day itself counts.|Ngày chốt sổ cũng được tính.',"df['day'] <= closing","df['day'] < closing"]],
    `table = {}
for name in customers:
    mine = [(day, amount) for who, day, amount in orders if who == name and day <= closing]
    if mine:
        table[name] = (closing-max(d for d, a in mine), len(mine), float(sum(a for d, a in mine)))
return table, sorted(name for name in customers if name not in table)`,
    'Drop the future orders first, then summarise each customer.|Bạn bỏ các đơn tương lai trước rồi mới tóm tắt từng khách.',
    'An ordered twice and Tam’s order comes after the closing day, so Tam belongs with people who have not ordered yet. A separate rule for them is easier to explain than an invented number. The tailor should name groups by what was observed, not by what it hopes will happen.|An đặt 2 đơn, còn đơn của Tam tới sau ngày chốt nên Tam thuộc nhóm chưa đặt. Dùng luật riêng cho nhóm này dễ giải thích hơn một con số bịa ra. Tiệm nên đặt tên nhóm theo điều đã quan sát, không theo điều mình mong sẽ xảy ra.',pd),
  viet('Time for a few power meters|Chỉ kịp xem vài đồng hồ điện',
    'An island power cooperative groups meters by day use and by night use. An inspector can visit only a few new meters, so the cooperative picks the ones that fit no known group.|Hợp tác xã điện trên đảo chia đồng hồ theo lượng dùng ban ngày và ban đêm. Nhân viên chỉ kịp ghé vài đồng hồ mới, nên hợp tác xã chọn những chiếc chẳng giống nhóm nào đã biết.',
    `train and new are nonempty lists of (day use, night use). Fit make_pipeline(StandardScaler(), KMeans(n_clusters=2, n_init=10, random_state=0)) on train only.
The oddness of a new meter is its distance to the nearest centre in scaled units. The transform method of the fitted pipeline gives the distances to both centres.
Return (visits, oddness). visits lists the positions of the k most odd meters, the largest first and the smaller position on a tie. If there are fewer than k meters, list all. oddness lists the values in the order of new.
The two groups in train are always clearly separated.|train và new là danh sách không rỗng gồm các cặp (lượng ban ngày, lượng ban đêm). Bạn cho make_pipeline(StandardScaler(), KMeans(n_clusters=2, n_init=10, random_state=0)) học chỉ trên train.
Độ lạ của một đồng hồ mới là khoảng cách tới tâm gần nhất theo đơn vị đã chuẩn hoá. Phương thức transform của pipeline đã học trả khoảng cách tới cả hai tâm.
Trả tuple (danh sách ghé thăm, các độ lạ). Danh sách ghé thăm gồm vị trí của k đồng hồ lạ nhất, lớn nhất đứng trước, bằng nhau thì vị trí nhỏ hơn đứng trước. Có ít hơn k chiếc thì liệt kê hết. Các độ lạ theo thứ tự của new.
Hai nhóm trong train luôn tách nhau rõ.`,
    'meters_to_visit(train, new, k)', `from sklearn.cluster import KMeans
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
pipe = make_pipeline(StandardScaler(), KMeans(n_clusters=2, n_init=10, random_state=0)).fit(train)
odd = pipe.transform(new).min(axis=1).tolist()
visits = sorted(range(len(new)), key=lambda i: (-odd[i], i))[:k]
return visits, [round(x, 3) for x in odd]`,
    [['[(10,1),(12,1.2),(11,0.8),(90,9),(94,9.4),(92,8.6)], [(11,1),(50,5),(90,1),(93,9)], 2','([2, 1], [0.0, 1.386, 1.95, 0.025])'],['[(0,0),(2,0),(20,10),(22,10)], [(1,0),(21,10),(21,0)], 1','([2], [0.0, 0.0, 1.99])'],['[(0,0),(2,0),(20,10),(22,10)], [(1,20)], 3','([0], [2.821])']],
    [['Use the nearest centre, not the farthest one.|Bạn dùng tâm gần nhất, không dùng tâm xa nhất.','.min(axis=1)','.max(axis=1)'],['Learn the groups from known meters only.|Nhóm chỉ học từ đồng hồ đã biết.','random_state=0)).fit(train)','random_state=0)).fit(list(train)+list(new))'],['Visit the most odd meters first.|Bạn ghé chiếc lạ nhất trước.','(-odd[i], i)','(odd[i], i)']],
    `import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
scaler = StandardScaler().fit(train)
model = KMeans(n_clusters=2, n_init=10, random_state=0).fit(scaler.transform(train))
Z = scaler.transform(new)
gaps = np.sqrt(((Z[:, None]-model.cluster_centers_)**2).sum(axis=2))
odd = gaps.min(axis=1)
order = np.argsort(-odd, kind='stable')[:k]
return order.tolist(), [round(float(x), 3) for x in odd]`,
    'Look for a row that has two distances and keep the smaller one.|Bạn tìm hàng có hai khoảng cách rồi giữ số nhỏ hơn.',
    'Meter 2 uses much power by day and almost none at night, so it fits neither group and gets the first visit. A list of k meters always has k names, even on a normal day. Record what the inspector finds, because only that tells the cooperative whether the list is useful.|Đồng hồ 2 dùng nhiều ban ngày mà gần như ngưng hẳn ban đêm, chẳng hợp nhóm nào nên được ghé đầu tiên. Danh sách k chiếc lúc nào cũng đủ k tên, kể cả ngày bình thường. Hợp tác xã cần ghi lại nhân viên thấy gì, vì chỉ điều đó mới cho biết danh sách có ích không.',{...sk,round:'Round only the oddness values with round(x, 3) at the end. Return plain Python values.|Bạn chỉ làm tròn các độ lạ bằng round(x, 3) ở bước cuối rồi trả giá trị Python thông thường.'})
);
