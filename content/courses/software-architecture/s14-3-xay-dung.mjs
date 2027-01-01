import { bai, p, h, loi, chay, link, lan, duLieu, doiChieu } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The reviewer asks your team to unplug the message sender during a booking. A green screen alone cannot show what survived. Which records will you show before the crash, after it and after the retry? Build a demonstration that lets another person repeat the experiment.',
    'Người chấm đề nghị nhóm dừng bên gửi tin giữa lúc đặt lịch. Chỉ nhìn màn hình báo thành công thì chưa biết dữ liệu nào còn lại. Bạn sẽ đưa ra dòng nào trước sự cố, sau sự cố và sau khi thử lại? Hãy dựng buổi trình diễn để người khác làm lại được.',
  ],
  noiDung: [
    h('The implementation brief', 'Yêu cầu phần triển khai'),
    p('Choose two bounded contexts from the map your team submitted. Build a working path between them in Spring Boot. Demonstrate a booking saga, a reliable outgoing message and a receiver that handles repeated delivery. Your team chooses the boundaries, the rules and the meaning of each message. Explain the choice using the workshop evidence.',
      'Chọn 2 ngữ cảnh có ranh giới từ bản đồ nhóm đã nộp. Dựng đường đi chạy được giữa hai bên bằng Spring Boot. Trình diễn một saga đặt lịch, cách gửi tin có thể khôi phục và bên nhận chịu được tin trùng. Nhóm tự chọn ranh giới, quy tắc và ý nghĩa từng tin. Hãy giải thích lựa chọn bằng chứng cứ từ buổi khám phá miền.'),
    p('Keep the scope small enough to demonstrate. State what is implemented and what is represented by a test double. If you use Spring Modulith 2.x, pair it with Spring Boot 4. Record the actual versions in the repository and give a reviewer the exact commands you used locally.',
      'Giữ phạm vi đủ nhỏ để trình diễn. Nêu rõ phần đã làm và phần dùng mô phỏng khi thử. Nếu dùng Spring Modulith 2.x, hãy dùng cùng Spring Boot 4. Ghi phiên bản thực tế trong kho mã và đưa người duyệt đúng lệnh nhóm đã chạy trên máy.'),
    h('A library exercise before writing code', 'Bài tập thư viện trước khi viết mã'),
    p('A library receives a book return through a scanner. The scanner sends the same receipt twice after losing a reply. The librarian wants to know whether the two messages describe one return or two separate returns. Choose what evidence would settle that question.',
      'Thư viện nhận sách trả qua máy quét. Máy gửi cùng biên nhận 2 lần sau khi mất phản hồi. Thủ thư muốn biết 2 tin mô tả một lần trả hay 2 lần trả riêng biệt. Hãy chọn bằng chứng giúp trả lời câu hỏi ấy.'),
    lan(['The second scan carries the same library receipt ID.', 'Lần gửi thứ hai mang cùng mã biên nhận thư viện.'],
      [['Scanner','Máy quét'],['Desk','Quầy'],['Ledger','Sổ trả']],
      ['09:10:00',0,1,'R-1'],
      ['09:10:01',1,2,['Record R-1','Lưu R-1']],
      ['09:10:02',1,0,['Receipt','Biên nhận'],'lost'],
      ['09:10:03',0,1,['Retry R-1','Gửi lại R-1']]),
    p('The Java 21 example remembers library receipt IDs in memory. It illustrates the difference between two deliveries of R-1 and a new receipt R-2. It has no database or network. Run it twice as separate programs and ask what happens to the set between runs.',
      'Ví dụ Java 21 nhớ mã biên nhận thư viện trong bộ nhớ. Nó minh hoạ khác biệt giữa 2 lượt giao R-1 và biên nhận mới R-2. Ví dụ chưa có cơ sở dữ liệu hay mạng. Hãy chạy 2 lượt riêng rồi hỏi tập mã còn lại gì giữa các lượt.'),
    chay('ReturnReceipt.java', `import java.util.*;

class ReturnReceipt {
    public static void main(String[] args) {
        var receipts = new HashSet<String>();
        for (String id : List.of("R-1", "R-1", "R-2")) {
            System.out.println(id + " new=" + receipts.add(id));
        }
        System.out.println("distinct=" + receipts.size());
    }
}`, `R-1 new=true
R-1 new=false
R-2 new=true
distinct=2`),
    p('For the library, identify what the example fails to prove. A restart clears the set. Two readers might also act at the same time. Your LabFlow submission must show actual stored evidence after a restart and explain how the team tested repeated or concurrent requests.',
      'Với thư viện, hãy chỉ ra điều ví dụ chưa chứng minh được. Khởi động lại sẽ làm mất tập mã. Hai máy đọc cũng có thể hoạt động cùng lúc. Bài nộp LabFlow cần đưa bằng chứng lưu thật sau khi khởi động lại và giải thích nhóm đã thử yêu cầu lặp hoặc đồng thời ra sao.'),
    duLieu(['The library ledger counts a single receipt for R-1.', 'Sổ thư viện chỉ có một biên nhận R-1.'],
      'returns', [['Receipt','Biên nhận'],['Copy','Bản sách']],
      [['First delivery','Lượt đầu'],[['R-1','B-17']]],
      [['Retry','Lượt thử lại'],[['R-1','B-17']]],
      [['New return','Lượt trả mới'],[['R-1','B-17'],['R-2','B-21']]]),
    h('Protect a business rule', 'Bảo vệ một quy tắc nghiệp vụ'),
    p('For each context, name its public operations and one invariant, a condition that must remain true. Identify the aggregate responsible for checking it. An aggregate groups the objects that must change together under a rule. Show a valid operation and a rejected operation using the same example data.',
      'Với mỗi ngữ cảnh, hãy nêu thao tác công khai và một bất biến, tức điều kiện luôn phải đúng. Chỉ ra cụm đối tượng (aggregate) chịu trách nhiệm kiểm tra. Cụm này gom các đối tượng cần thay đổi cùng nhau theo một quy tắc. Hãy trình diễn một thao tác hợp lệ và một thao tác bị từ chối với cùng dữ liệu mẫu.'),
    p('Use a hexagonal structure. Identify the ports through which the domain accepts requests or asks for outside work. Show the adapters that connect those ports to Spring Boot and storage. Demonstrate that the rule can be tested without a web request. Explain who owns the data rather than relying on folder names alone.',
      'Dùng cấu trúc lục giác. Chỉ ra các cổng (port) để phần nghiệp vụ nhận yêu cầu hoặc nhờ bên ngoài làm việc. Nêu bộ chuyển đổi (adapter) nối các cổng ấy với Spring Boot và nơi lưu. Chứng minh có thể thử quy tắc mà không cần gọi web. Giải thích ai quản lý dữ liệu thay vì chỉ dựa vào tên thư mục.'),
    p('Add an ArchUnit check for a boundary that matters to the design. Include a case that would violate the rule and show that the check detects it. Use an isolated example or a temporary change in a test copy. Explain which classes the check covers and what it cannot see.',
      'Thêm phép kiểm ArchUnit cho một ranh giới quan trọng với thiết kế. Đưa trường hợp vi phạm và cho thấy bộ kiểm bắt được. Dùng ví dụ riêng hoặc bản sửa tạm trên bản dùng để thử. Giải thích bộ kiểm bao quát các lớp nào và còn bỏ sót điều gì.'),
    h('Show the two sides of a message', 'Cho thấy cả 2 phía của thông điệp'),
    p('Your submission must demonstrate an outbox and an inbox. Identify the transaction that records the outgoing work and the one that protects the receiving effect. Show a stable message ID across retries. Name the business effect that must occur only once even if the message arrives more than once.',
      'Bài nộp phải trình diễn outbox và inbox. Chỉ ra giao dịch ghi việc cần gửi và giao dịch bảo vệ tác động ở bên nhận. Cho thấy mã tin vẫn giữ nguyên qua các lần thử lại. Nêu tác động nghiệp vụ chỉ được xảy ra 1 lần dù tin tới nhiều lần.'),
    p('Arrange a controlled stop after a local commit and before the next step. Capture the state on both sides. Restart the process and show how the work continues. Then repeat with a lost acknowledgement. The reviewer should be able to distinguish a missing message from one that is still waiting to be sent.',
      'Tạo tình huống dừng có kiểm soát sau khi chốt giao dịch cục bộ và trước bước tiếp theo. Chụp trạng thái cả 2 bên. Khởi động lại tiến trình rồi cho thấy công việc tiếp tục thế nào. Sau đó thử mất phản hồi đã nhận. Người duyệt cần phân biệt tin mất với tin vẫn đang chờ gửi.'),
    doiChieu(['Two library observations to compare.', 'Hai quan sát ở thư viện để đối chiếu.'],
      [['New receipt','Biên nhận mới'],['Retry','Thử lại']],
      ['R-2','R-1'],
      [['First visit','Lần đầu'],['Seen before','Đã gặp']],
      [['New entry','Thêm dòng'],['Same entry','Giữ dòng']]),
    h('Exercise the booking saga', 'Thử saga đặt lịch'),
    p('Show one successful run and one refusal after an earlier step has committed. Name the compensation, the business action that addresses a partial result. Explain which step is the commitment point and what the user sees while the outcome is uncertain. The team must decide the policy and record its source.',
      'Trình diễn một lượt thành công và một lượt bị từ chối sau khi bước trước đã chốt. Nêu bước bù (compensation), tức việc nghiệp vụ xử lý kết quả dang dở. Giải thích bước nào là điểm chốt và người dùng thấy gì khi chưa rõ kết quả. Nhóm phải tự quyết quy định và ghi nguồn.'),
    p('Challenge your own failure path. What if the compensating action succeeds but the reply is lost? Show how the team checks the result before repeating the action. Include a test for an operation arriving while the saga is pending. Record any case that you have not yet handled.',
      'Hãy chất vấn chính đường lỗi của nhóm. Nếu bước bù đã thành công mà mất phản hồi thì sao? Cho thấy cách nhóm kiểm tra kết quả trước khi lặp lại. Thêm phép thử cho thao tác tới khi saga đang chờ. Ghi rõ trường hợp chưa xử lý được.'),
    h('Prepare the demonstration data', 'Chuẩn bị dữ liệu trình diễn'),
    p('Provide a small set of labelled records for the normal path and the failure path. Write down what must exist before each run. Give the reviewer a way to return to the starting state in a test environment. Keep the starting data separate from the results so you can repeat an experiment without losing the earlier evidence.',
      'Hãy cung cấp bộ dữ liệu nhỏ có nhãn cho đường bình thường và đường lỗi. Ghi những gì phải có trước từng lượt chạy. Đưa người duyệt cách trở lại trạng thái ban đầu trong môi trường thử. Giữ riêng dữ liệu đầu vào và kết quả để làm lại thí nghiệm mà vẫn còn bằng chứng cũ.'),
    p('For every captured result, include the revision of the code, the time of the run and a way to follow one request across components. Ask a member who did not implement the sender to identify the first point where the two sides disagree. If the trace cannot answer that question, add another observation.',
      'Với từng kết quả, hãy ghi phiên bản mã, giờ chạy và cách lần theo một yêu cầu qua các phần. Nhờ bạn không viết bên gửi chỉ ra điểm đầu tiên hai bên lệch nhau. Nếu nhật ký chưa trả lời được, hãy thêm một quan sát nữa.'),
    p('For the concurrency case, tell the reviewer how you arranged for two requests to overlap. A pair of sequential calls checks repetition but may miss a race. State which outcome would violate the chosen invariant. Preserve the actual results even when a run fails.',
      'Với tình huống đồng thời, hãy cho người duyệt biết nhóm làm thế nào để 2 yêu cầu chồng thời gian. Gọi nối tiếp 2 lần giúp kiểm tra việc lặp nhưng có thể bỏ sót tranh chấp. Nêu kết quả nào vi phạm bất biến đã chọn. Giữ kết quả thật kể cả khi lượt thử thất bại.'),
    p('The evaluator may ask whether the two contexts need to run in separate processes. Point to the decision record from lesson 14.2. If the implementation differs from the proposal, explain what you learned and update the record. Do not let a drawing of a proposed deployment stand in for the running system.',
      'Người chấm có thể hỏi 2 ngữ cảnh có cần chạy trong tiến trình riêng hay không. Hãy chỉ vào bản ghi quyết định ở bài 14.2. Nếu bản chạy khác đề xuất, giải thích điều nhóm học được rồi cập nhật bản ghi. Đừng lấy sơ đồ triển khai dự kiến để thay cho hệ thống đang chạy.'),
    p('Finally, practise stopping the demonstration halfway through and letting another member take over. Give that person only the setup instructions and the captured trace. Ask them to identify which work is complete, what is still pending and what they would check before continuing.',
      'Cuối cùng, hãy tập dừng giữa buổi trình diễn rồi để bạn khác tiếp quản. Chỉ đưa hướng dẫn khởi động và nhật ký đã ghi. Nhờ bạn ấy xác định việc nào xong, việc nào còn chờ và điều cần kiểm tra trước khi tiếp tục.'),
    p('If a failure cannot be reproduced, describe the missing condition. An honest note about a limitation is more useful than a successful run with no way to repeat it.',
      'Nếu chưa tái hiện được lỗi, hãy mô tả điều kiện còn thiếu. Ghi chú rõ giới hạn có ích hơn một lượt chạy thành công mà chẳng ai làm lại được.'),
    p('Protect the test environment from side effects. Before the rehearsal, check which external actions are simulated and which are real. Ask the team to show the reviewer how it avoids contacting real users during repeated trials.',
      'Hãy kiểm tra trước buổi diễn tập xem hành động nào bên ngoài được mô phỏng, hành động nào chạy thật. Nhờ nhóm chỉ cho người duyệt cách tránh liên hệ người dùng thật trong các lượt thử lặp lại.'),
    p('Ask each member to name one observation that would change the proposed solution. Keep the answer with the relevant evidence so a reviewer can see what the team still needs to learn.',
      'Nhờ từng bạn nêu một quan sát có thể khiến nhóm đổi phương án. Giữ câu trả lời cạnh bằng chứng liên quan để người duyệt thấy nhóm còn cần tìm hiểu gì.'),
    p('Keep one copy of the trace with the sample inputs so the reviewer can follow each ID across the demonstration.',
      'Giữ một bản nhật ký cùng dữ liệu mẫu để người duyệt lần theo từng mã trong suốt buổi trình diễn.'),
    loi('A test that calls only a happy path cannot establish recovery. Show the stored state and the user-visible result after a deliberate failure.', 'Chỉ thử đường thành công chưa kiểm chứng được khôi phục. Hãy đưa trạng thái đã lưu và kết quả người dùng thấy sau lần cố ý gây lỗi.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('Have two members build the selected contexts, a third exercise the exchange, a fourth verify boundaries and a fifth run the demonstration from a clean checkout. Give everyone a chance to explain the full path. Keep sample data separate from live records and use a disposable test environment for failures.',
      'Hai bạn dựng các ngữ cảnh đã chọn, bạn thứ ba thử trao đổi, bạn thứ tư kiểm ranh giới, bạn thứ năm chạy trình diễn từ bản mã sạch. Cho từng người giải thích cả đường đi. Tách dữ liệu mẫu khỏi dữ liệu thật và dùng môi trường thử riêng cho lần gây lỗi.'),
  ],
  nop: [
    ['Runnable code for two contexts and setup instructions.', 'Mã chạy được cho 2 ngữ cảnh và hướng dẫn khởi động.'],
    ['A trace for success, refusal, crash and retry.', 'Nhật ký cho các lượt thành công, từ chối, dừng và thử lại.'],
    ['Boundary tests and evidence of the business rules.', 'Phép kiểm ranh giới và bằng chứng về quy tắc nghiệp vụ.'],
  ],
  cham: [
    ['A teammate can reproduce the run from the repository.', 'Bạn cùng nhóm chạy lại được từ kho mã.'],
    ['A repeated message has only the intended effect.', 'Tin trùng chỉ gây tác động đúng như dự kiến.'],
    ['The team can explain both the original action and the compensation.', 'Nhóm giải thích được việc ban đầu và bước bù.'],
  ],
  phut: 20,
  viec: [
    ['Select a failure point and write the evidence you would collect.', 'Chọn điểm gây lỗi rồi ghi bằng chứng cần thu.'],
    ['Ask another member to reproduce the failure and compare the two traces.', 'Nhờ bạn khác tái hiện lỗi rồi so 2 nhật ký.'],
  ],
  goiY: ['Check which records survive a restart.', 'Kiểm tra dòng nào còn sau khi khởi động lại.'],
  tuKiem: [
    [['What does the library program prove?', 'Mã thư viện chứng minh điều gì?'],['It counts distinct receipt IDs within a single run.', 'Nó đếm mã biên nhận khác nhau trong một lượt chạy.']],
    [['Why restart the process?', 'Vì sao khởi động lại tiến trình?'],['To check what survives outside memory.', 'Để xem dữ liệu nào còn ngoài bộ nhớ.']],
  ],
  phongVan: [
    [['How do you explain the rule?', 'Bạn giải thích quy tắc thế nào?'],['Bring an accepted and a rejected case.', 'Đưa ví dụ được nhận và bị từ chối.']],
    [['What can the checker miss?', 'Bộ kiểm có thể bỏ sót gì?'],['State the scope and show one untested case.', 'Nêu phạm vi và một ca chưa thử.']],
    [['How do you show recovery?', 'Bạn trình diễn khôi phục thế nào?'],['Compare recorded evidence before and after the failure.', 'So bằng chứng đã ghi trước và sau lỗi.']],
  ],
  tu: [
    [['Receipt','Biên nhận'],['A library return ID.', 'Mã lượt trả sách.']],
    [['Retry','Thử lại'],['Another delivery of the same receipt.', 'Giao lại cùng biên nhận.']],
  ],
  tomTat: [
    ['Build two contexts.', 'Dựng 2 ngữ cảnh.'],
    ['Test the rules.', 'Thử các quy tắc.'],
    ['Exercise failed delivery.', 'Thử lỗi giao tin.'],
    ['Show the compensation.', 'Trình diễn bước bù.'],
    ['Submit a repeatable demonstration.', 'Nộp lượt trình diễn làm lại được.'],
  ],
  lien: [
    link('software-architecture','swarch-5-3-spring-hexagonal','5.3 · Spring Boot','5.3 · Spring Boot'),
    link('software-architecture','swarch-9-2-saga-thiet-ke','9.2 · Saga','9.2 · Saga'),
    link('software-architecture','swarch-9-3-outbox-inbox','9.3 · Outbox and inbox','9.3 · Outbox và inbox'),
  ],
});
