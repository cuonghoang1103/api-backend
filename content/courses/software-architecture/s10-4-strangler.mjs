import { bai, h, p, loi, chay, link, lan, banDo, maTran } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The team switched every room search to the new module on Friday. Monday’s demo starts with BETA-402 showing 3 free slots. The desk can offer only 2. The old code had excluded a maintenance slot. How would you change one route without asking every student to trust the new answer?',
    'Thứ 6, nhóm chuyển toàn bộ tra cứu phòng sang mô đun mới. Mở đầu buổi trình bày sáng thứ 2, BETA-402 hiện 3 khung giờ trống. Quầy chỉ cho đặt 2 khung vì có một khung bảo trì mà mã cũ đã loại ra. Bạn sẽ chuyển một đường gọi thế nào để sinh viên chưa phải tin ngay kết quả mới?',
  ],
  noiDung: [
    h('Choose one path', 'Chọn một đường gọi'),
    p('The original LabFlow application handles room searches, reservations and equipment loans. The team wants to extract room search. It is tempting to rewrite the application and switch all pages together. Start with the question the desk can check today. How many slots are available for BETA-402 on a particular date?',
      'Ứng dụng LabFlow ban đầu xử lý tra cứu phòng, đặt lịch và mượn thiết bị. Nhóm muốn tách phần tra cứu phòng. Viết lại ứng dụng rồi chuyển mọi trang cùng lúc nghe có vẻ nhanh. Hãy bắt đầu bằng câu hỏi quầy có thể kiểm tra hôm nay. Phòng BETA-402 còn bao nhiêu khung giờ trống vào ngày đã chọn?'),
    p('The strangler fig approach takes its name from a plant that grows around an existing tree. In software, the new implementation takes over one function at a time while the old application still serves the rest. Martin Fowler described this approach in 2004. Here the first function is a read, so comparing two answers will not create two bookings.',
      'Cách tách dần (strangler fig) lấy tên từ loài cây mọc quanh một cây có sẵn. Trong phần mềm, bản mới tiếp quản từng chức năng trong khi ứng dụng cũ vẫn phục vụ phần còn lại. Martin Fowler mô tả cách này năm 2004. Ở đây chức năng đầu tiên là đọc, nên việc so 2 kết quả sẽ không tạo ra 2 đơn đặt phòng.'),
    banDo(['Only room search has two implementations.', 'Chỉ đường tra cứu phòng có 2 bản thực hiện.'],
      [['Clients','Người dùng'],['Web',['Phone','Điện thoại']]],
      [['Room search route','Đường tra cứu phòng'],['GET /rooms']],
      [['Implementations','Nơi xử lý'],[['Old app','Bản cũ'],['New module','Mô đun mới']]],
      [['Read only','Chỉ đọc'],[['Room slots','Khung giờ phòng']]]),
    p('Keep the public request stable. Inside the application, put a small router in front of the two implementations. It chooses which answer the caller sees. It can also send a copy of the read to the other implementation for comparison. This second read must have no effect on the student’s reservation.',
      'Giữ nguyên yêu cầu từ phía người dùng. Bên trong ứng dụng, đặt bộ định tuyến (router) nhỏ trước 2 bản xử lý. Bộ này chọn câu trả lời gửi cho người gọi. Nó cũng có thể gửi bản sao yêu cầu đọc sang bên kia để so sánh. Lần đọc thứ hai phải tránh làm thay đổi đơn của sinh viên.'),
    h('Translate the old vocabulary', 'Dịch cách gọi của hệ thống cũ'),
    p('The old system calls any slot without a booking “empty”. The new module must distinguish empty from available. An empty slot may be set aside for maintenance. Ask the desk to define the words before copying the old field into the new model.',
      'Hệ thống cũ gọi mọi khung chưa có đơn là “trống”. Mô đun mới cần phân biệt chưa có đơn với được phép đặt. Khung chưa có đơn có thể dành cho bảo trì. Hãy nhờ quầy giải thích mỗi từ trước khi chép trường cũ vào mô hình mới.'),
    p('An anti-corruption layer is a translation boundary. It reads the old representation and produces values that make sense to the new module. If a maintenance flag is missing, it can report an unknown state for review. Treating every missing flag as false would make a doubtful slot look available.',
      'Lớp chống hỏng (anti-corruption layer) là ranh giới dịch dữ liệu. Nó đọc cách biểu diễn cũ rồi tạo giá trị có nghĩa với mô đun mới. Nếu thiếu thông tin bảo trì, nó có thể báo trạng thái chưa rõ để kiểm tra. Coi mọi cờ bị thiếu là sai sẽ khiến một khung chưa chắc chắn trông như đặt được.'),
    maTran(['A slot is available only when both checks pass.', 'Chỉ cho đặt khi cả hai điều kiện đều đạt.'],
      [['No booking','Chưa có đơn'],['Booked','Đã có đơn']],
      [['Open','Mở phòng'],['Maintenance','Bảo trì']],
      [[['Available','Đặt được'],['Taken','Đã giữ']],[['Blocked','Đóng'],['Review','Kiểm tra']]], [[0,0]]),
    p('The lower right cell is worth a conversation. A maintenance slot with an existing booking may mean the desk closed the room after accepting a reservation. The translation layer can raise the conflict, but deciding whether to move the group belongs to the lab staff.',
      'Ô dưới bên phải đáng để hỏi lại. Khung bảo trì đã có đơn có thể do quầy đóng phòng sau khi nhận đặt. Lớp dịch có thể báo xung đột. Còn quyết định chuyển nhóm sang phòng khác hay không thuộc về người phụ trách lab.'),
    h('Compare before switching', 'So kết quả trước khi chuyển'),
    p('Use the same room, date and permissions on both paths. Compare the slot IDs and reasons for exclusion, not just the total. Two lists can both contain 2 slots while disagreeing about which hours are free. Keep the sample small enough for the desk to verify.',
      'Dùng cùng phòng, ngày và quyền truy cập trên cả 2 đường. Hãy so mã khung giờ và lý do loại từng khung. Hai danh sách có thể cùng chứa 2 khung nhưng khác giờ. Chọn mẫu đủ nhỏ để người trực kiểm tra được.'),
    lan(['The mismatch keeps the old result on the screen.', 'Khi hai bên lệch nhau, màn hình vẫn dùng kết quả cũ.'],
      [['Router','Định tuyến'],['Old','Bản cũ'],['New','Bản mới']],
      ['09:00:00',0,1,'BETA-402'],
      ['09:00:01',1,0,['2 free','Trống 2']],
      ['09:00:02',0,2,'BETA-402'],
      ['09:00:03',2,0,['3 free','Trống 3']],
      ['09:00:04',0,0,['Keep old','Giữ bản cũ']]),
    p('For the Java 21 example, assign each request a stable bucket from 0 to 99. A share of 10 allows buckets below 10 to use the new implementation. The program also requires the two results to match. This simple check is for a migration experiment, not a permanent requirement to run both systems.',
      'Trong ví dụ Java 21, mỗi yêu cầu có một nhóm cố định từ 0 đến 99. Mức chuyển 10 cho phép các nhóm dưới 10 dùng bản mới. Chương trình còn yêu cầu 2 kết quả phải khớp. Đây là phép kiểm trong lúc chuyển đổi. Sau khi chuyển xong, nhóm có thể bỏ việc chạy cả 2 bản.'),
    chay('Route.java', `import java.util.*;

class Route {
    record Slot(String room, int free) {}

    static Slot oldRead(String room) {
        return new Slot(room, 2);
    }

    static Slot newRead(String room, boolean fixed) {
        int available = fixed ? 2 : 3;
        return new Slot(room, available);
    }

    static void read(int bucket, int share, boolean fixed) {
        String room = "BETA-402";
        Slot old = oldRead(room);
        Slot candidate = newRead(room, fixed);
        boolean equal = old.equals(candidate);
        boolean useNew = bucket < share && equal;
        Slot result = useNew ? candidate : old;
        System.out.println(bucket + " match=" + equal
            + " source=" + (useNew ? "new" : "old")
            + " free=" + result.free());
    }

    public static void main(String[] args) {
        read(3, 0, false);
        read(3, 10, false);
        read(3, 10, true);
        read(67, 10, true);
        read(67, 100, true);
    }
}`, `3 match=false source=old free=2
3 match=false source=old free=2
3 match=true source=new free=2
67 match=true source=old free=2
67 match=true source=new free=2`),
    p('Read the first two lines together. Bucket 3 would qualify at a share of 10, but the mismatch keeps the old answer. After fixing the maintenance case, bucket 3 uses the new implementation. Bucket 67 stays on the old path until the share reaches 100. The example deliberately returns a fixed count to isolate the routing decision.',
      'Đọc 2 dòng đầu cùng nhau. Nhóm 3 đủ điều kiện khi mức chuyển là 10, nhưng kết quả lệch nên vẫn dùng bản cũ. Sau khi sửa trường hợp bảo trì, nhóm 3 dùng bản mới. Nhóm 67 vẫn đi đường cũ tới khi mức chuyển đạt 100. Ví dụ cố định số khung để bạn tập trung vào quyết định định tuyến.'),
    p('A live comparison has another complication. A student might book a slot between the two reads. The answers can differ even when both implementations are correct. Use a fixed sample or a common data version when testing. In a live trial, log the version and investigate differences before declaring a defect.',
      'Khi so trên hệ thống đang chạy, một sinh viên có thể đặt phòng giữa 2 lần đọc. Kết quả có thể khác dù cả hai bản đều đúng. Khi thử, hãy dùng mẫu cố định hoặc cùng phiên bản dữ liệu. Trong lượt thử thật, hãy ghi phiên bản và tìm nguyên nhân chênh lệch trước khi kết luận có lỗi.'),
    h('Rehearse a smaller rollout', 'Tập chuyển trên phạm vi nhỏ'),
    p('Before the demo, ask a teammate to prepare three examples. For the first room every slot is available. For the second one slot is reserved. For the third there is a maintenance window. Ask the person writing the new module to predict each result before seeing the old response. This helps the team notice an assumption that both versions share.',
      'Trước buổi trình bày, hãy nhờ một bạn chuẩn bị 3 ví dụ. Phòng đầu có mọi khung đều đặt được. Phòng thứ hai có một khung đã giữ. Phòng thứ ba có lịch bảo trì. Nhờ người viết mô đun mới dự đoán từng kết quả trước khi xem phản hồi cũ. Cách này giúp nhóm phát hiện giả định sai mà cả 2 bản cùng mắc.'),
    p('Next, invite one teammate to use the new route while the others stay on the old one. If the phone sends the same request again, it should stay in the same group. A random choice on every refresh can make the page jump between two answers and make a report difficult to reproduce.',
      'Tiếp theo, cho một bạn dùng đường mới trong khi các bạn khác vẫn đi đường cũ. Nếu điện thoại gửi lại cùng yêu cầu, nó nên ở cùng nhóm. Chọn ngẫu nhiên mỗi lần tải có thể khiến trang lúc hiện kết quả này, lúc hiện kết quả khác. Khi có người báo lỗi, nhóm sẽ khó làm lại đúng tình huống.'),
    p('Write down the route, inputs and the implementation that answered. A short note such as “BETA-402, Tuesday, old reader, two available slots” is enough to start a conversation. When the candidate disagrees, keep the evidence for the team and show only the selected answer to the student.',
      'Hãy ghi đường gọi, đầu vào và bản đã trả lời. Một ghi chú như “BETA-402, thứ 3, bên đọc cũ, còn 2 khung” đã đủ để bắt đầu trao đổi. Khi bản mới trả khác, hãy giữ bằng chứng cho nhóm và chỉ hiện câu trả lời đã chọn cho sinh viên.'),
    p('A colleague asks why the team needs to compare at all if the new tests pass. The tests may cover normal booking rules while missing a local exception. Ask the desk about cleaning time between classes, access restrictions and room closures. Add each confirmed exception to the examples before moving more traffic.',
      'Một bạn hỏi vì sao vẫn phải so khi các phép thử mới đều đạt. Bộ kiểm có thể bao quát quy định đặt phòng thông thường nhưng bỏ sót ngoại lệ tại lab. Hãy hỏi quầy về thời gian dọn phòng giữa các buổi, giới hạn ra vào và lịch đóng phòng. Thêm từng ngoại lệ đã xác nhận vào bộ ví dụ trước khi chuyển thêm yêu cầu.'),
    p('What if the candidate stops answering? The router must have a limited wait for the comparison. Otherwise a slow candidate can make the old route slow even when every student still sees the old answer. Record a missing response separately from a different result.',
      'Nếu bản mới ngừng trả lời thì sao? Bộ định tuyến cần giới hạn thời gian đợi để so. Nếu không, bản mới chậm có thể kéo cả đường cũ chậm dù sinh viên vẫn nhận kết quả cũ. Hãy ghi riêng trường hợp mất phản hồi và trường hợp có kết quả nhưng khác nhau.'),
    p('Set the share back to zero and repeat the same request. Check the actual source in the log. A switch visible on a dashboard is useful only if it changes where the request goes. Keep that rehearsal in the team’s notes for the next migration.',
      'Hãy đặt mức chuyển về 0 rồi gửi lại cùng yêu cầu. Kiểm tra trong nhật ký xem bên nào thực sự trả lời. Nút chuyển trên bảng điều khiển chỉ hữu ích khi nó đổi được nơi xử lý. Giữ kết quả diễn tập trong ghi chú cho lần chuyển tiếp theo.'),
    h('What about the code inside one application?', 'Nếu vẫn ở trong một ứng dụng thì sao?'),
    p('A team of five can keep one application and one database. Define an interface for looking up rooms. First let it call the existing code. Then add a second implementation behind the same interface and let the team switch between them. This technique is called branch by abstraction. The choice lives in the running code rather than a long-lived branch in the repository.',
      'Nhóm 5 người có thể giữ một ứng dụng và một cơ sở dữ liệu. Hãy định nghĩa giao diện tra cứu phòng. Đầu tiên cho giao diện gọi mã hiện có. Sau đó thêm bản xử lý thứ hai phía sau cùng giao diện và cho nhóm chuyển qua lại. Kỹ thuật này gọi là phân nhánh qua lớp trừu tượng (branch by abstraction). Lựa chọn nằm trong mã đang chạy thay vì một nhánh kéo dài trong kho mã.'),
    p('If the new module later needs to accept bookings, agree on a single writer first. A duplicated read costs time. A duplicated write can reserve two slots or charge the same group twice. A switch back to the old reader cannot undo those actions.',
      'Nếu sau này mô đun mới cần nhận đơn, hãy thống nhất trước bên duy nhất được ghi. Đọc 2 lần tốn thời gian. Ghi 2 lần có thể giữ 2 khung hoặc tính tiền nhóm 2 lần. Chuyển lại bên đọc cũ không thể huỷ những việc đã xảy ra.'),
    loi('Do not assume the old result is correct just because it is familiar. Check a disagreement with the desk and preserve the reason for the decision.',
      'Đừng mặc định kết quả cũ đúng chỉ vì đã quen dùng. Hãy hỏi quầy khi hai bên lệch nhau và ghi lại lý do chọn kết quả.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('Choose one read that has caused trouble. Assign one person to collect examples, one to write the adapter, one to implement the new path, one to compare responses and one to rehearse switching back. Keep booking writes in the existing transaction. Agree on a condition that stops the rollout, such as exposing a maintenance slot.',
      'Chọn một đường đọc từng gây lỗi. Phân công một bạn thu thập ví dụ, một bạn viết phần chuyển đổi, một bạn làm đường mới, một bạn so phản hồi và một bạn tập chuyển lại. Giữ thao tác đặt phòng trong giao dịch hiện tại. Thống nhất điều kiện dừng chuyển, chẳng hạn lộ khung bảo trì cho người đặt.'),
    p('Once the new path handles every agreed case, check whether anything still calls the old code. Remove it only when the team has a recovery plan and no remaining callers. That final check keeps a temporary migration from becoming permanent maintenance work.',
      'Khi đường mới xử lý đủ các trường hợp đã thống nhất, hãy kiểm tra còn nơi nào gọi mã cũ không. Chỉ bỏ mã cũ khi nhóm đã có cách khôi phục và không còn bên gọi nào. Bước cuối giúp nhóm tránh phải bảo trì mã chuyển đổi mãi về sau.'),
    p('If the team has no plan to split the application, the same exercise works inside one module. Compare the old and new methods on the same input. The router can be a method call. Introduce a separate service only when the group can explain why it needs to run independently.',
      'Nếu nhóm chưa định tách ứng dụng, bạn vẫn có thể thử ngay trong một mô đun. Hãy so hàm cũ và mới với cùng đầu vào. Bộ định tuyến có thể chỉ là một lời gọi hàm. Chỉ tách thành dịch vụ khi nhóm giải thích được vì sao nó cần chạy độc lập.'),
  ],
  phut: 20,
  viec: [
    ['Choose a LabFlow equipment lookup and list the old fields that need translation.', 'Chọn đường tra thiết bị trên LabFlow rồi liệt kê các trường cũ cần dịch.'],
    ['Change Route.java to compare two lists. Define a condition for switching back.', 'Sửa Route.java để so 2 danh sách. Đặt điều kiện chuyển lại.'],
  ],
  goiY: ['Try equal counts with different IDs.', 'Thử 2 danh sách cùng số lượng nhưng khác mã.'],
  tuKiem: [
    [['Why start with a read?', 'Vì sao bắt đầu từ thao tác đọc?'],['The comparison can run without changing the booking.', 'Có thể so kết quả mà không đổi đơn.']],
    [['What does the adapter protect?', 'Lớp chuyển đổi bảo vệ gì?'],['It preserves the new model’s meaning when old data arrives.', 'Nó giữ đúng nghĩa của mô hình mới khi nhận dữ liệu cũ.']],
  ],
  phongVan: [
    [['How would you select the first route?', 'Bạn chọn đường gọi đầu tiên thế nào?'],['I would pick a read with clear examples and an easy way back.', 'Tôi chọn đường đọc có ví dụ rõ và dễ chuyển lại.']],
    [['What if both answers differ?', 'Nếu 2 câu trả lời lệch nhau thì sao?'],['I check the inputs and ask the desk to confirm the rule.', 'Tôi kiểm tra đầu vào rồi nhờ quầy xác nhận quy tắc.']],
    [['How do you migrate writes?', 'Bạn chuyển thao tác ghi thế nào?'],['I would establish one writer and test recovery before switching.', 'Tôi xác định một bên ghi rồi thử khôi phục trước khi chuyển.']],
  ],
  tu: [
    ['Strangler fig',['Move one function at a time.', 'Chuyển từng chức năng.']],
    [['Anti-corruption layer','Lớp chống hỏng'],['Translate old data at a boundary.', 'Dịch dữ liệu cũ tại ranh giới.']],
    [['Branch by abstraction','Phân nhánh qua lớp trừu tượng'],['Switch implementations behind an interface.', 'Đổi bản xử lý sau giao diện.']],
  ],
  tomTat: [
    ['Start with one read.', 'Bắt đầu bằng một đường đọc.'],
    ['Translate old meanings.', 'Dịch đúng nghĩa dữ liệu cũ.'],
    ['Compare matching inputs.', 'So trên cùng đầu vào.'],
    ['Keep one writer.', 'Giữ một bên ghi.'],
    ['Rehearse the way back.', 'Tập chuyển lại.'],
  ],
  lien: [
    link('software-architecture','swarch-6-4-context-map','6.4 · Context map','6.4 · Bản đồ ngữ cảnh'),
    link('software-architecture','swarch-10-3-anti-pattern','10.3 · Dependencies','10.3 · Phụ thuộc'),
  ],
});
