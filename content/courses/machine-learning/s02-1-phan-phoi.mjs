import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["Someone proposes a turnaround buffer equal to average room use. Last Friday a single group staying late pushed that average up by several minutes. This lesson shows how to read the whole set of durations before choosing a number to represent an ordinary day.", "Có người đề xuất chừa khoảng nghỉ bằng thời gian dùng phòng trung bình. Nhưng thứ Sáu vừa rồi chỉ một nhóm ở lại muộn đã kéo con số ấy lên nhiều phút. Bài này giúp bạn đọc cả dãy thời lượng trước khi chọn một con số đại diện cho lịch thường ngày."],
  noiDung: [
    h("One group stays late", "Một nhóm ở lại muộn"),
    p("The data from lesson 0.3 records minutes_used for sessions people attend. For a hand calculation let’s invent five sessions lasting 40, 50, 50, 50 and 60 minutes. Then replace the last session with one lasting 160 minutes. See how absences are recorded in " + duLieu[0], "Bộ dữ liệu ở bài 0.3 có cột minutes_used cho những buổi có người đến. Để tính tay, mình lấy năm lượt giả định dùng 40, 50, 50, 50 và 60 phút, rồi thay buổi cuối bằng một buổi dài 160 phút. Xem cách ghi nhận buổi vắng ở " + duLieu[1]),
    p("A distribution tells us which values are common, which are rare and how far apart they lie. Each bar counts sessions of exactly the duration marked on the horizontal axis. Find the tallest bar first and then look for the new one far to the right.", "Phân phối là bức tranh cho biết giá trị nào xuất hiện nhiều, giá trị nào hiếm và chúng trải ra tới đâu. Mỗi cột dưới đây đếm số buổi có đúng thời lượng ghi trên trục ngang. Hãy nhìn cột cao nhất trước, rồi tìm cột mới ở tận bên phải."),
    hinh({"x": [0, 180], "y": [0, 4], "truc": ["Minutes", "Phút", "Sessions", "Buổi"], "ve": [{"cot": [[40, 1], [50, 3], [160, 1]], "be": 7, "mau": "xanh"}]}, "Three sessions last 50 minutes and one sits far away at 160.", "Ba buổi dài 50 phút và một buổi tách xa ở 160 phút."),
    p("Sharing the original 250 minutes equally across five sessions gives a mean of 50. Adding 100 minutes to the last session raises the mean to 70. For an odd number of sessions, the median is the middle value after sorting, so in both lists the third entry remains 50.", "Nếu chia đều 250 phút ban đầu cho năm buổi, ta có trung bình 50 phút. Sau khi thêm 100 phút vào buổi cuối, trung bình tăng thành 70. Với số buổi lẻ, trung vị là số đứng giữa sau khi xếp theo thứ tự, nên ở cả hai dãy, số thứ ba vẫn là 50."),
    p("An observation far from most others is called an outlier. For someone asking about a typical session, the median is useful because a single extreme case has little influence. For staffing across the entire day, that long session still consumes all 160 minutes. The mean captures that workload.", "Giá trị nằm xa phần lớn các điểm được gọi là ngoại lệ. Nếu người trực muốn biết một buổi điển hình, trung vị khá hữu ích vì ít bị kéo theo một trường hợp cực đoan. Nếu tính tổng thời gian cần bố trí nhân sự, buổi dài vẫn chiếm đủ 160 phút, nên trung bình lại kể đúng câu chuyện cần nghe."),
    h("Two days with the same mean", "Hai ngày cùng trung bình"),
    p("Suppose another day has four sessions, two lasting 40 minutes and two lasting 60. The next day has two of 20 and two of 80. Both days average 50 minutes. Compare the distance from each point to the horizontal line to see which day is harder to schedule.", "Giả sử ngày khác có bốn buổi, hai buổi dùng 40 và hai buổi dùng 60 phút. Nếu ngày kế tiếp có hai buổi 20 và hai buổi 80 phút, cả hai ngày đều trung bình 50. Nhìn khoảng cách từ mỗi chấm tới đường ngang để xem ngày nào khó xếp lịch hơn."),
    hinh({"x": [0, 3], "y": [0, 100], "truc": ["Day", "Ngày", "Minutes", "Phút"], "ve": [{"doan": [[0, 50], [3, 50]], "net": "dut"}, {"diem": [[1, 40], [1, 60], [2, 20], [2, 80]], "mau": "cam"}]}, "Each point represents two sessions of the same duration.", "Mỗi chấm đại diện cho hai buổi cùng thời lượng."),
    p("Every session on day one lies ten minutes from the mean, compared with 30 on day two. Standard deviation measures spread by squaring each deviation, averaging the squares and taking the square root to return to minutes. On day one all four squares are 100, whose average has a square root of ten.", "Ngày thứ nhất mỗi buổi lệch mười phút, ngày thứ hai lệch 30 phút. Độ lệch chuẩn đo mức trải rộng quanh trung bình bằng cách bình phương từng độ lệch, lấy trung bình rồi lấy căn bậc hai để quay về đơn vị phút. Với ngày đầu, bốn bình phương đều là 100 nên căn của trung bình ấy bằng mười."),
    chay(`import numpy as np
for values in [[40, 50, 50, 50, 60], [40, 50, 50, 50, 160],
               [40, 40, 60, 60], [20, 20, 80, 80]]:
    a = np.array(values)
    print(a.mean(), np.median(a), round(float(a.std()), 2))`, `50.0 50.0 6.32
70.0 50.0 45.17
50.0 50.0 10.0
50.0 50.0 30.0`, "python"),
    p("The loop visits the two five-session lists and then the two four-session days. We convert each list to an array and print its mean, median and standard deviation for the entire day. The last two lines show how the same mean can accompany a threefold difference in spread.", "Vòng lặp lần lượt lấy hai dãy năm buổi rồi hai ngày bốn buổi. Dòng tạo mảng cho phép tính trên cả dãy, còn dòng in trả về trung bình, trung vị và độ lệch chuẩn của toàn bộ ngày đang xét. Kết quả cuối cho thấy cùng mức trung bình vẫn có thể đi kèm độ trải rộng gấp ba."),
    p("A normal distribution has a symmetric bell shape centered on the mean, with values farther from the center becoming increasingly rare. Session times may have several peaks because people choose different booking lengths. Looking at the distribution first helps us choose how to handle large prediction errors in ML.", "Phân phối chuẩn là một dạng đường cong hình chuông, đối xứng quanh trung bình, với các giá trị xa tâm ngày càng hiếm. Bảng thời lượng có thể có nhiều đỉnh do người dùng chọn các khung đặt khác nhau. Trong ML, nhìn hình trước giúp chọn cách xử lý những sai số lớn khi dự đoán thời lượng."),
    loi("Deleting the long session on the assumption that it is a typo can leave a shift understaffed. Check arrival and departure times and extension rules before editing it.", "Xoá ngay buổi dài vì tưởng số lạ là lỗi nhập liệu có thể làm ca trực thiếu người. Ta cần đối chiếu thời điểm vào ra và quy định gia hạn trước khi sửa."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Take the original five sessions and append a 160-minute booking instead of replacing the last one. Calculate the mean and identify the two middle entries.", "Lấy năm buổi ban đầu, thêm một buổi 160 phút thay vì thay thế buổi cuối. Tính trung bình và tìm hai số nằm giữa."],
    ["Compare standard deviations before and after the addition. Write one sentence for a staffing planner and another for someone asking about a typical session.", "So độ lệch chuẩn trước và sau khi thêm buổi mới. Viết một câu báo cáo cho người xếp ca và một câu cho người hỏi về buổi điển hình."],
  ],
  giai: [
    p("The new total is 410 minutes over six sessions. Both middle values are 50, leaving the median unchanged. The first line preserves the original list and the next adds one observation for comparison.", "Tổng mới là 410 phút cho sáu buổi, hai số giữa đều là 50 nên trung vị vẫn bằng 50. Dòng đầu dưới đây giữ dãy gốc, dòng tiếp ghép thêm một phần tử để so cùng ba chỉ số."),
    chay(`a = [40, 50, 50, 50, 60]
import numpy as np
for b in [a, a + [160]]:
    print(np.round([np.mean(b), np.median(b), np.std(b)], 2))`, `[50.   50.    6.32]
[68.33 50.   41.4 ]`, "python"),
  ],
  tuKiem: [
    [["Why does the mean rise while the median stays fixed?", "Tại sao trung bình tăng nhưng trung vị giữ nguyên?"], ["A longer session increases total time. The middle positions still belong to 50-minute sessions.", "Tổng thời gian tăng khi một buổi kéo dài. Vị trí giữa vẫn rơi vào các buổi 50 phút."]],
    [["What does zero standard deviation tell us?", "Độ lệch chuẩn bằng không cho biết gì?"], ["All sessions have the same duration. Every distance from the mean is zero.", "Các buổi đều có cùng thời lượng. Mọi khoảng cách tới trung bình đều bằng không."]],
    [["Can we treat an absence as zero minutes of use?", "Có thể xem buổi vắng là buổi dùng không phút không?"], ["That works for total usage per booking. For durations among attendees, keep absences separate.", "Có thể nếu đang tính tổng sử dụng trên mỗi lượt đặt. Khi hỏi về buổi có người tới, ta cần giữ riêng lượt vắng."]],
    [["Can the mean establish that a distribution is normal?", "Một trung bình có đủ xác định phân phối chuẩn không?"], ["Many shapes share the same mean. We need to examine spread, symmetry and the shape of the peaks.", "Nhiều hình dạng có cùng trung bình. Ta cần xem cả độ trải rộng, tính đối xứng và hình dạng của các đỉnh."]],
  ],
  phongVan: [
    [["When would you report both mean and median?", "Khi nào bạn báo cáo cả trung bình lẫn trung vị?"], ["“I’d report both when a few long sessions drive the total. Staffing depends on overall workload, while the middle value helps describe a typical session.”", "“Tôi báo cả hai khi vài buổi dài kéo tổng lên mạnh. Người xếp ca cần biết tổng tải, còn người hỏi về một buổi thường gặp cần thấy vị trí giữa.”"]],
    [["How do you handle outliers before training?", "Bạn xử lý ngoại lệ thế nào trước khi học mô hình?"], ["“I’d check origin and units first. If those cases are real and likely to recur, I’d measure model error separately for that group.”", "“Tôi kiểm nguồn gốc và đơn vị trước. Nếu đó là trường hợp thật sẽ gặp khi vận hành, tôi muốn đo riêng sai số của mô hình trên nhóm ấy.”"]],
  ],
  tiep: link("machine-learning", "ml-2-2-xac-suat-co-ban", "2.2 — Quick review: the probability a classifier needs", "2.2 — Ôn nhanh: xác suất mà mô hình phân loại cần"),
  lien: [
    link("statistics-data-science", "stats-ds-2-1-thong-ke-mo-ta", "2.1 — Descriptive statistics that survive outliers: median, IQR, MAD, trimmed mean", "2.1 — Thống kê mô tả chịu được ngoại lệ: trung vị, IQR, MAD, trung bình cắt"),
    link("statistics-data-science", "stats-ds-2-2-phan-phoi-ngoai-le", "2.2 — Distributions, skew and outliers: errors or the most important rows?", "2.2 — Phân phối, độ lệch và ngoại lệ: lỗi hay là những dòng quan trọng nhất?"),
  ],
});
