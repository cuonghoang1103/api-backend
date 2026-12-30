import { lesson } from './_bai.mjs';
const talk = [
  'Tôi sẽ hỏi tác vụ dọn đang hủy ghế hay hủy một lượt giữ cụ thể. Nếu chỉ có một lượt, xóa theo ghế là đủ. Khi có đặt lại, tác vụ cũ có thể chạy sau khi người mới đã giữ ghế. Tôi cần so phiên bản ngay lúc xóa. get rồi remove để lại một khoảng mà luồng khác có thể ghi. Tôi dùng remove với cả khóa và phiên bản để bảng thực hiện hai việc trong một thao tác. Tôi kiểm hai lượt giữ liên tiếp, hủy lượt đầu và đọc lại ghế. Sau đó tôi thử hủy đúng phiên bản và hủy lần nữa. Tôi cũng cần đảm bảo mã phiên bản không bị dùng lại.~I would clarify whether cleanup targets a seat or a specific reservation. For a single reservation deleting by seat is sufficient. With rebooking, an old cleanup may arrive after a new customer reserves the seat. I need to compare the version at deletion time. A separate get and remove leaves a gap where another thread can write. I use remove with both key and version so the map performs both actions together. I test two reservations followed by cancellation of the earlier one and a lookup. Then I cancel the matching reservation and repeat the cancellation. I also need to ensure versions are never reused.',
  'Nếu phiên bản lặp? Dùng mã lượt giữ duy nhất.~What if versions repeat? Use unique reservation IDs.',
  'Có khóa toàn bảng không? Không cần cho điều kiện trên một khóa.~Lock the whole table? A single-key condition needs no global lock.',
  'Hai ghế cùng lúc? Cần cơ chế giao dịch cho cả hai.~Two seats together? Use a transaction covering both.',
];
import { moduleOf, q } from './_chung.mjs';

import { quick } from './_mau.mjs';
export default moduleOf(import.meta.url, '3.4 Bảng dùng chung giữa các luồng', 'ConcurrentHashMap', [
  q('Kết quả tải trống~Empty load result',
    'Bộ nhớ đệm gọi hàm tải khi chưa có khóa. Hãy dự đoán số lượt tải.~A cache calls a loader for missing keys. Predict the number of loads.',
    'var map=new ConcurrentHashMap<String,String>();\nfor(int i=0;i<2;i++) map.computeIfAbsent("x",k->{calls++; return null;});\nSystem.out.println(calls+" "+map.size());',
    ['1 1','1 0','2 1'],
    'Lần đầu hàm trả null nên không ghi mục.~The first call returns null, so no entry is installed. / Lần hai vẫn thiếu khóa và gọi lại hàm.~The key is still absent on the second call, so the loader runs again.',
    'computeIfAbsent không lưu giá trị null.~computeIfAbsent never stores a null result.',
    'Lưu Optional.empty để nhớ kết quả trống, nhưng cần chính sách hết hạn.~Store Optional.empty to cache misses, with an expiration policy.',
    {members:'static int calls;',sample:"var map=new ConcurrentHashMap<String,String>(); map.computeIfAbsent(\"x\",k->\"v\"); System.out.println(map.size());"}),
  q('Xóa có điều kiện~Conditional removal',
    'Một yêu cầu dọn dẹp giữ bản cũ của trạng thái. Dự đoán tác dụng khi giá trị đã đổi.~A cleanup task holds a stale state. Predict what happens after the value changes.',
    'var map=new ConcurrentHashMap<String,Integer>();\nmap.put("x",1);\nint old=map.get("x");\nmap.put("x",2);\nSystem.out.println(map.remove("x",old)+" "+map.get("x"));',
    ['true null','true 2','false null'],
    'old giữ 1, trong bảng hiện là 2.~old holds 1 while the map now holds 2. / remove với hai đối số chỉ xóa nếu giá trị khớp.~Two-argument remove deletes only if the value matches.',
    'Chỉ nhìn khóa bỏ qua điều kiện giá trị.~Checking only the key misses the value condition.',
    'Dùng phiên bản tăng dần để phát hiện giá trị đổi rồi quay lại như cũ, đổi lại cần thêm dữ liệu.~A version counter detects changes back to the old value but adds state.',
    {sample:"var m=new ConcurrentHashMap<String,Integer>(); m.put(\"x\",1); System.out.println(m.remove(\"x\",1));"}),
  q('Một lần tải lại~Reloading a value',
    'Nhóm muốn phân biệt thời điểm gọi hàm tạo và thời điểm ghi giá trị vào bảng.~A team distinguishes value construction from insertion into a map.',
    'var m=new ConcurrentHashMap<String,String>();\nm.put("x","old");\nm.putIfAbsent("x",load());\nm.computeIfAbsent("x",k->load());\nSystem.out.println(calls+" "+m.get("x"));',
    ['0 old','2 old','1 new'],
    'Java tính đối số load() trước khi vào putIfAbsent.~Java evaluates load() before entering putIfAbsent. / Khóa có sẵn nên không ghi đè và computeIfAbsent bỏ qua hàm tạo.~The key already exists, so the value stays and computeIfAbsent skips its callback.',
    'Ghi có điều kiện không đồng nghĩa với tính đối số có điều kiện.~Conditional insertion does not make argument evaluation conditional.',
    'Dùng computeIfAbsent để trì hoãn tạo giá trị, nhưng tránh làm việc chậm trong hàm.~Use computeIfAbsent for lazy construction but keep the callback short.',
    {members:'static int calls;\nstatic String load(){ calls++; return "new"; }',sample:"var m=new ConcurrentHashMap<String,String>(); m.computeIfAbsent(\"x\",k->load()); System.out.println(m.get(\"x\"));"}),
  quick("Lượt thử đầu tiên~First retry",
    "Dịch vụ ghi số lần chạy lại của mỗi tác vụ. Hai lần chạy lại liên tiếp chỉ hiện một lượt.~A service tracks retries per job. Two consecutive retries appear as a single attempt.",
    "Bạn nhập các mã tác vụ trên một dòng, cách nhau bằng dấu cách. Tăng đếm bằng một thao tác nguyên tử và in số mới sau từng lượt.~Read job IDs. Increment atomically and print the new count after each retry.",
    ["a b a","x","y y y","a A a"],
    "Retries",
    "cập nhật số lượt~updates retry counts",
    "        var counts = new java.util.concurrent.ConcurrentHashMap<String, Integer>();\n        while (in.hasNext()) System.out.println(Retries.bump(counts, in.next()));",
    "import java.util.concurrent.ConcurrentHashMap;\n\nfinal class Retries {\n    static int bump(ConcurrentHashMap<String, Integer> counts, String key) {\n        //>> int updated = counts.getOrDefault(key, 0) + 1; ⏎ counts.put(key, 1); ⏎ return counts.get(key);\n        int initial = 1;\n        int updated = counts.merge(key, initial, Integer::sum);\n        return updated;\n        //<<\n    }\n}",
    ["Integer::sum","Math::max"],
    "Lần thứ hai của a đưa đếm lên 2.~The second occurrence of a raises its count to 2.",
    ["Xác định giá trị đầu tiên.~Identify the initial value.","Chọn phép kết hợp cho khóa đã có.~Choose a combining operation for existing keys.","Dùng kết quả của lần cập nhật.~Use the update result.","updated lần lượt nhận 1, 1, 2.~updated takes values 1, 1 and 2."],
    "Math.max giữ 1 ở lượt cuối.~Math.max leaves the last count at 1.",
    "LongAdder thích hợp khi chỉ cần tổng sau khi ghi xong.~LongAdder suits totals read after updates finish.",
    "Không tách đọc và ghi thành hai lời gọi.~Do not split the read and write.", {kind:'r'}),
  lesson("c",
    35,
    "Hai lượt nhận cùng việc~Double claim",
    "Bạn nhập một dòng gồm mã việc và hai tên khác nhau. Main cho cả hai luồng đọc trạng thái trước khi ghi. Người thứ nhất ghi xong thì người thứ hai mới được tiếp tục. Sửa Claims để đúng một người nhận việc và người đó giữ quyền. Giữ điểm dừng và thứ tự chạy. Mỗi luồng trả true nếu nhận được việc. Main in hai cờ và người giữ.~Enter a job ID and two distinct names on one line. It forces both threads to read before writing, lets the first write, then releases the second. Repair Claims so exactly one worker wins and retains ownership. Preserve the pause point and schedule. Each thread returns true on success. Main prints both flags and the owner.",
    ["job red blue","task west east","x a b","q p z"],
    {
"Main.java":`import java.util.Scanner;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.FutureTask;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner in = new Scanner(System.in);
        String job = in.next();
        String first = in.next();
        String second = in.next();
        Claims claims = new Claims();
        CountDownLatch bothRead = new CountDownLatch(2);
        CountDownLatch releaseSecond = new CountDownLatch(1);
        FutureTask<Boolean> a = new FutureTask<>(() -> claims.claim(job, first, () -> {
            bothRead.countDown();
            bothRead.await();
        }));
        FutureTask<Boolean> b = new FutureTask<>(() -> claims.claim(job, second, () -> {
            bothRead.countDown();
            releaseSecond.await();
        }));
        Thread.ofVirtual().start(a);
        Thread.ofVirtual().start(b);
        boolean won = a.get();
        releaseSecond.countDown();
        System.out.println(won + " " + b.get() + " " + claims.owner(job));
    }
}`,
"Claims.java":`import java.util.concurrent.ConcurrentHashMap;

final class Claims {
    interface Pause {
        void stop() throws InterruptedException;
    }

    private final ConcurrentHashMap<String, String> owners = new ConcurrentHashMap<>();

    boolean claim(String job, String worker, Pause pause) throws InterruptedException {
        if (owners.containsKey(job)) return false;
        pause.stop();
        //>> owners.put(job, worker); ⏎ return true;
        return owners.putIfAbsent(job, worker) == null;
        //<<
    }

    String owner(String job) {
        return owners.get(job);
    }
}`
},
    ["Claims.java","owners.putIfAbsent(job, worker) == null","owners.put(job, worker) == null"],
    ["Theo dõi hai lần gọi claim. Cả hai đọc khóa vắng rồi dừng ở hook, điểm gọi do Main tiêm vào. CountDownLatch là chốt mở khi bộ đếm về 0. Nó bảo đảm hai lượt đọc xong trước lần ghi đầu.~Follow both claim calls. Both see the missing key and pause at an injected hook. CountDownLatch opens when its count reaches zero. It ensures both reads finish before the first write.","Sau khi người đầu ghi xong, biến cục bộ của người sau vẫn chứa kết quả cũ. Đây là lỗi kiểm tra rồi hành động. Hai thao tác riêng an toàn vẫn có thể tạo một chuỗi sai.~After the first write, the second worker still holds its old observation. This is a check-then-act bug. Two individually safe operations can form an unsafe sequence.","Gộp quyết định vào putIfAbsent. Phép này chỉ ghi khi thiếu và trả giá trị trước đó. ConcurrentHashMap cấm null nên kết quả null xác nhận chính lượt này đã ghi. Đọc lại chủ sở hữu để kiểm cả hai điều kiện.~Use putIfAbsent to combine the decision and update. It inserts only when absent and returns the previous value. ConcurrentHashMap forbids null values, so null confirms this call inserted. Read ownership again to check both conditions."],
    "Dùng put rồi so null khiến cờ thứ hai đúng là false nhưng chủ sở hữu bị ghi đè. Ca job red blue bắt được bản vá này ngay cả khi chỉ nhìn cờ tưởng đã sửa xong.~Checking the return of put gives a false second flag but overwrites the owner. The job red blue case catches this patch even though the flags look correct.",
    "Có thể dùng khóa chung quanh phần kiểm tra và ghi sau điểm dừng. Cách đó tuần tự hóa cả việc khác. Không giữ khóa khi chờ hai luồng tới chốt vì sẽ kẹt.~A shared lock can protect a fresh check and write after the pause. It serializes unrelated jobs. Holding the lock while waiting for both arrivals would deadlock.",
    {probe:'output'}),
  lesson("e",
    20,
    "Lỗi khi tải lại~Reload defects",
    "Viết Checks.accept kiểm kho dùng ConcurrentHashMap. get nhận mã và hàm tải. Nếu có giá trị, trả giá trị cũ và không gọi hàm. Nếu thiếu, gọi đúng một lần. Kết quả null không lưu. Main đọc một mã và thử một bản đúng cùng ba bản lỗi. Kiểm cả số lượt gọi và giá trị.~Write Checks.accept for a ConcurrentHashMap store. get takes a key and loader. On a hit return the stored value without calling the loader. On a miss call it once. Do not cache null. Main reads one key and tests a correct version and three faulty versions. Check calls and values.",
    ["x","blue","empty","again"],
    {
"Main.java":`public class Main {
    public static void main(String[] args) {
        String key = new java.util.Scanner(System.in).next();
        for (int mode = 0; mode < 4; mode++) {
            Store store = new Store(mode);
            System.out.println(Checks.accept(store, key) ? "PASS" : "FAIL");
        }
    }
}`,
"Store.java":`import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;

final class Store {
    private final int mode;
    private final ConcurrentHashMap<String, String> data = new ConcurrentHashMap<>();

    Store(int mode) {
        this.mode = mode;
    }

    String get(String key, Supplier<String> loader) {
        if (mode == 1) return loader.get();
        if (mode == 2 && data.containsKey(key)) loader.get();
        if (mode == 3 && data.containsKey(key)) return data.get(key);
        String result = data.computeIfAbsent(key, k -> loader.get());
        if (mode == 3 && result == null) data.put(key, "");
        return result;
    }
}`,
"Checks.java":`import java.util.concurrent.atomic.AtomicInteger;

final class Checks {
    static boolean accept(Store store, String key) {
        //>> return true;
        if (store.get(key, () -> null) != null) return false;
        AtomicInteger calls = new AtomicInteger();
        String first = store.get(key, () -> {
            calls.incrementAndGet();
            return "one";
        });
        String second = store.get(key, () -> {
            calls.incrementAndGet();
            return "two";
        });
        return "one".equals(first) && first.equals(second) && calls.get() == 1;
        //<<
    }
}`
},
    ["Checks.java","if (store.get(key, () -> null) != null) return false;","// skip missing value"],
    ["Bắt đầu bằng lần tải trả null. Lần tiếp theo phải thử lại. Nếu chỉ thử dữ liệu luôn có giá trị, lỗi giữ kết quả trống sẽ lọt qua.~Start with a null load. The next lookup must retry. Testing only successful loads would miss cached absence.","Dùng AtomicInteger làm bộ đếm có thể sửa bên trong hàm tải. Đếm lượt của lần tải thành công và lượt đọc trúng. Tách giá trị trả về khỏi tác dụng phụ.~Use AtomicInteger as a mutable counter inside the loader. Count successful loads and hits. Distinguish the returned value from side effects.","Đổi giá trị mà hàm tải sẽ trả ở lượt ba. Kho đúng vẫn trả giá trị của lượt hai. Kiểm số lượt để phát hiện gọi thừa ngay cả khi giá trị cũ được giữ.~Change the loader result on the third access. A correct store still returns the second value. Check the count to catch redundant loads even if the old value survives."],
    "Bỏ lần đầu trả null khiến bản cuối qua nhầm với mã x. Nó chỉ sai khi có một lần tải thất bại trước đó.~Skipping the null load lets the last implementation pass on x. It fails only after an unsuccessful load.",
    "Có thể dùng đối tượng giả lưu lịch sử từng mã. Cách đó hữu ích khi kiểm nhiều khóa nhưng dài hơn bộ đếm cho một khóa.~A fake loader can retain per-key history. It helps when checking multiple keys but is longer than a single counter."),
  lesson("g",
    35,
    "Hủy lượt giữ chỗ cũ~Stale reservation cleanup",
    "Phỏng vấn. Bước đầu hủy theo mã ghế. Bước sau tác vụ dọn nhận mã và phiên bản cũ, chỉ được xóa nếu phiên bản vẫn khớp. Bạn nhập các lệnh trên một dòng. Với PUT và CANCEL, bạn ghi mã ghế rồi đến số phiên bản kiểu int. Với GET, bạn chỉ cần ghi mã ghế. In cờ thành công khi hủy, phiên bản hoặc MISS khi đọc. Dùng một phép cập nhật nguyên tử trên ConcurrentHashMap.~Interview. First cancel by seat. Then a cleanup task receives a seat and an old version and may delete only if the version still matches. Enter PUT seat number, CANCEL seat number and GET seat. Numbers are ints. Print cancellation success and the version or MISS on reads. Use one atomic ConcurrentHashMap update.",
    ["PUT a 1 PUT a 2 CANCEL a 1 GET a","PUT b 9 CANCEL b 9 GET b","CANCEL x 0 GET x","PUT a 500 CANCEL a 500 GET a"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Seats seats = new Seats();
        while (in.hasNext()) {
            String op = in.next();
            String key = in.next();
            switch (op) {
                case "PUT" -> seats.reserve(key, in.nextInt());
                case "CANCEL" -> System.out.println(seats.cancel(key, in.nextInt()));
                case "GET" -> System.out.println(seats.lookup(key));
            }
        }
    }
}`,
"Seats.java":`import java.util.concurrent.ConcurrentHashMap;

final class Seats {
    private final ConcurrentHashMap<String, Integer> data = new ConcurrentHashMap<>();

    void reserve(String seat, int version) {
        data.put(seat, version);
    }

    boolean cancel(String seat, int version) {
        //>> return data.remove(seat) != null;
        return data.remove(seat, version);
        //<<
    }

    String lookup(String seat) {
        Integer version = data.get(seat);
        return version == null ? "MISS" : version.toString();
    }
}`
},
    ["Seats.java","data.remove(seat, version)","data.remove(seat) != null"],
    ["Đọc lệnh đầu. Yêu cầu dọn nhắm phiên bản 1 nhưng bảng đã có phiên bản 2. Xóa theo ghế sẽ làm mất lượt giữ mới.~Trace the first sequence. Cleanup targets version one but the map already holds version two. Deleting by seat would lose the newer reservation.","Tách kiểm tra khỏi ghi tạo khe cho luồng khác chen vào. Dùng remove hai đối số để so và xóa trong cùng thao tác. Kết quả boolean cho biết có xóa hay không.~Separating comparison and deletion allows another thread to intervene. Two-argument remove checks and deletes in one operation. Its boolean reports whether deletion happened.","Thử ghế trống, phiên bản khớp và phiên bản đã đổi.~Check absent keys, matching versions and replaced versions. Include a large number to avoid relying on Integer caching for reference comparisons."],
    "Xóa theo ghế làm mất phiên bản 2 ở ca đầu.~Removing by key fails the first case by deleting version two. Checking with get before removal can still fail under concurrency.",
    "compute phù hợp khi quyết định dựa trên nhiều trường. Với một phiên bản, remove hai đối số thể hiện rõ hơn ý định.~Use compute for decisions based on multiple fields. Two-argument remove expresses a single-version condition more clearly.",
    {extra:talk})
]);
