import { bai, p, h, loi, chay, link, lan, banDo, maTran, doiThoai } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The interviewer writes “Design a camera pickup desk” and starts the timer. You have 20 minutes. You draw a database. She asks, “What happens if two students show up with reservations for the same camera?” What should you have asked before drawing?',
    'Người phỏng vấn viết “Thiết kế quầy nhận máy ảnh” rồi bấm giờ. Bạn có 20 phút. Bạn vẽ cơ sở dữ liệu. Chị ấy hỏi “Nếu 2 sinh viên cùng mang đơn đặt một máy tới quầy thì sao?” Trước khi vẽ, bạn nên hỏi điều gì?',
  ],
  noiDung: [
    h('Find the promise in the question', 'Tìm lời hứa trong đề bài'),
    p('An architecture kata interview asks you to reason through an unfamiliar design with limited information. The interviewer may change a constraint midway. The useful skill is making assumptions visible and changing your proposal when new information arrives.',
      'Vòng phỏng vấn bài luyện kiến trúc (architecture kata) yêu cầu bạn lập luận về thiết kế mới với thông tin còn ít. Người phỏng vấn có thể đổi ràng buộc giữa chừng. Kỹ năng cần luyện là nói rõ giả định rồi điều chỉnh đề xuất khi có thông tin mới.'),
    doiThoai(
      ['Vy','What does a reservation guarantee?','Một đơn đặt bảo đảm điều gì?'],
      ['Nam','It lets a student ask for a camera. The desk decides which physical unit to issue.','Sinh viên được yêu cầu mượn máy. Quầy quyết định giao chiếc cụ thể nào.'],
      ['Vy','Can a student collect it at another desk?','Sinh viên có thể nhận ở quầy khác không?'],
      ['Nam','Yes. Both desks must see the same outcome.','Được. Cả 2 quầy phải thấy cùng kết quả.']),
    p('In the rehearsal Vy is the candidate and Nam is the interviewer. The answer changes the problem. The team must distinguish promising a camera from handing over a particular unit. If the candidate had assumed that every booking names a physical camera, the first diagram would have addressed a different question.',
      'Trong buổi tập, Vy là ứng viên còn Nam là người phỏng vấn. Câu trả lời làm thay đổi đề. Nhóm cần phân biệt lời hứa cho mượn máy với việc giao một chiếc cụ thể. Nếu Vy mặc định mọi đơn đều ghi mã máy thật, sơ đồ đầu tiên sẽ giải quyết câu hỏi khác.'),
    p('Ask who can confirm a pickup, what the student must see immediately and which failure the lab cares about most. If time is limited, ask the question that changes your design. You can record the other unknowns and return to them when the interviewer provides more information.',
      'Hãy hỏi ai được xác nhận giao máy, sinh viên cần thấy gì ngay và lab lo lỗi nào nhất. Nếu thời gian ít, ưu tiên câu hỏi làm thay đổi thiết kế. Ghi lại điều chưa rõ khác rồi quay lại khi người phỏng vấn cung cấp thêm thông tin.'),
    h('A quick C4 sketch', 'Vẽ nhanh theo C4'),
    p('C4, created by Simon Brown, offers different levels of detail. Start with a system context view. Name the people using the system, the system itself and any external systems it needs. Draw a boundary so the interviewer can tell what your team controls.',
      'C4 do Simon Brown tạo ra giúp bạn vẽ ở nhiều mức chi tiết. Bắt đầu bằng góc nhìn ngữ cảnh hệ thống. Nêu người dùng, hệ thống của nhóm và hệ thống bên ngoài cần liên hệ. Vẽ ranh giới để người phỏng vấn biết phần nào nhóm kiểm soát.'),
    banDo(['Start with people and the system boundary.', 'Bắt đầu từ người dùng và ranh giới hệ thống.'],
      [['People','Người dùng'],[['Student','Sinh viên'],['Desk staff','Nhân viên']]],
      [['System boundary','Ranh giới hệ thống'],[['Pickup desk','Quầy giao máy']]],
      [['External system','Hệ thống ngoài'],[['Student ID service','Dịch vụ thẻ sinh viên']]]),
    p('Now zoom in to a container view. A container in C4 is a running application or a data store at this level of detail. Show the desk interface, the booking application and the store. Label each connection with what it carries. A diagram with arrows but no purpose leaves the interviewer guessing.',
      'Giờ hãy phóng to góc nhìn thành phần chạy được (container view). Ở mức này, container trong C4 là ứng dụng chạy được hoặc nơi lưu dữ liệu. Hãy hiện giao diện quầy, ứng dụng đặt máy và nơi lưu. Ghi mỗi kết nối chuyển gì. Nếu sơ đồ có mũi tên mà thiếu mục đích, người phỏng vấn phải tự đoán.'),
    p('If the interviewer asks about an external identity service, say whether it was given in the prompt or introduced as an assumption. In this rehearsal the team assumes that a student ID service already exists. The interviewer can reject that assumption and ask for another design.',
      'Nếu người phỏng vấn hỏi về dịch vụ xác thực bên ngoài, hãy nói đề đã cho hay bạn tự giả định. Trong lần tập này, nhóm giả định đã có dịch vụ thẻ sinh viên. Người phỏng vấn có thể bác giả định ấy và yêu cầu cách khác.'),
    h('Trace one request before expanding', 'Theo dấu một yêu cầu trước khi mở rộng'),
    p('A student shows a booking. The desk asks whether it can hand over a camera. The team needs to distinguish a request from a completed handover. If the same request reaches the system twice, the interviewer will want to know how the second attempt is recognised.',
      'Sinh viên đưa đơn đặt. Quầy hỏi có thể giao máy chưa. Nhóm cần phân biệt yêu cầu với việc giao đã hoàn tất. Nếu cùng yêu cầu tới hệ thống 2 lần, người phỏng vấn sẽ muốn biết lần thứ hai được nhận ra thế nào.'),
    lan(['The question is where the handover becomes final.', 'Câu hỏi là lúc nào việc giao máy được chốt.'],
      [['Desk','Quầy'],['App','Ứng dụng'],['Store','Nơi lưu']],
      ['09:00',0,1,['Check order','Kiểm tra đơn']],
      ['09:01',1,2,['Read state','Đọc trạng thái']],
      ['09:02',2,1,['Pending','Đang chờ']],
      ['09:03',1,0,['Reply','Phản hồi'],'lost']),
    p('Explain the normal path first. Then interrupt it at the most interesting point. For example, the desk loses the reply after saving the handover. Ask what the staff member would do next. A retry without a clear identity can look like a fresh request.',
      'Hãy giải thích đường đi bình thường trước. Sau đó ngắt ở điểm đáng hỏi nhất. Chẳng hạn, quầy mất phản hồi sau khi lưu việc giao máy. Hãy hỏi người trực sẽ làm gì tiếp. Nếu thiếu mã nhận diện rõ ràng, lần thử lại có thể trông như yêu cầu mới.'),
    p('A diagram should help you ask a precise question. If you cannot point to where the booking is checked, add that step now. If the diagram has too many details, draw just the boundary crossed by the request and keep the rest for follow-up questions.',
      'Sơ đồ cần giúp bạn đặt câu hỏi chính xác. Nếu chưa chỉ được nơi kiểm tra đơn, hãy thêm bước ấy. Nếu sơ đồ quá nhiều chi tiết, chỉ vẽ ranh giới mà yêu cầu đi qua rồi để phần còn lại cho câu hỏi tiếp theo.'),
    h('Use a small example to test your explanation', 'Dùng ví dụ nhỏ để kiểm tra lời giải thích'),
    p('The Java 21 example prints a short history for two requests. The first desk collects the camera. The second desk has asked for it but has no recorded collection. Before running the file, decide which lines prove a handover and which only show a request.',
      'Ví dụ Java 21 in lịch sử ngắn của 2 yêu cầu. Quầy đầu đã giao máy. Quầy thứ hai đã yêu cầu nhưng chưa có dòng giao máy. Trước khi chạy, hãy chọn dòng nào chứng minh việc giao và dòng nào chỉ ghi yêu cầu.'),
    chay('Desk.java', `import java.util.*;

class Desk {
    public static void main(String[] args) {
        var events = List.of("A:requested", "B:requested", "A:collected");
        for (String event : events) {
            System.out.println(event);
        }
        long requests = events.stream().filter(e -> e.endsWith(":requested")).count();
        long collections = events.stream().filter(e -> e.endsWith(":collected")).count();
        System.out.println("requests=" + requests);
        System.out.println("collections=" + collections);
    }
}`, `A:requested
B:requested
A:collected
requests=2
collections=1`),
    p('The last two lines count requests and collections in this sample. They do not prove that the system prevents a second handover. To test that property, the team would need to attempt two simultaneous collections and inspect the recorded outcome. Say what you would measure before claiming the system works.',
      'Hai dòng cuối đếm lượt yêu cầu và lượt giao máy trong dữ liệu mẫu. Chúng chưa chứng minh hệ thống chặn được lần giao thứ hai. Muốn kiểm tra đặc tính ấy, nhóm phải thử giao đồng thời rồi xem kết quả lưu lại. Hãy nói bạn sẽ đo gì trước khi khẳng định hệ thống hoạt động.'),
    h('A change of constraint', 'Khi đề bài đổi ràng buộc'),
    doiThoai(
      ['Nam','The network between the desks can fail during class change. What do you offer then?','Mạng giữa 2 quầy có thể đứt lúc đổi tiết. Khi ấy em cho phép làm gì?'],
      ['Vy','Can staff delay collection or must both desks keep issuing equipment?','Nhân viên có thể hoãn giao hay cả 2 quầy vẫn phải tiếp tục giao máy?'],
      ['Nam','The desk can delay a collection, but students must still be able to return a camera.','Quầy có thể hoãn giao, nhưng sinh viên vẫn phải trả được máy.']),
    p('This is the moment to revise the drawing. Mark the broken connection. Explain which promise can still be kept and which must wait. State a tradeoff in plain language. If the desk waits for confirmation, a student may miss the start of class. If the desk proceeds on an old copy, it may promise a camera that is already gone.',
      'Đây là lúc sửa sơ đồ. Đánh dấu kết nối bị đứt. Giải thích lời hứa nào còn giữ được và việc nào phải chờ. Nêu đánh đổi bằng lời dễ hiểu. Nếu quầy đợi xác nhận, sinh viên có thể lỡ đầu buổi. Nếu quầy dựa vào bản cũ, họ có thể hứa giao máy đã có người nhận.'),
    maTran(['The highlighted case needs an explicit decision.', 'Ô tô đậm cần quyết định rõ ràng.'],
      [['Connected','Có mạng'],['Offline','Mất mạng']],
      [['Collect','Nhận máy'],['Return','Trả máy']],
      [[['Check ID','Kiểm tra mã'],['May wait','Có thể hoãn']],[['Record','Ghi nhận'],['Must accept','Phải nhận']]],[[1,1]]),
    p('The interviewer may be testing whether you can adapt. Keep the earlier decision visible and explain why the new one differs. Ask which other parts of the system still depend on the old assumption. That is often more useful than drawing an entirely new diagram.',
      'Người phỏng vấn có thể đang xem khả năng thích ứng. Hãy giữ quyết định trước trên bảng rồi giải thích vì sao lựa chọn mới khác đi. Hỏi phần nào còn phụ thuộc giả định cũ. Cách ấy thường hữu ích hơn vẽ lại cả sơ đồ.'),
    h('Use the last minutes well', 'Dùng những phút cuối hiệu quả'),
    p('In a 20-minute rehearsal, try spending the first 3 minutes on questions and 5 minutes on the diagram. Use the next 7 minutes to trace the normal path and one failure. Keep the last 5 minutes for a changed constraint and a summary. These are practice times. Follow the interviewer’s directions in the real session.',
      'Trong lần tập 20 phút, thử dành 3 phút đầu để hỏi và 5 phút để vẽ. Dùng 7 phút tiếp theo lần theo đường bình thường và một sự cố. Chừa 5 phút cuối cho ràng buộc mới và phần tóm tắt. Đây là lịch tập. Khi phỏng vấn thật, hãy theo hướng dẫn của người phỏng vấn.'),
    p('A common problem is spending half the session drawing boxes that never appear in the discussion. Before adding an element, ask which requirement needs it. If the answer is “we always use this”, leave it off the first sketch. You can add it when the interviewer gives you a reason.',
      'Một lỗi thường gặp là mất nửa buổi để vẽ những ô chẳng bao giờ được nhắc tới. Trước khi thêm thành phần, hãy hỏi yêu cầu nào cần nó. Nếu câu trả lời chỉ là “nhóm em luôn dùng”, hãy để nó ngoài bản vẽ đầu. Bạn có thể thêm khi người phỏng vấn đưa ra lý do.'),
    p('Another problem is forgetting to close the loop. The interviewer asked about two students. End by pointing to the place where the desk makes a decision and the evidence it will keep. If the case remains unresolved, describe the next test you would run and the result you would expect.',
      'Một lỗi khác là quên quay lại câu hỏi đầu. Người phỏng vấn đã hỏi về 2 sinh viên. Hãy kết thúc bằng cách chỉ nơi quầy ra quyết định và bằng chứng sẽ giữ. Nếu tình huống chưa giải quyết xong, hãy nêu phép thử tiếp theo và kết quả mong đợi.'),
    p('If the interviewer asks for scale, clarify the busiest period and what happens during it. A queue of students at one desk may require a different design from many people browsing a catalogue. Ask whether the problem is the speed of the page or the rate at which a staff member can hand over physical equipment.',
      'Nếu người phỏng vấn hỏi về quy mô, hãy làm rõ giờ cao điểm và chuyện diễn ra lúc ấy. Một hàng sinh viên ở quầy có thể cần cách làm khác với nhiều người cùng xem danh mục. Hãy hỏi vấn đề nằm ở tốc độ trang hay tốc độ nhân viên có thể bàn giao thiết bị thật.'),
    p('Try ending with a concise statement. “My design assumes that a collection can wait during an outage. I would verify the return path with the desk before committing to it.” This tells the listener what is settled, what is open and where the next discussion should begin.',
      'Hãy thử kết thúc bằng một câu ngắn. “Thiết kế của em giả định việc nhận máy có thể chờ khi mất mạng. Em sẽ kiểm tra đường trả máy với quầy trước khi cam kết.” Người nghe biết điều gì đã rõ, điều gì còn mở và buổi trao đổi tiếp theo nên bắt đầu từ đâu.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('Use the five-person team to practise. One candidate draws, one interviewer supplies constraints, two people play students and staff, and one records open questions. Start with the familiar LabFlow transaction in one application and database. Add an outage only after the candidate explains the normal path.',
      'Dùng nhóm 5 người để luyện. Một bạn làm ứng viên vẽ sơ đồ, một bạn đưa ràng buộc, hai bạn đóng vai sinh viên và nhân viên, một bạn ghi câu hỏi còn mở. Bắt đầu từ giao dịch quen thuộc của LabFlow trong một ứng dụng và một cơ sở dữ liệu. Chỉ thêm sự cố khi ứng viên đã giải thích đường đi bình thường.'),
    p('When asked if you used AI in your preparation, describe what happened. You may have used it to generate a practice prompt or to criticise your diagram. State which choices and tests were your own. Follow the interviewer’s rules on tools during the session.',
      'Khi được hỏi có dùng AI để luyện không, hãy kể đúng việc đã làm. Bạn có thể đã dùng công cụ để tạo đề tập hoặc góp ý sơ đồ. Nêu lựa chọn và phép thử nào do bạn tự làm. Tuân thủ quy định dùng công cụ trong buổi phỏng vấn.'),
    p('In the next rehearsal, switch the subject to the video upload case in System Design Chapter 11. Ask what counts as a completed upload and what the viewer can do while processing continues. Compare the questions you asked at the desk with the questions you ask about video.',
      'Lần tập sau, hãy chuyển sang tình huống tải video ở Chương 11 khoá System Design. Hỏi khi nào tệp được coi là tải xong và người xem làm được gì trong lúc xử lý. So câu hỏi bạn đặt ở quầy với câu hỏi về video.'),
    p('Ask your practice partner to repeat your conclusion. If they cannot tell which choice you made, try a shorter summary.',
      'Nhờ bạn luyện cùng nhắc lại kết luận của bạn. Nếu bạn ấy chưa biết bạn chọn gì, hãy thử tóm tắt ngắn hơn.'),
    loi('Do not fill a gap in the prompt with a silent assumption. Write the assumption where the interviewer can see it.', 'Đừng âm thầm tự điền dữ kiện đề còn thiếu. Hãy viết giả định ở nơi người phỏng vấn nhìn thấy.'),
  ],
  phut: 20,
  viec: [
    ['Ask a teammate to give you a new LabFlow booking constraint.', 'Nhờ bạn cùng nhóm đưa ràng buộc mới cho LabFlow.'],
    ['Draw a context view, trace one failure and explain a tradeoff.', 'Vẽ góc nhìn ngữ cảnh, lần theo một sự cố rồi giải thích đánh đổi.'],
  ],
  goiY: ['Ask what the user must be able to do during the failure.', 'Hỏi người dùng phải làm được gì khi gặp lỗi.'],
  tuKiem: [
    [['What should the first diagram show?', 'Sơ đồ đầu cần hiện gì?'],['People, system boundary and external systems.', 'Người dùng, ranh giới và hệ thống ngoài.']],
    [['What changes when a constraint changes?', 'Ràng buộc đổi thì cần xem lại gì?'],['Check the decisions that depended on it.', 'Xem quyết định phụ thuộc ràng buộc ấy.']],
  ],
  phongVan: [
    [['How do you start with a vague prompt?', 'Đề mơ hồ thì bắt đầu thế nào?'],['I ask which promise matters most to the user.', 'Tôi hỏi lời hứa nào quan trọng nhất với người dùng.']],
    [['How do you show a tradeoff?', 'Bạn trình bày đánh đổi thế nào?'],['I show who waits and what risk the wait reduces.', 'Tôi chỉ ai phải chờ và việc chờ giúp giảm rủi ro nào.']],
    [['How do you handle a late change?', 'Bạn xử lý thay đổi cuối buổi thế nào?'],['I revise the affected path and state the new assumption.', 'Tôi sửa đường đi bị ảnh hưởng và nói rõ giả định mới.']],
  ],
  tu: [
    [['Kata','Bài luyện'],['A short design exercise.', 'Bài thiết kế ngắn.']],
    ['C4',['Views of a system at different levels.', 'Góc nhìn hệ thống ở nhiều mức.']],
    [['Constraint','Ràng buộc'],['A condition the design must satisfy.', 'Điều kiện thiết kế cần đáp ứng.']],
  ],
  tomTat: [
    ['Ask about the promise.', 'Hỏi về lời hứa.'],
    ['Sketch the boundary.', 'Phác ranh giới.'],
    ['Trace one request.', 'Lần theo một yêu cầu.'],
    ['Explain a failure.', 'Giải thích một sự cố.'],
    ['Revise when assumptions change.', 'Sửa khi giả định đổi.'],
  ],
  lien: [
    link('system-design','sysd-11-1-upload','System Design 11.1 · Upload','System Design 11.1 · Tải lên'),
    link('software-architecture','swarch-2-1-c4','2.1 · C4','2.1 · C4'),
  ],
});
