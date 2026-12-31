import { modun, doc, viet, sk } from './_ml.mjs';

export default modun('ml-5-1-train-test-split',
  doc('The perfect score|Điểm tuyệt đối ở trạm sạc',
    'A charger learns to flag failed sessions. The engineer compares its accuracy on familiar sessions and a later batch with the rule that predicts success every time.|Trạm sạc dạy máy nhận ra lượt sạc lỗi. Kỹ sư so tỷ lệ đoán đúng trên các lượt đã học và đợt sau với cách luôn đoán sạc thành công.',
    `train = [1, 1, 0, 0, 0]
test = [0, 0, 1, 0, 0]
guess = [1, 0, 1, 1, 0]
def score(y, pred):
    return sum(a == b for a, b in zip(y, pred)) / len(y)`,
    ['score(train, train)', 'score(test, guess)', 'score(test, [0]*5)'], ['1.0','0.6','0.8'],
    [['Check the later batch.|Bạn xem đợt sau.',1,'1.0'],['Count the successful sessions.|Bạn đếm lượt thành công.',2,'0.2']],
    'Match each prediction to its own session.|Bạn ghép từng dự đoán với đúng lượt sạc.',
    'The model gets three later sessions right and the rule gets four. The station should keep the rule for accuracy. Before using alerts, check how many failures each method catches.|Máy đoán đúng 3 lượt ở đợt sau, còn luật đơn giản đúng 4 lượt. Nếu ưu tiên tỷ lệ đúng, trạm nên giữ luật cũ. Muốn dùng cảnh báo, kỹ sư cần đếm số lỗi mỗi cách phát hiện được.'),
  viet('Keep the labels attached|Giữ nhãn cùng kiện hàng',
    'A depot wants a repeatable exam for a sorter. Each parcel has a unique integer ID and a damage flag, with one damaged parcel in five.|Kho hàng muốn đồng nghiệp chia được đúng cùng một bộ đề để thử máy phân loại. Mỗi kiện có mã nguyên riêng và cờ hư hại, cứ 5 kiện thì có 1 kiện hỏng.',
    'Use train_test_split on the lists ids and y together, with test_size=0.25, stratify=y and random_state=17. Both lists have equal length, a multiple of 20 below 200, and y has exactly one fifth ones. Return (training size, test size, test positives, valid) as three ints and a bool. Valid means every ID appears once with its own label and a second split with the same settings gives the same four lists. Empty gives None.|Bạn dùng train_test_split chia cùng lúc 2 danh sách ids và y với test_size=0.25, stratify=y và random_state=17. Hai danh sách dài bằng nhau, là bội của 20 dưới 200, y chứa 0 hoặc 1 với đúng 1/5 số nhãn bằng 1. Trả tuple gồm số kiện học, số kiện kiểm, số kiện hỏng trong tập kiểm kiểu int và cờ hợp lệ kiểu bool. Hợp lệ khi mỗi mã xuất hiện đúng 1 lần với nhãn gốc và chia lại cùng cấu hình cho đúng 4 danh sách như trước. Rỗng trả None.',
    'split(ids, y)', `from sklearn.model_selection import train_test_split
if not ids:
    return None
def draw():
    return train_test_split(ids, y, test_size=0.25, stratify=y, random_state=17)
a, b, u, v = draw()
valid = sorted(zip(a+b, u+v)) == sorted(zip(ids, y)) and [a,b,u,v] == draw()
return len(a), len(b), sum(v), valid`,
    [['list(range(20)), [0]*16+[1]*4','(15, 5, 1, True)'],['list(range(40)), [1,0,0,0,0]*8','(30, 10, 2, True)'],['list(range(100)), [1]*20+[0]*80','(75, 25, 5, True)'],['list(range(20)), [1,0,0,0,0]*4','(15, 5, 1, True)'],['[], []','None']],
    [['Keep the label proportions.|Bạn giữ tỷ lệ nhãn.','stratify=y','stratify=None'],['Keep the labels in order.|Bạn giữ thứ tự nhãn.','u+v','sorted(u)+sorted(v)']],
    `from sklearn.model_selection import train_test_split
if not y:
    return None
args = dict(test_size=0.25, random_state=17, stratify=y)
parts = train_test_split(ids, y, **args)
train, test, labels, truth = parts
pairs = list(zip(train, labels)) + list(zip(test, truth))
return len(train), len(test), truth.count(1), len(pairs)==len(ids) and dict(pairs)==dict(zip(ids,y)) and parts==train_test_split(ids,y,**args)`,
    'Check the four outputs in pairs.|Bạn đối chiếu 4 đầu ra theo từng cặp.',
    'The five test parcels include one damaged item. This checks the split before training. The depot needs more damaged parcels to judge detection.|Trong 5 kiện để kiểm có 1 kiện hỏng. Phép thử này giúp kho kiểm tra cách chia trước khi học. Muốn đánh giá khả năng phát hiện hư hại, kho cần thêm nhiều kiện hỏng.',sk),
  viet('New riders next week|Khách mới tuần tới',
    'A bike rental shop tests a return forecast on new riders. A rental can have separate lines for a bike and a helmet, so even unique line numbers can hide overlap.|Tiệm thuê xe muốn thử dự báo trả xe trên khách mới. Một lượt thuê có thể ghi riêng xe và mũ, nên dù số dòng khác nhau vẫn có thể trùng lượt.',
    'Each list contains (day number, rental ID, rider ID) as ints. Return (last training day, first test day, shared rentals, shared riders, valid) with two ints, two sorted lists of distinct IDs and a bool. Valid requires all training days strictly earlier and both lists of shared IDs empty. Return None if either side is empty.|Mỗi danh sách gồm các bộ số nguyên ngày, mã lượt thuê và mã khách. Trả tuple ngày học cuối, ngày kiểm đầu kiểu int, danh sách mã lượt chung, danh sách mã khách chung và cờ hợp lệ bool. Hai danh sách mã tăng dần, bỏ trùng. Chỉ hợp lệ khi mọi ngày học đều sớm hơn ngày kiểm và cả hai danh sách mã chung đều rỗng. Một bên rỗng trả None.',
    'audit(train, test)', `if not train or not test:
    return None
end = max(r[0] for r in train)
start = min(r[0] for r in test)
def shared(i):
    return sorted({r[i] for r in train} & {r[i] for r in test})
rentals, riders = shared(1), shared(2)
return end, start, rentals, riders, end < start and not rentals and not riders`,
    [['[(2,4,7),(1,3,6)], [(4,5,6),(3,4,7)]','(2, 3, [4], [6, 7], False)'],['[(4,2,1)], [(3,5,9)]','(4, 3, [], [], False)'],['[(1,2,3)], [(2,4,3)]','(1, 2, [], [3], False)'],['[(2,1,2)], [(3,2,1)]','(2, 3, [], [], True)'],['[], []','None']],
    [['Inspect the latest training date.|Bạn tìm ngày học muộn nhất.','max(r[0]','min(r[0]'],['New riders need a separate check.|Bạn kiểm cả mã khách.',' and not riders','']],
    `if not test or not train:
    return None
days, rentals, riders = map(set, zip(*train))
future, other, people = map(set, zip(*test))
a, b = sorted(rentals & other), sorted(riders & people)
return max(days), min(future), a, b, not (a or b or max(days)>=min(future))`,
    'Compare the sets of IDs separately.|Bạn so riêng từng tập mã.',
    'Rental 4 crosses the cut and both riders recur. The shop should rebuild the split before reporting accuracy. It also needs a later sample with genuinely new riders.|Lượt thuê 4 nằm ở cả hai bên và cả hai khách đều quay lại. Tiệm cần chia lại trước khi báo điểm. Đợt kiểm sau đó phải có khách thực sự mới.')
);
