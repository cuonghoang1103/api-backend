import { bai, h, p, loi, lan, duLieu, doiChieu, chay, link } from './_chung-v2.mjs';

export default bai({
  lead: [
    'At 08:10, Mai books BETA-402 and the last STM32 kit for a 09:00 lab. Her receipt says BK-901. At 08:12, another team takes the kit. Mai refreshes the page and still sees her booking. Which record would you check first to tell whether waiting will help?',
    'Lúc 08:10, Mai đặt phòng BETA-402 và mượn bộ STM32 cuối cùng cho buổi lab lúc 09:00. Biên nhận ghi BK-901. Đến 08:12, nhóm khác lấy mất bộ kit. Mai tải lại trang vẫn thấy đơn. Bạn sẽ xem dòng nào trước để biết chờ thêm có ích không?',
  ],
  noiDung: [
    h('What survived the crash?', 'Tiến trình dừng rồi, còn lại gì?'),
    p('In lesson 8.4, BK-901 took time to show up because a copy of the data lagged behind. This time the room service saved the booking, then the process died before asking the equipment service to hold the kit. Look for a saved request to hold it. If nobody recorded that request, the equipment service has nothing to catch up on.',
      'Ở bài 8.4, BK-901 hiện chậm vì bản sao dữ liệu chưa kịp cập nhật. Lần này dịch vụ đặt phòng đã lưu đơn, rồi tiến trình chết trước khi nhờ dịch vụ thiết bị giữ kit. Hãy tìm yêu cầu giữ kit đã lưu. Nếu chẳng ai ghi lại yêu cầu ấy, bên thiết bị có chờ bao lâu cũng chẳng biết phải làm gì.'),
    lan(['The crash falls between two writes.', 'Lỗi rơi đúng vào khoảng giữa 2 lần ghi.'],
      [['App', 'Ứng dụng'], ['Room DB', 'CSDL phòng'], ['Stock', 'Kho']],
      ['08:10:00', 0, 1, ['Save BK-901', 'Lưu BK-901']],
      ['08:10:01', 0, 0, ['App stops', 'Dừng'], 'stop'],
      ['08:12:00', 2, 2, ['1 kit free', 'Còn 1 kit']]),
    h('Stop between the writes', 'Dừng giữa 2 lần ghi'),
    p('When one action requires two independent writes, we have a dual write. Save this Java 21 file in an empty folder. Each file stands for a record. The parent starts a child process and checks the files after the child stops. On the second run the child saves the request with the booking. The parent can now recover the work from that record.',
      'Một thao tác cần 2 lần ghi độc lập gọi là ghi kép (dual write). Lưu tệp Java 21 dưới đây trong thư mục trống. Mỗi tệp dữ liệu tượng trưng cho một dòng trong bảng. Chương trình chính mở một tiến trình con rồi kiểm tra các tệp khi tiến trình ấy dừng. Lượt sau, tiến trình con lưu yêu cầu cùng đơn đặt. Nhờ vậy chương trình chính biết phải làm gì tiếp.'),
    chay('Gap.java', `import java.nio.file.*;

class Gap {
    public static void main(String[] args) throws Exception {
        if (args.length > 0) {
            String booking = args[0].equals("split")
                ? "BK-901" : "BK-901 HOLD STM32";
            Files.writeString(Path.of("room"), booking);
            Runtime.getRuntime().halt(9);
        }

        for (String mode : new String[]{"split", "together"}) {
            Path dir = Files.createTempDirectory(Path.of("."), "lab");
            Path room = dir.resolve("room");
            Path kit = dir.resolve("kit");
            String source = Path.of("Gap.java").toAbsolutePath().toString();
            int exit = new ProcessBuilder("java", source, mode)
                .directory(dir.toFile()).inheritIO().start().waitFor();
            if (exit != 9) throw new IllegalStateException();
            String saved = Files.readString(room);
            if (saved.contains("HOLD")) Files.writeString(kit, saved);
            System.out.println(mode + ": " + saved
                + ", recovered=" + Files.exists(kit));
            Files.deleteIfExists(kit);
            Files.delete(room);
            Files.delete(dir);
        }
    }
}`, `split: BK-901, recovered=false
together: BK-901 HOLD STM32, recovered=true`),
    p('In both runs halt(9) kills the child just after it writes the room file. Only the second run leaves a request to recover. The kit might already be gone by the time stock handles it. This experiment tests a process crash after a completed write.',
      'Cả 2 lượt đều dùng halt(9) để dừng tiến trình con ngay sau khi ghi tệp room. Chỉ lượt sau mới còn yêu cầu để khôi phục. Đến lúc kho xử lý, kit có thể đã hết. Thí nghiệm này xét lỗi tiến trình sau khi ghi xong tệp.'),
    h('Can both sides decide together?', 'Hai bên có thể cùng quyết định không?'),
    p('If your team of 5 runs one application with one database, a normal transaction usually suffices. Save the booking and claim the kit together. If the claim fails, cancel both changes before committing.',
      'Nếu nhóm 5 người làm một ứng dụng với một cơ sở dữ liệu, giao dịch thường là đủ. Bạn lưu đơn và giữ kit trong cùng giao dịch. Nếu giữ kit thất bại, bạn huỷ cả 2 thay đổi trước khi chốt.'),
    p('With separate databases, a coordinator can use two-phase commit (2PC). First it asks each side to prepare. If both agree, it records the decision and tells them to commit. Suppose the kit service votes yes and loses contact. It may have to wait for the decision because the coordinator could already have committed the booking.',
      'Với 2 cơ sở dữ liệu riêng, bên điều phối có thể dùng giao thức chốt 2 pha (two-phase commit, 2PC). Trước hết, bên điều phối hỏi từng bên đã sẵn sàng chưa. Nếu nhận được sự đồng ý từ cả hai phía, bên điều phối lưu quyết định rồi báo cho họ chốt. Giả sử kho đã đồng ý mà mất liên lạc. Kho có thể phải giữ kit để chờ vì bên điều phối có thể đã quyết định chốt đơn.'),
    duLieu(['A prepared participant can block a new booking.', 'Kho đã hứa giữ kit nên đơn mới có thể phải chờ.'],
      'kit_holds', ['kit_code', 'booking_id', ['State', 'Trạng thái']],
      ['08:09:59', [['STM32', '—', ['Free', 'Trống']]]],
      ['08:10:00', [['STM32', 'BK-901', ['Prepared', 'Đã hứa']]]],
      ['08:12:00', [['STM32', 'BK-901', ['Waiting', 'Đang chờ']]]]),
    p('Imagine the second team arriving at the desk at 08:12. In the first diagram, stock could lend the kit because it had never heard of Mai. In this diagram, stock has already promised to keep it available. The person at the desk sees the same kit on the shelf in both cases. The difference lies in what stock has promised and recorded.',
      'Hãy đặt mình vào nhóm thứ hai đến quầy lúc 08:12. Ở hình đầu, kho có thể cho nhóm bạn mượn vì chưa từng nhận yêu cầu của Mai. Ở hình này, kho đã hứa giữ kit. Dù trong cả 2 trường hợp bạn đều thấy bộ kit nằm trên kệ, người trực phải xem kho đã ghi nhận lời hứa nào trước khi giao cho bạn.'),
    h('What if the kit is gone?', 'Nếu kit đã hết thì sao?'),
    p('When each service commits separately, a saga links the steps with business actions for failure. Mai might agree to release the room if stock refuses the request. That release is a new action with its own record. If she wants to keep the room, the team needs a different rule.',
      'Khi mỗi dịch vụ chốt riêng, một chuỗi giao dịch (saga) nối các bước và quy định cách xử lý khi hỏng. Mai có thể đồng ý trả phòng nếu kho từ chối. Việc trả phòng là một hành động mới, có dòng ghi riêng. Nếu Mai muốn giữ phòng, nhóm phải đặt quy tắc khác.'),
    p('To keep the request from disappearing, save it in an outbox alongside the booking in the same transaction. A sender can pick it up later. Change data capture (CDC) is one way to notice new rows by following database changes.',
      'Để yêu cầu khỏi biến mất, hãy ghi nó vào bảng thư đi (outbox) cùng giao dịch với đơn đặt. Tiến trình gửi có thể lấy thư sau. Một cách phát hiện thư mới là theo dõi thay đổi dữ liệu (change data capture, CDC) trong cơ sở dữ liệu.'),
    doiChieu(['The saved request survives the restart.', 'Yêu cầu vẫn còn sau khi khởi động lại.'],
      [['Booking alone', 'Chỉ lưu đơn'], ['Booking + outbox', 'Đơn + outbox']],
      ['08:10 ‧ BK-901', '08:10 ‧ BK-901'],
      [['No request', 'Thiếu yêu cầu'], ['HOLD STM32', 'HOLD STM32']],
      [['Sender stops', 'Bên gửi dừng'], ['Sender stops', 'Bên gửi dừng']],
      [['08:11 ‧ Nothing', '08:11 ‧ Trống'], ['08:11 ‧ HOLD found', '08:11 ‧ Có yêu cầu']]),
    h('What would you tell Mai?', 'Bạn sẽ nhắn gì cho Mai?'),
    p('At 08:11 the sender has picked up the request. Suppose stock is still offline. A teammate suggests showing “Room and kit confirmed” because the application has saved both rows. Ask them to point to the evidence that stock accepted the request. Both rows belong to the room service, so neither can answer that question.',
      'Lúc 08:11, bên gửi đã lấy được yêu cầu nhưng kho vẫn mất liên lạc. Một bạn trong nhóm đề xuất hiện “Đã xác nhận phòng và kit” vì ứng dụng đã lưu đủ 2 dòng. Bạn hãy nhờ bạn ấy chỉ ra dòng nào cho biết kho đã đồng ý. Cả 2 dòng đều nằm ở bên đặt phòng nên mình vẫn chưa biết kho trả lời thế nào.'),
    p('Now suppose stock replies at 08:13 that it has no kit left. Mai says she can borrow one from a friend. If the team has already released the room without asking her, she may lose the slot as well. That is why the booking form needs to ask whether the two reservations must go together.',
      'Giả sử lúc 08:13 kho báo hết kit. Mai nói mình có thể mượn của bạn. Nếu nhóm tự trả phòng trước khi hỏi Mai, bạn ấy có thể mất luôn khung giờ. Vì vậy, ngay lúc đặt, hãy hỏi Mai có muốn giữ phòng nếu hết kit hay không. Câu trả lời ấy quyết định bước tiếp theo.'),
    p('Distributed Systems Chapter 8 explains why the two sides may have to wait. Kafka Chapters 7–8 explore how to move changes and use events to rebuild data. Here we start with Mai’s choice and work out which records and actions the application needs to honour it.',
      'Distributed Systems giải thích vì sao phải chờ. Kafka dạy cách chuyển thay đổi và dựng lại dữ liệu từ sự kiện. Ở đây, mình thiết kế ứng dụng theo lựa chọn của Mai.'),
    loi('Marking BK-901 confirmed as soon as the request is saved promises Mai a kit that nobody has reserved. Show “Checking stock” until the stock service replies.',
      'Báo BK-901 đã xác nhận ngay khi lưu yêu cầu khiến Mai tin rằng kit đã được giữ. Hãy hiện “Đang kiểm tra kho” cho tới khi kho trả lời.'),
  ],
  phut: 15,
  viec: [
    ['Draw the timeline for a LabFlow request for a room and a projector. Mark a crash after each write and list what the next process can read.', 'Vẽ dòng thời gian cho đơn đặt phòng kèm máy chiếu trên LabFlow. Đánh dấu lỗi sau từng lần ghi và liệt kê những gì tiến trình sau đọc được.'],
    ['Write one question for the user about a missing projector and one status message to show while waiting.', 'Hỏi người đặt xem họ muốn làm gì nếu hết máy chiếu. Viết thông báo trong lúc chờ.'],
  ],
  goiY: ['Compare the receipt with the records available after a restart. Which promise does each record support?', 'Đối chiếu biên nhận với dữ liệu còn lại khi khởi động lại. Mỗi dòng đủ để bạn hứa điều gì?'],
  tuKiem: [
    [['What distinguishes a delay from a lost request?', 'Làm sao phân biệt chậm với mất yêu cầu?'], ['Look for durable work waiting to be sent or processed.', 'Tìm yêu cầu đã lưu đang chờ gửi hoặc xử lý.']],
    [['What does recovered=true mean?', 'recovered=true có nghĩa gì?'], ['The parent recreated the request file from the saved booking.', 'Chương trình chính tạo lại được tệp yêu cầu từ đơn đã lưu.']],
  ],
  phongVan: [
    [['Would you add an outbox to every booking?', 'Bạn có thêm outbox cho mọi đơn đặt không?'], ['I would start with one transaction. I would add an outbox when a committed booking must reliably trigger work elsewhere.', 'Tôi bắt đầu bằng một giao dịch. Tôi thêm outbox khi đơn đã chốt phải báo cho hệ thống khác và tin ấy cần đến nơi kể cả sau sự cố.']],
    [['Why might 2PC block?', 'Vì sao 2PC có thể bị chặn?'], ['A participant that voted yes may need to hold its resources while it waits for the final decision.', 'Bên đã đồng ý có thể phải giữ tài nguyên trong lúc đợi quyết định cuối cùng.']],
    [['Does CDC decide whether to release the room?', 'CDC có quyết định trả phòng không?'], ['CDC reports a change. I would put the release rule in the booking workflow and agree it with the user.', 'CDC chuyển thông tin về thay đổi. Tôi sẽ thống nhất với người đặt rồi đưa quy tắc trả phòng vào quy trình đặt lịch.']],
  ],
  tu: [
    [['Dual write', 'Ghi kép'], ['One booking requires two independent writes.', 'Một đơn cần 2 lần ghi độc lập.']],
    ['2PC', ['Both sides prepare before a joint decision.', 'Hai bên chuẩn bị trước khi chốt chung.']],
    ['Saga', ['Steps with a plan for failure.', 'Chuỗi bước có cách xử lý khi hỏng.']],
    ['Outbox', ['Work saved alongside a booking.', 'Thư đi lưu cùng đơn đặt.']],
    ['CDC', ['Following changes in the database.', 'Theo dõi thay đổi trong cơ sở dữ liệu.']],
  ],
  tomTat: [
    ['Check what survived the crash.', 'Xem dữ liệu nào còn sau sự cố.'],
    ['Use one transaction when possible.', 'Dùng một giao dịch khi có thể.'],
    ['A prepared service may have to wait.', 'Bên đã hứa chốt có thể phải chờ.'],
    ['A saga defines what to do if stock refuses.', 'Saga quy định cách xử lý khi kho từ chối.'],
    ['An outbox keeps the request available for delivery.', 'Outbox giữ yêu cầu để gửi sau.'],
  ],
  lien: [
    link('software-architecture', 'swarch-8-4-nhat-quan-cuoi', '8.4 · Why a booking appears late', '8.4 · Vì sao đơn hiện chậm'),
    link('distributed-systems', 'dist-8-1-dual-write', 'Distributed Systems 8.1 · Dual writes', 'Distributed Systems 8.1 · Ghi kép'),
    link('distributed-systems', 'dist-8-2-2pc', 'Distributed Systems 8.2 · 2PC', 'Distributed Systems 8.2 · 2PC'),
    link('kafka', 'kafka-7-3-outbox', 'Kafka 7.3 · Outbox and CDC', 'Kafka 7.3 · Outbox và CDC'),
    link('kafka', 'kafka-8-4-event-sourcing', 'Kafka 8.4 · Event sourcing', 'Kafka 8.4 · Event sourcing'),
  ],
});
