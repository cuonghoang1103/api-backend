import { bai, h, p, loi, bang, link, soDo, chay } from './_chung.mjs';

export const bai103 = bai({
  lead: ["LabFlow’s product team proposes using the assistant to rank students for access to scarce equipment. Until now it has only explained room rules. The engineer asked to approve the change needs a way to describe the new use, identify the people affected and bring the right evidence to a legal review.", "Đội sản phẩm LabFlow đề xuất dùng trợ lý xếp hạng sinh viên để phân quyền dùng thiết bị khan hiếm. Trước giờ trợ lý chỉ giải thích quy định phòng. Kỹ sư được giao duyệt thay đổi cần biết cách mô tả mục đích mới, xác định người chịu ảnh hưởng và đưa đúng bằng chứng cho người rà soát pháp lý."],
  noiDung: [
    h("Start with the decision a person experiences", "Bắt đầu từ quyết định tác động tới con người"),
    p("Imagine two students receiving different answers. One learns that the lab closes at six, while the other learns that an automated ranking has put them last on the list for a required experiment. The same language model could deliver both messages, but the second system can affect a student’s opportunity to complete the work.", "Bạn hình dung hai sinh viên nhận câu trả lời khác nhau. Một người biết phòng đóng lúc sáu giờ, người kia biết bảng xếp hạng tự động đẩy mình xuống cuối danh sách cho thí nghiệm bắt buộc. Cùng model ngôn ngữ có thể gửi hai thông báo nhưng hệ thống thứ hai có thể ảnh hưởng cơ hội hoàn thành công việc."),
    soDo(`U[Proposed use] --> P[People and decisions] --> D[Data flows] --> R[Review scope] --> E[Evidence and owner]`, `U[Mục đích đề xuất] --> P[Người và quyết định] --> D[Luồng dữ liệu] --> R[Rà soát phạm vi] --> E[Bằng chứng và người phụ trách]`),
    p("Write what the system does in a sentence that contains a verb and an affected person. Add who can override the result, what information they see and how quickly they can act. If an operator can only accept the ranking after the equipment has already been allocated, that detail matters to the review.", "Bạn viết việc hệ thống làm thành một câu có động từ và người chịu ảnh hưởng. Ghi thêm ai có thể đổi kết quả, họ thấy thông tin gì và có thể hành động nhanh đến đâu. Nếu người vận hành chỉ có thể bấm chấp nhận sau khi thiết bị đã phân xong thì chi tiết đó rất đáng đưa vào hồ sơ."),
    h("Three sources of questions", "Ba nguồn câu hỏi"),
    p("The EU AI Act is Regulation (EU) 2024/1689. Its approach distinguishes uses and obligations by risk, including prohibited practices, high-risk systems and transparency requirements for certain uses. For a particular deployment, start by checking the intended purpose, the parties’ roles and the geographic scope against the applicable text.", "EU AI Act là Quy định (EU) 2024/1689. Cách tiếp cận phân biệt mục đích sử dụng và nghĩa vụ theo rủi ro, gồm hành vi bị cấm, hệ thống rủi ro cao và yêu cầu minh bạch cho một số trường hợp. Với triển khai cụ thể, bạn bắt đầu bằng đối chiếu mục đích dự kiến, vai trò các bên và phạm vi địa lý với văn bản áp dụng."),
    p("For LabFlow, bring a description of the allocation workflow and the consequences of getting it wrong. Ask the reviewer to examine the actual decision and the relevant provisions before assigning any category. A general label such as educational chatbot leaves too much of the workflow unexplained.", "Với LabFlow, bạn mang mô tả quy trình phân thiết bị và hậu quả khi quyết định sai. Nhờ người rà soát xem quyết định thực tế và điều khoản liên quan trước khi xếp nhóm. Nhãn chung như chatbot giáo dục bỏ qua quá nhiều chi tiết quy trình."),
    p("Vietnam has legislation on artificial intelligence and a separate legal framework for personal data. The course outline identifies the Law on Personal Data Protection 91/2025/QH15 and Decree 356/2025/NĐ-CP as texts to check. Confirm the applicable versions, dates and scope with the responsible reviewer before deriving requirements for a deployment.", "Việt Nam có luật về trí tuệ nhân tạo và khung pháp lý riêng về dữ liệu cá nhân. Đề cương khoá học nêu Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP là các văn bản cần đối chiếu. Bạn xác nhận bản áp dụng, thời điểm và phạm vi với người phụ trách trước khi rút ra yêu cầu cho triển khai."),
    p("The privacy and data law course below covers the legal detail. Here your job is to show where student information enters the system, which service receives it and what copies remain after the answer. Include traces, review queues, backups and any provider that processes a request outside your application.", "Khoá pháp luật dữ liệu cá nhân bên dưới đi sâu vào chi tiết pháp lý. Ở đây bạn chỉ rõ thông tin sinh viên vào hệ thống ở đâu, dịch vụ nào nhận và còn bản sao nào sau khi trả lời. Hãy tính cả trace, hàng đợi duyệt, sao lưu và nhà cung cấp xử lý yêu cầu ngoài ứng dụng."),
    h("Organize the engineering work with NIST AI RMF", "Tổ chức công việc kỹ thuật với NIST AI RMF"),
    p("The NIST AI Risk Management Framework 1.0, published in 2023, offers a voluntary way to organize risk management. Its four functions give the team a vocabulary for deciding who owns a risk, how to understand it, how to measure it and what to do about it. Using the framework alone cannot establish legal compliance.", "Khung quản lý rủi ro AI của NIST (AI RMF) bản 1.0 công bố năm 2023 đưa ra cách tổ chức quản lý rủi ro tự nguyện. Bốn chức năng giúp đội thống nhất ai chịu trách nhiệm, cách hiểu rủi ro, cách đo và việc cần làm. Chỉ áp dụng khung này chưa đủ để xác nhận tuân thủ pháp luật."),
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
    p("The project plan lists a pilot, a public release and a later expansion to a new group of users. Give all three dates to the reviewer. A rule may have a different application date from its publication date, and the relevant facts can change between the pilot and the release.", "Kế hoạch dự án có đợt thử, phát hành công khai rồi mở rộng sang nhóm người dùng mới. Bạn đưa cả ba mốc cho người rà soát. Ngày áp dụng một quy định có thể khác ngày công bố và tình tiết liên quan có thể đổi từ đợt thử tới lúc phát hành."),
    p("Keep the legal determination with the version of the system it describes. Record the source text consulted, the date of review, the assumptions about the deployment and the person who approved the decision. When a colleague later asks whether a new integration is covered, those assumptions give you a concrete list to compare against the proposed change.", "Bạn lưu nhận định pháp lý cùng phiên bản hệ thống được mô tả. Ghi văn bản đã xem, ngày rà soát, giả định về triển khai và người phê duyệt quyết định. Khi đồng nghiệp hỏi tích hợp mới có nằm trong phạm vi đã duyệt không, các giả định đó cho bạn danh sách cụ thể để đối chiếu với thay đổi đề xuất."),
    p("For this exercise the allocation feature remains a proposal. You can test whether the packet is complete on your laptop without processing any real student information or reaching a conclusion about the law that applies to a particular organization.", "Trong bài tập này tính năng phân thiết bị vẫn là đề xuất. Bạn có thể kiểm hồ sơ đủ mục hay chưa trên laptop mà không xử lý thông tin sinh viên thật hay kết luận luật nào áp dụng cho một tổ chức cụ thể."),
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
    p("The four names are the team’s chosen checklist for collecting evidence. The dictionary maps each function to a document reference, and the loop treats an empty reference as missing. The report says whether the packet is ready for review, leaving the substantive decision to the reviewer.", "Bốn tên là danh sách đội chọn để thu thập bằng chứng. Từ điển ánh xạ từng chức năng tới tham chiếu tài liệu, vòng lặp coi tham chiếu rỗng là thiếu. Báo cáo cho biết hồ sơ đã sẵn sàng để duyệt chưa, còn quyết định nội dung thuộc người duyệt."),
    p("The first run identifies the missing measurements and drill. The second shows why an old data map must be revisited when a recipient changes. A document reference alone gives no assurance that the document is accurate, so a reviewer still needs to inspect it.", "Lượt đầu chỉ ra phần đo và diễn tập bị thiếu. Lượt sau cho thấy vì sao phải xem lại bản đồ dữ liệu cũ khi nơi nhận đổi. Chỉ có tham chiếu chưa đảm bảo tài liệu đúng nên người duyệt vẫn phải xem nội dung."),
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
