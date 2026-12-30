import { lesson, ticket } from './_bai.mjs';
import { moduleOf, q } from './_chung.mjs';

import { quick, exercise as ex } from './_mau.mjs';
const legacy = `import java.util.ArrayList;
import java.util.List;
import java.util.StringJoiner;

final class Desk {
    private final List<String> rows = new ArrayList<>();

    void add(String id) {
        rows.add(id);
    }

    String forward() {
        StringJoiner result = new StringJoiner("/");
        for (String id : rows) result.add(id);
        return result.toString();
    }

    String reverse() {
        StringJoiner result = new StringJoiner("/");
        for (int i = rows.size() - 1; i >= 0; i--) result.add(rows.get(i));
        return result.toString();
    }
}`;
export default moduleOf(import.meta.url, '3.1 Danh sách và bộ duyệt', 'ArrayList · Iterator', [
  q('Cửa sổ chỉnh sửa~Editable window',
    'Màn hình quản trị sửa một phần danh sách cấu hình qua subList.~An admin screen edits part of a configuration list through subList.',
    'var list=new ArrayList<>(List.of("a","b","c","d"));\nvar part=list.subList(1,3);\npart.set(0,"x");\npart.clear();\nSystem.out.println(list);',
    ['[a, b, c, d]','[a, x, d]','[x, c]'],
    'subList là góc nhìn vào danh sách gốc.~subList is a view backed by the original. / set đổi b thành x. clear xóa cả x và c.~set replaces b with x. clear removes both x and c.',
    'Coi subList là bản sao làm sai dự đoán.~Treating subList as a copy gives the wrong result.',
    'new ArrayList<>(part) tách dữ liệu nhưng cần sao chép.~new ArrayList<>(part) isolates changes at the cost of copying.',
    {sample:"var a=new ArrayList<>(List.of(\"a\",\"b\")); a.subList(0,1).clear(); System.out.println(a);"}),
  q('Lượt duyệt thứ hai~A second pass',
    'Một bộ duyệt đọc cấu hình trong khi người dùng thay một giá trị.~An iterator reads configuration while a value is replaced.',
    'var list=new ArrayList<>(List.of("x","y"));\nvar it=list.iterator();\nString first=it.next();\nlist.set(1,"z");\nSystem.out.println(first+" "+it.next());',
    ['x y','z z','ConcurrentModificationException'],
    'set thay giá trị mà không đổi cấu trúc ArrayList.~set replaces a value without structurally modifying ArrayList. / Lần next tiếp đọc ô mới. Bộ duyệt không chụp bản sao.~The next call reads the updated slot. The iterator holds no snapshot.',
    'Không phải mọi phép sửa đều làm bộ duyệt báo lỗi.~Not every mutation invalidates an iterator.',
    'CopyOnWriteArrayList giữ bản chụp cho bộ duyệt, đổi lại phải sao chép khi ghi.~CopyOnWriteArrayList gives snapshot iteration at the cost of copying on writes.',
    {sample:"var a=new ArrayList<>(List.of(\"x\")); var it=a.iterator(); a.set(0,\"new\"); System.out.println(it.next());"}),
  q('Bản sao của danh sách~A list copy',
    'Nhóm sao chép danh sách yêu cầu trước khi kiểm tra. Quan sát kết quả sửa một phần tử.~A team copies a list of requests before validation. Trace an element mutation.',
    'var a=new ArrayList<>(List.of(new StringBuilder("x")));\nvar b=new ArrayList<>(a);\nb.getFirst().append("y");\nb.clear();\nSystem.out.println(a+" "+b);',
    ['[x] []','[] []','[xy] [xy]'],
    'Hai danh sách có mảng riêng nhưng chứa cùng tham chiếu.~The lists have separate storage but share the element reference. / append sửa đối tượng chung. clear chỉ xóa tham chiếu trong b.~append mutates the shared object. clear removes only b’s reference.',
    'Sao chép danh sách không sao chép sâu phần tử.~Copying the list does not deep-copy elements.',
    'Chuyển từng phần tử thành String tạo bản chụp độc lập, thêm chi phí chuyển đổi.~Converting each element to String gives an independent snapshot at conversion cost.',
    {sample:"var a=new ArrayList<>(List.of(\"x\")); var b=new ArrayList<>(a); b.clear(); System.out.println(a);"}),
  quick("Lượt quét kế tiếp~Next scan",
    "Nhân viên duyệt danh sách lô hàng. Mã lỗi cần được đánh dấu ngay cạnh lô gốc để người sau biết lý do.~A clerk reviews shipment IDs. A warning must sit next to its shipment for the next reviewer.",
    "Bạn nhập các mã trên một dòng, cách nhau bằng dấu cách. Hãy dùng ListIterator để chèn dấu ! ngay sau mỗi mã ERR. In danh sách sau khi sửa.~Read tokens. Insert ! after every ERR using ListIterator. Print the edited list.",
    ["ERR a ERR","a b","ERR ERR","x ERR y"],
    "Markers",
    "đánh dấu lỗi~marks failures",
    "        var rows = new java.util.ArrayList<String>();\n        while (in.hasNext()) rows.add(in.next());\n        Markers.flag(rows);\n        System.out.println(rows);",
    "import java.util.List;\n\nfinal class Markers {\n    static void flag(List<String> rows) {\n        //>> for (String row : rows) { ⏎     if (row.equals(\"ERR\")) rows.add(\"!\"); ⏎ }\n        var cursor = rows.listIterator();\n        while (cursor.hasNext()) {\n            String item = cursor.next();\n            if (item.equals(\"ERR\")) cursor.add(\"!\");\n        }\n        //<<\n    }\n}",
    ["cursor.add(\"!\")","rows.add(\"!\")"],
    "Hai lỗi tạo hai dấu, còn a giữ nguyên.~Two errors produce two markers and a stays unchanged.",
    ["Lấy bộ duyệt hỗ trợ chèn.~Obtain an iterator with insertion support.","Đọc phần tử trước khi chọn vị trí.~Read an element before choosing the position.","Chèn qua bộ duyệt để cập nhật con trỏ.~Insert through the iterator to update its cursor.","Sau ERR đầu, cursor đứng trước a kể cả sau khi chèn !.~After the first ERR, cursor still points before a after insertion."],
    "Chèn qua rows gây lỗi khi đọc a ở ca đầu.~Writing through rows breaks iteration at a in the first case.",
    "Tạo danh sách mới nếu cần giữ bản gốc.~Use a fresh list to preserve the original.",
    "Không bỏ qua lỗi liền nhau.~Handle consecutive errors.", {kind:'c',probe:'trace'}),
  lesson("b",
    25,
    "Lô gửi bị mất dòng~Missing dispatch rows",
    "Nhân viên báo lô gửi đôi khi dừng, đôi khi còn đơn đã hủy. Dòng đầu là mã lô. Mỗi dòng sau gồm mã đơn và trạng thái OK hoặc CANCEL. Giữ đúng thứ tự đơn OK, in mã lô, từng mã còn lại rồi số đơn còn lại. Sửa bước lọc.~Staff report that dispatches sometimes stop and sometimes retain cancelled orders. The first line is a batch ID. Each remaining line gives an order ID and OK or CANCEL. Preserve the order of OK records. Print batch ID, surviving IDs and their count. Fix filtering.",
    ["B\na CANCEL\nb OK\nc OK","D\na CANCEL\nb CANCEL","K\na OK\nb CANCEL\nc OK","Z\na OK","X"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Batch batch = new Batch(in.nextLine());
        while (in.hasNext()) {
            String id = in.next();
            String status = in.next();
            batch.receive(new Order(id, status));
        }
        batch.prepare();
        new Manifest().print(batch);
    }
}`,
"Order.java":`record Order(String id, String status) {
    boolean cancelled() {
        return status.equals("CANCEL");
    }

    String shippingCode() {
        return id;
    }
}`,
"Batch.java":`import java.util.ArrayList;
import java.util.List;

final class Batch {
    private final String id;
    private final List<Order> rows = new ArrayList<>();

    Batch(String id) {
        this.id = id;
    }

    void receive(Order order) {
        rows.add(order);
    }

    void prepare() {
        var cursor = rows.iterator();
        while (cursor.hasNext()) {
            Order order = cursor.next();
            if (order.cancelled()) {
                //>> rows.remove(order);
                cursor.remove();
                //<<
            }
        }
    }

    String id() {
        return id;
    }

    List<Order> orders() {
        return List.copyOf(rows);
    }
}`,
"Manifest.java":`final class Manifest {
    void print(Batch batch) {
        System.out.println(batch.id());
        for (Order order : batch.orders()) {
            System.out.println(order.shippingCode());
        }
        System.out.println(batch.orders().size());
    }
}`
},
    ["Batch.java","cursor.remove();","rows.remove(order);"],
    ["Đọc ngăn xếp từ nơi ném lỗi tới Batch. Lỗi xuất hiện ở lần lấy tiếp theo, nhưng phải tìm thao tác thay đổi danh sách trước đó.~Trace the exception back to Batch. It appears on the next read, but the relevant change happened earlier.","Theo dõi vị trí của bộ duyệt. Xóa qua rows khiến bộ duyệt không biết danh sách đã đổi. Nếu vị trí vừa bằng kích thước mới, vòng lặp có thể kết thúc sớm.~Track the iterator position. Removing through rows bypasses the iterator. If its position equals the new size, the loop can terminate early.","Dùng remove trên bộ duyệt vừa trả về đơn. Nó điều chỉnh cả vị trí lẫn bộ đếm thay đổi. Kiểm lô có hai đơn hủy liên tiếp để thấy cả hai đều được xét.~Remove through the iterator that returned the order. It adjusts its position and modification count. Test adjacent cancellations to confirm both are visited."],
    "Xóa qua danh sách trượt ca B với ngoại lệ và ca D với một đơn sót. Chỉ bắt ngoại lệ vẫn để lại lô chưa lọc xong.~Direct list removal throws for B and leaves an order in D. Catching the exception would still leave a partially filtered batch.",
    "removeIf gọn hơn, thường hợp với ArrayList nhiều phần tử cần xóa. Dùng bộ duyệt khi cần xử lý thêm từng đơn lúc loại.~removeIf is shorter and often better for many removals from ArrayList. Use an iterator when each deletion requires additional work.",
    {probe:'trace'}),
  ex("d",
    20,
    "Bản bàn giao cuối ca~Shift handoff",
    "Nhân viên bàn giao các kiện đã xử lý cho ca sau. Hai màn hình cùng hiển thị danh sách nhưng một màn hình cần thứ tự ngược. Sao chép logic ở hai nơi làm một bên bỏ sót kiện mới.~Staff hand processed parcels to the next shift. Two screens display the same list in opposite orders. Duplicated logic causes one screen to miss new parcels.",
    "Bạn nhập các mã kiện trên một dòng theo thứ tự nhận, cách nhau bằng dấu cách. Giữ hai cách xuất của Main và cho phép thêm mã sau lần in đầu. Tách hai vòng duyệt trong Desk thành một phương thức riêng render(List<String>) trả String. Main kiểm phương thức này bằng reflection. Không sửa danh sách nguồn.~Read parcel IDs in arrival order. Preserve both displays and support additions after the first print. Extract both loops in Desk into one private render(List<String>) returning String. Main checks it with reflection. Preserve the source list.",
    ["a b c","a","x x","z r a"],
    {"Desk":"quản lý danh sách và hai cách xuất~manages the list and both displays"},
    {
"Main.java":`import java.util.List;
import java.lang.reflect.Modifier;

public class Main {
    public static void main(String[] args) throws Exception {
        var in = new java.util.Scanner(System.in);
        Desk desk = new Desk();
        while (in.hasNext()) desk.add(in.next());
        System.out.println(desk.forward());
        desk.add("end");
        System.out.println(desk.reverse());
        System.out.println(desk.forward());
        var method = Desk.class.getDeclaredMethod("render", List.class);
        if (!Modifier.isPrivate(method.getModifiers()) || method.getReturnType() != String.class) {
            throw new AssertionError();
        }
    }
}`,
"Desk.java":`import java.util.ArrayList;
import java.util.List;

final class Desk {
    private final List<String> rows = new ArrayList<>();

    void add(String id) {
        rows.add(id);
    }

    String forward() {
        return render(rows);
    }

    String reverse() {
        return render(rows.reversed());
    }

    private String render(List<String> ordered) {
        return String.join("/", ordered);
    }
}`
},
    ["Desk","render(rows.reversed())","render(rows)"],
    "Lần đầu đọc theo thứ tự nhận, lần sau thêm end và đọc ngược. Dòng cuối vẫn theo thứ tự nhận.~The first display uses arrival order. The next adds end and reads backwards. The last still uses arrival order.",
    ["Đọc hai vòng lặp cũ. Cả hai ghép cùng dấu phân cách, khác hướng duyệt.~Compare both loops. They share a delimiter and differ in traversal direction.","Tách phần ghép ra khỏi quyết định thứ tự. Phương thức nhận danh sách đã có thứ tự cần in.~Separate joining from order selection. Pass the list in the required order.","Dùng góc nhìn ngược của Java 21. Góc nhìn này phản ánh phần tử mới thêm mà không đảo nguồn.~Use Java 21’s reversed view. It includes new entries without reversing the underlying list.","Sau add, rows kết thúc bằng end. reverse truyền góc nhìn bắt đầu từ end, còn forward vẫn bắt đầu bằng a.~After add, rows ends with end. reverse passes a view starting with end, while forward still starts with a."],
    "Truyền rows cho cả hai lần làm dòng thứ hai của ca đầu bắt đầu bằng a.~Passing rows twice makes the second line start with a in the first case.",
    "Chép rồi đảo bản sao nếu cần lưu kết quả để dùng sau. Cách đó tốn thêm bộ nhớ.~Copy and reverse for an independent snapshot at extra memory cost.",
    "Main gọi forward hai lần. Không thay đổi trạng thái khi in.~Main calls forward twice. Printing must not mutate state.",
    {initial:{'Desk.java':legacy}}),

  lesson("f",
    19,
    "Hoàn tác lần duyệt~Undo a review pass",
    "Phiếu yêu cầu thêm UNDO cho hàng duyệt. Khi bạn hỏi về vị trí khôi phục, người phụ trách yêu cầu đưa mục vừa lấy gần nhất trở lại đầu hàng. Bạn nhập các lệnh trên một dòng, cách nhau bằng dấu cách. Lệnh ADD nhận thêm mã cần duyệt. Hai lệnh NEXT và UNDO không có tham số. NEXT lấy đầu và in mã hoặc EMPTY. UNDO lấy lại mục đã duyệt gần nhất, không in, bỏ qua nếu hết lịch sử. Cuối cùng in hàng còn lại.~Add UNDO to a review queue. Where should restored items go after new arrivals? The owner chooses the front, latest removal first. Enter ADD id, NEXT and UNDO commands. NEXT prints the first ID or EMPTY. UNDO restores the most recently reviewed item silently, ignoring empty history. Print the final queue.",
    ["ADD a ADD b NEXT ADD c UNDO","ADD a NEXT NEXT","UNDO ADD x NEXT UNDO NEXT","ADD a ADD b NEXT NEXT UNDO UNDO"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Queue queue = new Queue();
        while (in.hasNext()) {
            switch (in.next()) {
                case "ADD" -> queue.add(in.next());
                case "NEXT" -> System.out.println(queue.next());
                case "UNDO" -> queue.undo();
            }
        }
        System.out.println(queue.snapshot());
    }
}`,
"Queue.java":`import java.util.ArrayDeque;
import java.util.List;

final class Queue {
    private final ArrayDeque<String> ready = new ArrayDeque<>();
    private final ArrayDeque<String> history = new ArrayDeque<>();

    void add(String id) {
        ready.addLast(id);
    }

    String next() {
        String id = ready.pollFirst();
        if (id == null) return "EMPTY";
        //>> // TODO
        history.push(id);
        //<<
        return id;
    }

    void undo() {
        //>> // TODO
        if (!history.isEmpty()) ready.addFirst(history.pop());
        //<<
    }

    List<String> snapshot() {
        return List.copyOf(ready);
    }
}`
},
    ["Queue.java","ready.addFirst(history.pop())","ready.addLast(history.pop())"],
    ["Đọc đường NEXT cũ. Lần lấy thành công tạo thông tin cần hoàn tác. Khi hàng rỗng, không có mục nào để ghi vào lịch sử.~Trace the existing NEXT path. Each successful removal creates an undoable action. An empty queue contributes no item to history.","Dùng hai ArrayDeque, tức hàng hai đầu. Hàng chờ thêm cuối và lấy đầu. Lịch sử dùng push và pop ở cùng một đầu để đảo thứ tự lấy.~Use two ArrayDeque instances, double-ended queues. Append and remove from opposite ends of the pending queue. Push and pop at the same end of history to reverse removal order.","Khi hoàn tác, đưa mã lên trước cả những mục mới đến. Xóa khỏi lịch sử cùng lúc để không thể khôi phục hai lần. Kiểm trường hợp lệnh UNDO lặp.~On undo, restore the ID ahead of later arrivals. Remove it from history at the same time to prevent duplicate restoration. Test repeated undo commands."],
    "Thêm vào cuối làm ca đầu đặt a sau c. Sai sót này khó thấy khi chỉ thử một mục duy nhất.~Appending puts a after c in the first case. The defect is invisible when testing a single item.",
    "Có thể lưu bản chụp mỗi lần lấy nếu cần phục hồi toàn bộ trạng thái. Tốn bộ nhớ hơn và phải xử lý các mục đến sau.~Snapshots suit full state restoration. They use more memory and require handling later arrivals.",
    ticket(['Thêm lịch sử lấy thành công.~Recorded successful removals.','Khôi phục vào đầu hàng.~Restored at the front.','Giữ NEXT khi rỗng.~Preserved empty NEXT.','Đã thử hai lần hoàn tác liên tiếp.~Checked consecutive undos.']))
]);
