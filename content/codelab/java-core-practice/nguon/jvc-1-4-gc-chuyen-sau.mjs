import { moduleOf, q } from './_chung.mjs';
import { exercise as ex, check } from './_mau.mjs';
export default moduleOf(import.meta.url, '1.4 Thu gom rác', 'GC · References', [
  q('Yêu cầu dọn dẹp~Cleanup request',
    'Bạn thấy ứng dụng gọi System.gc() trước khi kiểm tra bộ nhớ. Chọn kết luận có cơ sở.~An application calls System.gc() before checking memory. Identify the justified conclusion.',
    'Object value = new Object();\nvar ref = new WeakReference<>(value);\nSystem.gc();\nSystem.out.println(ref.get() == value);\nReference.reachabilityFence(value);',
    ['Mọi tham chiếu yếu đã bị xóa.~All weak references were cleared.','GC đã chạy toàn bộ vùng nhớ.~A full collection definitely ran.','Đối tượng được giữ tới hết tiến trình.~The object survives until process exit.'],
    'Theo dõi tham chiếu mạnh value đến hàng rào reachabilityFence.~Follow the strong reference value up to reachabilityFence. / Đối tượng còn sống tại phép so sánh. System.gc chỉ là yêu cầu.~The object is live at comparison time. System.gc is only a request.',
    'Tham chiếu yếu không khiến đối tượng mất đường dẫn mạnh.~A weak reference does not remove a strong path.',
    'Thử với hàng đợi tham chiếu giúp quan sát việc xóa, nhưng không có hạn chót chắc chắn.~A reference queue can observe clearing but gives no guaranteed deadline.',
    {kind:'log',answer:'value vẫn giữ đối tượng.~value keeps the object alive.',ask:'Điều gì giải thích kết quả?~What explains the result?'}),
  q('Hàng đợi trống~An empty queue',
    'Bạn đang thử quy trình dọn mục đã hết hạn mà không chờ bộ thu gom rác (GC).~You test cleanup of expired entries without waiting for garbage collection (GC).',
    'var queue = new ReferenceQueue<Object>();\nObject target = new Object();\nvar ref = new WeakReference<>(target,queue);\nref.clear();\nSystem.out.println((ref.get()==null)+" "+(queue.poll()==null));\nReference.reachabilityFence(target);',
    ['true false','false true','false false'],
    'clear xóa đối tượng được tham chiếu.~clear removes the referent. / Lệnh này không tự đưa tham chiếu vào hàng đợi. poll trả null trong lần thử này.~It does not enqueue the reference. poll returns null in this run.',
    'Nhầm clear với enqueue khiến kiểm thử chờ mãi.~Confusing clear with enqueue can leave a test waiting indefinitely.',
    'Gọi enqueue để kiểm tra bên tiêu thụ. Cách này chỉ mô phỏng sự kiện.~Call enqueue to test the consumer. That only simulates the event.',
    {sample:"Object target=new Object(); var ref=new WeakReference<>(target); System.out.println(ref.get()==target); Reference.reachabilityFence(target);"}),
  q('Một dòng trong nhật ký~A log entry',
    'Ca trực xem phần dung lượng của một lần thu gom G1. Nhật ký được lấy từ chương trình nhỏ bên dưới. Cách hiển thị tùy bản JVM.~On call, inspect the heap summary of a G1 collection. This log comes from the program below. Formatting varies by JVM.',
    'byte[] bytes = new byte[1024*1024];\nSystem.gc();\nReference.reachabilityFence(bytes);',
    ['Sức chứa trước và sau thu gom.~Capacity before and after collection.','Dung lượng cấp phát mỗi giây.~Allocation per second.','Bộ nhớ riêng của mảng bytes.~Memory used by bytes alone.'],
    'Tìm phần có mũi tên trong dòng Pause Full.~Locate the arrow in the Pause Full line. / Đọc mức dùng trước, mức dùng sau và sức chứa trong ngoặc. Một dòng chưa đủ để kết luận rò rỉ.~Read usage before, usage after and capacity in parentheses. One line cannot establish a leak.',
    'Số trong ngoặc không phải dung lượng vừa giải phóng.~The parenthesized number is not the reclaimed amount.',
    'So nhiều lần thu gom cùng loại để thấy xu hướng. Cần thêm mẫu.~Compare multiple collections of the same type to see a trend. This needs more samples.',
    {kind:'log',flags:['-XX:+UseG1GC','-Xlog:gc=info:stdout:none'],ask:'Cụm số có mũi tên cho biết gì?~What does the arrow group describe?',answer:'Mức dùng vùng nhớ heap trước và sau.~Heap usage before and after.'}),
  ex("a",
    8,
    "Dọn hàng đợi tham chiếu~Reference queue cleanup",
    "Một kho ảnh giữ danh sách tham chiếu yếu. Khi nhiều mục hết hạn, bộ dọn chỉ lấy một mục và để lại phần còn lại.~An image cache holds weak references. Its cleaner handles just one expired entry and leaves the rest queued.",
    "Bạn nhập một số nguyên n từ 0 đến 20 trên một dòng. Main chủ động đưa n tham chiếu vào hàng đợi. Lấy hết bằng poll và trả số đã lấy. Main kiểm hàng còn trống không.~Read n from 0 to 20. Main explicitly enqueues n references. Drain with poll and return the count. Main checks emptiness.",
    ["3","0","1","8"],
    {"Cleanup":"dọn hàng đợi~drains a reference queue"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        int count = in.nextInt();\n        Object target = new Object();\n        var queue = new java.lang.ref.ReferenceQueue<Object>();\n        for (int i = 0; i < count; i++) {\n            new java.lang.ref.WeakReference<>(target, queue).enqueue();\n        }\n        System.out.println(Cleanup.drain(queue));\n        System.out.println(queue.poll() == null);\n        java.lang.ref.Reference.reachabilityFence(target);\n    }\n}","Cleanup.java":"final class Cleanup {\n    static int drain(java.lang.ref.ReferenceQueue<Object> queue) {\n        //>> return 0;\n        int count = 0;\n        while (queue.poll() != null) {\n            count++;\n        }\n        return count;\n        //<<\n    }\n}"},
    ["Cleanup","while (queue.poll() != null)","if (queue.poll() != null)"],
    "Ba mục đã được đưa vào và lấy hết.~Three queued references are removed.",
    ["Đọc cách Main tạo sự kiện.~Inspect event creation in Main.","poll lấy một mục hoặc null.~poll removes one entry or returns null.","Dừng khi thấy null.~Stop on null.","count tăng ba lần rồi poll trả null.~count rises three times before poll returns null."],
    "Dùng if bỏ sót hai mục ở ca đầu.~Using if misses two entries in case one.",
    "Giới hạn số lần dọn khi cần chia đều công việc.~Limit draining for fair scheduling.",
    "Không đợi GC chạy.~Do not wait for garbage collection."),

  check('Dọn theo hạn mức~Bounded draining',
    'Hàng đợi tham chiếu có nhiều mục. Bộ dọn lấy thừa một mục làm mất thông báo cần xử lý.~A reference queue holds multiple entries. Over-draining loses an event that still needs processing.',
    'Viết phép thử cho hàm lấy tối đa limit mục. Main đọc số 1–10 làm hạn mức, thử một bản đúng và ba bản lỗi. Kiểm cả số lấy ra và số còn lại.~Test a drain operation limited to limit entries. Main reads a limit from 1 to 10 and runs one correct and three faulty versions. Verify removals and remaining entries.',
    ['2','1','5','10'],'Drain','int run(java.lang.ref.ReferenceQueue<Object> queue, int limit)',
    `    static int good(java.lang.ref.ReferenceQueue<Object> q, int limit) {
        int count = 0;
        while (count < limit && q.poll() != null) count++;
        return count;
    }

    static int first(java.lang.ref.ReferenceQueue<Object> q, int limit) {
        int count = 0;
        while (q.poll() != null && count < limit) count++;
        return count;
    }

    static int second(java.lang.ref.ReferenceQueue<Object> q, int limit) {
        return good(q, limit + 1);
    }

    static int third(java.lang.ref.ReferenceQueue<Object> q, int limit) {
        return limit;
    }`,
    `        var queue = new java.lang.ref.ReferenceQueue<Object>();
        Object target = new Object();
        for (int i = 0; i <= seed; i++) {
            new java.lang.ref.WeakReference<>(target, queue).enqueue();
        }
        int count = candidate.run(queue, seed);
        boolean oneLeft = queue.poll() != null && queue.poll() == null;
        java.lang.ref.Reference.reachabilityFence(target);
        return count == seed && oneLeft;`,
    ['count == seed && oneLeft','count == seed'],
    'Bản đầu lấy đúng hạn mức và để lại một mục. Ba bản lỗi vi phạm số đếm hoặc trạng thái hàng.~The first version respects the limit and leaves one entry. The others violate the count or queue state.',
    ['Tạo nhiều hơn hạn mức một mục.~Enqueue one more than the limit.','Giữ đối tượng sống trong suốt phép thử.~Keep the target reachable throughout.','Kiểm lần lượt số lấy và lượng dư.~Check removals and remaining entries.','Với seed 2, count phải là 2 và oneLeft phải đúng.~With seed 2, count must be 2 and oneLeft true.'],
    'Chỉ so count cho bản lấy thừa qua ca đầu.~Checking only count accepts the over-draining version in case one.',
    'Dùng hàng đợi giả để kiểm thêm thứ tự nếu ứng dụng có lớp bọc.~Use a fake queue to check order when the application exposes a wrapper.',
    'Tạo sự kiện chủ động, không phụ thuộc lịch GC.~Enqueue explicitly rather than depending on GC timing.'),
]);
