import { bai, h, p, loi, soDo, chay, link, bang } from "./_chung.mjs";

export default bai({
  lead: ["LabFlow’s small team has asked you to review a fictional room-booking system before a new term begins. A colleague remembers the web application and the database, but nobody can say how many credentials still work or where old attachments went. Your first deliverable is an inventory and a threat model that another engineer can use to choose the first repair.",
      "Đội nhỏ LabFlow nhờ bạn rà soát hệ thống đặt phòng giả định trước đợt đăng ký mới. Đồng nghiệp nhớ ứng dụng web và cơ sở dữ liệu nhưng chẳng ai rõ bao nhiêu thông tin xác thực còn dùng được hay tệp cũ đi đâu. Sản phẩm đầu tiên của bạn là bản kiểm kê và mô hình mối đe doạ để kỹ sư khác chọn việc cần sửa trước."],
  noiDung: [
    h("The assignment and its limits", "Phạm vi bài tập"),
    p("This exercise uses local files and fictional data. A rented server, a cloud service or a retained volume can generate charges even after a test ends, so keep the project offline. At the end, keep your sanitized notes and remove the disposable test files you created in your own workspace.",
      "Bài thực hành dùng tệp cục bộ và dữ liệu giả. Máy thuê, dịch vụ cloud hay ổ đĩa còn giữ có thể phát sinh phí cả sau lượt thử, nên bạn làm dự án ngoại tuyến. Cuối buổi, bạn giữ ghi chú đã lọc thông tin nhạy cảm và xoá các tệp thử tạm do mình tạo trong thư mục riêng."),
    p("The team describes an Ubuntu VPS running a reverse proxy, a booking API and PostgreSQL under Docker Compose. Cloudflare handles incoming web traffic, and R2 holds attachments. A separate k3s cluster runs background jobs, and the team hopes to reuse the same review method there later.",
      "Đội mô tả VPS Ubuntu chạy proxy ngược, API đặt lịch và PostgreSQL bằng Docker Compose. Cloudflare tiếp nhận lưu lượng web, R2 giữ tệp đính kèm. Một cụm k3s riêng chạy việc nền, đội muốn dùng lại cách rà soát này cho cụm về sau."),
    p("Use these descriptions as requirements for a model of your own. You may build a local mock configuration with symbolic service names, or use a fictional inventory in a text file. Mark each assumption so the reviewer can tell what the team told you and what you added to make the exercise possible.",
      "Bạn dùng mô tả ấy làm yêu cầu cho mô hình của mình. Bạn có thể dựng cấu hình giả lập cục bộ với tên dịch vụ tượng trưng hoặc dùng kiểm kê giả trong tệp văn bản. Đánh dấu từng giả định để người review biết đâu là lời đội cung cấp, đâu là phần bạn thêm để làm bài."),
    h("Find the things the diagram leaves out", "Tìm những thứ sơ đồ bỏ sót"),
    p("The operations team mentions an administrative route that only one person uses. A developer remembers a job that copies attachments before a release, and a former contractor once needed access to a test bucket. Treat these as leads to investigate in your model, with a place to record questions that remain unanswered.",
      "Đội vận hành nhắc tới đường quản trị chỉ một người dùng. Lập trình viên nhớ có job sao chép tệp trước khi phát hành, một cộng tác viên cũ từng cần truy cập bucket thử. Bạn xem đây là đầu mối cần tìm hiểu trong mô hình và dành chỗ ghi những câu hỏi còn bỏ ngỏ."),
    p("Your inventory must cover every listening port and published port in the model, including the intended audience and the component that accepts the connection. Use symbolic labels for ports and show whether the route is internal, administrative or public. Include a source for each claim, such as a line in your mock configuration or a question for the operator.",
      "Bản kiểm kê phải bao phủ mọi cổng lắng nghe và cổng công bố trong mô hình, gồm đối tượng dự kiến và thành phần nhận kết nối. Bạn dùng nhãn tượng trưng cho cổng và ghi đường đó dùng nội bộ, quản trị hay công khai. Mỗi nhận định cần có nguồn như dòng trong cấu hình giả hoặc câu hỏi cho người trực."),
    p("Give every key, token and bucket a row. For credentials, record the issuing system, purpose, permitted actions, owner, expiry and where the application obtains them. For data stores, record the type of data, intended readers, public access routes and any copies or backups that would need the same protection.",
      "Mỗi khoá, token và bucket cần có một dòng. Với thông tin xác thực, bạn ghi hệ thống cấp, mục đích, thao tác cho phép, người phụ trách, hạn và nơi ứng dụng lấy chúng. Với kho dữ liệu, bạn ghi loại dữ liệu, người được đọc, đường truy cập công khai và bản sao hay bản dự phòng cần bảo vệ tương tự."),
    h("Draw a booking from the customer’s point of view", "Vẽ lượt đặt phòng từ góc nhìn khách"),
    p("A data flow diagram shows who sends which information to whom. Start with this sketch and extend it until you can follow a booking, an attachment and one maintenance task. Label each arrow with the data it carries and the identity that the receiving component expects.",
      "Sơ đồ luồng dữ liệu cho biết ai gửi thông tin gì cho ai. Bạn bắt đầu từ bản phác này rồi mở rộng tới khi lần được một lượt đặt phòng, một tệp đính kèm và một việc bảo trì. Mỗi mũi tên cần ghi dữ liệu mang theo và danh tính mà bên nhận mong đợi."),
    soDo("U[Customer] --> E[Cloudflare]\n  E --> V[Compose services]\n  V --> D[Booking records]\n  V --> R[R2 attachments]",
      "U[Khách hàng] --> E[Cloudflare]\n  E --> V[Dịch vụ Compose]\n  V --> D[Hồ sơ đặt phòng]\n  V --> R[Tệp đính kèm R2]"),
    p("A trust boundary is a point where one component has to decide whether it can rely on another component’s identity or data. Mark those crossings on your diagram and ask what would happen if the receiving side made the wrong decision. Include at least one boundary for an operator and one for a background process.",
      "Ranh giới tin cậy là nơi một thành phần phải quyết định có thể tin danh tính hay dữ liệu từ thành phần khác hay không. Bạn đánh dấu các chỗ vượt ranh giới rồi hỏi chuyện gì xảy ra nếu bên nhận quyết định sai. Bản vẽ cần ít nhất một ranh giới cho người vận hành và một cho tiến trình nền."),
    h("Turn uncertainty into work", "Chuyển điều chưa rõ thành việc cần làm"),
    p("A threat model connects an asset with a plausible failure, its consequences and a way to reduce the risk. Write at least four scenarios across the web, storage, identity and host layers. For each, name the assumption that makes the scenario possible and a safe check that could confirm or rule it out.",
      "Mô hình mối đe doạ nối tài sản với tình huống có thể xảy ra, hậu quả và cách giảm rủi ro. Bạn viết ít nhất bốn tình huống trải qua web, lưu trữ, danh tính và máy chủ. Mỗi tình huống cần ghi giả định khiến nó có thể xảy ra và phép kiểm an toàn để xác nhận hoặc loại trừ."),
    p("Use a scale of one to three for likelihood and another for impact, and explain the meaning of each level in your submission. Rank the scenarios and justify any ties using the number of people affected, the time to detect a problem or the difficulty of recovery. Leave space for the person who will own the next step.",
      "Bạn dùng thang một đến ba cho khả năng xảy ra và một thang tương tự cho tác động, giải thích từng mức trong bài nộp. Bạn xếp hạng tình huống rồi phân xử khi bằng điểm dựa trên số người chịu ảnh hưởng, thời gian phát hiện hoặc độ khó phục hồi. Dành chỗ cho người nhận việc tiếp theo."),
    loi("A team draws only the customer journey because it assumes administrative work is rare. The diagram then gives the reviewer nowhere to record a forgotten credential or a copy of the data. Check that each row of your inventory has a place on the diagram or a reason for being outside its scope.",
      "Đội chỉ vẽ hành trình khách vì nghĩ việc quản trị ít xảy ra. Bản vẽ thế là không có chỗ ghi thông tin xác thực bị quên hay bản sao dữ liệu. Bạn kiểm từng dòng kiểm kê có chỗ trên sơ đồ hoặc có lý do nằm ngoài phạm vi."),
    h("Your worksheet", "Bảng để bạn điền"),
    bang([["Item and purpose","Mục và mục đích"],["Audience and scope","Đối tượng và phạm vi"],["Owner","Người phụ trách"],["Evidence or gap","Bằng chứng hoặc chỗ thiếu"]],
      ["…","…","…","…"],
      ["…","…","…","…"]),
    p("Use a separate copy of the table for each category and attach your risk register to it. Give each entry a stable label that you can reuse in the next four assignments. The reviewer should be able to follow a single risk from its original observation to the final report.",
      "Bạn dùng một bản bảng cho từng nhóm và đính kèm sổ rủi ro. Mỗi mục cần nhãn ổn định để dùng lại trong bốn bài tiếp theo. Người review phải lần được một rủi ro từ quan sát ban đầu đến báo cáo cuối.")
  ],
  may: true, phut: 40, duAn: true,
  viec: [
    ["Spend ten minutes drafting the inventory and tracing the booking flow. Use your own fictional identifiers, and keep a second list of items the team mentioned that still lack an owner or a source.",
      "Bạn dành mười phút lập kiểm kê và lần theo luồng đặt lịch. Dùng mã giả tự đặt và giữ thêm danh sách mục đội đã nhắc mà còn thiếu người phụ trách hoặc nguồn."],
    ["Save the small coverage check as inventory.cjs and run node inventory.cjs. Replace the two lists with labels from your model, then check whether every item you expected to find appears in the inventory. Keep the result alongside your notes and explain the limits of the comparison.",
      "Bạn lưu phép kiểm độ bao phủ thành inventory.cjs rồi chạy node inventory.cjs. Thay hai danh sách bằng nhãn trong mô hình rồi xem mọi mục dự kiến có mặt trong kiểm kê không. Bạn giữ kết quả cùng ghi chú và giải thích giới hạn phép so."],
    ["Spend the remaining time on the diagram and risk register. Ask a partner to choose one item at random and trace it through your submission, or repeat that exercise yourself after a short break.",
      "Bạn dành thời gian còn lại cho sơ đồ và sổ rủi ro. Nhờ bạn học chọn ngẫu nhiên một mục rồi lần theo bài nộp, hoặc tự làm lại sau khi nghỉ một lát."]
  ],
  giai: [
    h("A check on the paperwork", "Kiểm hồ sơ"),
    chay(`const sample = JSON.parse('{"expected":["A","B","C"],"listed":["C","A"]}');
const listed = new Set(sample.listed);
for (const item of sample.expected) {
  if (!listed.has(item)) console.log("Missing row", item);
}`,
      `Missing row B`),
    p("The first list supplies the expected labels and the second supplies the recorded ones. The set makes a repeated label count as one entry, and the loop prints a gap for each expected label it cannot find. Try an empty expected list and consider whether silence would be useful evidence in that case.",
      "Danh sách đầu cung cấp nhãn dự kiến, danh sách thứ hai cho biết nhãn đã ghi. Tập hợp tính nhãn lặp thành một mục, vòng lặp in chỗ thiếu với từng nhãn dự kiến không tìm thấy. Bạn thử để trống danh sách dự kiến rồi cân nhắc sự im lặng khi ấy có giá trị bằng chứng không."),
    h("Score your submission out of 20", "Tự chấm trên thang 20"),
    p("Award one point for each of the four parts of a row that a reviewer can trace to your work. A gap you identify and assign for follow-up counts as a documented question, while a guessed value needs an explicit assumption.",
      "Bạn chấm một điểm cho mỗi phần trong bốn phần của một dòng mà người review lần được tới bài làm. Chỗ thiếu có ghi nhận và giao người theo dõi được tính là câu hỏi đã lập hồ sơ, còn giá trị phỏng đoán cần nêu giả định."),
    bang([["Evidence to look for","Bằng chứng cần tìm"],["Points","Điểm"],["Your score","Bạn chấm"]],
      [["Listening surfaces, published routes, audiences and sources","Nơi lắng nghe, đường công bố, đối tượng và nguồn"],"4","…"],
      [["Keys, tokens, buckets and copies","Khoá, token, bucket và bản sao"],"4","…"],
      [["Booking flow, file flow, maintenance flow and trust boundaries","Luồng đặt lịch, luồng tệp, luồng bảo trì và ranh giới tin cậy"],"4","…"],
      [["Scenarios, likelihood, impact and ranking rationale","Tình huống, khả năng, tác động và lý do xếp hạng"],"4","…"],
      [["Coverage check, open questions, owners and next actions","Kiểm độ bao phủ, câu hỏi mở, người phụ trách và việc tiếp theo"],"4","…"])
  ],
  tuKiem: [
    [["What counts as evidence for an inventory row?",
      "Điều gì được tính là bằng chứng cho một dòng kiểm kê?"],
     ["A reviewer should be able to locate the source and see why it supports the claim. Record the scope of that source so a local observation stays local.",
      "Người review cần tìm được nguồn và thấy vì sao nguồn ấy hỗ trợ nhận định. Bạn ghi phạm vi nguồn để quan sát cục bộ chỉ được hiểu trong phạm vi đó."]],
    [["Where should an unknown expiry appear?",
      "Hạn chưa rõ nên ghi ở đâu?"],
     ["Keep it on the credential row as an open question. Attach an owner so the missing information can be resolved before an access review.",
      "Bạn giữ ngay trên dòng thông tin xác thực dưới dạng câu hỏi mở. Gắn người phụ trách để có thể bổ sung trước đợt xét quyền."]],
    [["What makes a threat scenario testable?",
      "Điều gì khiến tình huống có thể kiểm chứng?"],
     ["It needs a specific assumption and an observation that could change your conclusion. A broad label such as data loss leaves the reviewer guessing what to inspect.",
      "Tình huống cần giả định cụ thể và quan sát có thể làm đổi kết luận. Nhãn rộng như mất dữ liệu khiến người review phải đoán nên kiểm gì."]],
    [["How do you handle uncertainty in a ranking?",
      "Bạn xử lý độ bất định khi xếp hạng ra sao?"],
     ["State what you assumed and mark the confidence of the estimate. A reviewer can then adjust the ranking when new evidence arrives.",
      "Bạn ghi giả định và mức tin cậy của ước lượng. Người review có thể đổi thứ tự khi có bằng chứng mới."]]
  ],
  phongVan: [
    [["How would you start a review of an unfamiliar stack?",
      "Bạn bắt đầu review hệ thống lạ thế nào?"],
     ["“I’d ask for a walkthrough of one booking and one maintenance task. I’d compare those routes with the inventory and give unresolved questions to the owners who can verify them.”",
      "“Em sẽ nhờ đội dẫn qua một lượt đặt phòng và một việc bảo trì. Em so các đường đó với kiểm kê rồi chuyển câu hỏi còn bỏ ngỏ cho người có thể xác minh.”"]],
    [["How would you describe this project in an interview?",
      "Bạn giới thiệu dự án này khi phỏng vấn thế nào?"],
     ["“I’d say it was a fictional LabFlow exercise and show the diagram I actually drew. I’d pick one decision from my own notes and explain what evidence could change it.”",
      "“Em sẽ nói đây là bài tập LabFlow giả định rồi đưa sơ đồ do em vẽ. Em chọn một quyết định trong ghi chú của mình và giải thích bằng chứng nào có thể làm em đổi ý.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-11-2-siet-compose", "11.2 — Hardening the Compose stack", "11.2 — Siết cụm Compose"),
  lien: [
    link("threat-modeling", "tm-2-2-ranh-gioi", "Trust boundaries", "Ranh giới tin cậy"),
    link("threat-modeling", "tm-1-1-bon-cau-hoi", "Four questions for a threat model", "Bốn câu hỏi mô hình hoá mối đe doạ")
  ],
});
