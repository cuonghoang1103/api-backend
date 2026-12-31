import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow door reads handwritten codes made up of the digits 0 and 1 and keeps mistaking ones for zeros. We’ll shrink the problem to 2 strokes on a card, build a network that can ask about each stroke and trace a wrong prediction back to individual weights.", "Cửa phòng LabFlow nhận mã viết tay chỉ gồm chữ số 0 và 1, nhưng máy đọc nhầm số 1 thành số 0. Ta thu nhỏ vấn đề tới 2 nét trên tấm thẻ, dựng một mạng biết hỏi từng nét rồi kiểm xem lỗi của máy đi ngược về từng trọng số thế nào."],
  noiDung: [
    h("One question per stroke",
      "Mỗi nét trả lời một câu hỏi"),
    p("For a calculation we can do by hand, we’ll draw digits on a grid two rows high and three columns wide. 0 has two outside strokes and 1 has a central stroke. A filled square counts as 1. We’ll also include cards with missing ink to see whether the model can cope with incomplete shapes.",
      "Để dễ tính tay, ta tự vẽ chữ số trên lưới hai hàng 3 cột. Số 0 có 2 nét ngoài, số 1 có nét giữa, còn mỗi ô tô kín mang giá trị 1. Thêm vài thẻ thiếu nét để xem máy có nhận được chữ khi mực nhạt đi không."),
    bang([["Digit", "Chữ"], ["Top row", "Hàng trên"], ["Bottom row", "Hàng dưới"]],
      ["0", "<strong>1 0 1</strong>", "1 0 1"],
      ["1", "<strong>0 1 0</strong>", "0 1 0"],
      ["0", "1 0 1", "0 0 1"],
      ["1", "0 1 0", "0 0 0"]),
    p("Read each card from left to right across the top and then across the bottom to make six numbers. Put two readers in the middle. One counts outer marks on the top row, the other looks for the central mark. They’re hidden neurons because we supervise only the final answer and never grade those intermediate readings separately.",
      "Mỗi thẻ thành một hàng 6 số đọc từ trái sang phải, hết hàng trên mới xuống hàng dưới. Ta đặt hai người đọc ở giữa, một người đếm nét ngoài hàng trên, người kia đếm nét giữa. Họ là 2 nơ-ron ẩn, nghĩa là ta chỉ cho máy đáp án cuối chứ không chấm riêng từng người."),
    p("On the card marked 0, the first reader counts two outer strokes and the second finds no middle stroke. Subtracting 0.5 from each count gives 1.5 and −0.5. Follow the bend below to see why only the positive score reaches the decision maker.",
      "Trên thẻ số 0, người đầu đếm được 2 nét ngoài còn người sau chẳng thấy nét giữa nào. Nếu mỗi người trừ 0,5 điểm trước khi báo, ta có 1,5 và −0,5. Nhìn đường gấp khúc bên dưới, bạn sẽ thấy chỉ điểm dương đi tiếp tới người quyết định."),
    hinh({x:[-2,2],y:[-.5,2.5],truc:["Raw score","Điểm thô","Reported","Điểm báo"],ve:[{ham:z=>Math.max(z,0)},{diem:[[-.5,0],[1.5,1.5]],mau:"cam"}]},
      "One reader speaks while the other stays silent.",
      "1 nét có tiếng nói, nét kia im lặng."),
    p("Why stop the negative score? If both layers merely multiplied and added, we could collapse them into a single weighted sum. The bend lets the effect of one stroke depend on which other strokes are present. That gives the network room to learn more complicated rules when the task calls for them.",
      "Vì sao phải chặn? Nếu chỉ cộng và nhân qua cả hai tầng thì ta có thể gộp tất cả thành một phép cộng có trọng số. Chỗ gấp cho phép cùng 1 nét tác động khác nhau tuỳ những nét còn lại, nhờ vậy mạng có thể học quy tắc phức tạp hơn khi cần."),
    h("The forward pass from image to error",
      "Đi xuôi từ ảnh tới lỗi"),
    p("Subtract the first report from the second and our 0 gets a score of negative 1.5. We want positive scores for ones, so the sigmoid turns this score into about a 0.182 chance of reading a 1. Since the label is 0, the model assigns the correct answer about 0.818 probability.",
      "Lấy điểm người thứ hai trừ điểm người thứ nhất thì thẻ số 0 nhận −1,5. Ta muốn số 1 có điểm dương, nên dùng sigmoid để biến điểm này thành xác suất đọc ra 1, khoảng 0,182. Với nhãn 0 thì phần xác suất dành cho đáp án đúng là 0,818."),
    p("Let X hold the cards, W hold six rows of weights for two readers, and b supply their two offsets. Z = XW + b multiplies each card by each weight column and adds the offsets. H = max(0,Z) takes the larger of 0 and each entry of Z. This operation is called ReLU.",
      "Gọi X là bảng thẻ, W là bảng trọng số 6 hàng 2 cột, b là 2 mức nền. Dòng Z = XW + b lấy từng thẻ nhân từng cột trọng số rồi cộng mức nền. Dòng H = max(0,Z) giữ số lớn hơn giữa 0 và từng ô của Z, phép này gọi là ReLU."),
    p("The last layer has a weight vector v containing minus 1 and 1, plus an initial offset c of 0. The score s = Hv + c combines both reports with these weights and adds the offset. Given sigmoid probability p and label y, the mean loss L averages the negative natural logarithm of the probability assigned to the correct answer across the batch.",
      "Tầng cuối có cột trọng số v gồm −1 và 1, mức nền c ban đầu bằng 0. Điểm s = Hv + c là tổng hai báo cáo sau khi nhân trọng số và cộng nền. Với xác suất p từ sigmoid và nhãn y, loss trung bình L lấy log tự nhiên xác suất dành cho đáp án đúng, đổi dấu rồi lấy trung bình cả lô."),
    p("Our card costs about 0.201 after taking the negative log of 0.818. Give that same score to a card labeled one and the penalty rises to about 1.701. Look for the point where the two curves meet to see when either label would cost the same.",
      "Trên thẻ vừa tính, lấy âm log của 0,818 được khoảng 0,201. Nếu cùng điểm ấy lại rơi vào thẻ nhãn 1, mức phạt lên khoảng 1,701. Nhìn nơi hai đường gặp nhau để thấy lúc nào máy chịu cùng mức phạt cho cả hai nhãn."),
    hinh({x:[-3,3],y:[0,3.3],truc:["Score","Điểm","Loss","Mức phạt"],ve:[{ham:s=>Math.log1p(Math.exp(s)),chu:"y = 0",nhanO:.82},{ham:s=>Math.log1p(Math.exp(-s)),mau:"cam",chu:"y = 1",nhanO:.18},{diem:[[0,Math.log(2)]],mau:"tim"}]},
      "Both labels cost the same at a score of 0.",
      "Hai nhãn chịu cùng mức phạt khi điểm bằng 0."),
    p("At the crossing, the model splits its probability evenly between the digits. Now we need to decide whether to correct both readers or only the one who contributed to this prediction. Backpropagation traces the computation from its result back to its inputs to answer that question.",
      "Ở giao điểm, máy chia đôi xác suất nên chưa nghiêng về chữ nào. Ta cần biết phải sửa cả hai người đọc hay chỉ người đã góp tiếng vào lần đoán này. Đó là việc của lan truyền ngược, tức lần theo từng phép tính từ kết quả về nguồn."),
    h("How much of the error reaches each reader?",
      "Ai chịu bao nhiêu phần lỗi?"),
    p("On the card marked 0, the final score has slope 0.182 − 0 = 0.182. The first output weight multiplies a report of 1.5, so its slope is 0.182 × 1.5, about 0.274. The other reader reports 0, leaving the second weight with slope 0.",
      "Với thẻ số 0, độ dốc theo điểm cuối là 0,182 − 0 = 0,182. Vì trọng số của người đầu nhân với báo cáo 1,5 nên độ dốc theo trọng số ấy là 0,182 × 1,5, xấp xỉ 0,274. Người sau báo 0, vì vậy trọng số thứ hai có độ dốc bằng 0."),
    p("Going back another step, multiply 0.182 by the output weights −1 and 1. The first reader sits on a segment of slope 1 and keeps −0.182. The second sits on the flat segment and receives 0. Both outer pixels are lit, so each connection from them to the first reader gets the full −0.182.",
      "Đi ngược thêm 1 chặng, ta nhân 0,182 với từng trọng số cuối là −1 và 1. Người đầu ở đoạn có độ dốc 1 nên giữ −0,182, còn người sau ở đoạn phẳng nên nhận 0. Vì hai ô ngoài đều sáng, mỗi trọng số nối chúng tới người đầu nhận đủ −0,182."),
    p("For n cards let d = (p−y)/n hold the final slopes divided by batch size. The gradient for v is Hᵀd, which sums each report times its corresponding slope. For c we simply sum d because every card receives the same offset.",
      "Với n thẻ, đặt d = (p−y)/n là cột độ dốc cuối đã chia số thẻ. Gradient của v là Hᵀd, tức cộng từng báo cáo nhân độ dốc tương ứng. Gradient của c chỉ cần cộng d vì mỗi thẻ nhận cùng một mức nền."),
    p("The table D = (dvᵀ) ⊙ (Z &gt; 0) shares the slope among readers and multiplies each entry by 1 for positive scores and 0 for negative scores. The symbol ⊙ means entrywise multiplication. We choose 0 at the corner. The gradient of W is XᵀD, and the gradient of b is the sum down each column of D.",
      "Bảng D = (dvᵀ) ⊙ (Z &gt; 0) chia độ dốc về từng người rồi nhân từng ô với 1 nếu điểm dương, 0 nếu điểm âm. Ký hiệu ⊙ chỉ phép nhân từng ô, tại góc gấp ta chọn 0. Gradient của W là XᵀD, còn gradient của b là tổng từng cột D."),
    h("Checking before training",
      "Kiểm trước khi học"),
    chay(`import numpy as np

X = np.array([[1,0,1,1,0,1], [0,1,0,0,1,0],
              [1,0,1,0,0,1], [0,1,0,0,0,0]], dtype=float)
y = np.array([0, 1, 0, 1])
W = np.array([[1.,0], [0,1], [1,0], [0,0], [0,0], [0,0]])
b = np.array([-.5, -.5])
v = np.array([-1., 1.])
c = np.zeros(1)
params = [W, b, v, c]

def run():
    Z = X @ W + b
    H = np.maximum(Z, 0)
    s = H @ v + c
    loss = np.mean(np.logaddexp(0, s) - y*s)
    p = np.exp(-np.logaddexp(0, -s))
    d = (p - y) / len(y)
    D = d[:, None] * v * (Z > 0)
    return loss, p, [X.T @ D, D.sum(axis=0), H.T @ d, d.sum(keepdims=True)]

loss, p, grads = run()
print(round(float(loss), 6), p.round(4))
errors = []
for a, grad in zip(params, grads):
    for i in np.ndindex(a.shape):
        old = a[i]
        a[i] = old + 1e-5
        up = run()[0]
        a[i] = old - 1e-5
        down = run()[0]
        a[i] = old
        errors.append(abs((up-down)/2e-5 - grad[i]))
print(f"max error {max(errors):.2e}")
for _ in range(100):
    for a, grad in zip(params, run()[2]):
        a -= 0.1 * grad
loss, p, _ = run()
print(round(float(loss), 6), p.round(4))`,
      `0.337745 [0.1824 0.6225 0.1824 0.6225]
max error 3.69e-12
0.022007 [0.0129 0.9782 0.0164 0.9642]`, "python"),
    p("The four cards follow our table. The bottom three rows of W initially ignore the lower half of each picture. The run function computes scores and uses logaddexp to avoid taking the log of a rounded 0. When y is 1, subtracting s from the log of 1 plus exp(s) gives exactly the positive label’s penalty. The p line turns scores into probabilities and d divides the errors by the four cards. At the door we can stop at p because the remaining calculations require the true labels.",
      "4 hàng đầu đúng theo bảng, ba hàng cuối của W ban đầu bỏ qua hàng dưới của ảnh. Hàm run tính điểm và loss bằng logaddexp để tránh lấy log của số đã làm tròn về 0. Khi y bằng 1, trừ s khỏi log của 1 cộng mũ s cho đúng mức phạt của nhãn 1. Dòng p đổi điểm thành xác suất, còn d lấy sai số chia cho 4 thẻ. Nếu chỉ cần đọc thẻ ở cửa thì ta dừng ở p, vì các bước tiếp theo cần biết nhãn thật."),
    p("In the calculation of D, the extra axis on d lets each card multiply both output weights. The returned list follows the same order as params. The check nudges one entry up and down by a hundred-thousandth, restores the original and divides the loss difference by twice that step.",
      "Dòng tính D thêm một trục cho d để mỗi thẻ nhân được với cả hai trọng số cuối. Danh sách trả về giữ gradient theo cùng thứ tự với params. Vòng kiểm nhích từng ô lên và xuống 10⁻⁵, khôi phục số cũ rồi chia chênh lệch loss cho hai lần bước nhích."),
    p("The final loop computes every gradient before changing any parameters. Loss falls from about 0.338 to 0.022 on these four training cards. We still need fresh cards to learn whether the reader generalizes. Checking every entry becomes expensive in a large network, so representative coordinates are often enough for debugging.",
      "Vòng cuối tính đủ gradient trước khi sửa bất kỳ ô nào. Loss giảm từ khoảng 0,338 xuống 0,022 trên 4 thẻ học, còn muốn biết máy đọc được chữ mới hay không thì phải thử thẻ khác. Với mạng lớn, phép kiểm từng ô tốn nhiều lượt chạy nên ta thường chọn vài ô đại diện."),
    loi("Four correct predictions can make it look as though the model understands the digits. Cover the top row and both initial readers go silent even though a person can still identify the lower strokes. For real handwriting, keep examples from unseen writers for evaluation.",
      "Thấy máy đoán đúng cả 4 thẻ, ta dễ kết luận đã học được chữ số. Thử che hàng trên đi thì hai người đọc ban đầu đều im, dù người nhìn vẫn nhận ra nét dưới. Với ảnh thật, cần giữ riêng cả nét chữ của người chưa xuất hiện trong tập học."),
  ],
  may: true, phut: 35,
  viec: [
    ["Try two fresh cards with only the bottom row present, one with outside strokes and one with a middle stroke. Compare predictions before and after training and inspect the last three rows of W.", "Chạy lại với 2 thẻ mới chỉ còn hàng dưới, một thẻ có 2 nét ngoài và 1 thẻ có nét giữa. So dự báo trước và sau học rồi xem ba hàng cuối của W thay đổi ra sao."],
    ["Deliberately remove the gate in D and repeat the check. Find one incorrect derivative and explain it with the first graph.", "Cố ý bỏ phép chặn trong dòng D rồi chạy lại phần kiểm. Tìm một ô mà đạo hàm sai và giải thích bằng hình đầu tiên."],
  ],
  giai: [
    p("Initially both cards give probability 0.5 because the bottom row has weights set to 0 and both offsets are negative. During learning those lower marks contribute to the gradients. For new cards substitute a new table only in the forward computation and keep the training parameters fixed. After 100 steps the probabilities are about 0.488 and 0.736, so the first card is still almost undecided.",
      "Trước học, cả hai thẻ cho xác suất 0,5 vì hàng dưới có trọng số 0 và 2 mức nền đều âm. Sau học, các nét dưới đã góp vào gradient nên trọng số thay đổi. Để dự báo thẻ mới, thay X bằng bảng mới ở riêng phép tính xuôi và giữ nguyên tham số đã học. Sau 100 bước, hai xác suất khoảng 0,488 và 0,736, nên máy vẫn gần như phân vân ở thẻ đầu."),
    p("On 0 cards the outer marks are present but the second reader is gated off. Removing the gate gives the connection from an outer mark to that reader a positive gradient even though a tiny perturbation leaves its score negative. The central difference gives 0 for that entry.",
      "Trên các thẻ số 0, nét ngoài có mặt nhưng người thứ hai bị chặn. Bỏ chặn khiến trọng số nối nét ngoài với người thứ hai nhận độ dốc dương dù thay đổi nhỏ ở đó vẫn giữ điểm âm. Sai phân trung tâm trả về 0 cho ô ấy."),
  ],
  tuKiem: [
    [["Why call this a two-layer network?", "Hai lớp đếm thế nào?"], ["We count the two learned weighted transformations. ReLU sits between them without its own weights.", "Ta đếm hai lần nhân trọng số có thể học. ReLU nằm giữa và không có trọng số riêng."]],
    [["What happens when a pixel is 0?", "Một ô ảnh bằng 0 ảnh hưởng gì?"], ["It contributes nothing to the gradients of its outgoing weights on that card. Other cards can still update them.", "Nó đóng góp 0 vào gradient của các dây nối từ ô ấy trên thẻ đó. Thẻ khác vẫn có thể làm các dây ấy đổi."]],
    [["Why restore the old value?", "Tại sao khôi phục số cũ?"], ["All measurements should refer to the same point. Leaving a perturbation in place changes the next check.", "Ta muốn mọi phép đo quanh cùng 1 điểm. Để lại số đã nhích sẽ đổi bài toán ở lần kiểm kế."]],
    [["Why is checking at a corner tricky?", "Vì sao kiểm ở góc gấp khó?"], ["The two sides have different slopes. A difference across the corner can disagree with the convention used there.", "Hai phía có độ dốc khác nhau. Sai phân qua cả hai phía có thể khác quy ước tại góc."]],
  ],
  phongVan: [
    [["Where would you start debugging backprop?", "Em tìm lỗi backprop ở đâu trước?"], ["“I’d freeze the weights on one card and compare each slope with a central difference. If the output layer checks out and the first layer fails, I’d inspect the ReLU gate and the transposes.”", "“Em chọn 1 thẻ, giữ nguyên trọng số và so từng độ dốc với sai phân trung tâm. Nếu tầng cuối đúng mà tầng đầu sai, em xem lại phép truyền qua ReLU và hướng chuyển vị.”"]],
    [["Why might a neuron stop learning?", "Vì sao một nơ-ron có thể ngừng học?"], ["“If its score stays negative on every card, the gradient through ReLU is always 0. I’d inspect the score distribution before changing initialization or activation.”", "“Nếu điểm của nó âm trên mọi thẻ thì độ dốc qua ReLU luôn bằng 0. Em sẽ xem phân bố điểm trước khi đổi cách khởi tạo hay hàm kích hoạt.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-10-4-attention-toan", "10.4 — Attention as matrix math: QKᵀ, scaling by √d and softmax", "10.4 — Attention dưới góc nhìn toán: QKᵀ, chia √d và softmax"),
  lien: [
    link("math-for-ml", "math-ml-6-4-backprop-tay", "6.4 — Backpropagation by hand for a tiny network", "6.4 — Backpropagation bằng tay cho một mạng tí hon"),
    link("deep-learning", "dl-1-2-autograd-co-che", "1.2 — How autograd tracks operations", "1.2 — Autograd theo dõi phép toán thế nào"),
    link("deep-learning", "dl-2-3-loss-function", "2.3 — Loss functions", "2.3 — Hàm mất mát"),
  ],
});
