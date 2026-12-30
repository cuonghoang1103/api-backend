import { lesson, ticket } from './_bai.mjs';
const previewTalk = [
  'Với dữ liệu ASCII tôi chỉ cần cắt theo độ dài. Khi yêu cầu đổi sang byte UTF-8, tôi giữ hai biến. Một biến là vị trí đọc trong Java, biến kia là ngân sách còn lại. Tôi đọc nguyên một điểm mã rồi tính chi phí. Nếu vừa, tôi trừ chi phí và tiến đúng số đơn vị UTF-16. Nếu thiếu, tôi dừng ngay vì phải giữ tiền tố liên tục. Tôi sẽ thử chữ A theo sau bằng biểu tượng bốn byte, với hai giới hạn sát nhau. Cách này duyệt một lần, dùng bộ nhớ phụ cố định ngoài chuỗi trả về.~For ASCII I can take a substring bounded by the length. With a UTF-8 byte limit I track two quantities. One is the Java string offset and the other is the remaining budget. I read a full code point first and calculate its cost. If it fits, I subtract that cost and advance by the correct number of UTF-16 units. Otherwise I stop because the prefix must be contiguous. I would test A followed by a four-byte symbol with two adjacent limits. This takes one pass and constant auxiliary space apart from the returned string.',
  'Vì sao không bỏ qua ký tự quá lớn? Vì kết quả phải là tiền tố.~Why not skip oversized characters? The output must be a prefix.',
  'Dấu kết hợp thì sao? Có thể tách cụm hiển thị. Đề chỉ bảo vệ điểm mã.~What about combining marks? A visual cluster can split. Only code points are protected.',
  'Dữ liệu lỗi? Từ chối cặp UTF-16 thiếu trước khi tính kích thước.~Malformed input? Reject incomplete UTF-16 pairs before sizing.',
];
import { moduleOf, q } from './_chung.mjs';

import { quick } from './_mau.mjs';
export default moduleOf(import.meta.url, '2.2 Bên trong String', 'Unicode · String', [
  q('Ba cách đếm~Three counts',
    'Bộ nhập liệu đếm độ dài tên hiển thị và dung lượng khi gửi qua mạng.~An import tool counts display name length and encoded size.',
    'String s = "A🌿";\nSystem.out.println(s.length()+" "+s.codePointCount(0,s.length())+" "+s.getBytes(StandardCharsets.UTF_8).length);',
    ['2 2 5','3 3 6','3 2 3'],
    'A chiếm một đơn vị UTF-16. Biểu tượng cần hai đơn vị.~A takes one UTF-16 unit. The symbol takes two. / Có hai điểm mã Unicode. UTF-8 dùng một byte cho A và bốn byte cho biểu tượng.~There are two Unicode code points. UTF-8 uses one byte for A and four for the symbol.',
    'length không đếm byte, cũng không đếm ký tự nhìn thấy.~length counts neither bytes nor visible characters.',
    'Đếm cụm ký tự hiển thị phù hợp hơn cho giao diện nhưng cần quy tắc phân đoạn.~Grapheme clusters better fit display limits but require segmentation rules.',
    {sample:"String s=\"é\"; System.out.println(s.length()+\" \"+s.getBytes(StandardCharsets.UTF_8).length);"}),
  q('Nhãn ghép~Joined labels',
    'Bộ định tuyến ghép nhãn từ hằng và biến. Dự đoán ba phép so tham chiếu.~A router joins labels from constants and variables. Predict three reference comparisons.',
    'final String a = "go";\nString b = "go";\nString label = "go-now";\nSystem.out.println((label==a+"-now")+" "+(label==b+"-now")+" "+(label==(b+"-now").intern()));',
    ['true true true','false false true','true false false'],
    'a là hằng lúc biên dịch, b là biến thường.~a is a compile-time constant, b an ordinary variable. / Nối hằng dùng chuỗi trong kho chung. Nối khi chạy tạo chuỗi mới. intern trả bản chuẩn.~Constant concatenation uses the pooled string. Runtime concatenation creates a new string. intern returns the canonical one.',
    'Giá trị b không đổi vẫn chưa làm b thành hằng lúc biên dịch.~An unchanged b still is not a compile-time constant.',
    'So equals cho nội dung, tránh phụ thuộc kho chuỗi.~Use equals for content without relying on the string pool.',
    {sample:"String s=\"go\"; System.out.println(s.equals(new String(\"go\")));"}),
  quick("Kích thước tin nhắn~Message size",
    "Máy gửi ghi độ dài tin vào đầu gói. Khi có chữ ngoài ASCII, máy nhận đọc thiếu dữ liệu.~A sender prefixes messages with their size. The receiver truncates non-ASCII text.",
    "Bạn nhập một dòng văn bản Unicode. Hãy trả số byte cần để mã hóa dòng đó bằng UTF-8. Main in số đó.~Read one Unicode line. Return the encoded UTF-8 byte count. Main prints it.",
    ["éa","🌿","abc","Đà"],
    "Packet",
    "tính độ dài gói~sizes packets",
    "        System.out.println(Packet.size(in.nextLine()));",
    "import java.nio.charset.StandardCharsets;\n\nfinal class Packet {\n    static int size(String text) {\n        //>> return text.length();\n        byte[] bytes = text.getBytes(StandardCharsets.UTF_8);\n        int length = bytes.length;\n        return length;\n        //<<\n    }\n}",
    ["bytes.length","text.length()"],
    "é cần hai byte, a cần một byte.~é takes two bytes and a takes one.",
    ["Tách số ký tự khỏi số byte.~Distinguish character count from bytes.","Chọn bảng mã bên nhận sử dụng.~Use the receiver’s encoding.","Đọc độ dài mảng sau khi mã hóa.~Read the encoded array length.","bytes có ba ô, length nhận 3.~bytes has three elements, so length becomes 3."],
    "text.length đếm hai đơn vị UTF-16 ở ca đầu.~text.length counts two UTF-16 units in the first case.",
    "Dùng CharsetEncoder nếu cần ghi thẳng vào bộ đệm.~Choose CharsetEncoder to write directly into a buffer.",
    "Đầu vào là Unicode hợp lệ.~Input is valid Unicode.", {kind:'c',probe:'output'}),
  lesson("f",
    18,
    "Nhãn của hàng xuất~Export labels",
    "Phiếu yêu cầu thêm chế độ rút gọn tên khi xuất. Khi bạn hỏi về đơn vị độ dài, chủ sản phẩm xác nhận rằng mỗi điểm mã Unicode tính một vị trí. Dấu … cũng chiếm một vị trí. Nếu giới hạn 0 trả rỗng. Chế độ FULL giữ nguyên. Dòng đầu là FULL hoặc SHORT n (0–50). Các dòng sau là nhãn, mỗi nhãn in trong ngoặc vuông.~Add compact labels to exports. What does the limit count? The owner specifies Unicode code points, including the … suffix. Zero means empty. FULL preserves the original. Line one is FULL or SHORT n (0–50). Print each subsequent label in brackets.",
    ["SHORT 3\nA🌿BC\nx","FULL\nabc\n🌿🌿","SHORT 1\n🌿a\na","SHORT 0\nabc\n"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String mode = in.nextLine();
        while (in.hasNextLine()) {
            Label label = new Label(in.nextLine());
            String value = label.full();
            if (mode.startsWith("SHORT ")) {
                value = label.shortened(Integer.parseInt(mode.substring(6)));
            }
            System.out.println("[" + value + "]");
        }
    }
}`,
"Label.java":`record Label(String text) {
    String full() {
        return text;
    }

    String shortened(int limit) {
        //>> return full();
        if (limit == 0) return "";
        if (text.codePointCount(0, text.length()) <= limit) return text;
        int end = text.offsetByCodePoints(0, limit - 1);
        return text.substring(0, end) + "…";
        //<<
    }
}`
},
    ["Label.java","text.offsetByCodePoints(0, limit - 1)","limit - 1"],
    ["Tìm đường xuất cũ trong Main. FULL phải giữ cả khoảng trắng và dòng rỗng. Chỉ áp giới hạn khi có yêu cầu SHORT.~Trace the old export route in Main. FULL must preserve spaces and empty lines. Apply a limit only for SHORT.","Đếm điểm mã trên toàn nhãn. Nếu vừa khít, trả nguyên văn. Nếu dài hơn, dành một vị trí cho dấu lược. Với giới hạn 0 cần xử lý trước khi tính điểm cắt.~Count code points across the label. Return it unchanged when it fits. Otherwise reserve one position for the ellipsis. Handle zero before computing a cut.","Chuyển số điểm mã cần giữ thành chỉ số UTF-16. Java dùng hai đơn vị UTF-16 cho 🌿. Cắt ở vị trí sau cả hai đơn vị để giữ nguyên ký hiệu.~Convert the desired code point count into a UTF-16 index. Java uses two UTF-16 units for 🌿. Cut after both to preserve the symbol."],
    "Dùng limit trừ một làm chỉ số trực tiếp sẽ cắt đôi 🌿 ở ca đầu. Ký hiệu bị hỏng khi ghi ra UTF-8.~Using limit minus one as an index splits 🌿 in the first case. UTF-8 output then corrupts the symbol.",
    "Nếu giới hạn theo ký tự người đọc nhìn thấy, cần phân đoạn cụm chữ. Tốn thêm công nhưng giữ được dấu kết hợp với chữ gốc.~For a visual limit, segment grapheme clusters instead. This costs more but keeps combining marks attached.",
    ticket(['Thêm chế độ SHORT.~Added SHORT mode.','Giữ nguyên FULL.~Preserved FULL.','Tính dấu lược vào giới hạn.~Counted the ellipsis in the limit.','Kiểm tra nhãn có biểu tượng và giới hạn 0.~Checked symbols and a zero limit.'])),
  lesson("b",
    20,
    "Dấu chấm trong mẫu thư~Dots in a mail template",
    "Người dùng báo cả lô thư dừng khi nhập mã phòng A$2. Dòng đầu là mẫu có {room.id} và {slot}. Mỗi dòng sau là mã phòng và giờ cách nhau dấu cách. Thay mọi chỗ bằng văn bản nguyên dạng. Mỗi thư in số thứ tự và nội dung. Mã phòng và giờ không chứa ngoặc nhọn.~A reminder batch stops when a user enters room code A$2. The first line is a template with {room.id} and {slot}. Each following line contains a room code and a time separated by a space. Replace every occurrence literally. Print each sequence number and message. Neither field contains braces.",
    ["{room.id} at {slot}\nA$2 08:00","{room.id} {slot}\nA.2 noon","{roomXid} {room.id} {room.id}\nA 9","{slot} {room.id}\nA\\B 5"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        Template template = new Template(input.nextLine());
        Batch batch = new Batch(template);
        while (input.hasNext()) {
            String room = input.next();
            String slot = input.next();
            batch.send(new Booking(room, slot));
        }
    }
}`,
"Booking.java":`record Booking(String room, String slot) {
    String roomLabel() {
        return room;
    }

    String timeLabel() {
        return slot;
    }
}`,
"Batch.java":`final class Batch {
    private final Template template;
    private int sent;

    Batch(Template template) {
        this.template = template;
    }

    void send(Booking booking) {
        String message = template.render(booking);
        int number = nextNumber();
        deliver(number, message);
    }

    private int nextNumber() {
        sent++;
        return sent;
    }

    private void deliver(int number, String message) {
        System.out.println(number + " " + message);
    }
}`,
"Template.java":`final class Template {
    private static final String ROOM = "{room.id}";
    private static final String SLOT = "{slot}";
    private final String source;

    Template(String source) {
        this.source = source;
    }

    String render(Booking booking) {
        String text = fill(source, ROOM, booking.roomLabel());
        return fill(text, SLOT, booking.timeLabel());
    }

    private String fill(String source, String key, String value) {
        //>> return source.replaceAll(key, value);
        return source.replace(key, value);
        //<<
    }
}`
},
    ["Template.java","source.replace(key, value)","source.replaceAll(java.util.regex.Pattern.quote(key), value)"],
    ["Theo Main tới Batch. Mỗi thư có một Booking mới. Dữ liệu đúng trước khi render, nên khoanh vùng lỗi trong cách thay hai trường.~Follow Main into Batch. Each message gets a new Booking. The data is intact before rendering, so narrow the search to the two replacements.","Đọc ngoại lệ từ dưới lên tới lớp của mình. replaceAll hiểu mẫu là biểu thức chính quy. Ngoặc nhọn có nghĩa đặc biệt, dấu chấm cũng có thể khớp ký tự khác.~Read the trace up to the application frame. replaceAll interprets its pattern as a regular expression. Braces have special meaning and dots may match other characters.","Kiểm cả dữ liệu thay thế. Dấu $ có thể được hiểu là số nhóm. Dùng replace cho cả hai phía để dữ liệu người dùng không bị diễn giải thêm.~Check the replacement too. A dollar sign may identify a capture group. Use replace to treat both arguments literally."],
    "Chỉ bảo vệ mẫu bằng Pattern.quote vẫn lỗi ở ca A$2. Bản sửa đó còn diễn giải dấu gạch chéo ngược trong ca ẩn.~Quoting only the pattern still fails on A$2. It also interprets the backslash in the hidden case.",
    "Khi cần mẫu linh hoạt, dùng Matcher.quoteReplacement cùng mẫu đã bảo vệ. Cách này hợp với trường tùy chọn nhưng dài hơn cho hai chuỗi cố định.~For flexible patterns use Matcher.quoteReplacement with a quoted pattern. That supports optional fields but adds complexity for fixed tokens.",
    {probe:'trace'}),
  lesson("g",
    35,
    "Bản xem trước của tin nhắn~Message preview",
    "Phỏng vấn. Bước một lấy tối đa n ký tự đầu của một tin ASCII. Bước hai hỗ trợ Unicode và giới hạn n byte UTF-8. Không tạo bản mã hóa toàn tin. Bạn nhập giới hạn n từ 0 đến 100 ở dòng đầu. Dòng thứ hai chứa văn bản Unicode hợp lệ. Main in tiền tố dài nhất vừa giới hạn trong ngoặc vuông.~Interview. First take up to n characters from an ASCII message. Then support Unicode under an n-byte UTF-8 budget without encoding the whole message. Read n from 0 to 100 and a valid text line. Main prints the longest fitting prefix in brackets.",
    ["4\nA🌿B","5\nA🌿B","2\néx","0\nx","3\nあb"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int limit = Integer.parseInt(in.nextLine());
        System.out.println("[" + Preview.prefix(in.nextLine(), limit) + "]");
    }
}`,
"Preview.java":`final class Preview {
    static String prefix(String text, int remaining) {
        //>> return text.substring(0, Math.min(remaining, text.length()));
        int end = 0;
        while (end < text.length()) {
            int cp = text.codePointAt(end);
            int size = cp < 128 ? 1 : cp < 2048 ? 2 : cp < 65536 ? 3 : 4;
            if (size > remaining) break;
            remaining -= size;
            end += Character.charCount(cp);
        }
        return text.substring(0, end);
        //<<
    }
}`
},
    ["Preview.java","size > remaining","size >= remaining"],
    ["Với ASCII, lấy số nhỏ hơn giữa n và độ dài.~For ASCII every character costs a byte. Take the smaller of n and the length. Revisit that assumption when accented letters arrive.","Đọc từng điểm mã Unicode. So với các mốc 128, 2048 và 65536 để tính số byte. Chỉ tiến nếu còn đủ chỗ.~Read a full Unicode code point. Use thresholds 128, 2048 and 65536 to calculate the byte cost. Advance only when it fits.","Dùng charCount để tiến đúng số đơn vị UTF-16.~Keep remaining bytes separate from the string offset. charCount supplies the UTF-16 width to advance. The final cut always falls on a code point boundary."],
    "Dừng khi bằng giới hạn sẽ bỏ mất 🌿 ở ca thứ hai. Một byte cho A và bốn byte cho biểu tượng vừa khít.~Stopping on equality loses 🌿 in the second case. One byte for A and four for the symbol fit exactly.",
    "CharsetEncoder ghi vào bộ đệm có giới hạn. Chọn khi cần gửi luôn byte ra mạng và có thể quản lý trạng thái bộ mã hóa.~CharsetEncoder writes to a bounded buffer. Choose it when sending bytes directly and managing encoder state is practical.",
    {extra:previewTalk})
]);
