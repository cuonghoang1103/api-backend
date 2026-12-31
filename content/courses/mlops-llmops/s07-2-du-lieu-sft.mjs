import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai72 = bai({
  lead: ["The LabFlow team has hundreds of conversations about missing room names. One contains a visitor’s address and another is a copy of a question already in the evaluation set. You’ll prepare a small supervised training file and decide which apparent duplicates are actually different lessons for the assistant.", "Nhóm LabFlow có hàng trăm hội thoại về việc thiếu tên phòng. Một đoạn chứa địa chỉ liên hệ của khách, đoạn khác lại sao chép câu đã có trong tập đánh giá. Bạn sẽ chuẩn bị tệp huấn luyện có giám sát nhỏ và phân biệt bản trùng thật với những câu trông giống nhau nhưng dạy trợ lý hai việc khác nhau."],
  noiDung: [
    h("What makes a conversation a training example?",
      "Khi nào hội thoại trở thành ví dụ huấn luyện?"),
    p("Supervised fine-tuning (SFT) gives the model an input and an approved response to learn from. A complaint gives you a place to look for a problem. To turn it into an example, recover the context that was available at the time and have a reviewer write the reply the assistant should have given.",
      "Tinh chỉnh có giám sát (SFT) đưa cho model đầu vào và câu trả lời đã duyệt để học. Lời phàn nàn chỉ cho bạn nơi cần tìm lỗi. Để biến nó thành ví dụ, khôi phục ngữ cảnh có vào lúc đó rồi nhờ người duyệt viết câu trợ lý lẽ ra nên trả lời."),
    p("Suppose the visitor says “Tomorrow morning” after the assistant asked for a date. If the earlier message already names room R1, the next question should ask for a time. Removing that message during cleaning could turn a good response into a confusing one. Keep the turns needed to explain the target reply.",
      "Giả sử khách nói “Sáng mai” sau khi trợ lý hỏi ngày. Nếu tin trước đã nêu phòng R1 thì câu tiếp theo nên hỏi giờ. Xoá tin đó khi làm sạch có thể khiến người đọc thắc mắc sao trợ lý chẳng hỏi phòng nào. Bạn giữ đủ các lượt để người duyệt hiểu vì sao câu đích chỉ hỏi giờ."),
    h("Reserve the evaluation set first",
      "Dành riêng tập đánh giá ngay từ đầu"),
    p("Before editing, selecting examples for training or inspecting their answers, assign each conversation group to a split. A split is the portion reserved for one purpose. Use a stable group identifier that keeps all turns and known copies together, and record the assignment in a separate manifest, a file that lists what belongs where.",
      "Trước khi sửa, chọn ví dụ huấn luyện hay xem đáp án, hãy gán từng nhóm hội thoại vào một phần dữ liệu (split) dành cho mục đích riêng. Dùng mã nhóm ổn định để mọi lượt và bản sao đã biết đi cùng nhau. Ghi phân công vào tệp kê khai (manifest) riêng cho biết mục nào thuộc phần nào."),
    soDo("A[Approved sources] --> B[Freeze group assignment]; B --> C[Training copy]; B --> D[Sealed evaluation copy]; C --> E[Clean and review]; D --> F[Independent evaluation]",
      "A[Nguồn đã duyệt] --> B[Cố định việc chia nhóm]; B --> C[Bản huấn luyện]; B --> D[Bản đánh giá giữ riêng]; C --> E[Làm sạch và duyệt]; D --> F[Đánh giá độc lập]"),
    p("Why keep a whole thread together? Two consecutive replies may repeat nearly the entire conversation. A random split by message can let the training process see exactly the context it will later be tested on. This is leakage, where information from the test enters training and makes the score too optimistic.",
      "Vì sao giữ trọn một cuộc trò chuyện? Hai câu liên tiếp có thể lặp gần như toàn bộ hội thoại. Chia ngẫu nhiên theo tin nhắn có thể để quá trình huấn luyện thấy đúng ngữ cảnh sẽ được kiểm sau đó. Đó là rò rỉ dữ liệu (leakage), khi thông tin từ tập kiểm tra lọt vào huấn luyện khiến điểm đẹp giả."),
    p("Copies across groups may still exist. Let a separate checking process compare fingerprints of the two splits and report conflicting training identifiers for quarantine. Keep evaluation answers out of the hands of people writing training examples. If you repeatedly revise the model using the same evaluation failures, reserve a fresh final test.",
      "Bản sao giữa các nhóm vẫn có thể tồn tại. Để tiến trình kiểm tra riêng so dấu nhận diện của hai phần rồi báo mã ví dụ huấn luyện xung đột để cách ly. Người viết ví dụ huấn luyện cần tránh xem đáp án đánh giá. Nếu bạn liên tục sửa model theo lỗi trên cùng tập đánh giá, hãy dành một tập cuối mới."),
    h("Cleaning without losing the question",
      "Làm sạch mà vẫn giữ nghĩa câu hỏi"),
    p("Personally identifiable information (PII) is information that can identify someone, such as a contact address or a combination of name and booking details. Only collect conversations the team has permission to use. Restrict access to the original material, then replace identifying details in both questions and replies before exporting examples.",
      "Thông tin nhận diện cá nhân (PII) là dữ liệu có thể nhận ra một người, chẳng hạn địa chỉ liên hệ hoặc tên kết hợp với chi tiết đặt phòng. Chỉ thu hội thoại nhóm được phép dùng. Giới hạn truy cập bản gốc rồi thay chi tiết nhận diện trong cả câu hỏi lẫn câu trả lời trước khi xuất ví dụ."),
    p("Presidio can locate and replace sensitive text, but it has no built-in recogniser for Vietnam. For LabFlow, write recognisers for twelve-digit identity numbers, local telephone numbers and student identifiers, and use a model that recognises Vietnamese names. Test both missed names and room codes mistaken for phone numbers. This setup is for reading only, untested. The project has moved from Microsoft to Data Privacy Stack, whose documentation and repository are linked below.",
      "Presidio giúp tìm và thay đoạn nhạy cảm nhưng chưa có bộ nhận diện dựng sẵn cho Việt Nam. Với LabFlow, bạn cần tự viết bộ nhận diện số căn cước 12 chữ số, số điện thoại và mã sinh viên, đồng thời dùng model nhận diện tên tiếng Việt. Kiểm cả trường hợp bỏ sót tên lẫn nhầm mã phòng thành số điện thoại. Phần này chỉ để đọc hiểu, chưa chạy. Dự án đã chuyển từ Microsoft sang Data Privacy Stack, bạn có thể mở tài liệu và kho mới bên dưới."),
    bang([["Field", "Trường"], ["Example transformation", "Ví dụ biến đổi"], ["Reason", "Lý do"]],
      [["Contact", "Liên hệ"], "[EMAIL]", ["Remove identifying text", "Gỡ chữ nhận diện"]],
      [["Room", "Phòng"], "R1", ["Keep the decision relevant", "Giữ thông tin cần quyết định"]],
      [["Reply", "Câu trả lời"], ["Which time?", "Mấy giờ?"], ["Ask only for missing information", "Chỉ hỏi phần còn thiếu"]]),
    p("Use a consistent placeholder within one conversation when two turns refer to the same visitor. If the answer needs the relationship between two different people, use two separate placeholders. Otherwise cleaning can accidentally teach the model that the person making the booking and the person asking to cancel it are always the same.",
      "Dùng cùng ký hiệu thay thế trong một hội thoại khi hai lượt nhắc cùng một khách. Nếu câu trả lời cần phân biệt hai người, dùng hai ký hiệu riêng. Nếu không, bước làm sạch có thể vô tình dạy model rằng người đặt và người muốn huỷ luôn là một."),
    h("From rows to conversations",
      "Từ dòng dữ liệu thành hội thoại"),
    p("The example uses invented rows and a reserved fictional address. The regular expression covers only the simple address shown and serves as a demonstration. Run it with Python, then read each line as a split name followed by one JSON object.",
      "Ví dụ dùng các dòng giả lập và địa chỉ hư cấu dành riêng cho minh hoạ. Biểu thức chính quy chỉ xử lý dạng địa chỉ đơn giản trong ví dụ. Chạy bằng Python rồi đọc mỗi dòng gồm tên phần dữ liệu và một đối tượng JSON."),
    chay(`import json
import re

rows = [
    ("thread-a", "Room R1   tomorrow", "Which time?"),
    ("thread-a", "room r1 tomorrow", "Which time?"),
    ("thread-b", "Room R2 tomorrow", "Which time?"),
    ("thread-c", "Ask visitor@example.invalid", "Which room?"),
]
seen = set()
for group, question, reply in rows:
    split = "eval" if group == "thread-b" else "train"
    question = re.sub(r"\\S+@\\S+", "[EMAIL]", question)
    key = " ".join(question.lower().split()), reply
    if key in seen:
        continue
    seen.add(key)
    messages = [{"role": "user", "content": question},
                {"role": "assistant", "content": reply}]
    print(split, json.dumps({"messages": messages}))`, `train {"messages": [{"role": "user", "content": "Room R1   tomorrow"}, {"role": "assistant", "content": "Which time?"}]}
eval {"messages": [{"role": "user", "content": "Room R2 tomorrow"}, {"role": "assistant", "content": "Which time?"}]}
train {"messages": [{"role": "user", "content": "Ask [EMAIL]"}, {"role": "assistant", "content": "Which room?"}]}`, 'python'),
    p("The loop assigns thread-b to evaluation before changing any text. It replaces the example address, then builds a comparison key using lower case, single spaces and the approved reply. The second row matches the first, so the loop skips it. The exported messages keep the original spacing but use the masked address.",
      "Vòng lặp đưa thread-b vào tập đánh giá trước khi sửa chữ. Nó thay địa chỉ mẫu rồi tạo khoá so sánh từ câu hỏi viết thường, gộp khoảng trắng và câu trả lời đã duyệt. Dòng hai trùng dòng đầu nên vòng lặp bỏ qua. Tin nhắn xuất ra vẫn giữ khoảng trắng ban đầu nhưng dùng địa chỉ đã che."),
    p("Each message carries a role and content. The role distinguishes a visitor’s question from the assistant’s target reply. To create JSON Lines, a format with one object per line, write only the JSON part into a separate file per split. Keep group identifiers in the manifest for later auditing.",
      "Mỗi tin nhắn có vai trò và nội dung. Vai trò giúp phân biệt câu khách hỏi với câu trợ lý cần học. Để tạo JSON Lines, định dạng mỗi dòng một đối tượng, chỉ ghi phần JSON vào tệp riêng cho từng phần dữ liệu. Giữ mã nhóm trong manifest để kiểm tra lại sau này."),
    p("What should the model learn from “Room R1 tomorrow”? In assistant-only SFT, the loss usually covers the reply “Which time?” so the model practises answering rather than imitating the visitor. Before training with TRL 1.21.0, print one tokenized example and its label mask. A label of −100 means that position is ignored. Check that truncation has left the answer intact.",
      "Model cần học gì từ câu “Room R1 tomorrow”? Khi chỉ huấn luyện phần trợ lý, độ mất mát thường được tính trên câu “Which time?” để model tập trả lời thay vì bắt chước khách. Trước khi huấn luyện bằng TRL 1.21.0, in một mẫu đã tách token kèm mặt nạ nhãn. Nhãn −100 nghĩa là bỏ qua vị trí ấy. Kiểm tra xem bước cắt chuỗi có giữ trọn câu trả lời không."),
    p("Keep the unmodified source in its restricted location and give each cleaned export a new revision. A reviewer can then trace a rejected row without copying the raw text into a training log.",
      "Giữ nguồn gốc ở nơi hạn chế truy cập và đánh phiên bản mới cho từng bản xuất đã làm sạch. Khi đó người duyệt có thể lần theo dòng bị loại mà không sao chép văn bản gốc vào log huấn luyện."),
    h("Finding copies that differ by a word",
      "Tìm bản sao chỉ khác một từ"),
    p("For a large collection, comparing every pair becomes expensive. MinHash produces a small sketch of a set of words or short text fragments. Similar sets tend to share more sketch entries, allowing the team to narrow down pairs worth checking. The sketch can miss matches, so use it to propose candidates for review.",
      "Với kho lớn, so mọi cặp trở nên tốn kém. MinHash tạo bản tóm tắt nhỏ cho tập từ hoặc đoạn văn ngắn. Hai tập giống nhau thường có nhiều mục tóm tắt trùng nhau hơn, giúp nhóm thu hẹp số cặp cần kiểm tra. Bản tóm tắt có thể bỏ sót nên dùng nó để đề xuất ứng viên cần xem."),
    p("Keep a short report of how many examples were removed at each stage. Suppose almost every Vietnamese question disappears during cleaning while the English examples survive. The final row count alone will hide the problem, but a count by language and reason will point you to the rule that needs inspection.",
      "Giữ báo cáo ngắn về số ví dụ bị loại ở từng bước. Giả sử gần như mọi câu tiếng Việt biến mất khi làm sạch còn câu tiếng Anh vẫn giữ được. Chỉ nhìn số dòng cuối sẽ bỏ sót vấn đề nhưng đếm theo ngôn ngữ và lý do loại sẽ chỉ ra quy tắc cần xem lại."),
    loi("A cleaner drops every pair above a similarity threshold because the questions look interchangeable. It removes the distinction between booking and cancelling a room. The assistant then gets fewer examples of the exact decision the team wanted it to learn.",
      "Người làm sạch bỏ mọi cặp vượt ngưỡng tương đồng vì tưởng câu hỏi thay được cho nhau. Họ xoá mất khác biệt giữa đặt và huỷ phòng. Trợ lý vì thế có ít ví dụ hơn về đúng quyết định nhóm muốn nó học."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Use the four synthetic questions below. Split each into a set of words and calculate Jaccard similarity, the size of the intersection divided by the size of the union.", "Dùng bốn câu hỏi giả lập bên dưới. Tách từng câu thành tập từ rồi tính độ tương đồng Jaccard, tức số phần tử giao chia cho số phần tử hợp."],
    ["Print each pair at or above 0.6 and list the words found in only one of the two questions. Check all six possible pairs.", "In từng cặp đạt từ 0,6 trở lên và liệt kê những từ chỉ có trong một trong hai câu. Kiểm tra đủ sáu cặp."],
    ["Choose one pair to merge if the replies are identical. Explain which other pairs should remain separate and why.", "Chọn một cặp để gộp nếu câu trả lời giống hệt. Giải thích các cặp nào cần giữ riêng và vì sao."],
  ],
  giai: [
    chay(`from itertools import combinations

questions = ["cancel room R1 tomorrow", "cancel room R1 tomorrow please",
             "cancel room R2 tomorrow", "book room R1 tomorrow"]
for i, j in combinations(range(len(questions)), 2):
    a, b = set(questions[i].split()), set(questions[j].split())
    score = len(a & b) / len(a | b)
    if score >= 0.6:
        print(i, j, f"{score:.2f}", sorted(a ^ b))`, `0 1 0.80 ['please']
0 2 0.60 ['R1', 'R2']
0 3 0.60 ['book', 'cancel']`, 'python'),
    p("The combinations iterator visits each unordered pair once. The ampersand gives the shared words and the vertical bar gives the union. The final expression lists the differences in sorted order so repeated runs display the same result.",
      "Bộ lặp combinations đi qua mỗi cặp không xét thứ tự đúng một lần. Dấu và lấy các từ chung, dấu gạch đứng lấy hợp. Biểu thức cuối liệt kê phần khác nhau theo thứ tự để chạy lại vẫn hiển thị giống nhau."),
    p("I would merge the first two questions if politeness is irrelevant to this task. The other pairs change the room or the requested action, so I would retain them for review. Even at the same similarity score, the differences can carry very different consequences.",
      "Tôi sẽ gộp hai câu đầu nếu cách nói lịch sự không ảnh hưởng tác vụ. Các cặp còn lại đổi phòng hoặc hành động yêu cầu nên tôi giữ để duyệt. Ngay cả khi điểm tương đồng bằng nhau, phần khác biệt có thể mang hậu quả rất khác."),
  ],
  tuKiem: [
    [["Why split by conversation?", "Vì sao chia theo hội thoại?"], ["Turns in one conversation share context. Keeping them together reduces the chance of testing on material already seen in training.", "Các lượt trong một hội thoại dùng chung ngữ cảnh. Giữ chúng cùng nhau giúp giảm khả năng kiểm trên nội dung đã gặp lúc học."]],
    [["Why check both roles for personal data?", "Vì sao kiểm dữ liệu cá nhân ở cả hai vai trò?"], ["The assistant may repeat an address from the visitor’s message. Masking only the question leaves that address in the target reply.", "Trợ lý có thể lặp địa chỉ khách gửi. Chỉ che câu hỏi sẽ để nguyên địa chỉ trong câu trả lời đích."]],
    [["Does a high Jaccard score prove a duplicate?", "Điểm Jaccard cao có chứng minh hai câu trùng nhau không?"], ["A single changed word can reverse the requested action. A reviewer must check the intent and expected response before merging.", "Một từ đổi khác có thể đảo hành động khách yêu cầu. Người duyệt cần kiểm ý định và câu trả lời mong đợi trước khi gộp."]],
    [["Why preserve a separate manifest?", "Vì sao giữ manifest riêng?"], ["It records the source group and split without putting internal identifiers in the prompt. That lets you reconstruct the assignment during an audit.", "Nó ghi nhóm nguồn và phần dữ liệu mà không đưa mã nội bộ vào prompt. Nhờ đó bạn dựng lại cách chia khi kiểm tra."]],
  ],
  phongVan: [
    [["How would you handle a leaked evaluation question?", "Bạn xử lý câu đánh giá bị lọt vào tập học thế nào?"], ["“I’d quarantine the training copy and check which runs used it. If a candidate already saw the answer, I’d assess it on a fresh independent set before trusting the score.”", "“Em sẽ cách ly bản huấn luyện rồi xem lượt nào đã dùng nó. Nếu ứng viên đã thấy đáp án, em đánh giá lại trên tập độc lập mới trước khi tin điểm.”"]],
    [["What would you check before exporting conversations?", "Bạn kiểm gì trước khi xuất hội thoại?"], ["“I’d sample the cleaned questions and replies together. I want to see that the identifiers are gone, the roles are correct and the approved reply still makes sense in the remaining context.”", "“Em lấy mẫu câu hỏi và câu trả lời đã làm sạch để xem cùng nhau. Em cần thấy thông tin nhận diện đã được gỡ, vai trò đúng và câu đã duyệt vẫn hợp lý với ngữ cảnh còn lại.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-7-3-lora-pipeline", "7.3 — A reproducible LoRA/QLoRA pipeline with PEFT and TRL", "7.3 — Pipeline LoRA/QLoRA tái lập được với PEFT và TRL"),
  lien: [
    ["<a href=\"https://presidio.dataprivacystack.org\">Presidio</a>", "<a href=\"https://presidio.dataprivacystack.org\">Presidio</a>"],
    ["<a href=\"https://github.com/data-privacy-stack/presidio\">Presidio · Repository</a>", "<a href=\"https://github.com/data-privacy-stack/presidio\">Presidio · Repository</a>"],
    ["<a href=\"https://github.com/huggingface/trl/blob/main/docs/source/sft_trainer.md\">TRL · SFT</a>", "<a href=\"https://github.com/huggingface/trl/blob/main/docs/source/sft_trainer.md\">TRL · SFT</a>"],

    link("observability-monitoring", "obs-7-3-pii", "7.3 — PII in error reports, and what this repo does about it", "7.3 — Dữ liệu cá nhân trong báo cáo lỗi, và kho này làm gì với nó"),
    link("ai-agents", "agt-7-2-xay-bo-eval", "7.2 — Building a task-based eval set", "7.2 — Xây bộ eval theo tác vụ"),
  ],
});
