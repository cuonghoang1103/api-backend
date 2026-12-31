import { modun, doc, viet, np, de } from './_ml.mjs';

export default modun('ml-3-1-ndarray',
  doc('Three trays in the hatchery|Ba khay trong lò ấp',
    'A chick hatchery stores temperatures as a table: one row per tray, one column per hour. The code reads the second hour in two ways that look almost the same.|Lò ấp gà lưu nhiệt độ thành bảng, mỗi khay một hàng, mỗi giờ một cột. Đoạn mã đọc giờ thứ hai theo hai cách nhìn gần như giống hệt.',
    `import numpy as np
X = np.array([[37, 38, 37, 36],
              [38, 39, 38, 38],
              [36, 37, 37, 37]])`,
    ['X[:, 1].tolist()','X[:, 1].shape','X[:, 1:2].shape'],['[38, 39, 37]','(3,)','(3, 1)'],
    [['Column 1 is the second hour, counted from 0.|Cột 1 là giờ thứ hai, vì đếm từ 0.',0,'[37, 38, 36]'],['A slice keeps the column axis.|Lát cắt vẫn giữ trục cột.',2,'(3,)']],
    'Count rows first and columns second.|Bạn đếm hàng trước, cột sau.',
    'One reading is a flat list of three values and the other is a table with one column. scikit-learn expects the table for X. Printing the shape before fit saves an hour of guessing, and it still does not check whether the column is the right hour.|Một cách trả dãy phẳng 3 giá trị, cách kia trả bảng có 1 cột. scikit-learn cần dạng bảng cho X. In kích thước trước khi fit giúp đỡ mất cả giờ mò lỗi, dù vậy nó vẫn chưa cho biết cột đó có đúng giờ cần dùng không.',np),
  viet('Three lists, one filter|Ba danh sách, một bộ lọc',
    'A shrimp farm removes readings taken when the pond was too warm. The colleague filtered the table of readings but forgot the labels and the pond codes, so every label moved to a wrong row.|Trại tôm bỏ các số đo lúc ao quá nóng. Đồng nghiệp lọc bảng số đo mà quên lọc nhãn và mã ao, thế là nhãn nào cũng lệch sang dòng khác.',
    `X is a list of rows of numbers, y a list of labels, ids a list of codes. The three have the same length and row i belongs together everywhere. Column 0 of X is the temperature.
Keep only the rows whose temperature is at most limit.
Return (kept X, kept y, kept ids) as three lists in the original order, with the original numbers. If nothing is kept, return ([], [], []).|X là danh sách các hàng số, y là danh sách nhãn, ids là danh sách mã. Ba danh sách dài bằng nhau và dòng i ở cả ba thuộc về nhau. Cột 0 của X là nhiệt độ.
Chỉ giữ các dòng có nhiệt độ không quá limit.
Trả tuple (X giữ lại, y giữ lại, ids giữ lại) gồm 3 danh sách theo thứ tự cũ, giữ nguyên các con số. Dòng nào cũng bị bỏ thì trả ([], [], []).`,
    'cool_rows(X, y, ids, limit)', `import numpy as np
if not X:
    return [], [], []
A = np.array(X)
mask = A[:, 0] <= limit
return A[mask].tolist(), np.array(y)[mask].tolist(), np.array(ids)[mask].tolist()`,
    [["[[31,7],[28,6],[30,8]], [1,0,1], ['p1','p2','p3'], 30","([[28, 6], [30, 8]], [0, 1], ['p2', 'p3'])"],["[[29.5,7.5],[33.5,6.5]], [0,1], [12,15], 31","([[29.5, 7.5]], [0], [12])"],["[[33,1]], [1], ['z'], 20",'([], [], [])'],['[], [], [], 30','([], [], [])'],["[[5,9],[6,1],[4,9]], [2,1,2], ['a','b','c'], 5","([[5, 9], [4, 9]], [2, 2], ['a', 'c'])"]],
    [['The labels need the same filter.|Nhãn phải đi qua cùng bộ lọc.','np.array(y)[mask].tolist()','y'],['A temperature equal to the limit is kept.|Nhiệt độ bằng limit vẫn được giữ.','A[:, 0] <= limit','A[:, 0] < limit'],['Filter by the temperature column only.|Bạn chỉ lọc theo cột nhiệt độ.','A[:, 0] <= limit','(A <= limit).all(axis=1)']],
    `keep = [i for i, row in enumerate(X) if row[0] <= limit]
return [X[i] for i in keep], [y[i] for i in keep], [ids[i] for i in keep]`,
    'Build one True or False answer per row and reuse it.|Bạn tạo một đáp án True hoặc False cho mỗi dòng rồi dùng lại cho cả ba.',
    'Rows p2 and p3 stay together with their own labels. A model trained on shifted labels still runs and may even print a normal score. The farm should compare a few rows by code with the paper log before training.|Dòng p2 và p3 vẫn đi cùng nhãn của mình. Mô hình học trên nhãn bị lệch vẫn chạy và có khi còn in ra điểm bình thường. Trại nên lấy mã ao, so vài dòng với sổ giấy trước khi dạy mô hình.',np),
  viet('The raw table changed by itself|Bảng gốc tự dưng thay đổi',
    'A museum converts one column of its table from metres to centimetres. Later the team finds that the raw data changed too, because the new array shared the same memory.|Một bảo tàng đổi đơn vị một cột từ mét sang cm. Sau đó đội thấy dữ liệu gốc cũng đổi theo, vì mảng mới dùng chung bộ nhớ với mảng cũ.',
    `table is a nonempty list of rows with equal length. column is a valid position counted from 0.
Put the table into a numpy array of floats called raw, then make a second array in which only that column is multiplied by factor. raw must keep its original values.
Return (second array, raw) as two lists of rows of floats.|table là danh sách không rỗng gồm các hàng dài bằng nhau. column là vị trí hợp lệ, đếm từ 0.
Bạn đưa table vào mảng numpy kiểu float tên raw, rồi tạo mảng thứ hai trong đó chỉ cột ấy được nhân với factor. raw phải giữ nguyên giá trị ban đầu.
Trả tuple (mảng thứ hai, raw) gồm 2 danh sách các hàng kiểu float.`,
    'convert(table, column, factor)', `import numpy as np
raw = np.array(table, float)
new = raw.copy()
new[:, column] *= factor
return new.tolist(), raw.tolist()`,
    [['[[1.5,2],[0.25,3]], 0, 100','([[150.0, 2.0], [25.0, 3.0]], [[1.5, 2.0], [0.25, 3.0]])'],['[[1,2,3]], 2, 10','([[1.0, 2.0, 30.0]], [[1.0, 2.0, 3.0]])'],['[[4],[5]], 0, 0.5','([[2.0], [2.5]], [[4.0], [5.0]])']],
    [['Assigning a name does not copy the numbers.|Đặt thêm tên mới chưa tạo ra bản sao.','raw.copy()','raw'],['A full slice is only a view.|Lát cắt toàn bảng chỉ là một cách nhìn vào cùng bộ nhớ.','raw.copy()','raw[:]'],['Change a column, not a row.|Bạn đổi một cột, không đổi một hàng.','new[:, column] *= factor','new[min(column, len(new)-1)] *= factor']],
    `import numpy as np
raw = np.array(table, dtype=float)
scale = np.ones(raw.shape[1])
scale[column] = factor
return (raw*scale).tolist(), raw.tolist()`,
    'Ask whether the second name points to its own memory.|Bạn tự hỏi cái tên thứ hai có bộ nhớ riêng không.',
    'Both tables come back with the right values because the copy owns its memory. If raw changed silently, running the cell twice would multiply by 100 twice. Keep raw data read-only and compare it with the source file after preparation.|Cả hai bảng đều đúng giá trị vì bản sao có bộ nhớ riêng. Nếu raw âm thầm đổi thì chạy ô đó 2 lần sẽ nhân 100 tới 2 lần. Bạn nên coi dữ liệu gốc là chỉ đọc và so lại với tệp nguồn sau khi chuẩn bị xong.',{...np,...de})
);
