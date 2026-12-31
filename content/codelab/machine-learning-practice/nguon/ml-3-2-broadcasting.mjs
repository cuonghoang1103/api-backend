import { modun, doc, viet, np, de } from './_ml.mjs';

export default modun('ml-3-2-broadcasting',
  doc('A square table nobody asked for|Bảng vuông chẳng ai cần',
    'A sugar mill compares three predictions with three true values. The predictions arrive as a column, the truth as a flat list. All three predictions are exactly right, yet the error is not 0.|Nhà máy đường so 3 dự đoán với 3 giá trị thật. Dự đoán tới dưới dạng cột, giá trị thật là dãy phẳng. Cả 3 dự đoán đều đúng tuyệt đối mà sai số vẫn khác 0.',
    `import numpy as np
pred = np.array([[1], [2], [3]])
truth = np.array([1, 2, 3])
gap = pred - truth`,
    ['gap.shape','round(float((gap**2).mean()), 3)','(pred[:, 0] - truth).tolist()'],['(3, 3)','1.333','[0, 0, 0]'],
    [['Every prediction meets every true value.|Mỗi dự đoán bị so với mọi giá trị thật.',0,'(3,)'],['Nine squared gaps go into this mean.|Trung bình này tính trên 9 ô.',1,'0.0']],
    'Write the shapes under each other and align them on the right.|Bạn viết hai kích thước chồng lên nhau, canh theo bên phải.',
    'numpy stretched both arrays into a 3 by 3 table and gave a wrong error without any warning. The mill almost rejected a perfect model. Check that predictions and truth have the same shape before every metric.|numpy kéo giãn cả hai mảng thành bảng 3 nhân 3 rồi cho ra sai số sai mà chẳng cảnh báo gì. Nhà máy suýt loại một mô hình đúng tuyệt đối. Trước mỗi phép chấm, bạn kiểm xem dự đoán và giá trị thật có cùng kích thước không.',np),
  viet('A price for every wall|Giá cho từng bức tường',
    'A paint shop quotes every wall with every paint. The table should have one row per wall and one column per paint, including the mixing fee of that paint.|Tiệm sơn báo giá mỗi bức tường với từng loại sơn. Bảng cần có mỗi tường một hàng, mỗi loại sơn một cột, tính cả phí pha của loại sơn đó.',
    `areas lists wall areas in square metres. rates lists the price per square metre of each paint, and fees lists the mixing fee of each paint in the same order.
The value in row i, column j is areas[i]*rates[j] + fees[j].
Return the table as a list of rows of floats. areas and rates are not empty, and fees has the same length as rates.|areas ghi diện tích các bức tường theo mét vuông. rates ghi giá mỗi mét vuông của từng loại sơn, fees ghi phí pha của từng loại theo cùng thứ tự.
Giá trị ở hàng i, cột j là areas[i]*rates[j] + fees[j].
Trả bảng dưới dạng danh sách các hàng kiểu float. areas và rates không rỗng, fees dài bằng rates.`,
    'quotes(areas, rates, fees)', `import numpy as np
walls = np.array(areas, float)[:, None]
return (walls*np.array(rates, float) + np.array(fees, float)).tolist()`,
    [['[10,4,2], [3,5], [1,0]','[[31.0, 50.0], [13.0, 20.0], [7.0, 10.0]]'],['[2,3], [10,1], [5,7]','[[25.0, 9.0], [35.0, 10.0]]'],['[1.5], [2,4,6], [0,1,0]','[[3.0, 7.0, 9.0]]'],['[2,4], [0.5], [3]','[[4.0], [5.0]]']],
    [['Each wall needs its own row.|Mỗi bức tường cần một hàng riêng.','np.array(areas, float)[:, None]','np.array(areas, float)[None, :len(rates)]'],['The fee is not multiplied by the area.|Phí pha không nhân với diện tích.','walls*np.array(rates, float) + np.array(fees, float)','walls*(np.array(rates, float) + np.array(fees, float))'],['Rows are walls and columns are paints.|Hàng là tường, cột là loại sơn.',').tolist()',').T.tolist()']],
    `table = []
for area in areas:
    table.append([float(area*rate+fee) for rate, fee in zip(rates, fees)])
return table`,
    'Turn the walls into a column before multiplying.|Bạn biến dãy tường thành một cột trước khi nhân.',
    'Three walls and two paints give six prices without a loop. The same trick computes the distance from every row to every cluster centre later. Check one cell by hand first, because a table with swapped axes can still look reasonable.|Ba bức tường và 2 loại sơn cho 6 mức giá mà chưa cần vòng lặp. Về sau, mẹo này tính khoảng cách từ mọi dòng tới mọi tâm cụm. Bạn nên tự tính tay một ô trước, vì bảng bị đảo trục trông vẫn có vẻ hợp lý.',np),
  viet('An error score that is safe to publish|Con số sai số dám đem công bố',
    'A bamboo workshop receives predicted lengths from two programs. One sends a flat list, the other sends a column. The report must give the same error for both and refuse lists that do not match.|Xưởng tre nhận chiều dài dự đoán từ hai chương trình. Một bên gửi dãy phẳng, bên kia gửi dạng cột. Báo cáo phải cho cùng sai số với cả hai và từ chối khi hai bên lệch số lượng.',
    `pred is either a flat list of numbers or a list of one-element lists. truth is a flat list of numbers.
Return the mean of (prediction - truth)**2 as a float, pairing values by position.
Return None when the counts differ or when truth is empty.|pred là dãy phẳng gồm các số, hoặc danh sách các danh sách 1 phần tử. truth là dãy phẳng gồm các số.
Trả trung bình của (dự đoán - giá trị thật)**2 kiểu float, ghép theo vị trí.
Trả None khi hai bên khác số lượng hoặc truth rỗng.`,
    'safe_mse(pred, truth)', `import numpy as np
p = np.array(pred, float).reshape(-1)
t = np.array(truth, float)
if len(p) != len(t) or len(t) == 0:
    return None
return float(((p-t)**2).mean())`,
    [['[[2],[4],[9]], [2,5,7]','1.6666666666666667'],['[2,4,9], [2,5,7]','1.6666666666666667'],['[[3],[3]], [1]','None'],['[5], [1,2,3]','None'],['[[1.5]], [1]','0.25'],['[], []','None']],
    [['A column must be flattened first.|Dạng cột phải được trải phẳng trước.','np.array(pred, float).reshape(-1)','np.array(pred, float)'],['One value must not be stretched over many.|Một giá trị không được kéo giãn cho nhiều dòng.','len(p) != len(t) or len(t) == 0','len(t) == 0 or len(p) == 0'],['Square each gap before averaging.|Bạn bình phương từng khoảng lệch rồi mới lấy trung bình.','((p-t)**2).mean()','(p-t).mean()**2']],
    `flat = [x[0] if isinstance(x, (list, tuple)) else x for x in pred]
if not truth or len(flat) != len(truth):
    return None
return sum((a-b)**2 for a, b in zip(flat, truth))/len(truth)`,
    'Make both sides flat, then compare their lengths.|Bạn trải phẳng cả hai bên rồi so độ dài.',
    'Both formats give about 1.667, so the format no longer changes the verdict. A single number still says nothing about which bamboo lengths go wrong. Keep the individual gaps and look at the largest ones before accepting the program.|Cả hai dạng đều cho khoảng 1,667 nên cách gửi không còn làm đổi kết luận. Riêng một con số vẫn chưa cho biết loại chiều dài nào hay bị đoán sai. Xưởng nên giữ từng khoảng lệch và xem các khoảng lớn nhất trước khi nhận chương trình.',{...np,...de})
);
