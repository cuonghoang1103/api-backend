import { bai, bang, p, h, chay, loi, link, hinh } from './_chung.mjs';
import { viSao } from './_goc.mjs';

export default bai({
  lead: ["Moving a LabFlow appointment changes how many people are still waiting and that count in turn affects a penalty. Expanding the whole calculation again every time we add a stage makes it easy to lose a sign. We’ll work stage by stage to find out how much one minute at the start changes the score at the end.","Mỗi phút đổi lịch ở LabFlow làm số người còn chờ thay đổi, rồi số người ấy lại quyết định điểm phạt. Nếu phải khai triển lại cả phép tính mỗi lần thêm 1 khâu thì rất dễ sót dấu. Bài này tách từng khâu để tính xem 1 phút ở đầu dây làm thay đổi bao nhiêu điểm phạt ở cuối dây."],
  noiDung: [
    h("Two changes in the same minute",
      "Hai việc cùng đổi trong 1 phút"),
    p("At LabFlow three people are waiting at 2 penalty points each, for a total of 6. A minute later four people are waiting at 3 points each, for a total of 12. How did two increases of 1 produce a rise of 6? Look at the rectangle with people on one axis and points per person on the other.",
      "Ở LabFlow, ba người đang chờ, mỗi người chịu 2 điểm phạt nên tổng là 6. Sau 1 phút có 4 người, mỗi người chịu 3 điểm phạt, tổng thành 12. Vì sao cả số người lẫn mức phạt chỉ tăng 1 mà tổng lại tăng tới 6? Hãy nhìn hình chữ nhật có hai cạnh là số người và điểm phạt mỗi người."),
    hinh({x:[-1,5],y:[-1,4],vuong:true,ve:[{vung:[[0,0],[3,0],[3,2],[0,2]]},{vung:[[3,0],[4,0],[4,2],[3,2]],mau:'cam'},{vung:[[0,2],[3,2],[3,3],[0,3]],mau:'la'},{gay:[[0,0],[4,0],[4,3],[0,3],[0,0]]},{chu:'6',tai:[1.5,1]},{chu:'1',tai:[3.5,2.5]}]},'Two strips and a corner fill the space beyond the original six.','2 dải và một góc lấp phần ngoài 6 ô ban đầu.'),
    p("The newcomer accounts for 2 points at the old rate, and each of the three people already waiting adds 1 point. The corner is the newcomer’s extra point, so the increase is 2 + 3 + 1 = 6. To measure a local rate we use a forecast count that can be fractional. At 0.1 minutes the strips add 0.2 and 0.3 while the corner contributes just 0.01.",
      "Người mới góp 2 điểm phạt theo mức cũ, còn ba người trước đó góp thêm mỗi người 1 điểm phạt. Ô góc là 1 điểm phạt tăng thêm của chính người mới, vậy tổng tăng 2 + 3 + 1 = 6. Để đo tốc độ tại chỗ, ta dùng số người dự báo có thể lẻ. Nếu bước chỉ còn 0,1 phút thì 2 dải thêm 0,2 và 0,3, trong khi góc chỉ góp 0,01."),
    p("Divide each contribution by 0.1 minutes and the strips give rates of 2 and 3, while the corner gives only 0.1. Shorten the step further and the corner’s rate approaches 0, leaving 2 + 3 = 5 points per minute. Let u count people and v measure points per person, with a prime indicating a rate per minute. The product rule (uv)′ = u′v + uv′ multiplies the arrival rate by the old penalty and adds the old count times the rate of change in the penalty.",
      "Chia từng phần cho 0,1 phút thì 2 dải cho tốc độ 2 và 3, còn góc chỉ cho 0,1. Rút ngắn bước nữa thì phần góc tiến về 0, vậy tốc độ tại chỗ là 2 + 3 = 5 điểm phạt mỗi phút. Gọi số người là u và điểm phạt mỗi người là v, dấu phẩy ở trên chữ chỉ tốc độ theo phút. Quy tắc tích (uv)′ = u′v + uv′ đọc là tốc độ tăng số người nhân mức phạt cũ, cộng số người cũ nhân tốc độ tăng mức phạt."),
    p("If two rooms both report penalties, one rising by 5 and the other falling by 2 points per minute, the total rises by 3. The units now match so we can add directly. The sum rule (u + v)′ = u′ + v′ says the rate of a sum is the sum of the rates. Adding a fixed charge contributes a rate of 0.",
      "Nếu hai phòng cùng báo điểm phạt, một phòng tăng 5 và phòng kia giảm 2 điểm phạt mỗi phút thì tổng tăng 3. Vì cùng đơn vị nên lần này được cộng thẳng. Quy tắc tổng (u + v)′ = u′ + v′ nói tốc độ của tổng bằng tổng các tốc độ. Một khoản cố định cộng thêm có tốc độ bằng 0."),
    h("Sharing when the headcount changes too",
      "Chia đều khi số người cũng đổi"),
    p("Dividing 6 points among three people gives 2 each. The total is rising by 5 points per minute, yet new arrivals absorb 2 points per minute just to keep the average unchanged. That leaves 3 extra points among the three current people, so the average rises by 1 point per minute.",
      "Chia 6 điểm phạt cho ba người được 2 điểm phạt mỗi người. Tổng đang tăng 5 điểm phạt mỗi phút, nhưng thêm người cũng cần 2 điểm phạt mỗi phút chỉ để giữ nguyên mức bình quân. Còn 3 điểm phạt tăng thêm chia cho ba người hiện có, vậy bình quân tăng 1 điểm phạt mỗi phút."),
    p("Now let u be the total, v the count and r the average. Since the total is the average times the count, the product rule gives u′ = r′v + rv′. Move the part for new arrivals to the left and divide by v to get the quotient rule (u/v)′ = (u′v − uv′)/v². Multiply the numerator’s rate by the denominator, subtract the numerator times the denominator’s rate and divide the result by the square of the nonzero denominator.",
      "Lần này gọi tổng là u, số người là v và bình quân là r. Vì tổng bằng bình quân nhân số người, quy tắc tích cho u′ = r′v + rv′. Chuyển phần dành cho người mới sang trái rồi chia cho v, ta được quy tắc thương (u/v)′ = (u′v − uv′)/v². Đọc là tốc độ tử nhân mẫu trừ tử nhân tốc độ mẫu, tất cả chia bình phương mẫu khác 0."),
    h("When one output feeds the next input",
      "Khi đầu ra này là đầu vào kia"),
    p("Try a different penalty. Each minute adds two people to the predicted queue and the penalty is the square of the headcount. At minute 1 there are two people and the penalty is 4. Another 0.1 minutes gives 2.2 people and 4.84 points. See how far the small horizontal step moves us vertically.",
      "Đổi sang cách phạt khác. Cứ chờ thêm 1 phút thì số người dự báo tăng 2, điểm phạt là bình phương số người. Tại phút 1 có hai người, điểm phạt là 4. Nếu thêm 0,1 phút thì có 2,2 người, điểm phạt thành 4,84. Trên hình nhìn bước ngang nhỏ gây ra bước đứng bao nhiêu."),
    hinh({x:[0,1.6],y:[0,10],ve:[{ham:t=>4*t*t,tu:0,den:1.55},{gay:[[1,4],[1.1,4],[1.1,4.84]],mau:'cam'},{diem:[[1,4],[1.1,4.84]]}]},'The measured rate is 8.4 over this interval. Shorter steps bring it towards 8.','Tốc độ trên quãng này là 8,4. Thu nhỏ bước thì tiến về 8.'),
    p("At a count of 2 the square has slope 4 penalty points per person. The queue grows at 2 people per minute, so multiplying 4 by 2 gives 8 points per minute. The units of people cancel, leaving exactly what we wanted. Multiplying rates along consecutive stages is the <strong>chain rule</strong>.",
      "Ở mức 2 người, độ dốc của phép bình phương là 4 điểm phạt trên mỗi người. Vì hàng chờ tăng 2 người mỗi phút, ta nhân 4 với 2 được 8 điểm phạt mỗi phút. Đơn vị người triệt tiêu, để lại đúng đơn vị cần tìm. Cách nhân tốc độ của những khâu nối tiếp nhau gọi là <strong>quy tắc chuỗi</strong>."),
    p("Write y = f(g(t)), with g turning minutes t into people and f turning people into points y. The derivative y′ = f′(g(t))g′(t) says to measure the outer rate at the actual output of the inner stage and multiply by the inner rate. Backpropagation in a neural network keeps intermediate values for precisely this reason.",
      "Viết y = f(g(t)), g biến phút t thành số người và f đổi số người thành điểm phạt y. Đạo hàm y′ = f′(g(t))g′(t) nghĩa là đo tốc độ khâu ngoài tại đúng đầu ra của khâu trong rồi nhân với tốc độ khâu trong. Lan truyền ngược trong mạng nơ-ron cũng giữ các giá trị trung gian để biết phải đo ở đâu."),
    bang([["Stage", "Khâu"], ["Rate", "Tốc độ"]],
      [["Time to people", "Phút → người"], ["2 people/min", "2 người/phút"]],
      [["People to points", "Người → điểm"], ["4 points/person", "4 điểm/người"]],
      [["Time to points", "Phút → điểm"], ["8 points/min", "8 điểm/phút"]]),
    viSao(
      p("At minute 1, a step of 0.1 minute adds 0.2 people and 0.84 points. To go from points per person to points per minute, multiply 0.84/0.2 by 0.2/0.1. The 0.2 cancels and we get 0.84/0.1 = 8.4.",
        "Từ phút 1, bước 0,1 phút làm số người dự báo tăng 0,2 và điểm phạt tăng 0,84. Nhân 0,84/0,2 với 0,2/0,1 thì phần 0,2 triệt tiêu, còn 0,84/0,1 = 8,4 điểm mỗi phút."),
      p("With a step of 0.01, the two rates are 0.0804/0.02 = 4.02 and 0.02/0.01 = 2. The first approaches 4 because the slope of the square at 2 is 4. The second stays at 2.",
        "Với bước 0,01 phút, hai tốc độ là 0,0804/0,02 = 4,02 và 0,02/0,01 = 2. Thu nhỏ bước, tốc độ đầu tiến về 4 vì hàm bình phương có độ dốc 4 tại 2. Tốc độ sau vẫn bằng 2."),
      p("The same cancellation works whenever the middle change is nonzero. As the step shrinks, differentiability of both functions at the relevant inputs gives the product of the two local slopes, here 4·2 = 8. If the middle change is zero, the final change is zero too.",
        "Cách rút gọn này dùng được khi mức đổi ở giữa khác 0. Nếu cả hai hàm có đạo hàm tại đầu vào tương ứng, thu nhỏ bước cho tích hai độ dốc tại chỗ, ở đây là 4·2 = 8. Khi khâu giữa giữ nguyên, đầu ra cũng giữ nguyên.")),
    h("Functions you’ll meet in networks",
      "Những hàm hay gặp khi đọc mạng"),
    p("If LabFlow predicts the chance of a late arrival, the result must stay between 0 and 1. When neither outcome looks more likely we want 0.5 and for a very large input we want something close to 1. Look at the S curve below and find where a fixed horizontal step changes its height the most.",
      "Nếu LabFlow muốn dự báo xác suất khách đến trễ, kết quả phải nằm trong khoảng từ 0 đến 1. Khi chưa nghiêng về bên nào ta muốn xác suất 0,5, còn khi đầu vào rất lớn thì gần 1. Nhìn đường chữ S dưới đây và tìm đoạn mà cùng một bước ngang làm độ cao thay đổi nhiều nhất."),
    hinh({x:[-6,6],y:[-.1,1.1],ve:[{ham:x=>1/(1+Math.exp(-x)),tu:-6,den:6},{diem:[[0,.5]],chu:'0.5'},{doan:[[-2,0],[2,1]],mau:'cam'}]},'The tangent at the centre rises 1 unit in 4 horizontal units.','Tiếp tuyến ở giữa lên 1 đơn vị trên quãng ngang 4 đơn vị.'),
    p("Two inverse functions help us find this slope. The natural exponential exp sends 0 to 1 and its rate at any point equals its value there. The natural logarithm, written log or ln, asks which input to exp produced the number we have. Since exp takes 0 to 1, log takes 1 to 0 with slope 1. At 2 its slope is only 0.5.",
      "Để tính độ dốc của đường này, ta cần biết hai hàm ngược nhau. Hàm mũ tự nhiên exp biến 0 thành 1 và ở mỗi chỗ có tốc độ bằng chính giá trị của nó. Log tự nhiên, viết log hoặc ln, hỏi phải đưa số nào vào exp để có số đang cầm. Vì exp nhận 0 và trả 1, log nhận 1 sẽ trả 0, với độ dốc 1. Tại 2 độ dốc chỉ còn 0,5."),
    p("Write exp′(x) = exp(x) and log′(x) = 1/x. The exponential’s slope equals its value, while the log slope is 1 divided by the positive input x. The S curve is the sigmoid, s = 1/(1 + exp(−x)), or 1 divided by 1 plus the exponential of the negated input. The denominator has derivative −exp(−x), so the quotient rule gives exp(−x) over the squared denominator, also s(1 − s). At the midpoint 0.5·0.5 = 0.25.",
      "Viết exp′(x) = exp(x) và log′(x) = 1/x, tức độ dốc của exp bằng chính nó, còn độ dốc của log là 1 chia cho đầu vào x dương. Đường chữ S gọi là sigmoid, s = 1/(1 + exp(−x)), đọc là lấy 1 chia cho 1 cộng hàm mũ của số đối. Mẫu có đạo hàm là −exp(−x), nên quy tắc thương cho exp(−x) chia bình phương mẫu, cũng là s(1 − s). Ngay giữa đường, 0,5·0,5 = 0,25."),
    p("To represent increases and decreases around 0, LabFlow could use tanh. It takes twice the sigmoid of 2x and subtracts 1. At input 0 the output is 0 and the slope is 1. With a for the output, the derivative is 1 − a², or 1 minus the squared output. ReLU from Lesson 5.1 has slope 0 on the negative side and 1 on the positive side, with no derivative at the origin.",
      "Nếu LabFlow muốn biểu diễn cả mức tăng lẫn mức giảm quanh 0 thì có thể dùng tanh. Hàm này lấy 2 lần sigmoid của 2x rồi bớt 1. Đầu vào 0 cho đầu ra 0, nên độ dốc ở đó là 1. Gọi đầu ra là a, đạo hàm là 1 − a², tức 1 trừ bình phương đầu ra. ReLU ở bài 5.1 lại dốc 0 phía âm, dốc 1 phía dương và thiếu đạo hàm ở gốc."),
    loi("A sigmoid near 1 can look like a strong learning signal. At s equal to 0.99 its slope is only 0.0099. Multiplying through many such stages can make a change almost imperceptible near the start of the network.",
      "Thấy sigmoid gần 1 rồi cho rằng tín hiệu học mạnh. Khi s bằng 0,99 thì độ dốc chỉ 0,0099. Nhân qua nhiều khâu như vậy có thể khiến thay đổi rất khó truyền về đầu mạng."),
    chay(`import numpy as np
h = 1e-5
def smooth(x):
    return np.logaddexp(0., x)
print(round((smooth(h) - smooth(-h))/(2*h), 6), 1/2)`, `0.5 0.5`, 'python'),
    p("To round off the ReLU corner we can take the log of 1 plus exp(x), a function called <strong>softplus</strong>. The code sets h to 0.00001 and uses logaddexp inside smooth to compute the log of a sum of two exponentials without forming enormous values. At x = 0 the derivative has numerator 1 and denominator 2, so the last line compares the two-sided slope with 1/2.",
      "Nếu muốn làm trơn góc ReLU, ta có thể lấy log của 1 cộng exp(x), gọi là <strong>softplus</strong>. Mã đặt bước h = 0,00001 rồi dùng logaddexp trong hàm smooth để tính log của tổng hai hàm mũ mà khỏi tạo số quá lớn. Tại x = 0, tử của đạo hàm là 1 và mẫu là 2, nên dòng cuối so độ dốc đo ở hai phía với 1/2."),
    h("Why does sigmoid appear again?", "Vì sao lại gặp sigmoid?"),
    p("For log(1 + exp(x)), the chain rule gives exp(x)/(1 + exp(x)). Divide both parts by exp(x) to get 1/(1 + exp(−x)), the sigmoid. Try x = 0 and x = 1 to check the two forms.",
      "Với log(1 + exp(x)), quy tắc chuỗi cho exp(x)/(1 + exp(x)). Chia cả tử và mẫu cho exp(x) ta được 1/(1 + exp(−x)), đúng dạng sigmoid. Thử x = 0 và x = 1 để so hai cách viết."),
    chay(`from math import exp
for x in (0, 1):
    a = exp(x)/(1 + exp(x))
    b = 1/(1 + exp(-x))
    print(round(a, 6), round(b, 6))`, `0.5 0.5
0.731059 0.731059`, 'python'),
  ],
  phut: 30, may: true,
  viec: [
    ["Draw three stages from minutes to headcount to its square and finally to the log of 1 plus that square. Compute the rate at minute 1 by hand and check it by differences.","Vẽ 3 khâu từ phút đến số người, tới bình phương rồi tới log của 1 cộng bình phương. Tính tay tốc độ tại phút 1 và kiểm bằng sai phân."],
    ["Try dropping the first stage’s rate. Add minute 2 to see whether the error factor persists.","Thử bỏ tốc độ khâu đầu. Dùng thêm phút 2 để xem tỉ lệ sai có giữ nguyên không."],
  ],
  giai: [
    p("Minute 1 gives two people, 4 points and then the log of 5. Working backwards gives 1/5·4·2 = 1.6. Missing the factor of 2 leaves 0.8.",
      "Phút 1 cho hai người, 4 điểm phạt, rồi lấy log của 5. Đạo hàm theo chiều ngược là 1/5·4·2 = 1,6. Quên nhân 2 chỉ còn 0,8."),
    chay(`from math import log1p

def score(t):
    return log1p((2*t)**2)

h = 0.00001
for t in (1, 2):
    u = 2*t
    rate = 2*u/(1+u*u)
    check = (score(t+h)-score(t-h))/(2*h)
    print(t, round(rate, 6), round(2*rate, 6), round(check, 6))`, `1 0.8 1.6 1.6
2 0.470588 0.941176 0.941176`, 'python'),
    p("Read each row as the minute, the slope without the first factor, the full slope and the estimate from two nearby times.", "Mỗi dòng ghi phút đang xét, độ dốc khi bỏ khâu đầu, độ dốc đủ cả 3 khâu và kết quả ước tính từ hai thời điểm gần đó."),
    h("The same check in NumPy", "Đối chiếu bằng NumPy"),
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
    p("The score function turns minutes t into a headcount and takes the log of 1 plus its square. In the loop u stores the count so partial measures the slope per person, while check probes the rate per minute. At minute 2 there are 4 people, giving the full answer 16/17. Omitting the first stage still halves the result because the queue always grows by 2 per minute.",
      "Hàm score tính từ số phút t đến số người rồi lấy log của 1 cộng bình phương số người. Trong vòng lặp, u giữ số người để partial tính độ dốc theo số người, còn check đo trực tiếp theo phút. Ở phút 2 có 4 người nên đáp án đủ là 16/17. Nếu bỏ khâu đầu thì kết quả vẫn chỉ bằng 1/2 vì mỗi phút luôn thêm 2 người."),
  ],
  tuKiem: [
    [["When do rates add?","Khi nào cộng 2 tốc độ?"],["When the quantities being added have matching units. Each contributes directly to the change.","Khi cộng 2 khoản cùng đơn vị. Mỗi khoản đóng góp trực tiếp một phần thay đổi."]],
    [["Why two terms in the product rule?","Vì sao quy tắc tích có hai phần?"],["Each moving edge adds a strip. The shared corner shrinks faster and disappears after division and the limit.","Mỗi cạnh thay đổi tạo 1 dải. Góc chung co nhanh hơn nên biến mất sau khi chia và lấy giới hạn."]],
    [["How do we average with a zero denominator?","Mẫu bằng 0 thì tính bình quân thế nào?"],["Division is undefined there. An empty room needs its own rule before we ask for a slope.","Phép chia chưa xác định. Cần quy ước riêng cho phòng trống trước khi hỏi độ dốc."]],
    [["Which is steeper at zero?","Sigmoid hay tanh dốc hơn ở gốc?"],["Tanh has slope 1 and sigmoid 0.25. The same tiny step around zero changes tanh more.","Tanh dốc 1, sigmoid dốc 0,25. Cùng bước nhỏ ở gốc thì tanh đổi nhiều hơn."]],
  ],
  phongVan: [
    [["How do you remember the sigmoid derivative?","Em nhớ đạo hàm sigmoid bằng cách nào?"],["“I multiply the output by what’s left to reach 1. At the midpoint I check for 0.25.”","“Em dùng luôn đầu ra nhân với phần còn lại tới 1. Ở giữa em kiểm xem có ra 0,25 không.”"]],
    [["How would you spot a missing stage?","Làm sao phát hiện thiếu khâu?"],["“I’d write units next to each rate and multiply through. If people are left over in a points-per-minute answer I’d trace the missing link.”","“Em ghi đơn vị cạnh mỗi tốc độ rồi nhân lại. Nếu cuối cùng còn đơn vị người trong bài tính điểm phạt mỗi phút thì em sẽ dò chỗ thiếu.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-5-4-cuc-tri", "5.4 — Minima, maxima and convexity in one dimension", "5.4 — Cực tiểu, cực đại và tính lồi trong một chiều"),
  lien: [link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\"")],
});
