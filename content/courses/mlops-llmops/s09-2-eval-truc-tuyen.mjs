import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai92 = bai({
  lead: ["After the timetable cache gets a fix, complaints about room B stop. The support team wants to know whether the assistant now gives reliable answers across all rooms, including the ones nobody bothers to report. You’ll design a sample, check a judge against human decisions and turn a failure into a repeatable test.", "Sau khi sửa bộ nhớ đệm lịch, đội hỗ trợ không còn nhận khiếu nại về phòng B. Họ muốn biết trợ lý đã trả lời đáng tin cậy ở mọi phòng chưa, kể cả những phòng chẳng ai buồn báo lỗi. Bạn sẽ thiết kế cách lấy mẫu, đối chiếu giám khảo với người chấm và biến một lỗi thành phép kiểm chạy lại được."],
  noiDung: [
    h("Whose answers make it into the report?", "Câu trả lời của ai lọt vào báo cáo?"),
    p("An offline evaluation runs known cases against a candidate before release. An <strong>online evaluation</strong> examines actual production interactions after the application has answered. The second view can catch a new kind of question, such as a student asking about a room that changed names halfway through the term.", "Đánh giá ngoại tuyến (offline evaluation) chạy các tình huống đã biết trên bản ứng viên trước khi phát hành. <strong>Đánh giá trực tuyến</strong> (online evaluation) xem xét tương tác thật trên production sau khi ứng dụng trả lời. Nhờ đó bạn có thể phát hiện câu hỏi mới, chẳng hạn khi sinh viên hỏi về một phòng vừa đổi tên giữa kỳ."),
    p("LabFlow receives 10,000 completed answers a day in this simulation. A one percent sample gives about 100 answers to inspect. At the end of each request, the service can make a random selection and put only the approved evidence for selected answers into a background queue.", "Trong ví dụ giả lập, LabFlow trả lời hoàn chỉnh 10.000 lượt mỗi ngày. Lấy mẫu một phần trăm thì có khoảng 100 câu để xem. Khi kết thúc từng yêu cầu, dịch vụ có thể chọn ngẫu nhiên rồi chỉ đưa bằng chứng được phép của những câu đã chọn vào hàng đợi chạy nền."),
    soDo("R[Answered] --> S[Sample] --> J[Judge] --> H[Human review] --> T[New test]", "R[Đã trả lời] --> S[Lấy mẫu] --> J[Chấm] --> H[Người duyệt] --> T[Ca kiểm mới]"),
    p("Choose the unit before sampling. If a user asks five follow-up questions, sampling the conversation gives all five turns a chance to travel together. Sampling individual answers gives a frequent user more influence, which makes sense when the target is the fraction of answers that go wrong.", "Bạn chọn đơn vị trước khi lấy mẫu. Nếu một người hỏi tiếp năm câu, lấy mẫu theo hội thoại giúp cả năm lượt đi cùng nhau. Lấy mẫu từng câu trả lời khiến người hỏi nhiều có ảnh hưởng lớn hơn, phù hợp khi mục tiêu là tính tỷ lệ câu trả lời sai."),
    h("The rare question that matters", "Câu hỏi hiếm nhưng quan trọng"),
    p("Only 100 of those 10,000 answers concern an emergency closure. A one percent sample will include one such answer on average, and on some days it will include none. A team that needs to review closures can sample those requests at a higher rate and keep the selection probability with each record.", "Chỉ 100 trong số 10.000 câu trả lời liên quan tới việc đóng phòng khẩn cấp. Mẫu một phần trăm trung bình có một câu như vậy và có ngày chẳng có câu nào. Đội cần xem kỹ việc đóng phòng có thể lấy mẫu nhóm đó với tỷ lệ cao hơn và lưu xác suất chọn cùng từng bản ghi."),
    p("Suppose reviewers inspect 50 closure answers and 99 ordinary ones. Divide each sampled count by its group’s sampling probability to estimate how many production answers it represents. This is called inverse probability weighting, and it keeps a deliberately enlarged group from dominating the overall estimate.", "Giả sử người duyệt xem 50 câu về đóng phòng và 99 câu thông thường. Bạn chia mỗi số đếm trong mẫu cho xác suất được chọn của nhóm để ước lượng nó đại diện cho bao nhiêu câu trên production. Cách này gọi là gán trọng số nghịch đảo xác suất, giúp nhóm được lấy nhiều có chủ đích không lấn át ước lượng chung."),
    bang(
      [["Group", "Nhóm"],["Traffic", "Lưu lượng"],["Reviewed", "Đã xem"],["Wrong", "Sai"]],
      [["Ordinary", "Thông thường"],["9900", "9900"],["99", "99"],["3", "3"]],
      [["Closure", "Đóng phòng"],["100", "100"],["50", "50"],["10", "10"]],
    ),
    p("The raw sample has 13 errors out of 149. Weighting gives an estimated 300 ordinary errors and 20 closure errors, or 3.2 percent overall. Keep the closure rate visible too, because one wrong answer in five there would justify investigating even if the overall number stayed flat.", "Mẫu thô có 13 lỗi trong 149 câu. Sau khi tính trọng số, bạn ước lượng 300 lỗi thông thường và 20 lỗi đóng phòng, tức 3,2 phần trăm toàn bộ. Vẫn cần hiển thị tỷ lệ riêng của nhóm đóng phòng vì cứ năm câu sai một câu ở nhóm này đã đáng điều tra dù tỷ lệ chung đứng yên."),
    h("When a second model reads the answer", "Khi model thứ hai đọc câu trả lời"),
    p("An LLM judge is a model asked to apply a scoring rule. Give it the question, the answer, the authorized schedule snapshot and a narrow question such as whether the answer claims a slot is free when the schedule says occupied. Allow an unknown result when the evidence is incomplete.", "Giám khảo LLM (LLM judge) là model được giao áp dụng quy tắc chấm. Bạn đưa câu hỏi, câu trả lời, bản lịch được phép dùng và một câu hỏi cụ thể như trợ lý có báo trống khi lịch ghi bận hay không. Khi bằng chứng thiếu, giám khảo cần được phép trả kết quả chưa biết."),
    p("Check the judge on a set scored independently by people. If humans found ten wrong answers and the judge flagged six of those, its recall on errors is six out of ten. Look at the four misses and decide whether to change the scoring rule or send that entire class of cases to a person.", "Bạn kiểm giám khảo trên tập đã được người chấm độc lập. Nếu người tìm ra mười câu sai và giám khảo phát hiện sáu trong số đó thì độ bao phủ lỗi (recall) là sáu trên mười. Xem bốn lỗi bị bỏ sót để quyết định sửa quy tắc chấm hay chuyển cả loại tình huống đó cho người."),
    p("The AI Agents lessons linked below cover judge design and the RAG lesson covers retrieval metrics. In production, version the judge and the scoring rule together, then rerun a fixed human-reviewed sample before switching either one. Otherwise a change in the judge can look like a sudden change in assistant quality.", "Các bài AI Agents bên dưới hướng dẫn thiết kế giám khảo, còn bài RAG nói về chỉ số truy xuất. Trên production, bạn đánh phiên bản cho cả giám khảo lẫn quy tắc chấm rồi chạy lại mẫu cố định đã có người duyệt trước khi đổi một trong hai. Nếu thiếu bước này, thay giám khảo có thể trông như chất lượng trợ lý đột ngột đổi."),
    h("What a thumbs-down buys you", "Nút không thích giúp được gì?"),
    p("A student can dislike a perfectly accurate answer because the room is closed. Attach the vote to the answer identifier and offer a short reason list, including wrong time and unclear wording. Show the response rate alongside the share of negative votes so readers know how much traffic the feedback covers.", "Sinh viên có thể bấm không thích một câu hoàn toàn đúng vì phòng đang đóng. Bạn gắn phiếu với mã câu trả lời và cho chọn lý do ngắn như sai giờ hoặc diễn đạt khó hiểu. Bên cạnh tỷ lệ phiếu âm, hãy hiện tỷ lệ tham gia để người xem biết phản hồi phủ bao nhiêu lưu lượng."),
    loi("Someone scores only disliked answers because they expect the button to catch every mistake. Silent users disappear from the denominator and the resulting rate describes a self-selected group. Keep a random sample even on days when nobody votes.", "Có người chỉ chấm câu bị bấm không thích vì nghĩ nút này bắt được mọi lỗi. Người im lặng biến mất khỏi mẫu số nên tỷ lệ thu được chỉ mô tả nhóm tự chọn tham gia. Bạn vẫn cần mẫu ngẫu nhiên cả vào những ngày không ai bỏ phiếu."),
    p("When a reviewer confirms an error, reproduce it with fictional room names and a frozen timetable. Write down the expected decision and the evidence required to justify it. Keep a separate set for measuring future releases so that fixing yesterday’s examples cannot guarantee a good score tomorrow.", "Khi người duyệt xác nhận lỗi, bạn tái hiện bằng tên phòng giả và bản lịch cố định. Ghi quyết định mong đợi cùng bằng chứng cần có để chứng minh quyết định ấy. Giữ riêng một tập đo các bản sau để việc sửa ví dụ hôm qua không tự động đảm bảo điểm tốt ngày mai."),
    h("Can we declare victory after a quiet day?", "Một ngày yên ắng có đủ để kết luận đã sửa xong?"),
    p("Imagine the next morning brings zero confirmed errors in a sample of twenty. If the underlying error probability were five percent and answers were independent, the probability of seeing no errors would still be 0.95 raised to the twentieth power, about 36 percent. A quiet morning is perfectly compatible with a problem that affects one answer in twenty.", "Sáng hôm sau bạn xem hai mươi câu và không xác nhận được lỗi nào. Nếu xác suất sai thực sự là năm phần trăm và các câu độc lập, xác suất không gặp lỗi vẫn là 0,95 mũ hai mươi, khoảng 36 phần trăm. Một buổi sáng yên ắng vẫn có thể đi cùng vấn đề ảnh hưởng một trong hai mươi câu."),
    p("Agree on the observation window before reading the results. Compare the same kinds of questions over several days, and record which answers lacked enough evidence for a judgment. If most of those came from the busiest room, recovering the missing timetable snapshots may be a better first step than running a larger sample.", "Bạn thống nhất cửa sổ quan sát trước khi đọc kết quả. Hãy so cùng loại câu hỏi qua nhiều ngày và ghi lại câu nào thiếu bằng chứng để chấm. Nếu phần lớn nằm ở phòng đông nhất, việc khôi phục khả năng lấy bản lịch tại thời điểm trả lời có thể đáng làm trước khi tăng cỡ mẫu."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Build a simulated day in Python using the two groups in the table. Give each answer a unique integer identifier and take a fixed-size random sample within each group using seed 42. Print the first selected identifier in each group to check reproducibility.", "Dựng một ngày giả lập bằng Python với hai nhóm trong bảng. Gán mã số nguyên riêng cho từng câu rồi lấy mẫu ngẫu nhiên kích thước cố định trong từng nhóm với seed 42. In mã đầu tiên được chọn ở mỗi nhóm để kiểm khả năng tái lập."],
    ["Treat the observed error counts in the table as human labels. Calculate the raw percentage, the weighted percentage and the closure percentage. Use two decimal places to make the denominators easy to compare.", "Coi số lỗi quan sát trong bảng là nhãn do người chấm. Tính tỷ lệ thô, tỷ lệ có trọng số và tỷ lệ riêng của nhóm đóng phòng. In hai chữ số thập phân để dễ đối chiếu các mẫu số."],
    ["For the ten human-confirmed closure errors, assume the simulated judge missed four. Print its recall, then write a new case for a closed room and specify what evidence would make the answer pass.", "Với mười lỗi đóng phòng đã được người xác nhận, giả định giám khảo mô phỏng bỏ sót bốn. In recall rồi viết một ca mới về phòng đóng, nêu bằng chứng nào giúp câu trả lời đạt."],
  ],
  giai: [
    chay(`from random import Random

rng = Random(42)
groups = [("ordinary", 9900, 99, 3), ("closure", 100, 50, 10)]
wrong = reviewed = estimated = total = 0
for name, size, count, errors in groups:
    sample = rng.sample(range(total, total + size), count)
    print(name, sample[0], f"{100 * errors / count:.2f}%")
    total += size
    reviewed += count
    wrong += errors
    estimated += errors * size / count
print(f"raw {100 * wrong / reviewed:.2f}%")
print(f"weighted {100 * estimated / total:.2f}%")
print(f"recall {100 * (10 - 4) / 10:.2f}%")`, `ordinary 1824 3.03%
closure 9995 20.00%
raw 8.72%
weighted 3.20%
recall 60.00%`, 'python'),
    p("The generator draws without replacement, so a single answer cannot appear twice within the same sample. The labels are supplied separately as observed totals to isolate the arithmetic from the choice of identifiers. Running the script twice should reproduce both the selections and the printed rates.", "Bộ sinh lấy mẫu không hoàn lại nên một câu không thể xuất hiện hai lần trong cùng mẫu. Nhãn được cho riêng dưới dạng tổng quan sát để tách phép tính khỏi việc chọn mã. Chạy script hai lần phải tái hiện cả lựa chọn lẫn tỷ lệ in ra."),
    p("In the loop, the population divided by the number reviewed tells us how many answers one review represents. The final number describes the judge’s ability to find errors, so it has a different denominator from the assistant’s error rate. For a regression case, require the answer to report closure and cite the applicable notice.", "Trong vòng lặp, lấy quy mô nhóm chia số đã xem sẽ biết một lượt chấm đại diện cho bao nhiêu câu. Số cuối mô tả khả năng tìm lỗi của giám khảo nên có mẫu số khác tỷ lệ sai của trợ lý. Với ca hồi quy, bạn yêu cầu câu trả lời báo phòng đóng và dẫn đúng thông báo áp dụng."),
  ],
  tuKiem: [
    [
      ["Why sample closures more often?", "Vì sao lấy mẫu đóng phòng nhiều hơn?"],
      ["The ordinary sample can miss rare events entirely. Extra reviews give the team evidence about a consequential class of mistakes.", "Mẫu thông thường có thể bỏ qua hết sự kiện hiếm. Xem thêm giúp đội có bằng chứng về loại lỗi gây hậu quả lớn."],
    ],
    [
      ["Can an unknown verdict count as a pass?", "Có thể tính kết quả chưa biết là đạt không?"],
      ["Keep it visible as a separate outcome. Missing evidence can hide failures and deserves its own investigation.", "Bạn giữ thành kết quả riêng. Thiếu bằng chứng có thể che mất lỗi nên cần điều tra riêng."],
    ],
    [
      ["What if ten voters all disliked their answers?", "Nếu cả mười người bỏ phiếu đều không thích thì sao?"],
      ["Report ten negative votes and the participation rate. Without a representative sample you cannot infer the error rate for all users.", "Bạn báo mười phiếu âm và tỷ lệ tham gia. Thiếu mẫu đại diện thì chưa suy ra được tỷ lệ sai cho mọi người."],
    ],
    [
      ["Why freeze a timetable in a test?", "Vì sao cố định lịch trong phép kiểm?"],
      ["Room availability changes over time. A fixed snapshot makes the expected answer reproducible across releases.", "Tình trạng phòng đổi theo thời gian. Bản lịch cố định giúp tái hiện đáp án mong đợi qua các lần phát hành."],
    ],
  ],
  phongVan: [
    [
      ["How do you know your judge works?", "Bạn biết giám khảo hoạt động tốt bằng cách nào?"],
      ["“I’d have people label cases independently and compare the misses by task. If the judge routinely misses closures, I’d keep humans on that queue and measure again after changing the rubric.”", "“Em cho người chấm độc lập rồi xem lỗi bị bỏ sót theo tác vụ. Nếu giám khảo thường bỏ qua việc đóng phòng, em giữ người duyệt nhóm đó và đo lại sau khi sửa tiêu chí.”"],
    ],
    [
      ["How would you keep evaluation off the critical path?", "Bạn làm sao để việc chấm không kéo dài thời gian chờ?"],
      ["“I’d queue selected records after serving the answer. I’d track queue age and completion by group, because losing the slowest cases could distort the report.”", "“Em xếp bản ghi được chọn vào hàng đợi sau khi trả lời. Em theo dõi tuổi hàng đợi và tỷ lệ hoàn thành theo nhóm vì mất các ca chậm nhất có thể làm lệch báo cáo.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-9-3-quan-ly-prompt', ["9.3 — Prompt versioning, a prompt registry and regression tests in CI", "9.3 — Quản lý phiên bản prompt, kho prompt và kiểm hồi quy trong CI"]),
  lien: [
    link('ai-agents', 'agt-8-1-llm-judge-thiet-ke', ["8.1 — Designing an LLM-as-judge prompt", "8.1 — Thiết kế prompt cho LLM-as-judge"]),
    link('ai-agents', 'agt-8-2-han-che-judge', ["8.2 — Limits of LLM-as-judge", "8.2 — Giới hạn của LLM-as-judge"]),
    link('rag-vector-search', 'rag-8-2-metric-retrieval', ["8.2 — Retrieval metrics: recall@k, precision@k", "8.2 — Chỉ số cho khâu tìm kiếm: recall@k, precision@k"]),
  ],
});
