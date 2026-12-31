import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai71 = bai({
  lead: ["A LabFlow visitor asks “Can I cancel?” and the assistant confidently gives a deadline without asking which room they booked. The team has a budget for fine-tuning. Before spending it, you’ll find out whether the assistant lacks a fact, missed an instruction or needs practice following a repeated pattern.", "Khách LabFlow hỏi “Tôi huỷ được không?” và trợ lý tự tin đưa ra hạn huỷ mà chưa hỏi khách đặt phòng nào. Nhóm đã có ngân sách tinh chỉnh model. Trước khi dùng, bạn sẽ tìm xem trợ lý thiếu dữ kiện, bỏ sót chỉ dẫn hay cần tập thêm một cách xử lý lặp đi lặp lại."],
  noiDung: [
    h("What would a person need to answer?",
      "Người trực phòng cần biết gì để trả lời?"),
    p("Give the same question to a new member of staff. They would first look for a room and date, then open the current cancellation policy. If the room is missing, the right next action is to ask for it. That observation gives us a testable requirement before we touch any model settings.",
      "Đưa cùng câu hỏi cho một người mới vào trực phòng. Họ sẽ tìm phòng và ngày trước, rồi mở quy định huỷ hiện hành. Nếu thiếu phòng, bước tiếp theo đúng là hỏi khách. Quan sát này cho ta một yêu cầu kiểm được trước khi đụng tới thiết lập model."),
    p("A prompt is the instruction and context sent with a request. You can add a rule that tells the assistant to ask one clarifying question when the room is missing. Try that rule with examples where a room appears in the previous turn, since asking for information already supplied is another failure.",
      "Prompt gồm chỉ dẫn và ngữ cảnh gửi kèm lời gọi. Bạn có thể thêm quy tắc yêu cầu trợ lý hỏi lại một câu khi thiếu phòng. Hãy thử cả ví dụ khách đã nói tên phòng ở lượt trước vì hỏi lại thông tin đã có cũng là một lỗi."),
    p("If the room is known but the deadline changed yesterday, a better instruction cannot supply the missing fact. Retrieval-augmented generation (RAG) finds relevant material at request time and puts it in the input. A live booking status is better obtained from the booking service itself, where the latest change is recorded.",
      "Nếu đã biết phòng nhưng hạn huỷ vừa đổi hôm qua, chỉ dẫn hay hơn cũng không cung cấp được dữ kiện thiếu. Sinh câu trả lời có truy xuất (RAG) tìm tài liệu liên quan lúc có yêu cầu rồi đưa vào đầu vào. Trạng thái đặt phòng hiện tại nên lấy từ chính dịch vụ đặt phòng, nơi ghi nhận thay đổi mới nhất."),
    soDo("A[Wrong reply] --> B{Required fact present}; B -- no --> C[Fetch current fact]; B -- yes --> D{Clear instruction}; D -- no --> E[Revise prompt]; D -- yes --> F[Test repeated behaviour]",
      "A[Trả lời sai] --> B{Đã có dữ kiện cần thiết}; B -- chưa --> C[Lấy dữ kiện hiện hành]; B -- rồi --> D{Chỉ dẫn đã rõ}; D -- chưa --> E[Sửa prompt]; D -- rồi --> F[Kiểm hành vi lặp lại]"),
    h("When examples belong in training",
      "Khi nào nên đưa ví dụ vào huấn luyện?"),
    p("Suppose the assistant keeps asking for the date even after LabFlow has supplied it. Fine-tuning continues training from the existing model on examples of the desired behaviour. The learned parameters change, so the assistant can practise asking for just the missing field. If a single instruction already fixes the problem, that extra training and review may be unnecessary.",
      "Giả sử trợ lý cứ hỏi ngày dù LabFlow đã cung cấp. Khi tinh chỉnh (fine-tuning), bạn cho model hiện có học tiếp bằng những ví dụ thể hiện cách trả lời mong muốn. Các tham số thay đổi để trợ lý tập hỏi đúng trường còn thiếu. Nếu chỉ cần sửa một câu chỉ dẫn là hết lỗi, nhóm có thể khỏi mất công huấn luyện và duyệt lại."),
    p("Imagine the prompt already contains five examples and still fails whenever a visitor mixes Vietnamese with a room code. Collect corrected conversations of that kind and test whether the pattern persists across different rooms. If the failure is frequent enough to justify a recurring training and review process, a small pilot becomes reasonable.",
      "Giả sử prompt đã có năm ví dụ mà vẫn hay sai khi khách viết tiếng Việt xen mã phòng. Thu thập các hội thoại kiểu đó đã được sửa rồi kiểm tra xem lỗi có lặp lại với nhiều phòng khác nhau không. Nếu lỗi đủ thường xuyên để đáng duy trì huấn luyện và duyệt lại, bạn có lý do thử một đợt nhỏ."),
    p("Training on a deadline can make the model repeat it long after the policy changes. Keep the date in the retrieved document and teach the model to use the supplied date. Include a case where the document is missing, so the desired behaviour includes asking for help when the evidence runs out.",
      "Huấn luyện bằng một hạn huỷ cụ thể có thể khiến model nhắc lại hạn ấy rất lâu sau khi quy định đã đổi. Giữ ngày trong tài liệu truy xuất và dạy model dùng ngày được cung cấp. Thêm trường hợp thiếu tài liệu để hành vi mong muốn bao gồm cả việc nhờ người hỗ trợ khi hết căn cứ."),
    bang([["Observed failure", "Lỗi quan sát"], ["Smallest experiment", "Thử nghiệm nhỏ nhất"], ["Evidence to collect", "Bằng chứng cần thu"]],
      [["Room omitted", "Thiếu phòng"], ["Add one instruction", "Thêm một chỉ dẫn"], ["Correct clarification", "Hỏi lại đúng"]],
      [["Policy changed", "Đổi quy định"], ["Supply current document", "Cấp tài liệu mới"], ["Correct deadline", "Đúng hạn huỷ"]],
      [["Repeated format error", "Lặp lỗi định dạng"], ["Train on corrected examples", "Huấn luyện bằng ví dụ đã sửa"], ["Valid replies on new cases", "Phản hồi hợp lệ ở câu mới"]]),
    p("The prompt lesson in LLM Apps covers how to write instructions, and the RAG course covers retrieving the right material. Here we keep those two components fixed during the training comparison. Otherwise a better document might make a new model look more capable than it really is.",
      "Khoá LLM Apps hướng dẫn viết chỉ dẫn, khoá RAG hướng dẫn tìm đúng tài liệu. Ở đây ta giữ hai thành phần ấy cố định khi so kết quả huấn luyện. Nếu không, tài liệu tốt hơn có thể khiến model mới trông giỏi hơn thực tế."),
    h("Separate errors before counting them",
      "Tách lỗi trước khi đếm"),
    p("The following five cases are invented for LabFlow. The expected and observed labels describe the next action, with a separate label for an answer based on an outdated fact. A reviewer assigns them after reading the conversation and the policy that was in effect at the time.",
      "Năm trường hợp sau được đặt ra cho LabFlow. Nhãn mong đợi và nhãn quan sát mô tả hành động tiếp theo, có nhãn riêng cho câu trả lời dựa trên dữ kiện cũ. Người duyệt gán nhãn sau khi đọc hội thoại và quy định có hiệu lực lúc đó."),
    chay(`cases = [
    ("missing room", "ask", "answer"),
    ("new deadline", "answer", "old fact"),
    ("uncertain date", "ask", "answer"),
    ("known room", "answer", "answer"),
    ("private booking", "refuse", "refuse"),
]
for name, expected, actual in cases:
    print(name, "ok" if expected == actual else "review")
print("correct", sum(x == y for _, x, y in cases), len(cases))`, `missing room review
new deadline review
uncertain date review
known room ok
private booking ok
correct 2 5`, 'python'),
    p("In the first row the reviewer expected a question and the assistant gave an answer. The loop compares those two labels, and the sum counts matches because Python treats true as one. Only two of the five cases pass. Before deciding to train, notice that just two failures involve a missed clarification, while the third concerns an outdated fact.",
      "Ở dòng đầu, người duyệt mong trợ lý hỏi lại nhưng nó đã trả lời ngay. Vòng lặp so hai nhãn ấy, còn phép cộng đếm số lần trùng vì Python tính giá trị đúng là một. Chỉ hai trong năm trường hợp đạt. Trước khi quyết định huấn luyện, bạn để ý chỉ hai lỗi do quên hỏi lại, lỗi thứ ba do dùng dữ kiện cũ."),
    p("Take the outdated answer and replay it with the current policy inserted. If the answer becomes correct, inspect the document retrieval path. If the correct policy was present all along, look at whether an older passage appeared beside it. That can explain why the assistant chose the wrong date even with a good instruction.",
      "Lấy câu trả lời lỗi thời rồi phát lại với quy định hiện hành được chèn vào. Nếu câu trả lời đúng, kiểm tra đường tìm tài liệu. Nếu quy định đúng đã có từ đầu, xem có đoạn cũ nào xuất hiện bên cạnh không. Điều đó có thể giải thích vì sao trợ lý chọn nhầm ngày dù chỉ dẫn tốt."),
    p("The same replay helps distinguish a wording problem from a model limitation. Try a prompt containing a single worked example of the missing-room case. Then change the room name, switch the language and place the question after an unrelated turn. If the fix only works on the original wording, the team has learned something about the limits of that particular prompt.",
      "Cách phát lại cũng giúp phân biệt vấn đề diễn đạt với giới hạn của model. Thử prompt có một ví dụ giải sẵn cho trường hợp thiếu phòng. Sau đó đổi tên phòng, đổi ngôn ngữ rồi đặt câu hỏi sau một lượt không liên quan. Nếu chỉ sửa được đúng câu ban đầu, nhóm đã biết giới hạn của prompt ấy."),
    h("The cost of a corrected example",
      "Một ví dụ đã sửa tốn bao nhiêu?"),
    p("A training job has a visible GPU cost. The time staff spend selecting conversations, removing personal details, writing better replies and resolving disagreements can be much larger. A single person may label a missing room correctly, yet two reviewers might disagree about whether the earlier conversation already identified it.",
      "Lượt huấn luyện có khoản tiền GPU dễ thấy. Thời gian nhân viên chọn hội thoại, gỡ thông tin cá nhân, viết câu trả lời tốt hơn và xử lý bất đồng có thể tốn nhiều hơn. Một người dễ nhận ra câu thiếu tên phòng nhưng hai người duyệt có thể bất đồng về việc hội thoại trước đã xác định phòng chưa."),
    p("Start with a small sample and time the entire review process. Record how many examples survive the checks, since the cost of a rejected conversation still belongs in the budget. Keep a separate set of unseen questions to check whether improvements carry over to new visitors.",
      "Bắt đầu với mẫu nhỏ và đo thời gian cả quy trình duyệt. Ghi số ví dụ qua được kiểm tra vì chi phí cho hội thoại bị loại vẫn thuộc ngân sách. Giữ riêng tập câu hỏi chưa từng dùng để xem tiến bộ có áp dụng được cho khách mới không."),
    p("There is another cost when a model changes. Every consumer that expects the old response shape needs a compatibility check. If the assistant previously sent a room identifier and now sends a friendly sentence instead, a downstream booking form may stop working even though a human reviewer prefers the new wording.",
      "Còn một chi phí khi model đổi. Mỗi nơi đang nhận câu trả lời theo cấu trúc cũ đều cần kiểm tra tương thích. Nếu trợ lý từng gửi mã phòng mà giờ lại gửi câu thân thiện, biểu mẫu đặt phòng phía sau có thể ngừng chạy dù người duyệt thích cách diễn đạt mới hơn."),
    loi("A team trains on every complaint because complaints look like a ready-made dataset. Many contain the assistant’s original mistake and no corrected answer. Training on those replies can reinforce the behaviour that triggered the complaint.",
      "Nhóm huấn luyện trên mọi lời phàn nàn vì thấy đó là bộ dữ liệu có sẵn. Nhiều lời phàn nàn chứa lỗi ban đầu của trợ lý mà chẳng có câu trả lời đã sửa. Học từ các câu ấy có thể củng cố chính hành vi khiến khách phàn nàn."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Estimate the cost of preparing 200, 600 and 1,200 synthetic examples. Each takes four minutes to edit and two to review at twelve accounting units per hour. Add 36 units for training and 24 for evaluation.", "Ước tính chi phí chuẩn bị 200, 600 và 1.200 ví dụ giả lập. Mỗi ví dụ cần bốn phút sửa và hai phút duyệt với giá mười hai đơn vị mỗi giờ. Cộng 36 đơn vị huấn luyện và 24 đơn vị đánh giá."],
    ["Assume a shorter prompt saves 0.03 units per successful call after tuning. Compute how many successful calls recover each investment if all other costs stay fixed.", "Giả sử prompt ngắn hơn giúp tiết kiệm 0,03 đơn vị mỗi lượt thành công sau tinh chỉnh. Tính số lượt thành công cần để thu hồi từng khoản nếu các chi phí khác giữ nguyên."],
    ["Write a decision for the case where only 10,000 eligible calls are expected before the policy workflow changes again.", "Viết quyết định cho trường hợp chỉ dự kiến có 10.000 lượt đủ điều kiện trước khi quy trình xử lý quy định lại đổi."],
  ],
  giai: [
    chay(`from decimal import Decimal as D

for examples in (200, 600, 1200):
    hours = D(examples * (4 + 2)) / 60
    data = hours * 12
    total = data + 36 + 24
    print(examples, hours, data, total, int(total / D("0.03")))`, `200 20 240 300 10000
600 60 720 780 26000
1200 120 1440 1500 50000`, 'python'),
    p("For each sample size the script adds four minutes of editing and two minutes of review per example, then converts that time to hours. It prices those hours at twelve units and adds the training and evaluation bills. Dividing that total by the savings per call gives the last column. Here the results are whole numbers, but a fractional call count would need rounding up.",
      "Với từng cỡ mẫu, script cộng bốn phút sửa và hai phút duyệt mỗi ví dụ rồi đổi sang giờ. Nó tính mỗi giờ mười hai đơn vị rồi cộng tiền huấn luyện và đánh giá. Chia tổng ấy cho khoản tiết kiệm mỗi lượt sẽ ra cột cuối. Ở đây kết quả đều nguyên, nếu có phần lẻ thì bạn phải làm tròn lên."),
    p("Even the smallest plan needs 10,000 successful calls to break even. That leaves no margin for rejected examples, additional training or a smaller saving. I would first revise the clarification rule and measure the effect, then reconsider training if the same error survives across policy changes.",
      "Ngay cả phương án nhỏ nhất cũng cần 10.000 lượt thành công để hoà vốn. Vậy là không còn dư cho ví dụ bị loại, huấn luyện thêm hay khoản tiết kiệm thấp hơn. Tôi sẽ sửa quy tắc hỏi lại trước rồi đo tác động, sau đó cân nhắc huấn luyện nếu lỗi vẫn lặp qua các lần đổi quy định."),
  ],
  tuKiem: [
    [["What belongs in retrieval?", "Thông tin nào nên lấy qua truy xuất?"], ["Use it for current facts such as the cancellation policy. A document can be updated independently of the model weights.", "Dùng truy xuất cho dữ kiện hiện hành như quy định huỷ. Tài liệu có thể cập nhật độc lập với trọng số model."]],
    [["What makes a clarification example useful?", "Ví dụ hỏi lại có ích khi nào?"], ["It shows what information was available and which field was missing. That lets the model learn when to ask and when to proceed.", "Ví dụ cho thấy đã có thông tin nào và còn thiếu trường nào. Nhờ đó model học được lúc cần hỏi và lúc có thể tiếp tục."]],
    [["Why freeze the prompt for a comparison?", "Vì sao giữ cố định prompt lúc so sánh?"], ["Changing both the model and the instruction makes the cause of an improvement unclear. A controlled comparison isolates the effect of training.", "Đổi cả model lẫn chỉ dẫn khiến khó biết tiến bộ đến từ đâu. Phép so có kiểm soát giúp tách tác động của huấn luyện."]],
    [["Can a shorter prompt justify training by itself?", "Chỉ riêng prompt ngắn hơn có đủ lý do để huấn luyện?"], ["It can save money at sufficient volume. The shorter version still needs to preserve quality and recover the full preparation cost.", "Nó có thể tiết kiệm tiền khi lượng gọi đủ lớn. Bản ngắn vẫn phải giữ chất lượng và bù đủ chi phí chuẩn bị."]],
  ],
  phongVan: [
    [["When would you fine-tune a booking assistant?", "Khi nào bạn tinh chỉnh trợ lý đặt phòng?"], ["“I’d start with the repeated failure we can label reliably. If a clear instruction and current documents still leave the assistant guessing missing fields, I’d run a small pilot and compare it on new conversations.”", "“Em bắt đầu từ lỗi lặp lại mà nhóm gán nhãn nhất quán được. Nếu chỉ dẫn rõ và tài liệu mới vẫn khiến trợ lý đoán trường thiếu, em sẽ thử huấn luyện nhỏ rồi so trên hội thoại mới.”"]],
    [["How would you explain the budget to a manager?", "Bạn giải thích ngân sách cho quản lý thế nào?"], ["“I’d show the time needed to produce one approved example and multiply by the number we actually need. Then I’d compare that cost with the expected savings before the next workflow change.”", "“Em sẽ đưa thời gian cần để có một ví dụ được duyệt rồi nhân với số ví dụ thực sự cần. Sau đó em so khoản đó với mức tiết kiệm dự kiến trước lần đổi quy trình tiếp theo.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-7-2-du-lieu-sft", "7.2 — Building SFT datasets: collection, cleaning, deduplication, PII removal", "7.2 — Dựng bộ dữ liệu SFT: thu thập, làm sạch, khử trùng lặp, gỡ dữ liệu cá nhân"),
  lien: [
    link("llm-apps", "llm-2-1-system-prompt", "2.1 — Writing an effective system prompt", "2.1 — Viết system prompt hiệu quả"),
    link("rag-vector-search", "rag-0-8-bat-dau-tai-day", "Start here (1/2) — What RAG is, and why \"just paste it in the prompt\" stops working", "Bắt đầu tại đây (1/2) — RAG là gì, và vì sao \"dán thẳng vào prompt\" hết tác dụng"),
  ],
});
