import { bai, h, p, loi, chay, hinh, soDo, link } from './_chung.mjs';

export default bai({
  lead: ["A teammate sends you “Attention Is All You Need” and asks whether shortening LabFlow messages would speed up the assistant. A full page of notation can send you reading from beginning to end without ever deciding what to measure. We’ll start with one question, locate the relevant equation and test a small piece of it ourselves.", "Bạn nhận được đường dẫn tới “Attention Is All You Need” cùng câu hỏi của đồng đội LabFlow về việc rút ngắn tin nhắn có giúp máy chạy nhanh hơn không. Mở bài báo ra thấy cả trang ký hiệu, ta dễ đọc từ đầu tới cuối rồi vẫn chưa biết phải đo gì. Bài này giúp bạn chọn một câu hỏi, lần tới đúng công thức và tự thử một phần của nó."],
  noiDung: [
    h("Where to start reading",
      "Đọc phần nào trước?"),
    p("Open <a href=\"https://arxiv.org/html/1706.03762v7\">the paper by Vaswani and colleagues</a>, first posted on arXiv in June 2017 and published at NeurIPS 2017. The original task is machine translation. Picture a source sentence such as “phòng đã đầy” and a target sentence “the room is full.” Their lengths differ, which matters when we start counting matrix dimensions.",
      "Mở <a href=\"https://arxiv.org/html/1706.03762v7\">bản bài báo của Vaswani và cộng sự</a>, bạn sẽ thấy công trình đăng trên arXiv tháng 6 năm 2017 và công bố tại NeurIPS 2017. Bài toán gốc là dịch máy, nên ta có thể hình dung đầu vào là câu “phòng đã đầy” và đầu ra là “the room is full”. Hai câu có độ dài khác nhau, điều rất đáng nhớ khi đọc kích thước bảng."),
    p("On the first pass, read the abstract for the claim and the architecture diagram for the data flow. The introduction and background explain why the authors wanted to avoid the sequential dependency of recurrent networks. Leave the names of comparison systems for a later pass, when you know which comparison matters to you.",
      "Ở lượt đầu, đọc tóm tắt để biết nhóm tác giả tuyên bố đã làm gì, rồi nhìn hình kiến trúc để biết dữ liệu đi đâu. Phần mở đầu và bối cảnh giải thích vì sao họ muốn bỏ sự phụ thuộc vào việc xử lý tuần tự trong mạng hồi tiếp. Ta có thể để các tên hệ thống đối chiếu sang lượt sau, khi đã biết mình muốn so điều gì."),
    p("Read the architecture from the bottom up. The encoder on the left turns source words into contextual representations. The decoder on the right uses the translation so far and information from the source to predict the next word. Follow the two branches to their meeting point. This is where self-attention within a sentence gives way to attention across sentences.",
      "Đọc hình từ dưới lên, phía trái nhận câu nguồn rồi tạo các hàng biểu diễn ngữ cảnh, gọi là encoder. Phía phải là decoder, dùng phần bản dịch đã có và thông tin câu nguồn để dự đoán từ tiếp theo. Theo hai nhánh trong sơ đồ tới chỗ chúng gặp nhau, vì đây là chỗ dễ nhầm giữa tự đọc một câu và đọc chéo hai câu."),
    soDo("A[Source sentence] --> B[Encoder]; B --> D[Cross attention]; C[Translation so far] --> E[Masked decoder]; E --> D; D --> F[Next word]", "A[Câu nguồn] --> B[Encoder]; B --> D[Đọc chéo]; C[Bản dịch đã có] --> E[Decoder đọc phần trước]; E --> D; D --> F[Từ kế tiếp]"),
    p("With three source positions and two target positions, each target can query all three source positions. That makes six scores arranged in two rows and three columns. When the target reads its own prefix, it needs a two-by-two table and a mask over the future entry.",
      "Nếu câu nguồn có ba vị trí và bản dịch đã có hai vị trí, mỗi vị trí đích có thể hỏi cả ba vị trí nguồn. Ta cần sáu điểm khớp, xếp thành hai hàng ba cột. Còn khi phía đích tự đọc phần đã có, nó cần bảng hai hàng hai cột và che ô nhìn về tương lai."),
    h("Working through Section 3 with a pencil",
      "Đọc mục 3 bằng bút chì"),
    p("Take a target query looking for a room name. Suppose three source keys receive scaled scores of zero, one and zero. The middle key gets a larger share of attention, so its value contributes more to the output. That is the idea behind Section 3.2, where the paper defines attention in terms of queries, keys and values.",
      "Hãy lấy một câu hỏi của phía đích về tên phòng. Ba nhãn nguồn lần lượt khớp ở mức không, một và không sau khi điều chỉnh độ lớn. Nếu nhãn giữa được nhiều phần chú ý hơn, nội dung của nó sẽ góp nhiều hơn vào đầu ra. Đó là ý chính của mục 3.2, nơi bài báo định nghĩa attention bằng câu hỏi, nhãn tìm kiếm và nội dung."),
    p("Call the query table Q, the key table K and the value table V. Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V tells us to multiply queries by transposed keys, divide by the square root of key width dₖ, normalize scores within rows and mix the values. The raised T turns key rows into columns so every question meets every key.",
      "Gọi bảng câu hỏi là Q, nhãn là K, nội dung là V. Công thức Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V bảo ta nhân câu hỏi với bảng nhãn đã chuyển vị, chia cho căn chiều rộng dₖ của nhãn, đổi điểm thành phần chia theo hàng rồi trộn nội dung. Chữ T trên cao đổi hàng thành cột để mỗi câu hỏi gặp mọi nhãn."),
    p("Section 3.2 also introduces multiple heads, separate sets of queries and keys reading the sentence through different learned transformations. If each position has eight features and we divide them evenly across two heads, each head uses four. Concatenating the results gives eight features before the output projection.",
      "Mục 3.2 còn tách nhiều đầu chú ý, nghĩa là nhiều bộ câu hỏi và nhãn cùng đọc một câu theo các phép biến đổi khác nhau. Nếu mỗi vị trí có tám số và chia đều cho hai đầu, mỗi đầu dùng bốn số. Ghép hai đầu lại sẽ có tám số trước phép biến đổi đầu ra."),
    p("In the original model the representation width d_model is 512, the number of heads h is eight and dₖ is 64. We divide scores by eight because that is the square root of 64. Compare the two bars below to distinguish the full representation from one head.",
      "Ở bản gốc, chiều rộng biểu diễn d_model là 512, số đầu h là tám và dₖ là 64. Ta chia điểm cho tám vì căn của 64 là tám. Nhìn hai cột dưới đây để phân biệt chiều rộng cả vị trí với chiều rộng một đầu."),
    hinh({x:[.2,2.8],y:[0,600],ve:[{cot:[[1,512],[2,64]],be:.5,mau:"xanh"},{chu:"512",tai:[1,550]},{chu:"64",tai:[2,110]}],truc:["Full / head","Cả lớp / một đầu","Width","Số chiều"]},
      "A head uses one eighth of the full width in this configuration.",
      "Một đầu dùng một phần tám chiều rộng trong cấu hình này."),
    p("Eight appears twice for different reasons. It counts heads in one place and gives the square root of head width in the other. With four heads at the same total width, those two numbers would stop matching.",
      "Số tám xuất hiện hai lần nhưng có hai lý do khác nhau. Một lần là số đầu, lần kia là căn chiều rộng từng đầu. Nếu đổi sang cấu hình có bốn đầu mà vẫn giữ tổng chiều rộng, hai con số ấy sẽ không còn trùng nhau."),
    p("Section 3.3 describes a position-wise feed-forward network. Each row passes through the same two transformations with a negative-value gate between them. A toy row of two entries might expand to four and return to two. The original expands from 512 to d_ff of 2,048 and back to 512. Unlike attention, this operation works on each row independently.",
      "Mục 3.3 mô tả mạng tiến theo từng vị trí, tức mỗi hàng đi qua cùng hai phép biến đổi có một lần chặn số âm ở giữa. Ví dụ một hàng hai số có thể mở rộng thành bốn số rồi thu về hai. Bản gốc mở từ 512 tới d_ff bằng 2.048 rồi quay lại 512. Khác với attention, bước này tự xử lý mỗi hàng mà không đọc hàng bên cạnh."),
    p("Sections 3.4 and 3.5 address word order. “A before B” and “B before A” contain the same words if positions are discarded. The authors add position signals to word representations, using sine and cosine waves at different frequencies to distinguish positions.",
      "Mục 3.4 và 3.5 giúp trả lời câu hỏi về thứ tự. Hai câu “A trước B” và “B trước A” có cùng danh sách từ nếu bỏ vị trí. Nhóm tác giả cộng tín hiệu vị trí vào vector từ, dùng các sóng sin và cos ở nhiều nhịp khác nhau để mỗi vị trí có dấu riêng."),
    h("A small test of our interpretation",
      "Một đoạn mã để kiểm cách đọc"),
    p("Try two queries and three keys of width four. The first query activates only the first slot. The middle key contains two there, so division by the square root of four yields one. The second query asks about the second slot, which is zero in all three keys. It therefore averages the values two, eight and five to get five.",
      "Ta thử bảng hai câu hỏi và ba nhãn, mỗi hàng rộng bốn. Câu đầu chỉ bật ô thứ nhất, nhãn giữa có số hai ở ô ấy, nên chia cho căn bốn ta được điểm một. Câu thứ hai hỏi ô thứ hai, nơi cả ba nhãn đều bằng không, nên nhận trung bình ba giá trị hai, tám và năm là năm."),
    chay(`import numpy as np

q = np.eye(4)[:2]
k = np.array([[0.,0,0,0], [2,0,0,0], [0,0,1,0]])
v = np.array([[2.], [8.], [5.]])
scores = q @ k.T / np.sqrt(k.shape[1])
weights = np.exp(scores - scores.max(axis=1, keepdims=True))
weights /= weights.sum(axis=1, keepdims=True)
print(scores)
print(weights.round(4))
print((weights @ v).round(4))
for length in (3, 6, 12):
    print(length, length**2, length*(length+1)//2)`,
      `[[0. 1. 0.]
 [0. 0. 0.]]
[[0.2119 0.5761 0.2119]
 [0.3333 0.3333 0.3333]]
[[6.0925]
 [5.    ]]
3 9 6
6 36 21
12 144 78`, "python"),
    p("The eye call selects two rows of an identity matrix to make the queries. After scoring and scaling, subtract the row maximum, exponentiate and normalize. The third print shows the mixed values. The loop counts cells in a full square and visible cells with future positions masked.",
      "Dòng eye lấy hai hàng đầu của bảng đơn vị để tạo hai câu hỏi. Sau khi nhân và chia, ta trừ điểm cao nhất từng hàng rồi lấy mũ và chuẩn hoá. Dòng in thứ ba cho kết quả trộn, còn vòng cuối đếm số ô của bảng vuông và số ô còn thấy nếu che tương lai."),
    h("Returning to the original question",
      "Quay lại câu hỏi ban đầu"),
    p("Section 4 compares costs as sequence length changes and considers how many steps must run sequentially. Three positions give nine ordered pairs. Six give thirty-six. Follow the upper curve to see why halving the length can substantially reduce this part of the work.",
      "Mục 4 so sánh chi phí theo độ dài chuỗi và số phép tính tuần tự. Với ba vị trí ta có chín cặp có thứ tự, với sáu vị trí có 36 cặp. Nhìn đường cong trên cùng để thấy vì sao cắt nửa chiều dài có thể giảm mạnh phần việc này."),
    hinh({x:[0,12],y:[0,150],truc:["Length","Độ dài","Pairs","Số cặp"],ve:[{ham:t=>t*t},{ham:t=>t*(t+1)/2,mau:"cam"},{diem:[[3,9],[6,36],[12,144]],mau:"xanh"},{diem:[[3,6],[6,21],[12,78]],mau:"cam"}]},
      "The full table above and visible pairs below.",
      "Bảng đầy đủ ở trên, số cặp được phép nhìn ở dưới."),
    p("Reducing the number of pairs does not guarantee a fourfold speedup for the whole system. Per-row work and data movement remain. Section 5 describes training and evaluation conditions. Section 6 reports results and experiments that change individual components. Keep the dataset, metric and configuration together in your notes when reading a result table.",
      "Giảm số cặp không đảm bảo toàn hệ thống nhanh đúng bốn lần vì còn bước xử lý từng hàng và việc đọc dữ liệu. Mục 5 cho biết tác giả huấn luyện và đánh giá trong điều kiện nào, còn mục 6 cho phép kiểm kết quả và những thay đổi từng thành phần. Khi đọc bảng, hãy giữ nguyên tên bộ dữ liệu, thước đo và cấu hình trong cùng một dòng ghi chú."),
    p("The base model has six encoder and six decoder layers and about 65 million parameters. The big model uses width 1,024, sixteen heads, a hidden width of 4,096 and around 213 million parameters. The conclusion suggests directions for further work. To answer our teammate we still need to measure latency on actual LabFlow messages.",
      "Bản cơ sở có sáu lớp encoder và sáu lớp decoder, khoảng 65 triệu tham số. Bản lớn dùng chiều rộng 1.024, 16 đầu, tầng giữa 4.096 và khoảng 213 triệu tham số. Phần kết luận gợi ý hướng mở rộng, còn để trả lời đồng đội ta vẫn cần đo độ trễ với chính tin nhắn LabFlow."),
    loi("Familiarity with GPT can lead readers to picture only a decoder here. They may then apply a triangular mask to the source and remove context that the encoder is allowed to use. Point to the relevant branch of the diagram before deciding what to mask.",
      "Người đọc dễ nhớ kiến trúc GPT rồi gán cho bài này một bộ decoder duy nhất. Khi đó họ áp mặt nạ tam giác lên cả câu nguồn và làm mất ngữ cảnh mà encoder được phép đọc. Hãy chỉ vào từng nhánh trên hình trước khi quyết định ô nào cần che."),
  ],
  may: true, phut: 35,
  viec: [
    ["Write a reading note with a question, the relevant section, a hand calculation and one remaining measurement. Change the toy width to nine while keeping the middle raw score at two and measure its new share.", "Viết một phiếu đọc gồm câu hỏi, mục chứa bằng chứng, phép tính tay và điều còn phải đo. Thử thay chiều rộng ví dụ bằng chín, giữ điểm thô ở nhãn giữa bằng hai rồi đo lại phần chia."],
    ["If you use an AI tutor, show it the formula and ask why the second row gives five. Ask for one change that would alter that result, then run the experiment yourself.", "Nếu dùng AI làm gia sư, hãy đưa đoạn công thức và hỏi vì sao hàng thứ hai cho năm. Yêu cầu gia sư chỉ ra một thay đổi làm kết quả ấy khác đi, sau đó tự chạy để xác minh."],
  ],
  giai: [
    p("The square root of nine is three, so the middle score becomes two thirds and its weight is about 0.493. Append five zero columns to both matrices to preserve dot products. Your note should say that this isolates the scaling factor without retraining a model.",
      "Căn chín bằng ba nên điểm giữa còn hai phần ba, phần chia của nó khoảng 0,493. Có thể nối thêm năm cột không vào cả hai bảng để giữ nguyên tích vô hướng. Ghi chú nên chỉ rõ ta vừa thử tác dụng của hệ số chia, không hề huấn luyện lại mô hình."),
    p("Set the second entry of the middle key to two and the second query favors the value eight. The result now matches the original first row. If a tutor claims that changing V alters the scores, check the score line, which never reads V.",
      "Đổi ô thứ hai của nhãn giữa thành hai làm câu hỏi thứ hai ưu tiên giá trị tám. Kết quả mới bằng kết quả hàng đầu trong mã gốc. Nếu gia sư bảo đổi V sẽ làm bảng điểm thay đổi, hãy đối chiếu dòng scores vì dòng ấy chưa dùng V."),
  ],
  tuKiem: [
    [["Where is the attention formula?", "Tìm công thức attention ở đâu?"], ["Section 3.2 describes scoring and mixing values. Section 4 addresses how cost changes with length.", "Mục 3.2 mô tả cách tính điểm và trộn nội dung. Mục 4 giúp đọc chi phí theo độ dài."]],
    [["Why can cross-attention be rectangular?", "Vì sao bảng đọc chéo có thể hình chữ nhật?"], ["Source and target lengths may differ. Rows count queries and columns count keys.", "Câu nguồn và câu đích có thể dài khác nhau. Số hàng đếm câu hỏi còn số cột đếm nhãn."]],
    [["Should the original use the square root of 512?", "Có nên chia cho căn 512 ở bản gốc?"], ["Each head uses sixty-four dimensions. Its scores are divided by eight.", "Không, từng đầu dùng 64 chiều. Điểm của đầu ấy được chia cho tám."]],
    [["Is the abstract enough to establish speed?", "Tóm tắt có đủ để kết luận về tốc độ?"], ["It describes the main claim. Check measurement conditions and workload in the experiments.", "Tóm tắt cho biết tuyên bố chính. Ta cần xem điều kiện đo và khối lượng việc trong phần thí nghiệm."]],
  ],
  phongVan: [
    [["How do you approach a new paper?", "Em đọc paper mới như thế nào?"], ["“I choose a testable question, find the relevant figure and equation and build a toy example. I record the experimental conditions so I can judge whether the results transfer to my task.”", "“Em chọn một câu hỏi có thể kiểm, tìm hình và công thức liên quan rồi dựng ví dụ nhỏ. Khi đọc kết quả em ghi luôn điều kiện đo để biết có áp được cho việc của mình không.”"]],
    [["How do you verify an AI explanation?", "Em kiểm lời giải thích của AI ra sao?"], ["“I ask for the exact section and a prediction about changing one number. Then I check the original and run that experiment, especially when the explanation sounds very confident.”", "“Em yêu cầu nó chỉ đúng mục và dự đoán kết quả khi đổi một con số. Sau đó em đối chiếu bản gốc và chạy phép thử, nhất là khi câu trả lời nghe rất trôi chảy.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-12-2-phong-van", "12.2 — Math interview questions for AI/ML and Data Science roles", "12.2 — Câu hỏi phỏng vấn toán cho vị trí AI/ML và Data Science"),
  lien: [
    link("math-for-ml", "math-ml-10-4-attention-toan", "10.4 — Attention as matrix math: QKᵀ, scaling by √d and softmax", "10.4 — Attention dưới góc nhìn toán: QKᵀ, chia √d và softmax"),
    link("deep-learning", "dl-5-4-tu-viet-attention", "5.4 — Implementing self-attention from scratch", "5.4 — Tự cài đặt self-attention từ đầu"),
    link("math-for-ml", "math-ml-3-5-tensor", "3.5 — From matrices to tensors: batches, images and attention shapes", "3.5 — Từ ma trận tới tensor: batch, ảnh và shape của attention"),
  ],
});
