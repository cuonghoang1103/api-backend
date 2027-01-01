import { bai, h, p, loi, chay, link, duLieu, banDo, maTran } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The API test is green. The phone shows an empty room name for BK-2. In the group chat, the backend developer posts a response with roomName. The phone developer points to code reading room. If the team can run only one check before tomorrow’s demo, what should it verify?',
    'Bộ kiểm API báo xanh. Điện thoại lại hiện tên phòng trống ở đơn BK-2. Trong nhóm chat, bạn làm backend gửi phản hồi có trường roomName. Bạn làm điện thoại chỉ vào đoạn mã đang đọc room. Nếu chỉ kịp chạy một phép kiểm trước buổi trình bày ngày mai, nhóm nên kiểm tra gì?',
  ],
  noiDung: [
    h('Ask the reader first', 'Hỏi bên đọc trước'),
    p('The phone needs a room name to guide Linh to BETA-402. The backend test checks the response status and the presence of roomName. Each side passes its own test because the two tests describe different promises. Ask the phone developer to write down the smallest response that lets the screen work.',
      'Điện thoại cần tên phòng để chỉ Linh tới BETA-402. Bộ kiểm backend xem mã phản hồi và sự có mặt của roomName. Mỗi bên đều vượt qua phép thử riêng vì 2 phép thử mô tả 2 lời hứa khác nhau. Hãy nhờ bạn làm điện thoại ghi phản hồi nhỏ nhất mà màn hình cần để hoạt động.'),
    p('The consumer is the code that uses the response. The provider is the code that supplies it. A contract records what they agree to exchange. For BK-2 the phone asks for a successful response with room set to BETA-402. For an unknown booking it needs a clear missing result so it can stop showing the old card.',
      'Bên dùng (consumer) là mã sử dụng phản hồi. Bên cung cấp (provider) là mã trả phản hồi. Hợp đồng (contract) ghi lại điều hai bên thống nhất trao đổi. Với BK-2, điện thoại cần phản hồi thành công có room là BETA-402. Với đơn không tồn tại, nó cần kết quả báo thiếu rõ ràng để ngừng hiện thẻ cũ.'),
    duLieu(['The field the phone reads changes between the two versions.', 'Trường điện thoại cần đọc khác nhau giữa 2 bản.'],
      'BK-2', [['Field','Trường'],['Value','Giá trị']],
      [['Phone expects','Điện thoại cần'],[['room','BETA-402']]],
      [['Provider sends','Máy chủ trả'],[['roomName','BETA-402']]],
      [['After the fix','Sau khi sửa'],[['room','BETA-402']]]),
    p('The field is essential. The time is optional for this particular screen. If the provider adds a time field, the consumer can ignore it. If the provider drops room, the caller loses the one value it needs. Keep the contract focused on what the caller actually reads.',
      'Trường phòng là bắt buộc. Giờ bắt đầu chỉ là thông tin thêm với màn hình này. Nếu bên cung cấp thêm giờ, bên dùng có thể bỏ qua. Nếu bên cung cấp bỏ room, bên gọi mất đúng giá trị mình cần. Hãy giữ hợp đồng tập trung vào những gì bên gọi thực sự đọc.'),
    h('Who writes the test?', 'Ai viết phép thử?'),
    p('In consumer-driven contract testing, the caller writes expectations as examples of requests and responses. The caller first checks that its code can use those examples. The provider later runs the interactions against its own implementation. A mismatch points to one promise both developers can discuss.',
      'Trong kiểm thử hợp đồng do bên dùng dẫn dắt (consumer-driven contract testing), bên gọi viết kỳ vọng thành ví dụ yêu cầu và phản hồi. Trước hết, bên gọi kiểm tra mã của mình dùng được các ví dụ ấy. Sau đó bên cung cấp chạy lại từng tương tác trên bản của mình. Khi có chênh lệch, hai bạn biết chính xác lời hứa nào cần bàn lại.'),
    banDo(['The contract travels from the phone team to the provider team.', 'Hợp đồng đi từ nhóm điện thoại sang nhóm cung cấp.'],
      [['Consumer test','Phép thử bên dùng'],[['Phone','Điện thoại'],['Examples','Ví dụ']]],
      [['Contract file','Tệp hợp đồng'],['BK-2 · room']],
      [['Provider check','Kiểm tra bên cung cấp'],[['Replay','Chạy lại'],['Compare','Đối chiếu']]]),
    p('Compare this with an end-to-end test, which drives the complete system through the phone. That test is valuable for checking a student’s journey, but a broken login or an unavailable database can prevent it from reaching the room field. A focused contract check can catch the rename before a full deployment.',
      'So với phép thử đầu cuối (end-to-end test), tức là chạy qua toàn hệ thống từ điện thoại, phép kiểm hợp đồng có phạm vi hẹp hơn. Bài thử đầu cuối rất hữu ích khi kiểm tra hành trình của sinh viên, nhưng lỗi đăng nhập hoặc cơ sở dữ liệu ngừng chạy có thể khiến nó chưa tới được trường phòng. Phép kiểm hợp đồng có thể phát hiện việc đổi tên trước khi triển khai cả hệ thống.'),
    p('Keep a small number of full journeys. A provider can return the right fields for a test booking and still display the wrong student’s booking in production. The team needs separate tests for access rules, real data and the way the screen behaves when the network fails.',
      'Hãy giữ một số hành trình đầy đủ. Bên cung cấp có thể trả đúng trường cho đơn mẫu nhưng khi chạy thật lại hiện nhầm đơn của sinh viên khác. Nhóm cần phép thử riêng cho quyền truy cập, dữ liệu thật và cách màn hình xử lý khi mất mạng.'),
    h('Build a tiny contract checker', 'Tự viết bộ kiểm hợp đồng tí hon'),
    p('In the Java 21 file, the list named contract belongs to the phone team. It contains one example for a known booking and one for a missing booking. The provider returns two variants of the known response. Predict which interactions pass before the fix and which pass afterwards.',
      'Trong tệp Java 21, danh sách contract thuộc về nhóm điện thoại. Nó chứa một ví dụ cho đơn đã có và một ví dụ cho đơn không tồn tại. Bên cung cấp trả 2 cách biểu diễn của đơn đã có. Bạn hãy đoán tương tác nào đạt trước khi sửa và tương tác nào đạt sau đó.'),
    chay('Contract.java', `import java.util.*;

class Contract {
    record Expectation(String path, int status, Map<String, String> fields) {}
    record Response(int status, Map<String, String> fields) {}

    static Response provider(String path, boolean fixed) {
        if (!path.equals("/bookings/BK-2")) return new Response(404, Map.of());
        String key = fixed ? "room" : "roomName";
        return new Response(200, Map.of(key, "BETA-402", "start", "11:00"));
    }

    static String verify(Expectation expected, boolean fixed) {
        var actual = provider(expected.path(), fixed);
        if (actual.status() != expected.status()) return "wrong status";
        for (var entry : expected.fields().entrySet()) {
            if (!Objects.equals(entry.getValue(), actual.fields().get(entry.getKey()))) {
                return "mismatch: " + entry.getKey();
            }
        }
        return "pass";
    }

    public static void main(String[] args) {
        var contract = List.of(
            new Expectation("/bookings/BK-2", 200, Map.of("room", "BETA-402")),
            new Expectation("/bookings/BK-9", 404, Map.of())
        );
        for (boolean fixed : new boolean[]{false, true}) {
            for (var interaction : contract) {
                System.out.println(interaction.path() + " " + verify(interaction, fixed));
            }
        }
    }
}`, `/bookings/BK-2 mismatch: room
/bookings/BK-9 pass
/bookings/BK-2 pass
/bookings/BK-9 pass`),
    p('The first run finds a missing room field even though the status is correct. The missing booking passes both times. Once the provider restores room, the known booking passes too. The checker compares only the fields listed in the expectation. Notice that start is present in the response but absent from the contract.',
      'Lượt đầu phát hiện thiếu trường room dù mã phản hồi đúng. Đơn không tồn tại đạt cả 2 lượt. Khi bên cung cấp khôi phục room, đơn đã có cũng đạt. Bộ kiểm chỉ so các trường được liệt kê trong kỳ vọng. Bạn có thể thấy start có trong phản hồi nhưng không nằm trong hợp đồng.'),
    p('The file uses a local method instead of a web server. It models the idea of checking a promise, with no HTTP connection or Pact library. In the real project, the consumer should exercise its actual response reader. Otherwise a handwritten example can drift away from what the phone really uses.',
      'Tệp này dùng hàm cục bộ thay cho máy chủ web. Nó minh hoạ cách kiểm tra lời hứa, chưa có kết nối HTTP hay thư viện Pact. Trong đồ án, bên dùng nên chạy chính đoạn mã đọc phản hồi. Nếu chỉ viết ví dụ bằng tay, ví dụ ấy có thể dần lệch với cách điện thoại thực sự đọc.'),
    h('Do we have to agree on one exact value?', 'Có cần thống nhất một giá trị chính xác không?'),
    p('Imagine a second client that shows a timetable. It needs start and room. It does not care whether the room is BETA-402 or another room, as long as the name is present. The phone test uses a particular value because the test setup creates BK-2 in BETA-402. Ask which parts express a general rule and which describe the example.',
      'Giả sử có thêm trang thời khoá biểu cần start và room. Trang ấy chỉ cần tên phòng có mặt, dù là BETA-402 hay phòng khác. Bộ kiểm điện thoại dùng giá trị cụ thể vì dữ liệu mẫu tạo BK-2 ở BETA-402. Hãy hỏi phần nào thể hiện quy tắc chung và phần nào chỉ mô tả ví dụ.'),
    p('If the contract requires every optional field, the provider team will have to ask permission for harmless changes. If it checks only the status, it misses the original failure. One useful question for each field is what the user would see if that field disappeared.',
      'Nếu hợp đồng đòi mọi trường tuỳ chọn, bên cung cấp sẽ phải xin ý kiến cả khi có thay đổi vô hại. Nếu chỉ kiểm tra mã phản hồi, bộ kiểm bỏ qua lỗi lúc đầu. Với từng trường, hãy hỏi người dùng sẽ thấy gì nếu trường ấy biến mất.'),
    maTran(['Two consumers can need different fields from the same response.', 'Hai bên dùng có thể cần trường khác nhau từ cùng phản hồi.'],
      ['room','start'],
      [['Phone','Điện thoại'],['Timetable','Lịch học']],
      [[['Required','Bắt buộc'],['Ignored','Bỏ qua']],[['Required','Bắt buộc'],['Required','Bắt buộc']]], [[0,0],[1,0],[1,1]]),
    h('Where does Pact fit?', 'Pact tham gia ở đâu?'),
    p('With Pact, the consumer writes expectations and generates a contract file. The provider verifies each interaction. The test setup must make the named booking available when the interaction asks for it. Keep the example data separate from live student records.',
      'Với Pact, bên dùng viết kỳ vọng rồi sinh tệp hợp đồng. Bên cung cấp kiểm tra lại từng tương tác. Dữ liệu thử phải có đúng đơn được nêu khi tương tác yêu cầu. Hãy tách dữ liệu ví dụ khỏi hồ sơ sinh viên thật.'),
    p('Pact-JVM 4.7 supports the V4 specification and requires JDK 17 or later. For Spring 7 and Spring Boot 4 there is a separate provider package, au.com.dius.pact.provider:spring7. With JUnit 5, the provider uses a test template and a context provider. The fragment below is a Pact illustration, not run in this lesson.',
      'Pact-JVM nhánh 4.7 hỗ trợ đặc tả V4 và cần JDK 17 trở lên. Spring 7 và Spring Boot 4 có gói riêng cho bên cung cấp là au.com.dius.pact.provider:spring7. Với JUnit 5, bên cung cấp dùng mẫu kiểm thử và bộ cung cấp ngữ cảnh. Đoạn Pact dưới đây chỉ minh hoạ, chưa chạy trong bài này.'),
    ...['<pre><code class="language-java">@TestTemplate\n@ExtendWith(PactVerificationInvocationContextProvider.class)\nvoid verify(PactVerificationContext context) {\n    context.verifyInteraction();\n}</code></pre>'].map(s => [s, s]),
    p('A contract broker stores contracts and verification results for the teams. Pact Broker offers can-i-deploy to ask whether a version can be deployed given the recorded results. Check that the results refer to the versions you intend to use. A green check for yesterday’s provider does not settle today’s change.',
      'Kho hợp đồng (contract broker) lưu hợp đồng và kết quả kiểm cho các nhóm. Pact Broker có lệnh can-i-deploy để hỏi trước khi triển khai dựa trên kết quả đã ghi. Hãy kiểm tra kết quả có đúng phiên bản định dùng không. Dấu xanh của bản cung cấp hôm qua chưa trả lời được cho lần sửa hôm nay.'),
    h('Which version can we release?', 'Phiên bản nào có thể phát hành?'),
    p('The phone team wants to switch from room to roomName. The provider team has already changed its response. The web team has not yet started. Ask each team for the contract of the version its users actually have. The latest code in the repository may be ahead of the phone in Linh’s hand.',
      'Nhóm điện thoại muốn chuyển từ room sang roomName. Nhóm cung cấp đã sửa phản hồi. Nhóm web còn chưa bắt đầu. Hãy xin hợp đồng của phiên bản mà người dùng mỗi bên đang dùng. Mã mới nhất trong kho có thể đi trước ứng dụng trên điện thoại của Linh.'),
    p('One option is to keep both names for a short time. The provider can verify both contracts and return the same value under both names. Then each client can move at its own pace. Before dropping the old name, check which active clients still need it and how the team will handle a phone that has not updated.',
      'Một phương án là giữ cả 2 tên trong thời gian ngắn. Bên cung cấp có thể kiểm cả 2 hợp đồng và trả cùng giá trị dưới cả 2 tên. Khi ấy mỗi bên dùng có thể chuyển theo nhịp riêng. Trước khi bỏ tên cũ, hãy xem phiên bản nào đang dùng vẫn cần nó và nhóm sẽ xử lý điện thoại chưa cập nhật thế nào.'),
    p('Now suppose a new contract expects the provider to return roomName but the phone still reads room. A provider check could pass while the phone fails. That is why the first part of the test matters. Give the example response to the code that builds the card. Check that the visible label contains BETA-402.',
      'Giả sử hợp đồng mới đòi bên cung cấp trả roomName nhưng điện thoại vẫn đọc room. Phép kiểm bên cung cấp có thể đạt trong khi điện thoại lỗi. Đó là lý do cần bước đầu tiên ở bên dùng. Hãy đưa phản hồi mẫu cho chính đoạn mã tạo thẻ. Kiểm tra nhãn người dùng thấy có BETA-402.'),
    p('A second mistake is to rely on whichever data happens to be in the provider database. If someone deletes BK-2, a test for a missing field might fail with a missing booking instead. Set up a known starting state for every example. For the missing case, make sure BK-9 is absent before running the request.',
      'Một lỗi khác là dựa vào dữ liệu tình cờ có trong cơ sở dữ liệu bên cung cấp. Nếu ai đó xoá BK-2, phép thử tìm trường bị thiếu có thể báo thiếu cả đơn. Hãy chuẩn bị trạng thái ban đầu đã biết cho từng ví dụ. Với trường hợp không tìm thấy, hãy bảo đảm BK-9 chưa có trước khi gửi yêu cầu.'),
    p('During review, show the team a failed interaction. Ask the consumer developer to explain the effect on the screen and the provider developer to explain the reason for the change. If both agree to update the contract, make the new expectation explicit and run the two checks again.',
      'Khi xem lại, hãy cho nhóm thấy một tương tác thất bại. Nhờ bạn làm giao diện giải thích ảnh hưởng lên màn hình và bạn làm máy chủ giải thích lý do sửa. Nếu 2 bên thống nhất cập nhật hợp đồng, hãy ghi rõ kỳ vọng mới rồi chạy lại phép kiểm ở cả 2 phía.'),
    p('For the demo, ask a teammate to remove the room field deliberately. The check should fail with a useful message. Restore the field and repeat the same interaction. A failure you can reproduce is more persuasive than a screenshot full of green ticks.',
      'Trong buổi trình bày, hãy nhờ một bạn cố ý bỏ trường room. Phép kiểm cần báo lỗi đủ rõ để tìm được chỗ sai. Khôi phục trường rồi chạy lại cùng tương tác. Một lỗi có thể làm lại giúp người chấm hiểu giá trị của bộ kiểm hơn ảnh chụp đầy dấu xanh.'),
    loi('A provider test that generates its own expectations can repeat the same mistake as the provider. Let the consumer supply the example.',
      'Nếu bên cung cấp tự sinh kỳ vọng, phép thử có thể lặp lại lỗi của chính bên ấy. Hãy để bên dùng đưa ví dụ.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('For five people sharing one application and database, keep the booking transaction and add a small check at the interface. Have two people describe phone and web needs, one prepare examples, one run the provider check and one verify the real screen. Add a broker when exchanging files and matching versions becomes a recurring problem.',
      'Với nhóm 5 người dùng một ứng dụng và một cơ sở dữ liệu, hãy giữ giao dịch đặt phòng rồi thêm phép kiểm nhỏ ở giao diện. Hai bạn mô tả nhu cầu điện thoại và web, một bạn chuẩn bị ví dụ, một bạn chạy bộ kiểm bên cung cấp và một bạn kiểm tra màn hình thật. Cân nhắc kho hợp đồng khi việc trao đổi tệp và ghép phiên bản trở thành vấn đề lặp lại.'),
  ],
  phut: 20,
  viec: [
    ['Write two expectations for a LabFlow equipment search. Choose a required field and a missing case.', 'Viết 2 kỳ vọng cho tra cứu thiết bị LabFlow. Chọn trường bắt buộc và trường hợp không tìm thấy.'],
    ['Modify Contract.java to replay those cases and try a field rename.', 'Sửa Contract.java để chạy lại các trường hợp rồi thử đổi tên một trường.'],
  ],
  goiY: ['Ask what the consumer reads before deciding what to compare.', 'Hỏi bên dùng đọc gì trước khi chọn trường cần so.'],
  tuKiem: [
    [['Who writes the expectation?', 'Ai viết kỳ vọng?'],['The consumer describes the interaction it needs.', 'Bên dùng mô tả tương tác mình cần.']],
    [['Why can a new field pass?', 'Vì sao thêm trường vẫn có thể đạt?'],['The consumer may ignore it.', 'Bên dùng có thể bỏ qua trường ấy.']],
  ],
  phongVan: [
    [['Would you remove full journey tests?', 'Bạn có bỏ kiểm thử hành trình đầy đủ không?'],['I would keep key journeys and add focused checks for interface changes.', 'Tôi giữ hành trình chính rồi thêm phép kiểm cho thay đổi giao diện.']],
    [['Why use a broker?', 'Vì sao dùng kho hợp đồng?'],['It helps me find the contract and verification for each version.', 'Tôi có thể tìm hợp đồng và kết quả kiểm của từng phiên bản.']],
    [['What if a consumer still needs room?', 'Nếu bên dùng vẫn cần room thì sao?'],['I would keep it available until that consumer migrates.', 'Tôi giữ trường ấy tới khi bên dùng chuyển xong.']],
  ],
  tu: [
    [['Consumer','Bên dùng'],['Reads the response.', 'Đọc phản hồi.']],
    [['Provider','Bên cung cấp'],['Returns the response.', 'Trả phản hồi.']],
    [['Contract','Hợp đồng'],['Expected interactions.', 'Các tương tác đã thống nhất.']],
  ],
  tomTat: [
    ['Start with the caller’s needs.', 'Bắt đầu từ nhu cầu bên gọi.'],
    ['Record concrete examples.', 'Ghi ví dụ cụ thể.'],
    ['Replay them against the provider.', 'Chạy lại ở bên cung cấp.'],
    ['Keep essential journeys.', 'Giữ các hành trình chính.'],
    ['Check versions before deployment.', 'Kiểm tra phiên bản trước khi triển khai.'],
  ],
  lien: [
    link('testing','tst-5-4-hop-dong','Testing 5.4 · Contract testing','Testing 5.4 · Kiểm thử hợp đồng'),
    link('api-design','api-7-1-kiem-hop-dong','API Design · Contract checks','API Design · Kiểm tra hợp đồng'),
  ],
});
