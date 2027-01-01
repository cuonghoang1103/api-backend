import { bai, h, p, loi, lan, duLieu, doiChieu, chay, link } from './_chung-v2.mjs';

export default bai({
  lead: [
    'At 13:40, Linh requests LASER-07. At 14:05, the lecturer approves WF-301. One second later the process dies. At 14:10, the restarted application asks for approval again. The lecturer has already left. Which record would let LabFlow continue without asking twice?',
    'Lúc 13:40, Linh xin mượn LASER-07. Lúc 14:05, giảng viên duyệt WF-301. Sau 1 giây, tiến trình chết. Lúc 14:10, ứng dụng khởi động lại và xin duyệt lần nữa. Giảng viên đã rời đi. Dòng nào giúp LabFlow làm tiếp mà không phải xin duyệt lần thứ hai?',
  ],
  noiDung: [
    h('What the team already built', 'Nhóm đã tự làm được gì?'),
    p('In lesson 9.2, the process manager kept the current step in checkout_workflows and the history in workflow_transitions. That works if the team records the approval before acting on it. After a restart, the manager reads the approval and asks the budget service to hold funds. Now consider what happens if the lecturer replies as the 30-minute deadline expires.',
      'Ở bài 9.2, bộ điều phối lưu bước hiện tại trong checkout_workflows và lịch sử trong workflow_transitions. Cách này hoạt động nếu nhóm ghi quyết định duyệt trước khi làm tiếp. Sau khi khởi động lại, bên điều phối đọc quyết định ấy rồi yêu cầu quỹ giữ tiền. Giờ hãy xét trường hợp giảng viên trả lời đúng lúc hết hạn chờ 30 phút.'),
    p('Someone must decide which event wins, record that decision and prevent the other path from running. The team must also wake up waiting orders after a restart and find the ones that need help. If the team spends more time repairing these mechanisms than changing the booking policy, it is worth considering a workflow engine.',
      'Nhóm phải quyết định việc nào có hiệu lực, ghi lại quyết định rồi chặn nhánh còn lại. Sau khi khởi động lại, nhóm cũng phải tiếp tục xử lý các đơn đang chờ và tìm ra đơn nào cần người hỗ trợ. Nếu việc sửa những cơ chế này tốn nhiều thời gian hơn việc thay đổi quy định đặt máy, hãy cân nhắc dùng bộ máy chạy quy trình (workflow engine).'),
    lan(['The approval reaches storage before the process dies.', 'Quyết định duyệt đã được lưu trước khi tiến trình chết.'],
      [['Lecturer', 'Người duyệt'], ['Worker', 'Tiến trình'], ['History', 'Lịch sử']],
      ['14:05:00', 0, 1, ['Approve WF-301', 'Duyệt WF-301']],
      ['14:05:00', 1, 2, 'Approved'],
      ['14:05:01', 1, 1, ['Stops', 'Dừng'], 'stop'],
      ['14:10:00', 2, 2, ['Approved', 'Đã duyệt']]),
    p('An engine keeps enough information to continue a process after a failure. This is called durable execution. The team still defines what approval means, how long to wait and when to release the hold. A team of 5 with one application and one database can usually handle a short booking in a normal transaction. For a human approval, save a pending row and finish the transaction before waiting.',
      'Bộ máy lưu đủ thông tin để quy trình có thể tiếp tục sau sự cố. Cách chạy này gọi là thực thi bền vững (durable execution). Nhóm vẫn phải quy định thế nào là được duyệt, chờ bao lâu và lúc nào nhả tiền. Nhóm 5 người với một ứng dụng và một cơ sở dữ liệu thường chỉ cần giao dịch thường cho việc đặt phòng ngắn. Nếu phải đợi người duyệt, hãy lưu đơn đang chờ rồi kết thúc giao dịch trước khi đợi.'),
    p('Start with the simplest failure. The lecturer clicks Approve twice because the phone shows a spinner. The manager should make one decision for WF-301. Now add a timeout, a retry and a restart. Ask a teammate to trace those cases using only the records in the database. If they cannot tell which step is next, identify the missing record first.',
      'Hãy bắt đầu từ lỗi đơn giản nhất. Giảng viên bấm Duyệt 2 lần vì điện thoại vẫn hiện vòng tròn chờ. Bộ điều phối chỉ nên ghi nhận một quyết định cho WF-301. Giờ thêm hạn chờ, lần thử lại và sự cố khởi động lại. Hãy nhờ một bạn trong nhóm lần theo các tình huống ấy chỉ bằng dữ liệu trong cơ sở dữ liệu. Nếu bạn ấy chưa biết bước tiếp theo, hãy tìm dòng còn thiếu trước.'),
    p('The team may find that one extra field solves the problem. For example, storing the decision time lets the manager compare it with the deadline. A bigger change makes sense when the same waiting and recovery code appears in equipment loans, room bookings and maintenance requests, with different rules in each process.',
      'Có khi chỉ cần thêm một trường là đủ. Chẳng hạn, lưu giờ duyệt giúp bộ điều phối so với hạn chờ. Việc đổi cách làm đáng cân nhắc hơn khi mã chờ và khôi phục lặp lại ở cả quy trình mượn thiết bị, đặt phòng và báo sửa máy, trong khi mỗi quy trình có quy định riêng.'),
    h('How Temporal resumes a workflow', 'Temporal tiếp tục quy trình thế nào?'),
    p('In Temporal, a workflow is the code that decides what to do next. A worker runs that code. When it needs to recover, it can replay the recorded event history. The code reaches the earlier request for approval, sees the recorded answer and continues. The lecturer does not need to answer again.',
      'Trong Temporal, quy trình (workflow) là phần mã quyết định bước tiếp theo. Tiến trình thực thi (worker) chạy mã ấy. Khi cần khôi phục, nó có thể phát lại lịch sử sự kiện đã lưu. Mã chạy tới chỗ xin duyệt, thấy câu trả lời đã ghi rồi làm tiếp. Giảng viên không cần trả lời lần nữa.'),
    duLieu(['The worker reads both entries before choosing HoldGrant.', 'Tiến trình đọc cả 2 dòng trước khi chọn HoldGrant.'],
      'history', ['seq', ['Entry', 'Dòng ghi']],
      ['13:40:00', [['1', 'AskLecturer']]],
      ['14:05:00', [['1', 'AskLecturer'], ['2', 'Approved']]]),
    p('Imagine the workflow reads the system clock at the point where it decides whether approval arrived on time. At 14:05 it chooses to hold funds. At 14:10 the same code could choose to cancel. A replay must produce the same sequence of decisions from the same history. This property is called determinism.',
      'Giả sử mã quy trình đọc đồng hồ hệ thống để quyết định giảng viên duyệt kịp hạn hay chưa. Lúc 14:05 mã chọn giữ tiền. Đến 14:10, cùng đoạn mã ấy có thể chọn huỷ. Khi phát lại cùng lịch sử, mã phải cho cùng chuỗi quyết định. Tính chất này gọi là tính xác định (determinism).'),
    p('Use a timer managed by the workflow engine for the deadline. Put direct network calls, random choices and reads of the system clock in an activity, a separate task whose result can be recorded. The workflow then uses the recorded result. For example, an activity can ask the budget service to hold money for WF-301.',
      'Hãy dùng bộ hẹn giờ do bộ máy quản lý cho hạn chờ. Đưa việc gọi mạng trực tiếp, lấy số ngẫu nhiên và đọc đồng hồ hệ thống vào tác vụ riêng (activity) có kết quả lưu được. Mã quy trình dùng kết quả đã ghi. Chẳng hạn, một tác vụ có thể yêu cầu bên quỹ giữ tiền cho WF-301.'),
    p('Consider a rule that accepts approvals strictly before 14:10. The saved approval at 14:05 is valid even if the worker resumes at 14:10. The workflow needs to know which event happened first, approval or expiry. A record of that decision lets it take the same path later.',
      'Giả sử lab chỉ nhận quyết định duyệt trước 14:10. Lần duyệt đã lưu lúc 14:05 vẫn hợp lệ dù tiến trình chạy lại lúc 14:10. Quy trình cần biết việc nào xảy ra trước, duyệt hay hết hạn. Ghi lại kết quả phân xử giúp mã đi đúng nhánh mỗi lần chạy lại.'),
    p('Here is the idea in pseudocode. The first line represents waiting for a recorded outcome. The second represents scheduling separate work. This is a Temporal illustration, not run in this lesson.',
      'Đoạn giả mã dưới đây minh hoạ Temporal, chưa chạy trong bài này. Dòng đầu chờ kết quả được ghi lại. Dòng sau lên lịch thực hiện một tác vụ riêng.'),
    ['<pre><code>outcome = waitForApprovalOrDeadline(orderId)\nif outcome == Approved: scheduleHoldGrant(orderId)</code></pre>',
     '<pre><code>outcome = waitForApprovalOrDeadline(orderId)\nif outcome == Approved: scheduleHoldGrant(orderId)</code></pre>'],
    h('Try a tiny replay engine', 'Thử bộ phát lại tí hon'),
    p('This Java 21 program is our own model. The child writes a request and its answer, then stops before the next decision. The main program reads the file and runs next twice. It then simulates a new version of the workflow that checks stock first. Predict where the new version will disagree with the old history.',
      'Đây là mô hình tự viết bằng Java 21. Tiến trình con ghi yêu cầu và câu trả lời rồi dừng trước khi quyết định bước tiếp. Chương trình chính đọc tệp và chạy hàm next 2 lần. Sau đó nó giả lập phiên bản mới kiểm tra kho trước. Bạn đoán phiên bản mới sẽ lệch với lịch sử cũ ở đâu?'),
    chay('Replay.java', `import java.nio.file.*;
import java.util.*;

class Replay {
    static String next(List<String> history, boolean changed) {
        String command = changed ? "AskStock" : "AskLecturer";
        if (!history.getFirst().equals(command)) {
            return "Mismatch: expected " + history.getFirst() + ", got " + command;
        }
        if (history.size() == 1) return "Wait";
        return history.get(1).equals("Approved") ? "HoldGrant" : "Stop";
    }

    public static void main(String[] args) throws Exception {
        if (args.length > 0) {
            Files.write(Path.of("history"), List.of("AskLecturer", "Approved"));
            Runtime.getRuntime().halt(9);
        }
        Path dir = Files.createTempDirectory(Path.of("."), "lab");
        String source = Path.of("Replay.java").toAbsolutePath().toString();
        int exit = new ProcessBuilder("java", source, "stop")
            .directory(dir.toFile()).inheritIO().start().waitFor();
        if (exit != 9) throw new IllegalStateException();
        Path file = dir.resolve("history");
        var history = Files.readAllLines(file);
        System.out.println("crash=" + exit + " " + history);
        System.out.println("replay=" + next(history, false));
        System.out.println("again=" + next(history, false));
        System.out.println(next(history, true));
        Files.delete(file);
        Files.delete(dir);
    }
}`, `crash=9 [AskLecturer, Approved]
replay=HoldGrant
again=HoldGrant
Mismatch: expected AskLecturer, got AskStock`),
    p('Both replays choose HoldGrant. The last line shows a disagreement at the very first command. The saved approval answers AskLecturer. It cannot tell you whether stock is available. The example checks one command and returns a decision. It never sends a request or moves money.',
      'Cả 2 lần phát lại đều chọn HoldGrant. Dòng cuối cho thấy lệch ngay ở lệnh đầu tiên. Quyết định đã lưu trả lời yêu cầu AskLecturer. Nó không cho biết kho còn máy hay không. Ví dụ chỉ kiểm tra một lệnh rồi trả về quyết định, chưa gửi yêu cầu hay chuyển tiền.'),
    doiChieu(['The same history meets two versions of the code.', 'Cùng một lịch sử gặp 2 phiên bản mã.'],
      [['Original code', 'Mã cũ'], ['Changed code', 'Mã mới']],
      ['AskLecturer', 'AskStock'],
      [['Matches history', 'Khớp lịch sử'], ['Mismatch ✕', 'Lệch lịch sử ✕']],
      ['HoldGrant', ['Stop replay', 'Dừng phát lại']]),
    loi('A successful replay does not prove that an external task ran only once. If the budget service saved the hold but its reply was lost, a retry can reach it again. Keep a stable hold ID and check it as in lesson 9.2.',
      'Phát lại thành công chưa đủ để kết luận tác vụ bên ngoài chỉ chạy 1 lần. Nếu bên quỹ đã lưu khoản giữ nhưng phản hồi bị mất, lần thử lại có thể tới quỹ lần nữa. Hãy giữ mã khoản giữ cố định và kiểm tra như ở bài 9.2.'),
    p('In lesson 9.5, replay answered “Which room did Linh have?” Here the question is “Which command comes next?” The first replay reconstructs a booking. The second reconstructs the progress of a process. LabFlow can keep ordinary booking rows and still use a workflow engine for the approval process.',
      'Ở bài 9.5, phát lại trả lời câu hỏi “Linh được xếp phòng nào?” Ở đây câu hỏi là “Lệnh tiếp theo là gì?” Lần phát lại trước giúp dựng lại trạng thái đơn. Lần này mình dựng lại tiến độ của quy trình. LabFlow vẫn có thể lưu đơn theo cách thông thường và dùng bộ máy chạy quy trình cho việc duyệt.'),
    h('What about long-running orders?', 'Đơn kéo dài thì sao?'),
    p('Temporal histories have a limit of about 50,000 events. A process that waits for months and records frequent updates can approach it. Continue-As-New starts a fresh run with a fresh history. Carry forward the information needed to continue, such as the booking ID, the approval and the hold ID.',
      'Lịch sử Temporal có trần khoảng 50.000 sự kiện. Quy trình chờ nhiều tháng và ghi cập nhật liên tục có thể tới gần trần này. Continue-As-New bắt đầu lượt chạy mới với lịch sử mới. Hãy chuyển sang lượt mới những dữ liệu cần để làm tiếp, như mã đơn, quyết định duyệt và mã khoản giữ.'),
    p('When changing the order of steps, try the new code against histories of unfinished bookings. Temporal Worker Versioning, generally available since 30 March 2026, helps manage which worker version handles a run. The team still needs a plan for older runs.',
      'Khi đổi thứ tự các bước, hãy thử mã mới với lịch sử các đơn chưa xong. Temporal Worker Versioning đã phát hành chính thức từ 30/03/2026, giúp quản lý phiên bản tiến trình thực thi cho từng lượt chạy. Nhóm vẫn cần kế hoạch cho các lượt đang chạy dở.'),
    h('When would the team choose Camunda?', 'Khi nào nhóm chọn Camunda?'),
    p('Suppose the lab staff want to review the approval path with the developers. Camunda can run a process drawn in Business Process Model and Notation (BPMN), a standard way to draw tasks, decisions and waiting points. The team can show the approval task, a deadline and the path that releases the hold. The code behind each task still needs to respect the booking rules.',
      'Giả sử người phụ trách lab muốn cùng lập trình viên xem đường đi của đơn. Camunda có thể chạy quy trình vẽ bằng BPMN (Business Process Model and Notation), cách biểu diễn chuẩn cho công việc, quyết định và điểm chờ. Nhóm có thể chỉ ra bước duyệt, hạn chờ và nhánh nhả tiền. Mã thực hiện từng việc vẫn phải tuân thủ quy định đặt máy.'),
    p('Draw the decision with the lab assistant. The approval task has two possible outcomes. A timely approval leads to a request to hold funds. Expiry closes the request before funds are held. If stock later refuses a confirmed request for funds, the team needs the release step from lesson 9.2. The assistant can spot an incorrect refund on the expiry path just by following the arrows.',
      'Hãy vẽ cùng người trực lab. Bước duyệt có 2 kết quả. Duyệt kịp thì quy trình yêu cầu giữ tiền. Hết hạn thì đóng đơn trước khi giữ tiền. Nếu đã giữ tiền rồi mà kho từ chối, nhóm cần bước nhả tiền ở bài 9.2. Người trực chỉ cần lần theo mũi tên là có thể phát hiện nhánh hết hạn trả nhầm một khoản chưa từng giữ.'),
    p('For self-managed Camunda 8, trials and development are free. Since 8.6, production use requires an Enterprise licence. Camunda 7 Community Edition ended with 7.24 in October 2025 and no longer receives patches. Camunda 7 Enterprise support runs until 9 April 2030. Community continuations include Operaton.',
      'Camunda 8 tự vận hành cho phép dùng thử và phát triển miễn phí. Từ 8.6, chạy production cần giấy phép Enterprise. Camunda 7 bản cộng đồng có bản cuối 7.24 vào tháng 10/2025 và không còn nhận bản vá. Camunda 7 Enterprise được hỗ trợ tới 09/04/2030. Có các nhánh cộng đồng tiếp nối như Operaton.'),
    h('What does the team still own?', 'Nhóm vẫn phải lo phần nào?'),
    p('Try a rehearsal before the demo. Stop the worker after recording the approval and leave it down until the deadline passes. Ask one teammate to find WF-301, explain the last recorded decision and resume the work. Ask another to check the budget ledger. The result is useful only if both people can tell whether the hold exists and why.',
      'Hãy diễn tập trước buổi trình bày. Dừng tiến trình sau khi lưu quyết định duyệt và để quá hạn mới mở lại. Nhờ một bạn tìm WF-301, giải thích quyết định cuối rồi cho quy trình chạy tiếp. Nhờ bạn khác kiểm tra sổ quỹ. Bài thử đạt khi cả hai đều nói được khoản giữ đã có chưa và vì sao.'),
    p('For a team comfortable reviewing code, try the approval flow in Temporal. For a team that needs to review the same diagram with lab staff, try modelling it in BPMN. In either case, ask who will operate the service, monitor waiting jobs, manage upgrades and recover the stored history. Try one restart before committing to the extra infrastructure.',
      'Nếu nhóm quen đọc mã, hãy thử quy trình duyệt bằng Temporal. Nếu nhóm cần cùng người trực lab xem một sơ đồ chung, hãy thử vẽ bằng BPMN. Với cả hai cách, hãy hỏi ai sẽ vận hành dịch vụ, theo dõi việc đang chờ, nâng cấp và khôi phục lịch sử đã lưu. Thử một lần khởi động lại trước khi quyết định thêm hạ tầng.'),
  ],
  phut: 20,
  viec: [
    ['LabFlow lets students request a camera overnight. Sketch the workflow for an approval, a deadline and a missing reply. Mark the tasks that contact another service.', 'LabFlow cho xin mượn máy ảnh qua đêm. Phác thảo quy trình có bước duyệt, hạn chờ và tình huống mất phản hồi. Đánh dấu công việc cần liên hệ dịch vụ khác.'],
    ['Write a short history for one request. Change the order of two decisions and predict what the replay checker would report.', 'Viết lịch sử ngắn cho một yêu cầu. Đổi thứ tự 2 quyết định rồi dự đoán bộ kiểm phát lại sẽ báo gì.'],
  ],
  goiY: ['Ask how a restart would distinguish a missing approval from one that was already recorded.', 'Hãy xem sau khi khởi động lại, làm sao phân biệt chưa có quyết định duyệt với đã có quyết định lưu trong lịch sử.'],
  tuKiem: [
    [['Why does AskStock fail in the example?', 'Vì sao AskStock gây lỗi trong ví dụ?'], ['The saved response belongs to AskLecturer. The new code expects a different command.', 'Phản hồi đã lưu thuộc về AskLecturer. Mã mới lại đòi một lệnh khác.']],
    [['Where would you put a direct network call?', 'Bạn đặt lệnh gọi mạng trực tiếp ở đâu?'], ['In an activity. The workflow can use its recorded result on replay.', 'Trong một tác vụ riêng. Khi phát lại, quy trình dùng kết quả đã lưu.']],
  ],
  phongVan: [
    [['When would you replace a custom manager?', 'Khi nào bạn thay bộ điều phối tự viết?'], ['I would look for repeated failures around deadlines, restarts and long waits. I would compare the cost of repairing those mechanisms with operating an engine.', 'Tôi xem lỗi có lặp lại quanh hạn chờ, khởi động lại và các đơn đợi lâu không. Tôi sẽ so chi phí sửa những cơ chế ấy với chi phí vận hành bộ máy.']],
    [['How do you change a running workflow safely?', 'Bạn đổi quy trình đang chạy thế nào cho an toàn?'], ['I would replay old histories with the new code and plan how to keep unfinished runs on compatible workers.', 'Tôi sẽ phát lại lịch sử cũ với mã mới và tính cách giữ các lượt chưa xong trên tiến trình tương thích.']],
    [['Can an engine prevent two holds?', 'Bộ máy có ngăn được 2 lần giữ tiền không?'], ['I would still require the budget service to recognise retries for the same hold ID. The first reply could disappear after the hold was saved.', 'Tôi vẫn yêu cầu bên quỹ nhận ra lần thử lại với cùng mã khoản giữ. Phản hồi đầu có thể mất sau khi quỹ đã lưu.']],
  ],
  tu: [
    [['Workflow engine', 'Bộ máy chạy quy trình'], ['Keeps track of waiting work.', 'Theo dõi việc đang chờ.']],
    [['Replay', 'Phát lại'], ['Use recorded answers to reach the next decision.', 'Dùng câu trả lời đã ghi để tới bước tiếp.']],
    [['Determinism', 'Tính xác định'], ['Same history, same decisions.', 'Cùng lịch sử, cùng quyết định.']],
    [['Activity', 'Tác vụ'], ['Separate work such as contacting stock.', 'Việc riêng như liên hệ kho.']],
    ['BPMN', ['A notation for drawing processes.', 'Cách biểu diễn quy trình bằng sơ đồ.']],
  ],
  tomTat: [
    ['Save the approval before continuing.', 'Lưu quyết định duyệt trước khi làm tiếp.'],
    ['Replay must reproduce earlier decisions.', 'Phát lại phải cho cùng quyết định trước đó.'],
    ['Keep direct calls in activities.', 'Đặt lệnh gọi trực tiếp trong tác vụ riêng.'],
    ['Test old histories before changing code.', 'Thử lịch sử cũ trước khi đổi mã.'],
    ['Include operations and licensing in the decision.', 'Tính cả vận hành và giấy phép khi lựa chọn.'],
  ],
  lien: [
    link('software-architecture', 'swarch-9-2-saga-thiet-ke', '9.2 · The process manager', '9.2 · Bộ điều phối quy trình'),
    link('software-architecture', 'swarch-9-5-event-sourcing', '9.5 · Replaying booking events', '9.5 · Phát lại sự kiện đặt phòng'),
  ],
});
