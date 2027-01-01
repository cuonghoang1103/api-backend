import { bai, duLieu, p, h, loi, chay, link, lan, maTran, doiThoai } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The team waits until Friday for Vy to approve every change. She spends the meeting pointing out forbidden imports. Nobody asks why the new booking form lets a student cancel after collecting a key. Which decision deserves Vy’s time?',
    'Nhóm chờ tới thứ 6 để Vy duyệt từng bản sửa. Cả buổi Vy chỉ ra các câu import bị cấm. Chẳng ai hỏi vì sao biểu mẫu mới cho sinh viên huỷ sau khi đã nhận chìa khoá. Theo bạn, Vy nên dành thời gian cho quyết định nào?',
  ],
  noiDung: [
    h('Two failures in one review', 'Hai lỗi trong một lần duyệt'),
    doiThoai(
      ['Huy','I saw the forbidden import when I opened the file. Why did we wait for the meeting?','Mình thấy import bị cấm ngay khi mở tệp. Sao phải đợi họp?'],
      ['Mai','The button is visible because the student has a confirmed booking.','Nút hiện vì sinh viên có đơn đã xác nhận.'],
      ['Nam','A confirmed booking can already have a key out. Did we check that?','Đơn đã xác nhận có thể đã giao chìa khoá. Mình kiểm tra chưa?'],
      ['Linh','Our examples stop at confirmation. I can add a case after pickup.','Ví dụ của mình dừng ở lúc xác nhận. Mình thêm trường hợp sau khi nhận chìa khoá được.'],
      ['Vy','I want the desk to decide what happens after pickup before we turn that case into a rule.','Mình muốn quầy quyết định việc gì xảy ra sau khi nhận chìa khoá rồi mới biến tình huống ấy thành quy tắc.']),
    p('Architecture governance means deciding who sets shared rules, how the team checks them and how it handles an exception. In a small project, the useful part is knowing where to ask a question and getting feedback before a mistake reaches the demo.',
      'Quản trị kiến trúc (architecture governance) là xác định ai đặt quy tắc chung, nhóm kiểm tra thế nào và xử lý ngoại lệ ra sao. Trong đồ án nhỏ, điều hữu ích là biết hỏi đúng nơi và nhận phản hồi trước khi lỗi lọt tới buổi trình bày.'),
    p('The two problems look similar because both are called rule violations. The import rule has a clear boundary and a checkable condition. The cancellation rule contains a question about what the lab allows. A test can enforce the answer once the lab has agreed on it.',
      'Hai vấn đề có vẻ giống nhau vì đều được gọi là vi phạm quy tắc. Luật import có ranh giới rõ và điều kiện kiểm được. Luật huỷ còn chứa câu hỏi lab cho phép làm gì. Khi lab đã thống nhất câu trả lời, phép thử mới có thể kiểm tra việc thực hiện.'),
    maTran(['Start by automating the clear, repeatable case.', 'Ô tô đậm là trường hợp nên tự động hoá trước.'],
      [['Clear rule','Đã rõ'],['Open rule','Chưa rõ']],
      [['Frequent','Hay lặp'],['Rare','Ít gặp']],
      [[['Automate','Máy kiểm'],['Discuss','Trao đổi']],[['Checklist','Danh sách'],['Ask owner','Hỏi quầy']]],[[0,0]]),
    h('Start with an example', 'Bắt đầu bằng một ví dụ'),
    p('The team wants the domain package to work without a web form. Write a short example that passes and another that fails. Use the package check from lesson 11.3. When a new member adds a forbidden dependency, they should be able to find the rule and the reason without waiting for Vy.',
      'Nhóm muốn gói nghiệp vụ hoạt động được khi không có biểu mẫu web. Hãy viết một ví dụ ngắn đạt và một ví dụ lỗi. Dùng phép kiểm gói ở bài 11.3. Khi bạn mới thêm phụ thuộc bị cấm, bạn ấy cần tìm được quy tắc và lý do mà không phải chờ Vy.'),
    p('The most useful message names the source, the target and a next action. “Booking imports a web form. Pass the room code instead.” A message that simply says “architecture failure” sends a beginner back to the reviewer for an explanation.',
      'Thông báo hữu ích nêu nơi gọi, nơi bị gọi và cách xử lý tiếp. “Booking nhập biểu mẫu web. Hãy truyền mã phòng vào.” Nếu chỉ báo “lỗi kiến trúc”, bạn mới lại phải tìm người duyệt để hỏi.'),
    p('For the cancellation case, ask the desk for two examples. One is a student who has never picked up the key. The other is a student who has it in hand. Write the expected outcomes only after the desk confirms them. Add a case where the key is returned while the phone still shows the old page.',
      'Với việc huỷ, hãy xin quầy 2 ví dụ. Một sinh viên chưa nhận chìa khoá. Bạn còn lại đang cầm chìa khoá. Chỉ ghi kết quả mong đợi sau khi quầy xác nhận. Thêm trường hợp chìa khoá đã trả trong lúc điện thoại vẫn hiện trang cũ.'),
    lan(['The question reaches the desk before it becomes a test.', 'Câu hỏi tới quầy trước khi trở thành phép kiểm.'],
      [['Team','Nhóm'],['Desk','Quầy'],['CI','CI']],
      ['09:00',0,1,['After pickup?','Đã nhận chìa?']],
      ['09:15',1,0,['Rule agreed','Chốt quy tắc']],
      ['10:00',0,2,['Add case','Thêm ca thử']],
      ['10:01',2,0,['Report result','Báo kết quả']]),
    duLieu(['The new example adds a case that was missing.', 'Ví dụ mới bổ sung trường hợp còn thiếu.'],
      'review', [['Case','Tình huống'],['Evidence','Bằng chứng']],
      [['Before','Trước'],[[['Confirmed','Đã duyệt'],['Phone test','Thử điện thoại']]]],
      [['After','Sau'],[[['Confirmed','Đã duyệt'],['Phone test','Thử điện thoại']],[['Key out','Đã giao chìa'],['Desk rule','Quy định quầy']]]]),
    h('What happens on the next change?', 'Lần sửa tiếp theo sẽ ra sao?'),
    p('A fitness function is a check for a property the team wants to keep. A continuous integration job can run it whenever code changes. If a clear rule fails, stop the change and return the evidence. If a change affects a policy that requires judgment, ask a person to review the impact.',
      'Hàm kiểm đặc tính (fitness function) là phép kiểm một điều nhóm muốn giữ. Công việc tích hợp liên tục (CI) có thể chạy phép kiểm mỗi khi mã đổi. Nếu quy tắc rõ ràng bị vi phạm, hãy dừng bản sửa và trả bằng chứng. Nếu bản sửa đụng quy định cần cân nhắc, hãy nhờ người xem ảnh hưởng.'),
    p('The Java 21 example takes three descriptions of changes. The last flag says whether a human must review a policy change. It is supplied by the author. The program does not inspect source files or infer policy from the code. Predict which case reaches a reviewer.',
      'Ví dụ Java 21 nhận 3 mô tả bản sửa. Cờ cuối cho biết có cần người duyệt thay đổi quy định không. Người sửa tự khai báo cờ ấy. Chương trình chưa đọc tệp nguồn hay suy ra quy định từ mã. Hãy đoán trường hợp nào cần chuyển cho người duyệt.'),
    chay('Gate.java', `import java.util.*;

class Gate {
    record Change(String owner, String target, boolean changesPolicy) {}

    static String review(Change c) {
        if (c.owner().equals("domain") && c.target().equals("web")) {
            return "blocked dependency";
        }
        if (c.changesPolicy()) return "human review";
        return "rule passed";
    }

    public static void main(String[] args) {
        var changes = List.of(
            new Change("domain", "web", false),
            new Change("web", "domain", true),
            new Change("web", "domain", false)
        );
        for (var change : changes) System.out.println(review(change));
    }
}`, `blocked dependency
human review
rule passed`),
    p('The first example fails the dependency check. The second respects the boundary but needs a human decision. The third passes this one rule. Ask the team what happens if an author forgets to mark a policy change. A reviewer may still need to inspect changes to sensitive files.',
      'Ví dụ đầu vi phạm luật phụ thuộc. Ví dụ thứ hai giữ đúng ranh giới nhưng cần người quyết. Ví dụ thứ ba đạt quy tắc này. Hãy hỏi chuyện gì xảy ra nếu người sửa quên đánh dấu thay đổi quy định. Người duyệt vẫn có thể cần xem các thay đổi tới tệp quan trọng.'),
    h('How much guidance is enough?', 'Hướng dẫn tới đâu là đủ?'),
    p('Imagine Linh joins the project tomorrow. Give her a working example of an input adapter and a short record of why the booking rule lives in the domain. Ask her to add a small change without help. If she stops to ask where to put it, that is a clue about what the template lacks.',
      'Giả sử ngày mai Linh mới vào nhóm. Hãy đưa bạn ấy ví dụ chạy được về phần nhận đầu vào và ghi chú ngắn giải thích vì sao quy tắc đặt phòng nằm trong nghiệp vụ. Nhờ Linh sửa một việc nhỏ mà không cần hỗ trợ. Nếu Linh phải dừng để hỏi đặt mã ở đâu, nhóm biết mẫu còn thiếu gì.'),
    p('A template is a starting point. The team can include one example, one test and a link to the decision. If the template carries old dependencies or unused features, every new module copies the problem. Ask the person who maintains it to remove outdated parts when a rule changes.',
      'Mẫu dự án là điểm bắt đầu. Nhóm có thể đưa vào một ví dụ, một phép thử và đường dẫn tới quyết định. Nếu mẫu mang phụ thuộc cũ hoặc tính năng thừa, mọi mô đun mới đều sao chép vấn đề ấy. Khi quy tắc thay đổi, hãy nhờ người giữ mẫu bỏ phần lỗi thời.'),
    doiThoai(
      ['Nam','Can we make a temporary exception for the old report?','Mình có thể cho báo cáo cũ một ngoại lệ tạm thời không?'],
      ['Vy','Which file needs it, and when can we remove it?','Tệp nào cần ngoại lệ và bao giờ bỏ được?'],
      ['Huy','Only the old reader. I’ll check it again when the new reader is ready.','Chỉ bên đọc cũ. Khi bản đọc mới sẵn sàng mình sẽ xem lại.'],
      ['Mai','Then let’s keep the rule for new files and write down the exception.','Vậy mình giữ quy tắc cho tệp mới và ghi riêng ngoại lệ nhé.']),
    p('A specific exception is easier to revisit than a disabled check. Record the exact scope, the reason, the owner and a date to review it. If the issue is urgent, agree on a temporary path and follow up after the demonstration. Keep the review visible to the team.',
      'Ngoại lệ cụ thể dễ xem lại hơn một phép kiểm bị tắt. Hãy ghi đúng phạm vi, lý do, người phụ trách và ngày xem lại. Nếu việc gấp, hãy thống nhất cách tạm thời rồi theo dõi sau buổi trình bày. Để cả nhóm thấy lịch xem lại ấy.'),
    h('What should a reviewer read?', 'Người duyệt nên đọc gì?'),
    p('Suppose the team receives a change with 30 files. Most of them contain renamed imports. One file changes what happens after someone collects a key. Ask the author to lead with that file and explain the old and new behaviour. The reviewer can then use the automatic result to decide where to spend time.',
      'Giả sử nhóm nhận bản sửa gồm 30 tệp. Phần lớn chỉ đổi tên import. Một tệp thay đổi cách xử lý sau khi có người nhận chìa khoá. Hãy nhờ tác giả đưa tệp ấy lên trước và giải thích hành vi cũ và mới. Người duyệt có thể dựa vào kết quả tự động để quyết định dành thời gian ở đâu.'),
    p('For example, the author might write “The desk requested a warning before cancellation. The booking remains confirmed until staff return the key.” A reviewer can ask whether the warning appears on both screens and whether the backend still enforces the restriction. A rule about import direction cannot answer either question.',
      'Chẳng hạn, tác giả có thể ghi “Quầy yêu cầu cảnh báo trước khi huỷ. Đơn vẫn giữ trạng thái đã xác nhận tới khi nhân viên nhận lại chìa khoá”. Người duyệt có thể hỏi cảnh báo có hiện ở cả 2 màn hình không và máy chủ còn giữ giới hạn đó không. Luật về chiều import không trả lời được 2 câu hỏi ấy.'),
    p('The reviewer should also check what happens if the change must be reversed. Can the team restore the earlier code without losing records? Does the desk need to be notified? These questions depend on the circumstances and the promises already made. They belong in the conversation about the release.',
      'Người duyệt cũng nên hỏi nếu phải quay lại thì sao. Nhóm có thể khôi phục mã cũ mà không mất dữ liệu không? Có cần báo quầy không? Những câu này phụ thuộc hoàn cảnh và lời hứa đã đưa ra. Hãy dành thời gian trao đổi chúng khi bàn việc phát hành.'),
    h('Try removing an approval step', 'Thử bỏ một bước xin duyệt'),
    p('For a week, let changes to the text on the booking card go straight to the usual code review. Keep the same access rules and tests. Record which questions still reached Vy. If a wording change could mislead students about a confirmed loan, ask the desk to review that specific wording.',
      'Trong một tuần, hãy cho các lần đổi câu chữ trên thẻ đặt phòng đi thẳng tới bước xem mã thông thường. Giữ các quy tắc truy cập và phép thử hiện có. Ghi câu hỏi nào vẫn phải chuyển tới Vy. Nếu câu chữ mới có thể khiến sinh viên hiểu nhầm đơn đã được duyệt, hãy nhờ quầy xem đúng câu ấy.'),
    p('A teammate may object that nobody will know what is happening if the approval step goes away. Ask what information they need. A daily list of policy changes may be enough for awareness. A request that changes a promise to the client may still require a named person’s agreement.',
      'Một bạn có thể lo bỏ bước xin duyệt thì chẳng ai biết nhóm đang làm gì. Hãy hỏi bạn ấy cần thông tin nào. Danh sách những lần đổi quy định trong ngày có thể đủ để theo dõi. Yêu cầu làm thay đổi cam kết với khách vẫn có thể cần một người cụ thể đồng ý.'),
    p('At the end of the week, compare the changes that went through and the ones that needed attention. If the check produced many warnings without helping anyone, revisit the rule. If it caught a genuine violation, keep the example that demonstrates why the check exists.',
      'Cuối tuần, hãy so các bản đã qua với các bản cần chú ý. Nếu bộ kiểm tạo nhiều cảnh báo mà chẳng giúp ai, hãy xem lại quy tắc. Nếu nó bắt được vi phạm thật, hãy giữ ví dụ cho thấy vì sao cần phép kiểm ấy.'),
    p('The review can end with one question for the group. What decision did a person improve this week? If the answer is a choice about user safety or a change to the contract, the team has found a useful place for human judgment.',
      'Buổi xem lại có thể kết thúc bằng một câu hỏi. Tuần này người duyệt giúp cải thiện quyết định nào? Nếu câu trả lời liên quan tới an toàn người dùng hoặc thay đổi hợp đồng, nhóm đã tìm được nơi cần con người cân nhắc.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('With one application and one database, the team can keep the ordinary booking transaction. Let one member write the example, another run the rule, a third ask the desk about exceptions and the remaining two try a change. Bring only unresolved policy questions to the review.',
      'Với một ứng dụng và một cơ sở dữ liệu, nhóm giữ giao dịch đặt phòng thường. Một bạn viết ví dụ, một bạn chạy quy tắc, bạn thứ ba hỏi quầy về ngoại lệ, 2 bạn còn lại thử sửa. Chỉ mang những câu hỏi nghiệp vụ chưa có câu trả lời tới buổi duyệt.'),
    p('Try a change that adds a new loan type. Ask whether the previous rule applies to it. If the answer is uncertain, write down the question and identify the person who can settle it. A named question in the review is more useful than a general request for approval.',
      'Hãy thử một bản sửa thêm loại thiết bị cho mượn. Hỏi quy tắc trước có áp dụng cho loại mới không. Nếu chưa chắc, hãy ghi câu hỏi và tìm người có thể trả lời. Một câu hỏi cụ thể trong buổi duyệt giúp nhóm tiến xa hơn lời nhờ phê duyệt chung chung.'),
    loi('A green check cannot settle an unasked policy question. Check what the rule actually covers before relying on it.', 'Dấu xanh chưa trả lời câu hỏi nghiệp vụ mà nhóm chưa đặt ra. Hãy xem phép kiểm thực sự bao quát điều gì.'),
    p('Keep a short list of questions the team still needs to discuss.', 'Hãy giữ danh sách ngắn những câu hỏi nhóm còn cần bàn.'),
  ],
  phut: 20,
  viec: [
    ['Pick two LabFlow rules and decide where each should be checked.', 'Chọn 2 quy tắc LabFlow rồi quyết định kiểm mỗi quy tắc ở đâu.'],
    ['Describe an exception with a scope and a review date.', 'Mô tả ngoại lệ có phạm vi và ngày xem lại.'],
  ],
  goiY: ['Ask whether you can describe a failure without consulting another person.', 'Hỏi xem bạn có mô tả được lỗi mà chưa cần hỏi người khác không.'],
  tuKiem: [
    [['Can a machine determine a new policy?', 'Máy có tự quyết quy định mới được không?'],['The team first needs an agreed rule to check.', 'Nhóm cần thống nhất quy tắc trước khi kiểm.']],
    [['Why record exceptions?', 'Vì sao ghi ngoại lệ?'],['The team can revisit a specific case without weakening every check.', 'Nhóm xem lại được trường hợp cụ thể mà vẫn giữ các phép kiểm khác.']],
  ],
  phongVan: [
    [['Which rules do you automate first?', 'Bạn tự động hoá luật nào trước?'],['I choose a clear rule that fails often enough to need quick feedback.', 'Tôi chọn quy tắc rõ, hay lặp và cần phản hồi nhanh.']],
    [['Who reviews a policy change?', 'Ai duyệt thay đổi quy định?'],['I involve the owner of the business decision.', 'Tôi mời người chịu trách nhiệm quyết định nghiệp vụ.']],
    [['What belongs in a template?', 'Mẫu dự án cần gì?'],['A working example, a test and the reason behind it.', 'Ví dụ chạy được, phép thử và lý do.']],
  ],
  tu: [
    [['Governance','Quản trị'],['Who decides and how rules are checked.', 'Ai quyết và kiểm quy tắc thế nào.']],
    [['Fitness function','Hàm kiểm đặc tính'],['A repeatable architectural check.', 'Phép kiểm kiến trúc lặp lại được.']],
    [['Exception','Ngoại lệ'],['A recorded departure from a rule.', 'Trường hợp khác quy tắc đã ghi nhận.']],
  ],
  tomTat: [
    ['Name the rule owner.', 'Nêu người giữ quy tắc.'],
    ['Automate clear checks.', 'Tự động hoá phép kiểm rõ ràng.'],
    ['Ask people about policy.', 'Hỏi người phụ trách quy định.'],
    ['Give a working example.', 'Đưa ví dụ chạy được.'],
    ['Review exceptions.', 'Xem lại ngoại lệ.'],
  ],
  lien: [
    link('software-architecture','swarch-11-3-fitness-function','11.3 · Fitness functions','11.3 · Hàm kiểm đặc tính'),
    link('software-architecture','swarch-12-2-ra-quyet-dinh','12.2 · Who decides?','12.2 · Ai quyết?'),
  ],
});
