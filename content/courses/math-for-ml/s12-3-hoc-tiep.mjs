import { bai, h, p, loi, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["A classmate finishes the attention exercise and asks whether to study more linear algebra, pursue a certification or start a project. Any of those could make sense depending on where the difficulty lies. We’ll use one LabFlow problem to identify a real gap, choose a resource and plan study sessions with concrete results.", "Một bạn vừa làm xong bài attention thì hỏi nên học tiếp đại số tuyến tính, đi thi chứng chỉ hay bắt đầu dự án. Cả ba đều có thể hợp lý, tuỳ chỗ bạn ấy đang vướng. Ta sẽ dùng một bài toán LabFlow để tìm lỗ hổng thật, chọn tài liệu vừa sức rồi lập lịch học có sản phẩm kiểm được."],
  noiDung: [
    h("A small problem reveals the next step",
      "Hỏi lại bằng một bài toán nhỏ"),
    p("Imagine reading a report on room availability. Two sessions with one and three groups used two and six cable sets. A teammate asks whether cable count adds information once we know group count. If you immediately see that the counts double on both rows, you’ve spotted a relationship between columns.",
      "Giả sử bạn đang đọc báo cáo về số phòng trống. Hai buổi có một và ba nhóm, lần lượt dùng hai và sáu bộ dây. Đồng đội hỏi liệu cột số bộ dây có mang thông tin mới khi biết số nhóm rồi không. Nếu bạn thấy ngay số bộ luôn gấp đôi số nhóm trên hai dòng này thì đã đọc được quan hệ giữa hai cột."),
    p("Add a third session with two groups and five sets. The ratio no longer holds, even though the first two examples made it look like a rule. Compare the orange point with the line through the two blue ones.",
      "Thêm buổi thứ ba có hai nhóm dùng năm bộ. Bây giờ tỉ lệ không còn cố định, nhưng chỉ nhìn hai buổi đầu thì ta dễ tưởng nó là quy luật. Để mắt vào chấm cam so với đường đi qua hai chấm xanh."),
    hinh({x:[0,4],y:[0,8],truc:["Groups","Nhóm","Sets","Bộ dây"],ve:[{ham:x=>2*x},{diem:[[1,2],[3,6]],mau:"xanh"},{diem:[[2,5]],mau:"cam"},{doan:[[2,4],[2,5]],net:"dut"}]},
      "One new session breaks the doubling rule.",
      "Một buổi mới đủ để bác bỏ quy tắc gấp đôi."),
    p("If explaining the rank change is difficult, review linear algebra. If the harder question is whether these few observations justify a forecast for the next session, study model evaluation. If the calculation is clear but your colleague cannot reproduce it, practice building a reproducible workflow.",
      "Nếu chỗ khó là giải thích tại sao thêm một dòng lại đổi hạng của bảng, bạn cần ôn đại số tuyến tính. Nếu chỗ khó là quyết định dữ liệu ít thế này có đủ tin để dự đoán buổi sau hay không, bạn cần học cách đánh giá mô hình. Còn nếu phép tính rõ ràng nhưng đồng đội không chạy lại được, hãy tập tổ chức công việc tái lập."),
    h("Choose a book by the question",
      "Đọc sách theo câu hỏi"),
    p("For linear algebra, Strang’s <a href=\"https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/\">MIT 18.06SC</a> includes worked solutions for checking your understanding. There’s also the <a href=\"https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/\">Spring 2010 version of 18.06</a> if you prefer following the lectures. Look for column space, the set of results you can make by adding scaled copies of the columns.",
      "Ở nhánh đại số, <a href=\"https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/\">MIT 18.06SC Linear Algebra</a> của Strang có bài giải để tự đối chiếu. Nếu thích theo mạch bài giảng, còn có <a href=\"https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/\">bản 18.06 mùa xuân 2010</a>. Hãy tìm phần không gian cột, tức tập hợp các kết quả có thể tạo bằng cách cộng các cột sau khi nhân với hệ số."),
    p("With only the first two LabFlow sessions, every combination of columns has a second entry three times the first. Adding the new observation breaks the proportionality between columns. Rank, the number of independent directions, rises from one to two. Try finding two coefficients that produce a result you couldn’t make under the original rule.",
      "Ở ví dụ LabFlow, khi chỉ có hai buổi đầu, mọi tổ hợp đều có số thứ hai gấp ba lần số thứ nhất. Thêm buổi mới làm hai cột không còn là bản sao phóng to của nhau. Hạng, tức số hướng độc lập, tăng từ một lên hai. Một bài tập tốt là tự tìm hai hệ số để tạo ra một kết quả mà trước đó bạn không thể tạo."),
    p("For connections across topics, try the free PDF of <a href=\"https://mml-book.github.io/\">Mathematics for Machine Learning</a> by Deisenroth, Faisal and Ong, published by Cambridge University Press in 2020. Read about projection and then find the same idea in regression and PCA. Whenever a familiar picture reappears under a new name, identify what is being projected and onto what.",
      "Nếu muốn thấy các mảnh toán ghép vào nhau, mở <a href=\"https://mml-book.github.io/\">Mathematics for Machine Learning</a> của Deisenroth, Faisal và Ong, Cambridge University Press 2020, có PDF miễn phí. Đọc phần phép chiếu rồi tìm lại ý ấy trong hồi quy và PCA. Mỗi lần gặp cùng một hình dưới tên khác, hãy ghi xem vật được chiếu là gì và đang chiếu lên đâu."),
    p("For a structured course with regular exercises, explore <a href=\"https://www.coursera.org/specializations/mathematics-machine-learning\">Imperial College’s Mathematics for Machine Learning specialization on Coursera</a>. Check current fees and access options on the course page before enrolling. The same LabFlow exercise works with open materials too.",
      "Nếu cần bài học có thứ tự và bài tập theo tuần, xem <a href=\"https://www.coursera.org/specializations/mathematics-machine-learning\">chương trình Mathematics for Machine Learning của Imperial College trên Coursera</a>. Điều kiện học miễn phí và học phí có thể thay đổi, nên kiểm ngay trên trang trước khi đăng ký. Bạn vẫn có thể dùng bài toán trên để tự học với tài liệu mở."),
    h("From a formula to a test",
      "Chuyển từ công thức sang cách kiểm"),
    p("Once the difference between the columns makes sense, predict cable demand from group count. The old rule gives four sets for the third session, one short. If we use the third session to adjust the line and report its error on that same session, we’ve measured fit to familiar data rather than performance on an unseen booking.",
      "Khi đã hiểu vì sao hai cột khác nhau, thử dự đoán số bộ dây bằng số nhóm. Đường cũ cho buổi thứ ba bốn bộ, thiếu một. Nếu dùng luôn buổi ấy để sửa đường rồi báo lỗi trên chính nó, ta đã trả lời câu hỏi về độ khớp với dữ liệu cũ thay vì khả năng dự đoán buổi chưa thấy."),
    p("In <a href=\"https://cs229.stanford.edu/\">Stanford CS229</a>, find the linear regression notes and restate the objective in your own words. For neural networks, the free HTML edition of <a href=\"https://www.deeplearningbook.org/\">Deep Learning</a> connects linear algebra with optimization in its opening chapters. Pause whenever a passage suggests a question you can answer with numbers.",
      "Trong <a href=\"https://cs229.stanford.edu/\">Stanford CS229</a>, hãy tìm ghi chú hồi quy tuyến tính và thử viết lại mục tiêu bằng lời. Với hướng mạng nơ-ron, <a href=\"https://www.deeplearningbook.org/\">Deep Learning</a> có bản HTML đọc miễn phí, phần đầu giúp nối đại số với tối ưu. Đọc tới chỗ nào có thể đặt một câu hỏi bằng số thì dừng lại thử."),
    p("We’ll use a line through the origin because a session with no groups is assumed to need no cables. The first two observations give two sets per group. Adding the third changes the least-squares slope. Sum each group count times its cable count, then divide by the sum of squared group counts.",
      "Ta chọn đường qua gốc vì buổi không có nhóm được giả định không cần dây. Với hai dòng đầu, mỗi nhóm dùng hai bộ. Khi thêm dòng thứ ba, phép bình phương tối thiểu tìm độ dốc mới bằng cách cộng các tích số nhóm với số dây rồi chia cho tổng bình phương số nhóm."),
    p("The numerator is two plus eighteen plus ten, while the denominator is one plus nine plus four. The new slope is thirty fourteenths. With group counts x and cable counts y, w = (x·y)/(x·x) divides their dot product by the dot product of x with itself. The following script checks both rank and predictions.",
      "Tử số là hai cộng 18 cộng mười, mẫu bằng một cộng chín cộng bốn, nên độ dốc thành 30 phần 14. Gọi x là cột số nhóm và y là cột số dây, dòng w = (x·y)/(x·x) lấy tích vô hướng hai cột chia cho tích cột nhóm với chính nó. Ta có thể dùng mã dưới đây để kiểm cả hạng lẫn dự báo."),
    chay(`import numpy as np

data = np.array([[1., 2.], [3., 6.], [2., 5.]])
for count in (2, 3):
    block = data[:count]
    x, y = block.T
    slope = (x @ y) / (x @ x)
    print(count, np.linalg.matrix_rank(block), round(float(slope), 4))
    print("third error", round(float(2*slope - 5), 4))`,
      `2 1 2.0
third error -1.0
3 2 2.1429
third error -0.7143`, "python"),
    p("The data array preserves session order. The loop takes first two and then three rows. Transposing separates the columns into vectors and @ computes their dot products. The first print gives session count, rank and slope. The second gives the signed error on session three.",
      "Dòng data giữ thứ tự buổi, còn vòng lặp lấy hai rồi ba hàng đầu. Phép chuyển vị tách hai cột thành hai dãy, dấu @ tính tích vô hướng. Dòng in đầu cho số buổi, hạng và độ dốc, dòng sau cho sai số có dấu ở buổi thứ ba."),
    p("The second error is smaller because the third session has now influenced the fit. A reproducible note should preserve row order and identify which rows determined the coefficient. Sending only the final number leaves the reader wondering whether it came from a genuine forecast or a refit.",
      "Sai số nhỏ hơn ở lần thứ hai vì buổi thứ ba đã tham gia học. Một ghi chú tái lập nên lưu cả thứ tự dòng và tập dùng để tính hệ số. Nếu bạn gửi mỗi con số cuối, người đọc sẽ khó biết đó là dự báo thật hay kết quả khớp lại."),
    h("Where certification fits",
      "Chứng chỉ nằm ở bước nào?"),
    p("There’s no universal “math for ML” credential you need before starting a project. If you want to demonstrate operational skills, read the exam guide for the role and compare it with tasks you can already perform. The linked MLOps lesson on the model lifecycle helps locate gaps beyond the mathematics.",
      "Không có một chứng chỉ nghề chung mang tên “toán cho ML” mà bạn phải lấy trước khi làm dự án. Khi muốn chứng minh năng lực vận hành mô hình, hãy đọc đề cương kỳ thi theo vai trò, rồi đối chiếu với việc bạn đã tự làm được. Bài về vòng đời mô hình ở khoá MLOps bên dưới giúp bạn nhìn thấy phần còn thiếu sau khi học toán."),
    p("According to the <a href=\"https://aws.amazon.com/blogs/training-and-certification/updates-to-aws-certified-machine-learning-engineer-associate-mla-c02/\">AWS announcement</a> checked on December 31, 2026, the English MLA-C02 beta began on September 29, 2026, after English C01 ended on September 28. The final C01 date overall is January 13, 2027, with C02 officially starting January 14. Check both exam code and language when selecting preparation material.",
      "Theo <a href=\"https://aws.amazon.com/blogs/training-and-certification/updates-to-aws-certified-machine-learning-engineer-associate-mla-c02/\">thông báo AWS</a> được đối chiếu ngày 31/12/2026, MLA-C02 có bản beta tiếng Anh từ 29/9/2026, còn C01 tiếng Anh đã dừng ngày 28/9/2026. Ngày thi cuối của C01 nói chung là 13/1/2027 và C02 chính thức từ 14/1/2027. Khi chọn tài liệu, hãy kiểm cả mã đề lẫn ngôn ngữ thi."),
    p("At that same check date, <a href=\"https://cloud.google.com/learn/certification/machine-learning-engineer\">Google Professional Machine Learning Engineer</a> listed two hours, a fee of USD 200 and fifty to sixty questions. The exam guide was updated on June 1, 2026. Consult the current guide for product names and requirements when scheduling. Today’s practice only requires Python and open resources.",
      "Cùng mốc đối chiếu, <a href=\"https://cloud.google.com/learn/certification/machine-learning-engineer\">Google Professional Machine Learning Engineer</a> có thời lượng hai giờ, phí 200 USD và 50–60 câu. Hướng dẫn thi cập nhật ngày 1/6/2026, nên khi lên lịch bạn cần đọc lại bản mới nhất để biết tên sản phẩm và yêu cầu hiện hành. Bài luyện hôm nay chỉ cần Python và tài liệu mở."),
    loi("A learner might pick the hardest course on the assumption that more formulas mean faster progress. A week later they still can’t explain why the error fell after adding the third row. Choose a resource around one concrete question and close the study session with a test.",
      "Có người chọn ngay khoá khó nhất vì nghĩ nhiều công thức sẽ giúp tiến bộ nhanh. Sau một tuần họ vẫn chưa giải thích được vì sao sai số giảm khi thêm dòng thứ ba. Hãy lấy một câu hỏi cụ thể làm tiêu chí chọn tài liệu và kết thúc buổi học bằng một phép kiểm."),
  ],
  may: true, phut: 30,
  viec: [
    ["Pick an open resource and record the section, your question and a test. Change the third session’s cable count to four and rerun the script.", "Chọn một tài liệu mở và ghi mục sẽ đọc, câu hỏi cần giải đáp cùng một phép kiểm. Thử đổi số bộ dây ở buổi thứ ba thành bốn rồi chạy lại mã."],
    ["Plan three sessions, each with something a classmate can review. Reserve the final session for explaining an error on data withheld from training.", "Lập lịch ba buổi học, mỗi buổi có một sản phẩm để bạn cùng lớp kiểm. Dành buổi cuối cho việc giải thích một sai số trên dữ liệu chưa dùng để học."],
  ],
  giai: [
    p("With four sets in the last session, the cable column again doubles the group column. Both runs give rank one, slope two and zero error. Your note should explain how one changed observation lowered the rank.",
      "Khi buổi cuối dùng bốn bộ, cột dây lại gấp đôi cột nhóm. Cả hai lần hạng đều bằng một, độ dốc bằng hai và sai số bằng không. Ghi chú của bạn nên nói rõ chỉ một dòng thay đổi đã đủ làm hạng giảm."),
    p("One plan starts with a sketch of dependent columns, continues with a rank check and ends with a forecast for session three trained only on the first two. A reader can verify the original signed error of minus one.",
      "Một lịch mẫu bắt đầu bằng hình hai cột phụ thuộc, tiếp theo là đoạn mã kiểm hạng, cuối cùng là báo cáo dự báo buổi thứ ba khi chỉ học hai buổi đầu. Người đọc có thể kiểm ngay sai số âm một trên dữ liệu gốc."),
  ],
  tuKiem: [
    [["When would you open MIT 18.06SC?", "Khi nào mở MIT 18.06SC?"], ["Use it to practice independence and projection. Worked solutions let you check your hand calculations.", "Khi cần luyện các hướng độc lập và phép chiếu. Bài giải giúp bạn kiểm phần tính tay."]],
    [["Why hold out the last session?", "Tại sao giữ lại buổi cuối?"], ["It represents data arriving after training. Using it to tune coefficients changes the meaning of the evaluation.", "Buổi ấy mô phỏng dữ liệu đến sau khi học. Dùng nó để sửa hệ số sẽ làm phép kiểm mất ý nghĩa ban đầu."]],
    [["Do I need an exam before a project?", "Có cần thi để làm dự án?"], ["A project can start with small data and Python. Professional certification addresses other goals such as operating models.", "Không, dự án có thể bắt đầu bằng dữ liệu nhỏ và Python. Chứng chỉ nghề phục vụ mục tiêu khác như vận hành mô hình."]],
    [["Why check exam code and language?", "Vì sao kiểm mã đề và ngôn ngữ?"], ["Version transitions can differ by language. The wrong material may prepare you for an outdated scope.", "Lịch chuyển phiên bản có thể khác theo ngôn ngữ. Chọn nhầm tài liệu sẽ khiến bạn ôn theo phạm vi cũ."]],
  ],
  phongVan: [
    [["How do you teach yourself a new topic?", "Em tự học một chủ đề mới thế nào?"], ["“I start with a specific failure, find the relevant reading and build a small example. I know I’ve understood it when I can predict the result before running it and explain it to a teammate.”", "“Em bắt đầu từ một lỗi cụ thể, tìm phần sách giải thích lỗi ấy rồi dựng ví dụ nhỏ. Em coi mình hiểu khi đoán được kết quả trước lúc chạy và giải thích được cho đồng đội.”"]],
    [["How do you demonstrate what you learned?", "Em chứng minh đã học được gì bằng cách nào?"], ["“I’d show the data, a hand calculation and reproducible code. I’d also show a case where the original rule fails so the reviewer can see its limits.”", "“Em đưa bảng dữ liệu, phép tính tay và mã chạy lại được. Em cũng chỉ ra trường hợp khiến quy tắc ban đầu thất bại để người xem biết giới hạn của nó.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-13-1-bai-toan", "13.1 — The problem: lab sensor readings (temperature, humidity, power) and what \"abnormal\" means", "13.1 — Bài toán: số đo cảm biến phòng lab (nhiệt độ, độ ẩm, điện năng) và \"bất thường\" nghĩa là gì"),
  lien: [
    link("math-for-ml", "math-ml-4-4-pca-tu-dau", "4.4 — PCA from scratch: covariance, eigenvectors and explained variance", "4.4 — PCA từ con số 0: hiệp phương sai, vector riêng và phương sai giải thích"),
    link("math-for-ml", "math-ml-9-1-mle", "9.1 — Maximum likelihood estimation (MLE)", "9.1 — Ước lượng hợp lý cực đại (MLE)"),
    link("mlops-llmops", "mlops-1-1-vong-doi", "1.1 — The lifecycle: data, training, evaluation, deployment, monitoring, retraining", "1.1 — Vòng đời: dữ liệu, huấn luyện, đánh giá, triển khai, giám sát, huấn luyện lại"),
    link("statistics-data-science", "stats-ds-6-1-neu-da-hoc-ml", "6.1 — If you took Machine Learning Ch6–7: prediction vs explanation", "6.1 — Nếu đã học Machine Learning Chương 6–7: dự đoán khác giải thích thế nào"),
  ],
});
