import { bai, p, h, bang, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["A LabFlow dispatcher adds a minute of preparation and sees both room forecasts change. Meanwhile the modelling team watches one combined penalty and wonders why the same learning step sometimes works and sometimes overshoots. These questions call for two different tables of numbers even though both might have two rows and two columns.","Người trực LabFlow bấm thêm 1 phút chuẩn bị mà dự báo ở cả hai phòng đều đổi. Đội mô hình lại chỉ nhìn 1 điểm phạt chung và muốn biết vì sao cùng một bước học có lúc êm, lúc bật qua đáy. Hai câu hỏi này cần hai bảng số khác nhau, dù cả hai bảng đều có thể vuông hai hàng 2 cột."],
  noiDung: [
    h("One row per room",
      "Mỗi hàng kể chuyện một phòng"),
    p("Room A needs two preparations and one equipment check. Room B needs one preparation and two checks. With 1 minute per preparation and 2 per check, A takes 2·1 + 1·2 = 4 minutes and B takes 1·1 + 2·2 = 5 minutes. Adding 1 minute to preparation alone brings both rooms to 6 minutes.",
      "Phòng A cần 2 lượt chuẩn bị và 1 lượt kiểm tra thiết bị, còn B cần 1 lượt chuẩn bị và 2 lượt kiểm tra. Nếu mỗi lượt chuẩn bị dài 1 phút và mỗi lượt kiểm tra dài 2 phút, A cần 2·1 + 1·2 = 4 phút, B cần 1·1 + 2·2 = 5 phút. Nếu người trực tăng riêng thời gian chuẩn bị thêm 1 phút, cả hai phòng đều cần 6 phút."),
    p("One extra minute on the first dial adds two minutes to A and one to B. Changing the check dial alone swaps the two increases. Look at the arrows starting from the same forecast pair (4, 5), each showing the effect of one dial.",
      "Vậy 1 phút thêm vào nút đầu làm A tăng 2 và B tăng 1. Đổi riêng nút kiểm tra thì 2 mức tăng đổi chỗ. Nhìn 2 mũi xuất phát từ cùng điểm dự báo (4, 5), mỗi mũi là tác dụng của một nút."),
    hinh({x:[3,8],y:[4,8],vuong:true,ve:[{diem:[[4,5]],chu:'(4,5)',lech:[-35,20]},{mui:[[4,5],[6,6]],chu:['prep','chuẩn bị']},{mui:[[4,5],[5,7]],mau:'cam',chu:['check','kiểm tra']}]},'Both axes are outputs. Each arrow changes a different input by one minute.','Hai trục là hai đầu ra. Mỗi mũi ứng với tăng một đầu vào khác nhau thêm 1 phút.'),
    p("If the dispatcher asks which rooms an extra preparation minute affects, the first column shows that both change. If we only care which control matters more for A, the top row shows that preparation has twice the effect of checking. This table of partial derivatives for every output and input is the <strong>Jacobian</strong>.",
      "Nếu người trực hỏi thêm 1 phút chuẩn bị ảnh hưởng đến phòng nào, ta đọc dọc cột đầu và thấy cả A lẫn B đều đổi. Nếu chỉ muốn biết phòng A nhạy với nút nào hơn, ta đọc ngang hàng đầu và thấy chuẩn bị ảnh hưởng gấp đôi kiểm tra. Bảng gom các đạo hàm riêng của từng đầu ra theo từng đầu vào như vậy gọi là <strong>Jacobian</strong>."),
    bang([['Output','Đầu ra'],['Prep','Chuẩn bị'],['Check','Kiểm tra']],['A','<strong>2</strong>','1'],['B','<strong>1</strong>','2']),
    p("Let x be preparation minutes, y be checking minutes and F the pair of forecasts. Write F(x, y) = (2x + y, x + 2y), reading each room in terms of its rounds above. The entry Jᵢⱼ = ∂Fᵢ/∂xⱼ says that row i and column j of the Jacobian J report how fast output i changes with input j. In this numbering x₁ means x and x₂ means y.",
      "Gọi phút chuẩn bị là x, phút kiểm tra là y và cặp dự báo là F. Viết F(x, y) = (2x + y, x + 2y), đọc từng phòng theo đúng số lượt ở trên. Ô Jᵢⱼ = ∂Fᵢ/∂xⱼ nghĩa là ở hàng i, cột j của Jacobian J, ta hỏi đầu ra thứ i đổi nhanh thế nào theo đầu vào thứ j. Trong cách đánh số này x₁ là x và x₂ là y."),
    p("If preparation increases by 0.1 minutes and checking decreases by 0.2, A stays unchanged because twice 0.1 cancels 0.2. B drops by 0.3 minutes. That’s matrix multiplication of J by the input change column. For a linear rule this is exact, whereas in a network with curved responses it is usually a prediction local to the current inputs.",
      "Nếu chuẩn bị tăng 0,1 phút còn kiểm tra giảm 0,2 phút, A không đổi vì hai lần 0,1 vừa bù 0,2. B giảm 0,3 phút. Đây là phép nhân bảng J với cột thay đổi đầu vào. Với công thức tuyến tính kết quả đúng hẳn, còn với mạng có đường cong nó thường chỉ là dự đoán gần điểm hiện tại."),
    h("Switch from minutes to slopes",
      "Đổi câu hỏi từ thời gian sang độ dốc"),
    p("Take 4 and 5 minutes as the correct times. Now we want to know how steeply the penalty rises as we move away from those settings. Call the adjustments in minutes u and v. Increasing u alone by 1 minute gives errors of 2 and 1, costing (2² + 1²)/2 = 2.5 points. Increasing both by 1 minute gives an error of 3 in each room, costing 9 points, more than twice 2.5.",
      "Lấy 4 và 5 phút làm thời gian đúng của hai phòng. Giờ ta muốn biết vặn các nút ra xa mốc ấy thì điểm phạt tăng nhanh đến đâu. Gọi u và v là số phút điều chỉnh thêm ở hai nút. Tăng riêng u thêm 1 phút làm A lệch 2 và B lệch 1 nên mất (2² + 1²)/2 = 2,5 điểm phạt. Tăng cả hai nút thêm 1 phút lại làm mỗi phòng lệch 3 phút, mất 9 điểm phạt, nhiều hơn hai lần 2,5."),
    p("Compare the two diagonals on the map below. Walking from the origin to (1, −1) produces errors of 1 and −1 so the penalty is 1. Walking to (1, 1) travels the same distance yet crosses more contours.",
      "Nhìn hai đường chéo trên bản đồ dưới đây. Đi từ gốc đến (1, −1) thì sai số chỉ là 1 và −1 nên điểm phạt bằng 1. Đi tới (1, 1) cũng xa từng ấy nhưng cắt nhiều vòng hơn."),
    hinh({x:[-3,3],y:[-3,3],vuong:true,ve:[...[1,2,3].map(r=>({elip:[0,0],a:r,b:r/3,nghieng:-45})),{mui:[[0,0],[1,1]],chu:'9',mau:'cam'},{mui:[[0,0],[1,-1]],chu:'1',mau:'la'}]},'Contours at loss 0.5, 2 and 4.5. The two arrows end at losses 9 and 1.','Các vòng có mức phạt 0,5, 2 và 4,5. Hai đầu mũi đạt 9 và 1 điểm phạt.'),
    p("In one direction both rooms absorb extra time, while in the other the adjustments partly cancel. Write L = [(2u + v)² + (u + 2v)²]/2, squaring each room’s error and halving the sum. Expanding gives (5u² + 8uv + 5v²)/2. The term involving both u and v is why reversing one dial changes the penalty so dramatically.",
      "Khi cả hai nút cùng tăng, mỗi phòng đều phải chờ thêm. Khi một nút tăng còn nút kia giảm, 2 thay đổi bù nhau một phần. Viết L = [(2u + v)² + (u + 2v)²]/2, tức bình phương từng sai số phòng rồi lấy nửa tổng. Nhân 2 ngoặc ra được (5u² + 8uv + 5v²)/2. Chính phần có cả u lẫn v khiến đổi dấu một nút làm điểm phạt khác hẳn."),
    p("Holding v fixed and differentiating with respect to u gives 5u + 4v. Reversing their roles gives 4u + 5v. So increasing v by 1 changes even the slope along u by 4. To track how each dial changes the entire gradient arrow we record these rates in a table called the <strong>Hessian</strong>.",
      "Lấy đạo hàm theo u khi giữ v cố định, ta được 5u + 4v. Đổi vai thì được 4u + 5v. Vậy nếu v tăng 1, ngay cả độ dốc theo u cũng tăng 4. Để biết mỗi nút làm cả mũi tên gradient đổi ra sao, ta ghi các thay đổi ấy thành bảng gọi là <strong>Hessian</strong>."),
    bang([['Slope','Độ dốc'],'u','v'],['∂L/∂u','5','<strong>4</strong>'],['∂L/∂v','<strong>4</strong>','5']),
    p("Read Hᵢⱼ = ∂(∂L/∂xᵢ)/∂xⱼ from the inside out. Take the slope of the penalty along dial i and ask how that slope changes along dial j. The two off-diagonal entries of 4 measure interaction between the controls. This table is symmetric for continuous second derivatives, whereas a general Jacobian could have three rows and a thousand columns.",
      "Viết Hᵢⱼ = ∂(∂L/∂xᵢ)/∂xⱼ, đọc từ trong ra, lấy độ dốc của điểm phạt theo nút i rồi xem nó thay đổi theo nút j thế nào. Hai số 4 ngoài đường chéo đo ảnh hưởng qua lại giữa hai nút. Bảng này đối xứng khi các đạo hàm bậc hai liên tục, còn Jacobian nói chung có thể có ba hàng và cả nghìn cột."),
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
    p("J records the number of rounds for each room. For our half sum of squared linear errors, H is the transpose of J times J, with each entry a dot product of two columns. The first print shows H and the next uses eigvalsh to find its eigenvalues. The loop tests both diagonals by printing the errors J @ z and the penalty z @ H @ z / 2, the dot product of the step z with H applied to z, divided by 2.",
      "Dòng J ghi số lượt ở từng phòng. Với nửa tổng bình phương sai số tuyến tính ở đây, H bằng J chuyển vị nhân J, mỗi ô là tích vô hướng của hai cột. Dòng in đầu cho bảng H, dòng sau dùng eigvalsh để lấy trị riêng. Vòng lặp thử hai đường chéo bằng cách in sai số J @ z và điểm phạt z @ H @ z / 2, tức nhân H với bước z rồi lấy tích vô hướng với z và chia đôi."),
    p("The grad function records the two slopes we worked out. The final line subtracts the gradient at the origin from the gradient after turning each dial, then stacks those differences as columns. Since the slopes change at a constant rate here, each unit increase gives one exact column of H to compare.",
      "Hàm grad ghi lại 2 độ dốc vừa tính. Dòng cuối lấy gradient sau khi vặn từng nút trừ gradient ở gốc, rồi xếp kết quả thành cột bằng column_stack. Vì độ dốc đổi đều trong ví dụ này, mỗi lần tăng một đơn vị cho ta đúng một cột của H để đối chiếu."),
    p("The eigenvalues 1 and 9 explain the overshoot at the start. Along the diagonal where both controls rise together, standing one unit from the origin means the slope along that direction is 9. Subtracting 1/4 of the slope sends us back 2.25 units, past the origin and out to a distance of 1.25 units. The penalty rises because we end up farther away.",
      "2 trị riêng 1 và 9 cho ta một cách giải thích chuyện bật qua đáy lúc đầu. Theo đường chéo cùng tăng, đứng cách gốc một đơn vị thì độ dốc dọc hướng đó là 9. Trừ đi 1/4 độ dốc nghĩa là lùi 2,25 đơn vị, vượt qua gốc và còn cách nó 1,25 đơn vị. Điểm phạt tăng vì ta đã ra xa hơn."),
    p("Along the other diagonal, starting the same unit distance away only sends us back 1/4 of a unit, leaving a distance of 0.75. To understand why two trials at the same learning rate behave differently, record the initial direction relative to the long and short axes of the ellipse. Distance from the centre alone misses this distinction.",
      "Theo đường chéo còn lại, từ cùng khoảng cách một đơn vị ta chỉ lùi 1/4, còn cách gốc 0,75. Muốn hiểu vì sao hai lần thử cùng cỡ bước học cho kết quả khác nhau, hãy ghi thêm hướng ban đầu so với trục dài và trục ngắn của elip. Chỉ nhìn khoảng cách tới tâm sẽ bỏ qua khác biệt này."),
    h("Standing still on a saddle",
      "Đứng yên trên yên ngựa"),
    p("Suppose LabFlow tries a rule that charges the square of u and rewards the square of v. Both terms and both partial derivatives vanish at the origin. Increasing u alone to 1 raises the score by 1, while increasing v alone to 1 lowers it by 1. Look at the two slices to see how we can climb or descend from the same starting point.",
      "Giả sử đội LabFlow thử một cách chấm mới, phạt theo bình phương u nhưng thưởng theo bình phương v. Ngay gốc, cả hai khoản đều bằng 0 và 2 đạo hàm riêng cũng bằng 0. Nếu chỉ tăng u lên 1 thì điểm phạt tăng 1, còn chỉ tăng v lên 1 thì điểm phạt giảm 1. Nhìn 2 lát cắt dưới đây để thấy vì sao cùng đứng ở gốc mà ta có thể đi lên hoặc xuống."),
    hinh({x:[-2,2],y:[-3,3],ve:[{ham:t=>t*t,tu:-1.6,den:1.6,chu:'u'},{ham:t=>-t*t,tu:-1.6,den:1.6,mau:'cam',chu:'v'}]},'One slice bends up and the other down through the very same point.','2 lát qua cùng điểm, 1 cong lên và 1 cong xuống.'),
    p("One direction sees a valley and the other a hilltop. The origin is a <strong>saddle point</strong>. The Hessian has diagonal entries 2 and −2 with zeros elsewhere, giving eigenvalues of opposite signs. In a deep network a small gradient alone can’t certify that training has found a minimum because a downward curvature direction like this may remain.",
      "Theo một hướng đây là đáy, theo hướng kia là đỉnh. Ta gọi gốc là <strong>điểm yên ngựa</strong>. Hessian có hai số chéo là 2 và −2, ngoài chéo bằng 0, nên 2 trị riêng trái dấu. Trong mạng sâu, gradient nhỏ chưa đủ kết luận đã học tới đáy vì vẫn có thể còn hướng cong xuống như thế."),
    loi("Positive diagonal entries can fool you into expecting upward curvature everywhere. Put ones on the diagonal and twos elsewhere and multiplying by (1, −1) gives (−1, 1). An eigenvalue of −1 appears on the diagonal walk even though each coordinate axis bends up.",
      "Thấy các ô chéo dương rồi tưởng hướng nào cũng cong lên. Nếu hai ô chéo là 1 mà hai ô kia là 2, nhân với (1, −1) được (−1, 1). Trị riêng −1 lộ ra khi đi chéo, dù đi riêng từng trục đều thấy cong lên."),
  ],
  phut: 30, may: true,
  viec: [
    ["Change B to three checks and one preparation. Build J, calculate H entry by entry and look for any downward direction.","Đổi phòng B thành 3 lượt kiểm tra và 1 lượt chuẩn bị. Lập J, tính H từng ô, tìm xem còn hướng cong xuống 0."],
    ["For a step (1, −1), compute the half sum of squares two ways. Explain why keeping only the diagonal would predict the wrong answer.","Với bước (1, −1), tính nửa tổng bình phương theo hai cách. Giải thích vì sao chỉ xét hai ô chéo sẽ đoán sai."],
  ],
  giai: [
    p("The columns are (2, 1) and (1, 3). Their squared lengths are 5 and 10 and their dot product is 2 + 3 = 5. The room errors are 1 and −2, costing 2.5 points.",
      "Hai cột là (2, 1) và (1, 3). Bình phương độ dài được 5 và 10, tích vô hướng bằng 2 + 3 = 5. Sai số phòng là 1 và −2, mất 2,5 điểm phạt."),
    chay(`import numpy as np
J = np.array([[2., 1.], [1., 3.]])
H = J.T @ J
z = np.array([1., -1.])
print(H, np.linalg.eigvalsh(H).round(4))
print(np.sum((J @ z)**2)/2, z @ H @ z / 2)`, `[[ 5.  5.]
 [ 5. 10.]] [ 1.9098 13.0902]
2.5 2.5`, 'python'),
    p("After building the new J, the code multiplies its transpose by J to get H and sets z = (1, −1). Both printed eigenvalues are positive, so every nonzero direction curves upwards. The last line computes the penalty from the room errors and again from H, giving 2.5 both ways. Keeping only the diagonal would predict 7.5 because it misses 5 points of cancellation when the dials move in opposite directions.",
      "Sau khi lập J mới, mã nhân J chuyển vị với J để tính H rồi đặt bước z = (1, −1). 2 trị riêng in ra đều dương nên mọi hướng khác 0 đều cong lên. Dòng cuối tính điểm phạt từ sai số phòng rồi tính lại từ H, cùng được 2,5. Nếu chỉ giữ đường chéo thì ta đoán 7,5 vì quên mất 5 điểm phạt được bù trừ khi hai nút đổi ngược chiều."),
  ],
  tuKiem: [
    [["What shape is J for three rooms and two dials?","Với ba phòng và hai nút, J có kích thước bao nhiêu?"],["Three rows by two columns. Each forecast gets a row.","Ba hàng và hai cột. Mỗi hàng ứng với 1 dự báo."]],
    [["How many Hessian rows for a two-dial loss?","Nếu có hai nút chỉnh và 1 điểm phạt chung thì Hessian có mấy hàng?"],["Two regardless of the room count. Each follows one gradient component.","Hai hàng dù có bao nhiêu phòng. Mỗi hàng theo dõi một thành phần gradient."]],
    [["What if a stationary point has one positive and one negative eigenvalue?","Nếu tại điểm dừng có 2 trị riêng trái dấu thì sao?"],["There is now a downhill direction. The remaining positive direction makes this a saddle.","Trị riêng âm cho biết có hướng cong xuống. Trị riêng dương cho biết còn có hướng cong lên, nên đây là điểm yên ngựa."]],
    [["Is a zero eigenvalue conclusive?","Trị riêng bằng 0 đã đủ để kết luận chưa?"],["No, higher orders can matter. The fourth power at the origin illustrates this.","Chưa, có thể cần xét bậc cao hơn. Chẳng hạn ở gốc, hàm luỹ thừa 4 vẫn có đáy dù đạo hàm bậc hai bằng 0."]],
  ],
  phongVan: [
    [["How do you distinguish J from H?","Em phân biệt J với H thế nào?"],["“I ask what output we’re differentiating. J here follows forecasts and H follows the gradient of a single loss.”","“Em hỏi đầu ra nào đang được lấy đạo hàm. J ở đây theo dõi dự báo, H theo dõi gradient của 1 điểm phạt.”"]],
    [["Do we need a full Hessian for a large network?","Mạng lớn có cần lưu cả Hessian?"],["“For one direction I’d compute the action of the Hessian on that direction. A million parameters would make a full table a trillion entries.”","“Nếu chỉ hỏi độ cong một hướng em tính tác động của Hessian lên hướng đó. 1 triệu tham số sẽ khiến bảng đầy đủ có nghìn tỉ ô.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-6-3-chuoi-nhieu-bien", "6.3 — The multivariable chain rule and computational graphs", "6.3 — Quy tắc chuỗi nhiều biến và đồ thị tính toán"),
  lien: [link("deep-learning", "dl-1-3-gradient-thuc-hanh", "1.3 — Computing gradients by hand, then by autograd", "1.3 — Tính gradient bằng tay, rồi bằng autograd")],
});
