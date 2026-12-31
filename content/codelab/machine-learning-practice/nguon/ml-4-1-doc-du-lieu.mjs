import { modun, doc, viet, pd } from './_ml.mjs';

export default modun('ml-4-1-doc-du-lieu',
  doc('The zeros that vanished|Những số 0 biến mất',
    'A pharmacy exports medicine codes that start with zeros. One reading lets pandas guess the types, the other keeps the codes as text. One weight is missing in the file.|Nhà thuốc xuất mã thuốc có số 0 ở đầu. Một lần đọc để pandas tự đoán kiểu, lần kia giữ mã ở dạng chữ. Trong tệp có 1 khối lượng bị trống.',
    `from io import StringIO
import pandas as pd
text = "code,weight\\n007,2.5\\n012,\\n040,1.5\\n"
guessed = pd.read_csv(StringIO(text))
kept = pd.read_csv(StringIO(text), dtype={"code": str})`,
    ['guessed.code.tolist()','kept.code.tolist()','(len(kept), int(kept.weight.count()))'],['[7, 12, 40]',"['007', '012', '040']",'(3, 2)'],
    [['pandas reads unquoted digits as numbers here.|Ở đây pandas đọc dãy chữ số thành số.',0,"['007', '012', '040']"],['count skips the missing weight.|count bỏ qua khối lượng bị trống.',2,'(3, 3)']],
    'Look at how each call treats the code column.|Bạn xem mỗi lệnh đọc xử lý cột code thế nào.',
    'After guessing, 7 no longer matches 007 in the stock table and the join finds nothing. The file is fine, the reading was wrong. Declare identifiers as text, then compare the number of rows with the source before any modelling.|Khi để máy tự đoán, mã 7 không còn khớp với 007 trong bảng kho nên ghép bảng chẳng ra gì. Tệp vẫn tốt, lỗi nằm ở cách đọc. Bạn khai báo cột mã là chữ rồi so số dòng với nguồn trước khi làm mô hình.',pd),
  viet('An export with semicolons|Bản xuất dùng dấu chấm phẩy',
    'A cheese market sends a file separated by semicolons. A first reading put everything into one column. The team wants a short check sheet before anyone uses the numbers.|Chợ phô mai gửi tệp ngăn cách bằng dấu chấm phẩy. Lần đọc đầu dồn mọi thứ vào một cột. Đội cần một phiếu kiểm ngắn trước khi ai đó dùng số liệu.',
    `text is a CSV text with a header line, the separator ; and exactly the columns code, day, kg. code must stay text. day is written YYYY-MM-DD. kg is a decimal number written with a dot and may be empty.
Return (codes, rows, measured, first day, total kg). codes is the list of codes in file order. rows is the number of data rows. measured is the number of rows with a kg value.
first day is the earliest day as text YYYY-MM-DD. total kg is the sum of the measured values as a float.
There is at least one data row and at least one kg value.|text là văn bản CSV có dòng tiêu đề, dấu ngăn cách ; và đúng 3 cột code, day, kg. code phải giữ ở dạng chữ. day viết theo dạng YYYY-MM-DD. kg là số thập phân dùng dấu chấm và có thể trống.
Trả tuple (danh sách mã, số dòng, số dòng có cân, ngày đầu, tổng kg). Danh sách mã theo thứ tự trong tệp. Số dòng đếm các dòng dữ liệu. Số dòng có cân đếm các dòng có giá trị kg.
Ngày đầu là ngày sớm nhất, viết dạng chữ YYYY-MM-DD. Tổng kg là tổng các giá trị đã đo, kiểu float.
Luôn có ít nhất 1 dòng dữ liệu và ít nhất 1 giá trị kg.`,
    'check_sheet(text)', `from io import StringIO
import pandas as pd
df = pd.read_csv(StringIO(text), sep=';', dtype={'code': str}, parse_dates=['day'])
first = df['day'].min().strftime('%Y-%m-%d')
return df['code'].tolist(), len(df), int(df['kg'].count()), first, float(df['kg'].sum())`,
    [["'code;day;kg\\n0071;2026-03-09;1.5\\n0105;2026-03-02;\\n0071;2026-04-01;2.25'","(['0071', '0105', '0071'], 3, 2, '2026-03-02', 3.75)"],["'code;day;kg\\n9;2026-12-31;4'","(['9'], 1, 1, '2026-12-31', 4.0)"],["'code;day;kg\\n00;2027-01-02;0\\n01;2026-02-28;0.5\\n02;2026-11-05;'","(['00', '01', '02'], 3, 2, '2026-02-28', 0.5)"]],
    [['Keep the codes as text.|Bạn giữ mã ở dạng chữ.',", dtype={'code': str}",''],['A measured 0 still counts, an empty cell does not.|Số cân bằng 0 vẫn được đếm, ô trống thì chưa.',"int(df['kg'].count())","int((df['kg'] > 0).sum())"],['Find the earliest day, not the first line.|Bạn tìm ngày sớm nhất, không lấy dòng đầu.',"df['day'].min()","df['day'].iloc[0]"]],
    `rows = [line.split(';') for line in text.strip().split('\\n')[1:]]
kg = [float(r[2]) for r in rows if r[2] != '']
return [r[0] for r in rows], len(rows), len(kg), min(r[1] for r in rows), sum(kg)`,
    'Tell the reader the separator before anything else.|Bạn báo dấu ngăn cách cho lệnh đọc trước tiên.',
    'Three rows arrived and only two have a weight. A mean over two values is not a mean over the market. Before training, the team should ask why the weight is missing and keep that row visible in the report.|Có 3 dòng mà chỉ 2 dòng ghi khối lượng. Trung bình trên 2 giá trị chưa phải trung bình của cả chợ. Trước khi dạy mô hình, đội nên hỏi vì sao thiếu số cân và giữ dòng đó trong báo cáo.',pd),
  viet('Two exports, one collection|Hai bản xuất, một bộ sưu tập',
    'A museum receives the same collection from two systems, in different row orders. A quick look says they differ. The curator wants to know whether anything really changed.|Bảo tàng nhận cùng một bộ sưu tập từ hai hệ thống, thứ tự dòng khác nhau. Nhìn lướt thì tưởng khác. Người phụ trách muốn biết có gì thật sự thay đổi không.',
    `a and b are CSV texts with the header id,room and comma separators. Read both columns as text. Every id appears once within a text and no cell is empty.
Return (same, only in a, only in b, moved). only in a and only in b list the ids found in just one text. moved lists the ids found in both with different rooms. All three lists are sorted as text.
same is True when all three lists are empty. Row order never matters.|a và b là văn bản CSV có tiêu đề id,room và dấu phẩy ngăn cách. Bạn đọc cả hai cột dưới dạng chữ. Trong mỗi văn bản, mỗi id chỉ xuất hiện 1 lần và ô nào cũng có giá trị.
Trả tuple (giống nhau, chỉ có ở a, chỉ có ở b, đổi phòng). Hai danh sách giữa gồm các id chỉ có ở một bên. Danh sách đổi phòng gồm các id có ở cả hai bên nhưng khác room. Cả 3 danh sách xếp theo thứ tự chữ.
Cờ giống nhau là True khi cả 3 danh sách đều rỗng. Thứ tự dòng không ảnh hưởng.`,
    'compare_exports(a, b)', `from io import StringIO
import pandas as pd
left, right = (pd.read_csv(StringIO(t), dtype=str).set_index('id')['room'] for t in (a, b))
only_a = sorted(set(left.index)-set(right.index))
only_b = sorted(set(right.index)-set(left.index))
both = left.index.intersection(right.index)
moved = sorted(i for i in both if left[i] != right[i])
return not (only_a or only_b or moved), only_a, only_b, moved`,
    [["'id,room\\n012,East\\n007,West\\n100,Hall', 'id,room\\n007,West\\n100,Attic\\n12,East'","(False, ['012'], ['12'], ['100'])"],["'id,room\\n2,A\\n1,B', 'id,room\\n1,B\\n2,A'",'(True, [], [], [])'],["'id,room\\n5,A\\n3,B', 'id,room\\n5,A'","(False, ['3'], [], [])"],["'id,room\\n1,01', 'id,room\\n1,1'","(False, [], [], ['1'])"],["'id,room\\n1,A', 'id,room\\n1,A\\n10,B\\n9,C'","(False, [], ['10', '9'], [])"]],
    [['012 and 12 are different codes.|012 và 12 là hai mã khác nhau.','dtype=str',"dtype={'room': str}"],['Row order alone is not a change.|Chỉ khác thứ tự dòng thì chưa phải thay đổi.','not (only_a or only_b or moved)','a == b'],['Match rooms by id, not by position.|Bạn so phòng theo id, không theo vị trí.','if left[i] != right[i]','if a.find(i) != b.find(i)']],
    `def table(text):
    return dict(line.split(',') for line in text.split('\\n')[1:] if line)
x, y = table(a), table(b)
gone = sorted(k for k in x if k not in y)
new = sorted(k for k in y if k not in x)
moved = sorted(k for k in x if k in y and x[k] != y[k])
return gone == new == moved == [], gone, new, moved`,
    'Use the id as the key for every comparison.|Bạn dùng id làm khoá cho mọi phép so.',
    'One object changed rooms, and one code lost its zero on the way. A model joined on that code would lose the object’s history. The curator should fix the export and keep this comparison as a check that runs before every training job.|Một hiện vật đổi phòng, và một mã bị rơi số 0 trên đường đi. Mô hình ghép bảng theo mã đó sẽ mất lịch sử của hiện vật. Người phụ trách nên sửa bản xuất và giữ phép so này làm bước kiểm trước mỗi lần dạy mô hình.',pd)
);
