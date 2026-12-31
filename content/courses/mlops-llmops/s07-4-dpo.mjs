import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai74 = bai({
  lead: ["Two versions of the LabFlow assistant ask for the missing room. One asks a single question, while the other asks the visitor to repeat the date and time already supplied. Both pass the basic check. You’ll turn that preference into a training pair and calculate how direct preference optimization scores it.", "Hai phiên bản trợ lý LabFlow đều hỏi phòng còn thiếu. Một bản chỉ hỏi đúng một câu, bản kia yêu cầu khách nhắc lại cả ngày giờ đã cung cấp. Cả hai đều vượt phép kiểm cơ bản. Bạn sẽ biến lựa chọn ưu tiên ấy thành cặp huấn luyện rồi tính cách tối ưu trực tiếp theo sở thích chấm điểm cặp này."],
  noiDung: [
    h("What does a thumbs-down tell us?",
      "Nút không thích cho biết điều gì?"),
    p("A visitor may dislike the answer because the room is unavailable. That tells us little about how well the assistant explained the situation. A useful preference compares two responses to the same request under the same facts. Ask the reviewer which response better serves the visitor and what made the difference.",
      "Khách có thể không thích câu trả lời vì phòng đã hết chỗ. Điều đó cho ta biết rất ít về việc trợ lý giải thích tình huống tốt đến đâu. Một lựa chọn có ích so hai phản hồi cho cùng yêu cầu với cùng dữ kiện. Hỏi người duyệt câu nào giúp khách tốt hơn và điều gì tạo nên khác biệt."),
    p("For our synthetic example the visitor says “Tomorrow at nine, please.” Both replies see the same earlier message, which confirms that the visitor wants to cancel. The chosen reply asks “Which room did you book?” The rejected reply asks for room, day and time again.",
      "Trong ví dụ giả lập, khách nói “Chín giờ sáng mai nhé”. Cả hai bản đều thấy tin trước xác nhận khách muốn huỷ. Câu được chọn hỏi “Bạn đã đặt phòng nào?”. Câu bị loại hỏi lại cả phòng, ngày và giờ."),
    bang([["Record", "Mục"], ["Value", "Giá trị"], ["Why keep it?", "Vì sao giữ?"]],
      [["Context", "Ngữ cảnh"], ["Cancellation at nine tomorrow", "Huỷ lúc chín giờ sáng mai"], ["Same evidence for both", "Cùng căn cứ cho hai câu"]],
      [["Chosen", "Được chọn"], ["Which room did you book?", "Bạn đặt phòng nào?"], ["Asks only for the missing fact", "Chỉ hỏi dữ kiện thiếu"]],
      [["Rejected", "Bị loại"], ["Which room, day and time?", "Phòng nào, ngày giờ nào?"], ["Repeats known facts", "Hỏi lại dữ kiện đã biết"]]),
    p("Collect a second answer from a reviewed alternative or ask an editor to correct the original. Show the two answers in random order without model names. Let reviewers mark a tie or reject both, because forcing a winner between two unsafe answers creates a misleading training signal.",
      "Lấy câu thứ hai từ phương án khác đã duyệt hoặc nhờ người biên tập sửa câu gốc. Hiển thị hai câu theo thứ tự ngẫu nhiên và ẩn tên model. Cho phép người duyệt đánh dấu hoà hoặc loại cả hai vì ép chọn một trong hai câu nguy hiểm sẽ tạo tín hiệu huấn luyện sai lệch."),
    h("Two ways to learn from the comparison",
      "Hai cách học từ phép so sánh"),
    p("Reinforcement learning from human feedback (RLHF) uses human judgements to guide the model towards better responses. In the InstructGPT work published in 2022, the team first trained on demonstrations, then used comparisons to train a reward model. This second model predicts a score for an answer given its prompt.",
      "Học tăng cường từ phản hồi con người (RLHF) dùng đánh giá của người để hướng model tới phản hồi tốt hơn. Trong công trình InstructGPT công bố năm 2022, nhóm trước hết huấn luyện trên ví dụ mẫu rồi dùng các so sánh để huấn luyện model thưởng. Model thứ hai dự đoán điểm cho câu trả lời với prompt tương ứng."),
    p("The language model then generates responses and learns from the predicted reward. A penalty for moving too far from the starting model helps keep behaviour recognisable. A reward model can still learn shortcuts, such as rewarding longer answers because early reviewers happened to prefer them.",
      "Model ngôn ngữ sau đó sinh phản hồi và học từ điểm thưởng dự đoán. Khoản phạt khi đi quá xa model ban đầu giúp giữ hành vi quen thuộc. Model thưởng vẫn có thể học đường tắt, chẳng hạn thưởng câu dài vì những người duyệt đầu tiên tình cờ thích chúng."),
    soDo("A[Approved examples] --> B[Initial assistant]; B --> C[Paired comparisons]; C --> D[Reward model]; D --> E[Learn from predicted reward]; C --> F[Direct preference update]",
      "A[Ví dụ đã duyệt] --> B[Trợ lý ban đầu]; B --> C[So sánh theo cặp]; C --> D[Model thưởng]; D --> E[Học từ điểm dự đoán]; C --> F[Cập nhật trực tiếp theo ưu tiên]"),
    p("Direct preference optimization (DPO), introduced by Rafailov and colleagues in 2023, learns directly from the chosen and rejected responses. In the standard setup it uses a frozen reference model to measure how the current model has moved. You can therefore work with a fixed collection of pairs without training a separate reward model.",
      "Tối ưu trực tiếp theo sở thích (DPO), do Rafailov và cộng sự giới thiệu năm 2023, học thẳng từ câu được chọn và câu bị loại. Trong thiết lập chuẩn, nó dùng model tham chiếu cố định để đo model hiện tại đã dịch chuyển ra sao. Nhờ đó bạn có thể dùng bộ cặp cố định mà không phải huấn luyện model thưởng riêng."),
    p("The reference stays fixed while the candidate changes. That gives every training step the same starting point for comparison.",
      "Bản tham chiếu giữ nguyên trong khi ứng viên thay đổi. Nhờ vậy mỗi bước huấn luyện đều dùng cùng một mốc ban đầu để so sánh."),
    h("Reading the score of a pair",
      "Đọc điểm của một cặp"),
    p("A model assigns a probability to each next token given the earlier text. Multiplying those probabilities gives the probability of the whole answer. The logarithm turns that product into a sum, which is easier to compute when the individual probabilities are small. We call the result the answer’s log probability.",
      "Model gán xác suất cho từng token tiếp theo dựa trên phần văn bản trước. Nhân các xác suất cho ra xác suất của cả câu trả lời. Phép logarit biến tích thành tổng, dễ tính hơn khi xác suất từng token nhỏ. Ta gọi kết quả là log xác suất của câu trả lời."),
    p("In this example the reference gives the chosen reply a log probability of minus four and the rejected reply minus six. The difference is two, favouring the chosen reply. DPO asks how much the current model has improved that difference relative to the reference. That improvement is the margin used below.",
      "Trong ví dụ này, model tham chiếu cho câu được chọn log xác suất âm bốn và câu bị loại âm sáu. Chênh lệch bằng hai, nghiêng về câu được chọn. DPO hỏi model hiện tại đã cải thiện chênh lệch ấy bao nhiêu so với tham chiếu. Mức cải thiện đó là khoảng cách dùng dưới đây."),
    chay(`import numpy as np

def loss(chosen, rejected, ref_chosen, ref_rejected, beta):
    margin = (chosen - rejected) - (ref_chosen - ref_rejected)
    return np.logaddexp(0, -beta * margin)

for chosen, rejected in [(-4, -6), (-3, -7), (-6, -4)]:
    value = loss(chosen, rejected, -4, -6, 0.5)
    print(chosen, rejected, f"{value:.4f}")`, `-4 -6 0.6931
-3 -7 0.3133
-6 -4 2.1269`, 'python'),
    p("For each pair, the function subtracts the reference difference from the candidate difference. Multiplying that margin by beta gives the score used in the loss. NumPy’s <code>logaddexp</code> evaluates the logarithm of one plus the exponential of the negative score without first constructing a potentially huge exponential.",
      "Với mỗi cặp, hàm lấy chênh lệch của ứng viên trừ chênh lệch tham chiếu. Nhân khoảng cách ấy với beta cho ta điểm dùng để tính độ mất mát. Hàm <code>logaddexp</code> của NumPy tính logarit của một cộng hàm mũ của điểm đã đổi dấu mà không phải tạo trước một số mũ có thể rất lớn."),
    p("The unchanged model has a margin of zero and a loss near 0.693. In the second row the difference grows from two to four, so the loss falls. In the third row the model favours the rejected response and the loss rises. These toy scores illustrate a calculation and do not represent a trained language model.",
      "Model chưa đổi có khoảng cách bằng không và độ mất mát gần 0,693. Dòng hai có chênh lệch tăng từ hai lên bốn nên độ mất mát giảm. Dòng ba nghiêng về câu bị loại khiến độ mất mát tăng. Các điểm nhỏ này minh hoạ phép tính, không phải kết quả từ model ngôn ngữ đã huấn luyện."),
    p("Notice what the objective permits. The chosen reply could become less likely than before while the rejected reply becomes much less likely. The difference would still improve. That is why a team should also read newly generated answers instead of checking only the relative scores of the stored pairs.",
      "Để ý điều mà mục tiêu này cho phép. Câu được chọn có thể trở nên ít khả năng xuất hiện hơn trước trong khi câu bị loại giảm xác suất mạnh hơn nhiều. Chênh lệch vẫn tiến bộ. Vì vậy nhóm cần đọc thêm câu trả lời mới sinh thay vì chỉ kiểm điểm tương đối của các cặp đã lưu."),
    h("What should the operator record?",
      "Người vận hành cần ghi gì?"),
    p("Training with TRL 1.21.0 is for reading only, untested. Put the conversation in <code>prompt</code>, the preferred response in <code>chosen</code> and the other response in <code>rejected</code>. Record the reference revision and the chat template alongside these pairs. The default <code>beta</code> is 0.1, and a higher value generally keeps training closer to the reference model.",
      "Huấn luyện với TRL 1.21.0 chỉ để đọc hiểu, chưa chạy. Đặt hội thoại vào <code>prompt</code>, câu ưu tiên vào <code>chosen</code> và câu còn lại vào <code>rejected</code>. Ghi bản tham chiếu và mẫu hội thoại cùng bộ cặp. Mặc định <code>beta</code> bằng 0,1, giá trị cao hơn thường khiến model khi học bám sát bản tham chiếu hơn."),
    p("For the booking assistant, keep a separate reason code for an unnecessary question, an unsupported claim and a privacy violation. A reviewer who prefers the shorter answer may overlook a missing warning. Compare decisions across reviewers on a shared sample and return disputed pairs for a second pass. That makes it possible to explain later why a particular kind of reply was rewarded.",
      "Với trợ lý đặt phòng, giữ mã lý do riêng cho câu hỏi thừa, phát biểu thiếu căn cứ và vi phạm riêng tư. Người duyệt thích câu ngắn có thể bỏ qua cảnh báo bị thiếu. So quyết định giữa những người duyệt trên cùng mẫu rồi chuyển cặp còn tranh cãi sang lượt xem thứ hai. Như vậy sau này nhóm giải thích được vì sao một kiểu trả lời được ưu tiên."),
    p("What if both replies begin with the same long explanation and differ only in the final question? The default <code>max_length</code> of 1,024 cuts excess text from the end, so the two alternatives may become identical. Count truncated pairs and inspect the remaining text before training, especially where the reviewer’s reason depends on that last sentence.",
      "Nếu hai câu cùng mở đầu bằng lời giải thích dài và chỉ khác câu hỏi cuối thì sao? Mặc định <code>max_length</code> là 1.024 và phần vượt giới hạn bị cắt ở cuối nên hai phương án có thể thành giống hệt nhau. Đếm số cặp bị cắt rồi xem phần còn lại trước khi huấn luyện, nhất là khi lý do chọn phụ thuộc câu cuối ấy."),
    p("Suppose the reviewer chooses the shorter reply because it asks only for the room. If the next conversation already contains R1, that same question becomes redundant. Keep a second set of pairs where the assistant should proceed, so the training signal rewards using the context rather than always asking a question.",
      "Giả sử người duyệt chọn câu ngắn vì nó chỉ hỏi phòng. Nếu hội thoại tiếp theo đã có R1 thì chính câu hỏi ấy lại thừa. Bạn giữ thêm các cặp mà trợ lý nên tiếp tục xử lý để tín hiệu huấn luyện khuyến khích dùng ngữ cảnh thay vì lúc nào cũng hỏi lại."),
    loi("A team treats every negative vote as a rejected answer and pairs it with a reply written after the policy changed. The model then learns from two different situations. Preserve the original context and recheck the pair against one policy revision.",
      "Nhóm coi mọi phiếu không thích là câu bị loại rồi ghép với phản hồi viết sau khi quy định đã đổi. Model khi đó học từ hai tình huống khác nhau. Giữ ngữ cảnh gốc rồi kiểm lại cặp theo cùng một phiên bản quy định."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Use a reference difference of two and current differences of four and zero. Compute the resulting margins, then try beta values 0.1, 0.5 and 1.0.", "Dùng chênh lệch tham chiếu bằng hai và chênh lệch hiện tại bằng bốn rồi bằng không. Tính khoảng cách kết quả rồi thử beta 0,1, 0,5 và 1,0."],
    ["Convert each scaled margin into a preference score using one divided by one plus the exponential of its negative. Print that score and the corresponding loss.", "Đổi mỗi khoảng cách đã nhân beta thành điểm ưu tiên bằng một chia cho một cộng hàm mũ của giá trị đổi dấu. In điểm đó và độ mất mát tương ứng."],
    ["Explain why a larger beta changes the loss even if the model has not changed. Decide what other evidence you need before selecting a setting.", "Giải thích vì sao beta lớn hơn làm độ mất mát đổi dù model giữ nguyên. Xác định cần thêm bằng chứng gì trước khi chọn thiết lập."],
  ],
  giai: [
    chay(`import numpy as np

for beta in (0.1, 0.5, 1.0):
    for margin in (2, -2):
        score = beta * margin
        chance = 1 / (1 + np.exp(-score))
        print(beta, margin, f"{chance:.3f}", f"{np.logaddexp(0, -score):.4f}")`, `0.1 2 0.550 0.5981
0.1 -2 0.450 0.7981
0.5 2 0.731 0.3133
0.5 -2 0.269 1.3133
1.0 2 0.881 0.1269
1.0 -2 0.119 2.1269`, 'python'),
    p("The two margins are positive and negative two. At a fixed margin the larger beta pushes the score farther from one half. The loss is the negative logarithm of that score, so a confident wrong preference is penalised more heavily.",
      "Hai khoảng cách là dương hai và âm hai. Với khoảng cách cố định, beta lớn hơn đẩy điểm ra xa một nửa. Độ mất mát là logarit đổi dấu của điểm ấy nên lựa chọn sai mà tự tin bị phạt nặng hơn."),
    p("The score describes the objective on this pair. I would compare trained candidates on held-out pairs and on older booking tasks, including cases where the assistant should refuse to disclose another visitor’s booking. The lowest training loss alone cannot settle the release decision.",
      "Điểm mô tả mục tiêu trên cặp này. Tôi sẽ so ứng viên đã huấn luyện trên cặp giữ riêng và tác vụ đặt phòng cũ, gồm trường hợp phải từ chối tiết lộ lượt đặt của khách khác. Chỉ nhìn độ mất mát huấn luyện thấp nhất chưa thể quyết định phát hành."),
  ],
  tuKiem: [
    [["Why collect pairs instead of votes alone?", "Vì sao thu cặp thay vì chỉ lấy phiếu bầu?"], ["A vote can reflect dissatisfaction with the situation. Comparing replies under identical facts makes the desired behaviour clearer.", "Phiếu bầu có thể phản ánh sự không hài lòng với tình huống. So phản hồi dưới cùng dữ kiện giúp hành vi mong muốn rõ hơn."]],
    [["What does the reference model provide?", "Model tham chiếu cung cấp gì?"], ["It provides a fixed baseline for the difference between answer scores. DPO measures how that difference changes during training.", "Nó cung cấp mốc cố định cho chênh lệch điểm hai câu. DPO đo chênh lệch ấy thay đổi ra sao khi huấn luyện."]],
    [["What does a zero margin mean?", "Khoảng cách bằng không nghĩa là gì?"], ["The current model has the same score difference as the reference. It may still favour one answer over the other.", "Model hiện tại có chênh lệch điểm bằng bản tham chiếu. Nó vẫn có thể thiên về một câu hơn câu kia."]],
    [["Why allow ties?", "Vì sao cho phép đánh dấu hoà?"], ["Some replies are equally useful. Forcing a choice would add a distinction the reviewer could not justify.", "Một số phản hồi hữu ích như nhau. Ép chọn sẽ tạo khác biệt mà người duyệt không giải thích được."]],
  ],
  phongVan: [
    [["How would you use complaints to build a preference dataset?", "Bạn dùng lời phàn nàn để dựng bộ ưu tiên thế nào?"], ["“I’d use each complaint to locate the conversation, then ask a reviewer to write an alternative with the same facts. I’d keep the pair only if another reviewer can explain why one reply works better.”", "“Em dùng lời phàn nàn để tìm hội thoại rồi nhờ người duyệt viết phương án khác với cùng dữ kiện. Em chỉ giữ cặp nếu người duyệt khác giải thích được vì sao một câu tốt hơn.”"]],
    [["Why choose DPO for a small team?", "Vì sao chọn DPO cho nhóm nhỏ?"], ["“We already have a reviewed set of comparisons and a stable starting model. I’d test DPO first because it lets us use those pairs directly, then check whether the assistant still handles its original tasks.”", "“Nhóm đã có bộ so sánh được duyệt và model khởi điểm ổn định. Em sẽ thử DPO trước vì dùng được trực tiếp các cặp đó rồi kiểm tra trợ lý còn làm tốt việc cũ không.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-7-5-danh-gia-truoc-len", "7.5 — Gating a fine-tuned model: eval suites, regression checks and human review", "7.5 — Chặn cửa cho model đã fine-tune: bộ eval, kiểm hồi quy và người duyệt"),
  lien: [
    ["<a href=\"https://github.com/huggingface/trl/blob/main/docs/source/dpo_trainer.md\">TRL · DPO</a>", "<a href=\"https://github.com/huggingface/trl/blob/main/docs/source/dpo_trainer.md\">TRL · DPO</a>"],

    link("ai-agents", "agt-7-2-xay-bo-eval", "7.2 — Building a task-based eval set", "7.2 — Xây bộ eval theo tác vụ"),
    link("deep-learning", "dl-8-2-full-finetune-van-de", "8.2 — Why full fine-tuning is expensive", "8.2 — Vì sao fine-tune toàn bộ tham số tốn kém"),
  ],
});
