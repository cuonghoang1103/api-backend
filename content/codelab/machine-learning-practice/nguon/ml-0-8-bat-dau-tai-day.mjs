import { modun, doc, viet, de } from './_ml.mjs';

export default modun('ml-0-8-bat-dau-tai-day',
  doc('A rule learned from the car park|Luật học được từ bãi đỗ xe',
    'A car park marks which drivers needed help at the exit. A guard once chose 60 minutes as the cut-off. The machine instead tries each stay in the examples and keeps the cut-off with the fewest mistakes.|Bãi đỗ xe ghi lại lượt nào cần người ra hỗ trợ ở cổng. Bác bảo vệ từng chọn mốc 60 phút theo kinh nghiệm. Máy thì thử từng thời gian đỗ trong ví dụ rồi giữ mốc sai ít nhất.',
    `examples = [(20, 0), (35, 0), (50, 1), (70, 1), (90, 1)]
def mistakes(cut):
    return sum((minutes >= cut) != bool(helped) for minutes, helped in examples)`,
    ['mistakes(60)','mistakes(50)','min([20, 35, 50, 70, 90], key=mistakes)'],['1','0','50'],
    [['A 50-minute stay needed help too.|Lượt đỗ 50 phút cũng cần hỗ trợ.',0,'0'],['Return the cut-off, not its mistake count.|Biểu thức cuối trả mốc phút, không trả số lỗi.',2,'0']],
    'Check each pair against the cut-off.|Bạn so từng cặp với mốc đang xét.',
    'The guard’s rule makes one mistake and the learned cut-off makes none. Five familiar stays cannot prove the new cut-off. The car park should try it on next week’s stays before changing the gate.|Luật của bác bảo vệ sai 1 lượt, mốc máy học được không sai lượt nào. Năm lượt đã biết chưa đủ chứng minh mốc mới tốt hơn. Bãi xe nên thử trên các lượt tuần sau rồi mới chỉnh cổng.'),
  viet('A perfect memory|Trí nhớ hoàn hảo',
    'A football pitch wants to predict which evening bookings end with the lights left on. A colleague proudly shows a perfect score, but the program only remembers bookings it has already seen.|Sân bóng muốn đoán lượt thuê tối nào quên tắt đèn. Một đồng nghiệp khoe điểm tuyệt đối, nhưng chương trình chỉ nhớ lại những lượt nó đã thấy.',
    `train and test are lists of (features, label). features is a tuple, label is 0 or 1, and no features tuple appears twice in train.
To predict, look up the exact features in train and return that label. For unseen features, return the more common label in train, or 0 when both labels are equally common.
Return (accuracy on train, accuracy on test) as two floats. Accuracy is correct predictions divided by rows. If either list is empty, return None.|train và test là danh sách các cặp (features, label). features là một tuple, label là 0 hoặc 1, trong train không có features nào lặp lại.
Khi đoán, bạn tra đúng features đó trong train rồi trả nhãn đã nhớ. Gặp features chưa thấy thì trả nhãn nhiều hơn trong train, hai nhãn bằng nhau thì trả 0.
Trả tuple (tỷ lệ đúng trên train, tỷ lệ đúng trên test) gồm 2 float. Tỷ lệ đúng bằng số dòng đoán đúng chia số dòng. Một trong hai danh sách rỗng thì trả None.`,
    'memory_test(train, test)', `if not train or not test:
    return None
memory = dict(train)
ones = sum(label for _, label in train)
usual = 1 if 2*ones > len(train) else 0
def accuracy(rows):
    return sum(memory.get(x, usual) == y for x, y in rows)/len(rows)
return accuracy(train), accuracy(test)`,
    [["[((6,1),0),((7,2),1),((8,1),1)], [((7,2),1),((9,1),0),((9,2),1),((5,5),0)]",'(1.0, 0.5)'],["[((1,),0),((2,),1)], [((3,),0),((4,),0),((5,),1)]",'(1.0, 0.6666666666666666)'],["[((1,),1)], [((1,),0)]",'(1.0, 0.0)'],["[((1,),0),((2,),0),((3,),1)], [((9,),1),((3,),1)]",'(1.0, 0.5)'],['[], [((1,),0)]','None'],['[((1,),0)], []','None']],
    [['The second score must use new bookings.|Điểm thứ hai phải tính trên lượt mới.','accuracy(test)','accuracy(train)'],['Use the usual label for unseen bookings.|Lượt chưa thấy phải lấy nhãn phổ biến.','memory.get(x, usual)','memory.get(x, 0)']],
    `if not (train and test):
    return None
labels = [y for _, y in train]
default = int(labels.count(1) > labels.count(0))
def guess(x):
    for seen, y in train:
        if seen == x:
            return y
    return default
scores = []
for rows in (train, test):
    right = [guess(x) == y for x, y in rows]
    scores.append(right.count(True)/len(right))
return tuple(scores)`,
    'Decide the usual label once, from train only.|Bạn chọn nhãn phổ biến một lần, chỉ từ train.',
    'The program scores 1.0 on familiar bookings and 0.5 on new ones. That gap means it memorised instead of learning a pattern. Nobody should ship it on the first score. Keep unseen bookings aside and compare with always guessing the usual label.|Chương trình đạt 1,0 trên lượt đã thấy nhưng chỉ 0,5 trên lượt mới. Khoảng cách đó cho biết nó học thuộc chứ chưa tìm ra quy luật. Sân bóng không nên dùng vì điểm đầu tiên. Bạn cần giữ riêng các lượt chưa thấy và so với cách luôn đoán nhãn phổ biến.',de)
);
