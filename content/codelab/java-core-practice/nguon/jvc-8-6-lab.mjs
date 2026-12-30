import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz } from './_mau.mjs';

export default moduleOf(import.meta.url, '8.6 Lab · Kho theo vùng', 'Lab · Kho theo vùng', [
  ex("lab",
    75,
    "Kho phân vùng~Sharded inventory",
    "Kho giao hàng cần nhận cập nhật từ hai nhân viên. Nếu một người ghi đè số liệu của người kia, báo cáo cuối ca thiếu hàng.~A warehouse receives updates from two workers. Overwriting another worker’s update understates stock at closing.",
    "Bước 1 tạo hai vùng chứa số nguyên. Bước 2 cho hai luồng cùng cập nhật sau khi chốt mở. Bước 3 đọc báo cáo sau join. Bạn nhập hai cặp vùng 0 hoặc 1 và số lượng 0–100. In tổng vùng 0 rồi vùng 1.~Create two integer shards. Release two writers from a common latch, then report after joining both. Enter two pairs of shard ID 0 or 1 and quantity 0–100. Print shard totals in order.",
    ["0 3 0 4","1 5 0 2","1 2 1 4","0 0 1 1"],
    {"Stock":"lưu hai vùng~holds two shards","Worker":"nhận một lượt cập nhật~applies one update","Change":"giữ dữ liệu nhập~holds input"},
    {"Main.java":"import java.util.Scanner;\nimport java.util.concurrent.CountDownLatch;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        var in = new Scanner(System.in);\n        var stock = new Stock();\n        var gate = new CountDownLatch(1);\n        var a = new Worker(stock, gate, new Change(in.nextInt(), in.nextInt()));\n        var b = new Worker(stock, gate, new Change(in.nextInt(), in.nextInt()));\n        Thread first = Thread.ofVirtual().start(a);\n        Thread second = Thread.ofVirtual().start(b);\n        gate.countDown();\n        first.join();\n        second.join();\n        System.out.println(stock.total(0) + \" \" + stock.total(1));\n    }\n}","Change.java":"record Change(int shard, int amount) {}","Stock.java":"import java.util.concurrent.atomic.AtomicInteger;\n\nfinal class Stock {\n    private final AtomicInteger[] totals = {new AtomicInteger(), new AtomicInteger()};\n\n    void add(Change change) {\n        //>> // TODO\n        totals[change.shard()].addAndGet(change.amount());\n        //<<\n    }\n\n    int total(int index) {\n        return totals[index].get();\n    }\n}","Worker.java":"import java.util.concurrent.CountDownLatch;\n\nrecord Worker(Stock stock, CountDownLatch gate, Change change) implements Runnable {\n    public void run() {\n        try {\n            gate.await();\n            //>> // TODO\n            stock.add(change);\n            //<<\n        } catch (InterruptedException e) {\n            Thread.currentThread().interrupt();\n        }\n    }\n}"},
    ["Stock","addAndGet(change.amount())","set(change.amount())"],
    "Cả hai người ghi vào vùng 0 nên vùng này có 7, còn vùng 1 vẫn trống.~Both updates target shard zero, giving 7. Shard one stays empty.",
    ["Chọn vùng bằng chỉ số.~Select a shard by index.","Dùng bộ đếm nguyên tử riêng cho mỗi vùng.~Use an atomic counter per shard.","Mở chốt khi cả hai tác vụ đã được tạo rồi chờ chúng hoàn tất.~Open the gate after creating both tasks and wait for completion.","Hai khoản 3 và 4 cộng vào cùng ô. Tổng sau join là 7 bất kể thứ tự.~The two increments share one slot. After joining, the sum is 7 in either order."],
    "Ghi đè làm mất một khoản ở ca đầu.~Overwriting loses one update in the first case.",
    "Dùng khóa chung khi cần cập nhật nhiều vùng trong một giao dịch.~Use a shared lock for multi-shard transactions.",
    "Đừng in từ luồng ghi.~Keep output in the reporting thread."),]);
