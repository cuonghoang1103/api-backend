import { bai, h, p, loi, chay, link, lan, banDo, maTran } from './_chung-v2.mjs';

export default bai({
  lead: [
    'A pull request changes one column in bookings. Three teammates have to edit their services before the demo can run. When the page finally opens, the log shows 24 calls to the room service for 12 bookings. Which problem would you investigate in the repository and which in the log?',
    'Một bản sửa chỉ đổi tên một cột trong bookings. Trước buổi trình bày, 3 bạn phải sửa dịch vụ của mình thì cả nhóm mới chạy được. Đến khi trang mở lên, nhật ký ghi 24 lần gọi bên phòng cho 12 đơn. Bạn sẽ tìm nguyên nhân nào trong kho mã và nguyên nhân nào trong nhật ký?',
  ],
  noiDung: [
    h('Start with the column', 'Bắt đầu từ cột vừa đổi'),
    p('Ask the author to open the change that renamed room_code. The booking service owns the table. The reporting service reads it directly to build a list, and the reminder service reads it to decide where to send students. Both have SQL queries that mention the column. A rename in one place now breaks two readers.',
      'Hãy nhờ người sửa mở lại đoạn đổi tên room_code. Bên đặt phòng quản lý bảng này. Bên báo cáo đọc thẳng bảng để lập danh sách, còn bên nhắc lịch đọc để biết nên chỉ sinh viên tới đâu. Cả hai đều có truy vấn SQL nhắc tới cột ấy. Đổi tên ở một nơi làm hỏng 2 nơi đọc.'),
    banDo(['Three services depend on the same table layout.', 'Ba dịch vụ phụ thuộc cùng cách bố trí bảng.'],
      [['Application code','Mã ứng dụng'],[['Booking','Đặt phòng'],['Report','Báo cáo'],['Reminder','Nhắc lịch']]],
      [['Shared database','Cơ sở dữ liệu dùng chung'],['bookings']],
      [['Column being renamed','Cột đang đổi tên'],['room_code']]),
    p('A shared database is a problem when independent services rely on one another’s private tables. Using the same database server alone tells you little. Check who owns the data, who is allowed to change it and which other components know its internal shape. Two services with separate tables and clear permissions can share infrastructure.',
      'Dùng chung cơ sở dữ liệu (shared database) gây rắc rối khi các dịch vụ muốn hoạt động độc lập nhưng lại dựa vào bảng riêng của nhau. Chỉ biết chúng dùng chung máy chạy cơ sở dữ liệu thì chưa đủ. Hãy kiểm tra ai quản lý dữ liệu, ai được sửa và phần nào biết cấu trúc bên trong. Hai dịch vụ có bảng riêng và quyền rõ ràng vẫn có thể dùng chung hạ tầng.'),
    p('Search for bookings and room_code in queries, mapping classes and migration files. Note each place that reads or writes the table. A search hit in a test fixture has a different meaning from an update issued by a running service. Ask a teammate to trace the actual call before counting it as a dependency.',
      'Hãy tìm bookings và room_code trong truy vấn, lớp ánh xạ và tệp thay đổi cấu trúc bảng. Ghi lại từng nơi đọc hoặc ghi bảng. Một chỗ xuất hiện trong dữ liệu mẫu khác với lệnh cập nhật do dịch vụ đang chạy phát ra. Hãy nhờ bạn cùng nhóm lần theo cuộc gọi thật trước khi tính đó là một phụ thuộc.'),
    p('A practical first step is to let the booking module publish a stable way to read a room code. The report can use that interface while the booking team changes its storage. For a reminder that can wait, a saved event can carry the room code. Test what happens when a room changes after the reminder has been scheduled.',
      'Bước đầu thực tế là cho mô đun đặt phòng cung cấp một cách đọc mã phòng ổn định. Bên báo cáo có thể dùng giao diện ấy trong lúc nhóm đặt phòng đổi cách lưu. Với tin nhắc có thể đợi, sự kiện đã lưu có thể mang mã phòng. Hãy thử trường hợp phòng đổi sau khi tin nhắc đã được lên lịch.'),
    h('Can the services change separately?', 'Các dịch vụ có đổi riêng được không?'),
    p('The next question is about releases. Try running the new booking service with the old report. Then reverse the combination. If only matching versions work, the team must coordinate every release. A system split across processes but forced to change as a unit is often called a distributed monolith.',
      'Câu hỏi kế tiếp liên quan tới phát hành. Thử chạy bên đặt phòng mới với báo cáo cũ. Sau đó đảo lại. Nếu chỉ các phiên bản cùng thế hệ mới chạy được, nhóm phải phối hợp mỗi lần phát hành. Hệ thống chia thành nhiều tiến trình nhưng buộc phải thay đổi cùng nhau thường được gọi là nguyên khối phân tán (distributed monolith).'),
    maTran(['A test matrix for one column rename.', 'Ma trận thử cho một lần đổi tên cột.'],
      [['Old report','Báo cáo cũ'],['New report','Báo cáo mới']],
      [['Old booking','Đặt cũ'],['New booking','Đặt mới']],
      [[['Works','Chạy được'],['Fails','Lỗi']],[['Fails','Lỗi'],['Works','Chạy được']]], [[0,0],[1,1]]),
    p('This matrix describes the example, not a verdict about the whole system. Look at recent changes. How many required another team to release at the same time? Which failures were caused by a shared table, and which by a changed response? A single coordinated release for a new feature may be perfectly reasonable.',
      'Ma trận này chỉ mô tả ví dụ. Hãy xem các lần sửa gần đây. Có bao nhiêu lần phải nhờ nhóm khác phát hành cùng lúc? Lỗi nào do bảng dùng chung, lỗi nào do phản hồi đổi dạng? Một lần phối hợp để ra tính năng mới có thể hoàn toàn hợp lý.'),
    p('Look for the same pattern at runtime. If the reminder service stops and students cannot book a room, the dependency reaches further than the team intended. Lesson 10.1 gave us a question to ask here. Does the student need a reminder result before receiving a booking receipt?',
      'Hãy tìm dấu hiệu tương tự khi hệ thống đang chạy. Nếu bên nhắc lịch dừng mà sinh viên không đặt được phòng, sự phụ thuộc đã lan xa hơn dự định. Bài 10.1 cho mình một câu hỏi để kiểm tra. Sinh viên có cần biết kết quả gửi tin nhắc trước khi nhận biên nhận đặt phòng không?'),
    h('Why does one page make 24 calls?', 'Vì sao một trang gọi tới 24 lần?'),
    p('Give each page request an ID. In the log, filter by that ID and count calls to rooms. Record which keys were requested and whether the calls ran one after another. If the code fetches a room for every item in a list, a larger list can trigger many more calls. This is a chatty service interaction.',
      'Hãy cấp mã cho mỗi lần mở trang. Trong nhật ký, lọc theo mã ấy rồi đếm số lần gọi rooms. Ghi lại các khoá được hỏi và xem các lần gọi có nối tiếp nhau không. Nếu mã cứ lấy thông tin phòng cho từng mục trong danh sách, danh sách dài hơn có thể kéo theo nhiều lần gọi hơn. Kiểu tương tác này gọi là dịch vụ nói chuyện quá nhiều (chatty services).'),
    lan(['The page asks for room A twice while handling r1.', 'Trang hỏi phòng A tới 2 lần khi xử lý r1.'],
      [['Page','Trang lịch'],['Rooms','Bên phòng']],
      ['09:00:01',0,1,['r1 · Get A','r1 · Lấy A']],
      ['09:00:02',0,1,['r1 · Get B','r1 · Lấy B']],
      ['09:00:03',0,1,['r1 · Get A','r1 · Lấy A']]),
    p('Suppose the page first loads twelve bookings. For each booking it asks for a room name and then for a building name. A colleague suggests combining those two fields in the room response. Another suggests fetching all required rooms in one call. Before choosing, check whether the page needs every field and whether the results can be shared within the request.',
      'Giả sử trang tải 12 đơn. Với mỗi đơn, nó hỏi tên phòng rồi hỏi tên toà nhà. Một bạn đề nghị gộp 2 trường vào phản hồi của bên phòng. Bạn khác muốn lấy mọi phòng cần dùng trong một lần gọi. Trước khi chọn, hãy xem trang có cần đủ các trường ấy không và kết quả có thể dùng lại trong cùng yêu cầu không.'),
    p('The small Java 21 example uses four log entries. Three belong to r1 and one belongs to r2. The set keeps the first occurrence of each room. Predict the number of calls and the list of keys for r1 before running it.',
      'Ví dụ Java 21 dùng 4 dòng nhật ký. Ba dòng thuộc r1 và một dòng thuộc r2. Tập hợp giữ lần xuất hiện đầu tiên của mỗi phòng. Hãy đoán số lần gọi và danh sách khoá của r1 trước khi chạy.'),
    chay('Trace.java', `import java.util.*;

class Trace {
    record Call(String request, String service, String key) {}

    public static void main(String[] args) {
        var log = List.of(
            new Call("r1", "rooms", "A"),
            new Call("r1", "rooms", "B"),
            new Call("r1", "rooms", "A"),
            new Call("r2", "rooms", "B")
        );
        var keys = new LinkedHashSet<String>();
        int calls = 0;
        for (var row : log) {
            if (row.request().equals("r1") && row.service().equals("rooms")) {
                calls++;
                keys.add(row.key());
            }
        }
        System.out.println("r1 calls=" + calls);
        System.out.println("unique rooms=" + keys);
        System.out.println("batch requests=" + (keys.isEmpty() ? 0 : 1));
    }
}`, `r1 calls=3
unique rooms=[A, B]
batch requests=1`),
    p('The last line counts one possible batch request for a nonempty list. It does not measure a batch on a live service. Try adding a room that the current user cannot see. The room service must still check access for each key. A smaller number of calls is useful only if the page stays correct.',
      'Dòng cuối tính một lần gọi gộp có thể dùng cho danh sách có dữ liệu. Đây chưa phải phép đo trên dịch vụ thật. Hãy thử thêm phòng mà người dùng hiện tại không được xem. Bên phòng vẫn phải kiểm tra quyền với từng khoá. Giảm số lần gọi chỉ có ích khi trang vẫn đúng.'),
    h('A second look at the repository', 'Nhìn lại kho mã lần nữa'),
    p('A teammate says the report only reads the booking table, so it cannot damage the data. Ask what happens after the column is renamed. The report may fail even though it never writes anything. If it assumes that an empty result means there are no bookings, the desk may open the wrong room. Record this as a dependency on the shape of the data.',
      'Một bạn nói báo cáo chỉ đọc bảng đặt phòng nên không thể làm hỏng dữ liệu. Hãy hỏi chuyện gì xảy ra sau lần đổi tên cột. Báo cáo có thể lỗi dù chưa từng ghi gì. Nếu báo cáo hiểu kết quả trống là không có đơn, quầy có thể mở nhầm phòng. Hãy ghi nhận đây là phụ thuộc vào cấu trúc dữ liệu.'),
    p('Now inspect who writes to bookings. Suppose the reminder service marks a booking as cancelled when a text message fails. It has taken over a decision that belongs to booking. Moving the query into a shared library would hide the SQL in one place, but the decision would still be in the wrong service.',
      'Giờ hãy xem ai ghi vào bookings. Giả sử bên nhắc lịch đánh dấu huỷ đơn khi gửi tin thất bại. Nó đã tự nhận một quyết định thuộc về bên đặt phòng. Đưa truy vấn vào thư viện chung có thể gom SQL về một nơi, nhưng quyết định huỷ vẫn nằm sai dịch vụ.'),
    p('Write down the owner and the reason for each write. If the report needs only a room code, the booking team can return that field through a stable interface. If the reminder needs to record delivery, it can keep its own delivery record. The booking service can decide what to do when a reminder fails.',
      'Hãy ghi tên bên chịu trách nhiệm và lý do của mỗi lần ghi. Nếu báo cáo chỉ cần mã phòng, bên đặt phòng có thể trả trường ấy qua giao diện ổn định. Nếu bên nhắc lịch cần ghi kết quả gửi, nó có thể lưu kết quả ở bảng riêng. Bên đặt phòng sẽ quyết định cách xử lý khi tin nhắc thất bại.'),
    h('Measure the change on one page', 'Đo thay đổi trên một trang'),
    p('Choose a fixed list containing repeated rooms. Save a copy of the response with the group names removed. Run the page again after the change. Compare the order of bookings and the room assigned to each ID. A batch response might return rooms in a different order, so the code must join the results by key.',
      'Chọn danh sách cố định có phòng lặp lại. Lưu một bản phản hồi đã bỏ tên nhóm. Sau khi sửa, mở lại trang rồi so thứ tự các đơn và phòng của từng mã. Lần gọi gộp có thể trả phòng theo thứ tự khác, nên mã phải ghép kết quả theo khoá.'),
    p('Repeat the same trial with one room unavailable. Decide whether the phone should show the rest of the list or ask the student to retry. A single failed batch can hide every room if the response cannot represent a partial result. Compare that behaviour with the original page before approving the change.',
      'Lặp lại phép thử khi không lấy được thông tin một phòng. Hãy quyết định điện thoại nên hiện phần danh sách còn lại hay đề nghị sinh viên thử lại. Một lần gọi gộp thất bại có thể làm mất cả danh sách nếu phản hồi không thể hiện được kết quả từng phần. Hãy so với trang cũ trước khi duyệt bản sửa.'),
    loi('A count of 24 calls without a request ID could include several students. Group the log by request before blaming the loop.',
      'Con số 24 lần gọi thiếu mã yêu cầu có thể gộp nhiều sinh viên. Hãy nhóm nhật ký theo yêu cầu trước khi kết luận vòng lặp gây lỗi.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('Let one teammate find the SQL readers, another check release history and a third trace one page. The remaining two can run the mixed-version test and compare the page before and after one change. Keep the evidence in a short note beside the change.',
      'Nhờ một bạn tìm các nơi đọc SQL, một bạn xem lịch sử phát hành và một bạn lần theo một trang. Hai bạn còn lại thử ghép phiên bản cũ mới và so trang trước sau một lần sửa. Hãy giữ bằng chứng trong ghi chú ngắn cạnh bản sửa.'),
    p('For one application and one database, a transaction and clear module ownership are usually enough. If the team already has separate services, choose one dependency to remove first. For example, let the report read a stable booking interface. Repeat the rename test before tackling the many room calls.',
      'Với một ứng dụng và một cơ sở dữ liệu, giao dịch thường cùng ranh giới mô đun rõ ràng thường là đủ. Nếu nhóm đã tách dịch vụ, hãy chọn một phụ thuộc để gỡ trước. Chẳng hạn, cho báo cáo đọc qua giao diện đặt phòng ổn định. Thử đổi tên cột lại trước khi xử lý số lần gọi phòng.'),
    p('Record the old and new observations on the same sample of bookings. A page with fewer requests can still be slow if the new response is much larger. A better outcome is a correct page, a shorter wait and a change that the booking team can release on its own.',
      'Hãy ghi kết quả trước và sau trên cùng bộ đơn mẫu. Trang có ít yêu cầu hơn vẫn có thể chậm nếu phản hồi mới lớn hơn nhiều. Kết quả nhóm cần là trang chính xác, thời gian chờ ngắn hơn và bên đặt phòng có thể tự phát hành bản sửa.'),
    p('For the presentation, show one line from each kind of evidence. The query identifies the private column. The version test shows which combination breaks. The log shows repeated calls for the same page. If the reviewer asks whether splitting a service would help, use those three observations to explain what the team will change first.',
      'Khi trình bày, hãy đưa ra một dòng từ mỗi loại bằng chứng. Truy vấn chỉ ra cột riêng. Phép thử phiên bản chỉ ra tổ hợp bị lỗi. Nhật ký cho thấy các lần gọi lặp trên cùng trang. Nếu người chấm hỏi tách thêm dịch vụ có giúp ích không, hãy dùng 3 quan sát ấy để giải thích nhóm sẽ sửa gì trước.'),
  ],
  phut: 20,
  viec: [
    ['Trace a LabFlow equipment list and record its calls by request ID.', 'Lần theo danh sách thiết bị LabFlow rồi ghi số lần gọi theo mã yêu cầu.'],
    ['Choose one table change and list the services you would test with old and new versions.', 'Chọn một thay đổi bảng rồi liệt kê các dịch vụ cần thử với phiên bản cũ và mới.'],
  ],
  goiY: ['Separate a search hit from an actual call.', 'Phân biệt chỗ tìm thấy trong mã với lần gọi thực sự.'],
  tuKiem: [
    [['Why filter by request ID?', 'Vì sao lọc theo mã yêu cầu?'],['It separates one page load from other users’ activity.', 'Mã giúp tách một lần mở trang khỏi hoạt động của người khác.']],
    [['What does the mixed-version test reveal?', 'Thử ghép phiên bản cho biết gì?'],['It shows whether a change requires a coordinated release.', 'Nó cho biết thay đổi có buộc phát hành cùng lúc không.']],
  ],
  phongVan: [
    [['Is a shared server enough evidence?', 'Dùng chung máy đã đủ làm bằng chứng chưa?'],['I would inspect table ownership and direct writes first.', 'Tôi sẽ xem quyền quản lý bảng và các lần ghi trực tiếp trước.']],
    [['How would you detect a distributed monolith?', 'Bạn phát hiện nguyên khối phân tán thế nào?'],['I would check coordinated releases and test mixed versions.', 'Tôi kiểm tra các lần phát hành cùng lúc và thử ghép phiên bản.']],
    [['How do you validate batching?', 'Bạn kiểm tra cách gọi gộp thế nào?'],['I compare the fields, permissions and timing on the same input.', 'Tôi so trường dữ liệu, quyền và thời gian trên cùng đầu vào.']],
  ],
  tu: [
    [['Shared database','Cơ sở dữ liệu chung'],['Services may depend on private tables.', 'Dịch vụ có thể phụ thuộc bảng riêng của nhau.']],
    [['Distributed monolith','Nguyên khối phân tán'],['Separate processes change together.', 'Nhiều tiến trình buộc đổi cùng nhau.']],
    [['Chatty services','Gọi quá nhiều'],['Many calls for one task.', 'Nhiều lần gọi cho một việc.']],
  ],
  tomTat: [
    ['Trace each table reader.', 'Lần theo từng nơi đọc bảng.'],
    ['Test old and new versions together.', 'Thử ghép bản cũ và mới.'],
    ['Count calls per request.', 'Đếm lần gọi theo yêu cầu.'],
    ['Check access after batching.', 'Kiểm tra quyền sau khi gọi gộp.'],
    ['Measure again after one change.', 'Đo lại sau một lần sửa.'],
  ],
  lien: [
    link('software-architecture','swarch-3-2-modular-monolith','3.2 · Modular monolith','3.2 · Nguyên khối theo mô đun'),
    link('software-architecture','swarch-10-1-dong-bo-bat-dong-bo','10.1 · Waiting for calls','10.1 · Chờ cuộc gọi'),
  ],
});
