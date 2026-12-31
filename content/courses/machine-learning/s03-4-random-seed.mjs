import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["Two colleagues try the same model on the same booking table. One reports an improvement after adding group size, while the other sees a decline. Their scripts reveal that each run evaluates a different collection of bookings. This lesson shows how to reproduce a split and when random splitting answers the wrong question.", "2 đồng đội thử cùng một mô hình trên cùng bảng đặt phòng. Một người báo điểm tăng sau khi thêm số người, người kia thấy điểm giảm. Mở mã ra mới thấy mỗi lần chạy họ lại chọn một nhóm lượt khác để kiểm. Bài này giúp bạn tạo một phép chia có thể lặp lại, rồi nhận ra lúc nào chia ngẫu nhiên sẽ trả lời sai câu hỏi."],
  noiDung: [
    h("Shuffling a deck in a repeatable order", "Một bộ bài được xáo theo thứ tự"),
    p("The data from lesson 0.1 gives each booking a unique ID from 1 to 6,000. Imagine writing the IDs on cards, shuffling them and drawing some for evaluation. To see the original ordering, revisit " + duLieu[0], "Trong bộ dữ liệu ở bài 0.1, mỗi lượt có mã riêng từ 1 tới 6.000. Hãy tưởng tượng viết các mã lên những lá bài, xáo lên rồi rút một phần để kiểm tra mô hình. Muốn xem thứ tự ban đầu, mở " + duLieu[1]),
    p("With five cards, a shuffle might bring card three to the front and card one to the back. We can reserve the first for testing and learn from the other four. If the next shuffle puts card five first, the score may change even when the learning method stays fixed.", "Nếu chỉ có 5 lá, một lần xáo có thể đưa lá số 3 lên đầu và lá số 1 xuống cuối. Ta có thể rút lá đầu làm bài kiểm tra và dùng 4 lá còn lại để học. Lần xáo sau, nếu lá đầu đổi thành số 5, điểm có thể đổi dù cách học giữ nguyên."),
    p("Look at the first position in both rows. The shaded cell marks the held-out booking, and the numbers are booking IDs. A single swap is enough to make the evaluations depend on different answers.", "Hãy nhìn vị trí đầu của hai hàng trong hình. Ô tô màu chỉ lượt dùng để kiểm, còn các số ghi trên hàng là mã lượt đặt. Chỉ một lần đổi chỗ đã làm hai phép thử dùng hai đáp án khác nhau."),
    hinh({"x": [0, 6], "y": [0, 3], "truc": ["Position", "Vị trí", "Run", "Lần"], "ve": [{"vung": [[0.5, 0.5], [1.5, 0.5], [1.5, 2.5], [0.5, 2.5]], "mau": "cam"}, {"chu": "3", "tai": [1, 1]}, {"chu": "2", "tai": [2, 1]}, {"chu": "5", "tai": [3, 1]}, {"chu": "4", "tai": [4, 1]}, {"chu": "1", "tai": [5, 1]}, {"chu": "5", "tai": [1, 2]}, {"chu": "2", "tai": [2, 2]}, {"chu": "3", "tai": [3, 2]}, {"chu": "4", "tai": [4, 2]}, {"chu": "1", "tai": [5, 2]}]}, "Two illustrative shuffles, each holding out the first booking.", "Hai thứ tự minh hoạ, mỗi lần giữ lại 1 lượt ở vị trí đầu."),
    p("A computer can produce a sequence that looks random by updating internal state according to a fixed rule. This is a pseudorandom number generator. A seed initializes that state, giving the sequence a reproducible starting point.", "Máy tính có thể tạo một chuỗi số trông ngẫu nhiên bằng cách cập nhật trạng thái bên trong theo quy tắc xác định. Ta gọi nó là bộ sinh số giả ngẫu nhiên. Hạt giống, hay seed, là thông tin dùng để khởi tạo trạng thái ấy, giống như chọn điểm xuất phát cho cả chuỗi."),
    p("Imagine two colleagues opening identical books of numbers at page 42. If each reads two entries, they get the same pair. If one reads an extra entry to select a chart color, they reach the shuffle at different positions in their books.", "Bạn có thể hình dung hai người mở cùng một cuốn sổ số, cùng bắt đầu ở trang 42. Nếu mỗi người đọc hai số, họ gặp cùng một cặp. Nếu một người đọc thêm một số để chọn màu biểu đồ, đến lúc xáo bài họ đã đứng ở hai vị trí khác nhau."),
    h("Every draw advances the generator", "Mỗi lần gọi đều tiến thêm một bước"),
    p("NumPy provides default_rng to create an independent generator. We’ll draw pairs of numbers between zero and one to compare reusing the same generator with starting a fresh one. These numbers are checks on the sequence and have no connection to absence probabilities.", "NumPy cung cấp default_rng để tạo 1 bộ sinh riêng. Trong ví dụ sau, mình rút hai số giữa 0 và 1 để nhìn thấy chuyện gì xảy ra khi gọi lại cùng đối tượng và khi khởi tạo đối tượng mới. Các số này chỉ dùng để kiểm chuỗi, chưa đại diện cho xác suất vắng."),
    chay(`import numpy as np
rng = np.random.default_rng(42)
print(rng.random(2).round(8))
print(rng.random(2).round(8))
again = np.random.default_rng(42)
print(again.random(2).round(8))`, `[0.77395605 0.43887844]
[0.85859792 0.69736803]
[0.77395605 0.43887844]`, "python"),
    p("The import brings in NumPy and the next line initializes a generator with seed 42. The first two prints call random on the same object, drawing two numbers each time and rounding to eight decimal places. Creating again starts from the same seed, so the final pair matches the first.", "Dòng import mở NumPy, dòng kế tạo bộ sinh từ hạt giống 42. Hai dòng in đầu gọi random trên cùng đối tượng, mỗi lần lấy hai số rồi làm tròn 8 chữ số sau dấu thập phân. Dòng tạo again khởi động lại từ cùng hạt giống, nên cặp cuối trùng với cặp đầu."),
    p("Follow the four points in draw order. The third point starts the second call, whereas starting a fresh generator takes us back to point one. The coordinates below use the printed rounded values.", "Hãy nhìn 4 điểm theo thứ tự rút. Mốc thứ 3 là nơi lần gọi thứ 2 bắt đầu, còn khi tạo lại bộ sinh ta quay về mốc thứ nhất. Toạ độ trong hình chính là các giá trị đã làm tròn vừa in."),
    hinh({"x": [0, 5], "y": [0, 1.1], "truc": ["Draw", "Lần rút", "Value", "Giá trị"], "ve": [{"gay": [[1, 0.77395605], [2, 0.43887844], [3, 0.85859792], [4, 0.69736803]]}, {"diem": [[1, 0.77395605], [2, 0.43887844], [3, 0.85859792], [4, 0.69736803]], "mau": "cam"}]}, "Two consecutive calls read different stretches of the same sequence.", "Hai lần gọi liên tiếp đọc hai đoạn khác nhau của cùng chuỗi."),
    p("The third point is higher than the second, but the important thing is the order. The generator does not rewind after each call. Recreating it inside a loop can give every booking the same draw, making a supposedly random experiment repeat the very same decision.", "Điểm 3 cao hơn điểm 2, nhưng điều quan trọng ở đây là thứ tự, vì bộ sinh không tự quay về đầu sau mỗi lần gọi. Nếu cứ tạo lại bộ sinh trong vòng lặp, mọi lượt có thể nhận cùng một số. Khi đó thử nghiệm trông có vẻ ngẫu nhiên nhưng phần quyết định thực ra đã lặp lại."),
    h("Split by position and verify by ID", "Chia bằng vị trí, kiểm bằng mã"),
    p("We want to hold out one fifth of the table. With five bookings that means one for testing and four for training. With 6,000 it means 1,200 and 4,800. A permutation rearranges all positions without dropping or repeating any, making it ideal for this split.", "Mình muốn dành 1/5 bảng làm tập kiểm tra. Với 5 lượt, ta lấy 1 lượt để kiểm và 4 lượt để học. Với 6.000 lượt, cách chia tương ứng là 1.200 và 4.800. Một phép hoán vị, tức sắp lại toàn bộ vị trí mà không bỏ hay lặp vị trí nào, rất hợp cho việc này."),
    p("Shuffle once and use that order for every column. If features and targets are shuffled separately, a five-person booking might inherit the absence label from another session. The shapes still agree, so the error only surfaces when we check whether IDs and labels belong together.", "Điểm mấu chốt là chỉ xáo một lần rồi dùng cùng thứ tự cho mọi cột. Nếu xáo bảng đặc trưng và cột đáp án riêng, nhóm đặt 5 người có thể nhận nhãn vắng của 1 lượt khác. Kích thước vẫn khớp, nên lỗi chỉ hiện ra khi ta kiểm lại quan hệ giữa mã lượt và nhãn."),
    chay(`import numpy as np
import pandas as pd
d = pd.read_csv("bookings.csv")
rng = np.random.default_rng(42)
order = rng.permutation(len(d))
test_pos, train_pos = order[:1200], order[1200:]
train, test = d.iloc[train_pos], d.iloc[test_pos]
print(len(train), len(test))
print(test.booking_id.head().tolist())
print(len(set(train.booking_id) & set(test.booking_id)))
print(len(set(train.booking_id) | set(test.booking_id)))
print(round(train.no_show.mean(), 4), round(test.no_show.mean(), 4))`, `4800 1200
[4960, 3431, 1992, 3265, 5060]
0
6000
0.1869 0.1892`, "python"),
    p("The imports supply a generator and a table reader. After loading the data we initialize the generator and give permutation the row count. It returns shuffled positions from zero through 5,999. Two slices reserve the first stretch for testing and the rest for training.", "Hai dòng nhập lấy công cụ tạo thứ tự và đọc bảng. Sau khi đọc, mình khởi tạo bộ sinh rồi truyền số dòng cho permutation, nhận lại một dãy vị trí từ 0 tới 5.999 đã được xáo. 2 lát cắt lấy đoạn đầu làm phần kiểm và phần còn lại để học."),
    p("The iloc line selects entire rows by position, keeping IDs, features and targets together. The first two prints show the counts and the first five test IDs, a quick way to notice an accidental change in the seed or input order.", "Dòng iloc chọn cả hàng theo vị trí, nên mã lượt, đặc trưng và nhãn vẫn đi cùng nhau. Hai dòng in đầu cho biết số dòng và 5 mã kiểm đầu tiên, đủ để nhận ra nếu một người vô tình đổi hạt giống hoặc thứ tự đầu vào."),
    p("The ampersand takes the intersection of the ID sets, and the vertical bar takes their union. Zero shared IDs and 6,000 distinct IDs overall are complementary checks. The last print compares absence rates because a random shuffle does not guarantee identical proportions.", "Dấu & lấy phần chung của hai tập mã, còn dấu gạch đứng lấy tất cả mã xuất hiện ở ít nhất một bên. Số chung bằng 0 và tổng số mã riêng biệt bằng 6.000 là 2 kiểm tra bổ sung cho nhau. Dòng cuối so tỷ lệ vắng, vì xáo ngẫu nhiên không đảm bảo hai phần có tỷ lệ giống hệt."),
    h("The same seed can still select different bookings", "Cùng hạt giống vẫn có thể khác lượt"),
    p("Suppose a colleague sorts the table by role first. Both machines might select position 100, but it now belongs to a different person. Reproducing an experiment requires recording the data version, initial order and the operations that consume random draws.", "Giả sử đồng đội sắp lại bảng theo vai trò trước khi chạy. Cả hai máy có thể rút cùng vị trí thứ 100, nhưng người ở vị trí ấy đã đổi. Vậy để tái lập một thử nghiệm, ta cần ghi cả phiên bản dữ liệu, thứ tự ban đầu và các bước tiêu thụ số ngẫu nhiên."),
    chay(`import numpy as np
import pandas as pd
d = pd.read_csv("bookings.csv")
order = np.random.default_rng(42).permutation(len(d))[:1200]
a = d.iloc[order]
b = d.iloc[::-1].iloc[order]
print(a.booking_id.head().tolist())
print(b.booking_id.head().tolist())
print(len(set(a.booking_id) & set(b.booking_id)))`, `[4960, 3431, 1992, 3265, 5060]
[1041, 2570, 4009, 2736, 941]
254`, "python"),
    p("The order line reconstructs the test positions. Table a follows the original order, while b reverses the entire dataset before selecting the same positions. The first two prints reveal the difference immediately, and the last counts bookings still shared by the two selections.", "Dòng order dựng lại đúng dãy vị trí dùng để kiểm. Bảng a lấy theo thứ tự gốc, còn bảng b đảo ngược toàn bộ dữ liệu trước khi lấy cùng các vị trí. Hai dòng in mã cho thấy sự khác biệt ngay ở đầu danh sách, và dòng cuối đếm số lượt còn chung giữa hai cách chọn."),
    loi("Trying many seeds and reporting only the highest score can look like model improvement. We may simply have found an easier test set. Fix the split before comparing models and retain the IDs so colleagues can reproduce the evaluation.", "Thử nhiều hạt giống rồi chỉ báo điểm cao nhất dễ khiến ta tin rằng đã tìm được mô hình tốt hơn. Thực ra ta có thể vừa tìm được một nhóm kiểm dễ hơn. Hãy cố định cách chia trước khi so mô hình và giữ lại danh sách mã để đồng đội kiểm lại."),
    p("For a handoff I usually save the ordered list of test IDs as well. If a colleague receives an export with one extra booking at the top, those identifiers still let them recover the original cases. We should also verify that each ID still points to the same contents, since a revised appointment time could change the score.", "Khi bàn giao kết quả, mình thường lưu cả thứ tự mã trong tập kiểm. Nếu đồng đội nhận được bảng có thêm 1 lượt mới ở đầu, họ vẫn có thể tìm lại đúng các lượt đã kiểm bằng mã. Chỉ cần đảm bảo mỗi mã còn trỏ tới cùng nội dung, vì bản ghi đã sửa giờ hẹn cũng có thể đổi điểm."),
    p("LabFlow’s actual forecasting question concerns future bookings given earlier records. A random split can put next month’s booking in training while evaluating last month’s. For that reason the forecasting experiments in this course use the first 4,800 bookings for learning and the last 1,200 for testing.", "Với LabFlow, câu hỏi thật là dự báo các lượt đặt tương lai từ lịch sử cũ. Xáo ngẫu nhiên có thể đưa 1 lượt tháng sau vào tập học trong khi ta đang kiểm lượt tháng trước. Vì vậy, các bài đánh giá dự báo trong khoá dùng 4.800 lượt đầu để học và 1.200 lượt sau để kiểm."),
    p("A language assistant evaluation can also split one long conversation into several rows. Closely related questions from that conversation may appear on both sides, making the task easier through overlap. For an evaluation of new conversations, split by conversation ID.", "Khi đánh giá trợ lý ngôn ngữ, một cuộc hội thoại dài cũng có thể bị tách thành nhiều dòng. Nếu các câu hỏi gần giống nhau từ cùng cuộc trò chuyện rơi vào cả hai tập, điểm kiểm có thể cao nhờ sự trùng lặp. Khi cần đánh giá trên cuộc trò chuyện mới, hãy chia theo mã cuộc trò chuyện."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Create two splits with seed 42. In the second run, draw a pair of numbers to simulate choosing two chart colors before shuffling the positions.", "Dùng hạt giống 42 để tạo hai phép chia. Trong lần thứ hai, rút trước một cặp số để mô phỏng việc chọn 2 màu cho biểu đồ, rồi mới xáo vị trí."],
    ["Count shared test IDs. Then use separate generators for colors and splitting, and verify whether the original test IDs return in the same order.", "Đếm số mã trùng nhau trong hai tập kiểm. Sau đó dùng 2 bộ sinh riêng cho màu và phép chia, kiểm xem danh sách mã có trở lại đúng thứ tự ban đầu không."],
  ],
  giai: [
    p("The pick function takes a generator and returns 1,200 IDs in shuffled order. The second run shares state with the color selection and changes the list. The last run uses a separate color generator, leaving the splitting generator at its original starting point.", "Hàm pick lấy 1 bộ sinh và trả 1.200 mã theo thứ tự xáo. Lần thứ 2 dùng chung trạng thái với phần chọn màu, nên danh sách thay đổi. Lần cuối dùng bộ sinh khác cho màu, còn bộ sinh của phép chia bắt đầu đúng chỗ cũ."),
    p("The first print shows that 841 IDs still appear in both lists even though their order has changed. If you happen to inspect a few slips from that overlap, the split may look unchanged. The final comparison checks every ID in order, including positions you never opened by hand.", "Dòng in đầu cho thấy 841 mã vẫn có mặt trong cả hai danh sách, dù thứ tự đã đổi. Nếu chỉ mở vài phiếu tình cờ nằm trong phần chung, ta dễ nghĩ cách chia vẫn như cũ. Vì thế dòng cuối kiểm cả danh sách theo thứ tự, kể cả những vị trí mà mình chưa xem."),
    p("Both lists contain 1,200 IDs, so checking length alone would miss the change. Compare the ordered lists whenever the predictions are stored as a sequence of numbers.", "Nếu cả hai danh sách đều có 1.200 mã, chỉ kiểm độ dài sẽ bỏ qua chuyện này. Hãy so danh sách theo đúng thứ tự nếu kết quả dự đoán được lưu dưới dạng dãy số."),
    chay(`import numpy as np
import pandas as pd
d = pd.read_csv("bookings.csv")

def pick(rng):
    return d.booking_id.iloc[rng.permutation(len(d))[:1200]].tolist()

a = pick(np.random.default_rng(42))
shared = np.random.default_rng(42)
shared.random(2)
b = pick(shared)
print(a == b, len(set(a) & set(b)))
colors = np.random.default_rng(7)
colors.random(2)
print(a == pick(np.random.default_rng(42)))`, `False 841
True`, "python"),
  ],
  tuKiem: [
    [["Do two calls on the same generator return the same pair?", "Hai lần gọi random trên cùng đối tượng có trả cùng cặp số không?"], ["The calls usually return different stretches of the sequence. Each draw advances the generator state.", "Thông thường hai lần lấy hai đoạn khác nhau. Bộ sinh tiến trạng thái sau mỗi lần rút."]],
    [["Does seed 42 produce a better split than seed seven?", "Hạt giống 42 có làm phép chia tốt hơn hạt giống 7 không?"], ["There is no inherent quality advantage to 42. We use it so others can start from the same state.", "Không có lý do để ưu tiên 42 về chất lượng. Ta dùng nó để người khác có thể bắt đầu từ cùng trạng thái."]],
    [["Why check both intersection and union of booking IDs?", "Tại sao kiểm cả phần chung và phần hợp của mã lượt?"], ["The intersection catches bookings assigned to both sets. The union helps detect omitted bookings.", "Phần chung phát hiện lượt nằm ở cả hai tập. Phần hợp giúp phát hiện lượt bị bỏ quên khi chia."]],
    [["Does a seed guarantee agreement across all environments?", "Cùng seed có đảm bảo kết quả qua mọi môi trường không?"], ["We also need consistent data, call order and generator behavior. Changing a library or algorithm can change the sequence.", "Cần giữ cả dữ liệu, thứ tự lệnh và cách sinh số. Thay đổi thư viện hoặc thuật toán có thể đổi chuỗi kết quả."]],
  ],
  phongVan: [
    [["How would you compare two models fairly?", "Bạn làm sao để so hai mô hình công bằng?"], ["“I’d use the same training and evaluation IDs, scoring rule and data cutoff. Then I can compare both models on each individual booking.”", "“Tôi giữ cùng danh sách mã cho tập học và tập kiểm, cùng cách tính điểm và cùng thời điểm chốt dữ liệu. Nhờ đó tôi có thể so dự đoán của hai mô hình trên từng lượt.”"]],
    [["When would you avoid a random split?", "Khi nào bạn tránh chia ngẫu nhiên?"], ["“I’d avoid shuffling when forecasting from past observations. I’d also consider keeping each person’s bookings together if the goal is to evaluate performance on new users.”", "“Tôi tránh xáo khi nhiệm vụ là dự báo tương lai từ quá khứ. Tôi cũng kiểm xem có cần giữ toàn bộ lượt của một người cùng bên để đo khả năng phục vụ người dùng mới hay không.”"]],
  ],
  tiep: link("machine-learning", "ml-4-1-doc-du-lieu", "4.1 — Loading data: CSV, JSON, SQL", "4.1 — Đọc dữ liệu: CSV, JSON, SQL"),
  lien: [
    link("machine-learning", "ml-5-1-train-test-split", "5.1 — Train/test split and why it matters", "5.1 — Chia train/test và vì sao nó quan trọng"),
  ],
});
