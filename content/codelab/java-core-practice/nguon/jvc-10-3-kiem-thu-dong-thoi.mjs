import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '10.3 Kiểm thử đồng thời', 'Kiểm thử đồng thời', [
  check("Hai lượt đặt cùng mã~Duplicate reservation tests",
    "Hai nhân viên đặt cùng một mã phiếu. Hệ thống từng cấp hai chỗ cho một mã, làm khách khác mất lượt.~Two clerks reserve the same ticket. The service once allocated two seats to one ID, displacing another customer.",
    "Bạn nhập mã phiếu đầu tiên. Hãy kiểm hai lượt đồng thời cùng mã và một lượt khác mã. Chỉ một lượt cùng mã được nhận. Main in PASS cho bản đúng và FAIL cho từng bản lỗi.~Enter the first ticket ID. Test two concurrent reservations of that ID and a later reservation of another ID. Exactly one duplicate may succeed. Main prints PASS for the correct version and FAIL for each faulty version.",
    ["7","0","12"],
    "Seat",
    "boolean reserve(java.util.Set<Integer> seats, int id)",
    "    static boolean good(java.util.Set<Integer> seats, int id) {\n        return seats.add(id);\n    }\n\n    static boolean first(java.util.Set<Integer> seats, int id) {\n        seats.add(id);\n        return true;\n    }\n\n    static boolean second(java.util.Set<Integer> seats, int id) {\n        return seats.isEmpty() && seats.add(id);\n    }\n\n    static boolean third(java.util.Set<Integer> seats, int id) {\n        return false;\n    }",
    "        var seats = java.util.concurrent.ConcurrentHashMap.<Integer>newKeySet();\n        var gate = new java.util.concurrent.CountDownLatch(1);\n        try (var pool = java.util.concurrent.Executors.newFixedThreadPool(2)) {\n            var a = pool.submit(() -> {\n                gate.await();\n                return candidate.reserve(seats, seed);\n            });\n            var b = pool.submit(() -> {\n                gate.await();\n                return candidate.reserve(seats, seed);\n            });\n            gate.countDown();\n            return (a.get() != b.get()) && candidate.reserve(seats, seed + 1);\n        } catch (Exception e) {\n            return false;\n        }",
    ["candidate.reserve(seats, seed + 1)","true"],
    "Mã 7 chỉ được nhận một lần. Mã 8 vẫn được nhận. Ba bản lỗi vi phạm ít nhất một điều.~ID 7 succeeds once. ID 8 still succeeds. Each faulty version violates at least one condition.",
    ["Tạo tập an toàn cho nhiều luồng.~Create a thread-safe set.","Mở chốt chung cho hai tác vụ.~Release both tasks from one gate.","Đếm lượt thành công mà không giả định ai thắng.~Count successes without assuming a winner.","Kết quả của a và b khác nhau ở bản đúng.~The correct implementation gives distinct results for a and b."],
    "Bỏ lượt mã 8 khiến bản chỉ nhận một mã vượt qua.~Skipping ID 8 lets the single-ID implementation pass.",
    "Có thể dùng hai Thread và join nếu không cần Future.~Use two threads and join when futures are unnecessary.",
    "Chốt xuất phát không ép mọi thao tác xen kẽ theo một thứ tự cố định.~A start gate does not force a particular interleaving."),]);
