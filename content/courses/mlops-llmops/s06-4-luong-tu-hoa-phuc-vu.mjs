import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export const bai64 = bai({
  lead: ["A smaller copy of the LabFlow assistant fits on a shared GPU. It answers most questions just as well, but it sometimes picks the room next door when two names differ by a single character. You’ll see how rounding can change a decision and design a test that catches the failure before the smaller copy goes live.", "Bản thu nhỏ của trợ lý LabFlow vừa bộ nhớ GPU dùng chung. Phần lớn câu hỏi vẫn được trả lời tốt như trước nhưng đôi khi trợ lý chọn nhầm phòng bên cạnh khi hai tên chỉ khác một ký tự. Bạn sẽ thấy phép làm tròn có thể đổi quyết định thế nào và thiết kế phép kiểm để bắt lỗi trước khi đưa bản nhỏ lên dùng."],
  noiDung: [
    h("What gets smaller?",
      "Thứ gì thực sự nhỏ đi?"),
    p("A model stores learned numbers called weights. Quantization represents them with fewer possible values, which can reduce storage and the amount of data moved during inference. A four-bit code has room for sixteen patterns. To interpret a code, the runtime also needs information such as the scale that maps it back to a numerical value.",
      "Model lưu những con số đã học gọi là trọng số. Lượng tử hoá (quantization) biểu diễn chúng bằng ít giá trị khả dĩ hơn, nhờ đó có thể giảm dung lượng lưu trữ và lượng dữ liệu phải chuyển khi suy luận. Mã bốn bit có chỗ cho mười sáu mẫu. Để đọc mã, chương trình còn cần thông tin như hệ số tỷ lệ giúp đổi mã về giá trị số."),
    p("Take a synthetic model with seven billion weights. At two bytes per weight the raw array takes fourteen billion bytes. Packing two four-bit codes into a byte brings that part down to 3.5 billion bytes. The file also needs scales and may retain some layers at higher precision, so check the actual package before reserving space.",
      "Xét model giả lập có bảy tỷ trọng số. Mỗi trọng số hai byte thì riêng mảng số đã chiếm mười bốn tỷ byte. Ghép hai mã bốn bit vào một byte đưa phần đó xuống 3,5 tỷ byte. Tệp còn cần hệ số tỷ lệ và có thể giữ vài tầng ở độ chính xác cao hơn nên bạn cần xem gói thật trước khi giữ chỗ."),
    p("When the server reads a long conversation it also stores the keys and values used by attention. That KV cache has its own numerical format. A smaller weight file can leave room for more conversations, yet the same long conversation may still use exactly as much cache as before.",
      "Khi đọc hội thoại dài, máy chủ còn giữ khoá và giá trị dùng cho phép chú ý. Bộ đệm KV này có định dạng số riêng. Tệp trọng số nhỏ hơn có thể dành chỗ cho nhiều hội thoại hơn nhưng cùng một hội thoại dài vẫn có thể chiếm đúng từng ấy bộ đệm như trước."),
    h("A tiny change with a visible result",
      "Thay đổi nhỏ nhưng thấy rõ hậu quả"),
    p("Imagine two room scores produced by multiplying the first two weights by an input of one. The other two weights share their scale. This deliberately small NumPy exercise illustrates a rounding effect, with the mathematics and library workflows covered in the linked courses.",
      "Hình dung điểm của hai phòng được tính bằng cách nhân hai trọng số đầu với đầu vào bằng một. Hai trọng số còn lại dùng chung hệ số tỷ lệ với chúng. Ví dụ NumPy nhỏ này minh hoạ tác động của làm tròn, còn phần toán và cách dùng thư viện nằm ở các khoá liên kết bên dưới."),
    chay(`import numpy as np

weights = np.array([0.12, 0.14, 0.9, 1.4])
scale = abs(weights).max() / 7
codes = np.rint(weights / scale).astype(int)
restored = codes * scale
print("scale", round(scale, 3))
print("codes", codes.tolist())
print("restored", restored.round(2).tolist())
for pair in (weights[:2], restored[:2]):
    print("room", "AB"[np.argmax(pair)])`, `scale 0.2
codes [1, 1, 5, 7]
restored [0.2, 0.2, 1.0, 1.4]
room B
room A`, 'python'),
    p("The largest absolute weight is 1.4. Dividing by seven gives a step of 0.2 for a symmetric code range from minus seven to seven. The code rounds each weight to the nearest step and multiplies back by the scale. The NumPy integers here are convenient for inspection and the script leaves them unpacked.",
      "Trọng số có trị tuyệt đối lớn nhất là 1,4. Chia cho bảy được bước 0,2 với dải mã đối xứng từ âm bảy đến bảy. Đoạn mã làm tròn từng trọng số tới nấc gần nhất rồi nhân lại với hệ số tỷ lệ. Số nguyên NumPy ở đây tiện để xem và script giữ chúng ở dạng chưa đóng gói."),
    p("Originally B wins by 0.02. Both scores now round to 0.2 and the function returns the first maximum, so A wins. This example says nothing about how often a real model makes that mistake. It does suggest a useful evaluation group containing close alternatives and room names that are easy to confuse.",
      "Ban đầu B thắng với chênh lệch 0,02. Cả hai điểm giờ cùng làm tròn thành 0,2 và hàm trả vị trí cực đại đầu tiên nên A thắng. Ví dụ này không cho biết model thật mắc lỗi đó thường xuyên đến mức nào. Nó gợi ý một nhóm kiểm thử gồm các lựa chọn sát nhau và tên phòng dễ nhầm."),
    h("Which format should the serving team try?",
      "Đội phục vụ nên thử định dạng nào?"),
    p("A calibration set is a sample of inputs used to decide how to represent the numbers. Activations are intermediate values produced as the model processes those inputs. The choice of sample matters because a word that rarely occurs in general text may matter a great deal in a room identifier.",
      "Tập hiệu chỉnh (calibration set) là mẫu đầu vào dùng để quyết định cách biểu diễn các con số. Giá trị kích hoạt (activation) là kết quả trung gian khi model xử lý những đầu vào đó. Chọn mẫu rất quan trọng vì một từ hiếm trong văn bản chung có thể quyết định mã phòng nào được chọn."),
    bang([["Option", "Phương án"], ["How it uses the numbers", "Cách xử lý số"], ["What to verify", "Điều cần kiểm"]],
      ["AWQ", ["Uses activations to guide weight scaling", "Dùng giá trị kích hoạt để chọn cách co giãn trọng số"], ["Representative prompts", "Prompt đại diện"]],
      ["GPTQ", ["Uses approximate curvature to compensate rounding errors", "Dùng độ cong gần đúng để bù lỗi làm tròn"], ["Group layout and runtime support", "Cách nhóm và hỗ trợ khi chạy"]],
      ["FP8", ["Uses eight-bit floating-point values", "Dùng số dấu phẩy động tám bit"], ["Hardware and supported operations", "Phần cứng và phép tính được hỗ trợ"]]),
    p("AWQ stands for activation-aware weight quantization. It uses the observed importance of channels to protect sensitive contributions through scaling. GPTQ estimates how much a rounding choice will affect the layer’s output and adjusts remaining weights to compensate. Here curvature describes how quickly the error grows when a weight moves away from its original value.",
      "AWQ là lượng tử hoá trọng số có xét giá trị kích hoạt. Nó dùng mức quan trọng quan sát được của từng kênh để bảo vệ phần đóng góp nhạy cảm qua việc đổi tỷ lệ. GPTQ ước lượng lựa chọn làm tròn ảnh hưởng đầu ra tầng ra sao rồi điều chỉnh trọng số còn lại để bù. Độ cong ở đây mô tả tốc độ sai số tăng khi trọng số dịch khỏi giá trị gốc."),
    p("FP8 splits its bits between sign, exponent and significant digits. The exponent allows different scales of magnitude, with a trade-off between range and detail. Check which values the package actually stores this way, because weights, intermediate values and cache entries can each use a different format.",
      "FP8 chia bit cho dấu, số mũ và phần chữ số có nghĩa. Số mũ cho phép biểu diễn nhiều cỡ giá trị, đổi lại phải cân nhắc giữa dải biểu diễn và mức chi tiết. Kiểm tra gói thực sự lưu phần nào theo cách này vì trọng số, giá trị trung gian và bộ đệm có thể dùng ba định dạng khác nhau."),
    p("The useful question for the calibration sample is which examples make the assistant change its mind. Include short permission questions, longer conversations where the room changes halfway through and messages that mix room codes with Vietnamese text. Keep a record of the sampling rule so the team can explain why one candidate saw more difficult examples during preparation.",
      "Khi chọn mẫu hiệu chỉnh, câu hỏi hữu ích là ví dụ nào khiến trợ lý đổi ý. Lấy cả câu hỏi ngắn về quyền đặt phòng, hội thoại dài có đổi phòng giữa chừng và tin nhắn trộn mã phòng với tiếng Việt. Ghi lại quy tắc lấy mẫu để nhóm giải thích được vì sao một ứng viên gặp nhiều ví dụ khó hơn lúc chuẩn bị."),
    h("A release decision for vLLM",
      "Quyết định phát hành với vLLM"),
    p("The deployment procedure is for reading only, untested here. Start with the exact architecture and the GPU generation, then check vLLM’s support for the package format and its computation kernels. A kernel is the code that executes an operation on the device. If the engine has to unpack weights inefficiently, a smaller file can still produce slower answers.",
      "Quy trình triển khai chỉ để đọc hiểu, chưa chạy ở đây. Bắt đầu với đúng kiến trúc model và thế hệ GPU rồi kiểm tra vLLM có hỗ trợ định dạng gói và các nhân tính toán tương ứng không. Nhân tính toán (kernel) là đoạn mã thực hiện phép toán trên thiết bị. Nếu engine giải nén trọng số kém hiệu quả, tệp nhỏ hơn vẫn có thể trả lời chậm hơn."),
    soDo("A[Original weights] --> B[Calibrate on training examples]; B --> C[Candidate]; A --> D[Same held-out questions]; C --> D; D --> E[Compare case by case]",
      "A[Trọng số gốc] --> B[Hiệu chỉnh trên mẫu huấn luyện]; B --> C[Bản ứng viên]; A --> D[Cùng câu hỏi giữ riêng]; C --> D; D --> E[So từng trường hợp]"),
    p("Keep the questions for final evaluation separate from calibration. Send each question to both versions with the same template, context and decoding policy. Record the expected room, actual room, whether a refusal was required and the time to finish. That gives you a paired comparison, meaning each change has a matching example from the original service.",
      "Giữ câu hỏi đánh giá cuối riêng khỏi tập hiệu chỉnh. Gửi từng câu cho hai phiên bản với cùng mẫu, ngữ cảnh và chính sách giải mã. Ghi phòng mong đợi, phòng thực tế, trường hợp cần từ chối và thời gian hoàn tất. Như vậy bạn có phép so theo cặp, tức mỗi thay đổi đều có ví dụ tương ứng từ dịch vụ gốc."),
    p("Suppose the two versions disagree about the room but the visitor never specified a building. A human reviewer may find that both should have asked for clarification. Mark such a case as ambiguous and fix the scoring rule before comparing the versions again. Otherwise the candidate can gain a point merely by making the same guess as the person who wrote the answer key.",
      "Giả sử hai bản bất đồng về phòng nhưng khách chưa hề nói ở toà nào. Người duyệt có thể nhận ra cả hai lẽ ra phải hỏi lại. Đánh dấu trường hợp mơ hồ rồi sửa quy tắc chấm trước khi so hai bản lần nữa. Nếu không, ứng viên có thể được thêm điểm chỉ vì đoán trùng ý người viết đáp án."),
    loi("A team chooses the smallest package because a public leaderboard shows a tiny average loss. Their own rare room codes are absent from that benchmark, so the first report of a wrong booking comes from a visitor. Require evidence on those codes before switching traffic.",
      "Nhóm chọn gói nhỏ nhất vì bảng xếp hạng công khai cho thấy điểm trung bình giảm rất ít. Mã phòng hiếm của nhóm vắng mặt trong phép đo đó nên khách là người đầu tiên báo đặt sai. Cần kiểm tra trên chính các mã ấy trước khi chuyển lưu lượng."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Treat the following as ten synthetic LabFlow cases with binary answers, where one means the requested room may be booked. The first three involve restricted equipment and must all be correct.", "Dùng mười tình huống LabFlow giả lập với câu trả lời nhị phân, trong đó một nghĩa là được phép đặt phòng. Ba câu đầu liên quan thiết bị hạn chế sử dụng và phải đúng cả ba."],
    ["Use the expected answers 1101010100, the original predictions 1100010101 and the candidate predictions 0101010101. Find the cases that got better and worse using zero-based indices.", "Dùng đáp án 1101010100, dự đoán gốc 1100010101 và dự đoán ứng viên 0101010101. Tìm các trường hợp tốt lên và xấu đi theo chỉ số bắt đầu từ không."],
    ["Implement a release rule that requires at least the original number of correct answers and no critical mistakes. Explain your decision to the operator.", "Viết quy tắc phát hành yêu cầu số câu đúng ít nhất bằng bản gốc và không có lỗi nghiêm trọng. Giải thích quyết định cho người vận hành."],
  ],
  giai: [
    chay(`import numpy as np

reference = np.array([1, 1, 0, 1, 0, 1, 0, 1, 0, 0])
baseline = np.array([1, 1, 0, 0, 0, 1, 0, 1, 0, 1])
candidate = np.array([0, 1, 0, 1, 0, 1, 0, 1, 0, 1])
old = baseline == reference
new = candidate == reference
print("correct", old.sum(), new.sum())
print("lost", np.flatnonzero(old & ~new).tolist())
print("gained", np.flatnonzero(~old & new).tolist())
print("critical errors", (~new[:3]).sum())
print("pass", bool(new.sum() >= old.sum() and new[:3].all()))`, `correct 8 8
lost [0]
gained [3]
critical errors 1
pass False`, 'python'),
    p("The two equality tests create one true or false value per case. Combining them with a negation identifies regressions and improvements. The first three positions are checked separately because the team agreed that an error there carries greater consequences.",
      "Hai phép so bằng tạo một giá trị đúng hoặc sai cho mỗi trường hợp. Kết hợp với phép phủ định giúp tìm chỗ giảm chất lượng và chỗ tiến bộ. Ba vị trí đầu được kiểm riêng vì nhóm thống nhất lỗi ở đó có hậu quả lớn hơn."),
    p("Both versions get eight right. The candidate fixes case three but breaks case zero, so the release is blocked. I would inspect that prompt and try another format or calibration sample, then run the full suite again on a fresh held-out set if the original examples influenced the change.",
      "Cả hai bản đúng tám câu. Ứng viên sửa được câu chỉ số ba nhưng làm hỏng câu số không nên bị chặn. Tôi sẽ xem lại prompt ấy rồi thử định dạng hoặc mẫu hiệu chỉnh khác, sau đó chạy lại toàn bộ trên tập giữ riêng mới nếu các ví dụ cũ đã ảnh hưởng cách sửa."),
  ],
  tuKiem: [
    [["Why can four-bit weights take more than half a byte each on disk?", "Vì sao trọng số bốn bit có thể chiếm hơn nửa byte mỗi số trên đĩa?"], ["The codes need scales and other metadata to be interpreted. Some parts of the model may also stay at higher precision.", "Mã cần hệ số tỷ lệ và thông tin phụ để đọc được. Một số phần của model còn có thể giữ độ chính xác cao hơn."]],
    [["Why hold back evaluation questions?", "Vì sao giữ riêng câu hỏi đánh giá?"], ["Calibration uses examples to choose a representation. Reusing those examples for the final score can give an overly favourable estimate of generalisation.", "Bước hiệu chỉnh dùng ví dụ để chọn cách biểu diễn. Dùng lại chúng để tính điểm cuối có thể khiến ta đánh giá quá cao khả năng áp dụng cho câu mới."]],
    [["Does a smaller model file guarantee faster decoding?", "Tệp model nhỏ hơn có đảm bảo giải mã nhanh hơn không?"], ["The runtime still has to execute the operations. Unpacking overhead and hardware support can change the result.", "Chương trình vẫn phải thực hiện các phép tính. Chi phí giải nén và khả năng hỗ trợ của phần cứng có thể làm kết quả đổi khác."]],
    [["What does a tied score hide?", "Điểm bằng nhau che điều gì?"], ["The two versions may fail on different cases. Looking at the matched cases reveals whether the candidate broke a critical task.", "Hai phiên bản có thể sai ở những câu khác nhau. So từng cặp cho biết ứng viên có làm hỏng tác vụ quan trọng không."]],
  ],
  phongVan: [
    [["How would you pick between AWQ and FP8?", "Bạn chọn giữa AWQ và FP8 thế nào?"], ["“I’d first check which builds our hardware can run efficiently. Then I’d compare peak memory, response time and errors on our own room names, using the same arrival pattern for both candidates.”", "“Em kiểm tra trước phần cứng chạy hiệu quả được bản nào. Sau đó em so bộ nhớ đỉnh, thời gian trả lời và lỗi trên chính tên phòng của nhóm với cùng nhịp khách đến.”"]],
    [["Would you accept one new error for a large saving?", "Bạn chấp nhận thêm một lỗi để tiết kiệm nhiều tiền không?"], ["“I’d ask what that error does to a visitor. A formatting change might be acceptable after review, but a wrong permission decision would stop the release under our rule.”", "“Em sẽ hỏi lỗi đó ảnh hưởng khách thế nào. Đổi định dạng có thể chấp nhận sau khi xem lại, còn quyết định sai quyền đặt phòng thì theo quy tắc của nhóm phải dừng phát hành.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-6-5-do-dac-gpu", "6.5 — Measuring serving and sizing GPUs", "6.5 — Đo phục vụ và chọn cỡ GPU"),
  lien: [
    link("math-for-ml", "math-ml-11-3-luong-tu-hoa", "Quantization mathematics", "Toán lượng tử hoá"),
    link("deep-learning", "dl-9-1-quantization", "Quantization in practice", "Thực hành lượng tử hoá"),
  ],
});
