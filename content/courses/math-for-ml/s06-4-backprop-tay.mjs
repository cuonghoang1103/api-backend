import { bai, p, h, bang, chay, loi, link, hinh, soDo } from './_chung.mjs';

export default bai({
  lead: ["LabFlow forecasts a wait of 5 minutes and the clock records only 3. Two neurons read the same schedule and a weighted sum combines their outputs. If the forecast is too high, should every weight go down? A sheet of paper with nine boxes will show why a few weights actually need to rise.","LabFlow dự báo khách phải chờ 5 phút, đồng hồ thực tế chỉ 3. Mạng dùng 2 nơ-ron để đọc cùng một lịch, rồi cộng kết quả có trọng số. Nếu dự báo quá cao, liệu mọi trọng số đều phải giảm? Chỉ cần 1 tờ giấy và 9 ô để thấy vì sao có ô lại cần tăng."],
  noiDung: [
    h("Draw the network before doing arithmetic",
      "Vẽ mạng trước khi tính"),
    p("A shift has one preparation and two checks. The dispatcher might give each task equal importance while the equipment supervisor counts them differently. Each neuron also reads the schedule its own way, multiplying each input by a coefficient called a weight and adding a bias. It then uses ReLU from Lesson 5.1 to turn negative totals into 0 and pass positive ones through. These two neurons sit between the schedule and the forecast, forming the hidden layer.",
      "Cùng một lịch có 1 lượt chuẩn bị và 2 lượt kiểm tra, người trực có thể coi mỗi lượt quan trọng như nhau, còn người phụ trách thiết bị lại muốn tính riêng từng loại. Trong mạng, mỗi nơ-ron cũng đọc lịch theo cách riêng, lấy từng đầu vào nhân với hệ số gọi là trọng số rồi cộng thêm một số gọi là độ chệch. Sau đó nó dùng ReLU ở bài 5.1 để đưa số âm về 0 và giữ nguyên số dương. 2 nơ-ron nằm giữa lịch và dự báo nên tạo thành lớp ẩn."),
    p("The first neuron adds 1 for every task in either column. The second adds 2 for preparation but subtracts 0.5 for each check. That gives two different readings of the same schedule. The weight columns below make up W, with the bias b shown alongside for convenience.",
      "Nơ-ron đầu cộng 1 cho mỗi lượt ở cả hai cột. Nơ-ron sau cộng 2 cho lượt chuẩn bị nhưng trừ 0,5 cho mỗi lần kiểm tra. Vì vậy cùng một lịch mà hai ô có thể trả kết quả khác nhau. Trong bảng dưới, hai cột trọng số tạo thành W, còn độ chệch b được ghi bên cạnh cho tiện tính."),
    bang([['Neuron','Nơ-ron'],['Prep weight','Hệ số chuẩn bị'],['Check weight','Hệ số kiểm tra'],'b'],['1','<strong>1</strong>','<strong>1</strong>','0'],['2','2','−0.5','0']),
    p("The first row gives 1·1 + 1·2 + 0 = 3. The second gives 2·1 − 0.5·2 + 0 = 1. Call the input x = (1, 2)ᵀ, where T turns the pair into a column. In z = Wx + b we multiply each row of W by x and add the corresponding bias b to get the totals z before ReLU.",
      "Hàng đầu cho 1·1 + 1·2 + 0 = 3. Hàng sau cho 2·1 − 0,5·2 + 0 = 1. Gọi cột đầu vào là x = (1, 2)ᵀ, dấu T dựng cặp số thành cột. Khi viết z = Wx + b, ta đọc là lấy từng hàng W nhân với x rồi cộng độ chệch b cùng hàng để được tổng z trước khi qua ReLU."),
    p("On the ReLU graph find the two points with horizontal coordinates 3 and 1. Record the height for the forward forecast and the slope for the backward calculation.",
      "Trên đồ thị ReLU, lần theo 2 điểm có hoành độ 3 và 1. Ghi cạnh mỗi điểm cả độ cao lẫn độ dốc. Lượt đi dùng độ cao để tính dự báo, lượt về dùng độ dốc để tính đạo hàm."),
    hinh({x:[-2,4],y:[-1,4],vuong:true,ve:[{gay:[[-2,0],[0,0],[4,4]]},{diem:[[3,3]],chu:'1',mau:'cam'},{diem:[[1,1]],chu:'2',mau:'la'}]},'Labels identify neurons. Both are on the rising side with slope 1.','Nhãn là số thứ tự nơ-ron. Cả hai nằm trên nhánh dốc 1.'),
    p("Both totals are positive so the hidden outputs h remain 3 and 1. LabFlow doubles the first, subtracts the second and adds a final bias of 0, giving 2·3 − 1·1 + 0 = 5 minutes. Call the output weights v = (2, −1)ᵀ and the last bias c. Read ŷ = vᵀh + c as the forecast y hat equals the dot product of v and h plus c.",
      "Cả hai tổng đều dương nên đầu ra ẩn h vẫn là 3 và 1. LabFlow lấy hai lần số đầu trừ số sau rồi cộng độ chệch cuối bằng 0, được 2·3 − 1·1 + 0 = 5 phút. Gọi cặp trọng số ở đầu ra là v = (2, −1)ᵀ và độ chệch cuối là c, ta viết ŷ = vᵀh + c. Đọc y mũ là dự báo, bằng tích vô hướng của v và h cộng c."),
    p("The actual wait is y = 3 minutes. The error e = ŷ − y subtracts the actual wait from the forecast, giving 5 − 3 = 2. The penalty L = e²/2 squares the error and halves it, giving 2²/2 = 2. Check each box from top to bottom along the arrows before turning the page over for the backward calculation.",
      "Khách chờ thật y = 3 phút nên sai số e = ŷ − y là dự báo trừ thời gian thật, tức 5 − 3 = 2. Điểm phạt L = e²/2 là bình phương sai số chia 2, được 2²/2 = 2. Đến đây hãy đối chiếu từng ô từ trên xuống theo mũi tên trước khi lật giấy tính ngược."),
    soDo('X["x = (1, 2)"] --> Z1["z1 = 3"]\n  Z1 --> H1["h1 = 3"]\n  X --> Z2["z2 = 1"]\n  Z2 --> H2["h2 = 1"]\n  H1 --> P["ŷ = 5"]\n  H2 --> P\n  P --> E["e = 2"]\n  E --> L["L = 2"]','X["x = (1, 2)"] --> Z1["z1 = 3"]\n  Z1 --> H1["h1 = 3"]\n  X --> Z2["z2 = 1"]\n  Z2 --> H2["h2 = 1"]\n  H1 --> P["ŷ = 5"]\n  H2 --> P\n  P --> E["e = 2"]\n  E --> L["L = 2"]'),
    h("Start the return trip at the loss",
      "Lượt về bắt đầu ở điểm phạt"),
    p("To find how each weight affects the penalty, work backwards using the chain rule from Lesson 6.3. Write 1 beside L because its derivative with respect to itself is 1. The half square has slope e, so the error box receives 1·2 = 2. Subtracting the actual wait y preserves the slope with respect to the forecast, so ŷ gets 2·1 = 2.",
      "Để biết sửa từng trọng số sẽ làm điểm phạt đổi ra sao, ta đi ngược theo quy tắc chuỗi ở bài 6.3. Ghi một cạnh L vì đạo hàm của L theo chính nó bằng 1. Nửa bình phương có độ dốc bằng sai số e nên ô e nhận 1·2 = 2. Trừ thời gian thật y không đổi độ dốc theo dự báo, vì thế ô ŷ nhận 2·1 = 2."),
    p("Nudging v₁ alone moves the forecast at rate h₁ = 3, so its penalty derivative is 2·3 = 6. For v₂ we use h₂ = 1 and get 2·1 = 2. The bias c enters the forecast directly so it also receives 2·1 = 2. The three boxes for v₁, v₂ and c now read 6, 2, 2.",
      "Nếu chỉ nhích v₁, dự báo đổi theo h₁ = 3 nên đạo hàm điểm phạt theo v₁ là 2·3 = 6. Với v₂, ta dùng h₂ = 1 nên được 2·1 = 2. Độ chệch c cộng thẳng vào dự báo nên cũng nhận 2·1 = 2. Vậy ba ô dành cho v₁, v₂ và c lần lượt ghi 6, 2, 2."),
    p("Now hold v fixed and ask what happens if the hidden outputs change. The h₁ branch carries weight 2 and receives 2·2 = 4. The h₂ branch carries weight −1 and receives 2·(−1) = −2. Both points on the ReLU graph sit on the branch of slope 1, so z₁ gets 4·1 = 4 and z₂ gets (−2)·1 = −2.",
      "Giờ giữ v cố định và hỏi nếu đầu ra ẩn đổi thì sao. Nhánh h₁ mang trọng số 2 nên nhận 2·2 = 4. Nhánh h₂ mang trọng số −1 nên nhận 2·(−1) = −2. Cả hai điểm trên hình ReLU đều nằm ở nhánh dốc 1, vậy z₁ nhận 4·1 = 4 và z₂ nhận (−2)·1 = −2."),
    p("Call the column of sensitivities of L to z the column δ, pronounced delta. Each bias feeds directly into its own z, so b₁ gets 4·1 = 4 and b₂ gets (−2)·1 = −2. Each of the four weights in W affects its row’s total in proportion to the task count in its column. In the table below multiply the row label by the column label to fill each cell.",
      "Gọi cột độ nhạy của L theo z là δ, đọc là delta. Mỗi độ chệch b cộng trực tiếp vào z cùng hàng nên b₁ nhận 4·1 = 4 và b₂ nhận (−2)·1 = −2. Còn 4 trọng số trong W, mỗi ô ảnh hưởng đến tổng cùng hàng theo đúng số lượt ở cột ấy. Nhìn bảng dưới, lấy số đầu hàng nhân với số đầu cột để điền từng ô."),
    bang(['δ','x₁ = 1','x₂ = 2'],['4','4 × 1 = 4','<strong>4 × 2 = 8</strong>'],['−2','−2 × 1 = −2','<strong>−2 × 2 = −4</strong>']),
    p("The bottom right entry is −4. Raising that weight makes neuron two emit more, and since its output is subtracted the forecast falls, just what we wanted. Write dL/dW = δ·xᵀ, the sensitivity column times the input row. This is an outer product, keeping each pair separate to produce a two by two table.",
      "Ô dưới bên phải là −4. Tăng trọng số ấy làm nơ-ron 2 phát nhiều hơn, mà nó bị trừ khỏi dự báo nên dự báo giảm, đúng điều ta muốn. Viết gọn dL/dW = δ·xᵀ, đọc là cột độ nhạy nhân hàng đầu vào. Đây là tích ngoài, giữ từng cặp riêng để ra bảng 2 hàng 2 cột."),
    p("An earlier layer would also need the effect of each input. Preparation goes through both neurons, giving 1·4 + 2·(−2) = 0. Checking also follows two paths, giving 1·4 + (−0.5)·(−2) = 5. These numbers measure sensitivity to the data. The nine boxes on paper hold derivatives for the trainable parameters.",
      "Nếu mạng còn lớp trước thì ta cần biết cả tác dụng của từng đầu vào. Lượt chuẩn bị đi qua cả hai nơ-ron nên cộng 1·4 + 2·(−2) = 0. Lượt kiểm tra cũng đi qua 2 nhánh, cho 1·4 + (−0,5)·(−2) = 5. Hai số này cho biết điểm phạt nhạy với dữ liệu ra sao, còn 9 ô trên giấy là đạo hàm theo các tham số có thể học."),
    h("Catch a bug by changing one entry",
      "Bắt lỗi bằng cách chỉ đổi một ô"),
    p("Add 0.1 to the bottom right weight. The second output rises by 0.2, the forecast falls to 4.8 and the loss drops to 1.62. Subtract 0.1 instead and the forecast becomes 5.2 with loss 2.42. Join the two points below and divide the change by the horizontal gap of 0.2.",
      "Thử cộng 0,1 vào trọng số dưới bên phải. Đầu ra thứ 2 tăng 0,2, dự báo còn 4,8 và điểm phạt còn 1,62. Trừ 0,1 thì dự báo thành 5,2 và điểm phạt là 2,42. Nối hai điểm dưới đây rồi lấy chênh lệch chia cho khoảng ngang 0,2."),
    hinh({x:[-.8,-.2],y:[.8,3.6],ve:[{ham:w=>(1-2*w)**2/2,tu:-.8,den:-.2},{doan:[[-.6,2.42],[-.4,1.62]],mau:'cam'},{diem:[[-.6,2.42],[-.5,2],[-.4,1.62]]}]},'Horizontal axis is the last hidden weight. The two-sided slope is −4.','Trục ngang là trọng số ẩn cuối. Độ dốc hai phía bằng −4.'),
    p("The difference 1.62 minus 2.42 is negative 0.8, divided by 0.2 for exactly −4. The code packs four entries of W in row order followed by two b entries, two v entries and c. Each identity row probes exactly one box with all the others fixed.",
      "Lấy 1,62 trừ 2,42 được −0,8. Chia cho 0,2 ra đúng −4. Đoạn mã xếp lần lượt 4 ô W theo hàng, 2 b, 2 v và c. Mỗi hàng bảng đơn vị giúp thử đúng một ô, các ô khác giữ nguyên."),
    chay(`import numpy as np
x = np.array([1., 2.])
p = np.array([1., 1., 2., -.5, 0., 0., 2., -1., 0.])
def run(p):
    W = p[:4].reshape(2, 2)
    b, v, c = p[4:6], p[6:8], p[8]
    z = W @ x + b
    h = np.maximum(z, 0)
    e = v @ h + c - 3
    delta = e * v * (z > 0)
    g = np.r_[np.outer(delta, x).ravel(), delta, e*h, e]
    return e*e/2, g
def check(p):
    loss, g = run(p)
    step = 1e-5
    measured = [(run(p+step*d)[0]-run(p-step*d)[0])/(2*step)
                for d in np.eye(len(p))]
    print(loss, g)
    print(np.round(measured, 6))
    print(np.allclose(g, measured, rtol=1e-7, atol=1e-8))
check(p)`, `2.0 [ 4.  8. -2. -4.  4. -2.  6.  2.  2.]
[ 4.  8. -2. -4.  4. -2.  6.  2.  2.]
True`, 'python'),
    p("The run function unpacks p into W, b, v and c, then computes z, h and error e in order. The delta line multiplies e by each weight in v and then by the ReLU slope, here 1 for positive z and 0 for negative z. The g line uses outer to build the W derivatives, flattens them by row with ravel and joins the derivatives for b, v and c with r_. The function returns both the penalty and all nine derivatives.",
      "Hàm run tách p thành W, b, v và c rồi tính lần lượt z, h và sai số e. Dòng delta lấy e nhân từng trọng số v rồi nhân độ dốc ReLU, ở đây là một khi z dương và 0 khi z âm. Dòng g dùng outer dựng bảng đạo hàm của W, ravel trải bảng theo hàng rồi r_ ghép thêm đạo hàm của b, v và c. Hàm trả cả điểm phạt lẫn 9 đạo hàm để ta kiểm từng ô."),
    p("The check function evaluates p and perturbs each entry by 0.00001 in both directions. Index [0] selects the penalty so the measurement doesn’t use run’s derivatives. The first two print lines let us compare each box with a rounded measurement, while allclose tests the original values. PyTorch’s autograd records the operations to automate the return trip, as you can try in Lesson 1.3 of Deep Learning.",
      "Hàm check lấy kết quả tại p rồi thử lệch từng ô 0,00001 theo hai phía. Chỉ số [0] lấy điểm phạt để đo độ dốc mà không dùng đạo hàm của run. Hai dòng in đầu cho ta so từng ô trên giấy với số đo đã làm tròn, còn allclose kiểm trên số gốc. PyTorch có autograd, công cụ ghi lại phép tính để tự làm lượt về, được thực hành ở bài 1.3 của khoá Deep Learning."),
    loi("Updating v immediately after computing its derivative sends new weights down a path that still holds old z and h values. Finish all nine entries before changing them together. During checks avoid stepping across the ReLU corner because the two sides would use different rules.",
      "Cập nhật v ngay khi vừa tính được đạo hàm của nó làm nhánh về dùng trọng số mới trong khi z và h thuộc lượt cũ. Hãy tính đủ 9 ô rồi mới sửa đồng thời. Khi thử hai phía, tránh bước cắt qua góc ReLU vì lúc đó hai phía đi qua 2 luật khác nhau."),
  ],
  phut: 30, may: true,
  viec: [
    ["Change the second hidden bias to −2. Redraw the boxes, predict which weights lose their signal and calculate all nine derivatives.","Đổi độ chệch ẩn thứ 2 thành −2. Vẽ lại các ô, dự đoán những trọng số mất tín hiệu và tính cả 9 đạo hàm."],
    ["Run an independent check on the new case. Explain why both the second readout weight and the second row of W have zero derivatives for different reasons.","Chạy kiểm tra độc lập trên ca mới. Giải thích vì sao đạo hàm theo trọng số đầu ra thứ 2 và theo hàng W thứ 2 đều bằng 0 dù lý do khác nhau."],
  ],
  giai: [
    p("When b₂ becomes −2, the total z₂ falls to 1 − 2 = −1 and h₂ becomes 0. The first neuron still returns 3, so the forecast is 2·3 − 1·0 = 6, the error is 6 − 3 = 3 and the penalty is 3²/2 = 4.5. Changing v₂ has no effect because h₂ is 0. The readout weights receive 3·3 = 9 and 3·0 = 0, while c gets 3.",
      "Khi b₂ đổi thành −2, tổng z₂ còn 1 − 2 = −1 nên h₂ bằng 0. Nơ-ron đầu vẫn trả 3, vậy dự báo là 2·3 − 1·0 = 6, sai số 6 − 3 = 3 và điểm phạt 3²/2 = 4,5. Vì h₂ bằng 0, đổi v₂ không ảnh hưởng dự báo, nên hai trọng số đầu ra nhận 3·3 = 9 và 3·0 = 0, còn c nhận 3."),
    p("Working back to h₁ and h₂ gives 3·2 = 6 and 3·(−1) = −3. ReLU is flat on the second branch so z₂ receives (−3)·0 = 0 while z₁ gets 6·1 = 6. The biases get (6, 0), the first row of W gets (6·1, 6·2) = (6, 12) and the second gets (0·1, 0·2) = (0, 0). Here the whole row loses its signal because the ReLU slope is 0.",
      "Đi ngược về h₁ và h₂, ta nhận 3·2 = 6 và 3·(−1) = −3. ReLU ở nhánh sau đang nằm ngang nên z₂ nhận (−3)·0 = 0, còn z₁ nhận 6·1 = 6. Do đó b nhận (6, 0), hàng đầu W nhận (6·1, 6·2) = (6, 12), hàng sau nhận (0·1, 0·2) = (0, 0). Lần này cả hàng sau mất tín hiệu vì độ dốc ReLU bằng 0."),
    chay(`import numpy as np
p = np.array([1., 1., 2., -.5, 0., -2., 2., -1., 0.])
def loss(p):
    a, b, c, d, i, j, v, w, k = p
    h1 = max(0., a + 2*b + i)
    h2 = max(0., c + 2*d + j)
    return (v*h1 + w*h2 + k - 3)**2 / 2
h = 1e-5
g = [(loss(p+h*d)-loss(p-h*d))/(2*h) for d in np.eye(9)]
print(loss(p), np.round(g, 6))
print(np.allclose(g, [6, 12, 0, 0, 6, 0, 9, 0, 3]))`, `4.5 [ 6. 12.  0.  0.  6.  0.  9.  0.  3.]
True`, 'python'),
    p("In this independent check a, b, c and d are the four entries of W, i and j the hidden biases, v and w the output weights and k the final bias. The loss function spells out each neuron with max before computing the penalty. The g line probes each entry from both sides and allclose compares the result with our nine hand calculations in p order.",
      "Trong đoạn kiểm độc lập, a, b, c, d là 4 ô của W, i và j là độ chệch ẩn, v và w là trọng số đầu ra, k là độ chệch cuối. Hàm loss viết riêng từng nơ-ron bằng max rồi tính điểm phạt. Dòng g đo từng ô theo hai phía, sau đó allclose so với 9 số tính tay theo đúng thứ tự của p."),
  ],
  tuKiem: [
    [["Why halve the loss?","Vì sao chia đôi loss?"],["It makes the error derivative equal to the error. Removing the half doubles all our gradients.","Để đạo hàm theo sai số đúng bằng sai số. Bỏ chia đôi sẽ nhân đôi mọi đạo hàm ở đây."]],
    [["Where do nine entries come from?","9 ô gồm gì?"],["Two rows each carry two weights and a bias. The readout adds two weights and one bias.","Hai hàng mỗi hàng 2 trọng số và 1 độ chệch. Đầu ra thêm hai trọng số và 1 độ chệch."]],
    [["Why is row two negative?","Vì sao hàng 2 của W có đạo hàm âm?"],["The second readout weight is negative. More signal there moves the forecast closer to 3.","Trọng số đầu ra thứ 2 âm. Tăng tín hiệu ấy kéo dự báo về gần 3."]],
    [["Is an inactive branch always inactive?","1 nhánh tắt có tắt mãi?"],["Another shift could give positive z. Check several inputs before drawing that conclusion.","Chưa chắc, ca khác có thể cho z dương. Cần xem nhiều đầu vào trước khi kết luận."]],
  ],
  phongVan: [
    [["How do you test backprop before training?","Em kiểm backprop trước khi huấn luyện thế nào?"],["“I’d take a tiny network away from corners and check every entry by central differences. I’d also try one inactive branch.”","“Em lấy mạng nhỏ tránh góc gấp và so từng ô với sai phân trung tâm. Em thử thêm ca tắt 1 nhánh.”"]],
    [["Does backprop update the weights?","Backprop có tự sửa trọng số không?"],["“It gives me the derivatives. A separate step decides how to use them to change the weights.”","“Nó cho em đạo hàm. Bước tiếp theo mới chọn cách dùng các số đó để sửa trọng số.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-7-1-gradient-descent", "7.1 — Gradient descent from scratch, and the learning rate", "7.1 — Gradient descent tự viết, và tốc độ học"),
  lien: [link("deep-learning", "dl-1-3-gradient-thuc-hanh", "1.3 — Computing gradients by hand, then by autograd", "1.3 — Tính gradient bằng tay, rồi bằng autograd")],
});
