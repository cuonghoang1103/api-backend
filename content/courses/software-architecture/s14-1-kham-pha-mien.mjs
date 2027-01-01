import { bai, p, h, loi, chay, link, lan, duLieu, banDo } from './_chung-v2.mjs';

export default bai({
  lead: [
    'Your five-person team has a whiteboard and a brief for LabFlow AI. One member wants to draw database tables. Another asks what “returned” means when a device is damaged. What should the group learn from the people who use the lab before committing to a design?',
    'Nhóm 5 người có bảng trắng và đề bài LabFlow AI. Một bạn muốn vẽ ngay bảng dữ liệu. Bạn khác hỏi “đã trả” nghĩa là gì nếu thiết bị bị hỏng. Trước khi chốt thiết kế, nhóm cần tìm hiểu điều gì từ những người dùng lab?',
  ],
  noiDung: [
    h('Your brief', 'Đề bài của nhóm'),
    p('Explore four areas of LabFlow AI. Students book lab rooms and borrow equipment. The lab collects data from connected devices and offers an AI assistant. Your task is to discover the work people do, the terms they use and the places where decisions belong. Submit a map that another team can question.',
      'Hãy khám phá 4 mảng của LabFlow AI. Sinh viên đặt phòng lab và mượn thiết bị. Lab thu dữ liệu từ thiết bị kết nối và có trợ lý AI. Nhiệm vụ của nhóm là tìm hiểu việc mọi người làm, từ họ dùng và nơi chịu trách nhiệm quyết định. Hãy nộp bản đồ mà nhóm khác có thể chất vấn.'),
    p('Did you choose your own project in Lesson 0.8? Keep it. Hand in the same documents and use the same checks throughout Chapter 14. LabFlow AI then serves as the worked example.',
      'Bạn đã chọn đề tài riêng ở Bài 0.8? Cứ giữ đề tài đó. Cả Chương 14, bạn nộp đúng các tài liệu như đề bài và tự kiểm theo cùng tiêu chí. Khi ấy LabFlow AI là ví dụ để bạn nhìn theo.'),
    p('Treat this as a discovery exercise. Do not assume that each area needs a service or that a sensor reading is a business decision. Ask the person responsible for each activity what happens on a normal day and what happens when the usual path fails.',
      'Hãy coi đây là buổi tìm hiểu. Đừng mặc định mỗi mảng cần một dịch vụ hoặc một giá trị cảm biến đã là quyết định nghiệp vụ. Hỏi người phụ trách từng hoạt động chuyện gì xảy ra vào ngày thường và khi quy trình quen thuộc gặp lỗi.'),
    h('Prepare the session', 'Chuẩn bị buổi làm việc'),
    p('Use EventStorming, the workshop format created by Alberto Brandolini, to build a timeline of events with the people doing the work. Invite someone who knows how rooms are booked and someone who handles equipment. If you cannot speak to them, mark any role-play answers as assumptions.',
      'Dùng EventStorming do Alberto Brandolini đặt ra để cùng người thực hiện công việc dựng dòng thời gian sự kiện. Hãy mời người biết cách đặt phòng và người xử lý thiết bị. Nếu chưa gặp được họ, đánh dấu câu trả lời khi đóng vai là giả định.'),
    p('Give one teammate responsibility for facilitating, one for recording questions and one for checking terms. The other two can act out the normal and exceptional journeys. Rotate the roles so the person drawing the map also has to explain a confusing term.',
      'Giao một bạn điều hành, một bạn ghi câu hỏi và một bạn kiểm tra cách dùng từ. Hai bạn còn lại có thể diễn lại tình huống bình thường và ngoại lệ. Đổi vai để người vẽ bản đồ cũng phải giải thích một từ dễ gây nhầm.'),
    h('Library example · intent and fact', 'Ví dụ thư viện · Ý định và việc đã xảy ra'),
    p('Imagine a reader asking to return a book. The librarian scans the copy and later closes the loan. The first action expresses a wish. The later entries describe things that happened. Use the timeline to ask which facts the librarian could confirm.',
      'Hãy hình dung độc giả xin trả sách. Thủ thư quét bản sách rồi đóng lượt mượn. Việc đầu thể hiện mong muốn. Các dòng sau mô tả chuyện đã xảy ra. Dùng dòng thời gian để hỏi thủ thư xác nhận được những việc nào.'),
    lan(['The library distinguishes the request from the recorded return.', 'Thư viện phân biệt yêu cầu với việc nhận sách đã ghi.'],
      [['Reader','Độc giả'],['Desk','Quầy'],['Ledger','Sổ mượn']],
      ['08:00',0,1,['Return book','Xin trả sách']],
      ['08:01',1,1,['Scan copy','Quét sách']],
      ['08:02',1,2,['Close loan','Đóng lượt']]),
    p('The small Java 21 example labels three library entries. It uses a naming convention to illustrate the question. A real workshop needs confirmation from the people who do the work. A word ending cannot establish whether a fact is true.',
      'Ví dụ Java 21 nhỏ gắn nhãn cho 3 dòng của thư viện. Mã dùng quy ước đặt tên để minh hoạ câu hỏi. Trong buổi làm việc thật, bạn cần người thực hiện xác nhận. Chỉ nhìn phần cuối tên chưa thể biết chuyện ấy có thật hay không.'),
    chay('BookWords.java', `import java.util.*;

class BookWords {
    public static void main(String[] args) {
        var events = List.of("ReturnRequested", "BookReceived", "LoanClosed");
        for (String event : events) {
            System.out.println(event + " " + (event.endsWith("Requested")
                ? "intent" : "recorded fact"));
        }
    }
}`, `ReturnRequested intent
BookReceived recorded fact
LoanClosed recorded fact`),
    p('Try a second library example. A reader puts a book into a return box. The librarian inspects it the following morning. Ask whether the time in the box and the time of inspection mean the same thing for the reader and for the desk. Keep both meanings visible until the people involved agree.',
      'Hãy thử thêm ví dụ thư viện. Độc giả bỏ sách vào hộp trả. Sáng hôm sau thủ thư kiểm tra. Hãy hỏi thời điểm bỏ vào hộp và lúc kiểm tra có cùng nghĩa với độc giả và quầy không. Giữ cả 2 cách hiểu trên bảng tới khi những người liên quan thống nhất.'),
    duLieu(['Two library notes use the same word differently.', 'Hai ghi chú thư viện dùng cùng một từ với nghĩa khác nhau.'],
      'Library', [['Speaker','Người nói'],['Returned','Đã trả']],
      [['First note','Ghi chú đầu'],[[['Reader','Độc giả'],['In box','Trong hộp']]]],
      [['After asking','Sau khi hỏi'],[[['Reader','Độc giả'],['In box','Trong hộp']],[['Desk','Quầy'],['Inspected','Đã kiểm tra']]]]),
    h('Run the discovery exercise', 'Tổ chức buổi khám phá miền'),
    p('For LabFlow, start with a real or clearly labelled hypothetical journey. Ask each participant to write events in past tense. Arrange them in time order. Mark any place where the group cannot tell which event happened first. Capture a question rather than forcing agreement.',
      'Với LabFlow, hãy bắt đầu từ hành trình thật hoặc tình huống giả định có ghi rõ. Nhờ từng người viết việc đã xảy ra. Sắp xếp theo thời gian. Đánh dấu nơi nhóm chưa biết việc nào xảy ra trước. Ghi câu hỏi thay vì ép mọi người đồng ý.'),
    p('Add the person or system that triggers each action. Mark the decision that needs a rule and the information the decision maker needs. Ask what the student sees if an action fails. Look for missing steps between the user’s request and the result that somebody can confirm.',
      'Thêm người hoặc hệ thống khởi phát từng hành động. Đánh dấu quyết định cần quy tắc và thông tin người quyết cần biết. Hỏi sinh viên thấy gì khi thao tác thất bại. Tìm bước còn thiếu giữa yêu cầu của người dùng và kết quả mà một bên có thể xác nhận.'),
    p('Cover room booking and equipment borrowing with both normal and exceptional cases. For the connected device data, ask who interprets a reading and who trusts it. For the AI assistant, ask what it may suggest, who can approve an action and what evidence a person can inspect. Record the answers as requirements or open questions.',
      'Với đặt phòng và mượn thiết bị, hãy xét cả trường hợp thường lẫn ngoại lệ. Với dữ liệu thiết bị kết nối, hỏi ai diễn giải giá trị đo và ai tin dùng nó. Với trợ lý AI, hỏi nó được đề xuất gì, ai được duyệt thao tác và con người có thể xem bằng chứng nào. Ghi câu trả lời dưới dạng yêu cầu hoặc câu hỏi còn mở.'),
    h('Classify the work', 'Phân loại công việc'),
    p('A subdomain is an area of business work. Classify the areas you discover as core, supporting or generic. For each classification, explain what makes that work important to this particular lab. Ask what would change if the lab stopped providing that capability or bought it from elsewhere.',
      'Miền con (subdomain) là một mảng công việc nghiệp vụ. Hãy phân loại các mảng tìm được thành cốt lõi, hỗ trợ hoặc phổ thông. Với mỗi lựa chọn, giải thích vì sao công việc ấy quan trọng với lab này. Hỏi chuyện gì đổi nếu lab ngừng cung cấp năng lực ấy hoặc mua từ nơi khác.'),
    p('A bounded context is a scope in which a model and its words have a consistent meaning. A context map shows how such scopes relate. Draw each proposed boundary, label what crosses it and identify the side that can change the meaning of the exchanged information.',
      'Ngữ cảnh có ranh giới (bounded context) là phạm vi trong đó mô hình và từ ngữ có nghĩa nhất quán. Bản đồ ngữ cảnh (context map) cho thấy các phạm vi liên hệ thế nào. Vẽ từng ranh giới đề xuất, ghi thông tin đi qua và chỉ bên có quyền đổi nghĩa thông tin trao đổi.'),
    banDo(['A library sketch for discussing ownership.', 'Phác thảo thư viện để bàn trách nhiệm.'],
      [['Reader request','Yêu cầu độc giả'],[['Return a copy','Trả bản sách']]],
      [['Desk vocabulary','Từ ngữ của quầy'],[['Copy received','Đã nhận sách']]],
      [['Loan vocabulary','Từ ngữ sổ mượn'],[['Loan closed','Đã đóng lượt']]]),
    p('Use the library sketch to practise asking who owns a fact. Then put it away. Your LabFlow map must come from your own workshop. For every arrow, name a sender, a receiver, the meaning of the message and what happens if the receiver cannot use it.',
      'Dùng phác thảo thư viện để tập hỏi ai chịu trách nhiệm về một sự việc. Sau đó hãy cất ví dụ đi. Bản đồ LabFlow phải xuất phát từ buổi làm việc của chính nhóm. Với mỗi mũi tên, nêu bên gửi, bên nhận, ý nghĩa tin và chuyện gì xảy ra nếu bên nhận chưa dùng được.'),
    p('Build a shared glossary from the phrases that caused real confusion. For each term, write the meaning, one example and a counterexample. If two groups use the same word differently, record both meanings and ask where translation should happen.',
      'Hãy lập bảng thuật ngữ chung từ những cụm từ thực sự gây nhầm. Với mỗi từ, ghi nghĩa, một ví dụ và một phản ví dụ. Nếu 2 nhóm dùng cùng từ theo nghĩa khác nhau, hãy ghi cả hai rồi hỏi nên chuyển nghĩa ở đâu.'),
    h('Challenge the map before submitting it', 'Chất vấn bản đồ trước khi nộp'),
    p('Give a copy to someone who was not at the workshop. Ask them to point to the source of one decision and walk along the arrows to the person who sees the result. If they need a spoken explanation, add a label or a short note to the map.',
      'Đưa bản sao cho một người không tham gia buổi làm việc. Nhờ họ chỉ nguồn gốc một quyết định rồi đi theo các mũi tên tới người thấy kết quả. Nếu phải giải thích miệng mới hiểu, hãy thêm nhãn hoặc ghi chú ngắn vào bản đồ.'),
    p('Ask the group to find two events that sound similar but may mean different things. Write each on a separate note, attach an example and ask which conditions would make it true. If nobody can explain the difference, decide whether to keep both names or combine them.',
      'Nhờ nhóm tìm 2 sự kiện nghe gần giống nhưng có thể khác nghĩa. Viết từng sự kiện lên giấy riêng, gắn ví dụ rồi hỏi điều kiện nào khiến sự kiện ấy đúng. Nếu chưa ai giải thích được khác biệt, hãy bàn xem giữ cả 2 tên hay gộp lại.'),
    p('Choose one proposed boundary and argue for moving it. Ask which terms would change meaning and who would need to coordinate more often. Record the alternative and the reason the group accepted or rejected it. The reviewer should be able to follow the argument even if they disagree.',
      'Chọn một ranh giới đề xuất rồi thử lập luận để dời nó. Hỏi từ nào sẽ đổi nghĩa và ai phải phối hợp thường xuyên hơn. Ghi phương án khác và lý do nhóm nhận hoặc bỏ nó. Người chấm cần lần theo được lập luận ngay cả khi có ý kiến khác.'),
    p('Make a separate list of decisions that require evidence you do not yet have. Note the person who can answer, the question you will ask and the part of the map that might change. Do not let a neat drawing turn a guess into a fact.',
      'Lập riêng danh sách quyết định cần bằng chứng mà nhóm chưa có. Ghi người có thể trả lời, câu hỏi sẽ hỏi và phần bản đồ có thể đổi. Đừng để một bản vẽ gọn gàng biến phỏng đoán thành sự thật.'),
    p('For the next lesson, mark the parts of the map the group is willing to implement. List the information you would need to decide whether two contexts should be built together or separately. Keep the deployment decision open until you have considered the quality goals.',
      'Để chuẩn bị cho bài sau, hãy đánh dấu phần bản đồ nhóm sẵn sàng triển khai. Liệt kê thông tin cần có để quyết định nên dựng 2 ngữ cảnh chung hay riêng. Hãy để quyết định triển khai mở tới khi xem xét các mục tiêu chất lượng.'),
    p('Finally, ask a teammate to recreate one journey using only the glossary and event notes. Record the words they had to invent. Those gaps are candidates for the next discussion with the lab.',
      'Cuối cùng, nhờ bạn cùng nhóm dựng lại một hành trình chỉ từ bảng thuật ngữ và ghi chú sự kiện. Ghi những từ bạn ấy phải tự nghĩ ra. Đó là các chỗ thiếu cần bàn trong lần gặp lab tiếp theo.'),
    p('Keep a copy of the first map with the date of the session. When you revise it, mark the change and the question that prompted it.',
      'Giữ bản đồ đầu tiên kèm ngày làm việc. Khi sửa, hãy đánh dấu chỗ đổi và câu hỏi khiến nhóm sửa chỗ ấy.'),
    p('Ask each reviewer to identify one question that the map should answer.', 'Nhờ từng người duyệt nêu một câu hỏi mà bản đồ cần trả lời được.'),
    loi('A map that copies the project’s folder tree may hide a disagreement about language. Ask the people involved to explain each label without opening the code.', 'Bản đồ chép từ cây thư mục có thể che bất đồng về cách dùng từ. Hãy nhờ người liên quan giải thích từng nhãn mà chưa mở mã.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('Run one session and keep the original notes. Ask another member to tell the story from the timeline alone. Record the first point where they get lost. Use that question to revise the map before starting the architecture work in lesson 14.2.',
      'Hãy tổ chức một buổi rồi giữ ghi chú gốc. Nhờ bạn khác kể lại câu chuyện chỉ dựa vào dòng thời gian. Ghi điểm đầu tiên khiến bạn ấy lúng túng. Dùng câu hỏi ấy để sửa bản đồ trước khi bắt đầu thiết kế ở bài 14.2.'),
  ],
  nop: [
    ['Workshop notes with participants, evidence and open questions.', 'Ghi chú buổi làm việc có người tham gia, bằng chứng và câu hỏi còn mở.'],
    ['Timelines for all four areas, including a failure case.', 'Dòng thời gian cho đủ 4 mảng, có trường hợp lỗi.'],
    ['Subdomain classifications, glossary and context map.', 'Phân loại miền con, bảng thuật ngữ và bản đồ ngữ cảnh.'],
  ],
  cham: [
    ['Each boundary has a reason tied to a real example.', 'Mỗi ranh giới có lý do gắn với ví dụ thật.'],
    ['Every arrow explains the information exchanged.', 'Mỗi mũi tên giải thích thông tin trao đổi.'],
    ['Assumptions and confirmed facts are distinguishable.', 'Phân biệt được giả định và sự việc đã xác nhận.'],
  ],
  phut: 20,
  viec: [
    ['Choose one disputed term. Ask two teammates to interpret it independently.', 'Chọn một từ còn tranh cãi. Nhờ 2 bạn giải thích riêng.'],
    ['Record both interpretations and a question for the lab.', 'Ghi 2 cách hiểu và một câu hỏi cho lab.'],
  ],
  goiY: ['Try asking when the term becomes true.', 'Hỏi từ ấy bắt đầu đúng từ thời điểm nào.'],
  tuKiem: [
    [['What is missing from your timeline?', 'Dòng thời gian của nhóm còn thiếu gì?'],['Check for steps that nobody can confirm.', 'Tìm bước chưa có ai xác nhận được.']],
    [['Does every arrow have a meaning?', 'Mỗi mũi tên đã có nghĩa chưa?'],['Ask a new reader to explain the exchange.', 'Nhờ người mới đọc giải thích việc trao đổi.']],
  ],
  phongVan: [
    [['How would you check a disputed term?', 'Bạn kiểm tra từ gây tranh cãi thế nào?'],['Use a concrete example with the people who use it.', 'Dùng ví dụ cụ thể với người sử dụng từ ấy.']],
    [['Why did you draw that boundary?', 'Vì sao bạn vẽ ranh giới đó?'],['Point to the evidence behind your proposal.', 'Chỉ ra bằng chứng cho đề xuất.']],
    [['What remains unknown?', 'Còn điều gì chưa rõ?'],['Name one question and who can answer it.', 'Nêu câu hỏi và người có thể trả lời.']],
  ],
  tu: [
    ['EventStorming',['Discover the return timeline.', 'Khám phá diễn biến trả sách.']],
    [['Context map','Bản đồ ngữ cảnh'],['Relate desk and loan vocabulary.', 'Nối cách gọi ở quầy và sổ mượn.']],
  ],
  tomTat: [
    ['Bring a real example.', 'Mang ví dụ thật.'],
    ['Record facts and questions.', 'Ghi sự việc và câu hỏi.'],
    ['Classify the work.', 'Phân loại công việc.'],
    ['Check each boundary.', 'Kiểm tra từng ranh giới.'],
    ['Submit the evidence.', 'Nộp bằng chứng.'],
  ],
  lien: [
    link('software-architecture','swarch-6-5-eventstorming','6.5 · EventStorming','6.5 · EventStorming'),
    link('software-architecture','swarch-6-4-context-map','6.4 · Context map','6.4 · Bản đồ ngữ cảnh'),
  ],
});
