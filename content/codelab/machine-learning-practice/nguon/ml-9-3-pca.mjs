import { modun, doc, viet, sk } from './_ml.mjs';

const round = 'Round each float with round(x, 3) at the very end. Return plain Python values.|Bạn làm tròn từng số thực bằng round(x, 3) ở bước cuối rồi trả giá trị Python thông thường.';
export default modun('ml-9-3-pca',
  doc('One direction for a pumpkin|Một hướng cho quả bí ngô',
    'A farm summarises two centred pumpkin sizes by one number: the shadow of the point on a direction of length 1. Projecting back gives a point on that direction, and some information is lost.|Nông trại gộp hai số đo đã trừ trung bình của quả bí thành một con số: hình chiếu của điểm lên một hướng dài 1. Chiếu ngược lại được một điểm trên hướng đó, và có phần thông tin bị mất.',
    `direction = (0.6, 0.8)
def shadow(p):
    return p[0]*direction[0] + p[1]*direction[1]
def lost(p):
    s = shadow(p)
    return (p[0] - s*direction[0])**2 + (p[1] - s*direction[1])**2`,
    ['shadow((3, 4))','round(lost((3, 4)), 6)','round(lost((4, -3)), 6)'],['5.0','0.0','25.0'],
    [['(3, 4) lies exactly on the direction.|Điểm (3, 4) nằm đúng trên hướng này.',1,'25.0'],['The shadow of (4, -3) is 0, so everything is lost.|Hình chiếu của (4, -3) bằng 0 nên mất hết.',2,'0.0']],
    'Draw the arrow (0.6, 0.8) and place both points.|Bạn vẽ mũi tên (0.6, 0.8) rồi đặt hai điểm lên hình.',
    'The first pumpkin survives the summary completely and the second one vanishes, although both have length 5. A high share of kept variance is an average over many pumpkins. The farm should also look at the pumpkins with the largest loss.|Quả bí thứ nhất giữ trọn thông tin, quả thứ hai biến mất hẳn, dù cả hai đều dài 5. Tỷ lệ phương sai giữ lại chỉ là trung bình trên nhiều quả. Nông trại nên xem thêm những quả mất thông tin nhiều nhất.'),
  viet('How many directions are enough?|Bao nhiêu hướng là đủ?',
    'A soap maker logs several sensor columns that mostly repeat each other. She wants to know how many principal components keep a promised share of the variation, after giving every sensor an equal voice.|Xưởng xà phòng ghi nhiều cột cảm biến mà phần lớn lặp lại nhau. Chủ xưởng muốn biết cần bao nhiêu thành phần chính để giữ được tỷ lệ biến động đã hứa, sau khi cho mọi cảm biến tiếng nói ngang nhau.',
    `X is a list of rows of numbers, with more rows than columns and no constant column. Fit StandardScaler on X, then PCA() with all components on the scaled rows.
Return (ratios, needed). ratios is the list of explained_variance_ratio_ values in the order given by PCA.
needed is the smallest number of leading components whose unrounded ratios add up to at least goal, where 0 < goal < 1.|X là danh sách các hàng số, số hàng nhiều hơn số cột và cột nào cũng có ít nhất 2 giá trị khác nhau. Bạn cho StandardScaler học trên X, rồi cho PCA() với đủ mọi thành phần học trên các hàng đã chuẩn hoá.
Trả tuple (các tỷ lệ, số cần). Các tỷ lệ là danh sách explained_variance_ratio_ theo đúng thứ tự PCA đưa ra.
Số cần là số thành phần đầu ít nhất sao cho tổng các tỷ lệ chưa làm tròn đạt từ goal trở lên, với 0 < goal < 1.`,
    'components_needed(X, goal)', `from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
pca = PCA().fit(StandardScaler().fit_transform(X))
ratios = pca.explained_variance_ratio_.tolist()
total, needed = 0.0, 0
while total < goal and needed < len(ratios):
    total += ratios[needed]
    needed += 1
return [round(r, 3) for r in ratios], needed`,
    [['[[1,200,5],[2,410,1],[3,590,4],[4,805,2],[5,1000,3]], 0.9','([0.721, 0.279, 0.0], 2)'],['[[1,2],[2,1],[3,4],[4,3]], 0.7','([0.8, 0.2], 1)'],['[[1,2],[2,1],[3,4],[4,3]], 0.85','([0.8, 0.2], 2)'],['[[0,900,1],[1,100,1],[0,300,0],[1,700,0]], 0.6','([0.439, 0.333, 0.228], 2)']],
    [['Large units must not win by themselves.|Cột có đơn vị lớn không được tự thắng.','PCA().fit(StandardScaler().fit_transform(X))','PCA().fit(X)'],['Add the ratios one after another.|Bạn cộng dồn các tỷ lệ.','total += ratios[needed]','total = ratios[needed]'],['needed counts components, starting at 1.|Số cần đếm số thành phần, bắt đầu từ 1.','for r in ratios], needed','for r in ratios], needed-1']],
    `import numpy as np
A = np.array(X, float)
C = np.corrcoef(A, rowvar=False)
values = np.sort(np.linalg.eigvalsh(C))[::-1]
share = values/values.sum()
needed = int((np.cumsum(share) < goal).sum())+1
return [round(max(float(v), 0.0), 3) for v in share], needed`,
    'Add the ratios from the first component until you reach the goal.|Bạn cộng tỷ lệ từ thành phần đầu tới khi đạt mức cần.',
    'Two directions keep almost everything because two sensors tell the same story. Keeping variance is not the same as keeping what predicts bad soap. If a later model needs a label, compare its score with and without PCA on separate batches.|Hai hướng giữ gần như tất cả vì có 2 cảm biến kể cùng một chuyện. Giữ được phương sai chưa có nghĩa là giữ được thứ báo trước mẻ xà phòng hỏng. Nếu sau này có mô hình dùng nhãn, bạn so điểm có và chưa dùng PCA trên các mẻ để riêng.',{...sk,round}),
  viet('A panel that breaks the pattern|Tấm pin lệch nhịp',
    'In a solar field, light and power rise together. A broken panel shows a normal light value and a normal power value that do not fit each other. The team measures how far each new reading lies from the learned line.|Ở cánh đồng pin mặt trời, ánh sáng và công suất cùng tăng. Một tấm hỏng có ánh sáng bình thường, công suất cũng bình thường, chỉ là hai số chẳng hợp nhau. Đội đo xem mỗi số đo mới nằm cách đường đã học bao xa.',
    `train and new are nonempty lists of (light, power). train has at least three rows and no constant column.
Fit StandardScaler on train, then PCA(n_components=1) on the scaled train rows. Scale new with the same scaler, project it with transform and bring it back with inverse_transform.
The error of a row is the straight-line distance between its scaled values and the values brought back.
Return (errors, worst). errors is the list of errors in the order of new. worst is the position of the largest unrounded error, the smaller position on a tie.|train và new là danh sách không rỗng gồm các cặp (ánh sáng, công suất). train có ít nhất 3 hàng và cột nào cũng có giá trị khác nhau.
Bạn cho StandardScaler học trên train, rồi cho PCA(n_components=1) học trên các hàng train đã chuẩn hoá. Chuẩn hoá new bằng đúng bộ đó, chiếu bằng transform rồi dựng lại bằng inverse_transform.
Sai số của một hàng là khoảng cách đường thẳng giữa giá trị đã chuẩn hoá và giá trị dựng lại.
Trả tuple (các sai số, tệ nhất). Các sai số theo thứ tự của new. Tệ nhất là vị trí có sai số chưa làm tròn lớn nhất, bằng nhau thì lấy vị trí nhỏ hơn.`,
    'panel_errors(train, new)', `import numpy as np
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
scaler = StandardScaler().fit(train)
pca = PCA(n_components=1).fit(scaler.transform(train))
Z = scaler.transform(new)
back = pca.inverse_transform(pca.transform(Z))
errors = np.sqrt(((Z-back)**2).sum(axis=1))
return [round(float(e), 3) for e in errors], int(errors.argmax())`,
    [['[(100,21),(200,39),(300,62),(400,78)], [(250,50),(380,25),(900,180)]','([0.0, 1.635, 0.118], 1)'],['[(1,2),(2,4),(3,6)], [(2,4),(3,2)]','([0.0, 1.732], 1)'],['[(1,1),(2,3),(3,2),(4,4)], [(4,2),(1,4),(2,2)]','([1.265, 1.897, 0.0], 1)']],
    [['Learn the scale and the line from train only.|Thang đo và đường thẳng chỉ học từ train.','StandardScaler().fit(train)','StandardScaler().fit(new)'],['Measure against the values brought back.|Bạn đo so với giá trị dựng lại.','((Z-back)**2)','((Z-Z.mean(axis=0))**2)'],['Scale new readings with the saved scaler.|Số đo mới phải chuẩn hoá bằng bộ đã lưu.','Z = scaler.transform(new)','Z = np.array(new, float)']],
    `import numpy as np
A, B = np.array(train, float), np.array(new, float)
mean, std = A.mean(axis=0), A.std(axis=0)
Z, W = (A-mean)/std, (B-mean)/std
_, _, vt = np.linalg.svd(Z)
axis = vt[0]
rest = W-np.outer(W @ axis, axis)
lengths = [float(np.hypot(*r)) for r in rest]
return [round(x, 3) for x in lengths], lengths.index(max(lengths))`,
    'A row on the learned line has an error close to 0, however far it goes.|Hàng nằm trên đường đã học có sai số gần 0, dù ở xa tới đâu.',
    'Panel 1 has ordinary numbers in both columns and still gets the largest error. The very bright third row fits the line, so this method alone would miss an impossible brightness. Keep simple range checks beside it and send the top cases to a technician.|Tấm số 1 có cả hai con số đều bình thường mà sai số vẫn lớn nhất. Hàng thứ ba rất sáng lại nằm gần đường thẳng, nên chỉ dùng cách này thì sẽ bỏ sót một độ sáng vô lý. Bạn nên giữ thêm phép kiểm khoảng giá trị và chuyển các ca đứng đầu cho thợ.',{...sk,round})
);
