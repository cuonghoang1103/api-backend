import { bai, h, p, loi, chay, link, duLieu, lan, banDo, maTran } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The build passes. A reviewer opens Booking.java and finds an import from lab.web. Yesterday’s design review said the domain must work without a browser. The team has 4 more changes waiting for review. What could run automatically and point to the exact violation?',
    'Bản dựng chạy qua. Người xem mã mở Booking.java lại thấy một dòng import từ lab.web. Hôm qua nhóm đã thống nhất phần nghiệp vụ phải chạy được khi không có trình duyệt. Còn 4 bản sửa đang chờ duyệt. Phép kiểm nào có thể tự chạy và chỉ đúng chỗ vi phạm?',
  ],
  noiDung: [
    h('Turn a promise into a check', 'Biến lời hứa thành phép kiểm'),
    p('The team kept booking rules inside lab.domain. A teammate adds a method that accepts a web form directly. It works today. Next week, a student using the mobile app needs the same rule with a different input. The team now has to manufacture a web form to call a rule that only needs a room and time.',
      'Nhóm đặt quy tắc đặt phòng trong lab.domain. Một bạn thêm hàm nhận thẳng biểu mẫu web. Hôm nay hàm chạy được. Tuần sau, sinh viên dùng điện thoại cần cùng quy tắc với đầu vào khác. Giờ nhóm phải tạo một biểu mẫu web chỉ để gọi quy tắc vốn cần phòng và giờ.'),
    banDo(['The web layer can call the domain. The domain owns the rule.', 'Lớp web có thể gọi nghiệp vụ. Phần nghiệp vụ giữ quy tắc.'],
      [['Input adapters','Nơi nhận dữ liệu'],['lab.web','lab.mobile']],
      [['Application','Ứng dụng'],[['Book a slot','Đặt khung giờ']]],
      [['Domain','Nghiệp vụ'],['lab.domain']]),
    p('A fitness function checks whether an architectural characteristic still holds. The idea appears in the work of Ford, Parsons and Kua on evolutionary architecture. The team can change the structure in small steps while repeatedly checking the qualities it wants to preserve.',
      'Hàm kiểm đặc tính (fitness function) kiểm tra xem đặc tính kiến trúc còn được giữ hay không. Ý tưởng này xuất hiện trong công trình của Ford, Parsons và Kua về kiến trúc tiến hoá (evolutionary architecture). Nhóm có thể thay đổi cấu trúc từng bước nhỏ và kiểm tra lại những đặc tính muốn giữ sau mỗi lần sửa.'),
    p('Start with a sentence that can be checked. “Keep the code clean” leaves every reviewer to interpret the rule. “No class in lab.domain may import a type from lab.web” gives the team a precise condition. Choose who owns the rule and what the developer should do when it fails.',
      'Hãy bắt đầu bằng một câu kiểm được. “Giữ mã sạch” để mỗi người duyệt tự hiểu theo cách riêng. “Lớp trong lab.domain không được import kiểu từ lab.web” cho nhóm điều kiện cụ thể. Hãy chọn người quản lý quy tắc và việc lập trình viên cần làm khi phép kiểm báo lỗi.'),
    maTran(['The rule concerns the direction of the dependency.', 'Quy tắc xét chiều phụ thuộc.'],
      ['lab.web','lab.domain'],
      [['From web','Từ web'],['From domain','Từ nghiệp vụ']],
      [[['Local','Nội bộ'],['Allowed','Được phép']],[['Blocked','Cấm'],['Local','Nội bộ']]], [[0,1]]),
    h('What exactly can the checker see?', 'Bộ kiểm nhìn thấy gì?'),
    p('A Java package groups related classes. A source file can declare a package and import names from other packages. A simple text search finds imports in comments and misses alternative formatting. For the exercise, ask the Java compiler to parse the source into a structure that separates package declarations from imports.',
      'Gói Java (package) gom các lớp liên quan. Một tệp mã nguồn có thể khai báo gói và nhập tên từ gói khác. Tìm chữ đơn thuần có thể bắt cả import trong chú thích và bỏ sót cách xuống dòng khác. Trong bài này, hãy nhờ trình biên dịch Java phân tích mã nguồn thành cấu trúc tách riêng khai báo gói và các câu import.'),
    p('The checker treats lab.domain and its subpackages as one group. It looks for lab.web followed by a dot so that lab.webshop is not accidentally treated as part of lab.web. A static import and a wildcard import can also reveal a dependency. Check the qualified name rather than the last word.',
      'Bộ kiểm coi lab.domain và các gói con là một nhóm. Nó tìm lab.web kèm dấu chấm phía sau để tránh coi nhầm lab.webshop là phần của lab.web. Lệnh import tĩnh và lệnh nhập cả nhóm bằng dấu sao cũng có thể cho thấy phụ thuộc. Hãy kiểm tra tên đầy đủ thay vì chỉ nhìn từ cuối.'),
    duLieu(['The import changes while the rule stays the same.', 'Dòng import thay đổi, quy tắc vẫn giữ nguyên.'],
      'Booking.java', ['package','import'],
      [['Before','Trước sửa'],[['lab.domain','lab.web.Form']]],
      [['After','Sau sửa'],[['lab.domain','lab.domain.Room']]]),
    p('Run the Java 21 file with a full JDK. It feeds two short sources to the parser. The checker only reads the syntax tree. The classes do not have to be compiled or loaded. Before running it, predict which source should cause the diagnostic.',
      'Chạy tệp Java 21 với bộ JDK đầy đủ. Chương trình đưa 2 đoạn mã ngắn cho bộ phân tích. Bộ kiểm chỉ đọc cây cú pháp. Các lớp chưa cần biên dịch hay nạp vào chương trình. Trước khi chạy, hãy đoán đoạn nào sẽ làm xuất hiện thông báo lỗi.'),
    chay('Boundary.java', `import java.net.URI;
import java.util.List;
import javax.tools.*;
import com.sun.source.util.JavacTask;

class Boundary {
    static boolean inPackage(String name, String base) {
        return name.equals(base) || name.startsWith(base + ".");
    }

    static boolean check(String source) throws Exception {
        var file = new SimpleJavaFileObject(
                URI.create("string:///Booking.java"), JavaFileObject.Kind.SOURCE) {
            public CharSequence getCharContent(boolean ignore) {
                return source;
            }
        };
        var compiler = ToolProvider.getSystemJavaCompiler();
        var task = (JavacTask) compiler.getTask(null, null, null,
            List.of("-proc:none"), null, List.of(file));
        for (var unit : task.parse()) {
            String owner = unit.getPackageName().toString();
            if (!inPackage(owner, "lab.domain")) continue;
            for (var item : unit.getImports()) {
                String name = item.getQualifiedIdentifier().toString();
                if (inPackage(name, "lab.web")) {
                    System.out.println(owner + " -> " + name);
                    return false;
                }
            }
        }
        return true;
    }

    public static void main(String[] args) throws Exception {
        String source = "package lab.domain; import lab.web.Form; class Booking {}";
        System.out.println("before=" + check(source));
        String fixed = "package lab.domain; import lab.domain.Room; class Booking {}";
        System.out.println("after=" + check(fixed));
    }
}`, `lab.domain -> lab.web.Form
before=false
after=true`),
    p('The first line identifies the source package and the imported type. The next lines show that the corrected source passes. A passing result here means only that the example has no forbidden import. It does not prove the source compiles or that every dependency respects the rule.',
      'Dòng đầu chỉ gói nguồn và kiểu được nhập. Hai dòng sau cho thấy đoạn đã sửa vượt qua phép kiểm. Kết quả đạt ở đây chỉ cho biết ví dụ không có import bị cấm. Muốn biết mã biên dịch được hay mọi phụ thuộc đều đúng quy tắc, nhóm cần kiểm tra thêm.'),
    h('How could the check miss a violation?', 'Bộ kiểm có thể bỏ sót gì?'),
    p('A developer can write lab.web.Form directly in a method signature without an import. The example will miss it. It can also flag an unused import that the compiler would not need. Decide whether the team wants a rule about source imports or a rule about compiled dependencies. Document that choice.',
      'Lập trình viên có thể viết thẳng lab.web.Form trong khai báo hàm mà không cần import. Ví dụ sẽ bỏ sót trường hợp ấy. Nó cũng có thể báo một import thừa mà trình biên dịch chẳng cần. Nhóm hãy quyết định muốn kiểm câu import trong mã nguồn hay phụ thuộc trong mã đã biên dịch. Ghi lại lựa chọn ấy.'),
    p('Lesson 5.4 explored ArchUnit. In a real project, a rule over compiled classes can inspect dependencies beyond imports. Here is a Spring project illustration using ArchUnit, not run in this lesson. It expresses the rule the team would evaluate against its domain classes.',
      'Bài 5.4 đã tìm hiểu ArchUnit. Trong đồ án thật, quy tắc trên lớp đã biên dịch có thể kiểm tra phụ thuộc ngoài các câu import. Dưới đây là minh hoạ ArchUnit cho dự án Spring, chưa chạy trong bài này. Đoạn này diễn tả quy tắc nhóm muốn kiểm trên các lớp nghiệp vụ.'),
    ...['<pre><code class="language-java">noClasses().that().resideInAPackage("lab.domain..")\n    .should().dependOnClassesThat()\n    .resideInAPackage("lab.web..");</code></pre>'].map(s=>[s,s]),
    p('If the team needs a check for the whole repository, feed it the production files from the selected packages. Make a failing rule fail the verification job. The teaching program prints both results in a single run so you can see the difference. A project check should also report the file and return a failing status.',
      'Nếu nhóm cần kiểm cả kho mã, hãy đưa vào các tệp chạy thật thuộc gói đã chọn. Khi quy tắc bị vi phạm, công việc kiểm tra phải báo thất bại. Chương trình mẫu in cả 2 kết quả trong một lượt để bạn thấy khác biệt. Phép kiểm trong đồ án nên báo thêm tên tệp và trả trạng thái lỗi.'),
    h('What else deserves a check?', 'Còn đặc tính nào đáng kiểm tra?'),
    p('The group promised that a room cancellation would appear within 5 seconds. A performance check can record the time between a saved cancellation and a visible free slot on a controlled sample. Keep the same input and environment. If results vary, investigate the variation before treating one slow run as a design regression.',
      'Nhóm đã hứa việc huỷ phòng sẽ hiện trong 5 giây. Phép kiểm hiệu năng có thể ghi thời gian từ lúc lưu huỷ tới lúc thấy khung trống trên dữ liệu thử cố định. Hãy giữ cùng đầu vào và môi trường. Nếu kết quả dao động, hãy tìm nguyên nhân trước khi coi một lượt chậm là dấu hiệu kiến trúc xuống cấp.'),
    p('For an access rule, try reading another group’s private booking as an ordinary student. The check should verify both the refusal and the absence of private information in the response. An automated check can catch a regression in the cases it covers. The team still needs to consider other paths.',
      'Với quy tắc truy cập, hãy dùng tài khoản sinh viên thường thử đọc đơn riêng của nhóm khác. Bộ kiểm cần xác nhận yêu cầu bị từ chối và phản hồi không chứa thông tin riêng. Phép kiểm tự động có thể phát hiện lỗi quay lại trong các trường hợp đã thử. Nhóm vẫn phải xem xét các đường khác.'),
    h('Try to break the check', 'Thử làm bộ kiểm báo sai'),
    p('Start with a file in lab.domain.booking. Import lab.web.Form and predict the result. Then change the owner to lab.web and the imported type to lab.domain.Booking. The second file expresses the allowed direction. A rule that rejects both files would prevent the web layer from using the booking code at all.',
      'Hãy bắt đầu với tệp thuộc lab.domain.booking. Thêm import lab.web.Form rồi đoán kết quả. Sau đó đổi gói chứa tệp thành lab.web và kiểu được nhập thành lab.domain.Booking. Tệp thứ hai biểu diễn chiều được phép. Nếu quy tắc từ chối cả 2 tệp, lớp web sẽ không dùng được mã đặt phòng.'),
    p('Next, try an import from lab.webshop. If the check uses a simple prefix, it may reject the import by mistake. Try putting the example import in a comment as well. The parser should ignore it. These examples test the checker rather than the booking rules.',
      'Tiếp theo, thử import từ lab.webshop. Nếu chỉ so phần đầu tên, bộ kiểm có thể từ chối nhầm. Hãy thử đặt câu import mẫu trong chú thích. Bộ phân tích phải bỏ qua nó. Những ví dụ này dùng để kiểm chính bộ kiểm, còn quy tắc đặt phòng cần phép thử riêng.'),
    p('Imagine the team renames lab.domain to lab.booking.rules. The old check now passes because there are no files in the old package. Ask the verification job to report how many files it inspected. If the package was expected to contain booking code but the count is 0, investigate the scope of the check.',
      'Giả sử nhóm đổi tên lab.domain thành lab.booking.rules. Bộ kiểm cũ giờ báo đạt vì gói cũ chẳng còn tệp nào. Hãy yêu cầu công việc kiểm tra báo số tệp đã xem. Nếu lẽ ra gói chứa mã đặt phòng mà số tệp lại là 0, hãy kiểm tra phạm vi của bộ kiểm.'),
    h('What if the rule blocks useful work?', 'Nếu quy tắc cản việc cần làm thì sao?'),
    p('Suppose a reviewer finds a genuine reason for passing information from the phone into the booking rule. The rule needs to know the requested time zone. The domain can accept that information as a value. The web layer can extract it from the form and pass it on without passing the form itself.',
      'Giả sử người duyệt thấy có lý do chính đáng để đưa thông tin từ điện thoại vào quy tắc đặt phòng. Quy tắc cần biết múi giờ người dùng chọn. Phần nghiệp vụ có thể nhận múi giờ dưới dạng một giá trị. Lớp web lấy giá trị từ biểu mẫu rồi chuyển vào mà không cần đưa cả biểu mẫu theo.'),
    p('If an existing dependency cannot be removed immediately, record the specific exception and its owner. Block new violations and revisit the exception after the next change. Avoid a blanket exemption for the entire package. That would let the next developer add new dependencies without a review.',
      'Nếu chưa thể bỏ ngay một phụ thuộc cũ, hãy ghi ngoại lệ cụ thể và người phụ trách. Chặn vi phạm mới rồi xem lại ngoại lệ sau lần sửa tiếp theo. Tránh miễn kiểm cho cả gói vì người sửa sau có thể thêm phụ thuộc mới mà chẳng ai xem xét.'),
    p('Finally, compare the effort of maintaining the check with the cost of a missed error. A small rule that runs on every change can be valuable for the team. A slow check that needs a full deployment might be better scheduled separately, with a clear owner for the result.',
      'Cuối cùng, hãy so công duy trì bộ kiểm với cái giá của lỗi bị bỏ sót. Một quy tắc nhỏ chạy mỗi khi sửa mã có thể rất hữu ích cho nhóm. Với phép kiểm chậm cần triển khai toàn hệ thống, nhóm có thể xếp lịch riêng và giao người theo dõi kết quả.'),
    loi('A rule that fails every day and is ignored protects very little. Check that it catches a deliberate violation and that the team has a clear way to fix it.',
      'Một quy tắc báo lỗi mỗi ngày rồi bị bỏ qua sẽ bảo vệ được rất ít. Hãy kiểm tra nó bắt được lỗi cố ý tạo ra và nhóm biết cách sửa.'),
    lan(['The job stops before a reviewer has to find the import by hand.', 'Bộ kiểm báo lỗi import trước khi người duyệt phải tự tìm.'],
      [['Developer','Người sửa'],'CI',['Review','Duyệt mã']],
      ['10:00:00',0,1,['Submit change','Gửi bản sửa']],
      ['10:00:01',1,1,['Bad import','Sai import']],
      ['10:00:02',1,0,['Report file','Báo tên tệp']],
      ['10:05:00',0,1,['Fix import','Sửa import']],
      ['10:05:01',1,2,['Check passed','Đã đạt']]),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('With one application and one database, keep a normal transaction for booking. Choose one boundary that matters to the five-person team. One member defines the rule, two provide examples, one writes the check and one connects it to continuous integration (CI), the automated process that runs checks when code changes.',
      'Với một ứng dụng và một cơ sở dữ liệu, hãy giữ giao dịch đặt phòng thông thường. Chọn một ranh giới quan trọng với nhóm 5 người. Một bạn định nghĩa quy tắc, hai bạn đưa ví dụ, một bạn viết phép kiểm và một bạn nối vào tích hợp liên tục (continuous integration, CI), quy trình tự chạy kiểm tra khi mã thay đổi.'),
    p('Ask the team to change the booking form after the check passes. If the change stays in lab.web, the domain rule should still pass. If a new dependency crosses the boundary, the check should point to it before the review. That is a small example of architecture evolving with feedback.',
      'Hãy nhờ nhóm đổi biểu mẫu đặt phòng sau khi phép kiểm đạt. Nếu thay đổi chỉ ở lab.web, quy tắc nghiệp vụ vẫn phải đạt. Nếu phụ thuộc mới vượt ranh giới, phép kiểm nên chỉ ra trước lúc duyệt. Đó là một ví dụ nhỏ về kiến trúc tiến hoá nhờ phản hồi.'),
    p('Keep the check close to the decision it protects. Link the rule to the design note that explains why the domain must work without a browser. If the team changes that decision later, it can update the note and the check together. Then a new teammate can tell whether a failure calls for a code fix or a design discussion.',
      'Hãy đặt phép kiểm cạnh quyết định cần bảo vệ. Gắn quy tắc với ghi chú giải thích vì sao phần nghiệp vụ phải chạy được khi không có trình duyệt. Nếu nhóm đổi quyết định, hãy cập nhật cả ghi chú và bộ kiểm. Nhờ vậy bạn mới vào nhóm biết khi nào cần sửa mã và khi nào cần bàn lại thiết kế.'),
  ],
  phut: 20,
  viec: [
    ['Choose a LabFlow package boundary and write two sample files that should pass and fail.', 'Chọn ranh giới gói LabFlow rồi viết 2 tệp mẫu, một tệp đạt và một tệp lỗi.'],
    ['Adapt Boundary.java and describe a case that it cannot detect.', 'Sửa Boundary.java rồi mô tả tình huống bộ kiểm bỏ sót.'],
  ],
  goiY: ['Try a reference with no import statement.', 'Thử tham chiếu kiểu mà không dùng import.'],
  tuKiem: [
    [['Does the example compile the files?', 'Ví dụ có biên dịch các tệp không?'],['It parses the source and inspects the imports.', 'Nó phân tích mã nguồn và xem các câu import.']],
    [['What should CI do on failure?', 'CI cần làm gì khi quy tắc lỗi?'],['Report the violation and fail the verification job.', 'Báo chỗ vi phạm và đánh dấu công việc kiểm thất bại.']],
  ],
  phongVan: [
    [['How would you choose a fitness function?', 'Bạn chọn hàm kiểm đặc tính nào?'],['I start from a decision that could easily regress.', 'Tôi bắt đầu từ quyết định dễ bị phá vỡ.']],
    [['What does an import check miss?', 'Phép kiểm import bỏ sót gì?'],['It can miss a fully qualified name in a declaration.', 'Nó có thể bỏ sót tên đầy đủ trong khai báo.']],
    [['How would you test the check itself?', 'Bạn thử chính bộ kiểm thế nào?'],['I use one valid file and one deliberate violation.', 'Tôi dùng một tệp hợp lệ và một tệp cố ý vi phạm.']],
  ],
  tu: [
    [['Fitness function','Hàm kiểm đặc tính'],['Tests an architectural property.', 'Kiểm tra đặc tính kiến trúc.']],
    [['Package','Gói'],['A group of related Java types.', 'Nhóm kiểu Java liên quan.']],
    ['CI',['Runs checks on changes.', 'Chạy kiểm tra khi mã thay đổi.']],
  ],
  tomTat: [
    ['Choose a specific rule.', 'Chọn quy tắc cụ thể.'],
    ['Check the direction of dependencies.', 'Kiểm tra chiều phụ thuộc.'],
    ['Know what the check can see.', 'Biết phạm vi bộ kiểm.'],
    ['Run it on changes.', 'Chạy khi mã thay đổi.'],
    ['Keep a failing example.', 'Giữ ví dụ vi phạm.'],
  ],
  lien: [
    link('software-architecture','swarch-5-4-archunit','5.4 · ArchUnit','5.4 · ArchUnit'),
    link('software-architecture','swarch-11-2-atam-rut-gon','11.2 · Review notes','11.2 · Biên bản đánh giá'),
  ],
});
