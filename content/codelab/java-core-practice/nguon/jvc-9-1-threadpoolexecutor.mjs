import { incidents } from './_su-co.mjs';
import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '9.1 ThreadPoolExecutor', 'ThreadPoolExecutor', [
  ex("r",
    8,
    "Hàng chờ của bộ chạy việc~Executor backlog",
    "Nhân viên trực nhầm số luồng với số việc chờ. Họ mở thêm máy khi hàng chờ đang trống.~Operators mistake worker count for backlog. They add capacity even when no work is queued.",
    "Bạn nhập số việc từ 0 đến 6. Main giữ một luồng bằng chốt rồi gửi từng việc. Trả số mục trong hàng chờ.~Enter 0–6 jobs. Main blocks one worker on a latch and submits the jobs. Return the queued count.",
    ["3","0","6"],
    {"Pool":"thực hiện queued cho dữ liệu đã nhập~implements queued for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var gate = new java.util.concurrent.CountDownLatch(1);\n        var pool = new java.util.concurrent.ThreadPoolExecutor(1, 1, 0, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.ArrayBlockingQueue<>(8));\n        try (pool) {\n            pool.execute(() -> {\n                try {\n                    gate.await();\n                } catch (InterruptedException e) {\n                    Thread.currentThread().interrupt();\n                }\n            });\n            for (int i = 0, n = in.nextInt(); i < n; i++) {\n                pool.execute(() -> {});\n            }\n            System.out.println(Pool.queued(pool));\n            gate.countDown();\n        }\n    }\n}","Pool.java":"final class Pool {\n    static int queued(java.util.concurrent.ThreadPoolExecutor pool) throws Exception {\n        //>> return pool.getPoolSize();\n        var queue = pool.getQueue();\n        int waiting = queue.size();\n        return waiting;\n        //<<\n    }\n}"},
    ["Pool","queue.size()","pool.getActiveCount()"],
    "Ba việc mới đều phải đợi luồng duy nhất.~All three jobs wait for the single worker.",
    ["Xem giới hạn luồng.~Inspect the worker limit.","Tìm hàng đợi trong pool.~Locate the queue.","Đếm mục đang chờ trước khi mở chốt.~Count queued jobs before releasing the latch.","waiting nhận 3 trong khi pool chỉ có một luồng.~waiting is 3 while the pool has one worker."],
    "Đếm luồng đang chạy cho sai kết quả ở ca đầu.~Counting active workers fails case one.",
    "Dùng getTaskCount khi cần tổng lượt giao việc.~Use getTaskCount for overall submissions.",
    "Không lấy việc ra khỏi hàng.~Do not remove queued tasks."),

  ex("c",
    20,
    "Phản hồi khi hàng đầy~Full queue response",
    "Bộ nhận việc báo đã nhận dù hàng chờ đã đầy. Người gửi vẫn chờ kết quả của tác vụ bị từ chối.~A dispatcher confirms submissions despite a full queue. Clients wait for work that was rejected.",
    "Bạn nhập sức chứa từ 1 đến 5. Main khóa luồng duy nhất và lấp đầy hàng chờ. Hàm submit thử giao một việc nữa, trả BUSY khi bị từ chối. Main in trạng thái và số việc còn chờ.~Enter capacity from 1 to 5. Main blocks the sole worker and fills the queue. Submit one more task and return BUSY on rejection. Main prints status and queued count.",
    ["2","1","5"],
    {"Offer":"thực hiện submit cho dữ liệu đã nhập~implements submit for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        int size = in.nextInt();\n        var gate = new java.util.concurrent.CountDownLatch(1);\n        var pool = new java.util.concurrent.ThreadPoolExecutor(1, 1, 0, java.util.concurrent.TimeUnit.SECONDS, new java.util.concurrent.ArrayBlockingQueue<>(size));\n        try (pool) {\n            pool.execute(() -> {\n                try {\n                    gate.await();\n                } catch (InterruptedException e) {\n                    Thread.currentThread().interrupt();\n                }\n            });\n            for (int i = 0; i < size; i++) {\n                pool.execute(() -> {});\n            }\n            System.out.println(Offer.submit(pool) + \" \" + pool.getQueue().size());\n            gate.countDown();\n        }\n    }\n}","Offer.java":"final class Offer {\n    static String submit(java.util.concurrent.ThreadPoolExecutor pool) throws Exception {\n        //>> return \"OK\";\n        try {\n            pool.execute(() -> {});\n            return \"OK\";\n        } catch (java.util.concurrent.RejectedExecutionException e) {\n            return \"BUSY\";\n        }\n        //<<\n    }\n}"},
    ["Offer","return \"BUSY\";","return \"OK\";"],
    "Hai việc đã chờ nên lượt mới bị từ chối. Hàng vẫn có hai việc.~Two jobs are waiting, so the next is rejected. Both remain queued.",
    ["Đọc giới hạn worker và hàng.~Read the pool and queue limits.","Kiểm chính sách từ chối mặc định.~Inspect the default rejection policy.","Bắt riêng lỗi từ chối.~Catch rejection specifically.","Với sức chứa 2, execute ném lỗi trước khi thêm việc.~With capacity 2, execute throws before enqueueing."],
    "Luôn trả OK làm sai ca đầu.~Always reporting OK fails case one.",
    "Chọn chính sách chạy tại bên gửi nếu có thể chịu tải ngược.~Use caller-runs when backpressure is acceptable.",
    "Không đổi chính sách của pool.~Keep the pool policy.",
    {probe:"output"}),
  incidents['9-1'],
]);
