import { bai, maTran, p, h, loi, chay, link, lan, doiChieu, banDo, doiThoai } from './_chung-v2.mjs';

export default bai({
  lead: [
    '“We used microservices because they scale.” The interviewer asks which part of LabFlow was overloaded. Nam looks at the diagram. The only timing he has is a slow room list. How could he answer without inventing a measurement?',
    '“Nhóm em dùng microservices vì dễ mở rộng.” Người phỏng vấn hỏi phần nào của LabFlow đã quá tải. Nam nhìn sơ đồ. Số đo duy nhất bạn ấy có là thời gian tải lịch phòng chậm. Nam nên trả lời ra sao để khỏi phải bịa số liệu?',
  ],
  noiDung: [
    h('Pause at the missing fact', 'Dừng ở dữ kiện còn thiếu'),
    p('A useful answer starts with what you know. Name the goal, the relevant constraint and the decision. Then give an alternative and one observation that would make you reconsider. If a detail is missing, ask for it or say which assumption you will use. The interviewer can now challenge the reasoning.',
      'Một câu trả lời hữu ích bắt đầu từ điều bạn biết. Nêu mục tiêu, ràng buộc liên quan và quyết định. Sau đó đưa một phương án khác và một quan sát có thể khiến bạn xem lại. Nếu thiếu dữ kiện, hãy hỏi hoặc nói rõ giả định sẽ dùng. Người phỏng vấn có thể chất vấn cách lập luận ấy.'),
    doiThoai(
      ['Nam','I measured the schedule page, not the booking service under load.','Em đã đo trang lịch, chưa đo bên đặt phòng lúc chịu tải.'],
      ['Vy','Then what would you investigate before splitting the application?','Vậy trước khi tách ứng dụng, em sẽ kiểm tra gì?'],
      ['Nam','I would trace the joins and see whether the database or the page takes most of the time.','Em sẽ lần theo các phép ghép bảng rồi xem phần lớn thời gian ở cơ sở dữ liệu hay ở trang.']),
    h('Question 1 · one application or several?', 'Câu 1 · Một ứng dụng hay nhiều dịch vụ?'),
    p('Ask about team size, release frequency and independent needs. Five students share a repository and one database. Booking and equipment checks must succeed together. A modular monolith keeps modules separate inside one deployable application. Microservices let teams run and change services separately, at the cost of more communication and failure handling.',
      'Hãy hỏi quy mô đội, tần suất phát hành và nhu cầu thay đổi độc lập. Nhóm 5 sinh viên dùng chung kho mã và một cơ sở dữ liệu. Đặt phòng và kiểm tra thiết bị phải cùng thành công. Nguyên khối theo mô đun (modular monolith) tách các mô đun trong một ứng dụng triển khai chung. Vi dịch vụ (microservices) cho phép chạy và thay đổi từng dịch vụ riêng, đổi lại nhóm phải xử lý thêm liên lạc và lỗi.'),
    doiChieu(['Two options for the same booking.', 'Hai phương án cho cùng lượt đặt.'],
      [['One app','Một ứng dụng'],['Separate services','Dịch vụ riêng']],
      [['Local call','Gọi nội bộ'],['Remote call','Gọi qua mạng']],
      [['One transaction','Một giao dịch'],['Separate commits','Chốt riêng']],
      [['Check the rule','Kiểm quy tắc'],['Handle failure','Xử lý lỗi']]),
    p('A sample answer is “I would start with a modular monolith. We need one booking decision and can make it in a single transaction. If the reporting workload grows independently, I would measure it and consider separating that part first.” This answer gives the interviewer a decision and a reason to revisit it.',
      'Câu trả lời mẫu là “Em bắt đầu với nguyên khối theo mô đun. Nhóm cần một quyết định đặt phòng và có thể chốt trong một giao dịch. Nếu tải báo cáo tăng độc lập, em sẽ đo rồi cân nhắc tách phần ấy trước”. Câu trả lời cho người phỏng vấn biết bạn chọn gì và lúc nào sẽ xem lại.'),
    p('If the interviewer changes the premise to three teams releasing at different times, revisit the answer. Ask whether those teams can own their data and whether the network boundary would affect a user’s wait. Changing your answer in response to new evidence is part of the exercise.',
      'Nếu người phỏng vấn đổi giả định thành 3 đội phát hành vào các thời điểm khác nhau, hãy xem lại câu trả lời. Hỏi các đội có thể tự quản dữ liệu không và ranh giới mạng có làm người dùng đợi lâu hơn không. Thay đổi lựa chọn khi có bằng chứng mới là một phần của bài luyện.'),
    h('Question 2 · what if a reply disappears?', 'Câu 2 · Nếu phản hồi biến mất thì sao?'),
    p('The interviewer asks how to keep a booking and a loan consistent when each service commits separately. First clarify the promise. Must the student receive both or can they keep the room without the camera? The answer determines whether the team must release the room when the equipment desk refuses.',
      'Người phỏng vấn hỏi cách giữ đơn đặt phòng và lượt mượn nhất quán khi mỗi dịch vụ chốt riêng. Hãy làm rõ lời hứa trước. Sinh viên phải nhận cả hai hay có thể giữ phòng dù không mượn được máy ảnh? Câu trả lời quyết định nhóm có cần trả phòng khi quầy từ chối không.'),
    lan(['The caller cannot infer the outcome from a missing reply.', 'Bên gọi chưa thể suy ra kết quả khi mất phản hồi.'],
      [['Booking','Đặt phòng'],['Desk','Quầy'],['Storage','Nơi lưu']],
      ['09:00',0,1,['Reserve kit','Giữ kit']],
      ['09:01',1,2,['Save hold','Lưu khoản giữ']],
      ['09:02',1,0,['Confirmed','Đã giữ'],'lost'],
      ['09:03',0,1,['Check ID','Hỏi theo mã']]),
    p('A sample answer is “I would keep the request pending until I know what happened. If the desk explicitly refuses and the customer wanted both, I would request a room release. I would give each request a stable ID so that a retry cannot create a second reservation.”',
      'Câu trả lời mẫu là “Em giữ yêu cầu ở trạng thái chờ tới khi biết kết quả. Nếu quầy từ chối rõ ràng và khách muốn nhận cả hai, em sẽ yêu cầu trả phòng. Em dùng mã cố định cho mỗi yêu cầu để lần thử lại không tạo thêm lượt đặt”.'),
    p('If the interviewer asks about recording the next action, explain the outbox from lesson 9.3. Save the outgoing instruction with the local change. The receiver must tolerate repeated delivery. If you have only implemented a local simulation, say so and explain which failure it actually covers.',
      'Nếu được hỏi cách lưu việc kế tiếp, hãy giải thích bảng thư đi ở bài 9.3. Lưu lệnh cần gửi cùng thay đổi cục bộ. Bên nhận phải xử lý được tin trùng. Nếu chỉ làm mô phỏng trên máy, hãy nói rõ và giải thích phép thử ấy bao quát lỗi nào.'),
    h('Question 3 · where would you put the rule?', 'Câu 3 · Bạn đặt quy tắc ở đâu?'),
    p('Domain-driven design (DDD) starts from the work people do and the language they use. The word “available” can mean a room has no booking or a camera has passed inspection. Ask the desk for an example where those meanings disagree. A bounded context is a boundary inside which a term has a consistent meaning.',
      'Thiết kế hướng miền (domain-driven design, DDD) bắt đầu từ việc người dùng làm và cách họ gọi tên. Chữ “sẵn sàng” có thể nghĩa là phòng chưa có đơn hoặc máy ảnh đã qua kiểm tra. Hãy nhờ quầy kể trường hợp hai nghĩa ấy khác nhau. Ngữ cảnh có ranh giới (bounded context) là phạm vi mà một từ có nghĩa nhất quán.'),
    p('A practical answer is “I would ask who can declare the camera ready after it is returned. The booking page can show a result from the equipment desk, but the desk owns the inspection rule. I would test a returned camera that still needs repair.” This shows how the language changes a design decision.',
      'Câu trả lời thực tế là “Em sẽ hỏi ai có quyền xác nhận máy sẵn sàng sau khi trả. Trang đặt lịch có thể hiện kết quả của quầy thiết bị, còn quầy giữ quy tắc kiểm tra. Em sẽ thử với máy đã trả nhưng vẫn cần sửa”. Cách trả lời này cho thấy ngôn ngữ ảnh hưởng quyết định thiết kế thế nào.'),
    banDo(['Ask who owns the meaning of each term.', 'Hỏi ai chịu trách nhiệm về nghĩa của từng từ.'],
      [['Shared word','Từ dùng chung'],[['Available','Sẵn sàng']]],
      [['Contexts','Ngữ cảnh'],[['Room','Phòng'],['Equipment','Thiết bị']]],
      [['Evidence','Bằng chứng'],[['Free slot','Giờ trống'],['Inspection','Kiểm tra máy']]]),
    maTran(['The highlighted case tests the difference in meaning.', 'Ô tô đậm giúp kiểm tra sự khác nhau về nghĩa.'],
      [['Room free','Phòng trống'],['Room busy','Phòng bận']],
      [['Ready','Máy sẵn sàng'],['Damaged','Máy hỏng']],
      [[['Both ready','Cả hai được'],['Camera only','Chỉ có máy']],[['Room only','Chỉ có phòng'],['Neither','Đều bận']]],[[1,0]]),
    h('Question 4 · tell me about a wrong choice', 'Câu 4 · Kể về quyết định sai'),
    p('A useful story includes the original reason, the failure, the change and a way to check the result. Nam might say he kept reminders synchronous because he wanted a simple response. The phone later timed out after the booking had been saved. The team changed the design and tested the same failure again.',
      'Một câu chuyện hữu ích có lý do ban đầu, lỗi, lần sửa và cách kiểm chứng kết quả. Nam có thể kể mình giữ việc nhắc lịch đồng bộ vì muốn phản hồi đơn giản. Sau đó điện thoại hết hạn chờ khi đơn đã lưu. Nhóm đổi thiết kế rồi thử lại đúng lỗi ấy.'),
    p('Here is a small Java 21 exercise about evidence. Three replies mention two booking IDs. Count the distinct IDs before claiming there were duplicate bookings. A reply list alone cannot prove how many rows the database actually saved.',
      'Đây là bài Java 21 nhỏ về bằng chứng. Ba phản hồi nhắc tới 2 mã đơn. Hãy đếm mã khác nhau trước khi kết luận có đơn trùng. Chỉ nhìn danh sách phản hồi thì chưa biết cơ sở dữ liệu thực sự lưu bao nhiêu dòng.'),
    chay('Evidence.java', `import java.util.*;

class Evidence {
    public static void main(String[] args) {
        var receipts = List.of("BK-2", "BK-2", "BK-3");
        var distinct = new LinkedHashSet<>(receipts);
        System.out.println("replies=" + receipts.size());
        System.out.println("booking IDs=" + distinct);
        System.out.println("distinct IDs=" + distinct.size());
    }
}`, `replies=3
booking IDs=[BK-2, BK-3]
distinct IDs=2`),
    p('The output proves only what the sample contains. To tell whether BK-2 and BK-3 represent a repeated request, inspect the request IDs and the saved rows. A careful answer distinguishes what you observed from what you suspect.',
      'Kết quả chỉ chứng minh dữ liệu mẫu có gì. Muốn biết BK-2 và BK-3 có phải cùng một yêu cầu gửi lại không, hãy kiểm tra mã yêu cầu và dòng đã lưu. Câu trả lời cẩn thận phân biệt điều quan sát được với điều bạn nghi ngờ.'),
    h('When the interviewer challenges the answer', 'Khi người phỏng vấn hỏi vặn'),
    p('Suppose the interviewer asks why you did not use a distributed transaction. Ask whether both services can participate and what happens when one becomes unreachable. A shared commit protocol can keep both decisions together, but a prepared participant may have to wait. For a lab that accepts a pending order, the group can instead design steps with a compensating action.',
      'Giả sử người phỏng vấn hỏi sao bạn không dùng giao dịch phân tán. Hãy hỏi cả 2 dịch vụ có thể tham gia không và chuyện gì xảy ra khi mất liên lạc với một bên. Giao thức chốt chung có thể giữ hai quyết định đi cùng nhau, nhưng bên đã chuẩn bị có thể phải đợi. Nếu lab chấp nhận đơn đang chờ, nhóm có thể thiết kế các bước có hành động bù.'),
    p('The interviewer may ask how long the system may remain inconsistent. Do not choose a time just to fill the silence. Describe what the student sees while the outcome is unknown, ask the lab how long it can wait and identify who will intervene if the wait exceeds that limit.',
      'Người phỏng vấn có thể hỏi hệ thống được phép lệch dữ liệu bao lâu. Đừng tự chọn thời gian chỉ để lấp khoảng im lặng. Hãy mô tả sinh viên thấy gì khi chưa rõ kết quả, hỏi lab chờ được bao lâu và xác định ai can thiệp nếu quá giới hạn ấy.'),
    p('For a question about DDD, a follow-up might ask whether every context needs a separate deployment. The team can keep two contexts in one application if their code and language remain distinct. Ask what the extra deployment would buy. A boundary can be useful even when the team releases the whole application together.',
      'Với câu hỏi về DDD, người phỏng vấn có thể hỏi mỗi ngữ cảnh có cần triển khai riêng không. Nhóm có thể giữ 2 ngữ cảnh trong một ứng dụng nếu mã và cách dùng từ được phân biệt rõ. Hãy hỏi triển khai riêng giúp được việc gì. Ranh giới vẫn hữu ích khi nhóm phát hành cả ứng dụng cùng lúc.'),
    p('Try answering with a counterexample from your own project. A camera arrives at the desk damaged. The room is free but the camera cannot be issued. If one flag called available drives both decisions, the page may offer a broken camera. That is a concrete reason to keep the two decisions distinct.',
      'Hãy thử trả lời bằng ví dụ phản chứng trong dự án. Máy ảnh được trả về quầy trong tình trạng hỏng. Phòng trống nhưng máy chưa thể cho mượn. Nếu một cờ available quyết định cả hai, trang có thể cho đặt máy hỏng. Đó là lý do cụ thể để tách hai quyết định.'),
    p('After the answer, ask your practice partner which claim they would want to verify. If they point to a vague phrase, replace it with a test, a diagram or an honest open question. The next round will be easier to follow.',
      'Sau khi trả lời, hãy hỏi bạn luyện cùng muốn kiểm chứng nhận định nào. Nếu bạn ấy chỉ ra một cụm mơ hồ, hãy thay bằng phép thử, sơ đồ hoặc câu hỏi còn bỏ ngỏ. Lượt phỏng vấn sau sẽ dễ theo dõi hơn.'),
    h('What did you do yourself?', 'Bạn đã tự làm phần nào?'),
    p('If AI helped, describe the actual contribution. “I used AI to suggest failure cases. I wrote the test for the lost reply and ran it. My teammate changed the transaction. I have not tested a real broker.” If the tool also generated code, say which code and what you reviewed or changed.',
      'Nếu có dùng AI, hãy kể đúng phần hỗ trợ. “Em dùng AI để gợi ý tình huống lỗi. Em viết và chạy phép thử mất phản hồi. Bạn cùng nhóm sửa giao dịch. Em chưa thử trạm chuyển tin thật.” Nếu công cụ còn sinh mã, hãy nói rõ đoạn nào và bạn đã đọc hoặc sửa gì.'),
    p('If you did not run the code, say so. Show a design note or an example you can explain. A reviewer may ask you to change an input and predict the result. That is a good reason to understand the example rather than memorise a polished answer.',
      'Nếu chưa chạy mã, hãy nói rõ. Bạn có thể đưa ghi chú thiết kế hoặc ví dụ mình giải thích được. Người duyệt có thể yêu cầu đổi một đầu vào rồi dự đoán kết quả. Vì vậy hãy hiểu ví dụ thay vì học thuộc câu trả lời trau chuốt.'),
    loi('Avoid saying the system is faster without a measurement. State which behaviour you verified and what still needs testing.', 'Tránh nói hệ thống nhanh hơn khi chưa đo. Hãy nêu hành vi đã kiểm chứng và phần còn cần thử.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('For a team of five, let one person answer, two question the assumptions, one checks the evidence and one takes notes. Switch roles. Each person should be able to describe a change in the single application and explain why a normal database transaction was enough or where it stopped being enough.',
      'Với nhóm 5 người, một bạn trả lời, hai bạn hỏi về giả định, một bạn kiểm chứng bằng chứng và một bạn ghi chú. Hãy đổi vai. Mỗi người cần kể được một lần sửa trong ứng dụng và giải thích vì sao giao dịch thường đã đủ hoặc từ đâu nó không còn đủ nữa.'),
  ],
  phut: 20,
  viec: [
    ['Select a LabFlow design choice and prepare an answer with one alternative.', 'Chọn quyết định thiết kế LabFlow rồi chuẩn bị câu trả lời kèm một phương án khác.'],
    ['Ask a teammate to change a constraint and challenge your answer.', 'Nhờ bạn cùng nhóm đổi một ràng buộc rồi chất vấn câu trả lời.'],
  ],
  goiY: ['State which part you know from a test.', 'Nói rõ điều nào bạn biết nhờ phép thử.'],
  tuKiem: [
    [['Does a lost reply prove failure?', 'Mất phản hồi chứng minh thất bại không?'],['Check the saved state before concluding.', 'Hãy kiểm tra trạng thái đã lưu trước khi kết luận.']],
    [['What does a distinct ID count show?', 'Đếm mã khác nhau cho biết gì?'],['It counts IDs in the sample.', 'Nó đếm mã trong dữ liệu mẫu.']],
  ],
  phongVan: [
    [['When would you split a module?', 'Khi nào bạn tách mô đun?'],['I would look for a need to deploy or scale it independently.', 'Tôi xem có nhu cầu triển khai hoặc tăng tải độc lập không.']],
    [['How do you explain DDD?', 'Bạn giải thích DDD thế nào?'],['I start with a rule and ask who owns its meaning.', 'Tôi bắt đầu từ quy tắc rồi hỏi ai chịu trách nhiệm về nghĩa của nó.']],
    [['What did AI contribute?', 'AI hỗ trợ phần nào?'],['I would name the generated work and my own checks.', 'Tôi nêu phần công cụ sinh và việc mình tự kiểm.']],
  ],
  tu: [
    ['DDD',['Model the business language.', 'Mô hình hoá ngôn ngữ nghiệp vụ.']],
    [['Bounded context','Ngữ cảnh có ranh giới'],['A consistent meaning within a boundary.', 'Nghĩa nhất quán trong một phạm vi.']],
    [['Tradeoff','Đánh đổi'],['A benefit and its cost.', 'Lợi ích và cái giá đi kèm.']],
  ],
  tomTat: [
    ['Clarify the question.', 'Làm rõ câu hỏi.'],
    ['State constraints.', 'Nêu ràng buộc.'],
    ['Compare alternatives.', 'So phương án.'],
    ['Show evidence.', 'Đưa bằng chứng.'],
    ['Describe your contribution honestly.', 'Kể trung thực phần mình làm.'],
  ],
  lien: [
    link('software-architecture','swarch-9-3-outbox-inbox','9.3 · Outbox','9.3 · Thư đi'),
    link('software-architecture','swarch-6-3-bounded-context','6.3 · Bounded context','6.3 · Ranh giới ngữ cảnh'),
  ],
});
