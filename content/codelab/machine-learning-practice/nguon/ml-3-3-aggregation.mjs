import { modun, doc, viet, np } from './_ml.mjs';

export default modun('ml-3-3-aggregation',
  doc('Which way does the mean go?|Trung bình đi theo chiều nào?',
    'An aquarium records water readings as a table, one row per tank and one column per sensor. The keeper wants a number per sensor, a number per tank, and one number for the whole table.|Thuỷ cung ghi số đo nước thành bảng, mỗi bể một hàng, mỗi cảm biến một cột. Người chăm cá cần một số cho từng cảm biến, một số cho từng bể và một số cho cả bảng.',
    `import numpy as np
M = np.array([[2, 4], [6, 8], [10, 12]])`,
    ['M.mean(axis=0).tolist()','M.sum(axis=1).tolist()','int(M.max())'],['[6.0, 8.0]','[6, 14, 22]','12'],
    [['axis=0 walks down the rows and leaves the columns.|axis=0 đi dọc các hàng và để lại các cột.',0,'[3.0, 7.0, 11.0]'],['axis=1 leaves one sum per tank.|axis=1 để lại một tổng cho mỗi bể.',1,'[18, 24]']],
    'Name the axis that disappears.|Bạn gọi tên trục sẽ biến mất.',
    'Two sensors give two means and three tanks give three sums. The length of the answer tells you which axis remained. Standardising with the wrong axis would mix sensors that use different units, and the code would not complain.|Hai cảm biến cho 2 trung bình, ba bể cho 3 tổng. Độ dài kết quả cho biết trục nào còn lại. Nếu chuẩn hoá nhầm trục thì các cảm biến khác đơn vị bị trộn vào nhau mà chương trình vẫn chạy êm.',np),
  viet('A sensor that skipped a day|Cảm biến bỏ mất một ngày',
    'A silkworm house has gaps in its readings. A helper replaced each gap with 0 and the averages collapsed. The house wants averages over real readings only, then a table centred on them.|Nhà nuôi tằm có vài ô số đo bị trống. Người phụ việc điền số 0 vào ô trống và trung bình tụt hẳn xuống. Chủ nhà muốn lấy trung bình trên số đo thật, rồi dựng bảng đã trừ trung bình.',
    `table is a nonempty list of rows with equal length. A missing reading is None. Every column has at least one real reading.
For each column compute the mean and the count of its real readings.
Build a centred table: a real reading becomes reading - mean of its column, and a missing one becomes 0.0.
Return (list of means as floats, list of counts as ints, centred table as rows of floats).|table là danh sách không rỗng gồm các hàng dài bằng nhau. Ô trống là None. Cột nào cũng có ít nhất 1 số đo thật.
Với mỗi cột, bạn tính trung bình và số lượng của các số đo thật.
Dựng bảng đã trừ trung bình: số đo thật thành số đo - trung bình của cột, ô trống thành 0.0.
Trả tuple (danh sách trung bình kiểu float, danh sách số lượng kiểu int, bảng đã trừ gồm các hàng kiểu float).`,
    'centre(table)', `import numpy as np
A = np.array(table, dtype=float)
means = np.nanmean(A, axis=0)
counts = (~np.isnan(A)).sum(axis=0)
centred = np.where(np.isnan(A), 0.0, A-means)
return means.tolist(), counts.tolist(), centred.tolist()`,
    [['[[20,5],[None,7],[26,None]]','([23.0, 6.0], [2, 2], [[-3.0, -1.0], [0.0, 1.0], [3.0, 0.0]])'],['[[1,2],[3,4]]','([2.0, 3.0], [2, 2], [[-1.0, -1.0], [1.0, 1.0]])'],['[[None,0,9],[4,0,None]]','([4.0, 0.0, 9.0], [1, 2, 1], [[0.0, 0.0, 0.0], [0.0, 0.0, 0.0]])'],['[[8]]','([8.0], [1], [[0.0]])']],
    [['A gap is not a reading of 0.|Ô trống không phải là số đo bằng 0.','np.nanmean(A, axis=0)','np.nan_to_num(A).mean(axis=0)'],['Average down each column.|Bạn lấy trung bình dọc từng cột.','np.nanmean(A, axis=0)','np.nanmean(A)'],['A real reading of 0 still counts.|Số đo thật bằng 0 vẫn được đếm.','(~np.isnan(A)).sum(axis=0)','(np.nan_to_num(A) != 0).sum(axis=0)']],
    `means, counts = [], []
for column in zip(*table):
    real = [x for x in column if x is not None]
    means.append(sum(real)/len(real))
    counts.append(len(real))
rows = [[0.0 if x is None else x-m for x, m in zip(row, means)] for row in table]
return means, counts, rows`,
    'Count the real readings before dividing.|Bạn đếm số đo thật trước khi chia.',
    'The first column averages 23 over two real readings, not 15.33 over three. Centring gives a gap the value of an average day, which is a choice and not a fact. Keep a flag column for gaps and learn the means from training days only.|Cột đầu có trung bình 23 trên 2 số đo thật, không phải 15,33 khi chia cho 3. Sau khi trừ, ô trống mang giá trị của một ngày trung bình, và đó là lựa chọn của mình chứ không phải sự thật. Nhà nuôi tằm nên giữ một cột đánh dấu ô trống và chỉ học trung bình từ các ngày dùng để học.',np),
  viet('Two accuracies in one bird table|Hai tỷ lệ đúng trong một bảng chim',
    'A bird station lets a program name birds from their songs. The volunteer divided the table the wrong way and praised the program for a species it often misses.|Trạm quan sát chim cho chương trình đoán loài qua tiếng hót. Tình nguyện viên chia bảng nhầm chiều nên khen chương trình ở đúng loài nó hay bỏ sót.',
    `table is a square list of rows of counts. Row i holds the recordings whose true species is i, column j those that the program named j.
For species i, found is table[i][i] divided by the total of row i, and trusted is table[i][i] divided by the total of column i.
Return (list of found values, list of trusted values). Use None where the total is 0. The table has at least one species.|table là bảng vuông gồm các hàng số đếm. Hàng i chứa các bản thu có loài thật là i, cột j chứa các bản thu được chương trình gọi là j.
Với loài i, found bằng table[i][i] chia cho tổng của hàng i, trusted bằng table[i][i] chia cho tổng của cột i.
Trả tuple (danh sách found, danh sách trusted). Tổng nào bằng 0 thì ghi None ở vị trí đó. Bảng có ít nhất 1 loài.`,
    'bird_rates(table)', `import numpy as np
T = np.array(table)
right = np.diag(T)
def divide(total):
    return [int(r)/int(n) if n else None for r, n in zip(right, total)]
return divide(T.sum(axis=1)), divide(T.sum(axis=0))`,
    [['[[8,2],[6,4]]','([0.8, 0.4], [0.5714285714285714, 0.6666666666666666])'],['[[5,0,0],[1,3,0],[2,0,0]]','([1.0, 0.75, 0.0], [0.625, 1.0, None])'],['[[0,0],[1,3]]','([None, 0.75], [0.0, 1.0])'],['[[7]]','([1.0], [1.0])']],
    [['found uses the row of the true species.|found chia cho hàng của loài thật.','divide(T.sum(axis=1)), divide(T.sum(axis=0))','divide(T.sum(axis=0)), divide(T.sum(axis=1))'],['Do not divide every species by the grand total.|Không chia mọi loài cho tổng cả bảng.','divide(T.sum(axis=1)),','divide([T.sum()]*len(T)),'],['A total of 0 gives no rate.|Tổng bằng 0 thì chưa có tỷ lệ.','if n else None','if n else 0.0']],
    `n = len(table)
found, trusted = [], []
for i in range(n):
    row = sum(table[i])
    column = sum(table[k][i] for k in range(n))
    found.append(table[i][i]/row if row else None)
    trusted.append(table[i][i]/column if column else None)
return found, trusted`,
    'Say aloud what a row means before you add it up.|Bạn nói thành lời mỗi hàng nghĩa là gì rồi mới cộng.',
    'The program finds 80 percent of the first species and only 40 percent of the second. An overall accuracy of 60 percent would hide that. The station needs more songs of the rare species and a person who listens before a sighting is recorded.|Chương trình tìm ra 80 phần trăm loài thứ nhất nhưng chỉ 40 phần trăm loài thứ hai. Tỷ lệ đúng chung 60 phần trăm sẽ che mất điều đó. Trạm cần thêm tiếng hót của loài hiếm và cần người nghe lại trước khi ghi nhận.',np)
);
