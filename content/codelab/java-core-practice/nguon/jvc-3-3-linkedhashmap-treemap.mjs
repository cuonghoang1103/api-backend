import { lesson, ticket } from './_bai.mjs';
import { moduleOf, q } from './_chung.mjs';

import { quick } from './_mau.mjs';
export default moduleOf(import.meta.url, '3.3 Bảng có thứ tự', 'Sequenced maps', [
  q('Chạm vào mục cũ~Touching an old entry',
    'Bộ nhớ đệm theo thứ tự truy cập dùng containsKey để kiểm tra mục còn tồn tại.~An access-ordered cache uses containsKey to check whether an entry exists.',
    'var map=new LinkedHashMap<String,Integer>(4,0.75f,true);\nmap.put("a",1); map.put("b",2); map.put("c",3);\nmap.containsKey("a");\nmap.get("b");\nSystem.out.println(map.keySet());',
    ['[c, a, b]','[a, b, c]','[b, c, a]'],
    'containsKey không đổi thứ tự truy cập.~containsKey does not change access order. / get đưa b ra cuối. a vẫn đứng đầu.~get moves b to the end. a remains first.',
    'Kiểm tra tồn tại không luôn có tác dụng như đọc giá trị.~A membership check need not count as a value access.',
    'get có thể cập nhật thứ tự, nhưng thay đổi hành vi loại bỏ mục cũ.~Use get to refresh order, which changes eviction behavior.',
    {sample:"var map=new LinkedHashMap<String,Integer>(4,0.75f,true); map.put(\"a\",1); map.put(\"b\",2); map.get(\"a\"); System.out.println(map.keySet());"}),
  q('Lật bảng~Flipping the map',
    'Dịch vụ xuất bản ghi từ mới tới cũ qua reversed của Java 21.~A service exports entries newest first through Java 21 reversed.',
    'var m=new LinkedHashMap<String,Integer>();\nm.put("a",1); m.put("b",2);\nvar view=m.reversed();\nview.putFirst("c",3);\nSystem.out.println(m.keySet()+" "+view.keySet());',
    ['[c, a, b] [b, a, c]','[a, b] [c, b, a]','[a, b, c] [a, b, c]'],
    'reversed tạo góc nhìn ngược trên cùng bảng.~reversed creates a reverse view of the same map. / Đầu của góc nhìn là cuối bảng gốc. c vào cuối bảng gốc.~The view’s front is the original tail. c goes to the original tail.',
    'Tưởng view là bản sao sẽ bỏ qua thay đổi ở bảng gốc.~Treating the view as a copy misses updates to the original.',
    'Sao chép sang bảng mới giúp cô lập thay đổi nhưng tốn bộ nhớ.~Copying into a new map isolates updates but uses memory.',
    {sample:"var m=new LinkedHashMap<String,Integer>(); m.put(\"a\",1); m.put(\"b\",2); System.out.println(m.reversed().keySet());"}),
  quick("Mốc đến kế tiếp~Next arrival",
    "Nhân viên điều phối hỏi chuyến tiếp theo sau giờ hiện tại. Chuyến vừa rời bến vẫn xuất hiện trên bảng.~A dispatcher requests the next departure. The board still shows the bus that just left.",
    "Bạn nhập giờ truy vấn và các giờ khởi hành trên một dòng. Tất cả đều là số nguyên. Dùng NavigableSet để trả giờ nhỏ nhất lớn hơn giờ hỏi, hoặc NONE.~Read a query hour and integer departures. Use NavigableSet to return the earliest hour strictly after it, or NONE.",
    ["3 1 3 5","9 1 9","2 4 3","0"],
    "Departures",
    "chọn chuyến tiếp theo~selects the next departure",
    "        int hour = in.nextInt();\n        var times = new java.util.TreeSet<Integer>();\n        while (in.hasNextInt()) times.add(in.nextInt());\n        System.out.println(Departures.next(times, hour));",
    "import java.util.NavigableSet;\n\nfinal class Departures {\n    static String next(NavigableSet<Integer> times, int hour) {\n        //>> Integer candidate = times.ceiling(hour); ⏎ return candidate == null ? \"NONE\" : candidate.toString();\n        Integer candidate = times.higher(hour);\n        if (candidate == null) return \"NONE\";\n        return candidate.toString();\n        //<<\n    }\n}",
    ["times.higher","times.ceiling"],
    "Chuyến giờ 3 đã rời, giờ 5 là mốc kế tiếp.~The bus at 3 has left, so 5 is next.",
    ["Xác định mốc có tính giờ hỏi không.~Determine whether the query hour qualifies.","Chọn thao tác tìm mốc lớn hơn nghiêm ngặt.~Use a strictly greater lookup.","Kiểm trường hợp không còn chuyến.~Check for no remaining departures.","candidate nhận 5 khi hour là 3.~candidate becomes 5 for hour 3."],
    "ceiling trả 3 ở ca đầu.~ceiling returns 3 in the first case.",
    "Duyệt danh sách phù hợp nếu chỉ có một truy vấn.~A list scan suits a single query.",
    "Bảng giờ có thể rỗng.~The schedule may be empty.", {kind:'c',probe:'output'}),
  lesson("a",
    26,
    "Bộ nhớ đệm bản dịch~Translation cache",
    "Viết Cache cho bản dịch bằng LinkedHashMap. Số đầu tiên trên dòng là sức chứa từ 0 đến 20. Bạn nhập các lệnh sau số đó, cách nhau bằng dấu cách. PUT mã giá trị ghi hoặc thay, GET mã trả giá trị hoặc MISS. Ghi và đọc trúng đều làm mục mới nhất. Khi vượt sức chứa bỏ mục ít dùng gần đây nhất. SHOW trả bản chụp khóa từ cũ đến mới, không đổi thứ tự. Main đọc sức chứa rồi các lệnh, mỗi mã và giá trị là một từ.~Build a translation Cache with LinkedHashMap. Capacity is 0–20. PUT key value inserts or replaces. GET key returns the value or MISS. Writes and hits make an entry newest. Evict the least recently used entry on overflow. SHOW returns a key snapshot from oldest to newest without changing order. Main reads capacity then commands with single-word keys and values.",
    ["2 PUT a x PUT b y GET a PUT c z SHOW GET b","0 PUT a x SHOW GET a","2 PUT a x PUT b y PUT a z PUT c t SHOW","1 PUT a x GET b SHOW"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Cache cache = new Cache(in.nextInt());
        while (in.hasNext()) {
            switch (in.next()) {
                case "PUT" -> cache.put(in.next(), in.next());
                case "GET" -> System.out.println(cache.get(in.next()));
                case "SHOW" -> System.out.println(cache.keys());
            }
        }
    }
}`,
"Cache.java":`import java.util.LinkedHashMap;
import java.util.List;

final class Cache {
    private final int capacity;
    //>> private final LinkedHashMap<String, String> entries = new LinkedHashMap<>();
    private final LinkedHashMap<String, String> entries = new LinkedHashMap<>(16, 0.75f, true);
    //<<

    Cache(int capacity) {
        this.capacity = capacity;
    }

    void put(String key, String value) {
        entries.put(key, value);
        //>> // TODO
        if (entries.size() > capacity) entries.pollFirstEntry();
        //<<
    }

    String get(String key) {
        return entries.getOrDefault(key, "MISS");
    }

    List<String> keys() {
        return List.copyOf(entries.keySet());
    }
}`
},
    ["Cache.java","0.75f, true","0.75f, false"],
    ["Xác định thứ tự của bảng. LinkedHashMap có chế độ theo lượt truy cập. Khi bật, get trúng và put đều đưa mục tới cuối. Tra hụt không đổi thứ tự.~Identify map order. LinkedHashMap offers access ordering. With it enabled, successful get and put move entries to the tail. A miss changes nothing.","Xử lý sức chứa sau khi ghi. Ghi đè không tăng số mục. Nếu vượt trần, pollFirstEntry lấy và bỏ đúng mục cũ nhất, kể cả khi trần bằng 0.~Check capacity after insertion. Replacement does not increase size. On overflow pollFirstEntry removes the oldest item, even at capacity zero.","Đọc keySet để chụp thứ tự. Tránh gọi get khi đang duyệt vì nó có thể chuyển vị trí. List.copyOf giữ kết quả độc lập với lần ghi sau.~Snapshot keySet to read order. Avoid get during traversal because it may reposition entries. List.copyOf isolates the result from later writes."],
    "Chế độ chèn làm ca đầu loại a dù vừa đọc. Ghi đè a ở ca ẩn cũng không làm a mới hơn b.~Insertion order evicts a in the first case despite its recent read. Replacing a in the hidden case also fails to refresh it.",
    "Có thể ghi đè removeEldestEntry để tự loại khi thêm. Chọn cách đó nếu muốn đóng gói chính sách ngay trong lớp bảng con.~Override removeEldestEntry for automatic eviction on insertion. Choose that when the policy belongs inside a map subclass.",
    {focus:'0.75f, true\npollFirstEntry'}),
  lesson("b",
    16,
    "Giá có hiệu lực lúc đóng sổ~Closing price lookup",
    "Bạn nhập tên bảng và số bản ghi n trên một dòng. Trên cùng dòng đó, bạn ghi n cặp ngày và giá nguyên, rồi các ngày cần tra. Ngày trùng lấy giá cuối. Mỗi truy vấn in giá gần nhất có ngày không sau ngày hỏi, hoặc NONE. Bạn chỉ cần sửa một dòng trong tệp được đánh dấu.~Enter the schedule name and row count n. Supply n integer day and price pairs, followed by query days. Later rows win on duplicate days. Print the latest price on or before each query, or NONE. Fix one line.",
    ["A 3 1 10 3 15 5 20 3 4 5","B 1 7 30 6 8","C 2 2 1 2 7 2","D 0 1 2"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        Schedule schedule = new Schedule(input.next());
        int count = input.nextInt();
        for (int i = 0; i < count; i++) {
            int day = input.nextInt();
            int price = input.nextInt();
            schedule.add(new Rate(day, price));
        }
        Report report = new Report(schedule);
        while (input.hasNextInt()) {
            report.print(input.nextInt());
        }
    }
}`,
"Rate.java":`record Rate(int day, int value) {
    String display() {
        return Integer.toString(value);
    }
}`,
"Schedule.java":`import java.util.TreeMap;

final class Schedule {
    private final String name;
    private final TreeMap<Integer, Rate> prices = new TreeMap<>();

    Schedule(String name) {
        this.name = name;
    }

    String name() {
        return name;
    }

    void add(Rate rate) {
        prices.put(rate.day(), rate);
    }

    Rate lookup(int day) {
        //>> var entry = prices.lowerEntry(day);
        var entry = prices.floorEntry(day);
        //<<
        if (entry == null) {
            return null;
        }
        return entry.getValue();
    }
}`,
"Report.java":`final class Report {
    private final Schedule schedule;

    Report(Schedule schedule) {
        this.schedule = schedule;
    }

    void print(int day) {
        Rate rate = schedule.lookup(day);
        if (rate == null) {
            System.out.println("NONE");
        } else {
            System.out.println(rate.display());
        }
    }
}`
},
    ["Schedule.java","prices.floorEntry(day)","prices.ceilingEntry(day)"],
    ["Theo Main qua Report tới Schedule. Dữ liệu ngày 3 đã vào bảng trước khi truy vấn. Đối chiếu kết quả ở ngày 3 và 4 để tách lỗi biên khỏi lỗi nhập.~Follow Main through Report into Schedule. Day three is loaded before queries begin. Compare days three and four to separate a boundary error from an import problem.","Đọc quy tắc chọn mốc. lowerEntry loại ngày bằng nhau. floorEntry lấy mốc lớn nhất không vượt ngày hỏi, đúng cả khi không có bản ghi chính xác.~Read the boundary rule. lowerEntry excludes equality. floorEntry selects the greatest key at most the query, even without an exact match.","Giữ kiểm tra null cho ngày trước mốc đầu và bảng trống. Kiểm ngày trùng để xác nhận lần ghi sau vẫn ghi đè. Không thay đổi tầng trình bày.~Retain the null check for dates before the first change and empty schedules. Check duplicate dates to confirm last-write behavior. Leave presentation intact."],
    "ceilingEntry trả giá tương lai cho ngày 4 trong ca đầu. Với ngày 8 ở ca thứ hai nó trả NONE dù giá cũ vẫn hiệu lực.~ceilingEntry returns a future price for day four in the first case. On day eight in the second case it returns NONE despite an effective price.",
    "Dùng danh sách đã sắp và tìm nhị phân khi bảng ít thay đổi. Khi cập nhật nhiều, TreeMap tránh phải dịch cả đoạn danh sách.~Use a sorted list and binary search for mostly static schedules. TreeMap avoids shifting list segments during frequent updates.",
    {probe:'output'}),
  lesson("f",
    14,
    "Xuất báo cáo theo khoảng~Range export",
    "Phiếu thêm RANGE lo hi vào sổ sự kiện. Khi bạn hỏi về hai mốc, người phụ trách xác nhận rằng kết quả gồm ngày lo và loại ngày hi. Giữ lệnh SET ngày mã và ALL. Ngày là int, lo không vượt hi, mã một từ. SET ghi đè. ALL và RANGE in danh sách mã theo ngày tăng. Mỗi truy vấn độc lập.~Add RANGE lo hi to an event register. Are bounds inclusive? The owner includes lo and excludes hi. Preserve SET day id and ALL. Days are ints, lo is at most hi and IDs are single words. SET overwrites. ALL and RANGE print IDs in ascending day order. Queries are independent.",
    ["SET 2 b SET 1 a SET 3 c RANGE 1 3 ALL","SET 2 x ALL SET 2 y ALL","SET 1 a RANGE 1 1","SET 0 x RANGE -2 0 ALL"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Register register = new Register();
        while (in.hasNext()) {
            switch (in.next()) {
                case "SET" -> register.set(in.nextInt(), in.next());
                case "ALL" -> System.out.println(register.all());
                case "RANGE" -> System.out.println(register.range(in.nextInt(), in.nextInt()));
            }
        }
    }
}`,
"Register.java":`import java.util.List;
import java.util.TreeMap;

final class Register {
    private final TreeMap<Integer, String> events = new TreeMap<>();

    void set(int day, String id) {
        events.put(day, id);
    }

    List<String> all() {
        return List.copyOf(events.values());
    }

    List<String> range(int lo, int hi) {
        //>> return all();
        return List.copyOf(events.subMap(lo, true, hi, false).values());
        //<<
    }
}`
},
    ["Register.java","lo, true, hi, false","lo, true, hi, true"],
    ["Xác nhận ALL vẫn dùng toàn bảng. Bổ sung truy vấn riêng để thay đổi phạm vi không làm mất bản ghi hoặc đảo thứ tự cũ.~Confirm ALL still uses the whole map. Add a separate query so narrowing the range never deletes rows or changes existing order.","Đọc bốn tham số subMap. Hai cờ quyết định từng đầu. Chọn true cho lo và false cho hi để hai khoảng liền nhau không lặp ngày chung.~Read all four subMap arguments. Two flags control the endpoints. Include lo and exclude hi so adjacent windows never share a boundary day.","Chuyển góc nhìn thành danh sách độc lập trước khi trả. Đọc lại ALL sau RANGE và thử hai đầu bằng nhau. Khi đó kết quả phải rỗng.~Copy the view into an independent list before returning. Run ALL after RANGE and test equal endpoints. That interval should be empty."],
    "Bao gồm hi làm ca đầu thêm c và ca hai đầu bằng nhau trả một mục. Lỗi này gây đếm trùng khi ghép hai báo cáo.~Including hi adds c in the first case and returns one item for equal endpoints. This double-counts rows when joining reports.",
    "Nếu chỉ xuất một lần, duyệt trực tiếp góc nhìn tiết kiệm bản sao. Cần đảm bảo không có cập nhật khi đang duyệt.~For a one-off export, traversing the view avoids copying. Ensure no edits occur during iteration.",
    ticket(['Thêm RANGE cho khoảng nửa mở.~Added half-open RANGE.','Giữ thứ tự ngày tăng.~Preserved ascending order.','Sao chép kết quả trước khi trả.~Return a snapshot.','Đã kiểm ALL sau RANGE.~Checked ALL after RANGE.']))
]);
