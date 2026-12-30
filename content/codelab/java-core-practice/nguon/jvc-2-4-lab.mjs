import { lesson } from './_bai.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const source = fs.readFileSync(fileURLToPath(new URL('./jvc-2-3-hop-dong-doi-tuong.mjs', import.meta.url)), 'utf8');
const key = source.split('"MoneyKey.java":'+String.fromCharCode(96))[1].split(String.fromCharCode(96))[0];
import { moduleOf } from './_chung.mjs';

export default moduleOf(import.meta.url, '2.4 Lab · Khóa và giá trị', 'Immutable keys', [

  lesson("lab",
    85,
    "Bảng báo giá theo nguồn~Quotes by source",
    "Xây công cụ nhập báo giá. Bước 1 dùng lại MoneyKey từ 2.3. Bạn nhập mỗi lệnh trên một dòng. Lệnh KEY nhận mã tiền và giá để kiểm tra cách chuẩn hóa. Bước 2 hoàn thiện Book. ADD mã giá nguồn lưu nguồn duy nhất theo thứ tự đến cho mỗi khóa. FIND mã giá in các nguồn hoặc MISS. Bước 3 làm Report. LIST in từng khóa theo thứ tự tự nhiên cùng danh sách nguồn hoặc EMPTY. Mỗi lệnh một dòng, tối đa 100 lệnh. Mã và nguồn là các từ ASCII, giá là số thập phân thường. Chạy từng bước bằng Main với các lệnh tương ứng.~Build a quote import tool. Step 1 reuse MoneyKey from 2.3. Enter KEY code amount to check normalization. Step 2 complete Book. ADD code amount source stores distinct sources in arrival order per key. FIND code amount prints sources or MISS. Step 3 implement Report. LIST prints each key in natural order with its sources or EMPTY. One command per line, up to 100. Codes and sources are ASCII words, prices plain decimals. Run each stage with its corresponding commands.",
    ["KEY usd 1.20\nADD usd 1.2 b\nADD USD 1.20 a\nFIND usd 1.2\nLIST","LIST\nFIND x 0\nKEY x 0.00","ADD b 2 x\nADD a 10 z\nADD a 2 y\nLIST","ADD usd 1 a\nADD usd 1.0 a\nFIND USD 1.00"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Book book = new Book();
        while (in.hasNextLine()) {
            Command command = Command.read(in.nextLine());
            switch (command.op()) {
                case "KEY" -> System.out.println(Report.label(command.key()));
                case "ADD" -> book.add(command.key(), command.source());
                case "FIND" -> System.out.println(book.find(command.key()));
                case "LIST" -> Report.print(book);
            }
        }
    }
}`,
"Command.java":`import java.math.BigDecimal;

record Command(String op, MoneyKey key, String source) {
    static Command read(String line) {
        String[] parts = line.split(" ");
        if (parts[0].equals("LIST")) return new Command("LIST", null, null);
        MoneyKey key = new MoneyKey(parts[1], new BigDecimal(parts[2]));
        return new Command(parts[0], key, parts.length == 4 ? parts[3] : null);
    }
}`,
"MoneyKey.java":``+key+``,
"Book.java":`import java.util.*;

final class Book {
    private final NavigableMap<MoneyKey, Set<String>> entries = new TreeMap<>();

    void add(MoneyKey key, String source) {
        //>> // TODO
        entries.computeIfAbsent(key, k -> new LinkedHashSet<>()).add(source);
        //<<
    }

    String find(MoneyKey key) {
        //>> return "MISS";
        Set<String> names = entries.get(key);
        return names == null ? "MISS" : String.join(" ", names);
        //<<
    }

    Set<MoneyKey> keys() {
        return Collections.unmodifiableSet(entries.keySet());
    }
}`,
"Report.java":`final class Report {
    static String label(MoneyKey key) {
        return key.code() + " " + key.amount().toPlainString();
    }

    static void print(Book book) {
        //>> System.out.println("EMPTY");
        if (book.keys().isEmpty()) System.out.println("EMPTY");
        for (MoneyKey key : book.keys()) {
            System.out.println(label(key) + " " + book.find(key));
        }
        //<<
    }
}`
},
    ["Book.java","new LinkedHashSet<>()","new HashSet<>()"],
    ["Xác nhận lớp khóa hoạt động riêng trước khi nhập dữ liệu. Hai cách viết cùng giá phải cho cùng mã tiền và số chuẩn. Thử cả số có phần lẻ và số không.~Verify the key in isolation before importing. Equivalent prices must share a canonical code and amount. Try both fractional amounts and zero.","Tạo bảng cây cho thứ tự báo cáo. Mỗi khóa trỏ tới một tập giữ thứ tự chèn. computeIfAbsent tạo tập ở lần thêm đầu. Những lần sau dùng lại tập đó.~Use a tree map for reporting order. Each key maps to an insertion-ordered set. computeIfAbsent creates it on the first insertion. Later additions reuse it.","Tách việc trình bày ra Report. Duyệt theo thứ tự khóa và dùng chung cách hiển thị cho FIND và LIST. Kiểm danh sách rỗng trước khi duyệt để luôn có kết quả rõ ràng.~Separate presentation into Report. Traverse in key order and share display logic between FIND and LIST. Check for an empty book before iterating so the result remains explicit."],
    "Dùng HashSet làm mất cam kết thứ tự. Cần ca có thứ tự chèn khác thứ tự băm, chẳng hạn thêm b trước a. Dùng danh sách thường lại giữ cả nguồn trùng.~HashSet loses the order guarantee. Test insertion order against hash order, for example by adding b before a. A plain list would retain duplicate sources.",
    "Dùng HashMap rồi sắp khóa lúc xuất nếu ghi rất nhiều và ít đọc. Khi đó mỗi lần xuất cần tạo danh sách tạm.~Use a HashMap and sort at export time for heavy ingestion and infrequent reporting. Each export then needs a temporary list.",
    {focus:'computeIfAbsent'})
]);
