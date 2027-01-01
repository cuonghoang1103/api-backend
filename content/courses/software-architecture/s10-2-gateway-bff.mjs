import { bai, h, p, loi, chay, link, lan, banDo, maTran } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The reviewer points at the LabFlow diagram. “Why does the gateway decide whether Linh can borrow LASER-07?” A rule changed yesterday. The mobile app now refuses 3 bookings that the web page accepts. Where would you put that rule so both screens agree?',
    'Người chấm chỉ vào sơ đồ LabFlow. “Vì sao cổng vào quyết định Linh có được mượn LASER-07 không?” Hôm qua lab đổi quy định. Hôm nay ứng dụng điện thoại từ chối 3 đơn mà trang web vẫn nhận. Bạn đặt quy tắc ấy ở đâu để cả 2 màn hình trả lời giống nhau?',
  ],
  noiDung: [
    h('Follow one request', 'Theo dấu một yêu cầu'),
    p('Linh wants to borrow the laser cutter. She has a valid account and a room reservation. The lab also requires a safety certificate. Ask three people to explain who checks the account, who decides whether the certificate is enough and who chooses what appears on the phone. These are three different decisions.',
      'Linh muốn mượn máy cắt laser. Bạn ấy có tài khoản hợp lệ và đã đặt phòng. Lab còn yêu cầu chứng chỉ an toàn. Hãy nhờ 3 bạn trong nhóm giải thích ai kiểm tra tài khoản, ai quyết định chứng chỉ đã đủ điều kiện chưa và ai chọn thông tin hiện trên điện thoại. Ba câu hỏi ấy dẫn tới 3 quyết định khác nhau.'),
    banDo(['Requests cross the public boundary before reaching the booking rule.', 'Yêu cầu qua ranh giới bên ngoài rồi mới tới quy tắc đặt máy.'],
      [['Clients','Thiết bị người dùng'],['Web',['Phone','Điện thoại']]],
      [['Public entry','Cổng vào'],['API gateway']],
      [['Screen data','Dữ liệu màn hình'],['Web BFF',['Mobile BFF','BFF di động']]],
      [['Lab rules','Quy định của lab'],[['Booking','Đặt máy'],['Safety','An toàn']]]),
    p('An API gateway is the shared entrance to the application. It can check who is calling, apply a request limit and send the request to the right place. A valid account can still belong to someone whose certificate expired. The booking service owns that decision because it knows the lab rules.',
      'Cổng API (API gateway) là lối vào chung của ứng dụng. Cổng có thể kiểm tra người gọi, giới hạn số yêu cầu và chuyển yêu cầu đúng nơi. Người có tài khoản hợp lệ vẫn có thể có chứng chỉ hết hạn. Dịch vụ đặt máy chịu trách nhiệm quyết định vì nó biết quy định của lab.'),
    p('Suppose the desk adds a second entry for staff. If the rule lives only in the mobile gateway, the staff entry can bypass it by accident. Put the rule where every booking is accepted. The gateway can still reject a request from an unknown caller before it reaches that point.',
      'Giả sử quầy mở thêm lối vào cho nhân viên. Nếu quy tắc chỉ nằm ở cổng điện thoại, lối của nhân viên có thể vô tình bỏ qua bước kiểm tra. Hãy đặt quy tắc ở nơi tiếp nhận mọi đơn mượn. Cổng vẫn có thể từ chối người gọi chưa xác định trước khi yêu cầu tới đó.'),
    h('What should the phone show?', 'Điện thoại nên hiện gì?'),
    p('On the web, Linh sees a calendar and a list of equipment. On the phone, she needs the room, the time and one next action. A backend for frontend (BFF) is a server component shaped around the needs of a particular interface. It can collect the booking and reminder status and return a small card for the phone.',
      'Trên web, Linh thấy lịch và danh sách thiết bị. Trên điện thoại, bạn ấy cần phòng, giờ và một thao tác tiếp theo. Phần máy chủ dành riêng cho giao diện (backend for frontend, BFF) phục vụ nhu cầu của một loại màn hình. Nó có thể gom thông tin đặt phòng và trạng thái nhắc lịch thành một thẻ nhỏ cho điện thoại.'),
    p('The same booking can appear on both screens with different amounts of detail. If the booking service refuses the loan, both screens must give that answer. The phone can offer a link to renew the certificate. The web page can show the full reason and a list of other machines.',
      'Cùng một đơn có thể hiện trên cả 2 màn hình với mức chi tiết khác nhau. Nếu dịch vụ đặt máy từ chối, cả hai đều phải đưa ra kết quả ấy. Điện thoại có thể hiện đường dẫn gia hạn chứng chỉ. Trang web có thể hiện lý do đầy đủ và danh sách máy khác.'),
    maTran(['The decision is shared. The presentation depends on the screen.', 'Hai bên dùng chung quyết định. Cách trình bày tuỳ màn hình.'],
      [['Web','Web'],['Phone','Điện thoại']],
      [['Approved','Đã duyệt'],['Refused','Từ chối']],
      [[['Calendar','Lịch phòng'],['Room card','Thẻ phòng']],[['Reason','Lý do'],['Renew link','Gia hạn']]]),
    p('Do you need a separate BFF for every screen? Imagine that both clients use the same fields and change together. One endpoint in the current application may already do the job. A separate component starts to earn its place when the clients need substantially different data or change at different speeds.',
      'Có cần tách BFF cho từng màn hình không? Giả sử cả 2 bên đều dùng cùng trường và cùng thay đổi. Một đường gọi trong ứng dụng hiện tại có thể đã đủ. Thành phần riêng bắt đầu đáng cân nhắc khi hai giao diện cần dữ liệu rất khác nhau hoặc thay đổi theo nhịp khác nhau.'),
    h('When the reminder service is down', 'Khi bên nhắc lịch ngừng hoạt động'),
    p('The booking is already saved. The phone asks for a card. The BFF gets the room but the reminder service stops responding. Which field can you still display? Which field should say that the result is unknown? A blank reminder field could make Linh think the team forgot to send it.',
      'Đơn đã lưu. Điện thoại xin thẻ thông tin. BFF lấy được phòng nhưng bên nhắc lịch ngừng trả lời. Trường nào bạn vẫn hiện được? Trường nào cần ghi chưa rõ kết quả? Một ô nhắc lịch để trống có thể khiến Linh tưởng nhóm quên gửi tin.'),
    lan(['The BFF keeps the room information when the reminder reply is lost.', 'BFF vẫn giữ được thông tin phòng khi mất phản hồi nhắc lịch.'],
      ['BFF',['Booking','Đặt phòng'],['Reminder','Nhắc lịch']],
      ['09:00:00',0,1,['Read BK-2','Đọc BK-2']],
      ['09:00:01',1,0,'BETA-402'],
      ['09:00:02',0,2,['Check status','Hỏi trạng thái']],
      ['09:00:03',2,0,['Reply','Phản hồi'],'lost'],
      ['09:00:04',0,0,['Unknown','Chưa rõ']]),
    p('Run this Java 21 example. The saved booking stands for the result returned by the booking service. The boolean stands for the result of contacting the reminder service. Compare the two cards and check that the ID remains the same.',
      'Chạy ví dụ Java 21. Đơn đã lưu tượng trưng cho kết quả bên đặt phòng trả về. Biến đúng sai cho biết có liên lạc được với bên nhắc lịch hay không. Hãy so 2 thẻ và kiểm tra mã đơn vẫn giữ nguyên.'),
    chay('Page.java', `class Page {
    record Booking(String id, String room) {}
    record Card(String room, String reminder) {}

    static Card forPhone(Booking booking, boolean reminderOnline) {
        String reminder = reminderOnline ? "sent" : "unknown";
        return new Card(booking.room(), reminder);
    }

    public static void main(String[] args) {
        var saved = new Booking("BK-2", "BETA-402");
        for (boolean online : new boolean[]{true, false}) {
            System.out.println(forPhone(saved, online));
        }
        System.out.println("booking=" + saved.id());
    }
}`, `Card[room=BETA-402, reminder=sent]
Card[room=BETA-402, reminder=unknown]
booking=BK-2`),
    p('The example assumes that an available reminder service confirms the message was sent. A real implementation must read its actual answer. An online service can still report a pending reminder. If the booking itself cannot be read, the BFF has no basis for showing a confirmed room.',
      'Ví dụ giả định khi liên lạc được thì bên nhắc lịch xác nhận đã gửi tin. Khi làm thật, bạn phải đọc câu trả lời cụ thể. Dịch vụ đang chạy vẫn có thể báo tin còn chờ. Nếu không đọc được chính đơn đặt phòng, BFF chưa có căn cứ để hiện phòng đã xác nhận.'),
    h('What happens inside the system?', 'Bên trong hệ thống thì sao?'),
    p('The booking service calls the safety service. The equipment service calls it too. If many services need the same rules for encrypted connections, traffic routing and call tracing, a service mesh can apply those rules to service-to-service traffic. Think of it as a shared way to manage the connections between services.',
      'Bên đặt máy gọi bên an toàn. Bên thiết bị cũng gọi bên an toàn. Nếu nhiều dịch vụ cần cùng quy tắc về mã hoá kết nối, chuyển hướng và theo dõi cuộc gọi, mạng lưới dịch vụ (service mesh) có thể áp dụng các quy tắc ấy cho liên lạc nội bộ. Bạn có thể hình dung đây là cách quản lý chung các kết nối giữa dịch vụ.'),
    p('A mesh can tell you that the request reached the safety service and took too long. It cannot tell you whether Linh’s certificate qualifies her to use a particular machine. It also cannot decide whether a second request should create another booking. The application still needs rules for retries and duplicate requests.',
      'Mesh có thể cho bạn biết yêu cầu đã tới bên an toàn và mất quá nhiều thời gian. Muốn biết chứng chỉ của Linh có đủ để dùng máy cụ thể hay không, bạn vẫn cần quy định của lab. Việc gửi lại yêu cầu có tạo thêm đơn hay không cũng cần quy tắc trong ứng dụng.'),
    p('Picture a team with one Spring Boot application. The booking code calls a safety method in the same process. There is no network hop there for a mesh to manage. Adding a separate system would give the team more configuration to understand and another place to investigate when something breaks.',
      'Hãy hình dung nhóm chỉ có một ứng dụng Spring Boot. Mã đặt phòng gọi hàm kiểm tra an toàn trong cùng tiến trình. Giữa hai phần ấy chẳng có cuộc gọi mạng nào để mesh quản lý. Thêm một hệ thống riêng khiến nhóm phải hiểu thêm cấu hình và có thêm nơi cần kiểm tra khi gặp lỗi.'),
    h('An argument at the whiteboard', 'Một cuộc tranh luận bên bảng'),
    p('A teammate proposes a single rule at the gateway. “If the certificate is missing, return an error immediately. That saves a call.” Ask what happens when a student books an ordinary projector. The certificate is required only for some equipment. Now the gateway would need to know the equipment type and the rules for each type.',
      'Một bạn đề xuất đặt quy tắc ở cổng. “Thiếu chứng chỉ thì báo lỗi ngay. Như vậy đỡ một lần gọi.” Hãy hỏi bạn ấy chuyện gì xảy ra khi sinh viên đặt máy chiếu thông thường. Chỉ vài loại thiết bị cần chứng chỉ. Vậy cổng sẽ phải biết loại thiết bị và quy định riêng của từng loại.'),
    p('Another teammate suggests moving that decision into the phone BFF. Draw the route used by the web page next to the phone route. The web request does not pass through the phone BFF. If the team copies the rule into the web BFF as well, the next change must reach both copies before any student tries to book.',
      'Bạn khác đề nghị chuyển quyết định ấy sang BFF điện thoại. Hãy vẽ đường đi của yêu cầu web ngay cạnh đường đi từ điện thoại. Yêu cầu web không qua BFF điện thoại. Nếu nhóm chép quy tắc sang cả BFF web, lần sửa tiếp theo phải tới cả 2 bản trước khi có sinh viên nào bấm đặt.'),
    p('The group can settle the argument with a small test. Give the same student the same machine, time and certificate on each client. Record the decision and the reason. Then repeat with a projector. The results for a given machine should agree across clients even if the cards look different.',
      'Nhóm có thể phân xử bằng một phép thử nhỏ. Cho cùng một sinh viên đặt cùng máy, cùng giờ và dùng cùng chứng chỉ trên mỗi giao diện. Ghi lại quyết định và lý do. Sau đó làm lại với máy chiếu. Với từng máy, kết quả trên các giao diện phải khớp dù hai thẻ thông tin trông khác nhau.'),
    p('What if the booking service changes the rule while the phone is still showing an older screen? Let the phone send the request with the selected machine and time. The booking service checks the current rule at submission. Even if the phone offered the wrong button, the lab can refuse the request and explain why.',
      'Nếu bên đặt máy đổi quy định trong lúc điện thoại vẫn hiện màn hình cũ thì sao? Hãy để điện thoại gửi mã máy và giờ đã chọn. Bên đặt máy kiểm tra quy định hiện tại lúc nhận yêu cầu. Ngay cả khi điện thoại hiện nút chưa phù hợp, lab vẫn có thể từ chối yêu cầu và giải thích lý do.'),
    p('That leaves a useful job for the BFF. It can translate a refusal into a short message that fits on the screen, while preserving the reason returned by the service. If a new reason appears, the team needs a safe way to show it without accidentally telling the student that the loan went through.',
      'BFF vẫn có việc hữu ích để làm. Nó có thể chuyển lời từ chối thành thông báo ngắn vừa màn hình mà vẫn giữ đúng lý do dịch vụ trả về. Khi có lý do mới, nhóm cần cách hiển thị phù hợp để sinh viên không hiểu nhầm rằng đơn đã được duyệt.'),
    p('Review the diagram once more. Which arrows cross the boundary of the application? Which arrows are just method calls? These questions help the team decide whether it needs a separate gateway or simply a shared entry point in the existing code.',
      'Hãy xem lại sơ đồ. Mũi tên nào đi qua ranh giới ứng dụng? Mũi tên nào chỉ là lời gọi hàm? Hai câu hỏi ấy giúp nhóm quyết định có cần một cổng riêng hay chỉ cần lối vào chung trong mã hiện tại.'),
    loi('Putting the certificate rule in the BFF creates two places to update when web and mobile diverge. Ask the booking service for a decision and adapt only the presentation.',
      'Đặt quy tắc chứng chỉ trong BFF khiến nhóm phải sửa ở 2 nơi khi web và điện thoại tách nhau. Hãy lấy quyết định từ bên đặt máy rồi điều chỉnh cách hiển thị.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('Ask two teammates to draw the web and phone responses. A third writes the booking rule. A fourth checks the two entry points. The fifth turns the reminder service off during a test. With one application and one database, keep the rule in a single transaction and use a small response adapter. The team can skip a mesh.',
      'Nhờ 2 bạn vẽ phản hồi cho web và điện thoại. Bạn thứ ba viết quy tắc đặt máy. Bạn thứ tư kiểm tra 2 lối vào. Bạn thứ năm tắt bên nhắc lịch khi thử. Với một ứng dụng và một cơ sở dữ liệu, nhóm có thể kiểm tra quy tắc trong cùng giao dịch đặt máy rồi dùng một đoạn chuyển đổi phản hồi nhỏ. Nhóm chưa cần mesh.'),
    p('Keep the diagram next to the booking rule. When someone proposes a new service, ask which client needs it, which decision it owns and who will notice when it fails. If the team can answer with a method in the current application, try that method first.',
      'Hãy đặt sơ đồ cạnh quy tắc đặt máy. Khi có người đề xuất thêm dịch vụ, hãy hỏi giao diện nào cần nó, nó quyết định việc gì và ai sẽ biết khi nó lỗi. Nếu nhóm có thể trả lời bằng một hàm trong ứng dụng hiện tại, hãy thử cách đó trước.'),
    p('For the demo, choose a student who can borrow a projector but cannot borrow a laser cutter. Record the result for both devices on both screens. Keep the four results next to the diagram so the reviewer can follow the decision from the account check to the final message.',
      'Để trình bày, hãy chọn một sinh viên được mượn máy chiếu nhưng chưa được mượn máy cắt laser. Ghi kết quả cho từng thiết bị trên cả 2 màn hình. Đặt 4 kết quả cạnh sơ đồ để người chấm lần theo quyết định từ bước kiểm tra tài khoản tới thông báo cuối.'),
  ],
  phut: 15,
  viec: [
    ['Sketch web and phone responses for a LabFlow camera loan.', 'Phác thảo phản hồi web và điện thoại cho một lượt mượn máy ảnh trên LabFlow.'],
    ['Mark the owner of each rule and test an unavailable equipment service.', 'Đánh dấu bên chịu trách nhiệm từng quy tắc và thử khi dịch vụ thiết bị ngừng chạy.'],
  ],
  goiY: ['Ask which answer must be identical on both screens.', 'Hỏi câu trả lời nào phải giống nhau trên cả 2 màn hình.'],
  tuKiem: [
    [['Who owns the certificate rule?', 'Bên nào giữ quy tắc chứng chỉ?'],['The booking service owns the lending decision.', 'Bên đặt máy chịu trách nhiệm quyết định cho mượn.']],
    [['Can a BFF show different fields?', 'BFF có thể hiện các trường khác nhau không?'],['Yes, the fields can follow the needs of each screen.', 'Được, các trường có thể theo nhu cầu từng màn hình.']],
  ],
  phongVan: [
    [['When would you add a BFF?', 'Khi nào bạn thêm BFF?'],['I would look for repeated work adapting different clients.', 'Tôi xem các giao diện có thường xuyên cần cách gom dữ liệu khác nhau không.']],
    [['What belongs at the gateway?', 'Việc nào thuộc về cổng vào?'],['I would put shared entry checks and routing there.', 'Tôi đặt kiểm tra đầu vào chung và chuyển yêu cầu ở đó.']],
    [['Why skip a mesh?', 'Vì sao nhóm có thể bỏ qua mesh?'],['Our modules call each other inside one process.', 'Các mô đun của nhóm gọi nhau trong cùng tiến trình.']],
  ],
  tu: [
    ['Gateway',['Shared entrance.', 'Lối vào chung.']],
    ['BFF',['Server component for a client.', 'Phần máy chủ cho một giao diện.']],
    ['Service mesh',['Manages service connections.', 'Quản lý kết nối giữa dịch vụ.']],
  ],
  tomTat: [
    ['Keep the lending rule in one place.', 'Giữ quy tắc cho mượn ở một nơi.'],
    ['Route requests at the entrance.', 'Chuyển yêu cầu ở cổng vào.'],
    ['Adapt data for each screen.', 'Chỉnh dữ liệu theo màn hình.'],
    ['Show unknown results clearly.', 'Ghi rõ kết quả chưa biết.'],
    ['Assess internal calls before adding a mesh.', 'Xem cách gọi nội bộ trước khi thêm mesh.'],
  ],
  lien: [
    link('api-gateway','api-gateway-4-4-bff-gop','API Gateway 4.4 · BFF','API Gateway 4.4 · BFF'),
    link('software-architecture','swarch-10-1-dong-bo-bat-dong-bo','10.1 · Waiting for results','10.1 · Chờ kết quả'),
  ],
});
