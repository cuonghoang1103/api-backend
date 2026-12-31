import { modun, doc, viet, sk, tron } from './_ml.mjs';

export default modun('ml-7-5-naive-bayes',
  doc('A word on a crate|Chữ trên thùng hàng',
    'A warehouse predicts whether a note asks for cold storage. Two of five notes do. The cold notes contain four words, three of them ice, while other notes contain eight words and no ice. The vocabulary has two words. Add one to each word count.|Kho dự đoán ghi chú có yêu cầu giữ lạnh không. Trong 5 phiếu có 2 phiếu yêu cầu. Nhóm lạnh có 4 từ, trong đó 3 từ ice, nhóm còn lại có 8 từ và chưa gặp ice. Từ điển có 2 từ. Bạn cộng 1 vào số đếm từng từ.',
    `prior = 2/5
cold = (3+1)/(4+2)
other = (0+1)/(8+2)`,
    ['prior','round(cold,3)','other'],['0.4','0.667','0.1'],
    [['Count notes for the prior.|Bạn đếm phiếu để tính tỷ lệ ban đầu.',0,'0.333'],['Smooth unseen words too.|Bạn làm mượt cả từ chưa gặp.',2,'0.0']],
    'Add the vocabulary size to each word total.|Bạn cộng kích thước từ điển vào từng tổng số từ.',
    'The unseen word still gets probability 0.1 in the other group. The warehouse needs more notes before automating storage. Check how often short notes omit the key word.|Từ chưa gặp vẫn có xác suất 0,1 ở nhóm còn lại. Kho cần thêm phiếu trước khi tự động phân luồng. Đội nên kiểm xem ghi chú ngắn thường bỏ từ quan trọng đến mức nào.'),
  viet('Repeated words|Từ lặp trong tin nhắn',
    'A bicycle club sorts messages about rides and repairs. It counts words under the assumption that draws are independent within each class.|Câu lạc bộ xe đạp chia tin nhắn theo chủ đề đi chơi và sửa xe. Đội đếm từ với giả định mỗi lần gặp từ độc lập với các lần khác khi đã biết lớp.',
    'Counts is a pair of equal-length lists of nonnegative word counts for classes 0 and 1, in vocabulary order. Docs gives positive document counts for both classes. Query lists counts in the same order. Return the float probability of class 1, or None if the vocabulary is empty. For each class start with log of its document fraction. Add query count times log((word count+1)/(total words+vocabulary size)) for each word. Subtract the larger log score from both, exponentiate and divide the second value by their sum. An all-zero query gives the prior.|counts gồm 2 danh sách số đếm từ nguyên không âm, cùng độ dài, theo thứ tự từ điển cho lớp 0 và 1. docs cho số văn bản dương của mỗi lớp. query liệt kê số đếm cùng thứ tự. Trả xác suất lớp 1 kiểu float, từ điển rỗng trả None. Mỗi lớp bắt đầu bằng log tự nhiên của tỷ lệ văn bản lớp đó. Với từng từ, cộng số lần trong query nhân log((số đếm từ+1)/(tổng số từ+kích thước từ điển)). Trừ điểm log lớn hơn khỏi cả hai điểm rồi lấy hàm mũ và chia giá trị thứ 2 cho tổng. query toàn 0 cho tỷ lệ ban đầu.',
    'posterior(counts, docs, query)', `from math import log, exp
if not query:
    return None
scores = []
for row,n in zip(counts,docs):
    total = sum(row)+len(row)
    scores.append(log(n/sum(docs))+sum(q*log((c+1)/total) for c,q in zip(row,query)))
weights = [exp(s-max(scores)) for s in scores]
return round(weights[1]/sum(weights),3)`,
    [['[[3,0],[0,3]], [1,1], [0,2]','0.941'],['[[3,0],[0,3]], [3,1], [0,0]','0.25'],['[[1,0],[1,2]], [1,1], [1,0]','0.375'],['[[3,0],[0,3]], [1,1], [0,1000]','1.0'],['[[],[]], [1,1], []','None']],
    [['Each repetition contributes evidence.|Bạn tính từng lần lặp.','q*log','int(q>0)*log'],['Use document counts for the prior.|Bạn dùng số văn bản cho xác suất ban đầu.','log(n/sum(docs))','log(0.5)']],
    `from math import exp,log
if len(query)==0:
    return None
def score(i):
    row = counts[i]
    return log(docs[i])+sum(q*(log(c+1)-log(sum(row)+len(query))) for c,q in zip(row,query))
delta = score(1)-score(0)
if delta>=0:
    return round(1/(1+exp(-delta)),3)
return round(exp(delta)/(1+exp(delta)),3)`,
    'Use the same shift on both log scores.|Bạn trừ cùng một mốc khỏi hai điểm log.',
    'The second word multiplies the odds by 4 twice, giving 16/17. The club should test real messages before routing them. Repeated words can make the model too confident.|Từ thứ 2 làm tỷ số chênh tăng gấp 4 qua mỗi lần gặp, cho xác suất 16/17. Câu lạc bộ cần kiểm tin thật trước khi phân luồng. Việc lặp từ có thể khiến máy quá tự tin.',tron),
  viet('Counts and measurements|Số đếm và số đo',
    'A sorting station has two feeds. One counts marks on labels and the other records a continuous vibration reading. A developer used the same likelihood model for both.|Trạm phân loại nhận hai luồng dữ liệu. Một luồng đếm dấu trên nhãn, luồng kia đo độ rung liên tục. Người viết chương trình đã dùng cùng một mô hình xác suất cho cả hai.',
    'Train lists (two nonnegative integer counts a,b, vibration v in mm/s, binary label). Both labels have at least two distinct vibration readings unless train is empty. Query is (a,b,v). Fit MultinomialNB(alpha=1.0) on the two count columns and GaussianNB on the one vibration column. Return (count model probability of class 1 as float, vibration model label as int). Empty train or query gives None.|train gồm bộ hai số đếm nguyên không âm a, b, độ rung v theo mm/s và nhãn 0 hoặc 1. Nếu có dữ liệu, mỗi lớp có ít nhất 2 mức rung khác nhau. query là bộ a, b, v. Bạn học MultinomialNB(alpha=1.0) trên 2 cột đếm và GaussianNB trên cột rung. Trả cặp xác suất lớp 1 của mô hình đếm kiểu float và nhãn của mô hình rung kiểu int. train hoặc query rỗng trả None.',
    'feeds(train, query)', `from sklearn.naive_bayes import MultinomialNB, GaussianNB
if not train or not query:
    return None
y = [r[3] for r in train]
m = MultinomialNB(alpha=1.0).fit([r[:2] for r in train],y)
g = GaussianNB().fit([[r[2]] for r in train],y)
p = m.predict_proba([query[:2]])[0,1]
return round(float(p),3), int(g.predict([[query[2]]])[0])`,
    [['[(2,0,1,0),(1,0,3,0),(0,2,7,1),(0,1,9,1)], (0,2,2)','(0.941, 0)'],['[(2,0,1,0),(1,0,3,0),(0,2,7,1),(0,1,9,1)], (1,0,8)','(0.2, 1)'],['[(2,0,1,0),(1,0,3,0),(0,2,7,1),(0,1,9,1)], (1,1,8)','(0.5, 1)'],['[], ()','None']],
    [['Keep the repeated counts.|Bạn giữ số lần xuất hiện.','[query[:2]]','[[int(x>0) for x in query[:2]]]'],['Use the continuous reading for GaussianNB.|Bạn dùng số đo liên tục cho GaussianNB.','[[query[2]]]','[[query[0]]]']],
    `from sklearn.naive_bayes import GaussianNB, MultinomialNB
if not (train and query):
    return None
a,b,v,y = zip(*train)
count = MultinomialNB().fit(list(zip(a,b)),y)
vibration = GaussianNB().fit(list(zip(v)),y)
score = count.predict_proba([list(query[:2])]).tolist()[0][-1]
label = vibration.predict([[query[-1]]]).tolist()[0]
return round(score,3),label`,
    'Separate the count columns from the continuous column before fitting.|Bạn tách cột đếm khỏi cột liên tục trước khi học.',
    'The two marks favour class 1 and the vibration favours class 0. The station should investigate disagreements before automating decisions. Check whether vibration is roughly bell-shaped within each class.|Hai dấu nghiêng về lớp 1 còn độ rung nghiêng về lớp 0. Trạm nên xem các ca bất đồng trước khi tự động phân loại. Đội cần kiểm xem độ rung trong từng lớp có gần dạng chuông không.',{...sk,...tron})
);
