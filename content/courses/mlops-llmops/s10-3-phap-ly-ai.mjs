import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai103 = bai({
  lead: ["LabFlow’s product team proposes using the assistant to rank students for access to scarce equipment. Until now it has only explained room rules. The engineer asked to approve the change needs a way to describe the new use, identify the people affected and bring the right evidence to a legal review.", "Đội sản phẩm LabFlow đề xuất dùng trợ lý xếp hạng sinh viên để phân quyền dùng thiết bị khan hiếm. Trước giờ trợ lý chỉ giải thích quy định phòng. Kỹ sư được giao duyệt thay đổi cần biết cách mô tả mục đích mới, xác định người chịu ảnh hưởng và đưa đúng bằng chứng cho người rà soát pháp lý."],
  noiDung: [
    h("Start with the decision a person experiences", "Bắt đầu từ quyết định tác động tới con người"),
    p("Imagine two students receiving different answers. One learns that the lab closes at six, while the other learns that an automated ranking has put them last on the list for a required experiment. The same language model could deliver both messages, but the second system can affect a student’s opportunity to complete the work.", "Bạn hình dung hai sinh viên nhận câu trả lời khác nhau. Một người biết phòng đóng lúc sáu giờ, người kia biết bảng xếp hạng tự động đẩy mình xuống cuối danh sách cho thí nghiệm bắt buộc. Cùng model ngôn ngữ có thể gửi hai thông báo nhưng hệ thống thứ hai có thể ảnh hưởng cơ hội hoàn thành công việc."),
    soDo(`U[Proposed use] --> P[People and decisions] --> D[Data flows] --> R[Review scope] --> E[Evidence and owner]`, `U[Mục đích đề xuất] --> P[Người và quyết định] --> D[Luồng dữ liệu] --> R[Rà soát phạm vi] --> E[Bằng chứng và người phụ trách]`),
    h("Three sources of questions", "Ba nguồn câu hỏi"),
    p("Suppose LabFlow plans a European pilot. Under the EU AI Act, Regulation (EU) 2024/1689, the reviewer needs to know where the system operates, who supplies it and what decision it makes. Annex III, point 3 covers uses such as admissions, assessment of learning outcomes, determining educational level and monitoring exams. Equipment allocation does not appear there by name.", "Giả sử LabFlow định thử ở châu Âu. Khi xem EU AI Act, tức Quy định (EU) 2024/1689, người rà soát cần biết hệ thống hoạt động ở đâu, ai cung cấp và nó quyết định việc gì. Mục 3 Phụ lục III đề cập các mục đích như tuyển sinh, đánh giá kết quả học tập, xác định trình độ và giám sát thi. Việc chia thiết bị không được nêu đích danh ở đó."),
    p("An old project plan might still say August 2, 2026 for high-risk systems. Regulation (EU) 2026/1744, published on July 24, 2026, moved the date for Annex III systems to December 2, 2027 and for high-risk systems embedded in Annex I products to August 2, 2028. The prohibitions have applied since February 2, 2025.", "Kế hoạch cũ có thể vẫn ghi mốc 02/08/2026 cho hệ thống rủi ro cao. Quy định (EU) 2026/1744 đăng công báo ngày 24/07/2026 đã lùi mốc cho hệ thống thuộc Phụ lục III tới 02/12/2027, còn hệ thống rủi ro cao gắn trong sản phẩm thuộc Phụ lục I tới 02/08/2028. Quy định về hành vi bị cấm đã áp dụng từ 02/02/2025."),
    p("A separate deadline matters if LabFlow uses a content generator already on the market before August 2, 2026. The deadline for marking generated content under Article 50(2) was December 2, 2026. Ask the reviewer to distinguish that requirement from the notice that tells a student they are talking to AI.", "Có mốc riêng nếu LabFlow dùng bộ sinh nội dung đã đưa ra thị trường trước 02/08/2026. Hạn đánh dấu nội dung sinh ra theo Điều 50(2) là 02/12/2026. Bạn nhờ người rà soát phân biệt yêu cầu này với thông báo cho sinh viên biết mình đang trò chuyện với AI."),
    p("In Vietnam, the National Assembly adopted the Law on Artificial Intelligence 134/2025/QH15 on December 10, 2025. It took effect on March 1, 2026, with implementing guidance in Decree 142/2026/NĐ-CP. Article 11 requires providers to design the interaction so users can recognize that they are dealing with AI. Article 50 of the EU AI Act addresses similar transparency concerns.", "Ở Việt Nam, Quốc hội thông qua Luật Trí tuệ nhân tạo 134/2025/QH15 ngày 10/12/2025. Luật có hiệu lực từ 01/03/2026 và có Nghị định 142/2026/NĐ-CP hướng dẫn. Điều 11 yêu cầu nhà cung cấp thiết kế để người dùng nhận biết mình đang tương tác với AI. Điều 50 của EU AI Act cũng đề cập yêu cầu minh bạch tương tự."),
    p("Even the ordinary help chatbot gives the engineer something to test. Open each channel as a student and check that the message “You’re chatting with an AI assistant” appears when the conversation begins. If the web page shows it and the mobile client misses it, the test should identify the missing channel.", "Ngay cả chatbot trợ giúp thông thường cũng có việc cho kỹ sư kiểm. Bạn mở từng kênh như một sinh viên rồi xem dòng “Bạn đang trò chuyện với trợ lý AI” có hiện khi bắt đầu hội thoại không. Nếu trang web có mà ứng dụng di động thiếu, phép kiểm phải chỉ ra kênh bị thiếu."),
    p("The Ministry of Justice describes Decision 33/2026/QĐ-TTg, effective August 15, 2026, as listing high-risk educational systems. These include self-study content based on uncontrolled sources, automated testing, assessment and ranking of learners, and monitoring or analysis of learner behavior. For listed educational systems already operating before that date, the reported deadline is September 1, 2027.", "Theo giới thiệu của Bộ Tư pháp, Quyết định 33/2026/QĐ-TTg có hiệu lực 15/08/2026 liệt kê các hệ thống giáo dục rủi ro cao. Danh mục gồm hệ thống cung cấp nội dung tự học từ nguồn dữ liệu không kiểm soát, tự động kiểm tra, đánh giá, xếp hạng người học và giám sát hoặc phân tích hành vi người học. Với hệ thống giáo dục trong danh mục đã chạy trước ngày đó, hạn hoàn thành nghĩa vụ được nêu là 01/09/2027."),
    p("Does ranking students to allocate equipment count as ranking learners in the legal sense? Put that exact question in the packet and ask the legal reviewer to check the original decision. The distinction matters because the proposed feature could affect access to a required experiment.", "Xếp hạng sinh viên để chia thiết bị có phải xếp hạng người học theo nghĩa của luật không? Bạn đưa đúng câu hỏi ấy vào hồ sơ rồi nhờ người rà soát pháp lý mở quyết định gốc để đối chiếu. Điểm này quan trọng vì tính năng đề xuất có thể ảnh hưởng quyền tham gia thí nghiệm bắt buộc."),
    p("The privacy and data law course below covers the legal detail. Here your job is to show where student information enters the system, which service receives it and what copies remain after the answer. Include traces, review queues, backups and any provider that processes a request outside your application.", "Khoá pháp luật dữ liệu cá nhân bên dưới đi sâu vào chi tiết pháp lý. Ở đây bạn chỉ rõ thông tin sinh viên vào hệ thống ở đâu, dịch vụ nào nhận và còn bản sao nào sau khi trả lời. Hãy tính cả trace, hàng đợi duyệt, sao lưu và nhà cung cấp xử lý yêu cầu ngoài ứng dụng."),
    p("Vietnam’s Personal Data Protection Law 91/2025/QH15 and Decree 356/2025/NĐ-CP both took effect on January 1, 2026. The Ministry of Justice also describes penalties under Decree 330/2026/NĐ-CP, effective August 19, 2026. Check the original decree before applying any penalty provision to a case.", "Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP cùng có hiệu lực 01/01/2026. Bộ Tư pháp cũng giới thiệu quy định xử phạt theo Nghị định 330/2026/NĐ-CP, hiệu lực 19/08/2026. Bạn cần mở nghị định gốc trước khi áp dụng điều khoản xử phạt cho một trường hợp cụ thể."),
    p("A fallback call can send a Vietnamese user’s personal data to a model API abroad, making it a cross-border transfer. Record the first transfer date. The introductory material on the law describes a 60-day deadline from that first transfer for submitting an impact assessment dossier to the specialized authority, subject to statutory exemptions. Ask the reviewer to verify the provision and any exemption in the text itself.", "Một lượt gọi dự phòng có thể gửi dữ liệu cá nhân của người dùng Việt Nam tới API model ở nước ngoài, tức chuyển dữ liệu cá nhân xuyên biên giới. Bạn ghi ngày chuyển đầu tiên. Tài liệu giới thiệu luật nêu hạn 60 ngày từ lần chuyển đầu để gửi hồ sơ đánh giá tác động tới cơ quan chuyên trách, trừ trường hợp luật miễn. Bạn nhờ người rà soát đối chiếu điều khoản và trường hợp miễn trong văn bản gốc."),
    h("Organize the engineering work with NIST AI RMF", "Tổ chức công việc kỹ thuật với NIST AI RMF"),
    p("The NIST AI Risk Management Framework 1.0, published in 2023, offers a voluntary way to organize risk management. Its four functions give the team a vocabulary for deciding who owns a risk, how to understand it, how to measure it and what to do about it. Using the framework alone cannot establish legal compliance.", "Khung quản lý rủi ro AI của NIST (AI RMF) bản 1.0 công bố năm 2023 đưa ra cách tổ chức quản lý rủi ro tự nguyện. Bốn chức năng giúp đội thống nhất ai chịu trách nhiệm, cách hiểu rủi ro, cách đo và việc cần làm. Chỉ áp dụng khung này chưa đủ để xác nhận tuân thủ pháp luật."),
    p("The four functions below come from the official version 1.0. On December 9, 2026 NIST published a draft version 2.0 under the name Super Intelligence Risk Management Framework, with comments invited through February 8, 2027. Check the NIST page again once the draft is finalized.", "Bốn chức năng dưới đây theo bản chính thức 1.0. Ngày 09/12/2026, NIST đăng dự thảo bản 2.0 mang tên Super Intelligence Risk Management Framework, nhận ý kiến đến 08/02/2027. Bạn mở lại trang NIST khi dự thảo được chốt."),
    bang(
      [["Function", "Chức năng"],["Question for LabFlow", "Câu hỏi cho LabFlow"],["Example evidence", "Ví dụ bằng chứng"]],
      [["Govern", "Govern quản trị"],["Who may approve a change of purpose?", "Ai được duyệt đổi mục đích?"],["Named decision owner and review record", "Người chịu trách nhiệm và hồ sơ duyệt"]],
      [["Map", "Map nhận diện"],["Who loses access when the ranking is wrong?", "Ai mất quyền dùng khi xếp hạng sai?"],["Workflow and affected groups", "Quy trình và nhóm chịu ảnh hưởng"]],
      [["Measure", "Measure đo lường"],["How often do eligible requests get rejected?", "Bao nhiêu yêu cầu đủ điều kiện bị từ chối?"],["Reviewed examples and group counts", "Ví dụ đã duyệt và số đếm từng nhóm"]],
      [["Manage", "Manage xử lý"],["What happens when the ranking fails?", "Xếp hạng hỏng thì sao?"],["Manual allocation procedure and drill results", "Quy trình phân thủ công và kết quả diễn tập"]],
    ),
    p("These functions interact throughout the project. A test can reveal that the team forgot a group of people in the original description. Update the map, assign an owner and repeat the test with cases from that group before deciding whether the remaining risk is acceptable.", "Các chức năng tương tác suốt dự án. Một phép kiểm có thể cho thấy đội bỏ quên một nhóm người trong mô tả ban đầu. Bạn cập nhật bản đồ, giao người phụ trách rồi lặp phép kiểm với ca thuộc nhóm đó trước khi quyết định rủi ro còn lại có chấp nhận được không."),
    loi("A team copies last year’s review because the model identifier is unchanged. The new feature uses additional records to rank people and sends the result to a different recipient. Reopen the review whenever a change alters the purpose, data flow or consequences of a decision.", "Có đội chép hồ sơ duyệt năm ngoái vì mã model vẫn vậy. Tính năng mới dùng thêm bản ghi để xếp hạng người và gửi kết quả cho bên khác. Bạn mở lại đợt rà soát khi thay đổi mục đích, luồng dữ liệu hoặc hậu quả của quyết định."),
    h("Give the reviewer something they can verify", "Đưa người duyệt thứ có thể xác minh"),
    p("A claim that the system keeps no student messages needs evidence from the actual configuration and a test of the error path. Ask an engineer to submit a fictional message, trigger a controlled failure and inspect the resulting records. A clean trace plus a raw exception log would expose a gap in the original description.", "Khẳng định hệ thống không giữ tin nhắn sinh viên cần bằng chứng từ cấu hình thực và phép kiểm đường lỗi. Bạn nhờ kỹ sư gửi tin giả lập, tạo lỗi có kiểm soát rồi xem bản ghi sinh ra. Trace sạch nhưng nhật ký ngoại lệ có nội dung thô sẽ làm lộ khoảng trống trong mô tả ban đầu."),
    h("What to ask when the answer depends on a date", "Hỏi gì khi câu trả lời phụ thuộc thời điểm?"),
    p("Keep the legal determination with the version of the system it describes. Record the source text consulted, the date of review, the assumptions about the deployment and the person who approved the decision. When a colleague later asks whether a new integration is covered, those assumptions give you a concrete list to compare against the proposed change.", "Bạn lưu nhận định pháp lý cùng phiên bản hệ thống được mô tả. Ghi văn bản đã xem, ngày rà soát, giả định về triển khai và người phê duyệt quyết định. Khi đồng nghiệp hỏi tích hợp mới có nằm trong phạm vi đã duyệt không, các giả định đó cho bạn danh sách cụ thể để đối chiếu với thay đổi đề xuất."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Prepare a review packet for two fictional uses, public help and equipment allocation. For each one, write down the decision, the affected people, the data destinations and the role that can intervene. Leave legal classifications for the reviewer.", "Chuẩn bị hồ sơ duyệt hai mục đích giả lập là trợ giúp công khai và phân thiết bị. Với mỗi mục đích, bạn ghi quyết định, người chịu ảnh hưởng, nơi nhận dữ liệu và vai trò có thể can thiệp. Phần phân loại pháp lý để người phụ trách xem xét."],
    ["In Python, represent the four NIST functions as required evidence slots. Give public help all four entries and leave the allocation case without a measurement or a recovery drill. Print the missing evidence for each case.", "Trong Python, biểu diễn bốn chức năng NIST thành các mục bằng chứng cần có. Điền đủ bốn mục cho trợ giúp công khai và để ca phân thiết bị thiếu phép đo cùng diễn tập khôi phục. In bằng chứng thiếu ở từng ca."],
    ["Add a new external provider to the public help route. Mark the data flow description stale and show that the packet needs review again. Explain what a complete packet can establish and who still needs to decide whether the change is acceptable.", "Thêm nhà cung cấp ngoài vào tuyến trợ giúp công khai. Đánh dấu mô tả luồng dữ liệu đã cũ và cho thấy hồ sơ cần duyệt lại. Giải thích hồ sơ đủ mục chứng minh được gì và ai vẫn cần quyết định có chấp nhận thay đổi không."],
  ],
  giai: [
    chay(`required = ("Govern", "Map", "Measure", "Manage")
packets = {
    "help": dict(Govern="owner", Map="flow", Measure="review", Manage="drill"),
    "allocation": dict(Govern="owner", Map="flow"),
}

def report(name):
    missing = [key for key in required if not packets[name].get(key)]
    print(name, "missing", missing, "ready_for_review", not missing)

for name in packets:
    report(name)
packets["help"]["Map"] = ""
report("help")`, `help missing [] ready_for_review True
allocation missing ['Measure', 'Manage'] ready_for_review False
help missing ['Map'] ready_for_review False`, 'python'),
    p("The first tuple lists the four evidence slots the team wants to fill. Each packet maps those names to references. The report function walks the required names, treating a missing or empty reference as a gap, and prints whether the packet is ready for review.", "Bộ giá trị đầu liệt kê bốn mục bằng chứng đội muốn điền. Mỗi hồ sơ nối tên mục với mã tài liệu. Hàm report duyệt tên bắt buộc, coi mã thiếu hoặc rỗng là khoảng trống rồi in hồ sơ đã đủ để đưa đi duyệt chưa."),
    p("The first loop finds that allocation lacks a measurement and a drill. The next assignment clears the old map for public help because the destination changed. The final call now flags that packet too. A reviewer must still open the documents to judge their contents.", "Vòng đầu phát hiện hồ sơ phân thiết bị thiếu phép đo và diễn tập. Lệnh gán tiếp theo xoá tham chiếu bản đồ cũ của trợ giúp công khai vì nơi nhận đã đổi. Lần gọi cuối báo thiếu cả hồ sơ này. Người duyệt vẫn cần mở tài liệu để xem nội dung."),
  ],
  tuKiem: [
    [
      ["Does a model name determine the regulatory category?", "Tên model có quyết định nhóm pháp lý không?"],
      ["The reviewer needs the intended use and the surrounding process. The same model can participate in very different decisions.", "Người duyệt cần biết mục đích dự kiến và quy trình xung quanh. Cùng model có thể tham gia những quyết định rất khác nhau."],
    ],
    [
      ["Where would you record a missing group?", "Bạn ghi nhóm bị bỏ sót ở đâu?"],
      ["Update the description of affected people under Map. Then include that group in the measurement plan.", "Bạn cập nhật mô tả người chịu ảnh hưởng trong Map. Sau đó đưa nhóm ấy vào kế hoạch đo."],
    ],
    [
      ["Why include backups in a data map?", "Vì sao đưa sao lưu vào bản đồ dữ liệu?"],
      ["A backup may retain information after the live record disappears. The reviewer needs to understand the entire lifecycle.", "Bản sao có thể giữ thông tin sau khi bản ghi chính biến mất. Người duyệt cần hiểu toàn bộ vòng đời."],
    ],
    [
      ["Is a complete checklist enough to launch?", "Danh sách đủ mục đã đủ để mở dịch vụ chưa?"],
      ["It gives reviewers a starting point. The evidence and applicable requirements still need a substantive assessment.", "Nó cho người duyệt điểm bắt đầu. Bằng chứng và yêu cầu áp dụng vẫn cần được đánh giá nội dung."],
    ],
  ],
  phongVan: [
    [
      ["How would you prepare for a legal review?", "Bạn chuẩn bị rà soát pháp lý thế nào?"],
      ["“I’d show the real decision path, the people affected and the destinations of the data. I’d ask the reviewer to confirm which rules apply and translate the resulting requirements into tests.”", "“Em trình bày đường ra quyết định thực, người chịu ảnh hưởng và nơi nhận dữ liệu. Em nhờ người rà soát xác nhận quy định áp dụng rồi chuyển yêu cầu thành phép kiểm.”"],
    ],
    [
      ["When would you reopen a review?", "Khi nào bạn mở lại đợt rà soát?"],
      ["“I’d reopen it when a new use changes who is affected or what happens to their data. A new provider is one example because it can change the information flow even when the user interface stays the same.”", "“Em mở lại khi mục đích mới làm đổi người chịu ảnh hưởng hoặc cách xử lý dữ liệu. Thêm nhà cung cấp là một ví dụ vì luồng thông tin có thể đổi dù giao diện giữ nguyên.”"],
    ],
  ],
  tiep: link('mlops-llmops', 'mlops-10-4-thien-lech-red-team', ["10.4 — Bias audits and authorized red teaming of your own models", "10.4 — Kiểm toán thiên lệch và red team có phép trên model của chính mình"]),
  lien: [
    link('privacy-data-law', 'pdl-3-5-cap-nhat', ["3.5 — Keeping up: how to track new laws and guidance without relying on rumours", "3.5 — Theo kịp: cách theo dõi luật và hướng dẫn mới mà không dựa vào tin đồn"]),
    link('privacy-data-law', 'pdl-1-4-vong-doi', ["1.4 — The data lifecycle: collect, use, share, store, delete", "1.4 — Vòng đời dữ liệu: thu thập, sử dụng, chia sẻ, lưu trữ, xoá"]),
  ],
});
