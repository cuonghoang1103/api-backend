import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["In “Room A is full, switch to B,” the word “switch” needs context about the room. But if we’re training a model to predict the next word after “switch,” letting it see B gives away the answer. We’ll build a mechanism for gathering context from the visible prefix and change a future word to test for leaks.", "Trong tin nhắn “phòng A hết chỗ, chuyển sang B”, từ “chuyển” cần biết phòng nào đang được nhắc. Nhưng nếu máy đang tập đoán chữ kế tiếp ngay sau “chuyển” thì cho nó nhìn chữ B là lộ đáp án. Ta sẽ tự tính cách máy tìm thông tin trong phần đã đọc và thử thay chữ tương lai để bắt lỗi nhìn trộm."],
  noiDung: [
    h("One question and several possible replies",
      "Một câu hỏi, nhiều phiếu trả lời"),
    p("Picture three cards at the LabFlow desk describing a room, its status and an action. Each has a label for finding it and a message inside for use once it’s found. A question about availability should match the status label strongly, but the room name may still matter when you write the notification.",
      "Hãy tưởng tượng ở quầy LabFlow có ba phiếu ghi tên phòng, tình trạng và thao tác. Mỗi phiếu có nhãn ngoài để dễ tìm và nội dung bên trong để dùng sau khi tìm được. Khi hỏi chuyện chỗ trống, bạn muốn nhãn tình trạng khớp mạnh hơn nhãn tên phòng, nhưng vẫn muốn biết tên để ghi vào thông báo."),
    p("Attention mixes the messages according to how well the labels match a question. The question is a query, the lookup label a key and the message a value. A model can learn all three as vectors from data. Here we choose the numbers ourselves so we can follow the calculation.",
      "Cơ chế attention cho phép trộn nội dung các phiếu theo độ khớp. Ta gọi câu hỏi là query, nhãn tìm kiếm là key và nội dung là value. Trong mô hình, cả ba đều là danh sách số học được từ dữ liệu, còn ở đây ta tự chọn số để nhìn rõ từng bước."),
    p("Suppose a question has two slots and cares only about status in the first slot. Write the query as one and zero, the room key as zero and one, and the status key as two and zero. Multiply corresponding entries and add them to get match scores of zero and two.",
      "Ví dụ câu hỏi có hai ô, quan tâm tới tình trạng ở ô thứ nhất và bỏ qua ô thứ hai. Ta ghi câu hỏi là một và không, nhãn tên phòng là không và một, nhãn tình trạng là hai và không. Nhân từng cặp ô rồi cộng, ta được điểm khớp không và hai."),
    p("That calculation is the dot product q·k, where q is the query row and k is a key row. Look along the horizontal direction of the question. Only the part of each key pointing along that direction contributes to this particular score.",
      "Đây là tích vô hướng q·k, với q là hàng câu hỏi và k là hàng nhãn. Nhìn hình theo hướng ngang của câu hỏi, vì chỉ phần nhãn chạy theo hướng ấy mới góp vào điểm lần này."),
    hinh({x:[-.5,3],y:[-.5,2],ve:[{mui:[[0,0],[2,0]],mau:"cam",chu:"k₂",lech:[14,-12]},{mui:[[0,0],[1,0]],chu:"q",lech:[0,18]},{mui:[[0,0],[0,1]],mau:"la",chu:"k₁",lech:[18,0]}]},
      "The first key is perpendicular to the query.",
      "Nhãn thứ nhất vuông góc với câu hỏi."),
    p("Switch the question to the second slot and the keys exchange roles. But with dozens of slots even random queries can produce large scores. Before allocating attention, we need to understand how much those scores can fluctuate.",
      "Nếu đổi câu hỏi sang ô thứ hai thì vai trò hai nhãn đảo lại. Nhưng khi tăng số ô từ hai lên hàng chục, ngay cả những câu hỏi ngẫu nhiên cũng có thể tạo điểm rất lớn. Đó là lý do ta phải xem điểm khớp dao động ra sao trước khi chia phần chú ý."),
    h("Why divide by a square root?",
      "Vì sao chia cho căn bậc hai?"),
    p("Imagine four people flipping independent coins, each contributing one point for heads and losing one for tails. Each contribution averages zero and its square is always one. The total can reach four or minus four, but the typical size of its fluctuations is two.",
      "Hình dung bốn người tung đồng xu riêng, mỗi người góp một điểm nếu ngửa và trừ một nếu sấp. Trung bình mỗi người góp không, nhưng bình phương phần góp luôn bằng một. Khi cộng bốn người, tổng có thể lên bốn hoặc xuống âm bốn, còn mức dao động điển hình chỉ bằng hai."),
    p("Variance measures the average squared distance from the mean. Squaring the total introduces cross terms between pairs of players. Their expected contributions cancel because the players are independent and centered. Four squared terms remain, giving variance four and a standard deviation of two, the square root of that variance.",
      "Phương sai đo trung bình bình phương khoảng lệch khỏi mức trung bình. Khi bình phương tổng, các tích chéo giữa hai người có lúc dương lúc âm và trung bình triệt tiêu vì họ độc lập. Còn lại bốn bình phương, nên phương sai bằng bốn và độ lệch chuẩn, tức căn của phương sai, bằng hai."),
    p("Now let each query and key entry independently take either one or minus one with equal probability. Their product is again equally likely to be one or minus one, just like the coin game. With sixty-four entries the score has standard deviation eight. Dividing by eight brings it back to one.",
      "Giờ cho mỗi ô của câu hỏi và nhãn nhận độc lập một hoặc âm một với cơ hội ngang nhau. Tích của hai ô vẫn là một hoặc âm một, nên bài toán đúng như trò tung xu. Với 64 ô, độ lệch chuẩn của điểm lên tám, chia điểm cho tám thì trở về một."),
    p("Call the number of entries in a key or query dₖ. Under independence, zero means and unit variances, Var(q·k) = dₖ says that the score variance equals the number of entries. These assumptions explain the scaling choice. Learned vectors can have correlations and very different magnitudes.",
      "Gọi dₖ là số ô của mỗi key và query. Nếu các thành phần độc lập, trung bình không và phương sai một thì Var(q·k) = dₖ, nghĩa là phương sai điểm bằng số ô. Đây là giả thiết để hiểu cách chia, còn các hàng đã học có thể tương quan và có độ lớn khác hẳn."),
    p("Try scores of zero and eight. Exponentiate both and divide by their sum. Eight gets more than 99.9 percent of the weight. After division by eight, the winning score of one gets about 73 percent. Notice how the curve flattens, so that another small score change barely affects the allocation.",
      "Thử hai điểm không và tám. Nếu lấy mũ rồi chia cho tổng, điểm tám nhận hơn 99,9 phần trăm, còn sau khi chia tám thì điểm một chỉ nhận khoảng 73 phần trăm. Để mắt vào chỗ đường cong gần nằm ngang, nơi đổi điểm thêm chút nữa gần như không đổi được phần chia."),
    hinh({x:[0,9],y:[0,1.1],truc:["Score gap","Chênh điểm","Top weight","Phần lớn nhất"],ve:[{ham:x=>1/(1+Math.exp(-x))},{diem:[[1,1/(1+Math.exp(-1))],[8,1/(1+Math.exp(-8))]],mau:"cam"}]},
      "Gaps of one and eight on the same curve.",
      "Hai mức chênh một và tám trên cùng đường cong."),
    p("That flat region gives very small gradients through the allocation, making learning harder. The allocation itself is called softmax. Division by the square root of the key width happens first to control the score scale. The weights sum to one even if we skip that adjustment.",
      "Chỗ phẳng ấy khiến gradient qua phép chia phần rất nhỏ, làm việc học khó hơn. Phép chia phần gọi là softmax, còn chia cho căn số ô diễn ra trước đó để điều chỉnh độ lớn của điểm. Tổng phần chia vẫn bằng một kể cả khi bỏ bước điều chỉnh."),
    h("From one query to an entire sentence",
      "Từ một câu hỏi tới cả câu"),
    p("Suppose the room card contains two and the status card contains eight. An even split gives five. Giving status three quarters of the weight yields six and a half. A whole vector works the same way, with a weighted average for each content coordinate.",
      "Giả sử phiếu tên phòng chứa số hai, phiếu tình trạng chứa số tám. Nếu chia đều ta nhận năm, còn nếu tình trạng được ba phần tư thì kết quả là sáu rưỡi. Thay một số bằng cả dãy số cũng vậy, ta lấy trung bình có trọng số riêng cho từng ô nội dung."),
    p("Stack queries into Q, keys into K and values into V. The formula in <a href=\"https://arxiv.org/html/1706.03762v7\">Attention Is All You Need</a> is softmax(QKᵀ/√dₖ)V. The transpose turns key rows into columns. Multiply to score all pairs, scale by the square root of key width, normalize each row and multiply by the value table.",
      "Gom câu hỏi thành bảng Q, nhãn thành K và nội dung thành V. Công thức trong <a href=\"https://arxiv.org/html/1706.03762v7\">Attention Is All You Need</a> là softmax(QKᵀ/√dₖ)V. Ta đổi hàng nhãn thành cột bằng T, nhân để có mọi cặp điểm, chia cho căn số ô, chia phần theo từng hàng rồi nhân bảng nội dung."),
    p("When reading left to right, the first position can see only itself and the second can see the first two cards. We set entries above the diagonal to negative infinity before softmax so their weights become zero. This triangular pattern is called a causal mask because it keeps future information out.",
      "Trong bản tự đọc theo thứ tự, phiếu đầu chỉ được nhìn chính nó, phiếu thứ hai được nhìn hai phiếu đầu. Ta che các ô phía trên đường chéo bằng âm vô cực trước softmax để phần chia ở đó bằng không. Bảng tam giác ấy gọi là mặt nạ nhân quả vì nó giữ thông tin tương lai ở ngoài."),
    bang([["Query", "Hỏi từ"], ["Room", "Tên"], ["Status", "Tình trạng"], ["Action", "Thao tác"]],
      [["Room", "Tên"], "1", "0", "0"],
      [["Status", "Tình trạng"], "<strong>¼</strong>", "<strong>¾</strong>", "0"],
      [["Action", "Thao tác"], "⅓", "⅓", "⅓"]),
    p("To reproduce this table, give the status key a scaled score of ln 3 in row two and all other visible entries zero. The exponential of ln 3 is three, so the first two cards split the weight one to three. The last query contains two zeros and matches every label equally.",
      "Để nhận đúng bảng này, ta cho điểm tình trạng sau chia bằng ln 3 ở hàng hai, các điểm được phép khác bằng không. Mũ của ln 3 bằng ba, nên hai phiếu đầu chia một phần và ba phần. Hàng cuối hỏi bằng hai số không nên cả ba nhãn đều khớp ngang nhau."),
    chay(`import numpy as np

Q = np.array([[0., 1.], [1., 0.], [0., 0.]])
K = np.array([[0., 1.], [np.sqrt(2)*np.log(3), 0.], [1., 1.]])
V = np.array([[2.], [8.], [5.]])

def attention(q, k, v):
    scores = q @ k.T / np.sqrt(k.shape[1])
    future = np.triu(np.ones_like(scores, dtype=bool), k=1)
    scores[future] = -np.inf
    weights = np.exp(scores - scores.max(axis=1, keepdims=True))
    weights /= weights.sum(axis=1, keepdims=True)
    return weights, weights @ v

weights, out = attention(Q, K, V)
print(weights.round(3))
print(out.ravel())
V[-1] = 50
print(attention(Q, K, V)[1].ravel())`,
      `[[1.    0.    0.   ]
 [0.25  0.75  0.   ]
 [0.333 0.333 0.333]]
[2.  6.5 5. ]
[ 2.   6.5 20. ]`, "python"),
    p("The three tables have the same number of rows but the values need just one column. The score line uses the width of K. The triangular mask starts one diagonal above the main diagonal. The weight lines subtract each row’s maximum before exponentiating and keep the dimension so each row gets its own denominator.",
      "Ba bảng đầu có cùng số hàng, nhưng nội dung chỉ cần một cột. Dòng scores dùng chiều rộng K, còn triu bắt đầu từ đường chéo ngay phía trên đường chính. Hai dòng weights trừ mức cao nhất từng hàng trước khi lấy mũ rồi chia cho tổng, giữ trục để mỗi hàng nhận đúng mẫu số."),
    p("The return statement exposes both the allocation and the mixed values. Ravel flattens the result for easy reading. The last print changes the future message from five to fifty. Only the last output moves, exactly what we expect from a left-to-right text generator.",
      "Dòng return trả cả phần chia và nội dung đã trộn. Ravel trải cột ra để dễ đọc, còn lần in cuối thay nội dung tương lai từ năm thành 50. Chỉ kết quả cuối đổi, đúng điều ta muốn ở một bộ sinh văn bản đọc từ trái sang phải."),
    loi("Setting hidden scores to zero seems like a way to ignore them, but exp(0) is one and the future still gets a share. When adding padding, check that each row has a valid position or explicitly handle rows where everything is masked.",
      "Đặt điểm bị che bằng không vì nghĩ không là bỏ qua sẽ làm lộ tương lai. Mũ của không bằng một nên phiếu ấy vẫn được chia phần. Khi xử lý thêm ô đệm, cần kiểm mỗi hàng còn ít nhất một vị trí hợp lệ hoặc xử lý riêng hàng bị che hết."),
  ],
  may: true, phut: 30,
  viec: [
    ["Add a second value column containing three, seven and two without changing any queries. Compute the new output column by hand and check that the attention weights stay the same.", "Thêm cột nội dung thứ hai gồm ba, bảy, hai và giữ nguyên câu hỏi. Tính tay cột đầu ra mới rồi chạy để kiểm rằng bảng phần chia không đổi."],
    ["Replace the masked scores with zero and make the final value very large. Record which outputs move and explain why a row-sum check can still pass.", "Đổi mặt nạ thành điểm không rồi thay nội dung cuối thật lớn. Ghi lại hàng nào bị ảnh hưởng và giải thích vì sao kiểm bằng tổng từng hàng vẫn có thể qua."],
  ],
  giai: [
    p("The first row simply receives three. The second takes one quarter of three plus three quarters of seven, giving six. The last takes the average of all three, giving four. Changing value width leaves the lookup untouched.",
      "Hàng đầu nhận nguyên ba, hàng hai lấy một phần tư của ba cộng ba phần tư của bảy thành sáu. Hàng cuối chia đều nên nhận bốn. Độ rộng nội dung đổi mà phép tìm nhãn vẫn như cũ."),
    p("With zero masking both early rows assign positive weight to the last card. Softmax still divides by the sum, so each row totals one. Changing future content catches a bug that the sum check misses.",
      "Khi che bằng không, cả hai hàng đầu đều có phần dương dành cho phiếu cuối. Softmax vẫn chia cho tổng nên mỗi hàng cộng đúng một. Phép thử đổi tương lai bắt được lỗi mà kiểm tổng bỏ qua."),
  ],
  tuKiem: [
    [["Why transpose K?", "Vì sao K cần chuyển vị?"], ["Each query must meet every key row. Transposition makes those rows into columns for matrix multiplication.", "Mỗi hàng câu hỏi cần nhân với từng hàng nhãn. Chuyển vị đặt các nhãn thành cột cho phép nhân ma trận."]],
    [["Why not scale by value width?", "Vì sao không dùng chiều rộng V để chia?"], ["We score matches before reading any values. The number of terms depends on query and key width.", "Điểm khớp được tính trước khi lấy nội dung. Số tích cộng lại phụ thuộc chiều rộng của câu hỏi và nhãn."]],
    [["What if two keys tie?", "Nếu hai nhãn có cùng điểm?"], ["They receive equal weights if both are visible. Their values may still differ.", "Chúng được chia phần bằng nhau khi cùng được phép nhìn. Nội dung bên trong vẫn có thể khác."]],
    [["Does the mask hide the diagonal?", "Mặt nạ có che đường chéo không?"], ["Each position here can read itself. Only positions farther to the right are hidden.", "Trong ví dụ này mỗi vị trí được đọc chính nó. Ta chỉ che những vị trí đứng sau nó."]],
  ],
  phongVan: [
    [["How would you check for future leakage?", "Em kiểm lỗi nhìn trước bằng cách nào?"], ["“I’d run two sequences with the same prefix and different endings. If prefix outputs change with randomness disabled, I’d inspect the mask orientation and the softmax axis.”", "“Em chạy hai chuỗi có cùng phần đầu nhưng khác phần sau. Nếu đầu ra ở phần chung đổi khi tắt nguồn ngẫu nhiên thì em kiểm chiều mặt nạ và trục softmax.”"]],
    [["Why divide by the square root instead of the dimension?", "Vì sao chia căn thay vì chia thẳng số chiều?"], ["“I want unit standard deviation under the independence assumptions. At width sixty-four the standard deviation is eight, so dividing by sixty-four would shrink it to one eighth.”", "“Em muốn giữ độ lệch chuẩn quanh một dưới giả thiết độc lập. Với 64 chiều độ lệch chuẩn là tám, chia 64 sẽ làm nó còn một phần tám.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-11-1-float", "11.1 — Floating point: float32, float16, bfloat16 and FP8", "11.1 — Số thực dấu phẩy động: float32, float16, bfloat16 và FP8"),
  lien: [
    link("math-for-ml", "math-ml-3-5-tensor", "3.5 — From matrices to tensors: batches, images and attention shapes", "3.5 — Từ ma trận tới tensor: batch, ảnh và shape của attention"),
    link("math-for-ml", "math-ml-9-5-softmax-on-dinh", "9.5 — Softmax, sigmoid and log-sum-exp: computing them without overflow", "9.5 — Softmax, sigmoid và log-sum-exp: tính mà không tràn số"),
    link("deep-learning", "dl-5-4-tu-viet-attention", "5.4 — Implementing self-attention from scratch", "5.4 — Tự cài đặt self-attention từ đầu"),
  ],
});
