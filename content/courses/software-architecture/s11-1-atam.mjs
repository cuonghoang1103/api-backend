import { bai, h, p, loi, chay, link, lan, cay, thang } from './_chung-v2.mjs';

export default bai({
  lead: [
    '“If a student cancels at 10:00, when will the next student see the free room?” The reviewer asks this while pointing at the LabFlow schedule. The team promised 5 seconds. Its diagram shows a reader refreshing every 10 seconds. Which design decision would you question first?',
    '“Nếu một bạn huỷ lúc 10:00, bao giờ bạn tiếp theo thấy phòng trống?” Người chấm hỏi khi chỉ vào lịch LabFlow. Nhóm đã hứa trong 5 giây. Sơ đồ lại ghi chương trình đọc cập nhật mỗi 10 giây. Bạn sẽ hỏi lại quyết định thiết kế nào trước?',
  ],
  noiDung: [
    h('Evaluate a promise', 'Đánh giá một lời hứa'),
    p('A list of technologies cannot answer the reviewer. Start with the event that matters to the user. A cancellation is committed while students are browsing. The page should show the freed slot within 5 seconds. Now the team can trace the request and ask which decisions help or hinder that outcome.',
      'Danh sách công nghệ chưa trả lời được câu hỏi của người chấm. Hãy bắt đầu từ việc người dùng quan tâm. Một đơn được huỷ thành công trong lúc sinh viên đang xem lịch. Trang phải hiện khung giờ trống trong 5 giây. Giờ nhóm có thể lần theo yêu cầu rồi hỏi quyết định nào giúp đạt mục tiêu, quyết định nào cản trở.'),
    p('The Software Engineering Institute (SEI) calls its approach the Architecture Tradeoff Analysis Method (ATAM). It examines the consequences of design choices across competing goals. The team brings its architecture and business goals. Reviewers ask for scenarios and evidence. The result is a set of findings the team can act on.',
      'Viện Kỹ nghệ phần mềm (Software Engineering Institute, SEI) gọi cách làm này là phương pháp phân tích đánh đổi kiến trúc (Architecture Tradeoff Analysis Method, ATAM). Phương pháp xem xét hậu quả của từng lựa chọn thiết kế khi các mục tiêu cạnh tranh nhau. Nhóm mang tới kiến trúc và mục tiêu của lab. Người đánh giá hỏi về tình huống và bằng chứng. Kết quả là những phát hiện để nhóm xử lý.'),
    h('Phase one · understand the design', 'Giai đoạn 1 · Hiểu thiết kế'),
    p('The first phase involves the evaluation team and key decision makers. In step 1, present ATAM. Explain why the team is meeting, who will answer questions and how findings will be recorded. Agree that raising a risk is useful even when the group has no immediate fix.',
      'Giai đoạn đầu có nhóm đánh giá và những người ra quyết định chính. Ở bước 1, hãy giới thiệu ATAM. Nói rõ vì sao nhóm họp, ai trả lời câu hỏi và sẽ ghi phát hiện thế nào. Hãy thống nhất rằng nêu được rủi ro đã có ích ngay cả khi nhóm chưa có cách sửa.'),
    p('In step 2, present business drivers. The lab wants students to reuse cancelled slots quickly. The desk also wants the schedule to stay available when many classes finish together. Ask the lab which goal matters most when the two conflict.',
      'Bước 2 là trình bày mục tiêu thúc đẩy thiết kế. Lab muốn sinh viên tận dụng ngay khung giờ vừa huỷ. Quầy cũng muốn trang lịch vẫn mở được khi nhiều lớp cùng tan. Hãy hỏi người phụ trách mục tiêu nào quan trọng hơn nếu cả hai xung đột.'),
    p('In step 3, present the architecture. The booking service commits the cancellation. A reader updates the schedule. The browser fetches the result. Ask the architect to trace one cancellation and identify each place it can wait. Include a delayed message and a browser that has stopped refreshing.',
      'Bước 3 là trình bày kiến trúc. Bên đặt phòng chốt việc huỷ. Tiến trình đọc cập nhật lịch. Trình duyệt lấy kết quả. Hãy nhờ người thiết kế lần theo một lần huỷ và chỉ ra từng nơi có thể phải chờ. Nhớ xét cả tin đến trễ và trình duyệt đã ngừng tải lại.'),
    lan(['The next refresh can happen after the promised deadline.', 'Lần cập nhật kế tiếp có thể muộn hơn hạn đã hứa.'],
      [['Booking','Đặt phòng'],['List','Bảng lịch'],['Browser','Trình duyệt']],
      ['10:00:00',2,1,['Read list','Đọc lịch']],
      ['10:00:01',0,1,['Cancel BK-2','Huỷ BK-2']],
      ['10:00:06',2,2,['Still busy','Vẫn bận']],
      ['10:00:10',2,1,['Read again','Đọc lại']],
      ['10:00:10',1,2,['Free','Trống']]),
    p('In step 4, identify architectural approaches. The team chose a separate read model and periodic refresh. Record why it chose them and which alternatives it considered. Keep the focus on choices that affect a goal, such as how often the browser reads and what happens if the booking service is unavailable.',
      'Bước 4 là nhận diện các cách tiếp cận kiến trúc. Nhóm chọn mô hình đọc riêng và tải lại định kỳ. Hãy ghi vì sao nhóm chọn chúng và đã cân nhắc phương án nào. Tập trung vào quyết định ảnh hưởng mục tiêu, chẳng hạn trình duyệt đọc bao lâu một lần và chuyện gì xảy ra khi bên đặt phòng ngừng hoạt động.'),
    h('Step 5 · build the utility tree', 'Bước 5 · Lập cây tiện ích'),
    p('A utility tree starts with the value the system must provide. Branches name qualities such as speed or availability. Leaves describe concrete scenarios. Give each leaf two ratings, importance to the lab and difficulty for the architecture. The labels H and M below mean high and medium. The ratings are judgments for this example.',
      'Cây tiện ích (utility tree) bắt đầu từ giá trị hệ thống cần đem lại. Các nhánh là đặc tính như tốc độ hoặc khả năng phục vụ. Mỗi lá mô tả một tình huống cụ thể. Hãy đánh giá từng lá theo mức quan trọng với lab và độ khó đối với kiến trúc. H và M bên dưới lần lượt là cao và vừa. Đây là đánh giá cho ví dụ này.'),
    cay(['Each leaf pairs importance with difficulty.', 'Mỗi lá ghi mức quan trọng rồi đến độ khó.'],
      [['Freshness','Độ mới'],['Cancellation visible in 5 s','Hiện giờ trống trong 5 giây'],'H/H'],
      [['Availability','Phục vụ'],['List opens during outage','Mở được lịch khi bên ghi lỗi'],'H/M'],
      [['Change','Thay đổi'],['Add a room type in one module','Thêm loại phòng ở một mô đun'],'M/M']),
    p('A leaf needs enough detail for a test. For the first leaf, the source is a student cancelling a booking. The stimulus is the saved cancellation. The environment is a busy class change. The affected part is the public schedule. The response is to show the slot as free. The measure is the time from commit to display.',
      'Một lá cần đủ chi tiết để thử được. Với lá đầu, nguồn là sinh viên huỷ đơn. Tác động là việc huỷ đã lưu. Hoàn cảnh là lúc đông người đổi tiết. Phần chịu tác động là trang lịch chung. Phản ứng là hiện khung giờ trống. Thước đo là thời gian từ lúc chốt tới lúc hiện trên màn hình.'),
    h('Step 6 · analyse the difficult cases', 'Bước 6 · Phân tích tình huống khó'),
    p('Take the high-importance, high-difficulty leaf first. The team can already exhibit a cancellation that misses the deadline. Record a risk, a design choice that may prevent a goal from being met. Describe the evidence and the consequence. Here a long refresh interval can hide a freed slot until another student leaves.',
      'Hãy chọn lá vừa quan trọng vừa khó trước. Nhóm đã chỉ ra được một lần huỷ quá hạn. Hãy ghi rủi ro (risk), tức lựa chọn thiết kế có thể khiến mục tiêu không đạt. Nêu bằng chứng và hậu quả. Ở đây khoảng tải lại dài có thể che mất khung giờ vừa trống cho tới khi sinh viên khác bỏ đi.'),
    p('A sensitivity point is a decision that strongly affects one quality. The interval changes how long the page can stay stale. A tradeoff point affects several qualities in competing ways. A shorter interval can improve freshness while increasing requests to the reader. Ask for a load test before deciding that the shorter interval is safe.',
      'Điểm nhạy (sensitivity point) là quyết định ảnh hưởng mạnh tới một đặc tính. Khoảng tải lại làm thay đổi thời gian trang có thể còn cũ. Điểm đánh đổi (tradeoff point) tác động tới nhiều đặc tính theo những hướng cạnh tranh. Tải thường xuyên hơn có thể giúp lịch mới hơn nhưng làm tăng số lần gọi bên đọc. Hãy thử tải trước khi kết luận khoảng ngắn hơn là an toàn.'),
    h('Two-minute refresher', 'Nhớ lại trong 2 phút'),
    p('The example divides one minute into equal intervals. With a read every 15 seconds, 60 ÷ 15 = 4 reads fit in a minute. Review the idea of measuring a response in lesson 1.3. The model counts a read at the end of each interval.',
      'Ví dụ chia 1 phút thành các khoảng đều nhau. Nếu đọc mỗi 15 giây thì trong 1 phút có 60 ÷ 15 = 4 lượt đọc. Xem lại cách đặt thước đo cho phản ứng ở bài 1.3. Mô hình đếm một lượt đọc ở cuối mỗi khoảng.'),
    p('At 10 seconds we get 60 ÷ 10 = 6 reads. At 5 seconds we get 60 ÷ 5 = 12. Let r stand for reads in a minute and t for seconds between reads. For the intervals used here, r = 60 ÷ t.',
      'Với khoảng 10 giây ta có 60 ÷ 10 = 6 lượt đọc. Với 5 giây ta có 60 ÷ 5 = 12 lượt. Gọi r là số lượt đọc trong một phút, t là số giây giữa 2 lần đọc. Với các khoảng trong ví dụ, r = 60 ÷ t.'),
    h('Why does it work? Skip on a first read', 'Vì sao lại đúng? Lần đầu có thể bỏ qua'),
    p('Each complete interval ends in one read. The examples divide 60 seconds exactly, so the number of intervals equals the number of reads. For other intervals, the count can depend on where the measurement begins.',
      'Mỗi khoảng trọn vẹn kết thúc bằng một lần đọc. Các ví dụ chia hết 60 giây nên số khoảng đúng bằng số lượt đọc. Với khoảng khác, số lượt có thể phụ thuộc mốc bắt đầu đo.'),
    p('Use the Java 21 model to explore the decision. It counts reads in one minute from one browser with a fixed interval. Assume that the list is ready immediately and each call takes no time. A cancellation just after a read can wait almost a full interval. The printed bound excludes all other delays.',
      'Dùng mô hình Java 21 để thử quyết định. Mã đếm lượt đọc trong 1 phút từ một trình duyệt với khoảng cố định. Giả sử bảng lịch sẵn sàng ngay và mỗi lần gọi mất 0 giây. Huỷ ngay sau một lần đọc có thể phải chờ gần trọn khoảng đó. Giới hạn in ra chưa tính các độ trễ khác.'),
    chay('Refresh.java', `class Refresh {
    static void trial(int seconds) {
        int reads = 60 / seconds;
        int worstWait = seconds;
        System.out.println(seconds + "s: reads=" + reads
            + " maxWait=" + worstWait + "s meets=" + (worstWait <= 5));
    }

    public static void main(String[] args) {
        trial(10);
        trial(5);
        trial(2);
    }
}`, `10s: reads=6 maxWait=10s meets=false
5s: reads=12 maxWait=5s meets=true
2s: reads=30 maxWait=2s meets=true`),
    p('At 5 seconds the model just meets the target. A slow update or network delay may push the real page over it. At 2 seconds the browser reads 30 times per minute. Ask the team to measure the complete path before choosing between these settings.',
      'Ở mức 5 giây, mô hình vừa chạm mục tiêu. Bản cập nhật chậm hoặc mạng trễ có thể đẩy trang thật quá hạn. Ở mức 2 giây, trình duyệt đọc 30 lần mỗi phút. Hãy nhờ nhóm đo cả đường đi trước khi chọn giữa các mức này.'),
    thang(['Reads per minute in the model.', 'Số lượt đọc mỗi phút trong mô hình.'],['10 s',['6 reads','6 lượt'],68],['5 s',['12 reads','12 lượt'],136],['2 s',['30 reads','30 lượt'],340]),
    h('Phase two · bring in other voices', 'Giai đoạn 2 · Mời thêm người góp ý'),
    p('Step 7 brings in a wider group of stakeholders. Ask students, the desk and the people who maintain the application to suggest scenarios and vote on priorities. A student might care about a stale slot. The desk may worry more about a double booking after a lost reply.',
      'Bước 7 mời thêm những bên liên quan. Hãy nhờ sinh viên, người trực và người bảo trì ứng dụng đề xuất tình huống rồi bỏ phiếu ưu tiên. Sinh viên có thể lo lịch cũ. Quầy có thể lo hơn về đặt trùng khi mất phản hồi.'),
    p('In step 8, analyse the selected scenarios using the same approach as step 6. For a double booking, check whether the write side reserves the slot in one transaction. A verified decision that supports the goal can be recorded as a non-risk for this scenario. State the evidence and limits of that finding.',
      'Bước 8 phân tích tình huống được chọn theo cách ở bước 6. Với đặt trùng, hãy kiểm tra bên ghi có giữ khung trong một giao dịch không. Một quyết định đã kiểm chứng giúp đạt mục tiêu có thể ghi là điểm không rủi ro (non-risk) cho tình huống ấy. Hãy nêu bằng chứng và giới hạn của kết luận.'),
    p('In step 9, present the results. Show the scenarios, decisions, risks, non-risks, sensitivity points and tradeoffs. Group related risks into themes, such as missing evidence about delays. Give the team a way to check each concern rather than a single architecture score.',
      'Bước 9 trình bày kết quả. Hãy đưa ra tình huống, quyết định, rủi ro, điểm không rủi ro, điểm nhạy và điểm đánh đổi. Gom các rủi ro cùng nguyên nhân thành chủ đề, chẳng hạn thiếu bằng chứng về độ trễ. Đưa ra cách kiểm tra từng lo ngại thay vì chấm một điểm chung cho kiến trúc.'),
    h('What goes into the report?', 'Báo cáo cần ghi gì?'),
    p('Imagine that the reviewer opens the report a week later. A note saying “refresh is risky” gives no way to repeat the observation. Include the scenario and a trace. In this case the browser read at 10:00:00, the cancellation committed at 10:00:01 and the next read was at 10:00:10. A reviewer can now reproduce the delay by placing the cancellation between refreshes.',
      'Giả sử một tuần sau người chấm mở báo cáo. Ghi “tải lại có rủi ro” thì người đọc chưa biết làm lại quan sát bằng cách nào. Hãy kèm tình huống và nhật ký. Ở đây trình duyệt đọc lúc 10:00:00, việc huỷ chốt lúc 10:00:01 và lần đọc kế tiếp vào 10:00:10. Người đọc có thể tái hiện độ trễ bằng cách huỷ giữa 2 lần tải.'),
    p('For the double-booking scenario, suppose the team has run two simultaneous requests for the same slot. One succeeds and the other receives a refusal. Write down the particular condition the test covered. If the group has never tried a lost reply followed by a retry, leave that question open.',
      'Với tình huống đặt trùng, giả sử nhóm đã gửi 2 yêu cầu đồng thời cho cùng khung. Một yêu cầu thành công, yêu cầu kia bị từ chối. Hãy ghi điều kiện cụ thể mà phép thử đã bao quát. Nếu nhóm chưa thử mất phản hồi rồi gửi lại, hãy để câu hỏi ấy mở.'),
    p('Notice the difference between the two findings. The first gives the team a reason to revisit the refresh interval. The second gives the team a reason to keep the existing reservation check for the tested case. A good review explains which decisions deserve protection as well as which ones need work.',
      'Hãy để ý sự khác biệt giữa 2 phát hiện. Phát hiện đầu cho nhóm lý do xem lại khoảng tải lịch. Phát hiện sau cho nhóm lý do giữ cách kiểm tra đặt chỗ hiện tại trong trường hợp đã thử. Một buổi đánh giá tốt giải thích cả quyết định cần giữ và quyết định cần sửa.'),
    p('Finally, connect the findings to the lab goal. A stale list and a late reminder may share the same cause, a worker that checks pending tasks too rarely. If the evidence supports that link, the team can investigate the common cause before changing two separate screens.',
      'Cuối cùng, hãy nối các phát hiện với mục tiêu của lab. Lịch cũ và tin nhắc muộn có thể cùng do tiến trình kiểm tra việc chờ quá thưa. Nếu bằng chứng ủng hộ mối liên hệ ấy, nhóm có thể tìm nguyên nhân chung trước khi sửa 2 màn hình riêng.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('A team of five with one application and one database can start with a normal booking transaction. One person presents the map, two represent users, one asks for evidence and one records findings. Take one important scenario from the tree and test it on the application. The next lesson turns that into a short session.',
      'Nhóm 5 người với một ứng dụng và một cơ sở dữ liệu có thể bắt đầu bằng giao dịch đặt phòng thường. Một bạn trình bày sơ đồ, hai bạn đại diện người dùng, một bạn hỏi bằng chứng và một bạn ghi kết quả. Chọn một tình huống quan trọng từ cây rồi thử trên ứng dụng. Bài sau sẽ đưa việc ấy vào một buổi họp ngắn.'),
    loi('A missing test is an open question. Record it that way until you have evidence for a risk or a non-risk.', 'Thiếu phép thử là câu hỏi còn mở. Hãy ghi như vậy tới khi có bằng chứng để kết luận có rủi ro hay không.'),
    p('When presenting, let another member challenge the highest priority. Ask what evidence would move it lower. Write that question beside the finding so the next review can start from what the team learned.',
      'Khi trình bày, hãy để bạn khác chất vấn ưu tiên cao nhất. Hỏi bằng chứng nào sẽ khiến nhóm hạ mức ưu tiên ấy. Ghi câu hỏi cạnh phát hiện để lần đánh giá sau bắt đầu từ điều nhóm đã học được.'),
  ],
  phut: 20,
  viec: [
    ['Build a utility tree for a LabFlow equipment return. Choose two competing goals.', 'Lập cây tiện ích cho việc trả thiết bị LabFlow. Chọn 2 mục tiêu cạnh tranh.'],
    ['Write one risk and a measurement that could confirm or challenge it.', 'Ghi một rủi ro và phép đo giúp kiểm tra lại.'],
  ],
  goiY: ['Change one design choice and trace both goals.', 'Đổi một lựa chọn rồi theo dấu cả 2 mục tiêu.'],
  tuKiem: [
    [['What is a leaf?', 'Lá của cây là gì?'],['A concrete scenario with a measurable response.', 'Tình huống cụ thể có phản ứng đo được.']],
    [['Who contributes in phase two?', 'Ai góp ý ở giai đoạn 2?'],['A wider group of stakeholders adds and prioritises scenarios.', 'Nhóm bên liên quan rộng hơn bổ sung và ưu tiên tình huống.']],
  ],
  phongVan: [
    [['What does ATAM produce?', 'ATAM cho ra gì?'],['I expect evidence tied to scenarios, risks and tradeoffs.', 'Tôi cần bằng chứng gắn với tình huống, rủi ro và đánh đổi.']],
    [['What makes the interval sensitive?', 'Vì sao khoảng tải lại là điểm nhạy?'],['Changing it directly affects the stale period.', 'Đổi khoảng ấy tác động trực tiếp tới thời gian lịch còn cũ.']],
    [['When is a finding a non-risk?', 'Khi nào ghi điểm không rủi ro?'],['I need evidence that the decision supports this particular goal.', 'Tôi cần bằng chứng quyết định hỗ trợ đúng mục tiêu đang xét.']],
  ],
  tu: [
    ['ATAM',['Analyse architectural tradeoffs.', 'Phân tích đánh đổi kiến trúc.']],
    [['Utility tree','Cây tiện ích'],['Organise scenarios by quality.', 'Xếp tình huống theo đặc tính.']],
    [['Sensitivity point','Điểm nhạy'],['A decision strongly affects one quality.', 'Quyết định ảnh hưởng mạnh tới một đặc tính.']],
    [['Tradeoff point','Điểm đánh đổi'],['One decision affects competing goals.', 'Một quyết định tác động tới các mục tiêu cạnh tranh.']],
  ],
  tomTat: [
    ['Start with lab goals.', 'Bắt đầu từ mục tiêu của lab.'],
    ['Trace a measurable scenario.', 'Theo dấu tình huống đo được.'],
    ['Rank importance and difficulty.', 'Xếp mức quan trọng và độ khó.'],
    ['Invite other stakeholders.', 'Mời thêm các bên liên quan.'],
    ['Record findings with evidence.', 'Ghi phát hiện kèm bằng chứng.'],
  ],
  lien: [
    link('software-architecture','swarch-1-3-kich-ban-chat-luong','1.3 · Quality scenarios','1.3 · Kịch bản chất lượng'),
    link('software-architecture','swarch-9-4-cqrs','9.4 · Schedule','9.4 · Lịch phòng'),
  ],
});
