import { modun, doc, viet, sk, tron } from './_ml.mjs';

export default modun('ml-5-3-pipeline',
  doc('A new glaze|Lớp men mới',
    'A pottery studio encodes the glaze on a bowl. The training list fixes the column order, a blank becomes missing and an unseen name leaves every box at zero.|Lò gốm mã hoá lớp men trên bát. Danh sách lúc học quyết định thứ tự cột, ô trống thành missing và tên lạ để cả dãy bằng 0.',
    `names = ['blue','missing','white']
def encode(s):
    return [int(n == (s or 'missing')) for n in names]`,
    ["encode('white')","encode('')","encode('gold')"],['[0, 0, 1]','[0, 1, 0]','[0, 0, 0]'],
    [['A blank has a known code.|Ô trống có mã đã học.',1,'[0, 0, 0]'],['Keep the width fixed.|Bạn giữ nguyên số cột.',2,'[0, 0, 0, 1]']],
    'Look for the matching name in the training list.|Bạn tìm tên trùng trong danh sách lúc học.',
    'Gold has no dedicated column while a blank does. The studio needs error rates on new glazes before using the forecast. Track how often the zero row appears.|Men vàng chưa có cột riêng, còn ô trống thì có. Lò cần đo lỗi trên các loại men mới trước khi dùng dự báo. Thợ nên theo dõi số lần gặp cả dãy 0.'),
  viet('Two branches at the mill|Hai nhánh ở xưởng xay',
    'A mill predicts flour mass from grain mass and grain type. The intake desk sends a blank type as an empty string.|Xưởng xay dự đoán khối lượng bột từ lượng hạt và loại hạt. Khi thiếu loại hạt, quầy nhận hàng gửi chuỗi rỗng.',
    'Train lists (kg of grain, type string, kg of flour) and new lists (kg, type). Nonempty train has at least two masses. Use a Pipeline with ColumnTransformer and LinearRegression with intercept. Scale column 0 with StandardScaler. In column 1 replace blanks with the reserved name missing via SimpleImputer, then use OneHotEncoder with handle_unknown="ignore" and sparse_output=False. Fit only on train. Return a list of float predictions in kg, or [] if either list is empty.|train gồm các bộ kg hạt, loại hạt kiểu str, kg bột, có ít nhất 2 mức khối lượng nếu có dữ liệu. new gồm các cặp kg hạt và loại. Bạn dùng Pipeline nối ColumnTransformer với LinearRegression có hệ số chặn. Cột 0 dùng StandardScaler. Cột 1 dùng SimpleImputer đổi chuỗi rỗng thành tên dành riêng missing rồi mã hoá bằng OneHotEncoder với handle_unknown="ignore" và sparse_output=False. Chỉ học trên train. Trả danh sách dự báo float theo kg, một bên rỗng trả [].',
    'flour(train, new)', `from sklearn.compose import ColumnTransformer
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import LinearRegression
if not train or not new:
    return []
fill = SimpleImputer(missing_values='', strategy='constant', fill_value='missing')
cat = make_pipeline(fill, OneHotEncoder(handle_unknown='ignore', sparse_output=False))
prep = ColumnTransformer([('mass',StandardScaler(),[0]),('kind',cat,[1])])
model = make_pipeline(prep, LinearRegression())
model.fit([r[:2] for r in train], [r[2] for r in train])
return model.predict(new).round(3).tolist()`,
    [["[(2,'a',1),(4,'a',2),(2,'',2),(4,'',3)], [(6,''),(6,'b'),(6,'a')]","[4.0, 3.5, 3.0]"],["[(4,'a',2),(8,'a',4)], [(12,'b')]","[6.0]"],["[(3,'a',2),(5,'a',4),(3,'b',4),(5,'b',6)], [(4,'b'),(4,'a')]","[5.0, 3.0]"],['[], []','[]']],
    [['Keep a column for every known type.|Bạn giữ đủ cột cho loại đã học.','sparse_output=False',"sparse_output=False, drop='first'"],['Fit categories on training rows.|Bạn học tên từ tập học.','model.fit([r[:2] for r in train], [r[2] for r in train])','model.fit(new, [r[2] for r in train[:len(new)]])']],
    `from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import LinearRegression
if not (train and new):
    return []
branch = Pipeline([('impute',SimpleImputer(strategy='constant',missing_values='',fill_value='missing')),
                   ('encode',OneHotEncoder(sparse_output=False,handle_unknown='ignore'))])
table = ColumnTransformer([('text',branch,[1]),('number',StandardScaler(),[0])])
pipe = Pipeline([('prep',table),('reg',LinearRegression())])
x, kind, y = zip(*train)
pipe.fit(list(zip(x,kind)),y)
return [round(float(v),3) for v in pipe.predict(new)]`,
    'Send the raw rows to the whole chain.|Bạn gửi dòng gốc vào cả chuỗi.',
    'At 6 kg the two known types give 4 and 3 kg. The unseen type gets the midpoint in this fit. The mill needs actual yields for that type before quoting a delivery.|Với 6 kg hạt, 2 loại đã gặp cho 4 và 3 kg bột. Lần khớp này cho loại lạ mức giữa hai dự báo ấy. Xưởng cần đo sản lượng thật của loại mới trước khi hứa giao hàng.',{...sk,...tron}),
  viet('A column disappears|Cột biến mất sau một đợt nhập',
    'A shoe workshop rebuilt its colour columns for each batch. A batch of red shoes lost all other columns, so the engineer now wants a fixed layout and a count of unfamiliar colours.|Xưởng giày tạo lại cột màu theo từng đợt. Đợt chỉ có giày đỏ làm các cột khác biến mất, nên kỹ sư muốn giữ nguyên bố cục và đếm số đôi có màu lạ.',
    'Known is a list of distinct training colours in column order. Batch is a list of colour strings. Return (list of one-hot rows of ints, number of unknown shoes as int). Unseen colours get all zeros. Empty batch gives ([], 0).|known là danh sách màu kiểu str đã học, mỗi màu một lần theo thứ tự cột. batch liệt kê màu từng đôi. Trả tuple danh sách hàng mã hoá kiểu list số nguyên và số đôi lạ kiểu int. Mỗi hàng có 1 tại cột đúng màu, còn lại là 0. Màu lạ cho cả dãy 0. batch rỗng trả ([], 0).',
    'layout(known, batch)', `rows = [[int(c==k) for k in known] for c in batch]
return rows, sum(c not in known for c in batch)`,
    [["['red','blue'], ['blue','tan','tan']","([[0, 1], [0, 0], [0, 0]], 2)"],["['z','a'], ['z']","([[1, 0]], 0)"],["[], ['grey']","([[]], 1)"],["['a'], []","([], 0)"]],
    [['Keep training order.|Bạn giữ thứ tự lúc học.','for k in known','for k in sorted(known)'],['Count shoes, including repeats.|Bạn đếm cả những đôi trùng màu.','c in batch)','c in set(batch))']],
    `positions = {key:i for i,key in enumerate(known)}
out = []
for colour in batch:
    row = [0]*len(known)
    if colour in positions:
        row[positions[colour]] = 1
    out.append(row)
return out, sum(not any(row) for row in out)`,
    'A repeated unknown still affects two orders.|Màu lạ lặp lại vẫn ảnh hưởng tới hai đơn.',
    'The two tan shoes share the all-zero code. The workshop can restore the layout now. It needs a separate error check on unfamiliar colours before relying on the model.|Hai đôi màu nâu nhạt cùng nhận dãy 0. Xưởng có thể khôi phục bố cục cũ ngay. Trước khi tin dự báo, thợ cần kiểm tra riêng sai số trên màu lạ.')
);
