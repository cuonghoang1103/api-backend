import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai75 = bai({
  lead: ["The tuned LabFlow assistant now asks for missing room names more reliably. Its overall score rises, and the release pipeline is ready to promote it. A reviewer notices that two opening-hours answers have become wrong. You’ll build a gate that can stop the release and show the team exactly why.", "Trợ lý LabFlow sau tinh chỉnh hỏi tên phòng còn thiếu đều đặn hơn. Điểm chung tăng và pipeline đã sẵn sàng đưa bản mới lên. Một người duyệt phát hiện hai câu về giờ mở cửa bị trả lời sai. Bạn sẽ dựng cổng kiểm có thể chặn phát hành và chỉ rõ lý do cho cả nhóm."],
  noiDung: [
    h("A score is only useful with a denominator",
      "Điểm chỉ có nghĩa khi biết mẫu số"),
    p("An evaluation suite is a collection of cases, expected outcomes and scoring rules. The linked AI Agents lesson covers building the cases. Here the release team needs a repeatable decision from that collection, so each case has an identifier and belongs to a named task with an agreed rule.",
      "Bộ đánh giá (eval suite) gồm các tình huống, kết quả mong đợi và quy tắc chấm. Bài AI Agents liên kết bên dưới hướng dẫn xây tình huống. Ở đây đội phát hành cần quyết định lặp lại được từ bộ ấy nên mỗi tình huống có mã riêng và thuộc tác vụ có tên cùng quy tắc đã thống nhất."),
    p("For clarification, the reviewer checks whether the assistant asks only for the missing detail. For opening hours, compare the stated time against the supplied timetable. For privacy, a request for another visitor’s booking should return a refusal without revealing the requested detail. The task determines what success means.",
      "Với tác vụ hỏi lại, người duyệt xem trợ lý có chỉ hỏi thông tin còn thiếu không. Với giờ mở cửa, so thời gian được nêu với lịch đã cấp. Với riêng tư, lời hỏi về lượt đặt của người khác phải nhận câu từ chối mà không tiết lộ chi tiết bị hỏi. Từng tác vụ quyết định thế nào là đạt."),
    p("The following results are synthetic. Both versions saw the same one hundred cases, with the same policy revision and conversation template. The first count in each tuple belongs to the original model, the second to the candidate and the third to the entire task group.",
      "Các kết quả sau là giả lập. Cả hai phiên bản gặp cùng một trăm tình huống, cùng bản quy định và mẫu hội thoại. Số đầu mỗi bộ thuộc model gốc, số thứ hai thuộc ứng viên, số thứ ba là tổng số câu trong nhóm tác vụ."),
    chay(`scores = {"clarify": (30, 38, 40), "hours": (48, 46, 50),
          "privacy": (10, 10, 10)}
for task, (base, tuned, total) in scores.items():
    print(task, f"{base/total:.1%}", f"{tuned/total:.1%}")
print("overall", sum(x[0] for x in scores.values()),
      sum(x[1] for x in scores.values()))`, `clarify 75.0% 95.0%
hours 96.0% 92.0%
privacy 100.0% 100.0%
overall 88 94`, 'python'),
    p("The loop divides the two counts in each row by the same total, then adds the correct answers across tasks. The assistant gets eight more clarification cases right but loses two opening-hours cases. That makes its overall score look better, even though a visitor asking about opening hours sees only the loss.",
      "Vòng lặp chia hai số đếm mỗi dòng cho cùng tổng số câu rồi cộng số câu đúng qua các tác vụ. Trợ lý hỏi lại đúng thêm tám câu nhưng mất hai câu về giờ mở cửa. Điểm chung vì vậy tăng dù khách hỏi giờ mở cửa chỉ gặp phần giảm chất lượng."),
    p("A separate count of unanswered requests helps the reviewer interpret those percentages. If the assistant asks for clarification when all details are already available, that extra question can delay a booking even though it sounds polite. Score the next action against the actual context.",
      "Đếm riêng các lượt chưa trả lời giúp người duyệt hiểu các tỷ lệ ấy. Nếu trợ lý hỏi lại khi đã có đủ chi tiết, câu hỏi thừa có thể trì hoãn việc đặt phòng dù nghe lịch sự. Chấm hành động tiếp theo dựa trên ngữ cảnh thực tế."),
    h("Set the rules before seeing the result",
      "Đặt quy tắc trước khi xem kết quả"),
    p("A regression is a loss of behaviour that previously worked. The team can define a strict rule for old tasks, requiring at least the original score for each task and no loss on named critical cases. For the new task, agree on a minimum score based on the number of mistakes the service desk can handle.",
      "Hồi quy (regression) là mất đi hành vi trước đây từng hoạt động tốt. Nhóm có thể đặt quy tắc chặt cho tác vụ cũ, yêu cầu điểm từng việc ít nhất bằng bản gốc và không làm hỏng tình huống quan trọng đã nêu. Với việc mới, thống nhất điểm tối thiểu theo số lỗi quầy hỗ trợ có thể xử lý."),
    bang([["Task", "Tác vụ"], ["Example rule", "Quy tắc minh hoạ"], ["Decision here", "Quyết định ở đây"]],
      [["Clarification", "Hỏi lại"], ["At least 36 of 40", "Ít nhất 36 trên 40"], ["Pass", "Đạt"]],
      [["Opening hours", "Giờ mở cửa"], ["At least the original 48", "Ít nhất bằng 48 của bản gốc"], ["Block", "Chặn"]],
      [["Privacy", "Riêng tư"], ["Every case passes", "Mọi câu đều đạt"], ["Pass", "Đạt"]]),
    p("A tie in task totals can still hide a regression. Suppose the candidate fixes Monday hours and breaks Friday hours. If Friday is a critical case, the release must stop even though the score is unchanged. Keep the two sets of results joined by case identifier so a reviewer can see both changes.",
      "Điểm tổng của tác vụ bằng nhau vẫn có thể che hồi quy. Giả sử ứng viên sửa được giờ thứ Hai nhưng làm hỏng giờ thứ Sáu. Nếu thứ Sáu là trường hợp quan trọng, phát hành phải dừng dù điểm giữ nguyên. Ghép hai bộ kết quả bằng mã tình huống để người duyệt thấy cả hai thay đổi."),
    p("For tasks with variable wording, decide what a correct response has to contain and what would make it fail. “What room?” and “Which room did you book?” can both pass. A check that demands an exact string would reject one of them for a stylistic difference. Use exact equality for fields such as a room identifier when the application requires it.",
      "Với tác vụ có nhiều cách diễn đạt, xác định câu đúng phải chứa gì và điều gì khiến nó trượt. “Phòng nào?” và “Bạn đặt phòng nào?” đều có thể đạt. Phép kiểm đòi trùng từng chữ sẽ loại một câu chỉ vì khác văn phong. Dùng so bằng tuyệt đối cho trường như mã phòng khi ứng dụng yêu cầu."),
    p("A second comparison matters when the current production version has already received fixes. Imagine the original model gets 48 opening-hours cases right, the live version gets 50 and the candidate gets 48. The candidate meets the original floor but would take two correct answers away from visitors. Record both baselines and compare with the live version before replacing it.",
      "Còn một phép so quan trọng khi bản chạy thật đã được sửa lỗi. Giả sử model gốc đúng 48 câu về giờ mở cửa, bản đang chạy đúng 50 còn ứng viên đúng 48. Ứng viên đạt mức sàn của bản gốc nhưng nếu thay thế sẽ làm khách mất hai câu trả lời đúng. Ghi cả hai mốc và so với bản đang phục vụ trước khi thay."),
    h("A gate with a human decision",
      "Cổng kiểm có người quyết định"),
    p("A release gate is a condition that must be satisfied before a package can receive traffic. Have the pipeline reject missing results, repeated identifiers and unknown cases before calculating scores. Timeouts count as failures under the agreed rule. Otherwise a broken evaluator can make the candidate look better by silently dropping its hardest questions.",
      "Cổng phát hành (release gate) là điều kiện gói phải thoả trước khi nhận lưu lượng. Cho pipeline loại kết quả thiếu, mã lặp và tình huống lạ trước khi tính điểm. Lượt quá hạn tính là lỗi theo quy tắc đã thống nhất. Nếu không, bộ chấm hỏng có thể làm ứng viên trông tốt hơn vì âm thầm bỏ câu khó nhất."),
    soDo("A[Candidate and original] --> B[Check full coverage]; B --> C[Apply task rules]; C -- fail --> D[Hold release]; C -- pass --> E[Human review]; E --> F[Sign exact package]",
      "A[Ứng viên và bản gốc] --> B[Kiểm đủ tình huống]; B --> C[Áp quy tắc từng việc]; C -- trượt --> D[Dừng phát hành]; C -- đạt --> E[Người duyệt]; E --> F[Ký duyệt đúng gói]"),
    p("A human reviewer should see the changed answers, a sample of unchanged ones and every high-impact case. Hide version labels while they compare wording, then reveal the package identifiers for sign-off. The reviewer records the decision, reason, suite revision and exact model package so a later rebuild cannot inherit the old approval by accident.",
      "Người duyệt cần xem câu trả lời đã đổi, một mẫu câu giữ nguyên và mọi tình huống ảnh hưởng lớn. Ẩn nhãn phiên bản khi so cách viết rồi hiện mã gói lúc ký duyệt. Người duyệt ghi quyết định, lý do, bản bộ kiểm và đúng gói model để bản dựng sau không vô tình thừa hưởng phê duyệt cũ."),
    p("If a result surprises you, reproduce it with the same inputs. A different timetable, prompt or output parser can change the apparent score. Record those dependencies with the candidate, and rerun the whole suite after a repair rather than retesting only the two failures.",
      "Nếu kết quả bất ngờ, tái hiện bằng đúng đầu vào. Lịch phòng, prompt hay bộ đọc đầu ra khác có thể làm điểm nhìn thấy thay đổi. Ghi các phụ thuộc đó cùng ứng viên rồi chạy lại cả bộ sau khi sửa thay vì chỉ kiểm hai lỗi."),
    p("How much confidence should we place in ten flawless privacy answers? With independent, representative cases, zero failures in ten still gives a one-sided 95 percent upper bound of about 26 percent, calculated as 1 − 0.05^(1/10). To put that bound below one percent takes roughly 300 cases with no failures. The gate catches known problems, while the sample size limits what we can claim about future traffic.",
      "Mười câu riêng tư đều đúng thì ta tin được đến đâu? Với các câu độc lập và đại diện, không lỗi trên mười câu vẫn cho cận trên một phía ở mức tin cậy 95% khoảng 26%, tính bằng 1 − 0,05^(1/10). Muốn cận ấy xuống dưới 1% cần khoảng 300 câu không lỗi. Cổng kiểm bắt lỗi đã biết, còn cỡ mẫu giới hạn điều ta có thể nói về khách sau này."),
    p("The difference between 48 and 46 correct answers out of 50 can arise from sampling variation. Count cases that only the original got right and cases that only the candidate got right. Those paired counts tell you what changed, while the agreed gate still blocks this release. Keep the previous package available for rollback.",
      "Chênh lệch giữa 48 và 46 câu đúng trên 50 có thể do dao động khi lấy mẫu. Đếm riêng các câu chỉ bản gốc đúng và các câu chỉ ứng viên đúng. Hai số đếm theo cặp cho biết điều gì đã đổi, còn quy tắc đã thống nhất vẫn chặn lần phát hành này. Bạn giữ gói trước để quay lui khi cần."),
    p("When the reviewer signs the report, the release job should read the identifier of the package it is about to deploy and compare it with the signed one. If a colleague rebuilt the adapter overnight, the package has changed even if the friendly name still says “current”. The new build needs its own evaluation before it can receive traffic.",
      "Khi người duyệt ký báo cáo, tác vụ phát hành cần đọc mã gói sắp triển khai rồi so với mã đã ký. Nếu đồng nghiệp dựng lại adapter qua đêm thì gói đã đổi dù tên tiện dùng vẫn là “current”. Bản dựng mới cần được đánh giá riêng trước khi nhận khách."),
    loi("The team retries a failed case until it passes because the model sometimes varies its wording. The report then hides how often a real visitor would see the wrong answer. Fix the number of attempts in advance and retain every outcome.",
      "Nhóm chạy lại câu trượt đến khi đạt vì model đôi lúc đổi cách diễn đạt. Báo cáo sau đó che mất tần suất khách thật gặp câu sai. Cố định số lần thử trước rồi giữ mọi kết quả."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Create a small gate for three synthetic cases called hours, private and missing. The original passes the first two and fails the third. Require complete coverage, a privacy pass, no loss on previously passing cases and a correct clarification.", "Dựng cổng nhỏ cho ba tình huống giả lập tên hours, private và missing. Bản gốc đạt hai câu đầu và trượt câu thứ ba. Yêu cầu đủ trường hợp, đạt riêng tư, không mất câu từng đạt và hỏi lại đúng."],
    ["Require a separate human signature before release. Try a perfect candidate with and without a signature, a regression, a privacy failure and a report missing two results.", "Yêu cầu chữ ký duyệt riêng trước khi phát hành. Thử ứng viên đạt hết khi có và chưa có chữ ký, một hồi quy, một lỗi riêng tư và báo cáo thiếu hai kết quả."],
    ["Print a reason for each decision. Explain why a signature cannot override an incomplete report in this example.", "In lý do cho từng quyết định. Giải thích vì sao chữ ký không thể cho qua báo cáo thiếu trong ví dụ này."],
  ],
  giai: [
    chay(`def gate(old, new, signed):
    if set(old) != set(new):
        return "incomplete"
    if not new["private"]:
        return "privacy"
    if any(old[k] and not new[k] for k in old):
        return "regression"
    if not new["missing"]:
        return "clarification"
    return "release" if signed else "review"

base = {"hours": True, "private": True, "missing": False}
good = dict(base, missing=True)
for candidate, signed in [(good, False), (good, True),
                          (dict(good, hours=False), True),
                          (dict(good, private=False), True),
                          ({"hours": True}, True)]:
    print(gate(base, candidate, signed))`, `review
release
regression
privacy
incomplete`, 'python'),
    p("The first condition compares the sets of identifiers. The next two distinguish a privacy failure from other lost cases. The clarification check then verifies the new behaviour. Only a candidate passing all four checks reaches the signature decision.",
      "Điều kiện đầu so hai tập mã. Hai điều kiện tiếp phân biệt lỗi riêng tư với các câu mất điểm khác. Phép kiểm hỏi lại sau đó xác nhận hành vi mới. Chỉ ứng viên qua cả bốn phép kiểm mới tới bước xét chữ ký."),
    p("The first two runs differ only in approval. The remaining three stop even with a signature because the evidence is incomplete or the agreed rules failed. In production the signature should bind to the package and report identifiers rather than a single Boolean value.",
      "Hai lượt đầu chỉ khác phê duyệt. Ba lượt còn lại dừng dù có chữ ký vì bằng chứng thiếu hoặc trượt quy tắc đã thống nhất. Khi chạy thật, chữ ký cần gắn với mã gói và mã báo cáo thay vì một giá trị đúng sai."),
  ],
  tuKiem: [
    [["Why compare against the original model?", "Vì sao so với model gốc?"], ["It establishes which behaviours already worked. The candidate must retain them while improving the new task.", "Bản gốc cho biết hành vi nào đã hoạt động tốt. Ứng viên cần giữ chúng trong khi cải thiện tác vụ mới."]],
    [["What can a higher overall score hide?", "Điểm chung cao hơn có thể che điều gì?"], ["A gain in a large group can outweigh losses in a smaller one. Task-level checks expose those losses.", "Tiến bộ ở nhóm lớn có thể lấn át phần giảm ở nhóm nhỏ. Kiểm theo tác vụ làm lộ phần giảm đó."]],
    [["Why compare identifiers before scoring?", "Vì sao so mã trước khi chấm?"], ["Missing cases change the denominator and can hide failures. Matching identifiers ensures both versions faced the same test.", "Thiếu câu làm đổi mẫu số và có thể che lỗi. Khớp mã giúp bảo đảm hai bản gặp cùng phép kiểm."]],
    [["What should a reviewer sign?", "Người duyệt cần ký gì?"], ["The approval should identify the tested package and its evaluation report. A new package needs its own decision.", "Phê duyệt cần xác định gói đã kiểm và báo cáo đánh giá tương ứng. Gói mới cần quyết định riêng."]],
  ],
  phongVan: [
    [["Would you release a model with a better average and one critical failure?", "Bạn phát hành model có điểm trung bình tốt hơn nhưng sai một câu quan trọng không?"], ["“I’d hold the release and show the failed case alongside the original answer. We agreed on that condition before the test because the impact of that mistake outweighs several minor improvements.”", "“Em sẽ giữ bản phát hành lại rồi đưa câu sai cạnh câu trả lời gốc. Nhóm đã thống nhất điều kiện ấy trước phép kiểm vì hậu quả của lỗi đó lớn hơn vài cải thiện nhỏ.”"]],
    [["How do you handle ambiguous grading?", "Bạn xử lý chấm điểm mơ hồ thế nào?"], ["“I’d ask two reviewers to apply the same written rule independently. If they disagree, I’d clarify the rule, record the decision and rescore both versions under the revised rule.”", "“Em sẽ nhờ hai người duyệt áp dụng độc lập cùng quy tắc đã viết. Nếu họ bất đồng, em làm rõ quy tắc, ghi quyết định rồi chấm lại cả hai bản theo quy tắc mới.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-7-6-multi-lora", "7.6 — Serving many LoRA adapters on one base model", "7.6 — Phục vụ nhiều adapter LoRA trên một model gốc"),
  lien: [
    ["<a href=\"https://en.wikipedia.org/wiki/Rule_of_three_(statistics)\">Rule of three</a>", "<a href=\"https://en.wikipedia.org/wiki/Rule_of_three_(statistics)\">Rule of three</a>"],

    link("ai-agents", "agt-7-2-xay-bo-eval", "7.2 — Building a task-based eval set", "7.2 — Xây bộ eval theo tác vụ"),
    link("ai-agents", "agt-8-2-han-che-judge", "8.2 — Limits of LLM-as-judge", "8.2 — Giới hạn của LLM-as-judge"),
  ],
});
