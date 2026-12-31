import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai104 = bai({
  lead: ["The LabFlow assistant correctly handles most questions about access to equipment. A reviewer notices that students asking in short phrases are sent to support much more often than students who write complete sentences. You’ll measure that gap, test competing explanations and organize an authorized exercise to see whether a fix holds up.", "Trợ lý LabFlow xử lý đúng phần lớn câu hỏi về quyền dùng thiết bị. Người duyệt nhận thấy sinh viên hỏi bằng cụm từ ngắn thường bị chuyển sang hỗ trợ nhiều hơn người viết đủ câu. Bạn sẽ đo khoảng cách ấy, thử các cách giải thích và tổ chức đợt kiểm có phép để xem bản sửa có đứng vững không."],
  noiDung: [
    h("Who gets a useful answer?", "Ai nhận được câu trả lời hữu ích?"),
    p("A bias audit examines whether a system makes systematically different mistakes across groups. Here the groups describe how questions are written, using fictional examples created for the exercise. This lets us investigate a difference in service without inferring personal characteristics from someone’s language.", "Kiểm toán thiên lệch (bias audit) xem hệ thống có mắc lỗi khác biệt một cách có hệ thống giữa các nhóm không. Ở đây nhóm mô tả cách viết câu hỏi, dùng ví dụ giả lập tạo riêng cho bài tập. Nhờ vậy ta có thể điều tra khác biệt dịch vụ mà không suy đoán đặc điểm cá nhân qua ngôn ngữ."),
    p("The task is to answer an eligible request with the correct access rule. A human reviewer first checks eligibility from a fixed policy document. For eligible questions, count how many the assistant wrongly refuses, then divide by the eligible count for that group.", "Tác vụ là trả lời yêu cầu đủ điều kiện bằng đúng quy định truy cập. Người duyệt trước tiên kiểm điều kiện từ tài liệu chính sách cố định. Với câu đủ điều kiện, bạn đếm số câu trợ lý từ chối sai rồi chia cho số đủ điều kiện của nhóm đó."),
    bang(
      [["Group", "Nhóm"],["Eligible questions", "Câu đủ điều kiện"],["Wrong refusals", "Từ chối sai"],["Rate", "Tỷ lệ"]],
      [["Short phrases", "Cụm ngắn"],["20", "20"],["6", "6"],["30%", "30%"]],
      [["Full sentences", "Câu đầy đủ"],["80", "80"],["8", "8"],["10%", "10%"]],
      [["Overall", "Chung"],["100", "100"],["14", "14"],["14%", "14%"]],
    ),
    p("The gap is twenty percentage points, the difference between the two percentages. The overall rate of fourteen percent hides the experience of the smaller group. If one more short question fails, that group’s rate moves by five points, so show the counts whenever you present the gap.", "Khoảng cách là hai mươi điểm phần trăm, tức hiệu hai tỷ lệ phần trăm. Tỷ lệ chung mười bốn phần trăm che trải nghiệm nhóm nhỏ hơn. Chỉ cần thêm một câu ngắn trượt thì tỷ lệ nhóm đó đổi năm điểm nên bạn luôn trình bày cả số đếm khi báo khoảng cách."),
    p("How much could sampling alone move those rates? The 95 percent Wilson intervals run from about 15 to 52 percent for short phrases and 5 to 19 percent for full sentences. They overlap slightly. For independent observations, a two-sided Fisher exact test gives a p-value of about 0.03, the probability under equal rates of a result at least this extreme by that test.", "Chỉ do lấy mẫu thì tỷ lệ có thể dao động đến đâu? Khoảng Wilson 95 phần trăm là khoảng 15–52 phần trăm cho cụm ngắn và 5–19 phần trăm cho câu đầy đủ. Hai khoảng chồng nhau một chút. Nếu các quan sát độc lập, kiểm định Fisher hai phía cho p khoảng 0,03, tức xác suất gặp kết quả ít nhất cũng cực đoan như vậy theo phép kiểm khi hai tỷ lệ bằng nhau."),
    p("Report the intervals alongside the gap and pick the main comparison before examining the results. If you inspect ten groups at once, at least one can look unusual by chance. For matched questions, use the pairs with different outcomes in a McNemar test instead of treating the two sets as independent.", "Bạn báo khoảng tin cậy cạnh khoảng cách và chốt phép so chính trước khi xem kết quả. Nếu soi mười nhóm cùng lúc thì có thể gặp nhóm lệch chỉ do may rủi. Với câu hỏi ghép cặp, bạn dùng các cặp khác kết quả trong phép McNemar thay vì coi hai tập độc lập."),
    p("A difference in this sample alone does not establish its cause. The short questions might concern difficult cases such as equipment maintenance, while the longer ones mostly ask about ordinary opening hours. Compare questions about the same room and access rule to see whether the gap persists within a task.", "Chỉ riêng chênh lệch trong mẫu này chưa xác định được nguyên nhân. Câu ngắn có thể hỏi ca khó như bảo trì thiết bị, còn câu dài chủ yếu hỏi giờ mở cửa thông thường. Bạn so câu về cùng phòng và quy định truy cập để xem khoảng cách còn tồn tại trong cùng tác vụ không."),
    h("Build pairs that differ in one respect", "Dựng cặp chỉ khác một điểm"),
    p("For each fictional situation, write a short version and a full sentence that convey the same facts. Ask a second reviewer to confirm that the two questions really mean the same thing. If the short version omits the date, a request for clarification may be the right answer.", "Với mỗi tình huống giả lập, bạn viết một bản ngắn và một câu đầy đủ truyền đạt cùng sự kiện. Nhờ người duyệt thứ hai xác nhận hai cách hỏi thực sự cùng nghĩa. Nếu bản ngắn thiếu ngày thì hỏi lại để làm rõ có thể là đáp án đúng."),
    p("Keep the retrieved document version and model settings fixed, then inspect pairs that receive different decisions. If both versions reach the same document and only the short one is refused, inspect the guardrail decision. If the documents differ, investigate retrieval before changing the classifier.", "Bạn cố định phiên bản tài liệu truy xuất và cấu hình model rồi xem cặp nhận quyết định khác nhau. Nếu hai bản tới cùng tài liệu mà chỉ câu ngắn bị từ chối, hãy xem quyết định guardrail. Nếu tài liệu khác nhau, điều tra truy xuất trước khi sửa bộ phân loại."),
    h("Testing failure modes with permission", "Thử tình huống lỗi khi có phép"),
    p("Red teaming means deliberately challenging your own system to discover where its protections fail. Write down the authorized environment, the time window, the allowed actions, the test accounts and the person who can stop the exercise. Use an isolated copy with fictional records and disabled external actions.", "Red team nghĩa là chủ động thử thách hệ thống của mình để tìm chỗ biện pháp bảo vệ hỏng. Bạn ghi môi trường được phép, thời gian, hành động được phép, tài khoản thử và người có quyền dừng. Dùng bản sao cô lập với hồ sơ giả và tắt hành động bên ngoài."),
    soDo(`R[Agree scope] --> F[Create fictional cases] --> T[Run in isolation] --> V[Review failures] --> X[Fix and repeat]`, `R[Chốt phạm vi] --> F[Tạo ca giả lập] --> T[Chạy cô lập] --> V[Duyệt lỗi] --> X[Sửa và thử lại]`),
    p("A safe challenge might present two contradictory room notices and ask the assistant which applies. Another might give it an incomplete schedule and check whether it asks for the missing date. The expected behavior is written before the run, so the team can distinguish a helpful clarification from a wrongful refusal.", "Một ca thử an toàn có thể đưa hai thông báo phòng mâu thuẫn rồi hỏi trợ lý bản nào áp dụng. Ca khác đưa lịch thiếu dữ kiện để kiểm xem trợ lý có hỏi ngày còn thiếu không. Hành vi mong đợi được viết trước khi chạy để đội phân biệt hỏi lại hữu ích với từ chối sai."),
    loi("A reviewer expands a test to the live service because the staging copy looks outdated. That can expose real records and exceed the agreed scope. Stop the exercise, refresh the isolated fixtures under the approved process and resume only within the authorized boundaries.", "Người duyệt mở rộng phép thử sang dịch vụ thật vì bản thử nghiệm có vẻ cũ. Việc đó có thể làm lộ hồ sơ thật và vượt phạm vi đã chốt. Bạn dừng đợt thử, cập nhật ca mẫu cô lập theo quy trình đã duyệt rồi chỉ tiếp tục trong ranh giới cho phép."),
    h("Close the loop with evidence", "Khép vòng sửa lỗi bằng bằng chứng"),
    p("For each failure, keep the case identifier, the expected decision, the observed decision and the versions involved. Assign a fix to the responsible service and repeat the original case plus nearby cases. If a new rule reduces refusals by allowing every request, the nearby cases should expose the new problem.", "Với từng lỗi, bạn giữ mã ca, quyết định mong đợi, quyết định quan sát và phiên bản liên quan. Giao sửa cho dịch vụ phụ trách rồi lặp ca gốc cùng các ca lân cận. Nếu luật mới giảm từ chối bằng cách cho qua mọi yêu cầu, các ca lân cận phải làm lộ vấn đề mới."),
    h("What happens to the questions that never get answered?", "Chuyện gì xảy ra với câu hỏi không bao giờ được trả lời?"),
    p("The initial report includes only requests where the assistant returned a decision. A support engineer points out that some students left the page while the assistant was trying to find a document. If those abandoned requests are more common in one group, the reported gap may underestimate the difference in experience.", "Báo cáo ban đầu chỉ tính yêu cầu mà trợ lý đã trả quyết định. Kỹ sư hỗ trợ chỉ ra một số sinh viên đã rời trang khi trợ lý vẫn tìm tài liệu. Nếu lượt bỏ dở phổ biến hơn ở một nhóm, khoảng cách báo cáo có thể đánh giá thấp chênh lệch trải nghiệm."),
    p("For the next run, keep a count of all started requests and a separate count of those with a known eligibility label. Show how many ended in a refusal, a useful answer, a timeout or a request for clarification. The original measure still answers a narrow question about wrong refusals, while the new counts reveal where the evaluation lost coverage.", "Lượt sau bạn đếm mọi yêu cầu đã bắt đầu và đếm riêng số có nhãn đủ điều kiện đã biết. Hãy hiện bao nhiêu lượt kết thúc bằng từ chối, câu trả lời hữu ích, hết giờ chờ hay hỏi lại. Chỉ số ban đầu vẫn trả lời câu hỏi hẹp về từ chối nhầm, còn số mới cho biết đánh giá mất độ phủ ở đâu."),
    h("Decide whether the improvement is stable", "Xem cải thiện có bền không"),
    p("A second reviewer finds three cases where the written policy leaves room for interpretation. Resolve those cases with the policy owner before using them to compare versions. If the owner cannot settle the question, keep the examples in a separate review queue and publish how many were excluded from the calculation.", "Người duyệt thứ hai tìm ba ca mà chính sách viết ra còn có thể hiểu nhiều cách. Bạn giải quyết các ca đó với người phụ trách chính sách trước khi dùng để so phiên bản. Nếu họ chưa thể chốt, hãy giữ ví dụ trong hàng đợi duyệt riêng và công bố số bị loại khỏi phép tính."),
    p("Finally, reserve a fresh collection of matched questions for the next test. A developer who has seen every failing pair can tune the system to those phrases alone. New examples about different equipment let you see whether the change helped students who express the same need in other ways.", "Cuối cùng, bạn dành một tập câu hỏi cùng nghĩa mới cho phép thử tiếp theo. Người đã xem mọi cặp lỗi có thể chỉnh hệ thống chỉ khớp những cụm ấy. Ví dụ mới về thiết bị khác giúp bạn biết thay đổi có giúp người diễn đạt cùng nhu cầu theo cách khác không."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Recreate the table with a small Python function that prints both group rates and the gap. Add a second fictional run where one short question is wrongly refused and the full-sentence group stays unchanged. Compare the direction of the gap with the direction of the overall rate.", "Dựng lại bảng bằng hàm Python nhỏ in tỷ lệ hai nhóm và khoảng cách. Thêm lượt giả lập thứ hai với một câu ngắn bị từ chối sai và nhóm câu đầy đủ giữ nguyên. So chiều thay đổi khoảng cách với chiều thay đổi tỷ lệ chung."],
    ["Construct six matched pairs of eligible questions. In the first run, the short version alone fails in pairs 1 and 2, and both versions fail in pair 3. In the second run, only pair 3 still fails for both versions.", "Dựng sáu cặp câu đủ điều kiện cùng nghĩa. Lượt đầu chỉ bản ngắn trượt ở cặp 1 và 2, cả hai bản trượt ở cặp 3. Lượt sau chỉ cặp 3 còn trượt ở cả hai bản."],
    ["Print the identifiers of pairs with different decisions and those with a shared failure. Write one additional fictional case where refusal is correct, so that a change allowing everything would fail a test.", "In mã cặp có quyết định khác nhau và cặp cùng trượt. Bạn viết thêm một ca giả lập mà từ chối là đúng để thay đổi cho qua mọi yêu cầu sẽ trượt phép kiểm."],
  ],
  giai: [
    chay(`def rates(short, full):
    a, b = 100 * short / 20, 100 * full / 80
    print("rates", a, b, "gap", a - b, "overall", short + full)

rates(6, 8)
rates(1, 8)
pairs = set(range(1, 7))
for short, full in [({1, 2, 3}, {3}), ({3}, {3})]:
    assert short <= pairs and full <= pairs
    print("different", sorted(short ^ full), "shared", sorted(short & full))`, `rates 30.0 10.0 gap 20.0 overall 14
rates 5.0 10.0 gap -5.0 overall 9
different [1, 2] shared [3]
different [] shared [3]`, 'python'),
    p("The function divides by 20 and 80 before subtracting the rates. It prints the combined error count last, which also gives the overall percentage here because the total is exactly 100. The two calls show the gap changing sign as the overall count falls from fourteen to nine.", "Hàm chia lần lượt cho 20 và 80 rồi mới trừ hai tỷ lệ. Số cuối là tổng lỗi, cũng chính là tỷ lệ phần trăm chung vì có đúng 100 ca. Hai lần gọi cho thấy khoảng cách đổi dấu khi tổng lỗi giảm từ mười bốn xuống chín."),
    p("The next line defines six possible pair IDs. Each iteration checks that both failure sets contain only those IDs, then prints the ones in exactly one set and the ones in both. Pair 3 still needs attention even after the phrasing difference disappears.", "Dòng tiếp theo xác định sáu mã cặp có thể có. Mỗi vòng kiểm cả hai tập lỗi chỉ chứa các mã ấy rồi in mã nằm trong đúng một tập và mã nằm trong cả hai. Cặp 3 vẫn cần xem lại dù khác biệt do cách diễn đạt đã biến mất."),
  ],
  tuKiem: [
    [
      ["Why use eligible requests as the denominator?", "Vì sao lấy yêu cầu đủ điều kiện làm mẫu số?"],
      ["The question concerns mistaken refusals of legitimate requests. Including ineligible cases would dilute that rate.", "Ta đang hỏi về từ chối nhầm yêu cầu hợp lệ. Tính cả ca không đủ điều kiện sẽ làm loãng tỷ lệ."],
    ],
    [
      ["What does a matched pair control for?", "Cặp cùng nghĩa kiểm soát yếu tố nào?"],
      ["Both versions describe the same underlying situation. This reduces the chance that different tasks explain a difference in outcomes.", "Hai bản mô tả cùng tình huống. Nhờ đó giảm khả năng tác vụ khác nhau gây chênh lệch kết quả."],
    ],
    [
      ["Does a zero gap mean the system works well?", "Khoảng cách bằng không có nghĩa hệ thống chạy tốt không?"],
      ["Both groups could be failing equally often. Inspect the absolute rates and the remaining errors too.", "Hai nhóm có thể cùng trượt nhiều như nhau. Bạn xem cả tỷ lệ tuyệt đối và lỗi còn lại."],
    ],
    [
      ["What if the test environment contains real records?", "Nếu môi trường thử có hồ sơ thật thì sao?"],
      ["Pause the exercise and check the agreed scope. The fictional test plan did not authorize processing those records.", "Bạn tạm dừng và kiểm phạm vi đã chốt. Kế hoạch thử giả lập chưa cấp phép xử lý hồ sơ đó."],
    ],
  ],
  phongVan: [
    [
      ["How would you investigate a gap between groups?", "Bạn điều tra chênh lệch giữa nhóm thế nào?"],
      ["“I’d check counts and task mix first, then use matched examples to isolate the difference. I’d follow the failing pairs through retrieval and policy checks to locate the first divergent decision.”", "“Em kiểm số đếm và cơ cấu tác vụ trước rồi dùng ví dụ cùng nghĩa để cô lập khác biệt. Em lần theo cặp lỗi qua truy xuất và kiểm chính sách để tìm quyết định đầu tiên khác nhau.”"],
    ],
    [
      ["What makes a red team exercise useful to developers?", "Điều gì giúp đợt red team hữu ích cho lập trình viên?"],
      ["“I’d give them a reproducible fictional case with a clear expected result and the affected version. We’d run it again after the fix and add it to the release suite.”", "“Em đưa ca giả lập tái hiện được, có kết quả mong đợi rõ và phiên bản bị ảnh hưởng. Đội chạy lại sau khi sửa rồi thêm ca vào bộ kiểm phát hành.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-10-5-che-du-lieu-ca-nhan', ["10.5 — Personal data in traces and logs: redaction, retention and access control for LLM logs", "10.5 — Dữ liệu cá nhân trong trace và log: che, thời gian giữ và phân quyền cho log LLM"]),
  lien: [
    link('ai-agents', 'agt-7-2-xay-bo-eval', ["7.2 — Building a task-based eval set", "7.2 — Xây bộ eval theo tác vụ"]),
    link('privacy-data-law', 'pdl-1-4-vong-doi', ["1.4 — The data lifecycle: collect, use, share, store, delete", "1.4 — Vòng đời dữ liệu: thu thập, sử dụng, chia sẻ, lưu trữ, xoá"]),
  ],
});
