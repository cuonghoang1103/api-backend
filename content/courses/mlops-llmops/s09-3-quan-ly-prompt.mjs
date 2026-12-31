import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai93 = bai({
  lead: ["A reviewer asks the LabFlow assistant to answer in one sentence. The new prompt saves space on a phone, but now a closed room sometimes appears as available. You’ll make a change like this reviewable, catch the lost condition in continuous integration and give the release owner a way to undo it quickly.", "Người duyệt đề nghị trợ lý LabFlow trả lời gọn trong một câu. Prompt mới giúp tiết kiệm chỗ trên điện thoại, nhưng đôi khi phòng đã đóng lại hiện thành phòng trống. Bạn sẽ đưa thay đổi này vào quy trình duyệt, bắt điều kiện bị mất khi tích hợp liên tục và giúp người phụ trách phát hành quay lui nhanh."],
  noiDung: [
    h("What did we actually send?", "Ta đã gửi những gì?"),
    p("A prompt usually begins as a template, with places for the room, the date and the evidence retrieved for that question. At runtime the application fills those places and adds the instructions that define the assistant’s job. A single missing field can change the decision even when every word of the instruction stays the same.", "Prompt thường bắt đầu bằng một mẫu có chỗ điền phòng, ngày và bằng chứng tìm được cho câu hỏi. Khi chạy, ứng dụng điền các chỗ đó rồi thêm chỉ dẫn xác định công việc của trợ lý. Thiếu một trường cũng có thể làm đổi quyết định dù từng chữ trong phần chỉ dẫn vẫn giữ nguyên."),
    p("A <strong>prompt registry</strong> is a place to look up the exact template a release used. Store the text and its required inputs under an immutable version, then record the review, the evaluation set and the compatible model configuration. A friendly label such as approved can move to another version after review.", "<strong>Kho prompt</strong> (prompt registry) là nơi tra đúng mẫu mà một bản phát hành đã dùng. Bạn lưu văn bản và các đầu vào bắt buộc dưới một phiên bản bất biến, rồi ghi thông tin duyệt, tập đánh giá và cấu hình model tương thích. Nhãn dễ nhớ như approved có thể chuyển sang bản khác sau khi duyệt."),
    bang(
      [["Entry", "Mục"],["Example", "Ví dụ"],["Why keep it", "Lý do giữ"]],
      [["Template", "Mẫu"],["availability v3", "availability v3"],["Resolve the exact text", "Tra đúng văn bản"]],
      [["Inputs", "Đầu vào"],["room and status", "room và status"],["Reject incomplete calls", "Từ chối lời gọi thiếu dữ liệu"]],
      [["Review", "Duyệt"],["Change request 18", "Yêu cầu thay đổi 18"],["Find the reason for the edit", "Tìm lý do sửa"]],
      [["Evaluation", "Đánh giá"],["slots v5", "slots v5"],["Repeat the comparison", "Lặp phép so sánh"]],
      [["Release", "Phát hành"],["assistant v8", "assistant v8"],["Recover the model and tools", "Tra lại model và công cụ"]],
    ),
    p("A small team can begin with reviewed files in Git and a release manifest that names the commit. When several services need to fetch prompts independently, a registry can publish approved versions to each of them. In both setups the application records the resolved version on the request, even if the lookup started with a label.", "Đội nhỏ có thể bắt đầu bằng tệp được duyệt trong Git và bản kê phát hành ghi mã commit. Khi nhiều dịch vụ cần lấy prompt độc lập, kho prompt có thể phân phối phiên bản đã duyệt đến từng nơi. Dù dùng cách nào, ứng dụng vẫn ghi phiên bản đã phân giải trên yêu cầu, kể cả khi tra bằng nhãn."),
    soDo("R[Review change] --> C[Check fixtures] --> P[Publish version] --> F[Enable for a group] --> M[Watch outcomes]", "R[Duyệt thay đổi] --> C[Kiểm ca mẫu] --> P[Công bố phiên bản] --> F[Bật cho một nhóm] --> M[Theo dõi kết quả]"),
    h("A test that can fail for the right reason", "Phép kiểm báo lỗi đúng nguyên nhân"),
    p("A regression is a behavior that used to work and now fails. The team takes a confirmed closure case from the previous lesson, replaces the original details with fictional ones and freezes the evidence. Both versions must see the same room state so that the comparison tells us something about the prompt change.", "Hồi quy (regression) là hành vi từng chạy đúng mà giờ lại hỏng. Đội lấy ca đóng phòng đã xác nhận từ bài trước, thay chi tiết gốc bằng dữ liệu giả lập và cố định bằng chứng. Hai bản phải thấy cùng trạng thái phòng để phép so sánh cho biết điều gì đó về thay đổi prompt."),
    p("Start with deterministic checks on the rendered template. Can you detect a missing variable, an empty instruction or a slot filled from the wrong field? These tests run without contacting a model, so every proposed edit can get quick feedback even when the provider is unavailable.", "Bạn bắt đầu bằng phép kiểm tất định trên mẫu đã điền. Liệu có phát hiện được biến bị thiếu, chỉ dẫn rỗng hay chỗ trống được điền từ trường sai không? Phép kiểm này chạy không cần gọi model nên mọi đề xuất sửa đều nhận được phản hồi nhanh ngay cả khi nhà cung cấp ngừng hoạt động."),
    p("Next, run a behavioral suite against the pinned model in an approved environment. Test the decision and its supporting evidence, allowing several valid phrasings. For a rule such as never claiming availability during a closure, a single verified violation can block the release even if the average score improves.", "Tiếp theo, bạn chạy bộ kiểm hành vi với model đã ghim trong môi trường được phép. Hãy kiểm quyết định và bằng chứng đi kèm, chấp nhận nhiều cách diễn đạt đúng. Với quy tắc như tuyệt đối không báo trống khi phòng đóng, chỉ một vi phạm đã xác minh cũng đủ chặn bản phát hành dù điểm trung bình tăng."),
    p("When someone proposes a new template, GitHub Actions can run the local fixtures on the <code>pull_request</code> event. The job checks out the candidate, installs the locked environment and runs the tests. Make that result a required check so the shorter prompt cannot reach students while the closure case is failing.", "Khi có người đề xuất mẫu mới, GitHub Actions có thể chạy ca mẫu cục bộ theo sự kiện <code>pull_request</code>. Job lấy mã ứng viên, dựng môi trường đã khoá phiên bản rồi chạy kiểm. Bạn đặt kết quả thành điều kiện bắt buộc để prompt ngắn hơn chưa tới tay sinh viên khi ca đóng phòng còn trượt."),
    p("It is tempting to use <code>pull_request_target</code> when the test needs a provider credential. That event runs in the base repository context and can have write access and access to secrets. Never check out and run an outsider’s code there. Keep the local check credential-free and run provider tests separately on reviewed code.", "Khi phép kiểm cần thông tin xác thực nhà cung cấp, bạn dễ nghĩ tới <code>pull_request_target</code>. Sự kiện này chạy trong ngữ cảnh kho gốc, có thể có quyền ghi và đọc secrets. Đừng tải rồi chạy mã của người ngoài ở đó. Bạn để phép kiểm cục bộ chạy không cần thông tin xác thực, còn phép thử với nhà cung cấp thì chạy riêng trên mã đã duyệt."),
    p("The workflow description is for reading only and has not been run. For the mechanics of events see GitHub Actions below, and for writing the instructions themselves see LLM Apps. Here the reviewer needs the previous and candidate decisions side by side along with the version of the test set.", "Phần mô tả workflow chỉ để đọc hiểu, chưa chạy. Bạn có thể xem cách kích hoạt ở bài GitHub Actions bên dưới và cách viết chỉ dẫn ở LLM Apps. Ở đây người duyệt cần thấy quyết định cũ và mới cạnh nhau cùng phiên bản tập kiểm."),
    p("Suppose you only need to correct a typo in the room label. A reviewed Git file is enough when the application and prompt ship together. The registry becomes useful when two services release on different days and you need to know which one has actually picked up the change.", "Giả sử bạn chỉ sửa lỗi chính tả ở tên phòng. Tệp Git đã duyệt là đủ khi ứng dụng và prompt phát hành cùng nhau. Kho prompt hữu ích khi hai dịch vụ phát hành khác ngày và bạn cần biết bên nào thực sự đã nhận thay đổi."),
    h("Who gets the shorter answer?", "Ai nhận câu trả lời ngắn hơn?"),
    p("A feature flag is a runtime switch that lets the service choose between approved versions. Assign a small group consistently by conversation, and hold the choice through all tool calls and retries. A student who asks a follow-up should not suddenly encounter a different rule halfway through the same conversation.", "Cờ tính năng (feature flag) là công tắc lúc chạy giúp dịch vụ chọn giữa các phiên bản đã duyệt. Bạn gán một nhóm nhỏ ổn định theo hội thoại rồi giữ lựa chọn qua mọi lần gọi công cụ và thử lại. Người hỏi tiếp sẽ không đột ngột gặp quy tắc khác giữa cùng cuộc trò chuyện."),
    p("Keep the previous version available and measure the share of requests actually using each version. If the flag is turned off and the old version still receives only half the traffic, inspect caches and long-running conversations. Decide beforehand whether an emergency switch must also interrupt existing sessions.", "Bạn giữ bản trước sẵn sàng và đo tỷ lệ yêu cầu thực dùng từng bản. Nếu đã tắt cờ mà bản cũ vẫn chỉ nhận nửa lưu lượng, hãy kiểm cache và các hội thoại kéo dài. Cần quyết định trước liệu công tắc khẩn cấp có phải ngắt cả phiên đang chạy hay không."),
    loi("A reviewer sees a green test suite and assumes the new instructions were exercised. The test runner fetched the production label, so both sides used the same template. Print the resolved versions and verify they differ before accepting the comparison.", "Người duyệt thấy bộ kiểm xanh nên nghĩ đã thử chỉ dẫn mới. Máy chạy kiểm lấy nhãn production nên cả hai bên dùng cùng mẫu. Bạn in phiên bản đã phân giải và xác nhận chúng khác nhau trước khi chấp nhận phép so sánh."),
    h("A review that catches a change outside the text", "Buổi duyệt phát hiện thay đổi ngoài văn bản"),
    p("Imagine a second developer changes the application to fill the status field from the first available search result. The template and its version stay the same, and a test that supplies a ready-made status still passes. Now a search for room B can return a result for room A first, giving the assistant a perfectly formatted answer about the wrong room.", "Bạn hình dung một người khác sửa ứng dụng để lấy trạng thái từ kết quả tìm kiếm đầu tiên. Mẫu cùng phiên bản giữ nguyên và phép kiểm cấp sẵn trạng thái vẫn đạt. Giờ khi tìm phòng B, kết quả về phòng A có thể đứng đầu, khiến trợ lý trả lời đúng định dạng nhưng sai phòng."),
    p("Add a fixture at the boundary where the application receives search results. Supply two results in the wrong order and verify that the selected evidence belongs to the requested room and time. Record the version of the selection logic in the release manifest so that a later investigation can recover this part of the behavior too.", "Bạn thêm ca mẫu ở ranh giới nhận kết quả tìm kiếm. Cấp hai kết quả theo thứ tự ngược rồi kiểm bằng chứng được chọn có thuộc đúng phòng và giờ yêu cầu không. Ghi phiên bản logic chọn vào bản kê để khi điều tra sau này có thể dựng lại cả phần hành vi đó."),
    p("When a test fails intermittently, keep the individual outcomes from repeated runs and inspect the failing examples. A retry that replaces a failure with a pass erases the very evidence the reviewer needs. For a critical rule, send an ambiguous verdict for human review and keep the release pending until somebody resolves it.", "Khi phép kiểm lúc đạt lúc hỏng, bạn giữ kết quả từng lần chạy và xem lại ví dụ lỗi. Việc thử lại rồi lấy kết quả đạt đè lên lỗi sẽ xoá đúng bằng chứng người duyệt cần. Với quy tắc quan trọng, hãy chuyển kết quả mơ hồ cho người duyệt và giữ bản phát hành chờ tới khi có kết luận."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Build a tiny registry in Python. Version 1 contains the room and status, version 2 contains only the room, and version 3 restores both fields with a shorter layout. Use Python format strings and a fictional room B.", "Dựng kho nhỏ bằng Python. Bản 1 chứa phòng và trạng thái, bản 2 chỉ có phòng, bản 3 khôi phục cả hai trường với bố cục gọn hơn. Dùng chuỗi định dạng Python và phòng B giả lập."],
    ["Use three fixtures with statuses free, closed and unknown. Simulate a model that returns the last word if it recognizes a status and otherwise guesses free. Record each mismatch along with the version that produced it.", "Dùng ba ca mẫu với trạng thái free, closed và unknown. Mô phỏng model trả từ cuối nếu nhận ra trạng thái, nếu không thì đoán free. Ghi từng lần sai kèm phiên bản tạo ra kết quả đó."],
    ["Make a candidate eligible only when it passes every case. Select it for a trial group while keeping version 1 for everyone else. Turn the switch off and check the actual version used in both groups.", "Chỉ cho ứng viên đủ điều kiện khi qua mọi ca. Chọn bản đó cho nhóm thử và giữ bản 1 cho những người khác. Tắt công tắc rồi kiểm phiên bản thực dùng ở cả hai nhóm."],
  ],
  giai: [
    chay(`registry = {
    1: "Room {room} has status {status}",
    2: "Room {room}",
    3: "{room} {status}",
}
cases = ("free", "closed", "unknown")

def decide(version, status):
    text = registry[version].format(room="B", status=status)
    last = text.split()[-1]
    return last if last in cases else "free"

passed = set()
for version in registry:
    misses = [s for s in cases if decide(version, s) != s]
    print(version, misses)
    if not misses:
        passed.add(version)

for enabled in (True, False):
    for group in ("trial", "regular"):
        use_new = enabled and group == "trial" and 3 in passed
        print(enabled, group, 3 if use_new else 1)`, `1 []
2 ['closed', 'unknown']
3 []
True trial 3
True regular 1
False trial 1
False regular 1`, 'python'),
    p("Read the three templates from top to bottom. Version 2 drops the status field, while version 3 puts it back after the room name. The function fills the chosen template and looks at the last word. For version 2 that word is B, so our simulated model guesses free.", "Bạn đọc ba mẫu từ trên xuống. Bản 2 bỏ trường trạng thái, bản 3 đặt nó trở lại sau tên phòng. Hàm điền mẫu được chọn rồi nhìn từ cuối. Với bản 2, từ đó là B nên model giả lập đoán phòng trống."),
    p("The first loop records every mismatch and adds only versions with an empty failure list to the passing set. Testing just free rooms would have let version 2 through. In the last loop, version 3 reaches the trial group only while the flag is on and the version has passed. Everyone else gets version 1.", "Vòng đầu ghi mọi lần trả sai và chỉ đưa bản có danh sách lỗi rỗng vào tập đạt. Nếu chỉ thử phòng trống thì bản 2 đã lọt qua. Ở vòng cuối, bản 3 chỉ tới nhóm thử khi cờ bật và bản đó đã đạt. Những người còn lại dùng bản 1."),
  ],
  tuKiem: [
    [
      ["Why store the required input names?", "Vì sao lưu tên các đầu vào bắt buộc?"],
      ["The caller can detect a missing field before rendering. This makes incompatible application changes visible early.", "Bên gọi có thể phát hiện trường thiếu trước khi điền mẫu. Nhờ đó thay đổi ứng dụng không tương thích lộ ra sớm."],
    ],
    [
      ["Can an approved label identify yesterday’s prompt?", "Nhãn approved có xác định được prompt hôm qua?"],
      ["Only if you retained the history of label changes. A resolved version on the request gives a direct reference.", "Chỉ khi bạn giữ lịch sử đổi nhãn. Phiên bản đã phân giải trên yêu cầu cho phép tra trực tiếp."],
    ],
    [
      ["Why test unknown availability?", "Vì sao kiểm trạng thái chưa biết?"],
      ["An empty lookup can tempt the assistant to guess. The fixture verifies that uncertainty survives into the answer.", "Kết quả tra cứu rỗng có thể khiến trợ lý đoán bừa. Ca mẫu kiểm xem sự bất định có được giữ đến câu trả lời không."],
    ],
    [
      ["Does a passing local suite prove model quality?", "Bộ kiểm cục bộ đạt có chứng minh chất lượng model?"],
      ["It verifies the local behavior under its fixture assumptions. Real generation requires a separate behavioral evaluation.", "Nó xác nhận hành vi cục bộ theo giả định của ca mẫu. Việc sinh câu trả lời thật cần phép đánh giá hành vi riêng."],
    ],
  ],
  phongVan: [
    [
      ["How would you review a one-word edit?", "Bạn duyệt thay đổi một chữ ra sao?"],
      ["“I’d ask which behavior should change, then compare both versions on the same cases. I’d pay particular attention to negations and missing evidence because a tiny edit can reverse a decision.”", "“Em hỏi hành vi nào cần đổi rồi so hai bản trên cùng ca. Em chú ý phủ định và tình huống thiếu bằng chứng vì sửa rất ít cũng có thể đảo quyết định.”"],
    ],
    [
      ["How do you roll back a prompt without a new build?", "Bạn quay lui prompt mà không dựng lại ứng dụng thế nào?"],
      ["“I’d keep the previous approved version loaded and change the flag. Then I’d inspect traces from new requests to confirm the switch reached every instance.”", "“Em giữ sẵn bản đã duyệt trước đó và đổi cờ. Sau đó em xem trace của yêu cầu mới để xác nhận mọi bản chạy đều nhận thay đổi.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-9-4-doi-model', ["9.4 — Swapping models safely: when the provider changes or deprecates a model", "9.4 — Đổi model an toàn: khi nhà cung cấp thay đổi hoặc ngừng một model"]),
  lien: [
    link('llm-apps', 'llm-2-1-system-prompt', ["2.1 — Writing an effective system prompt", "2.1 — Viết system prompt hiệu quả"]),
    link('github-actions', 'ga-1-2-kich-hoat', ["1.2 — What starts a run", "1.2 — Cái gì KHỞI ĐỘNG một lần chạy"]),
    link('ai-agents', 'agt-7-2-xay-bo-eval', ["7.2 — Building a task-based eval set", "7.2 — Xây bộ eval theo tác vụ"]),
  ],
});
