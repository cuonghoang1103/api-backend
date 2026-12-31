import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai95 = bai({
  lead: ["The new model cuts the price of a room lookup, yet the assistant’s daily bill goes up. A teammate finds that the feedback summarizer now makes three calls for every report. You’ll build a ledger that can explain the difference to the feature owner and stop a burst of concurrent requests from spending tomorrow’s budget today.", "Model mới giảm giá tra phòng nhưng hoá đơn hằng ngày của trợ lý lại tăng. Một đồng đội phát hiện bộ tóm tắt phản hồi giờ gọi ba lượt cho mỗi báo cáo. Bạn sẽ dựng sổ chi phí để giải thích chênh lệch cho người phụ trách tính năng và ngăn một đợt yêu cầu đồng thời tiêu hết ngân sách ngày mai ngay hôm nay."],
  noiDung: [
    h("Count the right thing", "Đếm đúng đơn vị"),
    p("A request starts when the user asks a question. One request can produce several model calls, and each call can have several attempts if the gateway retries. A usage event should identify the billable attempt, because that is the smallest unit you can reconcile with a provider report in this example.", "Một yêu cầu bắt đầu khi người dùng đặt câu hỏi. Một yêu cầu có thể sinh nhiều lời gọi model, mỗi lời gọi lại có nhiều lần thử nếu gateway gọi lại. Sự kiện sử dụng cần nhận diện lần thử có tính phí vì trong ví dụ này đó là đơn vị nhỏ nhất có thể đối soát với báo cáo nhà cung cấp."),
    soDo(`Q[Request] --> A[Attempt one] --> L[Usage ledger]
  Q --> B[Attempt two] --> L`, `Q[Yêu cầu] --> A[Lần thử một] --> L[Sổ sử dụng]
  Q --> B[Lần thử hai] --> L`),
    p("Assign a feature such as lookup or summary in trusted application code. Pass it to every attempt along with a request identifier and a scoped user reference. Use a separate label for background evaluations so that a large wave of judging does not appear as a surge in student activity.", "Bạn gán tính năng như lookup hoặc summary trong mã ứng dụng tin cậy. Truyền nhãn ấy tới mọi lần thử cùng mã yêu cầu và tham chiếu người dùng giới hạn theo phạm vi. Lượt chấm nền cần nhãn riêng để đợt đánh giá lớn không bị hiểu thành sinh viên đột ngột dùng nhiều."),
    bang(
      [["View", "Góc nhìn"],["Group by", "Nhóm theo"],["Question", "Câu hỏi"]],
      [["Feature", "Tính năng"],["Feature and day", "Tính năng và ngày"],["Which product change moved spend?", "Thay đổi nào làm tăng chi?"]],
      [["User", "Người dùng"],["Scoped reference and day", "Tham chiếu theo phạm vi và ngày"],["Who reached a quota?", "Ai chạm hạn mức?"]],
      [["Request", "Yêu cầu"],["Request identifier", "Mã yêu cầu"],["How expensive was the entire interaction?", "Cả tương tác tốn bao nhiêu?"]],
      [["Provider", "Nhà cung cấp"],["Account and billing window", "Tài khoản và kỳ tính phí"],["Does the ledger match the invoice?", "Sổ có khớp hoá đơn?"]],
    ),
    p("These are different views of the same events. Adding the user total to the feature total would charge each attempt twice. Keep high-cardinality identifiers, meaning fields with many distinct values, in a protected ledger so you can investigate individual requests without creating a monitoring series for every student.", "Đây là nhiều góc nhìn của cùng tập sự kiện. Cộng tổng theo người với tổng theo tính năng sẽ tính hai lần mỗi lượt thử. Bạn giữ mã có độ đa dạng cao (high cardinality), tức trường có nhiều giá trị khác nhau, trong sổ được bảo vệ để tra từng yêu cầu mà không tạo chuỗi chỉ số cho từng sinh viên."),
    h("What the student never sees", "Phần sinh viên không nhìn thấy"),
    p("A reasoning model can use tokens for internal computation that never appear in the visible reply. Depending on the provider, these may be included in the reported output total or appear as a separately priced category. Read the usage definition for each model before deciding how to add the fields.", "Model suy luận có thể dùng token cho tính toán nội bộ mà người dùng không thấy trong câu trả lời. Tuỳ nhà cung cấp, phần này có thể nằm trong tổng đầu ra đã báo hoặc thành mục tính giá riêng. Bạn đọc định nghĩa mức dùng từng model trước khi quyết định cộng các trường ra sao."),
    p("In our fictional price list, one input token costs two points and one output token costs five. A response has 100 input tokens and 60 output tokens, of which 40 are hidden reasoning tokens. The bill is 200 plus 300 points, and the visible answer accounts for only twenty of the output tokens.", "Trong bảng giá giả lập, một token vào tốn hai điểm và một token ra tốn năm. Phản hồi có 100 token vào và 60 token ra, trong đó 40 token suy luận ẩn. Hoá đơn là 200 cộng 300 điểm, phần trả lời nhìn thấy chỉ chiếm hai mươi token đầu ra."),
    loi("A developer adds reasoning tokens to the reported output total because they look like an extra line item. In this example that inflates the bill by 200 points. Keep the breakdown for diagnosis and use the billing definition to decide which totals enter the formula.", "Có bạn cộng token suy luận vào tổng đầu ra vì thấy chúng hiện thành mục riêng. Trong ví dụ này cách đó làm hoá đơn tăng giả 200 điểm. Bạn giữ phần chia nhỏ để điều tra và dùng định nghĩa tính phí để quyết định tổng nào đi vào công thức."),
    h("Why yesterday’s number changes today", "Vì sao số hôm qua đổi vào hôm nay?"),
    p("A stream can stop before the final usage event arrives. Give the attempt a pending status and reserve an estimated amount until a report or reconciliation resolves it. Keep the estimate and the final charge distinct so a late correction replaces the provisional amount in the total.", "Luồng có thể ngắt trước khi sự kiện sử dụng cuối cùng về tới nơi. Bạn đánh dấu lần thử đang chờ và giữ trước khoản ước tính đến khi có báo cáo hoặc đối soát xong. Giữ riêng ước tính và phí cuối để khoản điều chỉnh đến muộn thay thế số tạm tính trong tổng."),
    p("When the daily total differs from the invoice, start with the billing window and timezone. Next check the pricing revision, cache discounts, failed attempts and any traffic that bypassed the gateway. A trace can help explain a charge, but a sampled trace store cannot provide a complete ledger.", "Khi tổng ngày lệch hoá đơn, bạn kiểm kỳ tính phí và múi giờ trước. Tiếp theo là phiên bản giá, giảm giá cache, lần thử lỗi và lưu lượng đi ngoài gateway. Trace giúp giải thích khoản phí nhưng kho trace lấy mẫu không thể cung cấp sổ đầy đủ."),
    h("A warning and a hard limit", "Cảnh báo và trần cứng"),
    p("The LLM Apps lesson below covers estimating a budget. In production, choose a daily boundary and alert the owner when settled spend plus outstanding reservations crosses a warning level. Give the alert enough context to identify the feature growing fastest and the amount still available.", "Bài LLM Apps bên dưới nói về ước tính ngân sách. Trên production, bạn chọn ranh giới ngày và cảnh báo người phụ trách khi chi đã chốt cộng khoản giữ trước vượt mức cảnh báo. Thông báo cần đủ dữ kiện để biết tính năng nào tăng nhanh nhất và còn bao nhiêu điểm dùng được."),
    p("Suppose the cap is 1,000 points and 700 have already been spent. Two workers both see room for a 200-point call. A shared atomic reservation, meaning that the check and update happen together, lets the first worker proceed and makes the second see only 100 points remaining.", "Giả sử trần là 1.000 điểm và đã chi 700. Hai tiến trình đều thấy đủ chỗ cho lượt gọi 200 điểm. Phép giữ trước nguyên tử dùng chung, tức kiểm và cập nhật cùng một thao tác, cho tiến trình đầu đi tiếp và khiến tiến trình thứ hai chỉ thấy còn 100 điểm."),
    p("A real hard cap needs an enforceable upper bound on the cost of an admitted call, including retries. If the provider cannot guarantee that bound, describe the control as a spending target and add a provider-side limit where available. On exhaustion, the assistant can still display the official booking page.", "Trần cứng thực sự cần giới hạn trên có thể thực thi cho chi phí lượt đã cho qua, kể cả thử lại. Nếu nhà cung cấp không đảm bảo được giới hạn ấy, bạn mô tả kiểm soát này là mục tiêu chi tiêu và thêm giới hạn phía nhà cung cấp khi có. Khi hết hạn mức, trợ lý vẫn có thể hiển thị trang đặt phòng chính thức."),
    h("Why a daily average can hide a runaway request", "Trung bình ngày có thể che một yêu cầu vượt tầm kiểm soát"),
    p("Suppose nine students each spend 100 points and the tenth spends 1,100 on a single conversation. The average is 200, so an engineer who looks only at that number might increase the budget for every user. Inspecting the ten individual totals would instead lead the engineer to one conversation that accounts for more than half the spend.", "Giả sử chín sinh viên mỗi người dùng 100 điểm còn người thứ mười dùng 1.100 trong một hội thoại duy nhất. Trung bình là 200 nên kỹ sư chỉ nhìn số đó có thể tăng ngân sách cho mọi người. Xem riêng mười tổng sẽ dẫn kỹ sư tới một hội thoại chiếm hơn nửa chi phí."),
    p("Open the request history for that conversation under the appropriate access policy. If each attempt has a small token count but the same tool appears repeatedly, check the stopping condition in the agent. If a single call dominates, inspect the size of the retrieved context and the output limit before touching the retry policy.", "Bạn mở lịch sử yêu cầu của hội thoại theo quyền truy cập phù hợp. Nếu mỗi lần thử dùng ít token nhưng cùng công cụ xuất hiện liên tục, hãy kiểm điều kiện dừng của agent. Nếu một lời gọi chiếm phần lớn chi phí, xem kích thước ngữ cảnh truy xuất và giới hạn đầu ra trước khi sửa chính sách thử lại."),
    p("After a fix, compare the cost per completed task alongside the share of requests that were refused. A lower bill achieved by refusing most questions would be easy to spot in that pair of measures.", "Sau khi sửa, bạn so chi phí mỗi tác vụ hoàn thành cùng tỷ lệ yêu cầu bị từ chối. Nếu hoá đơn giảm vì phần lớn câu hỏi bị từ chối, cặp chỉ số ấy sẽ giúp bạn nhận ra ngay."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Simulate three billable attempts in Python. User A makes request r1 for lookup with two attempts of 100 input and 60 output tokens, then 50 input and 10 output. User B makes request r2 for summary with 200 input and 20 output.", "Mô phỏng ba lần thử có tính phí bằng Python. Người A gửi r1 tra phòng với hai lượt lần lượt 100 token vào và 60 ra, rồi 50 vào và 10 ra. Người B gửi r2 tóm tắt với 200 vào và 20 ra."],
    ["Duplicate the first usage event to simulate redelivery. Use the attempt identifier to avoid double counting and print totals by feature, user and request using the fictional rates above.", "Lặp lại sự kiện sử dụng đầu để mô phỏng gửi lại. Dùng mã lần thử để tránh đếm hai lần và in tổng theo tính năng, người dùng và yêu cầu theo giá giả lập phía trên."],
    ["Set a daily cap of 1,500 points and a warning at 75 percent. Simulate two successive reservations for 200 points each. Explain how you would retain the same behavior if the calls arrived at the same instant.", "Đặt trần ngày 1.500 điểm và cảnh báo ở 75 phần trăm. Mô phỏng hai lượt giữ trước liên tiếp mỗi lượt 200 điểm. Giải thích cách giữ hành vi tương tự nếu hai lượt đến cùng lúc."],
  ],
  giai: [
    chay(`from collections import Counter

events = [
    ("a1", "lookup", "A", "r1", 100, 60),
    ("a2", "lookup", "A", "r1", 50, 10),
    ("b1", "summary", "B", "r2", 200, 20),
]
seen = set()
views = [Counter(), Counter(), Counter()]
for attempt, feature, user, request, incoming, outgoing in events + events[:1]:
    if attempt in seen:
        continue
    seen.add(attempt)
    charge = 2 * incoming + 5 * outgoing
    for view, key in zip(views, (feature, user, request)):
        view[key] += charge
for view in views:
    print(dict(view))
used = sum(views[0].values())
for amount in (200, 200):
    accepted = used + amount <= 1500
    if accepted:
        used += amount
    print(accepted, used, "warning" if used >= 1125 else "normal")`, `{'lookup': 650, 'summary': 500}
{'A': 650, 'B': 500}
{'r1': 650, 'r2': 500}
True 1350 warning
False 1350 warning`, 'python'),
    p("The seen set makes redelivery of an identical event harmless in this single process. Each new attempt contributes once to each view. A production ledger needs a durable uniqueness constraint and a correction mechanism for an event whose final amount changes.", "Tập seen giúp việc nhận lại cùng sự kiện không gây hại trong tiến trình đơn này. Mỗi lần thử mới đóng góp một lần cho mỗi góc nhìn. Sổ production cần ràng buộc duy nhất bền vững và cơ chế điều chỉnh khi số tiền cuối của sự kiện thay đổi."),
    p("The settled total is already above the warning level of 1,125 points. The first reservation leaves 150 points. The second is rejected because it would push the total to 1,550. In a shared store the quota check and reservation must commit together so that concurrent workers cannot both spend the same balance.", "Tổng đã chốt vốn đã vượt ngưỡng cảnh báo 1.125 điểm. Sau lần giữ trước đầu tiên còn 150 điểm. Lượt sau bị từ chối vì sẽ đẩy tổng lên 1.550. Trong kho dùng chung, phép kiểm hạn mức và giữ trước phải ghi cùng nhau để các tiến trình đồng thời không tiêu cùng số dư."),
  ],
  tuKiem: [
    [
      ["Why count attempts separately?", "Vì sao đếm riêng từng lần thử?"],
      ["A failed attempt may incur a charge. Counting only final answers can hide retry costs.", "Lượt lỗi có thể phát sinh phí. Chỉ đếm câu trả lời cuối có thể che chi phí thử lại."],
    ],
    [
      ["What should an unknown charge contribute?", "Khoản phí chưa biết nên tính thế nào?"],
      ["Track a provisional reservation and flag it for reconciliation. Treating it as zero understates exposure.", "Bạn giữ trước khoản tạm tính và đánh dấu để đối soát. Coi bằng không sẽ đánh giá thấp số có thể phải trả."],
    ],
    [
      ["Can you use visible text length to bill reasoning?", "Dùng độ dài văn bản thấy được để tính phí suy luận được không?"],
      ["The visible reply may omit internal tokens. Use the provider’s usage report and billing rules.", "Câu trả lời nhìn thấy có thể thiếu token nội bộ. Bạn dùng báo cáo sử dụng và quy tắc tính phí của nhà cung cấp."],
    ],
    [
      ["Why version the rate table?", "Vì sao đánh phiên bản bảng giá?"],
      ["A later price change should not rewrite historical spend. Each attempt needs the rate applicable when it ran.", "Giá đổi sau này không được viết lại chi phí cũ. Mỗi lượt cần giá áp dụng khi nó chạy."],
    ],
  ],
  phongVan: [
    [
      ["How would you explain rising spend after a price cut?", "Bạn giải thích chi tăng sau khi giảm giá thế nào?"],
      ["“I’d compare request volume, attempts per request and billed tokens per attempt by feature. That tells me whether the extra cost came from more users, more retries or a longer answer.”", "“Em so lượng yêu cầu, số lần thử mỗi yêu cầu và token tính phí mỗi lượt theo tính năng. Nhờ vậy em biết phí tăng do thêm người dùng, thử lại nhiều hay câu trả lời dài hơn.”"],
    ],
    [
      ["What happens when a quota check times out?", "Nếu phép kiểm hạn mức hết thời gian chờ thì sao?"],
      ["“I’d look up the reservation by its original identifier before retrying. If I can’t establish the remaining balance, I’d keep paid calls paused and offer a local answer.”", "“Em tra khoản giữ trước bằng mã ban đầu trước khi thử lại. Nếu chưa xác định được số dư, em tạm dừng lượt có phí và đưa phương án trả lời tại chỗ.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-9-6-cong-cu-quan-sat', ["9.6 — Choosing LLM observability tools: Langfuse, Phoenix, Helicone and the OpenTelemetry GenAI conventions", "9.6 — Chọn công cụ quan sát LLM: Langfuse, Phoenix, Helicone và quy ước OpenTelemetry cho GenAI"]),
  lien: [
    link('llm-apps', 'llm-6-2-uoc-luong-chi-phi', ["6.2 — Estimating and capping cost", "6.2 — Ước lượng và đặt trần chi phí"]),
    link('mlops-llmops', 'mlops-6-6-gateway', ["6.6 — LLM gateways: LiteLLM, routing, fallbacks, rate limits and semantic caching", "6.6 — Gateway LLM: LiteLLM, định tuyến, dự phòng, giới hạn tần suất và cache ngữ nghĩa"]),
  ],
});
