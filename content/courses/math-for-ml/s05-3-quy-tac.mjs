import { bai, p, h, chay, loi, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["Moving a LabFlow appointment changes how many people are still waiting and that count in turn affects a penalty. Expanding the whole calculation again every time we add a stage makes it easy to lose a sign. We’ll work stage by stage to find out how much one minute at the start changes the score at the end.","Mỗi phút đổi lịch ở LabFlow làm số người còn chờ thay đổi, rồi số người ấy lại quyết định điểm phạt. Nếu phải khai triển lại cả phép tính mỗi lần thêm một khâu thì rất dễ sót dấu. Bài này tách từng khâu để tính xem một phút ở đầu dây làm thay đổi bao nhiêu điểm ở cuối dây."],
  noiDung: [
    h("Two changes in the same minute",
      "Hai việc cùng đổi trong một phút"),
    p("Suppose three people are waiting and each has incurred two penalty points. That makes six. A minute later four people are waiting at three points each, making twelve. Why can’t we just add one person and one point to work out the increase? Look at the rectangle with people along one edge and points per person along the other.",
      "Giả sử có ba người chờ, mỗi người đang chịu hai điểm phạt. Tổng là sáu. Một phút sau có bốn người và mỗi người chịu ba điểm, tổng thành mười hai. Tại sao không chỉ cộng một người với một điểm để tính phần tăng? Nhìn hình chữ nhật có hai cạnh là số người và điểm mỗi người."),
    hinh({x:[-1,5],y:[-1,4],vuong:true,ve:[{vung:[[0,0],[3,0],[3,2],[0,2]]},{vung:[[3,0],[4,0],[4,2],[3,2]],mau:'cam'},{vung:[[0,2],[3,2],[3,3],[0,3]],mau:'la'},{gay:[[0,0],[4,0],[4,3],[0,3],[0,0]]},{chu:'6',tai:[1.5,1]},{chu:'1',tai:[3.5,2.5]}]},'Two strips and a corner fill the space beyond the original six.','Hai dải và một góc lấp phần ngoài sáu ô ban đầu.'),
    p("The strip on the right is one by two and the top strip is three by one. The corner adds one more square, accounting for all six new squares. For a local rate we use a forecast count that can be fractional. At a tenth of a minute the strips add 0.2 and 0.3 while the corner contributes just 0.01.",
      "Dải phải rộng một cao hai, dải trên rộng ba cao một. Góc còn lại thêm một ô nữa, cộng đủ sáu ô mới. Để tính tốc độ tại chỗ ta dùng số người dự báo, có thể lẻ. Nếu bước thời gian chỉ còn một phần mười, hai dải thêm 0,2 và 0,3 còn góc chỉ 0,01."),
    p("Divide by elapsed time and shrink the step and the corner disappears because both its edges shrink. That leaves two plus three, or five points per minute. Let u count people and v measure points per person, with a prime denoting a rate per minute. The product rule (uv)′ = u′v + uv′ says to let one side change at a time, multiply by the other side held fixed and add the results.",
      "Chia cho thời gian rồi thu nhỏ bước, phần góc biến mất vì cả hai cạnh đều co. Còn lại hai cộng ba bằng năm điểm mỗi phút. Gọi số người là u và điểm mỗi người là v, dấu phẩy chỉ tốc độ theo phút. Quy tắc tích (uv)′ = u′v + uv′ đọc là cho từng cạnh đổi một lần, nhân với cạnh kia đang giữ nguyên rồi cộng."),
    p("If two rooms both report penalties, one rising by five and the other falling by two points per minute, the total rises by three. The units now match so we can add directly. The sum rule (u + v)′ = u′ + v′ says the rate of a sum is the sum of the rates. Adding a fixed charge contributes zero rate.",
      "Nếu hai phòng cùng báo điểm phạt, một phòng tăng năm và phòng kia giảm hai điểm mỗi phút thì tổng tăng ba. Vì cùng đơn vị nên lần này được cộng thẳng. Quy tắc tổng (u + v)′ = u′ + v′ nói tốc độ của tổng bằng tổng các tốc độ. Một khoản cố định cộng thêm có tốc độ bằng không."),
    h("Sharing when the headcount changes too",
      "Chia đều khi số người cũng đổi"),
    p("Six points divided among three people gives two each. The total is rising by five points per minute, yet new arrivals absorb two points per minute just to keep the average unchanged. That leaves three extra points among the three current people, so the average rises by one point per minute.",
      "Chia sáu điểm cho ba người được hai điểm mỗi người. Tổng đang tăng năm điểm mỗi phút, nhưng thêm người cũng cần hai điểm mỗi phút chỉ để giữ nguyên mức bình quân. Còn ba điểm tăng thêm chia cho ba người hiện có, vậy bình quân tăng một điểm mỗi phút."),
    p("Now let u be the total, v the count and r the average. Since the total is the average times the count, the product rule gives u′ = r′v + rv′. Move the part for new arrivals to the left and divide by v to get the quotient rule (u/v)′ = (u′v − uv′)/v². Multiply the numerator’s rate by the denominator, subtract the numerator times the denominator’s rate and divide the result by the square of the nonzero denominator.",
      "Lần này gọi tổng là u, số người là v và bình quân là r. Vì tổng bằng bình quân nhân số người, quy tắc tích cho u′ = r′v + rv′. Chuyển phần dành cho người mới sang trái rồi chia cho v, ta được quy tắc thương (u/v)′ = (u′v − uv′)/v². Đọc là tốc độ tử nhân mẫu trừ tử nhân tốc độ mẫu, tất cả chia bình phương mẫu khác không."),
    h("When one output feeds the next input",
      "Khi đầu ra này là đầu vào kia"),
    p("Try a different penalty. Each minute adds two people to the predicted queue and the penalty is the square of the headcount. At minute one there are two people and the score is four. Another 0.1 minutes gives 2.2 people and 4.84 points. See how far the small horizontal step moves us vertically.",
      "Đổi sang cách phạt khác. Cứ chờ thêm một phút thì số người dự báo tăng hai, điểm phạt là bình phương số người. Tại phút một có hai người, điểm là bốn. Nếu thêm 0,1 phút thì có 2,2 người, điểm thành 4,84. Trên hình nhìn bước ngang nhỏ gây ra bước đứng bao nhiêu."),
    hinh({x:[0,1.6],y:[0,10],ve:[{ham:t=>4*t*t,tu:0,den:1.55},{gay:[[1,4],[1.1,4],[1.1,4.84]],mau:'cam'},{diem:[[1,4],[1.1,4.84]]}]},'The measured rate is 8.4 over this interval. Shorter steps bring it towards eight.','Tốc độ trên quãng này là 8,4. Thu nhỏ bước thì tiến về tám.'),
    p("At a count of two, squaring has a local rate of four points per additional person. There are two more people per minute, so multiply four points per person by two people per minute to get eight points per minute. The unit of people cancels out. This is the <strong>chain rule</strong>.",
      "Tại hai người, bình phương tăng bốn điểm cho mỗi người tăng thêm theo nghĩa tốc độ tại chỗ. Mỗi phút lại có hai người, nên nhân bốn điểm trên người với hai người trên phút được tám điểm trên phút. Đơn vị người triệt tiêu. Đây là <strong>quy tắc chuỗi</strong>."),
    p("Write y = f(g(t)), with g turning minutes t into people and f turning people into points y. The derivative y′ = f′(g(t))g′(t) says to measure the outer rate at the actual output of the inner stage and multiply by the inner rate. Backpropagation in a neural network keeps intermediate values for precisely this reason.",
      "Viết y = f(g(t)), g biến phút t thành số người và f đổi số người thành điểm y. Đạo hàm y′ = f′(g(t))g′(t) nghĩa là đo tốc độ khâu ngoài tại đúng đầu ra của khâu trong rồi nhân với tốc độ khâu trong. Lan truyền ngược trong mạng nơ-ron cũng giữ các giá trị trung gian để biết phải đo ở đâu."),
    h("Functions you’ll meet in networks",
      "Những hàm hay gặp khi đọc mạng"),
    p("A score might need to stay between zero and one. At the centre we want 0.5 and for a very large input we want something close to one. Look at the S curve below and find where a fixed horizontal step changes its height the most.",
      "Một thang điểm có thể cần chặn trong khoảng từ không đến một. Ngay giữa thang ta muốn điểm 0,5, còn khi đầu vào rất lớn thì gần một. Nhìn đường chữ S dưới đây và tìm đoạn mà cùng một bước ngang làm độ cao thay đổi nhiều nhất."),
    hinh({x:[-6,6],y:[-.1,1.1],ve:[{ham:x=>1/(1+Math.exp(-x)),tu:-6,den:6},{diem:[[0,.5]],chu:'0.5'},{doan:[[-2,0],[2,1]],mau:'cam'}]},'The tangent at the centre rises one unit in four horizontal units.','Tiếp tuyến ở giữa lên một đơn vị trên quãng ngang bốn đơn vị.'),
    p("Two inverse functions help read this curve. The natural exponential exp turns zero into one and grows at a rate equal to its own value. The natural logarithm, written log or ln, asks what input to exp would return the number in hand. At one the log is zero with slope one, while at two the slope is only half as large.",
      "Để đọc đường này cần hai hàm ngược nhau. Hàm mũ tự nhiên exp biến không thành một và có tốc độ bằng chính giá trị của nó. Log tự nhiên, viết log hoặc ln, hỏi phải đưa gì vào exp để lấy lại số đang có. Tại một, log bằng không và độ dốc bằng một, tại hai độ dốc chỉ còn một nửa."),
    p("Write exp′(x) = exp(x) and log′(x) = 1/x with positive x for log. The S curve is the sigmoid, s = 1/(1 + exp(−x)), one divided by one plus the exponential of the negated input. The denominator has derivative negative exp(−x), so the quotient rule gives exp(−x) over the squared denominator, also s(1 − s). At the centre half times half is one quarter.",
      "Viết exp′(x) = exp(x) và log′(x) = 1/x với x dương cho log. Hàm chữ S gọi là sigmoid, s = 1/(1 + exp(−x)), đọc là lấy một chia cho một cộng hàm mũ của số đối. Mẫu có đạo hàm âm exp(−x), nên quy tắc thương trả exp(−x) chia bình phương mẫu, cũng là s(1 − s). Tại giữa, nửa nhân nửa đúng bằng một phần tư."),
    p("For both negative and positive scores, tanh takes twice the sigmoid of twice x and subtracts one. Calling the output a, the derivative is 1 − a², one minus the squared output. At zero tanh returns zero so its slope is one. ReLU from the previous lesson has slope zero on the negative side, one on the positive side and no derivative at the origin.",
      "Nếu cần điểm âm lẫn dương, tanh lấy hai lần sigmoid của hai lần x rồi bớt một. Gọi đầu ra là a, đạo hàm là 1 − a², tức một trừ bình phương đầu ra. Tại không, tanh bằng không nên dốc một. Còn ReLU ở bài trước dốc không phía âm, một phía dương và không có đạo hàm tại gốc."),
    loi("A sigmoid near one can look like a strong learning signal. At s equal to 0.99 its slope is only 0.0099. Multiplying through many such stages can make a change almost imperceptible near the start of the network.",
      "Thấy sigmoid gần một rồi cho rằng tín hiệu học mạnh. Khi s bằng 0,99 thì độ dốc chỉ 0,0099. Nhân qua nhiều khâu như vậy có thể khiến thay đổi rất khó truyền về đầu mạng."),
    chay(`import numpy as np
h = 1e-5
def smooth(x):
    return np.logaddexp(0., x)
print(round((smooth(h) - smooth(-h))/(2*h), 6), 1/2)`, `0.5 0.5`, 'python'),
    p("Here NumPy evaluates the log of one plus exp, a way to soften the ReLU corner. At zero the derivative has numerator one and denominator two. The last line compares the measured rate with that half unit. The logaddexp function computes the log of a sum of exponentials without forming huge exponentials directly.",
      "Ở đây NumPy lấy log của một cộng exp, một cách làm trơn góc ReLU. Tại không, tử của đạo hàm là một và mẫu là hai. Dòng cuối so tốc độ đo được với nửa đơn vị ấy. Hàm logaddexp tính log của tổng hai hàm mũ mà không cần tạo số mũ lớn trực tiếp."),
    h("Checking the algebra with SymPy",
      "SymPy để đối chiếu ký hiệu"),
    p("If your environment only has NumPy, treat this as a reading example. The output below comes from a separate SymPy run. For log(1 + exp(x)), the chain rule gives exp(x)/(1 + exp(x)), the inner derivative divided by the inner value. This is also the sigmoid after multiplying its numerator and denominator by exp(x).",
      "Nếu máy chỉ có NumPy, hãy đánh dấu phần SymPy là “đọc hiểu, chưa chạy”. Kết quả dưới đây được kiểm riêng bằng SymPy. Nếu xem biểu thức log(1 + exp(x)), quy tắc chuỗi cho exp(x)/(1 + exp(x)), đọc là đạo hàm phần trong chia cho chính phần trong. Đó cũng là dạng sigmoid sau khi nhân cả tử và mẫu với exp(x)."),
    p("In this separate check, symbols names a variable without assigning a numerical value and diff differentiates the expression with respect to it. The two terms in the denominator can appear in either order without changing its value.",
      "Trong đoạn đối chiếu riêng, symbols đặt tên cho một biến chưa biết giá trị, diff lấy đạo hàm biểu thức theo biến đó. Dấu cộng ở mẫu có thể viết theo cả hai thứ tự mà giá trị vẫn y nguyên."),
    chay(`from sympy import symbols, diff, exp, log
x = symbols("x")
print(diff(log(1 + exp(x)), x))`, `exp(x)/(exp(x) + 1)`, 'python'),
  ],
  phut: 30, may: true,
  viec: [
    ["Draw three stages from minutes to headcount to its square and finally to the log of one plus that square. Compute the rate at minute one by hand and check it by differences.","Vẽ ba khâu từ phút đến số người, tới bình phương rồi tới log của một cộng bình phương. Tính tay tốc độ tại phút một và kiểm bằng sai phân."],
    ["Try dropping the first stage’s rate. Add minute two to see whether the error factor persists.","Thử bỏ tốc độ khâu đầu. Dùng thêm phút hai để xem tỉ lệ sai có giữ nguyên không."],
  ],
  giai: [
    p("Minute one gives two people, four points and then the log of five. Working backwards gives one fifth times four times two, or 1.6. Missing the factor of two leaves 0.8.",
      "Phút một cho hai người, bốn điểm, rồi lấy log của năm. Đạo hàm theo chiều ngược là một phần năm nhân bốn nhân hai, được 1,6. Quên nhân hai chỉ còn 0,8."),
    chay(`import numpy as np
def score(t):
    return np.log1p((2*t)**2)
h = 1e-5
for t in (1., 2.):
    u = 2*t
    partial = 2*u/(1+u*u)
    check = (score(t+h)-score(t-h))/(2*h)
    print(t, round(partial, 6), round(2*partial, 6), round(check, 6))`, `1.0 0.8 1.6 1.6
2.0 0.470588 0.941176 0.941176`, 'python'),
    p("Minute two gives four people and a rate of sixteen seventeenths. The incomplete answer is still half because headcount always increases at two per minute.",
      "Phút hai có bốn người nên được mười sáu phần mười bảy. Kết quả thiếu vẫn bằng nửa vì tốc độ tăng số người luôn là hai."),
  ],
  tuKiem: [
    [["When do rates add?","Khi nào cộng hai tốc độ?"],["When the quantities being added have matching units. Each contributes directly to the change.","Khi cộng hai khoản cùng đơn vị. Mỗi khoản đóng góp trực tiếp một phần thay đổi."]],
    [["Why two terms in the product rule?","Vì sao quy tắc tích có hai phần?"],["Each moving edge adds a strip. The shared corner shrinks faster and disappears after division and the limit.","Mỗi cạnh thay đổi tạo một dải. Góc chung co nhanh hơn nên biến mất sau khi chia và lấy giới hạn."]],
    [["How do we average with a zero denominator?","Mẫu bằng không thì tính bình quân thế nào?"],["Division is undefined there. An empty room needs its own rule before we ask for a slope.","Phép chia chưa xác định. Cần quy ước riêng cho phòng trống trước khi hỏi độ dốc."]],
    [["Which is steeper at zero?","Sigmoid hay tanh dốc hơn ở gốc?"],["Tanh has slope one and sigmoid one quarter. The same tiny step around zero changes tanh more.","Tanh dốc một, sigmoid dốc một phần tư. Cùng bước nhỏ ở gốc thì tanh đổi nhiều hơn."]],
  ],
  phongVan: [
    [["How do you remember the sigmoid derivative?","Em nhớ đạo hàm sigmoid bằng cách nào?"],["“I multiply the output by what’s left to reach one. At the midpoint I check for one quarter.”","“Em dùng luôn đầu ra nhân với phần còn lại tới một. Ở giữa em kiểm xem có ra một phần tư không.”"]],
    [["How would you spot a missing stage?","Làm sao phát hiện thiếu khâu?"],["“I’d write units next to each rate and multiply through. If people are left over in a points-per-minute answer I’d trace the missing link.”","“Em ghi đơn vị cạnh mỗi tốc độ rồi nhân lại. Nếu cuối cùng còn đơn vị người trong bài điểm trên phút thì em sẽ dò chỗ thiếu.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-4-cuc-tri", "5.4 — Minima, maxima and convexity in one dimension", "5.4 — Cực tiểu, cực đại và tính lồi trong một chiều"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
