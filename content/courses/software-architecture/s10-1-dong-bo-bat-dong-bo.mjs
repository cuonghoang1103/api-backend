import { bai, h, p, loi, bang, chay, link, lan, maTran, thang } from './_chung-v2.mjs';

export default bai({
  lead: [
    '“I tapped Book twice. Which receipt should I keep?” Mai posts two screenshots in the LabFlow group chat. The first request saved BK-2 at 08:46, then waited 8 seconds for the reminder service. The phone gave up after 5 seconds. What did Mai actually need to know before tapping again?',
    '“Mình bấm Đặt 2 lần rồi. Giữ biên nhận nào đây?” Mai gửi 2 ảnh chụp vào nhóm LabFlow. Yêu cầu đầu lưu BK-2 lúc 08:46 rồi đợi bên nhắc lịch 8 giây. Điện thoại bỏ cuộc sau 5 giây. Theo bạn, trước khi bấm lại, Mai thực sự cần biết điều gì?',
  ],
  noiDung: [
    h('What can Mai do next?', 'Mai cần làm gì tiếp?'),
    p('Mai is standing at the lab door. She needs to know whether the 11:00 slot belongs to her. The reminder helps her come back on time, but she can leave the page before it is sent. Ask the team to write the two answers separately. One is a decision about the room. The other is progress on a later task.',
      'Mai đang đứng trước cửa lab. Bạn ấy cần biết khung 11:00 đã thuộc về mình chưa. Tin nhắc giúp Mai quay lại đúng giờ, nhưng bạn ấy có thể rời trang trước khi tin được gửi. Hãy nhờ nhóm viết riêng 2 câu trả lời. Một câu cho biết ai giữ phòng, câu còn lại cho biết việc nhắc lịch đã tới đâu.'),
    lan(['The booking survives even though the phone stops waiting.', 'Điện thoại hết chờ nhưng đơn vẫn còn.'],
      [['Phone','Điện thoại'],['Booking','Đặt phòng'],['Reminder','Nhắc lịch']],
      ['08:46:00',0,1,['Book 11:00','Đặt 11:00']],
      ['08:46:01',1,1,['Save BK-2','Lưu BK-2']],
      ['08:46:01',1,2,['Send reminder','Gửi tin nhắc']],
      ['08:46:05',0,0,['Timeout','Hết hạn']],
      ['08:46:09',1,0,['Receipt','Biên nhận'],'lost']),
    p('A synchronous call keeps the caller waiting for a result. Here the page waits for the booking decision. With asynchronous work the caller can continue once the task has been accepted. The reminder can run later. A service that must be available at the same time as its caller creates temporal coupling.',
      'Gọi đồng bộ (synchronous call) nghĩa là bên gọi chờ kết quả. Ở đây trang đợi quyết định đặt phòng. Với công việc bất đồng bộ (asynchronous work), bên gọi có thể làm tiếp khi yêu cầu đã được nhận. Việc nhắc lịch có thể chạy sau. Nếu bên gọi và bên nhận phải cùng hoạt động đúng lúc ấy, ta có sự ghép nối thời gian (temporal coupling).'),
    p('Before choosing, ask what happens if the other side is down. If the room check is unavailable, the application cannot safely promise the slot. If reminders are unavailable, the application can still show BK-2 and say that the reminder is pending. The same outage has a different meaning for each task.',
      'Trước khi chọn, hãy hỏi nếu bên kia chết thì sao. Khi không kiểm tra được phòng, ứng dụng chưa thể hứa giữ khung giờ. Khi bên nhắc lịch ngừng chạy, ứng dụng vẫn có thể hiện BK-2 và báo tin nhắc đang chờ. Cùng một sự cố nhưng hậu quả khác nhau tuỳ công việc.'),
    maTran(['Choose the response by asking what the user can safely do.', 'Chọn câu trả lời theo việc người dùng có thể làm tiếp.'],
      [['Needs result','Cần kết quả'],['Can wait','Đợi được']],
      [['Online','Đang chạy'],['Offline','Đang lỗi']],
      [[['Answer','Trả kết quả'],['Queue task','Lưu việc']],[['Say unknown','Báo chưa rõ'],['Retry later','Thử lại sau']]]),
    h('Two-minute refresher', 'Nhớ lại trong 2 phút'),
    p('For a chain, add the waiting times. If you wait 40 ms for the room and then 60 ms for the kit, the two calls take 40 + 60 = 100 ms. For independent successes, multiply the probabilities. If both calls succeed 90% of the time, the chance that both succeed is 0.9 × 0.9 = 0.81, or 81%.',
      'Với chuỗi gọi nối tiếp, hãy cộng thời gian chờ. Nếu đợi phòng 40 ms rồi đợi kit 60 ms, tổng thời gian là 40 + 60 = 100 ms. Với các lần thành công độc lập, hãy nhân xác suất. Nếu mỗi bên thành công 90 %, xác suất cả hai thành công là 0,9 × 0,9 = 0,81, tức 81 %.'),
    p('Independence means that knowing one outcome tells you nothing about the other. A shared database outage can break that assumption. Review the distinction between a decision and an acceptable delay in ' + link('software-architecture','swarch-1-3-kich-ban-chat-luong','lesson 1.3','bài 1.3')[0] + '.',
      'Độc lập nghĩa là biết kết quả bên này không giúp dự đoán bên kia. Sự cố ở cơ sở dữ liệu dùng chung có thể làm giả định ấy sai. Xem lại cách đặt mục tiêu thời gian ở ' + link('software-architecture','swarch-1-3-kich-ban-chat-luong','lesson 1.3','bài 1.3')[1] + '.'),
    h('Three calls before the receipt', '3 lần gọi trước biên nhận'),
    p('Imagine that the team has three slips from a trial. The room check takes 80 ms, the equipment check takes 120 ms and the reminder takes 100 ms. The phone waits 80 + 120 + 100 = 300 ms for the calls alone. The example ignores time spent rendering the page and moving data between services.',
      'Giả sử nhóm có 3 phiếu ghi kết quả thử. Kiểm tra phòng mất 80 ms, kiểm tra thiết bị mất 120 ms, gửi tin nhắc mất 100 ms. Riêng các lần gọi đã khiến điện thoại chờ 80 + 120 + 100 = 300 ms. Ví dụ chưa tính thời gian vẽ trang và chuyển dữ liệu giữa các dịch vụ.'),
    bang([['Call','Lần gọi'],['Time','Thời gian'],['Success','Thành công']],
      [['Room','Phòng'],'80 ms','99 %'],[['Kit','Thiết bị'],'120 ms','98 %'],[['Reminder','Nhắc lịch'],'100 ms','95 %']),
    p('Use the success rates in the table as assumptions for this exercise. The chance that all three calls work is 0.99 × 0.98 × 0.95 = 0.92169, or 92.169%. If only the first two must succeed before the receipt, the figure is 0.99 × 0.98 = 0.9702, or 97.02%. The reminder still needs attention after the receipt.',
      'Hãy coi tỷ lệ trong bảng là giả định của bài tập. Xác suất cả 3 lần gọi thành công là 0,99 × 0,98 × 0,95 = 0,92169, tức 92,169 %. Nếu chỉ cần 2 lần đầu thành công trước khi trả biên nhận, kết quả là 0,99 × 0,98 = 0,9702, tức 97,02 %. Sau khi trả biên nhận, nhóm vẫn phải lo việc nhắc lịch.'),
    thang(['The work Mai waits for shrinks from 300 ms to 200 ms.', 'Thời gian Mai phải chờ giảm từ 300 ms xuống 200 ms.'],
      [['All three','Cả 3 lần'],'300 ms',340],[['Room and kit','Phòng và kit'],'200 ms',227]),
    p('Write T for total time and t₁, t₂, t₃ for the time of each call. Then T = t₁ + t₂ + t₃. Write P for the chance of all succeeding and p₁, p₂, p₃ for their individual chances. With independence, P = p₁ × p₂ × p₃. The formula applies to this chain, where every call is required.',
      'Gọi T là tổng thời gian, t₁, t₂, t₃ là thời gian từng lần gọi. Ta có T = t₁ + t₂ + t₃. Gọi P là xác suất cả chuỗi thành công, p₁, p₂, p₃ là xác suất từng lần. Khi các kết quả độc lập, P = p₁ × p₂ × p₃. Công thức này áp dụng cho chuỗi cần đủ các lần gọi.'),
    h('Why does that work? Skip on a first read', 'Vì sao lại đúng? Lần đầu có thể bỏ qua'),
    p('The next call starts only when the last ends, so the waiting intervals do not overlap. For success, imagine 100 trials. About 99 pass the first check. Of those, roughly 98% pass the second. Independence lets us use the same percentage in that smaller group. Repeat for the third check.',
      'Lần sau chỉ bắt đầu khi lần trước kết thúc nên các khoảng chờ không chồng lên nhau. Hãy hình dung 100 lượt thử. Khoảng 99 lượt qua bước đầu. Trong số đó, khoảng 98 % qua bước thứ hai. Nhờ giả định độc lập, ta dùng được cùng tỷ lệ cho nhóm nhỏ hơn này. Làm tương tự với bước thứ ba.'),
    h('Measure the wait', 'Đo thời gian chờ'),
    p('Run this Java 21 file. Each sleep stands in for one call. The program measures elapsed time with a clock intended for intervals. It prints a comparison because exact timing varies by machine. The loop multiplies the assumed probabilities. It does not measure the availability of real services.',
      'Chạy tệp Java 21 này. Mỗi lần ngủ tượng trưng cho một lần gọi. Chương trình đo khoảng thời gian thực sự đã trôi qua. Nó in kết quả so sánh vì thời gian cụ thể thay đổi theo máy. Vòng lặp nhân các xác suất giả định. Muốn biết tỷ lệ thành công thật, nhóm cần đo trên dịch vụ của mình.'),
    chay('Calls.java', `import java.nio.file.*;

class Calls {
    static long measure(int[] ms) throws InterruptedException {
        long start = System.nanoTime();
        for (int delay : ms) Thread.sleep(delay);
        return System.nanoTime() - start;
    }

    public static void main(String[] args) throws Exception {
        if (args.length > 0) {
            Files.writeString(Path.of("receipt"), "BK-2");
            Runtime.getRuntime().halt(9);
        }
        int[] delays = {80, 120, 100};
        int total = 0;
        for (int delay : delays) total += delay;
        long elapsed = measure(delays);
        System.out.println("budget=" + total + " ms");
        System.out.println("measured >= budget: " + (elapsed >= total * 1_000_000L));
        double probability = 1;
        for (double p : new double[]{0.99, 0.98, 0.95}) {
            probability *= p;
        }
        System.out.printf(java.util.Locale.ROOT, "all=%.3f%%%n", probability * 100);

        Path dir = Files.createTempDirectory(Path.of("."), "lab");
        String source = Path.of("Calls.java").toAbsolutePath().toString();
        int exit = new ProcessBuilder("java", source, "book")
            .directory(dir.toFile()).inheritIO().start().waitFor();
        if (exit != 9) throw new IllegalStateException();
        Path receipt = dir.resolve("receipt");
        System.out.println("exit=" + exit + " recovered=" + Files.readString(receipt));
        Files.delete(receipt);
        Files.delete(dir);
    }
}`, `budget=300 ms
measured >= budget: true
all=92.169%
exit=9 recovered=BK-2`),
    p('Try moving the reminder out of the array. The budget becomes 200 ms. If you also remove its probability from the second loop, the result describes the booking response alone. In production, time each step separately and keep the total measured on the phone. A slow phone can make a fast chain feel slow.',
      'Thử bỏ lần nhắc lịch khỏi mảng thời gian. Mốc chờ còn 200 ms. Nếu bỏ cả xác suất tương ứng ở vòng lặp sau, kết quả chỉ mô tả phản hồi đặt phòng. Khi chạy thật, hãy đo riêng từng bước và giữ cả thời gian đo trên điện thoại. Điện thoại chậm vẫn có thể khiến một chuỗi gọi nhanh trông rất lâu.'),
    p('The last line comes from a separate failure test. Run the file in an empty directory. A child process writes the receipt and halts before returning it. The parent checks the exit code and reads BK-2 from the temporary file. A restart can recover the receipt because the child saved it before stopping.',
      'Dòng cuối đến từ phép thử lỗi riêng. Hãy chạy tệp trong thư mục trống. Tiến trình con ghi biên nhận rồi dừng trước khi trả về. Chương trình chính kiểm tra mã thoát và đọc BK-2 từ tệp tạm. Lần chạy sau tìm lại được biên nhận vì tiến trình con đã lưu nó trước khi dừng.'),
    p('If you already use NumPy in the maths course, the two loops correspond to the sum and product of the two arrays. The short expressions are np.sum([80, 120, 100]) and np.prod([0.99, 0.98, 0.95]). The Java program above is the executable version for this project.',
      'Nếu đã dùng NumPy ở khoá toán, bạn có thể viết gọn hai vòng lặp bằng np.sum([80, 120, 100]) và np.prod([0.99, 0.98, 0.95]). Biểu thức đầu tính tổng thời gian, biểu thức sau nhân các xác suất. Đồ án này chạy bản Java ở trên.'),
    h('When the numbers move together', 'Khi các con số thay đổi cùng nhau'),
    p('Suppose the room and equipment services share one database. In 100 trials the database is down twice. Both services fail on those same two trials and succeed on the other 98. You observed 98 successes for the chain. Multiplying 0.98 by itself would give 96.04%, which describes a different experiment.',
      'Giả sử bên phòng và bên thiết bị dùng chung cơ sở dữ liệu. Trong 100 lượt thử, cơ sở dữ liệu ngừng hoạt động 2 lần. Cả hai bên đều lỗi đúng 2 lần ấy và cùng thành công ở 98 lượt còn lại. Bạn đã quan sát được 98 lượt thành công cho cả chuỗi. Tính 0,98 × 0,98 = 0,9604, tức 96,04 %, sẽ mô tả một thí nghiệm khác.'),
    p('To check this in LabFlow, give each booking attempt a request ID and follow it through the logs. Count the attempts that reached a decision. Keep track of calls that never ran because an earlier step failed. Otherwise the second service can look perfect simply because the worst requests never reached it.',
      'Để kiểm tra trong LabFlow, hãy cấp mã cho từng lượt đặt rồi lần theo mã ấy trong nhật ký. Đếm số lượt đã đi đến quyết định. Ghi riêng các lần gọi chưa hề chạy vì bước trước thất bại. Nếu bỏ qua chi tiết này, bên thứ hai có thể trông như luôn thành công chỉ vì các yêu cầu gặp lỗi sớm chưa bao giờ tới đó.'),
    h('What if Mai really has to wait?', 'Nếu Mai thực sự phải chờ thì sao?'),
    p('A different lab requires approval before students can use a laser cutter. The lecturer might take 30 minutes to reply. Mai needs to know that the request was received, but keeping a phone connection open for that long is awkward. Return a receipt with a pending state and let her check it later. Only the approval changes the promise the lab can make.',
      'Một phòng lab khác yêu cầu giảng viên duyệt trước khi sinh viên dùng máy cắt laser. Người duyệt có thể mất 30 phút mới trả lời. Mai cần biết yêu cầu đã tới nơi, nhưng giữ kết nối điện thoại suốt thời gian ấy rất bất tiện. Hãy trả biên nhận ghi đang chờ và cho Mai xem lại sau. Chỉ khi có quyết định duyệt, lab mới có thể hứa cho mượn máy.'),
    p('Now imagine that the reminder queue has stopped moving. If you send the receipt immediately, the team still owes Mai a reminder. Show the last attempt and its outcome to the person on duty. Ask how late a reminder can arrive before it becomes useless. A message arriving after the lab starts may need a different action, such as asking the desk to call.',
      'Giờ giả sử hàng đợi nhắc lịch đứng yên. Nếu trả biên nhận ngay, nhóm vẫn còn nợ Mai một tin nhắc. Hãy cho người trực xem lần gửi gần nhất và kết quả. Hỏi xem tin đến muộn tới mức nào thì không còn ích lợi. Nếu buổi lab đã bắt đầu, nhóm có thể cần xử lý khác, chẳng hạn nhờ quầy gọi điện.'),
    p('The earlier choice also changes what the team tests. Stop the reminder service while a student books a free slot. Verify that the receipt appears and that the work remains pending. Then stop the room check and try the same booking. This time the page must avoid promising a slot. These two tests reveal what the application actually depends on.',
      'Lựa chọn này cũng làm thay đổi cách nhóm thử hệ thống. Hãy dừng bên nhắc lịch khi một bạn đặt khung giờ trống. Kiểm tra biên nhận đã hiện và việc nhắc vẫn đang chờ. Sau đó dừng bên kiểm tra phòng rồi thử lại. Lần này trang phải tránh hứa giữ khung giờ. Qua 2 phép thử, nhóm thấy ứng dụng thực sự phụ thuộc vào đâu.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('For five people with one application and one database, start with a single booking transaction. Save the reminder request with the booking as in lesson 9.3. Return BK-2 once the transaction commits. If the phone loses the reply, let Mai look up the original request by its stable ID before creating another booking.',
      'Với nhóm 5 người, một ứng dụng và một cơ sở dữ liệu, hãy bắt đầu bằng một giao dịch đặt phòng. Lưu yêu cầu nhắc lịch cùng đơn như bài 9.3. Trả BK-2 khi giao dịch đã chốt. Nếu điện thoại mất phản hồi, hãy cho Mai tra yêu cầu ban đầu bằng mã cố định trước khi tạo đơn khác.'),
    p('Let one teammate play Mai and another play the booking service. The other three can run the room check, the equipment check and reminders. Have the reminder person leave the room with the request. If the booking person still has enough information to give Mai a receipt, the team has found a task it can move out of the wait.',
      'Hãy để một bạn đóng vai Mai và một bạn đóng vai dịch vụ đặt phòng. Ba bạn còn lại phụ trách phòng, thiết bị và nhắc lịch. Nhờ bạn phụ trách nhắc lịch cầm phiếu yêu cầu ra ngoài. Nếu bạn phụ trách đặt phòng vẫn đủ thông tin để đưa biên nhận cho Mai, nhóm đã tìm ra một việc có thể đưa ra khỏi thời gian chờ.'),
    p('There is one more decision. If the application fails before saving the reminder request, should the booking still go through? Ask the lab whether missing a reminder is acceptable. Record the answer so the team knows which changes must commit together.',
      'Còn một quyết định nữa. Nếu ứng dụng lỗi trước khi lưu yêu cầu nhắc lịch, có nên cho đặt phòng thành công không? Hãy hỏi người phụ trách lab xem họ có chấp nhận thiếu tin nhắc không. Ghi lại câu trả lời để nhóm biết những thay đổi nào cần chốt cùng nhau.'),
    loi('A timeout tells you that the caller stopped waiting. Check the booking record before treating the request as failed.',
      'Hết hạn chờ chỉ cho biết bên gọi đã ngừng đợi. Hãy kiểm tra dòng đặt phòng trước khi coi yêu cầu là thất bại.'),
  ],
  phut: 15,
  viec: [
    ['Draw the calls for borrowing a camera and sending a receipt. Mark what the borrower must know immediately.', 'Vẽ chuỗi gọi khi mượn máy ảnh và gửi biên nhận. Đánh dấu điều người mượn cần biết ngay.'],
    ['Change the delays in Calls.java and test a missing reply. Explain what your interface would show.', 'Đổi thời gian trong Calls.java rồi thử tình huống mất phản hồi. Mô tả nội dung giao diện sẽ hiện.'],
  ],
  goiY: ['Ask which side can prove that the camera is reserved.', 'Hỏi bên nào chứng minh được máy đã được giữ.'],
  tuKiem: [
    [['What does a timeout prove?', 'Hết hạn chờ chứng minh điều gì?'],['The caller stopped waiting.', 'Bên gọi đã ngừng đợi.']],
    [['When can you multiply the rates?', 'Khi nào được nhân các tỷ lệ?'],['When the required outcomes are independent.', 'Khi các kết quả cần có độc lập với nhau.']],
  ],
  phongVan: [
    [['Would you wait for the reminder?', 'Bạn có chờ tin nhắc không?'],['I would return the booking receipt once the reminder request is safely stored.', 'Tôi trả biên nhận khi yêu cầu nhắc đã được lưu cùng đơn.']],
    [['How do you handle a missing reply?', 'Bạn xử lý mất phản hồi thế nào?'],['I would look up the original ID before retrying.', 'Tôi tra mã ban đầu trước khi thử lại.']],
    [['Why measure the entire chain?', 'Vì sao đo cả chuỗi?'],['The user waits for the entire path, including time between calls.', 'Người dùng đợi cả đường đi, kể cả thời gian giữa các lần gọi.']],
  ],
  tu: [
    [['Synchronous','Đồng bộ'],['Wait for a result.', 'Chờ kết quả.']],
    [['Asynchronous','Bất đồng bộ'],['Continue after acceptance.', 'Làm tiếp khi yêu cầu đã được nhận.']],
    [['Temporal coupling','Ghép nối thời gian'],['Both sides must be available together.', 'Hai bên phải cùng hoạt động.']],
  ],
  tomTat: [
    ['Ask what the user needs now.', 'Hỏi người dùng cần biết gì ngay.'],
    ['Test an unavailable dependency.', 'Thử khi bên kia ngừng hoạt động.'],
    ['Add sequential waits.', 'Cộng thời gian chờ nối tiếp.'],
    ['Check independence before multiplying.', 'Kiểm tra tính độc lập trước khi nhân.'],
    ['Keep the original request ID.', 'Giữ mã yêu cầu ban đầu.'],
  ],
  lien: [
    link('math-for-ml','math-ml-8-2-xac-suat-dieu-kien','Math for ML 8.2 · Independence','Math for ML 8.2 · Xác suất và độc lập'),
    link('api-design','api-10-1-hang-doi','API Design · Queued work','API Design · Việc qua hàng đợi'),
    link('software-architecture','swarch-9-3-outbox-inbox','9.3 · Outbox','9.3 · Bảng thư đi'),
  ],
});
