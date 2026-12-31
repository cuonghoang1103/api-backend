import { bai, p, h, bang, chay, loi, link, hinh, soDo } from './_chung.mjs';

export default bai({
  lead: ["LabFlow forecasts a five-minute wait and the clock records only three. Two neurons read the same schedule and a weighted sum combines their outputs. If the forecast is too high, should every weight go down? A sheet of paper with nine boxes will show why a few weights actually need to rise.","LabFlow dự báo khách phải chờ năm phút, đồng hồ thực tế chỉ ba. Mạng dùng hai nơ-ron để đọc cùng một lịch, rồi cộng kết quả có trọng số. Nếu một dự báo quá cao, liệu mọi trọng số đều phải giảm? Chỉ cần một tờ giấy và chín ô để thấy vì sao có ô lại cần tăng."],
  noiDung: [
    h("Draw the network before doing arithmetic",
      "Vẽ mạng trước khi tính"),
    p("A shift has one preparation and two checks. A neuron multiplies each input by its own coefficient called a weight, adds a number held fixed during this pass called a bias, and applies a rule to the sum. Here we use ReLU, which turns negatives into zero and preserves positives. These two units sit between the inputs and forecast so we call them the hidden layer.",
      "Một ca có một lượt chuẩn bị và hai lượt kiểm tra. Nơ-ron là một ô nhân từng đầu vào với hệ số riêng gọi là trọng số, cộng thêm một số cố định trong lượt tính gọi là độ chệch, rồi áp một quy tắc lên tổng. Ở đây dùng ReLU, số âm thành không, số dương giữ nguyên. Hai ô này nằm giữa đầu vào và dự báo nên gọi là lớp ẩn."),
    p("The first neuron counts one for every occurrence in either column. The second counts two for a preparation and subtracts half for each check. Read across each row of the weight table W below. The last column displays the bias b beside its row for convenience and sits outside W.",
      "Nơ-ron đầu tính một cho mỗi lượt ở cả hai cột. Nơ-ron sau tính hai cho lượt chuẩn bị và trừ nửa cho mỗi lần kiểm tra. Đọc ngang từng hàng của bảng W bên dưới, cột cuối là độ chệch b được ghi cạnh hàng để tiện tính, nằm riêng ngoài W."),
    bang([['Neuron','Nơ-ron'],['Prep weight','Hệ số chuẩn bị'],['Check weight','Hệ số kiểm tra'],'b'],['1','<strong>1</strong>','<strong>1</strong>','0'],['2','2','−0.5','0']),
    p("With input x = (1, 2)ᵀ, where the T stands the pair up as a column, write z = Wx + b. Multiply each row of W by x and add the corresponding entry of b. Row one gives one times one plus one times two plus zero, making three. Row two gives two times one minus half times two plus zero, making one.",
      "Với cột đầu vào x = (1, 2)ᵀ, dấu T dựng cặp số thành cột, ta viết z = Wx + b. Đọc là lấy mỗi hàng W nhân với x rồi cộng số b cùng hàng. Hàng đầu được một nhân một cộng một nhân hai cộng không bằng ba. Hàng sau được hai nhân một trừ nửa nhân hai cộng không bằng một."),
    p("On the ReLU graph find the two points with horizontal coordinates three and one. Write down both height and slope at each, since the trip out needs the former and the return needs the latter.",
      "Trên đồ thị ReLU, lần theo hai điểm có hoành độ ba và một. Ghi cạnh mỗi điểm cả độ cao lẫn độ dốc, vì lượt đi cần số đầu và lượt về cần số sau."),
    hinh({x:[-2,4],y:[-1,4],vuong:true,ve:[{gay:[[-2,0],[0,0],[4,4]]},{diem:[[3,3]],chu:'1',mau:'cam'},{diem:[[1,1]],chu:'2',mau:'la'}]},'Labels identify neurons. Both are on the rising side with slope one.','Nhãn là số thứ tự nơ-ron. Cả hai nằm trên nhánh dốc một.'),
    p("The hidden outputs h are three and one. To forecast, double the first, subtract the second and add a final bias of zero. Name the readout weights v = (2, −1)ᵀ and the last bias c, giving the forecast ŷ = vᵀh + c, read y hat equals the dot product of v and h plus c. Substitution gives two times three minus one times one, or five.",
      "Hai đầu ra ẩn h là ba và một. Để dự báo, lấy hai lần số đầu trừ số sau rồi cộng độ chệch cuối bằng không. Gọi hai trọng số đọc ra là v = (2, −1)ᵀ và độ chệch cuối là c, dự báo ŷ = vᵀh + c, đọc y mũ bằng tích vô hướng của v và h cộng c. Thế số được hai nhân ba trừ một nhân một bằng năm."),
    p("The actual wait y is three, so error e = ŷ − y is five minus three, or two. The loss L = e²/2, the squared error divided by two, is two points. Check every box following the arrows before turning the page over for the backward calculation.",
      "Khách chờ thật y bằng ba nên sai số e = ŷ − y là năm trừ ba bằng hai. Điểm phạt L = e²/2, lấy bình phương sai số chia hai, được hai điểm. Đến đây hãy đối chiếu từng ô từ trái qua phải theo đường mũi tên trước khi lật giấy tính ngược."),
    soDo('X["x = (1, 2)"] --> Z1["z1 = 3"] --> H1["h1 = 3"]\n  X --> Z2["z2 = 1"] --> H2["h2 = 1"]\n  H1 --> P["5"]\n  H2 --> P\n  P --> E["e = 2"] --> L["L = 2"]','X["x = (1, 2)"] --> Z1["z1 = 3"] --> H1["h1 = 3"]\n  X --> Z2["z2 = 1"] --> H2["h2 = 1"]\n  H1 --> P["5"]\n  H2 --> P\n  P --> E["e = 2"] --> L["L = 2"]'),
    h("Start the return trip at the loss",
      "Lượt về bắt đầu ở điểm phạt"),
    p("Put a one at L because its rate with respect to itself is one. Half a square has derivative equal to its input, so multiply one by e to get two at the error box. Subtracting y leaves the forecast rate unchanged, so write two at the forecast too. Every branch from here receives that two before multiplying by its own local rate.",
      "Ghi một ở ô L vì L thay đổi một theo chính nó. Nửa bình phương có đạo hàm bằng đầu vào nên nhân một với e được hai ở ô sai số. Trừ y không làm đổi tốc độ theo dự báo, vậy ở ô dự báo cũng ghi hai. Từ đây mọi nhánh đều nhận số hai trước khi nhân với độ dốc riêng."),
    p("Nudging the first readout weight changes the forecast at rate h₁ equal to three, so the loss derivative for v₁ is two times three, or six. For v₂ we get two times one, or two. The bias c is added directly and gives two times one, or two. Our first three boxes read 6, 2, 2.",
      "Thay trọng số đọc đầu một chút thì dự báo đổi theo h₁ bằng ba, nên đạo hàm điểm phạt theo v₁ là hai nhân ba bằng sáu. Với v₂ được hai nhân một bằng hai. Độ chệch c cộng thẳng nên được hai nhân một bằng hai. Ba ô đầu trên giấy là 6, 2, 2."),
    p("Return to those same products and ask what happens if the hidden outputs move instead. Branch h₁ carries weight two so it gets two times two, or four. Branch h₂ carries minus one so it gets two times minus one, or minus two. Both pass through ReLU with a factor of one from the graph, leaving four at z₁ and minus two at z₂.",
      "Quay lại đúng phép nhân đó, lần này hỏi nếu đầu ra ẩn đổi thì sao. Nhánh h₁ nhân trọng số hai nên nhận hai nhân hai bằng bốn. Nhánh h₂ nhân âm một nên nhận hai nhân âm một bằng âm hai. Qua ReLU cả hai nhân thêm một theo hình ban nãy, nên ở z₁ vẫn là bốn, ở z₂ vẫn âm hai."),
    p("Call the two sensitivities of L to z the column δ, pronounced delta. Each b feeds directly into its own z, so the two hidden bias entries are four times one giving four and minus two times one giving minus two. For the four remaining weights multiply the number at the start of each row by each input at the top of its column.",
      "Gọi hai độ nhạy của L theo z là cột δ, đọc là delta. Mỗi b cộng trực tiếp vào z cùng hàng nên hai ô độ chệch ẩn là bốn nhân một bằng bốn và âm hai nhân một bằng âm hai. Còn bốn ô trọng số, hãy lấy số đầu hàng nhân với từng đầu vào ở đầu cột."),
    bang(['δ','x₁ = 1','x₂ = 2'],['4','4 × 1 = 4','<strong>4 × 2 = 8</strong>'],['−2','−2 × 1 = −2','<strong>−2 × 2 = −4</strong>']),
    p("The bottom right entry is minus four. Raising that weight makes neuron two emit more, and since its output is subtracted the forecast falls, just what we wanted. Write dL/dW = δ·xᵀ, the sensitivity column times the input row. This is an outer product, keeping each pair separate to produce a two by two table.",
      "Ô dưới bên phải là âm bốn. Tăng trọng số ấy làm nơ-ron hai phát nhiều hơn, mà nó bị trừ khỏi dự báo nên dự báo giảm, đúng điều ta muốn. Viết gọn dL/dW = δ·xᵀ, đọc là cột độ nhạy nhân hàng đầu vào. Đây là tích ngoài, giữ từng cặp riêng để ra bảng hai hàng hai cột."),
    p("If there were an earlier layer, the first input would receive one times four plus two times minus two, giving zero. The second receives 1 × 4 + (−0.5) × (−2) = 4 + 1 = 5. Two paths meet here so we add. These describe sensitivity to the data and are separate from our nine parameter boxes.",
      "Nếu còn lớp trước, đầu vào thứ nhất nhận một nhân bốn cộng hai nhân âm hai bằng không. Đầu vào thứ hai nhận 1 × 4 + (−0,5) × (−2) = 4 + 1 = 5. Đây là hai nhánh gặp nhau nên phải cộng. Chúng mô tả độ nhạy theo dữ liệu, tách khỏi chín ô tham số vừa tính."),
    h("Catch a bug by changing one entry",
      "Bắt lỗi bằng cách chỉ đổi một ô"),
    p("Add 0.1 to the bottom right weight. The second output rises by 0.2, the forecast falls to 4.8 and the loss drops to 1.62. Subtract 0.1 instead and the forecast becomes 5.2 with loss 2.42. Join the two points below and divide the change by the horizontal gap of 0.2.",
      "Thử cộng 0,1 vào trọng số dưới bên phải. Đầu ra thứ hai tăng 0,2, dự báo còn 4,8 và điểm còn 1,62. Trừ 0,1 thì dự báo thành 5,2 và điểm là 2,42. Nối hai điểm dưới đây rồi lấy chênh lệch chia cho khoảng ngang 0,2."),
    hinh({x:[-.8,-.2],y:[.8,3.6],ve:[{ham:w=>(1-2*w)**2/2,tu:-.8,den:-.2},{doan:[[-.6,2.42],[-.4,1.62]],mau:'cam'},{diem:[[-.6,2.42],[-.5,2],[-.4,1.62]]}]},'Horizontal axis is the last hidden weight. The two-sided slope is minus four.','Trục ngang là trọng số ẩn cuối. Độ dốc hai phía bằng âm bốn.'),
    p("The difference 1.62 minus 2.42 is negative 0.8, divided by 0.2 for exactly minus four. The code packs four entries of W in row order followed by two b entries, two v entries and c. Each identity row probes exactly one box with all the others fixed.",
      "Lấy 1,62 trừ 2,42 được −0,8. Chia cho 0,2 ra đúng −4. Đoạn mã xếp lần lượt bốn ô W theo hàng, hai b, hai v và c. Mỗi hàng bảng đơn vị giúp thử đúng một ô, các ô khác giữ nguyên."),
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
    p("The run function keeps z and h for the return trip. Testing positive z gives the ReLU slopes at our test points, outer builds the hand table, ravel flattens rows and r_ joins the nine entries. The check function uses only the losses on either side for its measurement and compares the whole list. PyTorch autograd records operations to automate the return trip, with practice in the Deep Learning lesson linked below.",
      "Hàm run giữ lại z và h cho lượt về. Điều kiện z dương là độ dốc ReLU ở các điểm đang thử, outer tạo bảng tay, ravel trải theo hàng và r_ ghép chín ô. Hàm check chỉ dùng điểm phạt ở hai phía để đo rồi so với cả dãy. Trong PyTorch, autograd ghi lại phép tính để tự làm lượt về, phần thực hành nằm ở bài Deep Learning liên kết cuối trang."),
    loi("Updating v immediately after computing its derivative sends new weights down a path that still holds old z and h values. Finish all nine entries before changing them together. During checks avoid stepping across the ReLU corner because the two sides would use different rules.",
      "Cập nhật v ngay khi vừa tính được đạo hàm của nó làm nhánh về dùng trọng số mới trong khi z và h thuộc lượt cũ. Hãy tính đủ chín ô rồi mới sửa đồng thời. Khi thử hai phía, tránh bước cắt qua góc ReLU vì lúc đó hai phía đi qua hai luật khác nhau."),
  ],
  phut: 30, may: true,
  viec: [
    ["Change the second hidden bias to minus two. Redraw the boxes, predict which weights lose their signal and calculate all nine derivatives.","Đổi độ chệch ẩn thứ hai thành âm hai. Vẽ lại các ô, dự đoán những trọng số mất tín hiệu và tính cả chín đạo hàm."],
    ["Run an independent check on the new case. Explain why both the second readout weight and the second row of W have zero derivatives for different reasons.","Chạy kiểm tra độc lập trên ca mới. Giải thích vì sao đạo hàm theo trọng số đọc thứ hai và theo hàng W thứ hai đều bằng không dù lý do khác nhau."],
  ],
  giai: [
    p("The second z becomes one minus two, or minus one, so the second h is zero. The forecast is six, error three and loss 4.5. The v entries get three times three giving nine and three times zero giving zero, while c gets three.",
      "z thứ hai còn một trừ hai bằng âm một nên h thứ hai bằng không. Dự báo là sáu, sai số ba, điểm 4,5. Hai v nhận ba nhân ba bằng chín và ba nhân không bằng không, c nhận ba."),
    p("The two h entries receive six and minus three. Through ReLU, six times one remains six while minus three times zero vanishes. The b entries receive six and zero, the first W row gets six and twelve and both entries of the other row vanish.",
      "Hai h nhận sáu và âm ba. Qua ReLU, sáu nhân một vẫn sáu, âm ba nhân không thành không. Hai b nhận sáu và không, hàng đầu W là sáu và mười hai, hàng sau cả hai bằng không."),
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
  ],
  tuKiem: [
    [["Why halve the loss?","Vì sao chia đôi loss?"],["It makes the error derivative equal to the error. Removing the half doubles all our gradients.","Để đạo hàm theo sai số đúng bằng sai số. Bỏ chia đôi sẽ nhân đôi mọi đạo hàm ở đây."]],
    [["Where do nine entries come from?","Chín ô gồm gì?"],["Two rows each carry two weights and a bias. The readout adds two weights and one bias.","Hai hàng mỗi hàng hai trọng số và một độ chệch. Đầu ra thêm hai trọng số và một độ chệch."]],
    [["Why is row two negative?","Vì sao hàng hai âm?"],["The second readout weight is negative. More signal there moves the forecast closer to three.","Trọng số đọc thứ hai âm. Tăng tín hiệu ấy kéo dự báo về gần ba."]],
    [["Is an inactive branch always inactive?","Một nhánh tắt có tắt mãi?"],["Another shift could give positive z. Check several inputs before drawing that conclusion.","Chưa chắc, ca khác có thể cho z dương. Cần xem nhiều đầu vào trước khi kết luận."]],
  ],
  phongVan: [
    [["How do you test backprop before training?","Em kiểm backprop trước khi huấn luyện thế nào?"],["“I’d take a tiny network away from corners and check every entry by central differences. I’d also try one inactive branch.”","“Em lấy mạng nhỏ tránh góc gấp và so từng ô với sai phân trung tâm. Em thử thêm ca tắt một nhánh.”"]],
    [["Does backprop update the weights?","Backprop có tự sửa trọng số không?"],["“It gives me the derivatives. A separate step decides how to use them to change the weights.”","“Nó cho em đạo hàm. Bước tiếp theo mới chọn cách dùng các số đó để sửa trọng số.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-7-1-gradient-descent", "7.1 — Gradient descent from scratch, and the learning rate", "7.1 — Gradient descent tự viết, và tốc độ học"),
  lien: [link("deep-learning", "dl-1-3-gradient-thuc-hanh", "1.3 — Computing gradients by hand, then by autograd", "1.3 — Tính gradient bằng tay, rồi bằng autograd")],
});
