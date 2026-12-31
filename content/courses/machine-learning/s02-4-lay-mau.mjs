import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["A model predicts absences reasonably well at the main desk. When remote booking opens, new users keep landing at the bottom of the call list. This lesson shows how to trace the collection process and discover which group disappeared before training even began.", "Một mô hình dự báo vắng hoạt động khá tốt ở quầy chính. Khi mở thêm dịch vụ đặt phòng từ xa, đội vận hành thấy người dùng mới thường bị xếp cuối danh sách gọi. Bài này giúp bạn lần lại cách thu thập dữ liệu để biết nhóm nào đã biến mất trước cả khi máy bắt đầu học."],
  noiDung: [
    h("Where did the sample come from?", "Một mẫu được chọn từ đâu?"),
    p("The data from lesson 0.3 assigns a role to each booking, such as student or lecturer. We’ll use all three roles to audit a deliberately incomplete export and compare it against the original table from " + duLieu[0], "Trong bộ dữ liệu ở bài 0.3, mỗi lượt có một vai trò, chẳng hạn sinh viên hoặc giảng viên. Mình sẽ dùng cả ba vai trò để kiểm một bản xuất cố ý thiếu người, rồi đối chiếu với bảng gốc ở " + duLieu[1]),
    p("The population of interest includes all bookings the model will serve. A sample is the portion we actually collect for learning or evaluation. If the desk only gathers paper slips, remote users may never appear even when they make up a substantial share of the system.", "Toàn bộ lượt mà mô hình sẽ phục vụ là tổng thể ta quan tâm. Mẫu là phần ta thực sự thu được để học hoặc kiểm tra. Nếu người trực chỉ lấy phiếu tại quầy, người đặt từ xa có thể không bao giờ xuất hiện, dù trên hệ thống họ chiếm một phần đáng kể."),
    p("Imagine 80 bookings at the desk and 20 remote bookings. Eight from each channel are missed. Look at the two orange bars and then compare each with the size of its group.", "Giả sử có 80 lượt tại quầy và 20 lượt từ xa. Trong số đó, tám lượt tại quầy vắng và tám lượt từ xa cũng vắng. Nhìn hai cột màu cam dưới đây trước khi so chúng với chiều cao của cả nhóm."),
    hinh({"x": [0, 6], "y": [0, 90], "truc": ["Channel", "Kênh", "Bookings", "Lượt"], "ve": [{"cot": [[1, 80], [4, 20]], "mau": "xanh", "be": 0.7}, {"cot": [[2, 8], [5, 8]], "mau": "cam", "be": 0.7}]}, "The first pair is the desk and the second is remote. Each pair shows total and missed bookings.", "Cặp đầu là tại quầy, cặp sau là từ xa. Mỗi cặp gồm tổng lượt và lượt vắng."),
    p("The absence bars are equal, yet the rates are ten percent at the desk and 40 percent remotely. Training on desk records alone gives a lower rate than the full system, where 16 of 100 bookings are missed. This systematic distortion from the selection process is called sampling bias.", "Hai cột vắng bằng nhau nhưng tỷ lệ là mười phần trăm tại quầy và 40 phần trăm từ xa. Nếu chỉ học từ quầy, mô hình sẽ thấy mức vắng thấp hơn cả hệ thống, nơi 16 trong 100 lượt bị bỏ lỡ. Sự lệch có hệ thống do cách chọn mẫu gọi là thiên lệch lấy mẫu."),
    h("Do more slips settle the question?", "Càng nhiều phiếu càng chắc?"),
    p("Multiply the number of bookings in each channel by ten but keep collecting only desk slips for training. Watch the horizontal axis and see whether the two rates move any closer together.", "Mình thử nhân số phiếu mỗi kênh lên mười lần nhưng vẫn chỉ lấy phiếu tại quầy để học. Hãy nhìn sự thay đổi trên trục ngang và xem hai đường tỷ lệ có xích lại gần nhau không."),
    hinh({"x": [0, 1100], "y": [0, 20], "truc": ["Bookings", "Tổng lượt", "Absent (%)", "Vắng (%)"], "ve": [{"gay": [[100, 10], [1000, 10]], "mau": "cam"}, {"gay": [[100, 16], [1000, 16]], "mau": "xanh"}, {"diem": [[100, 10], [1000, 10], [100, 16], [1000, 16]], "mau": "la"}]}, "The lower line is the desk sample and the upper line is the full system with the same mix.", "Đường dưới là mẫu tại quầy, đường trên là toàn hệ thống khi giữ nguyên cơ cấu."),
    p("The gap remains six percentage points. This hypothetical scaling separates coverage from random fluctuations in counts. A representative sample needs to cover the kinds of bookings the model will encounter and reflect their importance in the intended workload.", "Khoảng cách vẫn là sáu điểm phần trăm. Đây là phép nhân giả định để tách vấn đề độ phủ khỏi chuyện số đếm dao động ngẫu nhiên. Muốn mẫu đại diện, ta cần có những kiểu lượt mà mô hình sẽ gặp và hiểu tỷ trọng của chúng trong công việc thật."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
sample = d.loc[d.role != "lecturer"]
for table in [d, sample]:
    print(len(table), round(table.no_show.mean(), 4))
    print(table.role.value_counts().sort_index().to_dict())`, `6000 0.1873
{'lecturer': 1236, 'staff': 1146, 'student': 3618}
4764 0.2
{'staff': 1146, 'student': 3618}`, "python"),
    p("The read loads all bookings and loc retains roles other than lecturer. The loop prints the size and absence rate for each table. Averaging a column of ones and zeros gives the fraction of ones. The final line counts roles and makes the missing group visible.", "Dòng đọc lấy cả bảng, còn loc giữ các dòng có vai trò khác lecturer. Vòng lặp in kích thước và tỷ lệ vắng của từng bảng, vì trung bình của cột toàn số 0 và 1 chính là tỷ lệ số 1. Dòng cuối đếm từng vai trò để thấy rõ nhóm nào đã biến mất."),
    loi("A random holdout from an incomplete export can look reassuring. Both pieces omit the same population, so the evaluation misses the original collection error.", "Tách ngẫu nhiên một phần từ bản xuất thiếu để kiểm mô hình dễ tạo cảm giác yên tâm. Cả hai phần đều thiếu cùng nhóm người, nên phép thử không phát hiện được lỗi thu thập ban đầu."),
    p("Even a table containing all three roles can miss evening bookings. If the new service runs until 19:00, I would also compare the distribution of start times between the export and the complete schedule. Checking roles alone answers only part of the coverage question.", "Một bảng đủ ba vai trò vẫn có thể thiếu người đặt vào buổi tối. Vì vậy, nếu dịch vụ mới hoạt động tới 19 giờ, mình sẽ so thêm phân bố giờ bắt đầu giữa bản xuất và lịch đặt đầy đủ. Kiểm theo vai trò mới trả lời được một phần câu hỏi về độ phủ."),
    p("If the goal is prediction per person, frequent bookers can dominate a sample of bookings. Likewise, a language assistant evaluated on questions from regular users may miss the concerns of newcomers. Decide which unit the service cares about before counting.", "Nếu hệ thống muốn dự báo cho từng người, người đặt nhiều lần có thể chiếm quá nhiều chỗ trong mẫu theo lượt. Tương tự, tập câu hỏi đánh giá trợ lý ngôn ngữ lấy từ người dùng thường xuyên có thể bỏ qua những câu hỏi của người lần đầu đến. Hãy xác định đơn vị cần phục vụ trước khi đếm."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Take the first 4,800 and final 1,200 bookings in creation order. Calculate the share of each role in each period.", "Lấy 4.800 lượt đầu và 1.200 lượt cuối theo thứ tự tạo. Với mỗi phần, tính tỷ trọng từng vai trò trong tổng số lượt."],
    ["Count distinct people using user_id and explain why that number is smaller than the booking count. Identify one group you would check before expanding the service.", "Đếm số người riêng biệt bằng user_id và giải thích vì sao số ấy nhỏ hơn số lượt. Ghi một câu về nhóm cần kiểm khi mở rộng dịch vụ."],
  ],
  giai: [
    p("The first slice stops before position 4,800 and the next starts there. nunique counts each ID once even if the person books several sessions. The last line divides each role count by the total for that period.", "Lát cắt đầu dừng trước vị trí 4.800, lát sau bắt đầu tại đó. nunique đếm mỗi mã một lần dù một người có thể đặt nhiều buổi. Dòng cuối chia số lượt từng vai trò cho tổng lượt của chính giai đoạn ấy."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
for part in [d.iloc[:4800], d.iloc[4800:]]:
    print(len(part), part.user_id.nunique())
    print(part.role.value_counts(normalize=True).sort_index().round(3).to_dict())`, `4800 700
{'lecturer': 0.206, 'staff': 0.19, 'student': 0.603}
1200 565
{'lecturer': 0.204, 'staff': 0.194, 'student': 0.602}`, "python"),
  ],
  tuKiem: [
    [["Why do more desk slips fail to fix missing remote users?", "Vì sao thêm phiếu quầy không sửa được thiếu người đặt từ xa?"], ["Every new slip still comes from the same channel. The omitted group continues to supply no outcomes.", "Mỗi phiếu mới vẫn đến từ cùng một kênh. Ta chưa thu được kết quả của nhóm còn thiếu."]],
    [["Is a large sample necessarily representative?", "Mẫu lớn có nhất thiết đại diện không?"], ["Size counts observations. Representativeness also depends on selection and the population being served.", "Kích thước cho biết có bao nhiêu quan sát. Độ đại diện còn phụ thuộc vào cách chọn và đối tượng cần phục vụ."]],
    [["How many rows does someone making ten bookings contribute?", "Một người đặt mười lần đóng góp bao nhiêu dòng?"], ["They contribute ten booking rows. A distinct user count includes them once.", "Người đó đóng góp mười dòng trong bảng theo lượt. Khi đếm người riêng biệt thì chỉ tính một lần."]],
    [["Why compare role shares by period?", "Tại sao so tỷ trọng theo từng giai đoạn?"], ["The user mix may change over time. Shares allow comparisons across periods of different sizes.", "Cơ cấu người dùng có thể đổi theo thời gian. Tỷ trọng giúp so hai giai đoạn dù số lượt khác nhau."]],
  ],
  phongVan: [
    [["How do you check coverage before training?", "Bạn kiểm độ phủ trước khi huấn luyện ra sao?"], ["“I’d compare subgroup counts with an independent total. If a group vanished, I’d trace the export filters before choosing a model.”", "“Tôi đối chiếu số lượt từng nhóm với một nguồn tổng độc lập. Nếu một nhóm biến mất, tôi lần lại điều kiện xuất dữ liệu trước khi chọn mô hình.”"]],
    [["What would you do if a new group lacked labels?", "Bạn làm gì nếu nhóm mới chưa có nhãn?"], ["“I’d report that performance is unknown for that group and collect outcomes as they arrive. Meanwhile I’d arrange separate handling for cases we have yet to validate.”", "“Tôi sẽ báo rõ chưa đo được chất lượng ở nhóm ấy và thu thập kết quả khi chúng xuất hiện. Trong lúc chờ, tôi muốn có cách xử lý riêng cho những trường hợp chưa được kiểm chứng.”"]],
  ],
  tiep: link("machine-learning", "ml-3-1-ndarray", "3.1 — ndarray: shape, dtype, indexing", "3.1 — ndarray: shape, dtype, indexing"),
  lien: [
    link("statistics-data-science", "stats-ds-4-1-phan-phoi-mau", "4.1 — Sampling distributions by simulation", "4.1 — Phân phối mẫu bằng mô phỏng"),
    link("statistics-data-science", "stats-ds-4-3-bootstrap", "4.3 — The bootstrap: confidence intervals without formulas", "4.3 — Bootstrap: khoảng tin cậy không cần công thức"),
    link("statistics-data-science", "stats-ds-4-4-khoang-tin-cay", "4.4 — Confidence intervals: what \"95%\" really means", "4.4 — Khoảng tin cậy: \"95%\" thật ra nghĩa là gì"),
  ],
});
