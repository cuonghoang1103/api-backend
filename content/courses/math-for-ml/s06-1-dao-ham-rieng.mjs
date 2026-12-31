import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["LabFlow forecasts waits for two rooms with two separate controls. Turning either one changes the penalty, but each trial schedule is allowed only a small adjustment. We’ll measure the effect of each control, combine the results into an arrow and see why moving against that arrow brings the score down quickly.","LabFlow dự báo thời gian chờ ở hai phòng bằng hai nút chỉnh riêng. Vặn nút nào cũng thay đổi điểm phạt, nhưng mỗi lần thử lịch mới chỉ được dịch một quãng nhỏ. Ta sẽ đo tác dụng của từng nút, ghép chúng thành một mũi tên rồi xem vì sao đi ngược mũi ấy giúp giảm điểm nhanh."],
  noiDung: [
    h("Two coordinates for one position",
      "Một chỗ đứng cần hai con số"),
    p("Suppose the estimate for A is two minutes too high and the estimate for B is one minute too high. Each room contributes half its squared time error. A contributes two points and B half a point, for a total of 2.5. The half is convenient because it will cancel the factor of two when we take a slope.",
      "Giả sử dự báo phòng A đang thừa hai phút, phòng B thừa một phút. Mỗi phòng chịu phạt bằng nửa bình phương số phút lệch. A góp hai điểm và B góp nửa điểm, tổng là 2,5. Chia đôi để lúc tính độ dốc, hệ số hai của bình phương vừa khéo mất đi."),
    p("Call the signed errors x and y and the combined penalty L, written L(x, y) = (x² + y²)/2. Square each error separately, add the results and halve the sum. Stand a post over every pair of numbers with its height equal to the penalty and the tops trace a bowl. We’ll slice that bowl along a horizontal path through our current position.",
      "Gọi hai sai lệch có dấu là x và y, điểm phạt chung là L, viết L(x, y) = (x² + y²)/2. Đọc là bình phương riêng từng sai lệch rồi cộng và chia hai. Nếu dựng một cọc trên mỗi cặp số, cọc cao bằng điểm phạt, đầu các cọc tạo thành mặt giống lòng bát. Ta sẽ cắt lòng bát ấy theo một đường ngang qua vị trí đang đứng."),
    h("Lock one control while measuring the other",
      "Khoá một nút để đo nút kia"),
    p("Hold B’s error at exactly one minute. When A is off by one, two and then three minutes, the combined scores are one, 2.5 and five. In the next picture the horizontal axis shows only A’s error and the vertical axis now measures penalty points. Find the straight line touching the curve in the middle.",
      "Giữ phòng B lệch đúng một phút. Khi A lệch một, hai rồi ba phút, số điểm chung là một, 2,5 rồi năm. Trên hình, trục ngang chỉ ghi sai lệch phòng A, trục đứng bây giờ là điểm phạt. Tìm đường thẳng chạm đường cong ở giữa."),
    hinh({x:[-1,3.5],y:[-.5,6],ve:[{ham:x=>(x*x+1)/2,tu:-1,den:3.2},{doan:[[.75,0],[3.5,5.5]],mau:'cam'},{diem:[[1,1],[2,2.5],[3,5]]}],truc:['A (min)','A (phút)','loss','điểm phạt']},'B stays one minute off. The tangent rises two points per minute.','B giữ lệch một phút. Tiếp tuyến tăng hai điểm mỗi phút.'),
    p("Use three and one minutes as the endpoints of a central difference and five minus one divided by two gives two points per minute. For a quadratic this equals the slope at the midpoint. A slope measured while varying just one input and keeping all the others fixed is a <strong>partial derivative</strong>.",
      "Lấy hai đầu ba và một phút để tính sai phân trung tâm, năm trừ một chia hai được hai điểm mỗi phút. Với đường bình phương kết quả này trùng độ dốc tại giữa. Độ dốc khi chỉ thay một biến và giữ các biến khác cố định gọi là <strong>đạo hàm riêng</strong>."),
    p("Write ∂L/∂x = x and read it as the partial derivative of L with respect to x equals x. The curled ∂ reminds us that the y squared term is being treated as a constant. Lock A at two minutes and vary B and ∂L/∂y = y, which is one at our position. Check the endpoints with B at zero and two and the penalty rises from two to four over two minutes.",
      "Viết ∂L/∂x = x, đọc là đạo hàm riêng của L theo x bằng x. Dấu ∂ nhắc rằng phần y bình phương đang được coi như số cố định. Khoá A ở hai phút và đổi B thì ∂L/∂y = y, bằng một tại chỗ đang xét. Thử nhẩm hai đầu B bằng không và hai, điểm từ hai lên bốn trong hai phút."),
    h("Look straight down",
      "Nhìn từ trên xuống"),
    p("Return to the map with both axes measured in minutes. Errors (2, 1) and (1, 2) both cost 2.5 because swapping the numbers preserves the sum of squares. Joining locations of equal height gives a <strong>contour</strong>, like a path around a hillside that never climbs. Look for the outer ring through both points and the arrow starting at (2, 1).",
      "Quay lại bản đồ có hai trục đều đo phút. Lệch (2, 1) hay (1, 2) đều phạt 2,5, vì đổi chỗ hai số không đổi tổng bình phương. Nối các điểm cùng độ cao được một <strong>đường đồng mức</strong>, giống đường men quanh sườn đồi mà không phải leo. Nhìn vòng ngoài đi qua cả hai điểm và mũi tên xuất phát ở (2, 1)."),
    hinh({x:[-3,5],y:[-3,3],vuong:true,ve:[{elip:[0,0],a:Math.sqrt(5),b:Math.sqrt(5)},{elip:[0,0],a:1,b:1,mau:'xam'},{diem:[[2,1],[1,2]]},{mui:[[2,1],[4,2]],mau:'cam',chu:'g'},{doan:[[1.5,2],[2.5,0]],net:'dut'}]},'The arrow points uphill at right angles to the dashed tangent.','Mũi tên chỉ lên dốc, vuông góc với tiếp tuyến đứt nét.'),
    p("Pack the two rates in control order to get (2, 1). This arrow of partial derivatives is the <strong>gradient</strong>, written ∇L = (∂L/∂x, ∂L/∂y). Read nabla L as the x slope followed by the y slope. Here the arrow happens to have the same entries as our position because we chose half the sum of squares.",
      "Xếp hai độ dốc theo đúng thứ tự hai nút được (2, 1). Mũi tên chứa các đạo hàm riêng ấy gọi là <strong>gradient</strong>, viết ∇L = (∂L/∂x, ∂L/∂y). Đọc nabla L là lấy độ dốc theo x trước, theo y sau. Ở đây mũi tên tình cờ giống toạ độ điểm đứng vì ta chọn nửa tổng bình phương."),
    p("Raise A by 0.1 and lower B by 0.2 and A’s contribution rises by about 0.2 while B’s falls by about 0.2. The first-order changes cancel. The direction (1, −2) is perpendicular to (2, 1) because multiplying corresponding entries and adding gives zero. A straight walk along the tangent can still climb slightly because the contour bends.",
      "Nếu nhích A lên 0,1 và B xuống 0,2, phần phạt do A tăng xấp xỉ 0,2, phần do B giảm xấp xỉ 0,2. Hai phần triệt tiêu ở bậc một. Hướng đi (1, −2) vuông góc với (2, 1) vì nhân từng cặp rồi cộng được không. Đi thẳng theo tiếp tuyến vẫn có thể hơi lên dốc vì vòng đồng mức cong."),
    h("Why compare steps of equal length?",
      "Vì sao phải so cùng độ dài?"),
    p("Two full minutes usually change more than a tenth of a minute, so that comparison wouldn’t be fair. At equal lengths the predicted increase is the dot product of the gradient and the step, the pairwise products added as above. It equals the two lengths multiplied together and then multiplied by the cosine of their angle. Cosine is one in the same direction and minus one in opposite directions, so the gradient gives steepest ascent and its opposite steepest descent.",
      "Đi hẳn hai phút thường thay đổi nhiều hơn đi một phần mười phút nên so như vậy không công bằng. Với cùng độ dài, phần tăng dự đoán là tích vô hướng của gradient và bước đi, tức nhân từng cặp rồi cộng như vừa làm. Tích này bằng độ dài hai mũi nhân nhau rồi nhân cos của góc giữa chúng. Cos bằng một khi cùng chiều, bằng âm một khi ngược chiều, nên hướng lên nhanh nhất là gradient và hướng xuống nhanh nhất là chiều ngược lại."),
    p("Try three steps of half a minute each. The first reduces A, the second reduces B and the last heads towards the centre. Follow the tip that ends up closest to the origin, with the same scale on both axes.",
      "Thử ba bước cùng dài nửa phút. Bước thứ nhất giảm A, bước thứ hai giảm B, bước còn lại đi về tâm. Theo dõi đầu mũi nào nằm gần gốc nhất, mỗi trục trên hình đều dùng cùng thước."),
    hinh({x:[0,2.6],y:[-.25,1.75],vuong:true,ve:[{mui:[[2,1],[1.5,1]],chu:'A',lech:[-18,-10]},{mui:[[2,1],[2,.5]],chu:'B',mau:'cam'},{mui:[[2,1],[2-1/Math.sqrt(5),1-.5/Math.sqrt(5)]],mau:'la'},{doan:[[0,0],[1.4,.7]],net:'dut'}]},'The diagonal step follows the radius towards the centre.','Bước chéo đi theo bán kính hướng về tâm.'),
    p("The diagonal step reduces both errors in a two-to-one ratio. Divide (2, 1) by the square root of five to get a unit arrow, then multiply by negative one half for exactly half a minute downhill. Recomputing the penalty at each tip checks the visual prediction.",
      "Bước chéo giảm cả hai sai lệch theo tỉ lệ hai trên một. Chia (2, 1) cho căn năm để được mũi dài một rồi nhân âm nửa để đi xuống đúng nửa phút. Tính lại điểm từng đầu mũi sẽ kiểm được dự đoán bằng mắt."),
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
    p("The loss function takes the vector’s dot product with itself and halves it. The identity from eye gives the axis directions and norm measures length to normalise the diagonal. The meshgrid call pairs all coordinates for the three-dimensional surface and its overhead contours. Open the saved plot to see a bowl beside concentric circles, with both the bottom and the centre at the origin.",
      "Hàm loss lấy tích vô hướng của vector với chính nó rồi chia đôi. eye cho hai hướng trục, norm đo độ dài để chuẩn hoá mũi chéo. meshgrid ghép mọi cặp toạ độ trên lưới cho cả mặt ba chiều và các đường đồng mức nhìn từ trên. Mở tệp ảnh sẽ thấy một lòng bát nằm cạnh các vòng tròn cùng tâm, đáy và tâm đều ở gốc."),
    loi("Switching B to seconds and treating one second like one minute changes the meaning of a unit step. Our steepest direction uses ordinary Euclidean distance with matching axis units. In a model with many features, record the scales before comparing the sizes of derivatives.",
      "Đổi trục B sang giây rồi coi một giây dài ngang một phút sẽ làm thay đổi nghĩa của bước dài một. Hướng dốc nhất vừa tìm dùng khoảng cách thông thường với hai trục cùng đơn vị. Trong mô hình nhiều đặc trưng, cần ghi rõ thang đo trước khi so độ lớn các đạo hàm."),
    h("From two controls to a whole model",
      "Từ hai nút tới cả một mô hình"),
    p("The two controls could be offsets a model adds to its initial waiting time estimates. Give every room its own offset and add ten rooms and the arrow now has twelve entries. You don’t have to draw twelve dimensions to test the seventh entry. Just trace which forecasts change with the seventh offset and keep the other eleven offsets fixed.",
      "Hai nút vừa rồi có thể là hai số bù mà mô hình cộng vào thời gian chờ ban đầu. Nếu mỗi phòng có một số bù và có thêm mười phòng, mũi tên sẽ có mười hai thành phần. Ta không cần vẽ nổi mười hai chiều mới kiểm được thành phần thứ bảy. Chỉ cần lần theo xem đổi số bù thứ bảy làm dự báo nào đổi và giữ nguyên mười một số còn lại."),
    p("When a parameter is shared across rooms, even holding all other parameters fixed can change several forecasts at once. Adding one minute of preparation to both A and B brings in both slopes, two and one, for a total of three points per minute. This is where we’ll need to track multiple paths from a single number.",
      "Khi một hệ số dùng chung cho nhiều phòng, giữ các hệ số khác cố định vẫn có thể làm nhiều dự báo thay đổi cùng lúc. Chẳng hạn cộng thêm một phút chuẩn bị cho cả A và B thì hai độ dốc hai và một cùng góp vào, tổng là ba điểm mỗi phút. Đây là chỗ ta sẽ cần theo dõi nhiều đường đi của cùng một con số."),
  ],
  phut: 30, may: true,
  viec: [
    ["Make errors in B cost four times as much as before. Recompute the gradient at (2, 1) and measure both partial derivatives by perturbing one coordinate at a time.","Cho sai số B bị phạt gấp bốn như trước. Tính lại gradient tại (2, 1) và đo hai đạo hàm riêng bằng cách thay từng toạ độ."],
    ["Compare subtracting a tenth of the gradient with subtracting the entire gradient. Explain why the same direction can give a higher score.","So bước trừ một phần mười gradient với bước trừ nguyên gradient. Giải thích vì sao cùng hướng lại có thể làm điểm tăng."],
  ],
  giai: [
    p("B contributes twice y squared, so its slope is four times y. The gradient becomes (2, 4) and no longer matches the position. The starting score is four, the small move reaches (1.8, 0.6) and the large one (0, −3).",
      "Phần của B là hai lần y bình phương nên dốc bốn lần y. Gradient thành (2, 4), không còn trùng vị trí. Điểm đầu là bốn, bước nhỏ đưa tới (1,8; 0,6), bước lớn tới (0, −3)."),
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
    p("The large step goes through the low region and climbs the opposite side. The gradient suggests a good local direction and leaves the distance to travel as a separate question.",
      "Bước lớn đi xuyên qua vùng đáy rồi leo cao ở phía bên kia. Gradient cho hướng tốt tại chỗ, còn đi xa bao nhiêu là câu hỏi khác."),
  ],
  tuKiem: [
    [["What stays fixed in the partial for A?","Đạo hàm riêng theo A giữ gì cố định?"],["B stays at its current value. Moving both would measure a combined effect.","Giữ B ở giá trị đang xét. Nếu đổi cả hai sẽ đo tác dụng gộp."]],
    [["What loss goes with radius one?","Vòng tròn bán kính một ứng với điểm nào?"],["The squares sum to one. Halving gives half a point.","Tổng hai bình phương bằng một. Chia đôi được nửa điểm."]],
    [["Does the gradient point downhill?","Gradient chỉ về đáy không?"],["When nonzero it indicates fastest ascent. Try its opposite for descent.","Nó chỉ chiều tăng nhanh nhất khi khác không. Muốn giảm ta thử chiều ngược."]],
    [["Does following a tangent preserve loss forever?","Đi theo tiếp tuyến giữ nguyên loss mãi không?"],["Only the first-order change is zero. The straight line soon leaves the circle.","Chỉ thay đổi bậc một bằng không. Đường thẳng sớm rời vòng tròn."]],
  ],
  phongVan: [
    [["How would you check a multidimensional gradient?","Em kiểm gradient nhiều chiều thế nào?"],["“I’d hold the other entries fixed and probe both sides of each selected variable. I’d compare both signs and sizes.”","“Em giữ nguyên các biến còn lại và đo hai phía từng biến được chọn. Em đối chiếu cả dấu lẫn độ lớn.”"]],
    [["Why normalise a trial direction?","Vì sao chuẩn hoá hướng khi thử?"],["“I want every candidate to travel the same distance. Otherwise I might mistake a longer step for a better direction.”","“Em muốn mọi ứng viên đi cùng quãng đường. Nếu không em có thể nhầm tác dụng của bước dài với hướng tốt.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-6-2-jacobian-hessian", "6.2 — Jacobian and Hessian matrices", "6.2 — Ma trận Jacobian và Hessian"),
  lien: [link("deep-learning", "dl-1-3-gradient-thuc-hanh", "1.3 — Computing gradients by hand, then by autograd", "1.3 — Tính gradient bằng tay, rồi bằng autograd")],
});
