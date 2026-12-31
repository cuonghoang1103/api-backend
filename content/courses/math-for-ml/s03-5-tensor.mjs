import { bai, h, p, loi, chay, link, hinh, bang, soDo } from './_chung.mjs';

export const lesson14 = bai({
  may: true, phut: 30,
  lead: ["The LabFlow dashboard reads a room plan correctly when we send one image at a time. Send two and the first result changes with the second picture. The program might be mixing rooms or reading height as a color channel. We’ll follow a single value through a batch of images and use the same reasoning to check a language model calculation.","Bảng điều khiển LabFlow hiển thị đúng sơ đồ phòng khi gửi từng ảnh, nhưng gửi 2 ảnh cùng lúc thì kết quả ảnh đầu thay đổi theo ảnh thứ 2. Có thể máy đang trộn phòng, cũng có thể nó đọc nhầm chiều cao thành kênh màu. Ta sẽ lần theo một ô số qua cả lô ảnh rồi dùng cùng cách đọc để kiểm phép tính trong mô hình ngôn ngữ."],
  noiDung: [
    h("A stack of tables needs another label","Một chồng bảng cần thêm nhãn"),
    p("A seating plan has two rows with three seats in each. A worker counts visits to each seat over a day. The row by the door has 1, 2 and 3 visits and the inner row has 4, 5 and 6. To find the seat with five visits we go to the second row and second column.","Trên sơ đồ có hai hàng bàn, mỗi hàng 3 chỗ. Người trực ghi số lượt dùng từng chỗ trong một ngày, hàng gần cửa là 1, 2, 3, hàng trong là 4, 5, 6. Muốn tìm chỗ có 5 lượt thì đi tới hàng thứ hai, cột thứ hai."),
    bang([['Row','Hàng'],'1','2','3'],['1','1','2','3'],['2','4','<strong>5</strong>','6']),
    p("Tomorrow adds another table. Stack the sheets and we now have to say which one to pick to recover today’s five. In machine learning code an array with potentially many axes like this is usually called a <strong>tensor</strong>. Here the three axes choose the day, row and column in that order.","Ngày mai lại có một bảng như vậy. Đặt 2 tờ lên nhau, muốn tìm đúng số 5 hôm nay còn phải nói lấy tờ nào. Trong lập trình học máy, một mảng số có thể có nhiều trục như thế thường gọi là <strong>tensor</strong>. Ở đây ba trục lần lượt chọn ngày, hàng và cột."),
    p("A group of observations processed together in one pass is a batch. With two days as observations, shape (2, 2, 3) means two sheets, two rows per sheet and three columns per row. Multiply those sizes to count twelve values. Swapping the first two axes leaves the shape unchanged, so we need distinctive data to test it.","Một nhóm mẫu đưa qua cùng phép tính trong 1 lượt gọi là batch, hay lô. Với 2 ngày là hai mẫu, shape (2, 2, 3) nói có 2 tờ, mỗi tờ hai hàng 3 cột. Nhân 3 kích thước được 12 số. Đổi chỗ hai trục đầu vẫn thấy cùng shape nên phải thử bằng dữ liệu khác nhau."),
    h("Adding a second measurement per seat","Thêm một lớp thông tin ở mỗi chỗ"),
    p("Now the desk also logs minutes of machine use at each seat. Keep two matching sheets for each day so that the units stay separate. Each sheet carrying one type of information is a channel, like the red, green and blue planes of a color image. Trace the path to the five in the diagram.","Giờ mỗi ngày quầy ghi thêm số phút máy chạy ở mỗi bàn. Thay vì nhét hai đơn vị vào cùng ô, ta giữ 2 tờ cùng bố cục cho từng ngày. Mỗi tờ ghi một loại thông tin gọi là kênh, giống như tách 1 ảnh màu thành các lớp đỏ, lục và lam. Nhìn đường dẫn tới ô 5 trong sơ đồ."),
    soDo('A["Day 1"] --> B["Visits"]\n  B --> C["Row 2"]\n  C --> D["Column 2 gives 5 visits"]', 'A["Ngày 1"] --> B["Lượt dùng"]\n  B --> C["Hàng 2"]\n  C --> D["Cột 2 có 5 lượt"]'),
    p("That path is written (B, C, H, W). B counts batch members, C counts channels, H counts rows along the height and W counts columns across the width. Two days with two channels, two rows and three columns need 24 numbers. Python indexes from 0, putting our value at [0, 0, 1, 1].","Đường đi ấy được viết (B, C, H, W). B đếm mẫu trong lô, C đếm kênh, H là số hàng theo chiều cao và W là số cột theo chiều rộng. Với 2 ngày, 2 kênh, hai hàng và ba cột, ta cần 24 số. Chỉ số Python bắt đầu từ 0 nên ô cần tìm ở [0, 0, 1, 1]."),
    p("Another library might expect channels last. After selecting a day, row and column we should then have two measurements at the same seat. If that desk saw 50 minutes of use we expect 5 and 50 together. Will reshaping the numbers in their existing order get us there?","Một thư viện khác có thể muốn kênh ở cuối, nghĩa là mỗi khi chọn xong ngày, hàng và cột thì còn lại hai số tại cùng 1 bàn. Nếu số phút ở đó là 50, kết quả phải là cặp 5 và 50. Dồn lại thành hình mới mà vẫn đọc số theo thứ tự cũ có làm được không?"),
    chay(`import numpy as np
visits = np.arange(1, 13).reshape(2, 2, 3)
x = np.stack([visits, 10*visits], axis=1)
print(x.shape, x[0,0,1,1])
good = x.transpose(0,2,3,1)
bad = x.reshape(good.shape)
print(good.shape, good[0,1,1], bad[0,1,1])
print(good[0,0,0], bad[0,0,0])`, `(2, 2, 2, 3) 5
(2, 2, 3, 2) [ 5 50] [30 40]
[ 1 10] [1 2]`, 'python'),
    p("The first line after the import creates day, row and column axes using values 1 through 12. To make checking easy, give every visit exactly 10 minutes. Stack places visit counts and minutes on a new axis at position one, just after day. The first print checks our marked cell.","Dòng đầu sau phần nhập thư viện dựng ba trục ngày, hàng, cột với số từ 1 đến 12. Để dễ kiểm, giả sử mỗi lượt dùng đúng 10 phút. Hàm stack đặt bảng lượt và bảng phút cạnh nhau trên trục mới ở vị trí 1, ngay sau ngày. Dòng in đầu kiểm ô đã khoanh."),
    p("In transpose the sequence 0, 2, 3, 1 lists old axes in their new order. The reshape call below only regroups the sequence into the requested sizes. Identical shapes now give very different readings. Compare the bars below for the minutes reported at the first seat by the two methods.","Trong transpose, dãy 0, 2, 3, 1 liệt kê các trục cũ theo thứ tự mới. Hàm reshape bên dưới chỉ chia lại dãy theo kích thước yêu cầu. Cùng hình dạng mà hai số đọc được khác hẳn. Nhìn hai cột dưới đây để so số phút ở bàn đầu tiên theo hai cách."),
    hinh({ tenX: [[1,["Transpose","Chuyển trục"]],[2,["Reshape","Đổi shape"]]], truc: ["Method","Cách tính","Minutes","Số phút"], x: [0,3], y: [0,12], vuong: false, ve: [{cot:[[1,10]]},{cot:[[2,2]],mau:'cam'}] }, "First seat minutes after transposing and reshaping", "Số phút bàn đầu tiên khi chuyển trục và khi đổi shape"),
    p("The correct pair is 1 visit and 10 minutes. The wrong one uses the next desk’s two visits as the minutes. If we want to subtract reference values of 1 visit and 10 minutes, an array of two numbers can be reused at every seat when channels come last. This reuse along compatible axes is broadcasting, covered in Machine Learning 3.2 below.","Cặp đúng là 1 lượt và 10 phút, còn cặp sai lấy luôn 2 lượt ở bàn bên làm số phút. Nếu cần trừ riêng hai mốc 1 lượt và 10 phút, mảng hai số có thể dùng lặp theo mọi bàn khi kênh ở cuối. Việc tự dùng chung theo các trục tương thích gọi là broadcasting, có bài Machine Learning 3.2 ở cuối trang."),
    h("From seat positions to word positions","Từ chỗ ngồi sang chỗ của một từ"),
    p("The desk has two messages, each split into three small pieces called tokens. A token might be a word or just part of one. Represent each piece by two numbers. Stack the tables to get shape (B, T, d), with B for two messages, T for three positions and d for two numbers per position.","Quầy có hai lời nhắn, mỗi lời được tách thành ba mảnh nhỏ gọi là token. 1 token có thể là một từ hoặc chỉ một phần từ. Mỗi mảnh được mô tả bằng hai số. Chồng hai bảng lên cho shape (B, T, d), với B là hai lời nhắn, T là ba vị trí và d là hai số mỗi vị trí."),
    p("In attention, a way for one position to gather information from others, we can start by scoring relevance. Let the first position ask with the pair (1, 2). Three available positions offer (1, 0), (0, 1) and (1, 1). The dot products give 1, 2 and 3. Look for the bar that receives both parts of the question.","Trong attention, cách để một vị trí lấy thông tin từ vị trí khác, ta có thể bắt đầu bằng việc chấm mức liên quan. Tạm coi vị trí đầu đang hỏi bằng cặp (1, 2), ba vị trí cho tra lần lượt đưa ra (1, 0), (0, 1) và (1, 1). Tích vô hướng cho 1, 2 rồi 3. Nhìn cột nào nhận cả hai phần của câu hỏi."),
    hinh({ tenX: [[1,["Key 1","Vị trí 1"]],[2,["Key 2","Vị trí 2"]],[3,["Key 3","Vị trí 3"]]], truc: ["Position","Vị trí","Score","Điểm"], x: [0,4], y: [0,4], vuong: false, ve: [{cot:[[1,1],[2,2],[3,3]]}] }, "Three raw scores for the first query", "3 điểm thô của vị trí hỏi đầu tiên"),
    p("Position three takes 1 + 2 and comes out on top. These are raw scores with further steps needed before they become contributions. Call the query table Q and the lookup key table K. Each has three rows and two columns for one message, so multiplying Q by the transpose of K gives three rows of three scores.","Vị trí thứ 3 lấy 1 + 2 nên cao nhất. Đó mới là điểm thô, còn phải qua các bước khác mới thành mức đóng góp. Gọi bảng các câu hỏi là Q, bảng cho tra là K. Mỗi bảng có ba hàng 2 cột trong một lời nhắn, nên nhân Q với K chuyển vị cho ba hàng 3 cột điểm."),
    p("Two messages need two separate score tables. Swap only the last two axes of K from (2, 3, 2) to (2, 2, 3), leaving the first axis to keep each pair together. The at sign applies matrix multiplication to the final two axes for each matching batch member.","Hai lời nhắn phải có hai bảng điểm riêng. Ta chỉ đổi hai trục cuối của K, từ (2, 3, 2) thành (2, 2, 3), giữ nguyên trục đầu để ghép đúng lô. Dấu @ thực hiện phép nhân ma trận trên hai trục cuối cho từng cặp tương ứng."),
    chay(`import numpy as np
Q = np.array([[[1,2],[2,0],[0,1]]]*2)
K = np.array([[[1,0],[0,1],[1,1]], [[10,0],[0,10],[10,10]]])
scores = Q @ K.swapaxes(-1,-2)
other = np.einsum("btd,bsd->bts", Q, K)
print(scores.shape, np.array_equal(scores, other))
print(scores[:,0,:])`, `(2, 3, 3) True
[[ 1  2  3]
 [10 20 30]]`, 'python'),
    p("Q gives both messages the same first query while K deliberately makes the second message’s keys 10 times larger. Swapaxes uses −1 for the last axis and −2 for the next to last. The two score rows should differ by exactly a factor of 10 even though one call processes them both.","Dòng Q cho hai lời nhắn cùng câu hỏi đầu, nhưng dòng K cố ý cho lời nhắn sau những cặp lớn gấp 10. Hàm swapaxes nhận −1 là trục cuối, −2 là trục kế cuối. Hai dòng điểm phải khác nhau đúng 10 lần dù cả hai cùng tính trong một lệnh."),
    p("Einsum gives names to axes. In btd,bsd-&gt;bts the b keeps us in one message, t selects the query position and s selects the key position. The d appears in both inputs and disappears from the output, so multiply corresponding entries and sum over d. Array_equal compares the complete results from both approaches.","Cách viết einsum đặt tên cho từng trục. Trong btd,bsd-&gt;bts, chữ b giữ cùng lời nhắn, t chọn vị trí hỏi, s chọn vị trí trả lời. Chữ d xuất hiện trong hai đầu vào nhưng mất ở đầu ra nên nhân từng cặp rồi cộng theo d. Hàm array_equal đối chiếu toàn bộ hai cách tính."),
    p("Here the first two scores are 1 and 2, matching the query entries exactly. The first key keeps only the first entry and the next key keeps only the second. Deliberately including zeros in a small test like this can reveal which entry a multiplication reads without tracing the whole program.","Ở đây hai vị trí đầu của hàng điểm là 1 và 2, giống hệt hai số dùng để hỏi. Lý do là cặp tra đầu chỉ giữ số thứ nhất, cặp tra sau chỉ giữ số thứ hai. Chọn dữ liệu có nhiều số 0 như vậy giúp biết ngay một phép nhân đang đọc ô nào mà chẳng cần nhìn toàn bộ chương trình."),
    p("Each message processed separately yields a three by three table with nine cells. Putting both in one batch should therefore give eighteen cells. If you see 36, check whether each message has accidentally been scored against both sets of keys.","Nếu tách mỗi lời nhắn ra xử lý riêng, một bảng 3 hàng 3 cột sẽ có 9 ô. Đưa hai lời nhắn vào chung thì cần 18 ô. Nếu thấy 36 ô, hãy kiểm xem có vô tình chấm mỗi lời nhắn với cả hai bộ vị trí tra hay không."),
    loi("A habit of writing K.T for matrices can survive adding a batch dimension. With three axes .T reverses their entire order, moving features to the front and batch to the back. Coincidentally equal sizes can even let the computation run with messages paired incorrectly.","Quen dùng K.T cho ma trận nên giữ nguyên khi thêm lô. Với ba trục, .T đảo cả thứ tự trục, kéo số đặc trưng lên trước và đẩy lô xuống cuối. Nếu các kích thước tình cờ bằng nhau, phép tính còn có thể chạy mà ghép sai lời nhắn."),
  ],
  viec: [
    ["Keep both messages but query only the first two positions in each. Predict the shape when all three keys remain available, compute the second row by hand and check with a loop.","Giữ hai lời nhắn nhưng chỉ hỏi ở hai vị trí đầu trong mỗi lời. Dự đoán shape khi vẫn tra cả ba vị trí, tính tay hàng thứ hai và đối chiếu bằng vòng lặp."],
    ["Set all entries of the second K table to 0. Check that the first result stays unchanged and the second becomes zero and explain why this test matters.","Thay riêng mọi số trong bảng K thứ 2 bằng 0. Kiểm bảng điểm đầu không đổi, bảng sau toàn số 0 và giải thích vì sao phép thử này hữu ích."],
  ],
  giai: [
    chay(`import numpy as np
Q = np.array([[[1,2],[2,0]]]*2)
K = np.array([[[1,0],[0,1],[1,1]], [[10,0],[0,10],[10,10]]])
S = Q @ K.swapaxes(-1,-2)
for b in range(2):
    assert np.array_equal(S[b], Q[b] @ K[b].T)
print(S.shape, S[:,1,:])
K[1] = 0
new = np.einsum("btd,bsd->bts", Q, K)
print(np.array_equal(new[0], S[0]), np.all(new[1] == 0))`, `(2, 2, 3) [[ 2  0  2]
 [20  0 20]]
True True`, 'python'),
    p("We keep the first two rows in Q and all three in K. After computing S for the batch, the loop checks it against each message separately. The print shows 6 scores per message. Row 2 uses (2, 0), so the middle key scores 0. Set just K[1] to 0 and recompute with einsum. The final checks confirm that the first table is unchanged and the second contains only zeros.", "Ta giữ hai hàng đầu trong Q và đủ ba hàng trong K. Sau khi tính S cho cả lô, vòng lặp dùng từng bảng riêng để kiểm kết quả. Dòng in cho thấy mỗi lời nhắn có 6 điểm. Hàng 2 hỏi bằng (2, 0) nên cột giữa nhận 0 điểm. Khi đặt riêng K[1] về 0 rồi tính lại bằng einsum, hai phép kiểm cuối xác nhận bảng đầu giữ nguyên và bảng sau toàn 0."),
  ],
  tuKiem: [
    [["Do four axes mean four values?","4 trục có nghĩa là 4 số không?"],["Axis count tells us how many selections locate a cell. The product of the sizes counts cells.","Số trục cho biết phải chọn theo mấy hướng. Số ô bằng tích các kích thước."]],
    [["When do we need transpose in place of reshape?","Khi nào cần transpose thay cho reshape?"],["Use it to reorder axes while preserving labeled entries. Regrouping the sequence alone may pair neighboring seats.","Khi cần đổi vai các trục mà giữ đúng ô theo nhãn. Chia lại dãy đơn thuần có thể ghép 2 bàn."]],
    [["Why is d absent from the scores?","Vì sao d mất khỏi bảng điểm?"],["Each score has summed all products along d. The message and two positions remain.","Mỗi điểm đã cộng hết các tích theo d. Còn lại lời nhắn và hai vị trí."]],
    [["Is the score three a probability?","Điểm 3 có phải xác suất không?"],["It’s an unscaled dot product. A probability cannot exceed one.","Nó là tích vô hướng chưa đổi thang. Một xác suất không thể lớn hơn 1."]],
  ],
  phongVan: [
    [["How would you test an image batch?","Em kiểm lô ảnh ra sao?"],["“I’d tag a seat with a recognizable value and trace it through axis changes. I’d alter its neighbor in the batch to check for cross talk.”","“Em đặt số dễ nhận ở 1 bàn và kiểm qua từng bước đổi trục. Em thay ảnh bên cạnh để xem kết quả có lẫn nhau không.”"]],
    [["Why use einsum?","Vì sao dùng einsum?"],["“I can state which axes survive and which are summed right in the expression. On a small case I also compare it against a loop over samples.”","“Em viết được trục nào giữ lại và trục nào cộng đi ngay trong phép tính. Với ví dụ nhỏ em so thêm kết quả với vòng lặp từng mẫu.”"]],
  ],
  tiep: link("math-for-ml","math-ml-4-1-doc-lap-hang","4.1 — Linear independence, basis, dimension and rank","4.1 — Độc lập tuyến tính, cơ sở, số chiều và hạng"),
  lien: [link("machine-learning","ml-3-2-broadcasting","3.2 — Broadcasting and vectorized operations","3.2 — Broadcasting và phép toán vector hoá"),
    link("math-for-ml","math-ml-10-4-attention-toan","10.4 — Attention as matrix math: QKᵀ, scaling by √d and softmax","10.4 — Attention dưới góc nhìn toán: QKᵀ, chia √d và softmax")],
});
