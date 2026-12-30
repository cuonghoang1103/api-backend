import { moduleOf, q } from './_chung.mjs';
import { quick, exercise as ex } from './_mau.mjs';
import { lesson } from './_bai.mjs';
const talk = [
  'Tôi sẽ hỏi hai danh sách khác thứ tự có đại diện cùng truy vấn không. Ở đây thứ tự và số lần lặp đều quan trọng. Nếu danh sách cố định, tôi dùng trực tiếp List làm khóa. Khi giao diện tái sử dụng danh sách, tôi phải tách dữ liệu lúc lưu. Bảng băm giữ mã băm lúc thêm, còn lần tra tính lại theo nội dung hiện tại. Một bản chụp bất biến giữ cả thứ tự và phần tử lặp. Tôi chỉ chép lúc ghi, vì tra không giữ lại đối số. Chi phí ghi tăng theo số bộ lọc. Tôi thử đảo hai bộ lọc, nhập lại danh sách cũ rồi thử thêm phần tử trùng.~I would ask whether different orders represent the same query. Here both order and repetition matter. With stable lists I can use List directly as a key. When the UI reuses a list, I need to detach its data on insertion. The hash table retains the insertion hash while lookup recomputes it from the current contents. An immutable snapshot preserves order and repetitions. I copy only on writes because lookup does not retain its argument. Write cost grows with the filter count. I test reversed filters, a repeat of the original query and a duplicate filter.',
  'Nếu phần tử cũng sửa được? Chụp từng phần tử.~Mutable elements? Snapshot each element.',
  'Nếu thứ tự không quan trọng? Chuẩn hóa trước khi tạo khóa.~Order irrelevant? Normalize before key construction.',
  'Nếu có null? Chọn quy tắc từ chối hoặc sao chép cho phép null.~Nulls? Reject them explicitly or choose a null-tolerant copy.',
];
export default moduleOf(import.meta.url, '3.2 Bên trong HashMap', 'HashMap · Buckets', [
  q('Giá trị chưa có~Missing values',
    'Bảng cấu hình dùng null để đánh dấu khóa đã tồn tại nhưng chưa có giá trị.~A configuration map uses null for a known key with no value yet.',
    'var m=new HashMap<String,Integer>();\nm.put("p",null);\nSystem.out.println(m.getOrDefault("p",8)+" "+m.getOrDefault("q",8));',
    ['8 8','null null','8 null'],
    'Kiểm tra sự có mặt của từng khóa.~Check whether each key exists. / p có mặt nên trả null. q vắng nên nhận mặc định.~p is present and returns null. q is absent and gets the default.',
    'getOrDefault không thay mọi null bằng giá trị mặc định.~getOrDefault does not replace every null with the default.',
    'Dùng Objects.requireNonNullElse nếu muốn gộp cả hai trạng thái.~Use Objects.requireNonNullElse if both states should collapse.',
    {sample:"var m=new HashMap<String,Integer>(); m.put(\"p\",3); System.out.println(m.getOrDefault(\"p\",8));"}),
  q('Bản ghi sau cập nhật~After an update',
    'Kho trạng thái lưu số lần thử. Đọc hai thao tác cập nhật trên cùng khóa.~A state store tracks retries. Trace two updates to the same key.',
    'var m=new HashMap<String,Integer>();\nm.put("x",4);\nint v=m.merge("x",2,Integer::sum);\nm.computeIfPresent("x",(k,n)->null);\nSystem.out.println(v+" "+m.containsKey("x"));',
    ['6 true','2 false','4 true'],
    'merge cộng 4 và 2 rồi trả giá trị mới.~merge adds 4 and 2 and returns the new value. / Hàm của computeIfPresent trả null nên x bị xóa.~The computeIfPresent callback returns null, removing x.',
    'Giá trị null do hàm trả về có nghĩa xóa mục.~A null callback result means removal.',
    'Dùng remove rõ hơn nếu luôn muốn xóa, nhưng không hỗ trợ điều kiện trên giá trị.~remove is clearer for unconditional deletion but has no value predicate.',
    {sample:"var m=new HashMap<String,Integer>(); System.out.println(m.merge(\"x\",2,Integer::sum));"}),
  q('Ngăn có nhiều khóa~A crowded bucket',
    'Một nhóm nhận thấy nhiều khóa cùng mã băm. Kiểm tra điều kiện chuyển sang cây của HashMap trên OpenJDK 21.~A team sees many equal hashes. Inspect HashMap tree conversion on OpenJDK 21.',
    'var map=new HashMap<Key,Integer>(64);\nfor(int i=0;i<8;i++) map.put(new Key(i),i);\nSystem.out.print(map.entrySet().iterator().next().getClass().getSimpleName()+" ");\nmap.put(new Key(8),8);\nSystem.out.println(map.entrySet().iterator().next().getClass().getSimpleName());',
    ['TreeNode TreeNode','Node Node','TreeNode Node'],
    'Bảng có 64 ngăn ngay lần thêm đầu. Tám khóa cùng vào một ngăn.~The first insertion allocates 64 buckets. Eight keys share one bucket. / Khi thêm khóa thứ chín, ngăn đã có tám nút. OpenJDK 21 chuyển sang cây.~The ninth insertion encounters eight existing nodes. OpenJDK 21 converts the bucket to a tree.',
    'Hằng ngưỡng 8 không có nghĩa lần thêm thứ tám đã chuyển cây.~The threshold constant 8 does not imply conversion on insertion eight.',
    'Đọc putVal để kiểm chứng điều kiện, nhưng cần đúng phiên bản mã nguồn.~Read putVal to confirm the condition, using the matching source version.',
    {members:'record Key(int id) {\n    public int hashCode(){ return 1; }\n}',sample:"var map=new HashMap<Key,Integer>(64); map.put(new Key(1),1); System.out.println(map.size());"}),
  quick("Mục đang chờ~Pending entries",
    "Nhóm xử lý đơn dùng null để đánh dấu việc đã nhận. Khi tra hụt, màn hình lại báo đơn đang chờ.~A queue uses null for acknowledged work. Missing IDs appear as pending orders.",
    "Nhập mã tra. Bảng có a gắn null và b gắn 3. Trả MISSING, WAIT hoặc số đã lưu.~Read a lookup key. The map stores null for a and 3 for b. Return MISSING, WAIT or the stored number.",
    ["a","x","b","A"],
    "Status",
    "phân biệt trạng thái~distinguishes statuses",
    "        var map = new java.util.HashMap<String, Integer>();\n        map.put(\"a\", null);\n        map.put(\"b\", 3);\n        System.out.println(Status.read(map, in.next()));",
    "import java.util.Map;\n\nfinal class Status {\n    static String read(Map<String, Integer> map, String key) {\n        //>> Integer value = map.get(key); ⏎ return value == null ? \"MISSING\" : value.toString();\n        if (!map.containsKey(key)) return \"MISSING\";\n        Integer value = map.get(key);\n        if (value == null) return \"WAIT\";\n        return value.toString();\n        //<<\n    }\n}",
    ["!map.containsKey(key)","map.get(key) == null"],
    "a tồn tại nhưng chưa có số.~a exists without a number.",
    ["Đọc quy ước của bảng.~Read the map convention.","Tách trường hợp thiếu khóa.~Handle absent keys separately.","Chỉ đổi số thành chữ khi có giá trị.~Convert a number only when present.","Với a, value là null nhưng containsKey trả true.~For a, value is null but containsKey returns true."],
    "Dùng riêng get khiến a bị báo thiếu.~Using get alone reports a as absent.",
    "Dùng enum nếu được đổi kiểu dữ liệu.~Use an enum when the data model can change.",
    "Phân biệt hoa thường.~Keys are case-sensitive.", {kind:'r'}),
  lesson("a",
    20,
    "Chỉ mục nhãn tìm kiếm~Search tag index",
    "Kho tài liệu cần chỉ mục từ nhãn tới mã. Hoàn thiện Index. Bạn nhập các lệnh trên một dòng, cách nhau bằng dấu cách. Sau ADD hoặc DROP, bạn ghi mã tài liệu rồi đến nhãn. Sau FIND, bạn ghi nhãn cần tìm. Lệnh COUNT không cần tham số. Mỗi cặp chỉ lưu một lần. FIND trả danh sách bất biến theo thứ tự thêm, COUNT đếm nhãn có dữ liệu. Xóa mục cuối phải bỏ cả nhãn. Main in kết quả truy vấn.~Build an Index from document tags to IDs. Enter ADD id tag, DROP id tag, FIND tag or COUNT. Store each pair once. FIND returns an immutable list in insertion order. COUNT counts nonempty tags. Remove a tag after its last ID disappears. Main prints query results.",
    ["ADD a x ADD b x ADD a x FIND x DROP a x FIND x","ADD c t DROP c t COUNT FIND t","DROP z x COUNT","ADD a t ADD b t DROP a t ADD a t FIND t"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Index index = new Index();
        while (in.hasNext()) {
            switch (in.next()) {
                case "ADD" -> index.add(in.next(), in.next());
                case "DROP" -> index.drop(in.next(), in.next());
                case "FIND" -> System.out.println(index.find(in.next()));
                case "COUNT" -> System.out.println(index.count());
            }
        }
    }
}`,
"Index.java":`import java.util.*;

final class Index {
    private final Map<String, Set<String>> tags = new HashMap<>();

    void add(String id, String tag) {
        //>> // TODO
        tags.computeIfAbsent(tag, k -> new LinkedHashSet<>()).add(id);
        //<<
    }

    void drop(String id, String tag) {
        //>> // TODO
        Set<String> ids = tags.get(tag);
        if (ids == null) return;
        ids.remove(id);
        if (ids.isEmpty()) tags.remove(tag);
        //<<
    }

    List<String> find(String tag) {
        //>> return List.of();
        return List.copyOf(tags.getOrDefault(tag, Set.of()));
        //<<
    }

    int count() {
        return tags.size();
    }
}`
},
    ["Index.java","if (ids.isEmpty()) tags.remove(tag);","// leave empty tag"],
    ["Đọc hai phép truy vấn. Một bảng băm cho phép tìm nhãn trực tiếp. Mỗi giá trị cần giữ thứ tự và loại trùng, nên chọn LinkedHashSet.~Read the two query contracts. A hash map permits direct tag lookup. Each value needs order and uniqueness, so choose LinkedHashSet.","Đọc đường xóa trước khi viết. Nhãn vắng thì không có việc gì. Nếu tập còn phần tử, giữ nguyên nhãn. Khi rỗng phải bỏ cả khóa để COUNT đúng.~Trace deletion first. A missing tag needs no action. Retain a nonempty set. Remove the key when empty so COUNT stays accurate.","Trả bản chụp bằng List.copyOf. Bên gọi giữ được kết quả cũ qua lần xóa tiếp theo. Đổi lại mỗi lần tìm phải sao chép số mã khớp.~Return a List.copyOf snapshot. Callers retain earlier results through subsequent removals. Each lookup copies the matching IDs."],
    "Giữ khóa rỗng làm COUNT sai ở ca thứ hai dù FIND vẫn trả đúng danh sách rỗng. Cần kiểm cả hai phép truy vấn.~Keeping empty keys gives the wrong COUNT in case two even though FIND returns an empty list. Both queries need testing.",
    "Nếu cần tra từ mã tới nhãn, thêm bảng ngược. Tìm nhanh hơn nhưng cập nhật phải giữ hai hướng nhất quán.~Add a reverse index for ID-to-tag queries. It speeds lookup but requires consistent updates in both directions.",
    {focus:'computeIfAbsent\nids.isEmpty'}),
  lesson("c",
    24,
    "Tìm khóa tốn quá nhiều phép so~Expensive key lookups",
    "Kho phân vùng ghi nhận nhiều lần equals khi tra mã. Đọc kết quả đo của bản đầu với mã vùng giống nhau. Bạn nhập một dòng bắt đầu bằng số khóa n từ 1 đến 32. Sau đó bạn ghi n cặp gồm tên vùng và số nguyên thuộc kiểu int. Main thêm khóa vào HashMap, tra lại bằng đối tượng mới, in số mục và số lần tìm thấy. Sửa hàm băm để xét cả hai trường. Main kiểm thêm hai khóa a/1 và a/2 có mã băm khác nhau. Số lần so sánh chỉ dùng để phân tích chi phí tra cứu.~A sharded store reports many equals calls for lookups. Inspect the initial measurement with a shared region. Read n from 1 to 32 and n region and int pairs. Main inserts into a HashMap, looks up fresh keys and prints size and hit count. Fix hashing to use both fields. Main also checks that a/1 and a/2 have distinct hashes. Comparison counts are diagnostic only.",
    ["6 a 1 a 2 a 3 a 4 a 5 a 6","2 a 1 b 1","3 a 2 a 2 a 8","1 x 0"],
    {
"Main.java":`import java.util.HashMap;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        Key[] keys = new Key[n];
        var map = new HashMap<Key, Integer>();
        for (int i = 0; i < n; i++) {
            keys[i] = new Key(in.next(), in.nextInt());
            map.put(keys[i], i);
        }
        Key.calls = 0;
        int hits = 0;
        for (Key key : keys) {
            if (map.containsKey(new Key(key.region(), key.id()))) hits++;
        }
        System.out.println(map.size() + " " + hits);
        if (args.length > 0) {
            System.out.println("equals " + Key.calls);
        } else {
            Key one = new Key("a", 1);
            Key two = new Key("a", 2);
            if (one.hashCode() == two.hashCode()) throw new AssertionError();
        }
    }
}`,
"Key.java":`import java.util.Objects;

record Key(String region, int id) {
    static int calls;

    public boolean equals(Object other) {
        calls++;
        return other instanceof Key key && id == key.id && region.equals(key.region);
    }

    public int hashCode() {
        //>> return region.hashCode();
        return Objects.hash(region, id);
        //<<
    }
}`
},
    ["Key.java","return Objects.hash(region, id);","return Objects.hash(region, id, calls);"],
    ["Xem phép đo ở lượt tra, sau khi bộ đếm đã về 0. Mỗi lần tra dùng một đối tượng mới để buộc kiểm nội dung. Cùng vùng khiến mọi mã băm cũ trùng nhau.~Inspect the lookup pass after resetting the counter. Every query uses a fresh object to force content checks. A shared region gives all old keys the same hash.","Đọc equals để xác định danh tính gồm vùng và số. Băm cả hai làm các mã khác nhau có cơ hội vào ngăn khác nhau. Giữ nguyên quan hệ bằng nhau.~Read equals to identify the region and number as the identity. Hashing both gives distinct IDs a chance to use different buckets. Preserve equality.","Chạy lại với cờ đo. So số lần gọi trên cùng dữ liệu và cùng bản JDK. Số này phụ thuộc cách triển khai nên chỉ dùng để chẩn đoán. Kết quả tra mới là hợp đồng cần giữ.~Rerun with diagnostics enabled. Compare counts on the same inputs and JDK. The count depends on implementation details, so use it only for diagnosis. Lookup behavior is the contract."],
    "Đưa bộ đếm vào mã băm làm ca đầu mất lượt tra vì giá trị đếm thay đổi theo mỗi lần gọi. Hai khóa bằng nhau cần mã băm bằng nhau.~Including the counter in the hash loses lookups in the first case because it changes between calls. Equal keys require equal hashes.",
    "Có thể dùng công thức 31 nhân mã vùng rồi cộng id để tránh đóng hộp int. Chọn khi phép đo cho thấy chi phí cấp phát đáng kể.~Use 31 times the region hash plus id to avoid boxing. Choose this when measurements show meaningful allocation costs.",
    {probe:'measure'}),
  ex("g",
    35,
    "Bộ nhớ đệm cho truy vấn~Query memoization",
    "Máy tìm kiếm lưu kết quả theo danh sách bộ lọc. Nhóm giao diện tái sử dụng danh sách cho truy vấn tiếp theo. Kết quả cũ biến mất dù người dùng nhập lại đúng bộ lọc.~A search engine caches results by filter list. The UI reuses the list for the next query. The old result disappears even when the user repeats the original filters.",
    "Bước 1 lưu kết quả với List<String> không đổi. Bước 2 hỗ trợ danh sách bị sửa sau khi lưu. Bạn nhập hai dòng. Mỗi dòng chứa các từ của một bộ lọc, cách nhau bằng dấu cách. Main lưu dòng đầu, xóa danh sách và nạp dòng hai. In kết quả tra dòng đầu và dòng hai. Thứ tự và số lần lặp đều có nghĩa.~First cache results for stable List<String> keys. Then support edits after insertion. Read two lines of space-separated filters. Main stores the first, clears the list and loads the second. Print lookups for the original and new filters. Order and duplicates matter.",
    ["red blue\nblue red","a a\na a","x\ny","z z\nz"],
    {"Search":"lưu kết quả theo bộ lọc~stores results by filters"},
    {
"Main.java":`import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        var draft = new ArrayList<>(List.of(in.nextLine().split(" ")));
        List<String> original = List.copyOf(draft);
        Search search = new Search();
        search.put(draft, "HIT");
        draft.clear();
        draft.addAll(List.of(in.nextLine().split(" ")));
        System.out.println(search.get(original));
        System.out.println(search.get(draft));
    }
}`,
"Search.java":`import java.util.*;

final class Search {
    private final Map<List<String>, String> map = new HashMap<>();

    void put(List<String> filters, String value) {
        //>> map.put(filters, value);
        map.put(List.copyOf(filters), value);
        //<<
    }

    String get(List<String> filters) {
        return map.getOrDefault(filters, "MISS");
    }
}`
},
    ["Search","List.copyOf(filters)","Collections.unmodifiableList(filters)"],
    "Dòng đầu vẫn tìm được kết quả. Dòng hai đảo thứ tự nên là truy vấn khác.~The original query still hits. The reversed order identifies a different query.",
    ["Theo dõi danh sách draft trong Main. Lần đầu nó chứa red và blue. Sau clear, cùng biến ấy chuẩn bị truy vấn khác.~Follow draft in Main. It initially contains red and blue. After clear, the same variable holds a different query.","Xem hợp đồng của List. equals và hashCode phụ thuộc các phần tử theo thứ tự. Sửa danh sách đang làm khóa có thể khiến bảng chọn sai ngăn.~Read the List contract. Equality and hashing depend on ordered elements. Editing a stored key can send the lookup to the wrong bucket.","Tạo bản chụp khi ghi. Khi tra chỉ cần so nội dung hiện tại. Các phần tử String bất biến nên chép nông đủ an toàn.~Snapshot on insertion. Lookups need only compare current contents. Strings are immutable so a shallow copy suffices.","Sau draft.clear, khóa trong map vẫn là red, blue. get(original) trả HIT còn get(draft) trả MISS.~After draft.clear the stored key remains red, blue. get(original) returns HIT while get(draft) returns MISS."],
    "Bọc góc nhìn không cho sửa vẫn chia sẻ draft. Ca đầu mất HIT sau khi đảo thứ tự.~An unmodifiable view still shares draft. The first case loses its hit after reversal.",
    "Dùng lớp khóa riêng nếu cần thêm vùng hay phiên bản. Phải định nghĩa rõ thành phần nào quyết định danh tính.~Use a key class to include region or version. Define which components determine identity.",
    "Không thay đổi danh sách người gọi gửi vào.~Do not modify the caller’s list.",
    {extra:talk}),
]);
