import { bai, h, p, loi, bang, chay, link, lan, duLieu, banDo } from './_chung-v2.mjs';

export default bai({
  lead: [
    'Two students walk away from different desks with receipts for the same camera. The first desk lost its connection for 12 minutes. The second desk never saw the first loan. The lab asks your team to keep both desks useful during the next outage. What can each desk safely promise?',
    'Hai sinh viên rời 2 quầy khác nhau với biên nhận cho cùng một máy ảnh. Quầy đầu mất kết nối 12 phút. Quầy thứ hai chưa từng thấy lượt mượn đầu. Lab muốn cả 2 quầy vẫn phục vụ được trong lần mất mạng tới. Mỗi quầy có thể hứa chắc điều gì?',
  ],
  noiDung: [
    h('The assignment', 'Đề bài của nhóm'),
    p('An architecture kata is a short design exercise with constraints and a review. Your team will design a new handover feature for LabFlow. You have enough information to make a proposal and several questions to ask the lab. There is no reference design to copy.',
      'Bài luyện kiến trúc (architecture kata) là bài thiết kế ngắn có ràng buộc và phần phản biện. Nhóm bạn sẽ thiết kế tính năng giao nhận mới cho LabFlow. Đề cung cấp đủ thông tin để đề xuất phương án và để lại vài câu cần hỏi lab. Nhóm tự chọn cách làm.'),
    p('LabFlow manages a pool of 8 cameras. Each has a unique label. Students reserve a camera for a class, collect it at either desk and can return it at either desk. The staff member scans the camera label and checks the booking ID. A receipt should help the student prove what the desk accepted.',
      'LabFlow quản lý 8 máy ảnh. Mỗi máy có nhãn riêng. Sinh viên đặt máy cho giờ học, nhận ở quầy nào cũng được và có thể trả ở cả 2 quầy. Nhân viên quét nhãn máy rồi kiểm tra mã đơn. Biên nhận phải giúp sinh viên chứng minh quầy đã nhận việc gì.'),
    banDo(['The current setting, before your design.', 'Bối cảnh hiện tại trước khi nhóm thiết kế.'],
      [['People','Người dùng'],[['Students','Sinh viên'],['Staff','Nhân viên']]],
      [['Handover desks','Quầy giao nhận'],[['Desk A','Quầy A'],['Desk B','Quầy B']]],
      [['Current system','Hệ thống hiện tại'],['LabFlow',['Camera list','Danh sách máy']]]),
    p('Each desk has a scanner and a browser. Both use the same Spring Boot application and database when connected. The lab will not buy another server this term. Your five-person team has one week for a prototype. The lab wants a demonstration with sample records and a repeatable outage.',
      'Mỗi quầy có máy quét và trình duyệt. Khi có mạng, cả hai dùng chung ứng dụng Spring Boot và cơ sở dữ liệu. Học kỳ này lab chưa mua thêm máy chủ. Nhóm 5 người có một tuần làm bản thử. Lab muốn xem trình diễn với dữ liệu mẫu và một lần mất mạng có thể làm lại.'),
    h('What happened at the desks?', 'Chuyện đã xảy ra ở hai quầy'),
    p('The camera is CAM-3. At 09:00 the list shows it available. Desk A loses its connection. At 09:03 the staff member hands the camera to Linh and prints a receipt. At 09:05 Mai shows a booking at desk B. The connected system still offers CAM-3. The second desk prints another receipt before noticing that the camera is missing.',
      'Máy ảnh có mã CAM-3. Lúc 09:00, danh sách báo máy còn trống. Quầy A mất kết nối. Lúc 09:03, nhân viên giao máy cho Linh và in biên nhận. Lúc 09:05, Mai đưa đơn ở quầy B. Hệ thống đang có mạng vẫn cho chọn CAM-3. Quầy thứ hai in thêm biên nhận rồi mới phát hiện không có máy.'),
    lan(['Two receipts exist before the connection returns.', 'Đã có 2 biên nhận trước khi kết nối trở lại.'],
      [['Desk A','Quầy A'],['LabFlow','LabFlow'],['Desk B','Quầy B']],
      ['09:00',0,1,['Connection','Kết nối'],'lost'],
      ['09:03',0,0,['Receipt A','Phiếu A']],
      ['09:05',2,1,['Check CAM-3','Hỏi CAM-3']],
      ['09:05',1,2,['Available','Còn trống']],
      ['09:06',2,2,['Receipt B','Phiếu B']],
      ['09:12',0,1,['Reconnect','Nối lại']]),
    p('At 09:12 the connection returns. The staff now have to explain the disagreement to Mai and decide what to record for Linh. The lab wants to keep a trace of both desk actions. It also wants the next student to know which cameras can actually be collected.',
      'Lúc 09:12, kết nối trở lại. Nhân viên phải giải thích chênh lệch cho Mai và quyết định ghi gì cho Linh. Lab muốn giữ dấu vết thao tác ở cả 2 quầy. Người đến sau cũng cần biết máy nào thực sự có thể nhận.'),
    h('Constraints you must address', 'Các ràng buộc phải xử lý'),
    p('The lab will accept only one confirmed handover for a camera at a time. A student returning a camera during an outage must be able to leave it with a staff member and receive evidence of the return. The lab has not decided which other actions should remain available offline. Ask what the desk would be willing to postpone.',
      'Lab chỉ chấp nhận một lượt giao máy đã xác nhận cho mỗi máy tại một thời điểm. Sinh viên trả máy khi mất mạng phải có thể giao cho nhân viên và nhận bằng chứng đã trả. Lab chưa quyết định việc nào khác cần hoạt động khi mất mạng. Hãy hỏi quầy sẵn lòng hoãn việc gì.'),
    p('With a working connection, staff expect an answer within 3 seconds for a normal handover. A class change can bring 20 students to the two desks at once. The team must state how it will check that expectation. Do not assume that the network recovers at a predictable time.',
      'Khi có mạng, nhân viên mong nhận câu trả lời trong 3 giây cho lần giao máy thông thường. Lúc đổi tiết có thể có 20 sinh viên tới 2 quầy cùng lúc. Nhóm cần nêu cách kiểm tra kỳ vọng ấy. Đừng giả định mạng sẽ trở lại vào một thời điểm biết trước.'),
    p('A receipt can be photographed and shared. It must show enough information to identify the transaction without exposing the student’s phone number. Only authorised staff may change a handover. The lab needs to know who made each change if there is a dispute.',
      'Biên nhận có thể được chụp ảnh rồi chia sẻ. Nó phải đủ thông tin để nhận diện lượt giao nhận mà không lộ số điện thoại sinh viên. Chỉ nhân viên được phép mới có quyền sửa lượt giao nhận. Nếu có tranh chấp, lab cần biết ai đã thực hiện từng thay đổi.'),
    h('Questions the lab will answer', 'Các câu hỏi lab sẽ trả lời'),
    p('The desk has only one physical copy of CAM-3. Staff can inspect the label and see who is standing at the counter. They cannot see the other desk from their chair. Students may arrive with a screenshot from earlier in the day. The lab can tell you whether a receipt is a promise of collection or simply a record of a request, once you explain the choices.',
      'Quầy chỉ có một máy CAM-3 thật. Nhân viên có thể xem nhãn và biết ai đang đứng trước quầy. Từ chỗ ngồi, họ không thấy quầy bên kia. Sinh viên có thể mang ảnh chụp màn hình từ đầu ngày. Sau khi nghe các lựa chọn, lab có thể cho bạn biết biên nhận là lời hứa được nhận máy hay chỉ ghi lại một yêu cầu.'),
    p('The lab expects the staff member to explain a refusal in plain language. The desk does not want to tell a student to contact a developer. Include the words you would show on the screen when the system cannot give a definite answer. Ask the reviewer whether a student could act on that message.',
      'Lab muốn nhân viên giải thích lời từ chối bằng ngôn ngữ dễ hiểu. Quầy không muốn phải bảo sinh viên đi hỏi lập trình viên. Hãy viết câu sẽ hiện trên màn hình khi hệ thống chưa thể trả lời dứt khoát. Nhờ người chấm xem sinh viên có biết nên làm gì tiếp từ thông báo ấy không.'),
    p('For a return, the camera may be damaged. Staff need to record its condition and may need to keep it out of circulation. The lab has not specified who can clear that restriction. Write this as a question rather than inventing a permission for the prototype.',
      'Khi trả, máy ảnh có thể bị hỏng. Nhân viên cần ghi tình trạng máy và có thể phải tạm dừng cho mượn. Lab chưa nói ai có quyền cho mượn lại. Hãy ghi điều này thành câu hỏi thay vì tự đặt quyền cho bản thử.'),
    p('One more constraint comes from the class schedule. The next group may be waiting for CAM-3 while Linh is returning it. Ask whether the return alone is enough to make the camera available. Explain which part of the proposal would change if staff had to inspect the camera first.',
      'Còn một ràng buộc từ lịch học. Nhóm tiếp theo có thể đang chờ CAM-3 trong lúc Linh trả máy. Hãy hỏi chỉ cần nhận máy về là có thể cho mượn tiếp chưa. Giải thích phần nào trong phương án sẽ thay đổi nếu nhân viên phải kiểm tra máy trước.'),
    p('When the lab has no answer yet, make the uncertainty explicit in your proposal. Show how the team could test the choice using a sample handover. A reviewer should be able to distinguish a lab requirement from an assumption made for the first demonstration.',
      'Khi lab chưa trả lời, hãy nêu rõ điều chưa chắc trong phương án. Chỉ ra cách nhóm có thể thử lựa chọn ấy bằng một lượt giao máy mẫu. Người chấm cần phân biệt được yêu cầu của lab với giả định của nhóm cho buổi trình bày đầu tiên.'),
    h('What to bring to the review', 'Nhóm cần mang gì tới buổi phản biện?'),
    p('Bring one diagram of the system boundary and a second diagram for the failure. Show what each desk knows during the outage. Label any assumptions about the camera’s physical location, the browser and the staff member. Explain how the team would notice that an assumption is wrong.',
      'Mang một sơ đồ ranh giới hệ thống và một sơ đồ diễn biến khi lỗi. Chỉ ra mỗi quầy biết gì trong lúc mất mạng. Ghi giả định về vị trí thật của máy, trình duyệt và nhân viên. Giải thích cách nhóm phát hiện một giả định không đúng.'),
    p('Write a short decision record for one difficult choice. Include the alternative you considered, the benefit of your choice and the cost someone will bear. Name a condition that would cause you to revisit it. Use the same record to explain what will fit in the prototype and what must wait.',
      'Viết bản ghi quyết định ngắn cho một lựa chọn khó. Nêu phương án đã cân nhắc, lợi ích của lựa chọn và cái giá một bên phải chịu. Chỉ ra điều kiện khiến nhóm xem lại. Dùng bản ghi ấy để giải thích phần nào làm được trong bản thử và phần nào phải chờ.'),
    p('Prepare a table of cases with an expected observation for each. The table below lists situations to include. Your team must supply the expected behaviour and the evidence that would show it happened. Include both a normal case and a case that makes your preferred design uncomfortable.',
      'Chuẩn bị bảng tình huống, mỗi dòng có kết quả mong đợi quan sát được. Bảng dưới liệt kê các trường hợp cần có. Nhóm tự điền cách hệ thống phải phản ứng và bằng chứng cho thấy việc ấy đã xảy ra. Hãy thêm cả trường hợp thông thường lẫn tình huống gây khó cho phương án nhóm thích.'),
    duLieu(['The team fills in the missing observations.', 'Nhóm tự điền các kết quả còn thiếu.'],
      'LabFlow', [['Case','Mã'],['Event','Sự kiện'],['Expected','Mong đợi']],
      [['Review list','Danh sách thử'],[
        ['C1',['Two desks','Hai quầy'],'…'],['C2',['Lost reply','Mất tin'],'…'],['C3',['Return','Trả máy'],'…']]]),
    h('Check the test plan', 'Kiểm tra kế hoạch thử'),
    p('The Java 21 file below checks whether each sample case names an observable result. It uses a small set of practice inputs separate from your assignment. It cannot judge whether the proposed result is correct. Replace the examples with your own and see which cases still need discussion.',
      'Tệp Java 21 dưới đây kiểm tra từng tình huống mẫu đã nêu kết quả quan sát được chưa. Mã dùng dữ liệu luyện tập riêng. Nó chưa thể đánh giá kết quả đề xuất có đúng không. Hãy thay ví dụ bằng tình huống của nhóm rồi xem chỗ nào còn cần bàn.'),
    chay('Cases.java', `import java.util.*;

class Cases {
    record Case(String id, String event, String expected) {}

    public static void main(String[] args) {
        var cases = List.of(
            new Case("C1", "two requests", "one owner"),
            new Case("C2", "lost reply", ""),
            new Case("C3", "desk offline", "show last update")
        );
        for (var item : cases) {
            if (item.expected().isBlank()) {
                System.out.println(item.id() + " needs an observable result");
            }
        }
        System.out.println("cases=" + cases.size());
    }
}`, `C2 needs an observable result
cases=3`),
    p('The checker finds the missing observation for C2. A vague phrase such as “works normally” would pass this small check. Ask another team to read each row and say what they would look for on the screen, the receipt or the activity log.',
      'Bộ kiểm phát hiện C2 còn thiếu kết quả. Câu mơ hồ như “hoạt động bình thường” vẫn qua được phép kiểm nhỏ này. Hãy nhờ nhóm khác đọc từng dòng rồi nói họ sẽ tìm gì trên màn hình, biên nhận hoặc nhật ký hoạt động.'),
    h('How the review works', 'Cách phản biện'),
    p('Give the group 20 minutes to sketch its proposal. Then let one member present the hardest decision in 5 minutes. A second member plays a staff member at desk A. A third plays the student at desk B. The remaining two challenge the assumptions and record the answers.',
      'Dành 20 phút để nhóm phác thảo phương án. Sau đó một bạn trình bày quyết định khó nhất trong 5 phút. Bạn thứ hai đóng vai nhân viên quầy A. Bạn thứ ba đóng vai sinh viên ở quầy B. Hai bạn còn lại chất vấn giả định và ghi câu trả lời.'),
    p('Halfway through the review, introduce a change. Desk A reconnects while a new employee is already serving the next student. The browser has been closed and reopened. Ask the team to walk through the case again without adding equipment or assuming a perfect connection.',
      'Giữa buổi phản biện, hãy thêm một thay đổi. Quầy A nối lại mạng khi một nhân viên mới đang phục vụ sinh viên tiếp theo. Trình duyệt đã đóng rồi mở lại. Nhờ nhóm lần theo tình huống một lần nữa mà không thêm thiết bị hoặc giả định kết nối luôn tốt.'),
    p('Use the following criteria to assess the proposal. Give each criterion a judgment of met, partly met or still open. Cite a diagram, a test or a stated assumption for each judgment. The team can revise one choice after hearing the feedback.',
      'Dùng các tiêu chí dưới đây để đánh giá phương án. Với mỗi tiêu chí, ghi đạt, đạt một phần hoặc còn bỏ ngỏ. Dẫn sơ đồ, phép thử hay giả định làm căn cứ cho từng nhận xét. Nhóm có thể sửa một lựa chọn sau khi nghe góp ý.'),
    bang([['Criterion','Tiêu chí'],['Evidence to look for','Bằng chứng cần tìm']],
      [['Correctness','Độ đúng'],['Trace both claims for CAM-3.', 'Lần theo cả 2 yêu cầu với CAM-3.']],
      [['Recovery','Khôi phục'],['Explain the return after a restart.', 'Giải thích lượt trả sau khi khởi động lại.']],
      [['Privacy','Riêng tư'],['Show what a shared receipt reveals.', 'Chỉ ra thông tin lộ trên biên nhận.']],
      [['Feasibility','Khả thi'],['Fit the prototype into one week.', 'Bản thử vừa trong một tuần.']],
      [['Tradeoff','Đánh đổi'],['Identify who waits and why.', 'Nêu ai phải chờ và vì sao.']]),
    loi('A diagram that assumes a working connection throughout cannot answer the question about desk A. Ask the presenter to show the moment the connection breaks.', 'Sơ đồ giả định mạng luôn tốt chưa trả lời được câu hỏi về quầy A. Hãy nhờ người trình bày chỉ lúc mất kết nối.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('Keep the existing booking transaction for the connected case. Pick one uncertainty to test with the five-person team. After the review, record the question, the experiment and its owner. Next week, repeat the kata with a different constraint and see which parts of the proposal survive.',
      'Giữ giao dịch đặt phòng hiện có cho trường hợp có mạng. Nhóm 5 người chọn một điều chưa chắc để thử. Sau buổi phản biện, hãy ghi câu hỏi, thí nghiệm và người nhận việc. Tuần sau, đổi một ràng buộc rồi luyện lại để xem phần nào của phương án vẫn dùng được.'),
  ],
  phut: 20,
  viec: [
    ['Sketch the two diagrams and write the decision record for the camera desk.', 'Phác thảo 2 sơ đồ và viết bản ghi quyết định cho quầy máy ảnh.'],
    ['Fill in your expected outcomes and prepare one question for another team.', 'Điền kết quả mong đợi và chuẩn bị một câu hỏi cho nhóm khác.'],
  ],
  goiY: ['Ask what the receipt proves when the desk cannot reach LabFlow.', 'Hỏi biên nhận chứng minh được gì khi quầy không liên lạc được với LabFlow.'],
  tuKiem: [
    [['What is fixed by the brief?', 'Đề đã chốt điều gì?'],['The lab accepts one confirmed handover at a time.', 'Lab chỉ nhận một lượt giao đã xác nhận tại một thời điểm.']],
    [['What is still open?', 'Điều gì còn bỏ ngỏ?'],['The team must decide which other actions can continue offline.', 'Nhóm cần chọn việc nào khác có thể tiếp tục khi mất mạng.']],
  ],
  phongVan: [
    [['How do you start a kata?', 'Bạn bắt đầu kata thế nào?'],['I clarify what people must be able to do and what they can postpone.', 'Tôi làm rõ việc người dùng cần làm ngay và việc có thể hoãn.']],
    [['How do you defend a tradeoff?', 'Bạn bảo vệ đánh đổi thế nào?'],['I name who bears the cost and show a scenario that makes it visible.', 'Tôi nêu ai chịu cái giá ấy và đưa tình huống để thấy rõ.']],
    [['How do you respond to a new constraint?', 'Bạn phản ứng thế nào khi có ràng buộc mới?'],['I revisit the affected assumptions and repeat the critical test.', 'Tôi xem lại giả định bị ảnh hưởng rồi thử lại tình huống quan trọng.']],
  ],
  tu: [
    [['Kata','Bài luyện'],['Design under constraints.', 'Thiết kế có ràng buộc.']],
    [['Constraint','Ràng buộc'],['A condition the proposal must respect.', 'Điều kiện phương án phải đáp ứng.']],
    [['Review','Phản biện'],['Challenge the proposal with cases.', 'Dùng tình huống để chất vấn phương án.']],
  ],
  tomTat: [
    ['Clarify each promise.', 'Làm rõ từng lời hứa.'],
    ['Show what happens during failure.', 'Chỉ ra diễn biến lúc lỗi.'],
    ['Name the cost of a choice.', 'Nêu cái giá của lựa chọn.'],
    ['Ask for observable evidence.', 'Yêu cầu bằng chứng quan sát được.'],
    ['Repeat with a new constraint.', 'Luyện lại với ràng buộc mới.'],
  ],
  lien: [
    link('software-architecture','swarch-11-2-atam-rut-gon','11.2 · Short review','11.2 · Đánh giá rút gọn'),
    link('software-architecture','swarch-2-3-adr','2.3 · Decision records','2.3 · Bản ghi quyết định'),
  ],
});
