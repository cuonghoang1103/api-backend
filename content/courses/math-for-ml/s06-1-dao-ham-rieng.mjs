import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow forecasts waits for two rooms with two separate controls. Turning either one changes the penalty, but each trial schedule is allowed only a small adjustment. We’ll measure the effect of each control, combine the results into an arrow and see why moving against that arrow brings the score down quickly.","LabFlow dự báo thời gian chờ ở hai phòng bằng hai nút chỉnh riêng. Vặn nút nào cũng thay đổi điểm phạt, nhưng mỗi lần thử lịch mới chỉ được dịch một quãng nhỏ. Ta sẽ đo tác dụng của từng nút, ghép chúng thành một mũi tên rồi xem vì sao đi ngược mũi ấy giúp giảm điểm phạt nhanh."],
  noiDung: [
    h("Two coordinates for one position",
      "Vì sao cần cả hai số phút lệch?"),
    p("Suppose LabFlow overestimates the wait by 2 minutes in A and 1 in B. Each room contributes half the squared error, giving 2²/2 = 2 points for A and 1²/2 = 0.5 for B, a total of 2.5. Why halve the sum? When we take the slope, the factor of 2 from differentiating the square cancels out.",
      "Giả sử LabFlow dự báo thừa 2 phút ở A và 1 phút ở B. Mỗi phòng chịu phạt bằng nửa bình phương số phút lệch, nên A góp 2²/2 = 2 điểm phạt và B góp 1²/2 = 0,5, tổng là 2,5. Vì sao lại chia đôi? Khi tính độ dốc, hệ số 2 sinh ra từ phép bình phương sẽ vừa khéo mất đi."),
    p("Call the signed errors x and y and the combined penalty L, written L(x, y) = (x² + y²)/2. Square each error separately, add the results and halve the sum. Stand a post over every pair of numbers with its height equal to the penalty and the tops trace a bowl. We’ll slice that bowl along a horizontal path through our current position.",
      "Gọi 2 sai lệch có dấu là x và y, điểm phạt chung là L, viết L(x, y) = (x² + y²)/2. Đọc là bình phương riêng từng sai lệch rồi cộng và chia 2. Nếu dựng một cọc trên mỗi cặp số, cọc cao bằng điểm phạt, đầu các cọc tạo thành mặt giống lòng bát. Ta sẽ cắt lòng bát ấy theo một đường ngang qua vị trí đang đứng."),
    h("Lock one control while measuring the other",
      "Khoá một nút để đo nút kia"),
    p("Hold B’s error at exactly one minute. When A is off by 1, 2 and then 3 minutes, the combined penalties are 1, 2.5 and 5. In the next picture the horizontal axis shows only A’s error and the vertical axis now measures penalty points. Find the straight line touching the curve in the middle.",
      "Giữ phòng B lệch đúng 1 phút. Khi A lệch 1, 2 rồi 3 phút, điểm phạt chung là 1, 2,5 rồi 5. Trên hình, trục ngang chỉ ghi sai lệch phòng A, trục đứng bây giờ là điểm phạt. Tìm đường thẳng chạm đường cong ở giữa."),
    hinh({x:[-1,3.5],y:[-.5,6],ve:[{ham:x=>(x*x+1)/2,tu:-1,den:3.2},{doan:[[.75,0],[3.5,5.5]],mau:'cam'},{diem:[[1,1],[2,2.5],[3,5]]}],truc:['A (min)','A (phút)','loss','điểm phạt']},'B stays one minute off. The tangent rises 2 points per minute.','B giữ lệch 1 phút. Tiếp tuyến tăng 2 điểm phạt mỗi phút.'),
    p("With B fixed, the central difference from Lesson 5.2 gives us the slope at minute 2. The readings at minutes 3 and 1 differ by 5 − 1 = 4 penalty points over 2 minutes, giving 2 points per minute. For a quadratic this is exactly the midpoint slope. Varying just one input while holding the others fixed gives the <strong>partial derivative</strong> with respect to that input.",
      "Giữ B cố định, ta có thể dùng sai phân trung tâm ở bài 5.2 để đo độ dốc tại phút 2. Hai đầu ở phút 3 và phút 1 cho chênh lệch 5 − 1 = 4 điểm phạt trên quãng 2 phút, tức 2 điểm phạt mỗi phút. Với đường bình phương, kết quả này đúng bằng độ dốc tại giữa. Cách chỉ thay một biến và giữ các biến còn lại cố định cho ta <strong>đạo hàm riêng</strong> theo biến ấy."),
    p("When only x changes, y² stays fixed, giving ∂L/∂x = x, read as the partial derivative of L with respect to x equals x. To measure along y, lock A at 2 minutes and try B at 0 and 2. The penalty rises from 2 to 4 over 2 minutes, giving a midpoint slope of 1. Likewise ∂L/∂y = y says the partial derivative with respect to y equals y.",
      "Khi chỉ đổi x, phần y² giữ nguyên nên ta viết ∂L/∂x = x, đọc là đạo hàm riêng của L theo x bằng x. Để đo theo y, khoá A ở 2 phút rồi thử cho B lệch 0 và 2 phút. Điểm phạt tăng từ 2 lên 4 trong 2 phút nên độ dốc ở giữa là 1. Tương tự, ∂L/∂y = y nghĩa là đạo hàm riêng theo y bằng y."),
    h("Look straight down",
      "Nhìn từ trên xuống"),
    p("Return to the map with both axes measured in minutes. Errors (2, 1) and (1, 2) both cost 2.5 because swapping the numbers preserves the sum of squares. Joining locations of equal height gives a <strong>contour</strong>, like a path around a hillside that never climbs. Look for the outer ring through both points and the arrow starting at (2, 1).",
      "Quay lại bản đồ có hai trục đều đo phút. Lệch (2, 1) hay (1, 2) đều phạt 2,5, vì đổi chỗ hai số không đổi tổng bình phương. Nối các điểm cùng độ cao được 1 <strong>đường đồng mức</strong>, giống đường men quanh sườn đồi mà không phải leo. Nhìn vòng ngoài đi qua cả hai điểm và mũi tên xuất phát ở (2, 1)."),
    hinh({x:[-3,5],y:[-3,3],vuong:true,ve:[{elip:[0,0],a:Math.sqrt(5),b:Math.sqrt(5)},{elip:[0,0],a:1,b:1,mau:'xam'},{diem:[[2,1],[1,2]]},{mui:[[2,1],[4,2]],mau:'cam',chu:'g'},{doan:[[1.5,2],[2.5,0]],net:'dut'}]},'The arrow points uphill at right angles to the dashed tangent.','Mũi tên chỉ lên dốc, vuông góc với tiếp tuyến đứt nét.'),
    p("Pack the two rates in control order to get (2, 1). This arrow of partial derivatives is the <strong>gradient</strong>, written ∇L = (∂L/∂x, ∂L/∂y). Read nabla L as the x slope followed by the y slope. Here the arrow happens to have the same entries as our position because we chose half the sum of squares.",
      "Xếp 2 độ dốc theo đúng thứ tự hai nút được (2, 1). Mũi tên chứa các đạo hàm riêng ấy gọi là <strong>gradient</strong>, viết ∇L = (∂L/∂x, ∂L/∂y). Đọc nabla L là lấy độ dốc theo x trước, theo y sau. Ở đây mũi tên tình cờ giống toạ độ điểm đứng vì ta chọn nửa tổng bình phương."),
    p("Raise A’s error by 0.1 minutes and reduce B’s by 0.2. The slopes predict about 2·0.1 = 0.2 extra points for A and a drop of 1·0.2 = 0.2 for B. They cancel in the first-order estimate from Lesson 5.4. The direction (1, −2) is perpendicular to (2, 1) because 2·1 + 1·(−2) = 0, but a straight walk along the tangent will still leave the curved contour.",
      "Giả sử ta tăng sai lệch A thêm 0,1 phút và giảm sai lệch B đi 0,2 phút. Dựa vào độ dốc, A góp thêm khoảng 2·0,1 = 0,2 điểm phạt, còn B bớt khoảng 1·0,2 = 0,2. Hai phần triệt tiêu trong xấp xỉ bậc một của bài 5.4. Hướng (1, −2) vuông góc với (2, 1) vì 2·1 + 1·(−2) = 0, nhưng đi thẳng mãi theo tiếp tuyến vẫn rời vòng đồng mức cong."),
    h("Why compare steps of equal length?",
      "Vì sao phải so cùng độ dài?"),
    p("Two full minutes usually change more than a tenth of a minute, so that comparison wouldn’t be fair. At equal lengths the predicted increase is the dot product of the gradient and the step, the pairwise products added as above. It equals the two lengths multiplied together and then multiplied by the cosine of their angle. Cosine is 1 in the same direction and −1 in opposite directions, so the gradient gives steepest ascent and its opposite steepest descent.",
      "Đi hẳn 2 phút thường thay đổi nhiều hơn đi 0,1 phút nên so như vậy không công bằng. Với cùng độ dài, phần tăng dự đoán là tích vô hướng của gradient và bước đi, tức nhân từng cặp rồi cộng như vừa làm. Tích này bằng độ dài 2 mũi nhân nhau rồi nhân cos của góc giữa chúng. Cos bằng một khi cùng chiều, bằng −1 khi ngược chiều, nên hướng lên nhanh nhất là gradient và hướng xuống nhanh nhất là chiều ngược lại."),
    p("Try three steps of half a minute each. The first reduces A, the second reduces B and the last heads towards the centre. Follow the tip that ends up closest to the origin, with the same scale on both axes.",
      "Thử ba bước cùng dài 0,5 phút. Bước thứ nhất giảm A, bước thứ hai giảm B, bước còn lại đi về tâm. Theo dõi đầu mũi nào nằm gần gốc nhất, mỗi trục trên hình đều dùng cùng thước."),
    hinh({x:[0,2.6],y:[-.25,1.75],vuong:true,ve:[{mui:[[2,1],[1.5,1]],chu:'A',lech:[-18,-10]},{mui:[[2,1],[2,.5]],chu:'B',mau:'cam'},{mui:[[2,1],[2-1/Math.sqrt(5),1-.5/Math.sqrt(5)]],mau:'la'},{doan:[[0,0],[1.4,.7]],net:'dut'}]},'The diagonal step follows the radius towards the centre.','Bước chéo đi theo bán kính hướng về tâm.'),
    p("To travel exactly 0.5 minutes towards the centre, divide (2, 1) by its length √5 to get a unit arrow and multiply by −0.5. The minus sign sends us against the uphill direction. This reduces both errors in a 2:1 ratio. Recomputing the penalty at each tip will show which direction wins.",
      "Muốn đi đúng 0,5 phút về tâm, ta chia (2, 1) cho độ dài √5 để được mũi dài 1 rồi nhân với −0,5. Dấu âm cho biết ta đi ngược chiều lên dốc. Bước này giảm cả hai sai lệch theo tỉ lệ 2:1. Tính lại điểm phạt ở từng đầu mũi sẽ cho biết hướng nào thắng."),
    chay(`import numpy as np
import matplotlib.pyplot as plt
def loss(z):
    return z @ z / 2
z = np.array([2., 1.])
for d in (*np.eye(2), z / np.linalg.norm(z)):
    print(round(loss(z - .5*d), 6))
t = np.linspace(-3, 3, 101)
X, Y = np.meshgrid(t, t)
L = (X**2 + Y**2)/2
fig = plt.figure(figsize=(9, 4))
ax = fig.add_subplot(121, projection="3d")
ax.plot_surface(X, Y, L, cmap="viridis")
ax.set(xlabel="A", ylabel="B", zlabel="L")
top = fig.add_subplot(122)
top.contour(X, Y, L, levels=[.5, 1, 2.5, 4])
top.set(aspect="equal", xlabel="A", ylabel="B")
fig.savefig("loss.png")
plt.close(fig)`, `1.625
2.125
1.506966`, 'python'),
    p("The loss function takes the error pair’s dot product with itself and halves it. Starting at z = (2, 1), the loop tries the two axes from eye and the diagonal divided by its length from norm. Going diagonally leaves 1.506966 penalty points, below 1.625 for changing A alone or 2.125 for changing B alone.",
      "Hàm loss lấy tích vô hướng của cặp sai lệch với chính nó rồi chia đôi. Từ z = (2, 1), vòng lặp thử hai hướng trục do eye tạo ra và hướng chéo đã chia cho độ dài norm. Dòng in cho thấy đi chéo còn 1,506966 điểm phạt, thấp hơn 1,625 khi chỉ sửa A hay 2,125 khi chỉ sửa B."),
    p("For the plot, linspace takes 101 marks from −3 to 3 and meshgrid pairs them into X and Y for the heights L. In the first panel plot_surface builds the bowl. In the second, contour draws four level curves and set keeps the scales equal so the circles don’t stretch into ellipses. Open loss.png to see the bottom of the bowl and the centre of all four circles at the origin.",
      "Để vẽ, linspace lấy 101 mốc từ −3 đến 3, rồi meshgrid ghép mọi cặp X, Y để tính độ cao L. Trong hình có hai ô, plot_surface dựng lòng bát ở ô đầu, còn contour vẽ 4 đường đồng mức ở ô sau. Dòng set giữ hai trục cùng tỉ lệ để vòng tròn không bị kéo thành elip. Mở loss.png sau khi chạy, ta thấy đáy bát và tâm các vòng đều ở gốc."),
    loi("Switching B to seconds and treating one second like one minute changes the meaning of a unit step. A unit step on B now changes waiting time by 1 second, while a unit step on A changes it by 60 seconds. To compare the controls, use the same time unit before measuring step lengths and comparing slopes.",
      "Đổi trục B sang giây rồi coi 1 giây dài ngang 1 phút sẽ làm thay đổi nghĩa của bước dài 1. Khi đó một bước trên trục B chỉ đổi 1 giây chờ, còn một bước trên A đổi tới 60 giây. Muốn so tác dụng của hai nút, ta cần đổi về cùng đơn vị trước khi tính độ dài bước và so độ dốc."),
    h("From two controls to a whole model",
      "Từ hai nút tới cả một mô hình"),
    p("The two controls could be offsets a model adds to its initial waiting time estimates. Give every room its own offset and add ten rooms and the arrow now has 12 entries. You don’t have to draw 12 dimensions to test the seventh entry. Just trace which forecasts change with the seventh offset and keep the other eleven offsets fixed.",
      "Hai nút vừa rồi có thể là hai số bù mà mô hình cộng vào thời gian chờ ban đầu. Nếu mỗi phòng có một số bù và có thêm 10 phòng, mũi tên sẽ có 12 thành phần. Ta không cần vẽ nổi 12 chiều mới kiểm được thành phần thứ 7. Chỉ cần lần theo xem đổi số bù thứ 7 làm dự báo nào đổi và giữ nguyên 11 số còn lại."),
    p("When a parameter is shared across rooms, even holding all other parameters fixed can change several forecasts at once. Adding one minute of preparation to both A and B brings in both slopes, 2 and 1, for a total of 3 points per minute. This is where we’ll need to track multiple paths from a single number.",
      "Khi một hệ số dùng chung cho nhiều phòng, giữ các hệ số khác cố định vẫn có thể làm nhiều dự báo thay đổi cùng lúc. Chẳng hạn cộng thêm 1 phút chuẩn bị cho cả A và B thì hai phòng cùng góp vào độ dốc, tổng là 2 + 1 = 3 điểm phạt mỗi phút. Đây là chỗ ta sẽ cần theo dõi nhiều đường đi của cùng một con số."),
  ],
  phut: 30, may: true,
  viec: [
    ["Make errors in B cost four times as much as before. Recompute the gradient at (2, 1) and measure both partial derivatives by perturbing one coordinate at a time.","Cho sai số B bị phạt gấp 4 như trước. Tính lại gradient tại (2, 1) và đo 2 đạo hàm riêng bằng cách thay từng toạ độ."],
    ["Compare subtracting a tenth of the gradient with subtracting the entire gradient. Explain why the same direction can give a higher score.","So bước trừ 0,1 gradient với bước trừ nguyên gradient. Giải thích vì sao cùng hướng lại có thể làm điểm phạt tăng."],
  ],
  giai: [
    p("B contributes twice y squared, so its slope is 4 times y. The gradient becomes (2, 4) and no longer matches the position. The initial penalty is 4, the small move reaches (1.8, 0.6) and the large one (0, −3).",
      "Phần của B là hai lần y bình phương nên dốc 4 lần y. Gradient thành (2, 4), không còn trùng vị trí. Điểm phạt ban đầu là 4, bước nhỏ đưa tới (1,8; 0,6), bước lớn tới (0, −3)."),
    chay(`import numpy as np
def loss(z):
    x, y = z
    return (x*x + 4*y*y)/2
z = np.array([2., 1.])
h = 1e-5
g = np.array([(loss(z+h*d)-loss(z-h*d))/(2*h) for d in np.eye(2)])
print(g.round(6))
for step in (.1, 1.):
    print(round(loss(z-step*g), 6))`, `[2. 4.]
2.34
18.0`, 'python'),
    p("The new loss unpacks x and y and multiplies B’s squared error by 4 before halving the sum. From z the g line uses the two directions in eye to measure each slope by central differences. Subtracting 0.1 and then 1 times the gradient gives penalties of 2.34 and 18. The big step crosses the low region and climbs the other side, so even the right direction needs a short enough step.",
      "Hàm loss mới tách x, y rồi nhân phần bình phương của B với 4 trước khi chia đôi. Từ z, dòng g dùng hai hướng của eye để đo riêng từng độ dốc bằng sai phân trung tâm. Vòng lặp trừ lần lượt 0,1 và một lần gradient, cho điểm phạt 2,34 rồi 18. Bước lớn đi xuyên qua vùng đáy rồi leo cao ở phía bên kia, nên hướng đúng vẫn cần đi đủ ngắn."),
  ],
  tuKiem: [
    [["What stays fixed in the partial for A?","Đạo hàm riêng theo A giữ gì cố định?"],["B stays at its current value. Moving both would measure a combined effect.","Giữ B ở giá trị đang xét. Nếu đổi cả hai sẽ đo tác dụng gộp."]],
    [["What loss goes with radius 1?","Vòng tròn bán kính 1 ứng với mức phạt bao nhiêu?"],["The squares sum to 1. Halving gives 0.5 points.","Tổng 2 bình phương bằng 1. Chia đôi được 0,5 điểm phạt."]],
    [["Does the gradient point downhill?","Gradient chỉ về đáy không?"],["When nonzero it indicates fastest ascent. Try its opposite for descent.","Nó chỉ chiều tăng nhanh nhất khi gradient khác 0. Muốn giảm ta thử chiều ngược."]],
    [["Does following a tangent preserve loss forever?","Đi theo tiếp tuyến giữ nguyên loss mãi không?"],["Only the first-order change is 0. The straight line soon leaves the circle.","Chỉ thay đổi bậc một bằng 0. Đường thẳng sớm rời vòng tròn."]],
  ],
  phongVan: [
    [["How would you check a multidimensional gradient?","Em kiểm gradient nhiều chiều thế nào?"],["“I’d hold the other entries fixed and probe both sides of each selected variable. I’d compare both signs and sizes.”","“Em giữ nguyên các biến còn lại và đo hai phía từng biến được chọn. Em đối chiếu cả dấu lẫn độ lớn.”"]],
    [["Why normalise a trial direction?","Vì sao chuẩn hoá hướng khi thử?"],["“I want every candidate to travel the same distance. Otherwise I might mistake a longer step for a better direction.”","“Em muốn mọi ứng viên đi cùng quãng đường. Nếu không em có thể nhầm tác dụng của bước dài với hướng tốt.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-6-2-jacobian-hessian", "6.2 — Jacobian and Hessian matrices", "6.2 — Ma trận Jacobian và Hessian"),
  lien: [link("deep-learning", "dl-1-3-gradient-thuc-hanh", "1.3 — Computing gradients by hand, then by autograd", "1.3 — Tính gradient bằng tay, rồi bằng autograd")],
});
