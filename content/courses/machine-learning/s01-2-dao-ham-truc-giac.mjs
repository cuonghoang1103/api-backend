import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["A group uses the room for exactly 50 minutes. Our model predicts 53. What happens to the penalty if we nudge the prediction upward? Today you’ll learn to read the slope of a curve and see why someone training a model needs both its direction and its size.", "Một nhóm dùng phòng đúng 50 phút, còn mô hình của mình đoán 53. Nếu chỉnh dự đoán lên một chút, điểm phạt sẽ đổi ra sao? Hôm nay bạn sẽ đọc được hướng dốc trên đồ thị và biết vì sao người huấn luyện mô hình cần cả dấu lẫn độ lớn của con số ấy."],
  noiDung: [
    h("Putting a number on the error", "Đo sai bằng một con số"),
    p("In the data from lesson 0.3, minutes_used records actual duration for people who arrive. To isolate the effect of a single adjustment, we’ll invent a booking with a convenient outcome of 50 minutes. See how the column is generated in " + duLieu[0], "Trong bộ dữ liệu ở bài 0.3, minutes_used là số phút thật khi người đặt có tới. Để nhìn rõ tác dụng của một lần chỉnh, mình lấy riêng một ví dụ giả định có kết quả tròn 50 phút. Cách sinh cột này nằm ở " + duLieu[1]),
    p("The desk dislikes both long idle gaps and queues of groups waiting for each other. Let’s penalize errors in either direction equally and make large misses expensive. Predictions of 48 and 52 are both off by two minutes, giving four penalty points. Being off by three costs nine.", "Người trực khó chịu cả khi lịch trống quá lâu lẫn khi hai nhóm phải chờ nhau. Mình muốn phạt hai kiểu đoán sai như nhau và phạt nặng hơn khi sai nhiều. Đoán 48 hay 52 đều lệch hai phút, lấy hai nhân hai được bốn điểm, còn lệch ba phút thì mất chín điểm."),
    p("The penalty that guides learning is called a loss function. We write L(t) = (t − 50)² and read it as the loss L at prediction t, equal to the square of the difference between t and the actual 50 minutes. Check the bottom of the curve and the two dots on either side.", "Điểm phạt dùng để hướng dẫn việc học gọi là hàm mất mát, hay loss. Ta viết L(t) = (t − 50)², đọc là điểm L ứng với dự đoán t bằng bình phương hiệu giữa t và 50 phút thật. Hãy nhìn đáy đường cong và hai chấm ở hai bên để kiểm lại phép tính trên."),
    hinh({"x": [46, 54], "y": [0, 17], "truc": ["Minutes", "Phút", "Loss", "Điểm"], "ve": [{"ham": (t) => (t - 50) ** 2}, {"diem": [[48, 4], [50, 0], [52, 4]], "mau": "cam"}]}, "Predictions equally far from 50 receive equal penalties.", "Hai dự đoán cách 50 một khoảng bằng nhau chịu cùng mức phạt."),
    p("A penalty of four alone leaves us guessing which way to move. Put a finger on the right dot and slide it a little to the right. The curve rises, so we want to move in the opposite direction.", "Nhìn riêng điểm phạt bốn, ta chưa biết cần tăng hay giảm dự đoán. Muốn tìm đường xuống, hãy đặt ngón tay ở chấm bên phải và trượt sang phải một chút. Đường cong đi lên, vì vậy ở đây ta cần làm ngược lại."),
    h("Measuring slope at one point", "Đo độ dốc tại một chỗ"),
    p("Going from 52 to 53 raises the penalty from four to nine, a change of five points per minute. Going only to 52.1 gives 4.41, a rise of 0.41 in a tenth of a minute, or 4.1 points per minute. The longer interval reaches a steeper part of the curve.", "Từ 52 lên 53, điểm tăng từ bốn lên chín, tức năm điểm cho một phút. Nhưng nếu chỉ lên 52,1 thì điểm mới là 4,41, tăng 0,41 trong một phần mười phút, tương đương 4,1 điểm mỗi phút. Hai phép đo khác nhau vì đoạn đường dài hơn đã đi tới chỗ dốc hơn."),
    p("The derivative is the slope we approach as we shrink the measurement interval around a point. On this curve it is four at 52 and negative four at 48. Watch the straight line touching the curve at 52. Moving one minute across raises that line by four points.", "Đạo hàm là độ dốc ta tiến gần tới khi thu ngắn khoảng đo quanh điểm đang xét. Với đường cong này, tại 52 nó bằng bốn, còn tại 48 bằng âm bốn. Nhìn đường thẳng chạm đường cong ở 52, bạn sẽ thấy cứ đi ngang một phút thì đường thẳng ấy cao thêm bốn điểm."),
    hinh({"x": [49, 54], "y": [0, 17], "truc": ["Minutes", "Phút", "Loss", "Điểm"], "ve": [{"ham": (t) => (t - 50) ** 2}, {"doan": [[51, 0], [54, 12]], "mau": "cam"}, {"diem": [[52, 4], [53, 9]], "mau": "la"}]}, "The orange line gives the slope at 52. The point at 53 sits above it.", "Đường cam cho độ dốc tại 52, còn chấm ở 53 nằm cao hơn đường ấy."),
    p("The slope is a local guide to small changes. To check it in Python, we’ll take two points equally spaced around 52 and divide the difference in loss by the distance between them.", "Vậy độ dốc chỉ dự báo tốt cho một thay đổi nhỏ quanh chỗ đang đứng. Để kiểm bằng Python, mình tính hai điểm cách đều 52 rồi lấy chênh lệch điểm phạt chia cho khoảng cách giữa chúng."),
    chay(`def loss(t):
    return (t - 50) ** 2

for t in [48, 50, 52]:
    h = 0.1
    slope = (loss(t + h) - loss(t - h)) / (2 * h)
    print(t, loss(t), round(slope, 2))`, `48 4 -4.0
50 0 0.0
52 4 4.0`, "python"),
    p("The loss function scores one prediction. The loop centers t to the left, at the bottom and to the right, using an offset h of 0.1 minute. The endpoints are 0.2 minutes apart, hence twice h in the denominator. The print call rounds the result for readability.", "Hàm loss tính điểm cho một dự đoán. Vòng lặp đặt tâm t lần lượt bên trái, giữa và bên phải đáy, mỗi lần lấy khoảng h bằng 0,1 phút. Hai đầu cách nhau 0,2 phút nên mẫu số là hai lần h, còn dòng in làm tròn để dễ đọc."),
    p("With two controls, such as base minutes and extra minutes per person, we hold one fixed while measuring the slope for the other. The list of those partial slopes is the gradient. Training a language model likewise requires knowing which way each weight would move the loss.", "Nếu có hai núm chỉnh, chẳng hạn số phút cơ bản và số phút cộng thêm mỗi người, ta giữ một núm đứng yên để đo độ dốc theo núm kia. Danh sách các độ dốc riêng ấy gọi là gradient. Khi huấn luyện mô hình ngôn ngữ, máy cũng cần biết mỗi trọng số góp phần làm điểm phạt đổi theo hướng nào."),
    loi("A zero derivative can look like proof that we found the best point. The very top of a rounded hill also has zero slope, so inspect nearby points before drawing that conclusion.", "Thấy đạo hàm bằng không, ta dễ kết luận đã tìm được điểm tốt nhất. Trên một đỉnh đồi tròn, độ dốc ngay đỉnh cũng bằng không, nên cần nhìn thêm các điểm lân cận."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Set the base to 40 minutes and add six per person for a group of two. Compute the penalty and increase each control by one separately while holding the other fixed.", "Đặt mức cơ bản là 40 phút và cộng sáu phút cho mỗi người trong nhóm hai người. Tính điểm phạt rồi thử tăng từng núm thêm một đơn vị, giữ núm kia đứng yên."],
    ["Use symmetric measurements to estimate both slopes. Explain why the second control has a stronger effect.", "Dùng khoảng đo đối xứng như trong bài để ước lượng hai độ dốc. Giải thích vì sao núm thứ hai nhạy hơn."],
  ],
  giai: [
    p("The initial prediction is 52 and costs four points. Raising the base gives 53, whereas raising the per-person allowance gives 54 because there are two people. The last line measures each direction around the same starting point.", "Dự đoán ban đầu là 52 nên mất bốn điểm. Tăng mức cơ bản đưa dự đoán lên 53, còn tăng phần mỗi người đưa nó lên 54 vì có hai người. Dòng cuối đo riêng hai hướng quanh cùng điểm xuất phát."),
    chay(`def loss(base, extra):
    return (base + 2 * extra - 50) ** 2

print(loss(40, 6), loss(41, 6), loss(40, 7))
print((loss(41, 6) - loss(39, 6)) / 2, (loss(40, 7) - loss(40, 5)) / 2)`, `4 9 16
4.0 8.0`, "python"),
  ],
  tuKiem: [
    [["Is the penalty measured in minutes?", "Điểm phạt có đơn vị phút không?"], ["Squaring the error gives squared minutes. Calling it a penalty avoids confusing nine points with a nine-minute error.", "Ta đã bình phương số phút sai nên đơn vị là phút bình phương. Gọi là điểm phạt giúp tránh hiểu nhầm chín điểm là sai chín phút."]],
    [["Which way should we move at 48 with a negative slope?", "Dốc âm ở 48 gợi ý chỉnh theo hướng nào?"], ["A small increase lowers the loss. The curve slopes downward from left to right there.", "Tăng dự đoán một chút sẽ giảm điểm phạt. Đường cong đi xuống khi đọc từ trái sang phải ở vị trí ấy."]],
    [["Why divide by twice h?", "Tại sao chia cho hai lần h?"], ["Each endpoint is h away from the center. The distance between them is therefore twice h.", "Mỗi đầu nằm cách tâm một khoảng h. Tổng khoảng cách giữa chúng vì thế là hai lần h."]],
    [["How many gradient entries do two controls produce?", "Gradient có mấy thành phần khi có hai núm?"], ["There are two entries, one for each direction. We keep the other control fixed while measuring either one.", "Có hai thành phần, mỗi thành phần đo một hướng. Khi đo một hướng ta giữ núm kia cố định."]],
  ],
  phongVan: [
    [["How would you explain a derivative to a teammate?", "Bạn giải thích đạo hàm cho đồng đội thế nào?"], ["“I’d ask what happens to the penalty when we nudge the prediction upward and how quickly it changes. A derivative answers both questions locally.”", "“Tôi sẽ hỏi nếu tăng dự đoán một chút thì điểm phạt tăng hay giảm và nhanh đến đâu. Đạo hàm trả lời cả hai phần ngay tại vị trí đang xét.”"]],
    [["Why not use the rise from 52 to 53 as the derivative?", "Vì sao không dùng mức tăng từ 52 tới 53 làm đạo hàm?"], ["“That gives the average slope over an interval. I’d shorten the interval because the slope changes along the curve.”", "“Đó là độ dốc trung bình trên cả đoạn. Tôi sẽ thu nhỏ khoảng đo vì độ dốc thay đổi dọc theo đường cong.”"]],
  ],
  tiep: link("machine-learning", "ml-1-3-gradient-descent-truc-giac", "1.3 — Quick review: gradient descent, intuitively", "1.3 — Ôn nhanh: gradient descent, hiểu một cách trực giác"),
  lien: [
    link("math-for-ml", "math-ml-5-2-dao-ham", "5.2 — The derivative: slope, rate of change and numerical derivatives", "5.2 — Đạo hàm: độ dốc, tốc độ thay đổi và đạo hàm số"),
    link("math-for-ml", "math-ml-6-1-dao-ham-rieng", "6.1 — Partial derivatives and the gradient vector", "6.1 — Đạo hàm riêng và vector gradient"),
  ],
});
