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
    p("Let the first slot represent status and the second the room name. A query interested only in status is (1, 0). The room key is (0, 1) and the status key is (2, 0). Multiplying matching entries and adding gives 1·0 + 0·1 = 0 for the name and 1·2 + 0·0 = 2 for status.",
      "Giả sử ô đầu nói về tình trạng, ô sau nói về tên phòng. Câu hỏi chỉ quan tâm tình trạng nên ta ghi (1, 0), còn nhãn tên phòng là (0, 1) và nhãn tình trạng là (2, 0). Nhân từng cặp ô rồi cộng, ta được 1·0 + 0·1 = 0 cho tên phòng và 1·2 + 0·0 = 2 cho tình trạng."),
    p("That calculation is the dot product q·k, where q is the query row and k is a key row. Look along the horizontal direction of the question. Only the part of each key pointing along that direction contributes to this particular score.",
      "Đây là tích vô hướng q·k, với q là hàng câu hỏi và k là hàng nhãn. Nhìn hình theo hướng ngang của câu hỏi, vì chỉ phần nhãn chạy theo hướng ấy mới góp vào điểm lần này."),
    hinh({x:[-.5,3],y:[-.5,2],ve:[{mui:[[0,0],[2,0]],mau:"cam",chu:"k₂",lech:[14,-12]},{mui:[[0,0],[1,0]],chu:"q",lech:[0,18]},{mui:[[0,0],[0,1]],mau:"la",chu:"k₁",lech:[18,0]}]},
      "The first key is perpendicular to the query.",
      "Nhãn thứ nhất vuông góc với câu hỏi."),
    p("Switch the question to the second slot and the keys exchange roles. But with dozens of slots even random queries can produce large scores. Before allocating attention, we need to understand how much those scores can fluctuate.",
      "Nếu đổi câu hỏi sang ô thứ hai thì vai trò hai nhãn đảo lại. Nhưng khi tăng số ô từ 2 lên hàng chục, ngay cả những câu hỏi ngẫu nhiên cũng có thể tạo điểm rất lớn. Đó là lý do ta phải xem điểm khớp dao động ra sao trước khi chia phần chú ý."),
    h("Why divide by a square root?",
      "Vì sao chia cho căn bậc 2?"),
    p("Imagine four people flipping separate fair coins, each adding 1 for heads and subtracting 1 for tails. Each contribution averages 0 and its square is always 1. The total can reach 4 or −4, so why use 2 as the typical size of its fluctuations?",
      "Hình dung 4 người tung đồng xu riêng, mỗi người góp 1 điểm nếu sấp và trừ 1 nếu ngửa. Với đồng xu cân bằng, trung bình mỗi người góp 0 nhưng bình phương phần góp luôn bằng 1. Tổng có thể lên 4 hoặc xuống −4, vậy vì sao ta lại lấy 2 làm mức dao động điển hình?"),
    p("Variance measures the average squared distance from the mean. Squaring the total produces cross terms between pairs of players. They average to 0 because the players are independent and each contribution has mean 0. The four squares remain, giving variance 4 and standard deviation 2, its square root.",
      "Để đo độ dao động, ta lấy trung bình bình phương khoảng lệch khỏi mức trung bình, gọi là phương sai. Khi bình phương tổng, các tích chéo giữa hai người lúc dương lúc âm và trung bình bằng 0 vì họ độc lập và mỗi người có trung bình 0. Còn lại 4 bình phương, nên phương sai bằng 4 và độ lệch chuẩn, tức căn của phương sai, bằng 2."),
    p("Now let each query and key entry independently take either one or minus 1 with equal probability. Their product is again equally likely to be one or minus 1, just like the coin game. With 64 entries the score has standard deviation 8. Dividing by 8 brings it back to 1.",
      "Giờ cho mỗi ô của câu hỏi và nhãn nhận độc lập 1 hoặc −1 với cơ hội ngang nhau. Tích của hai ô vẫn là 1 hoặc −1, nên bài toán đúng như trò tung xu. Với 64 ô, độ lệch chuẩn của điểm lên 8, chia điểm cho 8 thì trở về 1."),
    p("Call the number of entries in a key or query dₖ. Under independence, 0 means and unit variances, Var(q·k) = dₖ says that the score variance equals the number of entries. These assumptions explain the scaling choice. Learned vectors can have correlations and very different magnitudes.",
      "Gọi dₖ là số ô của mỗi key và query. Nếu các thành phần độc lập, trung bình 0 và phương sai 1 thì Var(q·k) = dₖ, nghĩa là phương sai điểm bằng số ô. Đây là giả thiết để hiểu cách chia, còn các hàng đã học có thể tương quan và có độ lớn khác hẳn."),
    p("Try scores of 0 and 8. Exponentiate both and divide by their sum. Eight gets more than 99.9 percent of the weight. After division by 8, the winning score of 1 gets about 73 percent. Notice how the curve flattens, so that another small score change barely affects the allocation.",
      "Thử 2 điểm 0 và 8. Nếu lấy mũ rồi chia cho tổng, điểm 8 nhận hơn 99,9 phần trăm, còn sau khi chia 8 thì điểm 1 chỉ nhận khoảng 73 phần trăm. Để mắt vào chỗ đường cong gần nằm ngang, nơi đổi điểm thêm chút nữa gần như không đổi được phần chia."),
    hinh({x:[0,9],y:[0,1.1],truc:["Score gap","Chênh điểm","Top weight","Phần lớn nhất"],ve:[{ham:x=>1/(1+Math.exp(-x))},{diem:[[1,1/(1+Math.exp(-1))],[8,1/(1+Math.exp(-8))]],mau:"cam"}]},
      "Gaps of 1 and 8 on the same curve.",
      "2 mức chênh 1 và 8 trên cùng đường cong."),
    p("That flat region gives very small gradients through the allocation, making learning harder. The allocation itself is called softmax. Division by the square root of the key width happens first to control the score scale. The weights sum to 1 even if we skip that adjustment.",
      "Chỗ phẳng ấy khiến gradient qua phép chia phần rất nhỏ, làm việc học khó hơn. Phép chia phần gọi là softmax, còn chia cho căn số ô diễn ra trước đó để điều chỉnh độ lớn của điểm. Tổng phần chia vẫn bằng 1 kể cả khi bỏ bước điều chỉnh."),
    h("From one query to an entire sentence",
      "Từ một câu hỏi tới cả câu"),
    p("Suppose the room card contains 2 and the status card contains 8. An even split gives 5. Giving status 3/4 of the weight yields 6.5. A whole vector works the same way, with a weighted average for each content coordinate.",
      "Giả sử phiếu tên phòng chứa số 2, phiếu tình trạng chứa số 8. Nếu chia đều ta nhận 5, còn nếu tình trạng được 3/4 thì kết quả là 6,5. Thay một số bằng cả dãy số cũng vậy, ta lấy trung bình có trọng số riêng cho từng ô nội dung."),
    p("Stack queries into Q, keys into K and values into V. The formula in <a href=\"https://arxiv.org/html/1706.03762v7\">Attention Is All You Need</a> is softmax(QKᵀ/√dₖ)V. The transpose turns key rows into columns. Multiply to score all pairs, scale by the square root of key width, normalize each row and multiply by the value table.",
      "Gom câu hỏi thành bảng Q, nhãn thành K và nội dung thành V. Công thức trong <a href=\"https://arxiv.org/html/1706.03762v7\">Attention Is All You Need</a> là softmax(QKᵀ/√dₖ)V. Ta đổi hàng nhãn thành cột bằng T, nhân để có mọi cặp điểm, chia cho căn số ô, chia phần theo từng hàng rồi nhân bảng nội dung."),
    p("When reading left to right, the first position can see only itself and the second can see the first two cards. We set entries above the diagonal to negative infinity before softmax so their weights become 0. This triangular pattern is called a causal mask because it keeps future information out.",
      "Trong bản tự đọc theo thứ tự, phiếu đầu chỉ được nhìn chính nó, phiếu thứ hai được nhìn hai phiếu đầu. Ta che các ô phía trên đường chéo bằng âm vô cực trước softmax để phần chia ở đó bằng 0. Bảng tam giác ấy gọi là mặt nạ nhân quả vì nó giữ thông tin tương lai ở ngoài."),
    bang([["Query", "Hỏi từ"], ["Room", "Tên"], ["Status", "Tình trạng"], ["Action", "Thao tác"]],
      [["Room", "Tên"], "1", "0", "0"],
      [["Status", "Tình trạng"], "<strong>¼</strong>", "<strong>¾</strong>", "0"],
      [["Action", "Thao tác"], "⅓", "⅓", "⅓"]),
    p("To reproduce this table, give the status key a scaled score of ln 3 in row two and all other visible entries 0. The exponential of ln 3 is 3, so the first two cards split the weight 1 to 3. The last query contains two zeros and matches every label equally.",
      "Để nhận đúng bảng này, ta cho điểm tình trạng sau chia bằng ln 3 ở hàng 2, các điểm được phép khác bằng 0. Mũ của ln 3 bằng 3, nên hai phiếu đầu chia một phần và ba phần. Hàng cuối hỏi bằng hai số 0 nên cả ba nhãn đều khớp ngang nhau."),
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
    p("The three tables have the same number of rows but the values need just 1 column. The score line uses the width of K. The triangular mask starts one diagonal above the main diagonal. The weight lines subtract each row’s maximum before exponentiating and keep the dimension so each row gets its own denominator.",
      "Ba bảng đầu có cùng số hàng, nhưng nội dung chỉ cần một cột. Dòng scores dùng chiều rộng K, còn triu bắt đầu từ đường chéo ngay phía trên đường chính. Hai dòng weights trừ mức cao nhất từng hàng trước khi lấy mũ rồi chia cho tổng, giữ trục để mỗi hàng nhận đúng mẫu số."),
    p("The return statement exposes both the allocation and the mixed values. Ravel flattens the result for easy reading. The last print changes the future message from 5 to fifty. Only the last output moves, exactly what we expect from a left-to-right text generator. When moving to PyTorch, check what True means before reusing the mask. In <a href=\"https://docs.pytorch.org/docs/2.16/generated/torch.nn.functional.scaled_dot_product_attention.html\">scaled_dot_product_attention</a>, True allows attention. In the attention mask for nn.MultiheadAttention it blocks attention. Use <code>~mask</code> to invert a Boolean mask.",
      "Dòng return trả cả phần chia và nội dung đã trộn. Ravel trải cột ra để dễ đọc, còn lần in cuối thay nội dung tương lai từ 5 thành 50. Chỉ kết quả cuối đổi, đúng điều ta muốn ở 1 bộ sinh văn bản đọc từ trái sang phải. Nếu chuyển sang PyTorch, hãy kiểm ý nghĩa của True trước khi dùng lại mặt nạ. Với <a href=\"https://docs.pytorch.org/docs/2.16/generated/torch.nn.functional.scaled_dot_product_attention.html\">scaled_dot_product_attention</a>, True nghĩa là được nhìn, còn với mặt nạ attention của nn.MultiheadAttention thì True nghĩa là bị che. Đổi giữa hai cách bằng <code>~mask</code> với mặt nạ boolean."),
    loi("Putting 0 in a masked slot still gives the future a share because exp(0) = 1. When adding padding, check whether each row has any visible positions left. Masking everything would make the maximum subtraction a difference of two negative infinities, producing NaN.",
      "Nếu điền 0 vào ô bị che vì nghĩ như thế là bỏ qua, phiếu tương lai vẫn nhận phần chú ý vì exp(0) = 1. Khi thêm ô đệm, bạn cũng cần xem từng hàng còn chỗ nào được phép nhìn không. Nếu che hết, phép trừ mức cao nhất sẽ thành trừ hai số âm vô cực và sinh NaN."),
  ],
  may: true, phut: 30,
  viec: [
    ["Add a second value column containing 3, 7 and 2 without changing any queries. Compute the new output column by hand and check that the attention weights stay the same.", "Thêm cột nội dung thứ 2 gồm 3, 7, 2 và giữ nguyên câu hỏi. Tính tay cột đầu ra mới rồi chạy để kiểm rằng bảng phần chia không đổi."],
    ["Replace the masked scores with 0 and make the final value very large. Record which outputs move and explain why a row-sum check can still pass.", "Ở các ô bị che, thay âm vô cực bằng 0, rồi đặt giá trị cuối cùng thật lớn. Ghi lại hàng nào bị ảnh hưởng và giải thích vì sao kiểm bằng tổng từng hàng vẫn có thể qua."],
  ],
  giai: [
    p("The first row simply receives 3. The second takes 1/4 of 3 plus 3/4 of 7, giving 6. The last takes the average of all 3, giving 4. Changing value width leaves the lookup untouched.",
      "Hàng đầu nhận nguyên 3, hàng 2 lấy 1/4 của 3 cộng 3/4 của 7 thành 6. Hàng cuối chia đều nên nhận 4. Độ rộng nội dung đổi mà phép tìm nhãn vẫn như cũ."),
    p("With 0 masking both early rows assign positive weight to the last card. Softmax still divides by the sum, so each row totals 1. Changing future content catches a bug that the sum check misses.",
      "Khi che bằng 0, cả hai hàng đầu đều có phần dương dành cho phiếu cuối. Softmax vẫn chia cho tổng nên mỗi hàng cộng đúng 1. Phép thử đổi tương lai bắt được lỗi mà kiểm tổng bỏ qua."),
  ],
  tuKiem: [
    [["Why transpose K?", "Vì sao K cần chuyển vị?"], ["Each query must meet every key row. Transposition makes those rows into columns for matrix multiplication.", "Mỗi hàng câu hỏi cần nhân với từng hàng nhãn. Chuyển vị đặt các nhãn thành cột cho phép nhân ma trận."]],
    [["Why not scale by value width?", "Vì sao không dùng chiều rộng V để chia?"], ["We score matches before reading any values. The number of terms depends on query and key width.", "Điểm khớp được tính trước khi lấy nội dung. Số tích cộng lại phụ thuộc chiều rộng của câu hỏi và nhãn."]],
    [["What if two keys tie?", "Nếu hai nhãn có cùng điểm?"], ["They receive equal weights if both are visible. Their values may still differ.", "Chúng được chia phần bằng nhau khi cùng được phép nhìn. Nội dung bên trong vẫn có thể khác."]],
    [["Does the mask hide the diagonal?", "Mặt nạ có che đường chéo không?"], ["Each position here can read itself. Only positions farther to the right are hidden.", "Trong ví dụ này mỗi vị trí được đọc chính nó. Ta chỉ che những vị trí đứng sau nó."]],
  ],
  phongVan: [
    [["How would you check for future leakage?", "Em kiểm lỗi nhìn trước bằng cách nào?"], ["“I’d run two sequences with the same prefix and different endings. If prefix outputs change with randomness disabled, I’d inspect the mask orientation and the softmax axis.”", "“Em chạy 2 chuỗi có cùng phần đầu nhưng khác phần sau. Nếu đầu ra ở phần chung đổi khi tắt nguồn ngẫu nhiên thì em kiểm chiều mặt nạ và trục softmax.”"]],
    [["Why divide by the square root instead of the dimension?", "Vì sao chia căn thay vì chia thẳng số chiều?"], ["“I want unit standard deviation under the independence assumptions. At width 64 the standard deviation is 8, so dividing by 64 would shrink it to 1/8.”", "“Em muốn giữ độ lệch chuẩn quanh 1 dưới giả thiết độc lập. Với 64 chiều độ lệch chuẩn là 8, chia 64 sẽ làm nó còn 1/8.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-11-1-float", "11.1 — Floating point: float32, float16, bfloat16 and FP8", "11.1 — Số thực dấu phẩy động: float32, float16, bfloat16 và FP8"),
  lien: [
    link("math-for-ml", "math-ml-3-5-tensor", "3.5 — From matrices to tensors: batches, images and attention shapes", "3.5 — Từ ma trận tới tensor: batch, ảnh và shape của attention"),
    link("math-for-ml", "math-ml-9-5-softmax-on-dinh", "9.5 — Softmax, sigmoid and log-sum-exp: computing them without overflow", "9.5 — Softmax, sigmoid và log-sum-exp: tính mà không tràn số"),
    link("deep-learning", "dl-5-4-tu-viet-attention", "5.4 — Implementing self-attention from scratch", "5.4 — Tự cài đặt self-attention từ đầu"),
  ],
});
