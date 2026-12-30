import { incidents } from './_su-co.mjs';
import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '8.4 Khoá tường minh', 'Khoá tường minh', [
  ex("r",
    8,
    "Độ sâu giữ khóa~Lock depth",
    "Một dịch vụ gọi lồng hai hàm dùng cùng khóa. Báo cáo chỉ ghi khóa đang bận nên không phát hiện thiếu unlock.~A service nests two calls on the same lock. A busy flag hides a missing unlock.",
    "Bạn nhập số lần lấy khóa từ 0 đến 5. Trả số lần luồng hiện tại giữ khóa. Main tự giải phóng sau khi in.~Enter the acquisition count from 0 to 5. Return the current thread’s hold count. Main releases it afterward.",
    ["2","0","5"],
    {"Locks":"thực hiện depth cho dữ liệu đã nhập~implements depth for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var lock = new java.util.concurrent.locks.ReentrantLock();\n        int n = in.nextInt();\n        for (int i = 0; i < n; i++) lock.lock();\n        System.out.println(Locks.depth(lock));\n        while (lock.isHeldByCurrentThread()) lock.unlock();\n    }\n}","Locks.java":"final class Locks {\n    static int depth(java.util.concurrent.locks.ReentrantLock lock) throws Exception {\n        //>> return lock.isLocked() ? 1 : 0;\n        if (!lock.isHeldByCurrentThread()) return 0;\n        int count = lock.getHoldCount();\n        return count;\n        //<<\n    }\n}"},
    ["Locks","getHoldCount()","getQueueLength()"],
    "Hai lần lấy cùng khóa cho độ sâu 2.~Two acquisitions produce depth 2.",
    ["Tìm loại khóa trong Main.~Inspect the lock type.","Phân biệt số người chờ và số lượt giữ.~Distinguish queue length from hold count.","Đọc số lượt của luồng hiện tại.~Read the current thread’s hold count.","count nhận 2 trước khi Main giải phóng.~count is 2 before Main releases the lock."],
    "Đếm người chờ trả 0 ở ca đầu.~Counting waiters returns zero in case one.",
    "Dùng isHeldByCurrentThread khi chỉ cần cờ.~Use isHeldByCurrentThread for a boolean check.",
    "Không tự thay đổi khóa.~Do not mutate the lock."),

  ex("c",
    20,
    "Khóa còn giữ sau lỗi~Lock retained after failure",
    "Nhóm kho thấy thao tác sau thất bại khi một yêu cầu âm bị từ chối. Kiểm tra số lượt giữ khóa ngay sau mỗi lần gọi.~A warehouse sees later failures after rejecting negative requests. Inspect lock ownership after each call.",
    "Bạn nhập một số int. Hãy tăng số không âm thêm một, trả -1 cho số âm và luôn trả khóa. Main in kết quả rồi số lượt giữ còn lại.~Enter an int. Increment nonnegative values, return -1 for negatives and always release the lock. Main prints the result and remaining holds.",
    ["-2","1","0"],
    {"Update":"thực hiện apply cho dữ liệu đã nhập~implements apply for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var lock = new java.util.concurrent.locks.ReentrantLock();\n        System.out.println(Update.apply(lock, in.nextInt()));\n        System.out.println(lock.getHoldCount());\n    }\n}","Update.java":"final class Update {\n    static int apply(java.util.concurrent.locks.ReentrantLock lock, int n) throws Exception {\n        //>> lock.lock(); ⏎ if (n < 0) return -1; ⏎ lock.unlock(); ⏎ return n + 1;\n        lock.lock();\n        try {\n            return n < 0 ? -1 : n + 1;\n        } finally {\n            lock.unlock();\n        }\n        //<<\n    }\n}"},
    ["Update","lock.unlock();","if (n >= 0) lock.unlock();"],
    "-2 bị từ chối nên kết quả là -1. Số 0 cho biết không còn lượt giữ.~The rejected -2 yields -1. Zero means no holds remain.",
    ["Đọc nhánh trả sớm trong mã cũ.~Find the early return in the old version.","Kiểm số lượt giữ sau nhánh đó.~Check the hold count afterward.","Giải phóng trong finally sau khi đã lấy khóa.~Release in finally after acquisition.","Với -2, return chuẩn bị -1 rồi finally giảm số lượt về 0.~For -2, finally reduces holds to zero before returning -1."],
    "Chỉ mở khóa khi n không âm làm ca đầu giữ lại một lượt.~Conditional release leaves a hold in case one.",
    "Dùng synchronized khi không cần điều kiện chờ riêng.~Use synchronized when separate conditions are unnecessary.",
    "Đầu vào từ -100 đến 100.~Input ranges from -100 to 100.",
    {probe:'output'}),
  incidents['8-4'],
]);
