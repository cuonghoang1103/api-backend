import { bai, h, p, loi, bang, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team tries an assistant that reads room schedules. A short request works, but adding a week of bookings runs the machine out of memory. We’ll separate arithmetic work from storage and build a budget that tells us whether to shorten the request or change models.", "Nhóm LabFlow thử trợ lý đọc lịch phòng. Một câu ngắn chạy được, nhưng khi ghép lịch cả tuần vào yêu cầu thì máy báo hết bộ nhớ. Ta sẽ tách chi phí tính toán khỏi chỗ cần lưu, rồi lập một bảng dự trù để biết nên rút ngắn câu hay đổi model."],
  noiDung: [
    h("Start with one output cell",
      "Đếm từ một ô kết quả"),
    p("Each session has three numbers, the group count, duration and equipment count. We want forecasts for cables and chairs. Take a session with two groups, three hours and 1 device. Suppose the cable forecast assigns 1, two and 3 sets per unit to those respective inputs.",
      "Mỗi buổi học có ba con số là số nhóm, số giờ và số thiết bị. Ta muốn dự báo hai thứ là số dây và số ghế. Với một buổi có hai nhóm, 3 giờ, một thiết bị, giả sử mỗi yếu tố đóng góp lần lượt 1, 2, 3 bộ dây trên mỗi đơn vị."),
    p("The products are 2, 6 and 3. Two additions give 11. A floating-point operation is a FLOP, so this cell costs three multiplications and 2 additions. If we start the running sum at 0 and count the first addition too, we get 6 operations, a convenient convention for estimates.",
      "Nhân từng cặp ta được 2, 6 và 3, rồi cộng hai lần để ra 11. Mỗi phép tính trên số dấu phẩy động gọi là 1 FLOP, nên ô này cần ba phép nhân và hai phép cộng. Nếu bắt đầu từ tổng bằng 0 và đếm cả lần cộng đầu tiên thì thành 6, quy ước thường dùng khi ước lượng nhanh."),
    p("Four sessions with two forecasts each require eight output cells. Look at the weight table. Each output cell reads one column of this table and 1 input row. More sessions mean more arithmetic even when the weights stay fixed.",
      "Với 4 buổi và 2 dự báo mỗi buổi, ta cần điền 8 ô. Nhìn bảng trọng số, vì mỗi ô đầu ra đọc một cột của bảng này và một hàng của dữ liệu. Tăng số buổi làm tăng số ô phải tính dù bộ trọng số vẫn giữ nguyên."),
    bang([["Input", "Đầu vào"], ["Cables", "Dây"], ["Chairs", "Ghế"]],
      [["Groups", "Nhóm"], "<strong>1</strong>", "4"],
      [["Hours", "Giờ"], "<strong>2</strong>", "0"],
      [["Devices", "Thiết bị"], "<strong>3</strong>", "1"]),
    p("Let m be the input row count, k the feature count and n the output width. Multiplying an m by k table by a k by n table costs mn(2k−1) FLOPs when counting the additions on paper. For large k we approximate this by 2mkn, twice the product of the three dimensions. Here that gives forty-eight instead of forty.",
      "Gọi m là số hàng đầu vào, k là số đặc trưng và n là số cột kết quả. Phép nhân bảng m hàng k cột với bảng k hàng n cột cần mn(2k−1) FLOPs nếu đếm đúng số phép cộng trên giấy. Với k lớn, ta dùng gần đúng 2mkn, tức hai lần tích 3 kích thước, ở đây là 48 thay cho 40."),
    p("FLOPs count work while FLOPs per second measure the rate of doing it. Two machines may take different amounts of time to perform the same multiplication. Reading weights, dividing the work and handling the particular matrix sizes all contribute to the difference.",
      "Đừng nhầm FLOPs với FLOP mỗi giây. Một bên đếm khối lượng việc, bên kia đo tốc độ thực hiện. Hai máy cùng làm một phép nhân có thể mất thời gian khác nhau vì tốc độ đọc trọng số, cách chia việc và kích thước bảng đều có ảnh hưởng."),
    h("From one pass to an entire training run",
      "Từ 1 lượt đọc tới cả đợt học"),
    p("Take the layer with six weights from our table. Processing one text unit costs about 12 operations on the forward pass. Training also sends slopes back to the inputs and computes slopes for the weights. Each of those jobs uses a matrix multiplication of roughly comparable size.",
      "Giả sử một tầng có 6 trọng số như bảng trên. Một mẩu văn bản đi qua tầng cần khoảng 12 phép tính để tạo đầu ra. Khi học, ta còn phải truyền độ dốc về đầu vào và tính độ dốc cho trọng số, mỗi việc lại dùng một phép nhân bảng với khối lượng gần tương đương."),
    p("That gives about 36 operations for 1 unit in training and about 360 for 10. A language model processes text in units called tokens, which may be words or pieces of words. For a training budget, count every token actually processed, including repeated passes.",
      "Vậy 1 lượt học tốn khoảng 36 phép tính cho một mẩu, còn 10 mẩu tốn khoảng 360. Trong mô hình ngôn ngữ, mẩu văn bản mà máy xử lý gọi là token, có thể là cả từ hay chỉ một phần từ. Khi đọc chi phí, ta đếm số token thực sự đi qua mô hình, kể cả lượt đọc lại."),
    p("Let N count the parameters involved in the large matrix multiplications and D count training tokens. The approximation 6ND FLOPs means 6 times the parameter count times the token count. In <a href=\"https://arxiv.org/abs/2001.08361\">Kaplan and colleagues’ 2020 scaling study</a>, N excludes the embedding table used to look up token vectors.",
      "Gọi N là số tham số tham gia phần nhân bảng lớn, D là số token huấn luyện. Quy tắc gần đúng 6ND FLOPs đọc là 6 lần số tham số nhân số token. Trong bài về quy luật mở rộng của <a href=\"https://arxiv.org/abs/2001.08361\">Kaplan và cộng sự năm 2020</a>, N không tính bảng embedding, tức bảng tra vector theo token."),
    p("This estimate leaves out some context-dependent work, such as comparing positions with one another in attention. <a href=\"https://arxiv.org/abs/2203.15556\">Hoffmann and colleagues’ 2022 Chinchilla study</a> found that compute-optimal model size and training tokens should grow in equal proportion as the budget grows. Doubling the model size calls for doubling the training tokens. Their seventy-billion-parameter model used about 4 times as much data as Gopher. That experiment does not establish a universal token-to-parameter ratio.",
      "Cách đếm ấy bỏ qua một phần chi phí phụ thuộc độ dài ngữ cảnh, chẳng hạn việc so từng vị trí với những vị trí khác trong attention. <a href=\"https://arxiv.org/abs/2203.15556\">Nghiên cứu Chinchilla năm 2022</a> của Hoffmann và cộng sự cho thấy khi tăng ngân sách tính toán, kích thước model và số token huấn luyện nên tăng cùng nhịp để tận dụng ngân sách ấy. Model gấp đôi thì dữ liệu cũng gấp đôi. Bản 70 tỉ tham số dùng lượng dữ liệu gấp khoảng 4 lần Gopher, chứ không cho ta một tỉ lệ cố định cho mọi bài toán."),
    h("Weights and working memory",
      "Chỗ cho trọng số và chỗ cho trí nhớ tạm"),
    p("A weight in fp16 takes two bytes because each byte contains eight bits. A billion weights need two billion bytes, so 7 billion need 14 billion bytes. That’s 14 GB with a billion bytes per gigabyte. A GiB groups bytes in powers of 2, specifically 2³⁰ bytes, so the same weights occupy about 13.04 GiB.",
      "Một trọng số fp16 chiếm 2 byte vì mỗi byte có 8 bit. 1 tỉ trọng số cần 2 tỉ byte, vậy 7 tỉ cần 14 tỉ byte. Nếu đơn vị GB là 1 tỉ byte thì ta có 14 GB, còn GiB đếm theo từng nhóm 2³⁰ byte nên chỉ khoảng 13,04 GiB."),
    p("Look at the horizontal line at 16 GiB and the weight column on the left. The spare room looks reassuring until we account for the memory that grows with every token in an active conversation.",
      "Nhìn đường ngang ở mức 16 GiB và cột trọng số bên trái. Khoảng trống phía trên dễ khiến ta nghĩ đủ chỗ, nhưng mỗi câu đang được sinh còn có một phần bộ nhớ tăng theo số token đã đọc."),
    hinh({x:[.4,3.6],y:[0,19],tenX:[[1,["Weights","Trọng số"]],[2,"+1 GiB"],[3,"+4 GiB"]],truc:["Case","Trường hợp","GiB","GiB"],ve:[{cot:[[1,14e9/2**30],[2,14e9/2**30+1],[3,14e9/2**30+4]],be:.55,mau:"xanh"},{doan:[[.4,16],[3.6,16]],net:"dut",chu:"16 GiB"}]},
      "Weights alone, then one and 4 extra GiB.",
      "3 mức gồm trọng số riêng, thêm 1 GiB và thêm 4 GiB."),
    p("The last column exceeds the limit without changing the model at all. While generating one token at a time, the system can retain previous keys and values to avoid recomputing them. This storage is the KV cache. Its row count grows with the length of each active sequence.",
      "Cột cuối đã vượt giới hạn dù model không hề lớn thêm. Khi sinh từng token, máy có thể giữ lại các hàng key và value của những vị trí trước để khỏi tính lại. Vùng lưu đó gọi là KV cache, và số hàng trong đó tăng theo độ dài của từng chuỗi đang phục vụ."),
    p("Suppose there are 32 layers, each storing eight groups of keys and values with 128 entries per group. One token needs 1,024 key entries and as many value entries per layer. At two bytes each, the 32 layers together use 131,072 bytes per token, or 128 KiB.",
      "Giả sử có 32 tầng, mỗi tầng lưu 8 nhóm key và value, mỗi nhóm rộng 128 số. Một token cần 1.024 số cho key và chừng ấy cho value ở mỗi tầng. Với 2 byte mỗi số, qua 32 tầng ta cần 131.072 byte cho 1 token, tức 128 KiB."),
    p("Let B count sequences of length T, L count layers, H count key and value groups, d be the width per group and a the bytes per entry. Ideal storage is 2BTLHda bytes, with the leading two counting keys and values. For unequal lengths replace BT with the total number of retained tokens.",
      "Gọi B là số chuỗi cùng độ dài T, L là số tầng, H là số nhóm key và value, d là độ rộng mỗi nhóm và a là byte mỗi số. Bộ nhớ lý tưởng là 2BTLHda byte, với 2 đếm cả key lẫn value. Nếu các chuỗi dài khác nhau, thay BT bằng tổng số token đang giữ."),
    p("Follow the line for a single sequence. Four sequences of 8,192 tokens each require 4 times the middle dot’s storage, exactly the extra amount in the final column of the previous picture.",
      "Nhìn đường tăng theo chiều dài khi chỉ có một chuỗi. Với 4 chuỗi cùng dài 8.192 token, lượng lưu tăng gấp 4 lần chấm giữa, đúng bằng phần thêm ở cột cuối hình trước."),
    hinh({x:[0,16384],y:[0,2.2],truc:["Tokens","Số token","Cache in GiB","Cache theo GiB"],ve:[{ham:t=>t/8192},{diem:[[4096,.5],[8192,1],[16384,2]],mau:"cam"}]},
      "Every 8,192 tokens add 1 GiB under these assumptions.",
      "Mỗi 8.192 token thêm 1 GiB trong giả thiết này."),
    p("When fewer key and value groups are stored than there are query groups, count the groups actually retained. Two models with 7 billion weights can have different cache sizes. Look up the group width and cache data type separately when reading a configuration. If you only need to know whether the weights can be loaded, the first column answers that question. Once LabFlow handles concurrent requests, each sequence needs its own storage for prior positions, so the cache matters too.",
      "Nếu số nhóm key và value ít hơn số nhóm câu hỏi thì phải đếm theo số nhóm thực sự lưu. Cùng 7 tỉ trọng số vẫn có thể đi kèm nhiều kích thước cache khác nhau. Khi đọc cấu hình, hãy tìm chiều rộng của từng nhóm và kiểu số của cache riêng. Nếu chỉ muốn biết tải được trọng số lên máy hay không, bạn có thể dừng ở cột đầu. Nhưng khi LabFlow nhận thêm yêu cầu đồng thời, mỗi chuỗi lại cần chỗ riêng cho các hàng đã đọc, nên phải tính cả cache."),
    h("A budget in Python",
      "Lập bảng dự trù bằng Python"),
    chay(`m, k, n = 4, 3, 2
print("matmul", m*n*(2*k-1), 2*m*k*n)
N, D = 7_000_000_000, 100_000_000
print("training estimate", f"{6*N*D:.2e}")
weights = N * 2
print("GB and GiB", weights/10**9, round(weights/2**30, 3))
for batch in (1, 2, 4):
    cache = 2 * batch * 8192 * 32 * 8 * 128 * 2
    print(batch, cache/2**30, round((weights+cache)/2**30, 3))`,
      `matmul 40 48
training estimate 4.20e+18
GB and GiB 14.0 13.039
1 1.0 14.039
2 2.0 15.039
4 4.0 17.039`, "python"),
    p("The first line sets the matrix dimensions so the next print gives 40 operations on paper and 48 by the shortcut. The training estimate assumes 7 billion participating parameters and 100 million tokens. For serving, weights assigns 2 bytes per parameter and the next line converts that total into both GB and GiB. The loop tries 1, two and 4 sequences, printing cache storage and the combined total for comparison with the chart.",
      "Dòng đầu đặt kích thước bảng để dòng in kế tiếp cho ta 40 phép tính trên giấy và 48 theo cách ước lượng. Hai dòng sau lấy 7 tỉ tham số tham gia phép nhân chính và 100 triệu token để tính chi phí học minh hoạ. Khi chuyển sang phục vụ, weights nhân số trọng số với 2 byte rồi đổi sang cả GB và GiB. Vòng cuối lần lượt giữ 1, 2 và 4 chuỗi, in dung lượng cache và tổng với trọng số để ta đối chiếu từng cột ở hình trên."),
    loi("A total under 16 GiB might tempt an operator to admit more requests. Intermediate results, workspace and reserved memory still need room. Training adds gradients and optimizer state, so this serving budget alone cannot size a training run.",
      "Thấy tổng dưới 16 GiB, người trực có thể nhận thêm yêu cầu ngay. Nhưng bộ nhớ còn phải chứa kết quả trung gian, vùng làm việc và phần hệ thống dành sẵn. Khi huấn luyện còn có gradient và trạng thái của bộ tối ưu, nên bảng phục vụ này không đủ để dự trù lúc học."),
  ],
  may: true, phut: 30,
  viec: [
    ["Reduce stored groups from 8 to 2 while keeping four sequences of the original length. Compute the total and remaining room below 16 GiB. Double the length and repeat.", "Đổi số nhóm lưu từ 8 xuống 2, giữ nguyên 4 chuỗi và độ dài. Tính tổng mới và phần còn lại dưới 16 GiB, rồi thử gấp đôi độ dài để xem kết quả."],
    ["Estimate the operations when the training data is read 3 times. Explain in one sentence why the count alone cannot tell you the elapsed time.", "Tính số phép toán khi đọc lại cùng tập huấn luyện ba lần. Viết một câu giải thích vì sao không thể suy ra thời gian chạy chỉ từ số đó."],
  ],
  giai: [
    p("Two groups need a quarter of the original cache, or 1 GiB for 4 sequences. The total is about 14.039 GiB, leaving 1.961 before overhead. Doubling the length brings the total to 15.039 GiB, leaving about 0.961.",
      "Hai nhóm chỉ cần 1/4 cache, tức một GiB cho 4 chuỗi. Tổng khoảng 14,039 GiB, còn 1,961 GiB trước khi tính phần phụ. Gấp đôi chiều dài thì tổng lên 15,039 GiB, còn khoảng 0,961 GiB."),
    p("Three passes through the same data process 300 million tokens. That costs about 1.26 × 10¹⁹ operations, 3 times the 4.2 × 10¹⁸ above. To estimate elapsed time you also need the throughput achieved on this workload, including time spent waiting for data.",
      "Đọc lại cùng tập dữ liệu 3 lượt nghĩa là máy xử lý 300 triệu token. Chi phí ước tính là 1,26 × 10¹⁹ phép tính, gấp ba lần 4,2 × 10¹⁸ ở trên. Để đổi sang thời gian, bạn còn cần tốc độ thực tế trên chính khối lượng việc ấy, kể cả lúc máy phải chờ dữ liệu."),
  ],
  tuKiem: [
    [["Why does matrix multiplication have a factor of 2?", "Vì sao có hệ số 2 khi nhân ma trận?"], ["Each pair needs a multiplication and we usually count an addition. For long columns the one-addition difference per cell is small.", "Mỗi cặp số cần một phép nhân và thường tính thêm một phép cộng. Với cột dài, chênh một phép cộng mỗi ô rất nhỏ."]],
    [["Are GB and GiB equal?", "GB và GiB có bằng nhau?"], ["A GB counts a billion bytes. A GiB counts 2³⁰ bytes, so the same storage has a smaller numerical value in GiB.", "GB đếm theo 1 tỉ byte. GiB dùng 2³⁰ byte nên cùng một lượng lưu cho số GiB nhỏ hơn."]],
    [["Does the cache grow with more requests?", "Cache có tăng khi thêm yêu cầu?"], ["Yes, if their sequences remain resident together. Each additional token needs new key and value entries.", "Có nếu các chuỗi mới cùng được giữ trong bộ nhớ. Mỗi token mới cần thêm hàng key và value."]],
    [["Why is 6ND only an estimate?", "Vì sao 6ND chỉ là ước lượng?"], ["It counts the main matrix multiplications. Position comparisons and other operations depend on the architecture.", "Nó đếm các phép nhân bảng chính. Chi phí so các vị trí và nhiều phép tính phụ còn tuỳ cấu trúc model."]],
  ],
  phongVan: [
    [["How do you check whether a model fits?", "Em kiểm model có vừa máy thế nào?"], ["“I’d budget weights and cache separately at expected concurrency. Then I’d measure peak memory on the longest supported request to see how much overhead remains.”", "“Em tính riêng trọng số và cache ở số yêu cầu đồng thời dự kiến. Sau đó em đo bộ nhớ đỉnh với câu dài nhất cần hỗ trợ để biết phần phụ còn chiếm bao nhiêu.”"]],
    [["Why can doubling length more than double the work?", "Tại sao tăng chiều dài gấp đôi có thể tốn hơn gấp đôi công tính?"], ["“I’d look at the number of position pairs in attention. Doubling both queries and keys quadruples the number of cells in a full score matrix.”", "“Em nhìn vào số cặp vị trí phải so trong attention. Khi cả số câu hỏi và số nhãn cùng tăng gấp đôi, bảng điểm đầy đủ có gấp 4 lần số ô.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-12-1-doc-paper", "12.1 — Reading an ML paper: \"Attention Is All You Need\" section by section", "12.1 — Đọc một paper ML: \"Attention Is All You Need\" từng phần"),
  lien: [
    link("math-for-ml", "math-ml-3-2-nhan-ma-tran", "3.2 — Matrix multiplication, and why the shapes must match", "3.2 — Nhân ma trận, và vì sao shape phải khớp"),
    link("math-for-ml", "math-ml-10-4-attention-toan", "10.4 — Attention as matrix math: QKᵀ, scaling by √d and softmax", "10.4 — Attention dưới góc nhìn toán: QKᵀ, chia √d và softmax"),
    link("deep-learning", "dl-7-4-het-bo-nho", "7.4 — Debugging out-of-memory errors", "7.4 — Debug lỗi hết bộ nhớ GPU"),
  ],
});
