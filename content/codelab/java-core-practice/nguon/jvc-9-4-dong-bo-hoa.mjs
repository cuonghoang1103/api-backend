import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '9.4 Hàng đợi chặn', 'Hàng đợi chặn', [
  ex("r",
    8,
    "Nhận việc ngay~Immediate intake",
    "Quầy nhận hàng in vé mới dù hàng đợi đã đầy. Khách giữ vé nhưng không có ai xử lý.~A desk prints a ticket even when its queue is full. The customer has a ticket that nobody will process.",
    "Bạn nhập sức chứa từ 1 đến 8 và số vé đã có, tối đa bằng sức chứa. Hãy thử thêm vé 99 mà không chờ. Main in trạng thái và số vé trong hàng.~Enter capacity from 1 to 8 and the current ticket count, at most capacity. Try to add ticket 99 without waiting. Main prints acceptance and queue size.",
    ["2 2","4 0","3 2"],
    {"Intake":"thực hiện add cho dữ liệu đã nhập~implements add for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var queue = new java.util.concurrent.ArrayBlockingQueue<Integer>(in.nextInt());\n        for (int i = 0, n = in.nextInt(); i < n; i++) {\n            queue.add(i);\n        }\n        System.out.println(Intake.add(queue, 99) + \" \" + queue.size());\n    }\n}","Intake.java":"final class Intake {\n    static boolean add(java.util.concurrent.BlockingQueue<Integer> queue, int id) throws Exception {\n        //>> queue.offer(id); ⏎ return true;\n        boolean accepted = queue.offer(id);\n        return accepted;\n        //<<\n    }\n}"},
    ["Intake","return accepted;","return true;"],
    "Hai vé đã chiếm cả hai chỗ. Vé 99 bị từ chối nên số vé vẫn là 2.~Two tickets fill both slots. Ticket 99 is rejected and the count stays at 2.",
    ["Đọc giá trị trả về của offer.~Read the result of offer.","Phân biệt từ chối với chờ chỗ trống.~Distinguish rejection from waiting.","Trả trạng thái thật cho quầy.~Propagate the actual status.","Khi hàng đầy, offer trả false và không thêm vé.~On a full queue, offer returns false without adding a ticket."],
    "Trả true khiến quầy in vé không tồn tại.~Always returning true prints a nonexistent ticket.",
    "Dùng put khi bên gửi được phép chờ người nhận.~Use put when producers may wait for consumers.",
    "Trong ca đầy không có luồng lấy vé ra.~There is no consumer in the full case."),

  check("Kiểm hạn mức lượt vào~Admission limit tests",
    "Dịch vụ cho phép quá nhiều lượt tải đồng thời. Nhóm vận hành cần kiểm thử để ngăn lỗi tái diễn.~A service admits too many concurrent downloads. Operators need tests to catch regressions.",
    "Bạn nhập mã lượt đầu. Hãy thử nhận đúng số chỗ, thử vượt giới hạn và xác nhận lượt từ chối không làm giảm số chỗ. Main in PASS cho bản đúng và FAIL cho từng bản lỗi.~Enter the first request ID. Test admission up to capacity, rejection beyond it and preservation of permits on rejection. Main prints PASS for the correct implementation and FAIL for each faulty one.",
    ["10","0","42"],
    "Gate",
    "boolean admit(java.util.concurrent.Semaphore slots, int id)",
    "    static boolean good(java.util.concurrent.Semaphore slots, int id) {\n        return slots.tryAcquire();\n    }\n\n    static boolean first(java.util.concurrent.Semaphore slots, int id) {\n        return true;\n    }\n\n    static boolean second(java.util.concurrent.Semaphore slots, int id) {\n        return slots.tryAcquire(2);\n    }\n\n    static boolean third(java.util.concurrent.Semaphore slots, int id) {\n        boolean ok = slots.tryAcquire();\n        if (!ok) {\n            slots.release();\n        }\n        return ok;\n    }",
    "        var slots = new java.util.concurrent.Semaphore(2);\n        if (!candidate.admit(slots, seed) || !candidate.admit(slots, seed + 1)) {\n            return false;\n        }\n        return !candidate.admit(slots, seed + 2) && slots.availablePermits() == 0;",
    ["slots.availablePermits() == 0","slots.availablePermits() >= 0"],
    "Mã 10 và 11 được nhận. Mã 12 bị từ chối. Bộ kiểm phải phát hiện cả ba bản lỗi.~IDs 10 and 11 enter. ID 12 is rejected. The tests must detect all three defects.",
    ["Tạo hai giấy phép.~Create two permits.","Thử hai lượt liên tiếp.~Try two consecutive admissions.","Kiểm trạng thái sau lượt thứ ba.~Inspect state after the third attempt.","Bản đúng còn 0 giấy phép.~The correct version has no permits left."],
    "Chỉ kiểm kết quả trả về bỏ sót bản không trừ giấy phép.~Checking only return values misses an implementation that consumes no permits.",
    "Có thể thử thêm lượt sau release để kiểm tái sử dụng.~Test another admission after release to check reuse.",
    "Mỗi bản cần một Semaphore riêng.~Use a separate semaphore per implementation."),]);
