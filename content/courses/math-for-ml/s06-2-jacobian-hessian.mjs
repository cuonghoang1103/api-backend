import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow dispatcher adds a minute of preparation and sees both room forecasts change. Meanwhile the modelling team watches one combined penalty and wonders why the same learning step sometimes works and sometimes overshoots. These questions call for two different tables of numbers even though both might have two rows and two columns.","Người trực LabFlow bấm thêm một phút chuẩn bị mà dự báo ở cả hai phòng đều đổi. Đội mô hình lại chỉ nhìn một điểm phạt chung và muốn biết vì sao cùng một bước học có lúc êm, lúc bật qua đáy. Hai câu hỏi này cần hai bảng số khác nhau, dù cả hai bảng đều có thể vuông hai hàng hai cột."],
  noiDung: [
    h("One row per room",
      "Mỗi hàng kể chuyện một phòng"),
    p("There are two time allowances, shared preparation and equipment checks. Room A needs two rounds of preparation and one check, while B needs one preparation and two checks. At one minute per preparation and two minutes per check, A takes four minutes and B takes five. Increase preparation alone by a minute and the forecasts become six and six.",
      "Có hai khoản thời gian, chuẩn bị chung và kiểm tra thiết bị. Phòng A cần hai lượt chuẩn bị và một lượt kiểm tra, phòng B cần một lượt chuẩn bị và hai lượt kiểm tra. Nếu mỗi lượt chuẩn bị dài một phút và mỗi lượt kiểm tra dài hai phút, phòng A cần bốn phút còn B cần năm. Thử tăng riêng thời gian chuẩn bị thêm một phút, kết quả thành sáu và sáu."),
    p("One extra minute on the first dial adds two minutes to A and one to B. Changing the check dial alone swaps the two increases. Look at the arrows starting from the same forecast pair (4, 5), each showing the effect of one dial.",
      "Vậy một phút thêm vào nút đầu làm A tăng hai và B tăng một. Đổi riêng nút kiểm tra thì hai mức tăng đổi chỗ. Nhìn hai mũi xuất phát từ cùng điểm dự báo (4, 5), mỗi mũi là tác dụng của một nút."),
    hinh({x:[3,8],y:[4,8],vuong:true,ve:[{diem:[[4,5]],chu:'(4,5)',lech:[-35,20]},{mui:[[4,5],[6,6]],chu:['prep','chuẩn bị']},{mui:[[4,5],[5,7]],mau:'cam',chu:['check','kiểm tra']}]},'Both axes are outputs. Each arrow changes a different input by one minute.','Hai trục là hai đầu ra. Mỗi mũi ứng với tăng một đầu vào khác nhau thêm một phút.'),
    p("Record the arrows as two columns. Reading across the first row tells you how sensitive A alone is to each control. Reading down the first column tells you how the whole system responds to preparation. This table of partial derivatives of multiple outputs with respect to multiple inputs is the <strong>Jacobian</strong>.",
      "Ghi hai mũi thành hai cột. Đọc ngang hàng đầu thì biết riêng phòng A nhạy với từng nút thế nào. Đọc dọc cột đầu thì biết cả hệ thống đổi ra sao khi vặn nút chuẩn bị. Bảng đạo hàm riêng của nhiều đầu ra theo nhiều đầu vào gọi là <strong>Jacobian</strong>."),
    bang([['Output','Đầu ra'],['Prep','Chuẩn bị'],['Check','Kiểm tra']],['A','<strong>2</strong>','1'],['B','<strong>1</strong>','2']),
    p("Let x be preparation minutes, y be checking minutes and F the pair of forecasts. Write F(x, y) = (2x + y, x + 2y), reading each room in terms of its rounds above. The entry Jᵢⱼ = ∂Fᵢ/∂xⱼ says that row i and column j of the Jacobian J report how fast output i changes with input j. In this numbering x₁ means x and x₂ means y.",
      "Gọi phút chuẩn bị là x, phút kiểm tra là y và cặp dự báo là F. Viết F(x, y) = (2x + y, x + 2y), đọc từng phòng theo đúng số lượt ở trên. Ô Jᵢⱼ = ∂Fᵢ/∂xⱼ nghĩa là ở hàng i, cột j của Jacobian J, ta hỏi đầu ra thứ i đổi nhanh thế nào theo đầu vào thứ j. Trong cách đánh số này x₁ là x và x₂ là y."),
    p("If preparation increases by 0.1 minutes and checking decreases by 0.2, A stays unchanged because twice 0.1 cancels 0.2. B drops by 0.3 minutes. That’s matrix multiplication of J by the input change column. For a linear rule this is exact, whereas in a network with curved responses it is usually a prediction local to the current inputs.",
      "Nếu chuẩn bị tăng 0,1 phút còn kiểm tra giảm 0,2 phút, A không đổi vì hai lần 0,1 vừa bù 0,2. B giảm 0,3 phút. Đây là phép nhân bảng J với cột thay đổi đầu vào. Với công thức tuyến tính kết quả đúng hẳn, còn với mạng có đường cong nó thường chỉ là dự đoán gần điểm hiện tại."),
    h("Switch from minutes to slopes",
      "Đổi câu hỏi từ thời gian sang độ dốc"),
    p("Now fix the original forecasts as correct targets. Let u and v be the minutes added to each dial from that baseline. Increasing u alone by one minute creates errors of two and one so half their sum of squares is 2.5. Increase both controls by a minute and each room misses by three, costing nine points, more than twice 2.5. Why is turning them together so expensive?",
      "Giờ cố định hai dự báo vừa rồi làm mốc đúng. Gọi u và v là số phút điều chỉnh hai nút từ mốc ấy. Tăng riêng u một phút làm sai hai và một phút nên nửa tổng bình phương sai số là 2,5. Tăng cả hai nút một phút lại làm mỗi phòng sai ba phút nên mất chín điểm, nhiều hơn hai lần 2,5. Điều gì khiến hai nút cùng vặn lại đắt đến thế?"),
    p("Compare the two diagonals on the map below. Walking from the origin to (1, −1) produces errors of just one and minus one so the penalty is one. Walking to (1, 1) travels the same distance yet crosses more contours.",
      "Nhìn hai đường chéo trên bản đồ dưới đây. Đi từ gốc đến (1, −1) thì sai số chỉ là một và âm một nên điểm phạt bằng một. Đi tới (1, 1) cũng xa từng ấy nhưng cắt nhiều vòng hơn."),
    hinh({x:[-3,3],y:[-3,3],vuong:true,ve:[...[1,2,3].map(r=>({elip:[0,0],a:r,b:r/3,nghieng:-45})),{mui:[[0,0],[1,1]],chu:'9',mau:'cam'},{mui:[[0,0],[1,-1]],chu:'1',mau:'la'}]},'Contours at loss 0.5, 2 and 4.5. The two arrows end at losses nine and one.','Các vòng có điểm 0,5, 2 và 4,5. Hai đầu mũi đạt chín và một điểm.'),
    p("In one direction both rooms absorb extra time, while in the other the adjustments partly cancel. Write L = [(2u + v)² + (u + 2v)²]/2, squaring each room’s error and halving the sum. Expanding gives (5u² + 8uv + 5v²)/2. The term involving both u and v is why reversing one dial changes the penalty so dramatically.",
      "Một hướng hai phòng cùng chịu thêm thời gian, hướng kia hai thay đổi bù nhau một phần. Viết L = [(2u + v)² + (u + 2v)²]/2, tức bình phương từng sai số phòng rồi lấy nửa tổng. Nhân hai ngoặc ra được (5u² + 8uv + 5v²)/2. Chính phần có cả u lẫn v khiến đổi dấu một nút làm điểm phạt khác hẳn."),
    p("Hold v fixed and differentiate with respect to u to get 5u + 4v. Reverse the roles to get 4u + 5v. So increasing u by one raises the gradient entries by five and four. Increasing v by one raises them by four and five. The table tracking changes in the gradient itself is the <strong>Hessian</strong>.",
      "Giữ v cố định rồi lấy đạo hàm theo u được 5u + 4v. Làm ngược lại được 4u + 5v. Vậy khi u tăng một, hai thành phần gradient tăng năm và bốn. Khi v tăng một, chúng tăng bốn và năm. Bảng ghi độ thay đổi của chính gradient gọi là <strong>Hessian</strong>."),
    bang([['Slope','Độ dốc'],'u','v'],['∂L/∂u','5','<strong>4</strong>'],['∂L/∂v','<strong>4</strong>','5']),
    p("Read Hᵢⱼ = ∂(∂L/∂xᵢ)/∂xⱼ from the inside out. Take the slope of the penalty along dial i and ask how that slope changes along dial j. The two off-diagonal fours measure interaction between the controls. This table is symmetric for continuous second derivatives, whereas a general Jacobian could have three rows and a thousand columns.",
      "Viết Hᵢⱼ = ∂(∂L/∂xᵢ)/∂xⱼ, đọc từ trong ra, lấy độ dốc của điểm phạt theo nút i rồi xem nó thay đổi theo nút j thế nào. Hai số bốn ngoài đường chéo đo ảnh hưởng qua lại giữa hai nút. Bảng này đối xứng khi các đạo hàm bậc hai liên tục, còn Jacobian nói chung có thể có ba hàng và cả nghìn cột."),
    chay(`import numpy as np
J = np.array([[2., 1.], [1., 2.]])
H = J.T @ J
print(H)
print(np.linalg.eigvalsh(H).round(4))
for z in np.array([[1., 1.], [1., -1.]]):
    print(J @ z, z @ H @ z / 2)
def grad(z):
    u, v = z
    return np.array([5*u + 4*v, 4*u + 5*v])
print(np.column_stack([grad(d)-grad(np.zeros(2)) for d in np.eye(2)]))`, `[[5. 4.]
 [4. 5.]]
[1. 9.]
[3. 3.] 9.0
[ 1. -1.] 1.0
[[5. 4.]
 [4. 5.]]`, 'python'),
    p("The first two lines after the import build J and multiply its transpose by itself. This works for our half sum of squared linear errors, each entry being a dot product of columns. The eigvalsh call takes just the eigenvalues of a symmetric table. The loop checks the two directions and the last line checks the derivatives by moving one dial at a time.",
      "Hai dòng đầu sau import lập J rồi nhân chuyển vị với chính nó. Phép nhân này đúng cho nửa tổng bình phương sai số tuyến tính ở đây, mỗi ô là tích vô hướng của hai cột. eigvalsh lấy riêng trị riêng của bảng đối xứng. Vòng lặp kiểm hai hướng, dòng cuối đối chiếu đạo hàm bằng cách đổi từng nút."),
    p("The eigenvalues one and nine explain the overshoot at the start. Along the diagonal where both controls rise together, standing one unit from the origin means the slope along that direction is nine. Subtracting a quarter of the slope sends us back 2.25 units, past the origin and out to a distance of 1.25 units. The penalty rises because we end up farther away.",
      "Hai trị riêng một và chín cho ta một cách giải thích chuyện bật qua đáy lúc đầu. Theo đường chéo cùng tăng, đứng cách gốc một đơn vị thì độ dốc dọc hướng đó là chín. Trừ đi một phần tư độ dốc nghĩa là lùi 2,25 đơn vị, vượt qua gốc và còn cách nó 1,25 đơn vị. Điểm phạt tăng vì ta đã ra xa hơn."),
    p("Along the other diagonal, starting the same unit distance away only sends us back a quarter of a unit, leaving a distance of 0.75. To understand why two trials at the same learning rate behave differently, record the initial direction relative to the long and short axes of the ellipse. Distance from the centre alone misses this distinction.",
      "Theo đường chéo còn lại, từ cùng khoảng cách một đơn vị ta chỉ lùi một phần tư, còn cách gốc 0,75. Muốn hiểu vì sao hai lần thử cùng cỡ bước học cho kết quả khác nhau, hãy ghi thêm hướng ban đầu so với trục dài và trục ngắn của elip. Chỉ nhìn khoảng cách tới tâm sẽ bỏ qua khác biệt này."),
    h("Standing still on a saddle",
      "Đứng yên trên yên ngựa"),
    p("Try an experimental score that rewards v, the square of u minus the square of v. At the origin both partials vanish. Compare two slices, one along u holding v at zero and the other along v holding u at zero.",
      "Thử một điểm phạt thử nghiệm có thưởng cho v, lấy bình phương u trừ bình phương v. Tại gốc cả hai đạo hàm đều bằng không. Để mắt vào hai lát cắt, một lát theo u giữ v bằng không và lát kia theo v giữ u bằng không."),
    hinh({x:[-2,2],y:[-3,3],ve:[{ham:t=>t*t,tu:-1.6,den:1.6,chu:'u'},{ham:t=>-t*t,tu:-1.6,den:1.6,mau:'cam',chu:'v'}]},'One slice bends up and the other down through the very same point.','Hai lát qua cùng điểm, một cong lên và một cong xuống.'),
    p("One direction sees a valley and the other a hilltop. The origin is a <strong>saddle point</strong>. The Hessian has diagonal entries two and minus two with zeros elsewhere, giving eigenvalues of opposite signs. In a deep network a small gradient alone can’t certify that training has found a minimum because a downward curvature direction like this may remain.",
      "Theo một hướng đây là đáy, theo hướng kia là đỉnh. Ta gọi gốc là <strong>điểm yên ngựa</strong>. Hessian có hai số chéo là hai và âm hai, ngoài chéo bằng không, nên hai trị riêng trái dấu. Trong mạng sâu, gradient nhỏ chưa đủ kết luận đã học tới đáy vì vẫn có thể còn hướng cong xuống như thế."),
    loi("Positive diagonal entries can fool you into expecting upward curvature everywhere. Put ones on the diagonal and twos elsewhere and multiplying by (1, −1) gives (−1, 1). An eigenvalue of minus one appears on the diagonal walk even though each coordinate axis bends up.",
      "Thấy các ô chéo dương rồi tưởng hướng nào cũng cong lên. Nếu hai ô chéo là một mà hai ô kia là hai, nhân với (1, −1) được (−1, 1). Trị riêng âm một lộ ra khi đi chéo, dù đi riêng từng trục đều thấy cong lên."),
  ],
  phut: 30, may: true,
  viec: [
    ["Change B to three checks and one preparation. Build J, calculate H entry by entry and look for any downward direction.","Đổi phòng B thành ba lượt kiểm tra và một lượt chuẩn bị. Lập J, tính H từng ô, tìm xem còn hướng cong xuống không."],
    ["For a step (1, −1), compute the half sum of squares two ways. Explain why keeping only the diagonal would predict the wrong answer.","Với bước (1, −1), tính nửa tổng bình phương theo hai cách. Giải thích vì sao chỉ xét hai ô chéo sẽ đoán sai."],
  ],
  giai: [
    p("The columns are (2, 1) and (1, 3). Their squared lengths are five and ten and their dot product is two plus three, or five. The room errors are one and minus two, costing 2.5 points.",
      "Hai cột là (2, 1) và (1, 3). Bình phương độ dài được năm và mười, tích vô hướng bằng hai cộng ba là năm. Sai số phòng là một và âm hai, mất 2,5 điểm."),
    chay(`import numpy as np
J = np.array([[2., 1.], [1., 3.]])
H = J.T @ J
z = np.array([1., -1.])
print(H, np.linalg.eigvalsh(H).round(4))
print(np.sum((J @ z)**2)/2, z @ H @ z / 2)`, `[[ 5.  5.]
 [ 5. 10.]] [ 1.9098 13.0902]
2.5 2.5`, 'python'),
    p("Both eigenvalues are positive so every nonzero direction curves up. Dropping the off-diagonal entries predicts 7.5 points by forgetting five points of cancellation.",
      "Hai trị riêng dương nên mọi hướng khác không đều cong lên. Bỏ hai ô ngoài chéo cho 7,5 điểm vì quên phần triệt tiêu năm điểm."),
  ],
  tuKiem: [
    [["What shape is J for three rooms and two dials?","Ba phòng hai nút cho J cỡ nào?"],["Three rows by two columns. Each forecast gets a row.","Ba hàng và hai cột. Mỗi hàng ứng với một dự báo."]],
    [["How many Hessian rows for a two-dial loss?","Hessian của một loss hai nút có mấy hàng?"],["Two regardless of the room count. Each follows one gradient component.","Hai hàng dù có bao nhiêu phòng. Mỗi hàng theo dõi một thành phần gradient."]],
    [["What if a stationary point has one positive and one negative eigenvalue?","Nếu tại điểm dừng có hai trị riêng trái dấu thì sao?"],["There is now a downhill direction. The remaining positive direction makes this a saddle.","Trị riêng âm cho biết có hướng cong xuống. Hướng dương còn lại khiến đây là yên ngựa."]],
    [["Is a zero eigenvalue conclusive?","Trị riêng bằng không đủ kết luận không?"],["No, higher orders can matter. The fourth power at the origin illustrates this.","Chưa, có thể cần xét bậc cao hơn. Lũy thừa bốn ở gốc là một ví dụ."]],
  ],
  phongVan: [
    [["How do you distinguish J from H?","Em phân biệt J với H thế nào?"],["“I ask what output we’re differentiating. J here follows forecasts and H follows the gradient of a single loss.”","“Em hỏi đầu ra nào đang được lấy đạo hàm. J ở đây theo dõi dự báo, H theo dõi gradient của một điểm phạt.”"]],
    [["Do we need a full Hessian for a large network?","Mạng lớn có cần lưu cả Hessian?"],["“For one direction I’d compute the action of the Hessian on that direction. A million parameters would make a full table a trillion entries.”","“Nếu chỉ hỏi độ cong một hướng em tính tác động của Hessian lên hướng đó. Một triệu tham số sẽ khiến bảng đầy đủ có nghìn tỉ ô.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-6-3-chuoi-nhieu-bien", "6.3 — The multivariable chain rule and computational graphs", "6.3 — Quy tắc chuỗi nhiều biến và đồ thị tính toán"),
  lien: [link("deep-learning", "dl-1-3-gradient-thuc-hanh", "1.3 — Computing gradients by hand, then by autograd", "1.3 — Tính gradient bằng tay, rồi bằng autograd")],
});
