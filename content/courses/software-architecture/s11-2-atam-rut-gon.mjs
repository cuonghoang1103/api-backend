import { bai, h, p, loi, chay, link, lan, banDo, cay, mauDien } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The group’s meeting note says “Discuss slow bookings”. The last meeting ended with 6 ideas and no owner. Tonight all five members can meet for 90 minutes. The demo is tomorrow. What would you put on the table so the group leaves with one decision it can test?',
    'Biên bản họp nhóm ghi “Bàn chuyện đặt phòng chậm”. Buổi trước kết thúc với 6 ý tưởng mà chưa ai nhận việc. Tối nay cả 5 bạn có thể gặp nhau trong 90 phút. Mai nhóm trình bày. Bạn sẽ mang gì tới buổi họp để cả nhóm ra về với một quyết định kiểm tra được?',
  ],
  noiDung: [
    h('Bring a question and a trace', 'Mang theo câu hỏi và nhật ký'),
    p('Choose one journey that matters to the demo. Mai cancels a reservation and Linh tries to take the slot. Bring the page, the two booking IDs and the times recorded by the application. Ask the team to agree on the question before opening the diagram. How soon can Linh safely book the freed slot?',
      'Chọn một hành trình quan trọng cho buổi trình bày. Mai huỷ đơn rồi Linh thử đặt lại khung giờ ấy. Hãy mang theo trang lịch, 2 mã đơn và thời gian ứng dụng đã ghi. Trước khi mở sơ đồ, hãy thống nhất câu hỏi. Sau bao lâu Linh có thể đặt khung vừa trống một cách an toàn?'),
    p('The full ATAM review in lesson 11.1 involves several groups. Here the five members borrow the scenario, priority and evidence steps for one decision. The session is a lightweight evaluation. It can expose an assumption worth checking, even if the team lacks time to settle it.',
      'Buổi ATAM đầy đủ ở bài 11.1 có nhiều nhóm tham gia. Ở đây 5 bạn mượn cách đặt tình huống, xếp ưu tiên và tìm bằng chứng để xem xét một quyết định. Đây là buổi đánh giá rút gọn. Nó giúp phát hiện giả định đáng kiểm tra ngay cả khi nhóm chưa đủ thời gian kết luận.'),
    banDo(['Bring one concrete journey rather than the entire system.', 'Mang theo một hành trình cụ thể của LabFlow.'],
      [['Students','Sinh viên'],['Mai','Linh']],
      [['LabFlow','LabFlow'],[['Cancel','Huỷ đơn'],['Book','Đặt lại']]],
      [['Evidence','Bằng chứng'],[['Receipts','Biên nhận'],['Times','Mốc giờ']]]),
    p('Choose roles before the clock starts. The facilitator keeps the question in view. The designer explains the current path. One member speaks for the student, another for the desk. The recorder captures evidence and decisions. If someone plays a user without having interviewed one, mark their statements as assumptions.',
      'Chọn vai trước khi bắt đầu. Người điều hành giữ cả nhóm tập trung vào câu hỏi. Người thiết kế giải thích đường đi hiện tại. Một bạn đại diện sinh viên, bạn khác đại diện quầy. Người ghi biên bản lưu bằng chứng và quyết định. Nếu bạn đóng vai người dùng mà chưa hỏi người dùng thật, hãy đánh dấu ý kiến ấy là giả định.'),
    h('Run the 90-minute session', 'Điều hành buổi họp 90 phút'),
    p('Spend the first 10 minutes agreeing on the goal. If one member says “faster” and another says “no duplicate bookings”, write both down. Ask what a student would see if each goal were missed. The point is to make the disagreement visible early.',
      'Dành 10 phút đầu để thống nhất mục tiêu. Nếu một bạn nói “nhanh hơn” và bạn khác nói “không đặt trùng”, hãy ghi cả hai. Hỏi sinh viên sẽ thấy gì nếu từng mục tiêu bị bỏ lỡ. Việc này giúp cả nhóm nhận ra bất đồng ngay từ đầu.'),
    p('In the next 15 minutes, draw the path from cancellation to a free slot on the screen. Mark the database transaction, the schedule update and the browser refresh. Let the student representative point to the action they would take next. Add a question mark where nobody knows what happens.',
      'Trong 15 phút tiếp theo, vẽ đường đi từ lúc huỷ tới lúc màn hình hiện khung trống. Đánh dấu giao dịch trong cơ sở dữ liệu, lần cập nhật lịch và lần tải lại của trình duyệt. Nhờ bạn đại diện sinh viên chỉ ra thao tác tiếp theo. Đặt dấu hỏi ở nơi cả nhóm chưa biết chuyện gì xảy ra.'),
    p('Spend 20 minutes writing scenarios. One student sees an old page after a cancellation. Two students try to take the same slot. A phone loses the booking reply. Write each as an event in a specific situation followed by a response you can observe. Ask for a measure or a clear pass condition.',
      'Dành 20 phút viết tình huống. Một bạn thấy lịch cũ sau khi huỷ. Hai bạn cùng thử đặt một khung giờ. Điện thoại mất phản hồi đặt phòng. Hãy ghi mỗi tình huống thành một việc xảy ra trong hoàn cảnh cụ thể rồi nêu phản ứng quan sát được. Đòi hỏi thước đo hoặc điều kiện đạt rõ ràng.'),
    cay(['The group can choose one leaf for deeper analysis.', 'Nhóm có thể chọn một lá để phân tích kỹ hơn.'],
      [['Freshness','Độ mới'],['See a free slot within 5 s','Thấy khung trống trong 5 giây'],'H/M'],
      [['Correctness','Độ đúng'],['One owner for one slot','Một khung chỉ có một chủ'],'H/H'],
      [['Recovery','Khôi phục'],['Find the original receipt','Tìm lại biên nhận cũ'],'M/H']),
    p('Use H for high and M for medium. Read the first letter as importance and the second as difficulty. A difficult scenario can still receive fewer votes if it matters less to the people in the room.',
      'Dùng H cho mức cao và M cho mức vừa. Chữ đầu chỉ tầm quan trọng, chữ sau chỉ độ khó. Tình huống khó vẫn có thể nhận ít phiếu nếu những người trong phòng thấy ít cấp thiết hơn.'),
    p('Use 5 minutes to vote. Give every member one vote for the scenario they most want to investigate. A tie is an invitation to ask which failure would ruin tomorrow’s demo. Keep the other scenarios in the notes. The letters on the tree describe importance and difficulty, not vote totals.',
      'Dùng 5 phút bỏ phiếu. Mỗi bạn chọn một tình huống muốn tìm hiểu nhất. Nếu ngang phiếu, hãy hỏi lỗi nào sẽ làm hỏng buổi trình bày ngày mai. Giữ các tình huống còn lại trong biên bản. Chữ trên cây chỉ mức quan trọng và độ khó, không phải số phiếu.'),
    p('Use 30 minutes to trace the selected scenario, identify a design choice and test a possible change. Reserve the last 10 minutes for a decision, an owner and a check date. If the group runs out of time, record the unanswered question and who will bring evidence.',
      'Dùng 30 phút lần theo tình huống đã chọn, tìm quyết định thiết kế liên quan rồi thử một thay đổi. Dành 10 phút cuối để chốt quyết định, người nhận việc và ngày kiểm tra lại. Nếu hết giờ, hãy ghi câu hỏi chưa có lời đáp và ai sẽ mang bằng chứng tới.'),
    h('Check the agenda', 'Kiểm tra lịch họp'),
    p('The Java 21 file places each activity after the previous one. Its output shows the minute to start and stop. If the group wants more time for the map, adjust the plan and see what still fits. Use elapsed minutes so the schedule works regardless of the starting hour.',
      'Tệp Java 21 xếp mỗi hoạt động ngay sau hoạt động trước. Kết quả cho biết phút bắt đầu và kết thúc. Nếu nhóm muốn dành thêm thời gian cho sơ đồ, hãy sửa lịch rồi xem còn vừa buổi họp không. Dùng số phút đã trôi qua để áp dụng được dù bắt đầu lúc nào.'),
    chay('Review.java', `import java.util.*;

class Review {
    record Task(String name, int minutes) {}

    static void plan(List<Task> tasks) {
        int end = 0;
        for (var task : tasks) {
            int start = end;
            end += task.minutes();
            System.out.println(start + "-" + end + " " + task.name());
        }
        System.out.println("fits=" + (end == 90));
    }

    public static void main(String[] args) {
        plan(List.of(new Task("Goal", 10), new Task("Map", 15),
            new Task("Stories", 20), new Task("Vote", 5),
            new Task("Risks", 30), new Task("Owners", 10)));
    }
}`, `0-10 Goal
10-25 Map
25-45 Stories
45-50 Vote
50-80 Risks
80-90 Owners
fits=true`),
    p('At minute 50, the facilitator stops collecting ideas and asks the designer to trace one risk. At minute 80, the recorder reads back the proposed action. If the owner cannot explain what evidence would settle the issue, the group still has time to clarify it.',
      'Đến phút 50, người điều hành dừng thu ý tưởng và nhờ người thiết kế lần theo một rủi ro. Đến phút 80, người ghi biên bản đọc lại việc đề xuất. Nếu người nhận việc chưa nói được cần bằng chứng nào để kết luận, nhóm vẫn còn thời gian làm rõ.'),
    h('Try it on LabFlow', 'Thử ngay với LabFlow'),
    p('Suppose the group picks the stale schedule. The booking record says Mai cancelled at 10:00:01. The browser next reads at 10:00:10. Linh sees the old slot for longer than the target. The team can reproduce the situation by cancelling just after a refresh.',
      'Giả sử nhóm chọn chuyện lịch cũ. Dòng đặt phòng ghi Mai huỷ lúc 10:00:01. Trình duyệt đọc lần tiếp theo lúc 10:00:10. Linh thấy khung cũ lâu hơn mục tiêu. Nhóm có thể làm lại tình huống bằng cách huỷ ngay sau một lần tải.'),
    lan(['The team can reproduce the delay with one cancellation.', 'Nhóm có thể tái hiện độ trễ bằng một lần huỷ.'],
      ['Mai',['Schedule','Lịch phòng'],'Linh'],
      ['10:00:01',0,1,['Cancel','Huỷ đơn']],
      ['10:00:06',2,2,['Still busy','Vẫn bận']],
      ['10:00:10',1,2,['Free','Đã trống']]),
    p('The team proposes refreshing more often. The desk asks whether this would overload the application during a class change. Record both sides. The experiment must measure the time until a free slot appears and check whether the page remains usable under the expected load.',
      'Nhóm đề xuất tải thường xuyên hơn. Quầy hỏi liệu cách này có làm ứng dụng quá tải lúc đổi tiết không. Hãy ghi cả 2 phía. Thí nghiệm phải đo thời gian tới lúc khung trống xuất hiện và kiểm tra trang còn dùng được khi có lượng truy cập dự kiến hay không.'),
    p('A different member proposes telling Linh that a slot is free immediately after the cancellation. That may help a student already on the page, but a student with a disconnected phone may miss the update. Ask how the next refresh recovers the correct list.',
      'Bạn khác đề xuất báo ngay cho Linh khi có người huỷ. Cách ấy có thể giúp người đang mở trang, nhưng điện thoại mất kết nối có thể bỏ lỡ tin. Hãy hỏi lần tải tiếp theo sẽ lấy lại danh sách đúng bằng cách nào.'),
    h('When the group disagrees', 'Khi nhóm bất đồng'),
    p('The student representative says that 5 seconds is fine. The desk representative says a student might walk away after 2 seconds. Neither number came from an observation. The facilitator can ask each person to describe the situation they have in mind. One is browsing before class. The other is standing in a queue with people waiting behind them.',
      'Bạn đại diện sinh viên nói chờ 5 giây vẫn ổn. Bạn đại diện quầy nói sinh viên có thể bỏ đi sau 2 giây. Cả 2 con số đều chưa có quan sát làm căn cứ. Người điều hành có thể nhờ từng bạn kể tình huống mình hình dung. Một người xem lịch trước giờ học. Người kia đang đứng ở quầy với cả hàng người chờ phía sau.'),
    p('The group can split those cases instead of averaging the two guesses. Use the target agreed for the classroom trial and write down the question for the desk. A teammate can observe a real queue later and return with evidence. The group now has a concrete reason to revisit the chosen target.',
      'Nhóm có thể tách hai tình huống ấy. Hãy dùng mục tiêu đã thống nhất cho buổi thử trong lớp và ghi câu hỏi cần hỏi quầy. Một bạn có thể quan sát hàng người thật rồi mang bằng chứng về sau. Giờ nhóm đã có lý do cụ thể để xem lại mục tiêu vừa chọn.'),
    p('Suppose the designer says the current database transaction guarantees a correct booking. Ask them to show where the application checks the slot and what happens if two requests reach that point together. The recorder can write down the claim and the exact test that would settle it.',
      'Giả sử người thiết kế nói giao dịch hiện tại bảo đảm đặt phòng đúng. Hãy nhờ bạn ấy chỉ nơi ứng dụng kiểm tra khung giờ và giải thích chuyện gì xảy ra nếu 2 yêu cầu tới cùng lúc. Người ghi biên bản có thể lưu nhận định ấy cùng phép thử cụ thể để kiểm chứng.'),
    p('If the test can run now, do it while everyone is present. If it needs a separate environment, give the owner the input data, expected outcome and a time to report back. A useful action can be as small as capturing two receipts and comparing the booking IDs.',
      'Nếu chạy được phép thử ngay, hãy làm khi cả nhóm còn có mặt. Nếu cần môi trường riêng, hãy giao cho người nhận việc dữ liệu đầu vào, kết quả mong đợi và giờ báo lại. Một việc hữu ích có thể nhỏ như lấy 2 biên nhận rồi so mã đơn.'),
    p('At the end, read the record aloud. Ask each member to point out a missing input or an unclear promise. If a decision depends on a measurement that has not happened, keep it provisional. The owner should know what result would make the group change its mind.',
      'Cuối buổi, hãy đọc to biên bản. Nhờ từng bạn chỉ ra dữ liệu còn thiếu hoặc lời hứa chưa rõ. Nếu quyết định còn phụ thuộc phép đo chưa làm, hãy ghi là tạm thời. Người nhận việc cần biết kết quả nào sẽ khiến nhóm đổi ý.'),
    p('A useful record survives a change of roles. Imagine the designer is absent tomorrow. The teammate running the test should still be able to find the same room, set up the same cancellation and tell whether the result met the agreed target.',
      'Biên bản hữu ích ngay cả khi đổi người làm. Giả sử ngày mai người thiết kế vắng mặt. Bạn chạy phép thử vẫn cần tìm được đúng phòng, tạo lại cùng tình huống huỷ và biết kết quả đã đạt mục tiêu thống nhất hay chưa.'),
    h('A meeting record you can fill in', 'Biên bản để nhóm điền'),
    p('Copy the fields below into your team notes and fill them in during the meeting. Use a specific example, not a general statement that the architecture is good or bad.',
      'Chép các trường dưới đây vào ghi chú nhóm rồi điền trong lúc họp. Dùng ví dụ cụ thể để người vắng mặt có thể hiểu nhóm đã xem xét điều gì.'),
    mauDien([
      ['Date, participants and roles','Ngày họp, người tham gia và vai trò'],
      ['Goal and reason','Mục tiêu và lý do'],
      ['Event, conditions and expected response','Sự kiện, hoàn cảnh và phản ứng mong đợi'],
      ['Measure and evidence','Thước đo và bằng chứng'],
      ['Decision, risk and competing goal','Quyết định, rủi ro và mục tiêu cạnh tranh'],
      ['Next test, owner and review date','Phép thử tiếp theo, người nhận việc và ngày xem lại'],
    ]),
    loi('“Improve performance” gives nobody a clear task. Name the page, condition and observation that will settle the question.', '“Cải thiện hiệu năng” chưa giao được việc cho ai. Hãy nêu trang, hoàn cảnh và điều cần quan sát để kết luận.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('With one application and one database, keep the booking transaction as the starting point. Schedule the session and reserve one test slot for the next day. The owner brings the result back to the group. If the result contradicts the decision, update the record and discuss the next action.',
      'Với một ứng dụng và một cơ sở dữ liệu, hãy lấy giao dịch đặt phòng hiện tại làm điểm xuất phát. Đặt lịch họp rồi chừa một khoảng thử vào ngày hôm sau. Người nhận việc mang kết quả về nhóm. Nếu kết quả trái với quyết định, hãy cập nhật biên bản và bàn việc tiếp theo.'),
    p('At the next stand-up, ask the owner to show the new trace alongside the old one. Check whether both runs used the same input and whether the team measured the same interval. This takes the decision back to the original question about Linh’s experience.',
      'Ở buổi trao đổi tiếp theo, hãy nhờ người nhận việc đặt nhật ký mới cạnh bản cũ. Kiểm tra 2 lượt dùng cùng đầu vào và đo cùng khoảng thời gian. Nhờ vậy nhóm quay lại được câu hỏi ban đầu về trải nghiệm của Linh.'),
  ],
  phut: 15,
  viec: [
    ['Fill in the record for one LabFlow equipment loan.', 'Điền biên bản cho một lượt mượn thiết bị trên LabFlow.'],
    ['Choose a test that a teammate can reproduce tomorrow.', 'Chọn phép thử mà bạn cùng nhóm có thể làm lại ngày mai.'],
  ],
  goiY: ['Use a real request ID and one measurable outcome.', 'Dùng mã yêu cầu thật và một kết quả đo được.'],
  tuKiem: [
    [['When does analysis begin?', 'Khi nào bắt đầu phân tích?'],['The agenda starts analysis at minute 50.', 'Lịch họp bắt đầu phân tích ở phút 50.']],
    [['What happens to unselected scenarios?', 'Tình huống chưa chọn được xử lý thế nào?'],['Keep them in the record for a later session.', 'Giữ trong biên bản cho lần họp sau.']],
  ],
  phongVan: [
    [['How would you keep the meeting focused?', 'Làm sao giữ buổi họp tập trung?'],['I would choose one journey and one observable outcome.', 'Tôi chọn một hành trình và một kết quả quan sát được.']],
    [['How do you handle a tie?', 'Bạn xử lý ngang phiếu ra sao?'],['I ask which failure hurts the immediate goal most.', 'Tôi hỏi lỗi nào ảnh hưởng mục tiêu trước mắt nhất.']],
    [['What if the team lacks evidence?', 'Nếu nhóm thiếu bằng chứng thì sao?'],['I assign a test and a review date.', 'Tôi giao phép thử và hẹn ngày xem lại.']],
  ],
  tu: [
    [['Facilitator','Người điều hành'],['Keeps the meeting on topic.', 'Giữ buổi họp đúng trọng tâm.']],
    [['Scenario','Tình huống'],['Event, conditions and observable outcome.', 'Sự kiện, hoàn cảnh và kết quả quan sát được.']],
    [['Evidence','Bằng chứng'],['A trace or reproducible observation.', 'Nhật ký hoặc quan sát làm lại được.']],
  ],
  tomTat: [
    ['Choose one journey.', 'Chọn một hành trình.'],
    ['Give each person a role.', 'Giao vai cho từng bạn.'],
    ['Vote on scenarios.', 'Bỏ phiếu cho tình huống.'],
    ['Trace the most important risk.', 'Lần theo rủi ro quan trọng nhất.'],
    ['Leave with a test and an owner.', 'Chốt phép thử và người nhận việc.'],
  ],
  lien: [
    link('software-architecture','swarch-11-1-atam','11.1 · Full ATAM','11.1 · ATAM đầy đủ'),
    link('software-architecture','swarch-2-3-adr','2.3 · Decision records','2.3 · Bản ghi quyết định'),
  ],
});
