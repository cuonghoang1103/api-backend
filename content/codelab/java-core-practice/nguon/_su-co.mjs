import { exercise } from './_mau.mjs';

export const incidents = {};
function incident(id, title, story, task, cases, source, mutate, example, steps, trap, other, note) {
  const files = {};
  const initial = {};
  const labels = {};
  for (const [name, description, java] of source) {
    const file = name + '.java';
    labels[name] = description;
    const code = java.trim();
    files[file] = code.replace(/\/\*old\*\/[\s\S]*?\/\*new\*\//g, '').replaceAll('/*end*/','');
    if (code.includes('/*old*/')) {
      initial[file] = code.replace(/\/\*old\*\/([\s\S]*?)\/\*new\*\/[\s\S]*?\/\*end\*\//g, '$1');
    }
  }
  incidents[id] = exercise('c', 35, title, story, task, cases, labels, files, mutate, example, steps, trap, other, note,
    {initial, probe:'output'});
}
const main = body => ['Main','dựng tình huống và in kết quả~replays the incident and prints the result', `
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner in = new Scanner(System.in);
${body}
    }
}`];
const account = ['Account','giữ số dư và khóa riêng~holds a balance and its lock',`
import java.util.concurrent.locks.ReentrantLock;

final class Account {
    final int id;
    final ReentrantLock lock = new ReentrantLock();
    int balance;

    Account(int id, int balance) {
        this.id = id;
        this.balance = balance;
    }

    void debit(int amount) {
        balance -= amount;
    }

    void credit(int amount) {
        balance += amount;
    }
}`];

incident('10-1','Hai lệnh chuyển tiền ngược chiều~Crossed transfers',
  'Hai chi nhánh chuyển tiền cho nhau. Lệnh nào cũng giữ tài khoản nguồn trước. Người trực thấy cả hai lệnh bị hủy dù số dư đủ.~Two branches transfer money in opposite directions. Each transfer takes its source lock first. Operators see both transfers cancelled despite sufficient funds.',
  'Bạn nhập số dư A, B rồi số tiền chuyển từ A sang B và từ B sang A trên một dòng. Số tiền dương và không vượt số dư ban đầu. Hãy lập thứ tự khóa thống nhất và chuyển đủ hai khoản. Main in số lần phát hiện vòng chờ, số dư A và B. Bản sửa phải cho số vòng chờ bằng 0.~Enter balances A and B, then amounts A to B and B to A on one line. Amounts are positive and within initial balances. Establish a common lock order and execute both transfers. Main prints detected cycles, balance A and balance B. The repaired version must report zero cycles.',
  ['100 80 30 15','40 60 10 10','50 90 50 2'],[
  main(`        Account a = new Account(1, in.nextInt());
        Account b = new Account(2, in.nextInt());
        Transfer first = new Transfer(a, b, in.nextInt());
        Transfer second = new Transfer(b, a, in.nextInt());
        Ledger ledger = new Ledger();
        int cycles = ledger.apply(first, second);
        System.out.println(cycles + " " + a.balance + " " + b.balance);`),
  account,
  ['Transfer','xác định thứ tự khóa và cập nhật hai tài khoản~orders locks and updates both accounts',`
record Transfer(Account source, Account target, int amount) {
    Account first() {
        /*old*/return source;/*new*/return source.id < target.id ? source : target;/*end*/
    }

    Account second() {
        return first() == source ? target : source;
    }

    void execute() {
        Account low = first();
        Account high = second();
        low.lock.lock();
        try {
            high.lock.lock();
            try {
                source.debit(amount);
                target.credit(amount);
            } finally {
                high.lock.unlock();
            }
        } finally {
            low.lock.unlock();
        }
    }
}`],
  ['Ledger','kiểm vòng chờ trước khi chạy hai phiếu~checks for circular waits before execution',`
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;

final class Ledger {
    int apply(Transfer a, Transfer b) throws Exception {
        if (a.first() == b.second() && b.first() == a.second()) {
            return 1;
        }

        CountDownLatch start = new CountDownLatch(1);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var left = pool.submit(() -> run(a, start));
            var right = pool.submit(() -> run(b, start));
            start.countDown();
            left.get();
            right.get();
        }
        return 0;
    }

    private boolean run(Transfer transfer, CountDownLatch start) throws InterruptedException {
        start.await();
        transfer.execute();
        return true;
    }
}`]],['Transfer','source.id < target.id','source.id != target.id'],
  'Hai phiếu chuyển ròng 15 từ A sang B. Số dư còn 85 và 95, tổng vẫn là 180.~The net transfer is 15 from A to B. Balances are 85 and 95, preserving the total of 180.',
  ['Đọc first của từng phiếu.~Inspect first for each transfer.','Vẽ cạnh từ khóa giữ sang khóa chờ.~Draw an edge from the held lock to the requested lock.','Dùng cùng thứ tự cho cả hai chiều.~Use a common order in both directions.','A giảm 30 rồi nhận lại 15.~A loses 30 and receives 15.'],
  'Chọn nguồn khi hai mã khác nhau vẫn tạo vòng A sang B rồi B sang A.~Choosing the source for distinct IDs still creates the A to B to A cycle.',
  'Khóa chung cho sổ giao dịch dễ kiểm hơn khi chỉ có một quầy xử lý.~A single ledger lock is simpler for a low-volume desk.',
  'Ledger phát hiện vòng chờ tiềm tàng từ kế hoạch lấy khóa. Nó không cố ý treo JVM.~Ledger detects a potential cycle from the lock plan without hanging the JVM.');

incident('9-1','Hàng chờ trong chính nhóm xử lý~Starved order workers',
  'Mỗi nhân viên xử lý đơn gửi thêm một việc tính phí rồi chờ ngay trong nhóm luồng của mình. Khi tất cả nhân viên cùng bận, khách không nhận được báo giá.~Each order worker submits a pricing task and waits within the same pool. When every worker is occupied, customers never receive quotes.',
  'Dòng đầu có số đơn từ 1 đến 8 và phí cố định. Dòng hai chứa giá từng đơn. Hãy để nhóm xử lý đơn và nhóm tính phí tiến triển độc lập. Main in số tác vụ con bị kẹt tại thời điểm kiểm tra rồi in từng tổng theo thứ tự nhập. Không tăng số luồng của nhóm xử lý đơn.~Line one gives 1–8 orders and a flat fee. Line two lists prices. Keep order processing and pricing independent. Main prints the number of children stalled at the checkpoint, then totals in arrival order. Do not enlarge the order pool.',
  ['2 3\n10 20','1 4\n7','3 2\n4 6 8'],[
  main(`        int count = in.nextInt();
        int fee = in.nextInt();
        if (count < 1 || count > 8) {
            throw new IllegalArgumentException("batch size");
        }
        int[] prices = new int[count];
        for (int i = 0; i < count; i++) {
            prices[i] = in.nextInt();
        }

        try (var batch = new Batch(count)) {
            batch.submit(prices, fee);
            batch.report();
        }`),
  ['Price','tính giá cuối cùng~calculates the final charge',`
record Price(int base, int fee) {
    int total() {
        return Math.addExact(base, fee);
    }
}`],
  ['Order','gửi việc con và nhận giá~submits a child task and retrieves the quote',`
import java.util.concurrent.*;

record Order(Price price, ExecutorService pricing, CountDownLatch submitted,
             CountDownLatch proceed) implements Callable<Integer> {
    public Integer call() throws Exception {
        Future<Integer> quote = pricing.submit(price::total);
        submitted.countDown();
        proceed.await();
        return quote.get();
    }
}`],
  ['Batch','quản lý hai nhóm và điểm kiểm tra~manages pools and the checkpoint',`
import java.util.*;
import java.util.concurrent.*;

final class Batch implements AutoCloseable {
    private final ThreadPoolExecutor orders;
    private final ExecutorService pricing;
    private final CountDownLatch submitted;
    private final CountDownLatch proceed = new CountDownLatch(1);
    private final List<Future<Integer>> results = new ArrayList<>();

    Batch(int count) {
        orders = (ThreadPoolExecutor) Executors.newFixedThreadPool(count);
        /*old*/pricing = orders;/*new*/pricing = Executors.newFixedThreadPool(2);/*end*/
        submitted = new CountDownLatch(count);
    }

    void submit(int[] prices, int fee) {
        for (int price : prices) {
            var order = new Order(new Price(price, fee), pricing, submitted, proceed);
            results.add(orders.submit(order));
        }
    }

    void report() throws Exception {
        submitted.await();
        int waiting = orders.getQueue().size();
        System.out.println(waiting);
        if (waiting > 0) {
            for (var result : results) {
                result.cancel(true);
            }
            return;
        }
        proceed.countDown();
        for (var result : results) {
            System.out.println(result.get());
        }
    }

    public void close() {
        proceed.countDown();
        orders.close();
        pricing.close();
    }
}`]],['Batch','pricing = Executors.newFixedThreadPool(2);','pricing = orders;'],
  'Hai việc tính phí không chờ trong hàng của đơn. Phí 3 đưa giá 10 và 20 lên 13 và 23.~Neither pricing job waits in the order queue. A fee of 3 takes prices 10 and 20 to 13 and 23.',
  ['Tìm nơi Order gửi việc con.~Locate the child submission in Order.','So số luồng với số việc cha.~Compare worker count with parent tasks.','Tách nơi chạy việc con.~Separate child execution.','Khi submitted về 0, hàng orders đã trống.~At zero on submitted the orders queue is empty.'],
  'Dùng lại orders khiến cả hai việc tính phí nằm sau hai việc đang chờ.~Reusing orders queues both pricing jobs behind the waiting parents.',
  'Ghép các giai đoạn bằng thenCompose khi muốn tránh giữ luồng trong lúc đợi.~Compose stages with thenCompose to avoid occupying waiting workers.',
  'Chốt giúp tái hiện tình trạng cạn nhóm. Main hủy việc cha khi phát hiện kẹt.~The gate reproduces starvation. Main cancels parents on detection.');

incident('8-4','Hủy lượt xuất báo cáo~Cancelled export cleanup',
  'Nhân viên hủy một lượt xuất giữa chừng. Lượt kế tiếp vẫn báo hết chỗ vì phiên bị hủy còn giữ giấy phép và bộ đệm.~A clerk cancels an export midway. The next request sees no capacity because the cancelled session retains a permit and buffer.',
  'Bạn nhập số chỗ từ 1 đến 4 và mã phiên nguyên. Main đợi phiên nhận chỗ rồi hủy bằng interrupt. Hãy dọn tất cả tài nguyên đã nhận và giữ cờ ngắt. Main in số chỗ còn, số bộ đệm và cờ ngắt của phiên.~Enter 1–4 permits and an integer session ID. Main waits for acquisition and interrupts the session. Clean up acquired resources and preserve interruption. Main prints available permits, buffer count and the session interrupt flag.',
  ['1 7','3 9','2 0'],[
  main(`        int limit = in.nextInt();
        int id = in.nextInt();
        if (limit < 1 || limit > 4) {
            throw new IllegalArgumentException("limit");
        }
        var desk = new Desk(limit);
        var export = new Export(desk, id);
        Thread worker = Thread.ofVirtual().start(export);
        export.ready.await();
        worker.interrupt();
        worker.join();
        int remaining = desk.free();
        if (remaining > limit) {
            throw new IllegalStateException("too many permits");
        }
        System.out.println(remaining + " " + desk.open() + " " + export.stopped);`),
  ['Desk','cấp chỗ và quản lý bộ đệm~allocates permits and manages buffers',`
import java.util.concurrent.*;

final class Desk {
    private final Semaphore slots;
    private final ConcurrentHashMap<Integer, byte[]> buffers = new ConcurrentHashMap<>();

    Desk(int limit) {
        slots = new Semaphore(limit);
    }

    Lease acquire(int id) throws InterruptedException {
        slots.acquire();
        buffers.put(id, new byte[256]);
        return new Lease(this, id);
    }

    void release(int id) {
        if (buffers.remove(id) != null) {
            slots.release();
        }
    }

    int free() {
        return slots.availablePermits();
    }

    int open() {
        return buffers.size();
    }
}`],
  ['Lease','đại diện một lượt giữ tài nguyên~represents one resource lease',`
record Lease(Desk desk, int id) implements AutoCloseable {
    public void close() {
        desk.release(id);
    }
}`],
  ['Export','chờ dữ liệu và xử lý hủy~waits for data and handles cancellation',`
import java.util.concurrent.CountDownLatch;

final class Export implements Runnable {
    final CountDownLatch ready = new CountDownLatch(1);
    private final CountDownLatch input = new CountDownLatch(1);
    private final Desk desk;
    private final int id;
    boolean stopped;

    Export(Desk desk, int id) {
        this.desk = desk;
        this.id = id;
    }

    public void run() {
        try {
            Lease lease = desk.acquire(id);
            /*old*/ready.countDown();
            input.await();
            lease.close();/*new*/try (lease) {
                ready.countDown();
                input.await();
            }/*end*/
        } catch (InterruptedException e) {
            /*old*/stopped = false;/*new*/Thread.currentThread().interrupt();
            stopped = Thread.currentThread().isInterrupted();/*end*/
        }
    }
}`]],['Export','Thread.currentThread().interrupt();','Thread.interrupted();'],
  'Phiên 7 trả lại chỗ duy nhất và xóa bộ đệm. Cờ ngắt vẫn bật nên kết quả là 1 0 true.~Session 7 returns the sole permit and removes its buffer. The restored interrupt flag gives 1 0 true.',
  ['Lần theo acquire tới bộ đệm.~Trace acquisition to the buffer.','Kiểm nhánh await bị ngắt.~Follow the interrupted await.','Gắn việc đóng vào phạm vi sử dụng.~Tie cleanup to the resource scope.','Sau join, Main thấy trạng thái đã dọn.~After join Main sees the cleaned state.'],
  'Thread.interrupted đọc rồi xóa cờ nên phiên 7 báo false.~Thread.interrupted reads and clears the flag, so session 7 reports false.',
  'Dùng finally khi tài nguyên cũ không triển khai AutoCloseable.~Use finally for legacy resources without AutoCloseable.',
  'Chỉ trả giấy phép đã nhận thành công.~Release only successfully acquired permits.');
incident('12-3','Hàng in chờ khóa~Print queue lock convoy',
  'Nhân viên bấm xem số phiếu đang chờ nhưng màn hình đứng yên trong lúc máy in đợi giấy. Người trực lấy dấu vết luồng khi hai thao tác cùng chạy.~A clerk checks the queue size while the printer waits for paper. The screen freezes. An operator captures a thread dump while both operations are active.',
  'Bạn nhập số phiếu ban đầu từ 1 đến 20. Main giữ máy in ở điểm chờ và kiểm luồng tra cứu. Hãy đưa việc chờ giấy ra khỏi vùng khóa nhưng vẫn lấy phiếu an toàn. Main in trạng thái tra cứu, số phiếu còn lại và mã đã in.~Enter 1–20 initial tickets. Main pauses the printer and inspects the query thread. Move the paper wait outside the critical section while preserving safe removal. Main prints lookup status, remaining count and printed ID.',
  ['3','1','8'],[
  main(`        var queue = new PrintQueue(in.nextInt());
        var printer = new Printer(queue);
        Thread worker = Thread.ofPlatform().name("printer").start(printer);
        printer.ready.await();
        var query = new Query(queue);
        Thread reader = Thread.ofPlatform().name("reader").start(query);
        try {
            query.inspect(reader, worker);
        } finally {
            printer.paper.countDown();
            reader.join();
            worker.join();
        }
        System.out.println(query.size + " " + printer.printed);`),
  ['PrintQueue','lấy phiếu và báo số còn lại~removes tickets and reports size',`
import java.util.ArrayDeque;

final class PrintQueue {
    private final ArrayDeque<Integer> tickets = new ArrayDeque<>();

    PrintQueue(int count) {
        for (int i = 1; i <= count; i++) {
            tickets.addLast(i);
        }
    }

    synchronized int next() {
        return tickets.removeFirst();
    }

    synchronized int size() {
        return tickets.size();
    }
}`],
  ['Printer','giữ phiếu đang in và chờ giấy~holds the current ticket and waits for paper',`
import java.util.concurrent.CountDownLatch;

final class Printer implements Runnable {
    final CountDownLatch ready = new CountDownLatch(1);
    final CountDownLatch paper = new CountDownLatch(1);
    private final PrintQueue queue;
    int printed;

    Printer(PrintQueue queue) {
        this.queue = queue;
    }

    public void run() {
        try {
            /*old*/synchronized (queue) {
                printed = queue.next();
                ready.countDown();
                paper.await();
            }/*new*/printed = queue.next();
            ready.countDown();
            paper.await();/*end*/
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}`],
  ['Query','ghi trạng thái và trích dấu vết thật~captures status and actual thread frames',`
import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;

final class Query implements Runnable {
    private final PrintQueue queue;
    volatile int size = -1;

    Query(PrintQueue queue) {
        this.queue = queue;
    }

    public void run() {
        size = queue.size();
    }

    void inspect(Thread reader, Thread worker) {
        long deadline = System.nanoTime() + 1_000_000_000L;
        while (size < 0 && reader.getState() != Thread.State.BLOCKED) {
            if (System.nanoTime() > deadline) {
                throw new IllegalStateException();
            }
            Thread.onSpinWait();
        }
        if (size >= 0) {
            System.out.println("READY");
            return;
        }
        var bean = ManagementFactory.getThreadMXBean();
        for (ThreadInfo info : bean.dumpAllThreads(true, true)) {
            if (info.getThreadId() == reader.threadId() || info.getThreadId() == worker.threadId()) {
                System.out.println(info.getThreadName() + " " + info.getThreadState()
                        + " owner=" + info.getLockOwnerName());
                for (var frame : info.getStackTrace()) {
                    if (frame.getClassName().equals("Printer") || frame.getClassName().equals("PrintQueue")) {
                        System.out.println(frame);
                    }
                }
            }
        }
    }
}`]],['Printer','printed = queue.next();','printed = queue.size();'],
  'Phiếu 1 đã ra khỏi hàng. Tra cứu trả READY và thấy 2 phiếu còn lại ngay khi máy in vẫn chờ giấy.~Ticket 1 has left the queue. The lookup reports READY with two remaining while the printer still waits.',
  ['Tìm reader trong bản chụp.~Locate reader in the dump.','Theo tên chủ khóa tới printer.~Follow the owner name to printer.','Giữ thao tác lấy phiếu đồng bộ.~Keep ticket removal synchronized.','Khi ready mở, khóa hàng đã được trả.~The queue lock is free when ready opens.'],
  'Chỉ gọi size thay vì lấy phiếu khiến cả ba phiếu vẫn nằm trong hàng.~Calling size instead of taking a ticket leaves all three queued.',
  'Tách hàng nhận và hàng in khi cần điều phối nhiều máy in.~Separate intake and print queues for multiple printers.',
  'Dấu vết trích từ ThreadMXBean.dumpAllThreads trên JDK 21. Số dòng có thể thay đổi. Không sửa Query.~The excerpt comes from ThreadMXBean.dumpAllThreads on JDK 21. Line numbers may change. Leave Query intact.');

incident('11-2','Người nghe sau khi đóng màn hình~Listener retention after logout',
  'Màn hình theo dõi đã đóng vẫn nhận cảnh báo. Nhóm hỗ trợ thấy mỗi lần mở thêm một màn hình là số lượt gửi tăng và dữ liệu cũ vẫn được giữ.~Closed dashboards keep receiving alerts. Support sees more deliveries with every new session and old data stays reachable.',
  'Bạn nhập số phiên đã đóng từ 1 đến 10 và mã sự kiện. Hãy giải phóng đúng đăng ký của từng màn hình, kể cả khi đóng hai lần. Main in số người nghe, số lượt nhận của phiên cũ và mã nhận tại phiên còn mở.~Enter 1–10 closed sessions and an event ID. Release each dashboard’s subscription even if closed twice. Main prints listener count, deliveries to closed sessions and the event received by the active session.',
  ['3 7','1 9','5 1'],[
  main(`        int count = in.nextInt();
        int event = in.nextInt();
        var feed = new Feed();
        var active = new Board(feed);
        var old = new java.util.ArrayList<Board>();
        for (int i = 0; i < count; i++) {
            var screen = new Board(feed);
            old.add(screen);
            screen.close();
            screen.close();
        }
        feed.publish(event);
        int stale = old.stream().mapToInt(Board::received).sum();
        System.out.println(feed.size() + " " + stale + " " + active.last());
        active.close();`),
  ['Feed','giữ danh sách đăng ký~stores subscriptions',`
import java.util.*;
import java.util.function.IntConsumer;

final class Feed {
    private final List<IntConsumer> listeners = new ArrayList<>();

    Ticket subscribe(IntConsumer listener) {
        listeners.add(listener);
        return new Ticket(this, listener);
    }

    void remove(IntConsumer listener) {
        listeners.remove(listener);
    }

    int size() {
        return listeners.size();
    }

    void publish(int id) {
        for (var consumer : List.copyOf(listeners)) {
            consumer.accept(id);
        }
    }
}`],
  ['Ticket','lưu đúng hàm đã đăng ký~retains the exact registered callback',`
import java.util.function.IntConsumer;

record Ticket(Feed feed, IntConsumer listener) {
    void cancel() {
        feed.remove(listener);
    }
}`],
  ['Board','theo dõi sự kiện trong một phiên~tracks events in one session',`
final class Board implements AutoCloseable {
    private final Feed feed;
    private final Ticket ticket;
    private int count;
    private int last;

    Board(Feed feed) {
        this.feed = feed;
        this.ticket = feed.subscribe(this::show);
    }

    private void show(int value) {
        last = value;
        count++;
    }

    int received() {
        return count;
    }

    int last() {
        return last;
    }

    public void close() {
        /*old*/feed.remove(this::show);/*new*/ticket.cancel();/*end*/
    }
}`]],['Board','ticket.cancel();','feed.remove(this::show);'],
  'Ba phiên cũ không nhận mã 7. Phiên đang mở là người nghe duy nhất.~The three old sessions receive nothing. The active session alone receives event 7.',
  ['Theo tham chiếu từ Feed tới Board.~Trace references from Feed to Board.','So hai lần tạo hàm this::show.~Compare the two callback creations.','Dùng vé đăng ký để hủy đúng đối tượng.~Cancel the exact subscription using its ticket.','Lần đóng thứ hai không xóa phiên đang hoạt động.~The second close leaves the active board alone.'],
  'Tạo lại this::show không bảo đảm cùng đối tượng nên ca đầu còn bốn người nghe.~Recreating this::show need not produce the same object, leaving four listeners in the first case.',
  'Dùng đăng ký theo mã phiên nếu cần quản lý từ một bộ điều phối.~Use session IDs for centrally managed subscriptions.',
  'Bài kiểm liên kết còn giữ và lượt nhận thực tế. Không ép GC.~The exercise checks retained references and actual deliveries without forcing GC.');
incident('13-3','Đơn bị ghi hai lần~Lost acknowledgement and duplicate orders',
  'Quầy gửi lại đơn khi mất xác nhận. Kho đã ghi đơn đầu tiên nên khách bị trừ tiền hai lần. Nhân viên cần tra lại biên nhận cũ ngay khi gửi lại.~A desk retries after losing an acknowledgement. The warehouse has already committed the order, so the customer is charged twice. A retry must recover the original receipt.',
  'Dòng đầu chứa mã đơn và giá dương. Dòng hai chứa mã và giá của đơn khác. Hãy ghi mỗi mã đúng một lần và trả lại biên nhận cũ khi thử lại. Main in hai số biên nhận của đơn đầu, số biên nhận đơn sau, tổng thu, số đơn và cờ cho biết tổng thu khớp các biên nhận còn lưu.~Line one gives an order ID and positive price. Line two gives a distinct order and price. Commit each ID once and reuse the original receipt on retries. Main prints both receipt numbers for the first order, the next receipt, total charged, order count and whether receipts match the total.',
  ['a 12\nb 3','x 9\ny 2','p 1\nq 8'],[
  main(`        var store = new Store();
        var desk = new Desk(store);
        var first = new Order(in.next(), in.nextInt());
        var second = new Order(in.next(), in.nextInt());
        if (first.id().equals(second.id())) {
            throw new IllegalArgumentException("duplicate input IDs");
        }
        int original = desk.send(first, true);
        int retry = desk.send(first, false);
        int next = desk.send(second, false);
        System.out.println(original + " " + retry + " " + next);
        System.out.println(store.total() + " " + store.size());
        System.out.println(store.reconciled());`),
  ['Order','giữ mã và giá~holds ID and price',`record Order(String id, int price) {
    Order {
        if (id.isBlank() || price <= 0) {
            throw new IllegalArgumentException("order");
        }
    }
}`],
  ['Receipt','ghi số biên nhận và giá~records receipt number and price',`record Receipt(int number, int price) {
    Receipt {
        if (number <= 0) {
            throw new IllegalArgumentException("number");
        }
    }
}`],
  ['Desk','mô phỏng thất lạc xác nhận~simulates a lost acknowledgement',`
final class Desk {
    private final Store store;

    Desk(Store store) {
        this.store = store;
    }

    int send(Order order, boolean loseReply) {

        Receipt saved = store.commit(order);
        if (loseReply) {
            Receipt recovered = store.commit(order);
            return recovered.number();
        }
        return saved.number();
    }
}`],
  ['Store','ghi đơn và tính tổng~commits orders and calculates totals',`
import java.util.HashMap;
import java.util.Map;

final class Store {
    private final Map<String, Receipt> receipts = new HashMap<>();
    private int serial;
    private int paid;

    synchronized Receipt commit(Order order) {
        /*old*/Receipt saved = create(order);/*new*/Receipt saved = receipts.get(order.id());
        if (saved != null) {
            return saved;
        }
        saved = create(order);/*end*/
        receipts.put(order.id(), saved);
        return saved;
    }

    private Receipt create(Order order) {
        serial++;
        paid += order.price();
        return new Receipt(serial, order.price());
    }

    synchronized boolean reconciled() {
        int audit = 0;
        for (Receipt receipt : receipts.values()) {
            audit += receipt.price();
        }
        return audit == paid;
    }

    synchronized int total() {
        return paid;
    }

    synchronized int size() {
        return receipts.size();
    }
}`]],['Store','receipts.get(order.id())','receipts.get("other")'],
  'Đơn a giá 12 luôn có biên nhận 1. Đơn b giá 3 nhận số 2. Tổng thu là 15 cho hai đơn.~Order a costs 12 and always gets receipt 1. Order b costs 3 and gets receipt 2. Two orders cost 15 in total.',
  ['Tìm điểm phát sinh tiền trong create.~Locate the charge inside create.','Đếm lời gọi commit khi mất phản hồi.~Count commits after the reply is lost.','Tra mã trước khi tạo biên nhận.~Look up the ID before charging.','Lượt thử lại không đổi serial hoặc paid.~The retry changes neither serial nor paid.'],
  'Tra bằng khóa cố định khiến a bị tính phí thêm hai lần.~A fixed lookup key charges a two extra times.',
  'Dùng ràng buộc duy nhất trong cơ sở dữ liệu khi nhiều máy cùng ghi đơn.~Use a database uniqueness constraint for multiple writers.',
  'Mã đơn không đổi giữa các lượt thử. Bài không gọi dịch vụ thanh toán thật.~The ID stays stable across retries. No payment service is contacted.');

const priceRow = ['Row','chứa giá và phiên bản~holds a price and revision',`record Row(int price, int version) {
    Row {
        if (version < 0) {
            throw new IllegalArgumentException("version");
        }
    }
}`];
const catalog = ['Catalog','lưu dữ liệu gốc~owns authoritative data',`
import java.util.HashMap;

final class Catalog {
    private final HashMap<String, Row> data = new HashMap<>();
    private int reads;

    void write(String key, int price) {
        Row old = data.get(key);
        int version = old == null ? 1 : old.version() + 1;
        data.put(key, new Row(price, version));
    }

    Row fetch(String key) {
        reads++;
        return data.get(key);
    }

    int reads() {
        return reads;
    }
}`];

incident('14-2','Bảng giá sau khi cập nhật~Stale catalog after an update',
  'Kho đổi giá nhưng quầy vẫn báo giá cũ. Nhân viên xóa toàn bộ bộ đệm để sửa tạm và làm tăng tải cho kho.~The warehouse updates a price but the desk still quotes the old one. Staff clear the entire cache and increase load on the warehouse.',
  'Bạn nhập giá ban đầu của A, giá B và giá mới của A. Hãy giữ bản sao mới nhất sau khi ghi, giữ B và tránh đọc lại kho cho cả hai mục. Main in giá A trước và sau, giá B và số lần đọc kho và phiên bản A trong bộ đệm.~Enter the initial price of A, the price of B and the new price of A. Keep the newest copy after writing, retain B and avoid rereading either key. Main prints A before and after, B and the number of source reads and the cached revision of A.',
  ['5 7 9','2 4 0','8 9 8'],[
  main(`        int a = in.nextInt();
        int b = in.nextInt();
        int upgrade = in.nextInt();
        var catalog = new Catalog();
        catalog.write("A", a);
        catalog.write("B", b);
        var cache = new Cache(catalog);
        if (cache.revision("A") != 0) {
            throw new IllegalStateException("cold cache");
        }
        var desk = new Desk(cache);
        desk.run(upgrade);
        System.out.println(catalog.reads());
        System.out.println(cache.revision("A"));`),
  priceRow,catalog,
  ['Desk','đọc hai giá và yêu cầu cập nhật~reads prices and requests an update',`
record Desk(Cache cache) {
    void run(int upgrade) {
        System.out.println(cache.read("A").price());
        cache.read("B");
        cache.update("A", upgrade);
        System.out.println(cache.read("A").price());
        System.out.println(cache.read("B").price());
    }
}`],
  ['Cache','giữ giá đã đọc~keeps previously fetched prices',`
import java.util.HashMap;
import java.util.Map;

final class Cache {
    private final Catalog source;
    private final Map<String, Row> local = new HashMap<>();

    Cache(Catalog source) {
        this.source = source;
    }

    Row read(String key) {
        return local.computeIfAbsent(key, source::fetch);
    }

    int revision(String key) {
        Row row = local.get(key);
        return row == null ? 0 : row.version();
    }

    void update(String key, int price) {
        source.write(key, price);
        /*old*/local.putIfAbsent(key, new Row(price, 1));/*new*/Row old = local.get(key);
        if (old != null) {
            local.put(key, new Row(price, old.version() + 1));
        }/*end*/
    }
}`]],['Cache','local.put(key, new Row(price, old.version() + 1));','local.clear();'],
  'A đổi từ 5 thành 9. B vẫn giá 7. Hai lượt đọc ban đầu đủ cho cả phiên.~A changes from 5 to 9. B stays at 7. Two initial reads cover the entire session.',
  ['So dữ liệu gốc và bản sao.~Compare authoritative and cached rows.','Kiểm cách ghi khi khóa đã có.~Check updates to existing keys.','Chỉ thay mục đã đổi.~Replace only the changed key.','B vẫn trúng bộ đệm sau khi A đổi.~B remains a cache hit after A changes.'],
  'Xóa toàn bộ làm reads tăng từ 2 lên 4.~Clearing everything raises reads from two to four.',
  'Bỏ riêng mục A khi nguồn có quyền sửa thêm trường mà bộ đệm không biết.~Invalidate A alone when the source may change fields unknown to the cache.',
  'Mọi cập nhật trong bài đi qua Cache sau khi nạp ban đầu.~All updates after initial loading go through Cache.');

incident('9-3','Kết quả cũ về sau~Out-of-order refreshes',
  'Hai lượt làm mới giá chạy cùng lúc. Lượt cũ về sau và ghi đè giá vừa công bố, khiến khách thấy giá lùi về phiên bản trước.~Two refreshes overlap. The older result arrives last and overwrites the new price, so customers see a previous revision.',
  'Bạn nhập hai giá theo thứ tự cũ rồi mới. Main hoàn tất phiên bản 2 trước phiên bản 1. Hãy giữ phiên bản cao nhất khi công bố, kể cả khi giá mới thấp hơn. Main in giá sau mỗi lần hoàn tất rồi số phiên bản cuối và số lượt bị bỏ qua.~Enter the old and new price. Main completes revision 2 before revision 1. Publish only the highest revision, even when its price is lower. Main prints each observed price and the final revision and the number of discarded arrivals.',
  ['9 4','1 3','7 7'],[
  main(`        int older = in.nextInt();
        int newer = in.nextInt();
        var page = new Page();
        var refresh = new Refresh(page);
        var first = new Source(older, 1);
        var second = new Source(newer, 2);

        if (page.current().version() != 0) {
            throw new IllegalStateException("initial revision");
        }
        var oldResult = refresh.watch(first);
        var newResult = refresh.watch(second);
        if (oldResult.isDone() || newResult.isDone()) {
            throw new IllegalStateException("unexpected completion");
        }
        second.finish();
        System.out.println(newResult.join().price());
        first.finish();
        System.out.println(oldResult.join().price());
        System.out.println(page.current().version());
        System.out.println(page.rejected());`),
  priceRow,
  ['Source','điều khiển thời điểm trả giá~controls completion order',`
import java.util.concurrent.CompletableFuture;

final class Source {
    private final Row row;
    private final CompletableFuture<Row> future = new CompletableFuture<>();

    Source(int price, int version) {
        row = new Row(price, version);
    }

    CompletableFuture<Row> result() {
        return future;
    }

    void finish() {
        future.complete(row);
    }
}`],
  ['Refresh','ghép việc tải và công bố~links loading and publication',`
import java.util.concurrent.CompletableFuture;

record Refresh(Page page) {
    CompletableFuture<Row> watch(Source source) {
        return source.result()
                .thenApply(page::publish);
    }
}`],
  ['Page','lưu phiên bản mới nhất~stores the newest revision',`
import java.util.concurrent.atomic.AtomicReference;

final class Page {
    private final AtomicReference<Row> latest = new AtomicReference<>(new Row(0, 0));

    private final java.util.concurrent.atomic.AtomicInteger ignored = new java.util.concurrent.atomic.AtomicInteger();

    int rejected() {
        return ignored.get();
    }

    Row current() {
        return latest.get();
    }

    Row publish(Row incoming) {
        /*old*/latest.set(incoming);
        return incoming;/*new*/Row selected = latest.updateAndGet(previous -> {
            if (incoming.version() > previous.version()) {
                return incoming;
            }
            return previous;
        });
        if (selected != incoming) {
            ignored.incrementAndGet();
        }
        return selected;/*end*/
    }
}`]],['Page','incoming.version() > previous.version()','incoming.price() > previous.price()'],
  'Giá 4 thuộc phiên bản 2 nên vẫn được giữ sau khi giá 9 của phiên bản 1 về muộn.~Price 4 belongs to revision 2 and survives the late arrival of price 9 from revision 1.',
  ['Kiểm thứ tự hai lần finish.~Check both finish calls.','So phiên bản ở điểm ghi.~Compare revisions at publication.','Dùng một phép cập nhật nguyên tử.~Use one atomic update.','Lần thứ hai trả lại Row phiên bản 2.~The second call returns revision 2.'],
  'Chọn giá cao hơn làm phiên bản 1 thắng sai ở ca 9 4.~Choosing the higher price incorrectly favors revision 1 for 9 4.',
  'Dùng khóa khi cần cập nhật nhiều trường cùng một lúc.~Use a lock for a multi-field transaction.',
  'Không đổi thứ tự finish để che lỗi.~Do not change completion order to mask the fault.');
incident('14-3','Bản chụp không nhất quán~Consistent snapshot under updates',
  'Nhân viên lưu bản chụp kho để đối soát. Một lần ghi xen giữa hai bước làm bản chụp chứa giá mới với tổng cũ, khiến báo cáo bị từ chối.~Staff save a snapshot for reconciliation. A write between two steps produces new prices with an old total, so the audit rejects the report.',
  'Bạn nhập ba giá không âm trên một dòng, lần lượt là giá A, giá B và giá thay thế A. Hãy tạo bản chụp độc lập trước điểm dừng. Sau khi thay giá, Main in hai giá và tổng của bản chụp rồi in tổng hiện tại của kho và cờ đối soát bản chụp.~Enter nonnegative prices A and B and a replacement for A. Create an independent snapshot before the pause. After the update Main prints both captured prices and the snapshot total, followed by the live total and a snapshot consistency flag.',
  ['3 5 9','12 4 1','2 2 8'],[
  main(`        var store = new Store();
        store.set("A", in.nextInt());
        store.set("B", in.nextInt());
        int next = in.nextInt();
        var pause = new Pause();
        var task = new java.util.concurrent.FutureTask<>(() -> store.snapshot(pause));
        Thread reader = Thread.ofVirtual().start(task);
        pause.ready.await();
        store.set("A", next);
        pause.resume.countDown();
        Snapshot result = task.get();
        reader.join();
        System.out.println(result.summary());
        System.out.println(store.total());
        System.out.println(result.consistent());`),
  ['Pause','giữ điểm dừng sau khi chụp~pauses the reader after capture',`
import java.util.concurrent.CountDownLatch;

final class Pause {
    final CountDownLatch ready = new CountDownLatch(1);
    final CountDownLatch resume = new CountDownLatch(1);

    void stop() throws InterruptedException {
        ready.countDown();
        resume.await();
    }
}`],
  ['Snapshot','giữ hai giá và tổng~holds prices and their sum',`
import java.util.Map;

record Snapshot(Map<String, Integer> prices, int total) {
    boolean consistent() {
        if (!prices.containsKey("A") || !prices.containsKey("B")) {
            return false;
        }
        int sum = 0;
        for (int price : prices.values()) {
            sum += price;
        }
        return sum == total;
    }

    String summary() {
        return prices.get("A") + " " + prices.get("B") + " " + total;
    }
}`],
  ['Store','quản lý dữ liệu và chụp trạng thái~manages data and captures state',`
import java.util.HashMap;
import java.util.Map;

final class Store {
    private final Map<String, Integer> prices = new HashMap<>();
    private int total;

    synchronized void set(String key, int value) {
        if (value < 0) {
            throw new IllegalArgumentException("price");
        }
        Integer old = prices.put(key, value);
        total += value;
        if (old != null) {
            total -= old;
        }
    }

    synchronized int total() {
        return total;
    }

    Snapshot snapshot(Pause pause) throws InterruptedException {
        Snapshot copy;
        synchronized (this) {
            /*old*/copy = new Snapshot(prices, total);/*new*/copy = new Snapshot(Map.copyOf(prices), total);/*end*/
        }
        pause.stop();
        return copy;
    }
}`]],['Store','Map.copyOf(prices)','java.util.Collections.unmodifiableMap(prices)'],
  'Bản chụp giữ 3 và 5, tổng 8. Sau khi A tăng lên 9, tổng hiện tại là 14.~The snapshot retains 3 and 5, totaling 8. After A rises to 9 the live total is 14.',
  ['Xem cách record giữ bản đồ.~Inspect how the record stores its map.','Theo thời điểm Main thay giá.~Trace when Main changes the price.','Chụp giá và tổng trong cùng vùng khóa.~Capture prices and total under the same lock.','Sau resume, bản chụp vẫn giữ A bằng 3.~After resume the snapshot still holds 3 for A.'],
  'Bọc bản đồ chỉ đọc vẫn cho thấy giá A bằng 9 trong bản chụp.~A read-only view still shows 9 for A in the snapshot.',
  'Dùng trạng thái bất biến có chia sẻ cấu trúc khi dữ liệu lớn và thường xuyên chụp.~Use persistent immutable state for large, frequent snapshots.',
  'Đừng giữ khóa trong pause.stop vì Main phải ghi trước khi mở chốt.~Never hold the lock in pause.stop because Main must write before releasing the latch.');

incident('8-5','Hai lượt trừ cùng số dư~Lost debit under contention',
  'Hai quầy cùng trừ tiền từ một ví. Cả hai đều báo thành công, nhưng sao kê chỉ ghi một khoản. Nhóm cần giữ cả hai khoản nếu số dư đủ.~Two desks debit one wallet. Both report success but the statement reflects just one debit. Both charges must survive when funds permit.',
  'Bạn nhập số dư và hai khoản trừ dương. Tổng hai khoản không vượt số dư. Main cho cả hai quầy đọc trước khi ghi. Hãy cập nhật số dư nguyên tử và trả số dư cuối cùng và số lần phải đọc lại sau khi ghi thất bại.~Enter a balance and two positive debits whose sum does not exceed it. Main forces both desks to read before either writes. Apply each debit atomically and report the final balance and the retry count after failed writes.',
  ['100 30 20','35 10 25','7 2 3'],[
  main(`        var wallet = new Wallet(in.nextInt());
        var gate = new Gate();
        var first = new Debit(wallet, gate, in.nextInt());
        var second = new Debit(wallet, gate, in.nextInt());

        Thread a = Thread.ofVirtual().start(first);
        Thread b = Thread.ofVirtual().start(second);
        gate.ready.await();
        gate.first.countDown();
        a.join();
        gate.second.countDown();
        b.join();
        System.out.println(wallet.balance());
        System.out.println(wallet.retries());`),
  ['Gate','điều khiển thứ tự hai lượt~controls interleaving',`
import java.util.concurrent.CountDownLatch;

final class Gate {
    final CountDownLatch ready = new CountDownLatch(2);
    final CountDownLatch first = new CountDownLatch(1);
    final CountDownLatch second = new CountDownLatch(1);
    private int index;

    synchronized CountDownLatch register() {
        return index++ == 0 ? first : second;
    }
}`],
  ['Debit','đọc số dư rồi đợi lượt~reads and waits for its turn',`
import java.util.concurrent.CountDownLatch;

final class Debit implements Runnable {
    private final Wallet wallet;
    private final Gate gate;
    private final int charge;
    private final CountDownLatch turn;

    Debit(Wallet wallet, Gate gate, int charge) {
        this.wallet = wallet;
        this.gate = gate;
        this.charge = charge;
        turn = gate.register();
    }

    public void run() {
        int observed = wallet.balance();
        gate.ready.countDown();
        try {
            turn.await();
            wallet.debit(observed, charge);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}`],
  ['Wallet','giữ và cập nhật số dư~owns and updates the balance',`
import java.util.concurrent.atomic.AtomicInteger;

final class Wallet {
    private final AtomicInteger value;

    Wallet(int initial) {
        value = new AtomicInteger(initial);
    }

    private final AtomicInteger failures = new AtomicInteger();

    int retries() {
        return failures.get();
    }

    int balance() {
        return value.get();
    }

    void debit(int observed, int charge) {
        /*old*/value.set(observed - charge);/*new*/int expected = observed;
        while (!value.compareAndSet(expected, expected - charge)) {
            failures.incrementAndGet();
            expected = value.get();
        }/*end*/
    }
}`]],['Wallet','expected = value.get();','return;'],
  'Từ 100, quầy đầu trừ 30 còn 70. Quầy sau trừ 20 từ 70 nên còn 50.~The first desk takes 30 from 100, leaving 70. The second deducts 20 from 70, leaving 50.',
  ['Tìm hai lượt đọc trước chốt.~Find both reads before the gate.','Xem phép ghi có kiểm giá trị cũ không.~Check whether the write validates its input.','Đọc lại sau khi so sánh thất bại.~Reload after a failed comparison.','Lượt sau thấy 70 và tính lại 50.~The second caller reads 70 and recomputes 50.'],
  'Nếu bỏ cuộc khi so sánh thất bại, khoản trừ 20 biến mất khỏi số dư cuối.~Giving up on a failed comparison loses the debit of 20.',
  'Dùng addAndGet với số âm nếu chỉ cần phép trừ và không kiểm điều kiện.~Use addAndGet with a negative amount for unconditional debit.',
  'Giữ nguyên hai chốt. Không chờ khi giữ khóa ví.~Preserve both gates and avoid waiting under a wallet lock.');


