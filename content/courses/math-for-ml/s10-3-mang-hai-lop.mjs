import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow door reads handwritten room codes and keeps mistaking ones for zeros. We’ll shrink the problem to two strokes on a card, build a network that can ask about each stroke and trace a wrong prediction back to individual weights.", "Cửa phòng LabFlow nhận mã viết tay gồm hai chữ số, nhưng máy đọc nhầm số một thành số không. Ta thu nhỏ vấn đề tới hai nét trên tấm thẻ, dựng một mạng biết hỏi từng nét rồi kiểm xem lỗi của máy đi ngược về từng trọng số thế nào."],
  noiDung: [
    h("One question per stroke",
      "Mỗi nét trả lời một câu hỏi"),
    p("For a calculation we can do by hand, we’ll draw digits on a grid two rows high and three columns wide. Zero has two outside strokes and one has a central stroke. A filled square counts as one. We’ll also include cards with missing ink to see whether the model can cope with incomplete shapes.",
      "Để dễ tính tay, ta tự vẽ chữ số trên lưới hai hàng ba cột. Số không có hai nét ngoài, số một có nét giữa, còn mỗi ô tô kín mang giá trị một. Thêm vài thẻ thiếu nét để xem máy có nhận được chữ khi mực nhạt đi không."),
    bang([["Digit", "Chữ"], ["Top row", "Hàng trên"], ["Bottom row", "Hàng dưới"]],
      ["0", "<strong>1 0 1</strong>", "1 0 1"],
      ["1", "<strong>0 1 0</strong>", "0 1 0"],
      ["0", "1 0 1", "0 0 1"],
      ["1", "0 1 0", "0 0 0"]),
    p("Read each card from left to right across the top and then across the bottom to make six numbers. Put two readers in the middle. One counts outer marks on the top row, the other looks for the central mark. They’re hidden neurons because we supervise only the final answer and never grade those intermediate readings separately.",
      "Mỗi thẻ thành một hàng sáu số đọc từ trái sang phải, hết hàng trên mới xuống hàng dưới. Ta đặt hai người đọc ở giữa, một người đếm nét ngoài hàng trên, người kia đếm nét giữa. Họ là hai nơ-ron ẩn, nghĩa là ta chỉ cho máy đáp án cuối chứ không chấm riêng từng người."),
    p("On a zero the first reader counts two and the second counts nothing. Suppose each subtracts half a point before reporting. That leaves one and a half and negative one half. Follow the bend in the graph where the negative score gets stopped before it can reach the final decision.",
      "Trên thẻ số không, người đầu đếm được hai, người sau đếm được không. Nếu mỗi người trừ nửa điểm mới báo kết quả, ta có một rưỡi và âm nửa. Nhìn đường gấp khúc dưới đây, nơi điểm âm bị chặn lại trước khi truyền sang người quyết định."),
    hinh({x:[-2,2],y:[-.5,2.5],truc:["Raw score","Điểm thô","Reported","Điểm báo"],ve:[{ham:z=>Math.max(z,0)},{diem:[[-.5,0],[1.5,1.5]],mau:"cam"}]},
      "One reader speaks while the other stays silent.",
      "Một nét có tiếng nói, nét kia im lặng."),
    p("Why stop the negative score? If both layers merely multiplied and added, we could collapse them into a single weighted sum. The bend lets the effect of one stroke depend on which other strokes are present. That gives the network room to learn more complicated rules when the task calls for them.",
      "Vì sao phải chặn? Nếu chỉ cộng và nhân qua cả hai tầng thì ta có thể gộp tất cả thành một phép cộng có trọng số. Chỗ gấp cho phép cùng một nét tác động khác nhau tuỳ những nét còn lại, nhờ vậy mạng có thể học quy tắc phức tạp hơn khi cần."),
    h("The forward pass from image to error",
      "Đi xuôi từ ảnh tới lỗi"),
    p("Subtract the first report from the second and our zero gets a score of negative 1.5. We want positive scores for ones, so the sigmoid turns this score into about a 0.182 chance of reading a one. Since the label is zero, the model assigns the correct answer about 0.818 probability.",
      "Lấy điểm người thứ hai trừ điểm người thứ nhất thì thẻ số không nhận âm 1,5. Ta muốn số một có điểm dương, nên dùng sigmoid để biến điểm này thành xác suất đọc ra một, khoảng 0,182. Với nhãn không thì phần xác suất dành cho đáp án đúng là 0,818."),
    p("Let X hold the cards, W hold six rows of weights for two readers, and b supply their two offsets. Z = XW + b multiplies each card by each weight column and adds the offsets. H = max(0,Z) takes the larger of zero and each entry of Z. This operation is called ReLU.",
      "Gọi X là bảng thẻ, W là bảng trọng số sáu hàng hai cột, b là hai mức nền. Dòng Z = XW + b lấy từng thẻ nhân từng cột trọng số rồi cộng mức nền. Dòng H = max(0,Z) giữ số lớn hơn giữa không và từng ô của Z, phép này gọi là ReLU."),
    p("The last layer has a weight vector v containing minus one and one, plus an initial offset c of zero. The score s = Hv + c combines both reports with these weights and adds the offset. Given sigmoid probability p and label y, the mean loss L averages the negative natural logarithm of the probability assigned to the correct answer across the batch.",
      "Tầng cuối có cột trọng số v gồm âm một và một, mức nền c ban đầu bằng không. Điểm s = Hv + c là tổng hai báo cáo sau khi nhân trọng số và cộng nền. Với xác suất p từ sigmoid và nhãn y, loss trung bình L lấy log tự nhiên xác suất dành cho đáp án đúng, đổi dấu rồi lấy trung bình cả lô."),
    p("Our card costs about 0.201 after taking the negative log of 0.818. Give that same score to a card labeled one and the penalty rises to about 1.701. Look for the point where the two curves meet to see when either label would cost the same.",
      "Trên thẻ vừa tính, lấy âm log của 0,818 được khoảng 0,201. Nếu cùng điểm ấy lại rơi vào thẻ nhãn một, mức phạt lên khoảng 1,701. Nhìn nơi hai đường gặp nhau để thấy lúc nào máy chịu cùng mức phạt cho cả hai nhãn."),
    hinh({x:[-3,3],y:[0,3.3],truc:["Score","Điểm","Loss","Mức phạt"],ve:[{ham:s=>Math.log1p(Math.exp(s)),chu:"y = 0",nhanO:.82},{ham:s=>Math.log1p(Math.exp(-s)),mau:"cam",chu:"y = 1",nhanO:.18},{diem:[[0,Math.log(2)]],mau:"tim"}]},
      "Both labels cost the same at zero score.",
      "Hai nhãn chịu cùng mức phạt khi điểm bằng không."),
    p("At the crossing, the model splits its probability evenly between the digits. Now we need to decide whether to correct both readers or only the one who contributed to this prediction. Backpropagation traces the computation from its result back to its inputs to answer that question.",
      "Ở giao điểm, máy chia đôi xác suất nên chưa nghiêng về chữ nào. Ta cần biết phải sửa cả hai người đọc hay chỉ người đã góp tiếng vào lần đoán này. Đó là việc của lan truyền ngược, tức lần theo từng phép tính từ kết quả về nguồn."),
    h("How much of the error reaches each reader?",
      "Ai chịu bao nhiêu phần lỗi?"),
    p("For one card the slope at the final score is prediction minus label, about 0.182. The first output weight multiplies a report of 1.5, so its slope is about 0.274. The second report is zero, leaving the second output weight with zero slope.",
      "Với một thẻ, độ dốc theo điểm cuối là dự báo trừ nhãn, khoảng 0,182. Trọng số cuối của người đầu nhân với báo cáo 1,5 nên độ dốc theo trọng số ấy khoảng 0,274. Người sau báo không nên trọng số thứ hai nhận độ dốc bằng không."),
    p("Going farther back, multiply 0.182 by minus one and one to distribute the slope to the two readers. The first is on the rising segment with slope one and keeps negative 0.182. The second is on the flat segment and gets zero. Both outer squares are filled, so each weight connecting them to the first reader receives negative 0.182.",
      "Khi quay về bên trong, ta nhân 0,182 với âm một và một để chia độ dốc về hai người. Người đầu đang ở đoạn dốc một nên giữ âm 0,182, người sau đang ở đoạn phẳng nên nhận không. Hai ô ngoài trên thẻ đều bằng một, vì vậy mỗi trọng số nối chúng tới người đầu nhận âm 0,182."),
    p("For n cards let d = (p−y)/n hold the final slopes divided by batch size. The gradient for v is Hᵀd, which sums each report times its corresponding slope. For c we simply sum d because every card receives the same offset.",
      "Với n thẻ, đặt d = (p−y)/n là cột độ dốc cuối đã chia số thẻ. Gradient của v là Hᵀd, tức cộng từng báo cáo nhân độ dốc tương ứng. Gradient của c chỉ cần cộng d vì mỗi thẻ nhận cùng một mức nền."),
    p("The table D = (dvᵀ) ⊙ (Z &gt; 0) shares the slope among readers and multiplies each entry by one for positive scores and zero for negative scores. The symbol ⊙ means entrywise multiplication. We choose zero at the corner. The gradient of W is XᵀD, and the gradient of b is the sum down each column of D.",
      "Bảng D = (dvᵀ) ⊙ (Z &gt; 0) chia độ dốc về từng người rồi nhân từng ô với một nếu điểm dương, không nếu điểm âm. Ký hiệu ⊙ chỉ phép nhân từng ô, tại góc gấp ta chọn không. Gradient của W là XᵀD, còn gradient của b là tổng từng cột D."),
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
    p("The four cards follow our table. The bottom three rows of W initially ignore the lower half of each picture. The run function computes scores and uses logaddexp to avoid taking the log of a rounded zero. When y is one, subtracting s from the log of one plus exp(s) gives exactly the positive label’s penalty.",
      "Bốn hàng đầu đúng theo bảng, ba hàng cuối của W ban đầu bỏ qua hàng dưới của ảnh. Hàm run tính điểm và loss bằng logaddexp để tránh lấy log của số đã làm tròn về không. Khi y bằng một, trừ s khỏi log của một cộng mũ s cho đúng mức phạt của nhãn một."),
    p("In the calculation of D, the extra axis on d lets each card multiply both output weights. The returned list follows the same order as params. The check nudges one entry up and down by a hundred-thousandth, restores the original and divides the loss difference by twice that step.",
      "Dòng tính D thêm một trục cho d để mỗi thẻ nhân được với cả hai trọng số cuối. Danh sách trả về giữ gradient theo cùng thứ tự với params. Vòng kiểm nhích từng ô lên và xuống một phần trăm nghìn, khôi phục số cũ rồi chia chênh lệch loss cho hai lần bước nhích."),
    p("The final loop computes every gradient before changing any parameters. Loss falls from about 0.338 to 0.022 on these four training cards. We still need fresh cards to learn whether the reader generalizes. Checking every entry becomes expensive in a large network, so representative coordinates are often enough for debugging.",
      "Vòng cuối tính đủ gradient trước khi sửa bất kỳ ô nào. Loss giảm từ khoảng 0,338 xuống 0,022 trên bốn thẻ học, còn muốn biết máy đọc được chữ mới hay không thì phải thử thẻ khác. Với mạng lớn, phép kiểm từng ô tốn nhiều lượt chạy nên ta thường chọn vài ô đại diện."),
    loi("Four correct predictions can make it look as though the model understands the digits. Cover the top row and both initial readers go silent even though a person can still identify the lower strokes. For real handwriting, keep examples from unseen writers for evaluation.",
      "Thấy máy đoán đúng cả bốn thẻ, ta dễ kết luận đã học được chữ số. Thử che hàng trên đi thì hai người đọc ban đầu đều im, dù người nhìn vẫn nhận ra nét dưới. Với ảnh thật, cần giữ riêng cả nét chữ của người chưa xuất hiện trong tập học."),
  ],
  may: true, phut: 35,
  viec: [
    ["Try two fresh cards with only the bottom row present, one with outside strokes and one with a middle stroke. Compare predictions before and after training and inspect the last three rows of W.", "Chạy lại với hai thẻ mới chỉ còn hàng dưới, một thẻ có hai nét ngoài và một thẻ có nét giữa. So dự báo trước và sau học rồi xem ba hàng cuối của W thay đổi ra sao."],
    ["Deliberately remove the gate in D and repeat the check. Find one incorrect derivative and explain it with the first graph.", "Cố ý bỏ phép chặn trong dòng D rồi chạy lại phần kiểm. Tìm một ô mà đạo hàm sai và giải thích bằng hình đầu tiên."],
  ],
  giai: [
    p("Initially both cards give probability 0.5 because the bottom row has zero weights and both offsets are negative. During learning those lower marks contribute to the gradients. For new cards substitute a new table only in the forward computation and keep the training parameters fixed.",
      "Trước học, cả hai thẻ cho xác suất 0,5 vì hàng dưới có trọng số không và hai mức nền đều âm. Sau học, các nét dưới đã góp vào gradient nên trọng số thay đổi. Để dự báo thẻ mới, thay X bằng bảng mới ở riêng phép tính xuôi và giữ nguyên tham số đã học."),
    p("On zero cards the outer marks are present but the second reader is gated off. Removing the gate gives the connection from an outer mark to that reader a positive gradient even though a tiny perturbation leaves its score negative. The central difference gives zero for that entry.",
      "Trên các thẻ số không, nét ngoài có mặt nhưng người thứ hai bị chặn. Bỏ chặn khiến trọng số nối nét ngoài với người thứ hai nhận độ dốc dương dù thay đổi nhỏ ở đó vẫn giữ điểm âm. Sai phân trung tâm trả về không cho ô ấy."),
  ],
  tuKiem: [
    [["Why call this a two-layer network?", "Hai lớp đếm thế nào?"], ["We count the two learned weighted transformations. ReLU sits between them without its own weights.", "Ta đếm hai lần nhân trọng số có thể học. ReLU nằm giữa và không có trọng số riêng."]],
    [["What happens when a pixel is zero?", "Một ô ảnh bằng không ảnh hưởng gì?"], ["It contributes nothing to the gradients of its outgoing weights on that card. Other cards can still update them.", "Nó đóng góp không vào gradient của các dây nối từ ô ấy trên thẻ đó. Thẻ khác vẫn có thể làm các dây ấy đổi."]],
    [["Why restore the old value?", "Tại sao khôi phục số cũ?"], ["All measurements should refer to the same point. Leaving a perturbation in place changes the next check.", "Ta muốn mọi phép đo quanh cùng một điểm. Để lại số đã nhích sẽ đổi bài toán ở lần kiểm kế."]],
    [["Why is checking at a corner tricky?", "Vì sao kiểm ở góc gấp khó?"], ["The two sides have different slopes. A difference across the corner can disagree with the convention used there.", "Hai phía có độ dốc khác nhau. Sai phân qua cả hai phía có thể khác quy ước tại góc."]],
  ],
  phongVan: [
    [["Where would you start debugging backprop?", "Em tìm lỗi backprop ở đâu trước?"], ["“I’d freeze the weights on one card and compare each slope with a central difference. If the output layer checks out and the first layer fails, I’d inspect the ReLU gate and the transposes.”", "“Em chọn một thẻ, giữ nguyên trọng số và so từng độ dốc với sai phân trung tâm. Nếu tầng cuối đúng mà tầng đầu sai, em xem lại phép truyền qua ReLU và hướng chuyển vị.”"]],
    [["Why might a neuron stop learning?", "Vì sao một nơ-ron có thể ngừng học?"], ["“If its score stays negative on every card, the gradient through ReLU is always zero. I’d inspect the score distribution before changing initialization or activation.”", "“Nếu điểm của nó âm trên mọi thẻ thì độ dốc qua ReLU luôn bằng không. Em sẽ xem phân bố điểm trước khi đổi cách khởi tạo hay hàm kích hoạt.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-10-4-attention-toan", "10.4 — Attention as matrix math: QKᵀ, scaling by √d and softmax", "10.4 — Attention dưới góc nhìn toán: QKᵀ, chia √d và softmax"),
  lien: [
    link("math-for-ml", "math-ml-6-4-backprop-tay", "6.4 — Backpropagation by hand for a tiny network", "6.4 — Backpropagation bằng tay cho một mạng tí hon"),
    link("deep-learning", "dl-1-2-autograd-co-che", "1.2 — How autograd tracks operations", "1.2 — Autograd theo dõi phép toán thế nào"),
    link("deep-learning", "dl-2-3-loss-function", "2.3 — Loss functions", "2.3 — Hàm mất mát"),
  ],
});
