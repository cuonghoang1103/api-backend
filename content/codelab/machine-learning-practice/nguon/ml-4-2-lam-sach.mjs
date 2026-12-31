import { modun, doc, viet, pd } from './_ml.mjs';

export default modun('ml-4-2-lam-sach',
  doc('Cleaning away the evidence|Dọn luôn cả bằng chứng',
    'A quarry predicts which drills will break. Drills that broke often have no temperature because the sensor died with them. The assistant proposes deleting every row with a gap.|Mỏ đá dự báo mũi khoan nào sẽ gãy. Mũi đã gãy hay thiếu nhiệt độ vì cảm biến hỏng theo. Người phụ việc đề nghị xoá mọi dòng có ô trống.',
    `import pandas as pd
df = pd.DataFrame({"temp": [61.0, None, 70.0, None, 58.0],
                   "broke": [0, 1, 0, 1, 1]})
clean = df.dropna()`,
    ['len(clean)','(int(df.broke.sum()), int(clean.broke.sum()))','df.isna().any().tolist()'],['3','(3, 1)','[True, False]'],
    [['Two rows have a missing temperature.|Có 2 dòng thiếu nhiệt độ.',0,'5'],['Two of the three broken drills disappear with the gaps.|Hai trong ba mũi gãy biến mất cùng ô trống.',1,'(3, 3)']],
    'Mark the rows that dropna removes, then look at their labels.|Bạn đánh dấu dòng bị dropna xoá rồi nhìn nhãn của chúng.',
    'Deleting gaps throws away two of the three breakages, exactly what the model must learn. The missing value is itself a clue here. Keep the row, add a flag for the gap, and check that the same gap also exists at prediction time.|Xoá ô trống làm mất 2 trong 3 lần gãy, đúng thứ mô hình cần học. Ở đây, việc thiếu số đo tự nó là một dấu hiệu. Bạn nên giữ dòng, thêm cột đánh dấu ô trống và kiểm xem lúc dự đoán thật thì ô ấy có trống như vậy không.',pd),
  viet('A gap with a flag|Ô trống có gắn cờ',
    'A tyre shop fills missing tread depths before training. The helper used the median of all tyres, including those kept for the test, and nobody could later tell which values were invented.|Tiệm lốp điền độ sâu gai bị thiếu trước khi dạy mô hình. Người phụ việc dùng trung vị của mọi chiếc lốp, kể cả lốp để dành kiểm, và về sau chẳng ai biết số nào là số điền.',
    `train and new are lists of numbers, a missing value is None. train has at least one real value.
Compute the median of the real values in train. For an even count, the median is the mean of the two middle values.
Return (median, filled train, filled new). The median is a float. Each filled list holds one pair (value, was missing) per item in the original order: the real value or the median as a float, then 1 if the item was missing and 0 otherwise.|train và new là danh sách số, giá trị thiếu là None. train có ít nhất 1 giá trị thật.
Tính trung vị của các giá trị thật trong train. Số lượng chẵn thì trung vị là trung bình của hai giá trị ở giữa.
Trả tuple (trung vị, train đã điền, new đã điền). Trung vị kiểu float. Mỗi danh sách đã điền có một cặp (giá trị, từng thiếu) cho mỗi phần tử theo thứ tự cũ: giá trị thật hoặc trung vị, kiểu float, rồi tới 1 nếu phần tử đó bị thiếu, 0 nếu có đủ.`,
    'fill_tread(train, new)', `import pandas as pd
a, b = pd.Series(train, dtype=float), pd.Series(new, dtype=float)
median = float(a.median())
def fill(s):
    return list(zip(s.fillna(median).tolist(), s.isna().astype(int).tolist()))
return median, fill(a), fill(b)`,
    [['[4,None,8,6], [None,20]','(6.0, [(4.0, 0), (6.0, 1), (8.0, 0), (6.0, 0)], [(6.0, 1), (20.0, 0)])'],['[1,9], [None,None,3]','(5.0, [(1.0, 0), (9.0, 0)], [(5.0, 1), (5.0, 1), (3.0, 0)])'],['[None,2.5], []','(2.5, [(2.5, 1), (2.5, 0)], [])'],['[0,None,0,3], [0]','(0.0, [(0.0, 0), (0.0, 1), (0.0, 0), (3.0, 0)], [(0.0, 0)])']],
    [['Learn the median from train only.|Trung vị chỉ học từ train.','a.median()','pd.concat([a, b]).median()'],['Set the flag from the original gaps.|Cờ phải lấy từ ô trống ban đầu.','s.isna().astype(int).tolist()','s.fillna(median).isna().astype(int).tolist()'],['A real value of 0 is not missing.|Giá trị thật bằng 0 không phải là ô trống.','s.isna().astype(int)','(s.isna() | (s == 0)).astype(int)']],
    `from statistics import median
middle = float(median(x for x in train if x is not None))
def fill(items):
    return [(middle, 1) if x is None else (float(x), 0) for x in items]
return middle, fill(train), fill(new)`,
    'Compute the median before you touch any gap.|Bạn tính trung vị trước khi điền ô nào.',
    'The new tyre gets 6, the median learned from training tyres, and a flag of 1. The flag lets the model treat measured and invented depths differently. The shop still needs to see how large the errors are on tyres with a gap.|Chiếc lốp mới nhận 6, trung vị học từ lốp trong train, kèm cờ 1. Nhờ cờ này, mô hình phân biệt được số đo thật với số điền vào. Tiệm vẫn cần xem riêng sai số trên những chiếc lốp bị thiếu số.',pd),
  viet('Same code, different story|Cùng mã, hai câu chuyện',
    'A second-hand bookshop finds repeated order codes. Some rows are simple copies. Others disagree about the price, and the assistant wants to keep the first one without telling anyone.|Tiệm sách cũ thấy nhiều mã đơn lặp lại. Có dòng chỉ là bản sao. Có dòng lại ghi giá khác nhau, và người phụ việc định giữ dòng đầu mà chẳng nói với ai.',
    `rows is a list of (code, price). Two rows are copies when both code and price are equal. A code is disputed when it appears with at least two different prices.
Return (clean, disputed). clean lists (code, price) once for each code that is not disputed, in order of first appearance. disputed lists the disputed codes in alphabetical order and none of their rows appear in clean.|rows là danh sách cặp (mã, giá). Hai dòng là bản sao của nhau khi trùng cả mã lẫn giá. Một mã bị coi là mâu thuẫn khi xuất hiện với ít nhất 2 giá khác nhau.
Trả tuple (sạch, mâu thuẫn). Danh sách sạch ghi (mã, giá) đúng 1 lần cho mỗi mã không mâu thuẫn, theo thứ tự xuất hiện đầu tiên. Danh sách mâu thuẫn ghi các mã mâu thuẫn theo bảng chữ cái, và dòng của các mã đó không nằm trong danh sách sạch.`,
    'tidy(rows)', `import pandas as pd
df = pd.DataFrame(rows, columns=['code', 'price']).drop_duplicates()
bad = df['code'].duplicated(keep=False)
clean = df[~bad]
return list(zip(clean['code'].tolist(), clean['price'].tolist())), sorted(set(df.loc[bad, 'code'].tolist()))`,
    [["[('b7',30),('a2',12),('b7',30),('c1',9),('a2',15)]","([('b7', 30), ('c1', 9)], ['a2'])"],["[('x',5),('x',5),('x',5)]","([('x', 5)], [])"],["[('m',1),('k',2),('m',3),('k',4),('m',1)]","([], ['k', 'm'])"],["[('p',7),('q',7)]","([('p', 7), ('q', 7)], [])"],['[]','([], [])']],
    [['Do not silently keep the first price.|Không âm thầm giữ giá đầu tiên.','duplicated(keep=False)','duplicated()'],['Remove plain copies before looking for conflicts.|Bạn bỏ bản sao trước khi tìm mâu thuẫn.',"columns=['code', 'price']).drop_duplicates()","columns=['code', 'price'])"],['Equal prices on different codes are fine.|Hai mã khác nhau trùng giá là chuyện bình thường.',"df['code'].duplicated(keep=False)","df['price'].duplicated(keep=False)"]],
    `prices = {}
for code, price in rows:
    prices.setdefault(code, []).append(price)
clean, disputed = [], []
for code, seen in prices.items():
    if len(set(seen)) == 1:
        clean.append((code, seen[0]))
    else:
        disputed.append(code)
disputed.sort()
return clean, disputed`,
    'Collect every price seen for a code before deciding.|Bạn gom mọi giá của một mã rồi mới quyết định.',
    'Code b7 was copied and code a2 has two prices, so only a person can say which is right. Keeping the first row would hide the problem in the training data. Ask the shop, record the answer, and count how many orders were left out.|Mã b7 chỉ bị chép lại, còn mã a2 có 2 giá nên phải hỏi người mới biết giá nào đúng. Giữ đại dòng đầu sẽ giấu lỗi vào dữ liệu học. Bạn nên hỏi tiệm, ghi lại câu trả lời và đếm xem có bao nhiêu đơn bị để ngoài.',pd)
);
