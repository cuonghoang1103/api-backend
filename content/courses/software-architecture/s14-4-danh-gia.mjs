import { bai, duLieu, p, h, loi, chay, link, doiChieu, cay } from './_chung-v2.mjs';

export default bai({
  lead: [
    'Your team shows a green build and a working demo. The reviewer asks, “How will you know if next week’s change breaks the architecture?” Choose a risk your team can investigate and a property it can check on every push. What would convince a sceptical reviewer?',
    'Nhóm đưa bản dựng xanh và buổi trình diễn chạy được. Người chấm hỏi “Làm sao biết lần sửa tuần sau có phá kiến trúc không?” Hãy chọn một rủi ro nhóm có thể tìm hiểu và một đặc tính kiểm được mỗi lần push. Bằng chứng nào sẽ thuyết phục người chấm còn nghi ngờ?',
  ],
  noiDung: [
    h('Evaluate the implementation you have', 'Đánh giá bản nhóm đã dựng'),
    p('Bring the decisions from lesson 14.2 and one working revision from lesson 14.3. The team must demonstrate a lightweight ATAM session and automated fitness functions in continuous integration (CI). Use the same revision when showing the scenarios, diagrams and test results. Clearly mark any results from an earlier version.',
      'Hãy mang quyết định ở bài 14.2 và một bản chạy được từ bài 14.3. Nhóm cần trình diễn buổi ATAM rút gọn và các hàm kiểm đặc tính tự động trong tích hợp liên tục (CI). Dùng cùng một phiên bản khi đưa kịch bản, sơ đồ và kết quả kiểm. Đánh dấu rõ kết quả nào lấy từ bản cũ.'),
    p('Ask a teammate to play a reviewer who has not seen the design. Give that person the user goals before showing any code. The reviewer should be able to ask why a design choice helps one goal and what it costs another. Keep a record of the questions that remain open.',
      'Nhờ một bạn đóng vai người duyệt chưa thấy thiết kế. Đưa mục tiêu người dùng trước khi cho xem mã. Người duyệt cần hỏi được vì sao một lựa chọn giúp đạt mục tiêu này và gây khó cho mục tiêu khác. Hãy giữ danh sách câu hỏi còn mở.'),
    h('Library example · rank the questions', 'Ví dụ thư viện · Xếp thứ tự câu hỏi'),
    p('A library has a return desk, a screen and a catalogue. The staff want the returned book to appear quickly. The reader wants proof of handover. A maintenance worker wants to change the catalogue without interrupting the desk. Ask which goal matters most during a queue.',
      'Thư viện có quầy trả sách, màn hình và danh mục. Nhân viên muốn sách đã trả hiện nhanh. Độc giả cần bằng chứng bàn giao. Người bảo trì muốn đổi danh mục mà quầy vẫn làm việc được. Hãy hỏi mục tiêu nào quan trọng nhất khi có hàng người chờ.'),
    cay(['Library scenarios with illustrative ratings.', 'Tình huống thư viện có mức đánh giá minh hoạ.'],
      [['Speed','Tốc độ'],['Return visible in 5 s','Hiện lượt trả trong 5 giây'],'H/H'],
      [['Proof','Bằng chứng'],['Find a receipt again','Tìm lại biên nhận'],'H/M'],
      [['Maintenance','Bảo trì'],['Desk opens during update','Quầy mở khi cập nhật'],'M/H']),
    p('In the library example, H means high and M means medium. The first letter describes importance and the second describes difficulty. These are opinions to discuss, not scores for the project. Ask which evidence could change the ratings.',
      'Trong ví dụ thư viện, H là cao và M là vừa. Chữ đầu chỉ tầm quan trọng, chữ sau chỉ độ khó. Đây là nhận định để bàn, không phải điểm chấm đồ án. Hãy hỏi bằng chứng nào có thể khiến nhóm đổi mức đánh giá.'),
    p('For LabFlow, draw a utility tree using the goals your team actually agreed on. Give each leaf a specific event, a setting, an expected response and an observable measure. Add the person or system that triggers the event. Explain how the group chose the priority of each leaf.',
      'Với LabFlow, hãy lập cây tiện ích từ mục tiêu nhóm thực sự thống nhất. Mỗi lá cần sự kiện cụ thể, hoàn cảnh, phản ứng mong đợi và thước đo quan sát được. Thêm người hoặc hệ thống khởi phát sự kiện. Giải thích cách nhóm chọn ưu tiên cho từng lá.'),
    h('Run the review', 'Tổ chức buổi đánh giá'),
    p('Use the 90-minute plan from lesson 11.2 if that fits the team. Name a facilitator, a presenter and a recorder. Ask the other two members to represent different interests. If the group uses role-play instead of a real stakeholder, write that limitation in the minutes.',
      'Dùng lịch 90 phút từ bài 11.2 nếu phù hợp. Cử người điều hành, người trình bày và người ghi biên bản. Nhờ 2 bạn còn lại đại diện những lợi ích khác nhau. Nếu nhóm đóng vai thay cho bên liên quan thật, hãy ghi giới hạn ấy trong biên bản.'),
    p('Begin with the goal and the current architecture. Invite participants to suggest cases and choose the most important ones. Trace one case all the way through the application. Ask what happens to the user at each step and where a delay, refusal or missing reply can change the outcome.',
      'Bắt đầu từ mục tiêu và kiến trúc hiện tại. Mời người tham gia đề xuất tình huống rồi chọn việc quan trọng nhất. Lần theo một tình huống qua toàn ứng dụng. Hỏi người dùng gặp gì ở từng bước và nơi nào độ trễ, lời từ chối hoặc phản hồi bị mất có thể đổi kết quả.'),
    p('Separate observed facts from risks. If a failure has already occurred, record the evidence. If the team suspects a design can fail under a different condition, describe the condition and the possible consequence. Record a non-risk only for a scenario where evidence supports the conclusion.',
      'Tách sự việc đã quan sát khỏi rủi ro. Nếu lỗi đã xảy ra, hãy ghi bằng chứng. Nếu nhóm nghi thiết kế có thể lỗi trong điều kiện khác, hãy mô tả điều kiện và hậu quả có thể xảy ra. Chỉ ghi điểm không rủi ro cho tình huống có bằng chứng hỗ trợ kết luận.'),
    p('Identify a sensitivity point by changing one decision and observing its effect on a quality. Identify a tradeoff point by explaining how the same decision affects competing goals. For each finding, write what the team will test next and who will follow up.',
      'Tìm điểm nhạy bằng cách đổi một quyết định rồi quan sát tác động tới một đặc tính. Tìm điểm đánh đổi bằng cách giải thích cùng quyết định ấy ảnh hưởng các mục tiêu cạnh tranh ra sao. Với mỗi phát hiện, hãy ghi phép thử tiếp theo và người theo dõi.'),
    doiChieu(['A library question can have two competing effects.', 'Một câu hỏi thư viện có thể dẫn tới 2 tác động cạnh tranh.'],
      [['Refresh often','Tải thường xuyên'],['Refresh less','Tải thưa hơn']],
      [['Newer list','Lịch mới hơn'],['Older list','Lịch cũ hơn']],
      [['More reads','Nhiều lượt đọc'],['Fewer reads','Ít lượt đọc']]),
    h('Design a check that can fail', 'Thiết kế phép kiểm có thể báo lỗi'),
    p('A fitness function turns a desired property into a repeatable check. Choose a property with a clear pass condition. Start with a known good case and a deliberate violation. If both pass, the check does not yet distinguish the behaviour the team wants to protect.',
      'Hàm kiểm đặc tính (fitness function) biến đặc tính mong muốn thành phép kiểm lặp lại được. Hãy chọn đặc tính có điều kiện đạt rõ. Bắt đầu bằng trường hợp tốt đã biết và một lần cố ý vi phạm. Nếu cả hai đều đạt, phép kiểm chưa phân biệt được hành vi nhóm muốn bảo vệ.'),
    p('For the library, use 5 seconds as the maximum observed delay. The Java 21 example checks three supplied values. It does not measure the library. Use it to practise checking the value exactly at a boundary and just beyond it. Your project must choose its own measure and explain the source.',
      'Với thư viện, lấy 5 giây làm giới hạn độ trễ quan sát được. Ví dụ Java 21 kiểm 3 giá trị đã cho. Nó chưa đo hệ thống thư viện. Hãy dùng để luyện kiểm giá trị đúng tại ranh giới và vừa qua ranh giới. Đồ án phải tự chọn thước đo và giải thích nguồn.'),
    chay('LibraryCheck.java', `class LibraryCheck {
    static boolean withinLimit(int seconds) {
        return seconds <= 5;
    }

    public static void main(String[] args) {
        for (int wait : new int[]{4, 5, 6}) {
            System.out.println(wait + "s pass=" + withinLimit(wait));
        }
    }
}`, `4s pass=true
5s pass=true
6s pass=false`),
    p('The output includes a failure on purpose. In a real verification job a violation must affect the job result. A line reading “false” in an otherwise successful run is easy to miss. Show how the team connects each check to the outcome of the CI job.',
      'Kết quả in ra có một lỗi cố ý. Trong công việc kiểm thật, vi phạm phải làm thay đổi kết quả công việc. Một dòng “false” trong lượt chạy vẫn báo thành công rất dễ bị bỏ sót. Hãy chỉ ra cách nhóm nối từng phép kiểm với kết quả CI.'),
    duLieu(['Only the value beyond the library limit fails.', 'Chỉ giá trị vượt giới hạn thư viện bị lỗi.'],
      'LibraryCheck', [['Wait','Độ trễ'],['Result','Kết quả']],
      [['Boundary','Ranh giới'],[['5 s',['Pass','Đạt']]]],
      [['Over limit','Vượt mức'],[['6 s',['Fail','Lỗi']]]]),
    h('Run the checks on every push', 'Chạy phép kiểm mỗi lần push'),
    p('Submit the workflow definition used by your repository. Show which event triggers it and which checks it runs. Include a run with a deliberate violation and a second run after the fix. Record the revision and the failing message. Explain how a reviewer can verify that the job actually ran on a push.',
      'Nộp định nghĩa quy trình mà kho mã của nhóm dùng. Nêu sự kiện kích hoạt và các phép kiểm chạy theo. Kèm một lượt có vi phạm cố ý và một lượt sau khi sửa. Ghi phiên bản mã và thông báo lỗi. Giải thích cách người duyệt kiểm tra công việc thực sự chạy khi push.'),
    p('For a performance check, fix the test data and describe the environment. Repeat the run if results vary. For a structural check, confirm that it inspected the intended files. If a check passes because no matching files were found, the team has no evidence about the architecture.',
      'Với phép kiểm hiệu năng, cố định dữ liệu thử và mô tả môi trường. Chạy lại nếu kết quả dao động. Với phép kiểm cấu trúc, xác nhận nó đã xem đúng tệp. Nếu bộ kiểm đạt vì chẳng tìm thấy tệp phù hợp, nhóm chưa có bằng chứng về kiến trúc.'),
    p('Ask another member to review the failure output without help. They should be able to point to a violated condition and decide what to inspect next. If they need a meeting just to interpret the error, improve the message before submitting it.',
      'Nhờ một bạn khác đọc kết quả lỗi mà không cần hỗ trợ. Bạn ấy cần chỉ được điều kiện bị vi phạm và biết phải xem gì tiếp. Nếu phải họp mới hiểu lỗi, hãy sửa thông báo trước khi nộp.'),
    h('Turn one finding into a follow-up', 'Chuyển một phát hiện thành việc tiếp theo'),
    p('Choose the finding that matters most to the team. Write down the exact claim, the condition under which it holds and the people affected. Ask another member to argue the opposite. If they can find a reasonable counterexample, add it to the next test instead of defending the original claim.',
      'Chọn phát hiện quan trọng nhất với nhóm. Ghi đúng nhận định, điều kiện để nó đúng và người chịu ảnh hưởng. Nhờ bạn khác lập luận theo chiều ngược lại. Nếu bạn ấy tìm được phản ví dụ hợp lý, hãy đưa nó vào phép thử tiếp theo thay vì cố bảo vệ nhận định cũ.'),
    p('In the library, a five-second result could come from a quiet period with only one reader. Ask whether the measurement included a queue at the desk. For your own project, describe the expected conditions and the conditions you actually tested. Point out any gap between them.',
      'Ở thư viện, kết quả 5 giây có thể đến từ lúc vắng chỉ có một độc giả. Hãy hỏi phép đo có tính lúc đông người xếp hàng không. Với đồ án của bạn, hãy mô tả điều kiện dự kiến và điều kiện thực sự đã thử. Chỉ ra khoảng cách giữa hai bên nếu có.'),
    p('Record one finding the group will accept for now. Give the reason, the possible cost and a signal that would cause the team to reopen it. The evaluator should be able to tell the difference between accepting a known risk and overlooking an unanswered question.',
      'Ghi một phát hiện mà nhóm tạm chấp nhận. Nêu lý do, cái giá có thể phải trả và dấu hiệu khiến nhóm mở lại vấn đề. Người chấm cần phân biệt được việc chấp nhận rủi ro đã biết với việc bỏ qua câu hỏi chưa có lời giải.'),
    p('A second finding may need human judgment. If the decision depends on what the lab considers acceptable, write a question for the responsible person. Do not invent a numerical threshold just to make a test automatic. Submit the question with the result of any check you can already run.',
      'Phát hiện khác có thể cần con người cân nhắc. Nếu quyết định phụ thuộc mức lab chấp nhận, hãy viết câu hỏi cho người phụ trách. Đừng tự đặt ngưỡng số chỉ để tự động hoá phép kiểm. Nộp câu hỏi cùng kết quả những phép kiểm đã chạy được.'),
    p('Finally, ask a teammate to demonstrate the change that produced the failing run. Compare it with the repair and verify that the intended rule still exists. A result that turns green because the check was deleted is evidence of a missing safeguard.',
      'Cuối cùng, nhờ bạn cùng nhóm trình diễn bản sửa gây lỗi. So với bản khắc phục rồi kiểm tra quy tắc dự kiến vẫn tồn tại. Nếu lượt chạy chuyển xanh vì bộ kiểm bị xoá, đó là bằng chứng nhóm đã mất một lớp bảo vệ.'),
    p('Keep the original error message alongside the reviewed result.', 'Giữ nguyên thông báo lỗi ban đầu cạnh kết quả đã xem lại.'),
    loi('A green job with no matching tests is missing evidence. Check the list of executed checks before presenting the result.', 'Một lượt xanh mà không có phép thử phù hợp là thiếu bằng chứng. Hãy xem danh sách phép kiểm đã thực hiện trước khi trình bày.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('Give one member the review notes, another the tree, another the automated checks and another the evidence from CI. Ask the fifth member to challenge one finding and run the check independently. Bring the unresolved issue to the defence in lesson 14.5.',
      'Giao một bạn ghi biên bản, một bạn giữ cây tiện ích, một bạn làm phép kiểm tự động và một bạn thu bằng chứng CI. Nhờ bạn thứ năm chất vấn một phát hiện rồi chạy phép kiểm độc lập. Mang vấn đề chưa giải quyết tới buổi bảo vệ ở bài 14.5.'),
  ],
  nop: [
    ['Minutes and a ranked utility tree.', 'Biên bản và cây tiện ích có xếp ưu tiên.'],
    ['Risks, tradeoffs, sensitivity points and next actions.', 'Rủi ro, điểm đánh đổi, điểm nhạy và việc tiếp theo.'],
    ['CI configuration, checks and evidence from failing and passing runs.', 'Cấu hình CI, phép kiểm và bằng chứng lượt lỗi lẫn lượt đạt.'],
  ],
  cham: [
    ['Each finding points to a scenario and evidence.', 'Mỗi phát hiện có kịch bản và bằng chứng.'],
    ['The check distinguishes a violation from a valid case.', 'Bộ kiểm phân biệt vi phạm với trường hợp hợp lệ.'],
    ['A reviewer can reproduce the result on the named revision.', 'Người duyệt làm lại được trên bản mã đã nêu.'],
  ],
  phut: 20,
  viec: [
    ['Pick a LabFlow decision and ask which quality it affects.', 'Chọn quyết định LabFlow rồi hỏi nó ảnh hưởng đặc tính nào.'],
    ['Write a failing case for a proposed automated check.', 'Viết tình huống lỗi cho phép kiểm tự động dự kiến.'],
  ],
  goiY: ['Try values on both sides of your chosen boundary.', 'Thử giá trị ở cả 2 phía ranh giới nhóm chọn.'],
  tuKiem: [
    [['What does a failing case show?', 'Ca lỗi cho thấy gì?'],['It shows whether the checker detects a known violation.', 'Nó cho biết bộ kiểm bắt được vi phạm đã biết không.']],
    [['What must a scenario contain?', 'Kịch bản cần có gì?'],['An event, context, response and measure.', 'Sự kiện, hoàn cảnh, phản ứng và thước đo.']],
  ],
  phongVan: [
    [['How did the team rank risks?', 'Nhóm xếp rủi ro thế nào?'],['Explain the votes and any missing evidence.', 'Giải thích lượt chọn và bằng chứng còn thiếu.']],
    [['What would cause you to change the design?', 'Điều gì khiến nhóm đổi thiết kế?'],['Name a measurable result that challenges your assumption.', 'Nêu kết quả đo được khiến giả định cần xem lại.']],
    [['How do you know CI ran?', 'Bạn biết CI đã chạy bằng cách nào?'],['Show the trigger, revision and result.', 'Đưa sự kiện kích hoạt, bản mã và kết quả.']],
  ],
  tu: [
    [['Utility tree','Cây tiện ích'],['Rank library goals.', 'Xếp mục tiêu thư viện.']],
    [['Fitness function','Hàm kiểm đặc tính'],['Test the return delay.', 'Kiểm độ trễ khi trả sách.']],
  ],
  tomTat: [
    ['Use the running version.', 'Dùng bản đang chạy.'],
    ['Rank scenarios.', 'Xếp ưu tiên tình huống.'],
    ['Trace risks.', 'Lần theo rủi ro.'],
    ['Demonstrate a failure.', 'Trình diễn một lỗi.'],
    ['Show the CI evidence.', 'Đưa bằng chứng CI.'],
  ],
  lien: [
    link('software-architecture','swarch-11-2-atam-rut-gon','11.2 · Lightweight review','11.2 · Đánh giá rút gọn'),
    link('software-architecture','swarch-11-3-fitness-function','11.3 · Fitness functions','11.3 · Hàm kiểm đặc tính'),
  ],
});
