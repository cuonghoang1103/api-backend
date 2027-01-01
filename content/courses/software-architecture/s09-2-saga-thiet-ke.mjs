import { bai, h, p, loi, lan, duLieu, doiChieu, saga, bang, chay, link } from './_chung-v2.mjs';

export default bai({
  lead: [
    'At 14:05, Linh gets approval to borrow LASER-07. LabFlow holds 150,000 VND from her team’s materials budget. At 14:06, another team gets the last slot. At 14:07, Linh wants to book a different machine with the same money, but her balance is still short. Which action must finish before LabFlow can tell her the money is available?',
    'Lúc 14:05, Linh được duyệt mượn máy LASER-07. LabFlow tạm giữ 150.000 đồng từ quỹ vật tư của nhóm. Lúc 14:06, nhóm khác lấy mất khung giờ cuối cùng. Đến 14:07, Linh muốn dùng khoản ấy để đặt máy khác nhưng số dư vẫn thiếu. Theo bạn, khi nào LabFlow có thể báo Linh rằng nhóm đã dùng lại được số tiền này?',
  ],
  noiDung: [
    h('Follow the money', 'Theo dấu khoản tiền'),
    p('In lesson 8.2 we asked who knows the next step. Let’s replay WF-301 from checkout_workflows with a different ending. Linh has passed the safety check and received approval. The budget service has saved a hold, but the equipment service has refused the slot. Each service has its own database. What should the person answering Linh’s message see?',
      'Ở bài 8.2, mình đã hỏi ai biết bước tiếp theo. Giờ hãy thử cho đơn WF-301 trong bảng checkout_workflows một kết cục khác. Linh đã qua kiểm tra an toàn và được duyệt. Bên quỹ đã lưu khoản giữ, còn bên thiết bị vừa từ chối khung giờ. Mỗi bên có cơ sở dữ liệu riêng. Người trả lời tin nhắn của Linh cần thấy gì?'),
    saga(['The refusal reaches the workflow before the money is released.', 'Bên điều phối biết kho từ chối trước khi quỹ nhả tiền.']),
    p('The team needs a rule for every step that can leave a lasting change. A saga is a sequence of transactions in which each service commits its own work. When a later step fails, an earlier service may need to carry out a new business action. Here that action is to release exactly the hold belonging to WF-301.',
      'Nhóm cần đặt quy tắc cho từng bước có thể để lại thay đổi lâu dài. Trong chuỗi giao dịch (saga), mỗi dịch vụ tự chốt phần việc của mình. Khi bước sau thất bại, bên đã làm xong có thể phải thực hiện một việc mới theo quy định của lab. Với Linh, việc ấy là nhả đúng khoản tiền đang giữ cho WF-301.'),
    p('This new action is a compensation. The budget service records that the hold was placed and later released. A rollback cancels changes within a transaction that has yet to commit. It cannot reach back into the budget service after the hold has been committed. Keeping both records lets Linh see why the money was unavailable for a minute.',
      'Việc mới ấy gọi là bước bù (compensation). Bên quỹ ghi lại cả lúc giữ tiền lẫn lúc nhả tiền. Huỷ giao dịch (rollback) chỉ bỏ các thay đổi trong giao dịch chưa chốt. Bên quỹ đã chốt khoản giữ nên bên đặt máy không thể huỷ giao dịch ấy. Nhờ giữ cả 2 dòng, Linh biết vì sao có lúc mình chưa dùng được tiền.'),
    h('Where can Linh still cancel?', 'Đến lúc nào Linh còn được huỷ?'),
    p('Ask the lab staff to set a rule. For this exercise, they agree that Linh can cancel until stock confirms the slot. After that, the team must honour the reservation. If saving the confirmation for Linh’s booking history fails, the application can try again. A later cancellation would follow a separate policy.',
      'Hãy nhờ người phụ trách lab chốt quy định. Trong tình huống này, họ cho Linh huỷ tới khi kho xác nhận khung giờ. Sau đó nhóm phải giữ đúng lịch cho mượn máy. Nếu lưu xác nhận vào lịch sử đặt máy của Linh thất bại, ứng dụng có thể thử lại. Yêu cầu huỷ sau thời điểm ấy sẽ theo quy định riêng.'),
    p('Richardson’s classification gives us three useful questions. Can we undo the effect with another action? Where do we commit to finishing? Which steps can we safely repeat until they succeed? Apply these questions to this particular policy.',
      'Cách phân loại của Richardson gợi ra 3 câu hỏi. Nếu bước sau hỏng thì mình bù cho bước này thế nào? Từ lúc nào lab phải giữ đúng lịch? Bước nào có thể thử lại an toàn tới khi thành công? Hãy áp dụng vào quy định vừa thống nhất.'),
    bang([['Step', 'Bước'], ['Rule for WF-301', 'Quy tắc cho WF-301']],
      [['Compensable', 'Có thể bù'], ['Hold funds. Release this hold if stock refuses.', 'Giữ tiền. Nếu kho từ chối, nhả đúng khoản giữ này.']],
      [['Pivot', 'Bước chốt'], ['Stock confirms the slot. The team now owes Linh the booking.', 'Kho xác nhận giờ máy. Từ đây nhóm phải giữ đúng lịch cho Linh.']],
      [['Retriable', 'Thử lại được'], ['Use the booking ID to keep one confirmation even after a lost reply.', 'Dùng mã đơn để dù thử lại sau khi mất phản hồi, lịch sử vẫn chỉ có 1 dòng xác nhận.']]),
    p('The pivot is the decision that changes what the workflow owes the user. If the lab instead allows cancellation until pickup, revisit that choice. A step that works as a pivot in one policy can be compensable in another.',
      'Bước chốt (pivot) là quyết định làm thay đổi cam kết với người đặt. Nếu lab cho huỷ tới tận lúc nhận máy, bạn cần xem lại lựa chọn này. Một bước có thể là bước chốt theo quy định này và vẫn bù được theo quy định khác.'),
    lan(['A lost reply leaves the outcome unknown.', 'Mất phản hồi khiến bên điều phối chưa biết kết quả.'],
      [['Manager', 'Điều phối'], ['Stock', 'Kho'], ['Stock DB', 'CSDL kho']],
      ['14:06:00', 1, 2, ['Confirm WF-301', 'Chốt WF-301']],
      ['14:06:01', 1, 0, ['Confirmed', 'Đã xác nhận'], 'lost'],
      ['14:06:10', 0, 1, ['Check WF-301', 'Hỏi lại WF-301']]),
    p('In this alternative timeline, a timeout looks much like a refusal from Linh’s phone. The difference matters. If the slot was confirmed, releasing the money would break the agreement. Ask stock for the outcome of WF-301 or retry with the same request ID. Keep the order pending while the outcome is unknown.',
      'Trong tình huống khác ở hình trên, nhìn điện thoại của Linh thì chờ quá lâu cũng giống như bị từ chối. Nhưng nếu kho đã xác nhận, nhả tiền sẽ làm sai cam kết. Hãy hỏi kho về WF-301 hoặc gửi lại với cùng mã yêu cầu. Trong lúc chưa rõ kết quả, đơn vẫn ở trạng thái đang chờ.'),
    h('What happens when Linh taps Cancel?', 'Linh bấm Huỷ đúng lúc kho trả lời'),
    p('A saga lacks isolation. Other requests can see and act on intermediate results. Suppose the cancel handler reads “waiting for stock” and the confirmation handler reads the same state. Both decide they can proceed. One releases the hold while the other confirms the booking.',
      'Saga thiếu tính cô lập (isolation). Yêu cầu khác có thể nhìn thấy kết quả giữa chừng và hành động ngay. Giả sử bộ xử lý nút Huỷ đọc được “đang chờ kho”, rồi bộ xử lý xác nhận cũng đọc đúng trạng thái ấy. Cả hai cùng cho rằng mình được làm tiếp. Một bên nhả tiền trong khi bên kia xác nhận đơn.'),
    p('Use a semantic lock, a business rule attached to a state. While stock is deciding, record the cancellation request but do not release money yet. Let stock decide which request reached it first. If stock accepts the cancellation, it must also prevent a later confirmation of the same order.',
      'Hãy dùng khoá ngữ nghĩa (semantic lock), tức là gắn một quy tắc nghiệp vụ với trạng thái. Lúc kho đang quyết định, bạn ghi nhận yêu cầu huỷ nhưng chưa nhả tiền. Hãy để kho xét yêu cầu nào tới trước. Nếu kho nhận huỷ, kho cũng phải chặn mọi lần xác nhận sau đó cho cùng đơn.'),
    doiChieu(['The cancellation waits for the stock decision.', 'Yêu cầu huỷ chờ kho quyết định.'],
      [['Confirm first', 'Xác nhận trước'], ['Cancel first', 'Huỷ trước']],
      [['Linh taps Cancel', 'Linh bấm Huỷ'], ['Linh taps Cancel', 'Linh bấm Huỷ']],
      [['Stock confirms', 'Kho xác nhận'], ['Stock cancels', 'Kho nhận huỷ']],
      [['Cancel arrives', 'Tin huỷ đến'], ['Confirm blocked', 'Chặn xác nhận']],
      [['Keep hold', 'Giữ tiền'], ['Release hold', 'Nhả tiền']]),
    p('Linh tapped first, but stock received the cancellation after confirming. Tell her that the booking is confirmed and explain the separate cancellation policy. If the cancellation had arrived first, stock would have refused the later confirmation and the manager could have requested a release. Either way, Linh needs to know what happened to the money.',
      'Linh bấm Huỷ trước nhưng kho nhận yêu cầu sau khi đã xác nhận. Hãy báo cho Linh biết lịch đã được giữ và giải thích quy định huỷ sau khi xác nhận. Nếu yêu cầu huỷ tới kho trước, kho sẽ từ chối xác nhận và bên điều phối có thể yêu cầu nhả tiền. Dù theo nhánh nào, Linh cũng cần biết khoản tiền đang ở đâu.'),
    p('On the booking side, read the current state again and make the change conditional on that state still being current. If someone changed it first, reload and decide again. A fresh read alone still leaves a gap before the write. On the budget side, separate holds for different orders can be released in either order. Such updates commute, meaning their order does not affect the result. Two releases of the same hold still need a duplicate check.',
      'Ở bên đặt lịch, bạn đọc lại trạng thái rồi ghi kèm điều kiện. Chẳng hạn, chỉ chuyển sang đã xác nhận nếu đơn vẫn đang chờ kho. Nếu bên khác vừa đổi trạng thái, lần ghi sẽ thất bại và bạn cần đọc lại để quyết định tiếp. Ở bên quỹ, bạn có thể nhả các khoản giữ của 2 đơn khác nhau theo thứ tự nào cũng được. Hai cập nhật như vậy gọi là giao hoán (commutative). Riêng 2 lần nhả cùng một khoản vẫn phải kiểm tra trùng.'),
    h('What should survive a restart?', 'Khởi động lại thì cần nhớ gì?'),
    p('The process manager is the part of the application that remembers where an order is and chooses the next command. In checkout_workflows, keep the workflow ID, current state, hold ID and reason for failure. In workflow_transitions, keep the history. Save a state change and its next command together so a restart can resume the work.',
      'Bộ điều phối quy trình (process manager) là phần ứng dụng nhớ đơn đang ở đâu và chọn lệnh tiếp theo. Trong checkout_workflows, hãy lưu mã quy trình, trạng thái, mã khoản giữ và lý do thất bại. Bảng workflow_transitions lưu lịch sử. Ghi thay đổi trạng thái cùng lệnh kế tiếp để khi khởi động lại còn biết phải làm gì.'),
    p('For WF-301, a definite refusal moves the order to COMPENSATING_GRANT. Show Linh “No slot available. Releasing your funds.” Only a confirmed release allows FAILED_COMPENSATED. If the budget service is offline, keep the pending state, retry with the same hold ID and alert a staff member if the delay persists.',
      'Với WF-301, khi kho xác nhận hết chỗ, đơn chuyển sang COMPENSATING_GRANT. Linh thấy “Hết khung giờ. Đang trả tiền về quỹ”. Chỉ khi quỹ xác nhận đã nhả tiền mới chuyển sang FAILED_COMPENSATED. Nếu bên quỹ mất liên lạc, hãy giữ trạng thái chờ, thử lại với cùng mã khoản giữ và báo người phụ trách khi chờ quá lâu.'),
    p('Suppose Linh’s team has another hold for a camera. If you send only the team ID and 150,000 VND, the budget service may find two matching holds. Include the ID it returned when it reserved funds for WF-301. The service can then release the right hold and answer a later request with the result it already recorded.',
      'Giả sử nhóm Linh còn một khoản giữ cho máy ảnh. Nếu bạn chỉ gửi mã nhóm và số tiền 150.000 đồng, bên quỹ có thể tìm thấy 2 khoản giống nhau. Hãy gửi kèm mã mà bên quỹ đã trả về lúc giữ tiền cho WF-301. Nhờ vậy, quỹ nhả đúng khoản và có thể trả lời lần hỏi sau bằng kết quả đã ghi.'),
    p('Now put yourself on duty at 14:08. The workflow still says COMPENSATING_GRANT. Does that prove the money is still held? Check the budget history before answering. A missing reply can leave the manager one step behind, just as it did when stock confirmed the slot.',
      'Bây giờ bạn trực hỗ trợ lúc 14:08 và thấy đơn vẫn ở trạng thái COMPENSATING_GRANT. Bạn có thể kết luận tiền vẫn đang bị giữ không? Hãy xem lịch sử quỹ trước khi trả lời. Nếu mất phản hồi, bên điều phối có thể biết kết quả muộn hơn bên quỹ, giống như lúc kho xác nhận giờ máy.'),
    lan(['The budget has finished, but the workflow has yet to record the reply.', 'Quỹ đã làm xong nhưng bên điều phối chưa ghi phản hồi.'],
      [['Manager', 'Điều phối'], ['Budget', 'Quỹ'], ['Restart', 'Thử lại']],
      ['14:07:00', 0, 1, ['Release WF-301', 'Nhả WF-301']],
      ['14:07:01', 1, 1, 'RELEASE'],
      ['14:07:02', 0, 0, ['Stops', 'Dừng'], 'stop'],
      ['14:08:00', 2, 1, ['Check WF-301', 'Hỏi lại WF-301']],
      ['14:08:01', 1, 2, ['Released', 'Đã nhả tiền']]),
    duLieu(['The workflow catches up after the retry.', 'Thử lại xong, trạng thái mới đổi.'],
      'checkout_workflows', ['workflow_id', 'state'],
      ['14:07:02', [['WF-301', 'COMPENSATING_GRANT']]],
      ['14:08:02', [['WF-301', 'FAILED_COMPENSATED']]]),
    h('Stop the process after the release', 'Dừng tiến trình sau khi nhả tiền'),
    p('Run this Java 21 file in an empty directory. It starts at the refusal. One file represents the workflow and another holds the budget history for this one order. The first child records RELEASE and stops immediately. The parent prints both records, then starts a new child. Predict how many RELEASE entries you will see.',
      'Chạy tệp Java 21 này trong thư mục trống. Ví dụ bắt đầu từ lúc kho từ chối. Một tệp ghi trạng thái quy trình, tệp kia ghi lịch sử quỹ của riêng đơn này. Tiến trình con đầu tiên ghi RELEASE rồi dừng ngay. Chương trình chính in cả 2 tệp rồi mở tiến trình con mới. Bạn đoán sẽ có bao nhiêu dòng RELEASE?'),
    chay('Release.java', `import java.nio.file.*;

class Release {
    static final String WAIT = "COMPENSATING_GRANT";
    static final String DONE = "FAILED_COMPENSATED";

    static void resume(boolean stop) throws Exception {
        Path flow = Path.of("checkout_workflows");
        Path log = Path.of("budget");
        if (!Files.readString(flow).equals(WAIT)) return;

        if (!Files.readAllLines(log).contains("RELEASE WF-301")) {
            Files.writeString(log, "RELEASE WF-301" + System.lineSeparator(),
                StandardOpenOption.APPEND);
        }
        if (stop) Runtime.getRuntime().halt(9);
        Files.writeString(flow, DONE);
    }

    public static void main(String[] args) throws Exception {
        if (args.length > 0) {
            resume(args[0].equals("stop"));
            return;
        }
        Path dir = Files.createTempDirectory(Path.of("."), "lab");
        Path flow = dir.resolve("checkout_workflows");
        Path log = dir.resolve("budget");
        Files.writeString(flow, WAIT);
        Files.write(log, java.util.List.of("HOLD WF-301 150000"));
        String source = Path.of("Release.java").toAbsolutePath().toString();
        for (String mode : new String[]{"stop", "retry"}) {
            int exit = new ProcessBuilder("java", source, mode)
                .directory(dir.toFile()).inheritIO().start().waitFor();
            System.out.println(mode + " exit=" + exit);
            System.out.println(Files.readString(flow));
            System.out.println(Files.readAllLines(log));
        }
        Files.delete(flow);
        Files.delete(log);
        Files.delete(dir);
    }
}`, `stop exit=9
COMPENSATING_GRANT
[HOLD WF-301 150000, RELEASE WF-301]
retry exit=0
FAILED_COMPENSATED
[HOLD WF-301 150000, RELEASE WF-301]`),
    p('The retry sees the earlier release and records the final state. Try removing the check for RELEASE and count the entries again. The example has one writer at a time. In the application, the budget service must check and record the release in one transaction, with a unique key for the hold and action.',
      'Lần thử lại thấy khoản tiền đã được nhả nên ghi trạng thái cuối. Bạn thử bỏ điều kiện kiểm tra RELEASE rồi đếm lại. Ví dụ chỉ có một bên ghi tại mỗi thời điểm. Trong ứng dụng, bên quỹ cần kiểm tra và ghi bước nhả tiền trong cùng giao dịch, với khoá duy nhất theo khoản giữ và hành động.'),
    loi('A timer that marks the order compensated after 30 minutes can mislead Linh even when the budget service is still down. A timer can trigger another check. Only evidence from the budget service can confirm the release.',
      'Nếu hẹn 30 phút rồi tự đánh dấu đã bù, bạn có thể báo sai cho Linh khi bên quỹ vẫn đang lỗi. Đồng hồ chỉ nên nhắc kiểm tra lại. Muốn xác nhận đã nhả tiền, bạn cần bằng chứng từ bên quỹ.'),
    h('Does your team need a saga?', 'Nhóm bạn có cần saga không?'),
    p('For a team of 5 with one application and one database, a normal transaction is usually enough to check the slot and reserve funds together. Keep human approval outside that short transaction. Consider a saga when separate services must commit independently and the team can name the action that repairs each partial result.',
      'Nhóm 5 người với một ứng dụng và một cơ sở dữ liệu thường chỉ cần một giao dịch để kiểm tra khung giờ và giữ tiền cùng lúc. Hãy đợi người duyệt bên ngoài giao dịch ngắn ấy. Cân nhắc saga khi các dịch vụ phải chốt riêng và nhóm mô tả được cách xử lý từng kết quả dang dở.'),
  ],
  phut: 20,
  viec: [
    ['LabFlow lets a team reserve a camera and borrow a tripod from a separate desk. The camera desk accepts cancellations only before pickup. Write the rule for a missing tripod before pickup.', 'LabFlow cho đặt máy ảnh và mượn chân máy ở quầy khác. Quầy máy ảnh chỉ nhận huỷ trước lúc nhận máy. Viết quy tắc xử lý khi hết chân máy trước giờ nhận.'],
    ['Draw the states and label the pivot. Include a lost reply and a cancellation that reaches the desk during pickup.', 'Vẽ các trạng thái và đánh dấu bước chốt. Thêm tình huống mất phản hồi và yêu cầu huỷ đến đúng lúc giao máy.'],
    ['Write a message for the borrower at each uncertain step. Identify what the manager needs to read after a restart.', 'Viết thông báo cho người mượn ở mỗi bước chưa rõ kết quả. Chỉ ra dữ liệu bên điều phối cần đọc sau khi khởi động lại.'],
  ],
  goiY: ['Ask which desk can prove that the camera changed hands. Compare an explicit refusal with silence.', 'Hỏi quầy nào chứng minh được máy đã giao. So sánh lúc quầy từ chối rõ ràng với lúc quầy im lặng.'],
  tuKiem: [
    [['Why keep the original hold?', 'Vì sao giữ lại dòng giữ tiền ban đầu?'], ['The hold and release explain the balance at different times.', 'Dòng giữ và dòng nhả giải thích số dư ở từng thời điểm.']],
    [['What does COMPENSATING_GRANT promise?', 'COMPENSATING_GRANT cho biết điều gì?'], ['The workflow is trying to release the funds. The final result is still pending.', 'Quy trình đang thực hiện việc nhả tiền. Kết quả cuối vẫn đang chờ.']],
    [['Can a stock timeout trigger a release immediately?', 'Chờ kho quá lâu thì nhả tiền ngay được không?'], ['First find out whether stock confirmed the slot. The reply may have been lost.', 'Hãy xác minh kho đã xác nhận khung giờ chưa. Có thể phản hồi đã mất trên đường.']],
  ],
  phongVan: [
    [['How would you choose the pivot?', 'Bạn chọn bước chốt thế nào?'], ['I would ask when the lab becomes obliged to honour the booking. In this policy that happens at stock confirmation. I would make later steps safe to retry.', 'Tôi hỏi từ lúc nào lab có nghĩa vụ giữ lịch. Theo quy định này, đó là lúc kho xác nhận. Tôi sẽ thiết kế các bước sau để thử lại an toàn.']],
    [['How do you prevent two releases?', 'Bạn ngăn nhả tiền 2 lần thế nào?'], ['I would give the hold a stable ID. The budget service would record one release for that ID in the transaction that restores the available balance.', 'Tôi cấp mã cố định cho khoản giữ. Khi trả tiền về quỹ, tôi ghi biên nhận theo mã ấy trong cùng giao dịch. Nếu đã có biên nhận thì bỏ qua lần trả tiếp theo.']],
    [['How would you handle a cancellation racing a confirmation?', 'Bạn xử lý thế nào khi huỷ và xác nhận đến cùng lúc?'], ['I would let stock decide which action won for that order. The manager would apply the decision only if the current state still allows the transition.', 'Tôi để kho phân xử thao tác nào có hiệu lực với đơn đó. Bên điều phối chỉ áp dụng quyết định nếu trạng thái hiện tại vẫn cho phép chuyển bước.']],
  ],
  tu: [
    ['Saga', ['Local transactions linked by a business rule.', 'Các giao dịch riêng nối bằng quy tắc nghiệp vụ.']],
    [['Compensation', 'Bước bù'], ['A new action that repairs an earlier effect.', 'Việc mới để xử lý tác động của bước trước.']],
    [['Pivot', 'Bước chốt'], ['The point of commitment.', 'Thời điểm phát sinh cam kết.']],
    [['Semantic lock', 'Khoá ngữ nghĩa'], ['A state limits allowed actions.', 'Trạng thái giới hạn thao tác được phép.']],
    [['Process manager', 'Bộ điều phối'], ['Remembers the current step and chooses the next one.', 'Nhớ bước hiện tại và chọn bước tiếp theo.']],
  ],
  tomTat: [
    ['A committed hold needs a separate release.', 'Khoản giữ đã chốt cần một bước nhả tiền.'],
    ['Use the lab’s policy to choose the pivot.', 'Chọn bước chốt theo quy định của lab.'],
    ['Check the outcome of a missing reply.', 'Mất phản hồi thì xác minh kết quả.'],
    ['Protect pending orders from conflicting actions.', 'Chặn thao tác xung đột trên đơn đang chờ.'],
    ['Save enough information to retry a release safely.', 'Lưu đủ dữ liệu để thử lại bước bù an toàn.'],
  ],
  lien: [
    link('software-architecture', 'swarch-8-2-choreography-orchestration', '8.2 · Who coordinates the steps?', '8.2 · Ai điều phối các bước?'),
    link('distributed-systems', 'dist-8-3-saga', 'Distributed Systems 8.3 · Sagas', 'Distributed Systems 8.3 · Saga'),
  ],
});
