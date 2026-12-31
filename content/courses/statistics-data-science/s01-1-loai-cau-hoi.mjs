import { bai, hinh, p, h, loi, bang, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The safety lead asks whether LabFlow’s voluntary briefing works. You have a table of error scores and a meeting in half an hour. By the end of this lesson you’ll be able to turn that request into six distinct questions and explain which one the table can answer today.", "Trưởng nhóm an toàn hỏi buổi hướng dẫn tự nguyện của LabFlow có hiệu quả không. Bạn có bảng điểm lỗi và nửa giờ nữa phải họp. Học xong bạn sẽ tách được yêu cầu ấy thành sáu câu hỏi và giải thích bảng hiện có trả lời được câu nào ngay hôm nay."],
  noiDung: [
    h("What would count as an answer?", "Thế nào mới là câu trả lời?"),
    p("Imagine a mechanic asking whether a new checklist works. A count of missed steps tells her how often something went wrong last week. To decide whether to introduce the checklist everywhere, she needs to know how many of those misses would have happened under the old routine.", "Bạn hình dung thợ máy hỏi danh sách kiểm tra mới có hiệu quả không. Đếm bước bị bỏ sót cho biết tuần trước có bao nhiêu lần sai. Muốn quyết định áp dụng khắp nơi, chị cần biết nếu vẫn làm theo quy trình cũ thì bao nhiêu lỗi ấy sẽ xảy ra."),
    p("LabFlow faces the same gap. People choose whether to attend the safety session, and experienced users are more likely to sign up. The training file from lesson 0.1 records experience in semesters, risky work, attendance and an error score where lower is better.", "LabFlow gặp đúng khoảng cách ấy. Người dùng tự chọn có đi học an toàn không và người nhiều kinh nghiệm dễ đăng ký hơn. Tệp training ở bài 0.1 ghi kinh nghiệm tính theo học kỳ, việc rủi ro, tham gia và điểm lỗi càng thấp càng tốt."),
    soDo("A[Decision to make] --> B[Question and population]\n  B --> C[Evidence needed]", "A[Quyết định cần đưa ra] --> B[Câu hỏi và nhóm người]\n  B --> C[Bằng chứng cần có]"),
    h("Six ways to ask about the same room", "Sáu cách hỏi về cùng một phòng"),
    p("Leek and Peng argued in Science in 2015 that confusing one kind of question with another is the most common error in data analysis. It’s easy to go from observing fewer errors among attendees to promising that sending beginners to training will reduce errors. The six questions below help you spot where that leap requires more evidence.", "Theo Leek và Peng trong bài viết trên Science năm 2015, lỗi phổ biến nhất khi phân tích dữ liệu là nhầm loại câu hỏi này với loại khác. Chẳng hạn, từ chuyện người học ít lỗi hơn, ta rất dễ nhảy sang kết luận rằng cứ gửi người mới đi học là sẽ giảm lỗi. Sáu cách hỏi dưới đây giúp bạn nhận ra lúc nào cần xin thêm bằng chứng."),
    bang([["Kind", "Loại"], ["Request", "Yêu cầu"], ["What to check", "Điều cần kiểm"]], [["Descriptive", "Mô tả"], ["How many attended?", "Bao nhiêu người tham gia?"], ["Count the recorded users", "Đếm người trong bảng"]], [["Exploratory", "Khám phá"], ["Where do scores look unusual?", "Điểm lạ ở đâu?"], ["Look across groups", "Xem nhiều nhóm"]], [["Inferential", "Suy luận"], ["What is typical across eligible users?", "Mức điển hình của người đủ điều kiện là bao nhiêu?"], ["Check sampling and uncertainty", "Kiểm cách lấy mẫu và độ bất định"]], [["Predictive", "Dự đoán"], ["Who may need help tomorrow?", "Mai ai có thể cần hỗ trợ?"], ["Test on later cases", "Thử trên trường hợp về sau"]], [["Causal", "Nhân quả"], ["Would attendance reduce errors?", "Tham gia có làm giảm lỗi không?"], ["Compare credible alternatives", "So hai phương án đáng tin"]], [["Mechanistic", "Cơ chế"], ["Which step prevents a mistake?", "Bước nào ngăn lỗi?"], ["Observe and test the process", "Quan sát và thử quy trình"]]),
    p("A count of attendees answers a descriptive question about this file. If the lead wants to find pockets of trouble, you can explore the scores by experience or type of work. Trying many splits makes a striking pattern more likely to turn up by chance, so check any discovery on fresh observations before basing a policy on it.", "Khi trưởng nhóm hỏi trong bảng có bao nhiêu người đã học, bạn chỉ cần đếm để trả lời câu hỏi mô tả. Nếu chị muốn biết lỗi tập trung ở đâu, ta chuyển sang khám phá bằng cách chia người dùng theo kinh nghiệm hay loại việc. Càng thử nhiều cách chia, ta càng dễ tình cờ gặp một nhóm nổi bật, nên muốn xác nhận phát hiện ấy phải xem thêm dữ liệu mới."),
    p("Counting 1,339 attendees tells you about the file. To infer a typical error score for all eligible users from a sample, you need to know who could be selected and how much the estimate might change with a new draw. Two random samples of a hundred people can give different averages even when everyone takes the same test.", "Có lúc bạn chỉ cần biết 1.339 người trong bảng đã học, nhưng trưởng nhóm lại hỏi nếu mời thêm người thì điểm lỗi trung bình của cả nhóm đủ điều kiện sẽ ra sao. Để suy luận từ một mẫu ra tổng thể, ta cần biết ai có cơ hội được chọn và mức dao động nếu lấy mẫu khác. Chẳng hạn, nếu rút ngẫu nhiên 100 người làm bài đánh giá, lần rút sau có thể cho trung bình khác dù cách chấm y hệt."),
    p("Prediction asks about an unseen outcome. A score entered after an accident could predict that accident beautifully on paper, yet it would arrive too late to help staff. For the mechanics of fitting and testing predictions, follow the linked Machine Learning lesson.", "Dự đoán hỏi về kết quả chưa thấy. Điểm nhập sau sự cố có thể dự đoán sự cố ấy rất hay trên giấy nhưng lại đến quá muộn để nhân viên giúp. Bạn xem bài Machine Learning liên kết để học cách xây dựng và thử dự đoán."),
    p("A causal question compares what would happen to the same people under two choices. A mechanistic question asks how the change travels through the process, perhaps by teaching users to check a switch before starting. Even if a randomized trial shows fewer errors, you still need evidence about that step to explain why.", "Câu hỏi nhân quả so điều sẽ xảy ra với cùng những người ấy dưới hai lựa chọn. Câu hỏi cơ chế tìm cách thay đổi đi qua quy trình, chẳng hạn dạy người dùng kiểm công tắc trước khi khởi động. Dù thử nghiệm ngẫu nhiên cho thấy ít lỗi hơn, bạn vẫn cần bằng chứng về bước đó để giải thích vì sao."),
    h("One meeting, two different estimates", "Một cuộc họp, hai ước lượng khác nhau"),
    p("Suppose eight of ten users are beginners and two are experienced. Within those groups, attendees score one and two points lower respectively. Giving both sides the same mix produces a reduction of eight tenths of one point plus two tenths of two points, or 1.2 points. Those fractions are weights, and in the real table we also separate users by risky work. Look for the larger contribution.", "Giả sử trong 10 người của LabFlow có 8 người mới và 2 người giàu kinh nghiệm. Nếu trong từng nhóm, người đã học ít hơn lần lượt 1 và 2 điểm lỗi, ta muốn cả hai phía cùng phản ánh cơ cấu ấy. Khi đó mức giảm chung là tám phần mười của 1 điểm cộng hai phần mười của 2 điểm, tức 1,2 điểm. Hai phần ấy gọi là trọng số, và trong bảng thật ta còn chia theo công việc rủi ro. Tìm phần đóng góp lớn hơn."),
    hinh({ x: [0, 2], y: [0, 1.024], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Contribution to reduction (points)", "Phần đóng góp vào mức giảm (điểm)"], ve: [
      { cot: [[0.5, 0.8]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 0.872], chu: ["0.8", "0,8"], mau: "den" },
      { tai: [0.5, 0.968], chu: ["Beginners", "Người mới"], mau: "den" },
      { cot: [[1.5, 0.4]], be: 0.56, mau: "cam" },
      { tai: [1.5, 0.472], chu: ["0.4", "0,4"], mau: "den" },
      { tai: [1.5, 0.968], chu: ["Experienced", "Có kinh nghiệm"], mau: "den" }
    ] },
      "Illustration of the weighted reduction.", "Minh hoạ mức giảm sau khi nhân trọng số."),
    p("Eight small gains outweigh two larger ones.", "Tám người giảm ít vẫn góp nhiều hơn hai người giảm mạnh."),
    chay(`import pandas as pd

d = pd.read_csv("training.csv")
means = d.groupby("trained").error_score.mean()
print("raw", round(float(means[1] - means[0]), 3))
keys = ["semesters", "risky_work"]
cells = d.groupby(keys + ["trained"]).error_score.mean().unstack()
weights = d.groupby(keys).size() / len(d)
assert cells.notna().all().all()
print("cells", len(cells))
print("adjusted", round(float(((cells[1] - cells[0]) * weights).sum()), 3))`,
      `raw -2.195
cells 12
adjusted -0.992`, "python"),
    p("After reading the file, the script averages scores by attendance and subtracts group zero from group one to get the raw gap of −2.195. The keys then identify experience and risk, and <code>unstack</code> puts the two averages side by side. The check stops the calculation if any group lacks a comparison.", "Dòng đầu sau khi đọc tệp tính điểm trung bình theo cờ tham gia, rồi lấy nhóm 1 trừ nhóm 0 để ra chênh lệch thô −2,195. Tiếp theo, <code>keys</code> chọn kinh nghiệm và loại việc, còn <code>unstack</code> đặt hai trung bình cạnh nhau trong từng nhóm. Nếu nhóm nào chỉ có người đã học, phép kiểm sẽ dừng vì thiếu số để so."),
    p("Each group gets its share of the 3,000 users. Multiplying each difference by that share and adding the twelve contributions gives −0.992 points, close to the one-point reduction in the generator. In a real study, careful people might both attend more often and make fewer errors, leaving a difference this table cannot explain. Trace each dot back to zero.", "Mỗi nhóm góp một phần bằng số người của nhóm chia cho cả 3.000 người. Khi nhân từng hiệu với phần ấy rồi cộng đủ 12 nhóm, ta được −0,992 điểm, sát mức giảm một điểm trong luật sinh dữ liệu. Trong khảo sát thật, nếu người cẩn thận vừa hay đi học vừa ít mắc lỗi, bảng này vẫn chưa tách được tác động của sự cẩn thận. Dò từ mỗi chấm về mốc 0."),
    hinh({ x: [-2.6, 0.3], y: [0.45, 2.55], cao: 237, truc: ["Score difference", "Chênh lệch điểm", "", ""], ve: [
      { doan: [[0, 0.45], [0, 2.35]], mau: "xam", net: "dut" },
      { doan: [[-2.195, 2], [0, 2]], mau: "xanh", day: 4 },
      { doan: [[-2.195, 1.92], [-2.195, 2.08]], mau: "xanh" },
      { doan: [[0, 1.92], [0, 2.08]], mau: "xanh" },
      { tai: [-1.0975, 2.26], chu: ["Raw", "Thô"], mau: "xanh" },
      { diem: [[-2.195, 2]], mau: "xanh" },
      { doan: [[-0.992, 1], [0, 1]], mau: "cam", day: 4 },
      { doan: [[-0.992, 0.92], [-0.992, 1.08]], mau: "cam" },
      { doan: [[0, 0.92], [0, 1.08]], mau: "cam" },
      { tai: [-0.496, 1.26], chu: ["Adjusted", "Đã chỉnh"], mau: "cam" },
      { diem: [[-0.992, 1]], mau: "cam" }
    ] },
      "Attendees minus nonattendees, in points.", "Điểm nhóm đi học trừ nhóm không học."),
    p("Which comparison lies closer to zero?", "Phép so nào gần 0 hơn?"),
    loi("A manager reads the raw difference as the benefit of sending every beginner to training. That would credit the session for experience people already had. Show both comparisons and explain what would still be missing if motivation influenced attendance and errors.", "Quản lý đọc chênh lệch thô thành lợi ích khi gửi mọi người mới đi học. Như vậy buổi học được tính công cả phần kinh nghiệm sẵn có. Bạn trình bày cả hai phép so và giải thích còn thiếu gì nếu động lực ảnh hưởng cả tham gia lẫn lỗi."),
    p("Before the meeting, decide what you would do if the two estimates disagreed in direction. You could inspect the number of people in each combination and ask how much of the difference came from comparing experienced users with beginners. If some combinations have very few people, a single unusual score could move the comparison considerably.", "Trước cuộc họp, bạn nghĩ xem sẽ làm gì nếu hai ước lượng trái dấu. Bạn có thể kiểm số người trong từng tổ hợp rồi hỏi bao nhiêu phần chênh lệch đến từ việc so người có kinh nghiệm với người mới. Nếu vài tổ hợp rất ít người, một điểm khác thường cũng có thể làm phép so đổi đáng kể."),
    p("For the safety lead, a practical next step is to choose a question about the invitation itself. You can randomly offer extra reminders while keeping the usual safety information available to everyone. That design measures the effect of the reminder policy, including the possibility that some people ignore it, and gives you a decision the team can actually implement.", "Với trưởng nhóm an toàn, bước tiếp theo thực tế là đặt câu hỏi về chính lời mời. Bạn có thể gửi ngẫu nhiên lời nhắc bổ sung trong khi ai cũng nhận thông tin an toàn thường lệ. Thiết kế đó đo tác động của chính sách nhắc lịch, kể cả khả năng một số người bỏ qua, và cho đội một quyết định thực hiện được."),
    p("If both invitation groups attend at the same rate, the lead has a reason to revisit the reminder before expecting any change in error scores.", "Chẳng hạn, nếu hai nhóm nhận lời mời khác nhau mà tỷ lệ đi học vẫn giống nhau, trưởng nhóm biết cần xem lại cách nhắc trước khi kỳ vọng điểm lỗi thay đổi."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Rewrite the ten requests below before opening the solution. For each, name a population, a measurement and the evidence you would need.", "Bạn viết lại mười yêu cầu sau trước khi mở lời giải. Mỗi câu nêu nhóm người, phép đo và bằng chứng cần có."],
    ["Handle “give me a total”, “find trouble”, “is this typical?”, “who’s next?”, “does it work?”, “how?”, “which room?”, “what about beginners?”, “should we send reminders?” and “can we trust it?”", "Xử lý “cho tổng”, “tìm chỗ có vấn đề”, “có điển hình không?”, “ai tiếp theo?”, “có hiệu quả không?”, “bằng cách nào?”, “phòng nào?”, “còn người mới?”, “nên nhắc lịch không?” và “tin được không?”."],
    ["Answer the first and eighth questions with the training file. Identify one request that needs another source.", "Trả lời câu đầu và câu thứ tám bằng tệp training. Chỉ ra một yêu cầu cần nguồn khác."],
  ],
  giai: [
    bang([["Request", "Yêu cầu"], ["Working question", "Câu hỏi đã làm rõ"]], [["Total", "Tổng"], ["How many recorded users attended?", "Bao nhiêu người trong bảng tham gia?"]], [["Trouble", "Vấn đề"], ["Which risk groups show unusually high scores?", "Nhóm rủi ro nào có điểm cao bất thường?"]], [["Typical", "Điển hình"], ["What is the mean among all eligible users this month?", "Trung bình của mọi người đủ điều kiện tháng này là bao nhiêu?"]], [["Next", "Tiếp theo"], ["Who will score above eight tomorrow using today’s history?", "Dựa vào lịch sử hôm nay, mai ai sẽ vượt tám điểm?"]], [["Works", "Hiệu quả"], ["How would attendance change errors for beginners?", "Tham gia làm đổi điểm lỗi người mới thế nào?"]], [["How", "Bằng cách nào"], ["Does practicing the switch check prevent skipped steps?", "Tập kiểm công tắc có ngăn bỏ bước không?"]], [["Room", "Phòng"], ["Which room received the most ratings?", "Phòng nào có nhiều lượt chấm nhất?"]], [["Beginners", "Người mới"], ["What are the observed means at zero semesters?", "Trung bình quan sát ở mức chưa có học kỳ nào là bao nhiêu?"]], [["Reminders", "Nhắc lịch"], ["Would an invitation increase attendance among new users?", "Lời mời có tăng tham gia ở người mới không?"]], [["Trust", "Tin cậy"], ["How much would a fresh random sample change the mean?", "Mẫu ngẫu nhiên mới làm trung bình đổi bao nhiêu?"]]),
    chay(`import pandas as pd

d = pd.read_csv("training.csv")
print("attended", d.trained.sum())
first = d[d.semesters == 0]
for attended, group in first.groupby("trained"):
    print(attended, len(group), round(group.error_score.mean(), 2))`,
      `attended 1339
0 422 9.67
1 93 9.25`, "python"),
    p("The sum counts attendance because each user contributes either one or zero. The filter defines beginners before we split them by attendance, and the group sizes show how much information supports each mean. For the room question you need ratings.csv, which contains room identifiers missing from the training table.", "Tổng đếm người tham gia vì mỗi người góp một hoặc không. Bộ lọc định nghĩa người mới trước khi chia theo tham gia, còn cỡ nhóm cho biết mỗi trung bình dựa trên bao nhiêu thông tin. Câu về phòng cần ratings.csv vì có mã phòng mà bảng hướng dẫn thiếu."),
    p("At this point you can give the lead two separate answers. The file records 1,339 attendees. To learn whether an invitation reduces errors, you need a comparison between groups receiving different invitations.", "Đến đây bạn có thể trả lời trưởng nhóm bằng hai câu riêng. Trong bảng có 1.339 người tham gia, còn muốn biết lời mời có làm điểm lỗi giảm hay không thì ta cần so hai nhóm được mời theo cách khác nhau."),
  ],
  tuKiem: [
    [["Can a description cover every recorded user?", "Mô tả có thể bao trùm mọi người trong bảng không?"], ["Yes, the whole file can be your target. Generalizing beyond the file requires further evidence.", "Có, toàn tệp có thể là đích. Khái quát ra ngoài tệp cần thêm bằng chứng."]],
    [["What makes a prediction useful tomorrow?", "Điều gì khiến dự đoán hữu ích ngày mai?"], ["The inputs must be available before the decision. Later outcomes then let you check accuracy.", "Đầu vào phải có trước quyết định. Kết quả về sau cho phép kiểm độ chính xác."]],
    [["Does adjustment prove causation?", "Điều chỉnh có chứng minh nhân quả không?"], ["It accounts for the measured differences you included. Other causes may still influence both groups.", "Nó xử lý những khác biệt đã đo mà bạn đưa vào. Nguyên nhân khác vẫn có thể tác động cả hai nhóm."]],
    [["Where would you test a discovered pattern?", "Bạn kiểm mẫu hình vừa tìm ở đâu?"], ["Use fresh observations collected under comparable conditions. This avoids rewarding the original search for lucky patterns.", "Bạn dùng quan sát mới thu trong điều kiện tương đương. Như vậy tránh thưởng cho lần tìm kiếm tình cờ trúng mẫu hình."]],
  ],
  phongVan: [
    [["How do you respond to “does it work”?", "Bạn đáp sao khi được hỏi “có hiệu quả không”?"], ["“I’d ask what decision we’re making and which outcome matters. If we’re deciding whether to offer training, I’d compare an offer with the usual process and track errors over a fixed period.”", "“Em hỏi đội sắp quyết định gì và quan tâm kết quả nào. Nếu quyết định có mời học không, em so lời mời với quy trình thường lệ rồi theo dõi lỗi trong khoảng thời gian cố định.”"]],
    [["Can a good predictor explain a process?", "Dự đoán tốt có giải thích được quy trình không?"], ["“An alarm can predict a fire without causing it. I’d use predictive accuracy to judge the warning and study the sequence of events separately to understand the fire.”", "“Chuông báo có thể dự báo cháy mà không gây cháy. Em dùng độ chính xác để đánh giá cảnh báo rồi nghiên cứu riêng diễn biến để hiểu vụ cháy.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-1-2-loai-du-lieu", "1.2 — Types of data and measurement scales", "1.2 — Các loại dữ liệu và thang đo"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("machine-learning", "ml-6-1-linear-regression", "6.1 — Linear regression", "6.1 — Hồi quy tuyến tính"),
    link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "8.2 — Events, conditional probability and independence", "8.2 — Biến cố, xác suất có điều kiện và độc lập"),
  ],
});
