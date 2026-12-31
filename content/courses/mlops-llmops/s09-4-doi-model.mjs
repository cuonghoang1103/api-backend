import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai94 = bai({
  lead: ["The provider announces that the model behind LabFlow’s assistant will be retired. The replacement accepts the same API call, but in a trial it answers a question about a closed room without consulting the timetable. You have a short window to decide what can move, what needs a fix and what should happen if the old endpoint disappears first.", "Nhà cung cấp báo sắp ngừng model sau trợ lý LabFlow. Bản thay thế nhận cùng lời gọi API nhưng khi thử nghiệm lại trả lời về phòng đóng mà không tra lịch. Bạn có ít thời gian để quyết định phần nào chuyển được, chỗ nào cần sửa và xử lý ra sao nếu endpoint cũ biến mất trước."],
  noiDung: [
    h("Find every caller before choosing a replacement", "Tìm mọi nơi gọi trước khi chọn bản thay"),
    p("A model name in configuration can be a moving alias. A provider can point that name at a different version, or stop accepting it entirely. Pinning means requesting an explicit version when the provider offers one and recording what the response says actually ran.", "Tên model trong cấu hình có thể là bí danh di động. Nhà cung cấp có thể trỏ tên ấy sang phiên bản khác hoặc ngừng nhận hẳn. Ghim phiên bản (pinning) nghĩa là yêu cầu bản cụ thể khi nhà cung cấp có hỗ trợ và ghi lại bản thực chạy theo phản hồi."),
    p("Start with the gateway’s routing table, then compare it with model identifiers observed in traces. The interactive assistant may use the old model for planning while a nightly worker uses it to summarize feedback. A migration that covers just the visible chat screen can leave the next morning’s report empty.", "Bạn bắt đầu từ bảng định tuyến của gateway rồi đối chiếu với mã model quan sát trong trace. Trợ lý tương tác có thể dùng model cũ để lập kế hoạch, còn tiến trình ban đêm dùng nó tóm tắt phản hồi. Chỉ chuyển màn hình chat thì báo cáo sáng hôm sau có thể trống."),
    soDo(`R[Inventory callers] --> T[Replay fixed cases] --> S[Shadow traffic] --> C[Small rollout] --> D[Retire old route]`, `R[Liệt kê nơi gọi] --> T[Chạy lại ca cố định] --> S[Chạy song song kín] --> C[Mở cho nhóm nhỏ] --> D[Ngừng tuyến cũ]`),
    p("For each caller, write down the last date the old model is expected to work, the owner and the last safe decision point. Leave time for a second candidate if the first one fails. A pinned version can still reach the end of its support window, so the inventory needs a review date too.", "Với từng nơi gọi, bạn ghi ngày cuối dự kiến model cũ còn hoạt động, người phụ trách và thời điểm muộn nhất còn quyết định an toàn. Hãy chừa thời gian thử ứng viên thứ hai nếu bản đầu trượt. Phiên bản đã ghim vẫn có thể hết thời hạn hỗ trợ nên danh sách cũng cần ngày rà soát."),
    p("What if the notice went to the email address of someone who left the team? Anthropic promises at least 60 days’ notice for publicly released models, and OpenAI lists shutdown dates and replacements on its deprecations page. Schedule a weekly check of both pages against the models you actually call, and send matches to the current route owner.", "Nếu thông báo gửi vào email của người đã nghỉ thì sao? Anthropic cam kết báo trước ít nhất 60 ngày với model đã phát hành công khai, còn OpenAI ghi ngày tắt và bản thay thế trên trang lịch ngừng. Bạn đặt việc tự động đọc cả hai trang mỗi tuần, so với danh sách model thực gọi rồi báo cho người đang phụ trách tuyến."),
    p("If the provider offers only a moving name, record that limitation in the inventory. Keep a few fictional room questions running on a schedule, so a change in behavior can reach the route owner even when the configured name stays the same.", "Nếu nhà cung cấp chỉ cho dùng tên có thể đổi đích, bạn ghi giới hạn ấy vào danh sách. Cho vài câu hỏi giả lập về phòng chạy định kỳ để người phụ trách tuyến biết khi hành vi đổi dù tên trong cấu hình vẫn như cũ."),
    h("What must survive a swap?", "Điều gì phải giữ được khi đổi model?"),
    p("Check the interface first. Can the replacement accept the required context, produce the structured fields the caller parses and request the same tools? If it returns a different shape, the adapter needs a change and the team should evaluate that adapter together with the new model.", "Bạn kiểm giao diện trước. Bản thay có nhận đủ ngữ cảnh, sinh được các trường có cấu trúc mà bên gọi đọc và yêu cầu đúng công cụ không? Nếu dạng trả về khác, lớp chuyển đổi cần sửa và đội phải đánh giá lớp đó cùng model mới."),
    p("Now freeze the prompt, tool results and scoring rules for a paired comparison, which means both models receive the same cases. Include an ordinary availability question, an emergency closure, a missing schedule and a long conversation where the room changes halfway through. Give the evaluator access to the relevant evidence for each case.", "Bạn cố định prompt, kết quả công cụ và quy tắc chấm để so sánh theo cặp, tức cả hai model nhận cùng ca. Tập kiểm gồm câu hỏi bình thường về phòng trống, đóng phòng khẩn cấp, thiếu lịch và hội thoại dài có đổi phòng giữa chừng. Người chấm cần xem được bằng chứng liên quan từng ca."),
    p("Count the cases that only the new model gets wrong and inspect them individually. If both models fail on the same question, you may have found an older defect. When the new one fails alone, check the tool selection and the response format before adjusting the prompt to compensate.", "Bạn đếm và xem riêng từng ca chỉ model mới làm sai. Nếu cả hai cùng trượt một câu thì có thể bạn vừa tìm ra lỗi cũ. Khi chỉ bản mới sai, hãy kiểm cách chọn công cụ và định dạng phản hồi trước khi điều chỉnh prompt để bù lại."),
    h("The price of a completed task", "Giá của một tác vụ hoàn thành"),
    p("The following figures are simulated credits for a fixed batch of 100 tasks per feature. Include every model call required for those tasks, including failed attempts. A cheaper unit price can still cost more per task when the replacement generates longer replies or needs extra rounds of tool use.", "Các số sau là điểm chi phí giả lập cho lô cố định 100 tác vụ mỗi tính năng. Bạn tính mọi lời gọi model cần cho lô ấy, kể cả lần thất bại. Đơn giá rẻ hơn vẫn có thể khiến mỗi tác vụ đắt hơn nếu bản thay trả lời dài hoặc phải gọi công cụ nhiều vòng."),
    bang(
      [["Feature", "Tính năng"],["Old credits", "Điểm cũ"],["New credits", "Điểm mới"],["Old completed", "Hoàn thành cũ"],["New completed", "Hoàn thành mới"]],
      [["Room lookup", "Tra phòng"],["200", "200"],["150", "150"],["100", "100"],["100", "100"]],
      [["Feedback summary", "Tóm tắt phản hồi"],["120", "120"],["180", "180"],["100", "100"],["90", "90"]],
    ),
    p("Room lookup falls from two credits per completion to one and a half. A successful summary rises from 1.2 to two credits because only 90 summaries finish. If the gateway can route features independently, the team can approve lookup while keeping the summary migration open.", "Tra phòng giảm từ hai điểm mỗi lần hoàn thành xuống một điểm rưỡi. Một bản tóm tắt thành công tăng từ 1,2 lên hai điểm vì chỉ có 90 bản hoàn tất. Nếu gateway định tuyến riêng theo tính năng, đội có thể duyệt tra phòng trong lúc việc chuyển tóm tắt vẫn đang mở."),
    h("What happens on retirement day?", "Ngày ngừng model thì làm gì?"),
    p("During a shadow run, the candidate processes a copy of approved traffic while the old answer goes to the user. Prevent the shadow from performing real writes and account for its extra cost. Once the checks pass, route a small share of real users to the candidate and watch errors, completion rate and the time to first visible text.", "Khi chạy song song kín (shadow), ứng viên xử lý bản sao lưu lượng được phép còn người dùng nhận câu trả lời cũ. Bạn chặn bản chạy kín ghi dữ liệu thật và tính chi phí phát sinh. Sau khi kiểm đạt, chuyển một nhóm nhỏ người dùng thật sang ứng viên rồi theo dõi lỗi, tỷ lệ hoàn thành và thời gian tới phần văn bản đầu tiên."),
    loi("The team puts the retired model in the rollback plan because yesterday’s configuration worked. On retirement day, restoring the configuration sends requests to an unavailable endpoint. Rehearse a second approved route or a limited mode that displays verified timetable data directly.", "Đội đưa model sắp ngừng vào kế hoạch quay lui vì cấu hình hôm qua còn chạy. Đến ngày ngừng, khôi phục cấu hình lại gửi yêu cầu tới endpoint đã mất. Bạn cần diễn tập tuyến thứ hai đã duyệt hoặc chế độ giới hạn hiển thị trực tiếp dữ liệu lịch đã xác minh."),
    p("If the provider changes behavior under the same name, a small scheduled set of synthetic questions can expose the difference. Compare the results with the last known good run and inspect actual model identifiers, tool outputs and application changes. A change in the answers alone cannot identify which component moved.", "Nếu nhà cung cấp đổi hành vi dưới cùng tên, một tập câu hỏi giả lập chạy định kỳ có thể làm lộ khác biệt. Bạn so với lượt tốt gần nhất rồi xem mã model thực tế, kết quả công cụ và thay đổi ứng dụng. Chỉ nhìn câu trả lời đổi thì chưa biết thành phần nào đã thay đổi."),
    h("A migration can change what the cache returns", "Đổi model có thể làm thay đổi kết quả từ cache"),
    p("A student asks the same question twice, once before the switch and once after it. The second answer comes back instantly and looks exactly like the first. Before giving the candidate credit for a fast and accurate response, check whether the gateway served a cached answer produced by the previous model.", "Một sinh viên hỏi cùng câu hai lần, trước và sau khi đổi model. Câu thứ hai về ngay và giống hệt câu đầu. Trước khi ghi nhận ứng viên trả lời nhanh và đúng, bạn kiểm xem gateway có lấy câu trả lời do model cũ tạo từ cache không."),
    p("For a controlled comparison, bypass the answer cache on both sides and record this choice with the results. For the actual rollout, decide whether a previous answer is still valid under the new model and prompt. Include the relevant versions in the cache key whenever a change can affect what the user is allowed to see.", "Khi so sánh có kiểm soát, bạn bỏ qua cache câu trả lời ở cả hai bên và ghi lựa chọn này cùng kết quả. Khi phát hành thật, hãy quyết định câu trả lời cũ còn hợp lệ với model và prompt mới hay không. Đưa các phiên bản liên quan vào khoá cache khi thay đổi có thể ảnh hưởng nội dung người dùng được phép xem."),
    p("After the switch, compare the cache hit rate and the number of requests that actually reach the provider. A newly empty cache can cause a temporary surge in calls, which may exhaust a rate limit even when the number of students stays constant.", "Sau khi chuyển, bạn so tỷ lệ trúng cache và số yêu cầu thực sự đến nhà cung cấp. Cache vừa trống có thể khiến số lời gọi tăng tạm thời, đủ chạm giới hạn tần suất dù số sinh viên vẫn như cũ."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Build a paired report for four simulated cases named free, closed, missing and changed. The expected decisions are free, closed, unknown and busy. The old model gets all four right and the replacement returns free, free, unknown and busy.", "Dựng báo cáo theo cặp cho bốn ca giả lập free, closed, missing và changed. Quyết định mong đợi lần lượt là free, closed, unknown và busy. Model cũ đúng cả bốn còn bản thay trả free, free, unknown và busy."],
    ["Print the new failures and the difference in correct counts. Use the cost table above to calculate credits per completed task for each route. Treat an empty batch of successful tasks as an undefined cost per completion.", "In lỗi mới và chênh lệch số câu đúng. Dùng bảng chi phí phía trên để tính điểm mỗi tác vụ hoàn thành cho từng tuyến. Nếu không có tác vụ nào thành công thì coi chi phí mỗi lần hoàn thành là chưa xác định."],
    ["Set a release rule that blocks new closure errors even if the new lookup route saves money. Change the second answer to closed and repeat the check, then explain what still needs a live trial.", "Đặt luật phát hành chặn lỗi mới về đóng phòng dù tuyến tra mới tiết kiệm chi phí. Đổi câu trả lời thứ hai thành closed rồi kiểm lại, sau đó giải thích điều gì vẫn cần thử trên lưu lượng thật."],
  ],
  giai: [
    chay(`expected = dict(free="free", closed="closed", missing="unknown", changed="busy")
old = list(expected.values())
new = ["free", "free", "unknown", "busy"]
failures = [set(), set()]
for name, want, a, b in zip(expected, expected.values(), old, new, strict=True):
    for failed, actual in zip(failures, (a, b)):
        if want != actual:
            failed.add(name)
regressions = failures[1] - failures[0]
print("new failures", sorted(regressions))
print("correct delta", len(failures[0]) - len(failures[1]))
for feature, costs, counts in [
    ("lookup", (200, 150), (100, 100)),
    ("summary", (120, 180), (100, 90)),
]:
    print(feature, [round(c / n, 2) if n else None for c, n in zip(costs, counts)])
print("release", "closed" not in regressions)`, `new failures ['closed']
correct delta -1
lookup [2.0, 1.5]
summary [1.2, 2.0]
release False`, 'python'),
    p("The expected dictionary fixes the order of the four cases. The two lists supply answers in that order, and strict zip catches a missing answer instead of silently shortening the comparison. Each set records one model’s failures, so subtracting the old set leaves only the new mistakes.", "Từ điển đáp án cố định thứ tự bốn ca. Hai danh sách đưa câu trả lời theo thứ tự ấy, còn zip ở chế độ nghiêm ngặt sẽ báo nếu thiếu câu thay vì âm thầm rút ngắn phép so. Mỗi tập giữ lỗi của một model nên trừ tập cũ đi sẽ còn đúng lỗi mới."),
    p("The next line subtracts the new failure count from the old one to get the change in correct answers. The cost loop divides each bill by completed tasks and returns None for zero completions. Finally the closure rule blocks the cheaper lookup route because the new model alone called a closed room free.", "Dòng tiếp theo lấy số lỗi cũ trừ số lỗi mới để tính chênh lệch số câu đúng. Vòng tính phí chia hoá đơn cho số tác vụ hoàn tất và trả None nếu không có lượt nào xong. Cuối cùng luật đóng phòng chặn tuyến tra rẻ hơn vì chỉ model mới báo trống cho phòng đã đóng."),
  ],
  tuKiem: [
    [
      ["Why pin a version that can expire?", "Vì sao ghim bản có thể hết hạn?"],
      ["It gives the team a known target while support lasts. A retirement plan handles the end of that window.", "Trong thời gian còn hỗ trợ, đội biết rõ mình nhắm tới bản nào. Kế hoạch chuyển đổi xử lý lúc thời hạn kết thúc."],
    ],
    [
      ["Why replay identical tool results?", "Vì sao chạy lại với cùng kết quả công cụ?"],
      ["A different timetable could change the correct answer. Freezing it makes the comparison interpretable.", "Lịch khác có thể làm đổi đáp án đúng. Cố định lịch giúp bạn diễn giải được phép so sánh."],
    ],
    [
      ["Can shadow traffic safely create bookings?", "Lưu lượng chạy kín có được tạo lượt đặt không?"],
      ["Keep writes disabled or use a separate simulation. Otherwise the same user action can create two reservations.", "Bạn tắt ghi hoặc dùng mô phỏng riêng. Nếu không, cùng một thao tác có thể tạo hai lượt đặt."],
    ],
    [
      ["What if the new route has no completions?", "Nếu tuyến mới không hoàn thành tác vụ nào?"],
      ["Report total spend and zero completions. A cost per successful task has no defined value in that batch.", "Bạn báo tổng chi và số hoàn thành bằng không. Chi phí mỗi tác vụ thành công không xác định trong lô đó."],
    ],
  ],
  phongVan: [
    [
      ["How would you handle a forced migration?", "Bạn xử lý đợt chuyển bắt buộc thế nào?"],
      ["“I’d separate callers by deadline and impact, then test each route against its own cases. If a critical route fails, I’d switch to a verified limited mode until another model passes.”", "“Em chia nơi gọi theo hạn và mức ảnh hưởng rồi kiểm từng tuyến bằng ca riêng. Nếu tuyến quan trọng trượt, em chuyển sang chế độ giới hạn đã xác minh đến khi có model khác đạt.”"],
    ],
    [
      ["What would make you stop a rollout?", "Điều gì khiến bạn dừng mở rộng?"],
      ["“I’d stop on a confirmed false availability claim for a closed room. I’d preserve the trace and check the actual tool call before deciding whether the fix belongs in the adapter or the model choice.”", "“Em dừng khi xác nhận có câu báo trống cho phòng đóng. Em giữ trace rồi kiểm lời gọi công cụ thực để quyết định sửa lớp chuyển đổi hay đổi model.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-9-5-chi-phi-llm', ["9.5 — LLM cost observability: cost per feature, per user, per request", "9.5 — Quan sát chi phí LLM: chi phí theo tính năng, theo người dùng, theo request"]),
  lien: [
    link('mlops-llmops', 'mlops-5-4-trien-khai-an-toan', ["5.4 — Safe rollouts for models: shadow, canary, A/B and rollback", "5.4 — Triển khai model an toàn: shadow, canary, A/B và quay lui"]),
    link('llm-apps', 'llm-6-2-uoc-luong-chi-phi', ["6.2 — Estimating and capping cost", "6.2 — Ước lượng và đặt trần chi phí"]),
  ],
});
