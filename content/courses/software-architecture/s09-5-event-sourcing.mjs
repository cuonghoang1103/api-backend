import { bai, h, p, loi, lan, duLieu, doiChieu, chay, link } from './_chung-v2.mjs';

export default bai({
  lead: [
    'At 10:20, Linh shows the LabFlow team two messages for BK-7. At 09:00 she was assigned BETA-402. At 09:15 the room changed to ALPHA-101. Now the booking says “Cancelled”. The lab assistant wants to know which room to open at 09:18. What would you need to answer her?',
    'Lúc 10:20, Linh đưa nhóm LabFlow xem 2 tin nhắn về đơn BK-7. Lúc 09:00, Linh được xếp vào BETA-402. Lúc 09:15, đơn đổi sang ALPHA-101. Giờ đơn chỉ hiện “Đã huỷ”. Người trực lab muốn biết lúc 09:18 mình cần mở phòng nào. Bạn cần dữ liệu gì để trả lời?',
  ],
  noiDung: [
    h('Which record settles the question?', 'Dòng nào giúp mình trả lời?'),
    p('The current row tells you what to do now. To answer a question about 09:18, you need to know when the change took effect and whether cancellation came before or after that time. In this example the cancellation took effect at 09:30. The assistant should have opened ALPHA-101.',
      'Dòng hiện tại cho bạn biết phải làm gì bây giờ. Muốn trả lời về lúc 09:18, bạn cần biết lần đổi phòng có hiệu lực khi nào và đơn bị huỷ trước hay sau lúc ấy. Trong ví dụ này, đơn bị huỷ lúc 09:30. Vậy lúc 09:18 người trực cần mở ALPHA-101.'),
    lan(['Each accepted action adds one record to the history of BK-7.', 'Mỗi việc được chấp nhận thêm một dòng vào lịch sử BK-7.'],
      [['Linh', 'Linh'], ['Booking', 'Đặt phòng'], ['History', 'Lịch sử']],
      ['09:00', 0, 1, ['Book BETA-402', 'Đặt BETA-402']],
      ['09:00', 1, 2, '1 · Booked'],
      ['09:15', 0, 1, ['Move ALPHA-101', 'Đổi ALPHA-101']],
      ['09:15', 1, 2, '2 · MovedV1'],
      ['09:30', 1, 2, '3 · Cancelled']),
    p('Most applications can keep a current booking row and a history table. Save the change and its history entry in one transaction. That lets a team of 5 with one application and one database answer many audit questions. If the current row is the authority, a history entry helps explain why it changed.',
      'Phần lớn ứng dụng chỉ cần một dòng ghi trạng thái hiện tại và một bảng lịch sử. Hãy lưu thay đổi cùng dòng lịch sử trong một giao dịch. Nhóm 5 người với một ứng dụng và một cơ sở dữ liệu đã có thể trả lời nhiều câu hỏi khi kiểm tra lại. Khi lấy dòng hiện tại làm căn cứ, bạn dùng lịch sử để giải thích vì sao dòng ấy thay đổi.'),
    p('Event sourcing makes a different choice. The ordered history of accepted events is the authority. The current state is what you get by applying those events from the start. If a saved copy says BETA-402 and the last event says Cancelled, you rebuild the copy from the history.',
      'Lưu nguồn bằng sự kiện (event sourcing) chọn lịch sử các việc đã xảy ra theo thứ tự làm căn cứ. Trạng thái hiện tại là kết quả tính lại từ đầu. Nếu bản lưu tạm ghi BETA-402 mà sự kiện cuối là Cancelled, bạn dựng lại bản lưu từ lịch sử.'),
    p('Consider a dispute during the demo. Linh remembers requesting a move at 09:10. The desk remembers approving it at 09:15. If the history contains only a request, you cannot infer that the room changed. Choose event names that describe the decision. A request to move can be refused, while Moved records a change that was accepted.',
      'Giả sử lúc trình bày, Linh nhớ mình xin đổi phòng lúc 09:10. Người trực nhớ đã duyệt lúc 09:15. Nếu lịch sử chỉ có yêu cầu đổi, bạn chưa thể kết luận phòng đã đổi. Hãy đặt tên sự kiện theo việc đã xảy ra. Yêu cầu đổi phòng có thể bị từ chối, còn Moved ghi nhận một lần đổi đã được chấp nhận.'),
    p('This choice affects how the team fixes mistakes. Suppose the desk accidentally confirmed the wrong room. To preserve what happened, record a new correction with the right room. Someone reading the history can then see the original mistake and when the desk fixed it. Decide separately what to do with personal data that must be removed.',
      'Lựa chọn này ảnh hưởng tới cách nhóm sửa lỗi. Giả sử người trực xác nhận nhầm phòng. Để giữ lại diễn biến, hãy ghi thêm một lần sửa với phòng đúng. Người đọc lịch sử sẽ thấy cả lỗi ban đầu và lúc quầy sửa. Riêng dữ liệu cá nhân cần xoá thì nhóm phải có cách xử lý riêng.'),
    h('Stop at the time you care about', 'Dừng đúng lúc cần xem'),
    p('Start with no booking. Apply Booked and the room becomes BETA-402. Apply the move and it becomes ALPHA-101. Stop there to answer the question about 09:18. Apply Cancelled to see the state at 10:20. This is replay, the act of reading past events again to calculate a result.',
      'Bắt đầu khi chưa có đơn. Đọc Booked thì phòng là BETA-402. Đọc lần đổi phòng thì phòng thành ALPHA-101. Dừng ở đây để trả lời câu hỏi về 09:18. Đọc tiếp Cancelled để biết tình trạng lúc 10:20. Cách đọc lại các sự kiện đã qua để tính kết quả gọi là phát lại (replay).'),
    duLieu(['The same booking at two points in its history.', 'Cùng một đơn ở 2 thời điểm trong lịch sử.'],
      'booking_state', ['id', ['Version', 'Phiên bản'], ['Room', 'Phòng']],
      ['09:00', [['BK-7', '1', 'BETA-402']]],
      ['09:18', [['BK-7', '2', 'ALPHA-101']]],
      ['10:20', [['BK-7', '3', ['Cancelled', 'Đã huỷ']]]]),
    p('The example uses the same time for recording an action and taking effect. If a staff member records a change at noon that took effect at 09:15, the team must distinguish what the system knew at 09:18 from which room was assigned then. Keep both times if the lab needs both answers.',
      'Ví dụ này coi giờ ghi và giờ có hiệu lực trùng nhau. Nếu nhân viên nhập lúc 12:00 một thay đổi có hiệu lực từ 09:15, nhóm cần phân biệt lúc 09:18 hệ thống biết gì và lúc ấy phòng nào thực sự được xếp. Hãy giữ cả 2 mốc nếu lab cần trả lời cả hai câu hỏi.'),
    p('There is another question the team can answer from the same history. How often did a confirmed booking change rooms? Read the moves for each booking and count the accepted changes. With only the current room, a booking that moved twice and returned to its original room would look identical to one that never moved.',
      'Cùng lịch sử ấy còn giúp nhóm trả lời câu hỏi khác. Sau khi xác nhận, một đơn thường đổi phòng bao nhiêu lần? Hãy đọc các lần đổi của từng đơn và đếm những lần đã được chấp nhận. Nếu chỉ giữ phòng hiện tại, đơn từng đổi 2 lần rồi quay về phòng ban đầu sẽ trông giống hệt đơn chưa từng đổi.'),
    p('The schedule in lesson 9.4 is one way to present this data. A second page could show the sequence of room changes for the desk. Each page can be rebuilt for its own purpose. The history of BK-7 remains the same even when the team redesigns both pages.',
      'Lịch phòng ở bài 9.4 là một cách trình bày dữ liệu này. Một trang khác có thể hiện các lần đổi phòng theo thứ tự cho người trực. Nhóm có thể dựng lại từng trang theo nhu cầu riêng. Lịch sử BK-7 vẫn như cũ dù nhóm thiết kế lại cả 2 trang.'),
    h('A faster way to start', 'Bắt đầu từ một mốc gần hơn'),
    p('Suppose a booking has a long history. A snapshot saves the calculated state and the version it includes. For BK-7, a snapshot after version 2 contains ALPHA-101. To get version 3, load the snapshot and read only Cancelled. If the snapshot is lost, the original history still gives the answer.',
      'Giả sử một đơn có lịch sử dài. Ảnh chụp nhanh (snapshot) lưu trạng thái đã tính và phiên bản cuối đã đọc. Với BK-7, ảnh ở phiên bản 2 chứa ALPHA-101. Muốn có phiên bản 3, bạn nạp ảnh rồi chỉ đọc Cancelled. Nếu mất ảnh, lịch sử gốc vẫn cho bạn câu trả lời.'),
    doiChieu(['Both paths reach the same state at version 3.', 'Cả 2 đường đều cho cùng trạng thái ở phiên bản 3.'],
      [['From scratch', 'Từ đầu'], ['From snapshot', 'Từ ảnh chụp']],
      [['No booking', 'Chưa có đơn'], ['v2 · ALPHA-101', 'v2 · ALPHA-101']],
      ['v1 · BETA-402', ['Read after v2', 'Đọc sau v2']],
      ['v2 · ALPHA-101', 'v3 · Cancelled'],
      ['v3 · Cancelled', ['Cancelled', 'Đã huỷ']]),
    p('For a question about version 1, the snapshot at version 2 is too late. Choose an earlier snapshot or start from the beginning. If you change the rules for calculating state, check whether existing snapshots still give the same result as a full replay.',
      'Muốn xem phiên bản 1 thì ảnh ở phiên bản 2 đã quá muộn. Hãy chọn ảnh cũ hơn hoặc đọc từ đầu. Khi thay quy tắc tính trạng thái, bạn cần kiểm tra xem dùng ảnh cũ có còn cho kết quả giống phát lại toàn bộ hay không.'),
    p('A snapshot also needs enough information to handle the next event. Suppose the next action is to extend the booking by 30 minutes. A snapshot with only a room and version cannot tell you the new end time. In that case the snapshot must include the end time as well. The tiny program below needs only a room because it handles just moves and cancellation after the initial booking.',
      'Ảnh chụp còn phải đủ thông tin để xử lý sự kiện tiếp theo. Giả sử việc kế tiếp là gia hạn thêm 30 phút. Ảnh chỉ có phòng và phiên bản sẽ thiếu giờ kết thúc cũ để tính giờ mới. Khi ấy, bạn cần lưu cả giờ kết thúc. Chương trình nhỏ bên dưới chỉ cần phòng vì sau lần đặt đầu tiên nó chỉ xử lý đổi phòng và huỷ.'),
    h('Old events in a new application', 'Sự kiện cũ trong ứng dụng mới'),
    p('The old application wrote MovedV1 ALPHA-101. The new application expects a move with a room field. Upcasting means converting the old shape into the shape the current code understands as it reads the event. In this case the destination is known. If the old record lacks a reason for the move, leave it unknown.',
      'Ứng dụng cũ ghi MovedV1 ALPHA-101. Ứng dụng mới cần một sự kiện đổi phòng có trường room. Chuyển dạng khi đọc (upcasting) là đưa dữ liệu cũ về dạng mà mã hiện tại hiểu được ngay lúc đọc. Ở đây ta biết phòng đích. Nếu dòng cũ thiếu lý do đổi phòng, hãy để lý do ở trạng thái chưa rõ.'),
    p('Imagine the team standardises room names next semester. The old event says ALPHA-101 and the new code expects a room code. If the old name can refer to two different rooms, a simple rename would be unsafe. Keep the old value until you can resolve it using a mapping that was valid at the time of the event.',
      'Giả sử học kỳ sau nhóm thống nhất lại cách đặt tên phòng. Sự kiện cũ ghi ALPHA-101, còn mã mới cần mã phòng. Nếu tên cũ từng chỉ 2 phòng khác nhau, bạn không thể cứ đổi tên là xong. Hãy giữ giá trị cũ cho tới khi đối chiếu được với danh sách mã phòng có hiệu lực lúc sự kiện xảy ra.'),
    p('Run the Java 21 example. The list stands in for the stored history of one booking. The read method converts the old move into a Change. Compare the result of replaying all three events with the result of starting at version 2. Which line proves the stored move stayed intact?',
      'Chạy ví dụ Java 21. Danh sách tượng trưng cho lịch sử đã lưu của một đơn. Hàm read chuyển lần đổi phòng cũ thành một đối tượng Change. Hãy so kết quả phát lại cả 3 sự kiện với kết quả bắt đầu ở phiên bản 2. Dòng nào cho thấy dữ liệu đổi phòng ban đầu vẫn còn nguyên?'),
    chay('History.java', `import java.util.*;

class History {
    record Change(int version, String action, String room) {}
    record Snapshot(int version, String room) {}

    static Change read(int version, String raw) {
        String[] fields = raw.split(" ");
        if (fields[0].equals("MovedV1")) {
            return new Change(version, "Moved", fields[1]);
        }
        if (fields[0].equals("Cancelled")) {
            return new Change(version, "Cancelled", "");
        }
        return new Change(version, fields[0], fields[1]);
    }

    static Snapshot replay(List<String> log, Snapshot start) {
        Snapshot state = start;
        for (int i = start.version(); i < log.size(); i++) {
            Change event = read(i + 1, log.get(i));
            String room = switch (event.action()) {
                case "Booked", "Moved" -> event.room();
                case "Cancelled" -> "CANCELLED";
                default -> throw new IllegalArgumentException();
            };
            state = new Snapshot(event.version(), room);
        }
        return state;
    }

    public static void main(String[] args) {
        var log = List.of("Booked BETA-402", "MovedV1 ALPHA-101", "Cancelled");
        var empty = new Snapshot(0, "NONE");
        var saved = replay(log.subList(0, 2), empty);
        System.out.println("v2 " + saved.room());
        var full = replay(log, empty);
        var tail = replay(log, saved);
        System.out.println("v3 " + full.room());
        System.out.println("same=" + full.equals(tail));
        System.out.println("original=" + log.get(1));
    }
}`, `v2 ALPHA-101
v3 CANCELLED
same=true
original=MovedV1 ALPHA-101`),
    p('The last line prints the original record. The two paths agree on both version and room. In a real system, keep the sequence for each booking unambiguous. If two users try to add the next event at once, accept only the write based on the current version and ask the other to check again.',
      'Dòng cuối in dữ liệu gốc. Cả 2 đường cho cùng phiên bản và phòng. Trong hệ thống thật, hãy giữ thứ tự rõ ràng cho từng đơn. Nếu 2 người cùng thêm sự kiện kế tiếp, chỉ nhận lần ghi dựa trên phiên bản hiện tại rồi yêu cầu người còn lại kiểm tra lại.'),
    loi('If replay also sends a room-change notice, rebuilding the schedule can message Linh again. Keep the state calculation separate from actions such as sending messages.',
      'Nếu phát lại cũng gửi tin đổi phòng, việc dựng lại lịch có thể nhắn cho Linh thêm lần nữa. Hãy tách phần tính trạng thái khỏi việc gửi tin.'),
    h('How much of this would you build?', 'Nhóm nên làm đến đâu?'),
    p('Try the exercise with a plain history table before looking at tools. If the team needs an event store, a place that keeps ordered histories, compare how candidates handle two writers adding the next version to BK-7. If you explore Axon or EventStoreDB, use the same example and check how to read the history of a single booking and recover a missing snapshot.',
      'Hãy thử với bảng lịch sử thông thường trước khi tìm công cụ. Nếu nhóm cần kho sự kiện (event store), nơi giữ lịch sử theo thứ tự, hãy so cách từng lựa chọn xử lý khi 2 người cùng thêm phiên bản tiếp theo cho BK-7. Nếu tìm hiểu Axon hoặc EventStoreDB, bạn có thể dùng cùng ví dụ để kiểm tra cách đọc lịch sử một đơn và khôi phục khi mất ảnh chụp.'),
    p('The costs show up when someone asks for a new report. Reading one booking is straightforward. Finding every booking that used BETA-402 at 09:18 may require reading many histories or maintaining a separate list. Ask which questions must be answered quickly and who will maintain the extra data.',
      'Chi phí lộ rõ khi có người yêu cầu báo cáo mới. Đọc lịch sử một đơn khá đơn giản. Tìm mọi đơn từng dùng BETA-402 lúc 09:18 có thể phải đọc nhiều lịch sử hoặc duy trì danh sách riêng. Hãy hỏi câu nào cần trả lời nhanh và ai sẽ chăm sóc dữ liệu bổ sung ấy.'),
    h('What if personal data must be erased?', 'Nếu phải xoá dữ liệu cá nhân thì sao?'),
    p('Ask what the history really needs. To answer the room question, BK-7, the room and the times are enough. Keep Linh’s phone number in a separate contact record. If erasure is required, trace all copies, including snapshots, reports, exports and backups. An ID can still identify a person through another table.',
      'Hãy hỏi lịch sử thực sự cần gì. Để trả lời câu hỏi về phòng, mã BK-7, tên phòng và các mốc giờ đã đủ. Hãy giữ số điện thoại của Linh trong hồ sơ liên hệ riêng. Khi cần xoá, hãy tìm mọi bản sao, kể cả ảnh chụp, báo cáo, tệp xuất và bản sao lưu. Một mã vẫn có thể dẫn tới danh tính qua bảng khác.'),
    p('If old events already contain the number, appending a new event saying “deleted” leaves the original number readable. Plan how to remove or replace the field in stored data and rebuild derived copies. Check which historical answers remain possible. Agree on retention and erasure requirements before putting personal data in the log.',
      'Nếu sự kiện cũ đã chứa số điện thoại, thêm sự kiện “đã xoá” vẫn để số cũ đọc được. Nhóm cần lên cách bỏ hoặc thay trường ấy trong dữ liệu đã lưu và dựng lại các bản sao. Hãy kiểm tra câu hỏi nào về quá khứ còn trả lời được. Thống nhất yêu cầu lưu giữ và xoá trước khi đưa dữ liệu cá nhân vào lịch sử.'),
  ],
  phut: 20,
  viec: [
    ['Design a history for a LabFlow camera loan with an extension and a return. Choose what the desk needs to know at each point.', 'Thiết kế lịch sử cho lượt mượn máy ảnh trên LabFlow có gia hạn và trả máy. Chọn thông tin quầy cần biết ở từng thời điểm.'],
    ['Choose a snapshot and sketch how to read an old extension event that lacks a reason. List the copies to inspect if a phone number must be removed.', 'Chọn một ảnh chụp và phác thảo cách đọc sự kiện gia hạn cũ thiếu lý do. Liệt kê các bản cần kiểm tra khi phải xoá số điện thoại.'],
  ],
  goiY: ['Pick a time before the return and compare the answer from the full log with the answer from your snapshot.', 'Chọn một thời điểm trước khi trả máy rồi so kết quả từ toàn bộ lịch sử với kết quả khi dùng ảnh chụp.'],
  tuKiem: [
    [['What is the source of truth here?', 'Dữ liệu nào làm căn cứ ở đây?'], ['The ordered events for BK-7 determine the state.', 'Các sự kiện theo thứ tự của BK-7 quyết định trạng thái.']],
    [['Can the version 2 snapshot answer a version 1 question?', 'Ảnh phiên bản 2 trả lời được câu hỏi về phiên bản 1 không?'], ['Start earlier. The version 2 snapshot already includes the move.', 'Cần bắt đầu sớm hơn vì ảnh phiên bản 2 đã chứa lần đổi phòng.']],
  ],
  phongVan: [
    [['When would you choose event sourcing?', 'Khi nào bạn chọn event sourcing?'], ['I would choose it if rebuilding state from past decisions is central to the product. For simple audit questions I would start with a history table.', 'Tôi chọn khi việc dựng lại trạng thái từ các quyết định cũ là nhu cầu chính. Nếu chỉ cần kiểm tra thay đổi, tôi bắt đầu bằng bảng lịch sử.']],
    [['What if a field is missing from an old event?', 'Nếu sự kiện cũ thiếu trường dữ liệu thì sao?'], ['I would convert what is known and represent missing information explicitly. I would test the reader with real old records.', 'Tôi chuyển phần đã biết và đánh dấu phần còn thiếu. Tôi sẽ thử bộ đọc bằng các dòng cũ thật.']],
    [['Does a deletion event erase a phone number?', 'Sự kiện xoá có xoá được số điện thoại không?'], ['The original event can still contain it. I would inspect the history and every derived copy before confirming erasure.', 'Dòng gốc vẫn có thể chứa số ấy. Tôi sẽ kiểm tra lịch sử và mọi bản sao trước khi xác nhận đã xoá.']],
  ],
  tu: [
    ['Event sourcing', ['History determines state.', 'Lịch sử quyết định trạng thái.']],
    [['Replay', 'Phát lại'], ['Read events in order to calculate state.', 'Đọc theo thứ tự để tính trạng thái.']],
    [['Snapshot', 'Ảnh chụp nhanh'], ['State saved at a known version.', 'Trạng thái lưu ở phiên bản đã biết.']],
    [['Upcasting', 'Chuyển dạng khi đọc'], ['Adapt an older event to the current format.', 'Đưa sự kiện cũ về dạng hiện tại.']],
  ],
  tomTat: [
    ['Start with a history table for simple audits.', 'Bắt đầu bằng bảng lịch sử khi chỉ cần kiểm tra thay đổi.'],
    ['With event sourcing, history settles disputes.', 'Với event sourcing, lấy lịch sử làm căn cứ.'],
    ['Replay to the version you need.', 'Phát lại tới phiên bản cần xem.'],
    ['Check snapshots against a full replay.', 'So ảnh chụp với lần phát lại toàn bộ.'],
    ['Plan for erasure across all copies.', 'Tính tới việc xoá trên mọi bản sao.'],
  ],
  lien: [
    link('software-architecture', 'swarch-9-4-cqrs', '9.4 · Rebuilding the schedule', '9.4 · Dựng lại lịch phòng'),
    link('kafka', 'kafka-8-4-event-sourcing', 'Kafka 8.4 · Event sourcing', 'Kafka 8.4 · Event sourcing'),
  ],
});
