import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-9-2-kmeans',
  doc('Two food carts, four customers|Hai xe đồ ăn, bốn vị khách',
    'Two food carts stand along a street. Each customer walks to the nearest cart, then each cart moves to the average position of its customers. Inertia adds the squared walking distances.|Hai xe đồ ăn đậu dọc một con phố. Mỗi khách đi tới xe gần nhất, sau đó mỗi xe dời tới vị trí trung bình của khách mình. Inertia cộng bình phương các quãng đi bộ.',
    `people = [1, 2, 9, 10]
def inertia(carts):
    return sum(min((p - c)**2 for c in carts) for p in people)
def move(carts):
    groups = [[], []]
    for p in people:
        near = min((0, 1), key=lambda i: abs(p - carts[i]))
        groups[near].append(p)
    return [sum(g)/len(g) for g in groups]`,
    ['inertia([1, 9])','move([1, 9])','inertia([1.5, 9.5])'],['2','[1.5, 9.5]','1.0'],
    [['Two customers already stand at a cart.|Đã có 2 khách đứng ngay tại xe.',0,'4'],['Each cart moves to the mean of its own customers.|Mỗi xe dời tới trung bình của khách mình.',1,'[1, 9]']],
    'Assign the four people first, then move the carts.|Bạn chia bốn người trước rồi mới dời xe.',
    'One move halves the inertia from 2 to 1. Inertia always falls when you add carts, so a low value is not a goal by itself. The owners should try other starting places and ask whether two carts match how people really walk.|Một lần dời giảm inertia từ 2 xuống 1. Thêm xe thì inertia lúc nào cũng giảm, nên riêng giá trị thấp chưa phải mục tiêu. Chủ xe nên thử vài vị trí xuất phát khác và hỏi xem 2 xe có hợp với cách người ta đi lại không.'),
  viet('One round by hand|Tự làm một vòng k-means',
    'A beach places lifeguard towers with k-means. The engineer writes one round alone to understand it, and must decide what happens to a tower that nobody is near.|Bãi biển đặt chòi cứu hộ bằng k-means. Kỹ sư tự viết một vòng để hiểu cách chạy và phải quyết định chuyện gì xảy ra với chiếc chòi chẳng ai ở gần.',
    `points and centres are nonempty lists of (x, y). First give every point the position of the centre with the smallest squared distance. Ties go to the smaller position.
Then each centre moves to the mean of its points as (mean x, mean y). A centre without points stays where it was.
Return (labels, new centres, inertia). labels is a list of ints in the order of points. new centres is a list of pairs of floats.
inertia is the sum of squared distances from every point to its centre before the move, as a float.|points và centres là các danh sách không rỗng gồm cặp (x, y). Trước tiên, mỗi điểm nhận vị trí của tâm có bình phương khoảng cách nhỏ nhất. Bằng nhau thì lấy vị trí nhỏ hơn.
Sau đó mỗi tâm dời tới trung bình các điểm của mình, dạng (trung bình x, trung bình y). Tâm chưa có điểm nào thì đứng yên.
Trả tuple (nhãn, tâm mới, inertia). Nhãn là danh sách int theo thứ tự của points. Tâm mới là danh sách các cặp float.
inertia là tổng bình phương khoảng cách từ mọi điểm tới tâm của nó trước khi dời, kiểu float.`,
    'kmeans_round(points, centres)', `def d2(p, c):
    return (p[0]-c[0])**2 + (p[1]-c[1])**2
labels, inertia = [], 0.0
for p in points:
    gaps = [d2(p, c) for c in centres]
    labels.append(gaps.index(min(gaps)))
    inertia += min(gaps)
new = []
for i, c in enumerate(centres):
    mine = [p for p, k in zip(points, labels) if k == i]
    if mine:
        c = [sum(v)/len(mine) for v in zip(*mine)]
    new.append((float(c[0]), float(c[1])))
return labels, new, inertia`,
    [['[(0,0),(2,0),(9,8),(9,10)], [(0,0),(9,9),(50,50)]','([0, 0, 1, 1], [(1.0, 0.0), (9.0, 9.0), (50.0, 50.0)], 6.0)'],['[(1,1),(3,1)], [(3,1),(1,1)]','([1, 0], [(3.0, 1.0), (1.0, 1.0)], 0.0)'],['[(1,0)], [(0,0),(2,0)]','([0], [(1.0, 0.0), (2.0, 0.0)], 1.0)'],['[(0,2),(0,4),(6,0)], [(1,3)]','([0, 0, 0], [(2.0, 2.0)], 38.0)']],
    [['An empty centre stays in place.|Tâm chưa có điểm thì đứng yên.','if mine:','c = (0, 0)\n    if mine:'],['Ties go to the first centre.|Bằng nhau thì chọn tâm đứng trước.','gaps.index(min(gaps))','len(gaps)-1-gaps[::-1].index(min(gaps))'],['Inertia adds squared distances.|Inertia cộng bình phương khoảng cách.','inertia += min(gaps)','inertia += min(gaps)**0.5']],
    `import numpy as np
P, C = np.array(points, float), np.array(centres, float)
D = ((P[:, None, :]-C[None, :, :])**2).sum(axis=2)
labels = D.argmin(axis=1)
new = C.copy()
for i in range(len(C)):
    if (labels == i).any():
        new[i] = P[labels == i].mean(axis=0)
return labels.tolist(), [tuple(c) for c in new.tolist()], float(D.min(axis=1).sum())`,
    'Finish all labels before moving any centre.|Bạn gán xong mọi nhãn rồi mới dời tâm.',
    'The third tower serves nobody and stays at its far corner, a sign of a bad start. scikit-learn avoids this with better starting points and several tries. The beach must also check sight lines and swimmers by hour, which these two columns do not contain.|Chòi thứ ba chẳng phục vụ ai và vẫn đứng ở góc xa, dấu hiệu của điểm xuất phát tệ. scikit-learn tránh chuyện này bằng cách chọn điểm đầu khéo hơn và thử nhiều lần. Bãi biển còn phải xem tầm nhìn và số người tắm theo giờ, hai cột này chưa có.'),
  viet('How many kinds of coconut farm?|Có mấy kiểu vườn dừa?',
    'A coconut buyer groups farms by the number of trees and litres of water per tree. The boss wants the number of groups chosen by a rule, with group centres in units he can read.|Người thu mua dừa chia nhóm các vườn theo số cây và số lít nước mỗi cây. Sếp muốn số nhóm được chọn theo luật rõ ràng, và tâm nhóm ghi bằng đơn vị ông đọc được.',
    `farms is a list of (trees, litres). Fit StandardScaler on farms and work on the scaled rows.
For each k from 2 up to and including most, fit KMeans(n_clusters=k, n_init=10, random_state=0) and compute silhouette_score on the scaled rows with its labels. Choose the k with the highest score, and the smaller k on a tie. most is at least 2 and smaller than the number of farms.
Turn the centres of the chosen model back into the original units with inverse_transform.
Return (k, groups). groups lists (number of farms, centre trees, centre litres) sorted by centre trees from small to large. Round both centre values with round(x, 2).
All test data has clearly separated groups and no two groups share the same centre trees, so a correct solution always finds the same grouping.|farms là danh sách các cặp (số cây, số lít). Bạn cho StandardScaler học trên farms rồi làm việc với các hàng đã chuẩn hoá.
Với mỗi k từ 2 tới hết most, học KMeans(n_clusters=k, n_init=10, random_state=0) rồi tính silhouette_score trên các hàng đã chuẩn hoá với nhãn của nó. Chọn k có điểm cao nhất, bằng nhau thì lấy k nhỏ hơn. most ít nhất là 2 và nhỏ hơn số vườn.
Đổi các tâm của mô hình đã chọn về đơn vị gốc bằng inverse_transform.
Trả tuple (k, các nhóm). Mỗi nhóm là bộ ba (số vườn, số cây ở tâm, số lít ở tâm), xếp theo số cây ở tâm tăng dần. Hai giá trị của tâm làm tròn bằng round(x, 2).
Dữ liệu chấm luôn có các nhóm tách nhau rõ, số cây ở tâm của các nhóm cũng khác nhau, nên lời giải đúng luôn tìm ra cùng một cách chia.`,
    'farm_groups(farms, most)', `from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
scaler = StandardScaler()
Z = scaler.fit_transform(farms)
best = None
for k in range(2, most+1):
    m = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z)
    score = silhouette_score(Z, m.labels_)
    if best is None or score > best[0]:
        best = score, k, m
score, k, m = best
centres = scaler.inverse_transform(m.cluster_centers_).tolist()
labels = m.labels_.tolist()
groups = [(labels.count(i), round(a, 2), round(b, 2)) for i, (a, b) in enumerate(centres)]
return k, sorted(groups, key=lambda g: g[1])`,
    [['[(100,2.0),(104,2.2),(98,2.1),(500,2.0),(510,2.2),(505,5.8),(495,6.0),(502,6.2)], 5','(3, [(3, 100.67, 2.1), (3, 500.67, 6.0), (2, 505.0, 2.1)])'],['[(10,1),(12,1),(90,9),(92,9),(94,9)], 3','(2, [(2, 11.0, 1.0), (3, 92.0, 9.0)])'],['[(0,0),(1,0),(4,20),(5,20),(40,0),(41,0),(47,20),(48,20)], 6','(4, [(2, 0.5, 0.0), (2, 4.5, 20.0), (2, 40.5, 0.0), (2, 47.5, 20.0)])']],
    [['Report centres in trees and litres.|Bạn báo tâm bằng số cây và số lít.','scaler.inverse_transform(m.cluster_centers_).tolist()','m.cluster_centers_.tolist()'],['Do not simply take the largest number of groups.|Bạn không lấy luôn số nhóm lớn nhất.','score > best[0]','True'],['Scale before clustering, or trees decide everything.|Bạn chuẩn hoá trước khi chia, nếu không số cây quyết định hết.','Z = scaler.fit_transform(farms)','Z = scaler.fit(farms) and [list(f) for f in farms]']],
    `import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
X = np.array(farms, float)
Z = StandardScaler().fit_transform(X)
labels = {k: KMeans(n_clusters=k, n_init=10, random_state=0).fit_predict(Z) for k in range(2, most+1)}
scores = {k: silhouette_score(Z, v) for k, v in labels.items()}
k = max(scores, key=scores.get)
groups = []
for i in range(k):
    part = X[labels[k] == i]
    trees, litres = part.mean(axis=0).tolist()
    groups.append((len(part), round(trees, 2), round(litres, 2)))
return k, sorted(groups, key=lambda g: g[1:])`,
    'Print the score for each k before you build the groups.|Bạn in điểm của từng k trước khi dựng danh sách nhóm.',
    'Three groups win: small farms, large farms with much water, and large farms with little. A silhouette score only measures separation, never usefulness. The buyer should visit one farm per group and check whether the groups hold for next season’s farms.|Ba nhóm thắng: vườn nhỏ, vườn lớn nhiều nước và vườn lớn ít nước. Điểm silhouette chỉ đo độ tách biệt chứ chưa đo độ hữu ích. Người thu mua nên ghé mỗi nhóm một vườn và xem cách chia còn đúng với các vườn mùa sau không.',{...sk,round:'Round only the centre values as described. Return plain Python values.|Bạn chỉ làm tròn giá trị của tâm như đã nêu rồi trả giá trị Python thông thường.'})
);
